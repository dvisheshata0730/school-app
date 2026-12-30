import { db, check } from './lib/supabase.js';
import features from './features/index.js';
import './style.css';
import school from './school.js';
import { landing } from './landing.js';
document.title = school.name;
const app = document.querySelector('#app');
async function start() {
  const { data: { session } } = await db.auth.getSession();
  if (!session) return landing(app, start);
  const user = check(await db.from('profiles').select('*').eq('id', session.user.id).single());
  const mine = features.filter(f => f.roles.includes(user.role));
  app.innerHTML = `<header><div><h1>🏫 ${school.name}</h1><p>Signed in as ${user.role}</p></div><button id="out">Log out</button></header>
    <nav>${mine.map((f, i) => `<button data-i="${i}"><span>${f.icon}</span>${f.title}</button>`).join('')}</nav><main></main>`;
  const show = i => {
    app.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.i == i));
    const main = document.createElement('main');
    app.querySelector('main').replaceWith(main);
    mine[i].render(main, user);
  };
  app.onclick = async e => {
    const b = e.target.closest('header button, nav button');
    if (b?.id === 'out') { await db.auth.signOut(); start(); }
    else if (b) show(b.dataset.i);
  };
  if (mine.length) show(0); else app.querySelector('main').textContent = 'Your account is waiting for the admin.';
}
start();
