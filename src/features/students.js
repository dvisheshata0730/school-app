import { db, check, all } from '../lib/supabase.js';
import { esc, students, label, tile } from '../lib/ui.js';
const fields = [['student_code','Student ID'],['name','Student name'],['class_name','Class'],['roll_no','Roll number'],
  ['parent_name','Parent name'],['parent_phone','Parent phone']];
export default { title: 'Students', icon: '🎒', roles: ['admin','teacher'], async render(el, user) {
  const list = await students(all), admin = user.role === 'admin';
  el.innerHTML = `<div class="tiles">${tile('Students', list.length)}${tile('Classes', new Set(list.map(s => s.class_name)).size, 'gold')}</div>
    ${admin ? `<details class="card"><summary>➕ Add or edit student</summary><form>${
      fields.map(([k, t]) => label(t, `<input name="${k}" ${['student_code','name','class_name'].includes(k) ? 'required' : ''}>`)).join('')
    }<button>Save student</button></form></details>` : ''}
    <input id="find" placeholder="🔍 Search by name or class"><div id="list"></div>`;
  const draw = text => el.querySelector('#list').innerHTML = list
    .filter(s => `${s.name} ${s.class_name}`.toLowerCase().includes(text.toLowerCase()))
    .map(s => `<div class="card person"><div class="avatar">${esc(s.name[0]?.toUpperCase())}</div><div>
      <h3>${esc(s.name)}</h3><dl>${fields.filter(([k]) => k !== 'name').map(([k, t]) => `<dt>${t}</dt><dd>${esc(s[k]) || '-'}</dd>`).join('')}</dl>
      ${admin ? `<button class="light" data-id="${s.id}">Edit</button>` : ''}</div></div>`).join('') || '<p class="card">No students found.</p>';
  draw('');
  el.querySelector('#find').oninput = e => draw(e.target.value);
  if (!admin) return;
  const form = el.querySelector('form');
  el.querySelector('#list').onclick = e => {
    const s = list.find(x => x.id == e.target.dataset.id);
    if (!s) return;
    fields.forEach(([k]) => form.elements[k].value = s[k] ?? '');
    el.querySelector('details').open = true; form.scrollIntoView();
  };
  form.onsubmit = async e => {
    e.preventDefault();
    const row = Object.fromEntries(new FormData(form));
    row.roll_no = row.roll_no || null;
    check(await db.from('students').upsert(row, { onConflict: 'student_code' }));
    this.render(el, user);
  };
} };
