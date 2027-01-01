import * as THREE from 'three';
import { store } from './store.js';

const info = {
  catch: ['Recycle Catcher', 'Drag to move the green bin. Catch blue bottles and silver cans. Avoid red batteries.'],
  smog: ['Smog Buster', 'Tap the grey smog clouds. Every cloud you clear grows a tree.']
};

export function games(view) {
  view.innerHTML = `<h2>Eco games</h2><div class="chips">${Object.entries(info).map(([k, v]) => `<button data-g="${k}">${v[0]}</button>`).join('')}</div>
    <p id="how">Choose a game.</p><p id="hud" role="status"></p><div id="game"></div>`;
  const $ = s => view.querySelector(s);
  let stop;
  view.querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
    stop?.();
    const g = b.dataset.g;
    $('#how').textContent = info[g][1];
    try { stop = play($('#game'), $('#hud'), g); } catch { $('#hud').textContent = '3D is not available on this device.'; }
  });
  return () => stop?.();
}

function play(host, hud, game) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  host.style.display = 'block'; const w = host.clientWidth, h = host.clientHeight;
  r.setSize(w, h); host.append(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, w / h, .1, 50);
  cam.position.z = 10;
  const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(3, 4, 5);
  scene.add(sun, new THREE.HemisphereLight(0xffffff, 0x14452f, 1.8));
  const mesh = (geo, color, parent = scene) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, flatShading: true })); parent.add(m); return m; };
  const remove = m => { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); };
  const halfW = Math.tan(cam.fov * Math.PI / 360) * cam.position.z * cam.aspect - .6;
  const items = [];
  let score = 0, time = 45, wait = 0, last, bin, planet;
  const ray = new THREE.Raycaster(), point = new THREE.Vector2();

  if (game === 'catch') {
    bin = mesh(new THREE.CylinderGeometry(.7, .5, 1, 16, 1, true), 0x0f9d68);
    bin.material.side = THREE.DoubleSide; bin.position.y = -3.6;
  } else {
    planet = mesh(new THREE.IcosahedronGeometry(1.8, 3), 0x1d8f6c);
  }

  function spawn() {
    let m;
    if (game === 'catch') {
      const kind = Math.floor(Math.random() * 3);
      m = mesh([new THREE.CylinderGeometry(.2, .28, .9, 10), new THREE.CylinderGeometry(.3, .3, .6, 14), new THREE.BoxGeometry(.5, .8, .5)][kind], [0x3b8fd6, 0xc5ced3, 0xd9483b][kind]);
      m.userData.good = kind < 2;
      m.position.set((Math.random() * 2 - 1) * halfW, 5, 0);
    } else {
      if (items.length >= 6) return;
      m = mesh(new THREE.IcosahedronGeometry(.5, 1), 0x8a8f92);
      m.userData.a = Math.random() * 6.28;
      m.userData.y = Math.random() * 6 - 3;
    }
    items.push(m);
  }

  function input(e) {
    if (time <= 0) return;
    const box = r.domElement.getBoundingClientRect();
    point.set((e.clientX - box.left) / box.width * 2 - 1, -(e.clientY - box.top) / box.height * 2 + 1);
    if (game === 'catch') { bin.position.x = Math.max(-halfW, Math.min(halfW, point.x * (halfW + .6))); return; }
    if (e.type !== 'pointerdown') return;
    ray.setFromCamera(point, cam);
    const hit = ray.intersectObjects(items, false)[0]?.object;
    if (!hit) return;
    items.splice(items.indexOf(hit), 1); remove(hit); score++;
    const dir = new THREE.Vector3().randomDirection();
    const tree = mesh(new THREE.ConeGeometry(.16, .45, 7), 0x6fd68a, planet);
    tree.position.copy(dir).multiplyScalar(1.95);
    tree.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  }
  r.domElement.style.touchAction = 'none';
  r.domElement.onpointerdown = r.domElement.onpointermove = input;

  r.setAnimationLoop(ms => {
    const dt = Math.min((ms - (last ?? ms)) / 1000, .05); last = ms;
    if (time > 0) {
      time -= dt; wait -= dt;
      if (wait <= 0) { spawn(); wait = .8; }
      for (let i = items.length - 1; i >= 0; i--) {
        const m = items[i];
        if (game === 'catch') {
          m.position.y -= dt * (3 + (45 - time) / 20); m.rotation.x += dt * 2;
          const caught = Math.abs(m.position.y + 3.2) < .35 && Math.abs(m.position.x - bin.position.x) < .8;
          if (caught) score = Math.max(0, score + (m.userData.good ? 1 : -3));
          if (caught || m.position.y < -5) { items.splice(i, 1); remove(m); }
        } else {
          m.userData.a += dt * .7;
          m.position.set(Math.cos(m.userData.a) * Math.min(halfW, 2.8), m.userData.y, Math.sin(m.userData.a) * 2.8);
        }
      }
      if (planet) planet.rotation.y += dt * .4;
      const best = Math.max(score, Number(store.get('best-' + game)) || 0);
      if (time <= 0) store.set('best-' + game, String(best));
      hud.textContent = time > 0 ? `Score ${score} · ${Math.ceil(time)}s · Best ${best}` : `Game over! Score ${score}. Best ${best}. Tap the game button to play again.`;
    }
    r.render(scene, cam);
  });

  return () => {
    r.setAnimationLoop(null);
    scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
    r.dispose(); r.forceContextLoss(); r.domElement.remove();
  };
}
