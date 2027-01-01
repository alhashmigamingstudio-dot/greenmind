import * as THREE from 'three';
import { store } from './store.js';

const info = {
  catch: ['♻️ Recycle Rush', 'Drag the bin. Catch bottles, cans and boxes in a row for combos. Avoid red batteries. Pink gem: extra life. Purple ring: magnet.'],
  smog: ['🛡️ Smog Defender', 'Tap smog before it reaches your planet. Big dark clouds need 3 taps. A gold orb clears the sky.']
};

export function games(view) {
  view.innerHTML = `<h2>Eco games</h2><div class="chips">${Object.entries(info).map(([k, v]) => `<button data-g="${k}">${v[0]}</button>`).join('')}</div>
    <p id="how">Choose a game.</p><p id="hud" role="status" style="font-weight:700"></p>
    <div class="chips"><button id="pause" hidden>Pause</button></div><div id="game"></div>`;
  const $ = s => view.querySelector(s);
  let run;
  view.querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
    run?.stop();
    const g = b.dataset.g;
    $('#how').textContent = info[g][1];
    $('#pause').hidden = false; $('#pause').textContent = 'Pause';
    try { run = play($('#game'), $('#hud'), g); $('#game').scrollIntoView({ block: 'nearest' }); }
    catch { $('#hud').textContent = '3D is not available on this device.'; }
  });
  $('#pause').onclick = e => { if (run) e.target.textContent = run.toggle() ? 'Resume' : 'Pause'; };
  return () => run?.stop();
}

function play(host, hud, game) {
  host.style.display = 'block';
  const W = host.clientWidth, H = host.clientHeight;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); r.setSize(W, H);
  r.domElement.style.touchAction = 'none';
  host.append(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, W / H, .1, 80);
  cam.position.z = 11;
  const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(3, 4, 6);
  scene.add(sun, new THREE.HemisphereLight(0xeafff2, 0x14452f, 1.6));

  const mesh = (geo, color, parent = scene, y = 0, glow = 0) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: .4, metalness: .25, emissive: color, emissiveIntensity: glow }));
    m.position.y = y; parent.add(m); return m;
  };
  const drop = o => { o.removeFromParent(); o.traverse(c => { c.geometry?.dispose(); c.material?.dispose(); }); };
  const cyl = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 16);
  const ball = (s, d = 1) => new THREE.IcosahedronGeometry(s, d);
  const halfW = Math.tan(cam.fov * Math.PI / 360) * cam.position.z * cam.aspect - .6;

  const starGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(360).map((_, i) => (Math.random() - .5) * (i % 3 === 2 ? 6 : 22) - (i % 3 === 2 ? 8 : 0)), 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0x8fe3b0, size: .08 }));
  scene.add(stars);

  let audio;
  try { audio = new AudioContext(); } catch { /* silent */ }
  const beep = (f, d = .1) => {
    if (!audio) return;
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = f; g.gain.value = .08;
    g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + d);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + d);
  };

  let score = 0, lives = game === 'catch' ? 3 : 5, combo = 0, t = 0, wait = 0, level = 1, magnet = 0, shake = 0, last, paused = false, over = false;
  let best = Number(store.get('best2-' + game)) || 0;
  const items = [], bits = [];
  const burst = (p, color) => {
    for (let i = 0; i < 10; i++) {
      const m = mesh(ball(.09, 0), color, scene, 0, .6);
      m.position.copy(p); m.userData = { v: new THREE.Vector3().randomDirection().multiplyScalar(4), life: .6 }; bits.push(m);
    }
  };
  const hurt = () => { lives--; combo = 0; shake = .35; beep(110, .25); navigator.vibrate?.(120); };
  const gain = n => { combo++; score += n * Math.min(5, 1 + Math.floor(combo / 5)); beep(440 + Math.min(combo, 20) * 30); };

  let bin, planet;
  if (game === 'catch') {
    bin = new THREE.Group(); bin.position.y = -4; scene.add(bin);
    const body = mesh(cyl(.8, .55, 1.1), 0x0f9d68, bin); body.geometry.dispose();
    body.geometry = new THREE.CylinderGeometry(.8, .55, 1.1, 20, 1, true); body.material.side = THREE.DoubleSide;
    mesh(new THREE.TorusGeometry(.8, .07, 8, 28), 0x6fd68a, bin, .55, .5).rotation.x = Math.PI / 2;
  } else {
    planet = new THREE.Group(); scene.add(planet);
    mesh(ball(1.6, 3), 0x1d6f8c, planet);
    for (let i = 0; i < 14; i++) {
      const land = mesh(ball(.5, 1), 0x3fa65f, planet);
      land.position.randomDirection().multiplyScalar(1.22);
    }
  }

  function spawn() {
    const o = new THREE.Group(), roll = Math.random();
    let kind;
    if (game === 'catch') {
      kind = roll < .04 ? 'heart' : roll < .09 ? 'magnet' : roll < .09 + Math.min(.25 + level * .03, .45) ? 'bad' : 'good';
      if (kind === 'heart') mesh(new THREE.OctahedronGeometry(.4), 0xff6fa5, o, 0, .5);
      else if (kind === 'magnet') mesh(new THREE.TorusGeometry(.32, .12, 8, 20), 0xa77bff, o, 0, .5);
      else if (kind === 'bad') { mesh(cyl(.25, .25, .8), 0xd9483b, o, 0, .2); mesh(cyl(.1, .1, .16), 0xdddddd, o, .48); }
      else {
        const type = Math.floor(Math.random() * 3);
        if (type === 0) { mesh(cyl(.27, .27, .7), 0x3b8fd6, o); mesh(cyl(.1, .27, .25), 0x3b8fd6, o, .47); mesh(cyl(.12, .12, .12), 0xffffff, o, .65); }
        else if (type === 1) { mesh(cyl(.3, .3, .65), 0xc5ced3, o); mesh(cyl(.31, .31, .22), 0x0f9d68, o); }
        else { mesh(new THREE.BoxGeometry(.6, .6, .6), 0xc69a62, o); mesh(new THREE.BoxGeometry(.62, .12, .62), 0xeadcc0, o); }
      }
      o.position.set((Math.random() * 2 - 1) * halfW, 6, 0);
    } else {
      kind = roll < .06 ? 'gold' : roll < .06 + Math.min(level * .05, .3) ? 'boss' : 'smog';
      const s = kind === 'boss' ? .7 : .45, color = kind === 'gold' ? 0xf2b829 : kind === 'boss' ? 0x4b4552 : 0x9aa0a3;
      for (const [x, y, k] of [[0, 0, 1], [-.7, -.15, .7], [.7, -.1, .65]]) {
        if (kind === 'gold' && x) continue;
        mesh(ball(s * k), color, o, y * s, kind === 'gold' ? .6 : 0).position.x = x * s;
      }
      const a = Math.random() * Math.PI * 2;
      o.position.set(Math.cos(a) * (halfW + .3), Math.sin(a) * 5.5, 1);
    }
    o.userData = { kind, hp: kind === 'boss' ? 3 : 1 };
    scene.add(o); items.push(o);
  }

  const take = (o, color) => { burst(o.position, color); items.splice(items.indexOf(o), 1); drop(o); };
  const ray = new THREE.Raycaster(), point = new THREE.Vector2();
  function input(e) {
    if (over || paused) return;
    audio?.resume();
    const box = r.domElement.getBoundingClientRect();
    point.set((e.clientX - box.left) / box.width * 2 - 1, -(e.clientY - box.top) / box.height * 2 + 1);
    if (game === 'catch') { bin.position.x = THREE.MathUtils.clamp(point.x * (halfW + .6), -halfW, halfW); return; }
    if (e.type !== 'pointerdown') return;
    ray.setFromCamera(point, cam);
    let o = ray.intersectObjects(items, true)[0]?.object;
    while (o && !items.includes(o)) o = o.parent;
    if (!o) { combo = 0; return; }
    if (--o.userData.hp > 0) { o.scale.multiplyScalar(.82); beep(200); return; }
    if (o.userData.kind === 'gold') { gain(5); [...items].forEach(c => take(c, 0xf2b829)); return; }
    gain(o.userData.kind === 'boss' ? 5 : 1); take(o, 0xcfd6d9);
    const tree = mesh(new THREE.ConeGeometry(.13, .38, 7), 0x6fd68a, planet);
    const dir = new THREE.Vector3().randomDirection();
    dir.z = Math.abs(dir.z); dir.applyQuaternion(planet.quaternion.clone().invert());
    tree.position.copy(dir).multiplyScalar(1.8);
    tree.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  }
  r.domElement.onpointerdown = r.domElement.onpointermove = input;

  function update(dt) {
    t += dt; wait -= dt; magnet = Math.max(0, magnet - dt);
    const up = 1 + Math.floor(t / 15);
    if (up > level) { level = up; beep(880, .3); }
    if (wait <= 0) { spawn(); wait = Math.max(.4, 1.15 - level * .1); }
    for (const o of [...items]) {
      if (!items.includes(o)) continue;
      const k = o.userData.kind;
      if (game === 'catch') {
        o.position.y -= dt * (2.6 + level * .5);
        o.rotation.x += dt * 2; o.rotation.z += dt;
        if (magnet && k === 'good') o.position.x += (bin.position.x - o.position.x) * dt * 3;
        if (Math.abs(o.position.y + 3.5) < .4 && Math.abs(o.position.x - bin.position.x) < .9) {
          if (k === 'bad') hurt(); else if (k === 'heart') { lives++; beep(660, .3); } else if (k === 'magnet') { magnet = 6; beep(520, .3); } else gain(1);
          take(o, k === 'bad' ? 0xd9483b : 0x6fd68a);
        } else if (o.position.y < -6) { if (k === 'good') combo = 0; items.splice(items.indexOf(o), 1); drop(o); }
      } else {
        o.position.addScaledVector(o.position.clone().normalize(), -dt * (.8 + level * .18));
        if (o.position.length() < 2.1) { if (k !== 'gold') hurt(); take(o, 0xd9483b); }
      }
    }
    if (planet) planet.rotation.y += dt * .3;
  }

  r.setAnimationLoop(ms => {
    const dt = Math.min((ms - (last ?? ms)) / 1000, .05); last = ms;
    if (!paused) {
      if (!over) update(dt);
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i]; b.userData.life -= dt; b.position.addScaledVector(b.userData.v, dt); b.scale.multiplyScalar(.95);
        if (b.userData.life <= 0) { drop(b); bits.splice(i, 1); }
      }
      stars.rotation.z += dt * .02;
      shake = Math.max(0, shake - dt);
      cam.position.x = shake ? (Math.random() - .5) * shake : 0;
      if (lives <= 0 && !over) { over = true; best = Math.max(best, score); store.set('best2-' + game, String(best)); }
      hud.textContent = over ? `Game over! Score ${score} · Best ${best}. Tap the game button to replay.`
        : `${'❤️'.repeat(Math.min(lives, 6))} · Score ${score} · Level ${level}${combo >= 5 ? ` · Combo x${Math.min(5, 1 + Math.floor(combo / 5))}` : ''}${magnet ? ' · 🧲' : ''} · Best ${Math.max(best, score)}`;
    }
    r.render(scene, cam);
  });

  return {
    toggle: () => (paused = !paused),
    stop() {
      r.setAnimationLoop(null);
      scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
      audio?.close(); r.dispose(); r.forceContextLoss(); r.domElement.remove();
    }
  };
}
