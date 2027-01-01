'use strict';
// =====================================================================
//  HELM'S DEEP BY DAY: the whole Hornburg, the Deeping Wall and the Coomb to explore, after Stefan's concepts (concept/helmsdeep*.jpeg), built with
//  the Beleriand kit (36-bel-kit.js). From the start by the path in the Coomb, up the causeway in its flights to the gate court (fight 1, foes up
//  ladders over the parapets), through the great gate into the lower court that curves round inside the outer wall, through the second wall's gate
//  and up to the upper courts (fight 2, over the second wall), the broad stair to the keep's forecourt before the hall's front in the cliff (fight 3,
//  and the Balrog out of the Glittering Caves). Four side ways, a chest at the end of each: the Deeping Wall's walk to its far tower, the stair up
//  inside the tall tower to its lookout, the culvert (a bent bar of its grate) to the grotto behind the wall, the passage into the Glittering Caves.
//  ?layout=storm: the old night-storm run down the ramp (helmsLayout, 22-helms-deep.js)
// =====================================================================
// (s: north, x: east, y: up, in metres, read off concept/helmsdeep-plan.jpeg at .29 m to its pixel.) HB: the middle of the Hornburg's rings; R2: the
// second wall's radius round it (the upper courts inside); RO: the outer wall's, by the angle round HB (wider to the west-north-west, where it meets the
// Deeping Wall); DW: the Deeping Wall's walk (its line, its height); CUL: the culvert (s, x, half its width, its opening's height); TOWER (s, x, half its
// side, its foot, its top); HALL: the hall's front (s, from x, to x, foot, height); CAVE: the Glittering Caves' chamber (s, x, radius, floor)
const HELM_STORM = BK_LAYOUT === 'storm';
const HD = { C: 170, START: [-121, 1], HB: [33, 95], R2: 27.5, DWY: 12, CUL: [21, -71, 2.2, 4.6], TOWER: [50, 48, 5, 12, 45], HALL: [66, 83, 113, 26, 12], CAVE: [52, 136, 6.5, 26],
  GATE: [-21, 80], WALK: 12, BRIDGE: [-81, -61] };
const hdSS = ngSS;
const hdRO = a => 52 + 15 * Math.exp(-(((a + 1.62) / .38) ** 2));   // (the outer wall's radius round HB: 52 m, out to 67 where the Deeping Wall comes in)
const hdAng = (s, x) => Math.atan2(x - HD.HB[1], s - HD.HB[0]);
const hdR = (s, x) => Math.hypot(s - HD.HB[0], x - HD.HB[1]);
// the Deeping Stream, north to south through these points [s, x]: out of the gorge, through the culvert, winding across the Coomb and away
const HD_STREAM = [[150, -40], [110, -46], [70, -62], [40, -70], [21, -71], [0, -70], [-20, -58], [-37, -43], [-55, -30], [-72, -34], [-90, -44], [-112, -52], [-140, -56], [-175, -60]];
function hdStreamX(s) { const P_ = HD_STREAM; if (s >= P_[0][0]) return P_[0][1]; for (let i = 0; i + 1 < P_.length; i++) { const a = P_[i], b = P_[i + 1]; if (s <= a[0] && s >= b[0]) { const t = (a[0] - s) / (a[0] - b[0]), u = t * t * (3 - 2 * t); return lerp(a[1], b[1], u); } } return P_[P_.length - 1][1]; }
// the worn earth paths [[s, x]]: from the start to the causeway's foot, and off it across the Coomb to the culvert's mouth (side way 3)
const HD_PATHS = [[[-121, 1], [-110, 1.5], [-100, 2.5], [-90, 8], [-83, 17], [-80, 24]], [[-84, 17], [-70, 6], [-52, -6], [-34, -22], [-18, -38], [-6, -52], [6, -64], [13, -69]]];
const hdOnPath = (s, x) => HD_PATHS.some(P_ => P_.some((a, i) => i && ngSeg(s, x, P_[i - 1], a) < 2));
// the land: the Coomb's broad green floor with a gentle swell; the great cliffs west, north and east; the gorge of the Deep running on north behind the
// Deeping Wall (the stream down it); the Hornburg's spur of rock rising to the foot of its outer wall; the cliff over the forecourt and the hall
function hdNatural(s, x) {
  const n = Math.sin(s * .05) * Math.cos(x * .045) * .8 + Math.sin(s * .13 + x * .09) * .35, rk = Math.sin(s * .21 + 1.3) * Math.cos(x * .17) * 2 + Math.sin(s * .07 - x * .05) * 4;
  const sx = hdStreamX(s), ds = Math.abs(x - sx), coomb = .9 + n * .45 + 2.4 * hdSS(-70, -150, x) + 2 * hdSS(110, 150, x) - .3 * hdSS(-180, -100, s);
  const cW = hdSS(-138, -156, x), cE = hdSS(138, 156, x) * hdSS(-140, -40, s) + hdSS(150, 166, x);   // (the cliffs either side of the Coomb)
  const cN = hdSS(34, 46, s) * hdSS(16, 30, ds) * (x < 24 ? 1 : 0), cHB = x >= 24 ? hdSS(60, 72, s) * hdSS(20, 30, x) : 0, cGorge = hdSS(64, 78, s);   // (north: the gorge's sides, the cliff over the Hornburg, the gorge's head)
  const cliff = Math.max(cW, cE, cN, cHB, cGorge), spur = 10.5 * hdSS(hdRO(hdAng(s, x)) + 16, hdRO(hdAng(s, x)) + 3, hdR(s, x));
  let y = Math.max(coomb, cliff * (112 + rk * 3) + rk * cliff, spur + rk * .25 * hdSS(0, 6, spur));
  if (ds < 4.5 && s < 62 && cliff < .5) { const bed = -1.3 + .25 * Math.sin(s * .3); y = lerp(bed, y, hdSS(1.9, 4.5, ds)); if (ds < 2.2) return [y, 'w', false]; }   // (the stream's bed, shallow, with banks)
  return [y, cliff > .25 || spur > 3 ? 'c' : 'g', cliff > .1 || spur > 1];
}
// the lower court: the curving band inside the outer wall (paved, level with the gate), from the tall tower round the south to the east side
const hdInLower = (s, x) => { const r = hdR(s, x); return r > HD.R2 && r < hdRO(hdAng(s, x)) - 1.5 && s < 48 && !(s > 40 && x > 116); };
const hdTowerIn = (s, x) => Math.abs(s - HD.TOWER[0]) < HD.TOWER[2] + .2 && Math.abs(x - HD.TOWER[1]) < HD.TOWER[2] + .2;
const hdInCave = (s, x) => Math.hypot(s - HD.CAVE[0], x - HD.CAVE[1]) < HD.CAVE[2] || ngSeg(s, x, [56, 116], [53, 131]) < 2.6;   // (the chamber, and the mouth out onto the forecourt)
const hdInGrotto = (s, x) => s > 24.5 && s < 40 && Math.abs(x - HD.CUL[1]) < 9 - (s - 24.5) * .25;   // (the pocket behind the culvert, the gorge's foot)
// the place's table for the kit
BK_PLACES.helm = {
  C: HD.C, floor: -2, start: HD.START, startH: .7,   // (facing north-north-east, at the fortress)
  pal: { stone: 0xd8d2c4, stoneHi: 0xe8e2d4, stoneLo: 0xa8aca0, roof: 0x6a7a8a, pave: 0xd8d0c0, paveEdge: 0x8cb04a, rock: 0xd6ccbe, niche: 0x5a5448, door: 0xc08a5a },
  farTrees: 900, treeLine: 30, dress: { clumps: 0, along: 0, woods: 0, tufts: 0 },
  water: { y: -.55, shal: 0x6ad0c8, deep: 0x2f9a9a },
  walks: [
    // the causeway: from its foot in the Coomb curving north-east up to the gate court, in flights with landings between
    { id: 'cause', hw: 3.2, edge: 'cren', pts: [[-80, 24, 0], [-76, 30, .6], [-72, 36, 3.2], [-67, 43, 3.6], [-62, 50, 6.4], [-57, 56, 6.8], [-51, 62, 9.4], [-45, 68, 9.8], [-40, 73, 12], [-34, 78, 12]] },
    // through the great gate into the lower court
    { id: 'gate', hw: 3, edge: false, pts: [[-27, 80, 12], [-20, 80, 12], [-12, 81, 12], [-4, 83, 12]] },
    // through the second wall's gate and up into the upper courts; the stairs either side along it
    { id: 'st2', hw: 3, edge: 'cren', pts: [[3, 95, 12], [6, 95, 12], [13, 95, 16], [18, 95, 20]] },
    { id: 'st2w', hw: 2, edge: 'cren', pts: [[16, 66, 12], [22, 66, 14], [28, 68, 18], [32, 70, 20]] },
    { id: 'st2e', hw: 2, edge: 'cren', pts: [[16, 124, 12], [22, 124, 14], [28, 122, 18], [32, 120, 20]] },
    // the broad stair from the upper courts to the keep's forecourt
    { id: 'st4', hw: 5.5, edge: 'cren', pts: [[38, 97, 20], [42, 98, 22.2], [46, 98, 24.4], [49.5, 98, 26]] },
    // the Deeping Wall's walk, west of the culvert and east of it (over the culvert it's a bridge: the stream and side way 3 go under it)
    { id: 'dwW', hw: 2.6, edge: 'cren', pts: [[18, -147, 12], [20, -125, 12], [21, -100, 12], [21, -82, 12]] },
    { id: 'dwE', hw: 2.6, edge: 'cren', pts: [[21, -60, 12], [22, -30, 12], [22, 0, 12], [23, 20, 12], [27, 34, 12]] },
    // the passage from the upper courts' east side up to the Glittering Caves
    { id: 'caves', hw: 1.8, edge: 'low', pts: [[32, 118, 20], [38, 124, 22], [44, 129, 24], [49, 132, 26]] },
  ],
  courts: [
    { id: 'gatecourt', s: -31, x: 80, y: 12, a: 7, b: 8, p: 2.4, edge: 'cren' },
    { id: 'fore', s: 57, x: 98, y: 26, a: 8.5, b: 20, p: 3, edge: 'cren' },
    { id: 'upper', s: 28, x: 95, y: 20, a: 12, b: 26, p: 2.4, edge: 'cren' },
  ],
  pad(s, x) {
    if (hdTowerIn(s, x)) return [HD.TOWER[3], 'p', 'tower'];
    if (hdInCave(s, x)) return [HD.CAVE[3], 'p', 'cave'];
    if (hdR(s, x) <= HD.R2 && s < 44 && s > 6) return [20, 'p', 'upper'];   // (the rest of the upper courts inside the second wall)
    if (hdInLower(s, x)) return [HD.WALK, 'p', 'lower'];
    if (hdInGrotto(s, x)) return [0, 'g', 'grotto'];
    if (hdOnPath(s, x)) { const [y] = hdNatural(s, x); return [Math.max(y, -.2), 'r', 'path']; }
    return null;
  },
  padBox: [[-125, -75, -8, 30], [-90, 20, -75, 0], [-30, 56, 24, 160], [22, 42, -82, -60], [44, 60, 124, 144]],
  bridges: [{ s0: 21, x0: HD.BRIDGE[0] - .5, s1: 21, x1: HD.BRIDGE[1] + .5, y: HD.WALK, hw: 2.6 }],
  plazas: [[-31, 80, 12, 7.5, [-38, 92]], [28, 95, 20, 11, [12, 95]], [57, 98, 26, 9, [54, 124]]],
  way: [HD.START, [-110, 1.5], [-100, 2.5], [-90, 8], [-83, 17], [-80, 24], [-72, 36], [-62, 50], [-51, 62], [-40, 73], [-31, 80], [-20, 80], [-12, 81], [-4, 83], [3, 95], [6, 95], [13, 95], [18, 95], [28, 95], [38, 97], [42, 98], [46, 98], [49.5, 98], [57, 98]],
  natural: hdNatural,
  far(s, x, d) { const n = Math.sin(s * .012 + 1.3) * Math.cos(x * .014 - .4) + .5 * Math.sin(s * .029 - x * .022 + 2), south = s < -150 && Math.abs(x) < 160 + (-150 - s) * .5;
    return [south ? 2.5 + n * 2 + 40 * hdSS(300, 700, d) : 90 + n * 40 + 160 * hdSS(200, 600, d), south ? [.56, .72, .42] : [.74, .72, .66]]; },   // (the valley running away south to far hills; the mountains all round)
  gcol(k) { return k === 'p' || k === 's' ? [1.05, 1.02, .96] : k === 'r' ? [1.12, .98, .8] : k === 'l' ? [.92, 1.05, .74] : k === 'c' ? [.96, .94, .9] : k === 'w' ? [.5, .6, .56] : [.88, 1.06, .68]; },
  prep() { this.rockTex = TX.hdRock || TX.rock; },
  crates: [['su', 18, -143], ['su', HD.TOWER[0], HD.TOWER[1]], ['su', 34, -71], ['su', HD.CAVE[0] + 2, HD.CAVE[1] + 2]],   // (the four side ways' chests: the wall's far tower, the tower's lookout, the grotto, the caves)
  build: hdBuild, update: hdUpdate,
};
// the place as the kit wants it (a Beleriand place's shape): its name, its fights, its champion (today's Balrog, out of the caves), its light
const HELM_C = { loc: 'helm', name: "HELM'S DEEP", sub: 'THE HORNBURG', waves: [[['o', 'o', 'o'], ['u', 'o', 'o', 'b']], [['u', 'u', 'o', 'o'], ['b', 'u', 'o', 'o', 'o']], [['u', 'b', 'u', 'o', 'o']]], boss: ['B'], bossT: 'THE GLITTERING CAVES! SOMETHING IS COMING OUT!', win: 'THE HORNBURG HOLDS!' };
// the layout: the kit's, with today's ladders for the first two fights (foes leaping up from below the parapets)
function hdLayout() {
  HELM_C.env = THEMES.helmsday.env; const L = bkLayout(HELM_C, BK_PLACES.helm), pl = L.layout.plazas;
  Object.assign(pl[0], { ladders: [2.1, 2.6, 3.1, -2.7, -2.2], fromY: 4, title: 'THEY\'RE AT THE GATE!' });   // (up the causeway's sides and the outer wall)
  Object.assign(pl[1], { ladders: [-2.6, -2.9, 3.0, 2.7, -1.8, 1.8], fromY: 12, title: 'THEY\'RE OVER THE SECOND WALL!' });   // (up from the lower court)
  pl[2].title = 'THEY\'RE IN THE FORECOURT!';
  return { ...L, stepUp: true, winTitle: HELM_C.win };
}
// --- the fortress in plain shapes (H1): the outer wall and its towers, the great gate, the second wall, the Deeping Wall's towers and culvert, the tall
//     tower with the stair inside it, the hall's front in the cliff, the caves' mouth and chamber
function hdBuild(K) {
  const { at, wall, box, roundTower, glow, stone, stoneHi, stoneLo, dark, B } = K, PI = Math.PI, HB = HD.HB;
  const timber = lam(0x8a5a34), iron = lam(0x3a3a3e), ring = (a, r) => [HB[0] + Math.cos(a) * r, HB[1] + Math.sin(a) * r];
  // the outer wall round the spur, from the tall tower round the south to the east cliff: 15 m over the Coomb's foot, its top at y 15; a gap for
  // the Deeping Wall's walk to come in at the north-west, round-fronted towers at its bends and either side of the gate
  { const top = 15.5, a0 = -1.8, a1 = 1.42, gA = hdAng(HD.GATE[0], HD.GATE[1]), dwA = hdAng(27, 34), tA = hdAng(HD.TOWER[0], HD.TOWER[1]), seg = [];   // (from the Deeping Wall round to the east cliff; the tall tower stands in it)
    const gap = a => Math.abs(angDiff(a, gA)) < .085 || Math.abs(angDiff(a, dwA)) < .05 || Math.abs(angDiff(a, tA)) < .16; let cur = [];
    for (let k = 0; k <= 120; k++) { const a = lerp(a0, a1, k / 120); if (gap(a)) { if (cur.length > 1) seg.push(cur); cur = []; continue; } cur.push(ring(a, hdRO(a))); } if (cur.length > 1) seg.push(cur);
    for (const p of seg) K.curtain(p, top, 2.4);
    for (const a of [-1.5, -.9, -.55, .55, .9, 1.2]) { const [s, x] = ring(a, hdRO(a) + .5); roundTower(s, x, at(s, x) - 3, top + 5 - at(s, x) + 3, 3.6, { roof: false, wins: 3 }); }
    // the great gate: two round-fronted towers to y 32, the round-arched gateway 6 m wide and 9 m high between them, a walk over it
    const [gs, gx] = HD.GATE, r0 = hdRO(gA); for (const sd of [-1, 1]) { const a = gA + sd * .125, [s, x] = ring(a, r0 + .8); roundTower(s, x, at(s, x) - 4, 32 - at(s, x) + 4, 4, { roof: false, wins: 4 }); }
    const [s0, x0] = ring(gA - .09, r0), [s1, x1] = ring(gA + .09, r0), len = Math.hypot(s1 - s0, x1 - x0);
    wall(s0, x0, s1, x1, 8, 24 - 8, 5, { ops: [[len / 2, 3, 12 - 8 + 9, 'round']], cren: 'both', keys: false });
    for (const sd of [-1, 1]) box(gs + .3, gx + sd * 2.6, 12, .4, 8.6, 2.6, timber, Math.atan2(x1 - x0, s1 - s0) + sd * .9); }   // (the doors, standing open)
  // the second wall is the upper courts' own edge (the kit raises it); its gate's two towers
  for (const sd of [-1, 1]) { const s = HB[0] - HD.R2 - 1, x = HB[1] + sd * 5; roundTower(s, x, 10, 14, 2.4, { roof: false, wins: 2 }); }
  // the Deeping Wall: square towers at its ends, the culvert under it (a thick wall with a round arch, an iron grate with one bar bent)
  { const sq = (s, x, w, y0, top) => { box(s, x, y0, w, top - y0, w, stone); box(s, x, top - .6, w + .6, .6, w + .6, stoneHi); K.solidR(s, x, w / 2, y0, top); };
    sq(18, -153.5, 8, -2, 18); sq(16, 31, 7, -2, 19);   // (its west end against the cliff; its east end beside the walk, on the Coomb side)
    const [cs, cx, chw, ch] = HD.CUL, [b0, b1] = HD.BRIDGE;
    { const br = K.S.bridges[0], len = br.x1 - br.x0; K.bridge(br, { arches: [[(cx - br.x0) / len, chw, 2 + ch]], foot: -2 });   // (the walk over it: the kit's bridge, the culvert its arch)
      for (const [x0, x1, y0] of [[br.x0, cx - chw, -2], [cx + chw, br.x1, -2], [cx - chw, cx + chw, ch]]) B.push([cs - 2.9, cs + 2.9, x0, x1, HD.WALK - .05, 'wall', y0]); }   // (and solid round the arch: the kit's bridges aren't)
    for (let k = -4; k <= 4; k++) { if (k === 2) continue; const x = cx + k * .46, q = tw(cs - 2.7, x, -1.2); part(GEO.cyl, iron, scene, q.x, q.y + ch / 2, q.z, .07, ch + .8, .07); B.push([cs - 2.85, cs - 2.55, x - .08, x + .08, ch - .6, 'wall', -1.5]); }   // (the bars; the one bent aside: k 2)
    { const q = tw(cs - 2.9, cx + .92, -.3); const bent = part(GEO.cyl, iron, scene, q.x, q.y + ch / 2, q.z, .07, ch + .6, .07); bent.rotation.z = .5; }
    // (the tunnel's inside: a stone ledge either side of the stream)
    for (const sd of [-1, 1]) { const q = tw(cs, cx + sd * 1.6, -1.2); part(nkRBox(1.2, 1.1, 5.4), stoneLo, scene, q.x, q.y + .55, q.z); } }
  // the tall tower at the Deeping Wall's join: square, 10 m across, up to y 45; a door off the lower court; inside, a stair in square flights round
  // its walls up to the lookout on top with its crenellated parapet. Its walls, the steps and the top are blocks you stand on
  { const [ts, tx, h, y0, top] = HD.TOWER, th = .9, IN = h - th; const sl = (s0, s1, x0, x1, y1, y_) => B.push([s0, s1, x0, x1, y1, 'wall', y_]);
    // its four walls, the door in the south one (towards the lower court)
    box(ts + h - th / 2, tx, y0 - 3, 2 * h, top - y0 + 3, th, stone); sl(ts + h - th, ts + h, tx - h, tx + h, top, y0 - 3);
    box(ts, tx - h + th / 2, y0 - 3, th, top - y0 + 3, 2 * h, stone); sl(ts - h, ts + h, tx - h, tx - h + th, top, y0 - 3);
    box(ts, tx + h - th / 2, y0 - 3, th, top - y0 + 3, 2 * h, stone); sl(ts - h, ts + h, tx + h - th, tx + h, top, y0 - 3);
    for (const sd of [-1, 1]) { const w = h - 1.2; box(ts - h + th / 2, tx + sd * (1.2 + w / 2), y0 - 3, w, top - y0 + 3, th, stone); sl(ts - h, ts - h + th, sd < 0 ? tx - h : tx + 1.2, sd < 0 ? tx - 1.2 : tx + h, top, y0 - 3); }
    box(ts - h + th / 2, tx, y0 + 3.2, 2.4, top - y0 - 3.2, th, stone); sl(ts - h, ts - h + th, tx - 1.2, tx + 1.2, top, y0 + 3.2);   // (over the door)
    // the stair: steps of .33 m round the inside, 1.3 m wide, against the walls (a core in the middle to hold them), each a slab
    const W_ = 1.3, lo = IN - W_, stepM = stoneHi; let y = y0, s = ts - lo, x = tx - IN + .2, side = 0, n = 0; const geo = [];
    box(ts, tx, y0, 2 * lo - .4, top - y0 - .2, 2 * lo - .4, stoneLo); sl(ts - lo + .2, ts + lo - .2, tx - lo + .2, tx + lo - .2, top - .2, y0);
    const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];   // (up the west side northward, along the north eastward, down the east, along the south)
    let cs = ts - lo + .4, cx = tx - IN + W_ / 2 + th * 0;
    while (y < top - .4 && n < 200) { const [ds, dx] = dirs[side], q = [cs, cx]; y += .33; n++;
      const s0 = ds ? q[0] - .25 : q[0] - W_ / 2, s1 = ds ? q[0] + .25 : q[0] + W_ / 2, x0 = dx ? q[1] - .25 : q[1] - W_ / 2, x1 = dx ? q[1] + .25 : q[1] + W_ / 2;
      geo.push([(s0 + s1) / 2, (x0 + x1) / 2, y, s1 - s0, x1 - x0]); sl(s0, s1, x0, x1, y, y - .34);
      cs += ds * .5; cx += dx * .5; const lim = IN - W_ / 2;   // (the strip's middle line runs this far from the middle either way)
      if (ds && Math.abs(cs - ts) > lim || dx && Math.abs(cx - tx) > lim) { cs = clamp(cs, ts - lim, ts + lim); cx = clamp(cx, tx - lim, tx + lim); side = (side + 1) % 4; } }   // (round the corner when this side's run is done)
    for (const [s_, x_, y_, ls, lx] of geo) box(s_, x_, y_ - .34, lx, .34, ls, stepM);   // (box: its width across x, its depth along s)
    // the lookout: the floor over it all but the stair's head, the parapet round it
    const last = geo[geo.length - 1], hole = geo.slice(-9).reduce((b, [s_, x_, , ls, lx]) => [Math.min(b[0], s_ - ls / 2 - .3), Math.max(b[1], s_ + ls / 2 + .3), Math.min(b[2], x_ - lx / 2 - .3), Math.max(b[3], x_ + lx / 2 + .3)], [1e9, -1e9, 1e9, -1e9]);
    // (the floor in pieces round the stair's head, so you come up through it)
    for (const [s0, s1, x0, x1] of [[ts - h, hole[0], tx - h, tx + h], [hole[1], ts + h, tx - h, tx + h], [hole[0], hole[1], tx - h, hole[2]], [hole[0], hole[1], hole[3], tx + h]]) {
      if (s1 - s0 < .05 || x1 - x0 < .05) continue; box((s0 + s1) / 2, (x0 + x1) / 2, top - .5, x1 - x0, .5, s1 - s0, stoneHi); sl(s0, s1, x0, x1, top, top - .5); }
    for (const [ds, dx] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { box(ts + ds * (h - .3), tx + dx * (h - .3), top, ds ? 2 * h : .6, 1.1, ds ? .6 : 2 * h, stone); sl(ts + (ds ? ds * (h - .6) : -h), ts + (ds ? ds * h : h), tx + (dx ? dx * (h - .6) : -h), tx + (dx ? dx * h : h), top + 1.1, top); }
    if (last) HD.TOWER_TOP = [last[0], last[1], top]; }
  // the hall's front in the cliff over the forecourt: a block 30 m wide and 12 m high, the door in its middle (the way into the great hall, H3)
  { const [s, x0, x1, y0, h] = HD.HALL, xm = (x0 + x1) / 2; wall(s, x0, s, x1, y0 - 2, h + 2, 3, { ops: [[xm - x0, 2.2, 2 + 5, 'round']], cren: false, keys: false, base: -2 });
    box(s + 2.4, xm, y0, 4.4, 5, .3, timber); K.solidR(s + 3, xm, 2.2, y0, y0 + 6); HD.DOOR = [s - 1.2, xm, y0]; }
  // the Glittering Caves: the carved mouth onto the forecourt's east end, the chamber inside, its teal crystals glowing
  { const [cs, cx, cr, cy] = HD.CAVE, crys = lam(0x6ae8d8, { emissive: 0x1a9a8a });
    for (let k = 0; k < 14; k++) { const a = k / 14 * TAU + rand(-.2, .2), r = cr - .4, s = cs + Math.cos(a) * r, x = cx + Math.sin(a) * r, q = tw(s, x, cy + rand(.3, 3.5)), m = part(GEO.cone, crys, scene, q.x, q.y, q.z, rand(.3, .7), rand(1.2, 2.6), rand(.3, .7)); m.rotation.set(rand(-.6, .6), rand(0, 3), rand(-.6, .6)); glow(s, x, cy + 2, 0x6ae8d8, 4, .22); }
    glow(cs, cx, cy + 3, 0x5ad8c8, 12, .3); }
  // the lower court paved, in three bands round its curve (the kit paves only its ways and courts)
  for (const [r, hw, a0, a1] of [[HD.R2 + 5.5, 5.5, -1.36, 1.36], [HD.R2 + 16.5, 5.5, -1.3, 1.3], [HD.R2 + 27.6, 5.4, -2.0, -1.18]]) { const pts = []; for (let a = a0; a <= a1 + 1e-6; a += .04) pts.push(ring(a, r)); K.paveStrip(pts.filter(([s, x]) => hdInLower(s, x) || r < HD.R2 + 6), hw, () => HD.WALK, .25); }
  // marker trees in the Coomb (H2 dresses it properly)
  { const put = []; for (let k = 0, n = 0; k < 4000 && n < 60; k++) { const s = rand(-165, 10), x = rand(-135, 135), y = at(s, x); if (!K.clearOf(s, x, 3) || y < .2 || y > 4 || Math.abs(x - hdStreamX(s)) < 7 || hdOnPath(s, x) || hdR(s, x) < 70) continue; n++; put.push([s, x, y]); }
    const crown = lam(0x5a9a3a), trunk = lam(0x6a4a2a); for (const [s, x, y] of put) { const q = tw(s, x, y), h = rand(5, 8); part(GEO.cyl, trunk, scene, q.x, q.y + h * .3, q.z, .3, h * .6, .3); part(GEO.sph, crown, scene, q.x, q.y + h * .72, q.z, h * .38, h * .34, h * .38); } }
}
// --- as you go: the checkpoints (the causeway's foot, the gate court, the upper courts)
const HD_CP = [[-80, 24, 0, 6], [-31, 80, 12, 7], [28, 95, 20, 11]];
function hdUpdate(dt) {
  if (state !== 'play' || !P.ground) return;
  for (const [s, x, y, r] of HD_CP) if (Math.hypot(P.s - s, P.x - x) < r && Math.abs(P.y - y) < 3 && (gs.cp.s !== s || gs.cp.x !== x)) gs.cp = { s, x, y, t: gs.time, deaths: 0 };
}
