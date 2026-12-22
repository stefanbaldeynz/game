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
  pal: { stone: 0xc8b896, stoneHi: 0xd8c8a4, stoneLo: 0x8e887c, roof: 0x5a8a80, pave: 0x9e9280, paveEdge: 0x6e665a, rock: 0x9a8a78, door: 0xa08058, niche: 0x5a4c3c, iron: 0x3a3a40, roofRock: 0x56646c },
  water: { y: BG.FLOOR + 2, shal: 0x8fd8e0, deep: 0x4a8a98, spec: 0x202020, shine: 20, fres: .1, glint: .1 }, noUTTrees: true, ivy: false, snow: true, moss: .8, arch: 'step',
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
  { const hall = (s, x, y, w, h, d, a) => facade(s, x, y, [[h, w, d], [h * .55, w * .72, d * .7]], a, { towers: false });   /* (gabled halls in two tiers, carved with rows of tall stepped windows) */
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
  for (let s = -90; s <= 90; s += 6) BK_PLACES.belegost.mists.push([s, (BG.CH[0] + BG.CH[1]) / 2]);
  bgDress(K);
}
// =====================================================================
//  THE DRESSING, after concept/belegost-bridge.jpeg and belegost-stair.jpeg: the bridges' parapets carved in panels of interlace and chevrons between heavy
//  posts, snow lying along their tops; the gatehouse's great door and the icicles under its lintel; the grand stair's newel posts with their fire
//  baskets; the royal door's chevron mouldings, its pinnacles and braziers; icicles round the cavern's openings; and the snow: falling all round you,
//  thicker and bright in the shafts of daylight (bgSnow). Built with the white city kit's still stonework in the Dwarves' honey sandstone (BG_PAL) and the
//  fire kit's flames (58), each part one draw
// =====================================================================
const BG_PAL = { mar: [0xc8b896, 0], hi: [0xd8c8a4, 0], lo: [0x8e887c, 0], sh: [0x6a6458, 0], iron: [0x3a3a40, 4], ironL: [0x5a5a62, 4], wood: [0x5e3e26, 4], snow: [0xf0f4f8, 7], ice: [0xcfeaf4, 6], gap: [0x2a2622, 4], gold: [0xc9a45a, 1] };
// a carved parapet panel w wide and h high (along x, its face towards +z): a frame, a band of interlace (two zigzags crossing) over a band of chevrons, snow
// lying along its top
function bgPanelM(M, w, h, th = .5) {
  M.at('box', 'mar', 0, 0, 0, w, h, th); for (const [y, hh] of [[0, .14], [h - .16, .16], [h * .5 - .05, .1]]) M.at('box', 'hi', 0, y, th / 2 + .03, w - .1, hh, .06);
  const n = Math.max(2, Math.round(w / .5)), cw = w / n, rowI = h * .72, rowC = h * .27, L_ = Math.hypot(cw, h * .3) * .55, a = Math.atan2(h * .3, cw);
  for (let k = 0; k < n; k++) { const x = -w / 2 + (k + .5) * cw; for (const sd of [-1, 1]) { M.at('box', 'hi', x, rowI - .06, th / 2 + .04, L_, .07, .05, 0, 0, sd * a); } M.at('box', 'lo', x - cw * .25, rowC, th / 2 + .04, cw * .62, .08, .05, 0, 0, .6); M.at('box', 'lo', x + cw * .25, rowC, th / 2 + .04, cw * .62, .08, .05, 0, 0, -.6); }
  M.at('box', 'snow', 0, h, 0, w + .02, .12, th + .1); for (let k = 0; k < 3; k++) M.at('lump', 'snow', -w / 2 + (k + .5) * w / 3, h + .08, 0, w * .2, .1, th * .55);
}
// a heavy square post with a chamfered cap and snow on it
function bgPostM(M, h, k = 1) { M.at('box', 'hi', 0, 0, 0, .9 * k, h, .9 * k); M.at('box', 'mar', 0, h, 0, 1.05 * k, .3, 1.05 * k); M.at('box', 'hi', 0, h + .3, 0, .8 * k, .2, .8 * k); M.at('box', 'snow', 0, h + .5, 0, .84 * k, .12, .84 * k); M.at('lump', 'snow', 0, h + .6, 0, .4 * k, .14, .4 * k); }
// an iron fire basket on a square newel post (its flame is the fire kit's)
function bgNewelM(M) { bgPostM(M, 1.6, 1.3); for (let j = 0; j < 8; j++) { const a = j / 8 * TAU; M.at('box', 'iron', Math.cos(a) * .42, 2.25, Math.sin(a) * .42, .06, .55, .06, -a, Math.cos(a) * .3, Math.sin(a) * -.3); } M.at('cyl', 'iron', 0, 2.2, 0, .3, .1, .3); M.at('cyl', 'gold', 0, 2.3, 0, .32, .12, .32); }
function bgDress(K) {
  const { S, at, B } = K, PI = Math.PI, C = wcCity(K, { cell: 60, pal: BG_PAL }), F = K.TH.bgF = fireKit(), [b0, b1] = S.bridges;
  // --- the bridges' parapets: carved panels between heavy posts, snow along them (the kit's plain parapet under them)
  for (const b of [b0, b1]) { const len = Math.hypot(b.s1 - b.s0, b.x1 - b.x0), ds = (b.s1 - b.s0) / len, dx = (b.x1 - b.x0) / len, a = Math.atan2(ds, -dx), pw = 2.6, n = Math.floor(len / (pw + .9));
    for (const sd of [-1, 1]) { const o = sd * (b.hw + .3); for (let k = 0; k <= n; k++) { const u = (len - n * (pw + .9)) / 2 + k * (pw + .9); C.piece(M => bgPostM(M, 1.3), b.s0 + ds * u - dx * o, b.x0 + dx * u + ds * o, b.y, a); if (k < n) C.piece(M => bgPanelM(M, pw, 1.05, .55), b.s0 + ds * (u + (pw + .9) / 2) - dx * o, b.x0 + dx * (u + (pw + .9) / 2) + ds * o, b.y, a + (sd > 0 ? PI : 0)); } } }
  // --- the gatehouse's great door, iron and timber carved in squares, its two leaves standing open for the way; icicles hanging under its lintel
  { const gs = 18, gx = -14.1, gy = 8; for (const sd of [-1, 1]) C.piece(M => { M.at('box', 'wood', 1.15, 0, 0, 2.3, 6.4, .25); for (let r = 0; r < 5; r++) for (let c = 0; c < 2; c++) M.at('box', 'iron', .55 + c * 1.15, .5 + r * 1.2, .14, .9, .9, .05); for (const y of [1, 3.2, 5.4]) M.at('box', 'ironL', 1.15, y, .17, 2.3, .14, .04); }, gs + sd * 2.3, gx + 1.4, gy, sd > 0 ? -PI / 2 + 1.1 : -PI / 2 - 1.1 + PI);
    for (let k = 0; k < 14; k++) { const s = gs - 2.4 + k * .36, l = rand(.4, 1.5); C.at('spike', 'ice', s, gx - 2.7, gy + 7.4 - l, .07, l, .07); } }
  // --- the grand stair's newel posts at its foot, its landing and its head, an iron fire basket burning on each
  { const R_ = S.RIB.find(r => r.id === 'grand'); for (const t of [.4, 16.2, 22.2, R_.len - .4]) { const p = R_.pts.reduce((b, q) => Math.abs(q[3] - t) < Math.abs(b[3] - t) ? q : b), i = R_.pts.indexOf(p), q = R_.pts[Math.min(i + 1, R_.pts.length - 1)], ds = q[0] - p[0], dx = q[1] - p[1], l = Math.hypot(ds, dx) || 1;
      for (const sd of [-1, 1]) { const s = p[0] - dx / l * sd * (R_.hw + .8), x = p[1] + ds / l * sd * (R_.hw + .8); C.piece(M => bgNewelM(M), s, x, p[2], 0); F.flame(s, x, p[2] + 2.35, .8, 1.8, .8); F.glow(s, x, p[2] + 2.6, 0xffb040, 7, .45); B.push([s - .7, s + .7, x - .7, x + .7, p[2] + 2.4, 'wall', p[2] - 1]); } } }
  // --- the royal door: deep chevron mouldings stepping in round it, a pinnacle either side, braziers burning before it
  { const ds = 52.1, dx = 58, y = 40; C.piece(M => { for (let k = 0; k < 4; k++) { const w = 3.4 + k * .55, h = 8.4 + k * .6; for (const sd of [-1, 1]) M.at('box', k % 2 ? 'hi' : 'mar', sd * w, 0, k * .12, .4, h, .4); M.at('box', k % 2 ? 'hi' : 'mar', 0, h, k * .12, 2 * w + .4, .4, .4); for (let j = -4; j <= 4; j++) M.at('box', 'hi', j * w / 4.5, h + .45, k * .12 + .2, w / 4.6, .1, .05, 0, 0, j % 2 ? .5 : -.5); } M.at('box', 'gold', 0, 9.2, .7, 2.2, .3, .1); }, ds, dx, y, PI);
    for (const sd of [-1, 1]) { const s = ds - 1.2, x = dx + sd * 6.6; K.cyl(s, x, y, .9, 1.05, 9, K.stone, 8); K.cone(s, x, y + 9, 1.1, 6.5, K.stoneHi, 8); B.push([s - 1, s + 1, x - 1, x + 1, y + 9, 'wall', y - 1]); const bs = ds - 4.6, bx = dx + sd * 4.6; C.piece(M => bgNewelM(M), bs, bx, y, 0); F.flame(bs, bx, y + 2.35, .9, 2, .9); F.glow(bs, bx, y + 2.6, 0xffb040, 8, .5); B.push([bs - .7, bs + .7, bx - .7, bx + .7, y + 2.4, 'wall', y - 1]); } }
  // --- the upper gateway's twin pinnacles; icicles round the cavern's openings to the sky
  for (const sd of [-1, 1]) { const s = 55.6, x = -17 + sd * 4.4; K.cyl(s, x, 28, .7, .8, 7, K.stone, 8); K.cone(s, x, 35, .85, 5, K.stoneHi, 8); }
  for (const [hs, hx, hr] of BG.HOLES) for (let k = 0; k < 44; k++) { const a = rand(0, TAU), r = hr * rand(.98, 1.12), s = hs + Math.cos(a) * r, x = hx + Math.sin(a) * r, l = rand(1.5, 6); C.at('spike', 'ice', s, x, BG.ROOF - 3 - l + Math.sin(s * .09) * Math.cos(x * .07) * 3, rand(.15, .4), l, rand(.15, .4)); }
  F.flush(); C.flush(); bgSnow(K);
}
// the snow: flakes falling all round you, drifting and turning as they fall (a box of them that follows you, so they're always there), and in each shaft of
// daylight a brighter column of them catching the sun. One draw each
function bgSnow(K) {
  const c0 = tw(0, 0, 0), uT = { value: 0 }, Z = K.TH.bgSnow = { uT, cam: { value: new V3() } };
  const mk = (n, pos, add, vs, fs) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('iS', new THREE.Float32BufferAttribute(Array.from({ length: n * 4 }, () => Math.random()), 4));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { uT, uCam: Z.cam, uScale: PSCALE }, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, vertexShader: vs, fragmentShader: fs })); m.frustumCulled = false; m.renderOrder = 4; m.userData.keep = true; scene.add(m); return m; };
  const FS = 'varying float vA; varying float vB; void main() { vec2 c = gl_PointCoord - .5; float r = length(c); if (r > .5) discard; float a = smoothstep(.5, .15, r) * vA; gl_FragColor = vec4(vec3(.95, .97, 1.0) * (1.0 + vB), a); }';
  // (round you: a 60 m box of flakes, wrapped about the camera)
  { const n = 4200, pos = []; for (let k = 0; k < n; k++) pos.push(rand(0, 60), rand(0, 34), rand(0, 60)); mk(n, pos, false, `uniform float uT, uScale; uniform vec3 uCam; attribute vec4 iS; varying float vA; varying float vB;
      void main() { vec3 p = position; p.y -= uT * (1.1 + iS.x * .9); p.x += sin(uT * (.5 + iS.y) + iS.z * 6.3) * 1.2 + uT * .35; p.z += cos(uT * (.4 + iS.x * .6) + iS.w * 6.3) * 1.0;
        p = mod(p - uCam + vec3(30.0, 17.0, 30.0), vec3(60.0, 34.0, 60.0)) + uCam - vec3(30.0, 17.0, 30.0); vec4 mv = viewMatrix * vec4(p, 1.0); float d = -mv.z; vA = smoothstep(1.0, 3.0, d) * (1.0 - smoothstep(18.0, 30.0, d)) * .85; vB = 0.0;
        gl_PointSize = clamp((.1 + iS.w * .1) * uScale / max(.5, d), 1.2, 11.0); gl_Position = projectionMatrix * mv; }`, FS); }
  // (the shafts: columns of bright flakes under each opening, falling from the roof to the ground)
  { const pos = [], H = []; let n = 0; for (const [hs, hx, hr] of BG.HOLES) for (let k = 0; k < 520; k++) { const a = rand(0, TAU), d = Math.sqrt(Math.random()) * hr * .6, s = hs + Math.cos(a) * d, x = hx + Math.sin(a) * d, g = Math.max(BG.FLOOR + 6, terrainAt(s, x, true)), q = tw(s, x, g); pos.push(q.x, q.y, q.z); H.push(BG.ROOF - 4 - g); n++; }
    const m = mk(n, pos, true, `uniform float uT, uScale; attribute vec4 iS; attribute float iH; varying float vA; varying float vB;
      void main() { float f = fract(iS.x - uT * (.012 + iS.y * .01)); vec3 p = position + vec3(sin(uT * .7 + iS.z * 6.3) * .8, f * iH, cos(uT * .6 + iS.w * 6.3) * .8); vec4 mv = viewMatrix * vec4(p, 1.0); float d = -mv.z;
        vA = smoothstep(0.0, .08, f) * smoothstep(1.0, .85, f) * (.35 + .45 * iS.w) * (1.0 - smoothstep(60.0, 140.0, d)); vB = .4; gl_PointSize = clamp((.09 + iS.w * .08) * uScale / max(.5, d), 1.0, 7.0); gl_Position = projectionMatrix * mv; }`, FS);
    m.geometry.setAttribute('iH', new THREE.Float32BufferAttribute(H, 1)); }
}
// the chasm breathing mist: soft pale clouds rising slowly out of the depths along its length, thickest near you
function bgUpdate(dt) {
  if (state === 'play' && P.ground && LV.layout && LV.layout.bk === BK_PLACES.belegost && P.s > 26 && P.s < 64 && P.x > -26 && P.x < 6 && P.y > 9 && P.y < 26 && !bkPad(BK_PLACES.belegost, P.s, P.x)) { P.s = 20; P.x = -1; P.y = 8.1; P.vs = P.vx = P.vy = 0; P.invT = 1; cam.snap = true; gs.falls = (gs.falls || 0) + 1; }   // (off the upper gallery: back in the gatehouse court)
  for (const [s, x] of BK_PLACES.belegost.mists || []) if (Math.abs(s - P.s) < 70 && Math.random() < dt * 1.6) smoke.spawn(...tw(s + rand(-4, 4), x + rand(-7, 7), BG.FLOOR + rand(6, 26)).toArray(), rand(-.3, .3), rand(.8, 1.8), rand(-.3, .3), rand(8, 12), 7, 20, [.9, .95, .98], [.8, .9, .94], -.02, .1);
  const TH = THEMES[LV.theme]; if (TH && TH.bgF) TH.bgF.update(dt); if (TH && TH.bgSnow) { TH.bgSnow.uT.value = T % 3000; TH.bgSnow.cam.value.copy(camera.position); }
}
