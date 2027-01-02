'use strict';
// =====================================================================
//  LOCATION THEMES — every place on the map is its own ring, far out in the world, with its own stone, sky and scenery.
//  Minas Tirith ('mt') uses the shared marble geometry above; the others get their own textured geometry.
// =====================================================================
const MT_ENV = { sky: [0x0e0828, 0x3c1c62, 0x6a2c66, 0xff5a1a], fog: [40, 290], amb: [0x6a5a92, .6], hemi: [0xa094e8, 0x6a2a14, .55], sun: [0xd4ccff, .55], east: [0xff8a50, .38], stars: true, cloud: 0xb0a0d0, bolts: true, embers: true };
const MT_ORC = { sk: 0x627338, ska: 0x86924c, ar: 0x3a3440, le: 0x5a3a20, met: 0x2a262e, sc: 1 };
let ORC_PAL = MT_ORC, ENV = MT_ENV, ENV_BLOOM = 1;
const THEMES_FALLS = [];   // waterfall textures that scroll every frame
function natTheme(o) { return Object.assign({ gm: new Geo(), gf: new Geo(), gw: new Geo(), tint: [1, 1, 1] }, o); }
// a point in the world at a ring angle and radius, measured from the ring's centre
const ringPt = (th, r, y, out) => {
  if (!STRAIGHT) return (out || new V3()).set(CX + Math.cos(th) * r, Y0 + y, CZ + Math.sin(th) * r);
  const s = (((th % TAU) + TAU) % TAU) / TAU * (CIRC + 140) - 60;   // spread from behind the start to past the end
  return tw(s, R - r, y, out);
};
// where a level's big landmark stands: the middle of the ring, or straight ahead past the end of a straight road
const landmark = (L, ahead = 40, y = 0) => STRAIGHT ? tw(CIRC - 16 + ahead, 0, y) : new V3(CX, Y0 + y, CZ);
// a point to look at from the side of a straight road (or the ring's middle)
const roadLook = (p, out) => STRAIGHT ? (out || new V3()).set(CX + R, p.y, p.z) : (out || new V3()).set(CX, p.y, CZ);
function wideFloor(tex, color, rep, y, rad = 900, basic) {
  const t = tex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep);
  const m = new THREE.Mesh(new THREE.CircleGeometry(rad, 48), ps1(basic ? new THREE.MeshBasicMaterial({ map: t, color }) : new THREE.MeshLambertMaterial({ map: t, color })));
  m.rotation.x = -Math.PI / 2; if (STRAIGHT) tw(CIRC / 2, 0, y, m.position); else m.position.set(CX, Y0 + y, CZ); scene.add(m); return t;
}
function roadBox(s0, s1, x0, x1, y0, y1, mat) {   // straight levels only: a plain box lined up with the road
  const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, s1 - s0), mat);
  tw((s0 + s1) / 2, (x0 + x1) / 2, (y0 + y1) / 2, m.position); scene.add(m); return m;
}
function instanced(geo, mat, list) {   // list of [x, y, z, sx, sy, sz, rotY]
  const im = new THREE.InstancedMesh(geo, mat, list.length), Q = new THREE.Quaternion(), S3 = new V3(), P3 = new V3();
  list.forEach((d, i) => { Q.setFromAxisAngle(UPV, d[6] || 0); _m4.compose(P3.set(d[0], d[1], d[2]), Q, S3.set(d[3], d[4] ?? d[3], d[5] ?? d[3])); im.setMatrixAt(i, _m4); });
  im.frustumCulled = false; scene.add(im); return im;
}
function wallPlane(w, h, mat, s, y) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); place(m, s, 3.44, y, -Math.PI / 2); scene.add(m); return m; }
function flag(s, x, colr, h = 4) { const g = new THREE.Group(); place(g, s, x, 0); part(GEO.cyl, lam(0x4a3018), g, 0, h / 2, 0, .06, h, .06); const f = part(new THREE.PlaneGeometry(1.2, .8), lam(colr, { side: THREE.DoubleSide }), g, .6, h - .5, 0); f.rotation.y = Math.PI / 2; scene.add(g); return g; }
// ---- Hobbiton's look: a meadow, thatch, plaster, plank doors and round windows, painted smooth so they hold up close ----
const smoothTex = t => { t.magFilter = THREE.LinearFilter; return worldTex(t); };
TX.meadow = smoothTex(mkTex(128, 128, g => {
  g.fillStyle = '#6a9438'; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 26; i++) {   // soft lighter and darker patches (drawn nine times over so the tile repeats seamlessly)
    const x = sr() * 128, y = sr() * 128, r = 10 + sr() * 22, c = sr() < .5 ? '84,122,40' : '128,156,56';
    for (const dx of [-128, 0, 128]) for (const dy of [-128, 0, 128]) { const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); gr.addColorStop(0, `rgba(${c},.45)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2); }
  }
  const cols = ['#4f7a2a', '#86ae48', '#5f8a32', '#9cbc58', '#3f6a24', '#a8c060']; g.lineWidth = 1.2;
  for (let i = 0; i < 2600; i++) { const x = sr() * 128, y = sr() * 128, h = 2 + sr() * 4; g.strokeStyle = cols[i % cols.length]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (sr() - .5) * 2, y - h); g.stroke(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = ['#fff6d0', '#ffe060', '#f4a0c0'][i % 3]; g.fillRect(sr() * 128 | 0, sr() * 128 | 0, 1.5, 1.5); }
}));
TX.thatch = smoothTex(mkTex(64, 64, g => {
  g.fillStyle = '#b48a44'; g.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 700; i++) { g.fillStyle = ['#9a7034', '#c8a058', '#d8b468', '#8a6028'][i % 4]; g.fillRect(sr() * 64 | 0, sr() * 64 | 0, 1, 3 + sr() * 5 | 0); }
  for (let y = 0; y < 64; y += 16) { g.fillStyle = 'rgba(70,45,15,.35)'; g.fillRect(0, y, 64, 2); }
}));
TX.plaster = smoothTex(mkTex(64, 64, g => { g.fillStyle = '#efe4c8'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 500; i++) { g.fillStyle = sr() < .5 ? 'rgba(180,160,120,.25)' : 'rgba(255,255,240,.3)'; g.fillRect(sr() * 64 | 0, sr() * 64 | 0, 2, 2); } }));
TX.planks = smoothTex(mkTex(64, 64, g => {   // grey planks: the door's own colour shows through
  for (let i = 0; i < 8; i++) { const v = 200 + sr() * 40 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(i * 8, 0, 8, 64); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(i * 8, 0, 1, 64); }
  for (let k = 0; k < 120; k++) { g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(sr() * 64 | 0, sr() * 64 | 0, 1, 4); }
}));
TX.roundWin = smoothTex(mkTex(64, 64, g => {
  const gr = g.createRadialGradient(32, 32, 4, 32, 32, 34); gr.addColorStop(0, '#fff2b8'); gr.addColorStop(1, '#d8a050'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#4a3018'; g.fillRect(29, 0, 6, 64); g.fillRect(0, 29, 64, 6);
}, false));

// ---- shapes built once and drawn many times ----
// join many geometries (already moved into place) into one: position, normal, and uv and colour if they all have them
function mergeGeos(geos) {
  let n = 0; for (const g of geos) n += g.attributes.position.count;
  const hasUv = geos.every(g => g.attributes.uv), hasCol = geos.every(g => g.attributes.color);
  const A = s => new THREE.BufferAttribute(new Float32Array(n * s), s);
  const pos = A(3), nor = A(3), uv = hasUv && A(2), col = hasCol && A(3);
  let k = 0;
  for (const g of geos) {
    pos.array.set(g.attributes.position.array, k * 3); if (g.attributes.normal) nor.array.set(g.attributes.normal.array, k * 3);
    if (uv) uv.array.set(g.attributes.uv.array, k * 2); if (col) col.array.set(g.attributes.color.array, k * 3);
    k += g.attributes.position.count;
  }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', pos); out.setAttribute('normal', nor);
  if (uv) out.setAttribute('uv', uv); if (col) out.setAttribute('color', col);
  out.computeBoundingSphere(); return out;
}
// bake scenery: every still mesh under these objects is merged with the others that share its material and its
// patch of ground (40 across), so a whole village is drawn in a few dozen calls. Mark anything that moves userData.keep.
function bakeScenery(objs, chunk = 40) {
  const groups = new Map();
  for (const root of objs) {
    root.updateMatrixWorld(true);
    root.traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material) || o.matrixWorld.determinant() < 0) return;
      for (let p = o; p; p = p.parent) if (p.userData.keep) return;
      o.getWorldPosition(_g); const key = o.material.uuid + '|' + Math.floor(_g.x / chunk) + '|' + Math.floor(_g.z / chunk);
      let e = groups.get(key); if (!e) groups.set(key, e = { mat: o.material, list: [] }); e.list.push(o);
    });
  }
  for (const { mat, list } of groups.values()) {
    if (list.length < 2) continue;
    const geos = list.map(o => { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrixWorld); return g; });
    const m = new THREE.Mesh(mergeGeos(geos), mat); m.userData.cast = true; scene.add(m);
    geos.forEach(g => g.dispose()); list.forEach(o => o.parent.remove(o));
  }
}
function tintGeo(g, fn) {   // fn(x, y, z) -> THREE.Color for each vertex
  const p = g.attributes.position, a = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const c = fn(p.getX(i), p.getY(i), p.getZ(i)); a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
// an oak: a stout trunk with two branches and a crown of leafy clumps, lighter on top and shadowed underneath
function oakGeo(seed) {
  const R = (() => { let s = seed * 9301 + 49297; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const parts = [], bark = new THREE.Color(0x5a4028), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  const put = (geo, x, y, z, sx, sy, sz, rx, rz, colFn) => { const g = geo.index ? geo.toNonIndexed() : geo; g.applyMatrix4(m4.compose(_g.set(x, y, z), q.setFromEuler(new THREE.Euler(rx, 0, rz)), _sc.set(sx, sy, sz))); parts.push(tintGeo(g, colFn)); };
  put(new THREE.CylinderGeometry(.3, .5, 3.4, 8), 0, 1.7, 0, 1, 1, 1, 0, 0, (x, y) => c.copy(bark).multiplyScalar(.75 + y * .08));
  for (const side of [-1, 1]) put(new THREE.CylinderGeometry(.1, .2, 2, 6), side * .55, 3.1, 0, 1, 1, 1, 0, -side * .8, () => c.copy(bark));
  const leafA = new THREE.Color(0x3f6e28), leafB = new THREE.Color(0x76a23e);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU + R() * .6, d = i ? .9 + R() * .9 : 0, r = i ? 1.15 + R() * .7 : 1.8, cx = Math.cos(a) * d, cz = Math.sin(a) * d, cy = 4.3 + (i ? (R() - .3) * 1.4 : .6);
    const base = leafA.clone().lerp(leafB, R() * .7);
    put(new THREE.IcosahedronGeometry(1, 1), cx, cy, cz, r, r * .85, r, R() * 3, R() * 3, (x, y) => c.copy(base).multiplyScalar(.62 + .45 * clamp((y - cy) / r * .5 + .5, 0, 1)));
  }
  return mergeGeos(parts);
}
// a tuft of grass: five thin blades, dark at the root and sunlit at the tip (normals point up, so it's lit like the ground)
function tuftGeo() {
  const pos = [], col = [], base = [.34, .5, .18], tip = [.72, .84, .4];
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * TAU + rand(-.3, .3), lean = rand(.1, .22), h = rand(.22, .4), w = .06, dx = Math.cos(a), dz = Math.sin(a);
    pos.push(dz * w, 0, -dx * w, -dz * w, 0, dx * w, dx * lean, h, dz * lean); col.push(...base, ...base, ...tip);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2));
  return g;
}
// many copies of one shape: list of [x, y, z, scale, rotY, color?]; returns the InstancedMesh
function scatter(geo, mat, list, noCast) {
  const im = new THREE.InstancedMesh(geo, mat, list.length), Q = new THREE.Quaternion(), c = new THREE.Color();
  list.forEach((d, i) => { Q.setFromAxisAngle(UPV, d[4] || 0); _m4.compose(_g.set(d[0], d[1], d[2]), Q, _sc.setScalar(d[3])); im.setMatrixAt(i, _m4); if (d[5] !== undefined) im.setColorAt(i, c.setHex(d[5]).multiplyScalar(d[6] || 1)); });
  im.frustumCulled = false; im.userData.noCast = !!noCast; scene.add(im); return im;
}
const THEMES = {
  mt: { gm: GM, gf: GF, tint: MARBLE_T, env: MT_ENV, orc: MT_ORC },

  // the Shire: a dirt lane along a grassy bank, hedges, round doors, the Party Tree on the hill
  shire: natTheme({
    wallTex: TX.turf, floorTex: TX.path, door: 0x5aa04a,
    env: { sky: [0x3a78d8, 0x78a8e8, 0xcfe4f4, 0xfff0c0], fog: [50, 320], fogC: 0xb8d4ec, amb: [0x8a8a7a, .55], hemi: [0xdfeeff, 0x4a6a2a, .7], sun: [0xfff0d0, .9], east: [0xffd8a0, .2], cloud: 0xffffff },
    orc: MT_ORC,
    edge(s0, s1) { cbox(this.gm, s0, s1, -4.3, -3.5, 0, .9, { tint: [.42, .8, .34], seg: 1.5 }); },
    innerTop(a, b, H) { cbox(this.gm, a, b, 3.5, 6, H, H + .3, { f: 't', tint: [.5, .95, .4] }); },
    pil(s) {
      const i = Math.round(s / 14) % 3;
      const fr = new THREE.Mesh(new THREE.CircleGeometry(1.35, 16), lam(0x6a4a2a)); place(fr, s, 3.44, 1.25, -Math.PI / 2); scene.add(fr);
      const d = new THREE.Mesh(new THREE.CircleGeometry(1.12, 16), lam([0x2e7a34, 0xd8a020, 0xb83a2a][i])); place(d, s, 3.42, 1.25, -Math.PI / 2); scene.add(d);
      const k = new THREE.Mesh(GEO.sph, lam(0xf0d040, { emissive: 0x403000 })); place(k, s, 3.36, 1.25); k.scale.setScalar(.1); scene.add(k);
      const w = new THREE.Mesh(new THREE.CircleGeometry(.45, 12), bas(0xffe8a0)); place(w, s + 2.6, 3.42, 1.9, -Math.PI / 2); scene.add(w);
      const sh = new THREE.Mesh(new THREE.CircleGeometry(.45, 12), lam(0x3a2a18)); place(sh, s - 2.6, 3.42, 1.9, -Math.PI / 2); scene.add(sh);
    },
    scenery(L) {
      wideFloor(TX.grass, 0xb8e090, 180, L.base);
      const hill = new THREE.Mesh(new THREE.SphereGeometry(R - 3.6, 28, 10, 0, TAU, 0, Math.PI / 2), ps1(new THREE.MeshLambertMaterial({ map: (() => { const t = TX.grass.clone(); t.needsUpdate = true; t.repeat.set(30, 30); return t; })(), color: 0xb0e088 })));
      const lm = landmark(L, 52, L.base);
      hill.scale.y = (L.wallH + 7 - L.base) / (R - 3.6); hill.position.copy(lm); scene.add(hill);
      const top = Y0 + L.wallH + 7;
      part(GEO.cyl, lam(0x6a4420), scene, lm.x, top + 3, lm.z, 1.1, 7, 1.1);
      for (const [x, y, z, r] of [[0, 9, 0, 5], [3, 8, 1, 3.6], [-3, 8.4, -1, 3.8], [0, 11, 1, 3.4]]) part(GEO.sph, lam(0x3e8a2a), scene, lm.x + x, top + y, lm.z + z, r, r * .85, r);
      if (STRAIGHT) { const bank = lam(0x7ab850); roadBox(-80, CIRC + 90, 4.6, R + 30, L.base, L.wallH, bank); }   // the grassy bank along the lane
      const trunks = [], crowns = [], holes = [];
      for (let i = 0; i < 260; i++) { const th = rand(0, TAU), r = R + rand(8, 160), p = ringPt(th, r, L.base); const s = rand(1.6, 3.4); trunks.push([p.x, p.y + s, p.z, .3 * s, 2 * s, .3 * s]); crowns.push([p.x, p.y + 2.4 * s, p.z, 1.3 * s, 1.15 * s, 1.3 * s]); }
      for (let i = 0; i < 26; i++) { const th = rand(0, TAU), r = R + rand(12, 70); holes.push({ p: ringPt(th, r, L.base), r: rand(4, 7), th }); }
      instanced(GEO.cyl, lam(0x6a4420), trunks); instanced(GEO.sph, lam(0x3e8a2a), crowns);
      instanced(new THREE.SphereGeometry(1, 12, 6, 0, TAU, 0, Math.PI / 2), lam(0x6aa444), holes.map(h => [h.p.x, h.p.y, h.p.z, h.r, h.r * .6, h.r]));
      for (const h of holes) { const d = new THREE.Mesh(new THREE.CircleGeometry(.9, 12), lam([0x2e7a34, 0xd8a020, 0xb83a2a][Math.random() * 3 | 0])); const lk = roadLook(h.p); d.position.copy(h.p).add(_a.set(lk.x - h.p.x, 0, lk.z - h.p.z).normalize().multiplyScalar(h.r * .93)); d.position.y += .9; d.lookAt(lk.x, d.position.y, lk.z); scene.add(d); }
      for (let i = 0; i < 14; i++) { const th = rand(0, TAU), r = R + rand(180, 380), p = ringPt(th, r, L.base), s = rand(30, 70); const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 6, 0, TAU, 0, Math.PI / 2), lam(0x5a9a40)); m.position.copy(p); m.scale.set(s, s * .45, s); scene.add(m); }
    },
  }),

  // Rivendell: pale elven stone on a cliff path over the river, waterfalls all round, golden houses on the heights
  riv: natTheme({
    wallTex: TX.rock, floorTex: TX.moss, tint: [.82, .9, .78], door: 0xd8c890,
    fallMat: ps1(new THREE.MeshBasicMaterial({ map: (() => { const t = TX.falls.clone(); t.needsUpdate = true; t.repeat.set(1, 2); THEMES_FALLS.push(t); return t; })(), transparent: true, opacity: .85 })),
    env: { sky: [0x2a6a8a, 0x6aa8b0, 0xd8eac0, 0xfff0b0], fog: [40, 260], fogC: 0x9cc8b0, amb: [0x6a8a70, .6], hemi: [0xf4ffe0, 0x2a4a22, .75], sun: [0xfff0c8, .85], east: [0xffd890, .3], cloud: 0xffffff },
    orc: MT_ORC,
    island(s0, s1, x0, x1, top) {   // a mossy rock floating over the water, roots hanging underneath
      cbox(this.gf, s0, s1, x0, x1, top - .5, top, { f: 'toiaz', sh: () => 1, seg: 2, vo: .875 });
      const w = Math.max(s1 - s0, x1 - x0), c = tw((s0 + s1) / 2, (x0 + x1) / 2, top - .5);
      const rk = new THREE.Mesh(new THREE.ConeGeometry(w * .62, w * 1.4, 7), ps1(new THREE.MeshLambertMaterial({ map: TX.rock, color: 0x7a6a50 })));
      rk.rotation.x = Math.PI; rk.position.set(c.x, c.y - w * .7, c.z); scene.add(rk);
      const moss = new THREE.Mesh(new THREE.CylinderGeometry(w * .66, w * .6, .35, 7), lam(0x4a8a30)); moss.position.set(c.x, c.y - .1, c.z); scene.add(moss);
      for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + .4, r = new THREE.Mesh(GEO.cyl, lam(0x5a4028)); const l = rand(.8, 2); r.position.set(c.x + Math.cos(a) * w * .4, c.y - .3 - l / 2, c.z + Math.sin(a) * w * .4); r.scale.set(.05, l, .05); scene.add(r); }
    },
    edge(s0, s1) {
      cbox(this.gm, s0, s1, -4.2, -3.6, .85, 1.05, { tint: [1.15, 1.12, 1.02], seg: 2 });
      for (let s = s0 + .6; s < s1 - .3; s += 1.4) cbox(this.gm, s - .12, s + .12, -4.1, -3.7, 0, .85, { seg: 5, ys: 5, tint: [1.1, 1.08, 1] });
    },
    innerTop(a, b, H) { cbox(this.gm, a, b, 3.5, 6, H, H + .3, { f: 't', tint: [.6, .85, .45] }); },
    pil(s, H) {
      const f = wallPlane(1.6, H, this.fallMat, s, H / 2); f.renderOrder = 1;
      const pool = new THREE.Mesh(new THREE.CircleGeometry(1.2, 10), bas(0x9ad0f0, { op: .7 })); place(pool, s, 2.8, .03); pool.rotation.x = -Math.PI / 2; scene.add(pool);
      addTorch(s + 7, 3.0, 2.7);
    },
    scenery(L) {
      const sea = wideFloor(TX.sea, 0x9ae8d8, 120, STRAIGHT ? -3.2 : L.base + 3, 700, true); this.water = sea;   // a green pool just under the paths
      const ft = TX.falls.clone(); ft.needsUpdate = true; ft.repeat.set(1, 6); this.bigFall = ft;
      this.bigFallMat = ps1(new THREE.MeshBasicMaterial({ map: ft, transparent: true, opacity: .85 }));
      const cliff = new THREE.Mesh(new THREE.CylinderGeometry(R + 42, R + 50, 110, 48, 2, true), ps1(new THREE.MeshLambertMaterial({ map: (() => { const t = TX.rock.clone(); t.needsUpdate = true; t.repeat.set(40, 8); return t; })(), color: 0xd8c0a8, side: THREE.DoubleSide })));
      if (STRAIGHT) { scene.remove(cliff); const cm = cliff.material; cm.side = THREE.FrontSide; roadBox(-90, CIRC + 120, -60, -44, L.base, L.base + 110, cm); roadBox(-90, CIRC + 120, R + 18, R + 30, L.base, L.base + 110, cm); roadBox(CIRC + 100, CIRC + 120, -60, R + 30, L.base, L.base + 110, cm); }
      cliff.position.set(CX, Y0 + L.base + 50, CZ); if (!STRAIGHT) scene.add(cliff);
      for (let k = 0; k < 14; k++) {
        const th = k / 14 * TAU + .1, p = ringPt(th, R + 41.5, L.base + 40);
        const w = new THREE.Mesh(new THREE.PlaneGeometry(rand(3, 5), 90), this.bigFallMat); w.position.copy(p); if (STRAIGHT) w.position.x -= 2.4; w.lookAt(roadLook(p)); scene.add(w);
        const g = glowSprite(0xffffff, 14, .5); g.position.copy(ringPt(th, R + 39, L.base + 4)); scene.add(g);
      }
      if (STRAIGHT) roadBox(-90, CIRC + 100, 4.6, R + 18, L.base, L.wallH, lam(0x6a8a4a));
      else { const plat = new THREE.Mesh(new THREE.CircleGeometry(R - 3.5, 40), lam(0x6a8a4a)); plat.rotation.x = -Math.PI / 2; plat.position.set(CX, Y0 + L.wallH + .02, CZ); scene.add(plat); }
      const houses = [], roofs = [], trees = [];
      for (let i = 0; i < 26; i++) { const th = rand(0, TAU), r = rand(4, R - 9), p = ringPt(th, r, L.wallH); const w = rand(2, 4); houses.push([p.x, p.y + w * .6, p.z, w, w * 1.2, w * .8, -th]); roofs.push([p.x, p.y + w * 1.2 + w * .3, p.z, w * .85, w * .7, w * .85, -th + Math.PI / 4]); }
      for (let i = 0; i < 50; i++) { const th = rand(0, TAU), r = rand(2, R - 7), p = ringPt(th, r, L.wallH), s = rand(1.2, 2.4); trees.push([p.x, p.y + s * 1.6, p.z, s]); }
      instanced(GEO.box, lam(0xf0e6cc), houses); instanced(new THREE.ConeGeometry(1, 1, 4), lam(0x5a7a4a), roofs); instanced(GEO.sph, lam(0xe0a030), trees);
      const tp = STRAIGHT ? tw(CIRC + 10, 14, 0) : new V3(CX, Y0, CZ);
      const tw2 = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.6, 22, 8), lam(0xf0e6cc)); tw2.position.set(tp.x, Y0 + L.wallH + 11, tp.z); scene.add(tw2);
      part(new THREE.ConeGeometry(2, 4, 8), lam(0x5a7a4a), scene, tp.x, Y0 + L.wallH + 24, tp.z);
      if (!STRAIGHT) return;
      // turquoise waterfalls pouring past the gaps between the paths, with spray where they hit the pool
      const fallT = TX.falls.clone(); fallT.needsUpdate = true; fallT.repeat.set(1, 3); THEMES_FALLS.push(fallT);
      const fallM = ps1(new THREE.MeshBasicMaterial({ map: fallT, color: 0x9af0e8, transparent: true, opacity: .9, side: THREE.DoubleSide }));
      for (const [fs, fx, fw] of [[32, -7, 4], [66, -8, 6], [146, -7.5, 5], [100, -10, 3], [20, -12, 3], [124, -13, 4], [186, -9, 4]]) {
        const f = new THREE.Mesh(new THREE.PlaneGeometry(fw, 26), fallM); tw(fs, fx, 9.8, f.position); f.rotation.y = Math.PI / 2; scene.add(f);
        const lip = new THREE.Mesh(GEO_BOX, ps1(new THREE.MeshLambertMaterial({ map: TX.rock, color: 0x8a8070 }))); tw(fs, fx - 1, 22.8, lip.position); lip.scale.set(3, 1.4, fw + 1.5); scene.add(lip);
        for (let k = 0; k < 3; k++) { const g = glowSprite(0xe8fff8, rand(3, 5), .5); tw(fs + rand(-fw / 2, fw / 2), fx + rand(-.5, .5), -2.6, g.position); scene.add(g); }
      }
      // ruins of carved elven columns standing in the water, wound with vines; some still hold up a lintel
      const stone = ps1(new THREE.MeshLambertMaterial({ map: TX.marble, color: 0xb0b89a })), vineM = lam(0x3a7a2a);
      for (let s = 4; s < CIRC + 40; s += rand(9, 15)) {
        const x = -rand(7, 14), h = rand(5, 12), broken = Math.random() < .4, c = tw(s, x, -3.2 + h / 2);
        const col = new THREE.Mesh(GEO_BOX, stone); col.position.copy(c); col.scale.set(1.3, h, 1.3); if (broken) col.rotation.z = rand(-.25, .25); scene.add(col);
        const band = new THREE.Mesh(GEO_BOX, lam(0x8a9070)); band.position.set(c.x, c.y + h * .3, c.z); band.scale.set(1.45, .35, 1.45); band.rotation.z = col.rotation.z; scene.add(band);
        for (let k = 0; k < 2; k++) { const v = new THREE.Mesh(GEO.cyl, vineM); v.position.set(c.x + (k ? .66 : -.66), c.y, c.z + rand(-.4, .4)); v.scale.set(.07, h * .9, .07); v.rotation.x = rand(-.5, .5); scene.add(v); }
        if (!broken && Math.random() < .5) { const l = new THREE.Mesh(GEO_BOX, stone); tw(s + 2, x, -3.2 + h + .4, l.position); l.scale.set(1.4, .8, 5.4); scene.add(l); const c2 = new THREE.Mesh(GEO_BOX, stone); tw(s + 4, x, -3.2 + h / 2, c2.position); c2.scale.set(1.3, h, 1.3); scene.add(c2); }
      }
      // big leafy plants along the edges and on the heights, and vines hanging down the cliff
      const fern = fernGeo(), fernM = ps1(new THREE.MeshLambertMaterial({ map: TX.leaf, alphaTest: .5, side: THREE.DoubleSide })), ferns = [], vines = [];
      const onPath = s => L.floors.some(f => s > f[0] + .5 && s < Math.min(f[1], CIRC - 16) - .5 && f[2] < -3);
      for (let s = -14; s < CIRC - 16; s += rand(.8, 1.8)) {
        if (onPath(s)) { const p = tw(s, -4.1, 1.05); ferns.push([p.x, p.y, p.z, rand(.6, 1.1), rand(.6, 1.2), rand(.6, 1.1), rand(0, TAU)]); }
        const q = tw(s, 3.35, 0); ferns.push([q.x, q.y, q.z, rand(.7, 1.3), rand(.7, 1.4), rand(.7, 1.3), rand(0, TAU)]);
        const t = tw(s, rand(4.8, 14), L.wallH); ferns.push([t.x, t.y, t.z, rand(1, 2), rand(1, 2.2), rand(1, 2), rand(0, TAU)]);
        if (Math.random() < .5) { const l = rand(2, 8), v = tw(s, 3.45, L.wallH - l / 2); vines.push([v.x, v.y, v.z, .05, l, .05]); }
      }
      instanced(fern, fernM, ferns); instanced(GEO.cyl, vineM, vines);
    },
  }),

  // Moria: dark dwarf-halls, columns rising out of the abyss, torches, and the Bridge of Khazad-dûm
  moria: natTheme({
    wallTex: TX.rock, floorTex: TX.dark, tint: [.62, .6, .66], door: 0x9aa0b8,
    env: { sky: [0x020406, 0x04080a, 0x081010, 0x200a04], fog: [16, 130], fogC: 0x08121a, amb: [0x3a5a6a, .7], hemi: [0x6aa0b8, 0x3a1408, .45], sun: [0x80a8c0, .2], east: [0xff6a30, .3], embers: true },
    orc: { sk: 0x8a907a, ska: 0xa0a488, ar: 0x2a2630, le: 0x3a2a1a, met: 0x1e1c22, sc: .85 },
    edge(s0, s1) { cbox(this.gm, s0, s1, -4.3, -3.5, 0, .45, { tint: [.55, .53, .6], seg: 2 }); },
    pil(s, H) { addTorch(s, 3.0, 2.7); cbox(this.gm, s - .9, s + .9, 3.2, 3.5, 0, H, { f: 'oaz', tint: [.5, .48, .55], seg: 3 }); },
    scenery(L) {
      wideFloor(TX.lavaRock, 0x6a3020, 120, L.base, 700);
      for (let i = 0; i < 30; i++) { const g = glowSprite(0xff4a10, rand(20, 50), .55); g.material.fog = false; g.position.copy(ringPt(rand(0, TAU), R + rand(-25, 60), L.base + 2)); scene.add(g); }
      const ceil = new THREE.Mesh(new THREE.RingGeometry(1, R + 140, 48, 2), ps1(new THREE.MeshLambertMaterial({ map: (() => { const t = TX.rock.clone(); t.needsUpdate = true; t.repeat.set(40, 40); return t; })(), color: 0x403a40, side: THREE.DoubleSide })));
      ceil.rotation.x = Math.PI / 2; ceil.position.set(CX, Y0 + L.wallH, CZ);
      if (STRAIGHT) {
        const cm = ceil.material; roadBox(-90, CIRC + 100, -200, R + 20, L.wallH, L.wallH + 2, cm);
        let a = -90; for (const [g0, g1] of L.open || []) { roadBox(a, g0, 4.6, R + 20, L.base, L.wallH, cm); a = g1; } roadBox(a, CIRC + 100, 4.6, R + 20, L.base, L.wallH, cm);   // the rock opens up beside the bridge
      } else scene.add(ceil);
      const cols = [], caps = [];
      for (const [rr, n] of [[R + 17, 30], [R + 31, 38], [R + 47, 48]]) for (let k = 0; k < n; k++) { const p = ringPt(k / n * TAU, rr, 0); const h = L.wallH - L.base; cols.push([p.x, Y0 + L.base + h / 2, p.z, 2.2, h, 2.2]); caps.push([p.x, Y0 + L.wallH - 1, p.z, 3.4, 2, 3.4, k]); }
      instanced(GEO.cyl, lam(0x5a5660), cols); instanced(GEO.box, lam(0x4a4650), caps);
      if (!STRAIGHT) return;
      const onBridge = s => (L.open || []).some(([a, b]) => s > a - 6 && s < b + 6);
      // chains hanging from the roof with lanterns on the ends, and more lanterns on the wall
      const links = [], cages = [], stal = [], linkG = new THREE.TorusGeometry(.13, .035, 4, 8);
      const lantern = (p, s) => { cages.push([p.x, p.y, p.z, .32, .45, .32]); const g = glowSprite(0xffc070, 2.4, .9); g.position.copy(p); scene.add(g); const c = glowSprite(0xfff0c0, .6, 1); c.position.copy(p); scene.add(c); L.torches.push({ s, p: p.clone() }); };
      for (let s = -6; s < CIRC - 14; s += rand(3, 6)) {
        const x = onBridge(s) ? (Math.random() < .5 ? rand(-9, -3) : rand(4, 9)) : rand(-10, -4.6), bottom = rand(3.5, 11), top = L.wallH;
        for (let y = top, k = 0; y > bottom; y -= .21, k++) { const p = tw(s, x, y); links.push([p.x, p.y, p.z, 1, 1, 1, k % 2 ? Math.PI / 2 : 0]); }
        if (Math.random() < .55) lantern(tw(s, x, bottom - .3), s);
      }
      for (let s = 8; s < CIRC - 16; s += 10) if (!onBridge(s)) lantern(tw(s + 5, 3.15, 3.4), s + 5);
      instanced(linkG, lam(0x4a4a52, { emissive: 0x0a0a0c }), links); instanced(GEO_BOX, lam(0x2a2620), cages);
      for (let i = 0; i < 260; i++) { const p = tw(rand(-60, CIRC + 60), rand(-60, 3.4), L.wallH), h = rand(1.5, 6); stal.push([p.x, p.y - h / 2, p.z, rand(.3, 1), -h, rand(.3, 1)]); }
      instanced(GEO.cone, ps1(new THREE.MeshLambertMaterial({ map: TX.rock, color: 0x4a4650, side: THREE.DoubleSide })), stal);
      // the Bridge of Khazad-dûm: a plank bridge with rope rails over a sea of mist, rock spires rising out of it
      for (const [b0, b1] of L.open || []) {
        const planks = [], posts = [], ropes = [], spires = [];
        for (let s = b0; s < b1; s += .5) { const p = tw(s, rand(-.06, .06), .03); planks.push([p.x, p.y, p.z, 2.95, .08, .4, rand(-.04, .04)]); }
        for (let s = b0; s <= b1; s += 2.5) for (const x of [-1.6, 1.6]) {
          const p = tw(s, x, .6); posts.push([p.x, p.y, p.z, .07, 1.25, .07]);
          if (s + 2.5 <= b1) for (const y of [.55, 1.15]) { const q = tw(s, x, y); ropes.push([q.x, q.y, q.z, .035, .035, 2.5]); }
        }
        instanced(GEO_BOX, ps1(new THREE.MeshLambertMaterial({ map: TX.wood, color: 0xb87a4a })), planks);
        instanced(GEO.cyl, lam(0x6a4a2a), posts); instanced(GEO_CYLZ, lam(0xc8a868), ropes);
        for (let i = 0; i < 90; i++) { const s = rand(b0 - 30, b1 + 30), x = (Math.random() < .5 ? -1 : 1) * rand(5, 45), h = rand(28, 52), p = tw(s, x, L.base); spires.push([p.x, p.y + h / 2, p.z, rand(1.2, 3.5), h, rand(1.2, 3.5), rand(0, 3)]); }
        instanced(GEO.cone, ps1(new THREE.MeshLambertMaterial({ map: TX.rock, color: 0x9a6a50 })), spires);
        const puffM = new THREE.SpriteMaterial({ map: TX.puff, color: 0xe8dcd4, transparent: true, depthWrite: false, opacity: .8 });
        for (let i = 0; i < 170; i++) { const sp = new THREE.Sprite(puffM); const sc = rand(9, 20); tw(rand(b0 - 30, b1 + 30), (Math.random() < .5 ? -1 : 1) * rand(2.5, 50), rand(-15, -5), sp.position); sp.scale.set(sc, sc * .55, 1); scene.add(sp); }
        const mist = new THREE.Mesh(new THREE.PlaneGeometry(110, b1 - b0 + 70), new THREE.MeshBasicMaterial({ color: 0xc8bab4, transparent: true, opacity: .55, depthWrite: false }));
        mist.rotation.x = -Math.PI / 2; tw((b0 + b1) / 2, 0, -11, mist.position); scene.add(mist);
      }
    },
  }),

  // Edoras: a gallop over the golden plains of Rohan, palisades, the Golden Hall on its hill
  rohan: natTheme({
    wallTex: TX.turf, floorTex: TX.path, door: 0xc89a40,
    env: { sky: [0x4a7ac8, 0x8ab0dc, 0xe8e0c0, 0xffe8b0], fog: [60, 360], fogC: 0xc8d4dc, amb: [0x8a8070, .55], hemi: [0xe8f0ff, 0x6a5a2a, .7], sun: [0xfff0d0, .9], east: [0xffe0a0, .2], cloud: 0xffffff },
    orc: { sk: 0x3a3028, ska: 0x4a3c30, ar: 0x1a1a1e, le: 0x2a2018, met: 0x141418, sc: 1.1 },
    edge(s0, s1) { for (let s = s0 + .3; s < s1 - .2; s += .55) cbox(this.gw, s - .18, s + .18, -4.15, -3.8, 0, 1.3 + hsh(s, 1, 2) * .4, { seg: 5, ys: 5 }); },
    innerTop(a, b, H) { cbox(this.gm, a, b, 3.5, 6, H, H + .3, { f: 't', tint: [.85, .8, .4] }); },
    pil(s) { flag(s, 2.9, 0x2a7a2a); },
    scenery(L) {
      wideFloor(TX.grass, 0xe0c870, 180, L.base);
      const lm = landmark(L, 62, 0);
      const hill = new THREE.Mesh(new THREE.CylinderGeometry(8, R - 4, L.wallH + 10 - L.base, 24), lam(0x8aa048)); hill.position.set(lm.x, Y0 + L.base + (L.wallH + 10 - L.base) / 2, lm.z); scene.add(hill);
      const top = Y0 + L.wallH + 10;
      const hall = part(GEO.box, lam(0x8a5428), scene, lm.x, top + 2, lm.z, 12, 4, 6);
      const roof = part(new THREE.CylinderGeometry(4, 4, 13, 3), lam(0xe8b830, { emissive: 0x3a2800 }), scene, lm.x, top + 5.3, lm.z, 1, 1, .9); roof.rotation.z = Math.PI / 2;
      if (STRAIGHT) { hall.rotation.y = Math.PI / 2; roof.rotation.set(-Math.PI / 2, 0, 0); }   // the hall's gable faces down the road towards you
      for (let k = 0; k < 40; k++) { const a = k / 40 * TAU; part(GEO.box, lam(0x6a4420), scene, lm.x + Math.cos(a) * 7.6, Y0 + L.wallH + 10.6, lm.z + Math.sin(a) * 7.6, .4, 1.4, .4); }
      const grass = [];
      for (let i = 0; i < 160; i++) { const p = ringPt(rand(0, TAU), R + rand(8, 200), L.base); grass.push([p.x, p.y + .5, p.z, rand(1, 2.5), rand(.6, 1.4), rand(1, 2.5)]); }
      instanced(GEO.sph, lam(0xb8a040), grass);
      for (let i = 0; i < 18; i++) {
        const a = rand(-2.4, -.7), r = rand(420, 620), h = rand(120, 220); const m = gradCone(rand(70, 120), h, 6, 0xf4f4fa, 0x5a5a6a);
        if (STRAIGHT) tw(rand(40, CIRC + 500), (i % 2 ? -1 : 1) * r * .8, L.base + h / 2 - 10, m.position);   // snowy peaks on both sides of the plain
        else m.position.set(CX + Math.cos(a) * r, Y0 + L.base + h / 2 - 10, CZ + Math.sin(a) * r);
        scene.add(m);
      }
    },
  }),

  // Mordor: black rock over a sea of lava, Barad-dûr in the middle with the Eye on top, fell beasts overhead

  // Hobbiton on a golden afternoon: rolling green country, hobbit holes everywhere, Bag End on its hill under the oak,
  // the town and its market, the Water with its stone bridge and mill, the Green Dragon, and Bilbo's party field
  hobbiton: natTheme({
    wallTex: TX.rock, floorTex: TX.meadow, tint: [1, .97, .9], door: 0x3a8a3a,
    env: { sky: [0x3f86d8, 0x8cc0ec, 0xf2ecd2, 0xffd8a0], fog: [70, 340], fogC: 0xd2e2dc, amb: [0x8a8070, .42], hemi: [0xdcecff, 0x5a6a30, .62], sun: [0xffe6c0, 1.05], east: [0xffc890, .16], cloud: 0xffffff, sunDir: [-60, 75, -85] },
    orc: MT_ORC,
    scenery(L) {
      const Y = L.layout, G = this.gf, M = this.gm, first = scene.children.length;
      const grassT = [.82, .9, .7], bankT = [.62, .72, .5], stoneT = [.92, .86, .76];
      const [S0, S1, X0, X1] = L.field, P0 = Y.pool;
      wideFloor(TX.meadow, 0x9ab878, 90, -1.2);
      // the field (with the Water cut out of it) and the Water's banks and bed
      for (const [a, b, c, d] of [[S0, P0[0], X0, X1], [P0[1], S1, X0, X1], [P0[0], P0[1], X0, P0[2]], [P0[0], P0[1], P0[3], X1]]) cbox(G, a, b, c, d, -1.2, 0, { f: 't', tint: grassT, seg: 3, k: .2 });
      cbox(M, P0[0], P0[1], P0[2], P0[3], -1.2, -.55, { f: 't', tint: [.35, .38, .3] });
      cbox(G, P0[0], P0[1], P0[2], P0[3], -.55, 0, { f: 'oiaz', tint: bankT, seg: 3, k: .2 });
      const water = new THREE.Mesh(new THREE.PlaneGeometry(P0[3] - P0[2], P0[1] - P0[0]), new THREE.MeshPhongMaterial({ map: TX.sea, color: 0x3f7f86, specular: 0xfff0d0, shininess: 70, transparent: true, opacity: .9 }));
      water.rotation.x = -Math.PI / 2; tw((P0[0] + P0[1]) / 2, (P0[2] + P0[3]) / 2, -.18, water.position); water.userData.keep = true; scene.add(water);
      // rolling hills all round beyond the hedge, dotted with trees and a few far-off hobbit holes
      const hillM = ps1(new THREE.MeshLambertMaterial({ map: (() => { const t = TX.meadow.clone(); t.needsUpdate = true; t.repeat.set(6, 6); return t; })(), color: 0x9ab870 })), hills = [], farTrees = [];
      for (let i = 0; i < 70; i++) { const a = i / 70 * TAU, r = rand(72, 110), p = tw(Math.cos(a) * r, Math.sin(a) * r, -1.2), sz = rand(14, 30); hills.push([p.x, p.y, p.z, sz, sz * rand(.35, .6), sz]); }
      instanced(new THREE.SphereGeometry(1, 20, 9, 0, TAU, 0, Math.PI / 2), hillM, hills);
      const hillY = p => hills.reduce((y, h) => { const d = Math.hypot(p.x - h[0], p.z - h[2]); return d < h[3] ? Math.max(y, h[1] + h[4] * Math.sqrt(1 - (d / h[3]) ** 2)) : y; }, Y0 - 1.2);
      for (let i = 0; i < 90; i++) { const a = rand(0, TAU), r = rand(66, 96), p = tw(Math.cos(a) * r, Math.sin(a) * r, 0); farTrees.push([p.x, hillY(p) - .3, p.z, rand(1.1, 2), rand(0, TAU)]); }
      // a hedge right round the field
      for (const [a, b, c, d] of [[S0 - 1.5, S0, X0 - 1.5, X1 + 1.5], [S1, S1 + 1.5, X0 - 1.5, X1 + 1.5], [S0, S1, X0 - 1.5, X0], [S0, S1, X1, X1 + 1.5]]) cbox(G, a, b, c, d, 0, 2.6, { tint: [.36, .52, .26], seg: 3, k: .35 });
      // paths of packed earth between the places (in short sections, so the retro vertex wobble can't stretch them)
      const pathM = ps1(new THREE.MeshLambertMaterial({ map: (() => { const t = TX.path.clone(); t.needsUpdate = true; t.repeat.set(2, 12); return t; })(), color: 0xc8b090 }));
      const paths = [];
      const path = (s0, x0, s1, x1, w = 3) => { paths.push([s0, x0, s1, x1, w]); const l = Math.hypot(s1 - s0, x1 - x0), m = new THREE.Mesh(new THREE.PlaneGeometry(w, l, 1, Math.ceil(l / 2.5)), pathM); m.rotation.set(-Math.PI / 2, 0, 0); m.rotation.order = 'YXZ'; m.rotation.y = -Math.atan2(x1 - x0, s1 - s0); tw((s0 + s1) / 2, (x0 + x1) / 2, .02, m.position); scene.add(m); };
      path(-60, 0, 30, 0, 4); path(0, 0, 4, 30); path(4, 30, 4, 44); path(0, 0, 6, -24); path(-30, 2, -38, 9); path(-38, 24.6, -38, 31); path(30, 0, 42, 0, 3);
      const onPath = (s, x, r) => paths.some(([s0, x0, s1, x1, w]) => { const ds = s1 - s0, dx = x1 - x0, t = clamp(((s - s0) * ds + (x - x0) * dx) / (ds * ds + dx * dx), 0, 1); return Math.hypot(s - s0 - ds * t, x - x0 - dx * t) < w / 2 + r; });
      // shared bits
      const stoneM = ps1(new THREE.MeshLambertMaterial({ map: TX.rock, color: 0xd8ccb4 })), frameM = lam(0x6a4628), knobM = lam(0xf0c840, { emissive: 0x3a2a00 }), winM = new THREE.MeshBasicMaterial({ map: TX.roundWin });
      const plankM = col => ps1(new THREE.MeshLambertMaterial({ map: TX.planks, color: col })), plasterM = ps1(new THREE.MeshLambertMaterial({ map: TX.plaster })), thatchM = ps1(new THREE.MeshLambertMaterial({ map: TX.thatch, color: 0xe0c890 }));
      const beam = lam(0x5a3a20), white = lam(0xf4f0e6), flowers = [0xff6a8a, 0xffd040, 0xffffff, 0xb070ff, 0xff8a40];
      const moundM = ps1(new THREE.MeshLambertMaterial({ map: (() => { const t = TX.meadow.clone(); t.needsUpdate = true; t.repeat.set(2, 2); return t; })(), color: 0xa8c888 }));
      const lantern = (g, x, y, z) => { part(GEO_BOX, beam, g, x, y, z, .18, .26, .18); const s = glowSprite(0xffc070, 1, .7); s.position.set(x, y, z + .05); g.add(s); };
      const fence = (g, x0, z0, x1, z1) => {   // a little picket fence between two points
        const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / .32)), ang = Math.atan2(x1 - x0, z1 - z0);
        for (let i = 0; i <= n; i++) part(GEO_BOX, white, g, lerp(x0, x1, i / n), .32, lerp(z0, z1, i / n), .08, .64, .05).rotation.y = ang;
        for (const y of [.2, .48]) { const r = part(GEO_BOX, white, g, (x0 + x1) / 2, y, (z0 + z1) / 2, .04, .05, Math.hypot(x1 - x0, z1 - z0)); r.rotation.y = ang; }
      };
      const veg = (g, x, z, w, d) => {   // a vegetable patch: dark earth in rows of cabbages, with pumpkins at the end
        part(GEO_BOX, lam(0x5a3c22), g, x, .04, z, w, .08, d);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) part(GEO.sph, lam(0x7ab048), g, x - w / 2 + (j + .5) * w / 4, .16, z - d / 2 + (i + .5) * d / 3, .16, .13, .16);
        part(GEO.sph, lam(0xe8822a), g, x + w / 2 + .3, .2, z, .25, .2, .25);
      };
      // hobbit holes: a round plank door with a brass knob in the middle, round windows, a stone front with a lantern,
      // a garden fence and gate, flower boxes, a vegetable patch, and a chimney poking out of the grass with smoke rising
      const doorCols = [0x2e8a3a, 0xd8a020, 0xb83a2a, 0x2a6ac0, 0x8a3ab0, 0x3a9a8a];
      const smial = (s, x, f, r, y0, col, big) => {
        const g = new THREE.Group(); place(g, s, x, y0, f); scene.add(g); g.updateMatrixWorld(true);
        const MH = big ? .78 : .9, m = new THREE.Mesh(new THREE.SphereGeometry(r, 22, 10, 0, TAU, 0, Math.PI / 2), moundM); m.scale.y = MH; g.add(m);
        const surf = (x, y) => Math.sqrt(Math.max(0, r * r * (1 - (y / (MH * r)) ** 2) - x * x));
        const zf = surf(0, .1) + .04, zb = surf(0, 2.1) - .3, fw = big ? 5 : 4.4, dr = big ? 1.05 : .88;
        part(GEO_BOX, stoneM, g, 0, 1.1, (zf + zb) / 2, fw, 2.2, zf - zb);
        part(GEO_BOX, moundM, g, 0, 2.28, (zf + zb) / 2 + .1, fw + .4, .36, zf - zb + .4);
        part(new THREE.CircleGeometry(dr + .14, 24), frameM, g, 0, dr + .06, zf + .01);
        part(new THREE.CircleGeometry(dr, 24), plankM(col), g, 0, dr + .06, zf + .02);
        part(GEO.sph, knobM, g, 0, dr + .06, zf + .1, .1, .1, .1);
        part(GEO_BOX, stoneM, g, 0, .06, zf + .5, 1.8, .12, .9);   // the doorstep
        for (const sx of [-1, 1]) {
          part(new THREE.CircleGeometry(.5, 16), frameM, g, sx * 1.55, 1.25, zf + .01); part(new THREE.CircleGeometry(.4, 16), winM, g, sx * 1.55, 1.25, zf + .02);
          part(GEO_BOX, frameM, g, sx * 1.55, .68, zf + .14, .9, .14, .26);
          for (let k = 0; k < 4; k++) part(GEO.sph, lam(flowers[(k + (sx > 0 ? 2 : 0)) % 5]), g, sx * 1.55 - .3 + k * .2, .82, zf + .14, .1, .1, .1);
        }
        lantern(g, dr + .5, 1.9, zf + .12);
        part(GEO.cyl, stoneM, g, r * .35, r * MH * .8 + .35, -r * .2, .24, 1.6, .24); part(GEO_BOX, stoneM, g, r * .35, r * MH * .8 + 1.2, -r * .2, .6, .14, .6);
        L.layout.chimneys.push(g.localToWorld(new V3(r * .35, r * MH * .8 + 1.35, -r * .2)));
        // the front garden: a fence round it with a gap for the gate, a path of stepping stones, and a vegetable patch
        const fz = zf + 2.2, fx = fw / 2 + .4;
        fence(g, -fx, zf + .2, -fx, fz); fence(g, fx, zf + .2, fx, fz); fence(g, -fx, fz, -.8, fz); fence(g, .8, fz, fx, fz);
        for (let k = 0; k < 3; k++) part(new THREE.CylinderGeometry(.32, .34, .06, 10), stoneM, g, (k % 2 - .5) * .2, .03, zf + 1 + k * .55);
        veg(g, -fx + 1.1, zf + 1.35, 1.6, 1.1);
        for (let k = 0; k < 7; k++) { const a = (k / 6 - .5) * 1.6; part(GEO.sph, lam(flowers[k % 5]), g, Math.sin(a) * (r + .45), .22, Math.cos(a) * (r + .45) - .4, .2, .2, .2); }
        return g;
      };
      Y.homes.forEach(([s, x, f, r], i) => smial(s, x, f, r, 0, doorCols[i % doorCols.length]));
      // Bag End: grassy banks up the Hill with stone steps in the middle, the green door at the top under the great oak,
      // a bench, and the notice on the gate
      for (const [a, b, c, d, top] of Y.terraces) {
        cbox(G, a, b, c, d, top - .4, top, { f: 't', tint: grassT, seg: 3, k: .2 });
        cbox(G, a, b, c, d, 0, top - .4, { f: 'oiaz', tint: bankT, seg: 2, k: .2 });
        const st = new THREE.Group(); place(st, a, 0, 0); scene.add(st); part(GEO_BOX, stoneM, st, 0, top - .65, -.35, 2.2, 1.3, .7);
      }
      const be = Y.bagEnd, beg = smial(be[0], be[1], be[2], be[3], be[4], 0x2e7a34, true);
      const benchG = new THREE.Group(); beg.add(benchG); benchG.position.set(2.9, 0, be[3] * .9);
      part(GEO_BOX, beam, benchG, 0, .45, 0, 1.6, .1, .45); for (const sx of [-.65, .65]) part(GEO_BOX, beam, benchG, sx, .22, 0, .1, .45, .4);
      const noteT = mkTex(128, 64, g => { g.fillStyle = '#e8dcb8'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#3a2410'; g.font = 'bold 13px serif'; g.textAlign = 'center'; ['NO ADMITTANCE', 'EXCEPT ON', 'PARTY BUSINESS'].forEach((t, i) => g.fillText(t, 64, 18 + i * 17)); }, false);
      const note = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .8), new THREE.MeshLambertMaterial({ map: noteT })); place(note, 41.6, 2.4, 2.6 + .9, Math.PI); scene.add(note);
      { const post = new THREE.Mesh(GEO.cyl, frameM); place(post, 41.6, 2.4, 2.6 + .4); post.scale.set(.06, .9, .06); post.position.y -= .1; scene.add(post); }
      // cottages: plaster walls with dark timber framing, deep straw thatch, a round-topped door, paned windows and flower boxes
      const cottage = ([s, x, w, d, h, f]) => {
        const g = new THREE.Group(); place(g, s, x, 0, f); scene.add(g); g.updateMatrixWorld(true);
        part(GEO_BOX, plasterM, g, 0, h / 2, 0, w, h, d);
        part(GEO_BOX, stoneM, g, 0, .3, 0, w + .1, .6, d + .1);
        for (const sx of [-1, 1]) { const rf = part(GEO_BOX, thatchM, g, sx * w * .27, h + w * .2, 0, w * .66, .5, d + .9); rf.rotation.z = -sx * .62; }
        part(new THREE.CylinderGeometry(.32, .32, d + .9, 8), thatchM, g, 0, h + w * .4, 0).rotation.x = Math.PI / 2;
        for (const fz of [d / 2 + .02, -d / 2 - .02]) {
          part(GEO_BOX, beam, g, 0, h - .1, fz, w + .1, .18, .05); part(GEO_BOX, beam, g, 0, h * .5, fz, w + .1, .14, .05);
          for (const sx of [-1, -.33, .33, 1]) part(GEO_BOX, beam, g, sx * (w / 2 - .05), h / 2, fz, .16, h, .05);
        }
        part(GEO_BOX, plankM(0x6a4426), g, 0, .85, d / 2 + .04, 1.1, 1.7, .05); part(new THREE.CircleGeometry(.55, 12, 0, Math.PI), plankM(0x6a4426), g, 0, 1.7, d / 2 + .04);
        part(GEO.sph, knobM, g, .35, .95, d / 2 + .1, .07, .07, .07);
        for (const sx of [-1, 1]) {
          part(GEO_BOX, frameM, g, sx * w * .3, h * .55, d / 2 + .04, .86, .76, .05); part(GEO_BOX, winM, g, sx * w * .3, h * .55, d / 2 + .07, .7, .6, .02);
          part(GEO_BOX, frameM, g, sx * w * .3, h * .55 - .46, d / 2 + .16, .9, .14, .24);
          for (let k = 0; k < 4; k++) part(GEO.sph, lam(flowers[(k + (sx > 0 ? 1 : 3)) % 5]), g, sx * w * .3 - .3 + k * .2, h * .55 - .32, d / 2 + .16, .09, .09, .09);
        }
        part(GEO_BOX, stoneM, g, w * .3, h + w * .45, 0, .6, 1.4, .6);
        L.layout.chimneys.push(g.localToWorld(new V3(w * .3, h + w * .45 + .75, 0)));
        return g;
      };
      for (const h of Y.houses) cottage(h);
      // the Green Dragon: a long inn with a painted sign, lanterns, and tables outside
      const gd = cottage(Y.greenDragon);
      const signT = mkTex(128, 96, g => {
        g.fillStyle = '#2a1a0c'; g.fillRect(0, 0, 128, 96); g.fillStyle = '#e8d8b0'; g.fillRect(4, 4, 120, 88);
        g.fillStyle = '#2a8a2a'; g.beginPath(); g.ellipse(62, 46, 30, 14, -.2, 0, TAU); g.fill();
        g.beginPath(); g.moveTo(88, 40); g.quadraticCurveTo(104, 22, 112, 30); g.quadraticCurveTo(104, 34, 94, 48); g.fill();
        g.beginPath(); g.moveTo(34, 50); g.quadraticCurveTo(14, 64, 20, 76); g.quadraticCurveTo(28, 66, 40, 56); g.fill();
        g.beginPath(); g.moveTo(56, 36); g.lineTo(46, 12); g.lineTo(74, 32); g.fill();
        g.fillStyle = '#ff5a1a'; g.beginPath(); g.moveTo(114, 30); g.lineTo(124, 24); g.lineTo(122, 34); g.fill();
        g.fillStyle = '#3a2410'; g.font = 'bold 14px serif'; g.textAlign = 'center'; g.fillText('THE GREEN DRAGON', 64, 88);
      }, false);
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshLambertMaterial({ map: signT, side: THREE.DoubleSide }));
      sign.position.set(0, 3.4, Y.greenDragon[3] / 2 + 1.3); gd.add(sign); part(GEO_BOX, beam, gd, 0, 4.4, Y.greenDragon[3] / 2 + .8, .14, .14, 1.6); part(GEO_BOX, beam, gd, 0, 3, Y.greenDragon[3] / 2 + .05, .2, 3.4, .2);
      for (const sx of [-3, 3]) { const lg = glowSprite(0xffc070, 1.6, .9); lg.position.set(sx, 2.6, Y.greenDragon[3] / 2 + .4); gd.add(lg); L.torches.push({ s: Y.greenDragon[0], p: gd.localToWorld(new V3(sx, 2.6, Y.greenDragon[3] / 2 + .6)) }); }
      for (const [s, x] of [[-34, 28], [-42, 28]]) { const t = new THREE.Mesh(GEO.cyl, beam); tw(s, x, .45, t.position); t.scale.set(.8, .1, .8); scene.add(t); const lgs = new THREE.Mesh(GEO.cyl, beam); tw(s, x, .2, lgs.position); lgs.scale.set(.12, .4, .12); scene.add(lgs); }
      // the market: striped stalls round a well
      const stripeT = mkTex(32, 32, g => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#f4f0e8' : '#c83a2a'; g.fillRect(i * 8, 0, 8, 32); } });
      const stripe = ps1(new THREE.MeshLambertMaterial({ map: stripeT, side: THREE.DoubleSide }));
      for (const [s, x, f] of Y.stalls) { const g = new THREE.Group(); place(g, s, x, 0, f); scene.add(g); part(GEO_BOX, beam, g, 0, .5, 0, 2, 1, 1.2); for (const [a, b] of [[-.9, -.5], [.9, -.5], [-.9, .5], [.9, .5]]) part(GEO.cyl, beam, g, a, 1.2, b, .05, 2.4, .05); const aw = part(GEO_BOX, stripe, g, 0, 2.4, .2, 2.3, .06, 1.7); aw.rotation.x = .25; for (let k = 0; k < 5; k++) part(GEO.sph, lam([0xff4a2a, 0xffc020, 0x6ac040, 0xff8a20][k % 4]), g, -.7 + k * .35, 1.1, 0, .16, .16, .16); }
      { const w = new THREE.Group(); place(w, Y.well[0], Y.well[1], 0); scene.add(w); part(new THREE.CylinderGeometry(.8, .85, 1.1, 12), stoneM, w, 0, .55, 0); part(new THREE.CircleGeometry(.65, 12), bas(0x1a3a5a), w, 0, 1.06, 0).rotation.x = -Math.PI / 2; for (const sx of [-1, 1]) part(GEO.cyl, beam, w, sx * .7, 1.8, 0, .07, 1.6, .07); const rf = part(new THREE.ConeGeometry(1.2, .9, 4), thatchM, w, 0, 2.9, 0); rf.rotation.y = Math.PI / 4; }
      // the stone bridge over the Water to the Green Dragon, and the mill on the bank with its wheel turning in the stream
      const br = Y.bridge, brG = new THREE.Group(); scene.add(brG);
      { const [a, b, c, d] = br, deck = new THREE.Mesh(GEO_BOX, stoneM); tw((a + b) / 2, (c + d) / 2, -.12, deck.position); deck.scale.set(d - c, .3, b - a); brG.add(deck);
        for (const ss of [a + .2, b - .2]) { const p = new THREE.Mesh(GEO_BOX, stoneM); tw(ss, (c + d) / 2, .4, p.position); p.scale.set(d - c, .8, .4); brG.add(p); }
        for (const xx of [c + 4, (c + d) / 2, d - 4]) { const pier = new THREE.Mesh(GEO_BOX, stoneM); tw((a + b) / 2, xx, -.5, pier.position); pier.scale.set(.9, .8, b - a - .2); brG.add(pier); } }
      { const mill = new THREE.Group(); place(mill, Y.mill[0], Y.mill[1], 0); scene.add(mill);
        part(GEO_BOX, stoneM, mill, 0, 1, 0, 3.4, 2, 4.6); part(GEO_BOX, plasterM, mill, 0, 2.9, 0, 3.4, 1.8, 4.6);
        for (const sx of [-1, 1]) { const rf = part(GEO_BOX, thatchM, mill, sx * .9, 4.3, 0, 2.2, .4, 5.4); rf.rotation.z = -sx * .7; }
        part(GEO_BOX, plankM(0x6a4426), mill, 1.72, 1, 0, .05, 1.8, 1); part(GEO_BOX, winM, mill, 1.72, 3, 1.2, .04, .6, .6);
        const wheel = new THREE.Group(); wheel.position.set(-2.2, 1.2, 0); mill.add(wheel); wheel.userData.keep = true;
        part(new THREE.TorusGeometry(1.6, .12, 6, 20), beam, wheel, 0, 0, 0).rotation.y = Math.PI / 2;
        for (let k = 0; k < 10; k++) { const p = part(GEO_BOX, beam, wheel, 0, 0, 0, .5, .12, 3.2); p.rotation.x = k / 10 * Math.PI; }
        part(GEO.cyl, beam, wheel, 0, 0, 0, .25, .9, .25).rotation.z = Math.PI / 2;
        this.wheel = wheel; }
      // reeds and lily pads round the Water
      const reeds = [], pads = [];
      for (let i = 0; i < 70; i++) { const side = i % 4, s = side < 2 ? rand(P0[0], P0[1]) : side === 2 ? P0[0] + rand(.2, 1) : P0[1] - rand(.2, 1), x = side === 0 ? P0[2] + rand(.2, 1) : side === 1 ? P0[3] - rand(.2, 1) : rand(P0[2], P0[3]); if (s > br[0] - 1 && s < br[1] + 1) continue; const p = tw(s, x, -.2); reeds.push([p.x, p.y, p.z, rand(.7, 1.2), rand(0, 3), 0x6a8a3a, rand(.8, 1.2)]); }
      for (let i = 0; i < 26; i++) { const s = rand(P0[0] + 1.5, P0[1] - 1.5), x = rand(P0[2] + 1.5, P0[3] - 1.5); if (s > br[0] - 1.5 && s < br[1] + 1.5) continue; const p = tw(s, x, -.16); pads.push([p.x, p.y, p.z, rand(.35, .6), rand(0, TAU), i % 5 ? 0x4f9a3a : 0xf4a0c8]); }
      const reedGeo = new THREE.ConeGeometry(.05, 1.6, 4).translate(0, .8, 0);
      scatter(reedGeo, lam(0xffffff), reeds, true); scatter(new THREE.CircleGeometry(1, 10, .4, TAU - .4).rotateX(-Math.PI / 2), lam(0xffffff, { side: THREE.DoubleSide }), pads, true);
      // Bilbo's party: the great Party Tree hung with lanterns, a striped pavilion, long tables piled with food, a banner and bunting
      const [ts, tx] = Y.partyTree, tb = tw(ts, tx, 0);
      for (let k = 0; k < 18; k++) { const a = k / 18 * TAU, g = glowSprite([0xffd070, 0xff8a6a, 0x9ad0ff][k % 3], .8, 1); g.position.set(tb.x + Math.cos(a) * 5.4, 6.2 + Math.sin(k * 1.7) * .4, tb.z + Math.sin(a) * 5.4); scene.add(g); }
      { const [ps, px, pr] = Y.pavilion, pg = new THREE.Group(); place(pg, ps, px, 0); scene.add(pg); part(new THREE.CylinderGeometry(pr, pr, 3.2, 18, 1, true), stripe, pg, 0, 1.6, 0); part(new THREE.ConeGeometry(pr * 1.15, 2.6, 18), stripe, pg, 0, 4.5, 0); part(GEO.cyl, beam, pg, 0, 6.2, 0, .06, 1.4, .06); part(new THREE.PlaneGeometry(.9, .5), lam(0xffd020, { side: THREE.DoubleSide }), pg, .45, 6.6, 0); }
      const cloth = lam(0xf8f4ec), food = [0xd86a2a, 0xffd060, 0xc83a3a, 0x8ac050, 0xf0e0c0];
      for (const [a, b, c, d, top] of Y.tables) { cbox(M, a, b, c, d, top - .12, top, { tint: [1.3, 1.3, 1.25] }); for (let s = a + .5; s < b - .3; s += 1.1) { const p = tw(s, (c + d) / 2, top + .14); part(GEO.sph, lam(food[(s * 3 | 0) % 5]), scene, p.x, p.y, p.z, .2, .14, .2); } for (const ex of [c + .1, d - .1]) for (const es of [a + .3, b - .3]) { const lg = new THREE.Mesh(GEO.cyl, beam); tw(es, ex, top / 2, lg.position); lg.scale.set(.06, top, .06); scene.add(lg); } }
      const banT = mkTex(256, 32, g => { g.fillStyle = '#f8e8b8'; g.fillRect(0, 0, 256, 32); g.fillStyle = '#b8301a'; g.font = 'bold 20px serif'; g.textAlign = 'center'; g.fillText('HAPPY BIRTHDAY BILBO!', 128, 24); }, false);
      const ban = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.1), new THREE.MeshLambertMaterial({ map: banT, side: THREE.DoubleSide })); place(ban, -8, -22.4, 4, Math.PI); scene.add(ban);
      for (const sx of [-27, -17.8]) { const pp = new THREE.Mesh(GEO.cyl, beam); place(pp, -8, sx, 2.2); pp.scale.set(.08, 4.4, .08); scene.add(pp); }
      { const flagGeo = new THREE.ConeGeometry(.22, .45, 3).rotateX(Math.PI), A = tw(-8, -27, 4.3), B = tw(ts, tx, 5.2), C = tw(-8, -17.8, 4.3);   // bunting from the banner poles to the tree
        for (const [p, q] of [[A, B], [C, B]]) for (let k = 1; k < 14; k++) { const u = k / 14, f = new THREE.Mesh(flagGeo, lam([0xe83a3a, 0xffd040, 0x3a8ae8, 0x4ac060, 0xffffff][k % 5], { side: THREE.DoubleSide })); f.position.lerpVectors(p, q, u); f.position.y -= Math.sin(u * Math.PI) * 1.1; scene.add(f); } }
      // low stone walls with grass on top
      for (const [a, b, c, d, h] of Y.walls) { cbox(M, a, b, c, d, 0, h - .15, { f: 'oiaz', tint: stoneT, k: .5 }); cbox(G, a, b, c, d, h - .15, h, { f: 't', tint: grassT, k: .2 }); }
      // oaks everywhere there's room (one shape, many copies), the Party Tree and the oak over Bag End
      const free = (s, x, r) => !Y.blocks.some(b => s > b[0] - r && s < b[1] + r && x > b[2] - r && x < b[3] + r) && !(s > P0[0] - r && s < P0[1] + r && x > P0[2] - r && x < P0[3] + r) && !onPath(s, x, r * .5);
      const oaks = [oakGeo(1), oakGeo(2), oakGeo(3)].map(g => ({ g, list: [] })), oakM = lam(0xffffff, { vc: true });
      for (let i = 0; i < 500 && oaks.reduce((n, o) => n + o.list.length, 0) < 48; i++) { const s = rand(S0 + 4, S1 - 4), x = rand(X0 + 4, X1 - 4); if (!free(s, x, 3.5)) continue; const p = tw(s, x, 0), k = rand(.85, 1.3); oaks[i % 3].list.push([p.x, p.y, p.z, k, rand(0, TAU)]); L.layout.blocks.push([s - .5, s + .5, x - .5, x + .5, 6]); }
      oaks[0].list.push([tb.x, tb.y, tb.z, 2.6, .5]);
      { const p = tw(be[0] + 1.4, -1.5, be[4] + be[3] * .5); oaks[1].list.push([p.x, p.y, p.z, 1.5, 2]); }
      farTrees.forEach((t, i) => oaks[i % 3].list.push(t));
      oaks.forEach(o => scatter(o.g, oakM, o.list));
      // grass tufts and wildflowers all over the field
      const tufts = [], blooms = [];
      for (let i = 0; i < 9000 && tufts.length < 6500; i++) { const s = rand(S0 + 1, S1 - 1), x = rand(X0 + 1, X1 - 1); if (!free(s, x, .5)) continue; const p = tw(s, x, 0); tufts.push([p.x, p.y, p.z, rand(.8, 1.7), rand(0, TAU), 0xffffff, rand(.8, 1.15)]); }
      for (let i = 0; i < 1600; i++) { const s = rand(S0 + 2, S1 - 2), x = rand(X0 + 2, X1 - 2); if (!free(s, x, .6)) continue; const p = tw(s, x, rand(.12, .3)); blooms.push([p.x, p.y, p.z, rand(.09, .15), 0, flowers[i % 5]]); }
      scatter(tuftGeo(), lam(0xffffff, { vc: true, side: THREE.DoubleSide }), tufts, true);
      scatter(new THREE.IcosahedronGeometry(1, 0), lam(0xffffff), blooms, true);
      // butterflies drifting about the meadow
      this.flies = [];
      for (let i = 0; i < 16; i++) {
        const b = new THREE.Group(); b.userData.keep = true; scene.add(b); const c = [0xffe040, 0xffffff, 0xff8ac8, 0x8ac8ff][i % 4];
        const wings = [-1, 1].map(sx => { const w = new THREE.Group(); b.add(w); const m = part(new THREE.CircleGeometry(.16, 8), lam(c, { side: THREE.DoubleSide, emissive: 0x302820 }), w, sx * .14, 0, 0); m.rotation.x = -Math.PI / 2; m.scale.set(1, 1.3, 1); return w; });
        this.flies.push({ b, wings, s: rand(S0 + 8, S1 - 8), x: rand(X0 + 8, X1 - 8), a: rand(0, TAU), ph: rand(0, 6) });
      }
      bakeScenery(scene.children.slice(first));
    },
  }),

  // the Citadel: the Court of the Fountain on top of the city, round the White Tree, the Eye over the Tower in the end
  citadel: natTheme({
    wallTex: TX.marble, floorTex: TX.mosaic, tint: MARBLE_T, door: 0x6a6a7a,
    env: { ...MT_ENV, fog: [30, 260], fogC: 0x3a1424 },
    orc: MT_ORC,
    scenery(L) {
      const first = scene.children.length, R_ = 14;
      const fl = new THREE.Mesh(new THREE.CircleGeometry(R_, 64), ps1(new THREE.MeshLambertMaterial({ map: TX.mosaic }))); fl.rotation.x = -Math.PI / 2; tw(0, 0, 0, fl.position); scene.add(fl);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(R_ + .8, R_ + 1.6, 16, 48, 2, true), ps1(new THREE.MeshLambertMaterial({ map: TX.marble, color: 0xd8d0dc, side: THREE.DoubleSide }))); tw(0, 0, -8, base.position); scene.add(base);
      const mar = ps1(new THREE.MeshLambertMaterial({ map: TX.marble, color: 0xe0d8e4 }));
      for (let k = 0; k < 60; k++) { const a = k / 60 * TAU, m = new THREE.Mesh(GEO_BOX, mar); tw(Math.cos(a) * (R_ + .35), Math.sin(a) * (R_ + .35), k % 2 ? .55 : .8, m.position); m.scale.set(.5, k % 2 ? .9 : 1.3, 1.1); m.rotation.y = -a; scene.add(m); }
      const lawn = new THREE.Mesh(new THREE.CircleGeometry(3.4, 32), ps1(new THREE.MeshLambertMaterial({ map: TX.grass }))); lawn.rotation.x = -Math.PI / 2; tw(0, 0, .03, lawn.position); scene.add(lawn);
      const kerb = new THREE.Mesh(new THREE.RingGeometry(3.4, 3.9, 40), mar); kerb.rotation.x = -Math.PI / 2; tw(0, 0, .04, kerb.position); scene.add(kerb);
      L.tree = makeWhiteTree(); tw(0, 0, .03, L.tree.position); L.tree.scale.setScalar(1.25); scene.add(L.tree);
      for (let i = 0; i < 10; i++) { const a = (i + .5) / 10 * TAU; addTorch(Math.cos(a) * (R_ - .6), Math.sin(a) * (R_ - .6), 1.9); }
      L.eyeK = makeEye(); const ep = tw(26, -4, 17); L.eyeK.g.position.copy(ep); L.eyeK.baseY = ep.y; L.eyeK.g.visible = false;
    },
  }),

  // Weathertop: a wind-swept hilltop at night, the ruined watchtower's ring of stones, storm clouds and lightning
  weathertop: natTheme({
    wallTex: TX.rock, floorTex: TX.floor, tint: [.75, .76, .82], door: 0x6a6a7a,
    env: { sky: [0x05070e, 0x111a2c, 0x2a3448, 0x4a4a5a], fog: [24, 150], fogC: 0x18202e, bloom: .9, amb: [0x6a7a96, .95], hemi: [0xa0b4dc, 0x2a2a24, .75], sun: [0xc0d0ff, .8], east: [0x6a7aa0, .2], stars: true, bolts: true },
    orc: MT_ORC,
    scenery(L) {
      const first = scene.children.length, sky = this.env;
      wideFloor(TX.grass, 0x3a4a30, 120, -26, 700);
      // the hilltop: a broad crown of rock, its sides falling away sheer, grass round the outside of the ruin
      const top = new THREE.Mesh(new THREE.CylinderGeometry(26, 38, 26, 36, 1), surf(TX.rock, { sky, color: 0x6a6a5e, rough: .95, bump: 3, tri: 3 })); tw(0, 0, -13.02, top.position); scene.add(top);
      const gr = rep => { const t = TX.grass.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); return t; };
      const lawn = new THREE.Mesh(new THREE.CircleGeometry(26.05, 44), ps1(new THREE.MeshLambertMaterial({ map: gr(12), color: 0x6a7a52 }))); lawn.rotation.x = -Math.PI / 2; tw(0, 0, -.01, lawn.position); scene.add(lawn);
      const fl = new THREE.Mesh(new THREE.CircleGeometry(13, 40), ps1(new THREE.MeshLambertMaterial({ map: (() => { const t = TX.floor.clone(); t.needsUpdate = true; t.repeat.set(5, 5); return t; })(), color: 0x9a9aa8 }))); fl.rotation.x = -Math.PI / 2; tw(0, 0, .015, fl.position); scene.add(fl);
      const stoneA = surf(TX.hdStone || TX.rock, { sky, color: 0xe4e4ec, rough: .9, bump: 3, tri: 2.4 }), stoneB = surf(TX.hdStone || TX.rock, { sky, color: 0xc4c4d0, rough: .9, bump: 3, tri: 2.4 }), stoneC = surf(TX.hdStone || TX.rock, { sky, color: 0xa0a2ac, rough: .95, bump: 3, tri: 2.4 });
      // the steps, turned as one piece
      const pts = [[12.7, -.05], [12.7, .35], [13.8, .35], [13.8, .7], [14.8, .7], [14.8, 1.05], [17.9, 1.05], [17.9, .7], [18.9, .7], [18.9, .35], [19.9, .35], [19.9, -.05]].map(([r, y]) => new THREE.Vector2(r, y));
      const stT = TX.floor.clone(); stT.needsUpdate = true; stT.wrapS = stT.wrapT = THREE.RepeatWrapping; stT.repeat.set(36, 3); const steps = new THREE.Mesh(new THREE.LatheGeometry(pts, 64), ps1(new THREE.MeshLambertMaterial({ map: stT, color: 0xb4b4bc, side: THREE.DoubleSide }))); tw(0, 0, 0, steps.position); scene.add(steps);
      // the masonry, block on block
      const lists = [[], [], []]; for (const [s, x, y, w, h, th, a] of L.layout.courses) { const q = tw(s, x, y); lists[Math.random() * 3 | 0].push([q.x, q.y, q.z, w, h, th, -a + rand(-.015, .015)]); }
      lists.forEach((l, i) => { const m = instanced(GEO_BOX, [stoneA, stoneB, stoneC][i], l); m.castShadow = true; m.userData.cast = true; });
      // arch stones round the openings, big and pale, and the huge lintel over the gate
      const arches = [[-.72, 1.6, 6, 17.4], [.62, 1.5, 5.6, 17.4], [0, 2.5, 8.2, 17.4], [2.1, 1.3, 5, 17.4], [-2.05, 1.3, 5, 17.4], [2.88, 1.05, 3.6, 22], [3.14, 1.05, 3.6, 22], [3.4, 1.05, 3.6, 22]];
      for (const [oa, w, oh, r] of arches) { const spr = oh - w, n = Math.max(7, Math.round(w * 6)); for (let k = 0; k <= n; k++) { const e = k / n * Math.PI, along = Math.cos(e) * (w + .28), up = Math.sin(e) * (w + .28), a = oa + along / r, ns = Math.cos(a) * (r - 1.05), nx = Math.sin(a) * (r - 1.05), q = tw(ns, nx, spr + up), b = part(GEO_BOX, stoneA, scene, q.x, q.y, q.z, .46, .78, .32); b.rotation.y = -a; b.rotateZ(Math.PI / 2 - e); } }
      { const q = tw(17.4, 0, 12.8); part(GEO_BOX, stoneC, scene, q.x, q.y, q.z, 9.5, 1.5, 3); }
      for (const a of [-.3, .3]) { const q = tw(Math.cos(a) * 16.2, Math.sin(a) * 16.2, 4.4), c = part(new THREE.CylinderGeometry(.7, .85, 8.8, 10), stoneB, scene, q.x, q.y, q.z); part(GEO_BOX, stoneA, scene, q.x, 8.9, q.z, 1.9, .5, 1.9); part(GEO_BOX, stoneA, scene, q.x, .25, q.z, 2, .5, 2); }
      // fallen blocks everywhere, and slabs that have come down off the walls, tilted
      const rub = []; for (let k = 0; k < 150; k++) { const a = rand(0, TAU), r = k % 3 ? rand(15, 25) : rand(9, 16), sz = k % 3 ? rand(.4, 1.1) : rand(.2, .55), q = tw(Math.cos(a) * r, Math.sin(a) * r, sz * .35 + (r > 13 && r < 19.5 ? .9 : 0)); rub.push([q.x, q.y, q.z, sz * rand(1, 1.7), sz * rand(.5, .9), sz, rand(0, 3)]); } instanced(GEO_BOX, stoneB, rub);
      for (const [a, r, w, h, tz] of [[1.5, 21.5, 7, 1.1, .32], [-1.55, 22, 6, 1.2, -.28], [2.6, 15.8, 3.4, .7, .22], [-.95, 22.5, 5, 1, .2]]) { const q = tw(Math.cos(a) * r, Math.sin(a) * r, .9), b = part(GEO_BOX, stoneC, scene, q.x, q.y, q.z, w, h, 2.4); b.rotation.set(0, a, tz); }
      // old pillar stumps out on the floor's edge
      for (const a of [.95, 2.25, -2.2, 3.5]) { const q = tw(Math.cos(a) * 12, Math.sin(a) * 12, .7); part(new THREE.CylinderGeometry(.48, .55, 1.4 + (a > 0 ? .5 : 0), 10), stoneA, scene, q.x, q.y, q.z); }
      // dead, wind-bent trees clawing up through the ruin
      const bark = lam(0x4a4034), limb = (p, dir, len, th, d) => { const e = p.clone().addScaledVector(dir, len), m = part(new THREE.CylinderGeometry(th * .62, th, len, 6), bark, scene, (p.x + e.x) / 2, (p.y + e.y) / 2, (p.z + e.z) / 2); m.quaternion.setFromUnitVectors(UPV, dir); if (d <= 0) return; const n = d > 2 ? 2 : 3; for (let k = 0; k < n; k++) { const nd = dir.clone().add(new V3(rand(-.85, .85) + .28, rand(-.1, .55), rand(-.85, .85))).normalize(); limb(e, nd, len * rand(.58, .78), th * .62, d - 1); } };
      const DEAD = propsOf(['ov_birch_dead', 'ov_birch_dead_02', 'ov_twistedtree_01']);   // (with Overlord's models here: its dead birches and a twisted tree in their places)
      [[.98, 15.4, 3.6], [-1.42, 15.2, 4], [2.5, 15.6, 3.2], [-2.45, 15.4, 3.6], [1.62, 20.5, 3.8], [-.42, 21.5, 3.4]].forEach(([a, r, h], i) => { const s = Math.cos(a) * r, x = Math.sin(a) * r, y = r < 18 ? .95 : 0; if (DEAD.length && propOne(DEAD[i % DEAD.length], s, x, y - .2, rand(0, TAU), h * 2.4, 'h')) return; limb(tw(s, x, y), new V3(.18, 1, .08).normalize(), h, .36, 4); });
      // moss and long yellow grass in the joints and along the wall heads
      const moss = [], tuft = []; for (const [s, x, , h] of L.layout.stones) { if (Math.random() < .35) { const q = tw(s + rand(-.5, .5), x + rand(-.5, .5), h + rand(-.1, .25)); moss.push([q.x, q.y, q.z, rand(.45, .85), rand(.16, .34), rand(.45, .85)]); } if (Math.random() < .3) { const q = tw(s + rand(-1.4, 1.4), x + rand(-1.4, 1.4), .15); tuft.push([q.x, q.y + .35, q.z, rand(.05, .1), rand(.5, 1), rand(.05, .1), rand(0, 3)]); } }
      for (let k = 0; k < 420; k++) { const a = rand(0, TAU), r = rand(20, 25.6), q = tw(Math.cos(a) * r, Math.sin(a) * r, .2); tuft.push([q.x, q.y + .2, q.z, rand(.05, .1), rand(.4, .9), rand(.05, .1), rand(0, 3)]); } instanced(GEO.ico, lam(0x5a6a3a), moss); instanced(new THREE.ConeGeometry(1, 1, 3), lam(0x9a9a4a), tuft);
      const rocks = [];
      for (let i = 0; i < 70; i++) { const a = rand(0, TAU), r = rand(27, 42), p = tw(Math.cos(a) * r, Math.sin(a) * r, -r * .9 + 20), sz = rand(1.4, 4); rocks.push([p.x, p.y, p.z, sz, sz * .7, sz, rand(0, 3)]); }
      instanced(GEO.ico, lam(0x4a4a50), rocks);
      // the little campfire the hobbits lit, burnt down to embers at the edge of the ring
      const fp = tw(-11, 7, .2); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; part(GEO.cyl, lam(0x3a2414), scene, fp.x + Math.cos(a) * .35, .15, fp.z + Math.sin(a) * .35, .07, .7, .07).rotation.set(Math.cos(a) * 1.2, 0, Math.sin(a) * 1.2); }
      const fg = glowSprite(0xff7a20, 2.4, .9); fg.position.copy(fp); scene.add(fg); L.torches.push({ s: -11, p: fp.clone() });
      bakeScenery(scene.children.slice(first));
      // a big moon behind the storm clouds
      const moonS = glowSprite(0xdde4ff, 70, .9); moonS.material.fog = false; tw(140, -90, 90, moonS.position); scene.add(moonS);
      const moonD = new THREE.Mesh(new THREE.CircleGeometry(9, 24), new THREE.MeshBasicMaterial({ color: 0xf0f2ff, fog: false })); tw(141, -91, 90, moonD.position); moonD.lookAt(tw(0, 0, 0)); scene.add(moonD);
    },
  }),

  // Rivendell, open to roam: a green valley under cliffs with falls on every side, the Bruinen running across it under an
  // elven bridge, terraces up to the Last Homely House, the Council ring, Narsil's shrine, a gazebo, a mallorn with a flet,
  // pale houses with golden roofs, autumn trees and lanterns
  rivendell: natTheme({
    wallTex: TX.rock, floorTex: TX.moss, tint: [.9, .95, .85], door: 0xd8c890,
    env: { sky: [0x2a6a8a, 0x6aa8b0, 0xd8eac0, 0xfff0b0], fog: [60, 300], fogC: 0xa8d0b8, amb: [0x6a8a70, .6], hemi: [0xf4ffe0, 0x2a4a22, .75], sun: [0xfff0c8, .9], east: [0xffd890, .3], cloud: 0xffffff },
    orc: MT_ORC,
    scenery(L) {
      const Y = L.layout, G = this.gf, M = this.gm, first = scene.children.length;
      const [S0, S1, X0, X1] = L.field, P0 = Y.pool, grassT = [.78, .95, .66], stoneT = [1.3, 1.26, 1.14];
      const pale = ps1(new THREE.MeshLambertMaterial({ map: TX.marble, color: 0xf4eedc })), gold = lam(0xb08a48, { emissive: 0x140c00 }), wood = lam(0x8a6a40);
      const lamp = (p, s = 1.2) => { const g = glowSprite(0xffd890, s, .8); g.position.copy(p); scene.add(g); };
      wideFloor(TX.moss, 0x6a8a50, 90, -1.2);
      // the valley floor with the river cut across it, its bed and banks, and the water running east
      for (const [a, b, c, d] of [[S0, P0[0], X0, X1], [P0[1], S1, X0, X1]]) cbox(G, a, b, c, d, -1.2, 0, { f: 't', tint: grassT, seg: 3, k: .2 });
      cbox(M, P0[0], P0[1], P0[2], P0[3], -1.2, -.55, { f: 't', tint: [.4, .45, .38] });
      cbox(M, P0[0], P0[1], P0[2], P0[3], -.55, 0, { f: 'oiaz', tint: [.75, .75, .68], seg: 3, k: .2 });
      const wt = TX.sea.clone(); wt.needsUpdate = true; wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(14, 1); this.flow = wt;
      const water = new THREE.Mesh(new THREE.PlaneGeometry(P0[3] - P0[2], P0[1] - P0[0]), new THREE.MeshPhongMaterial({ map: wt, color: 0x6aaab0, specular: 0xfff0d0, shininess: 70, transparent: true, opacity: .88 }));
      water.rotation.x = -Math.PI / 2; tw((P0[0] + P0[1]) / 2, (P0[2] + P0[3]) / 2, -.18, water.position); water.userData.keep = true; scene.add(water);
      // cliffs all round, with falls pouring off them and mist where they land
      for (const [a, b, c, d] of [[S1 + .5, S1 + 9, X0 - 9, X1 + 9], [S0 - 9, S0 - .5, X0 - 9, X1 + 9], [S0, S1, X0 - 9, X0 - .5], [S0, S1, X1 + .5, X1 + 9]]) cbox(M, a, b, c, d, -1.2, 34, { f: 'oiaz', tint: [.8, .82, .74], seg: 4, ys: 5, k: .5 });
      const ft = TX.falls.clone(); ft.needsUpdate = true; ft.repeat.set(1, 4); THEMES_FALLS.push(ft);
      const fallM = ps1(new THREE.MeshBasicMaterial({ map: ft, transparent: true, opacity: .85 }));
      const fall = (s, x, w) => { const p = tw(s, x, 17), f = new THREE.Mesh(new THREE.PlaneGeometry(w, 35), fallM); f.position.copy(p); f.lookAt(tw(0, 0, 17)); f.userData.keep = true; scene.add(f); const m = glowSprite(0xffffff, w * 2.2, .45); m.position.copy(tw(s * .97, x * .97, 1)); scene.add(m); };
      for (const x of [-40, -14, 12, 34]) fall(S1 + .4, x, rand(3, 5));
      for (const s of [-12, 20, 44]) { fall(s, X0 - .4, rand(3, 5)); fall(s * .8 + 6, X1 + .4, rand(3, 4.5)); }
      for (const x of [-30, 26]) fall(S0 - .4, x, 3);
      const crowns = [], trunks = [];
      for (let i = 0; i < 120; i++) { const t = rand(0, 4), side = i % 4, u = rand(-1, 1) * 64; const s = side === 0 ? S1 + 5 + t : side === 1 ? S0 - 5 - t : u, x = side === 2 ? X0 - 5 - t : side === 3 ? X1 + 5 + t : u; const p = tw(s, x, 34), k = rand(1.6, 3); crowns.push([p.x, p.y + k * 1.6, p.z, k * 1.3, k, k * 1.3]); trunks.push([p.x, p.y + k * .6, p.z, .3 * k, 1.4 * k, .3 * k]); }
      // paths of pale stone between the places
      const pathM = ps1(new THREE.MeshLambertMaterial({ map: (() => { const t = TX.floor.clone(); t.needsUpdate = true; t.repeat.set(2, 12); return t; })(), color: 0xe8e0cc })), paths = [];
      const path = (s0, x0, s1, x1, w = 3) => { paths.push([s0, x0, s1, x1, w]); const l = Math.hypot(s1 - s0, x1 - x0), m = new THREE.Mesh(new THREE.PlaneGeometry(w, l, 1, Math.ceil(l / 2.5)), pathM); m.rotation.set(-Math.PI / 2, 0, 0); m.rotation.order = 'YXZ'; m.rotation.y = -Math.atan2(x1 - x0, s1 - s0); tw((s0 + s1) / 2, (x0 + x1) / 2, .02, m.position); scene.add(m); };
      path(S0, 0, -17.5, 0, 4); path(-6.5, 0, 17, 0, 4); path(0, 0, 6, 22); path(0, 0, 4, -28); path(-24, 0, -32, -22); path(-28, 0, -28, 26); path(-22, -2, -20, -44, 2.4); path(4, 2, 30, 36, 2.4);
      const onPath = (s, x, r) => paths.some(([s0, x0, s1, x1, w]) => { const ds = s1 - s0, dx = x1 - x0, t = clamp(((s - s0) * ds + (x - x0) * dx) / (ds * ds + dx * dx), 0, 1); return Math.hypot(s - s0 - ds * t, x - x0 - dx * t) < w / 2 + r; });
      for (const [s, x] of [[-40, 2.6], [-28, -2.6], [-20, 2.6], [-4, -2.6], [8, 2.6], [14, -2.6], [-28, 14], [-28, -2.6]]) { const p = tw(s, x, 0); part(GEO.cyl, wood, scene, p.x, 1.1, p.z, .07, 2.2, .07); lamp(tw(s, x, 2.3)); }
      // the bridge over the Bruinen: a pale deck with a low parapet each side and a lamp at each corner
      { const [a, b, c, d, h] = Y.bridge; cbox(M, a, b, c, d, -.3, h, { tint: stoneT }); cbox(M, a, b, c - .3, c, h, h + .9, { tint: stoneT }); cbox(M, a, b, d, d + .3, h, h + .9, { tint: stoneT });
        for (const s of [a + .3, b - .3]) for (const x of [c - .15, d + .15]) lamp(tw(s, x, h + 1.3), 1); }
      // the terraces, grass on top, a stone step up the middle of each, little columns along the edges
      for (const [a, b, c, d, h] of Y.terraces) {
        cbox(M, a, b, c, d, 0, h - .2, { f: 'oiaz', tint: stoneT, k: .4 }); cbox(G, a, b, c, d, h - .2, h, { f: 't', tint: grassT, k: .2 });
        cbox(M, a - .8, a, -1.4, 1.4, 0, h - .7, { tint: stoneT });
        for (let x = c + 1; x < d - .5; x += 3) if (Math.abs(x) > 2) { const p = tw(a + .3, x, h); part(GEO.cyl, pale, scene, p.x, p.y + .45, p.z, .12, .9, .12); }
      }
      // a pale house with a golden roof, arched windows lit inside and a door
      const house = (s, x, w, d, y0, h) => {
        cbox(M, s - w / 2, s + w / 2, x - d / 2, x + d / 2, y0, y0 + h, { tint: stoneT, k: .3 });
        const c = tw(s, x, y0 + h), roof = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4), gold); roof.position.set(c.x, c.y + Math.min(w, d) * .3, c.z); roof.scale.set(d * .74, Math.min(w, d) * .6, w * .74); roof.rotation.y = Math.PI / 4; scene.add(roof);
        for (const [ss, xx] of [[s - w / 2 - .02, x], [s + w / 2 + .02, x], [s, x - d / 2 - .02], [s, x + d / 2 + .02]]) lamp(tw(ss, xx, y0 + h * .55), 1.1);
        for (const sx of [-1, 1]) for (const ss of [s - w / 2 - .25, s + w / 2 + .25]) { const p = tw(ss, x + sx * (d / 2 - .3), y0); part(GEO.cyl, pale, scene, p.x, p.y + h / 2, p.z, .2, h, .2); }
      };
      for (const [s, x, w, d, h] of Y.houses) house(s, x, w, d, 0, h);
      { const [a, b, c, d, h] = Y.hall; house((a + b) / 2, (c + d) / 2, b - a, d - c, 4.2, h);
        for (let x = c + 1; x <= d - 1; x += 2.8) { const p = tw(a - 1.2, x, 4.2); part(GEO.cyl, pale, scene, p.x, p.y + 2.6, p.z, .25, 5.2, .25); }
        cbox(M, a - 1.6, a, c, d, 4.2 + 5.2, 4.2 + 5.6, { tint: stoneT }); }
      // round things on daises: the Council ring, Narsil's shrine and the gazebo
      const dais = ([s, x, r, top]) => { const p = tw(s, x, 0), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r + .25, top, 24), pale); m.position.set(p.x, p.y + top / 2, p.z); scene.add(m); cbox(M, s - r - .8, s - r + .2, x - 1.2, x + 1.2, 0, top / 2, { tint: stoneT }); return p; };
      const dome = (p, r, y) => { part(new THREE.SphereGeometry(r, 18, 8, 0, TAU, 0, Math.PI / 2), gold, scene, p.x, p.y + y, p.z); part(GEO.cone, gold, scene, p.x, p.y + y + r + .4, p.z, .12, .8, .12); };
      { const p = dais(Y.council), top = Y.council[3];
        for (const [s, x] of Y.columns) { const q = tw(s, x, top); part(GEO.cyl, pale, scene, q.x, q.y + 2, q.z, .3, 4, .3); }
        const ring = new THREE.Mesh(new THREE.TorusGeometry(5.4, .28, 6, 32), pale); ring.rotation.x = Math.PI / 2; ring.position.set(p.x, p.y + top + 4.1, p.z); scene.add(ring);
        for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + .3, q = tw(Y.council[0] + Math.cos(a) * 3.8, Y.council[1] + Math.sin(a) * 3.8, top); part(GEO_BOX, wood, scene, q.x, q.y + .25, q.z, .7, .5, .7); }
        lamp(tw(Y.council[0], Y.council[1], top + 4.4), 3); }
      { const p = dais(Y.shrine), top = Y.shrine[3];
        for (const [ds, dx] of [[-3, -3], [-3, 3], [3, -3], [3, 3]]) { const q = tw(Y.shrine[0] + ds, Y.shrine[1] + dx, top); part(GEO.cyl, pale, scene, q.x, q.y + 2.2, q.z, .3, 4.4, .3); }
        dome(p, 4.3, top + 4.4);
        const st = tw(Y.shrine[0] + 2.2, Y.shrine[1], top); part(GEO_BOX, pale, scene, st.x, st.y + .45, st.z, 1.4, .9, .6);
        for (let k = 0; k < 4; k++) { const sh = part(GEO_BOX, lam(0xe0e4f0, { emissive: 0x3a3e4a }), scene, st.x - .5 + k * .3, st.y + 1, st.z, .06, .3 + k * .08, .5); sh.rotation.z = rand(-.5, .5); }
        lamp(tw(Y.shrine[0] + 2.2, Y.shrine[1], top + 1.2), 1.6); }
      { const p = dais(Y.gazebo), top = Y.gazebo[3];
        for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, q = tw(Y.gazebo[0] + Math.cos(a) * 3.4, Y.gazebo[1] + Math.sin(a) * 3.4, top); part(GEO.cyl, pale, scene, q.x, q.y + 1.8, q.z, .18, 3.6, .18); }
        dome(p, 3.8, top + 3.6); }
      // the mallorn: a great silver trunk, a golden crown, the flet in its branches and stepping stones up to it
      { const [s, x, r, top] = Y.flet, tp = tw(s + r + .6, x + r + .6, 0);
        part(GEO.cyl, lam(0xc8c8b8), scene, tp.x, 8, tp.z, 1, 16, 1);
        for (const [dy, k] of [[11, 6], [14, 5], [16.5, 3.5]]) part(GEO.sph, lam(0xe8c040, { emissive: 0x2a1a00 }), scene, tp.x, dy, tp.z, k, k * .55, k);
        Y.blocks.push([s + r, s + r + 1.2, x + r, x + r + 1.2, 16]);
        const f = tw(s, x, top); part(new THREE.CylinderGeometry(r, r, .4, 16), wood, scene, f.x, f.y - .2, f.z);
        lamp(tw(s, x, top + 2.4), 2);
        for (const [ss, xx, h] of Y.stones) cbox(M, ss - .9, ss + .9, xx - .9, xx + .9, 0, h, { tint: stoneT }); }
      // Sam's garden: beds of dark earth thick with flowers
      const flowers = [0xff6a8a, 0xffd040, 0xffffff, 0xb070ff, 0xff8a40], blooms = [];
      { const [a, b, c, d] = Y.garden; for (let s = a; s < b; s += 4) for (let x = c; x < d; x += 5) { cbox(M, s, s + 3, x, x + 3.6, 0, .25, { tint: [.35, .25, .18] }); for (let k = 0; k < 14; k++) { const p = tw(s + rand(.2, 2.8), x + rand(.2, 3.4), .35); blooms.push([p.x, p.y, p.z, rand(.12, .2), 0, flowers[k % 5]]); } } }
      // autumn trees wherever there's room, and grass and wildflowers all over
      const free = (s, x, r) => !Y.blocks.some(b => s > b[0] - r && s < b[1] + r && x > b[2] - r && x < b[3] + r) && !(s > P0[0] - r && s < P0[1] + r) && !onPath(s, x, r * .5) &&
        !Y.fellowship.some(f => Math.hypot(f[2] - s, f[3] - x) < r + 2) && !(s > Y.garden[0] - r && s < Y.garden[1] + r && x > Y.garden[2] - r && x < Y.garden[3] + r) && Math.hypot(s - L.start[0], x - L.start[1]) > 6;
      const leaf = [0xe0a030, 0xd86a20, 0xe8c840, 0x8ab040];
      for (let i = 0; i < 600 && trunks.length < 165; i++) {
        const s = rand(S0 + 3, S1 - 3), x = rand(X0 + 3, X1 - 3); if (!free(s, x, 3)) continue;
        const p = tw(s, x, 0), k = rand(1.1, 1.8); trunks.push([p.x, p.y + 1.5 * k, p.z, .25 * k, 3 * k, .25 * k]); crowns.push([p.x, p.y + 3.6 * k, p.z, 1.5 * k, 1.3 * k, 1.5 * k, 0, leaf[i % 4]]);
        Y.blocks.push([s - .45, s + .45, x - .45, x + .45, 6]);
      }
      instanced(GEO.cyl, lam(0x6a5038), trunks);
      const cm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), lam(0xffffff), crowns.length), cc = new THREE.Color();
      crowns.forEach((c, i) => { _m4.compose(_a.set(c[0], c[1], c[2]), _q.identity(), _sc.set(c[3], c[4], c[5])); cm.setMatrixAt(i, _m4); cm.setColorAt(i, cc.setHex(c[7] || 0x6a9a3a)); });
      cm.frustumCulled = false; cm.userData.cast = true; scene.add(cm);
      const tufts = [];
      for (let i = 0; i < 7000 && tufts.length < 4500; i++) { const s = rand(S0 + 1, S1 - 1), x = rand(X0 + 1, X1 - 1); if (!free(s, x, .4)) continue; const p = tw(s, x, 0); tufts.push([p.x, p.y, p.z, rand(.8, 1.6), rand(0, TAU), 0xffffff, rand(.8, 1.15)]); }
      for (let i = 0; i < 900; i++) { const s = rand(S0 + 2, S1 - 2), x = rand(X0 + 2, X1 - 2); if (!free(s, x, .5)) continue; const p = tw(s, x, rand(.12, .3)); blooms.push([p.x, p.y, p.z, rand(.09, .15), 0, flowers[i % 5]]); }
      scatter(tuftGeo(), lam(0xffffff, { vc: true, side: THREE.DoubleSide }), tufts, true);
      scatter(new THREE.IcosahedronGeometry(1, 0), lam(0xffffff), blooms, true);
      bakeScenery(scene.children.slice(first));
    },
  }),

  // Oakvale, from Fable (only when levels/oakvale.json is there): built by buildOakvale, in Hobbiton's golden afternoon light
  oakvale: natTheme({
    wallTex: TX.rock, floorTex: TX.meadow, tint: [1, .97, .9], door: 0x3a8a3a,
    env: { sky: [0x3f86d8, 0x8cc0ec, 0xf2ecd2, 0xffd8a0], fog: [80, 380], fogC: 0xd2e2dc, amb: [0x8a8070, .45], hemi: [0xdcecff, 0x5a6a30, .62], sun: [0xffe6c0, 1.05], east: [0xffc890, .16], cloud: 0xffffff, sunDir: [-60, 75, -85] },
    orc: MT_ORC,
    scenery(L) { buildOakvale(L, this); },
  }),

  // Cirith Ungol: a narrow pass high in the Mountains of Shadow, webs strung everywhere, and Shelob waiting in the dark
  ungol: natTheme({
    wallTex: TX.rock, floorTex: TX.dark, tint: [.5, .52, .58], door: 0x6a7080,
    webMat: new THREE.MeshBasicMaterial({ map: TX.web, transparent: true, side: THREE.DoubleSide, depthWrite: false }),
    env: { sky: [0x020306, 0x0a0e14, 0x182018, 0x3a2a18], fog: [16, 140], fogC: 0x0c100c, amb: [0x58606a, .65], hemi: [0x8a98b0, 0x1a1410, .5], sun: [0xa0a8d0, .35], east: [0xff6a30, .35], stars: true },
    orc: MT_ORC,
    edge(s0, s1) { for (let s = s0 + .4; s < s1 - .4; s += 1.1) cbox(this.gm, s - .4, s + .4, -4.3, -3.5, 0, .4 + hsh(s, 4, 1) * 1.1, { seg: 5, ys: 5, tint: [.45, .47, .52] }); },
    pil(s) {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), this.webMat); place(w, s, 3.42, 2.4 + hsh(s, 1, 1) * 2.5, -Math.PI / 2); scene.add(w);
      const c = new THREE.Mesh(GEO.sph, lam(0xd8d4c8)); place(c, s + 2.4, 3.05, 3.4); c.scale.set(.32, .8, .32); scene.add(c);   // something wrapped up for later
    },
    scenery(L) {
      wideFloor(TX.dark, 0x30303a, 120, L.base, 700);
      const rock = ps1(new THREE.MeshLambertMaterial({ map: (() => { const t = TX.rock.clone(); t.needsUpdate = true; t.repeat.set(30, 6); return t; })(), color: 0x50545e }));
      roadBox(-90, CIRC + 120, -30, -15, L.base, 30, rock);                 // the far side of the chasm
      roadBox(-90, CIRC + 120, 4.6, 24, L.base, L.wallH, rock);             // the mountain behind the near wall
      const spires = [];
      for (let i = 0; i < 70; i++) { const p = tw(rand(-60, CIRC + 100), rand(-15, -12), 30), h = rand(4, 14); spires.push([p.x, p.y + h / 2, p.z, rand(.8, 2), h, rand(.8, 2)]); }
      instanced(GEO.cone, lam(0x3a3e46), spires);
      // great webs strung across the pass over your head, with Shelob's larder hanging from them
      for (let s = 10; s < CIRC + 40; s += rand(14, 24)) {
        const w = new THREE.Mesh(new THREE.PlaneGeometry(rand(16, 24), rand(10, 15)), this.webMat); place(w, s, rand(-8, -4), rand(9, 13)); w.rotation.z = rand(-.3, .3); scene.add(w);
        for (let k = 0; k < 2; k++) { const c = new THREE.Mesh(GEO.sph, lam(0xcac6b8)); place(c, s + rand(-.3, .3), rand(-9, -1), rand(6.5, 9)); c.scale.set(.4, 1, .4); scene.add(c); }
      }
      const dm = gradCone(140, 220, 7, 0x3a1a1a, 0x140808); tw(CIRC + 420, 40, L.base + 90, dm.position); scene.add(dm);   // Mount Doom glows past the end of the pass
      const dg = glowSprite(0xff4a10, 150, .85); dg.material.fog = false; tw(CIRC + 420, 40, L.base + 210, dg.position); scene.add(dg);
    },
  }),

  // Mount Doom: rock spires up the side of the mountain, with the lava rising behind you
  doom: natTheme({
    wallTex: TX.lavaRock, floorTex: TX.dark, tint: [.72, .6, .56], door: 0xff8a40,
    env: { sky: [0x1a0603, 0x5a1206, 0xb82a08, 0xff7a14], fog: [34, 260], fogC: 0x6a1c08, amb: [0x7a4a40, .65], hemi: [0xffaa70, 0x3a0a04, .55], sun: [0xffb090, .4], east: [0xff5a20, .7], cloud: 0x803020, bolts: true, embers: true },
    orc: { sk: 0x5a4a3a, ska: 0x6a5844, ar: 0x4a2420, le: 0x2a1a12, met: 0x1a1414, sc: 1 },
    edge() { },
    pil(s) {
      // torches on the mountain wall, beside whichever spire is there
      const top = groundBelow(s, 0, 60); if (top < -5) return;
      addTorch(s, 3.0, top + 2.7);
    },
    island(s0, s1, x0, x1, top) {   // a slab of black rock with the fire showing through, its underside lost in the river
      cbox(this.gf, s0, s1, x0, x1, top - .7, top, { f: 'toiaz', sh: () => 1, seg: 2, vo: .875, tint: [1.15, 1, .95] });
      cbox(this.gm, s0, s1, x0 + .12, x1 - .12, top - 14, top - .7, { f: 'oiaz', sh: () => .8, tint: [.62, .5, .46] });
    },
    scenery(L) { buildDoom(L, this); },
  }),
};
// Helm's Deep by day (61-helms-deep.js; ?layout=storm keeps the night storm, THEMES.helms): a bright clear afternoon, the sun from the south-west,
// warm light with teal shade, the far valley in a pale haze
THEMES.helmsday = natTheme({ wallTex: TX.rock, floorTex: TX.grass, tint: [1, 1, 1], door: 0x8a5a34, orc: MT_ORC,
  env: { sky: [0x4a9ad8, 0x8cc4ec, 0xe4f0f4, 0xfff0c8], fog: [220, 800], fogC: 0xd8e8f0, amb: [0x9aa6a4, .5], hemi: [0xfff2dc, 0x5a8a80, .62], sun: [0xfff0d8, 1.1], east: [0xa8d0e0, .15], cloud: 0xffffff, bloom: .16, sunDir: [60, 70, -55] },
  scenery(L) { belBuild(L, this); } });
function applyEnv(e) {
  ENV = e;
  paintSky(...e.sky);
  scene.fog.near = e.fog[0]; scene.fog.far = e.fog[1];
  amb.color.setHex(e.amb[0]); amb.intensity = e.amb[1];
  hemi.color.setHex(e.hemi[0]); hemi.groundColor.setHex(e.hemi[1]); hemi.intensity = e.hemi[2];
  moon.color.setHex(e.sun[0]); moon.intensity = e.sun[1];
  mordorL.color.setHex(e.east[0]); mordorL.intensity = e.east[1];
  starPts.visible = !!e.stars; clouds.visible = e.cloud !== undefined; if (e.cloud !== undefined) { cloudMat.color.setHex(e.cloud); cloudMat.map = e.stars || e.embers || e.bolts ? TX.cloud : TX.dayCloud; cloudMat.needsUpdate = true; }
  SUN_DIR.set(...(e.sunDir || [-60, 120, -40])).normalize(); moon.position.copy(SUN_DIR).multiplyScalar(150);
  ENV_BLOOM = e.bloom ?? (e.stars || e.embers ? 1 : .4);   // glow: strong at night and underground, gentle by day
  gfxEnv(e);   // (the sky, its light and the height fog: src/60-graphics.js)
}
function buildStatic() {
  initCrateMats(); buildCity();
  for (const L of LEVELS) { setFrame(L); buildL = L; L.torches = []; END_S = CIRC - 16; buildRing(L, true); if (L.theme && !L.utLazy) THEMES[L.theme].scenery(L); }   // (a place on a whole UT2004 map is built when you first go there)
  solids.length = 0; spikes.length = 0;
  for (const k in THEMES) {
    const TH = THEMES[k]; if (k === 'mt') continue;
    const mk = (geo, map) => { if (geo.p.length) geo.build(ps1(new THREE.MeshLambertMaterial({ map, vertexColors: true, side: THREE.DoubleSide }))); };
    mk(TH.gm, TH.wallTex); mk(TH.gf, TH.floorTex); mk(TH.gw, TX.wood);
  }
  GM.build(ps1(new THREE.MeshLambertMaterial({ map: TX.marble, vertexColors: true, side: THREE.DoubleSide })));
  GF.build(ps1(new THREE.MeshLambertMaterial({ map: TX.floor, vertexColors: true, side: THREE.DoubleSide })));
  const rg = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), ps1(new THREE.MeshLambertMaterial({ map: TX.marble, color: 0xc8c0cc })), rubbleList.length);
  rubbleList.forEach((r, i) => { _m4.compose(r.p, new THREE.Quaternion().setFromEuler(new THREE.Euler(rand(0, 3), rand(0, 3), 0)), _sc.setScalar(r.sz)); rg.setMatrixAt(i, _m4); });
  rg.frustumCulled = false; scene.add(rg);
}
function addTorch(s, x, y, noLight) {
  const side = x > 0 ? -Math.PI / 2 : Math.PI / 2;
  const br = new THREE.Mesh(GEO_BOX, lam(0x2a2226)); place(br, s, x + (x > 0 ? .2 : -.2), y - .35, side); br.scale.set(.18, .5, .5); scene.add(br);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(.22, .12, .25, 6), lam(0x3a3034)); place(bowl, s, x, y - .05); scene.add(bowl);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.fire, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
  tw(s, x, y + .45, sp.position); sp.scale.set(.7, 1.15, 1); scene.add(sp); torchSprites.push(sp);
  if (!noLight) buildL.torches.push({ s, p: tw(s, x - (x > 0 ? .4 : -.4), y + .6) });
}
const GEO_BOX = new THREE.BoxGeometry(1, 1, 1);
const GEO = { sph: new THREE.SphereGeometry(1, 8, 6), ico: new THREE.IcosahedronGeometry(1, 0), box: GEO_BOX, cone: new THREE.ConeGeometry(1, 1, 6), cyl: new THREE.CylinderGeometry(1, 1, 1, 7) };
GEO.cylT = GEO.cyl.clone(); GEO.cylT.translate(0, -.5, 0);
function part(geo, mat, parent, x, y, z, sx = 1, sy = 1, sz = 1) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); parent.add(m); return m; }

