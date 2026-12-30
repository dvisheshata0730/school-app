import { db, check, all } from '../lib/supabase.js';
import { esc, today, options, students } from '../lib/ui.js';
export default { title: 'Attendance', icon: '✅', roles: ['admin','teacher'], async render(el, user) {
  const list = await students(all);
  const classes = [...new Set(list.map(s => s.class_name))];
  if (!classes.length) return el.textContent = 'No students yet. An admin needs to add them or assign you a class.';
  el.innerHTML = `<select>${options(classes.map(c => [c, c]))}</select>
    <input type="date" value="${today()}" ${user.role === 'admin' ? '' : 'disabled'}>
    <p>Untick the absent students.</p><form></form>`;
  const pick = el.querySelector('select'), date = el.querySelector('input'), form = el.querySelector('form');
  async function draw() {
    const group = list.filter(s => s.class_name === pick.value);
    const saved = check(await db.from('attendance').select('student_id,present')
      .eq('date', date.value).in('student_id', group.map(s => s.id)));
    const map = new Map(saved.map(a => [a.student_id, a.present]));
    form.innerHTML = `<p>${saved.length ? 'Already saved for this date' : 'Not saved yet'}</p>` +
      group.map(s => `<label><input type="checkbox" value="${s.id}" ${map.get(s.id) === false ? '' : 'checked'}> ${esc(s.roll_no)} ${esc(s.name)}</label>`).join('') +
      '<button>Save attendance</button>';
  }
  pick.onchange = date.onchange = draw;
  form.onsubmit = async e => {
    e.preventDefault();
    const rows = [...form.querySelectorAll('input')].map(b => ({ student_id: +b.value, date: date.value, present: b.checked }));
    check(await db.from('attendance').upsert(rows));
    alert('Attendance saved'); draw();
  };
  await draw();
} };
