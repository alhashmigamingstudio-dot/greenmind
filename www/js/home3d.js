import * as THREE from 'three';

export function createGlobe(host) {
  const low = (navigator.deviceMemory || 4) <= 2 || (navigator.hardwareConcurrency || 8) <= 4;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: !low, alpha: true });
  renderer.setPixelRatio(low ? 1 : Math.min(devicePixelRatio, 2));
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, .1, 50);
  camera.position.z = 7;
  scene.add(new THREE.HemisphereLight(0xeafff2, 0x14452f, 1.8));
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(4, 3, 5);
  scene.add(sun);
  const mat = color => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: .8 });

  // Stylised low-poly planet: land and ocean coloured per face
  const world = new THREE.Group();
  const geo = new THREE.IcosahedronGeometry(1.8, low ? 8 : 16);
  const pos = geo.attributes.position, colors = [];
  const c = new THREE.Vector3(), color = new THREE.Color();
  for (let i = 0; i < pos.count; i += 3) {
    c.set(0, 0, 0);
    for (let j = 0; j < 3; j++) c.x += pos.getX(i+j)/3, c.y += pos.getY(i+j)/3, c.z += pos.getZ(i+j)/3;
    const n = Math.sin(c.x*2.3 + c.y) + Math.sin(c.y*2.9 - c.z*1.4) + Math.sin(c.z*2.1 + c.x*1.7);
    color.set(Math.abs(c.y) > 1.6 ? 0xeef7f0 : n > .5 ? 0x3fa65f : 0x1d6f8c);
    for (let j = 0; j < 3; j++) colors.push(color.r, color.g, color.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const planetMat = mat(0xffffff);
  planetMat.vertexColors = true;
  world.add(new THREE.Mesh(geo, planetMat));

  // Trees standing on the surface
  const trunkGeo = new THREE.CylinderGeometry(.03, .04, .16, 6);
  const crownGeo = new THREE.ConeGeometry(.13, .34, 7);
  const trunkMat = mat(0x7a5233), crownMat = mat(0x14633f);
  const count = low ? 14 : 30, up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < count; i++) {
    const y = 1 - 2*(i + .5)/count, r = Math.sqrt(1 - y*y), a = i*2.4;
    const dir = new THREE.Vector3(Math.cos(a)*r, y, Math.sin(a)*r);
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(trunkGeo, trunkMat), crown = new THREE.Mesh(crownGeo, crownMat);
    trunk.position.y = .08; crown.position.y = .32;
    tree.add(trunk, crown);
    tree.position.copy(dir).multiplyScalar(1.78);
    tree.quaternion.setFromUnitVectors(up, dir);
    world.add(tree);
  }
  world.rotation.x = .3;
  scene.add(world);

  const cloudGeo = new THREE.IcosahedronGeometry(.22, 1), cloudMat = mat(0xffffff);
  const clouds = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const cloud = new THREE.Mesh(cloudGeo, cloudMat);
    cloud.position.set(Math.cos(i*1.6)*2.35, Math.sin(i*2.1)*.9, Math.sin(i*1.6)*2.35);
    cloud.scale.set(1.6, .7, 1);
    clouds.add(cloud);
  }
  scene.add(clouds);

  const draw = () => renderer.render(scene, camera);
  const resize = new ResizeObserver(() => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.position.z = Math.max(7, 7 / camera.aspect);
    camera.updateProjectionMatrix();
    draw();
  });
  resize.observe(host);

  let dragX = null;
  host.onpointerdown = e => { dragX = e.clientX; host.setPointerCapture(e.pointerId); };
  host.onpointermove = e => {
    if (dragX === null) return;
    world.rotation.y += (e.clientX - dragX) * .01;
    dragX = e.clientX;
    draw();
  };
  host.onpointerup = host.onpointercancel = () => { dragX = null; };

  let last = 0;
  if (!still) renderer.setAnimationLoop(ms => {
    const dt = Math.min((ms - last) / 1000, .05); last = ms;
    if (dragX === null) world.rotation.y += dt * .25;
    clouds.rotation.y -= dt * .12;
    draw();
  });

  return () => {
    resize.disconnect();
    renderer.setAnimationLoop(null);
    scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  };
}
