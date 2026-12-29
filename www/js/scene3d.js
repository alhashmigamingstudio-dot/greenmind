import * as THREE from 'three';

// Small shared 3D stage for the tool screens. kind: earth | recycle | energy
export function createScene(host, kind) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  r.setSize(host.clientWidth, host.clientHeight);
  host.append(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, host.clientWidth / host.clientHeight, .1, 50);
  cam.position.z = 7;
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(3, 4, 5);
  scene.add(sun, new THREE.HemisphereLight(0xffffff, 0x14452f, 1.8));
  const mesh = (geo, color, x = 0, y = 0, z = 0, parent = scene) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, flatShading: true }));
    m.position.set(x, y, z); parent.add(m); return m;
  };
  let tick, set = () => {};
  if (kind === 'earth') {
    const globe = mesh(new THREE.IcosahedronGeometry(1.6, 3), 0x1d8f6c);
    const halo = mesh(new THREE.TorusGeometry(2.1, .07, 8, 64), 0x6fd68a);
    halo.rotation.x = 1.2;
    // level 0 (low emissions) to 1 (high)
    set = level => {
      globe.material.color.setHSL(.4 - .36 * level, .65, .4);
      halo.material.color.copy(globe.material.color);
      halo.scale.setScalar(1 + level * .25);
    };
    tick = t => { globe.rotation.y = t * .4; halo.rotation.z = t * .3; };
  } else if (kind === 'recycle') {
    const loop = new THREE.Group(); scene.add(loop);
    for (let i = 0; i < 3; i++) {
      const part = new THREE.Group(); part.rotation.z = i * Math.PI * 2 / 3; loop.add(part);
      mesh(new THREE.TorusGeometry(1.4, .18, 8, 32, 1.55), 0x0f9d68, 0, 0, 0, part);
      const tip = mesh(new THREE.ConeGeometry(.38, .6, 4), 0x0f9d68, Math.cos(1.6) * 1.4, Math.sin(1.6) * 1.4, 0, part);
      tip.rotation.z = 1.6;
    }
    // bottle, can, paper box
    const items = [
      mesh(new THREE.CylinderGeometry(.22, .3, 1, 12), 0x3b8fd6, -2.3),
      mesh(new THREE.CylinderGeometry(.3, .3, .65, 16), 0xb8c2c8, 2.3),
      mesh(new THREE.BoxGeometry(.6, .6, .6), 0xc69a62, 0, 0, .3)
    ];
    mesh(new THREE.CylinderGeometry(.1, .1, .25, 8), 0xeef7f0, 0, .62, 0, items[0]);
    tick = t => { loop.rotation.z = -t * .5; items.forEach((m, i) => m.rotation.set(.3, t + i, 0)); };
  } else if (kind === 'bot') {
    const bot = new THREE.Group(); scene.add(bot);
    mesh(new THREE.IcosahedronGeometry(1.3, 3), 0x0f9d68, 0, 0, 0, bot);
    for (const x of [-.45, .45]) mesh(new THREE.SphereGeometry(.2, 12, 12), 0xeafff2, x, .2, 1.25, bot);
    const ring = mesh(new THREE.TorusGeometry(2, .05, 8, 64), 0x6fd68a);
    ring.material.emissive.set(0x0f9d68);
    let busy = false;
    set = v => { busy = v; };
    tick = t => {
      bot.position.y = Math.sin(t * 2) * .12;
      bot.rotation.y = Math.sin(t * (busy ? 5 : .8)) * .35;
      ring.rotation.set(1.2, 0, t * (busy ? 4 : .5));
      ring.scale.setScalar(busy ? 1 + Math.sin(t * 6) * .08 : 1);
    };
  } else if (kind === 'trophy') {
    const cup = new THREE.Group(); scene.add(cup);
    const parts = [
      mesh(new THREE.CylinderGeometry(1, .45, 1.3, 24, 1, true), 0, 0, .6, 0, cup),
      mesh(new THREE.TorusGeometry(1, .08, 8, 32), 0, 0, 1.25, 0, cup),
      mesh(new THREE.CylinderGeometry(.13, .13, .8, 12), 0, 0, -.45, 0, cup),
      mesh(new THREE.CylinderGeometry(.55, .75, .35, 24), 0, 0, -1, 0, cup),
      mesh(new THREE.TorusGeometry(.4, .08, 8, 24), 0, -.95, .7, 0, cup),
      mesh(new THREE.TorusGeometry(.4, .08, 8, 24), 0, .95, .7, 0, cup)
    ];
    parts[1].rotation.x = Math.PI / 2;
    parts[0].material.side = THREE.DoubleSide;
    set = got => parts.forEach(m => m.material.color.set(got ? 0xf2b829 : 0x7d8a83));
    set(false);
    tick = t => { cup.rotation.y = t * .8; };
  } else {
    const panel = new THREE.Group(); panel.position.set(-1.3, -.6, 0); panel.rotation.x = .7; scene.add(panel);
    for (let x = 0; x < 3; x++) for (let y = 0; y < 2; y++)
      mesh(new THREE.BoxGeometry(.6, .6, .08), 0x1b4f8f, (x - 1) * .66, y * .66, 0, panel);
    mesh(new THREE.CylinderGeometry(.07, .12, 3, 8), 0xdfe8e2, 1.5, -.5);
    const rotor = new THREE.Group(); rotor.position.set(1.5, 1, .15); scene.add(rotor);
    for (let i = 0; i < 3; i++) {
      const arm = new THREE.Group(); arm.rotation.z = i * Math.PI * 2 / 3; rotor.add(arm);
      mesh(new THREE.BoxGeometry(.18, 1.2, .05), 0xffffff, 0, .6, 0, arm);
    }
    tick = t => { rotor.rotation.z = -t * 2; panel.rotation.y = Math.sin(t) * .25; };
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  r.setAnimationLoop(ms => { tick(still ? 0 : ms / 1000); r.render(scene, cam); });
  return {
    set,
    dispose() {
      r.setAnimationLoop(null);
      scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
      r.dispose(); r.forceContextLoss(); r.domElement.remove();
    }
  };
}
