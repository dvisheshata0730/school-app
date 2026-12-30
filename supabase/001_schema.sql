create table profiles (id uuid primary key references auth.users on delete cascade,
  full_name text, role text not null default 'none' check (role in ('none','teacher','admin')));
create table students (id bigint generated always as identity primary key,
  student_code text unique not null, name text not null, class_name text not null,
  roll_no int, parent_name text, parent_phone text,
  annual_fee numeric not null default 0, active boolean not null default true);
create table teacher_classes (teacher_id uuid references profiles on delete cascade,
  class_name text, primary key (teacher_id, class_name));
create table attendance (student_id bigint references students on delete cascade,
  date date, present boolean not null, marked_by uuid default auth.uid(),
  primary key (student_id, date));
create table payments (id bigint generated always as identity primary key,
  student_id bigint not null references students on delete cascade,
  amount numeric not null check (amount > 0), paid_on date not null, mode text);

create function my_role() returns text language sql stable security definer
  set search_path = public as $$ select role from profiles where id = auth.uid() $$;
create function new_user() returns trigger language plpgsql security definer
  set search_path = public as $$ begin
  insert into profiles (id, full_name) values (new.id, new.email); return new; end $$;
create trigger on_user after insert on auth.users for each row execute function new_user();

grant select, insert, update, delete on profiles, students, teacher_classes, attendance, payments to authenticated;
alter table profiles enable row level security;
alter table students enable row level security;
alter table teacher_classes enable row level security;
alter table attendance enable row level security;
alter table payments enable row level security;

create policy p_read on profiles for select using (id = auth.uid() or my_role() = 'admin');
create policy p_admin on profiles for update using (my_role() = 'admin');
create policy s_admin on students for all using (my_role() = 'admin');
create policy s_teacher on students for select using (my_role() = 'teacher' and class_name in
  (select class_name from teacher_classes where teacher_id = auth.uid()));
create policy t_admin on teacher_classes for all using (my_role() = 'admin');
create policy t_own on teacher_classes for select using (teacher_id = auth.uid());
create policy a_admin on attendance for all using (my_role() = 'admin');
-- teachers: only their own students, and only today's date in India
create policy a_read on attendance for select using (exists (select 1 from students s where s.id = student_id));
create policy a_add on attendance for insert with check (
  date = (now() at time zone 'Asia/Kolkata')::date and exists (select 1 from students s where s.id = student_id));
create policy a_edit on attendance for update using (
  date = (now() at time zone 'Asia/Kolkata')::date and exists (select 1 from students s where s.id = student_id));
create policy f_admin on payments for all using (my_role() = 'admin');
