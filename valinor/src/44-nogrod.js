'use strict';
// =====================================================================
//  NOGROD, Hollowbold, the Dwarves' forge-chasm in the Blue Mountains, as in Stefan's painting (concept/nogrod.jpg): from the barred door low in the
//  west cliff along the catwalk on its brackets, up the stair cut in the rock to the forge forecourt before the glowing forge gate; over the stone
//  bridge with its braziers to the terrace by the watchtower on its pillar of rock; up the cliff stair to the balcony, back over the high bridge to
//  the furnace terrace among the great bell-shaped smelters, roaring, spilling molten gold, their chimneys pouring smoke. A deep narrow gorge of teal
//  rock under a grey sky, falls down its walls into the mist. Two side ways to climb for a reward: down under the stone bridge and over the drop on
//  bracket platforms, and along a ledge and a fallen beam onto the watchtower's roof. Built with the Beleriand kit (36-bel-kit.js); ?layout=antalus:
//  the old one on UT2004's map
// =====================================================================
// (s: north, x: east, y: up, in metres.) GORGE: its walls (x from, x to: it runs the level's length); FLOOR: its floor, deep in the mist; TOWER: the
// watchtower on its pillar (s, x, radius, its roof's height); FURN: the smelters on the furnace terrace (s, x); PLOTS: the forge-fortress's ground,
// levelled out of the rock [s from, s to, x from, x to, y]
const NG2 = { GORGE: [-11, 11], FLOOR: -40, TOWER: [-9, 5, 3, 17.6], FURN: [[0, -39], [10, -42], [20, -39]], PLOTS: [[-40, -12, -50, -30, 8], [-8, 28, -56, -36, 24]] };
const ngrSS = ngSS;
BK_PLACES.nogrod = {
  C: 100, floor: NG2.FLOOR, start: [-71, -8.4],
  pal: { stone: 0x5e666e, stoneHi: 0x8a9298, stoneLo: 0x464e56, roof: 0x4a5258, pave: 0x8a8e90, paveEdge: 0x5a6a6a, rock: 0x7a9aa4, door: 0x8a6a48, niche: 0x2a2e36, iron: 0x2a2e36, wood: 0x6a5038, woodDark: 0x4a3828 },
  water: { y: NG2.FLOOR + 2, shal: 0x9ac0c8, deep: 0x3a5a62, spec: 0x202020, shine: 20, fres: .1, glint: .1 }, noUTTrees: true, ivy: false, moss: .2, arch: 'step', blind: false,
  wind: [.05, .25],
  walks: [
    { id: 'climb', hw: 2.8, edge: false, pts: [[-50, -8.4, 0], [-47, -8.8, .8], [-43.5, -11, 3.2], [-39.5, -13.5, 5.8], [-36, -15, 8], [-32, -17, 8]] },
    { id: 'cstair', hw: 2.6, edge: 'plain', pts: [[-19, 25, 8], [-11, 27, 12], [-3, 27.5, 16], [4, 25, 20], [8, 20.5, 24]] },
    // the side ways (not on the route): down under the stone bridge to the bracket platforms; along the ledge to the fallen beam by the watchtower
    { id: 'lowstair', hw: 1.4, edge: false, pts: [[-33, -12.5, 8], [-30.5, -9.5, 4.5], [-28, -7.5, 1], [-24, -6.5, -1.5]] },
    { id: 'ledge2', hw: 1.3, edge: false, pts: [[-20, 16.5, 8], [-14, 14.5, 11], [-8, 13.6, 15.5]] },
  ],
  courts: [
    { id: 'door', s: -69, x: -12.5, y: 0, a: 7, b: 7.5, p: 2.4, edge: false },
    { id: 'forecourt', s: -26, x: -21, y: 8, a: 10, b: 10, p: 3, edge: 'low' },
    { id: 'terrace', s: -26, x: 22, y: 8, a: 9, b: 9, p: 2.6, edge: 'low' },
    { id: 'balcony', s: 10, x: 15, y: 24, a: 5, b: 5, p: 2.4, edge: false },
    { id: 'furnace', s: 10, x: -27, y: 24, a: 11, b: 13, p: 3, edge: 'low' },
  ],
  bridges: [
    { s0: -68, x0: -8.4, s1: -50, x1: -8.4, y: 0, hw: 2.8, wood: true, ia: 'the barred door', ib: 'the stair' },
    { s0: -26, x0: -11.5, s1: -26, x1: 13.5, y: 8, hw: 2.2, ia: 'the forge forecourt', ib: 'the tower terrace' },
    { s0: 10, x0: 11, s1: 10, x1: -15, y: 24, hw: 2.2, ia: 'the balcony', ib: 'the furnace terrace' },
  ],
  plazas: [[-26, -21, 8, 10, [-34, -16]], [-26, 22, 8, 9, [-30, 26]], [10, -27, 24, 11, [18, -34]]],
  way: [[-71, -8.4], [-68, -8.4], [-50, -8.4], [-47, -8.8], [-43.5, -11], [-39.5, -13.5], [-36, -15], [-32, -17], [-26, -21], [-26, -11.5], [-26, 13.5], [-26, 22], [-19, 25], [-11, 27], [-3, 27.5], [4, 25], [8, 20.5], [10, 15], [10, 11], [10, -15], [10, -27]],
  // the rewards at the ends of the side ways: on the last bracket platform, and on the watchtower's roof
  crates: [['su', -13.2, -1.5], ['su', -9, 5]],
  // the land: the gorge down to the mist between its two walls of rock, high either side; the forge-fortress's ground levelled into the west wall
  natural(s, x) {
    const n = Math.sin(s * .11) * Math.cos(x * .09) * 1.4 + Math.sin(s * .27 + x * .19) * .6, [g0, g1] = NG2.GORGE, w = 1.5 * Math.sin(s * .07) + .8 * Math.sin(s * .19 + 1);
    let y = 36 + n * 4; for (const [z0, z1, w0, w1, zy] of NG2.PLOTS) { const e = Math.max(z0 - s, s - z1, w0 - x, x - w1); if (e < 4) y = lerp(zy, y, ngrSS(-1, 4, e)); }
    const d = Math.min(x - g0 - w, g1 + w - x); if (d > 0) y = lerp(y, NG2.FLOOR, ngrSS(0, 2.5, d));
    return [y, y < NG2.FLOOR + 4 ? 'w' : 'c', true];
  },
  // beyond the level: the gorge going on both ways, its walls rising high to the grey slot of sky
  far(s, x, d) { const n = Math.sin(s * .05) * Math.cos(x * .04) * 6 + Math.sin(s * .13 + x * .11) * 3; if (x > NG2.GORGE[0] && x < NG2.GORGE[1]) return [NG2.FLOOR, [.24, .32, .34]]; return [40 + 60 * ngrSS(0, 40, d) + n, [.32, .4, .42]]; },
  gcol(k) { return k === 'w' ? [.4, .5, .54] : k === 'p' || k === 's' ? [.92, .9, .88] : [.42, .52, .56]; },
  prep() { this.groundTex = TX.hdRock || TX.ngRock; this.rockTex = TX.hdRock || TX.ngRock; this.stoneTex = TX.hdPlate || TX.ngStone; this.paveTex = TX.ngrFlag || (TX.ngrFlag = nkFlagTex('#a4a8a6', '#80868a', '#3a3e42')); },   // (dark slate flags)
  build: ngrBuild,
  update: ngrUpdate,
};
// cool grey daylight from the slot of sky above, a strong warm fill from the furnaces and braziers, haze in the gorge
if (bkOwn('nogrod')) { const c = BELV.find(c => c.loc === 'nogrod'); c.env = THEMES.bel_nogrod.env = { sky: [0x7a8c94, 0x9aaab0, 0xb4bec2, 0xc8ccc8], fog: [70, 360], fogC: 0x5a7a80, amb: [0x8a9aa4, .66], hemi: [0xc0d0d8, 0x4a3020, .58], sun: [0xd8e2ea, .85], east: [0xff8a3a, .55], cloud: 0xc8d0d4, bloom: .5, sunDir: [6, 90, 12] }; }
function ngrBuild(K) {
  const { S, at, B, box, cyl, cone, glow, bridge, catwalk, pillar, fall, stone, stoneHi, stoneLo, dark, dblock, carve, facade, portcullis, sconce, roundTower, ironM, woodM, woodD } = K, PI = Math.PI, W_ = -PI / 2, E_ = PI / 2, N_ = 0, S_ = PI;
  const P_ = BK_PLACES.nogrod; P_.mouths = [];
  const fireM = new THREE.MeshBasicMaterial({ color: 0xff8a2a }), goldM = new THREE.MeshBasicMaterial({ color: 0xffc040 });
  // --- the crossings: the catwalk on its iron brackets along the west wall, the stone bridge on one arch with braziers on posts, the high bridge
  const [cw, b0, b1] = S.bridges; catwalk(cw, { foot: cw.y - 2.2, post: ironM });
  for (let u = 3; u <= 18; u += 3) { const s = cw.s0 + u; dblock(s, -11.2, cw.y - 2.6, .3, 2.4, .3, ironM, E_); }   /* (the brackets bolted to the rock) */
  bridge(b0, { foot: NG2.FLOOR, arches: [[.5, 12.4, 45]], cren: false }); bridge(b1, { foot: NG2.FLOOR, arches: [[.5, 11, 61]], cren: false });
  const brazier = (s, x, y) => { cyl(s, x, y, .14, .16, 1.4, ironM, 8); const q = tw(s, x, y + 1.4); part(new THREE.CylinderGeometry(.42, .18, .4, 10), ironM, scene, q.x, q.y + .2, q.z); K.BKT.fires.push([s, x, y + 1.7]); glow(s, x, y + 1.9, 0xff9a3c, 3.6, .9); glow(s, x, y + 1.6, 0xff8a2a, 10, .25); };
  for (const u of [5, 12.5, 20]) for (const sd of [-1, 1]) brazier(b0.s0 + sd * (b0.hw + .6), b0.x0 + u, b0.y);
  for (const u of [6, 13, 20]) for (const sd of [-1, 1]) brazier(b1.s0 + sd * (b1.hw + .6), b1.x0 - u, b1.y);
  // --- the barred door low in the west wall, torches either side
  { const s = -69, x = -20.4; dblock(s, x - .6, -1, 5, 6, 1.4, stoneLo, E_); portcullis(s, x + .2, 0, 3, 3.8, E_, 0); for (const sd of [-1, 1]) sconce(s + sd * 2.4, x + .4, 1.6, E_); }
  // --- the forge-fortress in the west wall: the forge gate glowing behind the forecourt, its halls stepping up to the furnace terrace
  facade(-26, -37, 8, [[10, 22, 10], [8, 18, 9], [7, 12, 8]], E_, { door: 2.6 });
  { const q = tw(-26, -31.3, 11); glow(-26, -31.2, 11, 0xff8a2a, 9, .7); K.BKT.fires.push([-26, -31.6, 8.4]); void q; }
  facade(10, -48, 24, [[9, 26, 10], [7, 16, 8]], E_, { door: 2.2 });
  // --- the smelters: huge iron bells with riveted bands, their mouths roaring with fire toward the terrace, molten gold spilling into a channel,
  //     tall chimneys pouring smoke
  const bellG = new THREE.LatheGeometry([[0, 0], [3.6, 0], [3.8, .5], [3.5, 1.4], [3, 2.8], [2.6, 4.2], [2.4, 5.6], [2, 6.8], [1.4, 7.6], [1, 8], [0, 8.1]].map(([r, y]) => new THREE.Vector2(r, y)), 20);
  for (const [s, x] of NG2.FURN) { const y = 24, q = tw(s, x, y - .2); part(bellG, ironM, scene, q.x, q.y, q.z);
    for (const [h, r] of [[.6, 3.85], [2.8, 3.08], [5.6, 2.48]]) { const t = part(new THREE.TorusGeometry(r, .16, 6, 28).rotateX(PI / 2), ironM, scene, q.x, q.y + h, q.z); void t; for (let k = 0; k < 14; k++) { const a = k / 14 * 2 * PI; part(GEO.sph, ironM, scene, q.x + Math.cos(a) * (r + .08), q.y + h, q.z + Math.sin(a) * (r + .08), .13, .13, .13); } }
    cyl(s, x, y + 7.8, .9, 1, 12, ironM, 12); cyl(s, x, y + 19.6, 1.2, 1.2, .5, ironM, 12); K.smokeCol(s, x, y + 20.5, 3.4, [0x3a3434, 0x5a4a44]);
    const ms = s, mx = x + 3.4; { const m = part(new THREE.CircleGeometry(1.5, 16), fireM, scene, ...tw(ms, mx - .05, y + 2.2).toArray()); m.lookAt(tw(ms, mx + 5, y + 2.2)); }
    glow(ms, mx + .3, y + 2.2, 0xffa040, 5, .9); glow(ms, mx + 1, y + 2, 0xff8a2a, 16, .35); K.BKT.fires.push([ms, mx + .2, y + 1.4]); P_.mouths.push([ms, mx + .4, y + 2.2]);
    fall(ms, mx + .3, y + .9, y + .05, [0, 1], .9, true);
    { const m = part(new THREE.PlaneGeometry(1.2, 9).rotateX(-PI / 2), goldM, scene, ...tw(ms, mx + 5, y + .07).toArray()); m.rotation.y = -E_; } }   /* (the channel the gold runs in) */
  // --- the watchtower on its pillar of rock by the terrace, a door and a balcony in the cliff above
  { const [s, x, r, top] = NG2.TOWER; pillar(s, x, NG2.FLOOR, 8, r + 1.2, { mass: true, perch: true }); roundTower(s, x, 8, top - 9, r, { roof: false, wins: 4 }); }
  { const [s, x] = [10, 19.6]; dblock(s, x, 24, 4.6, 6, 1.2, stoneLo, W_); carve(s, x - .7, 24, 3.4, 5.6, W_, { door: 1.2 }); for (const sd of [-1, 1]) sconce(s + sd * 2.6, x - 1, 25.4, W_); }
  // --- the side ways: the bracket platforms over the drop (a soft glow where you land), the fallen beam onto the watchtower's roof
  for (const [s, x, top] of [[-20, -5.5, -1.2], [-16.6, -3.5, -.8], [-13.2, -1.5, -.4]]) { dblock(s, x, top - .3, 2.2, .3, 2.2, woodM, N_); dblock(s, x, top - 1.6, .3, 1.3, 1.8, ironM, N_); B.push([s - 1.1, s + 1.1, x - 1.1, x + 1.1, top, 'wall', top - 1.6]); glow(s, x, top + .2, 0xffd890, 3, .35); }
  { dblock(-8, 10.3, 15.2, 3.8, .8, 1.2, woodD, N_); B.push([-8.6, -7.4, 8.4, 12.2, 16, 'wall', 15.2]); glow(NG2.TOWER[0], NG2.TOWER[1], NG2.TOWER[3] + .3, 0xffd890, 4, .35); }
  { const R_ = S.RIB.find(r => r.id === 'lowstair'), L_ = S.RIB.find(r => r.id === 'ledge2'); for (const [R, w] of [[R_, 2.8], [L_, 2.6]]) for (let i = 0; i + 1 < R.pts.length; i += 2) { const [s, x, y] = R.pts[i], n_ = R.pts[i + 1]; dblock(s, x, y - .1, w, .12, .5, woodM, Math.atan2(n_[1] - x, n_[0] - s)); } }
  // --- the falls down the gorge's walls into the mist; the high bridge far up the gorge (out of reach); outcrops low in the gorge
  for (const [s, x, d, w] of [[44, NG2.GORGE[0], [0, 1], 3.4], [-40, NG2.GORGE[1], [0, -1], 2.6], [70, NG2.GORGE[1], [0, -1], 3], [-84, NG2.GORGE[0], [0, 1], 2.4]]) fall(s, x, at(s, x - d[1] * 3) - .5, NG2.FLOOR + 2, d, w);
  K.wall(60, -14, 60, 14, NG2.FLOOR, 46 - NG2.FLOOR, 3.6, { ops: [[14, 10, 40, 'round']], solid: false, bands: [45.4], cap: true, keys: false });
  for (let k = 0, n = 0; k < 3000 && n < 18; k++) { const s = rand(-96, 96), x = rand(-10, 10), rr = rand(3, 6); if (!K.clearOf(s, x, rr + 3)) continue; n++; pillar(s, x, NG2.FLOOR, NG2.FLOOR + rand(8, 26), rr, { mass: true }); }
  // --- torches along every way, either side in turn, on the rock beside it, facing it
  for (const R_ of S.RIB) { if (R_.id === 'lowstair' || R_.id === 'ledge2') continue; const P = R_.pts; for (let i = 4, k = 0; i < P.length - 2; i += 16, k++) { const [s, x, y] = P[i], nb = P[i + 1], ds = nb[0] - s, dx = nb[1] - x, l = Math.hypot(ds, dx) || 1, sd = k % 2 ? 1 : -1, os = -dx / l * sd, ox = ds / l * sd, o = R_.hw + .5;
    sconce(s + os * o, x + ox * o, y + 1.2, Math.atan2(-ox, -os)); } }
  // --- a little moss by the falls
  for (let k = 0, n = 0; k < 2000 && n < 30; k++) { const s = rand(-90, 90), x = rand(-30, 30), g0 = at(s, x); if (g0 < NG2.FLOOR + 6 || K.onWay(s, x)) continue; n++; K.tuft(s, x, g0, rand(.4, .7)); }
}
// the furnaces' mouths throwing embers up in bursts
function ngrUpdate(dt) {
  for (const [s, x, y] of BK_PLACES.nogrod.mouths || []) if (Math.random() < dt * 14) { const p = tw(s + rand(-.8, .8), x, y + rand(-.4, .6)); fx.spawn(p.x, p.y, p.z, rand(-.8, .8), rand(2.4, 4.6), rand(-.8, .8), rand(1.2, 2.2), .16, .05, [1, .8, .35], [1, .4, .1], -.4, .25); }
}
