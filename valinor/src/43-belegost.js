'use strict';
// =====================================================================
//  BELEGOST, the mighty fortress of the Dwarves, as in Stefan's painting (concept/belegost.jpg): in from the cave's mouth, up the curving stair onto
//  the round bastion, over the great bridge on its one round arch across the chasm of waterfalls, through the gatehouse between its twin pinnacled
//  towers under the raised portcullis, up the cliff stairs in two flights, over the little bridge above the falls to the foot of the grand stair; up
//  its two flights between the tiered facades to the royal forecourt before the great door. A cavern open to the sky: its rock arching over, daylight
//  falling in shafts through its openings, torches in iron sconces, mist rising from the chasm. No snow (the painting has none). Built with the
//  Beleriand kit (36-bel-kit.js); ?layout=frostbite: the old one on UT2004's map
// =====================================================================
// (s: north, x: east, y: up, in metres.) CH: the great chasm (x from, x to: it runs the level's length); RV: the ravine of the falls under the little
// bridge (x from, x to, its north end); FLOOR: the chasms' floor, in the mist; ROOF: the cavern's roof; HOLES: its openings to the sky (s, x, radius)
const BG = { CH: [-20, 8], RV: [38.5, 43.5, 16], FLOOR: -40, ROOF: 92, HOLES: [[-44, -58, 26], [22, 60, 15], [40, 26, 13]],
  PLOTS: [[7, 45, 72, 94, 22], [50, 70, 6, 42, 40], [-60, -44, 24, 36, 24], [-27, -13, 15.5, 23, 8]] };   // (PLOTS: the facades' and the gatehouse's ground, levelled out of the rock [s from, s to, x from, x to, y])
const bgSS = ngSS;
BK_PLACES.belegost = {
  C: 100, floor: BG.FLOOR, start: [-20, -72],
  pal: { stone: 0xe6d4a8, stoneHi: 0xe4d0a0, stoneLo: 0xc8b080, roof: 0x8a7a5a, pave: 0xc4b088, paveEdge: 0x8a7a5a, rock: 0x8a7a66, door: 0xa08058, niche: 0x6a5a44, iron: 0x3a3a40, roofRock: 0x5a6a72 },
  water: { y: BG.FLOOR + 2, shal: 0xa8d8e0, deep: 0x5a8a98, spec: 0x202020, shine: 20, fres: .1, glint: .1 }, noUTTrees: true, ivy: false, moss: .35, arch: 'step',
  walks: [
    { id: 'bastStair', hw: 2.4, edge: 'plain', pts: [[-20, -72, 0], [-26, -62, 2.5], [-28, -52, 5.5], [-24, -44, 8]] },
    { id: 'gate', hw: 2.2, edge: false, pts: [[-20, 14, 8], [-20, 24, 8]] },
    { id: 'cliff1', hw: 2.6, edge: 'plain', pts: [[-20, 24, 8], [-13, 26, 11], [-7, 26.5, 14]] },
    { id: 'cliff2', hw: 2.6, edge: 'plain', pts: [[-4, 26, 14], [.5, 27.5, 16], [3, 30.5, 18.5], [2, 32.5, 20], [2, 35.5, 20]] },
    { id: 'grandA', hw: 4, edge: 'plain', pts: [[17, 58, 20], [25.5, 58, 25.5], [34, 58, 31]] },
    { id: 'grandB', hw: 4, edge: 'plain', pts: [[38, 53, 31], [38, 44.5, 35.5], [38, 36, 40]] },
  ],
  courts: [
    { id: 'bastion', s: -20, x: -34, y: 8, a: 10, b: 10, p: 2, edge: 'cren' },
    { id: 'landing', s: -4, x: 26, y: 14, a: 3.5, b: 3.5, p: 2.4, edge: 'plain' },
    { id: 'stairfoot', s: 6, x: 58, y: 20, a: 11, b: 12, p: 3, edge: 'plain' },
    { id: 'turn', s: 38, x: 58, y: 31, a: 5, b: 6, p: 3, edge: 'plain' },
    { id: 'royal', s: 38, x: 24, y: 40, a: 12, b: 13, p: 3, edge: 'plain' },
  ],
  bridges: [
    { s0: -20, x0: -24, s1: -20, x1: 14, y: 8, hw: 2.6, ia: 'the bastion', ib: 'the gatehouse' },
    { s0: 2, x0: 35.5, s1: 2, x1: 47.5, y: 20, hw: 2.2, ia: 'the cliff stairs', ib: 'the grand stair' },
  ],
  plazas: [[-20, -34, 8, 10, [-26, -46]], [6, 58, 20, 11, [12, 64]], [38, 24, 40, 12, [46, 24]]],
  way: [[-20, -72], [-26, -62], [-28, -52], [-24, -44], [-20, -34], [-20, -24], [-20, 14], [-20, 24], [-13, 26], [-7, 26.5], [-4, 26], [.5, 27.5], [3, 30.5], [2, 32.5], [2, 35.5], [2, 47.5], [6, 58], [17, 58], [34, 58], [38, 58], [38, 53], [38, 36], [38, 24]],
  // the land: the cave's floor in the west rising to the bastion's rock; the great chasm down to the mist; the rock between rising in cliffs to the
  // east; the ravine of the falls; the Dwarves' ground beyond it rising north to the royal forecourt's height
  natural(s, x) {
    const n = Math.sin(s * .11) * Math.cos(x * .09) * 1.2 + Math.sin(s * .27 + x * .19) * .5, [c0, c1] = BG.CH, [r0, r1, rN] = BG.RV;
    let y; if (x < c0) y = lerp(0, 9, bgSS(-46, -26, x)) + n * (x < -40 ? .3 : 1);
    else y = (x < r0 && s < rN ? 30 : 46) + n * 4;   /* (the cavern's rock, high: the kit cuts it back in steep walls from every way and court, so the route runs through it) */
    if (x < c0 && s > -6) y = lerp(y, 40 + n * 4, bgSS(-6, 4, s));
    for (const [z0, z1, w0, w1, zy] of BG.PLOTS) { const e = Math.max(z0 - s, s - z1, w0 - x, x - w1); if (e < 4) y = lerp(zy, y, bgSS(-1, 4, e)); }   /* (the facades' plots, levelled) */
    const dC = Math.min(x - c0, c1 - x), dR = s < rN ? Math.min(x - r0, r1 - x, rN - s) : -1;
    if (dC > 0) y = lerp(y, BG.FLOOR, bgSS(0, 3.5, dC)); if (dR > 0) y = lerp(y, BG.FLOOR, bgSS(0, 2.2, dR));
    return [y, y < BG.FLOOR + 4 ? 'w' : 'c', true];
  },
  // beyond the level: the cavern's walls rising to its roof, the chasm going on north and south into the dark
  far(s, x, d) { const n = Math.sin(s * .05) * Math.cos(x * .04) * 6 + Math.sin(s * .13 + x * .11) * 3; if (x > BG.CH[0] + 3 && x < BG.CH[1] - 3) return [BG.FLOOR, [.3, .34, .36]]; return [10 + 90 * bgSS(0, 26, d) + n, [.42, .44, .44]]; },
  gcol(k) { return k === 'w' ? [.5, .56, .6] : k === 'p' || k === 's' ? [1.12, 1.04, .88] : k === 'l' ? [.9, .9, .7] : [.52, .5, .5]; },
  prep() { this.groundTex = TX.hdRock || TX.ngRock; this.rockTex = TX.hdRock || TX.ngRock; this.stoneTex = TX.hdPlate || TX.ngStone; },   // (the Dwarves' great smooth blocks)
  build: bgBuild,
};
// cool daylight falling from the openings above (a high, steep sun), a warm torch fill low down, soft blue haze in the chasm. No snow
if (bkOwn('belegost')) { const c = BELV.find(c => c.loc === 'belegost'); c.snow = false; c.env = THEMES.bel_belegost.env = { sky: [0x7ab0d8, 0xc8e8f4, 0xe8f4f8, 0xf4f0e4], fog: [90, 400], fogC: 0x8a9cac, amb: [0xa8a094, .72], hemi: [0xd8ecf8, 0x6a5a44, .62], sun: [0xfff4e0, 1.0], east: [0xffb040, .3], cloud: 0xffffff, bloom: .35, sunDir: [12, 95, 22] }; }
function bgBuild(K) {
  const { S, at, B, wall, box, cyl, cone, glow, clearOf, bridge, pillar, fall, stone, stoneHi, stoneLo, dark, dblock, carve, facade, portcullis, sconce, stepGable, roundTower, fwd, side } = K, PI = Math.PI, W_ = -PI / 2, E_ = PI / 2, N_ = 0, S_ = PI;
  // --- the cavern: its roof arching over, open to the sky in three places, daylight falling through them in shafts with motes of dust
  K.cavern(BG.ROOF, BG.HOLES);
  for (const [s, x, r] of BG.HOLES) K.shaft(s, x, BG.ROOF - 4, Math.max(BG.FLOOR + 6, at(s, x) - 2), r * .55, 0xfff4dc, .06);
  // --- the great bridge: one round arch over the chasm from the bastion to the gatehouse, a solid parapet, torches in sconces along it; the little bridge over the falls
  const [b0, b1] = S.bridges; bridge(b0, { foot: BG.FLOOR, arches: [[.5, 13.5, 44]], cren: false });
  for (let u = 5; u < 38; u += 8) for (const sd of [-1, 1]) sconce(b0.s0 + sd * (b0.hw + .5), b0.x0 + u, b0.y + .6, sd > 0 ? N_ : S_);
  bridge(b1, { foot: BG.FLOOR, arches: [[.5, 3, 56]], cren: false });
  // --- the gatehouse: twin square towers either side of the way, carved and chamfered, pinnacles on their tops; a lintel over the way, the iron portcullis raised in it
  { const gx = 19, gy = 8; for (const sd of [-1, 1]) { const s = -20 + sd * 4.6; dblock(s, gx, gy - 3, 4.4, 20, 5, stone, W_); carve(s, gx - 2.55, gy, 3.4, 14, W_, { rows: 2 });
      for (const [ps, px] of [[-1.4, -1.8], [1.4, -1.8], [-1.4, 1.8], [1.4, 1.8]]) { dblock(s + ps, gx + px, gy + 17, .8, 3, .8, stoneHi, W_); cone(s + ps, gx + px, gy + 20, .55, 2.4, stone, 8); }
      dblock(s, gx, gy + 17, 2.4, 6, 2.4, stoneHi, W_); cone(s, gx, gy + 23, 1.4, 5, stone, 8); K.solidR(s, gx, 2.4, gy - 3, gy + 17); }
    dblock(-20, gx, gy + 7, 5, 4, 5, stone, W_); stepGable(-20, gx - 2.4, gy + 11, 5, W_); portcullis(-20, gx - 1.8, gy, 4.4, 6.5, W_, 4.6);
    for (const sd of [-1, 1]) sconce(-20 + sd * 2.6, gx - 2.7, gy + 2.6, W_); }
  // --- the facades: the great tiered hall rising east of the grand stair, many storeys; the king's hall behind the royal forecourt with the great door;
  //     the upper gateway up on the cliff, out of reach
  facade(26, 82, 22, [[10, 34, 14], [9, 28, 12], [8, 22, 10], [7, 14, 8]], W_);
  facade(60, 24, 40, [[12, 30, 16], [9, 24, 12], [8, 16, 10]], S_, { door: 2.6 });
  facade(-52, 30, 24, [[8, 12, 7], [6, 8, 6]], W_, { towers: false, door: 1.6 });
  // --- the falls: from the chasm's walls and the ravine's head into the mist far below; outcrops of the cave's rock in great masses round the walls
  for (const [s, x, d, w] of [[-58, BG.CH[0], [0, 1], 4], [-6, BG.CH[1], [0, -1], 3.4], [40, BG.CH[0], [0, 1], 5], [74, BG.CH[1], [0, -1], 3]]) fall(s, x, at(s, x - d[1] * 3) - .5, BG.FLOOR + 2, d, w);
  fall(BG.RV[2] + .5, (BG.RV[0] + BG.RV[1]) / 2, at(BG.RV[2] + 3, 41) - .5, BG.FLOOR + 2, [-1, 0], 4);
  for (let k = 0, n = 0; k < 6000 && n < 25; k++) { const s = rand(-96, 96), x = rand(-96, 96), g0 = at(s, x), rr = rand(4, 9); if (!clearOf(s, x, rr + 3) || g0 < BG.FLOOR + 6 || g0 > 30) continue; n++; pillar(s, x, g0 - 4, g0 + rand(3, 14), rr, { mass: true }); }
  // --- the torches: in sconces round the cave's mouth and along the bastion stair, by the landings and up the grand stair
  for (const R_ of S.RIB) { const P_ = R_.pts; for (let i = 4, k = 0; i < P_.length - 2; i += 18, k++) { const [s, x, y] = P_[i], nb = P_[i + 1], ds = nb[0] - s, dx = nb[1] - x, l = Math.hypot(ds, dx) || 1, sd = k % 2 ? 1 : -1, os = -dx / l * sd, ox = ds / l * sd, o = R_.hw + .5;
    sconce(s + os * o, x + ox * o, y + 1.2, Math.atan2(-ox, -os)); } }   /* (along every way, either side in turn, on the rock beside it, facing it) */
  for (const [s, x, a] of [[-14, -74, W_], [-26, -74, W_]]) sconce(s, x, at(s, x) + 1.6, a);   /* (either side of the cave's mouth) */
  // --- moss and ferns, sparse, by the falls and on ledges
  for (let k = 0, n = 0; k < 3000 && n < 60; k++) { const s = rand(-90, 90), x = rand(-90, 90), g0 = at(s, x); if (g0 < BG.FLOOR + 6 || K.onWay(s, x)) continue; const nearFall = Math.abs(x - BG.CH[0]) < 8 || Math.abs(x - BG.CH[1]) < 8 || Math.abs(x - 41) < 6; if (!nearFall && Math.random() < .7) continue; n++; K.tuft(s, x, g0, rand(.5, .9)); }
}
