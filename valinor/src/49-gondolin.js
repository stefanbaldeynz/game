'use strict';
// =====================================================================
//  GONDOLIN, the hidden city of Turgon, at peace: a place to explore, after Stefan's paintings (concept/gondolin-*.jpeg). In by the hidden way, a run of
//  caves under the Encircling Mountains; out into the ravine of Orfalch Echor and up through the Seven Gates to the lookout, where the city is first
//  seen; down to the green plain of Tumladen; up the long causeway on its arches, over the moat, in at the great gate; through the House of the
//  Fountain and the House of the Harp to the Harp court; up the grand stair to the King's Square, and in at the King's hall under the tower.
//  Built with the Beleriand kit (36-bel-kit.js). This is brief 1 of 6: the whole route and its scale in plain shapes, to be dressed later.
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
const GC_CUT = { in: [1.5, 9], t1: [1.4, 8.5], grotto: [7, 17], t2: [1.4, 8.5], t3: [1, 7.5], cavern: [3, 13], t4: [1.4, 8.5], ravine: [3, null] };
const gcWob = a => 1.8 * Math.sin(a * 5 + 1) + 1.1 * Math.sin(a * 11 + 2) + .6 * Math.sin(a * 23);   // (the hill's edge, wandering)
const gcN = (s, x) => Math.sin(s * .041 + .7) * Math.cos(x * .037) * .7 + Math.sin(s * .093 + x * .071) * .3;   // (the plain's gentle swell)
const gcCR = (s, x) => Math.hypot(s - GC.HC[0], x - GC.HC[1]);
// the causeway's height, 0 to 1 along it: flights of steps with level landings between
const gcCause = (() => { const [s0, s1, , n, land] = GC.CAUSE, L = s1 - s0, fl = (L - (n - 1) * land - 4) / n; return u => { let d = u * L - 2; for (let k = 0; k < n; k++) { if (d <= 0) return k * GC.Y / n; if (d < fl) return (k + d / fl) * GC.Y / n; d -= fl; if (d < land) return (k + 1) * GC.Y / n; d -= land; } return GC.Y; }; })();
// the ways in by height: the stair's two flights, each two lanes with the cascade's channel between them
const GC_STAIR = [[[29.5, 1.8], [50.5, 6.2], 33, 43.3], [[52.5, 6.8], [70, 13.4], 43.3, 52]];
const gcLane = ([a, b, y0, y1], sd, id) => { const ds = b[0] - a[0], dx = b[1] - a[1], l = Math.hypot(ds, dx), o = 4.7 * sd; return { id, hw: 3.2, edge: 'bal', pts: [[a[0] - dx / l * o, a[1] + ds / l * o, y0], [b[0] - dx / l * o, b[1] + ds / l * o, y1]] }; };
const GC_UP = new Set(['upA-1', 'upA1', 'upB-1', 'upB1', 'landing', 'square', 'hallst']);   // (the raised ways: on their own walls over the streets)
BK_PLACES.gondolin = {
  C: 360, floor: GC.BED, start: [-256, -199], startH: 2.3, peaceful: true, chunks: 72, tile: 24, bakeChunk: 90, padBox: [[28, 72, -4, 20], [-180, -120, 45, 105]],
  pal: { stone: 0xf4f2ee, stoneHi: 0xf8f1e4, stoneLo: 0xd2dade, roof: 0xe8c878, pave: 0xf0e6d0, paveEdge: 0xe0b050, rock: 0xf4e6d0, niche: 0xb8bcc0 },
  water: { y: GC.WATER, shal: 0x7fd3d8, deep: 0x3296a6, fres: .34 }, ivy: false, wallMoss: false, snowY: 168, camGap: 1.1, farTrees: 2600, treeLine: 60,
  walks: [
    // under the mountains: in from the cave's mouth to the grotto; on by either of two tunnels to the pillared cavern; out to the ravine, and up it
    { id: 't1', hw: 2.6, edge: false, pave: false, pts: [[-258, -196, 0], [-270, -184, 0], [-280, -168, .6], [-294, -156, 1], [-306, -142, 1.5], [-314, -130, 1.5]] },
    { id: 't2', hw: 2.6, edge: false, pave: false, pts: [[-320, -120, 1.5], [-332, -106, 1.8], [-338, -92, 2.2], [-336, -78, 2.7], [-331, -64, 3]] },
    { id: 't3', hw: 1.8, edge: false, pave: false, pts: [[-304, -124, 1.5], [-296, -108, 3.6], [-297, -90, 5], [-307, -76, 4.4], [-325, -62, 3]] },
    { id: 't4', hw: 2.6, edge: false, pave: false, pts: [[-332, -54, 3], [-341, -42, 3.3], [-346, -28, 3.6], [-345, -13, 4], [-338, -3, 4], [-333.5, 0, 4]] },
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
    { id: 'in', s: -256, x: -199, y: 0, a: 7, b: 7, p: 2, edge: false, k: 'l' },
    { id: 'grotto', s: -314, x: -126, y: 1.5, a: 12, b: 11, p: 2, edge: false, k: 'l' },
    { id: 'cavern', s: -330, x: -60, y: 3, a: 9, b: 8, p: 2, edge: false },
    { id: 'lookout', s: -277, x: 0, y: 16, a: 10, b: 12, p: 2, edge: 'bal' },
    { id: 'gate', s: -59, x: 0, y: 28, a: 8, b: 11, p: 2.4 },
    { id: 'fountain', s: -37, x: 0, y: 28, a: 14, b: 18, p: 2 },
    { id: 'harp', s: 21, x: 0, y: 33, a: 13, b: 13, p: 2 },
    { id: 'landing', s: 51.5, x: 6.5, y: 43.3, a: 3.6, b: 10.5, p: 2, edge: 'bal' },
    { id: 'square', s: 86, x: 15, y: 52, a: 20, b: 28, p: 2, edge: 'bal' },
    { id: 'flower', s: 10, x: 62, y: 32, a: 12, b: 14, p: 2 },
  ],
  bridges: [{ s0: GC.CAUSE[0], x0: 0, s1: GC.CAUSE[1], x1: 0, y: 0, hw: GC.CAUSE[2], yAt: gcCause, ia: 'the plain', ib: 'the gate' }],
  checkpoints: [[-314, -126, 1.5, 8], [-277, 0, 16, 9], [-59, 0, 28, 7], [21, -7, 33, 9], [75, 15, 52, 12]],
  goal: [111.8, 15, 56, 2.6],
  way: [[-256, -199], [-258, -196], [-314, -130], [-314, -126], [-322, -118], [-332, -106], [-338, -92], [-336, -78], [-332, -67], [-330, -58], [-334, -52], [-341, -42], [-346, -28], [-345, -13], [-338, -3], [-333.5, 0], [-281, 0], [-275, 6], [-266, 22], [-253, 36], [-240, 34], [-230, 20], [-219, 7], [-206, 0], [-205, 0], [-66, 0], [-59, 0], [-49, 0], [-43, -7], [-36, -8], [-28, -5], [-23, 0], [9.5, 0],
    [15, -6], [23, -7.5], [29, -5], [34, -2], [48.5, 1.1], [52, 1.6], [56, 3], [68, 7.6], [75, 7.5], [86, 6], [98, 10], [104.5, 15], [111.8, 15]],
  // rewards off the main way: in the caves' side tunnel, under the causeway's arches, in the side lanes, at the Golden Flower's far end
  crates: [['su', -296, -99], ['su', -138, -31], ['su', -53, -25], ['su', -40, 35], ['su', -13, -37], ['su', 10, 73]],
  // out of the place (and put back): in the moat or the round pool, or off the streets among the houses
  keep(s, x, y) { if (y < GC.WATER - .4 && Math.max(Math.abs(s), Math.abs(x)) < 260) return true; if (gcCR(s, x) > GC.WALL[0] + 6 || y < 20 || !P.ground) return false;
    for (const [a, b] of [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]]) { const q = bkPad(this, s + a, x + b); if (q && q[1] !== 'c' && y > q[0] - 1.5 || bkOnBridge(this, s + a, x + b)) return false; } return true; },
  // the ground laid exactly, besides: the round pool's rim, and the channel down the middle of the grand stair (for the water to come)
  pad(s, x) { const r = Math.hypot(s - GC.POOL[0], x - GC.POOL[1]); if (r > GC.POOL[2] && r < GC.POOL[2] + 5) return [.2, 'p', 'pool'];
    for (const [a, b] of GC_STAIR) if (ngSeg(s, x, a, b) < 1.6) { const R_ = this.RIB.find(R => R.id === (a[0] < 40 ? 'upA1' : 'upB1')), q = ngOnRib(R_, s, x); if (q[2] > .3 && q[2] < R_.len - .3) return [q[1] - 1.9, 'c', 'chan']; } return null; },
  roofAt(s, x) { if (s > -240 || x > -12) return 1e9; const [d, , t] = gcCut(this, s, x, true); return t === null || d > -.8 ? -1e9 : t; },   // (for the camera: nowhere within a step of the caves' walls)
  coarse(s, x) { return Math.hypot(s, x) > GC.PLAIN + 45 && !(s < -225 && x < 40) ; },
  natural: gcNatural,
  far(s, x, d) { const a = Math.atan2(x, s), r = Math.hypot(s, x), rg = 1 - Math.abs(Math.sin(s * .0102 + Math.sin(x * .0081) * 1.7 + 1)) * .5 - Math.abs(Math.sin(x * .0118 + Math.sin(s * .0093) * 1.9)) * .5, y = 62 + 175 * gcSS(0, 280, d) * (.2 + 1.15 * rg) + 22 * Math.sin(s * .031 + a) * Math.cos(x * .027) + 9 * Math.sin(s * .083) * Math.sin(x * .071);
    return [y, y < 95 ? [.66, .8, .5] : [.86, .82, .78]]; },
  // (the ground's colours; all three near 2: bare pale stone, for the city and under the steps; red alone near 2: rock underfoot, for the caves: see gcGround)
  gcolAt(k, sl, y, s, x) { if (s < -284 || x < -30 && s < -240) { if (k !== 'm') return [1.9, .95, .9]; } else if (k === 'p' || k === 's' || gcCR(s, x) < GC.WALL[0] + 2) return [2, 1.94, 1.8];
    if (k === 'w') return [.62, .9, .88]; if (k === 'c') return [1.02, .93, .8];
    const v = .5 + .5 * Math.sin(s * .023 + Math.sin(x * .031) * 2); return sl > 1 ? [1.02, .95, .86] : y > 30 ? [.68, .8, .5] : [.98 + .18 * v, 1.2 + .12 * v, .64 + .06 * v]; },
  groundMat: t => gcGround(t),
  prep() { gcTextures(); this.groundTex = TX.meadow; this.paveTex = TX.gcPave; this.paveRings = true; this.stoneTex = TX.gcStone; },
  build: gcBuild,
  update: gcUpdate,
};
// (the Fall's waves and champion stay in BELV for ?layout=fall; a peaceful place never reads them. Its light and titles are there too, behind GD_FALL)
function gcRavX(s) { return 1.8 * Math.sin((s + 334) * .085) * gcSS(-334, -326, s) * gcSS(-281, -292, s); }   // (the ravine's wandering)
// how far (s, x) is outside the caves and the ravine (less than 0 inside), and the floor's height there; with roof: the roof's height over it, or null
function gcCut(S, s, x, roof) {
  let d = 99, f = 0, top = -1e9; if (s > -240) return [d, f, null];
  const n = .5 * Math.sin(s * .5 + x * .3) + .35 * Math.sin(x * .9 - s * .4), one = (id, e, hw, y) => { const [m, H] = GC_CUT[id]; if (e < d) { d = e; f = y; } if (roof && H) { const u = (e + m + hw) / (hw + m + 2.4); if (u < 1.6) top = Math.max(top, y + H * Math.sqrt(Math.max(0, 1 - Math.pow(Math.min(1, u), 5))) + n * .5); } };
  for (const R_ of S.RIB) { const c = GC_CUT[R_.id]; if (!c) continue; const b = R_.box; if (s < b[0] - 12 || s > b[1] + 12 || x < b[2] - 12 || x > b[3] + 12) continue; const q = ngOnRib(R_, s, x); one(R_.id, q[0] - R_.hw - c[0] - n * .5, R_.hw, q[1]); }
  for (const c of S.courts) { const g = GC_CUT[c.id]; if (!g || Math.abs(s - c.s) > c.a + 20 || Math.abs(x - c.x) > c.b + 20) continue; const r = bkOvalR(c, s, x), m = (c.a + c.b) / 2; one(c.id, (r - 1) * m - g[0] - n * .9, m, c.y); }
  return [d, f, top > -1e8 ? top : null];
}
// the land: [height, kind, falls away from the ways]
function gcNatural(s, x) {
  const n = gcN(s, x), rp = Math.hypot(s, x), rc = gcCR(s, x), ac = Math.atan2(x - GC.HC[1], s - GC.HC[0]), w = gcWob(ac);
  // Amon Gwareth: the city on its flat top, the cliff, the moat round its foot and the bank beyond
  if (rc < GC.HILL[0] + w) return rc < GC.WALL[0] + 2 ? gcCity(this, s, x) : [GC.Y, 'g', false];
  if (rc < GC.HILL[1] + w) { const t = (rc - GC.HILL[0] - w) / (GC.HILL[1] - GC.HILL[0]); return [lerp(GC.Y, GC.BED, Math.pow(gcSS(0, 1, t), .8)), 'c', false]; }
  const mo = GC.MOAT + gcWob(ac * 1.3 + 2) * 1.4; let y = n, k = 'g';
  if (rc < mo + 12) { const bank = gcSS(mo - 4, mo + 1.5, rc); y = lerp(GC.BED, Math.max(-.2, n), bank); if (bank < .6) return [y, 'w', false]; }
  // the round pool's bowl
  const pr = Math.hypot(s - GC.POOL[0], x - GC.POOL[1]); if (pr < GC.POOL[2]) return [lerp(-6.5, -2.6, gcSS(GC.POOL[2] - 8, GC.POOL[2], pr)), 'w', false]; y = lerp(.12, y, gcSS(26, 40, pr));
  // the Encircling Mountains: green at their feet, then steep to jagged heights
  const a = Math.atan2(x, s); let mt = 0;
  if (rp > GC.PLAIN - 8) { const e = rp - GC.PLAIN + 7 * Math.sin(a * 7 + 1) + 4 * Math.sin(a * 17), big = .5 + .5 * Math.sin(a * 3 + 1.2 + .8 * Math.sin(a * 5)), w2 = a * 6.3 + 1.6 * Math.sin(a * 2.7 + 1) + Math.sin(rp * .024) * .6, rg = 1 - .6 * Math.abs(Math.sin(w2)) - .3 * Math.abs(Math.sin(w2 * 2.3 + rp * .03 + 1)) - .1 * Math.abs(Math.sin(a * 41 + rp * .05)); mt = 16 * gcSS(0, 30, e) + (34 + 40 * big + (44 + 46 * big) * rg) * Math.pow(gcSS(10, 92, e), 1.15) + (rg * 8 + 4 * Math.sin(s * .13 + 1) * Math.cos(x * .11) + 2 * Math.sin(s * .29) * Math.sin(x * .27)) * gcSS(8, 34, e); y += mt; if (mt > 9) k = 'm'; }
  // the caves and the ravine cut into them
  if (s < -240) { const [d, f] = gcCut(this, s, x), out = gcSS(-284, -296, s) ; if (d < 5 && (s < -292 || x < -30)) { const over = Math.max(y, lerp(y, f + 44 + 10 * Math.sin(s * .13) + 5 * Math.sin(s * .31 + x * .1), x < -30 ? 1 : out)); return d < .4 ? [f - .02, 'l', false] : [lerp(f, over, gcSS(.3, 4.4, d)), 'c', false]; } if (d < 24 && (s < -292 || x < -30)) { y = Math.max(y, lerp(f + 44, y, gcSS(6, 24, d))); return [y, 'm', false]; } }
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
  if (d1 < 16) y = lerp(y1 - .05, y, gcSS(3.5, 16, d1) * (d2 < 4 ? gcSS(0, 3, d1) : 1)); y = Math.min(y, GC.Y + Math.max(0, 110.5 - gcCR(s, x)) * 2.2); return [y, 'g', false];
}

// =====================================================================
//  GONDOLIN's building: all of it in plain shapes, gathered into one batch for each shape and look, so the whole city is a few dozen draws
// =====================================================================
// the ground's material: grass, rock where it's steep and snow on the heights (slopeGround), and stone or bare rock where its colours say so (gcolAt)
function gcGround(t) {
  const m = slopeGround(t, TX.ngRock, 1 / 12, BK_PLACES.gondolin.snowY), was = m.onBeforeCompile;
  m.onBeforeCompile = sh => { was(sh); sh.fragmentShader = sh.fragmentShader.replace('diffuseColor *= texelColor;', `float gP = smoothstep(.95, 1.3, vColor.b), gR = smoothstep(1.28, 1.55, vColor.r) * (1.0 - gP);
      texelColor.rgb = mix(texelColor.rgb, rk.rgb * vec3(.56, 1.1, 1.16), gR); texelColor.rgb = mix(texelColor.rgb, vec3(.43, .42, .4) * (.9 + .16 * rk.r), gP);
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
function gcBuild(K) {
  const { S, L, B, at, sky, BKT, wall, sweep, merl, glow, stone, stoneHi, stoneLo, roofM, pillar, paveOval, ST } = K, PI = Math.PI, G = gcShapes(), [HS, HX] = GC.HC;
  const gold = surf(TX.hdPlate || TX.ngStone, { sky, color: 0xe2b33c, rough: .38, metal: .35, bump: .4, env: .7, tri: 3 }); gold.emissive.setHex(0x3a2600);
  const shadeM = lam(0x77848e, { emissive: 0x0c1014 }), winM = lam(0x4a7078, { emissive: 0x0c2024 }), doorM = lam(0x9a683e, { emissive: 0x120a04 }), stoneW = ST(0xf4f2ee, { side: THREE.DoubleSide }), stoneWH = ST(0xfffaf0, { bump: .4, side: THREE.DoubleSide });
  for (const m of [shadeM, winM, doorM]) m.side = THREE.DoubleSide;
  // --- the batches: put(shape, look, s, x, y, wide, high, deep, heading): the shape's front (its z) towards the heading
  let FAR_ = false; const IB = new Map(), put = (g, m, s, x, y, w, h, d, a = 0) => { const nc = FAR_ || g === 'arch', k = g + m.uuid + nc; let e = IB.get(k); if (!e) IB.set(k, e = [G[g], m, [], nc]); const q = tw(s, x, y); e[2].push([q.x, q.y, q.z, w, h, d, -a]); };
  const fwd = (a, u) => [Math.cos(a) * u, Math.sin(a) * u], side = (a, u) => [-Math.sin(a) * u, Math.cos(a) * u], solidR = (s, x, r, y0, y1) => B.push([s - r, s + r, x - r, x + r, y1, 'wall', y0]);
  const finial = (s, x, y, r) => { put('ball', gold, s, x, y + r * .7, r, r, r); put('spike', gold, s, x, y + r * 1.2, r * .4, r * 4, r * .4); };
  const cap = (s, x, y, r, h) => { put('cone', roofM, s, x, y, r, h, r); finial(s, x, y + h - r * .05, Math.max(.16, r * .13)); };
  const dome = (s, x, y, r, drum = 0) => { if (drum) { put('drum', stone, s, x, y, r * .94, drum, r * .94); const n = Math.max(6, Math.round(r * 2.2)); for (let k = 0; k < n; k++) { const a = k / n * TAU, [u, v] = fwd(a, r * .95 + .03); put('arch', winM, s + u, x + v, y + drum * .2, Math.min(1.1, r * .3), drum * .36, 1, a); } put('drum', stoneHi, s, x, y + drum - .3, r * 1.04, .35, r * 1.04); } put('dome', gold, s, x, y + drum, r, r, r); finial(s, x, y + drum + r * 1.12, Math.max(.16, r * .09)); };
  // a round tower: its drum, two bands, windows near its top, a lip with merlons, a cap with a ball
  const tower = (s, x, y0, h, r, { roof = r * 2.3, foot = 4, cren = true, wins = 5 } = {}) => { put('drum', stone, s, x, y0 - foot, r, h + foot, r); for (const v of [h * .5, h - .9]) put('drum', stoneHi, s, x, y0 + v, r + .14, .35, r + .14); put('drum', stoneHi, s, x, y0 + h, r + .4, .6, r + .4);
    for (let k = 0; k < wins; k++) { const a = k / wins * TAU + .3, [u, v] = fwd(a, r + .03); put('arch', winM, s + u, x + v, y0 + h * .62, .8, 1.3, 1, a); } if (cren) { const n = Math.max(6, Math.round(TAU * r / 1.7)); for (let k = 0; k < n; k++) { const a = k / n * TAU, [u, v] = fwd(a, r + .1); merl.push([s + u, x + v, y0 + h + .6, a, .8]); } }
    if (roof) { put('drum', stoneLo, s, x, y0 + h + .6, r * .86, 1, r * .86); cap(s, x, y0 + h + 1.5, r * .98, roof); } solidR(s, x, r * .8, y0 - foot, y0 + h); };

  // --- the caves: the rock arching over them, meeting their walls; a ragged opening to the sky over the grotto, daylight falling through it into the pool;
  //     golden lanterns to show the way on
  { const st = 1.25, s0 = -358, s1 = -243, x0 = -216, x1 = -10, nj = Math.round((s1 - s0) / st), ni = Math.round((x1 - x0) / st), id = new Int32Array((nj + 1) * (ni + 1)).fill(-1), pos = [], idx = [], O = [-316, -134, 4.6];
    const open = (s, x) => Math.hypot(s - O[0], x - O[1]) < O[2] * (1 + .2 * Math.sin(Math.atan2(x - O[1], s - O[0]) * 5));
    for (let j = 0; j <= nj; j++) for (let i = 0; i <= ni; i++) { const s = s0 + j * st, x = x0 + i * st, [, , t] = gcCut(S, s, x, true); if (t === null || open(s, x)) continue; const q = tw(s, x, t); id[j * (ni + 1) + i] = pos.length / 3; pos.push(q.x, q.y, q.z); }
    for (let j = 0; j < nj; j++) for (let i = 0; i < ni; i++) { const a = id[j * (ni + 1) + i], b = id[j * (ni + 1) + i + 1], c = id[(j + 1) * (ni + 1) + i], d = id[(j + 1) * (ni + 1) + i + 1]; if (Math.min(a, b, c, d) >= 0) idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(pos.map(() => .95), 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, nkRockMat(TX.ngRock, TX.ngMoss, { size: 9, color: 0xffffff, moss: 0 })); m.material.side = THREE.DoubleSide; m.userData.keep = m.userData.cast = true; scene.add(m);
    K.shaft(O[0], O[1], 24, 0, 3.6, 0xfff0cc, .5); const pool = new THREE.Mesh(new THREE.CircleGeometry(5.4, 40).rotateX(-PI / 2), new THREE.MeshPhongMaterial({ map: TX.ngRipple, color: 0x8ad8dc, emissive: 0x0c3438, specular: 0xfff0d0, shininess: 70, transparent: true, opacity: .88 })); tw(O[0], O[1], 1.62, pool.position); pool.userData.keep = true; scene.add(pool);
    const lampM = lam(0xfff0c8, { emissive: 0xffc868 }), lamp = (s, x, h = 2) => { const y = at(s, x); put('drum', gold, s, x, y - .3, .09, h + .3, .09); put('drum', gold, s, x, y - .1, .26, .3, .26); put('drum', lampM, s, x, y + h, .2, .5, .2); put('cone', gold, s, x, y + h + .5, .3, .35, .3); put('ball', gold, s, x, y + h + .9, .07, .07, .07); glow(s, x, y + h + .3, 0xffd890, 2.6, .7); L.torches.push({ s, p: tw(s, x, y + h + .5) }); };
    for (const id_ of ['t1', 't2', 't3', 't4']) { const R_ = S.RIB.find(R => R.id === id_); let sd = 1; for (let l = 7; l < R_.len - 3; l += 15) { const k = R_.pts.findIndex(p => p[3] >= l), p = R_.pts[k], q = R_.pts[Math.min(k + 1, R_.pts.length - 1)], e = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; sd = -sd; const s = p[0] - (q[1] - p[1]) / e * (R_.hw + .3) * sd, x = p[1] + (q[0] - p[0]) / e * (R_.hw + .3) * sd; if (x < -14) lamp(s, x); } }
    for (const [s, x] of [[-303, -133], [-325, -120], [-307, -115], [-337, -66], [-323, -54], [-261, -203]]) lamp(s, x, 2.3);
    // pillars of rock in the cavern and the grotto, floor to roof, and fangs of it hanging
    for (const [s, x, r] of [[-337, -59, 1.1], [-323.5, -65, 1], [-329, -50.5, 1.2], [-326, -137, 1.5], [-303, -121, 1.3], [-326, -119.5, 1.1]]) { if (K.onWay(s, x) && bkPad(S, s, x)[2][0] === 't') continue; const [, f, t] = gcCut(S, s, x, true); if (t === null) continue; pillar(s, x, f - 2, t + 3, r * 1.5, { perch: true, ivy: false, shadow: false }); }
    const spk = []; for (let k = 0; k < 900 && spk.length < 130; k++) { const s = rand(s0, s1), x = rand(x0, x1), [d, f, t] = gcCut(S, s, x, true); if (t === null || d > -1 || open(s, x) || open(s + 2, x) || open(s - 2, x) || t - f < 7.2) continue; const h = rand(.7, Math.min(4, (t - f) * .25)), q = tw(s, x, t + .5); spk.push([q.x, q.y, q.z, rand(.25, .6), -h, rand(.25, .6), rand(0, 6)]); }
    if (spk.length) { const sg = new THREE.ConeGeometry(1, 1, 7).translate(0, .5, 0), sm = lam(0x9a9288, { side: THREE.DoubleSide }); nkInst(sg, sm, spk); } }

  // --- the Seven Gates up the ravine, each a wall from rock to rock with a pointed gateway, of its own stuff and taller than the last: doors thrown back,
  //     a round pier either side with a ball of the same on its cap
  { const metal = (c, me, ro, em) => surf(TX.hdPlate || TX.ngStone, { sky, color: c, rough: ro, metal: me, bump: .8, env: .9, tri: 3 }), MAT = GD_GATES.map(([n, c, me, ro], k) => k === 0 ? surf(TX.planks, { sky, color: 0xc08848, rough: .8, bump: 1.2, env: .05 }) : k === 1 ? stoneLo : k === 5 ? gold : metal(c, me * .6, Math.max(.35, ro)));
    GC.GATES.forEach((s, k) => { const x = gcRavX(s), y = 4 + k * 2, h = 11 + k * .7, M = MAT[k], hw = 12;
      wall(s, x + hw, s, x - hw, y - 1, h + 1, 2.2, { ops: [[hw, 3.1, 9.2, 'point']], mat: M, keys: false, cren: false }); put('box', k === 1 ? stoneHi : stone, s, x, y + h - .1, hw * 2, .8, 2.9, 0);
      for (const sd of [-1, 1]) { const px = x + sd * 4.9; put('drum', stone, s, px, y - 1, 1.35, h + 2.2, 1.35); put('drum', stoneHi, s, px, y + h + 1.1, 1.6, .5, 1.6); put('ball', M, s, px, y + h + 2.3, .95, .95, .95); solidR(s, px, 1.2, y - 2, y + h);
        const [u, v] = [2.6, sd * 3.4]; put('box', M, s + u, x + v, y, 2.9, 7.2, .28, sd * 1.32); B.push([s + 1.1, s + 4, x + v - .25, x + v + .25, y + 7, 'wall', y - 1]); }
      if (k === 6) for (let j = -2; j <= 2; j++) put('spike', M, s, x + j * 1.5, y + h + .6, .3, 4.6 - Math.abs(j) * 1.1, .3); }); }   // (steel: spears over the last)

  // --- the causeway: a long viaduct rising in six flights with landings between, on round arches with their piers standing in the moat; parapets, and posts
  //     with pointed caps
  { const b = S.bridges[0], Ln = b.s1 - b.s0, hw = b.hw, ft = GC.BED - 1, sh = new THREE.Shape(), yu = u => gcCause(u / Ln), n = 13, span = Ln / n; sh.moveTo(0, ft);
    for (let k = 1; k < n; k++) { const c = (k + .5) * span; if (c > Ln - 5) continue; const w = span / 2 - 1.15, top = yu(c - w) - 1.3, sp = top - w; if (sp < .2) continue; sh.lineTo(c - w, ft); for (let i = 0; i <= 12; i++) { const a = PI - i / 12 * PI; sh.lineTo(c + Math.cos(a) * w, sp + Math.sin(a) * w); } sh.lineTo(c + w, ft);
      }
    sh.lineTo(Ln, ft); for (let u = Ln; u >= 0; u -= .5) sh.lineTo(u, yu(u) - .02); const g = new THREE.ExtrudeGeometry(sh, { depth: hw * 2 + .7, bevelEnabled: false }).translate(0, 0, -hw - .35), m = new THREE.Mesh(g, stone); K.orient(m, b.s0, 0, b.s1, 0, 0); m.updateMatrixWorld(true); m.userData.keep = true; scene.add(m);
    for (let k = 1; k <= n; k++) { const s = b.s0 + k * span, y = yu(k * span); if (y < 5 || k === n) continue; B.push([s - 1.2, s + 1.2, -hw, hw, y - 1.5, 'wall', ft]); for (const sd of [-1, 1]) put('box', stone, s, sd * (hw + .35), ft, 1.5, y - ft - 1.2, 2, 0); }   // (the piers, a buttress on each face)
    K.paveStrip([[b.s0, 0], [(b.s0 + b.s1) / 2, 0], [b.s1, 0]], hw - .05, s => yu(clamp(s - b.s0, 0, Ln)) - .05, .5);
    for (let u = 0; u < Ln; u += .55) { const y0 = yu(u), y1 = yu(Math.min(Ln, u + .55)); if (y1 - y0 < .05) continue; put('box', stoneHi, b.s0 + u + .3, 0, y1 - .42, hw * 2 - .1, .44, .58, 0); }
    for (const sd of [-1, 1]) { const run = []; for (let u = 0; u <= Ln; u += .5) run.push([b.s0 + u, sd * hw, 0, sd, 0, yu(u)]);
      sweep(run, [(f, t) => [0, t - .1], (f, t) => [0, t + .86], (f, t) => [-.07, t + .92], (f, t) => [-.07, t + 1.06], (f, t) => [.22, t + 1.16], (f, t) => [.55, t + 1.06], (f, t) => [.55, t + .92], (f, t) => [.45, t + .86], (f, t) => [.45, t - .5], (f, t) => [.62, t - .6], (f, t) => [.62, t - .95], (f, t) => [.35, t - 1.1]], stoneWH);
      for (let u = .4; u < Ln; u += .8) B.push([b.s0 + u - .45, b.s0 + u + .45, sd * (hw + .25) - .3, sd * (hw + .25) + .3, yu(u) + 1.15, 'wall', yu(u) - 2]);
      for (let u = 1; u < Ln - 2; u += 11.6) { const s = b.s0 + u, y = yu(u) - .6, x = sd * (hw + .25); put('box', stoneHi, s, x, y, 1.05, 2.5, 1.05); put('box', stoneHi, s, x, y + 2.45, 1.3, .3, 1.3); put('dome', stoneHi, s, x, y + 2.75, .5, .95, .5); put('spike', stoneHi, s, x, y + 3.6, .16, .8, .16); } }
    (L.spans = L.spans || []).push({ s0: b.s0, x0: 0, s1: b.s1, x1: 0, L: Ln, hw: hw - .05, ia: b.ia, ib: b.ib, yAt: gcCause }); }

  // --- the city wall round the hill's top, its round towers, and the gatehouse where the causeway comes in
  { const [R0, th, h] = GC.WALL, y = GC.Y, gap = 8.2 / R0, run = []; for (let k = 0; k <= 240; k++) { const a = PI + gap + k / 240 * (TAU - 2 * gap); run.push([HS + Math.cos(a) * R0, HX + Math.sin(a) * R0, Math.cos(a), Math.sin(a), y - 3, y + h]); }
    sweep(run, [(f, t) => [2.5, f], (f, t) => [2, t - 1.6], (f, t) => [2.2, t - 1.45], (f, t) => [2.2, t - 1.1], (f, t) => [2, t - .95], (f, t) => [2, t + .2], (f, t) => [1.5, t + .25], (f, t) => [1.5, t - .6], (f, t) => [-1.5, t - .6], (f, t) => [-1.5, t + .2], (f, t) => [-2, t + .2], (f, t) => [-2, f]], stoneW);
    for (let k = 0; k < 360; k++) { const a = PI + gap + (k + .5) / 360 * (TAU - 2 * gap); merl.push([HS + Math.cos(a) * (R0 + 1.75), HX + Math.sin(a) * (R0 + 1.75), y + h + .2, a, 1]); }
    for (let k = 0; k < 900; k++) { const a = PI + gap + k / 900 * (TAU - 2 * gap), s = HS + Math.cos(a) * R0, x = HX + Math.sin(a) * R0; B.push([s - 1.5, s + 1.5, x - 1.5, x + 1.5, y + h, 'wall', y - 4]); }
    for (let k = 0; k < 16; k++) { const a = PI + (k + .5) / 16 * TAU; tower(HS + Math.cos(a) * R0, HX + Math.sin(a) * R0, y, 15, 4, { foot: 12, wins: 6, roof: 7.4 }); }
    const gs = GC.CAUSE[1]; wall(gs, 11, gs, -11, y - 3, h + 9, 5, { ops: [[11, 4.1, 15, 'point']], bands: [h + 3, h + 7.4], cren: 'both', keys: false });
    { const f = new THREE.Group(); for (const [t, sx, m] of [[0, 8.4, stoneHi], [1, 10.6, stoneLo]]) { const w = new THREE.Mesh(G.ring, m); w.scale.set(sx, 7.9 + t, 3); tw(gs - 2.5 - .1 * (1 - t), 0, y, w.position); w.rotation.y = PI; scene.add(w); } }   // (the gate's arch, in two orders)
    for (const sd of [-1, 1]) { tower(gs - .5, sd * 11.6, y, 16.5, 5.4, { foot: 1, wins: 7, roof: 10 }); put('drum', stone, gs - .5, sd * 11.6, GC.BED - 1, 6.3, y - GC.BED + 1.4, 6.3); put('drum', stoneHi, gs - .5, sd * 11.6, y + .2, 6.6, .6, 6.6); put('drum', stoneLo, gs - .5, sd * 11.6, GC.BED - 1, 7.1, 6.5, 7.1); put('box', doorM, gs + 4.6, sd * 4.5, y, 4.2, 10.4, .35, sd * 1.5); B.push([gs + 2.4, gs + 6.6, sd * 4.5 - .3, sd * 4.5 + .3, y + 10, 'wall', y - 1]); finial(gs, sd * 5, y + h + 6.6, .34); } }

  // --- the hill's cliff: great rounded masses of rock round its foot and up its face, moss on their tops
  for (let k = 0; k < 96; k++) { const a = PI + (k + rand(.2, .8)) / 96 * TAU; if (Math.abs(angDiff(a, PI)) < .13) continue; const r = GC.HILL[0] + gcWob(a) + rand(1, 5.5), s = HS + Math.cos(a) * r, x = HX + Math.sin(a) * r, top = rand(19, 28.6); pillar(s, x, GC.BED - 2, top, rand(7.5, 11), { perch: true, ivy: false, shadow: false, solid: false }); }
  for (let k = 0; k < 70; k++) { const a = PI + (k + rand(.2, .8)) / 70 * TAU; if (Math.abs(angDiff(a, PI)) < .12) continue; const r = GC.HILL[1] + gcWob(a) + rand(-5, 0), s = HS + Math.cos(a) * r, x = HX + Math.sin(a) * r; pillar(s, x, GC.BED - 2, rand(2, 15), rand(4.5, 8), { perch: true, ivy: false, shadow: false, solid: false }); }
  // --- and of the ravine, and about the lookout
  for (let s = -336; s < -288; s += rand(4.5, 6.5)) for (const sd of [-1, 1]) { const r = rand(3.2, 5), x = gcRavX(s) + sd * (9.8 + r * .75), f = 4 + 12 * gcSS(-332, -288, s); pillar(s, x, f - 3, f + rand(14, 34), r, { perch: true, ivy: false, shadow: false, solid: false }); }

  // --- the round pool on the plain: its paved ring, a rim of stone, its water
  { const [s, x, r] = GC.POOL; paveOval(s, x, .2, r + 5, r + 5, 2, (r + .4) / (r + 5), .6); const run = []; for (let k = 0; k <= 96; k++) { const a = k / 96 * TAU; run.push([s + Math.cos(a) * r, x + Math.sin(a) * r, Math.cos(a), Math.sin(a), -3, .2]); }
    sweep(run, [(f, t) => [.8, t - .1], (f, t) => [.8, t + .5], (f, t) => [.6, t + .66], (f, t) => [-.2, t + .66], (f, t) => [-.4, t + .5], (f, t) => [-.4, f]], stoneWH); for (let k = 0; k < 180; k++) { const a = k / 180 * TAU, ps = s + Math.cos(a) * (r + .2), px = x + Math.sin(a) * (r + .2); B.push([ps - .45, ps + .45, px - .45, px + .45, .85, 'wall', -4]); }
    const w = new THREE.Mesh(new THREE.CircleGeometry(r, 64).rotateX(-PI / 2), BKT.waterMat); tw(s, x, -.15, w.position); w.userData.keep = true; scene.add(w); }

  // --- the fountains, standing in for the swans and the cascades to come: a basin's rim, its water, a drum and bowls
  const fountain = (s, x, y, r, tiers = 1) => { put('drum', stoneHi, s, x, y - .3, r, 1, r); const w = new THREE.Mesh(new THREE.CircleGeometry(r - .45, 40).rotateX(-PI / 2), lam(0x7fd3d8, { emissive: 0x1a4a4e })); tw(s, x, y + .73, w.position); scene.add(w); let h = y + .5; for (let k = 0; k < tiers; k++) { const q = r * (.42 - k * .14); put('drum', stoneHi, s, x, h, q * .34, 1.7, q * .34); h += 1.6; put('drum', stoneHi, s, x, h, q, .3, q); h += .25; } put('ball', gold, s, x, h + .35, .4, .4, .4);
    const n = Math.ceil(TAU * r / .9); for (let k = 0; k < n; k++) { const a = k / n * TAU; B.push([s + Math.cos(a) * (r - .4) - .4, s + Math.cos(a) * (r - .4) + .4, x + Math.sin(a) * (r - .4) - .4, x + Math.sin(a) * (r - .4) + .4, y + .75, 'wall', y - 2]); } solidR(s, x, r * .7, y - 2, y + 4); };
  fountain(-37, 0, 28, 4.6, 1); fountain(21, 0, 33, 4.2, 1); fountain(GC.FOUNT[0], GC.FOUNT[1], 52, 5.6, 2); fountain(10, 62, 32, 2.6, 1);
  // Glingal and Belthil, and a tree or two to mark the courts: a trunk and a crown of round masses
  const tree = (s, x, y, h, m, bark = doorM, bed = true) => { if (bed) put('drum', stoneHi, s, x, y - .2, h * .2, .75, h * .2); put('spike', bark, s, x, y, h * .06, h * .9, h * .06); for (let k = 0; k < 11; k++) { const a = k * 2.4, f = k / 11, r = h * .27 * Math.sqrt(1 - f * .8) * (k ? 1 : 0), q = h * rand(.15, .2); put('lump', m, s + Math.cos(a) * r, x + Math.sin(a) * r, y + h * (.5 + f * .42), q, q * .85, q); } if (bed) solidR(s, x, h * .17, y - 1, y + 5); };
  const gTree = lam(0xf0c534, { emissive: 0x4a3404 }), sTree = lam(0xe4ecef, { emissive: 0x2a3438 }), green = lam(0x8cc04e, { emissive: 0x122406 });
  tree(...GC.TREES[0], 52, 12, gTree); tree(...GC.TREES[1], 52, 12, sTree, stoneLo);
  for (const [s, x] of [[-46, -11], [-46, 11], [-29, -11], [-29, 11], [17, 65], [4, 59], [74, -4], [74, 34]]) tree(s, x, bkGround(S, s, x)[0], 6, green);
  for (const [s, x] of [[-196, -26], [-178, -48], [-170, 30], [-118, 88], [-118, 62], [-182, 92], [-158, 106], [-130, -60], [-228, -50], [-215, 66], [-110, -96], [-90, 128], [-150, -110], [-240, 92], [-40, 176], [-60, -186]]) tree(s, x, at(s, x), rand(8, 11), green, doorM, false);

  // --- the houses: where one stands is kept (HO: s, x, radius), so none stands in another, and none on a way
  const HO = [], clearPad = (s, x, a, w, d, m) => { for (let u = -1; u <= 1; u += .5) for (let v = -1; v <= 1; v += .5) { const [p, q] = side(a, u * (w / 2 + m)), [p2, q2] = fwd(a, v * (d / 2 + m)), z = bkPad(S, s + p + p2, x + q + q2); if (z) return false; } return true; };
  const roofOver = (s, x, y, w, d, a, kind) => { if (kind === 'dome') { put('box', stoneHi, s, x, y - .05, w + .5, .45, d + .5, a); dome(s, x, y + .3, Math.min(w, d) * .36, 1.9); } else if (kind === 'flat') { put('box', stoneHi, s, x, y - .05, w + .5, .5, d + .5, a); for (const sd of [-1, 1]) { const [p, q] = side(a, sd * w / 2 * .92); for (const f of [-1, 1]) { const [p2, q2] = fwd(a, f * d / 2 * .92); put('ball', gold, s + p + p2, x + q + q2, y + .75, .26, .26, .26); } } }
    else { const across = w > d; put('box', stoneHi, s, x, y - .2, w + .5, .35, d + .5, a); put('roof', roofM, s, x, y + .1, (across ? d : w) + 1, Math.min(w, d) * .52, (across ? w : d) + .9, across ? a + PI / 2 : a); for (const sd of [-1, 1]) { const [p, q] = across ? side(a, sd * (w / 2 + .3)) : fwd(a, sd * (d / 2 + .3)); put('ball', gold, s + p, x + q, y + .25 + Math.min(w, d) * .52, .22, .22, .22); } } };
  // a house: its foot at y, its front facing a, w wide, d deep, h high; rows of pointed windows front and back; o.up a second, smaller storey set back
  const house = (s, x, y, w, d, h, a, o = {}) => { const ft = o.foot || 5; put('box', o.m || stone, s, x, y - ft, w, h + ft, d, a); const rows = Math.max(1, Math.round((h - 3.4) / 3.2)), n = Math.max(2, Math.round(w / 2.6)); for (let r = 0; r < rows; r++) for (let k = 0; k < n; k++) for (const f of o.back ? [1, -1] : [1]) { const [p, q] = side(a, (k + .5 - n / 2) * w / n), [p2, q2] = fwd(a, f * (d / 2 + .04)); put('arch', winM, s + p + p2, x + q + q2, y + 4.1 + r * 3.2, .95, 1.15, 1, f > 0 ? a : a + PI); }
    if (o.up) { const [p, q] = fwd(a, -d * .14); roofOver(s, x, y + h, w, d, a, 'flat'); put('box', stone, s + p, x + q, y + h, w * .6, o.up, d * .6, a); const [p2, q2] = fwd(a, d * .3 + .04); for (const k of [-1, 1]) { const [p3, q3] = side(a, k * w * .15); put('arch', winM, s + p + p2 + p3, x + q + q2 + q3, y + h + .9, .9, 1.1, 1, a); } roofOver(s + p, x + q, y + h + o.up, w * .6, d * .6, a, o.roof); } else roofOver(s, x, y + h, w, d, a, o.roof); };
  // the fronts along every street and court: one wall following its curve, an arcade of pointed arches let into it (a door here and there, shut), the
  // houses standing on it; so the streets are lined without a gap, and there's no way in among the houses behind
  const fronts = (pts, which, yOf) => { let run = null; const runs = []; pts.forEach(p => { const y = yOf(p); let ok = p[5] !== true && gcCR(p[0] + p[2] * 2, p[1] + p[3] * 2) < GC.WALL[0] - 1; if (ok) for (const d of [.2, .7]) { const q = bkPadExact(S, p[0] + p[2] * d, p[1] + p[3] * d); if (q && q[2] !== which) { ok = false; break; } } if (!ok) { run = null; return; } if (!run) runs.push(run = []); run.push([p[0], p[1], p[2], p[3], y - 1.5, y + 3.7]); });
    for (const r of runs) { if (r.length < 2) { B.push([r[0][0] - .6, r[0][0] + .6, r[0][1] - .6, r[0][1] + .6, r[0][5] + 9, 'wall', r[0][4]]); continue; }
      sweep(r, [(f, t) => [.05, f], (f, t) => [.05, t - .5], (f, t) => [-.14, t - .42], (f, t) => [-.14, t - .12], (f, t) => [.02, t], (f, t) => [1.1, t], (f, t) => [1.1, f]], stoneW);
      let l = 1.6, lb = 9, n = (r.length * 7) % 5; const hl = []; for (let i = 0; i < r.length; i++) { const p = r[i], g = i ? Math.hypot(p[0] - r[i - 1][0], p[1] - r[i - 1][1]) : 0; l += g; lb += g; hl.push(p); const a = Math.atan2(-p[3], -p[2]), y = p[5] - 3.7;
        if (lb > .7 || i === r.length - 1) { lb = 0; B.push([p[0] + p[2] * .55 - .55, p[0] + p[2] * .55 + .55, p[1] + p[3] * .55 - .55, p[1] + p[3] * .55 + .55, y + 12, 'wall', y - 3]); }
        if (l > 3.1 && i > 2 && i < r.length - 3) { l = 0; n++; const o = -.02; put('arch', n % 5 === 2 ? doorM : shadeM, p[0] + p[2] * o, p[1] + p[3] * o, y, 1.9, 1.62, 1, a); put('ring', stoneHi, p[0] + p[2] * (o - .02), p[1] + p[3] * (o - .02), y, 1.9, 1.62, 1, a); } }
      for (const p of [r[0], r[r.length - 1]]) { const s = p[0] + p[2] * .5, x = p[1] + p[3] * .5, y = p[5] - 3.7; if (gcCR(s, x) > GC.WALL[0] - 3) continue; put('drum', stone, s, x, y - 2, .85, 6, .85); put('drum', stoneHi, s, x, y + 3.9, 1.02, .35, 1.02); put('dome', stoneHi, s, x, y + 4.25, .7, .6, .7); put('ball', gold, s, x, y + 5.15, .2, .2, .2); B.push([s - .7, s + .7, x - .7, x + .7, y + 12, 'wall', y - 3]); }
      // the houses on it, one after another along the curve
      let acc = 0, w = 8; for (let i = 1; i < r.length; i++) { acc += Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]); if (acc < w / 2 + .4) continue; const p = r[i], a = Math.atan2(-p[3], -p[2]), y = p[5] - 3.7, v = Math.abs(Math.sin(p[0] * 7.3 + p[1] * 3.1)); for (const d of [8, 6, 4.2]) { const o = .35 + d / 2, s = p[0] + p[2] * o, x = p[1] + p[3] * o; if (gcCR(s, x) > GC.WALL[0] - 2 - d / 2 || !clearPad(s, x, a, w - .6, d - .5, -.1) || HO.some(q => Math.hypot(q[0] - s, q[1] - x) < q[2] + Math.min(w, d) * .42)) continue;
          HO.push([s, x, Math.min(w, d) * .5]); const h = 6.4 + Math.floor(v * 2.99) * 1.7, two = v > .62 && d > 5; house(s, x, y, w, d, h, a, { up: two ? 3.6 : 0, roof: v < .16 && d > 5 ? 'dome' : 'gable' }); if (v > .4 && v < .5 && d > 4.5) { const [p1, q1] = side(a, w / 2 - .4), [p2, q2] = fwd(a, d / 2 - 1); tower(s + p1 + p2, x + q1 + q2, y, h + 4, 1.5, { cren: false, wins: 4, roof: 4 }); } break; } acc = -w / 2; w = 7 + v * 3.4; } } };
  for (const c of S.courts) if (c.s > -70 && !GC_UP.has(c.id)) fronts(K.outline(c.s, c.x, (s, x) => bkOvalR(c, s, x) < 1, c.a, c.b), c.id, () => c.y);
  for (const R_ of S.RIB) if (R_.pts[0][0] > -70 && !GC_UP.has(R_.id)) for (const sd of [-1, 1]) { const P_ = R_.pts; fronts(P_.map((p, i) => { const nb = P_[Math.min(i + 1, P_.length - 1)], pb = P_[Math.max(i - 1, 0)], ds = nb[0] - pb[0], dx = nb[1] - pb[1], l = Math.hypot(ds, dx) || 1, os = -dx / l * sd, ox = ds / l * sd; return [p[0] + os * R_.hw, p[1] + ox * R_.hw, os, ox, p[2], ngOnRib(R_, p[0] + os * R_.hw, p[1] + ox * R_.hw)[0] < R_.hw - .12]; }), R_.id, p => p[4]); }

  // --- the foot of the grand stair: a low solid parapet up each side until its balustrade begins
  for (const [id, sd, xt] of [['upA-1', -1, 1], ['upA1', 1, 1], ['upB-1', -1, .3], ['upB1', 1, .3]]) { const P_ = S.RIB.find(R => R.id === id), run = []; for (const p of P_.pts) { if (p[3] > 4.6) break; const q = P_.pts[Math.min(P_.pts.indexOf(p) + 1, P_.pts.length - 1)], z = p === q ? P_.pts[P_.pts.length - 2] : p, l = Math.hypot(q[0] - z[0], q[1] - z[1]) || 1, os = -(q[1] - z[1]) / l * sd, ox = (q[0] - z[0]) / l * sd; run.push([p[0] + os * P_.hw, p[1] + ox * P_.hw, os, ox, p[2] - 2, p[2]]); }
    const [a, b] = run, dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ext = u => [a[0] - (b[0] - a[0]) / dl * u, a[1] - (b[1] - a[1]) / dl * u, a[2], a[3], a[4], a[5]]; run.unshift(ext(.9 * xt)); sweep(run, [(f, t) => [-.3, f], (f, t) => [-.3, t + .95], (f, t) => [-.36, t + 1.05], (f, t) => [0, t + 1.18], (f, t) => [.36, t + 1.05], (f, t) => [.3, t + .95], (f, t) => [.3, f]], stoneWH);
    for (const r of [...run, ext(1.5 * xt)]) B.push([r[0] - .4, r[0] + .4, r[1] - .4, r[1] + .4, r[5] + 1.15, 'wall', r[4] - 2]); const e = ext(1.1 * xt); put('drum', stoneHi, e[0], e[1], e[5] - 1, .55, 2.6, .55); put('drum', stoneHi, e[0], e[1], e[5] + 1.6, .7, .22, .7); put('ball', gold, e[0], e[1], e[5] + 2.2, .42, .42, .42); }

  // --- the King's hall at the foot of the tower: a long hall under a pitched roof, its front a tall gable with the pointed portal, a domed drum to the
  //     west of it and two turrets to the east (as the painting); the tower behind, in narrowing storeys, a gold band winding up it, a gold dome and spire
  { const [a0, a1, x0, x1, y, h] = GC.HALL, xm = (x0 + x1) / 2, wd = x1 - x0, sm = (a0 + a1) / 2, ln = a1 - a0; put('box', stone, sm, xm, y - 8, wd, h + 8, ln); put('box', stoneHi, sm, xm, y + h - .3, wd + .8, .8, ln + .8); put('roof', roofM, sm, xm, y + h + .4, wd + 1.6, 13, ln + 1.4);
    for (let k = 0; k < 6; k++) for (const sd of [-1, 1]) { const s = a0 + 4 + k * (ln - 8) / 5, x = xm + sd * (wd / 2 + .05); put('arch', winM, s, x, y + 4, 2.4, 5, 1, sd * PI / 2); put('ring', stoneHi, s, x, y + 4, 2.4, 5, 1.2, sd * PI / 2); if (k < 5) { put('box', stoneHi, s + (ln - 8) / 10, x, y - 6, 1.2, h + 4, 1.4, sd * PI / 2); cap(s + (ln - 8) / 10, x + sd * .2, y + h - 2, .8, 2.6); } }
    const f = a0 - .3; wall(f, xm + 8.6, f, xm - 8.6, y - 6, h + 8, 2.4, { ops: [], keys: false, solid: false, bands: [h + 4] }); K.gable(f, xm + 9.2, f, xm - 9.2, y + h + 2, 10, 2.4); finial(f, xm, y + h + 11.8, .5);
    for (const [w, m, o] of [[6, doorM, .02], [7.6, null, .1]]) if (m) put('arch', m, f - 1.28, xm, y, w, 6.2, 1, PI); else { put('ring', stoneHi, f - 1.25, xm, y, 6, 6.2, 4, PI); put('ring', gold, f - 1.2, xm, y, 7.4, 7.1, 2, PI); }
    put('arch', winM, f - 1.26, xm, y + 13, 3.4, 3.4, 1, PI); put('ring', stoneHi, f - 1.26, xm, y + 13, 3.4, 3.4, 2, PI);
    for (const sd of [-1, 1]) { const x = xm + sd * 9.4; put('drum', stone, f, x, y - 6, 1.9, h + 11, 1.9); put('drum', stoneHi, f, x, y + h + 4.6, 2.2, .5, 2.2); cap(f, x, y + h + 5, 2.1, 4.4); }
    const tw_ = (s, x, r, top, d) => { put('drum', stone, s, x, y - 14, r, top - y + 14, r); put('drum', stoneHi, s, x, top - 1, r + .25, .5, r + .25); for (let v = y + 6; v < top - 5; v += 7) for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + v, [p, q] = fwd(a, r + .04); put('arch', winM, s + p, x + q, v, 1, 1.5, 1, a); } if (d) dome(s, x, top - .5, r * 1.02, 3.4); else cap(s, x, top - .5, r * 1.12, r * 3); };
    tw_(a0 + 8, x0 - 4.5, 5.6, y + 22, true); tw_(a0 + 2, x0 - 11.5, 3.2, y + 11, true); tw_(a0 + 7, x1 + 3.6, 3, y + 29, false); tw_(a0 + 17, x1 + 6.4, 2.4, y + 20, false); tw_(a0 + 5, x1 + 9.4, 3, y + 9, true); tw_(a1 - 6, x0 - 3, 2.6, y + 30, false);
    const [ts, tx, T3] = GC.TOWER; let yb = y - 10; T3.forEach(([r, top], k) => { put('drum', stone, ts, tx, yb, r, top - yb, r); for (let v = 0; v < 2; v++) put('drum', stoneHi, ts, tx, top - 1.2 + v * .9, r + .3 + v * .45, .9, r + .3 + v * .45); for (let n = 0, v = Math.max(yb + 8, y + 32); v < top - 5; v += 5.4, n++) for (let j = 0; j < 4; j++) { const a = j * PI / 2 + n * .55 + PI, [p, q] = fwd(a, r + .04); put('arch', winM, ts + p, tx + q, v, 1.1, 1.8, 1, a); } const m = Math.round(TAU * r / 1.5); for (let j = 0; j < m; j++) { const a = j / m * TAU; merl.push([ts + Math.cos(a) * (r + .5), tx + Math.sin(a) * (r + .5), top + .5, a, .9]); } yb = top - .4; });
    const top = T3[2][1], rl = T3[2][0] - 1.1; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, [p, q] = fwd(a, rl); put('drum', stoneHi, ts + p, tx + q, top, .42, 8, .42); const [p2, q2] = fwd(a + PI / 8, rl * .95); put('ring', stoneHi, ts + p2, tx + q2, top + 2.6, 2.3, 3.3, 2.4, a + PI / 8); } put('drum', stone, ts, tx, top, rl * .45, 8, rl * .45); put('drum', stoneHi, ts, tx, top + 7.8, rl + .7, .9, rl + .7); put('dome', gold, ts, tx, top + 8.7, rl + .2, 6.4, rl + .2); put('ball', gold, ts, tx, top + 16.4, .7, .7, .7); put('spike', gold, ts, tx, top + 16.6, .42, 8, .42);   // (the open belvedere, the dome and the spire)
    { const pts = []; for (let k = 0; k <= 60; k++) { const u = k / 60, a = PI * .75 + u * PI * 1.9, v = 78 + u * 40, r = (v < T3[0][1] ? T3[0][0] : v < T3[1][1] ? T3[1][0] : T3[2][0]) + .12; pts.push(tw(ts + Math.cos(a) * r, tx + Math.sin(a) * r, v)); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, .34, 6), gold); m.userData.keep = true; scene.add(m); }
    for (let s = a0 - 1; s < a1 + 1; s += 2) for (const x of [x0 + .5, x1 - .5]) B.push([s - 1, s + 1, x - 1, x + 1, y + h, 'wall', y - 6]); for (let x = x0 - 14; x <= x1 + 12; x += 2) B.push([a0 - 1.5, a0 + 1, x - 1, x + 1, y + h, 'wall', y - 8]); }

  // --- the rest of the city, seen but not walked: rings of houses round the hill, higher towards the north, with domes and slender towers among them
  FAR_ = true; for (let r = 106, row = 0; r > 24; r -= 10.5, row++) { const n = Math.round(TAU * r / 10.4); for (let k = 0; k < n; k++) { const a = (k + (row % 2) * .5) / n * TAU + Math.sin(row * 3) * .1, v = Math.abs(Math.sin(k * 5.17 + row * 2.3)), rr = r + Math.sin(k * 2.1) * 1.2, s = HS + Math.cos(a) * rr, x = HX + Math.sin(a) * rr, w = 6.6 + v * 3, d = 6 + (1 - v) * 1.6, f = a + PI + (v - .5) * .5, H = GC.HALL; if (rr > GC.WALL[0] - 2.6 - d / 2) continue;
      if (s > H[0] - 6 && x > H[2] - 18 && x < H[3] + 16) continue; if (!clearPad(s, x, f, w, d, 1.5) || HO.some(q => Math.hypot(q[0] - s, q[1] - x) < q[2] + 4.3)) continue; HO.push([s, x, 4]); const g = [[-3, -3], [3, 3], [-3, 3], [3, -3], [0, 0]].map(([p, q]) => at(s + p, x + q)), y = Math.max(...g) - .4, foot = y - Math.min(...g) + 2.5; if (foot > 19) continue;
      const big = (k * 7 + row * 5) % 23; if (big === 4) { house(s, x, y, 9, 9, 8, f, { roof: 'dome', back: true, foot }); } else if (big === 11) { tower(s, x, y, 16 + v * 9 + 9 * gcSS(20, 120, s), 2.1, { cren: false, wins: 5, roof: 6, foot }); } else house(s, x, y, w, d, 4.6 + v * 5 + 3.5 * gcSS(20, 120, s), f, { up: v > .7 ? 3.4 : 0, roof: v > .3 && v < .36 ? 'dome' : 'gable', back: true, foot }); } }

  // --- all the batches, drawn
  for (const [g, m, list, nc] of IB.values()) { const im = instanced(g, m, list); im.receiveShadow = true; if (nc) im.userData.noCast = true; }
  // --- the many walls kept by the patch of ground they stand on, so only those near you are looked at (see solidsNear)
  const grid = new Map(); for (const b of B) { const o = { s0: b[0], s1: b[1], x0: b[2], x1: b[3], y0: b[6] ?? -30, y1: b[4], kind: b[5] || 'wall', ref: null, on: true }; for (let i = Math.floor((b[0] - .6) / 4); i <= Math.floor((b[1] + .6) / 4); i++) for (let j = Math.floor((b[2] - .6) / 4); j <= Math.floor((b[3] + .6) / 4); j++) { const k = i * 100003 + j; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(o); } }
  L.wgrid = grid; B.length = 0;
}
// in the caves the daylight is dimmer, the lamps and the shaft of sun telling; it brightens as you come out
function gcUpdate(dt, Z) { const inC = P.s < -240 && P.x < -14 && gcCut(this, P.s, P.x)[0] < 1 ? 1 - gcSS(-30, -14, P.x) * .9 : 0; Z.dark = Z.dark === undefined ? inC : damp(Z.dark, inC, 2.5, dt); const e = ENV; amb.intensity = e.amb[1] * (1 + .35 * Z.dark); hemi.intensity = e.hemi[2] * (1 - .2 * Z.dark); mordorL.intensity = e.east[1] * (1 - .4 * Z.dark); moon.intensity = e.sun[1] * (1 - .94 * Z.dark); }
