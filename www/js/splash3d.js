import * as THREE from 'three';

export function createSplash(host) {
  const low = (navigator.deviceMemory || 4) <= 2 || (navigator.hardwareConcurrency || 8) <= 4;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: !low, alpha: true });
  renderer.setPixelRatio(low ? 1 : Math.min(devicePixelRatio, 2));
  renderer.setSize(host.clientWidth, host.clientHeight);
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, host.clientWidth / host.clientHeight, .1, 50);
  camera.position.z = 7;
  scene.add(new THREE.HemisphereLight(0xeafff2, 0x0b241a, 2));
  const sun = new THREE.DirectionalLight(0xffffff, 2.5);
  sun.position.set(3, 4, 5);
  scene.add(sun);

  const logo = new THREE.Group();
  const mat = color => new THREE.MeshStandardMaterial({ color, roughness: .35, metalness: .2 });

  // "G": an open ring plus its crossbar
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.8, .17, 16, low ? 48 : 96, Math.PI * 1.7), mat(0x0f9d68));
  ring.rotation.z = Math.PI * .25;
  const bar = new THREE.Mesh(new THREE.BoxGeometry(.9, .3, .3), mat(0x0f9d68));
  bar.position.set(1.4, -.05, 0);

  const shape = new THREE.Shape();
  shape.moveTo(0, -1);
  shape.bezierCurveTo(1.1, -.6, 1, .6, 0, 1.2);
  shape.bezierCurveTo(-1, .6, -1.1, -.6, 0, -1);
  const leaf = new THREE.Group();
  const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(shape,
    { depth: .12, bevelThickness: .08, bevelSize: .06, bevelSegments: low ? 1 : 4 }), mat(0x6fd68a));
  blade.position.z = -.06;
  const vein = new THREE.Mesh(new THREE.CylinderGeometry(.025, .04, 2.1, 8), mat(0x14452f));
  vein.position.set(0, -.1, .17);
  leaf.add(blade, vein);
  leaf.rotation.z = -.5;
  leaf.scale.setScalar(.85);
  logo.add(ring, bar, leaf);
  scene.add(logo);

  const count = low ? 40 : 140;
  const points = new Float32Array(count * 3).map(() => (Math.random() - .5) * 7);
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(points, 3));
  const dust = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xa8efb9, size: .05, transparent: true, opacity: .7 }));
  scene.add(dust);

  const draw = (ms = 0) => {
    const t = ms / 1000;
    logo.rotation.y = Math.sin(t * .9) * .5;
    leaf.position.y = Math.sin(t * 2) * .1;
    leaf.rotation.y = Math.sin(t * 1.4) * .6;
    dust.rotation.y = t * .08;
    renderer.render(scene, camera);
  };
  still ? draw() : renderer.setAnimationLoop(draw);

  return () => {
    renderer.setAnimationLoop(null);
    scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  };
}
