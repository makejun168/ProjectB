// Both the portfolio preview and the full viewer use the same voxel scene.
function buildIsland(view) {
  const showcase = view.closest('.island-showcase');
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 120);
  const sky = new THREE.HemisphereLight(0xfffaff, 0xa9abff, 2);
  const sun = new THREE.DirectionalLight(0xfff4d6, 2.5);
  sun.position.set(-8, 18, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11 });
  sun.shadow.normalBias = 0.035;
  scene.add(sky, sun);
  const world = new THREE.Group();
  scene.add(world);
  const cube = new THREE.BoxGeometry();
  const blocks = [];
  const windows = new THREE.Group();
  const glass = new THREE.MeshBasicMaterial({ color: 0xffdf69 });
  world.add(windows);
  function block(x, y, z, w, h, d, color) {
    blocks.push({ x, y, z, w, h, d, color });
  }
  function voxel(x, y, z, size, color) {
    block(x, y, z, size, size, size, color);
  }
  function pane(x, y, z, w, h, d) {
    const mesh = new THREE.Mesh(cube, glass);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    windows.add(mesh);
  }

  // A stepped grass cap, a tapering stone core and a channel along the east bank.
  const soil = [0xa45a30, 0xc27139, 0x934b32, 0xb16339];
  const stone = [0x8185a5, 0x626e91, 0x9c9caf];
  const grass = [0x82d513, 0x96df16, 0xa4e525];
  const noise = (x, z) => Math.abs(Math.sin(x * 239 + z * 47) * 821) % 1;
  for (let x = -5; x <= 5; x++) {
    for (let z = -5; z <= 5; z++) {
      const r = Math.hypot(x, z);
      if (r > 5.35 + noise(x, z) * 0.8) continue;
      const water = x === 3 && z >= -3 && z <= 4;
      const height = z <= 0 && x <= 2 && r <= 4.7 ? 1 : 0;
      const depth = Math.max(1, Math.round(6 - r + noise(x, z)));
      for (let y = -depth; y < height; y++) {
        const colors = y < -2 || noise(x + y, z) > 0.88 ? stone : soil;
        voxel(x, y + 0.5, z, 1, colors[Math.floor(noise(x, z + y) * colors.length)]);
      }
      block(x, height + 0.23, z, 1, 0.46, 1, water ? 0x11ccff : grass[Math.floor(noise(x, z) * 3)]);
      if (!water && z > 1 && noise(x, z) > 0.69) {
        block(x, height + 0.6, z, 0.11, 0.33, 0.11, 0x52aa24);
        voxel(x, height + 0.8, z, 0.21, noise(x, z) > 0.86 ? 0xff8f33 : 0xfff4bc);
      }
    }
  }
  for (let i = 0; i < 4; i++) {
    block(3 + (i - 1.5) * 0.25, -2.32, 4.56, 0.25, 5.56, 0.2, [0x00bafe,0x1adaff,0x62ecff,0x16cafe][i]);
  }
  for (let i = 0; i < 3; i++) {
    block(0, 1.26 - i * 0.32, 0.78 + i * 0.55, 1.45, 0.34, 0.56, 0xe6b46a);
  }
  // Cottage, gabled roof and glowing window frames.
  block(0, 2.65, -1.9, 3.2, 2.4, 2.8, 0xffb624);
  block(0, 1.58, -1.9, 3.35, 0.24, 2.95, 0x914a28);
  block(0, 2.35, -0.46, 0.88, 1.48, 0.12, 0x723922);
  voxel(0.26, 2.34, -0.37, 0.1, 0xffdd45);
  for (let i = 0; i <= 4; i++) {
    block(0, 3.9 + i * 0.36, -1.9, 3.2 - i * 0.7, 0.36, 2.8, 0xffc336);
    for (const sign of [-1, 1]) {
      block(sign * (1.8 - i * 0.43), 3.93 + i * 0.36, -1.9, 0.56, 0.42, 3.55, i % 2 ? 0x1950eb : 0x2369ff);
    }
  }
  block(0.96, 5.05, -2.8, 0.47, 1.5, 0.47, 0x9198b2);
  block(0.96, 5.81, -2.8, 0.58, 0.2, 0.58, 0xc2c5d9);
  for (const sign of [-1, 1]) {
    block(sign * 1.61, 2.72, -1.9, 0.09, 1.08, 1.08, 0x813c29);
    for (const dy of [-0.23, 0.23]) {
      for (const dz of [-0.23, 0.23]) pane(sign * 1.67, 2.72 + dy, -1.9 + dz, 0.05, 0.37, 0.37);
    }
  }
  pane(0, 4.18, -0.47, 0.42, 0.45, 0.08);
  function tree(x, y, z, size) {
    block(x, y + size, z, size * 0.47, size * 2, size * 0.47, 0x813e20);
    for (const [dx, dy, dz] of [[0,0,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0]]) {
      voxel(x + dx * size * 0.75, y + (2.1 + dy * 0.7) * size, z + dz * size * 0.75, size * 1.12, dy ? 0xb2ea13 : dx ? 0x62ba0e : 0x8bd413);
    }
  }
  tree(-3.5, 1.46, -1.2, 1.16);
  tree(-3.6, 0.46, 2.4, 0.85);
  tree(4, 0.46, -2, 0.9);
  for (const [x,y,z,size] of [[-6,1,3,0.63],[6,3,-2,0.55],[6,-2,1,0.7],[-2,-3,6,0.78],[-6,2,-4,0.44]]) {
    voxel(x,y,z,size,0xa76032);
    block(x,y+size*0.56,z,size,0.21,size,0x95e921);
  }
  const mesh = new THREE.InstancedMesh(cube, new THREE.MeshStandardMaterial({roughness: 0.85}), blocks.length);
  const transform = new THREE.Object3D();
  blocks.forEach(({x,y,z,w,h,d,color}, index) => {
    transform.position.set(x,y,z);
    transform.scale.set(w,h,d);
    transform.updateMatrix();
    mesh.setMatrixAt(index, transform.matrix);
    mesh.setColorAt(index, new THREE.Color(color));
  });
  mesh.castShadow = mesh.receiveShadow = true;
  world.add(mesh);
  const spray = new THREE.MeshBasicMaterial({ color: 0x65efff });
  const drops = Array.from({length: 30}, (_, i) => {
    const drop = new THREE.Mesh(cube, spray);
    drop.scale.set(0.085, 0.12 + noise(i, 1) * 0.22, 0.085);
    world.add(drop);
    return drop;
  });
  const stars = new THREE.BufferGeometry();
  const positions = [];
  for (let i = 0; i < 280; i++) {
    const angle = i * 2.39996;
    positions.push(Math.cos(angle) * 16, (noise(i, 3) - 0.5) * 30, Math.sin(angle) * 16);
  }
  stars.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  scene.add(new THREE.Points(stars, new THREE.PointsMaterial({ color: 0xffffff, size: 0.075, sizeAttenuation: true })));
  const lamp = new THREE.PointLight(0xff9f34, 0, 8);
  lamp.position.set(1, 3.2, 0.8);
  world.add(lamp);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let yaw = 0.69, pitch = 0.48, zoom = 1, spin = false;
  let frame = 0, visible = false, last = 0, time = 0;
  function draw(now) {
    frame = 0;
    if (!visible || document.hidden) return;
    const delta = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (spin) yaw += delta * 0.35;
    if (!reduced.matches) time += delta;
    const radius = 40 * Math.cos(pitch);
    camera.position.set(radius * Math.sin(yaw), 40 * Math.sin(pitch), radius * Math.cos(yaw));
    camera.lookAt(0, 0, 0);
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    world.position.y = 0.16 * Math.sin(time * 1.4);
    drops.forEach((drop,i) => {
      const progress = (time * 0.82 + i / drops.length) % 1;
      drop.position.set(2.55 + noise(i, 5), 0.34 - progress * 7.6, 4.7 + noise(i, 4) * 0.15);
    });
    renderer.render(scene,camera);
    if (spin || !reduced.matches) requestDraw();
  }
  function requestDraw() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  new ResizeObserver(() => {
    const w = view.clientWidth, h = view.clientHeight;
    if (!w || !h) return;
    const unit = (showcase ? 8.75 : 8.1) / Math.min(w,h);
    Object.assign(camera, { left: -w*unit, right: w*unit, top: h*unit, bottom: -h*unit });
    renderer.setSize(w,h);
    requestDraw();
  }).observe(view);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    requestDraw();
  }).observe(view);
  document.addEventListener('visibilitychange', requestDraw);
  view.append(renderer.domElement);
  view.classList.add('ready');
  if (!showcase) {
    view.parentElement.addEventListener('pointermove', event => {
      if (reduced.matches || event.pointerType === 'touch') return;
      const rect = view.getBoundingClientRect();
      yaw = 0.69 + (event.clientX - rect.left - rect.width / 2) / rect.width;
    });
    view.parentElement.addEventListener('pointerleave', () => { yaw = 0.69; });
    return;
  }
  const controls = showcase.querySelector('.island-controls');
  const spinButton = controls.querySelector('[data-action="spin"]');
  function setSpin(enabled) {
    spin = enabled;
    spinButton.setAttribute('aria-pressed', enabled);
    spinButton.textContent = enabled ? '暂停旋转' : '自动旋转';
    requestDraw();
  }
  spinButton.onclick = () => setSpin(!spin);
  controls.querySelector('[data-action="reset"]').onclick = () => {
    yaw = 0.69;
    pitch = 0.48;
    zoom = 1;
    setSpin(false);
  };
  controls.querySelector('[data-action="night"]').onclick = event => {
    const night = showcase.classList.toggle('night');
    event.target.setAttribute('aria-pressed', night);
    event.target.textContent = night ? '切换白天' : '切换夜晚';
    sky.intensity = night ? 0.48 : 2;
    sun.intensity = night ? 0.65 : 2.5;
    sun.color.set(night ? 0x779aff : 0xfff4d6);
    glass.color.set(night ? 0xffad30 : 0xffdf69);
    lamp.intensity = night ? 14 : 0;
    requestDraw();
  };
  function move(dx, dy, scale) {
    yaw -= dx * 0.009;
    pitch = THREE.MathUtils.clamp(pitch + dy * 0.007, -0.3, 1.36);
    zoom = THREE.MathUtils.clamp(zoom * scale, 0.62, 2);
    requestDraw();
  }
  const pointers = new Map();
  function distance() {
    const [a,b] = pointers.values();
    return Math.max(1, Math.hypot(a.clientX-b.clientX, a.clientY-b.clientY));
  }
  view.onpointerdown = event => {
    view.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, event);
    setSpin(false);
  };
  view.onlostpointercapture = event => pointers.delete(event.pointerId);
  view.onpointermove = event => {
    const prev = pointers.get(event.pointerId);
    if (!prev) return;
    const prevDistance = pointers.size === 2 ? distance() : 0;
    pointers.set(event.pointerId, event);
    if (prevDistance) move(0,0,distance()/prevDistance);
    else move(event.clientX-prev.clientX,event.clientY-prev.clientY,1);
  };
  view.addEventListener('wheel', event => {
    event.preventDefault();
    move(0,0,Math.exp(-event.deltaY * 0.0015));
  }, { passive: false });
  view.onkeydown = event => {
    const steps = { ArrowLeft: [-12,0,1], ArrowRight: [12,0,1], ArrowUp: [0,12,1], ArrowDown: [0,-12,1], '+': [0,0,1.1], '-': [0,0,0.9] };
    if (!steps[event.key]) return;
    event.preventDefault();
    move(...steps[event.key]);
  };
}

const islandView = document.querySelector('.island-view');
const islandLoader = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  islandLoader.disconnect();
  const script = document.createElement('script');
  script.src = 'vendor/three/three.min.js';
  script.onload = () => {
    try { buildIsland(islandView); }
    catch { islandView.closest('.island-showcase')?.classList.add('static-preview'); }
  };
  script.onerror = () => islandView.closest('.island-showcase')?.classList.add('static-preview');
  document.head.append(script);
}, {rootMargin: '250px'});
islandLoader.observe(islandView);
