export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
export const students = async all => (await all('students', ['class_name', 'roll_no', 'id'])).filter(s => s.active);
export const options = (list, chosen) => list.map(([v, t]) => `<option value="${esc(v)}" ${v === chosen ? 'selected' : ''}>${esc(t)}</option>`).join('');
export const money = n => '₹' + Number(n).toLocaleString('en-IN');
export const label = (text, control) => `<label class="field"><span>${text}</span>${control}</label>`;
export const tile = (text, value, tone = '') => `<div class="tile ${tone}"><b>${value}</b>${text}</div>`;
export function months() { // 18 months back to 3 ahead
  const [y, m] = today().split('-').map(Number);
  return Array.from({ length: 22 }, (_, i) => {
    const d = new Date(Date.UTC(y, m - 1 + 3 - i, 1));
    return [d.toISOString().slice(0, 7), d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' })];
  });
}
export function download(name, rows) {
  if (!rows.length) return alert('Nothing to export');
  const cell = v => `"${String(v ?? '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const csv = [Object.keys(rows[0]), ...rows.map(Object.values)].map(r => r.map(cell).join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' }));
  a.download = `${name}-${today()}.csv`; a.click();
}
