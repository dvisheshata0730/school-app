import { db, check, all } from '../lib/supabase.js';
import { options, months, today, students, label, tile } from '../lib/ui.js';
export default { title: 'Monthly view', icon: '📅', roles: ['admin','teacher'], async render(el) {
  const list = await students(all);
  if (!list.length) return el.textContent = 'No students to show yet.';
  el.innerHTML = `<div class="card">${label('Student', `<select id="s">${options(list.map(s => [s.id, `Class ${s.class_name} - ${s.name}`]))}</select>`)}
    ${label('Month', `<select id="m">${options(months(), today().slice(0, 7))}</select>`)}</div><div id="out"></div>`;
  const s = el.querySelector('#s'), m = el.querySelector('#m');
  async function draw() {
    const [y, mo] = m.value.split('-').map(Number);
    const days = new Date(Date.UTC(y, mo, 0)).getUTCDate(), first = new Date(Date.UTC(y, mo - 1, 1)).getUTCDay();
    const rows = check(await db.from('attendance').select('date,present').eq('student_id', s.value)
      .gte('date', `${m.value}-01`).lte('date', `${m.value}-${days}`));
    const map = new Map(rows.map(r => [Number(r.date.slice(8)), r.present]));
    const present = rows.filter(r => r.present).length, pct = rows.length ? Math.round(present * 100 / rows.length) : 0;
    el.querySelector('#out').innerHTML = `<div class="tiles">${tile('Present', present, 'green')}${tile('Absent', rows.length - present, 'red')}${tile('Attendance', rows.length ? pct + '%' : '-', 'gold')}</div>
      <progress max="100" value="${pct}"></progress><div class="card calendar">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => `<small>${d}</small>`).join('')}
      ${'<span></span>'.repeat(first)}${Array.from({ length: days }, (_, i) => {
        const p = map.get(i + 1);
        return `<div class="${p === true ? 'green' : p === false ? 'red' : ''}">${i + 1}<br>${p === true ? '✓' : p === false ? '✗' : ''}</div>`;
      }).join('')}</div>`;
  }
  s.onchange = m.onchange = draw;
  await draw();
} };
