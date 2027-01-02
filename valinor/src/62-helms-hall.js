'use strict';
// =====================================================================
//  THE HORNBURG'S GREAT HALL, the last refuge: a level of its own behind the keep's door (after Helm's Deep by day), after Stefan's concept and floor
//  plan (concept/helmsdeep-hall.jpeg, helmsdeep-hallplan.jpeg). In through the great timber doors at the south and the vestibule; the nave between two
//  rows of five massive square pillars, chamfered, a horse's head carved on each face near the top and knotwork bands below; the fighting floor clear in
//  the middle round the mosaic of the white horse on green in its ring of knotwork and terracotta; the great hearth in the east wall under its carved
//  hood, the fire burning, logs stacked by it; up four steps to the dais at the north end and the king's high seat, carved timber under a tall back, two
//  banners, braziers either side; shut doors north-west (the passages, the caves) and north-east (the armoury). The rock arching overhead, great timber
//  beams across the nave on carved brackets, iron ring chandeliers of candles hanging from them; the daylight falling in shafts from high openings in the
//  west; banners between the pillars, torches on them, racks of spears. Two waves break in through the great doors onto the fighting floor; hold, then
//  walk up to the high seat. Built with the white city kit's still stonework (50) in Helm's stone (HD_PAL, 61) and the fire kit's flames (58)
// =====================================================================
// (s: north, x: east, y: up; the hall's middle at 0, 0.) W, S0, S1: half its width, its south and north ends; PX, PS: the pillars' rows (x either side)
// and places along the nave; PW: their width; MOS: the mosaic's middle and radius; HEARTH: (s, x on the east wall); DAIS: its front step's s, how many
// steps, their rise and tread, its half width; SEAT: the throne; ROOF: the rock's height at the walls and in the middle
const HH = { W: 15, S0: -22, S1: 22, PX: 10, PS: [-15, -8, -1, 6, 13], PW: 1.9, MOS: [-2, 0, 6], HEARTH: [-1, 15], DAIS: [14.5, 4, .3, .75, 9], SEAT: [20, 0], ROOF: [9.5, 15.5] };
const hhTop = () => HH.DAIS[0] + HH.DAIS[1] * HH.DAIS[3];   // (where the dais proper begins)
// the floor: the hall, the dais's steps and the dais, a little porch at the doors; elsewhere the rock, well over your head
function hhFloor(s, x) {
  const [ds, n, rise, tread, hw] = HH.DAIS;
  if (s < HH.S0 || s > HH.S1 || Math.abs(x) > HH.W) return 20;
  if (s > ds && Math.abs(x) < hw + (s > hhTop() ? 2 : 0)) return Math.min(n, Math.ceil((s - ds) / tread)) * rise;
  return 0;
}
function hhLayout() {
  const Q = .5, N = 121, C = 60, hs = new Float32Array(N * N), g = new Array(N * N).fill('p'), path = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const s = (C - j) * Q, x = (C - i) * Q, y = hhFloor(s, x); hs[j * N + i] = y; g[j * N + i] = y > 19 ? 'c' : 'p'; }
  for (let s = HH.S0 + 1.5; s <= HH.SEAT[0] - 1.5; s += .4) path.push([s, 0, hhFloor(s, 0), 2]);
  const W_ = [[['u', 'u', 'b', 'o', 'o'], ['b', 'u', 'u', 'b', 'u', 'o']]], S = Math.PI;
  const plaza = { s: HH.MOS[0], x: 0, y: 0, r: 9, waves: W_[0], title: 'THEY\'VE BROKEN THROUGH THE DOORS!', names: null, boss: false, last: false, breach: [HH.S0, 0], bossTo: [HH.MOS[0], 0], bossHp: 900, noAdds: true,
    ladders: [S - .1, S, S + .1], spawnR: HH.MOS[0] - HH.S0 - .8, fromY: 0 };   // (in through the great doors)
  plaza.pi = path.reduce((b, q, i) => Math.abs(q[0] - plaza.s) < Math.abs(path[b][0] - plaza.s) ? i : b, 0);
  return { field: [-30, 30, -30, 30], camWalls: true, camBlocks: true, camGap: .9, stepUp: true, start: [HH.S0 + 2.5, 0], startH: 0, winTitle: 'THE HORNBURG HOLDS!',
    terrain: { w: N, h: N, hs, cx: C, cy: C, sc: Q, sea: -999, g }, layout: { blocks: [], plazas: [plaza], path, helmHall: true, hall: { door: { s: HH.SEAT[0] - 1.6, x: 0 } } } };
}
// the light: warm firelight and candles on pale stone, the daylight shafts, the rock up in the dark cool blue-grey
THEMES.helmshall = natTheme({ wallTex: TX.rock, floorTex: TX.grass, tint: [1, 1, 1], door: 0x8a5a34, orc: MT_ORC,
  env: envIn(0x2a3038, 0x9a8e80, [0xffe4c0, 0x4a5562], 0xffe8c8, .5, { amb: [0xa89c8c, .55], hemi: [0xffe0b8, 0x4a5562, .6], sun: [0xfff0d8, .55], east: [0xffb060, .35], fog: [30, 140], sunDir: [60, 70, 10] }),
  scenery(L) { buildHelmsHall(L, this); } });
// the pictures: the mosaic (the white horse on green in a ring of knotwork and terracotta), a horse's head in relief, a knotwork band
function hhTextures() {
  if (TX.hhMosaic) return; hdTextures();
  TX.hhMosaic = mkTex(512, 512, g => { const c = 256; g.fillStyle = '#d8d0c0'; g.fillRect(0, 0, 512, 512);
    const ringT = (r0, r1, n, col) => { for (let k = 0; k < n; k++) { const a0 = k / n * TAU, a1 = (k + .5) / n * TAU; g.fillStyle = col; g.beginPath(); g.arc(c, c, r1, a0, a1); g.arc(c, c, r0, a1, a0, true); g.fill(); } };
    g.fillStyle = '#a8543a'; g.beginPath(); g.arc(c, c, 250, 0, TAU); g.fill(); ringT(206, 250, 36, '#e8d8b4'); g.fillStyle = '#c8b894'; g.beginPath(); g.arc(c, c, 206, 0, TAU); g.fill();
    g.strokeStyle = '#8a4a30'; g.lineWidth = 5; for (let k = 0; k < 2; k++) { g.beginPath(); for (let t = 0; t <= 360; t++) { const a = t / 360 * TAU, r = 190 + Math.sin(a * 24 + k * Math.PI) * 9; t ? g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r) : g.moveTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } g.stroke(); }
    g.fillStyle = '#3e8a44'; g.beginPath(); g.arc(c, c, 170, 0, TAU); g.fill(); g.fillStyle = '#2f7a3a'; for (let i = 0; i < 900; i++) { const a = Math.random() * TAU, r = Math.random() * 168; g.fillRect(c + Math.cos(a) * r, c + Math.sin(a) * r, 5, 5); }
    hdHorse(g, c + 10, c + 110, 240, '#f4f0e4', true);
    g.strokeStyle = 'rgba(60,50,40,.25)'; g.lineWidth = 1; for (let y = 0; y < 512; y += 7) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); } for (let x = 0; x < 512; x += 7) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); } }, false);
  TX.hhMosaic.magFilter = THREE.LinearFilter; worldTex(TX.hhMosaic);
  TX.hhHead = mkTex(128, 128, g => { g.clearRect(0, 0, 128, 128); g.fillStyle = '#f0ead8'; g.beginPath(); [[40, 120], [34, 80], [44, 50], [58, 30], [62, 12], [72, 24], [84, 20], [104, 44], [112, 62], [100, 70], [86, 60], [80, 76], [88, 120]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill();
    g.fillStyle = 'rgba(120,110,96,.6)'; g.beginPath(); g.arc(78, 40, 4, 0, TAU); g.fill(); g.strokeStyle = 'rgba(120,110,96,.5)'; g.lineWidth = 3; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(44 + k * 3, 50 + k * 10); g.lineTo(36 + k * 2, 60 + k * 12); g.stroke(); } }, false);
  TX.hhKnot = mkTex(256, 32, g => { g.fillStyle = '#cfc8b8'; g.fillRect(0, 0, 256, 32); g.strokeStyle = '#8a8274'; g.lineWidth = 3; for (const k of [0, Math.PI]) { g.beginPath(); for (let x = 0; x <= 256; x += 2) g.lineTo(x, 16 + Math.sin(x / 256 * TAU * 8 + k) * 10); g.stroke(); } g.strokeStyle = '#a8a092'; g.strokeRect(1, 1, 254, 30); });
  for (const t of [TX.hhHead, TX.hhKnot]) t.magFilter = THREE.LinearFilter;
}
function buildHelmsHall(L, TH) {
  const first = scene.children.length, sky = TH.env, B = L.layout.blocks, PI = Math.PI, C = wcCity({ sky }, { cell: 400, pal: HD_PAL }), F = TH.hhF = fireKit(), Z = TH.hh = { chand: [] };
  const M = C.st(1, 1), at = (g, L_, s, x, y, sx, sy, sz, a = 0, rx, rz) => M.at(g, L_, -x, y, s, sx, sy, sz, -a, rx, rz), solid = (s, x, ds, dx, h, y0 = -1) => B.push([s - ds, s + ds, x - dx, x + dx, h, 'wall', y0]);
  hhTextures(); const { W, S0, S1, PX, PS, PW, ROOF } = HH, wood = lam(0x7a4a2a), iron = lam(0x3a3a3e, { emissive: 0x0a0a0c });
  const decal = (map, s, x, y, w, h, face, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.mat || ps1(new THREE.MeshLambertMaterial({ map, transparent: !!o.cut, alphaTest: o.cut ? .4 : 0, emissive: o.em ?? 0 }))); m.position.copy(tw(s, x, y)); m.lookAt(tw(s + Math.cos(face) * 5, x + Math.sin(face) * 5, y)); scene.add(m); return m; };
  // --- the floor: pale flags laid square across the hall, the dais's steps; the mosaic over its middle
  { const m = surf(TX.anFlags || TX.gcStone, { sky, color: 0xd4ccbc, rough: .8, bump: 1.2, env: .05, side: THREE.DoubleSide }), pos = [], uv = [], idx = [], st = .5, ni = 2 * W / st, nj = (S1 - S0 + 3) / st;
    for (let j = 0; j <= nj; j++) for (let i = 0; i <= ni; i++) { const s = S0 - 3 + j * st, x = -W + i * st, y = hhFloor(s, x); const q = tw(s, x, y > 19 ? 0 : y); pos.push(q.x, q.y, q.z); uv.push(x / 3, s / 3); }
    for (let j = 0; j < nj; j++) for (let i = 0; i < ni; i++) { const a = j * (ni + 1) + i, b = a + ni + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const f = new THREE.Mesh(g, m); f.receiveShadow = true; f.userData.keep = f.userData.noCast = true; scene.add(f);
    const [ms, mx, mr] = HH.MOS, mo = new THREE.Mesh(new THREE.CircleGeometry(mr, 64).rotateX(-PI / 2), ps1(new THREE.MeshLambertMaterial({ map: TX.hhMosaic, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }))); mo.position.copy(tw(ms, mx, .02)); mo.rotation.y = PI; scene.add(mo); }
  // --- the dais's steps, faced in stone; the rock walls round the hall (cut, then rough higher up), the vault of rock over it
  { const [ds, n, rise, tread, hw] = HH.DAIS; for (let k = 1; k <= n; k++) at('box', k === n ? 'hi' : 'mar', ds + (k - .5) * tread + (k === n ? (S1 - hhTop()) / 2 - tread / 2 : 0), 0, 0, 2 * hw + (k === n ? 4 : 0), k * rise, k === n ? S1 - hhTop() + tread : tread, 0); }
  const rockM = nkRockMat(TX.ngRock || TX.rock, TX.ngMoss || TX.rock, { size: 9, moss: 0, vc: false, color: 0x8a8e96 });
  { const shell = (pts, nu, nv, f) => { const pos = [], idx = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j / nv); pos.push(q.x, q.y, q.z); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, rockM); m.material.side = THREE.DoubleSide; m.userData.keep = true; m.receiveShadow = true; scene.add(m); };
    const bump = (s, x, y) => Math.sin(s * .9 + y * .7) * .25 + Math.sin(x * 1.3 - y * .5) * .2 + Math.sin(s * .31 + x * .27) * .5;
    // (the vault: from the walls' tops over the nave, lumpy rock)
    shell(0, 40, 50, (u, v) => { const x = (u * 2 - 1) * W, s = S0 - 1 + v * (S1 - S0 + 2), y = ROOF[0] + (ROOF[1] - ROOF[0]) * Math.sqrt(Math.max(0, 1 - (x / W) ** 2)); return tw(s, x * (1 - .02 * bump(s, x, y)), y + bump(s, x, y) * 1.4); });
    for (const sd of [-1, 1]) shell(0, 50, 10, (u, v) => { const s = S0 - 1 + u * (S1 - S0 + 2), y = v * ROOF[0] + .01; return tw(s, sd * (W + .15 + bump(s, W, y) * .35 * v), y); });
    shell(0, 30, 14, (u, v) => { const x = -W + u * 2 * W, y = v * (ROOF[0] + (ROOF[1] - ROOF[0]) * Math.sqrt(Math.max(0, 1 - (x / W) ** 2))); return tw(S1 + .1 + bump(S1, x, y) * .3, x, y); }); }   // (the north wall, behind the dais)
  // (the south wall round the great doors: cut stone facing into the hall, the doors' round arch, the leaves shut behind you)
  C.piece(Mk => { Mk.at(wcPlate(2 * W, ROOF[1] + .5, 2.6, 6.5, .8, true), 'mar', 0, 0, 0); Mk.at(hdRingGeo(5.2, 6.5, .45, .9), 'hi', 0, 0, .1, 1, 1, 1); Mk.at(hdArchGeo(5.2, 6.5, .1), 'woodD', 0, 0, -.2, 1, 1, 1); }, S0, 0, 0, 0);
  solid(S0 - .6, 0, .4, 2.8, 7);
  // --- the pillars: massive, square, chamfered; a plinth, knotwork bands low and high, a horse's head on each face under the capital
  const headM = ps1(new THREE.MeshLambertMaterial({ map: TX.hhHead, transparent: true, alphaTest: .4 })), knotM = ps1(new THREE.MeshLambertMaterial({ map: TX.hhKnot }));
  for (const sx of [-1, 1]) for (const s of PS) { const x = sx * PX, h = ROOF[0] - .4;
    at('box', 'lo', s, x, 0, PW + .7, .6, PW + .7); at('box', 'mar', s, x, .6, PW, h - 1.8, PW); for (const a of [PI / 4]) at('box', 'mar', s, x, .6, PW * 1.15, h - 1.8, PW * 1.15, a);
    at('box', 'hi', s, x, h - 1.2, PW + .5, .5, PW + .5); at('box', 'hi', s, x, h - .7, PW + .9, .7, PW + .9); solid(s, x, PW / 2 + .2, PW / 2 + .2, h);
    for (let f = 0; f < 4; f++) { const a = f * PI / 2, fs = Math.cos(a), fx = Math.sin(a), o = PW / 2 + .02;
      decal(null, s + fs * (o + .3), x + fx * (o + .3), h - 2.6, 1.7, 1.7, a, { mat: headM });
      for (const y of [1.6, h - 3.6]) decal(null, s + fs * (o + .3), x + fx * (o + .3), y, PW + .3, .32, a, { mat: knotM }); } }
  // --- the great hearth in the east wall: a stone surround, its carved hood rising to the rock, the fire burning, logs stacked by it
  { const [hs, hx] = HH.HEARTH, a = -PI / 2, z = hx - .2;
    C.piece(Mk => { Mk.at(wcPlate(5.6, 3.6, 1.8, 2.8, .8, false), 'mar', 0, 0, .8); Mk.at('box', 'hi', 0, 3.6, .8, 6.4, .6, 1.4); for (let k = 0; k < 4; k++) Mk.at('box', k % 2 ? 'mar' : 'hi', 0, 4.2 + k * 1.3, .4 - k * .15, 5.6 - k * .9, 1.3, 1.4 - k * .25); Mk.at('box', 'gap', 0, 0, .05, 3.5, 2.7, .2); Mk.at('box', 'lo', 0, 0, 1.3, 6.2, .3, 1.4); }, hs, z, 0, a);
    decal(null, hs, hx - 1.55, 4.0, 5.4, .42, PI / 2 + PI, { mat: knotM });
    F.flame(hs, hx - .9, .2, 1.4, 1.5, 1.2); F.glow(hs, hx - 2.5, 1.5, 0xffa040, 10, .55); F.smoke(hs, hx - .8, 2.6, .6, 4, 1, 6);
    for (let k = 0; k < 9; k++) { const q = tw(hs + 3.8 + (k % 3) * .02, hx - .9 - (k / 3 | 0) * .35, .18 + (k % 3) * .34); const l = part(GEO.cyl, wood, scene, q.x, q.y, q.z, .16, 1.2, .16); l.rotation.z = PI / 2; }
    solid(hs, hx - .7, 3.2, .9, 3.7); }
  // --- the high seat: carved timber under a tall back with its crown, two banners hanging either side, braziers burning by it
  { const [ss, sx] = HH.SEAT, y = HH.DAIS[1] * HH.DAIS[2];
    C.piece(Mk => { Mk.at('box', 'wood', 0, 0, 0, 1.6, .55, 1.2); Mk.at('box', 'woodD', 0, .55, -.45, 1.6, 3.4, .3); Mk.at('box', 'woodD', 0, 3.95, -.45, 1.9, .3, .4); for (const u of [-.8, .8]) { Mk.at('box', 'woodD', u, 0, 0, .2, 1.1, 1.2); Mk.at('box', 'wood', u, 3.2, -.45, .26, 1.5, .34); Mk.at('ball', 'gold', u, 4.7, -.45, .14, .14, .14); }
      Mk.at('box', 'gold', 0, 4.35, -.45, .5, .5, .1); Mk.at('box', 'wood', 0, 1.6, -.28, 1.1, 2.4, .06); }, ss, sx, y, PI);   // (its back behind it: local +z is south, the way it faces)
    solid(ss, sx, .7, .8, y + 1.2);
    for (const u of [-2.6, 2.6]) { const b = decal(null, ss + .7, sx + u, y + 4.2, 1.6, 4.6, PI, { mat: hdClothMat(TX.hdBanner, { amp: .2 }) }); b.userData.keep = true; }
    for (const u of [-3.6, 3.6]) { C.piece(Mk => { Mk.at('box', 'mar', 0, 0, 0, .8, 1, .8); Mk.at('cyl', 'iron', 0, 1, 0, .5, .5, .5); }, ss - 1.5, sx + u, y, 0); F.flame(ss - 1.5, sx + u, y + 1.5, .6, 1, .9); solid(ss - 1.5, sx + u, .45, .45, y + 1.6, y - .5); } }
  // --- the side doors, shut: north-west to the passages and the caves, north-east to the armoury
  for (const sd of [-1, 1]) C.piece(Mk => { Mk.at(hdArchGeo(2.2, 3.4, .12), 'woodD', 0, 0, 0, 1, 1, 1); Mk.at(hdRingGeo(2.2, 3.4, .3, .35), 'hi', 0, 0, -.05, 1, 1, 1); for (const v of [.8, 2.2]) Mk.at('box', 'iron', 0, v, .08, 2, .1, .04); }, 19, sd * (W - .05), HH.DAIS[1] * HH.DAIS[2], sd < 0 ? PI / 2 : -PI / 2);
  // --- the roof's timber: great beams across the nave on carved brackets over the pillars, iron ring chandeliers of candles hanging from them
  for (const s of PS) { const y = ROOF[0] - .1, q = tw(s, 0, y + .4), bm = part(nkRBox(2 * W + .6, .8, .7), wood, scene, q.x, q.y, q.z); bm.userData.keep = true;
    for (const sx of [-1, 1]) { const b = tw(s, sx * (PX + 1.6), y - .6), br = part(nkRBox(2.4, .5, .5), wood, scene, b.x, b.y, b.z); br.rotation.z = sx * .6; } }
  for (const s of [-11.5, -4.5, 2.5, 9.5]) { const y = ROOF[0] - 2.4, q = tw(s, 0, y), ring = new THREE.Mesh(new THREE.TorusGeometry(1.4, .07, 6, 24).rotateX(PI / 2), iron); ring.position.copy(q); scene.add(ring); const ch = part(GEO.cyl, iron, scene, q.x, q.y + 1.2, q.z, .03, 2.4, .03);
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, cs = s + Math.cos(a) * 1.4, cx = Math.sin(a) * 1.4; const c = tw(cs, cx, y + .12); part(GEO.cyl, lam(0xf4ecd8, { emissive: 0x302820 }), scene, c.x, c.y, c.z, .05, .22, .05); F.flame(cs, cx, y + .22, .12, .26, .25); }
    F.glow(s, 0, y, 0xffc070, 7, .35); Z.chand.push([ring, ch]); }
  // --- the daylight: shafts falling from high openings in the west wall, across the floor; dust in them
  { const shM = new THREE.MeshBasicMaterial({ color: 0xffe8c0, transparent: true, opacity: .028, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    for (const s of [-10, 0, 10]) { const top = tw(s, -W, ROOF[0] + 2), bot = tw(s + 1, -2, 0), len = top.distanceTo(bot), m = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 2.2, len, 10, 1, true), shM); m.position.copy(top).lerp(bot, .5); m.lookAt(bot); m.rotateX(PI / 2); m.userData.keep = true; scene.add(m);
      F.glow(s, -W + .4, ROOF[0] + 2, 0xfff4d8, 3, .22); const o = tw(s, -W - .02, ROOF[0] + 1.6); const op = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.6), new THREE.MeshBasicMaterial({ color: 0xfff8e8 })); op.position.copy(o); op.rotation.y = -PI / 2; scene.add(op); } }
  // --- banners between the pillars, hanging from the beams; torches on the pillars' inner faces; racks of spears along the walls
  { const bm = hdClothMat(TX.hdBanner, { amp: .25 }); for (const sx of [-1, 1]) for (let i = 0; i + 1 < PS.length; i++) { const s = (PS[i] + PS[i + 1]) / 2, b = decal(null, s, sx * (PX + .1), ROOF[0] - 3.6, 1.8, 5.4, sx < 0 ? PI / 2 : -PI / 2, { mat: bm }); b.userData.keep = true; } }
  for (const sx of [-1, 1]) for (const s of PS) { const x = sx * (PX - PW / 2 - .25), y = 3.2; at('box', 'iron', s, x + sx * .15, y - .4, .12, .7, .12); F.flame(s, x, y + .25, .3, .7, .7); }
  for (const [s, sx] of [[-18, -1], [-18, 1], [8, -1], [8, 1]]) C.piece(Mk => { Mk.at('box', 'woodD', 0, 0, 0, 2.4, .12, .4); Mk.at('box', 'woodD', 0, 1.2, 0, 2.4, .12, .4); for (let k = 0; k < 6; k++) { Mk.at('cyl', 'woodD', -1 + k * .4, 0, .05, .035, 2.6, .035); Mk.at('cone', 'iron', -1 + k * .4, 2.6, .05, .06, .3, .06); } }, s, sx * (W - .4), 0, sx < 0 ? PI / 2 : -PI / 2);
  F.flush({ smokeA: .25 }); C.flush(); for (const o of scene.children.slice(first)) if (o.userData.cast) { o.userData.cast = false; o.userData.noCast = true; o.castShadow = false; }
  bakeScenery(scene.children.slice(first)); recentreLevel(first);
}
// each frame: the fire and candles; once the doors are held, walking up to the high seat wins
function updateHelmsHall(dt) {
  if (!LV || !LV.layout || !LV.layout.helmHall) return; const TH = THEMES[LV.theme]; if (TH.hhF) TH.hhF.update(dt);
  if (state !== 'play') return; const pl = LV.layout.plazas[0];
  if (pl && pl.done && Math.hypot(P.s - HH.SEAT[0], P.x - HH.SEAT[1]) < 3.2 && P.y > HH.DAIS[1] * HH.DAIS[2] - .3) roamWin(LV.winTitle);
}
