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
  farTrees: 1200, treeLine: -20,
  walks: [
    { id: 'lower', hw: 2, edge: 'low', pts: [[-72, 54, 0], [-66, 46, 2.5], [-61, 37, 5.5], [-62, 28, 8.5], [-57, 21, 11], [-52, 16.5, 14], [-40, 17, 16]] },
    { id: 'upper', hw: 2, edge: 'low', pts: [[-36, 18, 16], [-30, 24, 18.5], [-24, 30, 22], [-18, 28, 25.5], [...hmRing(HM.GT), 29], [-6, 16, 30]] },
    { id: 'ramp', hw: 2.8, edge: 'cren', pts: [[0, 12, 30], [12, 20, 31.5], [20, 18, 33.5], [26, 12, 35.5], [30, 2, 36]] },
  ],
  courts: [
    { id: 'ledge', s: -36, x: 18, y: 16, a: 11, b: 11, p: 2, edge: 'low' },
    { id: 'bailey', s: 0, x: 12, y: 30, a: 13, b: 13, p: 2.2, k: 'l', edge: 'low' },
    { id: 'inner', s: 30, x: 2, y: 36, a: 12, b: 12, p: 2.4, edge: 'cren' },
  ],
  plazas: [[-36, 18, 16, 11, [-26, 26]], [0, 12, 30, 13, [10, 22]], [30, 2, 36, 12, [42, -6]]],
  way: [[-72, 54], [-66, 46], [-61, 37], [-62, 28], [-57, 21], [-52, 16.5], [-36, 18], [-30, 24], [-24, 30], [-18, 28], hmRing(HM.GT), [0, 12], [12, 20], [20, 18], [30, 2]],
  // the land: the hill, its summit broad and level for the fort, its south-east face falling gently to the start, its west and north in cliffs
  // down to the plains far below
  natural(s, x) {
    const n = Math.sin(s * .07) * Math.cos(x * .06) * .9 + Math.sin(s * .19 + x * .13) * .35, a = Math.atan2(x - HM.HC[1], s - HM.HC[0]), rH = Math.hypot(s - HM.HC[0], x - HM.HC[1]) * (1 + .06 * Math.sin(a * 3 + 1) + .04 * Math.sin(a * 7));
    const hill = HM.TOP * hmSS(98, 26, rH) + n * 1.4 * hmSS(26, 40, rH), base = lerp(HM.PLAIN, n * .6, hmSS(-30, 40, x - .3 * s)), y = Math.max(hill, base);
    return [y, rH < 30 ? "g" : "c", rH < 90];
  },
  // beyond the level: the plains of Lothlann and Ard-galen far below, hazy, out to ranges of mountains on the edge of the world
  far(s, x, d) {
    const n = Math.sin(s * .011 + 1.3) * Math.cos(x * .013 - .4) + .5 * Math.sin(s * .027 - x * .021 + 2) + .25 * Math.sin(s * .061 + x * .047), rg = 1 - Math.abs(Math.sin(s * .019 + Math.sin(x * .011) * 2)) * .5 - Math.abs(Math.sin(x * .023 + Math.sin(s * .017) * 2)) * .5;
    return [HM.PLAIN + n * 4 + 150 * hmSS(260, 640, d) * (.4 + .8 * rg), [.78, .68, .5]];
  },
  gcol(k) { return k === 'p' || k === 's' ? [1.1, 1.02, .88] : k === 'l' ? [.92, 1.02, .72] : k === 'c' ? [.6, .7, .64] : [.82, .9, .62]; },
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
  // the halls round the bailey, brown roofs
  const prism = new THREE.Shape(); prism.moveTo(-.5, 0); prism.lineTo(.5, 0); prism.lineTo(0, .6); prism.lineTo(-.5, 0); const roofG = new THREE.ExtrudeGeometry(prism, { depth: 1, bevelEnabled: false }); roofG.translate(0, 0, -.5);
  const hall = (s, x, len, wd, h, a) => { if (!clearOf(s, x, Math.max(len, wd) / 2 + 1)) return; const y0 = at(s, x) - 2, H = h + 2, q = tw(s, x, 0); part(nkRBox(wd, H, len), stone, scene, q.x, y0 + H / 2, q.z).rotation.y = a; part(roofG, K.roofM, scene, q.x, y0 + H, q.z, wd + .8, wd * .8, len + .6).rotation.y = a; K.B.push([s - len / 2, s + len / 2, x - len / 2, x + len / 2, y0 + H, 'wall', y0]); };
  for (const [s, x, len, wd, h, a] of [[-8, -10, 12, 7, 7, .4], [14, -14, 14, 7, 8, -.2], [32, -18, 10, 6, 7, .9], [44, 18, 10, 7, 8, -.6], [-14, 30, 9, 6, 6, 1.2], [38, -6, 8, 6, 9, .2]]) hall(s, x, len, wd, h, a);
}
