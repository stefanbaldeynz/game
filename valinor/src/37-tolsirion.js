'use strict';
// =====================================================================
//  TOL SIRION, the isle in the Pass of Sirion, as in Stefan's painting (concept/tolsirion.jpg): from the cliff path on the mainland over the long
//  bridge onto the steep isle dense with firs; up its south-west face in S-bends to the gatehouse; into the bailey under the tall white tower, ringed
//  by a crenellated curtain wall with round towers under green conical roofs. Golden hour; the Sirion teal in its gorge all round, falls into it from
//  the valleys either side. Built with the Beleriand kit (36-bel-kit.js); ?layout=goopgod: the old one on UT2004's DM-GoopGod
// =====================================================================
// (s: north, x: east, y: up, in metres.) IC: the isle's middle, IR: where its slopes run out into the river, TOP: the summit's height;
// RC: the curtain wall's middle and its half depth and width; GA: the gate's angle round it; DECK: the bridge's deck; TOWER: the white tower (s, x, height)
const TS = { IC: [22, 14], IR: 56, TOP: 52, RC: [26, 14, 21, 22], GA: -2.237, DECK: 18, WATER: 0, BED: -3, TOWER: [41, 16, 45] };
const tsSS = ngSS;
// a point round the isle: r from its middle, at angle a (0 north, towards the east), at height y
const tsAt = (r, a, y) => [TS.IC[0] + Math.cos(a) * r, TS.IC[1] + Math.sin(a) * r, y];
const tsMain = s => -50 + 4 * Math.sin(s * .06) + 2 * Math.sin(s * .17);   // (where the mainland's cliff edge is, west of the isle)
const tsRI = (s, x) => { const ds = s - TS.IC[0], dx = x - TS.IC[1], a = Math.atan2(dx, ds); return Math.hypot(ds, dx) * (1 + .05 * Math.sin(a * 3 + 1) + .03 * Math.sin(a * 7)); };
BK_PLACES.tolsirion = {
  C: 100, floor: TS.BED, start: [-38, -90],
  pal: { stone: 0xfff2d8, stoneHi: 0xfff8e8, stoneLo: 0xe0c89a, roof: 0x4e7a5a, pave: 0xe8dcb4, paveEdge: 0x9aae70, rock: 0xd8dcd0 },
  water: { y: TS.WATER, shal: 0x3fa09a, deep: 0x1e6a66 }, farTrees: 5200, treeLine: 120, dress: { clumps: 55, along: 18, woods: 130, tufts: 190, pine: .3 },
  // the ways: the path along the mainland's cliff to the bridge; the S-bends up the isle's face from the bridgehead to the great bend, and on up to the gate
  walks: [
    { id: 'cliff', hw: 2.2, edge: 'low', pts: [[-38, -90, 18], [-34, -80, 18], [-30, -70, 18], [-27, -64.5, 18]] },
    { id: 'climbA', hw: 2.2, edge: 'low', pts: [tsAt(45.5, -2.85, 18), tsAt(44.5, -3.05, 21.5), tsAt(44, -3.25, 25), tsAt(43, -3.45, 28.5), tsAt(42, -3.6, 32.5), tsAt(37, -3.92, 34)] },
    { id: 'climbB', hw: 2.2, edge: 'low', pts: [tsAt(37, -3.92, 34), tsAt(31, -3.5, 38), tsAt(30, -3.25, 42), tsAt(29, -3.0, 44.5), tsAt(27, -2.75, 47), tsAt(24, -2.4, 49), [13, -3.3, 50], [18, 2, 50]] },
  ],
  // the courts: the bridgehead, the great bend, the bailey
  courts: [
    { id: 'p1', s: -17.4, x: -9.7, y: 18, a: 10, b: 10, p: 2, edge: 'low' },
    { id: 'p2', s: tsAt(37, -3.92)[0], x: tsAt(37, -3.92)[1], y: 34, a: 9, b: 9, p: 2, edge: 'low' },   // (the great bend, where the S turns back)
    { id: 'bailey', s: 24, x: 10, y: 50, a: 11, b: 12, p: 2.4, edge: false },
  ],
  bridges: [{ s0: -26.6, x0: -63.5, s1: -19, x1: -18.5, y: 18, hw: 3, ia: 'the mainland', ib: 'the isle' }],
  plazas: [[-17.4, -9.7, 18, 10, [-21, 3]], [...tsAt(37, -3.92, 34), 9, tsAt(31, -3.5)], [24, 10, 50, 11, [36, 12]]],
  way: [[-38, -90], [-34, -80], [-30, -70], [-27, -64.5], [-26.6, -63.5], [-19, -18.5], [-17.4, -9.7], tsAt(45.5, -2.85), tsAt(44.5, -3.05), tsAt(44, -3.25), tsAt(43, -3.45), tsAt(42, -3.6), tsAt(37, -3.92),
    tsAt(31, -3.5), tsAt(30, -3.25), tsAt(29, -3.0), tsAt(27, -2.75), tsAt(24, -2.4), [13, -3.3], [18, 2], [24, 10]].map(p => [p[0], p[1]]),
  // the land: the mainland high on the west, its cliff falling to the river; the isle a steep hill with a broad top; the far banks rising to cliffs
  natural(s, x) {
    const n = Math.sin(s * .07) * Math.cos(x * .06) * .9 + Math.sin(s * .19 + x * .13) * .35, xm = tsMain(s);
    if (x < xm + 4) { const e = xm + 4 - x; let y = 18 + n * .6 + 22 * tsSS(-98, -125, x) + 8 * tsSS(-60, -90, s) * tsSS(-80, -115, x);   /* (rising to the west well back from the path, so it starts in the open) */ y = lerp(TS.BED, y, tsSS(0, 7, e)); return [y, e < 7 ? 'c' : 'g', false]; }
    const r = tsRI(s, x); if (r < TS.IR) { const y = TS.TOP * tsSS(TS.IR, 26, r) + n * 1.6 * tsSS(TS.IR - 4, TS.IR - 14, r); return [lerp(TS.BED, y, tsSS(TS.IR, TS.IR - 3, r)), 'c', true]; }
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
  build: tsBuild,
};
// the golden-hour light (as the painting: the low sun from the west, gold on the left, lilac-blue to the right, soft fog in the valleys)
if (bkOwn('tolsirion')) { const c = BELV.find(c => c.loc === 'tolsirion'); c.env = THEMES.bel_tolsirion.env = { sky: [0x6a84b8, 0xa8bcd8, 0xf2d8b8, 0xf8dca5], fog: [100, 480], fogC: 0xd8ccc0, amb: [0x8a8aa8, .55], hemi: [0xf8ead0, 0x4a5a3a, .55], sun: [0xffe2b0, 1.02], east: [0xb8a8e0, .22], cloud: 0xfde4c0, bloom: .35, sunDir: [90, 55, -30] }; }
function tsBuild(K) {
  const { S, at, wall, box, cyl, cone, roundTower, pillar, clearOf, onWay, fir, tuft, fall, bridge, curtain, merl, glow, stone, stoneHi, stoneLo, roofM, dark, winLit } = K, PI = Math.PI, RC = TS.RC;
  // the bridge: one tall round arch over the main channel, smaller ones on the causeway; little turrets where it meets the isle
  const b = S.bridges[0]; bridge(b, { foot: TS.BED, arches: [[.24, 3, 9], [.47, 8.5, 15.5], [.7, 3.6, 10], [.86, 2.6, 7]] });
  { const len = Math.hypot(b.s1 - b.s0, b.x1 - b.x0), ns = -(b.x1 - b.x0) / len, nx = (b.s1 - b.s0) / len; for (const sd of [-1, 1]) roundTower(b.s1 + ns * sd * (b.hw + 2.4), b.x1 + nx * sd * (b.hw + 2.4), at(b.s1 + ns * sd * (b.hw + 2.4), b.x1 + nx * sd * (b.hw + 2.4)) - 1, TS.DECK + 6 - at(b.s1 + ns * sd * (b.hw + 2.4), b.x1 + nx * sd * (b.hw + 2.4)) + 1, 2.2, { wins: 2 }); }
  // the curtain wall round the hilltop: crenellated, round towers every few runs with green conical roofs, the gatehouse where the path comes up
  const ringPt = a => [RC[0] + Math.cos(a) * RC[2], RC[1] + Math.sin(a) * RC[3]], top = TS.TOP + 6.5, gap = .26;
  { const pts = []; for (let k = 0; k <= 22; k++) pts.push(ringPt(TS.GA + gap + k / 22 * (2 * PI - 2 * gap))); curtain(pts, top, 2.2);
    for (let k = 0; k <= 22; k += 4) { const [s, x] = pts[k]; roundTower(s, x, TS.TOP - 2, top + 4 - (TS.TOP - 2), 2.9, { wins: 3 }); } }
  // the gatehouse: a pointed arch between two round towers with green conical roofs, carved bands, a crenellated top
  { const [s0, x0] = ringPt(TS.GA - gap), [s1, x1] = ringPt(TS.GA + gap), len = Math.hypot(s1 - s0, x1 - x0), fy = Math.min(at(s0, x0), at(s1, x1)) - 2;
    wall(s0, x0, s1, x1, fy, top + 2 - fy, 4, { ops: [[len / 2, 2.3, TS.TOP - fy + 6.2, 'point']], bands: [TS.TOP - fy + 8.2, top - fy], cren: 'both' });
    for (const [s, x] of [[s0, x0], [s1, x1]]) roundTower(s, x, fy, top + 6 - fy, 3.3, { wins: 4 }); glow((s0 + s1) / 2, (x0 + x1) / 2, TS.TOP + 3, 0xffd890, 6, .3); }
  // the white tower: slender, carved bands up it, a ring of tall windows near the top, a crenellated crown that reads against the sky from the bridge
  { const [s, x, h] = TS.TOWER, y0 = TS.TOP - 3, H = h + 3; cyl(s, x, y0, 3.7, 4.4, H, stone, 28); for (let v = 8; v < H - 4; v += 8.5) cyl(s, x, y0 + v, 4.4 - .7 * v / H + .15, 4.4 - .7 * v / H + .15, .45, stoneHi, 28);
    for (let k = 0; k < 8; k++) { const a = k / 8 * 2 * PI; box(s + Math.cos(a) * 3.62, x + Math.sin(a) * 3.62, y0 + H - 7, .7, 2.6, .5, k % 2 ? winLit : dark, -a); }
    cyl(s, x, y0 + H, 4.6, 3.9, 1.2, stoneHi, 28); cyl(s, x, y0 + H + 1.2, 4.7, 4.7, 1.6, stone, 28); for (let k = 0; k < 14; k++) { const a = k / 14 * 2 * PI; merl.push([s + Math.cos(a) * 4.45, x + Math.sin(a) * 4.45, y0 + H + 2.8, a, 1]); }
    K.solidR(s, x, 4, y0, y0 + H); glow(s, x, y0 + H - 6, 0xffd890, 9, .25); }
  // the halls round the tower and the bailey: stone with green gabled roofs, tall windows, little square towers with crenellated tops
  const prism = new THREE.Shape(); prism.moveTo(-.5, 0); prism.lineTo(.5, 0); prism.lineTo(0, .62); prism.lineTo(-.5, 0); const roofG = new THREE.ExtrudeGeometry(prism, { depth: 1, bevelEnabled: false }); roofG.translate(0, 0, -.5);
  const hall = (s, x, len, wd, h, a) => { const y0 = at(s, x) - 2, H = TS.TOP + h - y0, q = tw(s, x, 0); const m = part(nkRBox(wd, H, len), stone, scene, q.x, y0 + H / 2, q.z); m.rotation.y = a;
    const r = part(roofG, roofM, scene, q.x, y0 + H, q.z, wd + 1, wd * .9, len + .8); r.rotation.y = a;
    const ca = Math.cos(a), sa = Math.sin(a); for (let k = -1; k <= 1; k++) for (const sd of [-1, 1]) { const u = k * len / 3.4, o = sd * (wd / 2 + .03), w_ = part(nkRBox(.16, 2.6, 1.1), k ? dark : winLit, scene, q.x + ca * o + sa * u, TS.TOP + h - 4, q.z - sa * o + ca * u); w_.rotation.y = a; }   // (tall windows down its long sides)
    K.B.push([s - Math.max(len, wd) / 2, s + Math.max(len, wd) / 2, x - Math.max(len, wd) / 2, x + Math.max(len, wd) / 2, TS.TOP + h, 'wall', y0]); return m; };
  const sqTower = (s, x, w, h) => { const y0 = at(s, x) - 2; box(s, x, y0, w, TS.TOP + h - y0, w, stone); box(s, x, TS.TOP + h, w + .6, .5, w + .6, stoneHi); for (let k = 0; k < 4; k++) for (const sd of [-1, 0, 1]) { const a = k * PI / 2, o = w / 2 + .1; merl.push([s + Math.cos(a) * o - Math.sin(a) * sd * w * .32, x + Math.sin(a) * o + Math.cos(a) * sd * w * .32, TS.TOP + h + .5, a, .8]); } K.solidR(s, x, w / 2, y0, TS.TOP + h); };
  hall(36, 4, 12, 7, 8, .3); hall(37, 27, 11, 7, 7, -.4); hall(45, 15, 9, 8, 10, 1.4); hall(30, 32, 8, 6, 6, .9);
  for (const [s, x, w, h] of [[34, 10, 5, 16], [44, 9, 4.5, 13], [43, 24, 5, 15], [33, 22, 4, 12], [29, -1, 4, 11]]) sqTower(s, x, w, h);
  // the rock: outcrops round the isle's shore standing in the river, knobs on its face between the bends, the mainland's cliff, the far banks' cliffs
  for (let a = -PI; a < PI; a += rand(.1, .17)) { const r = TS.IR + rand(-3, 2), s = TS.IC[0] + Math.cos(a) * r, x = TS.IC[1] + Math.sin(a) * r, rr = rand(3.5, 7); if (x < tsMain(s) + 6 || !clearOf(s, x, rr)) continue; pillar(s, x, TS.BED, rand(3, 16), rr); }
  for (let k = 0, n = 0; k < 2500 && n < 34; k++) { const r = rand(28, 52), a = rand(-PI, PI), s = TS.IC[0] + Math.cos(a) * r, x = TS.IC[1] + Math.sin(a) * r, rr = rand(3, 6); if (!clearOf(s, x, rr + 1.5)) continue; n++; const g0 = at(s, x); pillar(s, x, g0 - 3, g0 + rand(2, 7), rr); }
  for (let s = -100; s < 104; s += rand(7, 10)) { const x = tsMain(s) + rand(0, 4), r = rand(6, 9); if (!clearOf(s, x, r)) continue; pillar(s, x, TS.BED, at(s, x - r) - rand(1, 5), r); }   // (the mainland's cliff, its tops below the cliff path)
  for (let a = -PI; a < PI; a += rand(.12, .2)) { const r = rand(78, 90), s = TS.IC[0] + Math.cos(a) * r, x = TS.IC[1] + Math.sin(a) * r; if (Math.abs(s) > 98 || Math.abs(x) > 98 || x < tsMain(s) + 10 || s < -30) continue; pillar(s, x, TS.BED, at(s, x) - rand(2, 8), rand(9, 14), { mass: true, solid: false }); }   // (the far cliffs behind the isle; to the south only wooded banks)
  // the falls: off the far bank's cliff to the east and the mainland's to the west, into the gorge, with mist
  fall(40, 84, at(40, 88) - .5, TS.WATER, [0, -1], 4.5); fall(60, tsMain(60) + 1, at(60, tsMain(60) - 4) - .5, TS.WATER, [0, 1], 3.5);
  // the firs: dense over the isle's slopes, on the mainland and the far banks
  const ok = (s, x, m) => clearOf(s, x, m) && at(s, x) > TS.WATER + 1.5;
  for (let k = 0, n = 0, N = UTK.bel_desertisle ? 210 : 380; k < 20000 && n < N; k++) { const r = rand(20, TS.IR - 2), a = rand(-PI, PI), s = TS.IC[0] + Math.cos(a) * r, x = TS.IC[1] + Math.sin(a) * r; if (!ok(s, x, 1.6) || Math.hypot((s - RC[0]) / RC[2], (x - RC[1]) / RC[3]) < 1.15) continue; n++; fir(s, x, rand(7, 13)); }
  for (let k = 0, n = 0, N = UTK.bel_desertisle ? 40 : 80; k < 4000 && n < N; k++) { const s = rand(-98, 98), x = rand(-98, -56); if (x > tsMain(s) - 3 || !ok(s, x, 1.6)) continue; n++; fir(s, x, rand(8, 14)); }
  for (let k = 0, n = 0, N = UTK.bel_desertisle ? 50 : 100; k < 4000 && n < N; k++) { const s = rand(-98, 98), x = rand(-40, 98); if (tsRI(s, x) < 80 || !ok(s, x, 1.6)) continue; n++; fir(s, x, rand(9, 15)); }
  for (let k = 0, n = 0; k < 3000 && n < 70; k++) { const s = rand(-98, 98), x = rand(-98, -52); if (x > tsMain(s) - 2 || onWay(s, x)) continue; n++; tuft(s, x); }
}
