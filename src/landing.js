import { db, check } from './lib/supabase.js';
import school from './school.js';
import { esc } from './lib/ui.js';
export function landing(app, done) {
  const cards = [['📘','English medium','Learning in English'], ['🤝','Co-educational','Boys and girls learn together'], ['🌱',school.classes,'From play group to class VIII']];
  app.innerHTML = `<header class="top"><h1>🏫 ${school.name}</h1><div><button data-go="in">Sign in</button> <button class="gold" data-go="up">Create account</button></div></header>
    <section class="hero"><i>✏️</i><i>📚</i><i>⭐</i><i>🎨</i>
      <h2>Welcome to ${school.name}</h2><p>${school.tagline}</p><p class="pill">${school.classes} · ${school.city}</p></section>
    <dialog><button class="light" data-go="close">✕</button><form></form></dialog>
    <div class="gallery">${school.photos.map(p => `<img src="${p}" alt="${school.name} campus" onerror="this.remove()">`).join('')}</div>
    <div class="features">${cards.map(([i, t, d]) => `<div class="card rise"><span>${i}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
    <footer class="card">${[school.name, school.address, school.city, school.phone].filter(Boolean).map(esc).join('<br>')}</footer>`;
  const box = app.querySelector('dialog'), form = box.querySelector('form');
  let mode;
  app.onclick = e => {
    const go = e.target.dataset.go;
    if (!go) return;
    if (go === 'close') return box.close();
    mode = go;
    form.innerHTML = `<h2>${go === 'in' ? 'Sign in' : 'Create staff account'}</h2>
      <input name="email" type="email" placeholder="Email" required>
      <input name="password" type="password" placeholder="Password" minlength="${go === 'up' ? 8 : 1}" required>
      <button>${go === 'in' ? 'Sign in' : 'Create account'}</button>`;
    box.showModal();
  };
  form.onsubmit = async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    const data = check(mode === 'in' ? await db.auth.signInWithPassword(f) : await db.auth.signUp(f));
    if (!data.session) return alert('Check your email to confirm your account, then sign in.');
    done();
  };
}
