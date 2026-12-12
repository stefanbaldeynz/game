'use strict';
// =====================================================================
//  HITHLUM: EITHEL SIRION, the fortress gate in the snow, as in Stefan's painting (concept/hithlum.jpg): from the snowy cliff road over the causeway
//  on its two arches to the outer gate tower; through the barbican yard, up the wall road inside the curtain wall and back along it to the middle
//  ward; up the last ramp through the inner gate to the upper ward before the keep's great door. Heavy grey walls and square towers climbing the
//  mountainside in tiers (straight, as a fortress is, but every edge rounded and the walls leaning back a little), snow on every ledge, wall top and
//  pine; the frozen lake and the forest down in the valley; peaks all round, a pale dawn behind them. Built with the Beleriand kit (36-bel-kit.js);
//  ?layout=grassyknoll: the old one on UT2004's CTF-Grassyknoll
// =====================================================================
// (s: north, x: east, y: up, in metres.) GATE: the outer gate (s, x from, x to); MID, INNER: the middle and inner gates (s, x, the way's height there, which way the way runs); KEEP: the keep (s of its front, x, width, depth, height); LAKE: the
// frozen lake's height, down in the valley to the west
const HL = { GATE: [-25.5, 25, 39], MID: [13, 4, 11.9, 1.33], INNER: [43, 10, 23.5, .93], KEEP: [64, 24, 30, 18, 30], LAKE: -26 };
const hlSS = ngSS;
BK_PLACES.hithlum = {
  C: 100, floor: -40, start: [-72, 36], snow: true, moss: 1, ivy: false, snowY: -80, blind: false, arch: 'point',
  pal: { stone: 0xc8ccd4, stoneHi: 0xdde2ea, stoneLo: 0x8a96a6, roof: 0x5a6878, pave: 0x9aa4b2, paveEdge: 0xe8f0f8, rock: 0x9aa6ba, niche: 0x6a7080, door: 0x8a7a6a },
  water: { y: HL.LAKE, shal: 0xd8e6f0, deep: 0x5a7a90, spec: 0x8090a0, shine: 40, fres: .25, glint: .2 }, farTrees: 4800, treeLine: 60, firTint: [.9, 1.0, 1.08], dress: { clumps: 30, along: 0, woods: 70, tufts: 0, pine: 1 },
  walks: [
    { id: 'road', hw: 2.6, edge: 'low', pts: [[-72, 36, 0], [-64, 35, 0], [-55.5, 34, 0]] },
    { id: 'wall1', hw: 2.8, edge: 'cren', pts: [[-14, 30, 0], [-10, 16, 2], [-6, 4, 4.5], [0, -6, 7], [8, -10, 9]] },
    { id: 'wall2', hw: 2.8, edge: 'cren', pts: [[8, -10, 9], [12, 0, 11], [14, 8, 12.5], [18, 18, 14]] },
    { id: 'ramp', hw: 3.4, edge: 'cren', pts: [[18, 18, 14], [24, 8, 16], [32, 2, 19], [40, 6, 22], [46, 14, 25], [54, 22, 26]] },
  ],
  courts: [
    { id: 'barbican', s: -14, x: 30, y: 0, a: 11, b: 11, p: 2.6, edge: 'cren' },
    { id: 'bend', s: 8, x: -10, y: 9, a: 5.5, b: 5.5, p: 2.4, edge: 'cren' },
    { id: 'middle', s: 18, x: 18, y: 14, a: 10, b: 10, p: 2.6, edge: 'cren' },
    { id: 'upper', s: 54, x: 22, y: 26, a: 12, b: 13, p: 2.8, edge: 'cren' },
  ],
  bridges: [{ s0: -55.5, x0: 34, s1: -25.5, x1: 32, y: 0, hw: 3, ia: 'the cliff road', ib: 'the outer gate' }],
  plazas: [[-14, 30, 0, 11, [-6, 22]], [18, 18, 14, 10, [24, 8]], [54, 22, 26, 12, [62, 18]]],
  way: [[-72, 36], [-64, 35], [-55.5, 34], [-25.5, 32], [-14, 30], [-10, 16], [-6, 4], [0, -6], [8, -10], [12, 0], [14, 8], [18, 18], [24, 8], [32, 2], [40, 6], [46, 14], [54, 22]],
  // the land: a shelf of the mountainside rising north and east, the mountain's cliffs over it, the ravine the causeway crosses, the valley falling away west
  natural(s, x) {
    const n = Math.sin(s * .07) * Math.cos(x * .06) * .9 + Math.sin(s * .19 + x * .13) * .35;
    let y = Math.max(-6, Math.min(40, .3 * (s + 40) + .12 * (x - 20))) + 7 * hlSS(-40, -72, s) + n;
    y += 75 * hlSS(48, 95, x + .4 * s) + 60 * hlSS(74, 100, s);   // (the mountain's cliffs, east and north)
    y -= 46 * hlSS(-6, -70, x - .2 * s);   // (the valley falling away west)
    if (x > 8 && x < 80) y = Math.min(y, lerp(-18, y, hlSS(4, 11, Math.abs(s + 40))));   // (the ravine under the causeway)
    return [y, y > 30 || Math.abs(s + 40) < 9 && x > 8 ? 'c' : 'g', true];
  },
  // beyond the level: peaks all round, ridged and snowy; the valley running away west and north-west, the frozen lake in it
  far(s, x, d) {
    const n = Math.sin(s * .011 + 1.3) * Math.cos(x * .013 - .4) + .5 * Math.sin(s * .027 - x * .021 + 2) + .25 * Math.sin(s * .061 + x * .047);
    const rg = 1 - Math.abs(Math.sin(s * .019 + Math.sin(x * .011) * 2)) * .5 - Math.abs(Math.sin(x * .023 + Math.sin(s * .017) * 2)) * .5, vl = hlSS(-80, -200, x) * hlSS(160, 60, Math.abs(s + x * .25));
    const peaks = (50 + 300 * hlSS(0, 320, d) * (.45 + .8 * rg)) * (1 - .75 * hlSS(330, 760, d)) + n * 20; return [lerp(peaks, -40 + n * 4, vl), [.9, .94, 1]];   // (the farthest peaks lower, so none reaches past the camera's far limit and is cut off)
  },
  gcol(k) { return k === 'p' || k === 's' ? [.92, .95, 1] : k === 'c' ? [.68, .74, .86] : [1, 1, 1.02]; },
  prep() { this.groundTex = TX.bkSnow; this.rockTex = TX.hdRock || TX.rock; },
  build: hlBuild,
};
// the light: a low warm dawn from behind the peaks on the left, cool blue fill, light fog in the valley; and the name it has in the painting
if (bkOwn('hithlum')) { const c = BELV.find(c => c.loc === 'hithlum'); c.snow = true; c.sub = 'EITHEL SIRION, THE GATE OF HITHLUM'; c.win = 'EITHEL SIRION HOLDS!';
  c.env = THEMES.bel_hithlum.env = { sky: [0x6a8cb0, 0xa8bcd0, 0xf2e6c8, 0xf8e0b0], fog: [90, 460], fogC: 0xc8d4e2, amb: [0x8a9ab8, .62], hemi: [0xeef4ff, 0x4a5a70, .62], sun: [0xffe8c8, .95], east: [0xa8c0e0, .25], cloud: 0xf0f2f8, bloom: .3, sunDir: [80, 32, 40] }; }
BEL_UT.hithlum.trees = [[BUT_A, 'AntTreeb', .9], [BUT_A, 'AntTreeSmall', 1.4]];   // (the old one's trees: firs, not CTF-Grassyknoll's)
function hlBuild(K) {
  const { S, at, B, wall, box, glow, pillar, clearOf, fir, bridge, merl, stone, stoneHi, dark, winLit } = K, PI = Math.PI;
  // a square tower, the fortress's own: its foot down in the ground, a band under its top, a crenellated crown, pointed windows dark or lit
  const sqTower = (s, x, y0, w, h, a = 0) => { const top = y0 + h, ca = Math.cos(a), sa = Math.sin(a); box(s, x, y0 - 4, w, h + 4, w, stone, a); box(s, x, top - 1.2, w + .5, .45, w + .5, stoneHi, a); box(s, x, top, w + .3, .4, w + .3, stoneHi, a);
    for (let k = 0; k < 4; k++) { const fa = a + k * PI / 2, o = w / 2 + .05; for (const u of [-.32, 0, .32]) merl.push([s + Math.cos(fa) * o - Math.sin(fa) * u * w, x + Math.sin(fa) * o + Math.cos(fa) * u * w, top + .4, fa, .9]);
      const ws = s + Math.cos(fa) * (o + .02), wx = x + Math.sin(fa) * (o + .02); box(ws, wx, top - 5, .8, 2.2, .3, k % 2 ? winLit : dark, fa); }
    icicles(s - ca * (w / 2 + .1), x - sa * (w / 2 + .1), top - 1.4, w * .8, a); K.solidR(s, x, w / 2, y0, top); return top; };
  // icicles hanging under an eave: a row of thin cones pointing down
  const iceM = lam(0xe8f4ff, { emissive: 0x3a5068 }), icicles = (s, x, y, w, a) => { for (let k = 0; k < 7; k++) { const u = (k / 6 - .5) * w, q = tw(s + Math.sin(a) * u, x - Math.cos(a) * u, y), h = rand(.4, 1.3), m = part(new THREE.ConeGeometry(.08, h, 5), iceM, scene, q.x, q.y - h / 2, q.z); m.rotation.x = PI; } };
  // the causeway: two round arches over the ravine, crenellated parapets; the outer gate tower at its end
  const b = S.bridges[0]; bridge(b, { foot: -18, arches: [[.3, 6, 12], [.68, 6, 12]] }); for (const u of [.3, .68]) icicles(lerp(b.s0, b.s1, u), lerp(b.x0, b.x1, u) - b.hw - .4, -6.5, 6, PI / 2);
  // the gatehouses across the way: a wall with a pointed arch through it between two square towers (the outer, the middle, the inner)
  const gate = (s, x, w, y0, h, a, tw_ = 6.5) => { const ca = Math.cos(a), sa = Math.sin(a), s0 = s - sa * w / 2, x0 = x + ca * w / 2, s1 = s + sa * w / 2, x1 = x - ca * w / 2;
    wall(s0, x0, s1, x1, y0 - 3, h + 3, 4, { ops: [[w / 2, 2.6, 8.4, 'point']], bands: [h - 1.4], cren: 'both' }); for (const [ts, tx] of [[s0, x0], [s1, x1]]) sqTower(ts, tx, y0, tw_, h + 6, a);
    icicles(s - ca * 2.1, x - sa * 2.1, y0 + 8.3, 4.8, a); glow(s, x, y0 + 4, 0xffd890, 6, .3); };
  gate(HL.GATE[0] + .3, (HL.GATE[1] + HL.GATE[2]) / 2, HL.GATE[2] - HL.GATE[1], 0, 13, 0, 7);
  gate(HL.MID[0], HL.MID[1], 10.5, HL.MID[2], 10, HL.MID[3]); gate(HL.INNER[0], HL.INNER[1], 12, HL.INNER[2], 11, HL.INNER[3]);
  // the towers round the wards, square and crenellated, standing on the walls' corners
  for (const [s, x, w, h] of [[-24, 18, 6, 14], [-4, 16, 6, 15], [-2, -12, 6, 16], [14, -16, 6.5, 17], [26, 6, 6, 14], [30, 26, 6, 16], [42, -2, 6.5, 16], [62, 6, 7, 18], [46, 36, 6, 18], [-4, 42, 6, 13]]) { if (!clearOf(s, x, w / 2 + 1)) continue; const g0 = at(s, x); sqTower(s, x, g0 - 2, w, h + Math.max(0, 6 - g0 * .1)); }
  // curtain walls standing up from the rock below the wards, crenellated, with their square towers
  K.curtain([[-26, 20], [-20, 6], [-12, -8], [-2, -20], [12, -24], [24, -18]], 9, 2.4); K.curtain([[30, -10], [40, -14], [54, -10], [66, 2]], 24, 2.4); K.curtain([[-22, 44], [-6, 46], [12, 34]], 6, 2.4);
  // the keep: massive, tiered back into the cliff, tall pointed windows, its great door facing the upper ward
  { const [sF, x, w, d, h] = HL.KEEP, y0 = 26;
    wall(sF, x - w / 2, sF, x + w / 2, y0 - 6, h + 6, 2.4, { blind: [[w / 2, 2.8, 9.5, 'point', K.doorM], ...[-10, -5, 5, 10].map(o => [w / 2 + o, 1.2, 12, 'point'])], bands: [12.6, h + 4], cren: 'both' });
    box(sF + d / 2, x, y0 - 6, w, h + 6, d - 2.4, stone); box(sF + d * .7, x, y0 + h, w * .7, 12, d * .5, stone); box(sF + d * .7, x, y0 + h + 12, w * .7 + .5, .5, d * .5 + .5, stoneHi);
    for (const sd of [-1, 1]) sqTower(sF + 2, x + sd * (w / 2 + 2), y0 - 6, 8, h + 16); for (let k = 0; k < 7; k++) merl.push([sF + d * .45, x - w * .3 + k * w * .1, y0 + h + 12.5, PI, 1]);
    for (let v = 0; v < 2; v++) for (let k = 0; k < 5; k++) box(sF - .1, x - w * .36 + k * w * .18, y0 + 15 + v * 6, .9, 3, .3, (k + v) % 3 ? winLit : dark);
    B.push([sF, sF + d, x - w / 2, x + w / 2, y0 + h, 'wall', y0 - 6]); glow(sF - 1, x, y0 + 5, 0xffc070, 10, .3); }
  // the rock: the mountain's cliffs over the fortress in huge masses, crags along the ravine and below the walls; snow on every face turned up
  for (let k = 0; k < 40; k++) { const s = rand(-60, 98), x = rand(58, 98), r = rand(10, 16); if (!clearOf(s, x, r)) continue; pillar(s, x, at(s, x) - 6, at(s, x) + rand(8, 30), r, { mass: true, solid: false }); }
  for (let k = 0; k < 18; k++) { const s = rand(78, 98), x = rand(-60, 60), r = rand(10, 15); if (!clearOf(s, x, r)) continue; pillar(s, x, at(s, x) - 6, at(s, x) + rand(10, 26), r, { mass: true, solid: false }); }
  for (let x = 12; x < 96; x += rand(6, 9)) for (const sd of [-1, 1]) { const s = -40 + sd * rand(7, 10), r = rand(4, 7); if (!clearOf(s, x, r)) continue; pillar(s, x, -20, at(s, x) + rand(-3, 2), r); }
  for (let k = 0, n = 0; k < 3000 && n < 30; k++) { const s = rand(-90, 90), x = rand(-60, 50), r = rand(3, 7); if (!clearOf(s, x, r + 2)) continue; n++; const g0 = at(s, x); pillar(s, x, g0 - 4, g0 + rand(2, 8), r); }
  // the pines: jagged and dark, snow on their boughs, thick down the valley's side and along the road
  for (let k = 0, n = 0, N = UTK.bel_desertisle ? 110 : 220; k < 12000 && n < N; k++) { const s = rand(-98, 98), x = rand(-98, 30), g0 = at(s, x); if (g0 > 26 || !clearOf(s, x, 2) || Math.abs(s + 40) < 10 && x > 6) continue; n++; fir(s, x, rand(7, 13)); }
  // the road winding on up the pass behind (beyond the keep, never walked), its line cut in the snow
  K.paveStrip([[74, -6], [84, -16], [92, -10], [98, 4]], 2.4, (s, x) => at(s, x), .2);
}
