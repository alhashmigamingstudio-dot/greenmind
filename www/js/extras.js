import { store, api } from './store.js';
import { stats } from './learn.js';
import { isUrdu } from './i18n.js';

const today = () => new Date().toDateString();
const prog = () => ({ lessons: [], quizzes: {}, done: {}, bonus: 0, scans: {}, ...store.json('progress', {}) });
const save = p => store.set('progress', JSON.stringify(p));
const points = () => stats().points + (prog().bonus || 0);
const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
const lang = () => isUrdu() ? ' Answer in Urdu.' : '';
const ask = async (content, image) => (await api('chat', 'POST', { messages: [{ role: 'user', content }], image })).reply.replace(/\*\*/g, '');
const json = async url => { const r = await fetch(url); if (!r.ok) throw new Error('Service unavailable.'); return r.json(); };

function streakDays() {
  const days = new Set(store.json('days', [])), d = new Date();
  let n = 0;
  while (days.has(d.toDateString())) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

const screens = {
  Streak(box) {
    const n = streakDays(), p = prog(), got = p.claimed === today();
    box.innerHTML = `<p class="big">🔥 ${n}</p><p>days in a row · ${points()} points</p>
      <p>${[3, 7, 30].map(d => `${n >= d ? '🏅' : '🔒'} ${d}-day badge`).join('<br>')}</p><button class="btn" ${got ? 'disabled' : ''}>${got ? 'Reward claimed today' : 'Claim daily reward'}</button>`;
    box.querySelector('button').onclick = () => { const q = prog(); q.claimed = today(); q.bonus += 5 + Math.min(n, 10); save(q); screens.Streak(box); };
  },
  async Jungle(box) {
    const p = prog(), count = Object.values(p.done).flat().length + Object.values(p.scans).reduce((a, b) => a + b, 0);
    box.innerHTML = `<p>🌳 ${count} trees. Finish challenges and scans to grow more.</p><div style="height:20rem"></div>`;
    const host = box.lastElementChild;
    try {
      const THREE = await import('three');
      if (!host.isConnected) return;
      const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      r.setSize(host.clientWidth, host.clientHeight); host.append(r.domElement);
      const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, host.clientWidth / host.clientHeight, .1, 80), land = new THREE.Group();
      cam.position.set(0, 6, 11); cam.lookAt(0, 0, 0);
      scene.add(land, new THREE.HemisphereLight(0xffffff, 0x14452f, 2.5));
      const add = (geo, color, x, y, z) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, flatShading: true })); m.position.set(x, y, z); land.add(m); };
      add(new THREE.CylinderGeometry(5, 4.3, .6, 32), 0x4f9d5c, 0, -.3, 0);
      for (let i = 0; i < Math.min(count, 120); i++) {
        const a = i * 2.4, d = .42 * Math.sqrt(i), s = .7 + (i % 4) * .15, x = Math.cos(a) * d, z = Math.sin(a) * d;
        add(new THREE.CylinderGeometry(.07, .1, .5 * s, 6), 0x7a5233, x, .25 * s, z);
        add(new THREE.ConeGeometry(.35 * s, .9 * s, 7), [0x14633f, 0x1f8a55, 0x6fbf5a][i % 3], x, .9 * s, z);
      }
      r.setAnimationLoop(t => {
        if (!host.isConnected) { r.setAnimationLoop(null); r.dispose(); r.forceContextLoss(); return; }
        land.rotation.y = t / 4000; r.render(scene, cam);
      });
    } catch { host.textContent = '3D is not available.'; }
  },
  Scanner(box) {
    box.innerHTML = `<label>Photograph your waste (+5 points)<input type="file" accept="image/*" capture="environment"></label><p role="status" style="white-space:pre-wrap"></p>`;
    const out = box.querySelector('p');
    box.querySelector('input').onchange = async e => {
      const file = e.target.files[0];
      if (!file) return;
      out.textContent = 'Scanning…';
      try {
        const img = await createImageBitmap(file), k = Math.min(1, 1024 / Math.max(img.width, img.height));
        const c = Object.assign(document.createElement('canvas'), { width: img.width * k, height: img.height * k });
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        out.textContent = await ask('Name this waste item, its category and how to dispose of it. Be brief.' + lang(), c.toDataURL('image/jpeg', .8).split(',')[1]);
        const p = prog(), n = p.scans[today()] || 0;
        if (n < 5) { p.scans[today()] = n + 1; p.bonus += 5; save(p); }
      } catch (err) { out.textContent = err.message; }
      e.target.value = '';
    };
  },
  Voice(box) {
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    box.innerHTML = `<button class="btn">🎤 Speak</button><p></p><p role="status" style="white-space:pre-wrap"></p>`;
    const [you, out] = box.querySelectorAll('p');
    box.querySelector('button').onclick = () => {
      if (!Rec) { out.textContent = 'Voice input is not supported on this phone.'; return; }
      window.speechSynthesis?.cancel();
      const rec = new Rec(); rec.lang = isUrdu() ? 'ur-PK' : 'en-US';
      out.textContent = 'Listening…';
      rec.onerror = () => { out.textContent = 'Could not hear you. Allow the microphone and try again.'; };
      rec.onresult = async e => {
        you.textContent = e.results[0][0].transcript; out.textContent = 'Thinking…';
        try {
          out.textContent = await ask(you.textContent + ' (Answer in under 60 words.)' + lang());
          if (window.speechSynthesis && out.isConnected) { const u = new SpeechSynthesisUtterance(out.textContent); u.lang = rec.lang; speechSynthesis.speak(u); }
        } catch (err) { out.textContent = err.message; }
      };
      rec.start();
    };
  },
  async 'AI quiz'(box) {
    box.textContent = 'Making today’s question…';
    try {
      const key = 'quiz-' + isUrdu(), p = prog();
      let q = store.json(key, null);
      if (q?.day !== today()) {
        const text = await ask('Write one new environment quiz question. Reply with JSON only: {"q":"","options":["","",""],"answer":0}' + lang());
        q = { ...JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)), day: today() };
        if (!q.q || q.options?.length !== 3 || ![0, 1, 2].includes(q.answer)) throw new Error('Bad question. Try again.');
        store.set(key, JSON.stringify(q));
      }
      box.textContent = '';
      const out = el('p', p.quizDay === today() ? 'Already answered today.' : '');
      box.append(el('h3', q.q), ...q.options.map((o, i) => Object.assign(el('button', o), { className: 'btn', onclick: () => {
        const now = prog();
        if (now.quizDay === today()) return;
        now.quizDay = today(); if (i === q.answer) now.bonus += 10; save(now);
        out.textContent = i === q.answer ? 'Correct! +10 points' : 'Answer: ' + q.options[q.answer];
      } })), out, el('small', 'AI questions can be wrong.'));
    } catch (err) { box.textContent = err instanceof SyntaxError ? 'Bad question. Try again.' : err.message; }
  },
  Air(box) {
    box.innerHTML = `<form><label>City<input maxlength="60"></label><button class="btn">Check air</button></form><div role="status"></div>`;
    const input = box.querySelector('input'), out = box.querySelector('div');
    input.value = store.get('city') || '';
    box.querySelector('form').onsubmit = async e => {
      e.preventDefault(); out.textContent = 'Loading…';
      try {
        const g = (await json(`https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(input.value.trim())}`)).results?.[0];
        if (!g) throw new Error('City not found.');
        const c = (await json(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${g.latitude}&longitude=${g.longitude}&current=us_aqi,pm2_5`)).current;
        const v = c.us_aqi, label = v <= 50 ? '🟢 Good' : v <= 100 ? '🟡 Moderate' : v <= 150 ? '🟠 Unhealthy for sensitive people' : v <= 200 ? '🔴 Unhealthy' : '🟣 Very unhealthy';
        out.innerHTML = `<p class="big">AQI ${Math.round(v)}</p><p>${label} · PM2.5 ${c.pm2_5} µg/m³</p><p>${v > 150 ? 'Smog alert: limit time outdoors and wear a well-fitted mask.' : v > 100 ? 'Children, elderly and people with breathing problems should reduce outdoor activity.' : 'Fine for normal outdoor activity.'}</p><small>Model estimate from Open-Meteo.</small>`;
      } catch (err) { out.textContent = err.message; }
    };
  },
  Report(box) {
    const month = new Date().getMonth();
    const log = store.json('activity', []).filter(a => new Date(a.at).getMonth() === month);
    const bars = type => {
      const rows = log.filter(a => a.type === type).slice(0, 6).reverse(), max = Math.max(1, ...rows.map(a => parseFloat(a.summary)));
      return `<h3>${type}</h3>` + (rows.map(a => `<div class="bar">${a.summary}<i style="width:${parseFloat(a.summary) / max * 100}%"></i></div>`).join('') || '<p>Use the calculator in Tools first.</p>');
    };
    box.innerHTML = bars('Carbon') + bars('Energy') + '<button class="btn">Share my card</button>';
    box.querySelector('button').onclick = () => {
      const c = Object.assign(document.createElement('canvas'), { width: 800, height: 800 }), x = c.getContext('2d');
      x.fillStyle = '#14452f'; x.fillRect(0, 0, 800, 800); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = 'bold 60px sans-serif';
      ['GreenMind AI 🌱', `${points()} points`, `🔥 ${streakDays()} day streak`, `${log.length} green actions this month`].forEach((t, i) => x.fillText(t, 400, 170 + i * 150, 740));
      c.toBlob(async b => {
        const file = new File([b], 'greenmind.png', { type: 'image/png' });
        if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] }).catch(() => {});
        else Object.assign(document.createElement('a'), { href: URL.createObjectURL(b), download: file.name }).click();
      });
    };
  },
  Bill(box) {
    box.innerHTML = `<label>Units (kWh) this month<input type="number" min="0" inputmode="decimal"></label><label>Your rate per unit (Rs)<input type="number" min="0" inputmode="decimal"></label><p role="status"></p><small>Estimate only. Taxes, slabs and fixed charges are not included.</small>`;
    const [u, rate] = box.querySelectorAll('input');
    u.oninput = rate.oninput = () => { box.querySelector('p').textContent = u.value > 0 && rate.value > 0 ? `About Rs ${Math.round(u.value * rate.value)}. Saving 10% keeps about Rs ${Math.round(u.value * rate.value / 10)}.` : ''; };
  },
  async Ranks(box) {
    box.textContent = 'Loading…';
    try {
      const { top } = await api('board');
      box.innerHTML = '<p>Just for fun. Joining shows your display name and points to other users.</p><button class="btn">Join or update my score</button><ol></ol>';
      box.querySelector('ol').append(...top.map(r => el('li', `${r.name}: ${r.points}`)));
      box.querySelector('button').onclick = async () => {
        try { await api('board', 'POST', { name: store.get('name') || 'Green user', points: points() }); screens.Ranks(box); }
        catch (err) { box.append(el('p', err.message)); }
      };
    } catch (err) { box.textContent = err.message; }
  }
};

export function more(view) {
  view.innerHTML = `<h2>More</h2><div class="chips">${Object.keys(screens).map(k => `<button data-s="${k}">${k}</button>`).join('')}</div><div id="x"></div>`;
  view.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
    window.speechSynthesis?.cancel();
    const box = el('section', ''); box.className = 'panel';
    view.querySelector('#x').replaceChildren(box);
    screens[b.dataset.s](box);
  });
  view.querySelector('[data-s]').click();
  return () => window.speechSynthesis?.cancel();
}
