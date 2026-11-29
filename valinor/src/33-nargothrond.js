'use strict';
// =====================================================================
//  NARGOTHROND (see nargoLayout): Finrod's fortress on its spire of rock over the Narog, as in Stefan's painting of it (concept/nargothrond-gate.png).
//  Over the bridge, through the gatehouse into the forecourt, up the zig-zag stair to the round court, up the long stair along the east face to the
//  court before the great doors, deep in a cave mouth in the cliff. The spire is a pile of tall rounded rock pillars with moss on their tops, the
//  great sunlit cliff to the west; beyond the level the mountain goes on up, and the wooded valley of the Narog runs away east and south.
//  ?layout=adara: the old Nargothrond on the whole of UT2004's DM-Adara instead (see UT_PLACES)
// =====================================================================
// (s: north, x: east, y: up, in metres.) BED, WATER: the Narog's bed and its surface; RW, EW: half the river's width, across the level and up its east side;
// BR: the bridge (from s, to s, at x, half its width, its deck); GATE: the gatehouse (s0, s1, x0, x1, height, the way through's half width and height);
// P1, P2, P3: the forecourt, the round court and the doors court (s, x, height, how far round it's paved); F1: the first flight (at x, from s, to s, from y, to y);
// LAND: the landing (s0, s1, x0, x1); F2: the second flight (at s, from x, to x, from y, to y); LS: the long stair (a curve through three points), LSW its half width;
// T3: the terrace from its top to the doors court; RB: the round building (s, x, radius); KIOSK (s, x, its floor); TOWERS (s, x, height, foot);
// ARC: the forecourt's arcaded wall (radius, from angle, to angle, round P1); DOORS: the facade (at s, half its width, its height); BROW: the rock over it;
// CAVE: the cave mouth round the doors (from s, to s, half its width, the height its arch springs from, the arch's radius)
const NG = { N: 201, C: 100, BED: -9, WATER: -3, BANK: 6, RW: 9, EW: 10, START: [-80, 50],
  BR: [-60, -34, 14, 2.25, 8], GATE: [-32, -24, 2, 26, 15, 2.5, 7.5],
  P1: [-14, 12, 9, 12], P2: [8, -22, 21.5, 11], P3: [44, 2, 42, 15],
  F1: [4, -5, 7, 9, 15], LAND: [7, 11, 0, 6], F2: [9, 1, -12.5, 15, 21.5],
  LS: [[13, -14], [17, 10], [30, 22]], LSW: 1.75, T3: [[32, 20], [40, 10], 3],
  RB: [8, -37.5, 7], KIOSK: [-34, -10, 4], TOWERS: [[32, 28, 16, 42], [22, -38, 18, 50], [-4, -36, 14, 27], [38, -26, 12, 58]],
  ARC: [13, -2.45, -1.2], DOORS: [59, 16, 22], BROW: [54, 62, -20, 20, 66, 72], CAVE: [47, 63, 25, 52, 25] };
const ngRiver = x => -48 + 4 * Math.sin(x * .05), ngEast = s => 60 + 5 * Math.sin(s * .03);   // (the Narog's middle: across the level at s, and up the east side at x)
// the long stair's curve, measured: [s, x, length so far, fraction of the whole]
const NG_LS = (() => { const [a, b, c] = NG.LS, pts = []; let len = 0; for (let i = 0; i <= 120; i++) { const t = i / 120, u = 1 - t, s = u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], x = u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]; if (i) len += Math.hypot(s - pts[i - 1][0], x - pts[i - 1][1]); pts.push([s, x, len]); } pts.forEach(p => p.push(p[2] / len)); return { pts, len }; })();
function ngNearLS(s, x) { let best = 1e9, bu = 0; const P_ = NG_LS.pts; for (let i = 0; i + 1 < P_.length; i++) { const A = P_[i], Bq = P_[i + 1], ds = Bq[0] - A[0], dx = Bq[1] - A[1], k = clamp(((s - A[0]) * ds + (x - A[1]) * dx) / (ds * ds + dx * dx), 0, 1), d = Math.hypot(s - A[0] - ds * k, x - A[1] - dx * k); if (d < best) { best = d; bu = lerp(A[3], Bq[3], k); } } return [best, bu]; }
const ngSeg = (s, x, a, b) => { const ds = b[0] - a[0], dx = b[1] - a[1], k = clamp(((s - a[0]) * ds + (x - a[1]) * dx) / (ds * ds + dx * dx), 0, 1); return Math.hypot(s - a[0] - ds * k, x - a[1] - dx * k); };
const ngSS = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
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
  const ss = ngSS, n = Math.sin(s * .07) * Math.cos(x * .06) * .9 + Math.sin(s * .19 + x * .13) * .35, rS = ngRiver(x), rE = ngEast(s);
  const north = s - (rS + NG.RW), south = (rS - NG.RW) - s, west = (rE - NG.EW) - x, east = x - (rE + NG.EW);
  // the Narog: across the level below the spire, and up its east side
  if (north < 0 && south < 0 && x < rE + NG.EW || west < 0 && east < 0 && s > rS - NG.RW) return [NG.BED, 'w'];
  if (south >= 0 || east >= 0) {   // the far banks: meadow, the road along the south bank to the bridge, the valley's wooded sides rising beyond to the east
    const e = south >= 0 ? south : east; let y = (south >= 0 ? NG.BANK : 1) + n * .5 + (south >= 0 ? 7 * ss(-84, -100, s) : 0) + (east >= 0 ? 14 * ss(74, 100, x) * (.75 + .25 * Math.sin(s * .05)) : 0), k = 'g';
    if (ngSeg(s, x, NG.START, [-70, 24]) < 2.6 || ngSeg(s, x, [-70, 24], [-66, NG.BR[2]]) < 2.6) k = 'r';
    if (south >= 0 && Math.abs(x - NG.BR[2]) < 3.6 && s > -72) { y = Math.max(y, NG.BANK + (NG.BR[4] - NG.BANK) * ss(-72, -61, s)); k = 'r'; }   // (up to the bridge's foot)
    { const w_ = south >= 0 ? 1.2 : 3.5; if (e < w_) { y = lerp(NG.BED, y, ss(0, w_, e)); k = 'c'; } }   /* (the east bank slopes down to the water) */
    return [y, k];
  }
  // the spire: rock rising to the north, falling away sheer to the river on the south and east; the great sunlit cliff to the west
  let y = Math.min(105, 13 + .57 * (s - NG.P1[0])) + n * 1.5;   // (a few metres over each court's level, rising with them)
  y = lerp(y, 9 + n, ss(16, 34, x));
  if (s < -6) { const dP = Math.hypot(s - NG.P1[0], x - NG.P1[1]), a = Math.atan2(x - NG.P1[1], s - NG.P1[0]);
    if (a > NG.ARC[1] - .12 && a < NG.ARC[2] + .1) y = Math.min(y, lerp(9, 1 + n, ss(NG.P1[3] + .5, NG.P1[3] + 5, dP)));   // (below the forecourt's arcaded wall, falling to the river)
    else y = Math.max(y, 9 + 4 * ss(NG.P1[3] + .5, NG.P1[3] + 3, dP)); }   // (a rim of rock round the rest of it)
  { const dR = Math.hypot(s - NG.RB[0], x - NG.RB[1]); if (s < NG.RB[0] - 1 && dR < NG.RB[2] + 14) y = Math.min(y, lerp(NG.P2[2], 6 + n, ss(NG.RB[2] + 2.5, NG.RB[2] + 10, dR))); }   // (the round building's rock, falling away under it to the south)
  { const cb = Math.abs(x) < 28 ? 61.5 : 56; y = Math.max(y, 110 * ss(-44, -58, x) + n * 3, 95 * ss(cb, cb + 5, s) + n * 3); }   // (the great west cliff, the cliff over the doors, behind the cave)
  let k = 'c'; const pad = ngPad(s, x); if (pad) [y, k] = pad;
  const e = Math.min(north, west); if (e < 1.2) { y = lerp(NG.BED, y, ss(0, 1.2, e)); k = 'c'; }
  return [y, k];
}
// beyond the level, out to the haze (never walked on): the mountain going on up behind the spire, the Narog running on west and north in its gorge,
// the valley's wooded sides rising away to the south and east. [height, tint]; inside the level it lies just under the level's own ground
function ngFar(s, x) {
  const cs = clamp(s, -NG.C, NG.C), cx = clamp(x, -NG.C, NG.C), d = Math.max(Math.abs(s) - NG.C, Math.abs(x) - NG.C, 0), edge = nargoGround(cs, cx)[0];
  if (d <= 0) return [Math.abs(s) >= NG.C || Math.abs(x) >= NG.C ? edge : edge - 1.5, [.8, .9, .8]];
  const ss = ngSS, n = Math.sin(s * .011 + 1.3) * Math.cos(x * .013 - .4) + .5 * Math.sin(s * .027 - x * .021 + 2) + .25 * Math.sin(s * .061 + x * .047), rS = ngRiver(x), rE = ngEast(s);
  const a = s - rS, b = rE - x, inRiver = Math.abs(a) <= NG.RW && x < rE + NG.EW || Math.abs(b) <= NG.EW && s > rS - NG.RW;
  let y, c;
  if (inRiver) { y = NG.BED; c = [.3, .42, .4]; }
  else if (a > NG.RW && b > NG.EW) {   // the mountain
    const dm = Math.min(a - NG.RW, b - NG.EW); y = 118 + 70 * ss(0, 320, d) + n * 18; y = lerp(NG.BED, y, ss(0, 16, dm)); c = [1.08, 1, .9];
  } else {   // the valley's sides
    const dWE = x < rE + NG.EW ? Math.abs(a) - NG.RW : 1e9, dSN = s > rS - NG.RW ? Math.abs(b) - NG.EW : 1e9, dC = Math.hypot(Math.max(0, x - rE - NG.EW), Math.max(0, rS - NG.RW - s)), db = Math.max(0, Math.min(dWE, dSN, dC));
    y = 2 + 60 * ss(10, 480, db) + n * (2 + 9 * ss(30, 300, db)); y = lerp(NG.BED, y, ss(0, 4, db)); c = [.5, .66, .6];
  }
  return [lerp(edge, y, ss(0, 50, d)), c];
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
// --- Nargothrond's own pictures, painted soft and warm like the painting: honey ashlar, pale rock streaked down its flutes, olive moss
function ngTextures() {
  if (TX.ngRock) return;
  TX.ngStone = hdTex(256, 256, g => {
    g.fillStyle = '#9a8058'; g.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 4; r++) for (const [x0, bw] of rowOf(256, 3, .5)) { const y = r * 64, b = sr() * 20 - 10 | 0;
      for (const ox of [0, -256]) { const x = x0 + ox, gr = g.createLinearGradient(0, y, 0, y + 64); gr.addColorStop(0, `rgb(${222 + b},${200 + b},${146 + b})`); gr.addColorStop(1, `rgb(${192 + b},${164 + b},${110 + b})`); g.fillStyle = gr; g.fillRect(x + 2, y + 2, bw - 3, 61);
        g.fillStyle = 'rgba(255,250,228,.4)'; g.fillRect(x + 2, y + 2, bw - 3, 2); g.fillStyle = 'rgba(110,86,50,.3)'; g.fillRect(x + 2, y + 61, bw - 3, 2); } }
    for (let i = 0; i < 50; i++) { const x = sr() * 256, y = sr() * 256, r = 6 + sr() * 18, rot = sr() * 3; g.fillStyle = sr() < .5 ? 'rgba(150,120,70,.1)' : 'rgba(255,245,210,.1)'; for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { g.beginPath(); g.ellipse(x + ox, y + oy, r, r * .7, rot, 0, TAU); g.fill(); } }
    grit(g, 256, 256, 2500, .05); });
  TX.ngRock = hdTex(256, 256, g => {
    g.fillStyle = "#b8986a"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 46; i++) { const x = sr() * 256, w = 6 + sr() * 30, dk = sr() < .5, a = .1 + sr() * .2, gr = g.createLinearGradient(x, 0, x + w, 0), c = dk ? 'rgba(122,96,62,' : 'rgba(246,226,180,'; gr.addColorStop(0, c + '0)'); gr.addColorStop(.5, c + a + ')'); gr.addColorStop(1, c + '0)'); g.fillStyle = gr; for (const ox of [-256, 0, 256]) g.fillRect(x + ox, 0, w, 256); }   // (soft streaks down the flutes)
    for (let y = 0; y < 256; y++) { const v = Math.sin(y * TAU / 128) * .5 + Math.sin(y * TAU / 32 + 2) * .3; g.fillStyle = v > 0 ? `rgba(250,236,196,${v * .09})` : `rgba(96,74,44,${-v * .11})`; g.fillRect(0, y, 256, 1); }   // (faint beds)
    for (let i = 0; i < 16; i++) { let x = sr() * 256, y = -10; const w = 1.2 + sr() * 2; g.strokeStyle = 'rgba(86,64,38,.32)'; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); while (y < 266) { x += (sr() - .5) * 5; y += 8 + sr() * 12; g.lineTo(x, y); } g.stroke(); }   // (cracks)
    grit(g, 256, 256, 3000, .05); });
  TX.ngMoss = hdTex(128, 128, g => {
    g.fillStyle = '#5e7a44'; g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 240; i++) { const x = sr() * 128, y = sr() * 128, r = 3 + sr() * 9, rot = sr() * 3, v = sr(); g.fillStyle = v < .4 ? 'rgba(52,74,42,.32)' : v < .8 ? 'rgba(118,146,78,.3)' : 'rgba(150,168,92,.25)'; for (const ox of [-128, 0, 128]) for (const oy of [-128, 0, 128]) { g.beginPath(); g.ellipse(x + ox, y + oy, r, r * .8, rot, 0, TAU); g.fill(); } }
    grit(g, 128, 128, 1500, .05); });
}
// the pillars' and the moss's paint: a soft lit picture laid on from all three sides by where it is in the world, so tall stretched shapes don't smear it
function ngTriMat(tex, size, color = 0xffffff) {
  const S_ = size.toFixed(2), m = new THREE.MeshLambertMaterial({ map: tex, color });
  m.onBeforeCompile = sh => {
    ps1Compile(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRW;\nvarying vec3 vRN;').replace('#include <project_vertex>', `{ vec4 wp = vec4(transformed, 1.0); vec3 wn = objectNormal;
        #ifdef USE_INSTANCING
          wp = instanceMatrix * wp; wn = mat3(instanceMatrix) * wn;
        #endif
        wp = modelMatrix * wp; vRW = wp.xyz; vRN = mat3(modelMatrix) * wn; }
      #include <project_vertex>`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRW;\nvarying vec3 vRN;').replace('#include <map_fragment>', `vec3 bl = pow(abs(normalize(vRN)), vec3(4.0)); bl /= bl.x + bl.y + bl.z;
      vec4 tx = texture2D(map, vRW.zy / ${S_}) * bl.x + texture2D(map, vRW.xz / ${S_}) * bl.y + texture2D(map, vRW.xy / ${S_}) * bl.z; diffuseColor *= mapTexelToLinear(tx);`);
  };
  m.customProgramCacheKey = () => 'ngTri' + S_; return m;
}
// a rounded column of rock, a metre across and a metre high (scaled to size): fluted, bulging a little, its top rounded over; .cap: how much of it is the top
function ngPillarGeo(seed) {
  let q = 1 + seed * 7919; const R = () => (q = (q * 16807) % 2147483647) / 2147483647, cap = .12 + R() * .12, pts = [];
  for (let k = 0; k <= 10; k++) { const v = k / 10 * (1 - cap); pts.push(new THREE.Vector2(1.06 - .1 * v + .04 * Math.sin(v * 8 + seed), v)); }
  for (let k = 1; k <= 6; k++) { const a = k / 6 * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(.002, Math.cos(a)) * .97, 1 - cap + Math.sin(a) * cap)); }
  const g = new THREE.LatheGeometry(pts, 15), p = g.attributes.position, f = 3 + seed % 3, ph = R() * 6;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (Math.hypot(x, z) < 1e-3) continue; const a = Math.atan2(z, x), k = 1 + .08 * Math.sin(a * f + ph + y * 1.4) + .04 * Math.sin(a * (2 * f + 1) - y * 2.6); p.setXYZ(i, x * k, y, z * k); }
  g.computeVertexNormals(); g.userData.cap = cap; return g;
}
// --- dressing it, as in the painting: carved honey stone, rounded rock with moss on every flat top, round-crowned trees on the ledges and pines on the
//     high west rocks, ivy hanging off the terraces, the Narog foaming round the bridge, a fall with its mist, lanterns, the wooded valley beyond
function buildNargothrond(L, TH) {
  const Y = L.layout, T_ = L.terrain, first = scene.children.length, at = (s, x) => terrainAt(s, x, true), B = Y.blocks, PI = Math.PI, sky = TH.env, W = T_.w, C = T_.cx;
  const NGT = TH.ng = { ivy: null, falls: null, sprays: [], mists: [] };
  ngTextures();
  // the looks: honey stone in three tones (sunlit trim, the main stone, the undersides), the pale rock, the moss, the facade in the cave's shade
  const ST = (c, o = {}) => surf(TX.ngStone, { sky, color: c, rough: .8, bump: .6, env: .08, tri: 3.2, ...o });
  const stone = ST(0xffffff), stoneHi = ST(0xfff6e4, { bump: .4 }), stoneLo = ST(0xe0d0b0), shadeSt = ST(0xd0c6aa);
  const rockM = ngTriMat(TX.ngRock, 14), mossM = ngTriMat(TX.ngMoss, 6, 0xb8c0a0);
  const dark = lam(0x1a160e), bay = lam(0x6a5a3a), glowDoor = lam(0x5a3c18, { emissive: 0x9a6020 }), lampM = lam(0xffe0a0, { emissive: 0xd09040 });
  const ivy = [];   // (where ivy hangs: [s, x, top, length, facing, width])
  // --- the ground: moss on the level tops, the pale rock where it's steep (slopeGround), the west cliff warmer in the low sun
  { let vi = 0; groundMesh(T_, TX.ngMoss, (k) => { const x = C - vi % W; vi++;
      if (k === 'w') return [.35, .45, .42]; if (k === 'r') return [1.5, 1.2, .85]; if (k === 'p' || k === 's') return [1.2, 1.1, .95];
      const warm = clamp((-40 - x) / 14, 0, 1); return k === "g" ? (x > 60 ? [.62, .76, .68] : [.9, .96, .86]) : [1 + .12 * warm, 1 + .04 * warm, .95]; }, 6, t => slopeGround(t, TX.ngRock, 1 / 12)); }
  // the terraces paved in pale flagstones, laid over every square of the courts
  { const pos = [], idx = [], g = T_.g, H_ = T_.hs; let n = 0; const vtx = new Map(), V = (j, i) => { const k = j * W + i; if (vtx.has(k)) return vtx.get(k); const p = tw(C - j, C - i, H_[k] + .05); pos.push(p.x, p.y, p.z); vtx.set(k, n); return n++; };
    for (let j = 0; j + 1 < W; j++) for (let i = 0; i + 1 < W; i++) { const ks = [j * W + i, j * W + i + 1, (j + 1) * W + i, (j + 1) * W + i + 1]; if (!ks.every(k => g[k] === 'p')) continue; const a = V(j, i), b = V(j, i + 1), c = V(j + 1, i), d = V(j + 1, i + 1); idx.push(a, b, c, b, d, c); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, (() => { const m = surf(TX.hdPlate || TX.ngStone, { sky, color: 0xe4dccc, rough: .8, bump: 1.2, env: .1, tri: 3.2, side: THREE.DoubleSide }); return m; })()); m.receiveShadow = true; m.userData.keep = true; scene.add(m); }
  // --- beyond the level: the mountain, the gorge and the valley (ngFar), out to the haze; the Narog's water under all of it
  { const co = []; for (let c = 0, st = 4; c < 1000; ) { co.push(c); if (c < 100) c += 4; else { c += st; st = Math.min(48, st * 1.1 + .5); } }
    const cs = [...co.slice(1).map(v => -v).reverse(), ...co], M = cs.length, pos = new Float32Array(M * M * 3), col = new Float32Array(M * M * 3), uv = new Float32Array(M * M * 2), idx = [], inF = v => Math.abs(v) <= NG.C;
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const s = cs[j], x = cs[i], k = j * M + i, [y, c] = ngFar(s, x), p = tw(s, x, y); pos.set([p.x, p.y, p.z], k * 3); uv.set([x / 7, s / 7], k * 2); const v = .92 + Math.random() * .16; col.set([c[0] * v, c[1] * v, c[2] * v], k * 3);
      if (i + 1 < M && j + 1 < M && !(inF(cs[i]) && inF(cs[i + 1]) && inF(cs[j]) && inF(cs[j + 1]))) idx.push(k, k + 1, k + M, k + 1, k + M + 1, k + M); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const t = TX.ngMoss.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; const m = new THREE.Mesh(geo, slopeGround(t, TX.ngRock, 1 / 30)); m.receiveShadow = true; m.userData.keep = true; scene.add(m);
    // its woods: dark pines thick on the valley's sides, thinning up the mountain
    const pn = [], pt = []; for (let k = 0, n = 0; k < 60000 && n < 6500; k++) { const far = Math.random() < .6 ? 300 : 700, s = rand(-far, far), x = rand(-far, far); if (Math.max(Math.abs(s), Math.abs(x)) < NG.C + 4) continue; const [y] = ngFar(s, x), [y2] = ngFar(s + 3, x), [y3] = ngFar(s, x + 3); if (y < 0 || Math.abs(y2 - y) + Math.abs(y3 - y) > 4.5 || y > 150 && Math.random() < .8) continue; n++; const q = tw(s, x, y - .5), h = rand(5, 9); pn.push([q.x, q.y + h * .45, q.z, h * .2, h, h * .2, rand(0, 3)]); }
    instanced(GEO.cone, lam(0x24443a, { emissive: 0x06100c }), pn); }
  { const t = TX.sea.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(160, 160); const m = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshPhongMaterial({ map: t, color: 0x2a6a6a, emissive: 0x0a2422, specular: 0xfff0d0, shininess: 50, transparent: true, opacity: .92 })); m.rotation.x = -PI / 2; tw(0, 0, NG.WATER, m.position); m.userData.keep = true; scene.add(m); TH.flow = t; }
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
  // a gable: a steep triangle of wall from (s0, x0) to (s1, x1), its foot at y0, h high
  const gable = (s0, x0, s1, x1, y0, h, th, mat = stone) => { const len = Math.hypot(s1 - s0, x1 - x0), sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(len, 0); sh.lineTo(len / 2, h); sh.lineTo(0, 0); const geo = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false }); geo.translate(0, 0, -th / 2); const m = new THREE.Mesh(geo, mat); orient(m, s0, x0, s1, x1, y0); scene.add(m);
    for (const sd of [0, 1]) { const e = child(m, GEO_BOX, stoneHi, sd ? len * .75 : len * .25, h / 2, 0, Math.hypot(len / 2, h) + .4, .4, th + .3); e.rotation.z = (sd ? -1 : 1) * Math.atan2(h, len / 2); } return m; };
  const box = (s, x, y, w, h, d, mat = stone, a = 0) => { const q = tw(s, x, y); const m = part(GEO_BOX, mat, scene, q.x, q.y + h / 2, q.z, w, h, d); m.rotation.y = a; return m; };   // (w across x, d along s, its foot at y)
  const cyl = (s, x, y, r0, r1, h, mat = stone, n = 16) => { const q = tw(s, x, y); return part(new THREE.CylinderGeometry(r0, r1, h, n), mat, scene, q.x, q.y + h / 2, q.z); };
  const cone = (s, x, y, r, h, mat = stone, n = 16) => { const q = tw(s, x, y); return part(new THREE.ConeGeometry(r, h, n), mat, scene, q.x, q.y + h / 2, q.z); };
  const dome = (s, x, y, r, mat = stone) => { const q = tw(s, x, y); return part(new THREE.SphereGeometry(r, 16, 8, 0, 2 * PI, 0, PI / 2), mat, scene, q.x, q.y, q.z); };
  const glow = (s, x, y, col, sz, op) => { const g = glowSprite(col, sz, op); tw(s, x, y, g.position); scene.add(g); return g; };
  const solidR = (s, x, r, y0, top) => B.push([s - r, s + r, x - r, x + r, top, 'wall', y0 - 2]);
  const lantern = (s, x, y, r) => { for (let k = 0; k < 4; k++) { const a = k / 4 * 2 * PI + PI / 4; cyl(s + Math.cos(a) * r * .7, x + Math.sin(a) * r * .7, y, .18, .18, 1.6, stoneHi); } cyl(s, x, y + .3, r * .45, r * .45, 1, lampM); cyl(s, x, y + 1.6, r, r, .3, stoneHi); dome(s, x, y + 1.9, r, stone); cyl(s, x, y + 1.9 + r, .08, .14, 1.4, stoneHi); glow(s, x, y + .9, 0xffe0a0, r * 4.2, .9); };
  // a slender tower: a shaft with carved bands, a ring of pointed openings round its top, a lantern dome on it
  const tower = (s, x, y, h, r = 2) => { cyl(s, x, y - 2, r, r * 1.08, h + 2); for (const v of [h * .4, h * .72]) cyl(s, x, y + v, r + .14, r + .14, .4, stoneHi); cyl(s, x, y + h, r * 1.2, r * 1.1, .6, stoneHi);
    for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI + .3; box(s + Math.cos(a) * r * .9, x + Math.sin(a) * r * .9, y + h * .78, .5, 1.6, .5, dark, -a); }
    lantern(s, x, y + h + .6, r * .9); solidR(s, x, r * .9, y, y + h); };
  // --- the rock: the spire is a pile of tall rounded pillars, fluted and moss-topped, ivy hanging off their tops; the west cliff and the mountain over
  //     the doors are more of them, huge. Solid where you could walk into them
  const onWay = (s, x) => { const q = ngPad(s, x); return !!(q && q[1] !== 'c'); };
  const clearOf = (s, x, r) => { if (onWay(s, x)) return false; for (const f of [.45, .8, 1.05]) for (let a = 0; a < 16; a++) if (onWay(s + Math.cos(a * PI / 8) * r * f, x + Math.sin(a * PI / 8) * r * f)) return false;
    return !(Math.abs(x - NG.BR[2]) < NG.BR[3] + r + 3 && s > NG.BR[0] - r - 4 && s < NG.BR[1] + r + 1); };
  const nearPath = (s, x, r) => Y.path.some(p => Math.hypot(p[0] - s, p[1] - x) < r + 14);
  const PG = [0, 1, 2, 3].map(ngPillarGeo), pil = [[], [], [], []], pilNS = [[], [], [], []], caps = [], capsNS = [];   /* (pilNS: casting no shadow) */
  const footMin = (s, x, r) => { let m = at(s, x); for (let a = 0; a < 8; a++) m = Math.min(m, at(s + Math.cos(a * PI / 4) * r * .95, x + Math.sin(a * PI / 4) * r * .95)); return m; };
  const pillar = (s, x, base, top, r, o = {}) => { base = Math.min(base, footMin(s, x, r) - 1.5); const h = top - base; if (h < 1.5) return;   /* (its foot below the lowest ground under it, so it never stands out over a slope) */ const v = Math.random() * 4 | 0, q = tw(s, x, base), rz = r * rand(.85, 1.15), ch = PG[v].userData.cap * h, rot = rand(0, TAU); (o.shadow === false ? pilNS : pil)[v].push([q.x, q.y, q.z, r, h, rz, rot]);
    if (o.moss !== false) { const my = Math.min(ch * .9, 2 + r * .3), qc = tw(s, x, top - my * .75); (o.shadow === false ? capsNS : caps).push([qc.x, qc.y, qc.z, r * .9, my, rz * .9, rot]);
      if (Math.random() < .6) for (let k = 0, m = 1 + (r / 3.5 | 0); k < m; k++) { const a = rand(0, TAU); ivy.push([s + Math.cos(a) * r * 1.08, x + Math.sin(a) * r * 1.08, top - ch + .4, rand(3, Math.min(10, h * .55)), a, .9]); } }
    if (o.solid !== false && nearPath(s, x, r)) B.push([s - r * .7, s + r * .7, x - r * .7, x + r * .7, top, "wall", base]); };
  // the great west cliff: two rows of huge pillars, the front ones standing in the river at its south end
  const FALL = [ngRiver(-44) + NG.RW + 4.5, -44, 34]; pillar(FALL[0], FALL[1], NG.BED, FALL[2] + 1.5, 5.5);   /* (the waterfall pours off this one, at the lower left) */
  for (let s = -44; s < 104; s += rand(6, 9)) { const x = -47 - rand(0, 5), r = rand(7, 11); if (s < FALL[0] + 13 || !clearOf(s, x, r)) continue; pillar(s, x, Math.min(at(s, x + r), at(s, x)) - 3, rand(72, 118), r); }
  for (let s = -50; s < 110; s += rand(8, 12)) { const x = -64 - rand(0, 14), r = rand(10, 16); pillar(s, x, 40, rand(115, 165), r, { solid: false }); }
  // the south face, standing in the river below the forecourt and the gatehouse; and the east face, below the long stair and the doors court
  for (let x = -40; x < 54; x += rand(4.5, 7)) { const r = rand(4, 7.5), s = ngRiver(x) + NG.RW + r * rand(.2, .7); if (!clearOf(s, x, r)) continue; pillar(s, x, NG.BED, Math.max(at(s + r, x), at(s, x)) + rand(-2, 4), r); }
  for (let s = -36; s < 70; s += rand(4.5, 7)) { const r = rand(4, 7.5), x = ngEast(s) - NG.EW - r * rand(.2, .7); if (!clearOf(s, x, r)) continue; pillar(s, x, NG.BED, Math.max(at(s, x - r), at(s, x)) + rand(-2, 4), r); }
  // knobs of rock between the terraces, and the ones the towers stand on
  for (let k = 0, n = 0; k < 3000 && n < 46; k++) { const s = rand(-34, 62), x = rand(-44, 44), r = rand(3, 6.5); if (s < ngRiver(x) + NG.RW + 3 || x > ngEast(s) - NG.EW - 3 || !clearOf(s, x, r + 1)) continue; n++; const g0 = at(s, x); pillar(s, x, g0 - 3, g0 + rand(3, 13), r); }
  for (const [s, x, , y] of NG.TOWERS.slice(1)) pillar(s, x, Math.min(at(s, x), y) - 6, y, 4.2);
  // round the cave: the mountain over the doors, pillars either side of it and up behind
  for (let k = 0; k < 26; k++) { const sd = k % 3 ? -1 : 1, s = rand(50, 78), x = sd * rand(NG.CAVE[2] + 6, sd < 0 ? 62 : 44), r = rand(8, 13); if (!clearOf(s, x, r)) continue; pillar(s, x, at(s, x) - 4, sd < 0 ? rand(82, 128) : rand(58, 80), r); }   /* (lower to the east, so the valley shows past them as in the painting) */
  for (let k = 0; k < 10; k++) { const s = rand(62, 84), x = rand(-36, 12), r = rand(9, 14); pillar(s, x, 60, rand(96, 120), r, { solid: false }); }
  PG.forEach((g, v) => { if (pil[v].length) { const m = instanced(g, rockM, pil[v]); m.castShadow = m.receiveShadow = true; } if (pilNS[v].length) instanced(g, rockM, pilNS[v]).receiveShadow = true; });
  { const g = new THREE.SphereGeometry(1, 16, 8), m = instanced(g, mossM, caps); m.castShadow = m.receiveShadow = true; if (capsNS.length) instanced(g, mossM, capsNS).receiveShadow = true; }
  // --- the bridge: three round arches on piers standing in the river (the only round arches: elven work is pointed), the deck level with the gatehouse; a span to walk on
  { const [s0, s1, bx, hw, dk] = NG.BR, len = s1 - s0, span = len / 3;
    wall(s0, bx, s1, bx, NG.BED, dk - NG.BED, hw * 2 + 1, { ops: [0, 1, 2].map(k => [(k + .5) * span, span / 2 - 1.2, dk - NG.BED - 1.8, 'round']), solid: false, bands: [dk - NG.BED - .55], keys: false });
    for (let k = 1; k < 3; k++) for (const sd of [-1, 1]) { const q = tw(s0 + k * span, bx + sd * (hw + .5), NG.BED); const c = part(GEO_BOX, stone, scene, q.x, q.y + (dk - 2 - NG.BED) / 2, q.z, 2.6, dk - 2 - NG.BED, 2.6); c.rotation.y = PI / 4; }   // (the cutwaters)
    for (const sd of [-1, 1]) { wall(s0, bx + sd * (hw + .3), s1, bx + sd * (hw + .3), dk, 1, .6, { mat: stoneHi, cap: true, keys: false }); for (let s = s0; s <= s1 + .1; s += span / 2) { box(s, bx + sd * (hw + .3), dk, 1.1, 1.6, 1.1, stoneHi); cone(s, bx + sd * (hw + .3), dk + 1.6, .8, .7, stoneHi, 4).rotation.y = PI / 4; } }
    for (let k = 1; k < 3; k++) NGT.sprays.push([s0 + k * span, bx, 1.8]);
    (L.spans = L.spans || []).push({ s0, x0: bx, s1, x1: bx, L: len, hw, ia: 'the bank', ib: 'the gatehouse', yAt: () => dk }); }
  // --- the gatehouse: three pointed arches facing south, the middle one the way through, blind ones either side, square buttresses between;
  //     carved courses, a battlemented top, square corner piers with pointed caps; standing on the rock out of the river
  { const [s0, s1, x0, x1, H, pw, ph] = NG.GATE, y0 = NG.BR[4], sm = (s0 + s1) / 2, xm = (x0 + x1) / 2, side = (x1 - x0) * .3;
    wall(sm, x0, sm, x1, y0 - 1, H + 1, s1 - s0, { ops: [[xm - x0, pw, ph + 1, 'point']], blind: [[xm - x0 - side, 2.4, 8, 'point', bay], [xm - x0 + side, 2.4, 8, 'point', bay]], bands: [1.2, 10.4], cap: true });
    box(sm, xm, NG.BED, x1 - x0 + 2, y0 - NG.BED - 1, s1 - s0 + 2, stoneLo);   // (its footing)
    for (const x of [xm - (pw + side - 2.4) / 2, xm + (pw + side - 2.4) / 2]) box(s0 - .7, x, y0 - 1, 1.6, H - 1, 1.4);
    for (let x = x0 + .6; x < x1; x += 2.4) for (const s of [s0 + .4, s1 - .4]) box(s, x, y0 + H + .36, 1.2, 1.4, .8, stoneHi);
    box(s0 + 2, xm, y0 + H, 9, 4.5, 3); gable(s0 + .5, xm - 4.5, s0 + .5, xm + 4.5, y0 + H + 4.5, 3.5, 1.2);   // (a little upper storey over the way through, gabled)
    for (const x of [x0, x1]) { box(s0 + 1, x, NG.BED, 5, y0 + H + 3 - NG.BED, 5); for (const v of [H * .4, H + 2.5]) box(s0 + 1, x, y0 + v, 5.4, .4, 5.4, stoneHi); cone(s0 + 1, x, y0 + H + 3, 3.6, 4.5, stone, 4).rotation.y = PI / 4; solidR(s0 + 1, x, 2.5, y0, y0 + H + 3); }
    glow(sm, xm, y0 + 4, 0xffd890, 7, .3); }
  // --- the forecourt's arcaded wall, round its south-west side over the drop: pointed arches let into its outer face, a parapet along the court
  { const [R, a0, a1] = NG.ARC, [ps, px, py] = NG.P1, n = 9;
    for (let k = 0; k < n; k++) { const u0 = lerp(a0, a1, k / n), u1 = lerp(a0, a1, (k + 1) / n), A = [ps + Math.cos(u0) * R, px + Math.sin(u0) * R], Bq = [ps + Math.cos(u1) * R, px + Math.sin(u1) * R], l = Math.hypot(Bq[0] - A[0], Bq[1] - A[1]), foot = Math.min(at(A[0] + Math.cos(u0) * 3, A[1] + Math.sin(u0) * 3), py - 2) - 2;
      wall(Bq[0], Bq[1], A[0], A[1], foot, py + 1.3 - foot, 1, { blind: [[l / 2, l / 2 - .8, Math.max(3, (py - foot) * .62), 'point', bay]], bands: [py - foot - .2], cap: true });
      if (k % 3 === 1) ivy.push([(A[0] + Bq[0]) / 2 + Math.cos(u0) * .6, (A[1] + Bq[1]) / 2 + Math.sin(u0) * .6, py + .8, rand(4, 8), (u0 + u1) / 2, 1]); } }
  // --- the kiosk on the rock left of the gate: a little round pavilion on six pillars under a dome
  { const [s, x, y] = NG.KIOSK; pillar(s, x, NG.BED, y, 4.6, { solid: false }); cyl(s, x, y, 3, 3.2, .6, stoneHi); for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI; cyl(s + Math.cos(a) * 2.4, x + Math.sin(a) * 2.4, y + .6, .3, .3, 3); } cyl(s, x, y + 3.6, 3, 3, .5, stoneHi); dome(s, x, y + 4.1, 2.8); cyl(s, x, y + 6.9, .1, .3, 1.2, stoneHi); glow(s, x, y + 2.2, 0xffe0a0, 4, .5); }
  // --- the stairs: steps of the pale stone over the way up, low kerbs either side
  const step = (s, x, y, w, d, a) => box(s, x, y - .4, w, .4, d, stoneHi, a);
  { const [fx, sa, sb, ya, yb] = NG.F1, n = Math.round((yb - ya) / .4); for (let i = 0; i < n; i++) { const s = lerp(sa, sb, (i + .5) / n), y = lerp(ya, yb, (i + 1) / n); step(s, fx, y, 3, (sb - sa) / n + .04, 0); for (const sd of [-1, 1]) box(s, fx + sd * 1.7, y, .4, .7, (sb - sa) / n + .04); } }
  { const [fs, xa, xb, ya, yb] = NG.F2, n = Math.round((yb - ya) / .4); for (let i = 0; i < n; i++) { const x = lerp(xa, xb + .5, (i + .5) / n), y = lerp(ya, yb, (i + 1) / n); step(fs, x, y, Math.abs(xb - xa) / n + .04, 3, 0); for (const sd of [-1, 1]) box(fs + sd * 1.7, x, y, Math.abs(xb - xa) / n + .04, .7, .4); } }
  { const P_ = NG_LS.pts, n = Math.round((NG.P3[2] - NG.P2[2]) / .4); for (let i = 0; i < n; i++) { const u = (i + .5) / n, k = Math.min(P_.length - 2, P_.findIndex(p => p[3] >= u)), A = P_[Math.max(0, k - 1)], Bq = P_[k + 1], s = lerp(A[0], Bq[0], .5), x = lerp(A[1], Bq[1], .5), a = Math.atan2(-(Bq[1] - A[1]), Bq[0] - A[0]); step(s, x, lerp(NG.P2[2], NG.P3[2], (i + 1) / n), NG.LSW * 2, NG_LS.len / n + .1, a); } }
  // --- the long stair's outer (south and east) edge: a pointed arch every 3 m over a parapet, a lamp on every other pier; under it, an arcade
  //     carrying it down to the rock
  { const P_ = NG_LS.pts, at_ = u => { const k = Math.min(P_.length - 2, Math.max(0, P_.findIndex(p => p[3] >= u))), A = P_[k], Bq = P_[k + 1], ds = Bq[0] - A[0], dx = Bq[1] - A[1], l = Math.hypot(ds, dx), o = NG.LSW + .35; return [A[0] - dx / l * o, A[1] + ds / l * o, lerp(NG.P2[2], NG.P3[2], u), Math.atan2(ds / l, -dx / l)]; };
    const n = Math.floor(NG_LS.len / 3); for (let i = 0; i < n; i++) { const a = at_(i / n), b = at_((i + 1) / n), y0 = Math.min(a[2], b[2]) - .3, rise = Math.abs(b[2] - a[2]), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      wall(a[0], a[1], b[0], b[1], y0, 3.8 + rise, .6, { wins: [[l / 2, Math.min(.9, l / 2 - .35), 1.2 + rise, 2.2, 'point']], cap: true });
      const os = Math.cos(a[3]) * 1.2, ox = Math.sin(a[3]) * 1.2, g0 = Math.min(at(a[0] + os, a[1] + ox), at(b[0] + os, b[1] + ox)) - 1;
      if (y0 - g0 > 3) wall(a[0] + os * .3, a[1] + ox * .3, b[0] + os * .3, b[1] + ox * .3, g0, y0 - g0, 1.2, { blind: [[l / 2, Math.min(1.1, l / 2 - .3), Math.max(2.4, (y0 - g0) * .7), 'point', bay]], solid: false, keys: false });
      if (i % 2 === 0) { box(a[0], a[1], y0 + 3.8 + rise + .36, .5, .9, .5, stoneHi); box(a[0], a[1], y0 + 4.9 + rise + .36, .34, .4, .34, lampM); glow(a[0], a[1], y0 + 5.3 + rise, 0xffe0a0, 2.6, .85); }
      if (i % 3 === 1) ivy.push([(a[0] + b[0]) / 2 + Math.cos(a[3]) * .5, (a[1] + b[1]) / 2 + Math.sin(a[3]) * .5, y0 + 3.6 + rise, rand(4, 9), a[3], .9]); } }
  // --- the round building on the round court's west side: a plinth of blind arches down its rock, a drum in two tiers with a ring of pointed
  //     arches round the lower, a stepped roof, ivy off both tiers
  { const [s, x, r] = NG.RB, y = NG.P2[2], m = 12, foot = Math.min(at(s - r - 2, x), at(s, x + r + 2)) - 2;
    cyl(s, x, foot, r + .6, r + 1.2, y - foot, stoneLo, 24); for (let k = 0; k < m; k++) { const a = (k + .5) / m * 2 * PI, q = [s + Math.cos(a) * (r + .62), x + Math.sin(a) * (r + .62)]; const b = wall(q[0] - Math.sin(a) * 1.2, q[1] + Math.cos(a) * 1.2, q[0] + Math.sin(a) * 1.2, q[1] - Math.cos(a) * 1.2, foot + 3, Math.max(.2, y - foot - 6), .2, { blind: [[1.2, .9, Math.max(1, y - foot - 8), 'point', bay]], solid: false, keys: false }); b.material = stoneLo; }
    cyl(s, x, y, r - 1.2, r - 1.2, 6, stoneLo);
    for (let k = 0; k < m; k++) { const a0 = k / m * 2 * PI, a1 = (k + 1) / m * 2 * PI, l = 2 * r * Math.sin(PI / m); wall(s + Math.cos(a0) * r, x + Math.sin(a0) * r, s + Math.cos(a1) * r, x + Math.sin(a1) * r, y, 6, .7, { ops: [[l / 2, l / 2 - .55, 4.6, 'point']], solid: false }); }
    cyl(s, x, y + 6, r + .3, r + .3, .5, stoneHi); cyl(s, x, y + 6.5, r - 1.6, r - 1.6, 5.5); for (let k = 0; k < 10; k++) { const a = k / 10 * 2 * PI; box(s + Math.cos(a) * (r - 1.55), x + Math.sin(a) * (r - 1.55), y + 7.6, 1, 2.6, .3, dark, -a); }
    cyl(s, x, y + 12, r - 1, r - 1, .6, stoneHi); cyl(s, x, y + 12.6, r - 2.4, r - 2.2, 1); cyl(s, x, y + 13.6, r - 3.6, r - 3.4, 1); cone(s, x, y + 14.6, r - 4.2, 4, stone);
    for (let k = 0; k < 14; k++) { const a = (k + rand(0, .6)) / 14 * 2 * PI; ivy.push([s + Math.cos(a) * (r + .55), x + Math.sin(a) * (r + .55), y + 6.4, rand(2.5, 5.5), a, .4]); if (k % 2) ivy.push([s + Math.cos(a) * (r + 1.3), x + Math.sin(a) * (r + 1.3), y - .2, rand(4, 10), a, .8]); }
    solidR(s, x, r * .86, y, y + 12); }
  // --- slender towers with lantern domes: at the long stair's top, and on the knobs of rock
  for (const [s, x, h, y] of NG.TOWERS) tower(s, x, y, h);
  // --- the great doors, deep in a cave mouth: the hall's front in the cave's shade, three tall pointed bays under steep gables, pinnacles between,
  //     the doors glowing faintly from within; the cave's arch of rock round it, dark inside; the brow of rock over it
  { const [fs, hw, H] = NG.DOORS, y0 = NG.P3[2], [c0, c1, cw, cy, cr] = NG.CAVE;
    wall(fs + 1, -hw, fs + 1, hw, y0 - 1, H + 1, 2, { mat: shadeSt, blind: [[hw, 3.6, 16, 'point', bay], [hw, 3, 10.5, 'point', glowDoor], [hw - 10, 2.6, 13, 'point', bay], [hw + 10, 2.6, 13, 'point', bay]], bands: [1.2, 17.5], cap: true });
    for (const x of [-15, -5, 5, 15]) { box(fs - .4, x, y0, 1.6, H - 1, 1.2, shadeSt); box(fs - .2, x, y0 + H - 1, 1.2, 6, 1.2, shadeSt); cone(fs - .2, x, y0 + H + 5, 1, 3, shadeSt, 4).rotation.y = PI / 4; }
    gable(fs - .2, -5, fs - .2, 5, y0 + H, 9, 1.4, shadeSt); gable(fs + .2, -15, fs + .2, -5, y0 + H, 5.5, 1.2, shadeSt); gable(fs + .2, 5, fs + .2, 15, y0 + H, 5.5, 1.2, shadeSt);
    for (const x of [-hw - 4, hw + 4]) { box(fs + 1, x, y0, 8, H - 4, 3, shadeSt); gable(fs - .6, x - 4, fs - .6, x + 4, y0 + H - 4, 4, 1, shadeSt); }
    { const sh = new THREE.Shape(), arch = (rr, w_) => { const p = []; p.push([-w_, -(cy - y0) - 2]); for (let k = 0; k <= 24; k++) { const a = PI - k / 24 * PI; p.push([Math.cos(a) * rr, Math.sin(a) * rr]); } p.push([w_, -(cy - y0) - 2]); return p; };
      const o = arch(cr + 9, cw + 9), i_ = arch(cr, cw); sh.moveTo(...o[0]); o.slice(1).forEach(p => sh.lineTo(...p)); sh.lineTo(...i_[i_.length - 1]); [...i_].reverse().forEach(p => sh.lineTo(...p)); sh.lineTo(...o[0]);
      const geo = new THREE.ExtrudeGeometry(sh, { depth: c1 - c0, bevelEnabled: false, curveSegments: 24 }); const m = new THREE.Mesh(geo, [rockM, surf(TX.ngRock, { sky, color: 0x9a9078, rough: 1, bump: .8, env: 0, tri: 8 })]);
      const q = tw(c0, 0, cy); m.position.copy(q); m.userData.keep = true; m.receiveShadow = true; scene.add(m);   /* (casting no shadow: the doors court stays in the low sun, Kingdom Hearts-bright) */
      const back = new THREE.Mesh(new THREE.CircleGeometry(cr + 2, 24, 0, PI), lam(0x2a2618)); tw(c1 - .2, 0, cy, back.position); back.rotation.y = PI; back.userData.keep = true; scene.add(back);
      for (const sd of [-1, 1]) B.push([c0, c1, sd * cw - (sd < 0 ? 9 : 0), sd * cw + (sd > 0 ? 9 : 0), cy + cr + 9, 'wall', y0 - 2]); }
    const [b0, b1, bx0, bx1, by0, by1] = NG.BROW; B.push([b0, b1, bx0, bx1, by1, 'wall', by0]);
    for (let k = 0; k < 9; k++) { const x = lerp(-NG.CAVE[2] - 8, NG.CAVE[2] + 8, k / 8), r = rand(8, 12); pillar(c0 + rand(2, 8), x, cy + Math.sqrt(Math.max(0, (cr + 6) ** 2 - x * x)) * .9 - 4, rand(86, 104), r, { solid: false, shadow: false });   /* (no shadow: it would fall over the doors court) */ }
    glow(fs - .5, 0, y0 + 4.5, 0xffc870, 16, .55); glow(fs - 1.5, 0, y0 + 2, 0xffd890, 9, .4); glow(fs - 4, 0, y0 + 12, 0xffd890, 26, .12); }
  // --- trees: clumps of round-crowned trees on the ledges, pines on the high west rocks, dark pines on the far bank
  const spire = (s, x) => s > ngRiver(x) + NG.RW + 1 && x < ngEast(s) - NG.EW - 1, slope = (s, x) => Math.abs(at(s + 1, x) - at(s - 1, x)) + Math.abs(at(s, x + 1) - at(s, x - 1));
  { const tr = [], cr0 = [], cr1 = [], cr2 = [], pn = [], pt = [];
    const ledge = (s, x) => spire(s, x) && slope(s, x) < 1.8 && at(s, x) > 4 && clearOf(s, x, 2.4);
    for (let k = 0, n = 0; k < 8000 && n < 120; k++) { const s = rand(-44, 70), x = rand(-56, 46); if (!ledge(s, x)) continue; n++; const m = 2 + (Math.random() * 4 | 0);
      for (let j = 0; j < m; j++) { const ts = s + rand(-2.6, 2.6), tx = x + rand(-2.6, 2.6); if (!ledge(ts, tx)) continue; const y = at(ts, tx), h = rand(4, 8), q = tw(ts, tx, y), cr = h * .45;
        tr.push([q.x, q.y + h * .3, q.z, .3, h * .6, .3]); cr0.push([q.x, q.y + h * .72, q.z, cr * 1.2, cr * .85, cr * 1.2, rand(0, 3)]); cr1.push([q.x + rand(-.5, .5), q.y + h * .9, q.z + rand(-.5, .5), cr * .9, cr * .7, cr * .9, rand(0, 3)]);
        const sq = tw(ts - .5, tx + .6, 0); cr2.push([sq.x, q.y + h * 1.02, sq.z, cr * .55, cr * .45, cr * .55, rand(0, 3)]); } }   // (the crowns: dark under, mid, lit on top towards the sun)
    for (let k = 0, n = 0; k < 3000 && n < 60; k++) { const s = rand(-30, 70), x = rand(-62, -24); if (!spire(s, x) || at(s, x) < 34 || slope(s, x) > 3 || !clearOf(s, x, 3)) continue; n++; const q = tw(s, x, at(s, x)), h = rand(6, 11); pt.push([q.x, q.y + h * .15, q.z, .25, h * .3, .25]); pn.push([q.x, q.y + h * .5, q.z, h * .24, h * .9, h * .24]); }
    for (let k = 0, n = 0; k < 2000 && n < 220; k++) { const s = rand(-99, 99), x = rand(68, 99); if (at(s, x) < 2 || x < ngEast(s) + NG.EW + 2) continue; n++; const q = tw(s, x, at(s, x)), h = rand(8, 15); pn.push([q.x, q.y + h * .4, q.z, h * .24, h * .9, h * .24]); }
    for (let k = 0, n = 0; k < 2000 && n < 90; k++) { const s = rand(-99, -62), x = rand(-99, 60); if (at(s, x) < 2 || s > ngRiver(x) - NG.RW - 3 || ngSeg(s, x, NG.START, [-70, 24]) < 6 || Math.abs(x - NG.BR[2]) < 8) continue; n++; const q = tw(s, x, at(s, x)), h = rand(8, 14); pn.push([q.x, q.y + h * .4, q.z, h * .24, h * .9, h * .24]); }
    if (tr.length) { instanced(GEO.cyl, lam(0x4a3a26), tr); const a = instanced(new THREE.SphereGeometry(1, 8, 6), lam(0x324634, { emissive: 0x06100a }), cr0), b = instanced(new THREE.SphereGeometry(1, 8, 6), lam(0x4a5a36, { emissive: 0x060e06 }), cr1), c = instanced(new THREE.SphereGeometry(1, 8, 6), lam(0x617747, { emissive: 0x0a140a }), cr2); a.castShadow = b.castShadow = c.castShadow = true; }
    instanced(GEO.cyl, lam(0x3a2c1e), pt); instanced(GEO.cone, lam(0x24443a, { emissive: 0x040c08 }), pn).castShadow = true; }
  // --- ivy: curtains of leaves hanging off the terraces where they fall away, the rock tops, the round building and the walls; swaying a little (see updateNargothrond)
  { const g = T_.g, H_ = T_.hs; for (let j = 1; j + 1 < W; j += 2) for (let i = 1; i + 1 < W; i += 2) { const k = j * W + i; if (g[k] !== 'p') continue; for (const [dj, di] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k2 = (j + dj) * W + i + di; if (g[k2] === 'p' || g[k2] === 's' || H_[k2] > H_[k] - 3 || Math.random() < .45) continue;
      const s = C - j - dj * .55, x = C - i - di * .55; ivy.push([s, x, H_[k] + .15, Math.min(H_[k] - H_[k2] - .5, rand(3, 8)), Math.atan2(-di, -dj), .9]); } }
    const ivyT = TX.ngIvy || (TX.ngIvy = mkTex(32, 128, gx => { for (let n = 0; n < 7; n++) { const x0 = 2 + n * 4.3 + Math.random() * 2; let x = x0; for (let y = 0; y < 128; y += 3) { x += (Math.random() - .5) * 1.4; gx.fillStyle = ['#3e6a2a', '#5a8a3a', '#7aa84a', '#2e5420'][Math.random() * 4 | 0]; gx.beginPath(); gx.ellipse(x, y, 1.6 + Math.random() * 1.6, 1.2 + Math.random(), Math.random() * 3, 0, 7); gx.fill(); if (y > 100 && Math.random() < .25) break; } } }));
    const pos = [], uv = [], sw = [], ph = [], idx = []; let n = 0;
    for (const [s, x, top, len, a, wid] of ivy) { const w = rand(1.2, 2.4) * (wid > .4 ? 1 : .8), hs = Math.cos(a), hx = Math.sin(a), ps = -hx * w / 2, px = hs * w / 2, phs = rand(0, 6);   /* (a: the way it faces out; the strip runs across that) */
      for (const [ds, dx, u] of [[-ps, -px, 0], [ps, px, 1]]) for (const [v, yy] of [[0, top], [1, top - len]]) { const q = tw(s + ds + hs * .12, x + dx + hx * .12, yy); pos.push(q.x, q.y, q.z); uv.push(u, 1 - v * len / 6); sw.push(v); ph.push(phs); }
      idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); n += 4; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('aSw', new THREE.Float32BufferAttribute(sw, 1)); geo.setAttribute('aPh', new THREE.Float32BufferAttribute(ph, 1)); geo.setIndex(idx); geo.computeVertexNormals();
    const t = ivyT.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; const uT = { value: 0 }, mat = new THREE.MeshLambertMaterial({ map: t, color: 0xa8c888, emissive: 0x0e1a08, alphaTest: .45, side: THREE.DoubleSide });
    mat.onBeforeCompile = sh => { ps1Compile(sh); sh.uniforms.uT = uT; sh.vertexShader = 'uniform float uT;\nattribute float aSw;\nattribute float aPh;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.x += sin(uT * 1.3 + aPh) * aSw * aSw * .35; transformed.z += cos(uT * 1.1 + aPh) * aSw * aSw * .28;'); };
    mat.customProgramCacheKey = () => 'ngivy'; const m = new THREE.Mesh(geo, mat); m.userData.keep = true; scene.add(m); NGT.ivy = uT; }
  // --- the Narog: foam where it breaks round the piers and the pillars' feet, a fall off the lower west cliff into it with its mist
  { const fm = bas(0xdff4f0, { op: .6 }), fl = [], g = T_.g;
    for (let j = 1; j + 1 < W; j++) for (let i = 1; i + 1 < W; i++) { const k = j * W + i; if (g[k] !== 'w' || ![k + 1, k - 1, k + W, k - W].some(q => g[q] !== 'w') || Math.random() < .5) continue; const q = tw(C - j + rand(-.5, .5), C - i + rand(-.5, .5), NG.WATER + .04); fl.push([q.x, q.y, q.z, rand(.5, 1.3), 1, rand(.3, .8), rand(0, 3)]); }
    for (const [s, x, r] of NGT.sprays) for (let k = 0; k < 90; k++) { const a = rand(0, TAU), d = r + rand(0, 3), q = tw(s + Math.cos(a) * d * .7, x + Math.sin(a) * d * 1.6, NG.WATER + .05); fl.push([q.x, q.y, q.z, rand(.4, 1.1), 1, rand(.3, .7), rand(0, 3)]); }
    instanced(new THREE.CircleGeometry(1, 7).rotateX(-Math.PI / 2), fm, fl);
    const fx0 = FALL[1], rim = FALL[0] - 6, top = FALL[2] + 1.3, drop = top - NG.WATER, ft = TX.falls.clone(); ft.needsUpdate = true; ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(1, Math.max(1, drop / 6));
    if (drop > 3) { const fall = new THREE.Mesh(new THREE.PlaneGeometry(4.4, drop + .6), new THREE.MeshBasicMaterial({ map: ft, color: 0xeefcff, transparent: true, opacity: .88, side: THREE.DoubleSide, depthWrite: false })); tw(rim - .5, fx0, NG.WATER + drop / 2, fall.position); fall.userData.keep = true; scene.add(fall); NGT.falls = ft;
      NGT.sprays.push([rim - 1.5, fx0, 2.2]); NGT.mists.push([rim - 1.8, fx0]); glow(rim - 1.5, fx0, NG.WATER + 1.2, 0xffffff, 7, .35); } }
  bakeScenery(scene.children.slice(first));
}
function updateNargothrond(dt, TH) {
  const N_ = TH.ng; if (!N_) return;
  if (N_.ivy) N_.ivy.value = T;
  if (N_.falls) N_.falls.offset.y += dt * 1.8;
  for (const [s, x, r] of N_.sprays) if (Math.random() < dt * 9) { const a = rand(0, TAU), p = tw(s + Math.cos(a) * r * .6, x + Math.sin(a) * r * 1.3, NG.WATER + .1); fx.spawn(p.x, p.y, p.z, rand(-1, 1), rand(1.2, 2.6), rand(-1, 1), rand(.6, 1.1), .3, .1, [.95, 1, 1], [.75, .9, .95], 6, .3); }
  for (const [s, x] of N_.mists) if (Math.random() < dt * 4) smoke.spawn(...tw(s + rand(-1.5, 1.5), x + rand(-2, 2), NG.WATER + rand(.2, 1.5)).toArray(), rand(-.3, .3), rand(.4, 1), rand(-.3, .3), rand(3, 5), 2.2, 6, [.9, .95, .96], [.85, .9, .92], -.05, .12);
}
