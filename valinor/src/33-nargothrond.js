'use strict';
// =====================================================================
//  NARGOTHROND (see nargoLayout): Finrod's fortress on its spire of rock over the Narog, as in Stefan's painting of it (concept/nargothrond-gate.png).
//  Over the bridge, through the gatehouse into the forecourt, up the zig-zag stair to the round court, up the long stair along the east face to the
//  court before the great doors in the cliff. In plain shapes for now, to try the climb and the fights. ?layout=adara: the old Nargothrond on the whole
//  of UT2004's DM-Adara instead (see UT_PLACES)
// =====================================================================
// (s: north, x: east, y: up, in metres.) BED, WATER: the Narog's bed and its surface; RW, EW: half the river's width, across the level and up its east side;
// BR: the bridge (from s, to s, at x, half its width, its deck); GATE: the gatehouse (s0, s1, x0, x1, height, the way through's half width and height);
// P1, P2, P3: the forecourt, the round court and the doors court (s, x, height, how far round it's paved); F1: the first flight (at x, from s, to s, from y, to y);
// LAND: the landing (s0, s1, x0, x1); F2: the second flight (at s, from x, to x, from y, to y); LS: the long stair (a curve through three points), LSW its half width;
// T3: the terrace from its top to the doors court; RB: the round building (s, x, radius); DOORS: the facade (at s, half its width, its height); BROW: the rock over it
const NG = { N: 201, C: 100, BED: -9, WATER: -3, BANK: 6, RW: 9, EW: 10, START: [-80, 50],
  BR: [-60, -34, 14, 2.25, 8], GATE: [-32, -24, 2, 26, 15, 2.5, 7.5],
  P1: [-14, 12, 9, 12], P2: [8, -22, 21.5, 11], P3: [44, 2, 42, 15],
  F1: [4, -5, 7, 9, 15], LAND: [7, 11, 0, 6], F2: [9, 1, -12.5, 15, 21.5],
  LS: [[13, -14], [17, 10], [30, 22]], LSW: 1.75, T3: [[32, 20], [40, 10], 3],
  RB: [8, -37.5, 7], KIOSK: [-30, -2, 21], TOWERS: [[32, 28, 16], [20, -40, 18], [-6, -34, 16]],
  DOORS: [59, 16, 22], BROW: [54, 62, -20, 20, 66, 72] };
const ngRiver = x => -48 + 4 * Math.sin(x * .05), ngEast = s => 60 + 5 * Math.sin(s * .03);   // (the Narog's middle: across the level at s, and up the east side at x)
// the long stair's curve, measured: [s, x, length so far, fraction of the whole]
const NG_LS = (() => { const [a, b, c] = NG.LS, pts = []; let len = 0; for (let i = 0; i <= 120; i++) { const t = i / 120, u = 1 - t, s = u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], x = u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]; if (i) len += Math.hypot(s - pts[i - 1][0], x - pts[i - 1][1]); pts.push([s, x, len]); } pts.forEach(p => p.push(p[2] / len)); return { pts, len }; })();
function ngNearLS(s, x) { let best = 1e9, bu = 0; const P_ = NG_LS.pts; for (let i = 0; i + 1 < P_.length; i++) { const A = P_[i], Bq = P_[i + 1], ds = Bq[0] - A[0], dx = Bq[1] - A[1], k = clamp(((s - A[0]) * ds + (x - A[1]) * dx) / (ds * ds + dx * dx), 0, 1), d = Math.hypot(s - A[0] - ds * k, x - A[1] - dx * k); if (d < best) { best = d; bu = lerp(A[3], Bq[3], k); } } return [best, bu]; }
const ngSeg = (s, x, a, b) => { const ds = b[0] - a[0], dx = b[1] - a[1], k = clamp(((s - a[0]) * ds + (x - a[1]) * dx) / (ds * ds + dx * dx), 0, 1); return Math.hypot(s - a[0] - ds * k, x - a[1] - dx * k); };
// the way up, level by level: its height and kind ('p' paved, 's' stair) where (s, x) is on it, else null
function ngPad(s, x) {
  const d = (q) => Math.hypot(s - q[0], x - q[1]);
  if (d(NG.P3) < NG.P3[3] || s >= 44 && s <= NG.DOORS[0] + 1.5 && Math.abs(x) <= NG.DOORS[1] || ngSeg(s, x, NG.T3[0], NG.T3[1]) < NG.T3[2] || d(NG.TOWERS[0]) < 3.2) return [NG.P3[2], 'p'];
  if (s > 10 && s < 33 && x > -17 && x < 25) { const [dl, u] = ngNearLS(s, x); if (dl < NG.LSW + .3) return [lerp(NG.P2[2], NG.P3[2], u), 's']; }
  if (d(NG.P2) < NG.P2[3] || d(NG.RB) < NG.RB[2] + 1.5) return [NG.P2[2], 'p'];
  if (Math.abs(s - NG.F2[0]) <= 1.5 && x >= NG.F2[2] && x <= NG.F2[1] + .5) return [lerp(NG.F2[3], NG.F2[4], clamp((NG.F2[1] - x) / (NG.F2[1] - NG.F2[2] - .5), 0, 1)), 's'];
  if (s >= NG.LAND[0] && s <= NG.LAND[1] && x >= NG.LAND[2] && x <= NG.LAND[3]) return [NG.F1[4], 'p'];
  if (Math.abs(x - NG.F1[0]) <= 1.5 && s >= NG.F1[1] - 1 && s <= NG.F1[2]) return [lerp(NG.F1[3], NG.F1[4], clamp((s - NG.F1[1]) / (NG.F1[2] - NG.F1[1]), 0, 1)), 's'];
  if (d(NG.P1) < NG.P1[3]) return [NG.P1[2], 'p'];
  if (s >= -38 && s <= NG.GATE[1] && x >= NG.GATE[2] - 1 && x <= NG.GATE[3] + 1) return [s < NG.GATE[0] ? NG.BR[4] : lerp(NG.BR[4], NG.P1[2], (s - NG.GATE[0]) / (NG.GATE[1] - NG.GATE[0])), 'p'];
  if (d(NG.KIOSK) < 4.5) return [NG.KIOSK[2], 'c'];
  return null;
}
function nargoGround(s, x) {
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const n = Math.sin(s * .07) * Math.cos(x * .06) * .9 + Math.sin(s * .19 + x * .13) * .35, rS = ngRiver(x), rE = ngEast(s);
  const north = s - (rS + NG.RW), south = (rS - NG.RW) - s, west = (rE - NG.EW) - x, east = x - (rE + NG.EW);
  // the Narog: across the level below the spire, and up its east side
  if (north < 0 && south < 0 && x < rE + NG.EW || west < 0 && east < 0 && s > rS - NG.RW) return [NG.BED, 'w'];
  if (south >= 0 || east >= 0) {   // the far banks: meadow, the road along the south bank to the bridge, wooded hills beyond to the east
    const e = south >= 0 ? south : east; let y = NG.BANK + n * .5 + (south >= 0 ? 7 * ss(-84, -100, s) : 0) + (east >= 0 ? 34 * ss(80, 100, x) * (.75 + .25 * Math.sin(s * .05)) : 0), k = 'g';
    if (ngSeg(s, x, NG.START, [-70, 24]) < 2.6 || ngSeg(s, x, [-70, 24], [-66, NG.BR[2]]) < 2.6) k = 'r';
    if (south >= 0 && Math.abs(x - NG.BR[2]) < 3.6 && s > -72) { y = Math.max(y, NG.BANK + (NG.BR[4] - NG.BANK) * ss(-72, -61, s)); k = 'r'; }   // (up to the bridge's foot)
    if (e < 1.2) { y = lerp(NG.BED, y, ss(0, 1.2, e)); k = 'c'; }
    return [y, k];
  }
  // the spire: rock rising to the north and west, falling away sheer to the river on the south and east; the great sunlit cliff to the west
  let y = Math.min(105, 13 + .57 * (s - NG.P1[0]) + .5 * Math.max(0, -x - 4)) + n * 1.5;   // (a few metres over each court's level, rising with them)
  y = lerp(y, 9 + n, ss(16, 34, x));
  if (s < -6) y = Math.max(y, 9 + 4 * ss(NG.P1[3] + .5, NG.P1[3] + 3, Math.hypot(s - NG.P1[0], x - NG.P1[1])));   // (a rim of rock round the forecourt)
  y = Math.max(y, 110 * ss(-40, -54, x) + n * 3, 95 * ss(56, 63, s) + n * 3);   // (the great west cliff, the cliff over the doors)
  let k = 'c'; const pad = ngPad(s, x); if (pad) [y, k] = pad;
  const e = Math.min(north, west); if (e < 1.2) { y = lerp(NG.BED, y, ss(0, 1.2, e)); k = 'c'; }
  return [y, k];
}
function nargoLayout(c) {
  const N = NG.N, C = NG.C, hs = new Float32Array(N * N), g = new Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const [y, k] = nargoGround(C - j, C - i); hs[j * N + i] = y; g[j * N + i] = k; }
  // the three courts, with Nargothrond's own foes and champion (BELV), each coming in on its own terrace
  const w = c.waves, last = w[w.length - 1];
  const P = (q, r, i, breach, o = {}) => ({ s: q[0], x: q[1], y: q[2], r, waves: w[i], title: c.name + ': THEY COME!', names: null, boss: false, last: false, breach, bossTo: [breach[0] - 4, breach[1]], bossHp: 900, noAdds: true, ...o });
  const plazas = [
    P(NG.P1, 11, 0, [-6, 16]),
    P(NG.P2, 10, 1, [14, -26]),
    P(NG.P3, 14, 2, [54, 2], { waves: [...last, c.boss], title: c.bossT, names: [...last.map(() => 'MORE ARE COMING!'), c.bossT], boss: true, last: true, bossTo: [50, 0] }),
  ];
  // the way through, a point every metre or so [s, x, y, half width] (for the QA scan, &qa=1, and &autofight=1's walk from court to court)
  const ls = [.2, .4, .6, .8].map(u => NG_LS.pts[Math.round(u * 120)]), way = [NG.START, [-70, 24], [-64, NG.BR[2]], [NG.BR[0] + 1, NG.BR[2]], [NG.BR[1], NG.BR[2]], [-26, 14], [-16, 10], [NG.F1[1] - 1, NG.F1[0]], [NG.F1[2], NG.F1[0]], [9, 3], [NG.F2[0], NG.F2[2]], [8, -18], NG.LS[0], ...ls, NG.LS[2], NG.T3[1], NG.P3, [54, 0]], path = [];
  for (let i = 0; i + 1 < way.length; i++) { const [s0, x0] = way[i], [s1, x1] = way[i + 1], m = Math.max(1, Math.ceil(Math.hypot(s1 - s0, x1 - x0))); for (let k = 0; k < m; k++) { const s = lerp(s0, s1, k / m), x = lerp(x0, x1, k / m), [y, kd] = nargoGround(s, x), onBr = s >= NG.BR[0] && s <= NG.BR[1] && Math.abs(x - NG.BR[2]) < NG.BR[3]; path.push([s, x, onBr ? NG.BR[4] : y, kd === 's' || kd === 'w' ? 1.8 : 3.5]); } }
  for (const p of plazas) p.pi = path.reduce((b, q, i) => Math.hypot(q[0] - p.s, q[1] - p.x) + Math.abs(q[2] - p.y) * 3 < Math.hypot(path[b][0] - p.s, path[b][1] - p.x) + Math.abs(path[b][2] - p.y) * 3 ? i : b, 0);
  return { camWalls: true, camBlocks: true, field: [-100, 100, -100, 100], start: NG.START, terrain: { w: N, h: N, hs, cx: C, cy: C, sea: -99, g }, layout: { blocks: [], plazas, path, bel: c, nargo: true } };
}
// --- dressing it, as in the painting: carved honey stone, rounded rock with moss on every flat top, round-crowned trees on the ledges and pines on the
//     high west rocks, ivy hanging off the terraces, the Narog foaming round the bridge, a fall with its mist, lanterns, wooded teal hills to the east
function buildNargothrond(L, TH) {
  const Y = L.layout, T_ = L.terrain, first = scene.children.length, at = (s, x) => terrainAt(s, x, true), B = Y.blocks, PI = Math.PI, sky = TH.env, W = T_.w, C = T_.cx;
  const NGT = TH.ng = { ivy: null, falls: null, sprays: [], mists: [] };
  // the looks: honey stone in three tones (sunlit trim, the main stone, the undersides), rock warm where the sun is on it, moss, water
  const ST = (c, o = {}) => surf(TX.hdStone || TX.marble, { sky, color: c, rough: .85, bump: 1.2, env: .12, tri: 2.6, ...o });
  const stone = ST(0xe8c886), stoneHi = ST(0xfff0c8, { bump: .7 }), stoneLo = ST(0xc0a070), rockM = surf(TX.hdRock || TX.rock, { sky, color: 0xd8b080, rough: .95, bump: 2.4, env: .04, tri: 4 });
  const dark = lam(0x1a160e), bay = lam(0x8a7448), glowDoor = lam(0x5a3c18, { emissive: 0x7a4c14 }), lampM = lam(0xffe0a0, { emissive: 0xd09040 });
  // --- the ground: moss on the level tops (TX.grass), rock where it's steep (slopeGround), tinted by what each square is; the west cliff warm in the low sun
  { let vi = 0; groundMesh(T_, TX.grass || TX.meadow, (k, sl) => { const j = (vi / W) | 0, i = vi % W, x = C - i; vi++;
      if (k === 'w') return [.3, .42, .4]; if (k === 'r') return [1.15, 1.02, .8]; if (k === 'p' || k === 's') return [1.05, 1, .82];
      if (k === 'g') return sl < 1.2 ? [.82, 1, .72] : [.95, .88, .7];
      const warm = clamp((-34 - x) / 14, 0, 1); return sl < .8 ? [1.05 + .1 * warm, 1.2, .8] : [1.3 + .35 * warm, 1.12 + .22 * warm, .86 + .12 * warm]; }, 6, t => slopeGround(t, TX.hdRock || TX.rock, 1 / 7)); }
  // the terraces paved in pale flagstones, laid over every square of the courts
  { const pos = [], idx = [], g = T_.g, H_ = T_.hs; let n = 0; const vtx = new Map(), V = (j, i) => { const k = j * W + i; if (vtx.has(k)) return vtx.get(k); const p = tw(C - j, C - i, H_[k] + .05); pos.push(p.x, p.y, p.z); vtx.set(k, n); return n++; };
    for (let j = 0; j + 1 < W; j++) for (let i = 0; i + 1 < W; i++) { const ks = [j * W + i, j * W + i + 1, (j + 1) * W + i, (j + 1) * W + i + 1]; if (!ks.every(k => g[k] === 'p')) continue; const a = V(j, i), b = V(j, i + 1), c = V(j + 1, i), d = V(j + 1, i + 1); idx.push(a, b, c, b, d, c); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, (() => { const m = surf(TX.hdPlate || TX.hdStone || TX.marble, { sky, color: 0xf0dcac, rough: .8, bump: 1.4, env: .1, tri: 3.2, side: THREE.DoubleSide }); m.color.multiplyScalar(1.45); return m; })()); m.receiveShadow = true; m.userData.keep = true; scene.add(m); }
  wideFloor(TX.sea, 0x1c4c4e, 40, NG.WATER - .25, 900);
  { const t = TX.sea.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 30); const m = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), new THREE.MeshPhongMaterial({ map: t, color: 0x2a6a6a, emissive: 0x0a2422, specular: 0xfff0d0, shininess: 50, transparent: true, opacity: .9 })); m.rotation.x = -PI / 2; tw(0, 0, NG.WATER, m.position); m.userData.keep = true; scene.add(m); TH.flow = t; }
  // a wall from (s0, x0) to (s1, x1): its foot y0, height h, thickness th; ops: openings from the ground [along, half width, height, 'point' | 'round'];
  // wins: openings above a sill [along, half width, sill, height, shape]; blind: arches let into its front (the right-hand side going from 0 to 1) [along, half width, height, shape, mat];
  // bands: pale carved courses at these heights; cap: a coping along its top; keys: a leaf-shaped keystone over each pointed arch
  const archPts = (c, w, h, v0, shape) => { const pts = []; if (shape === 'round') { const sp = v0 + Math.max(0, h - w); for (let k = 0; k <= 12; k++) { const a = PI - k / 12 * PI; pts.push([c + Math.cos(a) * w, sp + Math.sin(a) * w]); } }
    else { const sp = v0 + Math.max(0, h - 1.732 * w); for (let k = 0; k <= 6; k++) { const a = PI - k / 6 * (PI / 3); pts.push([c + w + Math.cos(a) * 2 * w, sp + Math.sin(a) * 2 * w]); } for (let k = 1; k <= 6; k++) { const a = PI / 3 - k / 6 * (PI / 3); pts.push([c - w + Math.cos(a) * 2 * w, sp + Math.sin(a) * 2 * w]); } }
    return pts; };
  const orient = (m, s0, x0, s1, x1, y0) => { const A = tw(s0, x0, y0), Bw = tw(s1, x1, y0), dir = Bw.clone().sub(A).normalize(), up = new V3(0, 1, 0), perp = dir.clone().cross(up); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(dir, up, perp)); m.position.copy(A); };
  const KEY = new THREE.OctahedronGeometry(1, 0), child = (m, geo, mat, x, y, z, sx, sy, sz) => { const c = new THREE.Mesh(geo, mat); c.position.set(x, y, z); c.scale.set(sx, sy, sz); m.add(c); return c; };
  const wall = (s0, x0, s1, x1, y0, h, th, { ops = [], wins = [], blind = [], mat = stone, solid = true, base = -2, bands = [], cap = false, keys = true } = {}) => {
    const len = Math.hypot(s1 - s0, x1 - x0), sh = new THREE.Shape(); sh.moveTo(0, 0);
    for (const [c, w, oh, shape] of [...ops].sort((a, b) => a[0] - b[0])) { sh.lineTo(c - w, 0); for (const [u, v] of archPts(c, w, oh, 0, shape)) sh.lineTo(u, v); sh.lineTo(c + w, 0); }
    sh.lineTo(len, 0); sh.lineTo(len, h); sh.lineTo(0, h);
    for (const [c, w, v0, oh, shape] of wins) { const p = new THREE.Path(), pts = archPts(c, w, oh, v0, shape); p.moveTo(c - w, v0); for (const [u, v] of pts) p.lineTo(u, v); p.lineTo(c + w, v0); sh.holes.push(p); }
    const geo = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false }); geo.translate(0, 0, -th / 2); const m = new THREE.Mesh(geo, mat); orient(m, s0, x0, s1, x1, y0); scene.add(m);
    blind.forEach(([c, w, oh, shape, bm], bi) => { const bs = new THREE.Shape(), pts = archPts(c, w, oh, 0, shape); bs.moveTo(c - w, 0); for (const [u, v] of pts) bs.lineTo(u, v); bs.lineTo(c + w, 0); m.add(new THREE.Mesh(new THREE.ShapeGeometry(bs).translate(0, 0, th / 2 + .03 + bi * .04), bm || dark)); if (keys && shape !== 'round') child(m, KEY, stoneHi, c, oh + .45, th / 2 + .12 + bi * .04, .42, .7, .2); });
    if (keys) { for (const [c, w, oh, shape] of ops) if (shape !== 'round') child(m, KEY, stoneHi, c, oh + .5, th / 2 + .1, .5, .8, .22); for (const [c, w, v0, oh, shape] of wins) if (shape !== 'round') child(m, KEY, stoneHi, c, v0 + oh + .35, th / 2 + .1, .3, .5, .16); }
    for (const v of bands) child(m, GEO_BOX, stoneHi, len / 2, v, 0, len + .1, .32, th + .18);
    if (cap) child(m, GEO_BOX, stoneHi, len / 2, h + .18, 0, len + .2, .36, th + .3);
    if (solid) { const ds = (s1 - s0) / len, dx = (x1 - x0) / len, hs = Math.abs(ds) * .45 + Math.abs(dx) * Math.max(.35, th / 2), hx = Math.abs(dx) * .45 + Math.abs(ds) * Math.max(.35, th / 2);
      for (let u = .45; u < len; u += .8) { if (ops.some(([c, w, oh]) => Math.abs(u - c) < w - .1 && oh > 2.2)) continue; const s = s0 + ds * u, x = x0 + dx * u; B.push([s - hs, s + hs, x - hx, x + hx, y0 + h, 'wall', y0 + base]); } }
    return m; };
  const box = (s, x, y, w, h, d, mat = stone, a = 0) => { const q = tw(s, x, y); const m = part(GEO_BOX, mat, scene, q.x, q.y + h / 2, q.z, w, h, d); m.rotation.y = a; return m; };   // (w across x, d along s, its foot at y)
  const cyl = (s, x, y, r0, r1, h, mat = stone, n = 16) => { const q = tw(s, x, y); return part(new THREE.CylinderGeometry(r0, r1, h, n), mat, scene, q.x, q.y + h / 2, q.z); };
  const dome = (s, x, y, r, mat = stone) => { const q = tw(s, x, y); return part(new THREE.SphereGeometry(r, 16, 8, 0, 2 * PI, 0, PI / 2), mat, scene, q.x, q.y, q.z); };
  const glow = (s, x, y, col, sz, op) => { const g = glowSprite(col, sz, op); tw(s, x, y, g.position); scene.add(g); return g; };
  const solidR = (s, x, r, y0, top) => B.push([s - r, s + r, x - r, x + r, top, 'wall', y0 - 2]);
  const lantern = (s, x, y, r) => { for (let k = 0; k < 4; k++) { const a = k / 4 * 2 * PI + PI / 4; cyl(s + Math.cos(a) * r * .7, x + Math.sin(a) * r * .7, y, .18, .18, 1.6, stoneHi); } cyl(s, x, y + .3, r * .45, r * .45, 1, lampM); cyl(s, x, y + 1.6, r, r, .3, stoneHi); dome(s, x, y + 1.9, r, stone); cyl(s, x, y + 1.9 + r, .08, .14, 1.4, stoneHi); glow(s, x, y + .9, 0xffe0a0, r * 4.2, .9); };
  const tower = (s, x, y, h, r = 2) => { cyl(s, x, y - 2, r, r * 1.08, h + 2); for (const v of [h * .45, h * .8]) cyl(s, x, y + v, r + .12, r + .12, .35, stoneHi); cyl(s, x, y + h, r * 1.18, r * 1.18, .5, stoneHi); lantern(s, x, y + h + .5, r * .9); solidR(s, x, r * .9, y, y + h); };
  // --- the bridge: three round arches on piers standing in the river (the only round arches: elven work is pointed), the deck level with the gatehouse; a span to walk on
  { const [s0, s1, bx, hw, dk] = NG.BR, len = s1 - s0, span = len / 3;
    wall(s0, bx, s1, bx, NG.BED, dk - NG.BED, hw * 2, { ops: [0, 1, 2].map(k => [(k + .5) * span, span / 2 - 1, dk - NG.BED - 1.6, 'round']), solid: false, bands: [dk - NG.BED - .55], keys: false });
    for (const sd of [-1, 1]) { wall(s0, bx + sd * (hw + .25), s1, bx + sd * (hw + .25), dk, 1, .5, { mat: stoneHi, cap: true, keys: false }); for (let s = s0; s <= s1 + .1; s += span / 2) box(s, bx + sd * (hw + .25), dk, .8, 1.45, .8, stoneHi); }
    for (let k = 1; k < 3; k++) NGT.sprays.push([s0 + k * span, bx, 1.4]);
    (L.spans = L.spans || []).push({ s0, x0: bx, s1, x1: bx, L: len, hw, ia: 'the bank', ib: 'the gatehouse', yAt: () => dk }); }
  // --- the gatehouse: three pointed arches facing south, the middle one the way through, blind ones either side; carved courses, battlements, round towers at its corners
  { const [s0, s1, x0, x1, H, pw, ph] = NG.GATE, y0 = NG.BR[4], sm = (s0 + s1) / 2, xm = (x0 + x1) / 2, side = (x1 - x0) * .3;
    wall(sm, x0, sm, x1, y0 - 1, H + 1, s1 - s0, { ops: [[xm - x0, pw, ph + 1, 'point']], blind: [[xm - x0 - side, 2, 7, 'point', bay], [xm - x0 + side, 2, 7, 'point', bay]], bands: [1.2, 9.6], cap: true });
    for (let x = x0 + .6; x < x1; x += 2.4) for (const s of [s0 + .4, s1 - .4]) box(s, x, y0 + H + .36, 1.2, 1.2, .8, stoneHi);
    for (const x of [x0, x1]) { cyl(s0, x, y0 - 3, 2.2, 2.4, H + 6); for (const v of [H * .4, H + 2.5]) cyl(s0, x, y0 + v, 2.4, 2.4, .4, stoneHi); cyl(s0, x, y0 + H + 3, 2.6, 2.6, .5, stoneHi); solidR(s0, x, 2.2, y0, y0 + H + 3); }
    glow(sm, xm, y0 + 4, 0xffd890, 7, .3); }
  // --- the kiosk on the rock left of the gate: a little round pavilion on six pillars under a dome
  { const [s, x, y] = NG.KIOSK; cyl(s, x, y, 3, 3.2, .6, stoneHi); for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI; cyl(s + Math.cos(a) * 2.4, x + Math.sin(a) * 2.4, y + .6, .3, .3, 3); } cyl(s, x, y + 3.6, 3, 3, .5, stoneHi); dome(s, x, y + 4.1, 2.8); cyl(s, x, y + 6.9, .1, .3, 1.2, stoneHi); solidR(s, x, 2.6, y, y + 4); }
  // --- the stairs: steps of the pale stone over the way up, low kerbs either side
  const step = (s, x, y, w, d, a) => box(s, x, y - .4, w, .4, d, stoneHi, a);
  { const [fx, sa, sb, ya, yb] = NG.F1, n = Math.round((yb - ya) / .4); for (let i = 0; i < n; i++) { const s = lerp(sa, sb, (i + .5) / n), y = lerp(ya, yb, (i + 1) / n); step(s, fx, y, 3, (sb - sa) / n + .04, 0); for (const sd of [-1, 1]) box(s, fx + sd * 1.7, y, .4, .7, (sb - sa) / n + .04); } }
  { const [fs, xa, xb, ya, yb] = NG.F2, n = Math.round((yb - ya) / .4); for (let i = 0; i < n; i++) { const x = lerp(xa, xb + .5, (i + .5) / n), y = lerp(ya, yb, (i + 1) / n); step(fs, x, y, Math.abs(xb - xa) / n + .04, 3, 0); for (const sd of [-1, 1]) box(fs + sd * 1.7, x, y, Math.abs(xb - xa) / n + .04, .7, .4); } }
  { const P_ = NG_LS.pts, n = Math.round((NG.P3[2] - NG.P2[2]) / .4); for (let i = 0; i < n; i++) { const u = (i + .5) / n, k = Math.min(P_.length - 2, P_.findIndex(p => p[3] >= u)), A = P_[Math.max(0, k - 1)], Bq = P_[k + 1], s = lerp(A[0], Bq[0], .5), x = lerp(A[1], Bq[1], .5), a = Math.atan2(-(Bq[1] - A[1]), Bq[0] - A[0]); step(s, x, lerp(NG.P2[2], NG.P3[2], (i + 1) / n), NG.LSW * 2, NG_LS.len / n + .1, a); } }
  // --- the arched wall along the long stair's outer (south and east) edge: a pointed arch every 3 m over a parapet, a lamp on every other pier
  const ivy = [];   // (where ivy hangs: [s, x, top, length, facing])
  { const P_ = NG_LS.pts, at_ = u => { const k = Math.min(P_.length - 2, Math.max(0, P_.findIndex(p => p[3] >= u))), A = P_[k], Bq = P_[k + 1], ds = Bq[0] - A[0], dx = Bq[1] - A[1], l = Math.hypot(ds, dx), o = NG.LSW + .35; return [A[0] - dx / l * o, A[1] + ds / l * o, lerp(NG.P2[2], NG.P3[2], u), Math.atan2(ds / l, -dx / l)]; };
    const n = Math.floor(NG_LS.len / 3); for (let i = 0; i < n; i++) { const a = at_(i / n), b = at_((i + 1) / n), y0 = Math.min(a[2], b[2]) - .3, rise = Math.abs(b[2] - a[2]), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      wall(a[0], a[1], b[0], b[1], y0, 3.8 + rise, .6, { wins: [[l / 2, Math.min(.9, l / 2 - .35), 1.2 + rise, 2.2, 'point']], cap: true });
      if (i % 2 === 0) { box(a[0], a[1], y0 + 3.8 + rise + .36, .5, .9, .5, stoneHi); box(a[0], a[1], y0 + 4.9 + rise + .36, .34, .4, .34, lampM); glow(a[0], a[1], y0 + 5.3 + rise, 0xffe0a0, 2.6, .85); }
      if (i % 3 === 1) ivy.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, y0 + 3.6 + rise, rand(3, 7), a[3], .5]); } }
  // --- the round building on the round court's west side: a drum in two tiers, a ring of pointed arches round the lower, a stepped roof, ivy off its upper tier
  { const [s, x, r] = NG.RB, y = NG.P2[2]; cyl(s, x, y, r - 1.2, r - 1.2, 6, stoneLo); const m = 12;
    for (let k = 0; k < m; k++) { const a0 = k / m * 2 * PI, a1 = (k + 1) / m * 2 * PI, l = 2 * r * Math.sin(PI / m); wall(s + Math.cos(a0) * r, x + Math.sin(a0) * r, s + Math.cos(a1) * r, x + Math.sin(a1) * r, y, 6, .7, { ops: [[l / 2, l / 2 - .55, 4.6, 'point']], solid: false }); }
    cyl(s, x, y + 6, r + .3, r + .3, .5, stoneHi); cyl(s, x, y + 6.5, r - 2, r - 2, 5); cyl(s, x, y + 9, r - 1.9, r - 1.9, .3, stoneHi); cyl(s, x, y + 11.5, r - 1.4, r - 1.4, .6, stoneHi); cyl(s, x, y + 12.1, r - 2.6, r - 2.4, .9); cyl(s, x, y + 13, r - 3.8, r - 3.6, .9); const q = tw(s, x, y + 13.9); part(new THREE.ConeGeometry(r - 4.4, 3, 16), stone, scene, q.x, q.y + 1.5, q.z);
    for (let k = 0; k < 10; k++) { const a = (k + rand(0, .6)) / 10 * 2 * PI; ivy.push([s + Math.cos(a) * (r + .55), x + Math.sin(a) * (r + .55), y + 6.4, rand(2.5, 5), a, .3]); }
    solidR(s, x, r * .86, y, y + 12); }
  // --- slender towers with lantern domes: at the long stair's top, and on the knobs of rock
  for (const [s, x, h] of NG.TOWERS) tower(s, x, s === NG.TOWERS[0][0] ? NG.P3[2] : at(s, x), h);
  // --- the great doors: a facade cut back into the cliff, three tall pointed bays, the doors glowing faintly from within the middle one; the brow of rock over it
  { const [fs, hw, H] = NG.DOORS, y0 = NG.P3[2];
    wall(fs + 1, -hw, fs + 1, hw, y0 - 1, H + 1, 2, { blind: [[hw, 3.6, 16, 'point', bay], [hw, 3, 10.5, 'point', glowDoor], [hw - 10, 2.6, 13, 'point', bay], [hw + 10, 2.6, 13, 'point', bay]], bands: [1.2, 17.5], cap: true });
    for (const x of [-15, -5, 5, 15]) { box(fs - .4, x, y0, 1.6, H - 1, 1.2); box(fs - .4, x, y0 + H - 1.6, 2, .6, 1.5, stoneHi); }
    box(fs - .2, 0, y0 + H - 1, hw * 2 + 2, 1.6, 2.4, stoneHi); const [b0, b1, bx0, bx1, by0, by1] = NG.BROW; box((b0 + b1) / 2, (bx0 + bx1) / 2, by0, bx1 - bx0, by1 - by0, b1 - b0, rockM); B.push([b0, b1, bx0, bx1, by1, 'wall', by0]);
    glow(fs - .5, 0, y0 + 4.5, 0xffc870, 14, .45); glow(fs - 1.5, 0, y0 + 2, 0xffd890, 8, .35); }
  // --- rock: big rounded boulders stacked up the spire's faces, well clear of the way
  const nearWay = (s, x, r) => { for (let a = 0; a < 8; a++) { const q = ngPad(s + Math.cos(a * PI / 4) * r, x + Math.sin(a * PI / 4) * r); if (q && q[1] !== 'c') return true; } return !!(ngPad(s, x) && ngPad(s, x)[1] !== 'c'); };
  const spire = (s, x) => s > ngRiver(x) + NG.RW + 1 && x < ngEast(s) - NG.EW - 1, kind = (s, x) => T_.g[(C - Math.round(s)) * W + C - Math.round(x)], slope = (s, x) => Math.abs(at(s + 1, x) - at(s - 1, x)) + Math.abs(at(s, x + 1) - at(s, x - 1));
  { const rk = []; for (let k = 0, n = 0; k < 4000 && n < 130; k++) { const s = rand(-46, 66), x = rand(-60, 44); const r = rand(2.4, 6); if (!spire(s, x) || kind(s, x) !== 'c' || nearWay(s, x, r + 1.5) || nearWay(s, x, r * .5)) continue; const y = Math.min(at(s, x), at(s + r * .5, x), at(s - r * .5, x), at(s, x + r * .5), at(s, x - r * .5)), q = tw(s, x, y - r * .25);   /* (its foot on the lowest of the ground under it, on a slope) */ rk.push([q.x, q.y, q.z, r * rand(.9, 1.2), r * rand(.62, .8), r * rand(.9, 1.2), rand(0, 3)]); if (Math.random() < .45) { const q2 = tw(s + rand(-1, 1), x + rand(-1, 1), y + r * .7); rk.push([q2.x, q2.y, q2.z, r * .6, r * .45, r * .6, rand(0, 3)]); } n++; }
    const pale = surf(TX.hdRock || TX.rock, { sky, color: 0xf0d098, rough: .95, bump: 2, env: .04, tri: 4 }); pale.color.multiplyScalar(1.7); const bm = instanced(new THREE.IcosahedronGeometry(1, 1), pale, rk); bm.castShadow = bm.receiveShadow = true; }
  // --- trees: clumps of round-crowned trees on the ledges, pines on the high west rocks, dark pines on the far bank (your own UT2004 trees on the ledges when they're here)
  { const ut = belTreeUT(Y.bel), tr = [], cr0 = [], cr1 = [], pn = [], pt = [];
    const ledge = (s, x) => spire(s, x) && slope(s, x) < 1.6 && at(s, x) > 4 && !nearWay(s, x, 2.6);
    for (let k = 0, n = 0; k < 6000 && n < 70; k++) { const s = rand(-44, 64), x = rand(-56, 40); if (!ledge(s, x)) continue; n++; const m = 2 + (Math.random() * 3 | 0);
      for (let j = 0; j < m; j++) { const ts = s + rand(-2.2, 2.2), tx = x + rand(-2.2, 2.2); if (!ledge(ts, tx)) continue; const y = at(ts, tx), h = rand(3.5, 6.5);
        if (ut) { const [kt, nm, sc] = ut[(n + j) % ut.length]; belPiece(kt, nm, ts, tx, -.2, rand(0, TAU), sc * rand(.6, .9), at, { tone: [1.45, .72], rough: .9, bump: 1.2, env: .05 }); continue; }
        const q = tw(ts, tx, y); tr.push([q.x, q.y + h * .35, q.z, .28, h * .7, .28]); const cr = h * .42; cr0.push([q.x, q.y + h * .78, q.z, cr * 1.15, cr * .85, cr * 1.15, rand(0, 3)]); cr1.push([q.x + rand(-.4, .4), q.y + h * .98, q.z + rand(-.4, .4), cr * .78, cr * .6, cr * .78, rand(0, 3)]); } }
    for (let k = 0, n = 0; k < 3000 && n < 70; k++) { const s = rand(-30, 70), x = rand(-62, -24); if (!spire(s, x) || at(s, x) < 34 || slope(s, x) > 3 || nearWay(s, x, 3)) continue; n++; const q = tw(s, x, at(s, x)), h = rand(6, 11); pt.push([q.x, q.y + h * .15, q.z, .25, h * .3, .25]); pn.push([q.x, q.y + h * .5, q.z, h * .24, h * .9, h * .24]); }
    for (let k = 0, n = 0; k < 2000 && n < 160; k++) { const s = rand(-90, 100), x = rand(72, 100); if (at(s, x) < 2 || x < ngEast(s) + NG.EW + 3) continue; n++; const q = tw(s, x, at(s, x)), h = rand(7, 13); pn.push([q.x, q.y + h * .4, q.z, h * .22, h * .85, h * .22]); }
    if (tr.length) { instanced(GEO.cyl, lam(0x4a3a26), tr); const a = instanced(GEO.sph, lam(0x324634, { emissive: 0x06100a }), cr0), b = instanced(GEO.sph, lam(0x4f6a3a, { emissive: 0x0a140a }), cr1); a.castShadow = b.castShadow = true; }
    instanced(GEO.cyl, lam(0x3a2c1e), pt); instanced(GEO.cone, lam(0x1f3a2e, { emissive: 0x040c08 }), pn).castShadow = true; }
  // --- ivy: curtains of leaves hanging off the terraces where they fall away, and off the round building and the arched wall; swaying a little (see updateNargothrond)
  { const g = T_.g, H_ = T_.hs; for (let j = 1; j + 1 < W; j += 2) for (let i = 1; i + 1 < W; i += 2) { const k = j * W + i; if (g[k] !== 'p') continue; for (const [dj, di] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k2 = (j + dj) * W + i + di; if (g[k2] === 'p' || g[k2] === 's' || H_[k2] > H_[k] - 3 || Math.random() < .45) continue;
      const s = C - j - dj * .55, x = C - i - di * .55; ivy.push([s, x, H_[k] + .15, Math.min(H_[k] - H_[k2] - .5, rand(3, 8)), Math.atan2(-di, -dj), .9]); } }
    const ivyT = TX.ngIvy || (TX.ngIvy = mkTex(32, 128, gx => { for (let n = 0; n < 7; n++) { const x0 = 2 + n * 4.3 + Math.random() * 2; let x = x0; for (let y = 0; y < 128; y += 3) { x += (Math.random() - .5) * 1.4; gx.fillStyle = ['#3e6a2a', '#5a8a3a', '#7aa84a', '#2e5420'][Math.random() * 4 | 0]; gx.beginPath(); gx.ellipse(x, y, 1.6 + Math.random() * 1.6, 1.2 + Math.random(), Math.random() * 3, 0, 7); gx.fill(); if (y > 100 && Math.random() < .25) break; } } }));
    const pos = [], uv = [], sw = [], ph = [], idx = []; let n = 0;
    for (const [s, x, top, len, a, wid] of ivy) { const w = rand(.9, 1.7) * (wid > .4 ? 1 : .8), hs = Math.cos(a), hx = Math.sin(a), ps = -hx * w / 2, px = hs * w / 2, phs = rand(0, 6);   /* (a: the way it faces out; the strip runs across that) */
      for (const [ds, dx, u] of [[-ps, -px, 0], [ps, px, 1]]) for (const [v, yy] of [[0, top], [1, top - len]]) { const q = tw(s + ds + hs * .12, x + dx + hx * .12, yy); pos.push(q.x, q.y, q.z); uv.push(u, 1 - v * len / 6); sw.push(v); ph.push(phs); }
      idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); n += 4; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('aSw', new THREE.Float32BufferAttribute(sw, 1)); geo.setAttribute('aPh', new THREE.Float32BufferAttribute(ph, 1)); geo.setIndex(idx); geo.computeVertexNormals();
    const t = ivyT.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; const uT = { value: 0 }, mat = new THREE.MeshLambertMaterial({ map: t, color: 0xa8c888, emissive: 0x0e1a08, alphaTest: .45, side: THREE.DoubleSide });
    mat.onBeforeCompile = sh => { ps1Compile(sh); sh.uniforms.uT = uT; sh.vertexShader = 'uniform float uT;\nattribute float aSw;\nattribute float aPh;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.x += sin(uT * 1.3 + aPh) * aSw * aSw * .35; transformed.z += cos(uT * 1.1 + aPh) * aSw * aSw * .28;'); };
    mat.customProgramCacheKey = () => 'ngivy'; const m = new THREE.Mesh(geo, mat); m.userData.keep = true; scene.add(m); NGT.ivy = uT; }
  // --- the Narog: foam where it breaks round the piers and all along the cliff foot, a fall off the lower west cliff into it with its mist
  { const fm = bas(0xdff4f0, { op: .72 }), fl = [], g = T_.g;
    for (let j = 1; j + 1 < W; j++) for (let i = 1; i + 1 < W; i++) { const k = j * W + i; if (g[k] !== 'w' || ![k + 1, k - 1, k + W, k - W].some(q => g[q] !== 'w')) continue; for (let f = 0; f < 6; f++) { const q = tw(C - j + rand(-.5, .5), C - i + rand(-.5, .5), NG.WATER + .04); fl.push([q.x, q.y, q.z, rand(.16, .3), 1, rand(.14, .28), rand(0, 3)]); } }
    for (const [s, x, r] of NGT.sprays) for (let k = 0; k < 180; k++) { const a = rand(0, TAU), d = r + rand(0, 2.4), q = tw(s + Math.cos(a) * d * .7, x + Math.sin(a) * d * 1.5, NG.WATER + .05); fl.push([q.x, q.y, q.z, rand(.16, .3), 1, rand(.14, .28), rand(0, 3)]); }
    instanced(new THREE.CircleGeometry(1, 6).rotateX(-Math.PI / 2), fm, fl);
    const fx0 = -22, rim = ngRiver(fx0) + NG.RW, top = at(rim + 2.2, fx0) - .2, drop = top - NG.WATER, ft = TX.falls.clone(); ft.needsUpdate = true; ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(1, drop / 6);
    const fall = new THREE.Mesh(new THREE.PlaneGeometry(4.4, drop + .6), new THREE.MeshBasicMaterial({ map: ft, color: 0xeefcff, transparent: true, opacity: .88, side: THREE.DoubleSide, depthWrite: false })); tw(rim - .5, fx0, NG.WATER + drop / 2, fall.position); fall.rotation.y = 0; fall.userData.keep = true; scene.add(fall); NGT.falls = ft;
    const ch = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 7), new THREE.MeshPhongMaterial({ map: TH.flow, color: 0x4a9a9a, transparent: true, opacity: .85 })); ch.rotation.x = -PI / 2; tw(rim + 2.8, fx0, top + .08, ch.position); ch.userData.keep = true; scene.add(ch);
    NGT.sprays.push([rim - 1.5, fx0, 2.2]); NGT.mists.push([rim - 1.8, fx0]); glow(rim - 1.5, fx0, NG.WATER + 1.2, 0xffffff, 7, .35); }
  // --- the backdrop: wooded teal hills beyond the river to the east and north-east, fading into the haze
  { const hl = []; for (let k = 0; k < 18; k++) { const s = k < 12 ? -160 + k * 32 + rand(-8, 8) : rand(170, 260), x = k < 12 ? rand(150, 250) : rand(-20, 200), q = tw(s, x, -10); hl.push([q.x, q.y, q.z, rand(70, 120), rand(30, 60), rand(70, 120), rand(0, 3)]); } instanced(new THREE.SphereGeometry(1, 12, 8), ps1(new THREE.MeshBasicMaterial({ color: 0x2a5e60 })), hl); }
  bakeScenery(scene.children.slice(first));
}
function updateNargothrond(dt, TH) {
  const N_ = TH.ng; if (!N_) return;
  if (N_.ivy) N_.ivy.value = T;
  if (N_.falls) N_.falls.offset.y += dt * 1.8;
  for (const [s, x, r] of N_.sprays) if (Math.random() < dt * 9) { const a = rand(0, TAU), p = tw(s + Math.cos(a) * r * .6, x + Math.sin(a) * r * 1.3, NG.WATER + .1); fx.spawn(p.x, p.y, p.z, rand(-1, 1), rand(1.2, 2.6), rand(-1, 1), rand(.6, 1.1), .3, .1, [.95, 1, 1], [.75, .9, .95], 6, .3); }
  for (const [s, x] of N_.mists) if (Math.random() < dt * 4) smoke.spawn(...tw(s + rand(-1.5, 1.5), x + rand(-2, 2), NG.WATER + rand(.2, 1.5)).toArray(), rand(-.3, .3), rand(.4, 1), rand(-.3, .3), rand(3, 5), 2.2, 6, [.9, .95, .96], [.85, .9, .92], -.05, .12);
}
