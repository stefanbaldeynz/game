'use strict';
// =====================================================================
//  VINYAMAR, Turgon's city by the sea, abandoned but still warm, as in Stefan's painting (concept/vinyamar.jpg) and its plan, section and cove
//  (concept/vinyamar-plan.jpeg, -section, -cove): from the round bastion on the clifftop down the cliff path, over the great arch where the stream
//  falls into its gorge, to the sandy cove, the stone quay and its jetties under the arcade; up the quay stair through the lower town to the tower
//  square; up the grand stair in two flights to Turgon's forecourt before his long hall. Terraces of green-roofed houses step up the headland
//  (the white city kit's, 50-white-city.js, in Vinyamar's stone), slender towers wound with spiralling stone ribbons, Ulmo's snail-shell scrolls on
//  every wall end and newel and standing as great monuments, the city wall round the cliffs, a sea cave under them with a reward. Built with the
//  Beleriand kit (36-bel-kit.js); ?layout=desertisle: the old one on UT2004's DM-DesertIsle
// =====================================================================
// (s: north, x: east, y: up, in metres.) H: the headland's middle; COVE: the cove (s, x, its radius); HALL: Turgon's hall (s, x, length, depth, height);
// STREAM: the stream's course down to the lip of its fall; GORGE: the gorge it falls into, down to the cove [s, x, floor, half width]; TOWERS: the
// spiral-wound towers (s, x, height; the two tallest keep their open lanterns); BAY: the deep water by the quay (s, x, radius); CAVE: the grotto
// (s, x, its radii) and LEDGE: the ledge to it along the cliff's foot (its s, from x to x, the gaps to jump); MON: Ulmo's scrolls standing as monuments
// (s, x, the top of their plinths, how high, which way they face); ROWS: the heights the houses' terraces follow round the headland
const VN = { H: [16, -26], COVE: [-36, 2, 17], HALL: { F: [46, -22], W: 24, L: 34, H: 15, GH: 12, AP: 9 }, FY: 34, SEA: 0, STREAM: [[80, 66], [40, 58], [12, 50], [-8, 44], [-16.5, 41.2]],
  GORGE: [[-16.5, 41.2, 4, 2.6], [-23, 39, 3.6, 2.8], [-22, 28, 2.8, 3.6], [-24, 16, 2, 4.6], [-27.5, 6, 1.2, 6]],
  TOWERS: [[-9, -1, 30], [0, -52, 40], [26, -46, 44], [46.5, -6.8, 36], [-16, -38, 26], [46.5, -37.2, 42]], BAY: [-52, -10, 8],
  CAVE: [-38, -34.5, 4.6, 4.2], LEDGE: [-43.6, -19, -35.7, [[-25.6, -27.4], [-29.8, -31.6]]],
  MON: [[-16, -16.5, 15.5, 9, 2.4], [-15.5, -8, 16, 6.5, 3.4], [-2.4, -29.2, 18.6, 7, .6], [6.2, -25, 18.6, 7, .4]], ROWS: [6.5, 10.5, 14.5, 18.5, 22.5, 26.5, 30.5] };
// the city's looks over the white city kit's: Vinyamar's warm stone, its roofs and caps all green, the windows dark (the city is empty), no gold
const VN_PAL = { mar: [0xfff0d4, 0], hi: [0xfff8e8, 0], lo: [0xe8d4ac, 0], sh: [0xb4a486, 4], gold: [0xf6e8c8, 0], goldL: [0xfff4dc, 0], goldD: [0xdcc49c, 0], roof: [0x4e8a6a, 3], cone: [0x4e8a6a, 3],
  glass: [0x34444a, 4], wood: [0xb08a60, 4], woodD: [0x7a5a3a, 4], green: [0x6aa84a, 4], door: [0xc0a080, 4], winG: [0xb89868, 7], ochre: [0xc9a45a, 4] };
const vnSS = ngSS;
const vnStreamD = (s, x) => { let d = 1e9; for (let i = 1; i < VN.STREAM.length; i++) d = Math.min(d, ngSeg(s, x, VN.STREAM[i - 1], VN.STREAM[i])); return d; };
// the gorge: how far from its line, its floor and its half width there; nothing upstream of the lip, so the fall drops sheer
const vnGorge = (s, x) => { const G = VN.GORGE; let d = 1e9, y = 0, w = 0; for (let i = 1; i < G.length; i++) { const A = G[i - 1], Bq = G[i], ls = Bq[0] - A[0], lx = Bq[1] - A[1], t_ = ((s - A[0]) * ls + (x - A[1]) * lx) / (ls * ls + lx * lx); if (i === 1 && t_ < 0) continue;
  const t = clamp(t_, 0, 1), e = Math.hypot(s - A[0] - ls * t, x - A[1] - lx * t); if (e < d) { d = e; y = lerp(A[2], Bq[2], t); w = lerp(A[3], Bq[3], t); } } return [d, y, w]; };
// the sea cave's cliff: sheer over the ledge, the grotto's pool in it, the sea along the ledge (null: the land as it is)
const vnCave = (s, x, land) => { if (x < -46 || x > -17 || s < -47 || s > -28) return null; const [cs, cx, ra, rb] = VN.CAVE; if (Math.hypot((s - cs) / ra, (x - cx) / rb) < 1) return -1.6;
  if (s < -42.4) return x < -21 ? Math.min(land, -2.4) : null; const f = vnSS(-45, -41, x) * vnSS(-17, -21, x); return f > 0 ? Math.max(land, lerp(land, 15.5, f)) : null; };
BK_PLACES.vinyamar = {
  C: 100, floor: -8, start: [-26, 70],
  pal: { stone: 0xfff0d4, stoneHi: 0xfff8e8, stoneLo: 0xdcc090, roof: 0x4e8a6a, pave: 0xf0e2c0, paveEdge: 0x9ab070, rock: 0xb8c4bc, door: 0xc0a080, niche: 0x8a8070 },
  water: { y: VN.SEA, shal: 0x5ec4bc, deep: 0x1e6a66, spec: 0x302418, shine: 30, fres: .1, glint: .2 }, farTrees: 1600, treeLine: 90, noUTTrees: true, dress: { clumps: 12, along: 0, woods: 22, tufts: 170, pine: .5 },
  leaf: [0x8ad8a0, 0xa8e070, 0x80d0b4, 0xc8e070],
  walks: [
    { id: 'cliffA', hw: 2.5, edge: 'low', pts: [[-28, 63, 30], [-22, 56.5, 27], [-17.6, 52, 24.5], [-20.5, 45, 22]] },   // (coming onto the bridge in its line)
    { id: 'cliffB', hw: 2.5, edge: 'low', pts: [[-25.5, 33, 22], [-26.8, 29.8, 22], [-29, 25, 17.5], [-32.5, 20.5, 10.5], [-36.5, 13.5, 3.5], [-36.5, 8, 1.5]] },
    { id: 'quay', hw: 2.7, edge: false, pts: [[-27, -6, 1.5], [-24.5, -12.5, 4.5], [-21.5, -18, 8], [-17.5, -22, 12], [-13, -23.5, 15.5], [-8.5, -21, 18]] },
    { id: 'flight1', hw: 3, edge: 'bal', pts: [[-4, -14, 18], [2, -27, 22], [8, -40, 26]] },
    { id: 'flight2', hw: 3, edge: 'bal', pts: [[8, -40, 26], [19, -34, 30], [30, -22, 34]] },
    { id: 'laneW', hw: 2.2, edge: false, pts: [[-4, -14, 18], [-4.5, -25.5, 18.2], [-8, -31, 18.8], [-9, -38.5, 19.5], [-8, -45, 20]] },   // (to the lookout by the tower on the point)
    { id: 'laneE', hw: 2.2, edge: false, pts: [[-4, -14, 18], [3, -6.5, 18.6], [8, -1.5, 20], [12, 2.5, 21.4]] },   // (up into the upper town, to a little court)
    { id: 'jetW', hw: 1.5, edge: false, pts: [[-42, -15, 1.8], [-49, -15, 1.8], [-56.5, -15, 1.8]] },
    { id: 'jetE', hw: 1.5, edge: false, pts: [[-42, -5, 1.8], [-49, -5, 1.8], [-56.5, -5, 1.8]] },
  ],
  courts: [
    { id: 'bastion', s: -26, x: 70, y: 30, a: 7.5, b: 7.5, p: 2, edge: 'bal' },
    { id: 'abutNE', s: -20.1, x: 45.9, y: 22, a: 3.4, b: 3.4, p: 2.2, edge: 'low' }, { id: 'abutSW', s: -25.9, x: 32.1, y: 22, a: 3.4, b: 3.4, p: 2.2, edge: 'low' },   // (a landing at each end of the bridge, walled over the gorge)
    { id: 'quayc', s: -39, x: -12, y: 1.8, a: 5.5, b: 10, p: 3.2, edge: false },   // (the stone quay, before the cove's sand)
    { id: 'cove', s: -32, x: 3, y: 1.5, a: 10, b: 9, p: 2, k: 'l', pave: false, edge: false },
    { id: 'square', s: -4, x: -14, y: 18, a: 10, b: 10, p: 2.2, edge: false },
    { id: 'landing', s: 8, x: -40, y: 26, a: 5, b: 5, p: 2, edge: 'bal' },   // (the grand stair's landing, where it turns back)
    { id: 'forecourt', s: 30, x: -22, y: 34, a: 15, b: 16, p: 3.2, edge: false },   // (broad and nearly square, as in its painting: its walls, cloisters and tracery are its own)
    { id: 'lookout', s: -8, x: -49.5, y: 20, a: 4.6, b: 5, p: 2.2, edge: 'bal' },
    { id: 'eastc', s: 15, x: 5, y: 22, a: 4.4, b: 4.8, p: 2.2, edge: false },
  ],
  bridges: [{ s0: -20.5, x0: 45, s1: -25.5, x1: 33, y: 22, hw: 2.6, ia: 'the cliff path', ib: 'the way down' }],
  plazas: [[-32, 3, 1.5, 10, [-38, 14]], [-4, -14, 18, 10, [-6.6, -29]], [30, -22, 34, 12, [43, -22]]],
  way: [[-26, 70], [-28, 63], [-22, 56.5], [-17.6, 52], [-20.5, 45], [-25.5, 33], [-26.8, 29.8], [-29, 25], [-32.5, 20.5], [-36.5, 13.5], [-36.5, 8], [-33, 0], [-27, -6], [-24.5, -12.5], [-21.5, -18], [-17.5, -22], [-13, -23.5], [-8.5, -21], [-4, -14], [2, -27], [8, -40], [19, -34], [30, -22]],
  crates: [['su', -8.3, -51.6], ['su', 16.4, 6.6], ['su', -35.2, -34.5]],   // (the rewards: at the lookout, in the upper town's court, in the sea cave)
  // the ledge to the sea cave along the cliff's foot (two gaps in it to jump), in through the mouth to the grotto's back ledge
  pad(s, x) { const [ls, x0, x1, gaps] = VN.LEDGE; if (x > -18.5 || x < -40 || s < -45 || s > -33) return null;
    if (Math.abs(s - ls) < 1.2 && x < x0 && x > x1 && !gaps.some(([a, b]) => x < a && x > b)) return [2, 'k', 'ledge'];
    if (Math.abs(x + 34.5) < 1.2 && s > ls - 1.2 && s < -36.6) return [2, 'k', 'ledge']; if (Math.hypot(s + 35.3, x + 34.5) < 2.1) return [2.1, 'k', 'ledge']; return null; },
  // the land: the headland the city stands on, the clifftop to the east and its stream, the gorge under the bridge, the cove between them; the sea all round the west and south
  natural(s, x) {
    const n = Math.sin(s * .07) * Math.cos(x * .06) * .9 + Math.sin(s * .19 + x * .13) * .35, a = Math.atan2(x - VN.H[1], s - VN.H[0]), rH = Math.hypot((s - VN.H[0]) / 1.05, (x - VN.H[1]) / .95) * (1 + .07 * Math.sin(a * 3 + 1) + .04 * Math.sin(a * 7));
    const head = 36 * vnSS(60, 10, rH), cliff = 31 * vnSS(14, 34, x - 5 * Math.sin(s * .04)) * vnSS(-80, -56, s) + 30 * vnSS(40, 90, s) * vnSS(-20, 40, x);
    let land = Math.max(head, cliff) + n * vnSS(2, 8, Math.max(head, cliff)); const sd = vnStreamD(s, x), rc = Math.hypot((s - VN.COVE[0]) / 1.15, x - VN.COVE[1]);
    if (sd < 6 && s > -26) land = Math.min(land, lerp(land - 5, land, vnSS(2, 6, sd)));   // (the stream's little ravine, down to its lip)
    { const [gd, gy, gw] = vnGorge(s, x); if (gd < gw + 4) land = Math.min(land, lerp(gy, land, vnSS(gw, gw + 4, gd))); }   // (the gorge the fall drops into, down to the cove)
    land = lerp(1.2 + (rc / VN.COVE[2]) * .5, land, vnSS(VN.COVE[2] - 4, VN.COVE[2] + 6, rc));   // (the cove's sand)
    if (land < 3 && rc > VN.COVE[2] - 2) land = lerp(-7, land, vnSS(0, 3, land));   // (the sea floor off the shore)
    if (rc < VN.COVE[2] + 1 && s < VN.COVE[0] - 6) land = Math.min(land, lerp(-4, 1.2, vnSS(VN.COVE[0] - 18, VN.COVE[0] - 8, s)));   // (the cove opening south to the sea)
    { const rb = Math.hypot((s - VN.BAY[0]) / 1.25, x - VN.BAY[1]); if (rb < VN.BAY[2] + 8) land = Math.min(land, lerp(-3.2, land, vnSS(VN.BAY[2], VN.BAY[2] + 8, rb))); }   // (deep by the quay, for ships)
    { const A = [8, -40], ls = 8.6, lx = 7, t = clamp(((s - A[0]) * ls + (x - A[1]) * lx) / (ls * ls + lx * lx), 0, 1), e = Math.hypot(s - A[0] - ls * t, x - A[1] - lx * t); if (e < 15) land = Math.min(land, lerp(21.5 + 8 * t, land, vnSS(4.5, 15, e))); }   // (the grand stair's last flight standing clear of the hill, on its walls)
    let pl = false; { const u = s - VN.HALL.F[0], v = Math.abs(x - VN.HALL.F[1]); if (u > -6 && v < 24) { const f = vnSS(24, 15, v) * vnSS(-6, 0, u); if (f > 0) { land = Math.max(land, lerp(land, VN.FY + .3 + 14 * vnSS(46, 58, u) * vnSS(16, 6, v), f)); pl = f > .05; } } }   // (solid ground under the hall, rising behind it towards Mount Taras)
    const cv = vnCave(s, x, land); if (cv !== null) land = cv;
    const kind = land < .3 ? 'w' : cv !== null && land > 4 || vnGorge(s, x)[0] < vnGorge(s, x)[2] + 2.5 && s > -30 ? 'k' : rc < VN.COVE[2] + 2 && land < 3.5 ? 'r' : land > 4 && rH < 58 ? 'c' : 'g';
    return [land, kind, cv === null && !pl && rH < 58 && land > 3];
  },
  // beyond the level: the mountains of Nevrast inland (north and east) with falls and cloud; the sea west and south
  far(s, x, d) {
    const n = Math.sin(s * .011 + 1.3) * Math.cos(x * .013 - .4) + .5 * Math.sin(s * .027 - x * .021 + 2) + .25 * Math.sin(s * .061 + x * .047), inland = vnSS(30, 140, s + x * .7);
    const rg = 1 - Math.abs(Math.sin(s * .019 + Math.sin(x * .011) * 2)) * .5 - Math.abs(Math.sin(x * .023 + Math.sin(s * .017) * 2)) * .5;
    if (inland < .02) return [-10, [.3, .42, .4]]; return [lerp(-10, 30 + 210 * vnSS(0, 340, d) * (.5 + .7 * rg) + n * 14, inland), [.6, .72, .5]];
  },
  gcol(k) { return k === 'w' ? [.5, .55, .5] : k === 'r' ? [1.02, .9, .66] : k === 'p' || k === 's' ? [1.15, 1.08, .92] : k === 'l' ? [1.02, .9, .66] : k === 'k' ? [.86, .84, .78] : k === 'c' ? [.8, .8, .58] : [.6, .78, .38]; },
  treeOK(s, x, r) { return !(x > 14 && x < 64 && s > -56 && s < -6) && !(this.HO || []).some(q => Math.hypot(q[0] - s, q[1] - x) < q[2] + r); },   // (no tree where a house stands, nor on the clifftop between the bastion and the city, where they would hide it)
  prep() { vnTextures(); this.groundTex = TX.vnGround; },
  build: K => vnBuild(K), update(dt) { vnUpdate(this, dt); },
};
// the sunset light: a low warm sun out over the sea to the west, a teal sky, light fog
if (bkOwn('vinyamar')) { const c = BELV.find(c => c.loc === 'vinyamar'); c.env = THEMES.bel_vinyamar.env = { sky: [0x6aa8b8, 0xb8d0c8, 0xf4d8a4, 0xfdca7b], fog: [150, 650], fogC: 0xecd8b4, amb: [0x9a98a8, .55], hemi: [0xfff0d8, 0x4a6a5a, .6], sun: [0xffd8a0, 1.08], east: [0x8ad0c8, .2], cloud: 0xfde0b0, bloom: .4, sunDir: [100, 38, 10] }; }
// its own ground: pale and plain, so the grass and the sand take their colour from it
function vnTextures() { if (TX.vnGround) return; TX.vnGround = hdTex(256, 256, g => { g.fillStyle = '#d8d8c8'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1800; i++) { const x = sr() * 256, y = sr() * 256, r = 1 + sr() * 5, v = 190 + (sr() * 60 | 0); g.fillStyle = `rgba(${v},${v},${v - 14},.35)`; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } }); }
// each frame: the houses near and far, the gorge's pool; and anyone in the sea is put back where they last stood (by the quay, from the cave's ledge)
function vnUpdate(S, dt) {
  if (S.wc) S.wc.update(); if (S.rip) { S.rip.offset.y -= dt * .3; } if (state !== 'play' || !LV.layout || LV.layout.bk !== S) return;
  S.at_ = (S.at_ || 0) - dt; if (P.ground && S.at_ <= 0) { S.at_ = .25; const q = bkPad(S, P.s, P.x); if (q && q[2] !== 'ledge' && Math.abs(q[0] - P.y) < 1.2) S.last = [P.s, P.x, P.y]; }
  if (P.y < VN.SEA - .9) { const b = P.x < -18 && P.s < -30 ? [-41.5, -18, 1.8] : S.last || [-33, 0, 1.5]; P.s = b[0]; P.x = b[1]; P.y = b[2] + .05; P.vs = P.vx = P.vy = 0; P.invT = 1; cam.snap = true; gs.falls = (gs.falls || 0) + 1; }
}
function vnBuild(K) {
  const { S, L, B, at, wall, box, cyl, cone, dome, glow, pillar, clearOf, onWay, tuft, fall, stone, stoneHi, stoneLo, roofM, rockM, dark, sweep, child, edgeWalls, outline, balu, mossRuns, fwd, side } = K, PI = Math.PI;
  const C = S.wc = wcCity(K, { pal: VN_PAL }), HO = S.HO = [], NT = [], nat = (s, x) => S.natural(s, x)[0];
  const tree = (s, x, y, h) => { if (K.elf) K.elf(s, x, y, h); else { const q = tw(s, x, y); NT.push([q.x, q.y, q.z, h * .6, h, [0xffffff, 0xe8f4d0, 0xfff4d4][NT.length % 3]]); } };
  const keep = (s, x, r, id = 'b') => HO.push([s, x, r, id]);
  // the snail-shell scroll, Ulmo's sea carved in stone: a spiral rolled in on itself, standing on wall ends, newels and gables (size: its height)
  const scrollG = (() => { const pts = []; for (let k = 0; k <= 64; k++) { const t = k / 64 * 2.6 * PI, r = .5 * Math.exp(-t * .22); pts.push(new V3(Math.cos(t) * r, .5 + Math.sin(t) * r, 0)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .085, 6, false); })();
  const scroll = (s, x, y, h, a) => { const q = tw(s, x, y), m = part(scrollG, stoneHi, scene, q.x, q.y, q.z, h, h, h); m.rotation.y = a; return m; };
  // a run of points along one edge of a way ([s, x, out s, out x, level, on the inside of a bend]), as the kit makes them
  const sideOf = (R_, sd) => { const P_ = R_.pts; return P_.map((p, i) => { const nb = P_[Math.min(i + 1, P_.length - 1)], pb = P_[Math.max(i - 1, 0)], ds = nb[0] - pb[0], dx = nb[1] - pb[1], l = Math.hypot(ds, dx) || 1, os = -dx / l * sd, ox = ds / l * sd; return [p[0] + os * R_.hw, p[1] + ox * R_.hw, os, ox, p[2], ngOnRib(R_, p[0] + os * R_.hw, p[1] + ox * R_.hw)[0] < R_.hw - .12]; }); };
  const RIB = id => S.RIB.find(R => R.id === id), CRT = id => S.courts.find(c => c.id === id);
  const ringPts = c => outline(c.s, c.x, (s, x) => bkOvalR(c, s, x) < 1, c.a, c.b).map(p => [...p, c.y]);

  // --- the bridge over the gorge: one great round arch of voussoirs, a span of about 10 m, the fall dropping behind it; a balustrade along it, scrolls on its ends
  { const b = S.bridges[0], len = Math.hypot(b.s1 - b.s0, b.x1 - b.x0), ds = (b.s1 - b.s0) / len, dx = (b.x1 - b.x0) / len, ns = -dx, nx = ds, foot = 1.5, cw = 5.1, oh = b.y - 2.4 - foot, th = b.hw * 2 + .6, sp = oh - cw;
    const m = wall(b.s0, b.x0, b.s1, b.x1, foot, b.y - foot, th, { ops: [[len / 2, cw, oh, 'round']], solid: false, bands: [b.y - foot - .55], keys: false, bevel: .12 });
    for (const z of [th / 2 - .06, -th / 2 - .3]) { K.archRing(m, len / 2, cw, oh, 'round', 1, .36, z); for (let k = 0; k <= 16; k++) { const a = PI - k / 16 * PI, vb = child(m, GEO_BOX, k % 2 ? stoneLo : stoneHi, len / 2 + Math.cos(a) * (cw + .5), sp + Math.sin(a) * (cw + .5), z + .18, k === 8 ? 1.25 : .98, k === 8 ? 1.5 : 1.12, .44); vb.rotation.z = a - PI / 2; } }
    const PL = [(f, t) => [-.04, t - .05], (f, t) => [-.04, t + .16], (f, t) => [-.5, t + .16], (f, t) => [-.5, t - .05]], RL = [(f, t) => [-.06, t + .78], (f, t) => [-.06, t + .9], (f, t) => [-.16, t + 1.02], (f, t) => [-.38, t + 1.02], (f, t) => [-.48, t + .9], (f, t) => [-.48, t + .78]];
    for (const sd of [-1, 1]) { const o = sd * (b.hw + .3), run = []; for (let u = 0; u <= len + .01; u += len / 24) run.push([b.s0 + ds * u + ns * o, b.x0 + dx * u + nx * o, ns * sd, nx * sd, b.y - 1, b.y]); sweep(run, PL, stoneHi); sweep(run, RL, stoneHi);
      for (let u = .3; u < len - .2; u += .34) balu.push([b.s0 + ds * u + ns * (o - sd * .27), b.x0 + dx * u + nx * (o - sd * .27), b.y + .16]); for (let u = .4; u < len; u += .7) { const s = b.s0 + ds * u + ns * o, x = b.x0 + dx * u + nx * o; B.push([s - .35, s + .35, x - .35, x + .35, b.y + 1.2, 'wall', b.y - 2]); }
      for (const u of [0, len]) { cyl(b.s0 + ds * u + ns * o, b.x0 + dx * u + nx * o, b.y - .2, .42, .46, 1.4, stoneHi, 12); scroll(b.s0 + ds * u + ns * (o + sd * .1), b.x0 + dx * u + nx * (o + sd * .1), b.y + 1.15, 1.5, Math.atan2(nx, ns) + PI / 2); } }
    K.paveStrip([[b.s0, b.x0], [lerp(b.s0, b.s1, .5), lerp(b.x0, b.x1, .5)], [b.s1, b.x1]], b.hw - .05, () => b.y, 0);
    (L.spans = L.spans || []).push({ s0: b.s0, x0: b.x0, s1: b.s1, x1: b.x1, L: len, hw: b.hw - .1, ia: b.ia, ib: b.ib, yAt: () => b.y }); }
  // --- the stream: along its ravine to the lip, the fall sheer into the gorge behind the arch, white water and mist at its foot, the pool, the stream on down the gorge to the cove
  const ribbon = (pts, hw, col, op) => { const crv = new THREE.CatmullRomCurve3(pts.map(([s, x]) => new V3(s, 0, x))), n = Math.ceil(crv.getLength() / .8), pos = [], idx = [], uv = []; for (let i = 0; i <= n; i++) { const p = crv.getPointAt(i / n), t = crv.getTangentAt(i / n); for (const sd of [-1, 1]) { const s = p.x - t.z * sd * hw, x = p.z + t.x * sd * hw, q = tw(s, x, Math.max(at(s, x), at(p.x, p.z)) + .22); pos.push(q.x, q.y, q.z); uv.push(sd < 0 ? 0 : 1, i / 6); } if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const t_ = TX.ngFall.clone(); t_.needsUpdate = true; t_.wrapS = t_.wrapT = THREE.RepeatWrapping; K.BKT.falls.push(t_);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t_, color: col, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide })); m.userData.keep = true; scene.add(m); };
  ribbon(VN.STREAM, 1.6, 0xa8e0e0, .85); ribbon(VN.GORGE.slice(0, -1).map(p => [p[0], p[1]]).concat([[-29, 2]]), 1.9, 0xb8ecec, .8);
  { const [ls, lx] = VN.GORGE[0], [s2, x2] = VN.GORGE[1], l = Math.hypot(s2 - ls, x2 - lx), d = [(s2 - ls) / l, (x2 - lx) / l], top = at(ls - d[0] * 1.4, lx - d[1] * 1.4) - .15;
    fall(ls + d[0] * .2, lx + d[1] * .2, top, VN.GORGE[0][2] + .3, d, 3.4); fall(ls + d[0] * .2 + d[1] * 1.6, lx + d[1] * .2 - d[0] * 1.6, top - .4, VN.GORGE[0][2] + .3, d, 1.4);
    const rip = TX.ngRipple.clone(); rip.needsUpdate = true; rip.wrapS = rip.wrapT = THREE.RepeatWrapping; rip.repeat.set(2, 2); S.rip = rip; const pm = new THREE.Mesh(new THREE.CircleGeometry(3.6, 28).rotateX(-PI / 2), new THREE.MeshPhongMaterial({ map: rip, color: 0x8ee4e0, emissive: 0x174a48, specular: 0xfff4e0, shininess: 80, transparent: true, opacity: .9 }));
    tw(ls + d[0] * 2.6, lx + d[1] * 2.6, VN.GORGE[0][2] + .45, pm.position); pm.userData.keep = true; scene.add(pm);
    for (let k = 0; k < 22; k++) { const t = k / 21, i = Math.min(VN.GORGE.length - 2, (t * (VN.GORGE.length - 1)) | 0), f = t * (VN.GORGE.length - 1) - i, A = VN.GORGE[i], Bq = VN.GORGE[i + 1], s = lerp(A[0], Bq[0], f), x = lerp(A[1], Bq[1], f), w = lerp(A[3], Bq[3], f), e = [Bq[0] - A[0], Bq[1] - A[1]], el = Math.hypot(...e);
      for (const sd of [-1, 1]) { const o = w + rand(1.6, 3), ps = s - e[1] / el * o * sd, px = x + e[0] / el * o * sd; if (onWay(ps, px) || !clearOf(ps, px, 2.4)) continue; pillar(ps, px, lerp(A[2], Bq[2], f) - 2, at(ps, px) + rand(-3, 1), rand(2.2, 3.4), { perch: true, solid: false }); } } }
  // --- the sea stacks off the point and the headland's rocks, waves breaking white round them
  for (const [s, x, r, h] of [[-30, -70, 6, 18], [-46, -60, 4.5, 11], [-14, -82, 5, 14], [10, -86, 4, 9], [-56, -36, 3.5, 7], [-58, -20, 5, 10]]) pillar(s, x, -8, h, r, { solid: false });
  for (let a = -PI; a < PI; a += rand(.11, .18)) { const r = rand(54, 62), s = VN.H[0] + Math.cos(a) * r * 1.05, x = VN.H[1] + Math.sin(a) * r * .95; if (at(s, x) > 12 || !clearOf(s, x, 6) || Math.hypot(s - VN.COVE[0], x - VN.COVE[1]) < VN.COVE[2] + 4 || x > -24 && s < -38) continue; pillar(s, x, -8, Math.max(4, at(s, x) + rand(-2, 6)), rand(4, 7.5), { solid: false }); }

  // --- the spiral-wound towers: slender, a stone ribbon wound up each two or three times; the two tallest an open lantern under a dome, the rest a tall green cap with a ball
  const helix = (r, h, turns) => { const pts = []; for (let k = 0; k <= turns * 40; k++) { const t = k / (turns * 40); pts.push(new V3(Math.cos(t * turns * 2 * PI) * r, t * h, Math.sin(t * turns * 2 * PI) * r)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 80, .34, 5, false); };
  const tall = [...VN.TOWERS].sort((a, b) => b[2] - a[2]).slice(0, 2);
  const spiralTower = (s, x, h) => { const y0 = at(s, x) - 2, H = h + 2, r = 2.3; cyl(s, x, y0, r * .86, r, H, stone, 20); const q = tw(s, x, y0 + 1); part(helix(r + .2, H - 3, 2 + (h > 34 ? 1 : 0)), stoneHi, scene, q.x, q.y, q.z);
    cyl(s, x, y0 + H, r + .5, r + .3, .6, stoneHi, 20); for (let k = 0; k < 4; k++) { const a = k / 4 * 2 * PI + .5; scroll(s + Math.cos(a) * (r + .1), x + Math.sin(a) * (r + .1), y0 + H - .2, 1.3, a); }
    if (tall.some(t => t[0] === s && t[1] === x)) { for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI; cyl(s + Math.cos(a) * (r - .3), x + Math.sin(a) * (r - .3), y0 + H + .6, .22, .22, 3.2, stoneHi, 8); }
      cyl(s, x, y0 + H + 3.8, r + .4, r + .4, .5, stoneHi, 20); dome(s, x, y0 + H + 4.3, r + .1, stone); cyl(s, x, y0 + H + 4.3 + r, .1, .3, 2, stoneHi, 8); glow(s, x, y0 + H + 2.2, 0xffe0a0, 4, .5); }
    else { cyl(s, x, y0 + H + .6, r - .1, r, 2.2, stone, 20); for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI + .3; box(s + Math.cos(a) * (r - .04), x + Math.sin(a) * (r - .04), y0 + H + 1, .46, 1.2, .46, dark, -a); } cyl(s, x, y0 + H + 2.8, r + .35, r + .35, .4, stoneHi, 20); cone(s, x, y0 + H + 3.2, r + .25, r * 3.4, roofM, 20); }
    K.solidR(s, x, r, y0, y0 + H); keep(s, x, r + 1.6, 't'); };
  for (const [s, x, h] of VN.TOWERS) spiralTower(s, x, h);

  // --- Ulmo's scrolls as monuments: a stem rising from a plinth and curling over into a great snail-shell spiral, the tube about half a metre thick, moss on its top
  const monument = (s, x, y0, h, a) => { const R = h * .36, cy = h - R, pts = [], N = 70, tr = h * .036; for (let k = 0; k <= 8; k++) pts.push([0, k / 8 * cy * .96]);
    for (let k = 1; k <= N; k++) { const th = PI - k / N * 2.7 * PI, r = R * Math.exp(-.2 * (PI - th)); pts.push([R + Math.cos(th) * r, cy + Math.sin(th) * r]); }
    const crv = new THREE.CatmullRomCurve3(pts.map(([u, v]) => new V3(u - R * .55, v, 0))), g = new THREE.TubeGeometry(crv, 110, tr, 9, false), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = Math.floor(i / 10) / 110, c = crv.getPointAt(Math.min(1, t)), k = t < .1 ? 1.25 - t * 2.5 : Math.max(.35, 1 - (t - .1) * .7); p.setXYZ(i, c.x + (p.getX(i) - c.x) * k, c.y + (p.getY(i) - c.y) * k, c.z + (p.getZ(i) - c.z) * k); } g.computeVertexNormals();
    const q = tw(s, x, y0), m = part(g, stoneHi, scene, q.x, q.y, q.z); m.rotation.y = a; const pr = 1.05 + h * .05, gy = Math.min(K.footMin(s, x, pr * 1.6), y0) - 2;
    cyl(s, x, gy, pr, pr * 1.08, y0 - gy, stone, 18); cyl(s, x, y0 - .55, pr + .22, pr + .22, .32, stoneHi, 18); cyl(s, x, y0 - .2, pr + .1, pr + .3, .24, stoneHi, 18); cyl(s, x, gy, pr + .35, pr + .5, Math.max(.6, at(s, x) - gy + .3), stoneLo, 18);
    m.updateMatrixWorld(true); const run = []; for (let t = 0; t <= 1; t += .008) { const c = crv.getPointAt(t); if (c.y < cy + R * .55) { if (run.length > 3) break; run.length = 0; continue; } c.y += tr * (1 - Math.max(0, t - .1) * .7) * .9; run.push(c.applyMatrix4(m.matrixWorld).toArray()); } mossRuns.push({ w: tr * 2.2, pts: run });
    K.solidR(s, x, pr + .3, gy, y0 + h); keep(s, x, pr + 2); };
  for (const [s, x, y0, h, a] of VN.MON) monument(s, x, y0, h, a);

  // --- the city wall round the headland's cliffs, low, with rounded crenellations and little round turrets capped in green; along the east foot of
  //     the headland another, its gate tower shut
  const trace = (h, a0, a1, c = [20, -24]) => { const out = []; for (let a = a0; a <= a1; a += .006) { const cs = Math.cos(a), sn = Math.sin(a); if (nat(c[0] + cs * 2, c[1] + sn * 2) < h) { out.push(null); continue; } let lo = 2, hi = 3; while (hi < 95 && nat(c[0] + cs * hi, c[1] + sn * hi) >= h) { lo = hi; hi += 1; } if (hi >= 95) { out.push(null); continue; }
    for (let it = 0; it < 14; it++) { const m = (lo + hi) / 2; if (nat(c[0] + cs * m, c[1] + sn * m) >= h) lo = m; else hi = m; } out.push([c[0] + cs * lo, c[1] + sn * lo]); }
    const runs = []; let cur = null; out.forEach(p => { if (!p || cur && Math.hypot(p[0] - cur[cur.length - 1][0], p[1] - cur[cur.length - 1][1]) > 3) cur = null; if (!p) return; if (!cur) runs.push(cur = []); cur.push(p); }); return runs; };
  const resample = (run, st) => { const o = [run[0]]; let acc = 0; for (let i = 1; i < run.length; i++) { acc += Math.hypot(run[i][0] - run[i - 1][0], run[i][1] - run[i - 1][1]); if (acc >= st) { o.push(run[i]); acc = 0; } } if (acc > st * .4) o.push(run[run.length - 1]); return o; };
  { const WY = 4.6; for (const r0 of trace(WY, 3.42, 5.92)) { const r = resample(r0, 5.5).filter(([s, x]) => !onWay(s, x) && !bkPad(S, s, x)); if (r.length < 3) continue; K.curtain(r, WY + 3.4, 1.5, { bands: [] });
      let l = 0; r.forEach((p, i) => { if (i) l += Math.hypot(p[0] - r[i - 1][0], p[1] - r[i - 1][1]); if (i === 0 || i === r.length - 1 || l > 22) { l = 0; K.roundTower(p[0], p[1], WY - 1, 8.2, 1.75, { wins: 3, roofH: 4.6 }); keep(p[0], p[1], 3.2, 'w'); } });
      for (let i = 0; i + 1 < r.length; i++) for (let u = 0; u <= 1; u += .34) keep(lerp(r[i][0], r[i + 1][0], u), lerp(r[i][1], r[i + 1][1], u), 1.8, 'w'); } }
  { const EW = [[-14, 16.5], [-4, 18.2], [7, 19.6], [20, 19.8], [31, 18.4], [42, 14.5]], top = 15.2, [A, Bq] = [EW[2], EW[3]], gl = Math.hypot(Bq[0] - A[0], Bq[1] - A[1]); K.curtain(EW.slice(0, 3), top, 1.6, { bands: [] }); K.curtain(EW.slice(3), top, 1.6, { bands: [] });
    let g0 = 1e9; for (let u = 0; u <= 1; u += .1) g0 = Math.min(g0, at(lerp(A[0], Bq[0], u), lerp(A[1], Bq[1], u))); g0 -= 1.5; const gy = at(lerp(A[0], Bq[0], .5), lerp(A[1], Bq[1], .5));
    wall(A[0], A[1], Bq[0], Bq[1], g0, top + 1.4 - g0, 1.8, { cren: 'both', blind: [[gl / 2, 2.2, gy - g0 + 7.6, 'point', K.doorM]], bands: [top - g0 - .4] });   // (the east gate, shut)
    for (const [s, x] of [EW[0], EW[1], EW[4], EW[5]]) { K.roundTower(s, x, top - 4, 9, 2, { wins: 3, roofH: 5 }); keep(s, x, 3.4, 'w'); }
    const [gs, gx] = [lerp(A[0], Bq[0], .5), lerp(A[1], Bq[1], .5)]; for (const sd of [-1, 1]) { K.roundTower(gs + sd * 4.4, gx + .1, top - 6, 12.5, 2.4, { wins: 4, roofH: 6.2 }); keep(gs + sd * 4.4, gx, 4, 'w'); } scroll(gs, gx + 1.1, gy + 8.4, 1.8, PI / 2);
    for (let i = 0; i + 1 < EW.length; i++) for (let u = 0; u <= 1; u += .2) keep(lerp(EW[i][0], EW[i + 1][0], u), lerp(EW[i][1], EW[i + 1][1], u), 2.4, 'w'); }

  // --- the sea cave: the ledge's stone, the carved mouth with a pointed arch and Ulmo's scroll over it, the grotto's roof of rock, lit teal by the sea
  { const [cs, cx, ra, rb] = VN.CAVE, ms = -42.5, mx = -34.5, L2 = VN.LEDGE;
    const fm = wall(ms, mx - 4.2, ms, mx + 4.2, -2, 17.4, 1.3, { ops: [[4.2, 1.75, 9.1, 'point']], bands: [9.6], keys: true }); K.archRing(fm, 4.2, 1.75, 9.1, 'point', .55, .3, .6, stoneHi, 0); scroll(ms - .75, mx, 7.6, 2.3, 0); for (const sd of [-1, 1]) scroll(ms - .72, mx + sd * 3.4, 5.6, 1.2, sd > 0 ? 0 : PI);
    const lid = new THREE.SphereGeometry(1, 20, 8, 0, TAU, 0, PI / 2), lp = lid.attributes.position; for (let i = 0; i < lp.count; i++) { const k = 1 + .12 * Math.sin(lp.getX(i) * 7 + 1) * Math.cos(lp.getZ(i) * 6); lp.setXYZ(i, lp.getX(i) * k, lp.getY(i) * k, lp.getZ(i) * k); } lid.computeVertexNormals(); lid.setAttribute('color', new THREE.Float32BufferAttribute(new Array(lp.count * 3).fill(.82), 3));
    const q = tw(cs, cx, 7.6), lm = part(lid, rockM, scene, q.x, q.y, q.z, rb + .9, 2.6, ra + .9); lm.rotation.x = PI; pillar(cs, cx, 7.2, 16.8, 5.4, { perch: true, solid: false, ivy: false }); keep(cs, cx, 6.5, 'k');   // (the roof hanging down, turned over)
    for (const [s, x, c, z] of [[cs - 1, cx - 1.6, 0x5ee8e0, 6], [cs + 1.5, cx + 1.4, 0x48d8d8, 5], [cs - 2.6, cx + .2, 0x7af0e8, 4.4], [-35.3, -34.5, 0xffe8b0, 2.6]]) glow(s, x, z > 4 ? 1.2 : 3.2, c, z, .32);
    for (let x = L2[1] - .6; x > L2[2]; x -= rand(1.6, 2.4)) { if (L2[3].some(([a, b]) => x < a + .3 && x > b - .3)) continue; pillar(L2[0] - 2.4, x, -6, rand(.4, 1.6), rand(1.1, 1.8), { perch: true, solid: false, ivy: false }); } }

  // --- the houses, empty: terraces of green-roofed houses lining the ways and courts on the side the land rises, their fronts to the way (wcStreetFront),
  //     solid along their line so there's no way in among them; a balustrade where the land falls away. Then rows of houses round the headland, each
  //     row following the height it stands at, stepping up from the sea, their fronts downhill; a foundation under each where the ground drops away
  const padClear = (s, x, a, w, d, m, own) => { for (let u = -1; u <= 1; u += .34) for (let v = -1; v <= 1; v += .34) { const [p, q] = side(a, u * (w / 2 + m)), [p2, q2] = fwd(a, v * (d / 2 + m)), z = bkPad(S, s + p + p2, x + q + q2); if (z && z[2] !== own || bkOnBridge(S, s + p + p2, x + q + q2)) return false; } return true; };
  const hoClear = (s, x, a, w, d, id) => { for (const q of HO) { if (q[3] === id) continue; const ds = q[0] - s, dx = q[1] - x, u = Math.abs(-Math.sin(a) * ds + Math.cos(a) * dx), v = Math.abs(Math.cos(a) * ds + Math.sin(a) * dx); if (Math.hypot(Math.max(0, u - w / 2), Math.max(0, v - d / 2)) < q[2] - .7) return false; } return true; };
  let rid = 0; const fronts = (run, id, types, alt) => { const fid = 'f' + ++rid; let lb = 9; run.forEach((p, i) => { if (i) lb += Math.hypot(p[0] - run[i - 1][0], p[1] - run[i - 1][1]); if (lb < .7 && i < run.length - 1) return; lb = 0; B.push([p[0] + p[2] * .2 - .45, p[0] + p[2] * .2 + .45, p[1] + p[3] * .2 - .45, p[1] + p[3] * .2 + .45, p[4] + 12, 'wall', p[4] - 3]); });
    wcStreetFront(C, run.map(p => p.slice(0, 5)), { types: types.split(''), alt, seed: rid * 3 + 1, room: (s, x, a, w, d) => padClear(s, x, a, w, d, .1, id) && hoClear(s, x, a, w, d, fid), took: (s, x, r) => keep(s, x, r, fid), tree: (s, x, y) => tree(s, x, y, rand(5.5, 7.5)) }); };
  // an edge: where the land rises beside it, the houses' fronts; where it falls away, the kit's walls with a balustrade on top (or a low parapet)
  const edge = (pts, id, types, alt, para = 'bal', yOf = p => p[4]) => { const cls = pts.map(p => { if (p[5] === true) return 'W'; const y = yOf(p); for (const d of [.9, 1.8, 2.8]) { const q = bkPadExact(S, p[0] + p[2] * d, p[1] + p[3] * d); if (q && q[2] !== id) return 'W'; } const up = Math.max(nat(p[0] + p[2] * 4, p[1] + p[3] * 4), nat(p[0] + p[2] * 7, p[1] + p[3] * 7)); return up > y - 1.4 && nat(p[0] + p[2] * 2, p[1] + p[3] * 2) > 1 ? 'F' : 'W'; });
    const runs = []; let cur = null; cls.forEach((c, i) => { if (!cur || cur.c !== c) runs.push(cur = { c, pts: [] }); cur.pts.push(pts[i]); });
    for (let i = 0; i < runs.length; i++) { const r = runs[i]; let len = 0; for (let j = 1; j < r.pts.length; j++) len += Math.hypot(r.pts[j][0] - r.pts[j - 1][0], r.pts[j][1] - r.pts[j - 1][1]); if (r.c === 'F' && len < 3.2) r.c = 'W'; }
    const merged = []; for (const r of runs) { const l = merged[merged.length - 1]; if (l && l.c === r.c) l.pts.push(...r.pts); else merged.push({ c: r.c, pts: [...r.pts] }); }
    for (const r of merged) { const P_ = r.pts.map(p => [p[0], p[1], p[2], p[3], yOf(p), p[5]]); if (r.c === 'F' && P_.length > 2) fronts(P_, id, types, alt); else if (P_.length > 2) edgeWalls(P_, id, p => p[4], () => para); } };
  // the quay: its arcade along the landward side (the townhouse of the kit, its arcade on the quay: a warehouse now, crates and rope in its arches), its stone faces to the water
  const qc = CRT('quayc'), qRing = ringPts(qc), wet = p => nat(p[0] + p[2] * 1.6, p[1] + p[3] * 1.6) < .6;
  { const land = qRing.filter(p => !wet(p) && (p[2] > .25 || p[3] < -.5) && p[1] < -6.5); if (land.length > 3) fronts(land.map(p => [...p.slice(0, 4), qc.y, false]), 'quayc', '3', []);
    const CRATE = lam(0x9a7650, { emissive: 0x140c06 }), ROPE = lam(0xc8a878, { emissive: 0x1a1408 }); for (let i = 2; i < land.length - 2; i += 6) { const p = land[i], s = p[0] + p[2] * 1, x = p[1] + p[3] * 1; if (i % 12 < 6) { box(s, x, qc.y, 1, .9, 1, CRATE, rand(0, 1)); box(s + .2, x - .6, qc.y, .8, .7, .8, CRATE, rand(0, 1)); if (Math.random() < .5) box(s, x, qc.y + .9, .7, .6, .7, CRATE, rand(0, 1)); } else { const q = tw(s, x, qc.y + .12), t = part(new THREE.TorusGeometry(.42, .12, 6, 16), ROPE, scene, q.x, q.y, q.z); t.rotation.x = PI / 2; const q2 = tw(s, x, qc.y + .34); part(new THREE.TorusGeometry(.36, .11, 6, 16), ROPE, scene, q2.x, q2.y, q2.z).rotation.x = PI / 2; } } }
  const face = (run, top, foot = -3.6) => { sweep(run.map(p => [p[0], p[1], p[2], p[3], foot, top]), [(f, t) => [.02, f], (f, t) => [.02, t - .3], (f, t) => [.12, t - .18], (f, t) => [.12, t + .02], (f, t) => [-.32, t + .06], (f, t) => [-.36, t - .05]], stone); };
  const bollard = (s, x, y) => { cyl(s, x, y, .2, .24, .62, stoneHi, 10); const q = tw(s, x, y + .66); part(new THREE.SphereGeometry(.24, 10, 6), stoneHi, scene, q.x, q.y, q.z); B.push([s - .25, s + .25, x - .25, x + .25, y + .8, 'wall', y - 1]); };
  { let run = []; const done = () => { if (run.length > 2) { face(run, qc.y); for (let i = 3; i < run.length - 2; i += 11) bollard(run[i][0] - run[i][2] * .5, run[i][1] - run[i][3] * .5, qc.y); } run = []; };
    for (const p of qRing) { const j = bkPadExact(S, p[0] + p[2] * .8, p[1] + p[3] * .8); if (wet(p) && (!j || j[2] === 'quayc')) run.push(p); else done(); } done();
    for (const [sd, x] of [[1, -9.6], [-1, -1.8]]) { for (let k = 0; k < 6; k++) box(-44.9 - k * .42, x, qc.y - .3 - k * .38, 2.4, .32, .5, stoneHi); }   // (steps down into the water off the quay's seaward face)
    for (const x of [-19, -12.5, -6]) { const q = tw(-44.62, x, qc.y - .5), t = part(new THREE.TorusGeometry(.26, .05, 6, 14), K.ironM, scene, q.x, q.y, q.z); t.rotation.y = PI / 2; }   // (iron rings to moor to)
    { const x = -20.2; for (const o of [-.4, .4]) cyl(-44.66, x + o, -3, .05, .05, 5.2, K.ironM, 6); for (let y = -2.6; y < 1.8; y += .42) box(-44.66, x, y, .9, .05, .06, K.ironM); } }   // (a ladder down the quay's face)
  // the two stone jetties out into the bay: faces down into the water, bollards along them, steps off their ends
  for (const id of ['jetW', 'jetE']) { const R_ = RIB(id); for (const sd of [-1, 1]) { const run = sideOf(R_, sd); face(run, R_.pts[0][2]); for (let i = 4; i < run.length - 2; i += 9) bollard(run[i][0] - run[i][2] * .45, run[i][1] - run[i][3] * .45, R_.pts[0][2]); }
    const e = R_.pts[R_.pts.length - 1]; face([[e[0], e[1] + R_.hw, -1, 0, e[2]], [e[0], e[1], -1, 0, e[2]], [e[0], e[1] - R_.hw, -1, 0, e[2]]], e[2]); for (let k = 0; k < 6; k++) box(e[0] - .3 - k * .4, e[1], e[2] - .3 - k * .38, 2.2, .32, .5, stoneHi); }
  // the lower town along the quay stair, the tower square, the two lanes and the upper town's court: fronts where the land rises, walls where it falls
  for (const sd of [-1, 1]) edge(sideOf(RIB('quay'), sd), 'quay', '8878', ['g']);
  edge(ringPts(CRT('square')), 'square', '38833', ['3', 'g'], 'bal', () => CRT('square').y);
  for (const sd of [-1, 1]) edge(sideOf(RIB('laneW'), sd), 'laneW', '83', ['3', 'g']);
  for (const sd of [-1, 1]) edge(sideOf(RIB('laneE'), sd), 'laneE', '88', ['g']);
  edge(ringPts(CRT('eastc')), 'eastc', '83', ['g'], 'bal', () => CRT('eastc').y);
  // the rows round the headland, each at its height: the sea city's houses mostly, a plain one or a gabled one with its turrets here and there
  { const KINDS = ['8a', '8b', '7a', '8c', '8a', '5a', '8b', '7c', '8c', '8a', '7a', '8b']; let n = 0, kn = 0;
    const town = (s, x) => (Math.hypot((s - VN.H[0]) / 1.05, (x - VN.H[1]) / .95) < 56 || s > -18 && s < 46) && x < 13 && Math.hypot((s - VN.COVE[0]) / 1.15, x - VN.COVE[1]) > VN.COVE[2] + 3 && !(s > 43 && x > -38 && x < 12) && !(s < -28 && x > -44 && x < -17);   /* (the north kept for the hall, the cave's cliff left bare) */
    for (const hy of VN.ROWS) for (const r0 of trace(hy, 0, TAU)) { const r = resample(r0, .5); if (r.length < 12) continue; const Lr = [0]; for (let i = 1; i < r.length; i++) Lr.push(Lr[i - 1] + Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]));
      const atL = l => { let i = 1; while (i < r.length - 1 && Lr[i] < l) i++; const f = clamp((l - Lr[i - 1]) / (Lr[i] - Lr[i - 1] || 1), 0, 1); return [lerp(r[i - 1][0], r[i][0], f), lerp(r[i - 1][1], r[i][1], f)]; };
      for (let l = rand(0, 4); l < Lr[Lr.length - 1] - 4 && n < 220;) { const k = KINDS[kn % KINDS.length], [w, d0] = wcSize(k), [s, x] = atL(l + w / 2), gs = nat(s + 1, x) - nat(s - 1, x), gx = nat(s, x + 1) - nat(s, x - 1), sl = Math.hypot(gs, gx) / 2, a = Math.atan2(-gx, -gs);
        let ok = sl > .12 && sl < 2.1 && town(s, x), f = 1, cs = s, cx = x, lo = 1e9, why = ok ? '' : sl > .12 && sl < 2.1 ? 't' : 's'; if (ok) { ok = false; for (const f_ of [1, .78, .6]) { const d = d0 * f_, [bs, bx] = fwd(a, -d / 2); cs = s + bs; cx = x + bx; if (!town(cs, cx)) { why = 't'; continue; } if (!padClear(cs, cx, a, w, d, .3, null)) { why = 'p'; continue; } if (!hoClear(cs, cx, a, w - .3, d - .4, null)) { why = 'h'; continue; }   /* (shallower where it must be, to fit between the ways and the row above) */
          lo = 1e9; for (const [u, v] of [[-.5, 0], [.5, 0], [-.5, -1], [.5, -1], [0, -.5], [0, 0]]) { const [p, q] = side(a, u * w), [p2, q2] = fwd(a, v * d); lo = Math.min(lo, at(s + p + p2, x + q + q2)); } if (hy - lo > 11 || lo < 1) { why = 'd'; continue; } f = f_; ok = true; break; } }
        if (!ok) { l += 1.2; continue; } const d = d0 * f; if (hy - lo > 4.4) C.at('box', 'lo', cs, cx, lo - 1, w - .1, hy - 4.4 - lo + 1.2, d - .1, a);
        C.put(k, s, x, hy - .15, a, 1, 1 + (kn % 3) * .06, f, [0xffffff, 0xfff4e6, 0xf6f0e6][kn % 3]); { const [p, q] = fwd(a, -Math.min(d, 9) * .25); keep(s + p, x + q, Math.min(w, d * .5) / 2 + .2, 'c'); } n++; kn++; l += w + (kn % 4 === 0 ? 2.6 : .25); } }
    S.nHouses = n; }

  // --- Turgon's hall after the forecourt painting and the plan: its gable front to the forecourt, running back north to a rounded apse set against the rising
  //     ground under Mount Taras. The porch with its three pointed doorways (the middle one the way in), the great traceried window over it with a rose in its
  //     head, buttresses between the bays each topped by a slender pinnacle ending in Ulmo's scroll, cresting up the gable's edges, scrolls at its feet and peak;
  //     five bays of tall two-light windows down each side, a steep green roof with a carved ridge; the windows glowing faintly from within (all one piece of
  //     the city's stonework). Local to it: x east, z south (its front at z 0), y from its floor
  { const { F, W, L, H, GH, AP } = VN.HALL, hw = W / 2, th = 1.2, Y = VN.FY, GL = [], P_ = (lx, lz) => [F[0] - lz, F[1] + lx];
    C.piece(M => {
      const shp = (outline, holes) => { const sh = new THREE.Shape(); sh.moveTo(...outline[0]); for (const p of outline.slice(1)) sh.lineTo(...p); for (const [cx, y0, w, h] of holes) { const pts = mgArchPts(w, h, 6), p = new THREE.Path(); p.moveTo(cx + pts[0][0], y0 + pts[0][1]); for (const q of pts.slice(1)) p.lineTo(cx + q[0], y0 + q[1]); sh.holes.push(p); } return sh; };
      const slab = (outline, holes, d, L_, x = 0, y = 0, z = 0, ry = 0) => M.at(new THREE.ExtrudeGeometry(shp(outline, holes), { depth: d, bevelEnabled: false, curveSegments: 3 }).translate(0, 0, -d), L_, x, y, z, 1, 1, 1, ry);
      const fill = (cx, y0, w, h, z, L_, ry = 0) => M.at(mgArchFill(w, h), L_, cx, y0, z, 1, 1, 1, ry), ring = (cx, y0, w, h, t, d, z, ry = 0) => M.at(mgArchRing(w, h, t, d), 'hi', cx, y0, z, 1, 1, 1, ry);
      const scr = (x, y, z, k, ry = 0) => M.at('scroll', 'hi', x, y, z, k, k, k, ry), pin = (x, y, z, k = 1) => { M.at('cyl', 'hi', x, y, z, .42 * k, 2.2 * k, .42 * k); M.at('cone', 'hi', x, y + 2.2 * k, z, .5 * k, 1.4 * k, .5 * k); scr(x, y + 3.4 * k, z, 1.15 * k); };
      // the front, and the great window over the porch: three lights under a rose, glowing; the doors behind the porch
      const GW = [0, 9.8, 3, 10.4]; slab([[-hw, -4], [hw, -4], [hw, H], [0, H + GH], [-hw, H]], [[0, 0, 2, 8], [-5, 0, 1.25, 6], [5, 0, 1.25, 6], GW, [-10.3, 1.4, .72, 5.2], [10.3, 1.4, .72, 5.2], [-10.3, 9.4, .72, 4.6], [10.3, 9.4, .72, 4.6]], th, 'mar');
      fill(0, GW[1], GW[2], GW[3], -th + .15, 'winG'); ring(0, GW[1], GW[2], GW[3], .42, .5, -.1); for (const x of [-1, 1]) M.at('box', 'hi', x, GW[1], -.4, .2, 6.2, .3); for (const x of [-2, 0, 2]) ring(x, GW[1] + 3.8, .78, 2.4, .14, .26, -.35);
      { const ry_ = GW[1] + 7.5, r = 1.45; M.at(new THREE.TorusGeometry(r, .16, 6, 24), 'hi', 0, ry_, -.35); for (let k = 0; k < 8; k++) M.at('box', 'hi', 0, ry_, -.35, .12, r, .12, 0, 0, k / 8 * TAU); M.at(new THREE.TorusGeometry(.5, .12, 6, 16), 'hi', 0, ry_, -.3); }
      for (const [x, w, h] of [[0, 2, 8], [-5, 1.25, 6], [5, 1.25, 6]]) { fill(x, 0, w, h, -th * .6, 'door'); ring(x, 0, w, h, .32, .3, .05); M.at('box', 'woodD', x, 0, -th * .6 + .05, .1, h * .82, .08); }
      for (const x of [-10.3, 10.3]) for (const [y, h] of [[1.4, 5.2], [9.4, 4.6]]) { fill(x, y, .72, h, -th + .15, 'winG'); ring(x, y, .72, h, .2, .3, 0); }
      // the porch: three pointed doorways, a gable over the middle one, buttresses at its corners with pinnacles and scrolls
      const PD = 3.6; slab([[-7, -4], [7, -4], [7, 9.4], [-7, 9.4]], [[0, 0, 2, 8], [-5, 0, 1.25, 6], [5, 0, 1.25, 6]], .8, 'mar', 0, 0, PD); for (const [x, w, h] of [[0, 2, 8], [-5, 1.25, 6], [5, 1.25, 6]]) { ring(x, 0, w, h, .45, .4, PD + .1); }
      for (const sd of [-1, 1]) { M.at('box', 'mar', sd * 6.6, -4, PD / 2, .8, 13.4, PD); M.at('box', 'hi', sd * 7.4, -4, PD - .4, 1, 15.2, 1); pin(sd * 7.4, 11.2, PD - .4, .9); }
      M.at('box', 'hi', 0, 9.3, PD / 2, 14.6, .45, PD + .4); wcGable(M, 0, 9.7, PD + .15, 6.6, 3.9, .7); scr(0, 13.7, PD - .1, 1.4); for (let x = -6.4; x <= 6.41; x += 1.6) M.at('spike', 'hi', x, 9.75, PD + .1, .12, .6, .12);
      // the buttresses between the front's bays and at its corners, pinnacles ending in scrolls; cresting up the gable, scrolls at its feet and peak
      for (const x of [-12.4, -8.6, 8.6, 12.4]) { M.at('box', 'hi', x, -4, .8, 1.3, 9 + 4, 1.6); M.at('box', 'mar', x, 9, .55, 1.1, H - 9 + 2.2, 1.1); pin(x, H + 2.2, .55, Math.abs(x) > 10 ? 1.1 : .95); }
      for (const sd of [-1, 1]) { for (let k = 1; k < 9; k++) { const t = k / 9, x = sd * hw * (1 - t), y = H + GH * t + .55; M.at('spike', 'hi', x, y, -.3, .14, .7, .14); M.at('ball', 'hi', x, y + .05, -.3, .16); } scr(sd * (hw + .3), H + .2, .25, 1.6, sd > 0 ? 0 : Math.PI); }
      scr(0, H + GH + .3, -.4, 2.4); M.at('box', 'hi', 0, H - .4, -.4, W + .6, .5, .9);
      // the back gable over the apse, plain; the side walls in five bays, a two-light window in each under a little rose, buttresses between with scrolls
      slab([[-hw, -4], [hw, -4], [hw, H], [0, H + GH], [-hw, H]], [], th, 'mar', 0, 0, -L, Math.PI);
      const nb = 5, bay = (L - 2.4) / nb; for (const sd of [-1, 1]) { const ry = sd * Math.PI / 2;
        M.at('box', 'mar', sd * (hw - th / 2), -4, -L / 2, th, 8.4, L); M.at('box', 'hi', sd * (hw + .1), H - .5, -L / 2, .9, .55, L + .4); M.at('box', 'hi', sd * (hw + .05), 4.15, -L / 2, .7, .3, L);
        for (let k = 0; k < nb; k++) { const z = -1.2 - (k + .5) * bay; M.at(wcPlate(+bay.toFixed(2), H - 4.4, 1.55, 8.6, th), 'mar', sd * hw, 4.4, z, 1, 1, 1, ry); fill(sd * (hw - th + .3), 4.4, 1.55, 8.6, z, 'winG', ry); M.at('box', 'hi', sd * (hw - .35), 4.4, z, .4, 5.6, .2); for (const o of [-.78, .78]) ring(sd * (hw - .4), 4.4 + 3.4, .66, 2.2, .12, .3, z + o, ry); M.at(new THREE.TorusGeometry(.5, .11, 6, 16), 'hi', sd * (hw - .35), 4.4 + 6.9, z, 1, 1, 1, ry); }
        for (let k = 0; k <= nb; k++) { const z = -1.2 - k * bay; M.at('box', 'hi', sd * (hw + .7), -4, z, 1.6, 4 + H * .55, 1.1); M.at('box', 'mar', sd * (hw + .45), H * .55, z, 1.1, H * .45 + 1.6, .95); pin(sd * (hw + .45), H + 1.6, z, .85); } }
      // the roof: steep, green, its ridge carved; the apse's half-cone below it
      { const ta = Math.atan2(GH, hw), u = (hw + 1) / 2; for (const sd of [-1, 1]) M.at('box', 'roof', sd * u, H + GH - u * Math.tan(ta) + .05, -L / 2 + .3, (hw + 1) / Math.cos(ta) + .3, .45, L + 1.4, 0, 0, -sd * ta);
        M.at('box', 'hi', 0, H + GH + .1, -L / 2 + .3, .5, .45, L + 1.6); for (let z = .4; z > -L; z -= 1.3) { M.at('spike', 'hi', 0, H + GH + .5, z, .13, .8, .13); M.at('ball', 'hi', 0, H + GH + .55, z, .15); } }
      { const n = 7, r = AP; for (let k = 0; k < n; k++) { const a0 = k / n * Math.PI, a1 = (k + 1) / n * Math.PI, am = (a0 + a1) / 2, w = 2 * r * Math.sin(Math.PI / n / 2) + .1, x = Math.cos(am) * r * Math.cos(Math.PI / n / 2), z = -L - Math.sin(am) * r * Math.cos(Math.PI / n / 2), ry = Math.atan2(Math.cos(am), -Math.sin(am));   /* (facing out from the apse) */
          M.at(wcPlate(+w.toFixed(2), H + 4, .55, 11, 1), 'mar', x, -4, z, 1, 1, 1, ry); fill(x - Math.sin(ry) * .7, 2.2, .55, 8.8, z - Math.cos(ry) * .7, 'winG', ry); if (k) { M.at('box', 'hi', Math.cos(a0) * (r + .4), -4, -L - Math.sin(a0) * (r + .4), 1, H + 4.6, 1, -a0); pin(Math.cos(a0) * (r + .4), H + .6, -L - Math.sin(a0) * (r + .4), .8); } }
        M.at(new THREE.LatheGeometry([[r + .9, 0], [r * .7, 3.2], [r * .38, 6.2], [0, 8.6]].map(p => new THREE.Vector2(...p)), 14, Math.PI / 2, Math.PI), 'roof', 0, H - .1, -L); }
    }, F[0], F[1], Y, Math.PI);
    // the hall solid, its porch too; the windows' glow from within, in one batch
    B.push([F[0], F[0] + L + AP, F[1] - hw - .8, F[1] + hw + .8, Y + H, 'wall', Y - 4], [F[0] - 3.9, F[0], F[1] - 7.6, F[1] + 7.6, Y + 9.5, 'wall', Y - 4]);
    for (const sd of [-1, 1]) for (let k = 0; k < 5; k++) GL.push([F[0] + 1.2 + (k + .5) * (L - 2.4) / 5, F[1] + sd * (hw + .6), Y + 9, 5.5, 0xffd8a0, .22]);
    GL.push([F[0] - .4, F[1], Y + 15, 9, 0xffd8a0, .26]); K.S.hallGlow = mgGlows(GL, C.c0); }
  // --- the forecourt after its painting: paved in courses, Ulmo's spirals inlaid in gold-ochre with ribbons curving from them to the stair and the door;
  //     a balustrade of pierced pointed tracery along its open south side with a scroll on every post; cloisters of pointed arches on slender columns down
  //     its west side, the city and the sea through them, and its east, green lean-to roofs over them, their floor the court's. Its walls below are the kit's
  { const fc = CRT('forecourt'), y = fc.y, ring = ringPts(fc), M = C.st(fc.s, fc.x), P3 = (s, x, yy) => [-x, yy, s], other = p => { for (const d of [.8, 1.6, 2.6]) { const q = bkPadExact(S, p[0] + p[2] * d, p[1] + p[3] * d); if (q && q[2] !== 'forecourt') return true; } return !!bkOnBridge(S, p[0] + p[2] * 1.2, p[1] + p[3] * 1.2); };
    edgeWalls(ring.map(p => [p[0], p[1], p[2], p[3], y]), 'forecourt', () => y, () => 'none');
    const along = (pts, st) => { const o = [], L_ = [0]; for (let i = 1; i < pts.length; i++) L_.push(L_[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const T = L_[L_.length - 1], n = Math.max(1, Math.round(T / st)); for (let k = 0; k <= n; k++) { const l = k / n * T; let i = 1; while (i < pts.length - 1 && L_[i] < l) i++; const f = clamp((l - L_[i - 1]) / (L_[i] - L_[i - 1] || 1), 0, 1), A = pts[i - 1], Bq = pts[i], ns = lerp(A[2], Bq[2], f), nx = lerp(A[3], Bq[3], f), m = Math.hypot(ns, nx) || 1; o.push([lerp(A[0], Bq[0], f), lerp(A[1], Bq[1], f), ns / m, nx / m]); } return o; };
    const solidAt = (s, x, r, top) => B.push([s - r, s + r, x - r, x + r, top, 'wall', y - 2]);
    // a stretch of the pierced tracery balustrade between two points on the edge (o: how far in from it)
    const tracery = (a, b, o = .3) => { const as = a[0] - a[2] * o, ax = a[1] - a[3] * o, bs = b[0] - b[2] * o, bx = b[1] - b[3] * o, l = Math.hypot(bs - as, bx - ax); if (l < .5) return; const h = Math.atan2(bx - ax, bs - as) + Math.PI / 2, ms = (as + bs) / 2, mx = (ax + bx) / 2, n = Math.max(1, Math.round(l / .72));
      C.at('box', 'hi', ms, mx, y, l + .02, .2, .46, h); C.at('box', 'hi', ms, mx, y + .96, l + .06, .18, .4, h); for (let k = 0; k < n; k++) { const f = (k + .5) / n; C.at(wcPlate(+(l / n + .01).toFixed(2), .78, l / n * .28, .66, .14), 'mar', lerp(as, bs, f), lerp(ax, bx, f), y + .18, 1, 1, 1, h); }
      for (let u = 0; u <= l; u += .7) solidAt(lerp(as, bs, u / l), lerp(ax, bx, u / l), .28, y + 1.2); };
    const post = (p, o = .3, k = 1) => { const s = p[0] - p[2] * o, x = p[1] - p[3] * o, h = Math.atan2(p[3], p[2]); C.at('box', 'hi', s, x, y, .46, 1.18, .46, h); C.at('box', 'hi', s, x, y + 1.14, .56, .14, .56, h); C.at('scroll', 'hi', s, x, y + 1.24, .78 * k, .78 * k, .78 * k, h + Math.PI / 2); solidAt(s, x, .3, y + 1.4); };
    // the cloisters: a row of columns along the edge and one 4.6 m in, pointed arches between, a lean-to roof sloping to the court
    const cloister = (pts, open) => { const out = along(pts, 2.9), D = 4.6, top = 4.7; out.forEach((p, i) => { const s = p[0] - p[2] * .35, x = p[1] - p[3] * .35, is = p[0] - p[2] * (D + .35), ix = p[1] - p[3] * (D + .35);
        wcCol(M, -x, y, s, top - .3, .24); wcCol(M, -ix, y, is, top - .6, .22); solidAt(s, x, .3, y + 4); solidAt(is, ix, .3, y + 4); if (i === 0 || i === out.length - 1) for (const [a, b] of [[s, x], [is, ix]]) C.at('scroll', 'hi', a, b, y + top + .45, 1.1, 1.1, 1.1, Math.atan2(p[3], p[2]) + Math.PI / 2);
        if (!i) return; const q = out[i - 1], qs = q[0] - q[2] * .35, qx = q[1] - q[3] * .35, qis = q[0] - q[2] * (D + .35), qix = q[1] - q[3] * (D + .35), bw = Math.hypot(s - qs, x - qx), iw = Math.hypot(is - qis, ix - qix), ho = Math.atan2(p[3] + q[3], p[2] + q[2]);
        C.at(wcPlate(+(bw + .02).toFixed(2), top - .1, bw * .36, top - .8, .34), 'mar', (s + qs) / 2, (x + qx) / 2, y, 1, 1, 1, ho); C.at(wcPlate(+(iw + .02).toFixed(2), top - .4, iw * .35, top - 1.1, .3), 'mar', (is + qis) / 2, (ix + qix) / 2, y, 1, 1, 1, ho + Math.PI);
        const cs = (s + qs + is + qis) / 4, cx = (x + qx + ix + qix) / 4; C.at('box', 'roof', cs, cx, y + top - .05, bw + .3, .3, D + 1.4, ho, -Math.atan(.8 / D)); C.at('box', 'hi', (s + qs) / 2, (x + qx) / 2, y + top - .25, bw + .08, .34, .62, ho); C.at('box', 'hi', (is + qis) / 2, (ix + qix) / 2, y + top - .65, iw + .08, .3, .5, ho);
        if (open) tracery([qs, qx, q[2], q[3]], [s, x, p[2], p[3]], 0); else { C.at(wcPlate(+(bw + .02).toFixed(2), top - .1, .01, .01, .3), 'lo', (s + qs) / 2 + p[2] * .25, (x + qx) / 2 + p[3] * .25, y, 1, 1, 1, ho); for (let u = 0; u <= 1; u += .25) solidAt(lerp(qs, s, u), lerp(qx, x, u), .3, y + 4); } }); };
    const W_ = ring.filter(p => p[3] < -.74 && p[0] > 20 && p[0] < 43.2 && !other(p)).sort((a, b) => a[0] - b[0]), E_ = ring.filter(p => p[3] > .74 && p[0] > 18 && p[0] < 43.2 && !other(p)).sort((a, b) => a[0] - b[0]);
    if (W_.length > 4) cloister(W_, true); if (E_.length > 4) cloister(E_, false);
    // the south side and its corners, open over the city: the tracery, posts every two metres and more
    { const inC = p => W_.includes(p) || E_.includes(p); let run = []; const done = () => { if (run.length > 2) { const ps = along(run, 2.3); ps.forEach((p, i) => { post(p); if (i) tracery(ps[i - 1], p); }); } run = []; };
      const order = ring.map((p, i) => i), start = ring.findIndex(p => p[2] > .9); for (let k = 0; k < ring.length; k++) { const p = ring[(start + k) % ring.length]; if (p[2] > .25 || inC(p) || other(p)) done(); else run.push(p); } done(); }
    // Ulmo's spirals in the paving, and the ribbons linking them to the stair and the door
    const strip = (pts, w) => M.loft(pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ns = -(b[1] - a[1]) / l * w / 2, nx = (b[0] - a[0]) / l * w / 2; return [P3(p[0] + ns, p[1] + nx, y + .12), P3(p[0] - ns, p[1] - nx, y + .12)]; }), ['ochre']);
    const roundel = (cs, cx, R, a0) => { const sp = []; for (let k = 0; k <= 150; k++) { const t = k / 150, a = a0 + t * 2.6 * TAU, r = R * .9 * (1 - t * .92); sp.push([cs + Math.cos(a) * r, cx + Math.sin(a) * r]); } strip(sp, .2); const rg = []; for (let k = 0; k <= 64; k++) { const a = k / 64 * TAU; rg.push([cs + Math.cos(a) * R, cx + Math.sin(a) * R]); } strip(rg, .26); const r2 = rg.map(([s, x]) => [cs + (s - cs) * 1.12, cx + (x - cx) * 1.12]); strip(r2, .1); };
    const curve = (ctl, n = 60) => { const c = new THREE.CatmullRomCurve3(ctl.map(([s, x]) => new V3(s, 0, x))); return Array.from({ length: n + 1 }, (_, k) => { const p = c.getPointAt(k / n); return [p.x, p.z]; }); };
    const ribbon = (ctl) => { const P_ = curve(ctl), N_ = P_.map((p, i) => { const a = P_[Math.max(0, i - 1)], b = P_[Math.min(P_.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }); for (const o of [-.38, .38]) strip(P_.map((p, i) => [p[0] + N_[i][0] * o, p[1] + N_[i][1] * o]), .12); };
    const R1 = [22.5, -28, 2.6], R2 = [33.5, -14.5, 2.3], R3 = [37, -29.5, 2.9]; for (const [s, x, r] of [R1, R2, R3]) roundel(s, x, r, s * .7);
    ribbon([[17.4, -32.4], [19.6, -30.4], [R1[0] - 1.6, R1[1] - 1.9]]); ribbon([[R1[0] + 2, R1[1] + 1.6], [27, -23.5], [32, -22], [37.5, -22], [42.2, -22]]); ribbon([[27.6, -23.3], [29.8, -19], [R2[0] - 1.9, R2[1] - 1.2]]); ribbon([[33.4, -22.1], [34.4, -25.5], [R3[0] - 1.6, R3[1] + 2.3]]); }
  // the cove: the old wooden pier, broken, on its south side; boats drawn up on the sand; a line of posts along the beach, ropes sagging between them
  const wood = lam(0x8a6a48, { emissive: 0x140c06 });
  { const [s0, x0, len, a] = [-45, 12, 12, -PI * .45]; for (let u = 0; u < len; u += .9) { if (Math.random() < .3 || u > 5 && u < 7.4) continue; const s = s0 + Math.cos(a) * u, x = x0 + Math.sin(a) * u, pl = box(s, x, 1.1 - (u > 7.4 ? .25 : 0), 2.6, .18, .8, wood, a); pl.rotation.z = rand(-.08, .08); }
    for (let u = 0; u < len; u += 3) for (const sd of [-1, 1]) { const s = s0 + Math.cos(a) * u + Math.cos(a + PI / 2) * sd * 1.2, x = x0 + Math.sin(a) * u + Math.sin(a + PI / 2) * sd * 1.2, c = cyl(s, x, -3, .16, .18, u > 6 ? 4.1 : 4.6, wood, 6); c.rotation.z = u > 6 ? rand(-.15, .15) : 0; }
    const hull = new THREE.SphereGeometry(1, 12, 6, 0, 2 * PI, PI / 2, PI / 2); for (const [s, x, a] of [[-30, 10, .6], [-40, 9, 2.4]]) { const q = tw(s, x, at(s, x) + .55), m = part(hull, wood, scene, q.x, q.y, q.z, 1.1, .7, 3); m.rotation.set(.12, a, .2); }
    const posts = [[-43, 10.5], [-39.5, 12.6], [-35.6, 13.6], [-31.6, 13.4], [-27.8, 12.4]], rope = lam(0xc8a878, { emissive: 0x1a1408 }); posts.forEach(([s, x], i) => { const y = at(s, x); cyl(s, x, y - .6, .16, .2, 1.9, wood, 8); const q = tw(s, x, y + 1.28); part(new THREE.SphereGeometry(.2, 8, 5), wood, scene, q.x, q.y, q.z); B.push([s - .25, s + .25, x - .25, x + .25, y + 1.3, 'wall', y - 1]);
      if (i) { const [ps, px] = posts[i - 1], py = at(ps, px), pts = []; for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push(tw(lerp(ps, s, t), lerp(px, x, t), lerp(py, y, t) + 1.05 - Math.sin(t * PI) * .55)); } const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, .045, 5); scene.add(new THREE.Mesh(g, rope)); } }); }
  // grass in the paving's joints and on the slopes; a few fallen stones; the bastion's scrolls; round trees in the town's gardens (Rivendell's birches, in greens)
  for (let k = 0, n = 0; k < 4000 && n < 140; k++) { const s = rand(-90, 90), x = rand(-90, 90), g0 = at(s, x); if (g0 < 2 || onWay(s, x) && Math.random() < .7 || HO.some(q => Math.hypot(q[0] - s, q[1] - x) < q[2])) continue; n++; tuft(s, x, g0); }
  for (let k = 0, n = 0; k < 600 && n < 14; k++) { const s = rand(-30, 40), x = rand(-40, 0), q = bkPad(S, s, x); if (!q || q[1] !== 'p') continue; n++; box(s, x, q[0], rand(.5, 1), rand(.4, .7), rand(.5, 1.1), stoneLo, rand(0, PI)); }
  for (const a of [.4, 2.2, 4.2]) { const s = -26 + Math.cos(a) * 7.8, x = 70 + Math.sin(a) * 7.8; scroll(s, x, 31.2, 1.2, a); }
  for (let k = 0, n = 0; k < 3000 && n < 16; k++) { const r = rand(18, 50), a = rand(-PI, PI), s = VN.H[0] + Math.cos(a) * r, x = VN.H[1] + Math.sin(a) * r, g0 = at(s, x); if (g0 < 4 || !clearOf(s, x, 3) || !S.treeOK(s, x, 2.5)) continue; n++; tree(s, x, g0, rand(7, 10)); keep(s, x, 2); }
  for (let k = 0, n = 0; k < 6000 && n < 95; k++) { const r = rand(12, 56), a = rand(-PI, PI), s = VN.H[0] + Math.cos(a) * r, x = VN.H[1] + Math.sin(a) * r, rr = rand(2.6, 5.4); if (!clearOf(s, x, rr + 2) || !S.treeOK(s, x, rr)) continue; n++; const g0 = at(s, x); pillar(s, x, g0 - 3, g0 + rand(1.5, 4), rr); }   // (the headland's rock showing between the terraces)
  if (NT.length) nkTrees(NT, { seed: 21 });
  C.flush();
}
