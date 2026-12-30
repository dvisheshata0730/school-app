import { db, check, all } from '../lib/supabase.js';
import { esc, options, download, label } from '../lib/ui.js';
export default { title: 'Admin', icon: '⚙️', roles: ['admin'], async render(el, user) {
  const staff = (await all('profiles', ['full_name'])).filter(p => p.role !== 'admin');
  const links = await all('teacher_classes', ['class_name', 'teacher_id']);
  el.innerHTML = `<details class="card"><summary>➕ Add teacher</summary><form id="new">
    ${label('Name', '<input name="name" required>')}${label('Email', '<input name="email" type="email" required>')}
    ${label('Temporary password (8+ characters)', '<input name="password" minlength="8" required>')}
    ${label('Class', '<input name="class_name" required>')}<button>Add teacher</button></form></details>
    <div class="card"><h3>Give a teacher a class</h3><form id="assign">${label('Teacher', `<select name="teacher_id" required>${options(staff.map(p => [p.id, p.full_name]))}</select>`)}
    ${label('Class', '<input name="class_name" required>')}<button>Assign class</button></form>
    ${links.map(l => `<p>${esc(staff.find(p => p.id === l.teacher_id)?.full_name)}: Class ${esc(l.class_name)} <button class="light" data-t="${l.teacher_id}" data-c="${esc(l.class_name)}">Remove</button></p>`).join('')}</div>
    <div class="card"><h3>Backup</h3>${['students','attendance','payments','fee_rates'].map(t => `<button data-x="${t}">Export ${t.replace('_', ' ')}</button>`).join(' ')}</div>`;
  el.querySelector('#assign').onsubmit = async e => {
    e.preventDefault();
    const row = Object.fromEntries(new FormData(e.target));
    check(await db.from('profiles').update({ role: 'teacher' }).eq('id', row.teacher_id));
    check(await db.from('teacher_classes').upsert(row));
    this.render(el, user);
  };
  el.querySelector('#new').onsubmit = async e => {
    e.preventDefault();
    const button = e.target.querySelector('button');
    button.disabled = true;
    const { error } = await db.functions.invoke('add-teacher', { body: Object.fromEntries(new FormData(e.target)) });
    button.disabled = false;
    if (error) return alert((await error.context?.json?.().catch(() => null))?.error || error.message);
    alert('Teacher added'); this.render(el, user);
  };
  el.onclick = async e => {
    const { x, t, c } = e.target.dataset;
    if (x) download(x, await all(x, x === 'attendance' ? ['date', 'student_id'] : ['id']));
    if (t) { check(await db.from('teacher_classes').delete().match({ teacher_id: t, class_name: c })); this.render(el, user); }
  };
} };
