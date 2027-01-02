import { store, signIn, signOut, deleteAccount } from './store.js';
import { stats } from './learn.js';
import { weather } from './weather.js';

const tips = [
  'Switch off devices at the socket to cut standby power.',
  'Walk or cycle for short trips when it is safe to.',
  'Keep food waste out of the recycling bin.',
  'Run washing machines with full loads.',
  'Carry a refillable bottle and a cloth bag.',
  'LED bulbs use far less electricity than incandescent ones.',
  'Fix dripping taps early to save water.'
];

export function home(view) {
  const day = Math.floor(Date.now() / 864e5);
  view.innerHTML = `
    <h2 id="hello"></h2>
    <div id="globe" role="img" aria-label="Rotating 3D planet with trees. Drag to turn it."></div>
    <a class="panel wide play" href="#more"><h3>✨ More</h3><p>Streak, jungle, scanner, voice, AI quiz, air, report, bill, ranks</p></a>
    <section class="panel" id="weather"></section>
    <a class="panel wide play" href="#games"><h3>🎮 Eco games</h3><p>Two 3D games: catch recyclables and clear smog</p></a>
    <section class="panel"><h3>Today's green tip</h3><p>${tips[day % tips.length]}</p></section>
    <div class="cards">
      <a class="panel wide" href="#tools"><h3>Green tools</h3><p>Carbon, waste and energy</p></a>
      <a class="panel" href="#assistant"><h3>Assistant</h3><p>Ask green questions</p></a>
      <a class="panel" href="#learn"><h3>Learn</h3><p>Courses and challenges</p></a>
    </div>`;
  weather(view.querySelector('#weather'));
  const name = store.get('name');
  view.querySelector('#hello').textContent = name ? `Hello, ${name}` : 'Hello, green starter';
  const host = view.querySelector('#globe');
  let dispose, gone = false;
  import('./home3d.js')
    .then(m => { if (!gone) dispose = m.createGlobe(host); })
    .catch(() => { host.textContent = '3D view is not available on this device.'; });
  return () => { gone = true; dispose?.(); };
}

export function profile(view) {
  const s = stats(), signed = !!store.get('token');
  const activity = store.json('activity', []), saved = store.json('saved', []);
  const carbon = activity.find(a => a.type === 'Carbon');
  view.innerHTML = `
    <section class="panel"><h2>Your profile</h2>
      <form id="form" novalidate><label>Display name<input id="name" maxlength="40" autocomplete="nickname"></label><button>Save name</button><p id="msg" role="status"></p></form></section>
    <section class="panel"><h3>Account</h3>${signed ? '<p>Signed in. Progress syncs to the server.</p><button id="out" class="btn">Sign out</button> <button id="del" class="btn">Delete account</button>' : `
      <form id="auth" novalidate><label>Email<input id="email" type="email" autocomplete="email"></label><label>Password (8+ characters)<input id="pass" type="password" autocomplete="current-password"></label>
      <button value="login">Sign in</button><button value="register">Create account</button></form>`}<p id="amsg" role="status"></p></section>
    <section class="panel"><h3>Your statistics</h3><p>${s.points} points, ${s.tasks} challenges, ${s.lessons} lessons, ${store.json('days', []).length} days opened</p>
      <p id="co2"></p><p>Badges: ${s.badges.filter(b => b[1]).map(b => b[0]).join(', ') || 'none yet'}</p></section>
    <section class="panel"><h3>Saved recommendations</h3><div id="saved"></div></section>
    <section class="panel"><h3>Activity history</h3><div id="history"></div></section>`;
  const $ = q => view.querySelector(q);
  const list = (el, items, empty) => (items.length ? items : [empty]).forEach(t =>
    el.append(Object.assign(document.createElement('p'), { textContent: t })));
  list($('#saved'), saved, 'Save an answer in the Assistant to see it here.');
  list($('#history'), activity.slice(0, 15).map(a => `${new Date(a.at).toLocaleDateString()}: ${a.type}, ${a.summary}`), 'No activity yet.');
  $('#co2').textContent = carbon ? `Latest footprint: ${carbon.summary}` : 'No footprint calculated yet.';
  $('#name').value = store.get('name') || '';
  $('#form').onsubmit = e => {
    e.preventDefault();
    const name = $('#name').value.trim();
    $('#msg').textContent = !name ? 'Enter a name first.' : store.set('name', name) ? 'Name saved.' : 'This device blocked saving.';
  };
  const run = async (fn) => {
    const buttons = view.querySelectorAll('button');
    buttons.forEach(b => b.disabled = true);
    $('#amsg').textContent = 'Please wait…';
    try { await fn(); if (view.isConnected) dispatchEvent(new Event('hashchange')); }
    catch (err) { $('#amsg').textContent = err.message; }
    finally { buttons.forEach(b => b.disabled = false); }
  };
  if (signed) {
    $('#out').onclick = () => run(signOut);
    $('#del').onclick = e => {
      if (e.target.dataset.sure) run(deleteAccount);
      else { e.target.dataset.sure = 1; e.target.textContent = 'Tap again to delete permanently'; }
    };
  }
  else $('#auth').onsubmit = e => {
    e.preventDefault();
    run(() => signIn(e.submitter?.value || 'login', $('#email').value, $('#pass').value));
  };
}
