'use strict';
// =====================================================================
//  NARGOTHROND (see nargoLayout): Finrod's fortress on its spire of rock over the Narog, as in Stefan's painting of it (concept/nargothrond-gate.png).
//  Over the bridge, through the gatehouse into the garden courtyard; up the west rampart's wall-walk to the round court; along the high path behind the
//  courtyard to the east rampart's stair, and up it to the cave mouth; up its three arcaded tiers to the court before the great doors. Every court, path
//  and wall follows a curve. The spire is rounded rock with moss on its tops, the great sunlit cliff to the west; beyond the level the mountain goes on
//  up, and the wooded valley of the Narog runs away east and south.
//  ?layout=adara: the old Nargothrond on the whole of UT2004's DM-Adara instead (see UT_PLACES)
// =====================================================================
// (s: north, x: east, y: up, in metres.) BED, WATER: the Narog's bed and its surface; RW, EW: half the river's width, across the level and up its east side;
// BR: the bridge (from s, to s, at x, half its width, its deck); GATE: the gatehouse (s0, s1, x0, x1, height, the way through's half width and height);
// YARD: the garden courtyard, an oval (s, x, height, half its depth, half its width); RAMP: the top of the ramparts round it; P2: the round court (s, x,
// height, radius); TIERS: the cave mouth's three terraces, lowest first (s, x, height, half depth, half width, how square: 2 an oval, 4 squarer);
// P3: the doors court's fight, on the top tier (s, x, height, radius); RB: the round building (s, x, radius); KIOSK (s, x, its floor); TOWERS (s, x,
// height, foot); DOORS: the facade (at s, half its width, its height); BROW: the rock over it (s0, s1, x0, x1, y0, y1); CAVE: the cave mouth round the
// tiers (from s, to s, half its width, the height its arch springs from, the arch's radius)
const NG = { N: 201, C: 100, BED: -9, WATER: -3, BANK: 6, RW: 9, EW: 10, START: [-80, 50],
  BR: [-60, -34, 14, 2.25, 8], GATE: [-32, -24, 2, 26, 15, 2.5, 7.5],
  YARD: [-12, 12, 9, 14, 18], RAMP: 15, P2: [8, -22, 21.5, 11],
  TIERS: [[41, 0, 40, 15, 30, 2.4], [50, 0, 45, 12, 24, 2.4], [57.5, 0, 50, 12.5, 19, 4]], P3: [58.5, 0, 50, 11],
  RB: [8, -37.5, 7], KIOSK: [-34, -10, 4], TOWERS: [[30, 39, 16, 33], [22, -38, 18, 50], [-4, -36, 14, 27], [30, -40, 12, 46]],
  DOORS: [68, 16, 22], BROW: [64, 74, -24, 24, 85, 92], CAVE: [36, 74, 32, 52, 32] };
// the ways up, each a curve through these points [s, x, height] (between them the height runs evenly along it: a ramp where it's gentle, a flight of
// steps where it's steep), hw its half width: the west rampart's wall-walk, the east rampart's stair (the high path joins it on its landing at 25.4),
// the high path behind the courtyard, the broad stair from tier 1 to tier 2, and the two stairs sweeping up from tier 2's ends to tier 3
const NG_WALKS = [
  { id: 'west', hw: 1.7, pts: [[-21.4, 4.6, 9], [-22.2, .5, 10.6], [-21.6, -3.6, 12.4], [-19.6, -6.6, 14.2], [-16, -7.9, 15], [-11, -7.8, 15.2], [-8, -8.1, 16.8], [-5.5, -9, 17], [-3.6, -10.6, 18.6], [-2.2, -12.3, 19], [-.8, -14.2, 21.3], [.5, -16, 21.5]] },
  { id: 'east', hw: 1.75, pts: [[-16, 26, 9], [-15, 30.3, 10.8], [-12.6, 33.6, 12.6], [-9, 35.5, 14.4], [-6.5, 36.2, 14.6], [-2, 36.6, 17], [2.5, 36.3, 19.4], [5.5, 35.8, 20.2], [8.8, 35.1, 22.8], [12, 34.4, 25.4], [15.5, 34.3, 25.4], [19.5, 34.4, 27.6], [23.5, 34.8, 29.8], [27.5, 34.6, 32.6], [31, 33.4, 35.4], [33.8, 30.8, 38.2], [35.4, 28.4, 40], [36.4, 25.4, 40]] },
  { id: 'high', hw: 1.6, pts: [[7.6, -11.6, 21.5], [4.2, -6.2, 21.6], [1.6, -1.5, 21.9], [3.4, 3.8, 22.3], [4.8, 10, 22.8], [4.6, 16, 23.3], [3.8, 21, 23.8], [5.2, 26, 24.4], [8.6, 30.2, 25], [12.6, 33.6, 25.4]] },
  { id: 'mid', hw: 5, pts: [[30.5, 0, 40], [34.5, 0, 42.5], [38.6, 0, 45]] },
  ...[-1, 1].map(sd => ({ id: sd < 0 ? 'sideW' : 'sideE', hw: 1.6, pts: [[43.5, 19 * sd, 45], [47, 21 * sd, 46.4], [51, 21.6 * sd, 48], [55, 20.6 * sd, 49.6], [57.5, 17.5 * sd, 50]] })) ];
// each way measured: samples every half metre or so [s, x, y, length so far, steepness], its box
const NG_RIB = NG_WALKS.map(w => { const P_ = w.pts, crv = new THREE.CatmullRomCurve3(P_.map(([s, x]) => new V3(s, 0, x))), out = []; let len = 0;
  for (let i = 0; i + 1 < P_.length; i++) { const seg = []; let sl = 0, prev = null; for (let k = 0; k <= 16; k++) { if (i && !k) continue; const p = crv.getPoint((i + k / 16) / (P_.length - 1)); if (prev) sl += Math.hypot(p.x - prev.x, p.z - prev.z); seg.push([p.x, p.z, sl]); prev = p; }
    const L = seg[seg.length - 1][2] || 1, st = (P_[i + 1][2] - P_[i][2]) / L; for (const [s, x, d] of seg) { if (out.length) len += Math.hypot(s - out[out.length - 1][0], x - out[out.length - 1][1]); out.push([s, x, lerp(P_[i][2], P_[i + 1][2], d / L), len, Math.abs(st), i]); } }
  const m = w.hw + .6, ss = out.map(p => p[0]), xs = out.map(p => p[1]); return { ...w, pts: out, len, box: [Math.min(...ss) - m, Math.max(...ss) + m, Math.min(...xs) - m, Math.max(...xs) + m] }; });
// the nearest point of a way to (s, x): [distance, height there, how far along, steepness, the way's direction (ds, dx)]
function ngOnRib(R_, s, x) { let best = 1e9, r = null; const P_ = R_.pts; for (let i = 0; i + 1 < P_.length; i++) { const A = P_[i], Bq = P_[i + 1], ds = Bq[0] - A[0], dx = Bq[1] - A[1], l2 = ds * ds + dx * dx || 1e-9, k = clamp(((s - A[0]) * ds + (x - A[1]) * dx) / l2, 0, 1), d = Math.hypot(s - A[0] - ds * k, x - A[1] - dx * k);
    if (d < best) { best = d; const l = Math.sqrt(l2); r = [d, lerp(A[2], Bq[2], k), lerp(A[3], Bq[3], k), A[4], ds / l, dx / l]; } } return r; }
const ngSeg = (s, x, a, b) => { const ds = b[0] - a[0], dx = b[1] - a[1], k = clamp(((s - a[0]) * ds + (x - a[1]) * dx) / (ds * ds + dx * dx), 0, 1); return Math.hypot(s - a[0] - ds * k, x - a[1] - dx * k); };
const ngSS = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// inside a tier (a rounded oval, squarer the higher its power): its "radius", 1 on its edge
const ngTierR = (T, s, x) => Math.pow(Math.pow(Math.abs(s - T[0]) / T[3], T[5]) + Math.pow(Math.abs(x - T[1]) / T[4], T[5]), 1 / T[5]);
const ngYardR = (s, x) => Math.hypot((s - NG.YARD[0]) / NG.YARD[3], (x - NG.YARD[1]) / NG.YARD[4]);
// the courtyard: the oval, its lawn reaching on north-west and north up to the foot of the high path's wall
const NG_HIGHX = NG_WALKS.find(w => w.id === 'high').pts.map(p => [p[1], p[0]]).sort((a, b) => a[0] - b[0]);
const ngHighS = x => { const P_ = NG_HIGHX; if (x < P_[0][0] || x > P_[P_.length - 1][0]) return 1e9; let k = 0; while (k + 2 < P_.length && P_[k + 1][0] < x) k++; return lerp(P_[k][1], P_[k + 1][1], (x - P_[k][0]) / (P_[k + 1][0] - P_[k][0] || 1)); };
const ngInYard = (s, x) => ngYardR(s, x) < 1 + .45 * ngSS(-14, -4, s) && s < ngHighS(x) - 1.3;
// the way up, exactly: [height, kind ('p' paved, 's' stair, 'l' lawn, 'c' rock), which] where (s, x) is on it, else null
function ngPadExact(s, x) {
  for (const R_ of NG_RIB) { const b = R_.box; if (s < b[0] || s > b[1] || x < b[2] || x > b[3]) continue; const q = ngOnRib(R_, s, x); if (q[0] < R_.hw) return [q[1], q[3] > .2 ? 's' : 'p', R_.id]; }
  for (let t = NG.TIERS.length - 1; t >= 0; t--) if (ngTierR(NG.TIERS[t], s, x) < 1) return [NG.TIERS[t][2], 'p', 't' + (t + 1)];
  const d = q => Math.hypot(s - q[0], x - q[1]);
  if (d(NG.P2) < NG.P2[3] || d(NG.RB) < NG.RB[2] + 1.5) return [NG.P2[2], 'p', 'p2'];
  if (s >= -38 && s <= NG.GATE[1] + 1 && x >= NG.GATE[2] - 1 && x <= NG.GATE[3] + 1) return [s < NG.BR[1] + .3 && Math.abs(x - NG.BR[2]) < NG.BR[3] + 1.5 ? NG.BR[4] - .6 : s < NG.GATE[0] ? NG.BR[4] : lerp(NG.BR[4], NG.YARD[2], clamp((s - NG.GATE[0]) / (NG.GATE[1] - NG.GATE[0]), 0, 1)), 'p', 'gate'];
  if (ngInYard(s, x)) return [NG.YARD[2], 'l', 'yard'];
  if (d(NG.KIOSK) < 4.5) return [NG.KIOSK[2], 'c', 'kiosk'];
  return null;
}
// the same, read from a half-metre grid made once (placing the scenery asks it many thousand times)
let NG_PADG = null;
function ngPad(s, x) { if (!NG_PADG) return ngPadExact(s, x); const i = Math.round((x + NG.C) * 2), j = Math.round((s + NG.C) * 2), n = NG.C * 4 + 1; if (i < 0 || j < 0 || i >= n || j >= n) return null; return NG_PADG[j * n + i]; }
// the land itself, before the way up is cut into it: the Narog and its far banks; the spire's rock rising north, falling to the river south and east;
// the great sunlit cliff to the west and the mountain round the cave. [height, kind, on the spire]
function ngNatural(s, x) {
  const ss = ngSS, n = Math.sin(s * .07) * Math.cos(x * .06) * .9 + Math.sin(s * .19 + x * .13) * .35, rS = ngRiver(x), rE = ngEast(s);
  const north = s - (rS + NG.RW), south = (rS - NG.RW) - s, west = (rE - NG.EW) - x, east = x - (rE + NG.EW);
  if (north < 0 && south < 0 && x < rE + NG.EW || west < 0 && east < 0 && s > rS - NG.RW) return [NG.BED, 'w', false];
  if (south >= 0 || east >= 0) {   // the far banks: meadow, the road along the south bank to the bridge, the valley's wooded sides rising beyond to the east
    const e = south >= 0 ? south : east; let y = (south >= 0 ? NG.BANK : 1) + n * .5 + (south >= 0 ? 7 * ss(-84, -100, s) : 0) + (east >= 0 ? 14 * ss(74, 100, x) * (.75 + .25 * Math.sin(s * .05)) : 0), k = 'g';
    if (ngSeg(s, x, NG.START, [-70, 24]) < 2.6 || ngSeg(s, x, [-70, 24], [-66, NG.BR[2]]) < 2.6) k = 'r';
    if (south >= 0 && Math.abs(x - NG.BR[2]) < 3.6 && s > -72) { y = Math.max(y, NG.BANK + (NG.BR[4] - .05 - NG.BANK) * ss(-72, -61, s)) - (s > NG.BR[0] - .3 ? .6 : 0); k = 'r'; }   // (up to the bridge's foot; under its deck a little lower, or the two flicker through each other)
    { const w_ = south >= 0 ? 1.2 : 3.5; if (e < w_) { y = lerp(NG.BED, y, ss(0, w_, e)); k = 'c'; } }   /* (the east bank slopes down to the water) */
    return [y, k, false];
  }
  if (s > NG.CAVE[0] - 1 && s < NG.CAVE[1] && Math.abs(x) < NG.CAVE[2] + 2) return [NG.TIERS[0][2], 'c', false];   // (the cave mouth's floor, level with tier 1, under its walls)
  let y = Math.min(105, 12 + .55 * (s + 12)) + n * 1.5;   // (the spire's rock rising north with the way up)
  y = lerp(y, 4 + n, ss(30, 46, x)); y = Math.min(y, lerp(30, 1 + n, ss(-14, -30, s)));   // (falling away to the river on the east and the south)
  { const cb = Math.abs(x) < NG.CAVE[2] ? NG.DOORS[0] + 3 : NG.CAVE[0] + 2; y = Math.max(y, 110 * ss(-44, -58, x) + n * 3, 95 * ss(cb, cb + 5, s) + n * 3); }   // (the great west cliff; the mountain round the cave and over the doors)
  const e = Math.min(north, west); if (e < 1.2) y = lerp(NG.BED, y, ss(0, 1.2, e));
  return [y, 'c', true];
}
// the ground as laid (read from the level's grid once nargoLayout has made it)
let NG_HS = null;
function nargoGround(s, x) { if (!NG_HS) { const q = ngPadExact(s, x); return q ? [q[0], q[1]] : ngNatural(s, x); } const N = NG.N, C = NG.C, fi = clamp(C - x, 0, N - 1.001), fj = clamp(C - s, 0, N - 1.001), i = fi | 0, j = fj | 0, u = fi - i, v = fj - j, H = NG_HS.hs;
  return [(H[j * N + i] * (1 - u) + H[j * N + i + 1] * u) * (1 - v) + (H[(j + 1) * N + i] * (1 - u) + H[(j + 1) * N + i + 1] * u) * v, NG_HS.g[Math.round(fj) * N + Math.round(fi)]]; }
const ngRiver = x => -48 + 4 * Math.sin(x * .05), ngEast = s => 60 + 5 * Math.sin(s * .03);   // (the Narog's middle: across the level at s, and up the east side at x)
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
  const N = NG.N, C = NG.C, hs = new Float32Array(N * N), g = new Array(N * N), cap = new Float32Array(N * N).fill(1e9), spire = new Uint8Array(N * N);
  { const n = C * 4 + 1; NG_PADG = new Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) NG_PADG[j * n + i] = ngPadExact(j / 2 - C, i / 2 - C); }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const s = C - j, x = C - i, k = j * N + i, q = ngPad(s, x); if (q) { hs[k] = q[0]; g[k] = q[1]; cap[k] = q[0] - (q[2] === 'yard' ? .25 : 2.7); }   /* (beside the lawn the rock stays level with it: no hollows to fall into) */ else { const [y, kd, sp] = ngNatural(s, x); hs[k] = y; g[k] = kd; spire[k] = sp ? 1 : 0; } }
  // the rock never stands over the way up beside it: it falls away from every court, wall-walk and stair (their walls and the boulders hide where), rising
  // again steeply away from them, so the walls stand clear and the ledges between hold trees
  { const o = 2.5, dg = 3.54; for (let pass = 0; pass < 2; pass++) for (let jj = 0; jj < N; jj++) for (let ii = 0; ii < N; ii++) { const j = pass ? N - 1 - jj : jj, i = pass ? N - 1 - ii : ii, k = j * N + i; let v = cap[k];
      for (const [dj, di, w] of pass ? [[1, 0, o], [0, 1, o], [1, 1, dg], [1, -1, dg]] : [[-1, 0, o], [0, -1, o], [-1, -1, dg], [-1, 1, dg]]) { const j2 = j + dj, i2 = i + di; if (j2 < 0 || i2 < 0 || j2 >= N || i2 >= N) continue; v = Math.min(v, cap[j2 * N + i2] + w); } cap[k] = v; } }
  for (let k = 0; k < N * N; k++) if (spire[k] && hs[k] > cap[k]) hs[k] = Math.max(cap[k], NG.BED);
  NG_HS = { hs, g };
  // the three courts, with Nargothrond's own foes and champion (BELV), each coming in on its own terrace
  const w = c.waves, last = w[w.length - 1];
  const P = (q, r, i, breach, o = {}) => ({ s: q[0], x: q[1], y: q[2], r, waves: w[i], title: c.name + ': THEY COME!', names: null, boss: false, last: false, breach, bossTo: [breach[0] - 4, breach[1]], bossHp: 900, noAdds: true, ...o });
  const plazas = [
    P(NG.YARD, 11, 0, [-4, 20]),
    P(NG.P2, 10, 1, [14, -26]),
    P(NG.P3, NG.P3[3], 2, [64, 0], { waves: [...last, c.boss], title: c.bossT, names: [...last.map(() => 'MORE ARE COMING!'), c.bossT], boss: true, last: true, bossTo: [56, 0] }),
  ];
  // the way through, a point every .4 m [s, x, y, half width] (close, so &autofight=1 follows the curving stairs, not cutting across them; for the QA scan, &qa=1, and &autofight=1's walk from court to court):
  // over the bridge, through the gate, across the courtyard, up the west wall-walk to the round court, along the high path to the east stair and up it,
  // across tier 1 to the broad stair, along tier 2 to the east side stair, up it to the doors court
  const W_ = id => NG_RIB.find(q => q.id === id).pts.filter((p, i, a) => i % 4 === 0 || i === a.length - 1).map(p => [p[0], p[1]]), E_ = W_('east'), way = [NG.START, [-70, 24], [-64, NG.BR[2]], [NG.BR[0] + 1, NG.BR[2]], [NG.BR[1], NG.BR[2]], [-26, 14], [-22.6, 13.4], [-22.8, 8],
    ...W_('west'), [4, -19], [8, -16], ...W_('high'), ...E_.slice(E_.findIndex(p => p[0] > 15)), [36, 18], [32, 6], ...W_('mid'), [41.5, 8], [42.5, 15], ...W_('sideE'), NG.P3, [64, 0]], path = [];
  for (let i = 0; i + 1 < way.length; i++) { const [s0, x0] = way[i], [s1, x1] = way[i + 1], m = Math.max(1, Math.ceil(Math.hypot(s1 - s0, x1 - x0) / .4)); for (let k = 0; k < m; k++) { const s = lerp(s0, s1, k / m), x = lerp(x0, x1, k / m), [y, kd] = nargoGround(s, x), onBr = s >= NG.BR[0] && s <= NG.BR[1] && Math.abs(x - NG.BR[2]) < NG.BR[3]; path.push([s, x, onBr ? NG.BR[4] : y, kd === 's' || kd === 'w' ? 1.4 : 3]); } }
  for (const p of plazas) p.pi = path.reduce((b, q, i) => Math.hypot(q[0] - p.s, q[1] - p.x) + Math.abs(q[2] - p.y) * 3 < Math.hypot(path[b][0] - p.s, path[b][1] - p.x) + Math.abs(path[b][2] - p.y) * 3 ? i : b, 0);
  return { camWalls: true, camBlocks: true, field: [-100, 100, -100, 100], start: NG.START, terrain: { w: N, h: N, hs, cx: C, cy: C, sea: -99, g }, layout: { blocks: [], plazas, path, bel: c, nargo: true } };
}
// --- Nargothrond's own pictures, painted soft like the painting: cream ashlar, pale weathered rock, moss
function ngTextures() {
  if (TX.ngRock) return;
  TX.ngStone = hdTex(256, 256, g => {
    g.fillStyle = '#a49a82'; g.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 4; r++) for (const [x0, bw] of rowOf(256, 3, .5)) { const y = r * 64, b = sr() * 20 - 10 | 0;
      for (const ox of [0, -256]) { const x = x0 + ox, gr = g.createLinearGradient(0, y, 0, y + 64); gr.addColorStop(0, `rgb(${228 + b},${216 + b},${188 + b})`); gr.addColorStop(1, `rgb(${198 + b},${184 + b},${152 + b})`); g.fillStyle = gr; g.fillRect(x + 2, y + 2, bw - 3, 61);
        g.fillStyle = 'rgba(255,250,228,.4)'; g.fillRect(x + 2, y + 2, bw - 3, 2); g.fillStyle = 'rgba(110,86,50,.3)'; g.fillRect(x + 2, y + 61, bw - 3, 2); } }
    for (let i = 0; i < 50; i++) { const x = sr() * 256, y = sr() * 256, r = 6 + sr() * 18, rot = sr() * 3; g.fillStyle = sr() < .5 ? 'rgba(150,120,70,.1)' : 'rgba(255,245,210,.1)'; for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { g.beginPath(); g.ellipse(x + ox, y + oy, r, r * .7, rot, 0, TAU); g.fill(); } }
    grit(g, 256, 256, 2500, .05); });
  // the rock: weathered limestone, soft blotches every way, faint level bedding, short cracks at all angles (never streaks down it), cool and pale:
  // the sun gives it its warmth. The moss in three greens
  TX.ngRock = nkRockTex('#d8ccb0', '#b3a68a', '#8a8270');
  TX.ngMoss = nkMossTex('#7a9a48', '#5e7a44', '#3e5a34');
  // the carved doors (after Stefan's concept/nargothrond-doors.png): two leaves of dark oak, sunk panels carved with knotwork, the top ones round-headed,
  // iron rings and studs. Laid on an opening from its foot (bottom) to its head (top), across its width
  const PI_ = Math.PI, knot = (g, cx, cy, a, b) => { g.beginPath(); for (let t = 0; t <= 200; t++) { const u = t / 200 * TAU, x = cx + a * Math.sin(2 * u), y = cy + b * Math.sin(3 * u + .5); t ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); };
  const head = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + r); g.arc(x + w / 2, y + r, w / 2, PI_, 0); g.lineTo(x + w, y + h); g.closePath(); g.fill(); };   // (a round-headed panel, r: where its head springs)
  TX.ngDoor = hdTex(256, 512, g => {
    g.fillStyle = '#4a2c16'; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 80; i++) { g.fillStyle = sr() < .5 ? 'rgba(28,14,4,.3)' : 'rgba(128,84,46,.22)'; g.fillRect(sr() * 256, 0, 1 + sr() * 3, 512); }   // (the grain)
    g.fillStyle = 'rgba(16,8,2,.7)'; g.fillRect(124, 0, 8, 512);   // (the meeting of the leaves)
    for (const x0 of [14, 140]) {
      const pan = (y, h, round) => { const w = 102, r = round ? w / 2 : 0, f = (dx, dy, c) => { g.fillStyle = c; round ? head(g, x0 + dx, y + dy, w, h, r) : g.fillRect(x0 + dx, y + dy, w, h); };
        f(3, 4, 'rgba(18,8,2,.6)'); f(-2, -2, 'rgba(160,108,60,.45)'); f(0, 0, '#58361c');
        g.lineWidth = 4; g.strokeStyle = 'rgba(22,10,2,.65)'; knot(g, x0 + w / 2 + 2, y + h * (round ? .58 : .5) + 2, w * .34, h * (round ? .3 : .36)); g.lineWidth = 2.5; g.strokeStyle = 'rgba(190,134,78,.75)'; knot(g, x0 + w / 2, y + h * (round ? .58 : .5), w * .34, h * (round ? .3 : .36)); };
      pan(40, 150, true); pan(214, 150, false); pan(388, 104, false);
      for (let y = 30; y < 500; y += 46) for (const dx of [-6, 108]) { g.fillStyle = '#1e1a16'; g.beginPath(); g.arc(x0 + dx, y, 3.2, 0, TAU); g.fill(); g.fillStyle = 'rgba(200,190,170,.5)'; g.fillRect(x0 + dx - 1.5, y - 2, 1.5, 1.5); } }   // (iron studs down the stiles)
    for (const x of [108, 148]) { g.lineWidth = 5; g.strokeStyle = '#201a14'; g.beginPath(); g.arc(x, 300, 14, 0, TAU); g.stroke(); g.lineWidth = 2; g.strokeStyle = 'rgba(210,200,180,.5)'; g.beginPath(); g.arc(x - 1, 298, 14, PI_ * 1.1, PI_ * 1.6); g.stroke(); }   // (the rings)
    g.fillStyle = 'rgba(16,8,2,.55)'; g.fillRect(0, 0, 256, 8); g.fillRect(0, 0, 8, 512); g.fillRect(248, 0, 8, 512);
    grit(g, 256, 512, 3000, .05); });
  // the rose window over the doors: amber glass in twelve petals of stone tracery, blue panes round its rim, lit from within
  TX.ngRose = hdTex(256, 256, g => {
    const c = 128; g.fillStyle = '#b89a6a'; g.fillRect(0, 0, 256, 256); const gl = g.createRadialGradient(c, c, 6, c, c, 120); gl.addColorStop(0, '#fff4c0'); gl.addColorStop(.45, '#f4b850'); gl.addColorStop(1, '#a85c18'); g.fillStyle = gl; g.beginPath(); g.arc(c, c, 120, 0, TAU); g.fill();
    for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; g.fillStyle = k % 2 ? '#3a5ab8' : '#5a3a9a'; g.beginPath(); g.arc(c + Math.cos(a) * 106, c + Math.sin(a) * 106, 8, 0, TAU); g.fill(); }
    g.strokeStyle = '#d8c49a'; g.lineWidth = 6; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; g.beginPath(); g.ellipse(c + Math.cos(a) * 60, c + Math.sin(a) * 60, 40, 15, a, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(c + Math.cos(a + PI_ / 12) * 30, c + Math.sin(a + PI_ / 12) * 30); g.lineTo(c + Math.cos(a + PI_ / 12) * 116, c + Math.sin(a + PI_ / 12) * 116); g.stroke(); }
    for (const r of [30, 96, 121]) { g.lineWidth = r > 100 ? 10 : 7; g.beginPath(); g.arc(c, c, r, 0, TAU); g.stroke(); }
    g.fillStyle = '#ffe8a0'; g.beginPath(); g.arc(c, c, 24, 0, TAU); g.fill(); });
  // a tall window of two lancets under a quatrefoil, the glass warm with the light of the halls within
  TX.ngWin = hdTex(128, 512, g => {
    g.fillStyle = '#4e3e28'; g.fillRect(0, 0, 128, 512);
    const glass = (x, y, w, h) => { const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#ffd27a'); gr.addColorStop(1, '#a05a1c'); g.fillStyle = gr; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w * .6); g.quadraticCurveTo(x, y + w * .1, x + w / 2, y); g.quadraticCurveTo(x + w, y + w * .1, x + w, y + w * .6); g.lineTo(x + w, y + h); g.closePath(); g.fill();
      g.save(); g.clip(); g.strokeStyle = 'rgba(50,30,12,.65)'; g.lineWidth = 1.5; for (let k = -h; k < h; k += 14) { g.beginPath(); g.moveTo(x, y + k); g.lineTo(x + w, y + k + w); g.stroke(); g.beginPath(); g.moveTo(x + w, y + k); g.lineTo(x, y + k + w); g.stroke(); } g.restore(); };
    glass(16, 190, 42, 300); glass(70, 190, 42, 300);
    g.fillStyle = '#ffcc70'; for (const [dx, dy] of [[0, -22], [0, 22], [-22, 0], [22, 0]]) { g.beginPath(); g.arc(64 + dx, 110 + dy, 19, 0, TAU); g.fill(); } g.fillStyle = '#ffe6a8'; g.beginPath(); g.arc(64, 110, 14, 0, TAU); g.fill();
    grit(g, 128, 512, 1200, .05); });
  // the Narog's pictures: ripples (soft streaks drawn out along the flow, tiling every way), a puff of foam, the white water of a fall
  TX.ngRipple = hdTex(128, 128, g => { g.fillStyle = '#808080'; g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 140; i++) { const x = sr() * 128, y = sr() * 128, rx = 6 + sr() * 22, ry = 2 + sr() * 5, v = sr() < .5 ? 'rgba(255,255,255,' : 'rgba(0,0,0,', a = .06 + sr() * .1;
      for (const ox of [-128, 0, 128]) for (const oy of [-128, 0, 128]) { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rx); gr.addColorStop(0, v + a + ')'); gr.addColorStop(1, v + '0)'); g.fillStyle = gr; g.save(); g.translate(x + ox, y + oy); g.scale(1, ry / rx); g.translate(-x - ox, -y - oy); g.beginPath(); g.arc(x + ox, y + oy, rx, 0, TAU); g.fill(); g.restore(); } } });
  TX.ngFoam = hdTex(128, 128, g => { g.clearRect(0, 0, 128, 128); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 58); gr.addColorStop(0, 'rgba(255,255,255,.45)'); gr.addColorStop(.6, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(64, 64, 58, 0, TAU); g.fill();
    for (let i = 0; i < 140; i++) { const a = sr() * TAU, d = Math.sqrt(sr()) * 52, r = 1 + sr() * 3.2 * (1 - d / 64); g.fillStyle = 'rgba(255,255,255,' + (.18 + .3 * (1 - d / 54)).toFixed(2) + ')'; g.beginPath(); g.arc(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, r, 0, TAU); g.fill(); } });   /* (a soft patch of it, flecked with bubbles) */
  TX.ngFoamRing = hdTex(256, 256, g => { g.clearRect(0, 0, 256, 256); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 126); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.35, 'rgba(255,255,255,.75)'); gr.addColorStop(.7, 'rgba(240,252,255,.3)'); gr.addColorStop(1, 'rgba(240,252,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.lineCap = 'round'; for (let i = 0; i < 240; i++) { const r = 24 + Math.pow(sr(), .7) * 98, a = sr() * TAU, l = .08 + sr() * .4; g.strokeStyle = 'rgba(255,255,255,' + (.25 + .5 * (1 - r / 126)).toFixed(2) + ')'; g.lineWidth = 1.5 + sr() * 4 * (1 - r / 130); g.beginPath(); g.arc(128, 128, r, a, a + l); g.stroke(); } });   /* (rings of white water spreading out, breaking up as they go) */
  TX.ngFall = hdTex(128, 256, g => { const gr = g.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, 'rgba(190,232,240,0)'); gr.addColorStop(.16, 'rgba(214,242,246,.72)'); gr.addColorStop(.84, 'rgba(214,242,246,.72)'); gr.addColorStop(1, 'rgba(190,232,240,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
    g.filter = 'blur(1.4px)'; for (let i = 0; i < 110; i++) { const x = 6 + sr() * 116, w = 1.5 + sr() * 4.5, y = sr() * 256, h = 50 + sr() * 170, c = sr() < .65 ? 'rgba(255,255,255,' : 'rgba(120,190,210,', a = (.35 + sr() * .45).toFixed(2), e = Math.min(1, Math.min(x, 128 - x) / 22);
      for (const oy of [-256, 0]) { const lg = g.createLinearGradient(0, y + oy, 0, y + oy + h); lg.addColorStop(0, c + '0)'); lg.addColorStop(.5, c + (a * e).toFixed(2) + ')'); lg.addColorStop(1, c + '0)'); g.fillStyle = lg; g.fillRect(x, y + oy, w, h); } }
    g.filter = 'none'; });   /* (soft streaks of white and blue running down it, faded at its sides) */
  // the back of a blind arch: shadow deepening up into its head
  TX.ngNiche = hdTex(64, 128, g => { const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#2a2216'); gr.addColorStop(1, '#6a583a'); g.fillStyle = gr; g.fillRect(0, 0, 64, 128); const sd = g.createLinearGradient(0, 0, 64, 0); sd.addColorStop(0, 'rgba(20,14,6,.45)'); sd.addColorStop(.3, 'rgba(20,14,6,0)'); sd.addColorStop(.7, 'rgba(20,14,6,0)'); sd.addColorStop(1, 'rgba(20,14,6,.45)'); g.fillStyle = sd; g.fillRect(0, 0, 64, 128); grit(g, 64, 128, 400, .06); });
}
// a pine of drooping tiers, as the painting has them on the high west rocks: darker inside and lighter at the tips (one unit tall, its foot at 0),
// coloured by its vertices, tinted per tree. (The round broadleaf trees are the nature kit's: nkTrees)
function ngPineGeo(tiers, seg) {
  const gs = [], cA = new THREE.Color(0x1c3a30), cB = new THREE.Color(0x4f7d52), cT = new THREE.Color(0x5a3c22);
  const paint = (g, f) => { const p = g.attributes.position, col = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) f(p, i, col); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g; };
  if (tiers > 2) gs.push(paint(new THREE.CylinderGeometry(.03, .045, .22, 5, 1, true).translate(0, .11, 0).toNonIndexed(), (p, i, col) => cT.toArray(col, i * 3)));
  // each tier a soft, rounded skirt of boughs: bulging out (not a straight cone), lobed round its rim where the boughs end, the ends drooping,
  // and shaded as one round mass (its normals lean out from the tree's middle), so no flat facet or hard edge shows
  const rings = seg > 8 ? 4 : 2, nr = seg > 8 ? Math.max(14, seg + 5) : seg;
  for (let t = 0; t < tiers; t++) { const r = .3 * (1 - t / (tiers + .6)), h = .46 - t * .05, y0 = .14 + t * (.78 / tiers), pos = [], idx = [], nor = [], cy = y0 + h * .35;
    for (let j = 0; j <= rings; j++) { const v = j / rings; for (let i = 0; i <= nr; i++) { const a = i / nr * TAU, k = 1 + .13 * Math.sin(a * 6 + t * 1.7) + .06 * Math.sin(a * 13 + t * 3.1), rr = r * k * Math.pow(1 - v, .8) * (1 + .12 * Math.sin(v * Math.PI)), y = y0 + h * v - (1 - v) * (1 - v) * .07 * k;   /* (the profile bows out; the rim droops) */
      pos.push(Math.cos(a) * rr, y, Math.sin(a) * rr); _a.set(Math.cos(a) * (rr + .02), (y - cy) * 1.2 + .12, Math.sin(a) * (rr + .02)).normalize(); nor.push(_a.x, _a.y, _a.z); } }
    for (let j = 0; j < rings; j++) for (let i = 0; i < nr; i++) { const a = j * (nr + 1) + i, b = a + nr + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    gs.push(paint(g.toNonIndexed(), (p, i, col) => { const u = clamp((p.getY(i) - y0) / h, 0, 1), c = cA.clone().lerp(cB, .25 + .75 * (1 - u) * .9 + t / tiers * .2); c.toArray(col, i * 3); })); }
  return mergeGeos(gs);
}
// --- dressing it, as in the painting: carved honey stone, rounded rock with moss on every flat top, round-crowned trees on the ledges and pines on the
//     high west rocks, ivy hanging off the terraces, the Narog foaming round the bridge, a fall with its mist, lanterns, the wooded valley beyond
function buildNargothrond(L, TH) {
  const Y = L.layout, T_ = L.terrain, first = scene.children.length, at = (s, x) => terrainAt(s, x, true), B = Y.blocks, PI = Math.PI, sky = TH.env, W = T_.w, C = T_.cx;
  const GB = gfxGroundBreak(T_, { soft: ["g"], way: ["r", "p", "s"], bank: y => y > NG.WATER - 1.5 && y < NG.WATER + 1.6 });   // (the meadow and the banks a little uneven, never where you walk: src/60-graphics.js)
  const NGT = TH.ng = { ivy: null, falls: null, river: null, sprays: [], mists: [], wet: [] };   /* (wet: pillars standing in the river, for their foam) */
  ngTextures();
  // the looks: honey stone in three tones (sunlit trim, the main stone, the undersides), the pale rock, the moss, the facade in the cave's shade
  const ST = (c, o = {}) => surf(TX.ngStone, { sky, color: c, rough: .8, bump: .6, env: .08, tri: 3.2, ...o });
  const stone = ST(0xffffff), stoneHi = ST(0xfff6e4, { bump: .4 }), stoneLo = ST(0xe0d0b0), shadeSt = ST(0xd0c6aa);
  const rockM = nkRockMat(TX.ngRock, TX.ngMoss, { size: 14, mossSize: 7 }), rockArch = nkRockMat(TX.ngRock, TX.ngMoss, { size: 14, mossSize: 7, vc: false });   /* (the rock, moss growing over its tops; the cave's arch has no corner colours) */
  const dark = lam(0x1a160e), lampM = lam(0xffe0a0, { emissive: 0xd09040 }), rockIn = nkRockMat(TX.ngRock, TX.ngMoss, { size: 14, color: 0x9c8e76, moss: .3, vc: false });   /* (rockIn: the cave's rock, inside its mouth) */
  // what fills an arch: a niche's shadow; the carved doors; a tall window lit from within; the rose window
  const pic = (map, o = {}) => ps1(new THREE.MeshLambertMaterial({ map, ...o })), bay = pic(TX.ngNiche), doorM = pic(TX.ngDoor, { color: 0xf0e0d0 }), winM = pic(TX.ngWin, { emissive: 0xffffff, emissiveMap: TX.ngWin, emissiveIntensity: .45 }), roseM = pic(TX.ngRose, { emissive: 0xffffff, emissiveMap: TX.ngRose, emissiveIntensity: .32 });
  const ivy = [], merl = [], balu = [], mossRuns = [], mossMounds = [], wallFeet = [];   // (where ivy hangs: [s, x, top, length, facing, width]; the merlons [s, x, y, facing, size] and balusters [s, x, y], each drawn as one batch; moss along the walls' tops and in cushions at their feet, bushes at their feet)
  // (the trees are Nargothrond's own, round and lush as in the painting: UT2004's sparse ones are never used here)
  // --- the ground: moss on the level tops, the pale rock where it's steep (slopeGround), lawn in the courtyard, the west cliff warmer in the low sun
  { let vi = 0; const gm_ = groundMesh(T_, TX.ngMoss, (k) => { const x = C - vi % W; vi++;
      if (k === 'w') return [.35, .45, .42]; /* (the road's ground as the meadow's: its paving is laid over it, below) */ if (k === 'p' || k === 's') return [1.2, 1.1, .95]; if (k === 'l') return [1.05, 1.22, .86];
      const warm = clamp((-40 - x) / 14, 0, 1); return k === "g" ? (x > 60 ? [.62, .76, .68] : [.9, .96, .86]) : [1 + .12 * warm, 1 + .04 * warm, .95]; }, 6, t => slopeGround(t, TX.ngRock, 1 / 12)); gfxGroundTint(gm_, T_, GB); }
  // --- the paving, laid in courses that follow each way and court, never square by square: ribbons along the ways (the flags running along them),
  //     rings round the round court and across each tier following its curve, paths over the courtyard's lawn; mossy where it meets the grass
  const paveM = (() => { const m = surf(TX.hdPlate || TX.ngStone, { sky, color: 0xe4dccc, rough: .8, bump: 1.2, env: .1, vc: true, side: THREE.DoubleSide, flags: true }); m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -4; return m; })();   /* (drawn in front of the ground under it, so the two never flicker) */
  const mossyC = new THREE.Color(0x9ab070), paleC = new THREE.Color(0xffffff);
  const paveGrid = V => { const pos = [], uv = [], col = [], idx = [], id = V.map(r => r ? r.map(() => -1) : null); let n = 0;   // (V[row][col] = [s, x, y, u, v, mossiness] or a null row)
    V.forEach((r, i) => r && r.forEach((p, j) => { const q = tw(p[0], p[1], p[2]); pos.push(q.x, q.y, q.z); uv.push(p[3], p[4]); const c = paleC.clone().lerp(mossyC, p[5]); col.push(c.r, c.g, c.b); id[i][j] = n++; }));
    for (let i = 0; i + 1 < V.length; i++) { if (!V[i] || !V[i + 1]) continue; for (let j = 0; j + 1 < V[i].length; j++) { const a = id[i][j], b = id[i][j + 1], c = id[i + 1][j], d = id[i + 1][j + 1]; idx.push(a, c, b, b, c, d); } }
    if (!idx.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, paveM); m.receiveShadow = true; scene.add(m); };
  // a paved path along a curve through [s, x], hw its half width, yAt its height; edge: how mossy its edges are
  const paveStrip = (pts, hw, yAt, edge = .7) => { const crv = new THREE.CatmullRomCurve3(pts.map(([s, x]) => new V3(s, 0, x))), len = crv.getLength(), n = Math.max(2, Math.ceil(len / .5)), A = Math.max(4, Math.round(hw * 2)), V = [];
    for (let i = 0; i <= n; i++) { const p = crv.getPointAt(i / n), t = crv.getTangentAt(i / n), row = []; for (let a = 0; a <= A; a++) { const w = (a / A - .5) * 2 * hw, s = p.x - t.z * w, x = p.z + t.x * w; row.push([s, x, yAt(s, x) + .06, (w + hw) / 2.2, i / n * len / 2.2, ngSS(.55, 1, Math.abs(w) / hw) * edge]); } V.push(row); } paveGrid(V); };
  // a court shaped as a rounded oval (centre, height, half depth, half width, squareness), its courses in rings following its edge
  const paveOval = (cs, cx, y, a, b, p, r0 = 0, edge = 0) => { const NR = Math.ceil(Math.max(a, b) * (1 - r0) / .7), NA = Math.ceil(2 * PI * Math.max(a, b) / .8), V = [], m = (a + b) / 2;
    for (let i = 0; i <= NR; i++) { const rho = lerp(Math.max(r0, .002), 1, i / NR) * .995, row = []; for (let j = 0; j <= NA; j++) { const t = j / NA * 2 * PI, c = Math.cos(t), sn = Math.sin(t), ce = Math.sign(c) * Math.pow(Math.abs(c), 2 / p), se = Math.sign(sn) * Math.pow(Math.abs(sn), 2 / p);
      row.push([cs + a * rho * ce, cx + b * rho * se, y + .06, t * rho * m / 2.2, rho * m / 2.2, edge * ngSS(.8, 1, rho)]); } V.push(row); } paveGrid(V); };
  // the ways (their ramps: the flights get steps, below), the courts and the tiers
  for (const R_ of NG_RIB) { const P_ = R_.pts, A = Math.max(4, Math.round(R_.hw * 2)), V = [];
    for (let i = 0; i < P_.length; i++) { const [s, x, y, l, st] = P_[i], nb = P_[Math.min(i + 1, P_.length - 1)], pb = P_[Math.max(i - 1, 0)], ds = nb[0] - pb[0], dx = nb[1] - pb[1], L_ = Math.hypot(ds, dx) || 1, ns = -dx / L_, nx = ds / L_;
      if (st > .2) { V.push(null); continue; } const row = []; for (let a = 0; a <= A; a++) { const w = (a / A - .5) * 2 * (R_.hw - .05); row.push([s + ns * w, x + nx * w, y, (w + R_.hw) / 2.2, l / 2.2, ngSS(.75, 1, Math.abs(w) / R_.hw) * .35]); } V.push(row); }
    paveGrid(V); }
  paveOval(NG.P2[0], NG.P2[1], NG.P2[2], NG.P2[3], NG.P2[3], 2);
  for (const T of NG.TIERS) paveOval(T[0], T[1], T[2], T[3], T[4], T[5]);
  // the courtyard: lawn, with paths curving from the gate to the two stairs' feet and to the fountain, a ring round it, a path on to the north wall
  const yardPaths = [[[[-24.5, 14], [-23, 10], [-21.9, 6.6], [-21.4, 4.6]], 1.5], [[[-24.5, 14], [-22, 19.5], [-19, 23.6], [-16, 26]], 1.5], [[[-24.5, 14], [-20.5, 13.2], [-16.4, 12.4]], 1.4], [[[-7.7, 12], [-2.5, 12.3], [2.4, 12]], 1.3]];
  const yardPaved = (s, x, m) => Math.hypot(s - NG.YARD[0], x - NG.YARD[1]) < 4.3 + m || yardPaths.some(([P, hw]) => P.some((a, i) => i && ngSeg(s, x, P[i - 1], a) < hw + m));   // (on a path or the fountain's ring, or within m of one)
  { const yy = () => NG.YARD[2]; for (const [P, hw] of yardPaths) paveStrip(P, hw, yy);
    paveOval(NG.YARD[0], NG.YARD[1], NG.YARD[2], 4.3, 4.3, 2, .55, .6); }
  // the bridge's deck and the way through the gatehouse
  paveStrip([[NG.BR[0] - .4, NG.BR[2]], [NG.BR[1], NG.BR[2]], [NG.GATE[0], NG.BR[2]], [NG.GATE[1] - .2, NG.BR[2]]], NG.BR[3] - .05, (s, x) => s <= NG.BR[1] ? NG.BR[4] : ngPad(s, x) ? ngPad(s, x)[0] : NG.BR[4], 0);
  // the road along the bank to the bridge: a paved ribbon following its curve (not the ground's squares), its flags running along it
  { const crv = new THREE.CatmullRomCurve3([NG.START, [-75, 37], [-70, 24], [-67, 16.5], [-64, NG.BR[2]], [NG.BR[0] - .6, NG.BR[2]]].map(([s, x]) => new V3(s, 0, x))), len = crv.getLength(), n = Math.ceil(len / .4), hw = 2.5, A = 12, pos = [], uv = [], idx = [];
    for (let i = 0; i <= n; i++) { const u = i / n, p = crv.getPointAt(u), t = crv.getTangentAt(u); const hw_ = hw + 1.3 * ngSS(len - 15, len - 5, u * len); for (let a = 0; a <= A; a++) { const w = (a / A - .5) * 2 * hw_, s = p.x - t.z * w, x = p.z + t.x * w, q = tw(s, x, Math.max(at(s, x), at(s + .3, x), at(s - .3, x), at(s, x + .3), at(s, x - .3), at(p.x, p.z) - .3) + .1); pos.push(q.x, q.y, q.z); uv.push((w + hw_) / 3, u * len / 3); } }   /* (wider up the ramp to the bridge, over all of it) */
    for (let i = 0; i < n; i++) for (let a = 0; a < A; a++) { const k = i * (A + 1) + a; idx.push(k, k + A + 1, k + 1, k + 1, k + A + 1, k + A + 2); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const rm = surf(TX.hdPlate || TX.ngStone, { sky, color: 0xe4dccc, rough: .8, bump: 1.2, env: .1, side: THREE.DoubleSide });   /* (no flags: laid in rings they swirl) */ rm.polygonOffset = true; rm.polygonOffsetFactor = -2; rm.polygonOffsetUnits = -4;
    const m = new THREE.Mesh(geo, rm); m.receiveShadow = true; m.userData.keep = true; scene.add(m); }
  // --- beyond the level: the mountain, the gorge and the valley (ngFar), out to the haze; the Narog's water under all of it
  { const co = []; for (let c = 0, st = 4; c < 1000; ) { co.push(c); if (c < 100) c += 4; else { c += st; st = Math.min(48, st * 1.1 + .5); } }
    const cs = [...co.slice(1).map(v => -v).reverse(), ...co], M = cs.length, pos = new Float32Array(M * M * 3), col = new Float32Array(M * M * 3), uv = new Float32Array(M * M * 2), idx = [], inF = v => Math.abs(v) <= NG.C;
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const s = cs[j], x = cs[i], k = j * M + i, [y, c] = ngFar(s, x), p = tw(s, x, y); pos.set([p.x, p.y, p.z], k * 3); uv.set([x / 7, s / 7], k * 2); const v = .92 + Math.random() * .16; col.set([c[0] * v, c[1] * v, c[2] * v], k * 3);
      if (i + 1 < M && j + 1 < M && !(inF(cs[i]) && inF(cs[i + 1]) && inF(cs[j]) && inF(cs[j + 1]))) idx.push(k, k + 1, k + M, k + 1, k + M + 1, k + M); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const t = TX.ngMoss.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; const m = new THREE.Mesh(geo, slopeGround(t, TX.ngRock, 1 / 30)); m.receiveShadow = true; m.userData.keep = true; m.userData.gfxGround = "far"; scene.add(m);
    // its woods: dark pines thick on the valley's sides, thinning up the mountain
    const pn = [], upn = []; for (let k = 0, n = 0; k < 60000 && n < 6500; k++) { const far = Math.random() < .6 ? 300 : 700, s = rand(-far, far), x = rand(-far, far); if (Math.max(Math.abs(s), Math.abs(x)) < NG.C + 4) continue; const [y] = ngFar(s, x), [y2] = ngFar(s + 3, x), [y3] = ngFar(s, x + 3); if (y < 0 || Math.abs(y2 - y) + Math.abs(y3 - y) > 4.5 || y > 150 && Math.random() < .8) continue; n++; const q = tw(s, x, y - .5), h = rand(5, 9); pn.push([q.x, q.y, q.z, h * .66, h, h * .66, rand(0, 6)]); }
    instanced(ngPineGeo(2, 6), lam(0xc0d0c4, { vc: true, emissive: 0x06100c }), pn).userData.noCast = true; }   // (two tiers each, far off, beyond any shadow)
  // --- the Narog, Kingdom Hearts-bright: pale turquoise in the shallows deepening to teal in its middle (by how deep its bed is, from the ground itself),
  //     two layers of ripples running downstream, glints of the sun, soft white foam along every bank. One wide sheet under everything, out to the haze
  { const SP_ = 260, NW = 261, dd = new Uint8Array(NW * NW * 4);   /* (how deep the water is over the ground, every 2 m out to SP_ either way) */
    for (let j = 0; j < NW; j++) for (let i = 0; i < NW; i++) { const s = -SP_ + j * 2, x = -SP_ + i * 2, k = (j * NW + i) * 4; dd[k] = clamp((NG.WATER - ngFar(s, x)[0]) / 10, 0, 1) * 255; dd[k + 3] = 255; }
    const dt_ = new THREE.DataTexture(dd, NW, NW, THREE.RGBAFormat); dt_.magFilter = dt_.minFilter = THREE.LinearFilter; dt_.needsUpdate = true;
    const rip = TX.ngRipple.clone(); rip.needsUpdate = true; rip.wrapS = rip.wrapT = THREE.RepeatWrapping;
    const U_ = { uT: { value: 0 }, uDepth: { value: dt_ }, uRip: { value: rip }, uO: { value: new THREE.Vector2(CX + R, CZ) }, uSpan: { value: SP_ }, uSkyW: GFX_WATER.skyW, uSunW: GFX_WATER.sunW, uSunD: GFX_WATER.sunD };   /* (the sky in it: src/60-graphics.js) */
    const mat = new THREE.MeshPhongMaterial({ color: 0xffffff, emissive: 0x0a2826, specular: 0xfff8e8, shininess: 110, transparent: true });
    mat.onBeforeCompile = sh => { ps1Compile(sh); Object.assign(sh.uniforms, U_);
      sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'uniform float uT; uniform sampler2D uDepth; uniform sampler2D uRip; uniform vec2 uO; uniform float uSpan; uniform vec3 uSkyW, uSunW, uSunD; varying vec3 vWP; float nR1, nR2, nR3;\n' + sh.fragmentShader
        .replace('#include <map_fragment>', `
          float sN = vWP.z - uO.y, xN = uO.x - vWP.x, d = texture2D(uDepth, vec2((xN + uSpan) / (2.0 * uSpan), (sN + uSpan) / (2.0 * uSpan))).r * 10.0;
          nR1 = texture2D(uRip, vWP.xz * vec2(.03, .07) + vec2(uT * .045, uT * .012)).r; nR2 = texture2D(uRip, vWP.xz * vec2(.09, .05) + vec2(uT * .07, -uT * .02)).r;
          nR3 = texture2D(uRip, vWP.xz * vec2(.2, .14) + vec2(uT * .15, uT * .05)).r; float brk = texture2D(uRip, vWP.xz * vec2(.38, .15) + vec2(uT * .24, uT * .03)).r;
          vec3 wc = mix(vec3(.42, .86, .8), vec3(.04, .32, .42), smoothstep(.3, 4.5, d)) * (.86 + .3 * (nR1 * .6 + nR2 * .4));
          wc += vec3(.6, 1.0, .95) * (1.0 - smoothstep(.0, .3, abs((nR1 - nR3) * 5.0))) * .3 * (1.0 - smoothstep(.6, 3.0, d));   /* (a net of light on the bed in the shallows) */
          wc += vec3(.85, 1.0, 1.0) * smoothstep(.36, .5, nR1 * nR2) * .22;   /* (bright streaks on the run of it) */
          vec3 vd = normalize(cameraPosition - vWP), rd_ = reflect(-vd, vec3(0.0, 1.0, 0.0)); wc = mix(wc, uSkyW + uSunW * pow(max(dot(rd_, uSunD), 0.0), 10.0), pow(1.0 - clamp(vd.y, 0.0, 1.0), 4.0) * .4);   /* (the sky in it, at a low angle, the sun's glow towards it) */
          wc += vec3(1.0) * smoothstep(.6, .66, nR3) * smoothstep(.54, .6, nR1) * (.5 + .5 * sin(uT * 5.0 + vWP.x * 3.1 + vWP.z * 2.3)) * .6;   /* (sparkles) */
          float e_ = d + (nR2 - .5) * .45, foam = smoothstep(.55, .18, e_) * (.6 + .4 * smoothstep(.45, .6, brk)) + (1.0 - smoothstep(.0, .16, abs(e_ - .95))) * smoothstep(.5, .62, brk) * .55;
          foam = clamp(foam, 0.0, 1.0); wc = mix(wc, vec3(.96, 1.0, 1.0), foam * .85);   /* (white at the edge, and a lacy line of it a little way out) */
          diffuseColor.rgb = wc; diffuseColor.a = mix(.8, .95, smoothstep(.2, 2.0, d)) + foam * .1;`)
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(normal + vec3(nR1 - .5 + (nR3 - .5) * .7, 0.0, nR2 - .5 - (nR3 - .5) * .5) * .6);'); };
    { const f0 = mat.onBeforeCompile; mat.onBeforeCompile = sh => { f0(sh); gfxWaterCompile(sh); }; }   // (the mirror: src/60-graphics.js)
    mat.customProgramCacheKey = () => 'ngriver';
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), mat); m.rotation.x = -PI / 2; tw(0, 0, NG.WATER, m.position); m.userData.keep = true; m.userData.gfxWater = true; scene.add(m); NGT.river = U_.uT; }
  // a wall from (s0, x0) to (s1, x1): its foot y0, height h, thickness th; ops: openings from the ground [along, half width, height, 'point' | 'round'];
  // wins: openings above a sill [along, half width, sill, height, shape]; blind: arches let into its front (the right-hand side going from 0 to 1) [along, half width, height, shape, mat];
  // bands: pale carved courses at these heights; cap: a coping along its top; keys: a leaf-shaped keystone over each pointed arch
  const archPts = (c, w, h, v0, shape) => { const pts = []; if (shape === 'round') { const sp = v0 + Math.max(0, h - w); for (let k = 0; k <= 12; k++) { const a = PI - k / 12 * PI; pts.push([c + Math.cos(a) * w, sp + Math.sin(a) * w]); } }
    else { const sp = v0 + Math.max(0, h - 1.732 * w); for (let k = 0; k <= 6; k++) { const a = PI - k / 6 * (PI / 3); pts.push([c + w + Math.cos(a) * 2 * w, sp + Math.sin(a) * 2 * w]); } for (let k = 1; k <= 6; k++) { const a = PI / 3 - k / 6 * (PI / 3); pts.push([c - w + Math.cos(a) * 2 * w, sp + Math.sin(a) * 2 * w]); } }
    return pts; };
  const orient = (m, s0, x0, s1, x1, y0) => { const A = tw(s0, x0, y0), Bw = tw(s1, x1, y0), dir = Bw.clone().sub(A).normalize(), up = new V3(0, 1, 0), perp = dir.clone().cross(up); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(dir, up, perp)); m.position.copy(A); };
  const KEY = new THREE.OctahedronGeometry(1, 0), child = (m, geo, mat, x, y, z, sx, sy, sz) => { const c = new THREE.Mesh(geo, mat); c.position.set(x, y, z); c.scale.set(sx, sy, sz); m.add(c); return c; };
  // an arch's filling, its picture laid across it from foot to head; and a moulded frame round it, t wide, standing out d from z. In a wall's own terms (along, up, out), its foot at v0
  const archShape = (c, w, oh, shape, v0 = 0) => { const s_ = new THREE.Shape(); s_.moveTo(c - w, v0); for (const [u, v] of archPts(c, w, oh, v0, shape)) s_.lineTo(u, v); s_.lineTo(c + w, v0); return s_; };
  const archFill = (m, c, w, oh, shape, mat, z, v0 = 0) => { const g = new THREE.ShapeGeometry(archShape(c, w, oh, shape, v0)), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - c + w) / (2 * w), (p.getY(i) - v0) / oh); g.translate(0, 0, z); const f = new THREE.Mesh(g, mat); m.add(f); return f; };
  const archRing = (m, c, w, oh, shape, t, d, z, mat = stoneHi, v0 = 0) => { const sp = shape === 'round' ? oh - w : Math.max(0, oh - 1.732 * w), oo = shape === 'round' ? oh + t : sp + 1.732 * (w + t), O = archPts(c, w + t, oo, v0, shape), I = archPts(c, w, oh, v0, shape), s_ = new THREE.Shape();
    s_.moveTo(c - w - t, v0); for (const [u, v] of O) s_.lineTo(u, v); s_.lineTo(c + w + t, v0); s_.lineTo(c + w, v0); for (const [u, v] of [...I].reverse()) s_.lineTo(u, v); s_.lineTo(c - w, v0);
    const r = new THREE.Mesh(new THREE.ExtrudeGeometry(s_, { depth: d, bevelEnabled: false, curveSegments: 4 }).translate(0, 0, z), mat); m.add(r); return r; };
  const wall = (s0, x0, s1, x1, y0, h, th, { ops = [], wins = [], blind = [], mat = stone, solid = true, base = -2, bands = [], cap = false, keys = true, crown = 0, bevel = Math.min(.2, th * .3) } = {}) => {
    const len = Math.hypot(s1 - s0, x1 - x0), sh = new THREE.Shape(); sh.moveTo(0, 0);
    for (const [c, w, oh, shape] of [...ops].sort((a, b) => a[0] - b[0])) { sh.lineTo(c - w, 0); for (const [u, v] of archPts(c, w, oh, 0, shape)) sh.lineTo(u, v); sh.lineTo(c + w, 0); }
    sh.lineTo(len, 0); sh.lineTo(len, h); if (crown) for (let k = 1; k < 16; k++) { const u = len * (1 - k / 16); sh.lineTo(u, h + crown * Math.sin(PI * u / len)); } sh.lineTo(0, h);   /* (crown: its top rising in a curve to its middle) */
    for (const [c, w, v0, oh, shape] of wins) { const p = new THREE.Path(), pts = archPts(c, w, oh, v0, shape); p.moveTo(c - w, v0); for (const [u, v] of pts) p.lineTo(u, v); p.lineTo(c + w, v0); sh.holes.push(p); }
    const geo = new THREE.ExtrudeGeometry(sh, bevel > .02 ? { depth: th - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 6 } : { depth: th, bevelEnabled: false }); geo.translate(0, 0, bevel > .02 ? -th / 2 + bevel : -th / 2);   /* (every edge rounded off) */ const m = new THREE.Mesh(geo, mat); orient(m, s0, x0, s1, x1, y0); scene.add(m);
    blind.forEach(([c, w, oh, shape, bm], bi) => { const z = th / 2 + .03 + bi * .04; archFill(m, c, w, oh, shape, bm || bay, z); if (w > .7) archRing(m, c, w, oh, shape, Math.min(.32, w * .16), .2, z - .03); if (keys && shape !== 'round') child(m, KEY, stoneHi, c, oh + .75, z + .15, .42, .7, .2); });   // (a niche, a door or a window, framed)
    if (keys) { for (const [c, w, oh, shape] of ops) if (shape !== 'round') child(m, KEY, stoneHi, c, oh + .5, th / 2 + .1, .5, .8, .22); for (const [c, w, v0, oh, shape] of wins) if (shape !== 'round') child(m, KEY, stoneHi, c, v0 + oh + .35, th / 2 + .1, .3, .5, .16); }
    for (const v of bands) child(m, GEO_BOX, stoneHi, len / 2, v, 0, len + .1, .32, th + .18);
    if (cap) child(m, GEO_BOX, stoneHi, len / 2, h + .18, 0, len + .2, .36, th + .3);
    if (solid) { const ds = (s1 - s0) / len, dx = (x1 - x0) / len, hs = Math.abs(ds) * .45 + Math.abs(dx) * Math.max(.35, th / 2), hx = Math.abs(dx) * .45 + Math.abs(ds) * Math.max(.35, th / 2);
      for (let u = .45; u < len; u += .8) { if (ops.some(([c, w, oh]) => Math.abs(u - c) < w - .1 && oh > 2.2)) continue; const s = s0 + ds * u, x = x0 + dx * u; B.push([s - hs, s + hs, x - hx, x + hx, y0 + h, 'wall', y0 + base]); } }
    return m; };
  // a gable: a steep triangle of wall from (s0, x0) to (s1, x1), its foot at y0, h high
  const gable = (s0, x0, s1, x1, y0, h, th, mat = stone) => { const len = Math.hypot(s1 - s0, x1 - x0), sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(len, 0); sh.lineTo(len / 2, h); sh.lineTo(0, 0); const geo = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false }); geo.translate(0, 0, -th / 2); const m = new THREE.Mesh(geo, mat); orient(m, s0, x0, s1, x1, y0); scene.add(m);
    for (const sd of [0, 1]) { const e = child(m, GEO_BOX, stoneHi, sd ? len * .75 : len * .25, h / 2, 0, Math.hypot(len / 2, h) + .4, .4, th + .3); e.rotation.z = (sd ? -1 : 1) * Math.atan2(h, len / 2); } return m; };
  // a block with its edges rounded off (about .15-.3 m, less on small ones), w across x, d along s, its foot at y
  const RBG = new Map(), rbGeo = (w, h, d) => { const k = [w, h, d].map(v => v.toFixed(2)).join(); if (RBG.has(k)) return RBG.get(k); const r = Math.min(.28, Math.min(w, h, d) * .22), q = r * .4, sh = new THREE.Shape(), hw = Math.max(.005, w / 2 - r - q), hh = Math.max(.005, h / 2 - r - q), w2 = hw + q, h2 = hh + q;   /* (a rounded outline, grown by a rounded bevel all round) */
    sh.moveTo(-hw, -h2); sh.lineTo(hw, -h2); sh.absarc(hw, -hh, q, -PI / 2, 0); sh.lineTo(w2, hh); sh.absarc(hw, hh, q, 0, PI / 2); sh.lineTo(-hw, h2); sh.absarc(-hw, hh, q, PI / 2, PI); sh.lineTo(-w2, -hh); sh.absarc(-hw, -hh, q, PI, PI * 1.5);
    const g = new THREE.ExtrudeGeometry(sh, { depth: Math.max(.01, d - 2 * r), bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 2, curveSegments: 3 }); g.translate(0, 0, -(d - 2 * r) / 2); RBG.set(k, g); return g; };
  const box = (s, x, y, w, h, d, mat = stone, a = 0) => { const q = tw(s, x, y); const m = part(rbGeo(w, h, d), mat, scene, q.x, q.y + h / 2, q.z); m.rotation.y = a; return m; };   // (w across x, d along s, its foot at y)
  const cyl = (s, x, y, r0, r1, h, mat = stone, n = 16) => { const q = tw(s, x, y); return part(new THREE.CylinderGeometry(r0, r1, h, n), mat, scene, q.x, q.y + h / 2, q.z); };
  // a cap: a short cone with a ball for its finial (never a pyramid)
  const cone = (s, x, y, r, h, mat = stone, n = 16) => { const q = tw(s, x, y), m = part(new THREE.ConeGeometry(r, h, Math.max(n, 12)), mat, scene, q.x, q.y + h / 2, q.z); part(new THREE.SphereGeometry(Math.max(.1, r * .14), 8, 6), stoneHi, scene, q.x, q.y + h + r * .08, q.z); return m; };
  const dome = (s, x, y, r, mat = stone) => { const q = tw(s, x, y); return part(new THREE.SphereGeometry(r, 16, 8, 0, 2 * PI, 0, PI / 2), mat, scene, q.x, q.y, q.z); };
  const glow = (s, x, y, col, sz, op) => { const g = glowSprite(col, sz, op); tw(s, x, y, g.position); scene.add(g); return g; };
  const solidR = (s, x, r, y0, top) => B.push([s - r, s + r, x - r, x + r, top, 'wall', y0 - 2]);
  const lantern = (s, x, y, r) => { for (let k = 0; k < 4; k++) { const a = k / 4 * 2 * PI + PI / 4; cyl(s + Math.cos(a) * r * .7, x + Math.sin(a) * r * .7, y, .18, .18, 1.6, stoneHi); } cyl(s, x, y + .3, r * .45, r * .45, 1, lampM); cyl(s, x, y + 1.6, r, r, .3, stoneHi); dome(s, x, y + 1.9, r, stone); cyl(s, x, y + 1.9 + r, .08, .14, 1.4, stoneHi); glow(s, x, y + .9, 0xffe0a0, r * 4.2, .9); };
  // a slender tower: a shaft with carved bands, a ring of pointed openings round its top, a lantern dome on it
  const tower = (s, x, y, h, r = 2) => { cyl(s, x, y - 2, r, r * 1.08, h + 2); for (const v of [h * .4, h * .72]) cyl(s, x, y + v, r + .14, r + .14, .4, stoneHi); cyl(s, x, y + h, r * 1.2, r * 1.1, .6, stoneHi);
    for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI + .3; box(s + Math.cos(a) * r * .9, x + Math.sin(a) * r * .9, y + h * .78, .5, 1.6, .5, dark, -a); }
    lantern(s, x, y + h + .6, r * .9); solidR(s, x, r * .9, y, y + h); };
  // --- the rock: weathered outcrops, each one mass from its foot to a rounded top (tapering, bulging in lobes, soft shelves along it: nkOutcrop), moss over every
  //     face turned up (in the rock's own paint, nkRockMat); the west cliff and the mountain round the cave are huge overlapping rounded masses.
  //     Ivy hangs off their tops. Solid where you could walk into them. Drawn in one batch per look and height, once all are placed (see the end)
  const onWay = (s, x) => { const q = ngPad(s, x); return !!(q && q[1] !== 'c'); };
  const clearOf = (s, x, r) => { if (onWay(s, x)) return false; for (const f of [.45, .8, 1.05]) for (let a = 0; a < 16; a++) if (onWay(s + Math.cos(a * PI / 8) * r * f, x + Math.sin(a * PI / 8) * r * f)) return false;
    return !(Math.abs(x - NG.BR[2]) < NG.BR[3] + r + 3 && s > NG.BR[0] - r - 4 && s < NG.BR[1] + r + 1); };
  const nearPath = (s, x, r) => Y.path.some(p => Math.hypot(p[0] - s, p[1] - x) < r + 14);
  const BG = [0, 1, 2, 3, 4, 5].map(v => nkBoulderGeo(v)), BG2 = [0, 1, 2, 3, 4, 5].map(v => nkBoulderGeo(v, 2)), bl = BG.map(() => []), blNS = BG.map(() => []), bl2 = BG.map(() => []), rockFeet = [], OC = new Map();   /* (blNS: casting no shadow; bl2: the cliffs' huge masses, finer shapes not needed so far up) */
  const footMin = (s, x, r) => { let m = at(s, x); for (const f of [.6, .9, 1.12]) for (let a = 0; a < 12; a++) m = Math.min(m, at(s + Math.cos(a * PI / 6) * r * f, x + Math.sin(a * PI / 6) * r * f)); return m; };   // (under all of its foot, which flares out past r)
  const pillar = (s, x, base, top, r, o = {}) => { if (!o.perch) { const fm_ = footMin(s, x, r * 1.6); base = Math.min(base, fm_ - 1.5); if (fm_ < NG.WATER - .3) NGT.wet.push([s, x, r]); else rockFeet.push([s, x, r, fm_]); } const h = top - base; if (h < 1.5) return;   /* (its foot below the lowest ground under it, so it never stands out over a slope; perch: it stands where it's put, on the cave's arch) */
    const q = tw(s, x, base), pcs = []; nkOutcrop(pcs, q, r * (o.mass ? 1.1 : 1), h); for (const [g, e] of pcs) { if (!OC.has(g)) OC.set(g, [[], []]); OC.get(g)[o.shadow === false ? 1 : 0].push(e); }
    if (o.ivy !== false && Math.random() < .85) for (let k = 0, m = 1 + (r / 2.4 | 0); k < m; k++) { const a = rand(0, TAU), f = rand(.55, .8); ivy.push([s + Math.cos(a) * r * .95, x + Math.sin(a) * r * .95, base + h * f, rand(3, Math.min(10, h * f * .7)), a, rand(1.6, 3.2)]); }
    if (o.solid !== false && nearPath(s, x, r)) B.push([s - r * .7, s + r * .7, x - r * .7, x + r * .7, top, "wall", base]); };
  // the great west cliff: two rows of huge rounded masses, the front ones standing in the river at its south end
  const FALL = [ngRiver(-44) + NG.RW + 4.5, -44, 34]; pillar(FALL[0], FALL[1], NG.BED, FALL[2] + 1.5, 5.5);   /* (the waterfall pours off this one, at the lower left) */
  for (let s = -44; s < 104; s += rand(8, 11)) { const x = -48 - rand(0, 5), r = rand(10, 14); if (s < FALL[0] + 13 || !clearOf(s, x, r)) continue; pillar(s, x, Math.min(at(s, x + r), at(s, x)) - 3, rand(72, 118), r, { mass: true }); }
  for (let s = -50; s < 110; s += rand(10, 14)) { const x = -66 - rand(0, 14), r = rand(14, 19); pillar(s, x, 40, rand(115, 165), r, { solid: false, mass: true, ivy: false }); }
  // the south face, standing in the river below the courtyard and the gatehouse; and the east face, below the east stair and the tiers
  for (let x = -40; x < 54; x += rand(4.5, 7)) { const r = rand(4, 7.5), s = ngRiver(x) + NG.RW + r * rand(.2, .7); if (!clearOf(s, x, r)) continue; pillar(s, x, NG.BED, Math.max(at(s + r, x), at(s, x)) + rand(-2, 4), r); }
  for (let s = -36; s < 70; s += rand(4.5, 7)) { const r = rand(4, 7.5), x = ngEast(s) - NG.EW - r * rand(.2, .7); if (!clearOf(s, x, r)) continue; pillar(s, x, NG.BED, Math.max(at(s, x - r), at(s, x)) + rand(-2, 4), r); }
  // knobs of rock between the ways, and the ones the towers stand on
  for (let k = 0, n = 0; k < 3000 && n < 52; k++) { const s = rand(-34, 62), x = rand(-44, 44), r = rand(3, 6.5); if (s < ngRiver(x) + NG.RW + 3 || x > ngEast(s) - NG.EW - 3 || !clearOf(s, x, r + 1)) continue; n++; const g0 = at(s, x); pillar(s, x, g0 - 3, g0 + rand(3, 13), r); }
  for (const [s, x, , y] of NG.TOWERS.slice(1)) pillar(s, x, Math.min(at(s, x), y) - 6, y, 4.2, { ivy: false });
  // round the cave: the mountain over the doors, rounded masses either side of it and up behind
  for (let k = 0; k < 26; k++) { const sd = k % 3 ? -1 : 1, s = rand(40, 84), x = sd * rand(NG.CAVE[2] + 8, sd < 0 ? 62 : 46), r = rand(11, 16); if (!clearOf(s, x, r)) continue; pillar(s, x, at(s, x) - 4, sd < 0 ? rand(82, 128) : rand(58, 80), r, { mass: true }); }   /* (lower to the east, so the valley shows past them as in the painting) */
  for (let k = 0; k < 10; k++) { const s = rand(80, 96), x = rand(-36, 12), r = Math.min(rand(12, 17), s - 70); pillar(s, x, 88, rand(104, 128), r, { solid: false, perch: true, mass: true, ivy: false }); }   // (up on the cliff behind, clear of the cave)
  // --- the bridge: three round arches on piers standing in the river (the only round arches: elven work is pointed), the deck level with the gatehouse; a span to walk on
  { const [s0, s1, bx, hw, dk] = NG.BR, len = s1 - s0, span = len / 3;
    wall(s0, bx, s1, bx, NG.BED, dk - NG.BED, hw * 2 + 1, { ops: [0, 1, 2].map(k => [(k + .5) * span, span / 2 - 1.2, dk - NG.BED - 1.8, 'round']), solid: false, bands: [dk - NG.BED - .55], keys: false });
    for (let k = 1; k < 3; k++) for (const sd of [-1, 1]) { const q = tw(s0 + k * span, bx + sd * (hw + .5), NG.BED); const c = part(GEO_BOX, stone, scene, q.x, q.y + (dk - 2 - NG.BED) / 2, q.z, 2.6, dk - 2 - NG.BED, 2.6); c.rotation.y = PI / 4; }   // (the cutwaters)
    for (const sd of [-1, 1]) { wall(s0, bx + sd * (hw + .3), s1, bx + sd * (hw + .3), dk, 1, .6, { mat: stoneHi, cap: true, keys: false }); for (let s = s0; s <= s1 + .1; s += span / 2) { box(s, bx + sd * (hw + .3), dk, 1.1, 1.6, 1.1, stoneHi); cone(s, bx + sd * (hw + .3), dk + 1.6, .8, .7, stoneHi, 4).rotation.y = PI / 4; } }
    for (let k = 1; k < 3; k++) NGT.sprays.push([s0 + k * span, bx, 1.8]);
    (L.spans = L.spans || []).push({ s0, x0: bx, s1, x1: bx, L: len, hw, ia: 'the bank', ib: 'the gatehouse', yAt: () => dk }); }
  // --- the gatehouse: three pointed arches facing south, the middle one the way through, blind ones either side, round-fronted buttresses between;
  //     carved courses, its battlemented top rising in a curve, round turrets at its corners with conical caps; standing on the rock out of the river
  { const [s0, s1, x0, x1, H, pw, ph] = NG.GATE, y0 = NG.BR[4], sm = (s0 + s1) / 2, xm = (x0 + x1) / 2, side = (x1 - x0) * .3, CR = 1.6, top = x => y0 + H + CR * Math.sin(PI * clamp((x - x0) / (x1 - x0), 0, 1));
    wall(sm, x0, sm, x1, y0 - 1, H + 1, s1 - s0, { ops: [[xm - x0, pw, ph + 1, 'point']], blind: [[xm - x0 - side, 2.4, 8, 'point', doorM], [xm - x0 + side, 2.4, 8, 'point', doorM]], bands: [1.2, 10.4], crown: CR, bevel: .3 });
    box(sm, xm, NG.BED, x1 - x0 + 2, y0 - NG.BED - 1, s1 - s0 + 2, stoneLo);   // (its footing)
    for (const x of [xm - (pw + side - 2.4) / 2, xm + (pw + side - 2.4) / 2]) { box(s0 - .3, x, y0 - 1, 1.6, H - 1, 1, stone); cyl(s0 - .8, x, y0 - 1, .8, .86, H - 1, stone, 16); cone(s0 - .8, x, y0 + H - 2, .9, 1.4, stoneHi); }   // (round-fronted buttresses)
    for (let x = x0 + 2.6; x < x1 - 2; x += 1.9) for (const s of [s0 + .45, s1 - .45]) merl.push([s, x, top(x), s < sm ? PI : 0, 1]);   // (merlons along its curving top, front and back)
    box(s0 + 2, xm, y0 + H, 9, 4.5, 3); gable(s0 + .5, xm - 4.5, s0 + .5, xm + 4.5, y0 + H + 4.5, 3.5, 1.2);   // (a little upper storey over the way through, gabled)
    for (const x of [x0, x1]) { const r = 2.9; cyl(s0 + 1, x, NG.BED, r, r + .3, y0 + H + 3 - NG.BED, stone, 20); for (const v of [H * .4, H + 2.5]) cyl(s0 + 1, x, y0 + v, r + .18, r + .18, .4, stoneHi, 20);
      for (let k = 0; k < 10; k++) { const a = k / 10 * 2 * PI; merl.push([s0 + 1 + Math.cos(a) * (r - .1), x + Math.sin(a) * (r - .1), y0 + H + 3, a, .9]); }
      cyl(s0 + 1, x, y0 + H + 3, r - .6, r - .5, 1.6, stoneLo, 18); cone(s0 + 1, x, y0 + H + 4.6, r - .2, 4.4, stone); solidR(s0 + 1, x, 2.5, y0, y0 + H + 3); }   // (round turrets: a crenellated ring, a drum, a conical cap)
    glow(sm, xm, y0 + 4, 0xffd890, 7, .3); }
  // --- the kiosk on the rock left of the gate: a little round pavilion on six pillars under a dome
  { const [s, x, y] = NG.KIOSK; pillar(s, x, NG.BED, y, 4.6, { solid: false }); cyl(s, x, y, 3, 3.2, .6, stoneHi); for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI; cyl(s + Math.cos(a) * 2.4, x + Math.sin(a) * 2.4, y + .6, .3, .3, 3); } cyl(s, x, y + 3.6, 3, 3, .5, stoneHi); dome(s, x, y + 4.1, 2.8); cyl(s, x, y + 6.9, .1, .3, 1.2, stoneHi); glow(s, x, y + 2.2, 0xffe0a0, 4, .5); }
  // --- the walls round every court and way, wherever the ground beside it falls away: swept along its curve (never cut straight), the face leaning back
  //     a little, a rounded band under its top, blind pointed arches let into it where it stands tall; on it a parapet with a rounded coping (a carved
  //     balustrade round the courts and tiers, crenellated along the rampart walks and stairs, low on their courtyard side). Where the way beside it
  //     is as high (a way joining another), it's left open. The courtyard's own ramparts stand 6 m over its lawn, crenellated
  const BAT = .09, stoneW = ST(0xffffff, { side: THREE.DoubleSide }), stoneWH = ST(0xfff6e4, { bump: .4, side: THREE.DoubleSide }), lamps = [];
  // sweep a profile along a run [[s, x, out s, out x, foot, top]]: prof, functions of (foot, top) giving [how far out, height]
  const sweep = (run, prof, mat) => { const pos = [], uv = [], idx = [], P_ = prof.length; let L_ = 0;
    run.forEach((r, i) => { if (i) L_ += Math.hypot(r[0] - run[i - 1][0], r[1] - run[i - 1][1]); prof.forEach(f => { const [o, y] = f(r[4], r[5]), q = tw(r[0] + r[2] * o, r[1] + r[3] * o, y); pos.push(q.x, q.y, q.z); uv.push(L_ / 3, y / 3); }); });
    for (let i = 0; i + 1 < run.length; i++) for (let k = 0; k + 1 < P_; k++) { const a = i * P_ + k, b = a + P_; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; scene.add(m); return m; };
  const arc = (cs, cy, r, a0, a1, n = 5) => Array.from({ length: n + 1 }, (_, k) => { const a = lerp(a0, a1, k / n); return (f, t) => [cs + Math.cos(a) * r, t + cy + Math.sin(a) * r]; });
  const P_FACE = [(f, t) => [0, t], (f, t) => [(t - f) * BAT, f - 1]], P_BAND = arc(.05, -.55, .17, -PI / 2, PI / 2);
  const P_PARA = h => [(f, t) => [-.02, t - .05], (f, t) => [-.02, t + h - .25], ...arc(-.27, h - .25, .25, 0, PI, 6), (f, t) => [-.52, t - .05]];
  const P_RAIL = [(f, t) => [-.06, t + .78], (f, t) => [-.06, t + .9], ...arc(-.27, .9, .21, 0, PI, 4), (f, t) => [-.48, t + .78]];
  const P_PLINTH = [(f, t) => [-.04, t - .05], (f, t) => [-.04, t + .16], (f, t) => [-.5, t + .16], (f, t) => [-.5, t - .05]];
  const P_RAMP = [(f, t) => [-.02, NG.YARD[2] - .3], (f, t) => [-.02, t - .3], ...arc(.3, -.3, .32, PI, PI / 2, 3), (f, t) => [1.5, t + .02], ...arc(1.5, -.3, .32, PI / 2, 0, 3), (f, t) => [1.82 + (t - f) * BAT, f - 1]];   /* (the courtyard's rampart: its inner face, a rounded top, its outer face down the rock) */
  // a run's blind arches, every 4 m or so along its face, as tall as the wall allows; and a block every .8 m behind its parapet (o: how far out it stands)
  const blindRun = (run, base) => { let L_ = 0, next = 2.4; for (let i = 1; i < run.length; i++) { const A = run[i - 1], Bq = run[i]; L_ += Math.hypot(Bq[0] - A[0], Bq[1] - A[1]); if (L_ < next) continue; next = L_ + 3.8; const j = Math.max(0, i - 3), C_ = run[j], D = run[Math.min(run.length - 1, i + 3)], top = Math.min(C_[5], D[5]), foot = Math.max(C_[4], D[4]), h = top - foot - 1.1; if (h < 2.6) continue;
      const g = new THREE.Object3D(), A_ = tw(C_[0], C_[1], 0), B_ = tw(D[0], D[1], 0), out_ = tw(Bq[0] + Bq[2], Bq[1] + Bq[3], 0).sub(tw(Bq[0], Bq[1], 0)), dir = B_.clone().sub(A_).normalize(), perp = dir.clone().cross(UPV), flip = perp.dot(out_) < 0, l = Math.hypot(D[0] - C_[0], D[1] - C_[1]);
      orient(g, flip ? D[0] : C_[0], flip ? D[1] : C_[1], flip ? C_[0] : D[0], flip ? C_[1] : D[1], foot); g.rotateX(-Math.atan(BAT)); const oh = Math.min(h * .82, 9), w = Math.min(l / 2 - .25, oh * .3, 1.6), z = (top - foot) * BAT + base;   /* (leaning back with the wall's face) */
      archFill(g, l / 2, w, oh, 'point', bay, z + .02); archRing(g, l / 2, w, oh, 'point', .2, .2, z - .05, stoneHi); child(g, KEY, stoneHi, l / 2, oh + .45, z + .1, .32, .55, .16);
      { const v0 = oh + 1.8, oh2 = Math.min(4.2, top - foot - v0 - 1.8), w2 = Math.min(w * .7, oh2 * .24), z2 = (top - foot) * BAT + base; if (oh2 > 1.6) { archFill(g, l / 2, w2, oh2, 'point', bay, z2 + .02, v0); archRing(g, l / 2, w2, oh2, 'point', .16, .16, z2 - .05, stoneHi, v0); } }   /* (a row of smaller arches over them where the wall stands taller) */
      g.updateMatrixWorld(true); [...g.children].forEach(c => scene.attach(c)); } };
  const blockRun = (run, o, top, foot, half = .4) => { let L_ = 99; for (let i = 0; i < run.length; i++) { if (i) L_ += Math.hypot(run[i][0] - run[i - 1][0], run[i][1] - run[i - 1][1]); if (L_ < .7 && i < run.length - 1) continue; L_ = 0; const r = run[i], s = r[0] + r[2] * o, x = r[1] + r[3] * o; B.push([s - half, s + half, x - half, x + half, top(r), 'wall', foot(r)]); } };
  // moss along a run's top in patches (o: how far out, dy: over its top, w: the top's width); a run's foot: cushions of moss and the odd bush where it meets the ground
  const mossAlong = (run, o, dy, w) => { let i = 0; while (i < run.length - 2) { const n = 6 + (Math.random() * 20 | 0), seg = run.slice(i, i + n); if (Math.random() < .75 && seg.length > 2) mossRuns.push({ w, pts: seg.map(r => tw(r[0] + r[2] * o, r[1] + r[3] * o, r[5] + dy).toArray()) }); i += n + (Math.random() * 7 | 0); } };
  const footAlong = (run, o) => { let L_ = 0; for (let i = 1; i < run.length; i++) { L_ += Math.hypot(run[i][0] - run[i - 1][0], run[i][1] - run[i - 1][1]); if (L_ < 2.4) continue; L_ = 0; const r = run[i], d = o(r), s = r[0] + r[2] * d, x = r[1] + r[3] * d, y = at(s, x); if (y < NG.WATER + .5 || r[5] - y < .8) continue;
    const u = Math.random(), q = tw(s, x, y); if (u < .5) { const k = rand(.8, 1.5); mossMounds.push([q.x, q.y + k * .08, q.z, k, k * .32, k * .8, rand(0, TAU)]); } else if (u < .62) wallFeet.push([s, x, y]); } };
  // a court's or a way's edge: [[s, x, out s, out x]] with its height y, or a way's own height per point; which: its id (a way beside it at its height leaves it open)
  const edgeWalls = (pts, which, yOf, para) => {
    const ok = pts.map(p => { const y = yOf(p); let foot = 1e9, nb = null; for (const d of [.9, 1.7, 2.8]) { const q = ngPadExact(p[0] + p[2] * d, p[1] + p[3] * d); if (q && q[2] !== which) { nb = q; break; } foot = Math.min(foot, at(p[0] + p[2] * d, p[1] + p[3] * d)); }
      if (nb) return nb[0] < y - .6 ? [nb[0], y, para(nb[2])] : null; return foot < y - .6 ? [foot - .6, y, para(null)] : null; });
    const runs = []; let cur = null; ok.forEach((e, i) => { if (!e) { cur = null; return; } if (!cur) runs.push(cur = []); const p = pts[i]; cur.push([p[0], p[1], p[2], p[3], e[0], e[1], e[2]]); });
    for (const run of runs) { if (run.length < 3) continue; sweep(run, P_FACE, stoneW); sweep(run, P_BAND, stoneWH); blindRun(run, 0); footAlong(run, r => (r[5] - r[4]) * BAT + .55);
      for (const kind of ['plain', 'low', 'cren', 'bal']) { const sub = []; let c2 = null; run.forEach(r => { if (r[6] === kind && r[5] - r[4] > 1.1) { if (!c2) sub.push(c2 = []); c2.push(r); } else c2 = null; }); for (const r2 of sub) { if (r2.length < 2) continue;
        if (kind === 'bal') { sweep(r2, P_PLINTH, stoneWH); sweep(r2, P_RAIL, stoneWH); let L_ = 0; for (let i = 1; i < r2.length; i++) { L_ += Math.hypot(r2[i][0] - r2[i - 1][0], r2[i][1] - r2[i - 1][1]); if (L_ < .34) continue; L_ = 0; const r = r2[i]; balu.push([r[0] - r[2] * .27, r[1] - r[3] * .27, r[5] + .16]); } blockRun(r2, -.22, r => r[5] + 1, r => r[5] - 2, .28); mossAlong(r2, -.27, 1.1, .44); }
        else { const h = kind === 'low' ? .75 : kind === 'cren' ? .95 : 1.05; sweep(r2, P_PARA(h), stoneWH); blockRun(r2, -.22, r => r[5] + h + (kind === 'cren' ? .7 : 0), r => r[5] - 2, .28); mossAlong(r2, -.27, h - .02, .52);
          if (kind === 'cren') { let L_ = 0; for (let i = 1; i < r2.length; i++) { L_ += Math.hypot(r2[i][0] - r2[i - 1][0], r2[i][1] - r2[i - 1][1]); if (L_ < 1.7) continue; L_ = 0; const r = r2[i]; merl.push([r[0] - r[2] * .27, r[1] - r[3] * .27, r[5] + h - .05, Math.atan2(r[3], r[2]), 1]); } } } } }
      for (let i = (Math.random() * 10) | 0; i < run.length; i += 12 + (Math.random() * 14 | 0)) { const r = run[i]; if (r[5] - r[4] > 3 && Math.random() < .6) ivy.push([r[0] + r[2] * .35, r[1] + r[3] * .35, r[5] + .6, rand(3, Math.min(10, r[5] - r[4] - .5)), Math.atan2(r[3], r[2]), rand(1.6, 3.4)]); } }   // (ivy over its top every few metres)
    return runs; };
  // the outline of a shape round (cs, cx) where inside(s, x) holds, found along rays out from its middle: [[s, x, out s, out x]], every half metre or so
  const outline = (cs, cx, inside, ra, rb) => { const n = Math.ceil(2 * PI * Math.max(ra, rb) * 1.5 / .5), P_ = [];
    for (let k = 0; k < n; k++) { const a = k / n * 2 * PI, ds = Math.cos(a) * ra, dx = Math.sin(a) * rb; let lo = 0, hi = 2.2; if (inside(cs + ds * hi, cx + dx * hi)) continue; for (let it = 0; it < 22; it++) { const m = (lo + hi) / 2; if (inside(cs + ds * m, cx + dx * m)) lo = m; else hi = m; } P_.push([cs + ds * lo, cx + dx * lo]); }
    return P_.map((p, i) => { const A = P_[(i + P_.length - 1) % P_.length], Bq = P_[(i + 1) % P_.length]; let ts = Bq[0] - A[0], tx = Bq[1] - A[1]; const l = Math.hypot(ts, tx) || 1; let os = tx / l, ox = -ts / l; if (os * (p[0] - cs) + ox * (p[1] - cx) < 0) { os = -os; ox = -ox; } return [p[0], p[1], os, ox]; }); };
  // the tiers (a balustrade along each front and down its sides) and the round court
  NG.TIERS.forEach((T, t) => edgeWalls(outline(T[0], T[1], (s, x) => ngTierR(T, s, x) < 1, T[3], T[4]), 't' + (t + 1), () => T[2], () => 'bal'));
  edgeWalls(outline(NG.P2[0], NG.P2[1], (s, x) => Math.hypot(s - NG.P2[0], x - NG.P2[1]) < NG.P2[3] && Math.hypot(s - NG.RB[0], x - NG.RB[1]) > NG.RB[2] + 1.5, NG.P2[3], NG.P2[3]).filter(p => Math.hypot(p[0] - NG.RB[0], p[1] - NG.RB[1]) > NG.RB[2] + 1.8), 'p2', () => NG.P2[2], () => 'bal');
  // the ways: both sides; crenellated on the ramparts' walks and stairs, low on their courtyard side; plain on the high path
  for (const R_ of NG_RIB) for (const sd of [-1, 1]) { const P_ = R_.pts, pts = P_.map((p, i) => { const nb = P_[Math.min(i + 1, P_.length - 1)], pb = P_[Math.max(i - 1, 0)], ds = nb[0] - pb[0], dx = nb[1] - pb[1], l = Math.hypot(ds, dx) || 1, os = -dx / l * sd, ox = ds / l * sd; return [p[0] + os * R_.hw, p[1] + ox * R_.hw, os, ox, p[2]]; });
    const runs = edgeWalls(pts, R_.id, p => p[4], nb => nb === 'yard' ? 'low' : /west|east/.test(R_.id) ? 'cren' : /side|mid/.test(R_.id) ? 'bal' : 'plain');
    for (const run of runs) if (run.length > 6) for (const r of [run[0], run[run.length - 1]]) if (r[5] - r[4] > 1.1) lamps.push([r[0] - r[2] * .27, r[1] - r[3] * .27, r[5] + .95]);   // (a round newel post with a lamp where each parapet ends)
    if (R_.id === 'east' && sd > 0) for (let i = 30; i < P_.length; i += 34) { const p = pts[i]; lamps.push([p[0] - p[2] * .27, p[1] - p[3] * .27, p[4] + .95]); } }   // (lamps all the way up the east stair)
  // the courtyard's ramparts: 6 m over its lawn on the west and east and round to the north, crenellated; open where a way or the gate meets it
  { const pts = outline(NG.YARD[0], NG.YARD[1], ngInYard, NG.YARD[3] * 1.5, NG.YARD[4] * 1.5), ok = pts.map(p => { for (const d of [.9, 1.7, 2.8, 4]) { const q = ngPadExact(p[0] + p[2] * d, p[1] + p[3] * d); if (q && q[2] !== 'yard') return null; } return [Math.min(at(p[0] + p[2] * 2.6, p[1] + p[3] * 2.6), at(p[0] + p[2] * 3.5, p[1] + p[3] * 3.5)) - .6, NG.RAMP]; });
    const runs = []; let cur = null; ok.forEach((e, i) => { if (!e) { cur = null; return; } if (!cur) runs.push(cur = []); const p = pts[i]; cur.push([p[0], p[1], p[2], p[3], Math.min(e[0], NG.YARD[2] - 1), e[1], 'cren']); });
    for (const run of runs) { if (run.length < 3) continue; sweep(run, P_RAMP, stoneW); blindRun(run.map(r => [r[0] + r[2] * 1.82, r[1] + r[3] * 1.82, ...r.slice(2)]), 0); blockRun(run, .9, r => r[5] + 1.6, r => NG.YARD[2] - 2, .9); mossAlong(run, .75, .04, 1.25); footAlong(run, () => -.55); footAlong(run, r => 1.85 + (r[5] - r[4]) * BAT + .5);
      let L_ = 0; for (let i = 1; i < run.length; i++) { L_ += Math.hypot(run[i][0] - run[i - 1][0], run[i][1] - run[i - 1][1]); if (L_ < 1.7) continue; L_ = 0; const r = run[i]; merl.push([r[0] + r[2] * 1.4, r[1] + r[3] * 1.4, r[5], Math.atan2(r[3], r[2]), 1]); }
      for (let i = 4; i < run.length; i += 22) { const r = run[i]; if (Math.random() < .6) ivy.push([r[0] + r[2] * 2, r[1] + r[3] * 2, r[5] - .1, rand(3, Math.min(9, r[5] - r[4])), Math.atan2(r[3], r[2]), rand(1.5, 3)]); } } }
  // the merlons (rounded, on every crenellated top) and the balusters, each one batch; the lamps on their round newel posts
  { const sh = new THREE.Shape(); sh.moveTo(-.42, 0); sh.lineTo(.42, 0); sh.lineTo(.42, .45); sh.absarc(0, .45, .42, 0, PI); sh.lineTo(-.42, 0); const mg = new THREE.ExtrudeGeometry(sh, { depth: .36, bevelEnabled: true, bevelThickness: .07, bevelSize: .07, bevelSegments: 1, curveSegments: 5 }); mg.translate(0, 0, -.18);
    if (merl.length) { const m = instanced(mg, stoneHi, merl.map(([s, x, y, a, k]) => { const q = tw(s, x, y), q2 = tw(s + Math.cos(a), x + Math.sin(a), y); return [q.x, q.y, q.z, k, k, k, Math.atan2(q2.x - q.x, q2.z - q.z)]; })); m.castShadow = m.receiveShadow = true; }
    const vase = new THREE.LatheGeometry([[0, 0], [.1, 0], [.1, .06], [.06, .1], [.09, .25], [.11, .38], [.07, .5], [.05, .58], [.08, .62], [.1, .62], [0, .62]].map(([r, y]) => new THREE.Vector2(r, y)), 6);
    if (balu.length) { const m = instanced(vase, stoneHi, balu.map(([s, x, y]) => { const q = tw(s, x, y); return [q.x, q.y, q.z, 1, 1, 1, 0]; })); m.receiveShadow = true; }
    for (const [s, x, y] of lamps) { cyl(s, x, y - 1.1, .3, .34, 1.5, stoneHi, 12); cyl(s, x, y + .4, .36, .36, .16, stoneHi, 12); const q = tw(s, x, y + .78); part(new THREE.SphereGeometry(.26, 10, 8), lampM, scene, q.x, q.y, q.z); cone(s, x, y + 1.02, .3, .4, stoneHi); glow(s, x, y + .8, 0xffe0a0, 2.4, .85); } }
  // --- the stairs: steps of the pale stone up every steep stretch of the ways, curving with them, their noses rounded
  for (const R_ of NG_RIB) { const P_ = R_.pts, src = NG_WALKS.find(w => w.id === R_.id).pts;
    for (let c = 0; c + 1 < src.length; c++) { const i0 = P_.findIndex(p => p[5] === c), i1 = P_.length - 1 - [...P_].reverse().findIndex(p => p[5] === c), run = P_.slice(Math.max(0, i0 - 1), i1 + 1), y0 = src[c][2], y1 = src[c + 1][2];
      if (run.length < 2 || P_[i0][4] <= .2) continue; const n = Math.max(1, Math.round(Math.abs(y1 - y0) / .4)), l0 = run[0][3], l1 = run[run.length - 1][3];
      for (let k = 0; k < n; k++) { const la = lerp(l0, l1, k / n), lb = lerp(l0, l1, (k + 1) / n), lm = (la + lb) / 2; let j = 0; while (j + 2 < run.length && run[j + 1][3] < lm) j++; const A = run[j], Bq = run[j + 1], f = clamp((lm - A[3]) / (Bq[3] - A[3] || 1), 0, 1), s = lerp(A[0], Bq[0], f), x = lerp(A[1], Bq[1], f), a = Math.atan2(-(Bq[1] - A[1]), Bq[0] - A[0]), yt = lerp(y0, y1, (k + .8) / n);
        box(s, x, yt - .5, R_.hw * 2 - .3, .5, lb - la + .08, stoneHi, a); } } }
  // --- the trees are UT2004's (only on your own computer): the Antalus firs from DM-DesertIsle's kit on the ledges, in the courtyard and on the banks,
  //     the tall Arborea and DM-DesertIsle trees up on the high west rocks; re-toned bright, their leaves lit the same from both sides. Without the kits,
  //     the nature kit's own round trees and pines (as online)
  const UK = UTK.bel_desertisle, UK2 = UTK.bel_goopgod, UT_BROAD = UK ? ['AntTreeb', 'AntTree', 'AntTwoTrees', 'AntTreeGroup', 'AntTreeb'].filter(n => UK.pieces[n]).map(n => [UK, n]) : [];
  const UT_TALL = [[UK, 'DaveTreeG'], [UK2, 'AbTreeG'], [UK2, 'AbTreeB'], [UK, 'AntTreeb']].filter(([K, n]) => K && K.pieces[n]), UTL = new Map();
  const utLook = K => tn => { if (!UT_MASK.test(tn)) return { tone: [1.45, .72], rough: .9, bump: 1.2, env: .05 }; if (UTL.has(tn)) return { mat: UTL.get(tn) };
    const tx = utTex(K, tn, [1.6, .66]), m = ps1(new THREE.MeshLambertMaterial({ map: tx, alphaTest: .45, side: THREE.DoubleSide, emissive: 0x1a2c0e })); m.color.setRGB(1.35, 1.45, 1.15);   /* (brighter than UT2004 had them: Valinor's bright green) */
    m.onBeforeCompile = sh => { ps1Compile(sh); sh.fragmentShader = sh.fragmentShader.replace('gl_FrontFacing ) ? vLightFront : vLightBack', 'gl_FrontFacing ) ? vLightFront : vLightFront').replace('gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'gl_FrontFacing ) ? vIndirectFront : vIndirectFront'); };
    m.customProgramCacheKey = () => 'ngUTLeaf'; UTL.set(tn, m); return { mat: m }; };
  const elf = elfBirches();   // (Rivendell's birches in place of the broad trees, on your own computer: see elfBirches)
  const utTree = (list, s, x, h, y) => { if (elf && list === UT_BROAD) return elf(s, x, y ?? at(s, x), h * 1.05); const [K, n] = list[(Math.random() * list.length) | 0], p = K.pieces[n], sc = h / (p.b[5] - p.b[2]); utPut(K, n, s, x, (y ?? at(s, x)) - .25 - p.b[2] * sc, rand(0, TAU), sc, utLook(K)); };
  // --- the courtyard's garden: a round fountain in its middle, the lawn round it open and flat, trees on it; and the plaza's foes come in round it
  const yardTrees = [[-17.5, 3.6], [-17.5, 21], [-2.2, 3], [-1.4, 22.4], [3.2, 7.6]];
  { const [cs, cx, cy] = NG.YARD, wM = lam(0x6ad0c8, { emissive: 0x104a48 }); cyl(cs, cx, cy - .2, 2.4, 2.6, .85, stoneHi, 28); cyl(cs, cx, cy + .45, 2.1, 2.1, .08, wM, 28); cyl(cs, cx, cy, .5, .7, 2.4, stone, 14); cyl(cs, cx, cy + 2.4, 1.1, .5, .3, stoneHi, 16); cone(cs, cx, cy + 2.7, .4, .9, stoneHi);
    glow(cs, cx, cy + 2, 0xc8fff8, 3, .25); B.push([cs - 2.2, cs + 2.2, cx - 2.2, cx + 2.2, cy + .7, 'wall', cy - 1]); NGT.yardFx = [cs, cx, cy + 2.8];
    const tr = []; for (const [s, x] of yardTrees) { if (UT_BROAD.length) utTree(UT_BROAD, s, x, rand(8, 10), cy); else { const q = tw(s, x, cy); tr.push([q.x, q.y, q.z, rand(4.2, 5.4), rand(5.5, 7), 0xffffff]); } B.push([s - .5, s + .5, x - .5, x + .5, cy + 3, 'wall', cy - 1]); }
    nkTrees(tr, { seed: 5 }); }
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
  // --- the great doors, deep in a cave mouth: the hall's front in the cave's shade, three tall pointed bays under steep gables, pinnacles between;
  //     the cave's arch of rock round it, dark inside; the brow of rock over it.
  //     The doors as in Stefan's concept/nargothrond-doors.png: a deep pointed portal of four moulded orders on slender shafts, a rose window lit from
  //     within over two carved oak leaves, a warrior of stone on a plinth either side with his sword point down, ivy over the top. Tall lit windows either side
  { const [fs, hw, H] = NG.DOORS, y0 = NG.P3[2], [c0, c1, cw, cy, cr] = NG.CAVE, PW = [2.8, 4.1], SP = 7.65, apex = w => SP + 1.732 * w;   /* (the doors' half width, the outer order's; where the portal's arches spring, over the wall's foot) */
    const F_ = wall(fs + 1, -hw, fs + 1, hw, y0 - 1, H + 1, 2, { mat: shadeSt, ops: [[hw, PW[1], apex(PW[1]), 'point']], blind: [[hw - 10, 2.6, 13, 'point', winM], [hw + 10, 2.6, 13, 'point', winM]], bands: [17.5], cap: true });
    for (const sd of [-1, 1]) child(F_, GEO_BOX, stoneHi, hw + sd * (hw + PW[1]) / 2, 1.2, 0, hw - PW[1], .32, 2.18);   // (the base course, either side of the portal)
    for (let k = 0; k < 4; k++) { const t = (PW[1] - PW[0]) / 4, wi = PW[0] + t * k, zf = 1 - (3 - k) * .34;   // (the orders, stepping in to the doors)
      archRing(F_, hw, wi, apex(wi), 'point', t, zf + .7, -.7, k % 2 ? stone : stoneHi);
      for (const sd of [-1, 1]) { const u = hw + sd * (wi + t / 2); child(F_, GEO.cyl, stoneHi, u, (1 + SP) / 2, zf + .1, .13, SP - 1, .13); child(F_, GEO_BOX, stoneHi, u, SP + .1, zf + .1, .44, .26, .44); child(F_, GEO_BOX, stoneLo, u, 1.2, zf + .1, .44, .4, .44); } }   /* (a shaft under each, its capital and base) */
    archRing(F_, hw, PW[1], apex(PW[1]), 'point', .3, .32, .96);   // (the hood over it all)
    archFill(F_, hw, PW[0], apex(PW[0]) - 1, 'point', stoneLo, -.69, 1);   // (the tympanum)
    archFill(F_, hw, 2.6, 7.4, 'round', doorM, -.66, 1); archRing(F_, hw, 2.6, 7.4, 'round', .2, .14, -.68, stoneHi, 1);   // (the doors, round-headed, in their frame)
    { const r = new THREE.Mesh(new THREE.CircleGeometry(1.25, 32), roseM); r.position.set(hw, 10.2, -.64); F_.add(r); child(F_, new THREE.TorusGeometry(1.3, .11, 6, 32), stoneHi, hw, 10.2, -.6, 1, 1, 1); }   // (the rose window)
    B.push([fs, fs + 2, -PW[1], PW[1], y0 + 16, 'wall', y0 - 2]);
    const limb = (a, b, r, mat) => { const A = tw(...a), d = tw(...b).sub(A), l = d.length(), m_ = new THREE.Mesh(GEO.cyl, mat); m_.scale.set(r, l, r); m_.position.copy(A).addScaledVector(d, .5); m_.quaternion.setFromUnitVectors(UPV, d.normalize()); scene.add(m_); };
    const statue = (s, x, y) => { const M_ = stoneHi, ball = (s_, x_, y_, r) => { const q = tw(s_, x_, y_); part(new THREE.SphereGeometry(r, 12, 8), M_, scene, q.x, q.y, q.z); };   // (an elf warrior of stone looking down the court)
      cyl(s, x, y, .5, .66, 2.2, M_, 12); cyl(s, x, y + 2.2, .5, .42, 1, M_, 12); box(s, x, y + 3.05, 1.3, .3, .62, M_); cyl(s, x, y + 3.2, .14, .16, .26, M_, 8); ball(s, x, y + 3.62, .3); cone(s, x, y + 3.72, .34, .72, M_, 12);   /* (mail coat to its feet, chest, shoulders, head under a tall helm) */
      box(s + .34, x, y + .4, 1.1, 2.75, .14, M_); box(s - .62, x, y + .1, .14, 2.3, .06, M_); box(s - .62, x, y + 2.36, .82, .12, .16, M_); box(s - .62, x, y + 2.47, .12, .36, .12, M_); ball(s - .62, x, y + 2.9, .1);   /* (a cloak behind; the sword point down before it) */
      for (const sd of [-1, 1]) { limb([s, x + sd * .58, y + 3], [s - .36, x + sd * .32, y + 2.3], .13, M_); limb([s - .36, x + sd * .32, y + 2.3], [s - .6, x + sd * .08, y + 2.62], .11, M_); } };   /* (both hands on the hilt) */
    for (const x of [-15, -6.4, 6.4, 15]) { box(fs - .4, x, y0, 1.6, H - 1, 1.2, shadeSt); box(fs - .2, x, y0 + H - 1, 1.2, 6, 1.2, shadeSt); cone(fs - .2, x, y0 + H + 5, 1, 3, shadeSt, 4).rotation.y = PI / 4; }
    for (const x of [-6.4, 6.4]) { box(fs - 1.6, x, y0, 1.8, 1.6, 1.6, stoneLo); box(fs - 1.6, x, y0 + 1.3, 2, .3, 1.8, stoneHi); statue(fs - 1.6, x, y0 + 1.6); B.push([fs - 2.5, fs - .7, x - .9, x + .9, y0 + 5.8, 'wall', y0 - 2]); }   // (on their plinths, before the shafts either side)
    for (const x of [-4.5, -3.6, 3.7, 4.6]) ivy.push([fs - .2, x, y0 + apex(PW[1]) - 3.2 - Math.abs(x) * .5, rand(1.4, 2.8), PI, .3]);   // (ivy falling over the portal's head)
    gable(fs - .2, -6.4, fs - .2, 6.4, y0 + H, 9, 1.4, shadeSt); gable(fs + .2, -15, fs + .2, -6.4, y0 + H, 5.5, 1.2, shadeSt); gable(fs + .2, 6.4, fs + .2, 15, y0 + H, 5.5, 1.2, shadeSt);
    for (const x of [-hw - 4, hw + 4]) { box(fs + 1, x, y0, 8, H - 4, 3, shadeSt); gable(fs - .6, x - 4, fs - .6, x + 4, y0 + H - 4, 4, 1, shadeSt); }
    { const cf = NG.TIERS[0][2] - 3, sh = new THREE.Shape(), arch = (rr, w_) => { const p = []; p.push([-w_, -(cy - cf) - 2]); for (let k = 0; k <= 24; k++) { const a = PI - k / 24 * PI; p.push([Math.cos(a) * rr, Math.sin(a) * rr]); } p.push([w_, -(cy - cf) - 2]); return p; };
      const o = arch(cr + 9, cw + 9), i_ = arch(cr, cw); sh.moveTo(...o[0]); o.slice(1).forEach(p => sh.lineTo(...p)); sh.lineTo(...i_[i_.length - 1]); [...i_].reverse().forEach(p => sh.lineTo(...p)); sh.lineTo(...o[0]);
      const geo = new THREE.ExtrudeGeometry(sh, { depth: c1 - c0, bevelEnabled: false, curveSegments: 24 }); const m = new THREE.Mesh(geo, [rockArch, rockIn]);
      const q = tw(c0, 0, cy); m.position.copy(q); m.userData.keep = true; m.userData.cast = true; m.receiveShadow = true; scene.add(m);   /* (its shadow keeps the sun out of the cave: the court before it stays in the sun) */
      const back = new THREE.Mesh(new THREE.CircleGeometry(cr + 2, 24, 0, PI), lam(0x2a2618)); tw(c1 - .2, 0, cy, back.position); back.rotation.y = PI; back.userData.keep = true; scene.add(back);
      for (const sd of [-1, 1]) B.push([c0, c1, sd * cw - (sd < 0 ? 9 : 0), sd * cw + (sd > 0 ? 9 : 0), cy + cr + 9, 'wall', cf - 2]); }
    const [b0, b1, bx0, bx1, by0, by1] = NG.BROW; B.push([b0, b1, bx0, bx1, by1, 'wall', by0]);
    for (let k = 0; k < 9; k++) { const x = lerp(-NG.CAVE[2] - 8, NG.CAVE[2] + 8, k / 8), r = rand(8, 12); pillar(c0 + rand(2, 8), x, cy + Math.sqrt(Math.max(0, (cr + 6) ** 2 - x * x)) * .9 - 4, rand(98, 118), r, { solid: false, shadow: false, perch: true });   /* (perched on the arch, not down to the ground in the cave mouth; no shadow: it would fall over the doors court) */ }
    glow(fs - .3, 0, y0 + 9.2, 0xffb050, 4, .18); glow(fs - 1, 0, y0 + 3, 0xffd890, 8, .12); glow(fs - 4, 0, y0 + 12, 0xffd890, 26, .08); }   // (the rose window's light, and a little warmth at the doors)
  // --- trees: clumps of 2-4 on the ledges and along the high path, tall ones on the high west rocks, woods on the far banks (UT2004's: see above).
  //     No bushes: the lawns and ledges stay flat grass, a tuft here and there
  const spire = (s, x) => s > ngRiver(x) + NG.RW + 1 && x < ngEast(s) - NG.EW - 1, slope = (s, x) => Math.abs(at(s + 1, x) - at(s - 1, x)) + Math.abs(at(s, x + 1) - at(s, x - 1));
  { const tr = [], pn = [], tuft = [], TINT = [0xffffff, 0xe8f4d0, 0xfff4d4, 0xdcecd4], tint = () => TINT[(Math.random() * TINT.length) | 0];
    const ledge = (s, x) => spire(s, x) && slope(s, x) < 1.8 && at(s, x) > 4 && clearOf(s, x, 2.4);
    const tree = (s, x, cw) => { if (elf) return elf(s, x, at(s, x), cw * rand(1.5, 1.9) + 3); if (UT_BROAD.length) return utTree(UT_BROAD, s, x, cw * rand(1.5, 1.9) + 2.5); const q = tw(s, x, at(s, x)); tr.push([q.x, q.y, q.z, cw, cw * rand(1.15, 1.5), tint()]); };
    const pine = (s, x, h) => { if (UT_TALL.length) return utTree(UT_TALL, s, x, h * 1.35); const q = tw(s, x, at(s, x)); pn.push([q.x, q.y - .3, q.z, h * .8, h, h * .8, rand(0, 6)]); };
    for (let k = 0, n = 0; k < 8000 && n < 60; k++) { const s = rand(-44, 70), x = rand(-56, 46); if (!ledge(s, x)) continue; n++; const m = UT_BROAD.length ? 1 + (Math.random() * 2 | 0) : 2 + (Math.random() * 3 | 0); for (let j = 0; j < m; j++) { const ts = s + rand(-3, 3), tx = x + rand(-3, 3); if (ledge(ts, tx)) tree(ts, tx, rand(3, 7)); } }
    { const R_ = NG_RIB.find(r => r.id === 'high'); for (let i = 6; i < R_.pts.length; i += 11) { const p = R_.pts[i], nb = R_.pts[Math.min(i + 1, R_.pts.length - 1)], ds = nb[0] - p[0], dx = nb[1] - p[1], l = Math.hypot(ds, dx) || 1; let os = -dx / l, ox = ds / l; if (os < 0) { os = -os; ox = -ox; }   /* (on its far side from the courtyard) */
      const d = R_.hw + rand(2.2, 4.5), s = p[0] + os * d, x = p[1] + ox * d; if (!onWay(s, x) && clearOf(s, x, 1.2)) tree(s, x, rand(3.5, 5.5)); } }
    for (let k = 0, n = 0; k < 3000 && n < 60; k++) { const s = rand(-30, 70), x = rand(-62, -24); if (!spire(s, x) || at(s, x) < 34 || slope(s, x) > 3 || !clearOf(s, x, 3)) continue; n++; pine(s, x, rand(6, 11)); }
    for (let k = 0, n = 0, N = UT_BROAD.length ? 120 : 220; k < 2000 && n < N; k++) { const s = rand(-99, 99), x = rand(68, 99); if (at(s, x) < 2 || x < ngEast(s) + NG.EW + 2) continue; n++; if (Math.random() < .6) { tree(s, x, rand(4.5, 7.5)); continue; } pine(s, x, rand(8, 15)); }
    for (let k = 0, n = 0, N = UT_BROAD.length ? 40 : 90; k < 2000 && n < N; k++) { const s = rand(-99, -62), x = rand(-99, 60); if (at(s, x) < 2 || s > ngRiver(x) - NG.RW - 3 || ngSeg(s, x, NG.START, [-70, 24]) < 6 || Math.abs(x - NG.BR[2]) < 8) continue; n++; if (Math.random() < .85) { tree(s, x, rand(4.5, 7.5)); continue; } pine(s, x, rand(8, 14)); }   // (before the bridge: mostly round broadleaf trees, a few pines among them)
    // grass: the lawns and ledges flat and clean, a tuft of grass here and there on them (never on or by a path)
    const lawn = (s, x) => { const q_ = ngPad(s, x); return q_ && q_[2] === 'yard' && ngYardR(s, x) < .96 && !yardPaved(s, x, .55); };
    const wild = (s, x) => spire(s, x) && slope(s, x) < 1.4 && at(s, x) > 3 && ![[0, 0], [.9, 0], [-.9, 0], [0, .9], [0, -.9]].some(([a, b]) => onWay(s + a, x + b) || ngPad(s + a, x + b));
    const sprig = (s, x, y) => { const q = tw(s, x, y); tuft.push([q.x, q.y, q.z, rand(.5, .75)]); if (Math.random() < .4) { const a = rand(0, TAU), q2 = tw(s + Math.cos(a) * .5, x + Math.sin(a) * .5, y); tuft.push([q2.x, q2.y, q2.z, rand(.35, .5)]); } };
    for (let k = 0, n = 0; k < 3000 && n < 34; k++) { const s = rand(-26, 6), x = rand(-8, 32); if (!lawn(s, x)) continue; n++; sprig(s, x, NG.YARD[2]); }
    for (let k = 0, n = 0; k < 6000 && n < 160; k++) { const s = rand(-40, 70), x = rand(-50, 46); if (!wild(s, x)) continue; n++; sprig(s, x, at(s, x)); }
    for (let k = 0, n = 0; k < 3000 && n < 60; k++) { const s = rand(-99, -50), x = rand(-99, 60); if (at(s, x) < 2 || s > ngRiver(x) - NG.RW - 2 || onWay(s, x)) continue; n++; sprig(s, x, at(s, x)); }   // (before the bridge)
    nkTrees(tr, { seed: 1 }); if (elf) elf.done(); nkTufts(tuft, TX.nkGrass || (TX.nkGrass = nkGrassTex()), { color: 0xd4eca8 });
    if (pn.length) { const pm = nkFoliageMat({ vc: true, sway: .015, rim: .14, leafy: 30 }), c = new THREE.Color(), im = instanced(ngPineGeo(6, 12), pm, pn); for (let i = 0; i < im.count; i++) im.setColorAt(i, c.set([0xffffff, 0xd8ecd8, 0xc8dcc0][(Math.random() * 3) | 0])); im.instanceColor.needsUpdate = true; im.castShadow = true; } }  // --- ivy: thick curtains hanging off the rocks' tops, the ramparts' outer faces, the tiers' fronts and the round building; swaying slowly
  nkIvy(ivy.map(([s, x, top, len, a, wid]) => { const q = tw(s, x, top), d = tw(s + Math.cos(a), x + Math.sin(a), top).sub(q); return [q.x, q.y, q.z, len, Math.atan2(d.z, d.x), wid > 1.2 ? wid : 1 + wid * 2.4]; }));
  // --- moss: soft along the tops of the ramparts, the parapets and the balustrades, tongues hanging over their edges; in cushions where walls meet the ground
  nkMossStrip(mossRuns, TX.ngMoss);
  if (mossMounds.length) { const m = nkInst(nkBoulderGeo(1, 2), nkRockMat(TX.ngMoss, TX.ngMoss, { size: 6, vc: false }), mossMounds); m.receiveShadow = true; }
  // the rock, all of it placed: one batch per boulder shape
  for (const [g, [sh, ns]] of OC) { if (sh.length) { const m = nkInst(g, rockM, sh); m.castShadow = m.receiveShadow = true; } if (ns.length) nkInst(g, rockM, ns).receiveShadow = true; }   // (the outcrops: one batch for each look and height)
  BG.forEach((g, v) => { if (bl[v].length) { const m = nkInst(g, rockM, bl[v]); m.castShadow = m.receiveShadow = true; } if (blNS[v].length) nkInst(g, rockM, blNS[v]).receiveShadow = true; if (bl2[v].length) { const m = nkInst(BG2[v], rockM, bl2[v]); m.castShadow = m.receiveShadow = true; } });
  // --- the Narog: foam where it breaks round the piers and the pillars' feet, a fall off the lower west cliff into it with its mist
  { const fm = ps1(new THREE.MeshBasicMaterial({ map: TX.ngFoam, color: 0xf4ffff, transparent: true, opacity: .6, depthWrite: false })), fl = [];   /* (the banks' foam is the river's own: see above) */
    for (const [s, x, r] of NGT.wet) for (let k = 0, n = Math.round(r * 2.2); k < n; k++) { const a = k / n * TAU + rand(-.1, .1), d = r * rand(1, 1.25), q = tw(s + Math.cos(a) * d, x + Math.sin(a) * d, NG.WATER + .05); fl.push([q.x, q.y, q.z, rand(1.4, 2.2), 1, rand(1.2, 1.8), rand(0, 3)]); }   // (round the pillars standing in the river)
    for (const [s, x, r] of NGT.sprays) for (let k = 0; k < 26; k++) { const a = rand(0, TAU), d = r + rand(0, 2.5), q = tw(s + Math.cos(a) * d * .7, x + Math.sin(a) * d * 1.6, NG.WATER + .05); fl.push([q.x, q.y, q.z, rand(.9, 1.6), 1, rand(.7, 1.2), rand(0, 3)]); }
    instanced(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), fm, fl);
    const fx0 = FALL[1], rim = FALL[0] - 6, top = FALL[2] + 1.3, drop = top - NG.WATER, ft = TX.ngFall.clone(); ft.needsUpdate = true; ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(1, Math.max(1, drop / 9));
    // the fall: a sheet of water that slides over the rock's lip, bows out as it pours and widens as it drops, fading at its sides (not a flat card)
    if (drop > 3) { const sheet = (back, wk, map, col, op) => { const NV = 28, NI = 12, pos = [], uv = [], idx = [];
        for (let j = 0; j <= NV; j++) { const v = j / NV, w = (4.2 + 3.4 * v) * wk, out = 2.6 * Math.sqrt(v) + .4 * v - back, y = v < .08 ? top + .15 - v * 2 : top - (drop + .6) * Math.pow((v - .08) / .92, 1.25);   /* (a little run over the lip, then the drop) */
          for (let i = 0; i <= NI; i++) { const c = i / NI * 2 - 1, q = tw(rim + .9 - out - .45 * (1 - c * c) * Math.min(1, v * 4), fx0 + c * w / 2 + Math.sin(v * 9 + c * 2) * .12, y); pos.push(q.x, q.y, q.z); uv.push(i / NI, 1 - v); } }
        for (let j = 0; j < NV; j++) for (let i = 0; i < NI; i++) { const a = j * (NI + 1) + i, b = a + NI + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
        const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); fg.setIndex(idx); fg.computeVertexNormals();
        const m = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ map, color: col, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false })); m.userData.keep = true; scene.add(m); return m; };
      const ft2 = ft.clone(); ft2.needsUpdate = true; ft2.repeat.set(1.3, Math.max(1, drop / 13)); sheet(.45, 1.14, ft2, 0xc8ecf4, .6); sheet(0, 1, ft, 0xffffff, .95); NGT.falls = ft; NGT.falls2 = ft2;
      // at its foot: white water churning out in rings (two, turning against each other), puffs of foam, spray and mist
      const pool = (r, sp, op) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40).rotateX(-Math.PI / 2), ps1(new THREE.MeshBasicMaterial({ map: TX.ngFoamRing, color: 0xf8ffff, transparent: true, opacity: op, depthWrite: false }))); tw(rim - 2.2, fx0, NG.WATER + .07 + sp * .01, m.position); m.userData.keep = true; scene.add(m); return [m, sp]; };
      NGT.pools = [pool(4.6, .12, .85), pool(6.4, -.07, .45)];
      NGT.sprays.push([rim - 1.5, fx0, 2.2]); NGT.mists.push([rim - 1.8, fx0]); glow(rim - 1.5, fx0, NG.WATER + 1.2, 0xffffff, 7, .35); } }
  gfxPebbles(T_, GB, { walls: wallFeet, rocks: rockFeet, free: (s, x) => !ngPad(s, x), at, rock: TX.ngRock, moss: TX.ngMoss, n: 1500 });   // (src/60-graphics.js)
  // (what hangs on a wall goes into the scene itself first: baking merges the wall away, and a piece alone in its looks would go with it)
  for (const o of scene.children.slice(first)) if (o.isMesh && o.children.length) { o.updateMatrixWorld(true); [...o.children].forEach(c => scene.attach(c)); }
  bakeScenery(scene.children.slice(first));
  recentreLevel(first);   // (drawn from the level's middle: see recentreLevel)
}
// everything a level built where it stands in the world (its ground, its merged scenery, its batches) moved to be drawn from the level's middle (tw(0, 0, 0)):
// the Beleriand levels are 150 km out, where the graphics card's numbers keep only a centimetre or two, and the ground shook as the camera moved.
// first: where the level's own things begin in scene.children. Anything placed with its own position, turn or size is left as it is
function recentreLevel(first) {
  const c = tw(0, 0, 0), done = new Set();
  for (const o of scene.children.slice(first)) { if (!o.isMesh || o.position.lengthSq() > 1e-6 || o.rotation.x || o.rotation.y || o.rotation.z || o.scale.x !== 1) continue;
    if (o.isInstancedMesh) { for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, _m4); _m4.elements[12] -= c.x; _m4.elements[13] -= c.y; _m4.elements[14] -= c.z; o.setMatrixAt(i, _m4); } o.instanceMatrix.needsUpdate = true; }
    else { if (done.has(o.geometry)) continue; done.add(o.geometry); o.geometry.translate(-c.x, -c.y, -c.z); }
    o.position.copy(c); o.updateMatrixWorld(true); }
}
function updateNargothrond(dt, TH) {
  const N_ = TH.ng; if (!N_) return;
  if (N_.ivy) N_.ivy.value = T; if (N_.river) N_.river.value = T;
  if (N_.falls) N_.falls.offset.y += dt * 1.8; if (N_.falls2) N_.falls2.offset.y += dt * 1.15;
  if (N_.pools) for (const [m, sp] of N_.pools) m.rotation.y += dt * sp;   // (the white water at the fall's foot, churning)
  for (const [s, x, r] of N_.sprays) if (Math.random() < dt * 9) { const a = rand(0, TAU), p = tw(s + Math.cos(a) * r * .6, x + Math.sin(a) * r * 1.3, NG.WATER + .1); fx.spawn(p.x, p.y, p.z, rand(-1, 1), rand(1.2, 2.6), rand(-1, 1), rand(.6, 1.1), .3, .1, [.95, 1, 1], [.75, .9, .95], 6, .3); }
  NK.uT.value = T;
  if (N_.yardFx && Math.random() < dt * 16) { const [s, x, y] = N_.yardFx, a = rand(0, TAU), p = tw(s, x, y); fx.spawn(p.x, p.y, p.z, Math.cos(a) * rand(.6, 1.1), rand(1.4, 2.2), Math.sin(a) * rand(.6, 1.1), rand(.5, .8), .14, .05, [.9, 1, 1], [.7, .9, .95], 6, .2); }   // (the fountain's spray)
  for (const [s, x] of N_.mists) if (Math.random() < dt * 4) smoke.spawn(...tw(s + rand(-1.5, 1.5), x + rand(-2, 2), NG.WATER + rand(.2, 1.5)).toArray(), rand(-.3, .3), rand(.4, 1), rand(-.3, .3), rand(3, 5), 2.2, 6, [.9, .95, .96], [.85, .9, .92], -.05, .12);
}
