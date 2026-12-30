import { createClient } from '@supabase/supabase-js';
export const db = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_KEY);
export function check({ data, error }) { if (error) { alert(error.message); throw error; } return data; }
// Supabase returns at most 1000 rows per request, so read in pages
export async function all(table, order) {
  let rows = [];
  for (let from = 0; ; from += 1000) {
    let q = db.from(table).select('*').range(from, from + 999);
    for (const col of order) q = q.order(col);
    const page = check(await q);
    rows = rows.concat(page);
    if (page.length < 1000) return rows;
  }
}
