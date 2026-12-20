'use strict';
// =====================================================================
//  GONDOLIN, the hidden city of Turgon, at peace: a place to explore, after Stefan's paintings (concept/gondolin-*.jpeg). In by the hidden way, a run of
//  caves under the Encircling Mountains; out into the ravine of Orfalch Echor and up through the Seven Gates to the lookout, where the city is first
//  seen; down to the green plain of Tumladen; up the long causeway on its arches, over the moat, in at the great gate; through the House of the
//  Fountain and the House of the Harp to the Harp court; up the grand stair to the King's Square, and in at the King's hall under the tower.
//  Built with the Beleriand kit (36-bel-kit.js) and the white city kit (50-white-city.js). This file: its ways, its land and its pictures; the caves:
//  51-gondolin-caves.js; the city itself: 52-gondolin-city.js.
//  ?layout=fall: the old one, its Fall with Gothmog (25-gondolin.js)
// =====================================================================
// (s: north, x: east, y: up, in metres; the plain's middle is 0, 0.) The numbers to tune:
//   HC: the city's middle; PLAIN: the plain's radius, the mountains beyond it; WATER, BED: the moat's water and its bed; HILL: the radius round HC of the
//   hill's flat top and of its foot in the moat; MOAT: the moat's outer bank; Y: the height inside the gate; WALL: the city wall's radius, thickness and
//   height; GATES: where the Seven Gates stand (s); CAUSE: the causeway from s to s, its half width, flights, landings' length; POOL: the round pool on
//   the plain (s, x, radius); HALL: the King's hall (s from, s to, x from, x to, floor, walls' height); TOWER: the King's tower (s, x, its storeys
//   [radius, top height]); FOUNT: the King's Square's fountain (s, x); TREES: Glingal and Belthil (s, x)
const GC = { HC: [48, 0], PLAIN: 265, WATER: -1.5, BED: -4.5, HILL: [119, 134], MOAT: 151, Y: 28, WALL: [114, 4, 9], GATES: [-330, -323, -316, -309, -302, -295, -288],
  CAUSE: [-205, -66, 4, 6, 6], POOL: [-150, 75, 22], HALL: [114, 150, 1, 29, 56, 17], TOWER: [144, 15, [[10, 94], [8.4, 122], [7, 138]]], FOUNT: [86, 15], TREES: [[86, -4], [86, 34]] };
const gcSS = ngSS;
// the caves: each chamber's and tunnel's open half width past its path, and how high its roof arches. Of those with no roof (the ravine, its foot) it's null
const GC_CUT = { in: [2, 11], t1: [1.4, 8], t2: [1.6, 8], grotto: [4, 17], t3: [1.4, 8], t4: [1, 7.4], shaft: [3, 21], t5: [1.4, 8], hall: [3, 13], t6: [1.4, 8.5], ravine: [3, null] };
const GC_CHASM = [-316, -193, 23, 7.6, -8, 27];   // (the chasm the plank bridge crosses: its middle, half its length and width, its bed and its roof)
const gcWob = a => 1.8 * Math.sin(a * 5 + 1) + 1.1 * Math.sin(a * 11 + 2) + .6 * Math.sin(a * 23);   // (the hill's edge, wandering)
const gcN = (s, x) => Math.sin(s * .041 + .7) * Math.cos(x * .037) * .7 + Math.sin(s * .093 + x * .071) * .3;   // (the plain's gentle swell)
const gcCR = (s, x) => Math.hypot(s - GC.HC[0], x - GC.HC[1]);
// the causeway's height, 0 to 1 along it: flights of steps with level landings between
const gcCause = (() => { const [s0, s1, , n, land] = GC.CAUSE, L = s1 - s0, fl = (L - (n - 1) * land - 4) / n; return u => { let d = u * L - 2; for (let k = 0; k < n; k++) { if (d <= 0) return k * GC.Y / n; if (d < fl) return (k + d / fl) * GC.Y / n; d -= fl; if (d < land) return (k + 1) * GC.Y / n; d -= land; } return GC.Y; }; })();
// the ways in by height: the stair's two flights, each two lanes with the cascade's channel between them
const GC_STAIR = [[[29.5, 1.8], [50.5, 6.2], 33, 43.3], [[52.5, 6.8], [70, 13.4], 43.3, 52]];
const gcLane = ([a, b, y0, y1], sd, id) => { const ds = b[0] - a[0], dx = b[1] - a[1], l = Math.hypot(ds, dx), o = 4.7 * sd; return { id, hw: 3.2, edge: 'bal', pts: [[a[0] - dx / l * o, a[1] + ds / l * o, y0], [b[0] - dx / l * o, b[1] + ds / l * o, y1]] }; };
// the canals, running out from the courts and the King's rock to the wall (and over the cliff): [s, x] each, the water's height worked out from the land's
// (gcCanals: [s, x, level]); CAN: half the channel's width, how far its water lies under the streets
const GC_CANAL = [[[-43.5, -18.5], [-47, -30], [-50, -40], [-53.5, -51]], [[-43.5, 18.5], [-47, 30], [-50, 40], [-53.5, 51]], [[21, -18], [24, -30], [22, -52], [15, -78], [8, -105]], [[21, 18], [26, 30], [30, 46], [32, 64], [27, 84], [18, 107]],
  [[66, -22], [66, -44], [68, -78], [64, -111]], [[58, 52], [62, 70], [64, 92], [60, 112]], [[104, -24], [112, -46], [122, -66], [130, -78]], [[112, 52], [120, 66], [128, 79]]], GC_CAN = [1.7, 1.15];
function gcCanals(S) { if (S.CAN) return S.CAN; S.CAN = []; const out = GC_CANAL.map(P_ => { const c = new THREE.CatmullRomCurve3(P_.map(([s, x]) => new V3(s, 0, x))), n = Math.ceil(c.getLength() / 1.2), pts = []; let lv = 1e9; for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n); lv = Math.min(lv, gcCity(S, p.x, p.z)[0] - GC_CAN[1]); pts.push([p.x, p.z, Math.max(lv, GC.Y - GC_CAN[1])]); } return pts; }); return S.CAN = out; }
// how far (s, x) is from the nearest canal's middle, and the water's height there
function gcCanalAt(S, s, x) { let d = 99, y = 0; for (const P_ of gcCanals(S)) for (let i = 0; i + 1 < P_.length; i++) { const A = P_[i], Bq = P_[i + 1]; if (Math.abs(A[0] - s) > 9 || Math.abs(A[1] - x) > 9) continue; const ds = Bq[0] - A[0], dx = Bq[1] - A[1], k = clamp(((s - A[0]) * ds + (x - A[1]) * dx) / (ds * ds + dx * dx), 0, 1), e = Math.hypot(s - A[0] - ds * k, x - A[1] - dx * k); if (e < d) { d = e; y = lerp(A[2], Bq[2], k); } } return [d, y]; }
// the radial streets through the rest of the city (by their heading from its middle), and its gardens: more than 0 where one is
const GC_RAD = [-1.95, 1.95, -1.32, 1.32, -.62, .72], gcGard = (s, x) => Math.sin(s * .13 + 2) * Math.sin(x * .12 + 1) + .45 * Math.sin(s * .07 - x * .09) - .6;
const gcRadD = (s, x) => { const r = gcCR(s, x), a = Math.atan2(x - GC.HC[1], s - GC.HC[0]); let d = 99; for (const b of GC_RAD) { const e = angDiff(a, b); if (Math.abs(e) < 1 && r > 52) d = Math.min(d, Math.abs(Math.sin(e)) * r); } return d; };
const GC_TERR = [[25.5, 0, [35, 40.4]], [34.5, 0, [40.2, 45.6]], [43.5, 0, [45.4, 50.6]]];   // (the terraces: each front's distance from the Harp court's middle, [the ground before it, its top])
const GC_UP = new Set(['upA-1', 'upA1', 'upB-1', 'upB1', 'landing', 'square', 'hallst']);   // (the raised ways: on their own walls over the streets)
BK_PLACES.gondolin = {
  C: 360, floor: GC.BED, start: [-315, -254], startH: 1.7, peaceful: true, chunks: 72, tile: 24, bakeChunk: 90, padBox: [[28, 72, -4, 20], [-180, -120, 45, 105]],
  pal: { stone: 0xdcd8ce, stoneHi: 0xe6e0d2, stoneLo: 0xc0c6c8, roof: 0xe8c878, pave: 0xdcd0b8, paveEdge: 0xe0b050, rock: 0xf4e6d0, niche: 0xb8bcc0 },
  water: { y: GC.WATER, shal: 0x7fd3d8, deep: 0x3296a6, fres: .34 }, ivy: false, wallMoss: false, lampGlow: .3, snowY: 168, camGap: 1.1, farTrees: 2600, treeLine: 60,
  walks: [
    // under the mountains, as Moria's mines: from the old workings to the plank bridge over the chasm, and on to the crystal cavern; by the rails (or
    // round by the narrow side tunnel) to the cart shaft, and by the last hall out to the ravine, and up it
    { id: 't1', hw: 2.8, edge: false, pave: false, pts: [[-314, -246, 12], [-324, -232, 12.2], [-326, -219, 12.6], [-320, -208, 13], [-316, -201, 13]] },
    { id: 't2', hw: 2.8, edge: false, pave: false, pts: [[-316, -185, 13], [-315, -178, 13], [-310, -168, 13], [-306, -158, 13]] },
    { id: 't3', hw: 2.8, edge: false, pave: false, pts: [[-310, -146, 13], [-323, -134, 12.6], [-333, -121, 11], [-337, -107, 9.4], [-330, -90, 9]] },
    { id: 't4', hw: 1.9, edge: false, pave: false, pts: [[-300, -145, 13], [-294, -126, 14.8], [-295, -110, 14], [-303, -97, 11], [-320, -87, 9]] },
    { id: 't5', hw: 2.8, edge: false, pave: false, pts: [[-330, -80, 9], [-339, -63, 8.4], [-343, -49, 7.2], [-329, -35, 6]] },
    { id: 't6', hw: 2.8, edge: false, pave: false, pts: [[-329, -30, 6], [-339, -18, 5.2], [-339, -6, 4.2], [-333.5, 0, 4]] },
    { id: 'ravine', hw: 4.6, edge: false, pave: true, pts: [[-334, 0, 4], ...GC.GATES.flatMap((s, k) => [[s - 1.6, gcRavX(s - 1.6), 4 + k * 2], [s + 1.6, gcRavX(s + 1.6), 4 + k * 2]]), [-281, 0, 16]] },
    // down the mountain's foot in an S to the plain, and out over it to the causeway; the paths to the round pool, and on under the causeway's arches
    { id: 'road', hw: 3, edge: 'low', pts: [[-276, 5, 16], [-266, 22, 14.3], [-253, 36, 11], [-240, 34, 8.7], [-230, 20, 5.7], [-219, 7, 2.7], [-205.5, 0, 0]] },
    { id: 'poolA', hw: 1.8, edge: false, pts: [[-216, 4, .3], [-203, 20, .2], [-187, 42, .2], [-168, 58, .2]] },
    { id: 'poolB', hw: 1.8, edge: false, pts: [[-141, 52, .2], [-137, 34, .2], [-135.5, 16, .1], [-135.5, 2, .1], [-135.5, -13, .1], [-138, -32, .2]] },
    // the city: the main street, the curved lanes either side of it through the House of the Fountain and the House of the Harp, the street to the
    // House of the Golden Flower; the grand stair's lanes; the stair to the hall
    { id: 'gatest', hw: 5, pts: [[-55, 0, 28], [-52, 0, 28], [-49, 0, 28]] },
    { id: 'main', hw: 5, pts: [[-24, 0, 28], [-13, 1.6, 29.5], [-2, -1.6, 31.4], [9.5, 0, 33]] },
    { id: 'crossW', hw: 2.2, pts: [[-8, -3, 30.4], [-10, -19, 30.2], [-11, -36, 30]] },
    { id: 'crossE', hw: 2.2, pts: [[-5, 3, 30.9], [-3, 19, 30.8], [-6, 36, 30.5]] },
    { id: 'laneW', hw: 2.6, pts: [[-36, -15, 28], [-27, -28, 28.4], [-12, -37, 29.9], [4, -33, 31.6], [13, -22, 32.7], [17, -9, 33]] },
    { id: 'laneE', hw: 2.6, pts: [[-36, 15, 28], [-25, 29, 28.6], [-10, 37, 30.1], [4, 33, 31.6], [13, 22, 32.7], [17, 9, 33]] },
    { id: 'loopW', hw: 2.4, pts: [[-59, -9, 28], [-53, -25, 28], [-42, -35, 28], [-28, -27, 28.4]] },
    { id: 'loopE', hw: 2.4, pts: [[-59, 9, 28], [-52, 26, 28], [-40, 36, 28.1], [-26, 28, 28.5]] },
    { id: 'flowerst', hw: 3, pts: [[3, 37, 31.5], [6, 45, 31.8], [10, 53, 32]] },
    gcLane(GC_STAIR[0], -1, 'upA-1'), gcLane(GC_STAIR[0], 1, 'upA1'), gcLane(GC_STAIR[1], -1, 'upB-1'), gcLane(GC_STAIR[1], 1, 'upB1'),
    { id: 'hallst', hw: 6, edge: 'bal', pts: [[104.5, 15, 52], [111, 15, 56], [115, 15, 56]] },
  ],
  courts: [
    { id: 'in', s: -314, x: -252, y: 12, a: 9, b: 9, p: 2, edge: false, pave: false },
    { id: 'grotto', s: -307, x: -152, y: 13, a: 13, b: 14, p: 2, edge: false, pave: false },
    { id: 'shaft', s: -326, x: -84, y: 9, a: 11, b: 11, p: 2, edge: false, pave: false },
    { id: 'hall', s: -326, x: -32, y: 6, a: 9, b: 9, p: 2, edge: false, pave: false },
    { id: 'lookout', s: -277, x: 0, y: 16, a: 10, b: 12, p: 2, edge: 'bal' },
    { id: 'gate', s: -59, x: 0, y: 28, a: 8, b: 11, p: 2.4 },
    { id: 'fountain', s: -37, x: 0, y: 28, a: 14, b: 18, p: 2 },
    { id: 'harp', s: 21, x: 0, y: 33, a: 15, b: 16, p: 2 },
    { id: 'landing', s: 51.5, x: 6.5, y: 43.3, a: 3.6, b: 10.5, p: 2, edge: 'bal' },
    { id: 'square', s: 86, x: 15, y: 52, a: 20, b: 28, p: 2, edge: 'bal' },
    { id: 'flower', s: 10, x: 62, y: 32, a: 12, b: 14, p: 2 },
  ],
  bridges: [{ s0: GC.CAUSE[0], x0: 0, s1: GC.CAUSE[1], x1: 0, y: 0, hw: GC.CAUSE[2], yAt: gcCause, ia: 'the plain', ib: 'the gate' },
    { s0: GC_CHASM[0], x0: -201, s1: GC_CHASM[0], x1: -185, y: 13, hw: 1.8, ia: 'the workings', ib: 'the crystal cavern' }],
  checkpoints: [[-307, -152, 13, 9], [-326, -84, 9, 8], [-277, 0, 16, 9], [-59, 0, 28, 7], [21, -7, 33, 9], [75, 15, 52, 12]],
  goal: [111.8, 15, 56, 2.6],
  way: [[-315, -254], [-314, -246], [-324, -232], [-326, -219], [-320, -208], [-316, -201], [-316, -185], [-315, -178], [-310, -168], [-306, -158], [-309, -152], [-310, -146], [-323, -134], [-333, -121], [-337, -107], [-330, -90], [-329, -84], [-330, -80], [-339, -63], [-343, -49], [-329, -35], [-329, -30], [-339, -18], [-339, -6], [-333.5, 0], [-281, 0], [-275, 6], [-266, 22], [-253, 36], [-240, 34], [-230, 20], [-219, 7], [-206, 0], [-205, 0], [-66, 0], [-59, 0], [-49, 0], [-43, -7], [-36, -8], [-28, -5], [-23, 0], [9.5, 0],
    [15, -6], [22, -6.2], [27, -4.4], [34, -2], [48.5, 1.1], [52, 1.6], [56, 3], [68, 7.6], [75, 7.5], [86, 6], [98, 10], [104.5, 15], [111.8, 15]],
  // rewards off the main way: in the caves' side tunnel, under the causeway's arches, in the side lanes, at the Golden Flower's far end
  crates: [['su', -294, -117], ['su', -299, -142.5], ['su', -138, -31], ['su', -53, -25], ['su', -40, 35], ['su', -13, -37], ['su', 10, 73]],
  // out of the place (and put back): in the moat or the round pool, or off the streets among the houses
  keep(s, x, y) { if (y < GC.WATER - .4 && (Math.max(Math.abs(s), Math.abs(x)) < 260 || s < -285 && x < -180)) return true; if (gcCR(s, x) > GC.WALL[0] + 6 || y < 20 || !P.ground) return false;
    for (const [a, b] of [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]]) { const q = bkPad(this, s + a, x + b); if (q && q[1] !== 'c' && y > q[0] - 1.5 || bkOnBridge(this, s + a, x + b)) return false; } return true; },
  // the ground laid exactly, besides: the round pool's rim, and the channel down the middle of the grand stair (for the water to come)
  pad(s, x) { const r = Math.hypot(s - GC.POOL[0], x - GC.POOL[1]); if (r > GC.POOL[2] && r < GC.POOL[2] + 5) return [.2, 'p', 'pool'];
    for (const [a, b] of GC_STAIR) if (ngSeg(s, x, a, b) < 1.6) { const R_ = this.RIB.find(R => R.id === (a[0] < 40 ? 'upA1' : 'upB1')), q = ngOnRib(R_, s, x); if (q[2] > .3 && q[2] < R_.len - .3) return [q[1] - 1.9, 'c', 'chan']; } return null; },
  roofAt(s, x) { if (s > -284 || x > -12) return 1e9; const [d, , t] = gcCut(this, s, x, true); return t === null || d > -.8 ? -1e9 : t; },   // (for the camera: nowhere within a step of the caves' walls)
  coarse(s, x) { return Math.hypot(s, x) > GC.PLAIN + 45 && !(s < -225 && x < 40) ; },
  natural: gcNatural,
  far(s, x, d) { const a = Math.atan2(x, s), r = Math.hypot(s, x), rg = 1 - Math.abs(Math.sin(s * .0102 + Math.sin(x * .0081) * 1.7 + 1)) * .5 - Math.abs(Math.sin(x * .0118 + Math.sin(s * .0093) * 1.9)) * .5, y = 62 + 175 * gcSS(0, 280, d) * (.2 + 1.15 * rg) + 22 * Math.sin(s * .031 + a) * Math.cos(x * .027) + 9 * Math.sin(s * .083) * Math.sin(x * .071);
    return [y, y < 95 ? [.66, .82, .48] : [1.02, .86, .7]]; },
  // (the ground's colours; all three near 2: bare pale stone, for the city and under the steps; red alone near 2: rock underfoot, for the caves: see gcGround)
  gcolAt(k, sl, y, s, x) { if (s < -284) { if (k !== 'm') return [1.9, .95, x < -14 ? .7 : .9]; } else if (k === 'p' || k === 's' || gcCR(s, x) < GC.WALL[0] + 2) return k === 'g' && gcGard(s, x) > 0 && gcRadD(s, x) > 3.4 ? [.86, 1.16, .62] : [2, 1.94, 1.8];
    if (k === 'w') return [.62, .9, .88]; if (k === 'c') return [1.02, .93, .8];
    const v = .5 + .5 * Math.sin(s * .023 + Math.sin(x * .031) * 2); return sl > 1 ? (y > 12 ? [.96, .84, .74] : [1.02, .95, .86]) : y > 26 ? [.66, .86, .46] : [1.06 + .18 * v, 1.38 + .14 * v, .66 + .08 * v]; },
  groundMat: t => gcGround(t),
  prep() { gcTextures(); this.groundTex = TX.meadow; this.paveTex = TX.gcPave; this.paveRings = true; this.stoneTex = TX.gcStone; },
  build: K => gcBuild(K),
  update(dt, Z) { gcUpdate.call(this, dt, Z); },
};
// (the Fall's waves and champion stay in BELV for ?layout=fall; a peaceful place never reads them. Its light and titles are there too, behind GD_FALL)
function gcRavX(s) { return 1.8 * Math.sin((s + 334) * .085) * gcSS(-334, -326, s) * gcSS(-281, -292, s); }   // (the ravine's wandering)
// how far (s, x) is outside the caves and the ravine (less than 0 inside), and the floor's height there; with roof: the roof's height over it, or null
function gcCut(S, s, x, roof) {
  let d = 99, f = 0, top = -1e9; if (s > -280) return [d, f, null];
  const n = .5 * Math.sin(s * .5 + x * .3) + .35 * Math.sin(x * .9 - s * .4), one = (id, e, hw, y) => { const [m, H] = GC_CUT[id]; if (e < d) { d = e; f = y; } if (roof && H) { const u = (e + m + hw) / (hw + m + 2.4); if (u < 1.6) top = Math.max(top, y + H * Math.sqrt(Math.max(0, 1 - Math.pow(Math.min(1, u), 5))) + n * .5); } };
  for (const R_ of S.RIB) { const c = GC_CUT[R_.id]; if (!c) continue; const b = R_.box; if (s < b[0] - 12 || s > b[1] + 12 || x < b[2] - 12 || x > b[3] + 12) continue; const q = ngOnRib(R_, s, x); one(R_.id, q[0] - R_.hw - c[0] - n * .5, R_.hw, q[1]); }
  for (const c of S.courts) { const g = GC_CUT[c.id]; if (!g || Math.abs(s - c.s) > c.a + 20 || Math.abs(x - c.x) > c.b + 20) continue; const r = bkOvalR(c, s, x), m = (c.a + c.b) / 2; one(c.id, (r - 1) * m - g[0] - n * .9, m, c.y); }
  { const [cs, cx, a, b, bed, rf] = GC_CHASM, e = (Math.hypot((s - cs) / a, (x - cx) / b) - 1) * b - n * .7; if (e < 3 && Math.abs(x - cx) < b - .2) { if (e < d || e < 0) { d = e; f = bed; } } if (roof && e < 2.6) top = Math.max(top, rf * Math.sqrt(Math.max(0, 1 - Math.pow(clamp((e + b) / (b + 2.8), 0, 1), 5))) + n * .5); }
  return [d, f, top > -1e8 ? top : null];
}
// the land: [height, kind, falls away from the ways]
function gcNatural(s, x) {
  const n = gcN(s, x), rp = Math.hypot(s, x), rc = gcCR(s, x), ac = Math.atan2(x - GC.HC[1], s - GC.HC[0]), w = gcWob(ac);
  // Amon Gwareth: the city on its flat top, the cliff, the moat round its foot and the bank beyond
  if (rc < GC.HILL[0] + w) return rc < GC.WALL[0] + 2 ? (gcCanals(this), gcCity(this, s, x)) : [GC.Y, 'g', false];
  const nf = 1 - gcSS(.03, .085, gcFallD(this, ac));   /* (where a fall comes down, the cliff drops sheer) */ if (nf > 0 && rc < GC.HILL[1] + w && rc > GC.HILL[0] - 1) { const t = (rc - GC.HILL[0] - .6) / lerp(GC.HILL[1] - GC.HILL[0], 2.4, nf); if (rc > GC.HILL[0] + .4) return [lerp(GC.Y - 2, GC.BED, gcSS(0, 1, t)), 'c', false]; }
  if (rc < GC.HILL[1] + w) { const t = (rc - GC.HILL[0] - w) / (GC.HILL[1] - GC.HILL[0]); return [lerp(GC.Y, GC.BED, Math.pow(gcSS(0, 1, t), .8)), 'c', false]; }
  const mo = GC.MOAT + gcWob(ac * 1.3 + 2) * 1.4; let y = n, k = 'g';
  if (rc < mo + 12) { const bank = gcSS(mo - 4, mo + 1.5, rc); y = lerp(GC.BED, Math.max(-.2, n), bank); if (bank < .6) return [y, 'w', false]; }
  // the round pool's bowl
  const pr = Math.hypot(s - GC.POOL[0], x - GC.POOL[1]); if (pr < GC.POOL[2]) return [lerp(-6.5, -2.6, gcSS(GC.POOL[2] - 8, GC.POOL[2], pr)), 'w', false]; y = lerp(.12, y, gcSS(26, 40, pr));
  // the Encircling Mountains: green at their feet, then steep to jagged heights
  const a = Math.atan2(x, s); let mt = 0;
  if (rp > GC.PLAIN - 8) { const e = rp - GC.PLAIN + 7 * Math.sin(a * 7 + 1) + 4 * Math.sin(a * 17), big = .5 + .5 * Math.sin(a * 3 + 1.2 + .8 * Math.sin(a * 5)), w2 = a * 6.3 + 1.6 * Math.sin(a * 2.7 + 1) + Math.sin(rp * .024) * .6, rg = 1 - .6 * Math.abs(Math.sin(w2)) - .3 * Math.abs(Math.sin(w2 * 2.3 + rp * .03 + 1)) - .1 * Math.abs(Math.sin(a * 41 + rp * .05)); mt = 16 * gcSS(0, 30, e) + (34 + 40 * big + (44 + 46 * big) * rg) * Math.pow(gcSS(10, 92, e), 1.15) + (rg * 8 + 4 * Math.sin(s * .13 + 1) * Math.cos(x * .11) + 2 * Math.sin(s * .29) * Math.sin(x * .27)) * gcSS(8, 34, e); y += mt; if (mt > 9) k = 'm'; }
  // the caves and the ravine cut into them
  if (s < -280) { const [d, f] = gcCut(this, s, x), out = gcSS(-284, -296, s) ; if (d < 5 && (s < -292 || x < -30)) { const over = Math.max(y, lerp(y, f + 44 + 10 * Math.sin(s * .13) + 5 * Math.sin(s * .31 + x * .1), x < -30 ? 1 : out)); return d < .4 ? [f - .02 + (f > 0 ? .05 : .7) * Math.sin(s * 1.7 + x * .6) * Math.cos(x * 1.9 - s * .4), 'l', false] : [lerp(f, over, gcSS(.3, 4.4, d)), 'c', false]; } if (d < 24 && (s < -292 || x < -30)) { y = Math.max(y, lerp(f + 44, y, gcSS(6, 24, d))); return [y, 'm', false]; } }
  // the road down the mountain's foot and the lookout bring the land up to them in a grassy slope
  if (s < -206 && s > -300 && Math.abs(x) < 80) { const R_ = this.RIB.find(R => R.id === 'road'), q = ngOnRib(R_, s, x), lk = this.courts.find(c => c.id === 'lookout'), dl = (bkOvalR(lk, s, x) - 1) * 11;
    y = Math.max(y, q[1] - .35 - Math.max(0, q[0] - R_.hw - 1.5) * .6, lk.y - .9 - Math.max(0, dl - 1) * .75); if (q[0] < R_.hw + 2.5) y = Math.min(y, q[1] - .1); if (dl < 2.5 && s > -286) y = Math.min(y, lk.y - .9); }
  return [y, k, false];
}
// the ground inside the wall: rising from the gate to the north, level with each street beside it; the rock of the King's Square standing over it all
function gcCity(S, s, x) {
  let d1 = 99, y1 = 0, d2 = 99, y2 = 0; const near = (id, d, y) => { if (GC_UP.has(id)) { if (d < d2) { d2 = d; y2 = y; } } else if (d < d1) { d1 = d; y1 = y; } };
  for (const R_ of S.RIB) { const b = R_.box; if (b[1] < -70 || s < b[0] - 24 || s > b[1] + 24 || x < b[2] - 24 || x > b[3] + 24) continue; const q = ngOnRib(R_, s, x); near(R_.id, Math.max(0, q[0] - R_.hw), q[1]); }
  for (const c of S.courts) if (c.s > -70) near(c.id, Math.max(0, (bkOvalR(c, s, x) - 1) * (c.a + c.b) / 2), c.y);
  const H = GC.HALL, dh = Math.hypot(Math.max(H[0] - 3 - s, 0, s - H[1] - 6), Math.max(H[2] - 8 - x, 0, x - H[3] - 8)); if (dh < d2 + 3) { d2 = Math.min(d2, dh); y2 = Math.max(y2, 56); }
  const base = GC.Y + 30 * gcSS(-24, 88, s) * gcSS(112, 88, gcCR(s, x)); let y = base; if (d2 < 40) y = Math.max(y, y2 - 5.5 - d2 * .72); if (d2 < 12) y = Math.min(y, y2 - 4 + Math.max(0, d2 - 1.5) * .9);
  if (d1 < 16) y = lerp(y1 - .05, y, gcSS(3.5, 16, d1) * (d2 < 4 ? gcSS(0, 3, d1) : 1)); y = Math.min(y, GC.Y + Math.max(0, 110.5 - gcCR(s, x)) * 2.2);
  // the slope either side of the grand stair, cut in terraces round the Harp court (arcades along them: gcGrandStair)
  if (s > 21 && s < 72) { const rr = Math.hypot(s - 21, x), f = Math.abs(Math.atan2(x - (s - 21) * .12, s - 21)); if (f < 1.3) for (const [r0, , top] of GC_TERR) if (rr < r0 + .3) { y = Math.min(y, top[0]); break; } }
  if (S.CAN && S.CAN.length) { const [d, l] = gcCanalAt(S, s, x); if (d < 6) return d < GC_CAN[0] + 1.15 ? [l - 1.5, 'w', false] : [lerp(Math.max(l + .5, Math.min(y, l + 1.2)), y, gcSS(3.2, 6, d)), 'g', false]; }
  return [y, 'g', false];
}

// =====================================================================
//  GONDOLIN's building: all of it in plain shapes, gathered into one batch for each shape and look, so the whole city is a few dozen draws
// =====================================================================
// the ground's material: grass, rock where it's steep and snow on the heights (slopeGround), and stone or bare rock where its colours say so (gcolAt)
function gcGround(t) {
  const m = slopeGround(t, TX.ngRock, 1 / 12, BK_PLACES.gondolin.snowY), was = m.onBeforeCompile, mine = { value: TX.rrRock };   /* (and in the caves the mines' own rock, its colours marked by less blue) */
  m.onBeforeCompile = sh => { was(sh); sh.uniforms.mineMap = mine; sh.fragmentShader = 'uniform sampler2D mineMap;\n' + sh.fragmentShader.replace('diffuseColor *= texelColor;', `float gP = smoothstep(.95, 1.3, vColor.b), gR = smoothstep(1.28, 1.55, vColor.r) * (1.0 - gP);
      if (gR > .01 && vColor.b < .82) { vec3 mr = (texture2D(mineMap, vWP.zy / 8.0) * bw.x + texture2D(mineMap, vWP.xz / 8.0) * bw.y + texture2D(mineMap, vWP.xy / 8.0) * bw.z).rgb; rk.rgb = mr * mix(vec3(1.06, .98, 1.14), vec3(1.5, 1.36, 1.46), smoothstep(.6, .9, vWN.y)); } texelColor.rgb = mix(texelColor.rgb, rk.rgb * vec3(.56, 1.1, 1.16), gR); texelColor.rgb = mix(texelColor.rgb, vec3(.43, .42, .4) * (.9 + .16 * rk.r), gP); texelColor.rgb *= 1.0 - 1.5 * gP * (1.0 - gP) - .9 * gR * (1.0 - gR) * step(.8, vColor.g);
      diffuseColor *= texelColor;`); };
  m.customProgramCacheKey = () => 'gcGround'; return m;
}
// its own pictures: white marble, faintly clouded, in big blocks with hair-fine joints; pale paving slabs laid in courses, each a shade off the next
function gcTextures() {
  if (TX.gcStone) return; const rows = (g, n, per, jit, fill, joint, w) => { const h = 256 / n; for (let r = 0; r < n; r++) for (const [x0, bw] of rowOf(256, per, jit)) for (const ox of [0, -256]) { g.fillStyle = fill(); g.fillRect(x0 + ox, r * h, bw, h); g.strokeStyle = joint; g.lineWidth = w; g.strokeRect(x0 + ox, r * h, bw, h); } };
  TX.gcStone = hdTex(256, 256, g => { rows(g, 4, 2, .5, () => { const v = 246 + sr() * 8 | 0; return `rgb(${v},${v},${v - 3})`; }, 'rgba(150,160,176,.34)', 1.3); for (let i = 0; i < 40; i++) { const x = sr() * 256, y = sr() * 256, r = 14 + sr() * 34, gr = g.createRadialGradient(x, y, 0, x, y, r), c = sr() < .5 ? '190,202,216' : '255,255,255'; gr.addColorStop(0, `rgba(${c},.16)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); } });
  TX.gcPave = hdTex(256, 256, g => { rows(g, 4, 3, .5, () => { const v = sr() * 16 | 0; return `rgb(${255 - v},${250 - v},${240 - v})`; }, 'rgba(176,148,96,.55)', 2); grit(g, 256, 256, 1500, .03); });
}
function gcShapes() {
  if (gcShapes.G) return gcShapes.G; const PI = Math.PI, G = gcShapes.G = {}, V2 = (a) => a.map(([x, y]) => new THREE.Vector2(x, y));
  { const c = .05, P_ = [], N_ = [], I = [], at = (i, j, k, f) => { const s = [i ? .5 : -.5, j ? .5 : -.5, k ? .5 : -.5], p = s.map((v, q) => q === f ? v : v - Math.sign(v) * c), n = s.map((v, q) => q === f ? Math.sign(v) : Math.sign(v) * .28), l = Math.hypot(...n); P_.push(p[0], p[1] + .5, p[2]); N_.push(...n.map(v => v / l)); return P_.length / 3 - 1; }, id = {};
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) for (let f = 0; f < 3; f++) id['' + i + j + k + f] = at(i, j, k, f); const V = (i, j, k, f) => id['' + i + j + k + f];
    const tri = (a, b, d) => { const q = [a, b, d].map(v => new V3(P_[v * 3], P_[v * 3 + 1] - .5, P_[v * 3 + 2])), n = q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])); if (n.dot(q[0].clone().add(q[1]).add(q[2])) > 0) I.push(a, b, d); else I.push(a, d, b); }, quad = (a, b, d, e) => { tri(a, b, d); tri(b, e, d); };
    for (const h of [0, 1]) { quad(V(h, 0, 0, 0), V(h, 1, 0, 0), V(h, 0, 1, 0), V(h, 1, 1, 0)); quad(V(0, h, 0, 1), V(1, h, 0, 1), V(0, h, 1, 1), V(1, h, 1, 1)); quad(V(0, 0, h, 2), V(1, 0, h, 2), V(0, 1, h, 2), V(1, 1, h, 2)); for (const g of [0, 1]) { quad(V(h, g, 0, 0), V(h, g, 1, 0), V(h, g, 0, 1), V(h, g, 1, 1)); quad(V(h, 0, g, 0), V(h, 1, g, 0), V(h, 0, g, 2), V(h, 1, g, 2)); quad(V(0, h, g, 1), V(1, h, g, 1), V(0, h, g, 2), V(1, h, g, 2)); for (const z of [0, 1]) tri(V(h, g, z, 0), V(h, g, z, 1), V(h, g, z, 2)); } }
    G.box = new THREE.BufferGeometry(); G.box.setAttribute('position', new THREE.Float32BufferAttribute(P_, 3)); G.box.setAttribute('normal', new THREE.Float32BufferAttribute(N_, 3)); G.box.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(P_.length / 3 * 2).fill(0), 2)); G.box.setIndex(I); }   // (a rounded block a metre each way, standing on its foot)
  G.drum = new THREE.CylinderGeometry(1, 1, 1, 20, 1).translate(0, .5, 0);
  G.cone = new THREE.LatheGeometry(V2([[1.1, 0], [1, .05], [.74, .24], [.46, .5], [.2, .78], [.05, 1]]), 20);   // (a cap, its sides drawn in a little)
  G.dome = new THREE.LatheGeometry(V2([[1, 0], [1.03, .14], [1, .32], [.9, .52], [.72, .72], [.46, .9], [.2, 1.02], [.06, 1.16]]), 22);
  G.ball = new THREE.SphereGeometry(1, 8, 5); G.lump = new THREE.SphereGeometry(1, 12, 9); G.spike = new THREE.ConeGeometry(1, 1, 8).translate(0, .5, 0);
  // a pitched roof along z, a metre each way: its slopes swept out a little at the eaves, rounded at the ridge
  { const sh = new THREE.Shape(), E = [[.5, 0], [.34, .22], [.18, .62], [.07, .93], [0, 1]]; sh.moveTo(-.5, -.04); sh.lineTo(.5, -.04); for (const [a, b] of E) sh.lineTo(a, b); for (const [a, b] of [...E].reverse().slice(1)) sh.lineTo(-a, b); G.roof = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5); }
  // a pointed arch standing on its foot, a metre wide and (its point) 1.6 high: filled, and as a ring of stone round it
  const pts = (w, t) => { const P_ = [], sp = 1.6 - 1.732 * .5; for (let k = 0; k <= 7; k++) { const a = PI - k / 7 * PI / 3; P_.push([w / 2 + Math.cos(a) * w, sp + Math.sin(a) * w + t]); } for (let k = 1; k <= 7; k++) { const a = PI / 3 - k / 7 * PI / 3; P_.push([-w / 2 + Math.cos(a) * w, sp + Math.sin(a) * w + t]); } return P_; };
  { const sh = new THREE.Shape(); sh.moveTo(-.5, 0); for (const p of pts(1, 0)) sh.lineTo(...p); sh.lineTo(.5, 0); G.arch = new THREE.ShapeGeometry(sh); }
  { const sh = new THREE.Shape(); sh.moveTo(-.62, 0); for (const p of pts(1.24, 0)) sh.lineTo(...p); sh.lineTo(.62, 0); sh.lineTo(.5, 0); for (const p of pts(1, 0).reverse()) sh.lineTo(...p); sh.lineTo(-.5, 0); G.ring = new THREE.ExtrudeGeometry(sh, { depth: .14, bevelEnabled: false }); }
  return G;
}
