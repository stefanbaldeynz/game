'use strict';
// =====================================================================
//  PARTICLES
// =====================================================================
const PVS = `attribute vec3 pcol; attribute float psize; attribute float palpha; uniform float uScale, uMax; uniform vec2 uSnap; varying vec3 vC; varying float vA;
void main(){ vC=pcol; vec4 mv=modelViewMatrix*vec4(position,1.0); float z=max(.1,-mv.z); vA=palpha*smoothstep(.3,2.0,z);
  gl_PointSize=min(psize*uScale/z, uMax); vec4 p=projectionMatrix*mv; p.xy=floor(p.xy/p.w*uSnap+.5)/uSnap*p.w; gl_Position=p; }`;
const PFS = `varying vec3 vC; varying float vA; void main(){ vec2 c=gl_PointCoord-.5; float r=length(c); if(r>.5) discard; gl_FragColor=vec4(vC, vA*(1.-r*1.3)); }`;
class PSys {
  constructor(max, add) {
    this.max = max; this.n = 0; this.add = add;
    this.pos = new Float32Array(max * 3); this.col = new Float32Array(max * 3); this.siz = new Float32Array(max); this.alp = new Float32Array(max);
    this.vel = new Float32Array(max * 3); this.d = new Float32Array(max * 12);
    const g = this.g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('pcol', new THREE.BufferAttribute(this.col, 3));
    g.setAttribute('psize', new THREE.BufferAttribute(this.siz, 1)); g.setAttribute('palpha', new THREE.BufferAttribute(this.alp, 1));
    const m = new THREE.ShaderMaterial({ uniforms: { uScale: PSCALE, uMax: PMAX, uSnap: SNAP }, vertexShader: PVS, fragmentShader: PFS, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
    this.pts = new THREE.Points(g, m); this.pts.frustumCulled = false; this.pts.renderOrder = add ? 3 : 2; scene.add(this.pts);
  }
  spawn(x, y, z, vx, vy, vz, life, s0, s1, c0, c1, grav = 0, drag = 0) {
    if (this.n >= this.max) return; const i = this.n++, o = i * 12;
    this.pos.set([x, y, z], i * 3); this.vel.set([vx, vy, vz], i * 3);
    this.d.set([life, life, s0, s1, c0[0], c0[1], c0[2], c1[0], c1[1], c1[2], grav, drag], o);
  }
  update(dt) {
    let i = 0; const P = this.pos, V = this.vel, D = this.d;
    while (i < this.n) {
      const o = i * 12; D[o] -= dt;
      if (D[o] <= 0) { const j = --this.n; if (j !== i) { P.copyWithin(i * 3, j * 3, j * 3 + 3); V.copyWithin(i * 3, j * 3, j * 3 + 3); D.copyWithin(o, j * 12, j * 12 + 12); } continue; }
      const k = i * 3, dr = Math.exp(-D[o + 11] * dt);
      V[k + 1] -= D[o + 10] * dt; V[k] *= dr; V[k + 1] *= dr; V[k + 2] *= dr;
      P[k] += V[k] * dt; P[k + 1] += V[k + 1] * dt; P[k + 2] += V[k + 2] * dt;
      const t = 1 - D[o] / D[o + 1];
      this.siz[i] = lerp(D[o + 2], D[o + 3], t);
      this.col[k] = lerp(D[o + 4], D[o + 7], t); this.col[k + 1] = lerp(D[o + 5], D[o + 8], t); this.col[k + 2] = lerp(D[o + 6], D[o + 9], t);
      this.alp[i] = this.add ? 1 - t * t : .6 * (1 - t) * Math.min(1, t * 8);
      i++;
    }
    for (const n of ['position', 'pcol', 'psize', 'palpha']) this.g.attributes[n].needsUpdate = true;
    this.g.setDrawRange(0, this.n);
  }
  clear() { this.n = 0; }
}
const fx = new PSys(3200, true), smoke = new PSys(1400, false);
const CF1 = C(0xfff0a0), CF2 = C(0xd8300a), CSM = C(0x3a2a30), CSM2 = C(0x6a5a64), CDUST = C(0xd8d0d8), CSPK = C(0xffe080);
function flame(p, sz = 1, up = 2) { fx.spawn(p.x + rand(-.2, .2) * sz, p.y + rand(-.1, .1) * sz, p.z + rand(-.2, .2) * sz, rand(-.3, .3), rand(.6, 1) * up * sz, rand(-.3, .3), rand(.3, .6), .55 * sz, .12 * sz, CF1, CF2); }
function puff(p, n, sz = 1, col = CSM) { for (let i = 0; i < n; i++) smoke.spawn(p.x + rand(-.3, .3) * sz, p.y + rand(0, .3) * sz, p.z + rand(-.3, .3) * sz, rand(-1, 1) * sz, rand(.5, 2) * sz, rand(-1, 1) * sz, rand(.6, 1.2), .6 * sz, 1.6 * sz, col, CSM2, -.5, 1.5); }
function sparks(p, n, sp = 6, c0 = CSPK, c1 = CF2, sz = .18) { for (let i = 0; i < n; i++) { const a = rand(0, TAU), e = rand(-.3, 1.2), v = rand(.4, 1) * sp; fx.spawn(p.x, p.y, p.z, Math.cos(a) * Math.cos(e) * v, Math.sin(e) * v, Math.sin(a) * Math.cos(e) * v, rand(.3, .7), sz, .04, c0, c1, 12, 1.5); } }
function explosion(p, sc = 1) {
  for (let i = 0; i < 46 * sc; i++) { const a = rand(0, TAU), e = rand(-.2, 1.3), v = rand(2, 7) * sc; fx.spawn(p.x, p.y + .3, p.z, Math.cos(a) * Math.cos(e) * v, Math.sin(e) * v, Math.sin(a) * Math.cos(e) * v, rand(.35, .8), rand(.8, 1.4) * sc, .2, CF1, CF2, 2, 3); }
  puff(p, 14 * sc, 1.4 * sc); sparks(p, 20 * sc, 9 * sc);
  tempLights.push({ p: p.clone().setY(p.y + 1), c: 0xffa040, i: 2 * sc, life: .45, max: .45 });
  cam.shake = Math.max(cam.shake, .5 * sc);
}
const FW_COLS = [0xff4a4a, 0x4aff6a, 0x4a8aff, 0xffe24a, 0xff6aff, 0xffffff].map(C);
function fireworkBurst(p) { const c = FW_COLS[Math.random() * FW_COLS.length | 0], c2 = FW_COLS[Math.random() * FW_COLS.length | 0]; for (let i = 0; i < 60; i++) { const a = rand(0, TAU), e = rand(-1.2, 1.2), v = rand(4, 8); fx.spawn(p.x, p.y, p.z, Math.cos(a) * Math.cos(e) * v, Math.sin(e) * v, Math.sin(a) * Math.cos(e) * v, rand(.5, .9), .3, .06, i % 2 ? c : c2, [1, 1, 1], 5, 2.5); } tempLights.push({ p: p.clone(), c: 0xffffff, i: 1.2, life: .3, max: .3 }); }

// =====================================================================
//  SCENE: lights, sky, distant vistas
// =====================================================================
const amb = new THREE.AmbientLight(0x6a5a92, .6); scene.add(amb);
const hemi = new THREE.HemisphereLight(0xa094e8, 0x6a2a14, .55); scene.add(hemi);
const moon = new THREE.DirectionalLight(0xd4ccff, .55); moon.position.set(-60, 120, -40); scene.add(moon);
const mordorL = new THREE.DirectionalLight(0xff8a50, .38); mordorL.position.set(200, 30, 20); scene.add(mordorL);
// sun (or moon) shadows, HD only: one shadow map that travels with Gandalf
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
moon.shadow.mapSize.set(COARSE ? 1024 : 2048, COARSE ? 1024 : 2048);
Object.assign(moon.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 340 });
moon.shadow.bias = -.0006; moon.shadow.normalBias = .05; scene.add(moon.target);
const SUN_DIR = moon.position.clone().normalize(), _sunP = new V3();
// the sun's shadow follows Gandalf, but in whole steps of its own pixels, so the shadows' edges stand still on the ground instead of shimmering as he moves
const _sunX = new V3(), _sunY = new V3(), _sunF = new V3();
function updateSun(focus) {
  const sc = moon.shadow.camera, px = (sc.right - sc.left) / moon.shadow.mapSize.x; _sunX.crossVectors(UPV, SUN_DIR); if (_sunX.lengthSq() < 1e-6) _sunX.set(1, 0, 0); _sunX.normalize(); _sunY.crossVectors(SUN_DIR, _sunX).normalize();
  const a = Math.round(focus.dot(_sunX) / px) * px, b = Math.round(focus.dot(_sunY) / px) * px, c = focus.dot(SUN_DIR);
  _sunF.copy(_sunX).multiplyScalar(a).addScaledVector(_sunY, b).addScaledVector(SUN_DIR, c);
  moon.target.position.copy(_sunF); moon.position.copy(_sunF).addScaledVector(SUN_DIR, 170);
}
// which meshes catch shadows and which throw them: everything lit, except the huge merged level pieces (too big to throw one)
function shadowFlags(root) {
  if (RETRO) return;
  root.traverse(o => {
    if (!o.isMesh) return;
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!m || m.isMeshBasicMaterial || m.isShaderMaterial || m.transparent) return;
    o.receiveShadow = true;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    o.castShadow = !o.userData.noCast && (o.userData.cast || o.isInstancedMesh || o.geometry.boundingSphere.radius * Math.max(o.scale.x, o.scale.y, o.scale.z) < 40);
  });
}
// switch between the HD and retro looks (G, or the button in the pause menu); remembered on this device
// soft things (fire, glows, clouds, mist) are drawn smooth in HD; in the retro look everything stays pixelly
function softTex() { for (const k of ['fire', 'glow', 'cloud', 'puff']) if (TX[k]) { TX[k].magFilter = TX[k].minFilter = RETRO ? THREE.NearestFilter : THREE.LinearFilter; TX[k].needsUpdate = true; } }
function setLook(retro) {
  RETRO = retro; try { localStorage.setItem('siegeRunLook', retro ? 'retro' : 'hd'); } catch (e) { }
  rt = RETRO ? rtLo : rtHD; post.uniforms.tDiffuse.value = rt.texture; post.uniforms.uHD.value = RETRO ? 0 : 1;
  renderer.shadowMap.enabled = !RETRO; moon.castShadow = !RETRO;
  shadowFlags(scene); softTex();
  for (const sc of [scene, mapScene]) sc.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); });
  resize();
}
const plights = []; for (let i = 0; i < 4; i++) { const l = new THREE.PointLight(0xff9a40, 0, 15, 1.4); scene.add(l); plights.push(l); }
const tempLights = [];

// sky dome with vertex colours (a hot glow in the east, +x); each place repaints it, and it travels with the camera
const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(900, 18, 12), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
skyMesh.geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(skyMesh.geometry.attributes.position.count * 3), 3));
skyMesh.renderOrder = -10; scene.add(skyMesh);
function paintSky(cTop, cMid, cHz, cHot) {
  const p = skyMesh.geometry.attributes.position, col = skyMesh.geometry.attributes.color;
  const top = new THREE.Color(cTop), mid = new THREE.Color(cMid), hz = new THREE.Color(cHz), hot = new THREE.Color(cHot), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / 900, y = p.getY(i) / 900, z = p.getZ(i) / 900;
    const east = Math.pow(Math.max(0, x / Math.max(.001, Math.hypot(x, z))), 3);
    if (y > .25) c.copy(mid).lerp(top, clamp((y - .25) / .6, 0, 1));
    else c.copy(hz).lerp(hot, east * clamp(1 - y * 4, 0, 1)).lerp(mid, clamp(y * 4, 0, 1));
    if (y < 0) c.multiplyScalar(.6);
    col.setXYZ(i, c.r, c.g, c.b);
  }
  col.needsUpdate = true;
}
paintSky(0x0e0828, 0x3c1c62, 0x6a2c66, 0xff5a1a);
const cloudMat = new THREE.MeshBasicMaterial({ map: TX.cloud, transparent: true, side: THREE.BackSide, fog: false, depthWrite: false, color: 0xb0a0d0 });
TX.cloud.repeat.set(4, 1);
let starPts; const clouds = new THREE.Mesh(new THREE.SphereGeometry(800, 18, 8, 0, TAU, 0, Math.PI * .48), cloudMat); clouds.renderOrder = -9; scene.add(clouds);
{
  const n = 500, pos = [];
  for (let i = 0; i < n; i++) { const a = rand(0, TAU), e = rand(.2, 1.4); pos.push(Math.cos(a) * Math.cos(e) * 850, Math.sin(e) * 850, Math.sin(a) * Math.cos(e) * 850); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  starPts = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xc8c0ff, size: 1, sizeAttenuation: false, fog: false })); scene.add(starPts);
}
// mountains: Ephel Duath + Mount Doom to the east, Mindolluin to the west
function vcMat() { return new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }); }
function gradCone(r, h, seg, cTop, cBot) {
  const g = new THREE.ConeGeometry(r, h, seg, 3), p = g.attributes.position, col = [], a = new THREE.Color(cTop), b = new THREE.Color(cBot), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { p.setX(i, p.getX(i) * rand(.85, 1.15)); p.setZ(i, p.getZ(i) * rand(.85, 1.15)); c.copy(b).lerp(a, (p.getY(i) / h) + .5); col.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return new THREE.Mesh(g, vcMat());
}
for (let i = 0; i < 26; i++) {
  const a = rand(-1.25, 1.25), r = rand(620, 760), h = rand(70, 150);
  const m = gradCone(rand(60, 110), h, 5, 0x2a1830, 0x120a16); m.position.set(Math.cos(a) * r, -62 + h / 2, Math.sin(a) * r); scene.add(m);
}
const doom = gradCone(140, 220, 7, 0x3a1a1a, 0x140808); doom.position.set(560, -62 + 110, 60); scene.add(doom);
const doomGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, color: 0xff4a10, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }));
doomGlow.position.set(560, 170, 60); doomGlow.scale.set(140, 110, 1); scene.add(doomGlow);
for (let i = 0; i < 8; i++) { const a = rand(1.9, 4.4), r = rand(250, 420), h = rand(150, 260); const m = gradCone(rand(110, 170), h, 6, 0x3a3450, 0x16141e); m.position.set(Math.cos(a) * r, -62 + h / 2, Math.sin(a) * r); scene.add(m); }

