'use strict';
// =====================================================================
//  BELEGOST, the mighty fortress of the Dwarves, as in Stefan's painting (concept/belegost.jpg), seen as the painter saw it from the foot of the grand
//  stair: on the left the chasm of falls and the great bridge across it on one round arch, from the round bastion to the gatehouse between its twin
//  pinnacled towers; the cliff stairs climbing from the gatehouse to the little bridge over the ravine's fall; on the right the Dwarves' halls rising
//  in tier on tier round the grand stair, which climbs to the royal forecourt before the great door; up on the cliff ahead, the upper gateway. A
//  cavern open to the sky: its rock arching over, daylight falling in shafts through its openings, torches in iron sconces, mist rising from the
//  chasm. Snow drifting down through the openings and lying on the rock and along the walls (Stefan asked for it). Built with the Beleriand kit (36-bel-kit.js); ?layout=frostbite: the old one on UT2004's map
// =====================================================================
// (s: north, x: east, y: up, in metres.) CH: the great chasm (x from, x to: it runs the level's length); RV: the ravine of the falls under the little
// bridge (x from, x to, its north end); FLOOR: the chasms' floor, in the mist; ROOF: the cavern's roof; HOLES: its openings to the sky (s, x, radius);
// PLOTS: the ground of the halls, the gatehouse and the upper gateway, levelled out of the rock [s from, s to, x from, x to, y]; LOW: the rock between
// the chasm and the ravine, kept low so the bridge is seen from the grand stair
const BG = { CH: [-42, -22], RV: [10, 15, 8], FLOOR: -40, ROOF: 96, HOLES: [[22, -36, 24], [-34, -70, 16], [44, 22, 14], [8, 70, 11]], LOW: 11,
  PLOTS: [[-16, 20, 50, 70, 20], [47, 72, 40, 78, 40], [12, 28, -16, 6, 8], [52, 64, -25, -10, 28], [26, 46, 66, 80, 40], [30, 50, 36, 46, 40]],
  GAPS: [[47.6, -8.6], [48.2, -14.6]], GN: [49.4, 52, -21.5, -14.5] };   // (GAPS: where the upper gallery has broken away; GN: the notch the gateway's fall pours into, under its little bridge)
const bgSS = ngSS;
BK_PLACES.belegost = {
  C: 100, floor: BG.FLOOR, start: [-40, -75],
  pal: { stone: 0xd6cbb2, stoneHi: 0xd2c6ac, stoneLo: 0xaca48e, roof: 0x8a7a5a, pave: 0xa09886, paveEdge: 0x6e665a, rock: 0x8a7a66, door: 0xa08058, niche: 0x5a4c3c, iron: 0x3a3a40, roofRock: 0x56646c },
  water: { y: BG.FLOOR + 2, shal: 0xa8d8e0, deep: 0x5a8a98, spec: 0x202020, shine: 20, fres: .1, glint: .1 }, noUTTrees: true, ivy: false, snow: true, moss: .8, arch: 'step',
  walks: [
    { id: 'bastStair', hw: 2.6, edge: 'plain', pts: [[-40, -75, 0], [-25, -68, 3], [-8, -61, 6], [6, -57, 8], [12, -56, 8]] },
    { id: 'gate', hw: 2.4, edge: false, pts: [[18, -17, 8], [18, -8, 8]] },
    { id: 'bastStairN', hw: 2, edge: 'plain', pts: [[26, -56, 8], [33, -57, 12], [35, -57.5, 12]] },   // (the bastion's other stair, up to a door that stays shut)
    { id: 'cliff1', hw: 2.6, edge: 'plain', pts: [[15, -6.5, 8], [10, -5, 11], [6.5, -5, 14]] },
    { id: 'cliff2', hw: 2.6, edge: 'plain', pts: [[2, -6, 14], [-.6, -3.6, 14.6], [-2, -1.6, 16], [-3, .3, 17.4], [-4, 1.8, 18.7], [-5, 3.6, 19.8], [-5, 7, 20]] },
    // the grand stair: one straight climb from the stair's foot to the royal forecourt, a level landing halfway up
    { id: 'grand', hw: 4.6, edge: 'plain', pts: [[-3, 35.5, 20], [10.5, 44.6, 30], [15.5, 48, 30], [29, 57, 40]] },
    // the upper gallery: a stair up the rock from the gatehouse court's north side, then west along the cliff, broken in two places (jump them), to the little bridge before the upper gateway
    { id: 'galStair', hw: 1.6, edge: 'bal', pts: [[26.8, -2, 8], [32, -2, 12.5], [37, -2.5, 17], [41.5, -3, 21.5], [45.5, -3.5, 26], [47.2, -3.8, 28]] },
    { id: 'galA', hw: 1.6, edge: 'bal', pts: [[47.2, -3.8, 28], [47.4, -6.2, 28]] },
    { id: 'galB', hw: 1.6, edge: 'bal', pts: [[47.8, -11, 28], [48, -12.2, 28]] },
    { id: 'galC', hw: 1.6, edge: 'bal', pts: [[48.4, -17, 28], [48.6, -18, 28]] },
  ],
  courts: [
    { id: 'bastion', s: 18, x: -56, y: 8, a: 9, b: 9, p: 2, edge: 'cren' },
    { id: 'gatecourt', s: 20, x: -1, y: 8, a: 7, b: 8, p: 2.6, edge: 'plain' },   // (just inside the gatehouse: the first fight)
    { id: 'landing', s: 2, x: -6, y: 14, a: 2.6, b: 2.6, p: 2.4, edge: 'plain' },
    { id: 'stairfoot', s: -8, x: 28, y: 20, a: 10, b: 10, p: 3, edge: 'plain' },
    { id: 'royal', s: 36, x: 58, y: 40, a: 12, b: 13, p: 3, edge: 'plain' },
  ],
  bridges: [
    { s0: 18, x0: -47.5, s1: 18, x1: -17, y: 8, hw: 3.6, ia: 'the bastion', ib: 'the gatehouse' },
    { s0: -5, x0: 7, s1: -5, x1: 19.5, y: 20, hw: 2.2, ia: 'the cliff stairs', ib: 'the grand stair' },
    { s0: 48.6, x0: -18, s1: 52.6, x1: -18, y: 28, hw: 1.6, ia: 'the gallery', ib: 'the upper gateway', end: true },
  ],
  plazas: [[20, -1, 8, 7.5, [11, -5]], [-8, 28, 20, 10, [-14, 34]], [36, 58, 40, 12, [44, 62]]],
  crates: [['su', 54.6, -18]],   // (the reward before the upper gateway's shut door)
  way: [[-40, -75], [-25, -68], [-8, -61], [6, -57], [18, -56], [18, -47.5], [18, -17], [18, -8], [20, -1], [15, -6.5], [10, -5], [6.5, -5], [2, -6], [-.6, -3.6], [-2, -1.6], [-3, .3], [-4, 1.8], [-5, 3.6], [-5, 7], [-5, 19.5], [-8, 28], [-3, 35.5], [10.5, 44.6], [15.5, 48], [29, 57], [36, 58]],
  // the land: the cave's floor in the south-west rising to the bastion's rock; the great chasm down to the mist; the low rock beyond it where the cliff
  // stairs climb; the ravine of the falls; the Dwarves' rock rising high round their halls; the cavern's walls high in the north-west
  natural(s, x) {
    const n = Math.sin(s * .11) * Math.cos(x * .09) * 1.2 + Math.sin(s * .27 + x * .19) * .5, [c0, c1] = BG.CH, [r0, r1, rN] = BG.RV;
    let y; if (x < c0) y = lerp(lerp(0, 9, bgSS(-64, -46, x)) + n * .4, 42 + n * 4, bgSS(30, 42, s));
    else if (x < r0) y = BG.LOW + n * 2 + 30 * bgSS(40, 56, s) + 22 * bgSS(-30, -46, s);
    else y = s < 12 ? lerp(19 + n, 36 + n * 3, bgSS(40, 48, x)) : 36 + n * 3;   /* (low south of the halls, so the bridge is seen from the stair's foot) */
    for (const [z0, z1, w0, w1, zy] of BG.PLOTS) { const e = Math.max(z0 - s, s - z1, w0 - x, x - w1); if (e < 4) y = lerp(zy, y, bgSS(-1, 4, e)); }
    const dC = Math.min(x - c0, c1 - x), dR = s < rN ? Math.min(x - r0, r1 - x, rN - s) : -1;
    for (const [gs, gx] of BG.GAPS) y -= 26 * bgSS(2.6, 1.2, Math.hypot(s - gs, x - gx));   /* (where the upper gallery has broken away) */ { const [n0, n1, w0, w1] = BG.GN; const e = Math.max(n0 - s, s - n1, w0 - x, x - w1); if (e < 0) y = Math.min(y, 20 + n); }
    if (dC > 0) y = lerp(y, BG.FLOOR, bgSS(0, 3.5, dC)); if (dR > 0) y = lerp(y, BG.FLOOR, bgSS(0, 2.2, dR));
    return [y, y < BG.FLOOR + 4 ? 'w' : 'c', true];
  },
  // beyond the level: the cavern's walls rising to its roof, the chasm going on north and south into the dark
  far(s, x, d) { const n = Math.sin(s * .05) * Math.cos(x * .04) * 6 + Math.sin(s * .13 + x * .11) * 3; if (x > BG.CH[0] + 3 && x < BG.CH[1] - 3) return [BG.FLOOR, [.3, .34, .36]]; return [10 + 90 * bgSS(0, 26, d) + n, [.42, .44, .44]]; },
  gcol(k) { return k === 'w' ? [.5, .56, .6] : k === 'p' || k === 's' ? [1.12, 1.04, .88] : k === 'l' ? [.9, .9, .7] : [.52, .5, .5]; },
  prep() { this.groundTex = TX.hdRock || TX.ngRock; this.rockTex = TX.hdRock || TX.ngRock; this.stoneTex = TX.hdPlate || TX.ngStone; },   // (the Dwarves' great smooth blocks)
  build: bgBuild,
  update: bgUpdate,
  // off the upper gallery and you're put back on the landing at the top of the cliff stairs
};
// cool daylight falling from the openings above (a high, steep sun), a warm torch fill low down, soft blue haze in the chasm; snow falling through the openings
if (bkOwn('belegost')) { const c = BELV.find(c => c.loc === 'belegost'); c.snow = true; c.env = THEMES.bel_belegost.env = { sky: [0x7ab0d8, 0xc8e8f4, 0xe8f4f8, 0xf4f0e4], fog: [80, 380], fogC: 0x7a90a0, amb: [0xa8a094, .7], hemi: [0xd8ecf8, 0x6a5a44, .62], sun: [0xfff4e0, 1.0], east: [0xffb040, .32], cloud: 0xffffff, bloom: .38, sunDir: [12, 95, 22] }; }
function bgBuild(K) {
  const { S, at, B, glow, clearOf, bridge, pillar, fall, stone, stoneHi, stoneLo, dblock, carve, facade, portcullis, sconce, stepGable, roundTower, cone, cyl } = K, PI = Math.PI, W_ = -PI / 2, E_ = PI / 2, N_ = 0, S_ = PI;
  BK_PLACES.belegost.mists = [];
  // --- the cavern: its roof arching over, open to the sky in four places, daylight falling through them in shafts with motes of dust
  K.cavern(BG.ROOF, BG.HOLES);
  for (const [s, x, r] of BG.HOLES) K.shaft(s, x, BG.ROOF - 4, Math.max(BG.FLOOR + 6, at(s, x) - 2), r * .55, 0xfff4dc, .07);
  // the snow lying where it falls in through the openings: a soft drift on the ground under each, thinning out at its edge (not down in the chasm)
  { const sm = new THREE.MeshLambertMaterial({ color: 0xf4f8ff, emissive: 0x303844, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    for (const [hs, hx, hr] of BG.HOLES) { const R = hr * 1.25, n = 28, pos = [], col = [], idx = [];
      for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const s = hs + (j / n * 2 - 1) * R, x = hx + (i / n * 2 - 1) * R, g = at(s, x), d = Math.hypot(s - hs, x - hx) / R, w = Math.sin(s * .4) * Math.cos(x * .37) * .12, a = g < BG.FLOOR + 8 ? 0 : clamp((1 - d + w) * 2.2, 0, .92), q = tw(s, x, g + .07); pos.push(q.x, q.y, q.z); col.push(1, 1, 1, a); }
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, sm); m.receiveShadow = true; m.userData.keep = true; scene.add(m); } }   // (kept out of the baking: its colours carry the fade)
  // --- the great bridge: one round arch over the chasm from the bastion to the gatehouse, a solid parapet, torches in sconces along it; the little bridge over the falls
  const [b0, b1] = S.bridges; bridge(b0, { foot: BG.FLOOR, arches: [[.5, 14, 44]], cren: false });
  for (let u = 4; u < 30; u += 7) for (const sd of [-1, 1]) sconce(b0.s0 + sd * (b0.hw + .5), b0.x0 + u, b0.y + .6, sd > 0 ? N_ : S_);
  bridge(b1, { foot: BG.FLOOR, arches: [[.5, 3.4, 56]], cren: false });
  // --- the gatehouse: twin square towers either side of the way, carved and chamfered, pinnacles on their tops; a lintel over the way, the iron portcullis raised in it
  { const gs = 18, gx = -12, gy = 8; for (const sd of [-1, 1]) { const s = gs + sd * 4.8; dblock(s, gx, gy - 3, 4.4, 22, 5, stone, W_); carve(s, gx - 2.55, gy, 3.4, 16, W_, { rows: 2 });
      for (const [ps, px] of [[-1.4, -1.8], [1.4, -1.8], [-1.4, 1.8], [1.4, 1.8]]) { dblock(s + ps, gx + px, gy + 19, .8, 3, .8, stoneHi, W_); cone(s + ps, gx + px, gy + 22, .55, 2.6, stone, 8); }
      dblock(s, gx, gy + 19, 2.4, 7, 2.4, stoneHi, W_); cone(s, gx, gy + 26, 1.4, 6, stone, 8); K.solidR(s, gx, 2.4, gy - 3, gy + 19); }
    dblock(gs, gx, gy + 7.5, 5.2, 4, 5, stone, W_); stepGable(gs, gx - 2.4, gy + 11.5, 5.2, W_); portcullis(gs, gx - 1.8, gy, 4.6, 7, W_, 4.8);
    for (const sd of [-1, 1]) sconce(gs + sd * 2.7, gx - 2.7, gy + 2.6, W_); }
  // --- the halls: the great tiered hall rising east of the grand stair, many storeys, a tall round tower behind it with a conical roof; the king's
  //     hall behind the royal forecourt with the great door, towers either side; lesser halls stepping down beside the stair; the upper gateway up on the cliff
  facade(2, 60, 20, [[12, 30, 12], [10, 26, 10], [9, 20, 9], [8, 14, 8]], W_);
  roundTower(22, 66, 30, 52, 4, { wins: 6 }); roundTower(-4, 62, 26, 34, 3, { wins: 4 });
  facade(60, 58, 40, [[14, 30, 16], [11, 24, 12], [9, 16, 10]], S_, { door: 2.8 });
  facade(60, -17, 28, [[9, 12, 7], [7, 8, 6]], S_, { towers: false, door: 1.8 });
  { const R_ = S.RIB.find(r => r.id === 'grand'); for (const sd of [-1, 1]) for (let i = 6; i < R_.pts.length; i += 14) { const [s, x, y] = R_.pts[i]; const xx = x + sd * (R_.hw + .7); dblock(s, xx, y - 1, 1.2, 3.2, 1.2, stoneHi, N_); K.lantern(s, xx, y + 2.2, .5); } }   /* (great lamps on posts up the grand stair) */
  // the halls along the grand stair, plain chamfered blocks for now stepping up the rock with it on its north-west side, one on its south-east below the
  // great hall; halls round the royal forecourt on its east and west; the bastion's other stair ending at a shut door in the rock
  { const hall = (s, x, y, w, h, d, a) => { dblock(s, x, y, w, h, d, stone, a); dblock(s, x, y + h, w + .5, .6, d + .5, stoneHi, a); const r = Math.max(w, d) / 2; B.push([s - r, s + r, x - r, x + r, y + h, 'wall', y - 4]); };
    for (const [t, w, h] of [[6, 7, 9], [14, 7, 11], [22, 7, 12], [30, 6.5, 10]]) { const R_ = S.RIB.find(r => r.id === 'grand'), p = R_.pts.reduce((b, q) => Math.abs(q[3] - t) < Math.abs(b[3] - t) ? q : b); hall(p[0] + .558 * 9.8, p[1] - .83 * 9.8, p[2] - 1, w, h, 8, 2.16); }
    hall(-4.4, 46.4, 22, 7, 8, 7, 2.16 - PI); hall(36, 75, 39.5, 16, 12, 8, W_); hall(42, 41, 39.5, 10, 10, 7, E_);
    carve(36.2, -57.5, 12, 4.4, 6, S_, { door: 1.3 }); dblock(38, -57.5, 11, 6, 8, 4, stoneLo, S_); B.push([35.6, 40, -60.5, -54.5, 20, 'wall', 8]); }
  fall(52.4, -15.6, 27.6, 20.4, [-1, 0], 2.2);   // (the fall in front of the upper gateway, under its little bridge)
  // --- the falls: from the chasm's walls and the ravine's head into the mist far below; outcrops of the cave's rock in great masses round the walls
  for (const [s, x, d, w] of [[-60, BG.CH[0], [0, 1], 4], [44, BG.CH[0], [0, 1], 5.5], [-30, BG.CH[1], [0, -1], 3.6], [60, BG.CH[1], [0, -1], 3], [4, BG.CH[1], [0, -1], 2.6]]) fall(s, x, at(s, x - d[1] * 3) - .5, BG.FLOOR + 2, d, w);
  fall(BG.RV[2] + .5, (BG.RV[0] + BG.RV[1]) / 2, at(BG.RV[2] + 3, 12.5) - .5, BG.FLOOR + 2, [-1, 0], 3.6);
  for (let k = 0, n = 0; k < 6000 && n < 22; k++) { const s = rand(-96, 96), x = rand(-96, 96), g0 = at(s, x), rr = rand(4, 9); if (Math.min(Math.abs(x - BG.CH[0]), Math.abs(x - BG.CH[1])) > 9 || !clearOf(s, x, rr + 3) || g0 < BG.FLOOR + 6 || g0 > 30) continue; n++; pillar(s, x, g0 - 4, g0 + rand(3, 12), rr, { mass: true }); }   /* (only along the chasm's rims, clear of the views) */
  // --- the torches: in sconces along every way, either side in turn, on the rock beside it, facing it; at the cave's mouth
  for (const R_ of S.RIB) { const P_ = R_.pts; for (let i = 4, k = 0; i < P_.length - 2; i += 18, k++) { const [s, x, y] = P_[i], nb = P_[i + 1], ds = nb[0] - s, dx = nb[1] - x, l = Math.hypot(ds, dx) || 1, sd = k % 2 ? 1 : -1, os = -dx / l * sd, ox = ds / l * sd, o = R_.hw + .5;
    sconce(s + os * o, x + ox * o, y + 1.2, Math.atan2(-ox, -os)); } }
  for (const [s, x, a] of [[-44, -78, E_], [-36, -78, E_]]) sconce(s, x, at(s, x) + 1.6, a);
  // --- moss and ferns, sparse, by the falls and on ledges; the mist rising out of the chasm along its length (see bgUpdate)
  for (let k = 0, n = 0; k < 3000 && n < 70; k++) { const s = rand(-90, 90), x = rand(-90, 90), g0 = at(s, x); if (g0 < BG.FLOOR + 6 || K.onWay(s, x)) continue; const nearFall = Math.abs(x - BG.CH[0]) < 8 || Math.abs(x - BG.CH[1]) < 8 || Math.abs(x - 12.5) < 6; if (!nearFall && Math.random() < .7) continue; n++; K.tuft(s, x, g0, rand(.5, .9)); }
  for (let s = -90; s <= 90; s += 9) BK_PLACES.belegost.mists.push([s, (BG.CH[0] + BG.CH[1]) / 2]);
}
// the chasm breathing mist: soft pale clouds rising slowly out of the depths along its length, thickest near you
function bgUpdate(dt) {
  if (state === 'play' && P.ground && LV.layout && LV.layout.bk === BK_PLACES.belegost && P.s > 26 && P.s < 64 && P.x > -26 && P.x < 6 && P.y > 9 && P.y < 26 && !bkPad(BK_PLACES.belegost, P.s, P.x)) { P.s = 20; P.x = -1; P.y = 8.1; P.vs = P.vx = P.vy = 0; P.invT = 1; cam.snap = true; gs.falls = (gs.falls || 0) + 1; }   // (off the upper gallery: back in the gatehouse court)
  for (const [s, x] of BK_PLACES.belegost.mists || []) if (Math.abs(s - P.s) < 70 && Math.random() < dt * .9) smoke.spawn(...tw(s + rand(-4, 4), x + rand(-7, 7), BG.FLOOR + rand(8, 22)).toArray(), rand(-.3, .3), rand(.8, 1.6), rand(-.3, .3), rand(7, 10), 6, 16, [.86, .92, .96], [.78, .86, .92], -.02, .1);
}
