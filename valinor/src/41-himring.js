'use strict';
// =====================================================================
//  HIMRING, the ever-cold hill of Maedhros, as in Stefan's painting (concept/himring.jpg): a cobbled path winding up the steep scrubby hill through
//  grey-teal outcrops, in one S-bend to a rocky ledge, then on up to the gatehouse between its two square towers; into the bailey, a lawn with halls
//  round it; up a short curving ramp to the inner ward before the keep and its tall round tower. A crenellated curtain wall with square towers rings
//  the summit; beacon fires blaze on the round tower and three wall towers; the hill falls away in cliffs to the west over the endless plains, at
//  sunset. Built with the Beleriand kit (36-bel-kit.js); ?layout=arctic: the old one on UT2004's map
// =====================================================================
// (s: north, x: east, y: up, in metres.) HC: the hill's middle; TOP: the summit's height; RC: the curtain wall's middle, half depth and half width;
// GT: the gate's angle round it; KEEP: the round tower (s, x, radius, height); PLAIN: the plains' height, far below to the west and north
const HM = { HC: [14, 2], TOP: 34, RC: [16, 2, 36, 32], GT: 2.52, KEEP: [47, 2, 5, 40], PLAIN: -45 };
const hmSS = ngSS;
const hmRing = t => [HM.RC[0] + Math.cos(t) * HM.RC[2], HM.RC[1] + Math.sin(t) * HM.RC[3]];   // (a point on the curtain wall, at angle t)
BK_PLACES.himring = {
  C: 100, floor: HM.PLAIN, start: [-72, 54],
  pal: { stone: 0xfff0d4, stoneHi: 0xfff8e8, stoneLo: 0xc8b088, roof: 0x8a6040, pave: 0xd8c4a0, paveEdge: 0x8a9a5a, rock: 0x9aaa98, niche: 0x6a6050 },
  farTrees: 1200, treeLine: -20, dress: { clumps: 14, along: 30, woods: 30, tufts: 220, pine: .6 },
  walks: [
    { id: 'lower', hw: 2, edge: 'low', pts: [[-72, 54, 0], [-66, 46, 2.5], [-61, 37, 5.5], [-62, 28, 8.5], [-57, 21, 11], [-52, 16.5, 14], [-40, 17, 16]] },
    { id: 'upper', hw: 2, edge: 'low', pts: [[-36, 18, 16], [-30, 24, 18.5], [-24, 30, 22], [-18, 28, 25.5], [...hmRing(HM.GT), 29], [-6, 16, 30]] },
    { id: 'ramp', hw: 2.8, edge: 'cren', pts: [[0, 12, 30], [12, 20, 31.5], [20, 18, 33.5], [26, 12, 35.5], [30, 2, 36]] },
  ],
  courts: [
    { id: 'ledge', s: -36, x: 18, y: 16, a: 11, b: 11, p: 2, k: 'l', edge: 'low' },
    { id: 'bailey', s: 0, x: 12, y: 30, a: 13, b: 13, p: 2.2, k: 'l', edge: 'low' },
    { id: 'inner', s: 30, x: 2, y: 36, a: 12, b: 12, p: 2.4, edge: 'cren' },
  ],
  plazas: [[-36, 18, 16, 11, [-26, 26]], [0, 12, 30, 13, [10, 22]], [30, 2, 36, 12, [42, -6]]],
  way: [[-72, 54], [-66, 46], [-61, 37], [-62, 28], [-57, 21], [-52, 16.5], [-36, 18], [-30, 24], [-24, 30], [-18, 28], hmRing(HM.GT), [0, 12], [12, 20], [20, 18], [30, 2]],
  // the land: the hill, its summit broad and level for the fort, its south-east face falling gently to the start, its west and north in cliffs
  // down to the plains far below
  natural(s, x) {
    const n = Math.sin(s * .07) * Math.cos(x * .06) * .9 + Math.sin(s * .19 + x * .13) * .35, a = Math.atan2(x - HM.HC[1], s - HM.HC[0]), rH = Math.hypot(s - HM.HC[0], x - HM.HC[1]) * (1 + .06 * Math.sin(a * 3 + 1) + .04 * Math.sin(a * 7)) * (1 + 1.1 * Math.max(0, -Math.sin(a)) * Math.max(0, -Math.sin(a)));   /* (narrower to the west: it falls in cliffs that way) */
    const hill = HM.TOP * hmSS(98, 26, rH) + n * 1.4 * hmSS(26, 40, rH), base = lerp(HM.PLAIN, n * .6, hmSS(-30, 40, x - .3 * s)), y = Math.max(hill, base);
    return [y, rH < 30 ? "g" : "c", rH < 90];
  },
  // beyond the level: the plains of Lothlann and Ard-galen far below, hazy, out to ranges of mountains on the edge of the world
  far(s, x, d) {
    const n = Math.sin(s * .011 + 1.3) * Math.cos(x * .013 - .4) + .5 * Math.sin(s * .027 - x * .021 + 2) + .25 * Math.sin(s * .061 + x * .047), rg = 1 - Math.abs(Math.sin(s * .019 + Math.sin(x * .011) * 2)) * .5 - Math.abs(Math.sin(x * .023 + Math.sin(s * .017) * 2)) * .5;
    const rv = Math.min(Math.abs(Math.sin(s * .009 + Math.sin(x * .011) * 2.2)), Math.abs(Math.sin(x * .008 + Math.sin(s * .013) * 1.8))), river = rv < .025 && d < 320;   /* (rivers winding over the plains) */
    return [HM.PLAIN + n * 4 + 150 * hmSS(260, 640, d) * (.4 + .8 * rg) - (river ? 1.5 : 0), river ? [.5, .66, .74] : [.78, .68, .5]];
  },
  gcol(k) { return k === 'p' || k === 's' ? [1.1, 1.02, .88] : k === 'l' ? [.92, 1.02, .72] : k === 'c' ? [.6, .7, .64] : [.82, .9, .62]; },
  prep() { TX.hmCobble = TX.hmCobble || nkFlagTex('#cfc6b6', '#a89c8a', '#5e564c'); this.paveTex = TX.hmCobble; this.rockTex = TX.hdRock || TX.rock; },   // (big rounded cobbles; the grey-teal rock)
  build: hmBuild,
};
// the sunset light (the painting's): teal cloud breaking to gold and pink, the low sun warm from the west, teal in the shade, haze over the plains
if (bkOwn('himring')) { const c = BELV.find(c => c.loc === 'himring'); c.env = THEMES.bel_himring.env = { sky: [0x4a6a78, 0x8a8aa8, 0xf0a8a0, 0xf8c080], fog: [110, 560], fogC: 0xd0b4a8, amb: [0x9a98a4, .62], hemi: [0xf8e0d0, 0x3e5a5a, .6], sun: [0xffd0a0, 1.05], east: [0xf0a0a0, .3], cloud: 0xf8c8b0, bloom: .4, sunDir: [-70, 50, -40] }; }
function hmBuild(K) {
  const { at, wall, box, roundTower, clearOf, glow, merl, stone, stoneHi, dark, winLit } = K, PI = Math.PI;
  // a square tower, crenellated, with its windows; its foot down in the rock
  const sqTower = (s, x, y0, w, h) => { const top = y0 + h; box(s, x, y0 - 4, w, h + 4, w, stone); box(s, x, top - 1.1, w + .5, .45, w + .5, stoneHi); for (let k = 0; k < 4; k++) { const a = k * PI / 2, o = w / 2 + .05; for (const u of [-.3, 0, .3]) merl.push([s + Math.cos(a) * o - Math.sin(a) * u * w, x + Math.sin(a) * o + Math.cos(a) * u * w, top, a, .85]); box(s + Math.cos(a) * (o + .02), x + Math.sin(a) * (o + .02), top - 5, .8, 2, .3, k % 2 ? winLit : dark, a); } K.solidR(s, x, w / 2, y0, top); return top; };
  // the curtain wall round the summit, crenellated, square towers along it; the gatehouse where the path comes up: two square towers, a round-headed gate
  const top = HM.TOP + 7, gap = .22;   /* (gap: the gatehouse's half width round the ring, its towers clear of the way through) */ { const pts = []; for (let k = 0; k <= 26; k++) pts.push(hmRing(HM.GT + gap + k / 26 * (2 * PI - 2 * gap))); K.curtain(pts, top, 2.4);
    BK_PLACES.himring.wallTowers = []; for (let k = 3; k < 26; k += 4) { const [s, x] = pts[k], t = sqTower(s, x, at(s, x) - 2, 6, top + 5 - at(s, x)); BK_PLACES.himring.wallTowers.push([s, x, t]); } }
  { const [s0, x0] = hmRing(HM.GT - gap), [s1, x1] = hmRing(HM.GT + gap), len = Math.hypot(s1 - s0, x1 - x0), fy = Math.min(at(s0, x0), at(s1, x1)) - 3;
    wall(s0, x0, s1, x1, fy, top + 1 - fy, 4, { ops: [[len / 2, 2.4, 29 - fy + 5.5, 'round']], bands: [top - fy - 1.5], cren: 'both', keys: false });
    for (const [s, x] of [[s0, x0], [s1, x1]]) sqTower(s, x, fy, 7, top + 7 - fy); glow((s0 + s1) / 2, (x0 + x1) / 2, 31, 0xffd890, 6, .3); }
  // the keep: the tall round tower over the inner ward, halls round its foot
  { const [s, x, r, h] = HM.KEEP; roundTower(s, x, HM.TOP - 2, h, r, { roof: false, wins: 6 }); }
  // the beacons: fire baskets blazing on the round tower and on three wall towers, smoke pouring up and leaning on the wind, a warm glow on the stone
  const iron = lam(0x2a2626, { emissive: 0x0a0404 }), beacon = (s, x, y, big) => { const q = tw(s, x, y); part(new THREE.CylinderGeometry(big ? 1.6 : 1.1, big ? .9 : .6, 1, 10, 1, true), iron, scene, q.x, q.y + .5, q.z); K.BKT.fires.push([s, x, y + 1.2]); glow(s, x, y + 2, 0xffa040, big ? 10 : 7, .8); glow(s, x, y - 2, 0xffa040, big ? 16 : 11, .25); K.smokeCol(s, x, y + 3, big ? 4.5 : 3.2, [0x9a8c80, 0xc0ac98]); };
  { const [s, x, , h] = HM.KEEP; beacon(s, x, HM.TOP - 2 + h + .5, true); }
  const WT = BK_PLACES.himring.wallTowers; for (const k of [0, 2, 4]) if (WT[k]) beacon(WT[k][0], WT[k][1], WT[k][2] + .4, false);
  // the banners: long blue ones down the gatehouse towers' fronts, pennants flying from poles on the towers
  const blue = ps1(new THREE.MeshLambertMaterial({ color: 0x2a5a9a, emissive: 0x0a1a30, side: THREE.DoubleSide })), poleM = lam(0x4a3a2a);
  { const [s0, x0] = hmRing(HM.GT - .22), [s1, x1] = hmRing(HM.GT + .22); for (const [s, x] of [[s0, x0], [s1, x1]]) { const dS = -(HM.RC[0] - s), dX = -(HM.RC[1] - x), l = Math.hypot(dS, dX), q = tw(s + dS / l * 3.6, x + dX / l * 3.6, top - 2.5), q2 = tw(s + dS / l * 4.6, x + dX / l * 4.6, top - 2.5), m = part(new THREE.PlaneGeometry(2.2, 7), blue, scene, q.x, q.y, q.z); m.lookAt(q2); } }
  const pennant = (s, x, y) => { const q = tw(s, x, y); part(GEO.cyl, poleM, scene, q.x, q.y + 2.5, q.z, .12, 5, .12); const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(3.2, .45); sh.lineTo(2.4, .9); sh.lineTo(3.2, 1.35); sh.lineTo(0, 1.8); const p = part(new THREE.ShapeGeometry(sh), blue, scene, q.x, q.y + 3.2, q.z); p.rotation.y = 2.3; };
  for (let k = 1; k < WT.length; k += 2) pennant(WT[k][0], WT[k][1], WT[k][2] + .4); pennant(HM.KEEP[0] - 6, HM.KEEP[1] + 6, HM.TOP + 20);
  // the rock: grey-teal outcrops among the scrub on the slopes, sharper than Nargothrond's; the west cliffs in great masses down to the plains
  for (let k = 0, n = 0; k < 4000 && n < 70; k++) { const a = rand(-PI, PI), r = rand(30, 90), s = HM.HC[0] + Math.cos(a) * r, x = HM.HC[1] + Math.sin(a) * r, rr = rand(2.5, 6.5); if (!clearOf(s, x, rr + 2.5) || at(s, x) < HM.PLAIN + 4) continue; n++; const g0 = at(s, x); K.pillar(s, x, g0 - 3, g0 + rand(1.5, 6), rr); }
  for (let a = -PI * .95; a < -PI * .05; a += rand(.08, .13)) { const r = rand(36, 62), s = HM.HC[0] + Math.cos(a) * r, x = HM.HC[1] + Math.sin(a) * r, rr = rand(8, 13); if (!clearOf(s, x, rr)) continue; K.pillar(s, x, HM.PLAIN, at(s, x) + rand(-6, 2), rr, { mass: true, solid: false }); }
  // the scrub: low round bushes in olive clumps among the outcrops on the slopes (the painting has them); grass tufts in the bailey and on the ledges
  { const bush = []; for (let k = 0, n = 0; k < 6000 && n < 120; k++) { const a = rand(-PI, PI), r = rand(24, 92), s = HM.HC[0] + Math.cos(a) * r, x = HM.HC[1] + Math.sin(a) * r, g0 = at(s, x); if (!clearOf(s, x, 2) || g0 < HM.PLAIN + 3) continue; n++; for (let j = 0, m = 2 + (Math.random() * 4 | 0); j < m; j++) { const bs = s + rand(-2.2, 2.2), bx = x + rand(-2.2, 2.2); if (!clearOf(bs, bx, 1.2)) continue; const q = tw(bs, bx, at(bs, bx)); bush.push([q.x, q.y - .15, q.z, rand(.9, 1.8), [0xd8e0a0, 0xc8d088, 0xe8e8b0][j % 3]]); } } nkBushes(bush, { seed: 31, crown: { dark: 0x3a4a1e, mid: 0x5a6a2a, lit: 0x8a9a3a } }); }
  for (let k = 0, n = 0; k < 3000 && n < 90; k++) { const s = rand(-90, 50), x = rand(-40, 90), g0 = at(s, x); if (K.onWay(s, x) && (bkPad(K.S, s, x) || [])[1] !== 'l' || g0 < 0) continue; n++; K.tuft(s, x, g0); }
  // the halls round the bailey, brown roofs
  const prism = new THREE.Shape(); prism.moveTo(-.5, 0); prism.lineTo(.5, 0); prism.lineTo(0, .6); prism.lineTo(-.5, 0); const roofG = new THREE.ExtrudeGeometry(prism, { depth: 1, bevelEnabled: false }); roofG.translate(0, 0, -.5);
  const hall = (s, x, len, wd, h, a) => { if (!clearOf(s, x, Math.max(len, wd) / 2 + 1)) return; const y0 = at(s, x) - 2, H = h + 2, q = tw(s, x, 0); part(nkRBox(wd, H, len), stone, scene, q.x, y0 + H / 2, q.z).rotation.y = a; part(roofG, K.roofM, scene, q.x, y0 + H, q.z, wd + .8, wd * .8, len + .6).rotation.y = a; K.B.push([s - len / 2, s + len / 2, x - len / 2, x + len / 2, y0 + H, 'wall', y0]); };
  for (const [s, x, len, wd, h, a] of [[-8, -10, 12, 7, 7, .4], [14, -14, 14, 7, 8, -.2], [32, -18, 10, 6, 7, .9], [44, 18, 10, 7, 8, -.6], [-14, 30, 9, 6, 6, 1.2], [38, -6, 8, 6, 9, .2]]) hall(s, x, len, wd, h, a);
}
