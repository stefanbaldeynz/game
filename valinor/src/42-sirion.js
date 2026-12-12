'use strict';
// =====================================================================
//  THE HAVENS OF SIRION, the last refuge at the mouths of Sirion, as in Stefan's painting (concept/sirion.jpg): in at the land gate's tall carved
//  swan-neck arches through the timber palisade to the market inside, along the long stone quay where the swan ships lie moored at their jetties, to
//  the round tower at its end; out over a wooden footbridge and a boardwalk through the reeds, over the little arched stone bridge to the big willow
//  isle; on over a second footbridge to the far bank's town and Elwing's quay before her hall. Round stone towers with timber lookouts and shingle
//  cones, timber halls with swan-neck carvings on their gables, reeds at every water's edge, weeping willows on the isles, small boats in the
//  channels, wide teal water at sunset, Balar on the horizon. Built with the Beleriand kit (36-bel-kit.js); ?layout=dawn: the old one on UT2004's map
// =====================================================================
// (s: north, x: east, y: up, in metres.) WT / ET: the west and east towns (s, x, half depth, half width: their palisades' ovals); GATE: the land
// gate's angle round the west town's oval; ISA: the reed isle; ISB: the willow isle (s, x, half depth, half width); ISLETS: the little reed isles in
// the channels (not walked); SHORE: the west bank's water line; BALAR: the isle on the horizon (s, x, radius)
const SR = { WT: [-52, -16, 26, 40], ET: [50, 76, 32, 28], GATE: -2.13, ISA: [-8, 26, 10, 12], ISB: [10, 44, 18, 17],
  ISLETS: [[-2, 62, 7, 10], [24, 14, 5, 9], [36, 32, 4, 6], [-10, 80, 6, 8], [62, 34, 5, 7], [74, 48, 4, 6], [84, 8, 7, 11], [44, 6, 4, 7]],
  SHORE: x => -27 + .1 * x - 2.6 * Math.max(0, x - 24) + .8 * Math.sin(x * .13), BALAR: [620, 40, 110] };
const srSS = ngSS;
const srOval = (o, s, x) => Math.hypot((s - o[0]) / o[2], (x - o[1]) / o[3]);
const srWT = t => [SR.WT[0] + Math.cos(t) * SR.WT[2], SR.WT[1] + Math.sin(t) * SR.WT[3]];   // (a point on the west town's palisade, at angle t)
BK_PLACES.sirion = {
  C: 100, floor: -10, start: [-82, -64],
  pal: { stone: 0xfaf0dc, stoneHi: 0xfff8ea, stoneLo: 0xd8ccb8, roof: 0x9a7048, pave: 0xe8dcc6, paveEdge: 0xa8a070, rock: 0xc8c8b8, door: 0xc09870, niche: 0x8a7a68, wood: 0x8a6a48, woodDark: 0x5a4a38 },
  water: { y: 0, shal: 0x5ab8a8, deep: 0x1e6a70, spec: 0x3a2a18, shine: 30, fres: .12, glint: .35 }, farTrees: 1500, treeLine: 30, noUTTrees: true, dress: { clumps: 24, along: 26, woods: 40, tufts: 170, pine: .1 }, ivy: false, blind: false,
  walks: [
    { id: 'road', hw: 2.2, edge: false, pts: [[-82, -64, 4], [-74, -57, 3.5], [-66, -50, 2.9], [-58, -45, 2.3], [-51, -41, 2]] },   // (down from the land to the quay, not cut into it)
    { id: 'quay', hw: 3.5, edge: false, pts: [[-41, -32, 2], [-31, -24, 2], [-28, -10, 2], [-27, 4, 2], [-25, 16, 2]] },
    { id: 'reedwalk', hw: 2, edge: false, pave: false, pts: [[-14, 22.5, 2], [-9, 26, 2], [-5, 30, 2]] },   // (the boardwalk through the reed isle: planks laid over it)
    { id: 'isleW', hw: 2.2, edge: false, pts: [[2.5, 37.5, 2], [6, 41, 1.6]] },
    { id: 'isleE', hw: 2.2, edge: false, pts: [[14, 49, 1.6], [18, 52, 2]] },
    { id: 'eastquay', hw: 3, edge: false, pts: [[26, 60, 2], [32, 63, 2], [37, 66.5, 2]] },
  ],
  courts: [
    { id: 'market', s: -50, x: -40, y: 2, a: 11, b: 11, p: 2.2, edge: false },
    { id: 'willow', s: 10, x: 44, y: 1.6, a: 9, b: 9, p: 2, k: 'l', edge: false },
    { id: 'elwing', s: 40, x: 68, y: 2, a: 10, b: 11, p: 2.4, edge: false },
  ],
  // the crossings: the footbridge from the quay's end to the reed isle, the boardwalk through its reeds, the little stone bridge to the willow isle,
  // the footbridge on to the far bank; and the jetties off the quay (walked on, but going nowhere)
  bridges: [
    { s0: -25, x0: 16, s1: -14, x1: 22.5, y: 2, hw: 2.2, wood: true, ia: 'the quay', ib: 'the reed isle' },
    { s0: -5, x0: 30, s1: 2.5, x1: 37.5, y: 2, hw: 2.2, ia: 'the reed isle', ib: 'the willow isle' },
    { s0: 18, x0: 52, s1: 26, x1: 60, y: 2, hw: 2.2, wood: true, ia: 'the willow isle', ib: 'the far bank' },
    { s0: -26.4, x0: -18, s1: -13, x1: -18, y: 1.8, hw: 1.3, wood: true, end: true },
    { s0: -24.6, x0: -4, s1: -12, x1: -4, y: 1.8, hw: 1.3, wood: true, end: true },
    { s0: -23.4, x0: 8, s1: -12, x1: 8, y: 1.8, hw: 1.3, wood: true, end: true },
  ],
  plazas: [[-50, -40, 2, 11, [-64, -49]], [10, 44, 1.6, 9, [17, 38]], [40, 68, 2, 10, [54, 62]]],
  way: [[-82, -64], [-74, -57], [-66, -50], [-58, -45], [-50, -40], [-41, -32], [-31, -24], [-28, -10], [-27, 4], [-25, 16], [-14, 22.5], [-9, 26], [-5, 30], [2.5, 37.5], [6, 41], [10, 44], [14, 49], [18, 52], [26, 60], [32, 63], [40, 68]],
  // the land: the west bank (the town on its low rise, the forest going on north along the shore), the east bank (the far town), the reed isle and the
  // willow isle low in the water with reeds round their edges, little reed isles in the channels; between them the water, deep right off every shore
  natural(s, x) {
    const n = Math.sin(s * .07) * Math.cos(x * .06) * .9 + Math.sin(s * .19 + x * .13) * .35;
    const dW = Math.min(s - SR.SHORE(x), x + 64 - 6 * Math.sin(s * .05));   /* (past the west bank's water line: + in the water) */
    const rE = srOval(SR.ET, s, x), dE = (rE - 1) * 24;
    let land = -1e9; const bank = d => d < 0 ? 1.9 + n * .25 + 4 * srSS(8, 60, -d) * (.6 + .4 * n) : lerp(1.0, -10, srSS(0, 1.6, d));
    land = Math.max(land, bank(dW), bank(dE));
    for (const o of [SR.ISA, SR.ISB, ...SR.ISLETS]) { const r = srOval(o, s, x), big = o === SR.ISB || o === SR.ISA; land = Math.max(land, r < 1.3 ? lerp(-10, (big ? 1.45 : .9) + n * .12, srSS(1.28, .94, r)) : -10); }
    const kind = land < .25 ? 'w' : land < 1.25 ? 'r' : 'g';
    return [land, kind, false];
  },
  // beyond the level: the delta's channels and reedy isles out to the sea in the north, forest along both shores, the hills behind, Balar on the horizon
  far(s, x, d) {
    const n = Math.sin(s * .011 + 1.3) * Math.cos(x * .013 - .4) + .5 * Math.sin(s * .027 - x * .021 + 2) + .25 * Math.sin(s * .061 + x * .047);
    const west = -70 + 14 * Math.sin(s * .013) - Math.max(0, s - 150) * .5 - x, east = x - 150 - 24 * Math.sin(s * .011 + 1) - Math.max(0, s - 170) * .4 + Math.max(0, -s - 30) * .7, south = -112 + 12 * Math.sin(x * .02) - s;
    const ld = Math.max(west, east, south), dB = Math.hypot(s - SR.BALAR[0], x - SR.BALAR[1]);
    if (dB < SR.BALAR[2]) return [2 + 46 * srSS(SR.BALAR[2], 30, dB) + n * 3, [.42, .58, .4]];
    if (ld > 0) return [1.5 + 6 * srSS(0, 120, ld) + n * 2 + 60 * srSS(220, 520, d) * (.5 + .4 * n), [.34, .54, .26]];
    const m = Math.sin(s * .05 + Math.sin(x * .03) * 2) * Math.cos(x * .045 - s * .02);
    if (m > .7 && s < 320) return [.7, [.62, .7, .38]];
    return [ld > -2 ? lerp(-9, 1, srSS(-2, 0, ld)) : -9, [.3, .45, .4]];
  },
  gcol(k) { return k === 'w' ? [.4, .5, .42] : k === 'r' ? [.84, .86, .52] : k === 'p' || k === 's' ? [1.12, 1.06, .94] : k === 'l' ? [.86, 1.04, .6] : [.5, .74, .32]; },
  prep() { vnTextures(); this.groundTex = TX.vnGround; this.paveTex = TX.srFlag || (TX.srFlag = nkFlagTex('#f0e6d0', '#d4c8ae', '#8a7e6a')); },   // (pale stone flags on the quays)
  build: srBuild,
  update: srUpdate,
};
// the sunset (the painting's): gold low over the sea in the north, lilac overhead, warm light on the water, haze over the delta
if (bkOwn('sirion')) { const c = BELV.find(c => c.loc === 'sirion'); c.env = THEMES.bel_sirion.env = { sky: [0x8a80b8, 0xb8a0c8, 0xf4c8a8, 0xf8c890], fog: [150, 680], fogC: 0xe8c8b8, amb: [0xa89cb4, .6], hemi: [0xfff0d8, 0x4a6a5a, .6], sun: [0xffd8a0, 1.05], east: [0xb8a0d8, .25], cloud: 0xf8d0b0, bloom: .4, sunDir: [40, 30, 80] }; }
function srBuild(K) {
  const { S, at, B, wall, box, cyl, cone, glow, clearOf, onWay, bridge, catwalk, stone, stoneHi, stoneLo, roofM, dark, woodM, woodD, sky } = K, PI = Math.PI;
  const pali = surf(TX.wood || TX.ngStone, { sky, color: 0x7a5a3a, rough: .9, bump: 1.6, tri: 2 }), goldM = lam(0xe0b040, { emissive: 0x3a2a04 });
  const neck = (pts, r, mat = stoneHi) => { const crv = new THREE.CatmullRomCurve3(pts.map(p => tw(p[0], p[1], p[2]))), g = new THREE.TubeGeometry(crv, 28, r, 8), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = Math.floor(i / 9) / 28, c = crv.getPointAt(t), k = 1.3 - .55 * t; p.setXYZ(i, c.x + (p.getX(i) - c.x) * k, c.y + (p.getY(i) - c.y) * k, c.z + (p.getZ(i) - c.z) * k); }
    g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); scene.add(m); return m; };
  const head = (s, x, y, a, sz, mat = stoneHi) => { const q = tw(s, x, y); part(GEO.sph, mat, scene, q.x, q.y, q.z, sz * .9, sz * .85, sz * .9); const b = tw(s + Math.cos(a) * sz * 1.1, x + Math.sin(a) * sz * 1.1, y - sz * .15), m = part(new THREE.ConeGeometry(sz * .32, sz * 1.3, 8), goldM, scene, b.x, b.y, b.z); m.lookAt(tw(s + Math.cos(a) * 9, x + Math.sin(a) * 9, y - sz * 3)); m.rotateX(PI / 2); };
  // --- the crossings: the footbridges and the jetties in planks on posts; the little stone bridge on one round arch
  for (const b of S.bridges) { if (b.wood) catwalk(b, { foot: -6, rail: !b.end }); else bridge(b, { foot: -6, arches: [[.5, 2.6, 7.4]], cren: false }); }
  { const R_ = S.RIB.find(r => r.id === 'reedwalk'), P_ = R_.pts; for (let i = 0; i + 1 < P_.length; i++) { if (i % 1) continue; const [s, x, y] = P_[i], n_ = P_[i + 1], a = -Math.atan2(n_[1] - x, n_[0] - s); box(s, x, y - .12, R_.hw * 2 + .1, .2, .42, Math.random() < .25 ? woodD : woodM, a); } }   // (the boardwalk's planks)
  // --- the quay's front: dressed stone from the riverbed up, a rounded coping, iron rings for the ships' ropes
  { const R_ = S.RIB.find(r => r.id === 'quay'), P_ = R_.pts; for (let i = 0; i + 8 < P_.length; i += 8) { const A = P_[i], Bq = P_[i + 8], ds = Bq[0] - A[0], dx = Bq[1] - A[1], l = Math.hypot(ds, dx), os = -dx / l, ox = ds / l, sd = os > 0 ? 1 : -1, o = sd * (R_.hw - .3);
      wall(A[0] + os * o, A[1] + ox * o, Bq[0] + os * o, Bq[1] + ox * o, -9, 10.9, 1, { solid: false, cap: true, keys: false, mat: stone, bevel: .15 }); } }
  // --- the palisades: sharpened logs standing side by side round each town's landward side, a walk behind; open at the land gate and the quays
  const logG = (() => { const c = new THREE.CylinderGeometry(.26, .3, 5, 7).translate(0, 2.5, 0), t = new THREE.ConeGeometry(.26, .8, 7).translate(0, 5.4, 0); return mergeGeos([c.toNonIndexed(), t.toNonIndexed()]); })(), logs = [];
  const palisade = (O, t0, t1, skip) => { const per = 2 * PI * Math.max(O[2], O[3]), n = Math.round(per * (t1 - t0) / (2 * PI) / .55);
    for (let k = 0; k <= n; k++) { const t = lerp(t0, t1, k / n), s = O[0] + Math.cos(t) * O[2], x = O[1] + Math.sin(t) * O[3]; if (skip(t, s, x) || Math.abs(s) > 97 || Math.abs(x) > 97) continue; const g0 = at(s, x); if (g0 < .8) continue; const q = tw(s, x, g0 - .6); logs.push([q.x, q.y, q.z, 1, rand(.9, 1.1), 1, rand(0, TAU)]);
      if (k % 2 === 0) B.push([s - .5, s + .5, x - .5, x + .5, g0 + 4.4, 'wall', g0 - 2]); } };
  palisade(SR.WT, -PI, PI, (t, s, x) => Math.abs(t - SR.GATE) < .13 || s > SR.SHORE(x) - 2.5 || onWay(s, x));
  palisade([50, 76, 26, 22], -.6, 2.2, (t, s, x) => onWay(s, x) || at(s, x) < 1.4);
  if (logs.length) { const m = instanced(logG, pali, logs); m.castShadow = m.receiveShadow = true; }
  // --- the land gate: tall swan-neck arches either side, curving in over the road to meet above it, gold beaks; a carved lintel between
  { const [s0, x0] = srWT(SR.GATE - .13), [s1, x1] = srWT(SR.GATE + .13), y0 = 1.4, ms = (s0 + s1) / 2, mx = (x0 + x1) / 2;
    for (const [s, x, o] of [[s0, x0, 1], [s1, x1, -1]]) { const ds = ms - s, dx = mx - x; cyl(s, x, y0 - 1, .55, .7, 2.2, stoneLo, 10);
      neck([[s, x, y0], [s - ds * .08, x - dx * .08, y0 + 4], [s + ds * .05, x + dx * .05, y0 + 7.6], [s + ds * .45, x + dx * .45, y0 + 9.4], [s + ds * .7, x + dx * .7, y0 + 8.6]], .42);
      head(s + ds * .78, x + dx * .78, y0 + 8.5, Math.atan2(dx, ds), .55); void o; }
    box(ms, mx, y0 + 6.2, .5, .5, Math.hypot(s1 - s0, x1 - x0) - 1.4, woodD, -Math.atan2(x1 - x0, s1 - s0)); glow(ms, mx, y0 + 5.6, 0xffe0a0, 5, .35); }
  // --- the round towers: stone drums with a timber lookout on top (a gallery on posts, a rail) and a conical shingle roof with a ball
  const lookTower = (s, x, h, r) => { const y0 = at(s, x) - .4; cyl(s, x, y0 - 3, r, r * 1.08, h + 3, stone, 20); cyl(s, x, y0 + h * .55, r + .12, r + .12, .3, stoneHi, 20);
    for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + .5; box(s + Math.cos(a) * (r - .1), x + Math.sin(a) * (r - .1), y0 + h * .62, .4, 1.1, .4, dark, -a); }
    cyl(s, x, y0 + h, r + .7, r + .7, .35, woodD, 20); cyl(s, x, y0 + h + .35, r - .3, r - .3, 2.4, woodM, 16);
    for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; cyl(s + Math.cos(a) * (r + .55), x + Math.sin(a) * (r + .55), y0 + h + .35, .09, .09, 2.6, woodD, 5); }
    { const q = tw(s, x, y0 + h + 1.4); part(new THREE.TorusGeometry(r + .55, .07, 4, 28).rotateX(PI / 2), woodD, scene, q.x, q.y, q.z); }
    cone(s, x, y0 + h + 2.9, r + 1.15, r * 1.9, roofM, 20); glow(s, x, y0 + h + 1.6, 0xffd890, r * 2.2, .35); K.solidR(s, x, r, y0, y0 + h + 3); };
  const TOWERS = [[-31, 22, 13, 2.6], [-62, -55, 10, 2.2], [-70, -44.5, 10, 2.2], [-40, -57, 16, 3.2], [-62, -20, 12, 2.6], [-34, -2, 11, 2.3], [-48, 8, 10, 2.2],
    [48, 58, 11, 2.4], [64, 92, 15, 3], [74, 70, 11, 2.4], [30, 82, 9, 2.2]];
  for (const [s, x, h, r] of TOWERS) lookTower(s, x, h, r);
  // --- the timber halls: plank walls on a stone footing, a steep shingle roof, carved swan necks rising from its ridge ends; a door and windows
  const prism = new THREE.Shape(); prism.moveTo(-.5, 0); prism.lineTo(.5, 0); prism.lineTo(0, .75); prism.lineTo(-.5, 0); const roofG = new THREE.ExtrudeGeometry(prism, { depth: 1, bevelEnabled: false }); roofG.translate(0, 0, -.5);
  const hall = (s, x, len, wd, h, hd, big = false) => { const g = new THREE.Group(), y0 = at(s, x); place(g, s, x, y0, hd); scene.add(g);
    part(nkRBox(wd + .4, 2.4, len + .4), stoneLo, g, 0, -.9, 0); part(nkRBox(wd, h, len), woodM, g, 0, h / 2, 0);
    for (let u = -len / 2 + 1; u < len / 2; u += 2.2) for (const sd of [-1, 1]) part(GEO_BOX, woodD, g, sd * (wd / 2 + .04), h / 2, u, .12, h, .22);   /* (the posts in its walls) */
    const rh = wd * .75 + (big ? 1 : 0); part(roofG, roofM, g, 0, h, 0, wd + 1.4, rh / .75, len + 1.2);
    part(GEO_BOX, woodD, g, 0, h + rh + .05, 0, .3, .3, len + 1.3);
    for (const e of [-1, 1]) { const z = e * (len / 2 + .62), pts = [[0, h + rh - .3, z], [0, h + rh + .9, z + e * .55], [0, h + rh + 2 + (big ? .8 : 0), z + e * .25], [0, h + rh + 2.4 + (big ? .8 : 0), z - e * .35]];
      const crv = new THREE.CatmullRomCurve3(pts.map(p => new V3(...p))); g.add(new THREE.Mesh(new THREE.TubeGeometry(crv, 12, big ? .2 : .15, 6), woodD)); part(GEO.sph, woodD, g, 0, pts[3][1] - .05, pts[3][2] - e * .12, .22, .2, .3); }
    part(GEO_BOX, K.doorM, g, 0, 1.5, len / 2 + .05, big ? 2.4 : 1.4, big ? 3.2 : 2.6, .12);
    for (const sd of [-1, 1]) for (let u = -len / 2 + 2; u < len / 2 - 1; u += 3.2) part(GEO_BOX, Math.random() < .4 ? K.winLit : dark, g, sd * (wd / 2 + .06), h * .62, u, .1, .9, .7);
    const r = Math.max(len, wd) / 2; B.push([s - r * .8, s + r * .8, x - r * .8, x + r * .8, y0 + h + rh, 'wall', y0 - 2]); return g; };
  const towerNear = (s, x, d) => TOWERS.some(t => Math.hypot(t[0] - s, t[1] - x) < d);
  const fill = (O, n, rr) => { for (let k = 0, m = 0; k < 6000 && m < n; k++) { const a = rand(-PI, PI), r = Math.sqrt(Math.random()) * rr, s = O[0] + Math.cos(a) * O[2] * r, x = O[1] + Math.sin(a) * O[3] * r; if (at(s, x) < 1.5 || !clearOf(s, x, 6.5) || towerNear(s, x, 8) || Math.hypot(s - 57, x - 84) < 15) continue;
    const near = S.way.reduce((b, p) => Math.hypot(p[0] - s, p[1] - x) < Math.hypot(b[0] - s, b[1] - x) ? p : b, S.way[0]); m++; hall(s, x, rand(8, 12), rand(5, 6.5), rand(3.2, 4.2), Math.atan2(near[1] - x, near[0] - s) + rand(-.25, .25)); } };
  fill(SR.WT, 16, .86); fill(SR.ET, 9, .82);
  // Elwing's hall: the tallest, its carved gable end and great door to her quay, gold on its swan necks
  { const s = 57, x = 84; hall(s, x, 18, 10, 6, Math.atan2(68 - x, 40 - s), true); glow(lerp(s, 40, .4), lerp(x, 68, .4), 4, 0xffe8c0, 8, .3); }
  // --- the swan ships, moored by the jetties and off the far bank; small rowing boats out in the channels, drifting
  const P_ = BK_PLACES.sirion; P_.boats = [];
  for (const [s, x, h, sc] of [[-17, -11, 0, 1.05], [-16, 1.5, .04, 1], [-15, 13, -.05, .95], [12, 70, -1.7, 1], [16, 90, -1.4, .95], [-6, 12, .5, .9]]) belShip(s, x, -.35, h, sc, { hull: 0xf4eee2, wood: 0x6a4e34 });
  for (const [s, x, h] of [[6, 10, .7], [30, 22, 2], [-4, 52, -.4], [34, 40, 1.2], [56, 46, -2.4], [-16, 40, 2.6], [70, 20, .2]]) { const g = belShip(s, x, -.2, h, .32, { mast: false, hull: 0x8a6a48, wood: 0x5a4a38 }); g.userData.keep = true; P_.boats.push([g, g.position.x, g.position.z, rand(0, TAU), g.position.y]); }
  // --- the willows: on the isles, round crowns and long curtains to the ground; a few on the shores
  { const wl = [], add = (s, x, cw, h) => { const g0 = at(s, x); if (g0 < .9 || !clearOf(s, x, 2.6)) return; const q = tw(s, x, g0); wl.push([q.x, q.y, q.z, cw, h]); };
    for (let k = 0; k < 1400 && wl.length < 48; k++) { const o = [SR.ISB, SR.ISB, SR.ISA, ...SR.ISLETS][(Math.random() * (3 + SR.ISLETS.length)) | 0], a = rand(-PI, PI), r = rand(.2, .78); add(o[0] + Math.cos(a) * o[2] * r, o[1] + Math.sin(a) * o[3] * r, rand(6, 8.5), rand(7.5, 10)); }
    for (let k = 0; k < 400 && wl.length < 58; k++) { const s = rand(-90, 90), x = rand(-90, 90), [, kd] = S.natural(s, x); if (kd === 'r') add(s, x, rand(5.5, 7.5), rand(7, 9)); }
    nkWillows(wl, { seed: 61 }); }
  // --- the reeds: dense beds round every isle's edge and along the shores, in the shallows
  { const rd = []; for (let k = 0; k < 60000 && rd.length < 5200; k++) { const s = rand(-98, 98), x = rand(-98, 98), g0 = at(s, x); if (g0 < -.5 || g0 > 1.5 || onWay(s, x)) continue; const [, kd] = S.natural(s, x); if (kd === 'g' && g0 > 1.3) continue;
    if (!clearOf(s, x, 1)) continue; const q = tw(s, x, Math.max(g0, -.1)); rd.push([q.x, q.y, q.z, rand(1.3, 2.3)]); } nkReeds(rd); }
  // --- the trees of the forest along both shores, outside the towns (UT2004's Antalus trees on your own computer, as Nargothrond's; else the nature
  //     kit's round ones); grass tufts in the towns and on the isles
  { const tr = []; for (let k = 0; k < 20000 && tr.length < (K.utFir ? 220 : 340); k++) { const s = rand(-98, 98), x = rand(-98, 98), g0 = at(s, x); if (g0 < 1.6 || !clearOf(s, x, 4) || srOval(SR.WT, s, x) < 1.08 || srOval(SR.ET, s, x) < 1.05) continue; if (K.utFir) { K.utFir(s, x, rand(11, 16), g0); tr.length++; continue; } const q = tw(s, x, g0); tr.push([q.x, q.y, q.z, rand(5.5, 8.5), rand(8, 12), [0xd8e8c8, 0xc8dcb8, 0xe0ecd0][k % 3]]); }
    nkTrees(tr.filter(Boolean), { seed: 71 }); }   // (the UT trees counted as holes)
  for (let k = 0, n = 0; k < 4000 && n < 160; k++) { const s = rand(-90, 90), x = rand(-90, 90), g0 = at(s, x); if (g0 < 1.3 || onWay(s, x) && (bkPad(S, s, x) || [])[1] !== 'l') continue; n++; K.tuft(s, x, g0); }
  // --- the market's dressing: stalls, barrels and crates by the halls, lamps on posts along the quay
  for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + .3, s = -50 + Math.cos(a) * 13, x = -40 + Math.sin(a) * 13; if (onWay(s, x) || towerNear(s, x, 4)) continue; const g0 = at(s, x); k % 3 ? cyl(s, x, g0, .45, .45, 1, woodM, 8) : box(s, x, g0, 1, 1, 1, woodD, a); }
  { const R_ = S.RIB.find(r => r.id === 'quay'); for (let i = 6; i < R_.pts.length; i += 26) { const [s, x] = R_.pts[i], n_ = R_.pts[Math.min(i + 1, R_.pts.length - 1)], ds = n_[0] - s, dx = n_[1] - x, l = Math.hypot(ds, dx) || 1, o = -(R_.hw - .6);
    const ls = s - dx / l * o, lx = x + ds / l * o; cyl(ls, lx, 2, .1, .12, 3, woodD, 6); K.lantern(ls, lx, 4.6, .35); } }
}
function srUpdate(dt) {
  for (const [g, x0, z0, ph, y0] of BK_PLACES.sirion.boats || []) { g.position.x = x0 + Math.sin(T * .21 + ph) * .9; g.position.z = z0 + Math.cos(T * .17 + ph) * .7; g.rotation.z = Math.sin(T * 1.1 + ph) * .03; g.position.y = y0 + Math.sin(T * .9 + ph) * .05; }
}
