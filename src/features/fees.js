import { db, check, all } from '../lib/supabase.js';
import { esc, today, options, months, money, students, label, tile } from '../lib/ui.js';
export default { title: 'Fees', icon: '💰', roles: ['admin'], async render(el, user, month = today().slice(0, 7)) {
  const list = await students(all), rates = await all('fee_rates', ['from_month', 'id']), pays = await all('payments', ['id']);
  const rate = (id, m) => Number(rates.filter(r => r.student_id === id && r.from_month <= m).at(-1)?.amount || 0);
  const paid = (id, m) => pays.filter(p => p.student_id === id && p.month === m).reduce((t, p) => t + Number(p.amount), 0);
  const rows = list.map(s => {
    let earlier = 0;
    const start = rates.find(r => r.student_id === s.id)?.from_month;
    for (let m = start; m && m < month; ) {
      earlier += rate(s.id, m) - paid(s.id, m);
      const [y, n] = m.split('-').map(Number);
      m = new Date(Date.UTC(y, n, 1)).toISOString().slice(0, 7);
    }
    return { ...s, fee: rate(s.id, month), got: paid(s.id, month), earlier };
  });
  const sum = f => rows.reduce((t, r) => t + f(r), 0);
  const who = options(list.map(s => [s.id, `Class ${s.class_name} - ${s.name}`]));
  const monthBox = name => `<select name="${name}">${options(months(), month)}</select>`;
  el.innerHTML = `<div class="card">${label('Show fees for', monthBox('view'))}</div>
    <div class="tiles">${tile('Expected', money(sum(r => r.fee)))}${tile('Received', money(sum(r => r.got)), 'green')}${tile('Pending', money(sum(r => Math.max(r.fee - r.got, 0))), 'red')}</div>
    <details class="card"><summary>✅ Record payment</summary><form id="pay">
      ${label('Student', `<select name="student_id">${who}</select>`)}${label('Fee month', monthBox('month'))}
      ${label('Amount ₹', '<input name="amount" type="number" min="1" step="0.01" required>')}
      ${label('Paid on', `<input name="paid_on" type="date" value="${today()}" required>`)}
      ${label('Mode', `<select name="mode">${options([['Cash','Cash'],['UPI','UPI'],['Bank','Bank']])}</select>`)}<button>Record payment</button></form></details>
    <details class="card"><summary>✏️ Set or change monthly fee</summary><form id="rate">
      ${label('Student', `<select name="student_id">${who}</select>`)}
      <label><input type="checkbox" name="whole"> Apply to this student's whole class</label>
      ${label('Starting from', monthBox('from_month'))}${label('Monthly fee ₹', '<input name="amount" type="number" min="0" required>')}<button>Save fee</button></form></details>
    ${rows.map(r => `<div class="card"><h3>${esc(r.name)} <small>Class ${esc(r.class_name)}</small></h3>
      <dl><dt>Monthly fee</dt><dd>${r.fee ? money(r.fee) : 'Not set'}</dd><dt>Paid</dt><dd>${money(r.got)}</dd><dt>Earlier pending</dt><dd>${money(Math.max(r.earlier, 0))}</dd></dl>
      ${r.fee ? `<span class="badge ${r.got >= r.fee ? 'green' : 'red'}">${r.got >= r.fee ? 'Paid' : 'Due ' + money(r.fee - r.got)}</span>` : ''}
      ${pays.filter(p => p.student_id === r.id && p.month === month).map(p => `<p>${money(p.amount)} on ${p.paid_on} (${esc(p.mode)}) <button class="light" data-del="${p.id}">Delete</button></p>`).join('')}</div>`).join('')}`;
  const again = m => this.render(el, user, m);
  el.querySelector('[name=view]').onchange = e => again(e.target.value);
  el.querySelector('#pay').onsubmit = async e => {
    e.preventDefault();
    check(await db.from('payments').insert(Object.fromEntries(new FormData(e.target))));
    alert('Payment recorded'); again(month);
  };
  el.querySelector('#rate').onsubmit = async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const one = list.find(s => s.id == f.student_id);
    const group = f.whole ? list.filter(s => s.class_name === one.class_name) : [one];
    check(await db.from('fee_rates').upsert(group.map(s => ({ student_id: s.id, from_month: f.from_month, amount: f.amount })), { onConflict: 'student_id,from_month' }));
    alert(`Fee saved for ${group.length} student(s)`); again(month);
  };
  el.onclick = async e => {
    if (!e.target.dataset.del || !confirm('Delete this payment?')) return;
    check(await db.from('payments').delete().eq('id', e.target.dataset.del)); again(month);
  };
} };
