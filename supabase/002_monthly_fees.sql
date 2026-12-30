create table fee_rates (id bigint generated always as identity primary key,
  student_id bigint not null references students on delete cascade,
  from_month text not null, amount numeric not null check (amount >= 0),
  unique (student_id, from_month));
alter table payments add column month text;
update payments set month = to_char(paid_on, 'YYYY-MM');
alter table payments alter column month set not null;
grant select, insert, update, delete on fee_rates to authenticated;
alter table fee_rates enable row level security;
create policy r_admin on fee_rates for all using (my_role() = 'admin');
