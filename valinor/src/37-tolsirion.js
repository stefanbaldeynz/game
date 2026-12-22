'use strict';
// =====================================================================
//  TOL SIRION, the isle in the Pass of Sirion, after Stefan's painting (concept/tolsirion.jpg) and its plan and section (concept/tolsirion-plan.jpeg,
//  tolsirion-section.jpeg): from the cliff path on the mainland over the long bridge, through the bridgehead tower onto the steep isle dense with firs;
//  up its south-west face in S-bends to the gatehouse in the curtain wall that rings the summit; into the bailey, up the steps through the inner gate to
//  the inner ward at the white tower's foot, its own ring of wall about it. Round towers under green conical roofs; firs inside the curtain to the north
//  and east; from a postern in the north curtain a narrow path down the north face to a ledge over the river, where it has fallen away in two places.
//  Golden hour; the Sirion teal in its gorge all round, falls into it from the valleys either side. Built with the Beleriand kit (36-bel-kit.js);
//  ?layout=goopgod: the old one on UT2004's DM-GoopGod
// =====================================================================
// (s: north, x: east, y: up, in metres.) IC: the isle's middle, IR: where its slopes run out into the river, TOP: the buildings' base height; LEV: the
// summit's level; RING: the curtain's radius round IC, drawn in to GR at the gate (its angle GA, 0 north, towards the east); IN: the inner wall's middle
// and radius, INY the inner ward's height, IGA its gate's angle; DECK: the bridge's deck; TOWER: the white tower (s, x, height); BH: the bridgehead tower
const TS = { IC: [22, 14], IR: 56, TOP: 52, LEV: 50, RING: 30, GR: 22.5, GA: -2.37, IN: [34, 17, 12], INY: 54, IGA: -2.58, DECK: 18, WATER: 0, BED: -3, TOWER: [41, 16, 45], BH: [-18.4, -16.5], GAPS: [[55.5, 26.5], [59.85, 1.7]] };
const tsSS = ngSS;
// a point round the isle: r from its middle, at angle a (0 north, towards the east), at height y
const tsAt = (r, a, y) => [TS.IC[0] + Math.cos(a) * r, TS.IC[1] + Math.sin(a) * r, y];
const tsMain = s => -50 + 4 * Math.sin(s * .06) + 2 * Math.sin(s * .17);   // (where the mainland's cliff edge is, west of the isle)
const tsRI = (s, x) => { const ds = s - TS.IC[0], dx = x - TS.IC[1], a = Math.atan2(dx, ds); return Math.hypot(ds, dx) * (1 + .05 * Math.sin(a * 3 + 1) + .03 * Math.sin(a * 7)); };
// the curtain's radius at angle a: round the summit's edge, drawn in on the south-west where the S-bends arrive at the gate
const tsWrap = a => Math.atan2(Math.sin(a), Math.cos(a)), tsRing = a => TS.RING + 1.2 * Math.sin(a * 3) - (TS.RING - TS.GR) * tsSS(1.25, .75, Math.abs(tsWrap(a + 2.75)));   // (drawn in from the great bend round to beyond the gate, inside the S-bends)
const tsRingPt = a => tsAt(tsRing(a), a), tsInPt = a => [TS.IN[0] + Math.cos(a) * TS.IN[2], TS.IN[1] + Math.sin(a) * TS.IN[2]];
const tsInR = (s, x) => Math.hypot(s - TS.IN[0], x - TS.IN[1]);   // (how far from the inner ward's middle)
// how far (s, x) is inside the curtain (below 0: outside it)
const tsInCurtain = (s, x) => { const ds = s - TS.IC[0], dx = x - TS.IC[1]; return tsRing(Math.atan2(dx, ds)) - Math.hypot(ds, dx); };
BK_PLACES.tolsirion = {
  C: 100, floor: TS.BED, start: [-38, -90],
  pal: { stone: 0xfff2d8, stoneHi: 0xfff8e8, stoneLo: 0xc8c4b8, roof: 0x4e7a5a, pave: 0xe8dcb4, paveEdge: 0x9aae70, rock: 0xd8dcd0 },
  water: { y: TS.WATER, shal: 0x5ec4bc, deep: 0x1e6a66 }, farTrees: 5200, treeLine: 120, dress: { clumps: 55, along: 18, woods: 130, tufts: 190, pine: .3 },
  // the ways: the path along the mainland's cliff to the bridge; the S-bends up the isle's face from the bridgehead to the great bend, and on up to the gate;
  // the steps up from the bailey through the inner gate; the postern path down the north face, broken in two places (jump them)
  walks: [
    { id: 'cliff', hw: 2.2, edge: 'low', pts: [[-38, -90, 18], [-34, -80, 18], [-30, -70, 18], [-27, -64.5, 18]] },
    { id: 'climbA', hw: 2.2, edge: 'cren', pts: [tsAt(45.5, -2.85, 18), tsAt(44.5, -3.05, 21.5), tsAt(44, -3.25, 25), tsAt(43, -3.45, 28.5), tsAt(42, -3.6, 32.5), tsAt(37, -3.92, 34)] },
    { id: 'climbB', hw: 2.2, edge: 'low', pts: [tsAt(37, -3.92, 34), tsAt(31, -3.5, 38), tsAt(30, -3.25, 42), tsAt(29, -3.0, 44.5), tsAt(27, -2.75, 47), tsAt(24, -2.4, 49), tsAt(17.5, -2.3, TS.LEV)] },
    { id: 'innerStair', hw: 2.4, edge: 'low', pts: [[19, 7.2, TS.LEV], [22.2, 9.4, 51.5], [25.2, 11.4, TS.INY], [27.5, 13.2, TS.INY]] },
    { id: 'postA', hw: 1.4, edge: 'low', pts: [[50.6, 14, TS.LEV], [54.2, 15, 48.8], [55, 22, 46.4], [55.4, 24, 45.8]] },
    { id: 'postB', hw: 1.4, edge: 'low', pts: [[55.6, 29, 45.8], [56.8, 31.6, 45.2], [58.8, 31.2, 44.2], [59.4, 24, 41.6], [59.6, 12, 38.6], [59.8, 4.2, 37.2]] },
    { id: 'postC', hw: 1.4, edge: 'low', pts: [[59.9, -.8, 37.2], [61, -2.8, 36.6], [62.8, -1, 35.2], [63.6, 6, 32.6], [64, 10, 31.2]] },
  ],
  // the courts: the bridgehead (fight 1), the great bend (quiet now), the bailey inside the gate (fight 2), the inner ward before the tower (fight 3, Draugluin), the postern's ledge
  courts: [
    { id: 'p1', s: -17.4, x: -9.7, y: 18, a: 10, b: 10, p: 2, edge: 'low' },
    { id: 'p2', s: tsAt(37, -3.92)[0], x: tsAt(37, -3.92)[1], y: 34, a: 9, b: 9, p: 2, edge: 'low' },   // (the great bend, where the S turns back)
    { id: 'bailey', s: 13.5, x: 5, y: TS.LEV, a: 7, b: 7.5, p: 2.4, edge: false },
    { id: 'ward', s: 29, x: 15.5, y: TS.INY, a: 7, b: 8, p: 2.6, edge: false },
    { id: 'ledge', s: 64.8, x: 13.2, y: 31, a: 3, b: 3.6, p: 2, edge: 'low' },
  ],
  bridges: [{ s0: -26.6, x0: -63.5, s1: -19, x1: -18.5, y: 18, hw: 3, ia: 'the mainland', ib: 'the isle' }],
  plazas: [[-17.4, -9.7, 18, 10, [-21, 3]], [13.5, 5, TS.LEV, 7.5, [20.5, 8.4]], [29, 15.5, TS.INY, 8.5, [38, 16]]],
  crates: [['su', 65.4, 14.2]],   // (the reward at the foot of the postern path)
  way: [[-38, -90], [-34, -80], [-30, -70], [-27, -64.5], [-26.6, -63.5], [-19, -18.5], [-17.4, -9.7], tsAt(45.5, -2.85), tsAt(44.5, -3.05), tsAt(44, -3.25), tsAt(43, -3.45), tsAt(42, -3.6), tsAt(37, -3.92),
    tsAt(31, -3.5), tsAt(30, -3.25), tsAt(29, -3.0), tsAt(27, -2.75), tsAt(24, -2.4), tsAt(17.5, -2.3), [13.5, 5], [19, 7.2], [22.2, 9.4], [25.2, 11.4], [27.5, 13.2], [29, 15.5]].map(p => [p[0], p[1]]),
  // the land: the mainland high on the west, its cliff falling to the river; the isle a steep hill, its top level out to the curtain and a little beyond, the
  // inner ward raised inside its own wall; the far banks rising to cliffs
  natural(s, x) {
    const n = Math.sin(s * .07) * Math.cos(x * .06) * .9 + Math.sin(s * .19 + x * .13) * .35, xm = tsMain(s);
    if (x < xm + 4) { const e = xm + 4 - x; let y = 18 + n * .6 + 22 * tsSS(-98, -125, x) + 8 * tsSS(-60, -90, s) * tsSS(-80, -115, x);   /* (rising to the west well back from the path, so it starts in the open) */ y = lerp(TS.BED, y, tsSS(0, 7, e)); return [y, e < 7 ? 'c' : 'g', false]; }
    const r = tsRI(s, x); if (r < TS.IR) { const top = tsRing(Math.atan2(x - TS.IC[1], s - TS.IC[0])) + 2.5;
      if (r < top) { const di = TS.IN[2] - tsInR(s, x); return [lerp(TS.LEV + .3 * n * tsSS(-2, -6, di), TS.INY, tsSS(-1.2, 1.2, di)), 'g', false]; }   // (the summit, level within the curtain; the inner ward up inside its wall)
      let y = TS.LEV * tsSS(TS.IR, top, r) + n * 1.6 * tsSS(TS.IR - 4, TS.IR - 14, r); for (const [gs, gx] of TS.GAPS) y -= 9 * tsSS(2.4, 1.1, Math.hypot(s - gs, x - gx));   /* (where the postern path has fallen away) */ return [lerp(TS.BED, y, tsSS(TS.IR, TS.IR - 3, r)), 'c', true]; }
    if (r > 74) { const hi = tsSS(-50, 10, s), y = 6 + (4 + 52 * tsSS(72, 98, r)) * (.25 + .75 * hi) + n * 3; return [lerp(TS.BED, y, tsSS(74, 80, r)), hi > .5 ? 'c' : 'g', false]; }   // (high cliffs behind the isle; low wooded banks in front, the river running on towards you)
    return [TS.BED + n * .4, 'w', false];
  },
  // beyond the level: the gorge running on north and south with the river in it, mountains rising either side into the haze
  far(s, x, d) {
    const n = Math.sin(s * .011 + 1.3) * Math.cos(x * .013 - .4) + .5 * Math.sin(s * .027 - x * .021 + 2) + .25 * Math.sin(s * .061 + x * .047), cx = 14 + 26 * Math.sin(s * .006), g = Math.abs(x - cx);
    if (g < 24 && Math.abs(s) > 70) return [TS.BED, [.3, .42, .4]];
    const rg = 1 - Math.abs(Math.sin(s * .019 + Math.sin(x * .011) * 2)) * .5 - Math.abs(Math.sin(x * .023 + Math.sin(s * .017) * 2)) * .5, y = 40 + 230 * tsSS(0, 300, d) * (.55 + .7 * rg) + n * (6 + 26 * tsSS(20, 300, d));   /* (ridged peaks, rocky and high, as the painting's) */
    return [lerp(TS.BED, y, tsSS(24, 40, g)), [.62, .72, .58]];
  },
  gcol(k, x) { return k === 'w' ? [.35, .45, .42] : k === 'p' || k === 's' ? [1.2, 1.1, .95] : k === 'g' ? [.9, 1, .78] : [.56, .68, .46]; },   // (the rock grey-green with moss, as the painting's cliffs)
  firTint: [1.05, 1.2, .95],
  // trees: none within the curtain but the firs planted there (tsBuild), none on the ways
  treeOK: (s, x) => tsInCurtain(s, x) < -3,
  build: tsBuild,
  update(dt) { tsUpdate(this, dt); },
};
// =====================================================================
//  THE DRESSING, after concept/tolsirion-bailey.jpeg and tolsirion-bridge.jpeg: the walls' corbelled battlements and arrow slits, the towers' corbelled
//  crowns, the wall-walk stair, the halls' doors and urns, the inner ward's lawns and the steps to the tower door, the white tower's crown of turrets, its
//  spire, balcony and flying gallery, the standing stones along the cliff path, mist in the gorge. Built with the white city kit's still stonework (50) in
//  the isle's pale stone (TS_PAL), each part one draw
// =====================================================================
const TS_PAL = { mar: [0xf4eee2, 0], hi: [0xfcf8ee, 0], lo: [0xdcd6ca, 0], sh: [0xbcbab4, 0], gap: [0x2e363c, 4], wood: [0x8a5a34, 4], woodD: [0x5e3c22, 4], iron: [0x3a3a40, 4], cone: [0x4e7a5a, 3], lawn: [0x86b850, 4], old: [0xb8b4a6, 0], glass: [0x6f9aa8, 2], lamp: [0xfff0c8, 5] };
// a stretch of curtain L long (x from 0), its middle line at z 0, th thick: two rows of corbels under its parapet on both faces, a band at its foot, arrow
// slits in its outer face (towards -z) at intervals; top: the wall's top, base: its foot's level
function tsWallDressM(M, L, th, top, base, seed = 0) {
  const n = Math.max(1, Math.round(L / .9)), h = th / 2;
  for (const sd of [-1, 1]) { for (let k = 0; k < n; k++) { const u = (k + .5) * L / n; M.at('box', 'hi', u, top - 1.55, sd * (h + .16), .42, .45, .32); M.at('box', 'hi', u, top - 1.1, sd * (h + .3), .46, .42, .3); }
    M.at('box', 'mar', L / 2, top - .7, sd * (h + .3), L + .2, .72, .34); M.at('box', 'lo', L / 2, base + .5, sd * (h + .1), L, .5, .2); }
  for (let u = 2.5 + seed % 3; u < L - 1; u += 5.5) { M.at('arch', 'gap', u, top - 5.2, -h - .03, .26, 1.5 / 1.6, 1, Math.PI); M.at('ring', 'hi', u, top - 5.25, -h - .02, .34, 1.6 / 1.6, .6, Math.PI); }
}
// a round tower's corbelled crown (r its radius, y the crown's height) and three arrow slits facing out (towards -z)
function tsTowerDressM(M, r, y) { const n = Math.max(10, Math.round(2 * Math.PI * r / .8)); for (let k = 0; k < n; k++) { const a = k / n * 2 * Math.PI; M.at('box', 'hi', Math.sin(a) * (r + .14), y - 1.25, Math.cos(a) * (r + .14), .4, .5, .3, a); }
  M.at('cyl', 'mar', 0, y - .8, 0, r + .32, .6, r + .32); for (const o of [-.7, 0, .7]) { const a = Math.PI + o; M.at('arch', 'gap', Math.sin(a) * (r + .02), y - 5.5 - Math.abs(o) * 2, Math.cos(a) * (r + .02), .24, 1.4 / 1.6, 1, a); } }
// a hall's door: two leaves of oak in a pointed arch, strapped in iron, its moulded frame; a stone urn either side of some
function tsDoorM(M, urns) { M.at('arch', 'woodD', 0, 0, .02, 1.7, 3 / 1.6, 1); M.at('arch', 'wood', 0, .05, .05, 1.5, 2.85 / 1.6, 1); M.at('ring', 'hi', 0, -.05, .03, 1.95, 3.25 / 1.6, 1.2); for (const y of [.6, 1.5, 2.3]) M.at('box', 'iron', 0, y, .09, 1.4, .1, .04); M.at('box', 'woodD', 0, 0, .08, .06, 2.6, .04);
  if (urns) for (const sd of [-1, 1]) { M.at('cyl', 'hi', sd * 1.6, 0, .7, .28, .4, .28); M.at('bowl', 'hi', sd * 1.6, .4, .7, .5, .55, .5); M.at('lump', 'lawn', sd * 1.6, .95, .7, .38, .2, .38); } }
// a weathered standing stone, its top rounded like a grave marker, leaning a little
function tsStoneM(M, k = 1) { M.at('box', 'old', 0, -.4, 0, .62 * k, 1.5 * k, .24 * k); M.at('cyl', 'old', 0, 1.1 * k - .02, 0, .31 * k, .24 * k, .31 * k, 0, Math.PI / 2); M.at('box', 'sh', 0, .7 * k, .13 * k, .4 * k, .5 * k, .02); }
function tsDress(K, D) {
  const { S, at, cyl, cone, merl, B, BKT } = K, PI = Math.PI, C = wcCity(K, { cell: 60, pal: TS_PAL });
  // --- the walls: their battlements on corbels, slits and foot bands, run by run (each run's points along the ring, its height, its thickness)
  for (const [P_, top, th, base] of D.walls) for (let i = 0; i + 1 < P_.length; i++) { const [s0, x0] = P_[i], [s1, x1] = P_[i + 1], L = Math.hypot(s1 - s0, x1 - x0), a = Math.atan2(s1 - s0, -(x1 - x0)); C.piece(M => tsWallDressM(M, L, th, top, base, i), s0, x0, 0, a); }
  for (const [s, x, r, y] of D.towers) C.piece(M => tsTowerDressM(M, r, y), s, x, 0, Math.atan2(s - TS.IC[0], x - TS.IC[1]) + PI / 2);
  // --- the wall-walk stair in the bailey: a straight flight up the curtain's inside to its walk, a low wall along its open side (not walked on)
  { const a = -1.82, [s, x] = tsAt(tsRing(a) - 2.7, a), ta = a + PI / 2, ds = Math.cos(ta), dx = Math.sin(ta), n = 15, len = n * .62; C.piece(M => { for (let k = 0; k < n; k++) { M.at('box', 'hi', k * .62 + .31, 0, 0, .64, (k + 1) * .66, 1.8); } M.loft([[0, -.95, 0], [len, -.95, n * .66], [len, -.95, n * .66 + .9], [0, -.95, .9]].map(([u, z, y]) => [[u, y, z], [u, y + .01, z - .25]]), ['mar']); M.at('box', 'mar', len + .8, 0, 0, 1.6, n * .66 + .1, 2.4); }, s, x, TS.LEV - .05, Math.atan2(-dx, ds) + PI / 2);
    for (let k = 0; k <= n; k += 2) { const u = k * .62; B.push([s + ds * u - 1, s + ds * u + 1, x + dx * u - 1, x + dx * u + 1, TS.LEV + (k + 1) * .66 + 1.2, 'wall', TS.LEV - 1]); } }
  // --- the halls' doors, facing their courts; urns by some
  for (const [s, x, len, wd, a, base, to, urns] of D.halls) { const n1 = [-Math.sin(a), -Math.cos(a)], c = to || [TS.IC[0], TS.IC[1]], sd = (c[0] - s) * n1[0] + (c[1] - x) * n1[1] > 0 ? 1 : -1, n = [n1[0] * sd, n1[1] * sd], ds = s + n[0] * (wd / 2 + .02), dx = x + n[1] * (wd / 2 + .02); C.piece(M => tsDoorM(M, urns), ds, dx, base, Math.atan2(n[1], n[0])); }
  // --- the inner ward: beds of lawn either side of the way to the tower door, kerbed; the steps up to the door
  { const A = [25.4, 11.6], Bq = [36.4, 15.6], l = Math.hypot(Bq[0] - A[0], Bq[1] - A[1]), ds = (Bq[0] - A[0]) / l, dx = (Bq[1] - A[1]) / l, y = TS.INY + .09;
    for (const sd of [-1, 1]) { const m = [lerp(A[0], Bq[0], .5) - dx * sd * 4.4, lerp(A[1], Bq[1], .5) + ds * sd * 4.4], ring = Array.from({ length: 20 }, (_, k) => { const t = k / 20 * TAU, e = [Math.cos(t), Math.sin(t)], p = [Math.sign(e[0]) * Math.pow(Math.abs(e[0]), .4) * 3.6, Math.sign(e[1]) * Math.pow(Math.abs(e[1]), .4) * 1.9]; return [m[0] + ds * p[0] - dx * p[1], m[1] + dx * p[0] + ds * p[1]]; });
      C.st(m[0], m[1]).face(ring.map(([s, x]) => [-x, y, s]), 'lawn'); C.st(m[0], m[1]).loft(ring.concat([ring[0]]).map(([s, x]) => { const o = [(s - m[0]) * .06, (x - m[1]) * .06]; return [[-x, y - .1, s], [-x, y + .08, s], [-(x + o[1]), y + .08, s + o[0]]]; }), ['hi', 'hi']); }
    const [ts, tx] = TS.TOWER; for (let k = 0; k < 3; k++) C.at('box', 'hi', ts - 4.9 - k * .55, tx, TS.INY - .3, 3.6 + k * .8, .42 - k * .14, .9 + k * .55, 0); }
  // --- the white tower: tall pointed windows round it, a balcony on its south face, a crown of four turrets with green cones and finials at its top, a
  //     spire over all; little turrets round its foot; the flying gallery on its arch to the turret beside the hall
  { const [s, x, h] = TS.TOWER, y0 = TS.INY - 3, H = h + 1, top = y0 + H;
    C.piece(M => { for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + PI / 8; for (const v of [H * .42, H * .7]) { M.at('arch', k % 2 ? 'glass' : 'gap', Math.sin(a) * 4.05, y0 + v, Math.cos(a) * 4.05, .5, 2.6 / 1.6, 1, a); M.at('ring', 'hi', Math.sin(a) * 4.07, y0 + v - .05, Math.cos(a) * 4.07, .66, 2.75 / 1.6, .6, a); } }
      const by = y0 + H * .55; M.at('box', 'hi', 0, by, 4.35, 2.8, .25, 1.2); for (let k = 0; k < 8; k++) M.at('bal', 'hi', -1.25 + k * .36, by + .25, 4.85, .09, .7, .09); M.at('box', 'hi', 0, by + .95, 4.85, 2.8, .12, .18); M.at('arch', 'gap', 0, by + .25, 3.95, .8, 2.4 / 1.6, 1);
      for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + PI / 4, tx = Math.sin(a) * 4.6, tz = Math.cos(a) * 4.6; M.at('cyl', 'mar', tx, top - 2, tz, .95, 5.5, .95); M.at('cyl', 'hi', tx, top + 3.3, tz, 1.1, .4, 1.1); M.at('cone', 'cone', tx, top + 3.7, tz, 1.05, 4.2, 1.05); M.at('ball', 'hi', tx, top + 7.95, tz, .16, .16, .16); for (let j = 0; j < 4; j++) { const b = j / 4 * TAU; M.at('box', 'hi', tx + Math.sin(b) * 1, top + 1, tz + Math.cos(b) * 1, .3, .4, .25, b); } }
      M.at('cyl', 'lo', 0, top + 2.9, 0, 3.4, 2.4, 3.4); M.at('cone', 'cone', 0, top + 5.3, 0, 4.1, 16, 4.1); M.at('ball', 'hi', 0, top + 21.4, 0, .34, .34, .34); }, s, x, 0, PI);
    for (const a of [-2.2, -.7, 1.9]) { const ts = s + Math.cos(a) * 5.6, tx = x + Math.sin(a) * 5.6; cyl(ts, tx, TS.INY - 1, 1.15, 1.25, 10.5, K.stone, 14); cone(ts, tx, TS.INY + 9.5, 1.45, 3.6, K.roofM, 14); K.solidR(ts, tx, 1.1, TS.INY - 1, TS.INY + 9.5); }
    const G_ = [37.6, 28.4], gy = TS.INY + 16; cyl(G_[0], G_[1], TS.INY - 1, 2.3, 2.5, gy - TS.INY + 6, K.stone, 18); cone(G_[0], G_[1], gy + 5, 2.7, 5, K.roofM, 18); K.solidR(G_[0], G_[1], 2.3, TS.INY - 1, gy + 5);
    { const d = [G_[0] - s, G_[1] - x], l = Math.hypot(...d), u0 = 4.2, u1 = l - 2.2, a = Math.atan2(d[0], -d[1]); C.piece(M => { const L = u1 - u0; M.at(wcPlate(+L.toFixed(2), 4.2, L / 2 - .5, 3.6, 1.6), 'mar', L / 2, gy - 3.6, .8); M.at('box', 'hi', L / 2, gy + .6, 0, L, .3, 2); for (const z of [-.85, .85]) { M.at('box', 'mar', L / 2, gy + .9, z, L, 1.1, .3); for (let k = 0; k < Math.floor(L / .9); k++) M.at('box', 'hi', (k + .5) * L / Math.floor(L / .9), gy + .25, z * 1.12, .35, .4, .25); } for (let k = 0; k < 3; k++) M.at('arch', 'glass', (k + .5) * L / 3, gy + 1.1, 1.02, .4, 1, 1); }, s + d[0] / l * u0, x + d[1] / l * u0, 0, a); } }
  // --- the standing stones along the cliff path's edge, old and leaning
  { const R_ = S.RIB.find(r => r.id === 'cliff'); for (let i = 6; i < R_.pts.length - 2; i += 14) { const p = R_.pts[i], q = R_.pts[i + 1], ds = q[0] - p[0], dx = q[1] - p[1], l = Math.hypot(ds, dx) || 1, sd = i % 28 < 14 ? 1 : -1, s = p[0] - dx / l * (R_.hw + .9) * sd, x = p[1] + ds / l * (R_.hw + .9) * sd; C.piece(M => tsStoneM(M, rand(.85, 1.1)), s, x, at(s, x) - .05, Math.atan2(ds, dx) + rand(-.25, .25)); } }
  // --- mist in the gorge round the bridge's piers and under its great arch
  { const b = S.bridges[0]; for (const u of [.3, .47, .62]) BKT.mists.push([lerp(b.s0, b.s1, u), lerp(b.x0, b.x1, u), TS.WATER, 6]); }
  C.flush(); return C;
}
// the golden-hour light (as the painting: the low sun from the west, gold on the left, lilac-blue to the right, soft fog in the valleys)
if (bkOwn('tolsirion')) { const c = BELV.find(c => c.loc === 'tolsirion'); c.env = THEMES.bel_tolsirion.env = { sky: [0x6a84b8, 0xa8bcd8, 0xf2d8b8, 0xf8dca5], fog: [100, 480], fogC: 0xd8ccc0, amb: [0x8a8aa8, .55], hemi: [0xf8ead0, 0x4a5a3a, .55], sun: [0xffe2b0, 1.02], east: [0xb8a8e0, .22], cloud: 0xfde4c0, bloom: .35, sunDir: [90, 55, -30] }; }
// each frame: off the postern path down the north face (or into the river below it), and you're put back in the bailey
function tsUpdate(S, dt) {
  if (state !== 'play' || !LV.layout || LV.layout.bk !== S || !P.ground) return; const r = Math.hypot(P.s - TS.IC[0], P.x - TS.IC[1]);
  if (P.s > 46 && r > tsRing(Math.atan2(P.x - TS.IC[1], P.s - TS.IC[0])) + 1.5 && !bkPad(S, P.s, P.x)) { P.s = 13.5; P.x = 5; P.y = TS.LEV + .1; P.vs = P.vx = P.vy = 0; P.invT = 1; cam.snap = true; gs.falls = (gs.falls || 0) + 1; if (SIMMING || AUTOFIGHT) console.log('tolsirion: back to the bailey'); }
}
function tsBuild(K) {
  const { S, at, wall, box, cyl, cone, roundTower, pillar, clearOf, onWay, fir, tuft, fall, bridge, curtain, merl, glow, stone, stoneHi, stoneLo, roofM, dark, winLit } = K, PI = Math.PI;
  // the bridge: one tall round arch over the main channel, smaller ones on the causeway
  const b = S.bridges[0]; bridge(b, { foot: TS.BED, arches: [[.24, 3, 9], [.47, 8.5, 15.5], [.7, 3.6, 10], [.86, 2.6, 7]] });
  // the bridgehead tower where it meets the isle: square, its corners rounded, crenellated, the way passing through its pointed arch
  { const len = Math.hypot(b.s1 - b.s0, b.x1 - b.x0), ds = (b.s1 - b.s0) / len, dx = (b.x1 - b.x0) / len, [cs, cx] = TS.BH, w = 6.4, y0 = at(cs, cx) - 5, H = TS.DECK + 12 - y0;
    wall(cs + dx * w, cx - ds * w, cs - dx * w, cx + ds * w, y0, H, 5.6, { ops: [[w, 3.1, TS.DECK - y0 + 7.6, 'point']], bands: [TS.DECK - y0 + 9.4, H - 1.4], cren: 'both' });
    for (const sd of [-1, 1]) box(cs + dx * sd * (w - .6), cx - ds * sd * (w - .6), TS.DECK + 12, 1.4, 2.6, 6, stone, Math.atan2(dx, ds)); glow(cs, cx, TS.DECK + 4, 0xffd890, 5, .25); }
  // the curtain round the summit: crenellated, round towers along it under green conical roofs, the gatehouse where the S-bends arrive, a postern in the north
  const top = TS.LEV + 10, gap = .26, pg = .07, N = 40, A0 = TS.GA + gap, A1 = TS.GA + 2 * PI - gap, run = (a0, a1) => { const n = Math.max(2, Math.round((a1 - a0) / (2 * PI) * N)); return Array.from({ length: n + 1 }, (_, k) => tsRingPt(lerp(a0, a1, k / n))); };
  const D = { walls: [], towers: [], halls: [] }, RA = run(A0, -pg), RB = run(pg, A1); curtain(RA, top, 2.2); curtain(RB, top, 2.2); D.walls.push([RA, top, 2.2, TS.LEV], [RB, top, 2.2, TS.LEV]);   // (D: what the dressing works on, tsDress)
  for (const a of [-1.55, -.85, -.32, .45, 1.05, 1.7, 2.35, 3.0, 3.65]) { const [s, x] = tsRingPt(a); roundTower(s, x, TS.LEV - 4, top + 4 - (TS.LEV - 4), 2.9, { wins: 3 }); D.towers.push([s, x, 2.9, top + 4]); }
  { const [s0, x0] = tsRingPt(-pg), [s1, x1] = tsRingPt(pg), len = Math.hypot(s1 - s0, x1 - x0); wall(s0, x0, s1, x1, TS.LEV - 3, top - TS.LEV + 3, 2.4, { ops: [[len / 2, 1.5, 6.2, 'point']], cren: 'both' }); }   // (the postern, a little pointed door)
  // the gatehouse: a pointed arch between two round towers with green conical roofs, carved bands, a crenellated top
  { const [s0, x0] = tsRingPt(TS.GA - gap), [s1, x1] = tsRingPt(TS.GA + gap), len = Math.hypot(s1 - s0, x1 - x0), fy = Math.min(at(s0, x0), at(s1, x1)) - 2;
    wall(s0, x0, s1, x1, fy, top + 2 - fy, 4, { ops: [[len / 2, 2.3, TS.LEV - fy + 6.2, 'point']], bands: [TS.LEV - fy + 8.2, top - fy], cren: 'both' });
    for (const [s, x] of [[s0, x0], [s1, x1]]) { roundTower(s, x, fy, top + 6 - fy, 3.3, { wins: 4 }); D.towers.push([s, x, 3.3, top + 6]); } glow((s0 + s1) / 2, (x0 + x1) / 2, TS.LEV + 3, 0xffd890, 6, .3); }
  // the inner wall round the inner ward: crenellated, small round towers along it, the inner gate facing the bailey up its steps
  { const it = TS.LEV + 10, ig = .36, M_ = 26, ring = []; for (let k = 0; k <= M_; k++) ring.push(tsInPt(TS.IGA + ig + k / M_ * (2 * PI - 2 * ig))); curtain(ring, it, 2); D.walls.push([ring, it, 2, TS.LEV]);
    for (const a of [-1.5, -.3, .9, 2.1]) { const [s, x] = tsInPt(a); roundTower(s, x, TS.LEV - 3, it + 3 - TS.LEV + 3, 2.2, { wins: 2 }); D.towers.push([s, x, 2.2, it + 3]); }
    const [s0, x0] = tsInPt(TS.IGA - ig), [s1, x1] = tsInPt(TS.IGA + ig), len = Math.hypot(s1 - s0, x1 - x0); wall(s0, x0, s1, x1, TS.LEV - 3, it + 1.5 - TS.LEV + 3, 2.6, { ops: [[len / 2, 2.5, 5 + TS.INY - TS.LEV + 3, 'point']], bands: [it - TS.LEV + 2], cren: 'both' });
    for (const [s, x] of [[s0, x0], [s1, x1]]) { roundTower(s, x, TS.LEV - 3, it + 4.5 - TS.LEV + 3, 1.9, { wins: 2 }); D.towers.push([s, x, 1.9, it + 4.5]); } }
  // the white tower: slender, carved bands up it, a ring of tall windows near the top, a crenellated crown that reads against the sky from the bridge; its
  // door at the inner ward's north side, the way down to the dungeons
  { const [s, x, h] = TS.TOWER, y0 = TS.INY - 3, H = h + 1; cyl(s, x, y0, 3.7, 4.4, H, stone, 28); for (let v = 8; v < H - 4; v += 8.5) cyl(s, x, y0 + v, 4.4 - .7 * v / H + .15, 4.4 - .7 * v / H + .15, .45, stoneHi, 28);
    cyl(s, x, y0 + H, 4.6, 3.9, 1.2, stoneHi, 28); cyl(s, x, y0 + H + 1.2, 4.7, 4.7, 1.6, stone, 28); for (let k = 0; k < 14; k++) { const a = k / 14 * 2 * PI; merl.push([s + Math.cos(a) * 4.45, x + Math.sin(a) * 4.45, y0 + H + 2.8, a, 1]); }
    wall(s - 4.3, x - 2.2, s - 4.3, x + 2.2, TS.INY - .2, 5, .8, { ops: [[2.2, 1.3, 4, 'point']], solid: false }); box(s - 4.05, x, TS.INY - .2, 2.4, 3.9, .3, K.doorM);
    K.solidR(s, x, 4, y0, y0 + H); glow(s, x, y0 + H - 6, 0xffd890, 9, .25); }
  // the halls: stone with green gabled roofs, tall windows; along the curtain's inside and round the inner ward
  const prism = new THREE.Shape(); prism.moveTo(-.5, 0); prism.lineTo(.5, 0); prism.lineTo(0, .62); prism.lineTo(-.5, 0); const roofG = new THREE.ExtrudeGeometry(prism, { depth: 1, bevelEnabled: false }); roofG.translate(0, 0, -.5);
  const hall = (s, x, len, wd, h, a, base = TS.LEV) => { const y0 = at(s, x) - 2, H = base + h - y0, q = tw(s, x, 0); const m = part(nkRBox(wd, H, len), stone, scene, q.x, y0 + H / 2, q.z); m.rotation.y = a;
    const r = part(roofG, roofM, scene, q.x, y0 + H, q.z, wd + 1, wd * .9, len + .8); r.rotation.y = a;
    const ca = Math.cos(a), sa = Math.sin(a); for (let k = -1; k <= 1; k++) for (const sd of [-1, 1]) { const u = k * len / 3.4, o = sd * (wd / 2 + .03), w_ = part(nkRBox(.16, 2.6, 1.1), k ? dark : winLit, scene, q.x + ca * o + sa * u, base + h - 4, q.z - sa * o + ca * u); w_.rotation.y = a; }   // (tall windows down its long sides)
    K.solidR(s, x, Math.max(len, wd) / 2, y0, base + h); D.halls.push([s, x, len, wd, a, base, base > TS.LEV ? [29, 15.5] : [TS.IC[0], TS.IC[1]], D.halls.length % 2 === 0]); return m; };
  hall(45, 3, 11, 6, 7, .45); hall(11, 37, 10, 6, 6, 1.45); hall(32, 40.5, 9, 6, 6, -.25); hall(38.5, 25.5, 8, 5, 6, -.75, TS.INY); hall(25, 23.4, 7, 5, 5, .6, TS.INY);
  // the rock: outcrops round the isle's shore standing in the river, knobs on its face between the bends, the mainland's cliff, the far banks' cliffs
  for (let a = -PI; a < PI; a += rand(.1, .17)) { const r = TS.IR + rand(-3, 2), s = TS.IC[0] + Math.cos(a) * r, x = TS.IC[1] + Math.sin(a) * r, rr = rand(3.5, 7); if (x < tsMain(s) + 6 || !clearOf(s, x, rr)) continue; pillar(s, x, TS.BED, rand(3, 16), rr); }
  for (let k = 0, n = 0; k < 2500 && n < 30; k++) { const r = rand(34, 52), a = rand(-PI, PI), s = TS.IC[0] + Math.cos(a) * r, x = TS.IC[1] + Math.sin(a) * r, rr = rand(3, 6); if (!clearOf(s, x, rr + 1.5) || tsInCurtain(s, x) > -rr - 2) continue; n++; const g0 = at(s, x); pillar(s, x, g0 - 3, g0 + rand(2, 7), rr); }
  for (let s = -100; s < 104; s += rand(7, 10)) { const x = tsMain(s) + rand(0, 4), r = rand(6, 9); if (!clearOf(s, x, r)) continue; pillar(s, x, TS.BED, at(s, x - r) - rand(1, 5), r); }   // (the mainland's cliff, its tops below the cliff path)
  for (let a = -PI; a < PI; a += rand(.12, .2)) { const r = rand(78, 90), s = TS.IC[0] + Math.cos(a) * r, x = TS.IC[1] + Math.sin(a) * r; if (Math.abs(s) > 98 || Math.abs(x) > 98 || x < tsMain(s) + 10 || s < -30) continue; pillar(s, x, TS.BED, at(s, x) - rand(2, 8), rand(9, 14), { mass: true, solid: false }); }   // (the far cliffs behind the isle; to the south only wooded banks)
  // the falls: off the far bank's cliff to the east and the mainland's to the west, into the gorge, with mist
  fall(40, 84, at(40, 88) - .5, TS.WATER, [0, -1], 4.5); fall(60, tsMain(60) + 1, at(60, tsMain(60) - 4) - .5, TS.WATER, [0, 1], 3.5);
  // the firs: dense over the isle's slopes, on the mainland and the far banks; inside the curtain, a stand of them in the north and east of the bailey's ring
  const ok = (s, x, m) => clearOf(s, x, m) && at(s, x) > TS.WATER + 1.5;
  for (let k = 0, n = 0, N = UTK.bel_desertisle ? 210 : 380; k < 20000 && n < N; k++) { const r = rand(20, TS.IR - 2), a = rand(-PI, PI), s = TS.IC[0] + Math.cos(a) * r, x = TS.IC[1] + Math.sin(a) * r; if (!ok(s, x, 1.6) || tsInCurtain(s, x) > -2.5) continue; n++; fir(s, x, rand(7, 13)); }
  for (let k = 0, n = 0; k < 3000 && n < 22; k++) { const a = rand(-.5, 2.1), r = rand(14, 27), s = TS.IC[0] + Math.cos(a) * r, x = TS.IC[1] + Math.sin(a) * r; if (tsInCurtain(s, x) < 3.5 || tsInR(s, x) < TS.IN[2] + 3.5 || !ok(s, x, 2.6) || K.B.some(q => s > q[0] - 1.5 && s < q[1] + 1.5 && x > q[2] - 1.5 && x < q[3] + 1.5 && q[4] > TS.LEV + 2)) continue; n++; fir(s, x, rand(7, 11)); }
  for (let k = 0, n = 0, N = UTK.bel_desertisle ? 40 : 80; k < 4000 && n < N; k++) { const s = rand(-98, 98), x = rand(-98, -56); if (x > tsMain(s) - 3 || !ok(s, x, 1.6)) continue; n++; fir(s, x, rand(8, 14)); }
  for (let k = 0, n = 0, N = UTK.bel_desertisle ? 50 : 100; k < 4000 && n < N; k++) { const s = rand(-98, 98), x = rand(-40, 98); if (tsRI(s, x) < 80 || !ok(s, x, 1.6)) continue; n++; fir(s, x, rand(9, 15)); }
  for (let k = 0, n = 0; k < 3000 && n < 70; k++) { const s = rand(-98, 98), x = rand(-98, -52); if (x > tsMain(s) - 2 || onWay(s, x)) continue; n++; tuft(s, x); }
  tsDress(K, D);
}
