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
// --- dressing it: plain shapes in flat colours for now (stone, rock, grass, water), every wall with its solid blocks
function buildNargothrond(L, TH) {
  const Y = L.layout, T_ = L.terrain, first = scene.children.length, at = (s, x) => terrainAt(s, x, true), B = Y.blocks, PI = Math.PI;
  const COL = { stone: 0xBEA05D, rock: 0x6E613F, grass: 0x617747, water: 0x1A4B4D, dark: 0x1e1a12, road: 0xcdb27a };
  const C3 = h => { const q = new THREE.Color(h); return [q.r, q.g, q.b]; };
  const stone = lam(COL.stone), rock = lam(COL.rock), dark = lam(COL.dark), bay = lam(0x4a3e26);
  const plain = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); plain.needsUpdate = true;
  // the ground, painted by what it is
  groundMesh(T_, plain, (k, sl) => k === 'p' || k === 's' ? C3(COL.stone) : k === 'r' ? C3(COL.road) : k === 'w' ? C3(0x123634) : k === 'g' && sl < 1.4 ? C3(COL.grass) : C3(COL.rock), 1);
  wideFloor(plain, 0x285e62, 1, NG.WATER - .25, 900);
  { const t = TX.sea.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 30); const m = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), new THREE.MeshPhongMaterial({ map: t, color: COL.water, specular: 0xfff0d0, shininess: 50, transparent: true, opacity: .9 })); m.rotation.x = -PI / 2; tw(0, 0, NG.WATER, m.position); m.userData.keep = true; scene.add(m); TH.flow = t; }
  // a wall from (s0, x0) to (s1, x1): its foot y0, height h, thickness th; ops: openings from the ground [along, half width, height, 'point' | 'round'];
  // wins: openings above a sill [along, half width, sill, height, shape]; blind: dark arches on its front (the right-hand side going from 0 to 1) [along, half width, height, shape, mat]
  const archPts = (c, w, h, v0, shape) => { const pts = []; if (shape === 'round') { const sp = v0 + Math.max(0, h - w); for (let k = 0; k <= 12; k++) { const a = PI - k / 12 * PI; pts.push([c + Math.cos(a) * w, sp + Math.sin(a) * w]); } }
    else { const sp = v0 + Math.max(0, h - 1.732 * w); for (let k = 0; k <= 6; k++) { const a = PI - k / 6 * (PI / 3); pts.push([c + w + Math.cos(a) * 2 * w, sp + Math.sin(a) * 2 * w]); } for (let k = 1; k <= 6; k++) { const a = PI / 3 - k / 6 * (PI / 3); pts.push([c - w + Math.cos(a) * 2 * w, sp + Math.sin(a) * 2 * w]); } }
    return pts; };
  const orient = (m, s0, x0, s1, x1, y0) => { const A = tw(s0, x0, y0), Bw = tw(s1, x1, y0), dir = Bw.clone().sub(A).normalize(), up = new V3(0, 1, 0), perp = dir.clone().cross(up); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(dir, up, perp)); m.position.copy(A); };
  const wall = (s0, x0, s1, x1, y0, h, th, { ops = [], wins = [], blind = [], mat = stone, solid = true, base = -2 } = {}) => {
    const len = Math.hypot(s1 - s0, x1 - x0), sh = new THREE.Shape(); sh.moveTo(0, 0);
    for (const [c, w, oh, shape] of [...ops].sort((a, b) => a[0] - b[0])) { sh.lineTo(c - w, 0); for (const [u, v] of archPts(c, w, oh, 0, shape)) sh.lineTo(u, v); sh.lineTo(c + w, 0); }
    sh.lineTo(len, 0); sh.lineTo(len, h); sh.lineTo(0, h);
    for (const [c, w, v0, oh, shape] of wins) { const p = new THREE.Path(), pts = archPts(c, w, oh, v0, shape); p.moveTo(c - w, v0); for (const [u, v] of pts) p.lineTo(u, v); p.lineTo(c + w, v0); sh.holes.push(p); }
    const geo = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false }); geo.translate(0, 0, -th / 2); const m = new THREE.Mesh(geo, mat); orient(m, s0, x0, s1, x1, y0); scene.add(m);
    blind.forEach(([c, w, oh, shape, bm], bi) => { const bs = new THREE.Shape(), pts = archPts(c, w, oh, 0, shape); bs.moveTo(c - w, 0); for (const [u, v] of pts) bs.lineTo(u, v); bs.lineTo(c + w, 0); const bmesh = new THREE.Mesh(new THREE.ShapeGeometry(bs).translate(0, 0, th / 2 + .03 + bi * .04), bm || dark); orient(bmesh, s0, x0, s1, x1, y0); scene.add(bmesh); });
    if (solid) { const ds = (s1 - s0) / len, dx = (x1 - x0) / len, hs = Math.abs(ds) * .45 + Math.abs(dx) * Math.max(.35, th / 2), hx = Math.abs(dx) * .45 + Math.abs(ds) * Math.max(.35, th / 2);
      for (let u = .45; u < len; u += .8) { if (ops.some(([c, w, oh]) => Math.abs(u - c) < w - .1 && oh > 2.2)) continue; const s = s0 + ds * u, x = x0 + dx * u; B.push([s - hs, s + hs, x - hx, x + hx, y0 + h, 'wall', y0 + base]); } }
    return m; };
  const box = (s, x, y, w, h, d, mat = stone, a = 0) => { const q = tw(s, x, y); const m = part(GEO_BOX, mat, scene, q.x, q.y + h / 2, q.z, w, h, d); m.rotation.y = a; return m; };   // (w across x, d along s, its foot at y)
  const cyl = (s, x, y, r0, r1, h, mat = stone, n = 16) => { const q = tw(s, x, y); return part(new THREE.CylinderGeometry(r0, r1, h, n), mat, scene, q.x, q.y + h / 2, q.z); };
  const dome = (s, x, y, r, mat = stone) => { const q = tw(s, x, y); return part(new THREE.SphereGeometry(r, 16, 8, 0, 2 * PI, 0, PI / 2), mat, scene, q.x, q.y, q.z); };
  const solidR = (s, x, r, y0, top) => B.push([s - r, s + r, x - r, x + r, top, 'wall', y0 - 2]);
  const lantern = (s, x, y, r) => { for (let k = 0; k < 4; k++) { const a = k / 4 * 2 * PI + PI / 4; cyl(s + Math.cos(a) * r * .7, x + Math.sin(a) * r * .7, y, .18, .18, 1.6); } cyl(s, x, y + 1.6, r, r, .3); dome(s, x, y + 1.9, r); cyl(s, x, y + 1.9 + r, .08, .14, 1.4); const gl = glowSprite(0xffe0a0, r * 3, .8); tw(s, x, y + .9, gl.position); scene.add(gl); };
  const tower = (s, x, y, h, r = 2) => { cyl(s, x, y - 2, r, r * 1.08, h + 2); cyl(s, x, y + h, r * 1.18, r * 1.18, .5); lantern(s, x, y + h + .5, r * .9); solidR(s, x, r * .9, y, y + h); };
  // --- the bridge: three arches on piers standing in the river, the deck level with the gatehouse; a span to walk on (see SPANS), parapets either side
  { const [s0, s1, bx, hw, dk] = NG.BR, len = s1 - s0, span = len / 3;
    wall(s0, bx, s1, bx, NG.BED, dk - NG.BED, hw * 2, { ops: [0, 1, 2].map(k => [(k + .5) * span, span / 2 - 1, dk - NG.BED - 1.6, 'round']), solid: false });
    for (const sd of [-1, 1]) { wall(s0, bx + sd * (hw + .25), s1, bx + sd * (hw + .25), dk, 1, .5); for (let s = s0; s <= s1 + .1; s += span / 2) box(s, bx + sd * (hw + .25), dk, .8, 1.35, .8); }
    (L.spans = L.spans || []).push({ s0, x0: bx, s1, x1: bx, L: len, hw, ia: 'the bank', ib: 'the gatehouse', yAt: () => dk }); }
  // --- the gatehouse: three arches facing south, the middle one the way through, dark blind arches either side; battlements along its top
  { const [s0, s1, x0, x1, H, pw, ph] = NG.GATE, y0 = NG.BR[4], sm = (s0 + s1) / 2, xm = (x0 + x1) / 2, side = (x1 - x0) * .3;
    wall(sm, x0, sm, x1, y0 - 1, H + 1, s1 - s0, { ops: [[xm - x0, pw, ph + 1, 'point']], blind: [[xm - x0 - side, 2, 7, 'point'], [xm - x0 + side, 2, 7, 'point']] });
    for (let x = x0 + .6; x < x1; x += 2.4) for (const s of [s0 + .4, s1 - .4]) box(s, x, y0 + H, 1.2, 1.2, .8);
    for (const x of [x0, x1]) { cyl(s0, x, y0 - 3, 2.2, 2.4, H + 6); cyl(s0, x, y0 + H + 3, 2.6, 2.6, .5); solidR(s0, x, 2.2, y0, y0 + H + 3); } }
  // --- the kiosk on the rock left of the gate: a little round pavilion on six pillars under a dome
  { const [s, x, y] = NG.KIOSK; cyl(s, x, y, 3, 3.2, .6); for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI; cyl(s + Math.cos(a) * 2.4, x + Math.sin(a) * 2.4, y + .6, .3, .3, 3); } cyl(s, x, y + 3.6, 3, 3, .5); dome(s, x, y + 4.1, 2.8); solidR(s, x, 2.6, y, y + 4); }
  // --- the stairs: plain steps over the way up, low kerbs either side
  const step = (s, x, y, w, d, a) => box(s, x, y - .4, w, .4, d, stone, a);
  { const [fx, sa, sb, ya, yb] = NG.F1, n = Math.round((yb - ya) / .4); for (let i = 0; i < n; i++) { const s = lerp(sa, sb, (i + .5) / n), y = lerp(ya, yb, (i + 1) / n); step(s, fx, y, 3, (sb - sa) / n + .04, 0); for (const sd of [-1, 1]) box(s, fx + sd * 1.7, y, .4, .7, (sb - sa) / n + .04); } }
  { const [fs, xa, xb, ya, yb] = NG.F2, n = Math.round((yb - ya) / .4); for (let i = 0; i < n; i++) { const x = lerp(xa, xb + .5, (i + .5) / n), y = lerp(ya, yb, (i + 1) / n); step(fs, x, y, Math.abs(xb - xa) / n + .04, 3, 0); for (const sd of [-1, 1]) box(fs + sd * 1.7, x, y, Math.abs(xb - xa) / n + .04, .7, .4); } }
  { const P_ = NG_LS.pts, n = Math.round((NG.P3[2] - NG.P2[2]) / .4); for (let i = 0; i < n; i++) { const u = (i + .5) / n, k = Math.min(P_.length - 2, P_.findIndex(p => p[3] >= u)), A = P_[Math.max(0, k - 1)], Bq = P_[k + 1], s = lerp(A[0], Bq[0], .5), x = lerp(A[1], Bq[1], .5), a = Math.atan2(-(Bq[1] - A[1]), Bq[0] - A[0]); step(s, x, lerp(NG.P2[2], NG.P3[2], (i + 1) / n), NG.LSW * 2, NG_LS.len / n + .1, a); } }
  // --- the arched wall along the long stair's outer (south and east) edge: an arch every 3 m, a parapet below them
  { const P_ = NG_LS.pts, at_ = u => { const k = Math.min(P_.length - 2, Math.max(0, P_.findIndex(p => p[3] >= u))), A = P_[k], Bq = P_[k + 1], ds = Bq[0] - A[0], dx = Bq[1] - A[1], l = Math.hypot(ds, dx), o = NG.LSW + .35; return [A[0] - dx / l * o, A[1] + ds / l * o, lerp(NG.P2[2], NG.P3[2], u)]; };
    const n = Math.floor(NG_LS.len / 3); for (let i = 0; i < n; i++) { const a = at_(i / n), b = at_((i + 1) / n), y0 = Math.min(a[2], b[2]) - .3, rise = Math.abs(b[2] - a[2]), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      wall(a[0], a[1], b[0], b[1], y0, 3.8 + rise, .6, { wins: [[l / 2, Math.min(.9, l / 2 - .35), 1.2 + rise, 2.2, 'point']] }); } }
  // --- the round building on the round court's west side: a drum in two tiers, a ring of arches round the lower, a stepped roof
  { const [s, x, r] = NG.RB, y = NG.P2[2]; cyl(s, x, y, r - 1.2, r - 1.2, 6); const m = 12;
    for (let k = 0; k < m; k++) { const a0 = k / m * 2 * PI, a1 = (k + 1) / m * 2 * PI, l = 2 * r * Math.sin(PI / m); wall(s + Math.cos(a0) * r, x + Math.sin(a0) * r, s + Math.cos(a1) * r, x + Math.sin(a1) * r, y, 6, .7, { ops: [[l / 2, l / 2 - .55, 4.6, 'point']], solid: false }); }
    cyl(s, x, y + 6, r + .3, r + .3, .5); cyl(s, x, y + 6.5, r - 2, r - 2, 5); cyl(s, x, y + 11.5, r - 1.4, r - 1.4, .6); cyl(s, x, y + 12.1, r - 2.6, r - 2.4, .9); cyl(s, x, y + 13, r - 3.8, r - 3.6, .9); const q = tw(s, x, y + 13.9); part(new THREE.ConeGeometry(r - 4.4, 3, 16), stone, scene, q.x, q.y + 1.5, q.z);
    solidR(s, x, r * .86, y, y + 12); }
  // --- slender towers with lantern domes: at the long stair's top, and on the knobs of rock
  for (const [s, x, h] of NG.TOWERS) tower(s, x, s === NG.TOWERS[0][0] ? NG.P3[2] : at(s, x), h);
  // --- the great doors: a facade cut back into the cliff, three tall pointed bays, the doors dark in the middle one; the brow of rock over it
  { const [fs, hw, H] = NG.DOORS, y0 = NG.P3[2];
    wall(fs + 1, -hw, fs + 1, hw, y0 - 1, H + 1, 2, { blind: [[hw, 3.6, 16, 'point', bay], [hw, 3, 10.5, 'point'], [hw - 10, 2.6, 13, 'point', bay], [hw + 10, 2.6, 13, 'point', bay]], solid: true });
    for (const x of [-15, -5, 5, 15]) box(fs - .4, x, y0, 1.6, H - 1, 1.2);
    box(fs - .2, 0, y0 + H - 1, hw * 2 + 2, 1.6, 2.4); const [b0, b1, bx0, bx1, by0, by1] = NG.BROW; box((b0 + b1) / 2, (bx0 + bx1) / 2, by0, bx1 - bx0, by1 - by0, b1 - b0, rock); B.push([b0, b1, bx0, bx1, by1, 'wall', by0]);
    const gl = glowSprite(0xffd890, 9, .35); tw(fs - 1, 0, y0 + 5, gl.position); scene.add(gl); }
  bakeScenery(scene.children.slice(first));
}
