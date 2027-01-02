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
const HD = { C: 170, START: [-121, 1], HB: [33, 95], R2: 27.5, DWY: 12, CUL: [21, -71, 2.2, 4.6], TOWER: [50, 48, 5, 12, 45], HALL: [66, 78, 118, 26, 22], CAVE: [52, 136, 6.5, 26],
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
  const cN = hdSS(64, 82, s) * hdSS(16, 30, ds) * (x < 24 ? 1 : 0), cHB = x >= 24 ? hdSS(60, 72, s) * hdSS(20, 30, x) : 0, cGorge = hdSS(94, 112, s);   // (north: the gorge's sides, set back to leave the open ground behind the Deeping Wall; the cliff over the Hornburg; the gorge's head)
  const cliff = Math.max(cW, cE, cN, cHB, cGorge), ro = hdRO(hdAng(s, x)), r_ = hdR(s, x), spur = Math.max(10.5 * hdSS(ro + 1.5, ro - 1, r_), 2.6 * hdSS(ro + 8, ro + 1.5, r_));   /* (the spur's rock inside the wall, only a low rocky foot outside: the wall stands sheer from the Coomb) */
  // (the cliffs in great rounded masses, stepped in ledges that hold grass: flat shelves, then a rounded rise to the next)
  const bulge = 16 * Math.sin(s * .041 + x * .017 + 1.2) * Math.cos(x * .037 - s * .011) + 9 * Math.sin(s * .09 - x * .07), c0 = cliff * (118 + bulge) + rk * cliff * .6, st = 9, tt = c0 / st, ledge = (Math.floor(tt) + hdSS(.38, 1, tt - Math.floor(tt))) * st;
  let y = Math.max(coomb, lerp(c0, ledge, hdSS(.25, .6, cliff)), spur + rk * .25 * hdSS(0, 6, spur));
  if (ds < 4.5 && s < 100 && cliff < .5) { const bed = -1.3 + .25 * Math.sin(s * .3); y = lerp(bed, y, hdSS(1.9, 4.5, ds)); if (ds < 2.2) return [y, 'w', false]; }   // (the stream's bed, shallow, with banks)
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
    // the stairs down the Deeping Wall's back to the open ground behind it, one off each stretch of the walk
    { id: 'dwSE', hw: 1.8, edge: 'cren', pts: [[22, -5, 12], [25.8, -5, 12], [29, -5.5, 10], [40, -6, 2.4], [44, -6, 1.6]] },
    { id: 'dwSW', hw: 1.8, edge: 'cren', pts: [[20.5, -112, 12], [24.3, -112, 12], [27.5, -112.5, 10], [38.5, -113, 2.8], [42.5, -113, 2.2]] },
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
  gcol(k) { if (hdSkG()) return k === 'p' || k === 's' ? [1.05, 1.02, .96] : k === 'r' ? [1.2, 1.02, .78] : k === 'c' ? [1.1, 1.08, 1.04] : k === 'w' ? [.5, .6, .56] : [.96, 1.04, .98];   /* (Skyrim's ground and mountains: their own colours, not Valinor's green) */
    return k === 'p' || k === 's' ? [1.05, 1.02, .96] : k === 'r' ? [1.12, .98, .8] : k === 'l' ? [.92, 1.05, .74] : k === 'c' ? [.64, .63, .62] : k === 'w' ? [.5, .6, .56] : [.88, 1.06, .68]; },
  prep() { this.rockTex = hdSkTex("mountain2") || TX.ngRock || TX.hdRock || TX.rock; this.groundTex = hdSkTex("fieldgrass2") || undefined; this.rockTile = hdSkG() ? 24 : undefined;   /* (Whiterun's green plains grass with its little flowers) */ this.stoneTex = hdSk() ? hdSkStone() : undefined; this.stoneTri = hdSk() ? 6 : undefined; },   // (the pale warm rock, moss and grass on its ledges; the stone in Whiterun's masonry where it's been converted)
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
  // the outer wall round the spur, from the tall tower round the south (the Coomb's side) to the east cliff, standing sheer from the Coomb's floor, 18 to 20 m; its top
  // at y 17.5; a gap for the Deeping Wall's walk to come in at the west, round-fronted towers at its bends and either side of the gate (in H1 it ran round the north, into the cliff, and was left out there: the Hornburg had no outer wall where you see it)
  { const top = 17.5, a0 = -1.1, a1 = 1.42 - TAU, gA = hdAng(HD.GATE[0], HD.GATE[1]), dwA = hdAng(27, 34), tA = hdAng(HD.TOWER[0], HD.TOWER[1]), seg = [];   // (from the Deeping Wall round to the east cliff; the tall tower stands in it)
    const gap = a => Math.abs(angDiff(a, gA)) < .085 || Math.abs(angDiff(a, dwA)) < .05 || Math.abs(angDiff(a, tA)) < .16; let cur = [];
    for (let k = 0; k <= 120; k++) { const a = lerp(a0, a1, k / 120); if (gap(a)) { if (cur.length > 1) seg.push(cur); cur = []; continue; } cur.push(ring(a, hdRO(a))); } if (cur.length > 1) seg.push(cur);
    { const s2 = []; for (const p of seg) { let c = []; for (const q of p) { if (at(q[0], q[1]) > top - 2.5) { if (c.length > 1) s2.push(c); c = []; } else c.push(q); } if (c.length > 1) s2.push(c); } seg.length = 0; seg.push(...(hdSk() ? s2.map(hdChords) : s2)); }   // (none where it would be buried in the cliff: its merlons would poke out of the rock; with Skyrim's walls, in straight lengths)
    // (the runs either side of the tall tower, from the Deeping Wall's gap to the tower, stand 6 m higher: the high walls along it)
    const topOf = p => { const m = p[p.length >> 1], a = hdAng(m[0], m[1]); return a > dwA && a < tA ? top + 6.5 : top; };
    for (const p of seg) K.curtain(p, topOf(p), 2.4); HD.CURT = seg.map(p => [p, topOf(p), 2.4]); HD.TWRS = [];   // (kept for the dressing: its runs and towers)
    for (const a of [-1.5, -2.2, -2.5, -3.3, -3.7, -4.1, -4.5]) { const [s, x] = ring(a, hdRO(a) + .5), t = top + (a > dwA ? 11 : 7); roundTower(s, x, at(s, x) - 3, t - at(s, x) + 3, 3.6, { roof: false, wins: 3 }); HD.TWRS.push([s, x, 3.6, t]); }
    // the great gate: two round-fronted towers to y 32, the round-arched gateway 6 m wide and 9 m high between them, a walk over it
    const [gs, gx] = HD.GATE, r0 = hdRO(gA); for (const sd of [-1, 1]) { const a = gA + sd * .125, [s, x] = ring(a, r0 + .8); roundTower(s, x, at(s, x) - 4, 32 - at(s, x) + 4, 4, { roof: false, wins: 4 }); HD.TWRS.push([s, x, 4, 32]); }
    const [s0, x0] = ring(gA - .09, r0), [s1, x1] = ring(gA + .09, r0), len = Math.hypot(s1 - s0, x1 - x0);
    wall(s0, x0, s1, x1, 8, 24 - 8, 5, { ops: [[len / 2, 3, 12 - 8 + 9, 'round']], cren: 'both', keys: false });
  }   // (the doors: the dressing's, carved with the horse)
  // the second wall: a drum of masonry round the upper courts, from the lower court's paving up past the courts' edge to its parapet (the courts
  // stand at y 20 inside it), open for the three stairs through it (the gate's in the south, st2w and st2e either side); round towers on it
  { const r = HD.R2 + 1, top = 21.4, gaps = [PI, -1.8, 1.8], seg = []; let cur = [];
    for (const [a0, a1] of [[-1.25, -PI], [1.65, PI]]) { for (let k = 0; k <= 60; k++) { const a = lerp(a0, a1, k / 60); if (gaps.some(g => Math.abs(angDiff(a, g)) < (g === PI ? .15 : .17))) { if (cur.length > 1) seg.push(cur); cur = []; continue; } cur.push(ring(a, r)); } if (cur.length > 1) seg.push(cur); cur = []; }
    const runs = hdSk() ? seg.map(hdChords) : seg; for (const p of runs) K.curtain(p, top, 2); HD.CURT.push(...runs.map(p => [p, top, 2]));
    for (const a of [-1.4, -2.45, 2.45]) { const [s, x] = ring(a, r + .6); roundTower(s, x, 9, 25 - 9, 2.6, { roof: false, wins: 2 }); HD.TWRS.push([s, x, 2.6, 25]); } }
  for (const sd of [-1, 1]) { const s = HB[0] - HD.R2 - 1, x = HB[1] + sd * 5; roundTower(s, x, 10, 16, 2.4, { roof: false, wins: 2 }); HD.TWRS.push([s, x, 2.4, 26]); }   // (its gate's two towers)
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
  // the hall's front in the cliff over the forecourt: a block 40 m wide and 22 m high, in two storeys, the door in its middle (the way into the great hall, H3)
  { const [s, x0, x1, y0, h] = HD.HALL, xm = (x0 + x1) / 2; wall(s, x0, s, x1, y0 - 2, h + 2, 3, { ops: [[xm - x0, 2.2, 2 + 5, 'round']], cren: false, keys: false, base: -2 });
    box(s + 2.4, xm, y0, 4.4, 5, .3, timber); K.solidR(s + 3, xm, 2.2, y0, y0 + 6); HD.DOOR = [s - 1.2, xm, y0]; }
  // the Glittering Caves: the carved mouth onto the forecourt's east end, the chamber inside, its teal crystals glowing
  { const [cs, cx, cr, cy] = HD.CAVE, crys = lam(0x6ae8d8, { emissive: 0x1a9a8a });
    for (let k = 0; k < 14; k++) { const a = k / 14 * TAU + rand(-.2, .2), r = cr - .4, s = cs + Math.cos(a) * r, x = cx + Math.sin(a) * r, q = tw(s, x, cy + rand(.3, 3.5)), m = part(GEO.cone, crys, scene, q.x, q.y, q.z, rand(.3, .7), rand(1.2, 2.6), rand(.3, .7)); m.rotation.set(rand(-.6, .6), rand(0, 3), rand(-.6, .6)); glow(s, x, cy + 2, 0x6ae8d8, 4, .22); }
    glow(cs, cx, cy + 3, 0x5ad8c8, 12, .3); }
  // the lower court paved, in three bands round its curve (the kit paves only its ways and courts)
  for (const [r, hw, a0, a1] of [[HD.R2 + 5.5, 5.5, 1.2, TAU - 1.2], [HD.R2 + 16.5, 5.5, 1.2, TAU - 1.2], [HD.R2 + 27.6, 5.4, 1.2, TAU - 1.1]]) { const pts = []; for (let a = a0; a <= a1 + 1e-6; a += .04) pts.push(ring(a, r)); K.paveStrip(pts.filter(([s, x]) => hdInLower(s, x) || r < HD.R2 + 6), hw, () => HD.WALK, .25); }
  hdDress(K);   // (H2: the fortress kit and the dressing)
  hdSkyrim(K);   // (Skyrim's walls, where they've been converted)
}
// --- as you go: the checkpoints (the causeway's foot, the gate court, the upper courts)
const HD_CP = [[-80, 24, 0, 6], [-31, 80, 12, 7], [28, 95, 20, 11]];
function hdUpdate(dt) {
  if (state !== 'play' || !P.ground) return;
  for (const [s, x, y, r] of HD_CP) if (Math.hypot(P.s - s, P.x - x) < r && Math.abs(P.y - y) < 3 && (gs.cp.s !== s || gs.cp.x !== x)) gs.cp = { s, x, y, t: gs.time, deaths: 0 };
}

// =====================================================================
//  H2: THE FORTRESS KIT AND THE DRESSING, after concept/helmsdeep-kit.jpeg, -wall.jpeg, -courts.jpeg and helmsdeep.jpeg: corbelled bands of little round
//  arches under every parapet, arrow slits and plinths; round-fronted towers with their corbelled crowns; the tall tower's chamfered buttresses, its
//  timber hoarding gallery and its belfry of round arches, the long banner down it; the great gate's moulded round arch, the rearing horses over it, the
//  timber gallery and the doors each carved with the white horse; banners of Rohan on poles along the causeway and the Deeping Wall, braziers burning;
//  the hall's arcaded front under the cliff with its frieze of running horses; the caves' carved mouth; the courts' benches, well, crates and doors; the
//  Coomb's grass, flowers and round trees; the cliffs in rounded masses with grass on their ledges. Skyrim's own cliffs, rock and aspens where they've
//  been converted (Convert-Skyrim.ps1: models/props/sk_*.glb), brightened; Valinor's own shapes where they haven't
// =====================================================================
const HD_PAL = { mar: [0xd8d2c4, 0], hi: [0xe8e2d4, 0], lo: [0xc4bfb2, 0], sh: [0xa8aca0, 0], gap: [0x2e3236, 4], wood: [0x8a5a34, 4], woodD: [0x5e3c22, 4], iron: [0x3a3a3e, 4],
  lawn: [0x8cc04a, 4], old: [0xb4aa9c, 0], gold: [0xd4a94a, 1], lamp: [0xfff0c8, 5], crys: [0x9af0e0, 6], green: [0x2f7a3a, 3], white: [0xf4f0e4, 0] };
// a round arch's opening (w wide, h from its sill to its crown) and the moulded ring round its head (t thick), as shapes to lay on a face
const HD_AG = new Map();
function hdArchGeo(w, h, d = .12) { const k = 'a' + [w, h, d].join(); if (HD_AG.has(k)) return HD_AG.get(k); const r = w / 2, sp = Math.max(0, h - r), sh = new THREE.Shape(); sh.moveTo(-r, 0); sh.lineTo(-r, sp);
  for (let i = 0; i <= 14; i++) { const a = Math.PI - i / 14 * Math.PI; sh.lineTo(Math.cos(a) * r, sp + Math.sin(a) * r); } sh.lineTo(r, 0); sh.lineTo(-r, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 4 }); HD_AG.set(k, g); return g; }
function hdRingGeo(w, h, t, d = .22) { const k = 'r' + [w, h, t, d].join(); if (HD_AG.has(k)) return HD_AG.get(k); const r = w / 2, sp = Math.max(0, h - r), sh = new THREE.Shape(); sh.moveTo(-r - t, sp);
  for (let i = 0; i <= 14; i++) { const a = Math.PI - i / 14 * Math.PI; sh.lineTo(Math.cos(a) * (r + t), sp + Math.sin(a) * (r + t)); } sh.lineTo(r, sp);
  for (let i = 14; i >= 0; i--) { const a = Math.PI - i / 14 * Math.PI; sh.lineTo(Math.cos(a) * r, sp + Math.sin(a) * r); } sh.lineTo(-r - t, sp);
  const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 4 }); HD_AG.set(k, g); return g; }
// the pictures: the white horse rearing (a silhouette), drawn into the banner, the doors and the frieze
function hdHorse(g, x, y, s, col, run) {   // (x, y: its hooves; s: how tall; run: galloping instead of rearing)
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100); g.fillStyle = col; g.beginPath();
  const P_ = run ? [[-46, -40], [-30, -52], [-6, -50], [20, -54], [34, -70], [46, -74], [54, -66], [44, -60], [36, -46], [40, -30], [50, -14], [40, -12], [28, -26], [16, -24], [6, -10], [-4, -2], [-14, -16], [-20, -26], [-34, -20], [-52, -8], [-58, -14], [-44, -30]]
    : [[-10, 0], [-6, -30], [-20, -46], [-14, -60], [-2, -56], [8, -70], [4, -84], [14, -100], [26, -96], [30, -84], [24, -70], [34, -62], [46, -70], [50, -62], [36, -50], [26, -40], [22, -24], [28, -8], [20, 0], [12, -20], [4, -14], [2, 0]];
  P_.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.fill();
  g.beginPath(); if (run) { g.moveTo(-46, -40); g.quadraticCurveTo(-70, -44, -74, -28); g.quadraticCurveTo(-62, -36, -50, -32); } else { g.moveTo(-6, -30); g.quadraticCurveTo(-30, -20, -28, 0); g.quadraticCurveTo(-20, -18, -10, -24); } g.fill(); g.restore(); }
function hdTextures() {
  if (TX.hdBanner) return;
  // the banner: green, a gold border and trim, the white horse, a swallow-tailed foot (cut out)
  TX.hdBanner = mkTex(128, 384, g => { g.clearRect(0, 0, 128, 384); g.fillStyle = '#2f7a3a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(128, 0); g.lineTo(128, 384); g.lineTo(64, 340); g.lineTo(0, 384); g.closePath(); g.fill();
    g.strokeStyle = '#d4a94a'; g.lineWidth = 7; g.beginPath(); g.moveTo(8, 6); g.lineTo(120, 6); g.lineTo(120, 366); g.lineTo(64, 328); g.lineTo(8, 366); g.closePath(); g.stroke();
    for (let y = 30; y < 90; y += 14) { g.fillStyle = '#d4a94a'; g.fillRect(16, y, 96, 3); } hdHorse(g, 60, 280, 150, '#f4f0e4'); g.fillStyle = '#d4a94a'; for (let i = 0; i < 6; i++) g.fillRect(14 + i * 18, 300, 8, 8); }, false);
  TX.hdBanner.magFilter = THREE.LinearFilter;
  // a door leaf: dark oak planks, iron straps and studs, the white horse carved and painted on it
  TX.hdDoor = mkTex(128, 256, g => { for (let i = 0; i < 6; i++) { const v = 118 + (i % 2) * 14; g.fillStyle = `rgb(${v},${v * .64 | 0},${v * .38 | 0})`; g.fillRect(i * 21.3, 0, 21.3, 256); g.fillStyle = 'rgba(40,20,8,.6)'; g.fillRect(i * 21.3, 0, 2, 256); }
    g.fillStyle = '#3a3a3e'; for (const y of [24, 118, 214]) { g.fillRect(0, y, 128, 12); for (let x = 8; x < 128; x += 20) { g.fillStyle = '#6a6a70'; g.beginPath(); g.arc(x, y + 6, 3, 0, TAU); g.fill(); g.fillStyle = '#3a3a3e'; } }
    hdHorse(g, 64, 196, 120, '#efe4c8'); }, false);
  TX.hdDoor.magFilter = THREE.LinearFilter;
  // the frieze: horses running on pale stone, a knotwork band above and below
  TX.hdFrieze = mkTex(512, 64, g => { g.fillStyle = '#d8d2c4'; g.fillRect(0, 0, 512, 64); g.strokeStyle = '#a8a294'; g.lineWidth = 3; for (const y of [5, 59]) { g.beginPath(); for (let x = 0; x <= 512; x += 4) g.lineTo(x, y + Math.sin(x * .2) * 3); g.stroke(); g.beginPath(); for (let x = 0; x <= 512; x += 4) g.lineTo(x, y - Math.sin(x * .2) * 3); g.stroke(); }
    for (let k = 0; k < 4; k++) { hdHorse(g, 64 + k * 128 + 2, 54, 38, 'rgba(120,112,98,.55)', true); hdHorse(g, 64 + k * 128, 52, 38, '#f0ebe0', true); } });
  TX.hdFrieze.magFilter = THREE.LinearFilter;
}
// the banners' cloth stirring in the wind (their top held still)
function hdClothMat(map, o = {}) { const m = new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide, alphaTest: .5, emissive: o.emissive ?? 0x0a140a });
  m.onBeforeCompile = sh => { ps1Compile(sh); sh.uniforms.uT = NK.uT; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float w_ = 1.0 - uv.y; transformed.z += (sin(uT * 2.1 + position.y * 1.3 + position.x * .7) * .22 + sin(uT * 3.7 + position.y * 2.9) * .07) * w_ * w_ * ${(o.amp ?? 1).toFixed(2)};`); };
  m.customProgramCacheKey = () => 'hdcloth' + (o.amp ?? 1); return m; }

function hdDress(K) {
  const { at, S, B, BKT, glow, merl } = K, PI = Math.PI, HB = HD.HB, C = wcCity(K, { cell: 60, pal: HD_PAL }), ring = (a, r) => [HB[0] + Math.cos(a) * r, HB[1] + Math.sin(a) * r];
  hdTextures(); const bannerM = hdClothMat(TX.hdBanner), doorM = ps1(new THREE.MeshLambertMaterial({ map: TX.hdDoor, emissive: 0x100804 })), friezeM = ps1(new THREE.MeshLambertMaterial({ map: TX.hdFrieze }));
  // (a straight run from p0 to p1 in the still stonework, its local x along it, z out of its face: a = heading, nz: which way +z points in the level)
  const run = (p0, p1, fn) => { const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); if (L < .3) return; const a = Math.atan2(p1[0] - p0[0], -(p1[1] - p0[1])), nz = [-(p1[1] - p0[1]) / L, (p1[0] - p0[0]) / L]; C.piece(M => fn(M, L, nz), p0[0], p0[1], 0, a); };
  // --- the wall kit: under its parapet a band of little round arches on corbels and a string course over them; arrow slits, round-headed; a plinth at its foot
  const corbels = (M, L, z, top, side) => { const n = Math.max(1, Math.round(L / .95)); for (let k = 0; k < n; k++) { const u = (k + .5) * L / n; M.at(hdRingGeo(.62, .62, .09, .18), 'hi', u, top - 1.7, z, 1, 1, side, 0); M.at('box', 'hi', u - L / n / 2, top - 1.55, z + side * .07, .16, .34, .16); }
    M.at('box', 'hi', L / 2, top - .95, z + side * .1, L + .1, .36, .3); };
  const slits = (M, L, z, y, side, every = 5.5, seed = 0) => { for (let u = 2 + seed % 3; u < L - 1; u += every) { M.at(hdArchGeo(.24, 1.3, .06), 'gap', u, y, z + side * .01, 1, 1, side); M.at(hdRingGeo(.24, 1.3, .12, .08), 'lo', u, y, z + side * .02, 1, 1, side); } };
  const out = p => Math.sign((p[0] - HB[0]) * 1 || 1);
  // the walls' runs (the outer wall and the second): corbels and slits on their outer face (away from the Hornburg's middle), a plinth where they meet
  // the ground, buttresses up the face every 5.5 m and a string course two-thirds up (the masonry of concept/helmsdeep-kit.jpeg and the references)
  for (const [P_, top, th] of HD.CURT || []) { let acc = 0, next = 2.5; for (let i = 0; i + 1 < P_.length; i++) { const d0 = acc; acc += Math.hypot(P_[i + 1][0] - P_[i][0], P_[i + 1][1] - P_[i][1]); const bu = []; while (next < acc) { bu.push(next - d0); next += 5.5; }
    run(P_[i], P_[i + 1], (M, L, nz) => { const mid = [(P_[i][0] + P_[i + 1][0]) / 2, (P_[i][1] + P_[i + 1][1]) / 2], o = Math.sign(nz[0] * (mid[0] - HB[0]) + nz[1] * (mid[1] - HB[1])) || 1, f = th / 2 + (hdSk() ? .15 : 0);   /* (f: the face, out on Skyrim's wall where it's there) */
      const g0 = Math.min(at(mid[0] + nz[0] * o * (f + 1.5), mid[1] + nz[1] * o * (f + 1.5)), at(...mid)); if (g0 > top - 3) return;   /* (the ground at its outer foot; where the wall runs into the cliff it's buried: nothing to dress) */
      corbels(M, L, o * f, top, o); slits(M, L, o * (f + .01), top - 6, o, 6, i); M.at('box', 'lo', L / 2, g0 - .4, o * (f + .12), L + .05, 1, .3);
      if (top - g0 > 7) { M.at('box', 'lo', L / 2, g0 + (top - g0) * .62, o * (f + .1), L + .05, .4, .22); for (const u of bu) { const t_ = u / L, os = nz[0] * o, ox = nz[1] * o; K.box(lerp(P_[i][0], P_[i + 1][0], t_) + os * (f + .35), lerp(P_[i][1], P_[i + 1][1], t_) + ox * (f + .35), g0 - 1, 1.1, top - 2.2 - g0 + 1, .7, K.stone, Math.atan2(-ox, os)); M.at('box', 'hi', u, top - 2.4, o * (f + .3), 1.2, .3, .8); }   /* (the buttresses in the kit's stone, so in its masonry) */ } }); } }
  // the Deeping Wall: corbels and slits on its face to the Coomb (south), its parapet over the walk; the causeway's parapets
  for (const id of ['dwW', 'dwE', 'cause']) { const R_ = S.RIB.find(r => r.id === id), P_ = R_.pts; for (let i = 0; i + 8 < P_.length; i += 8) { const p = P_[i], q = P_[i + 8];
    for (const sd of id === 'cause' ? [-1, 1] : [1]) { const ds = q[0] - p[0], dx = q[1] - p[1], l = Math.hypot(ds, dx) || 1, o = sd * (R_.hw + .55), a0 = [p[0] - dx / l * o, p[1] + ds / l * o], b0 = [q[0] - dx / l * o, q[1] + ds / l * o]; if (Math.min(p[2], q[2]) - Math.min(at(...a0), at(...b0)) < 2.5) continue;   /* (no band where there's hardly a wall under it: it hung in the air beside the causeway's low flights) */
      run(a0, b0, (M, L, nz) => { const f = Math.sign(nz[0] * (-dx / l * sd) + nz[1] * (ds / l * sd)) || 1, top = p[2] + 1.15; corbels(M, L, f * .35, top, f); if (id !== 'cause' && i % 24 === 0) slits(M, L, f * .4, p[2] - 5, f, 7, i); }); } } }
  // the round towers: a corbelled crown of little arches and a band round their tops, three slits down their fronts
  for (const [s, x, r, top] of HD.TWRS || []) C.piece(M => { const n = Math.max(10, Math.round(TAU * r / .95)); for (let k = 0; k < n; k++) { const a = k / n * TAU, c = Math.cos(a), sn = Math.sin(a); M.at(hdRingGeo(.62, .62, .09, .18), 'hi', sn * (r + .05), top - 1.7, c * (r + .05), 1, 1, 1, a); }
      M.at('cyl', 'hi', 0, top - 1.05, 0, r + .25, .4, r + .25); for (const o of [-.6, 0, .6]) { const a = PI + o; M.at(hdArchGeo(.26, 1.4, .06), 'gap', Math.sin(a) * (r + .02), top - 6 - Math.abs(o) * 3, Math.cos(a) * (r + .02), 1, 1, 1, a); } }, s, x, 0, Math.atan2(s - HB[0], x - HB[1]) + PI / 2);
  // --- the tall tower: chamfered buttresses up its corners, the timber hoarding gallery on its beams near the top, the belfry's round arches three a
  //     side over it, the long banner down its south face, flags on poles at its top
  { const [ts, tx, h, y0, top] = HD.TOWER;
    C.piece(M => { for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { M.at('box', 'lo', u * (h + .1), y0 - 3, v * (h + .1), 1.5, 34 - y0 + 3, 1.5, PI / 4); M.at('box', 'hi', u * (h + .25), 34, v * (h + .25), 1.2, .5, 1.2, PI / 4); }
      const gy = 35.5; for (let k = 0; k < 4; k++) { const ry = k * PI / 2, [fx, fz] = [Math.sin(ry), Math.cos(ry)]; for (let u = -h; u <= h + .01; u += 1.25) { const [bx, bz] = wcTo(fx * (h + .6), fz * (h + .6), ry, u, 0); M.at('box', 'woodD', bx, gy - .5, bz, .25, .25, 1.6, ry); }
        const [cx, cz] = wcTo(0, 0, ry, 0, h + 1.2); M.at('box', 'wood', cx, gy, cz, 2 * h + 2.6, 2.6, .25, ry); const [rx, rz] = wcTo(0, 0, ry, 0, h + .9); M.at('box', 'woodD', rx, gy + 2.6, rz, 2 * h + 3, .3, 1.4, ry);
        for (const u of [-3, 0, 3]) { const [ax, az] = wcTo(0, 0, ry, u, h + .02); M.at(hdArchGeo(1.6, 3.2, .08), 'gap', ax, 39.6, az, 1, 1, 1, ry); const [gx, gz] = wcTo(0, 0, ry, u, h + .06); M.at(hdRingGeo(1.6, 3.2, .16, .12), 'hi', gx, 39.6, gz, 1, 1, 1, ry); } }
      M.at('box', 'hi', 0, 39.3, 0, 2 * h + .5, .3, 2 * h + .5); }, ts, tx, 0, 0);
    { const q = tw(ts - h - .12, tx, 30), b = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 10, 1, 8), bannerM); b.position.copy(q); b.rotation.y = PI; scene.add(b); }
    for (const [u, v] of [[-1, 1], [1, -1]]) { const s = ts + u * (h - .6), x = tx + v * (h - .6), q = tw(s, x, top + 1.1); part(GEO.cyl, lam(0x5e3c22), scene, q.x, q.y + 2.5, q.z, .07, 5, .07); const f = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .9, 6, 1), bannerM); f.position.set(q.x, q.y + 4.4, q.z); f.rotation.z = -PI / 2; f.rotation.y = .6; scene.add(f); } }
  // --- the great gate: the moulded orders of its round arch, a rearing horse in each spandrel, the timber gallery over it on its beams, the doors
  { const gA = hdAng(HD.GATE[0], HD.GATE[1]), r0 = hdRO(gA), p0 = ring(gA - .09, r0), p1 = ring(gA + .09, r0);
    run(p0, p1, (M, L, nz) => { const o = Math.sign(nz[0] * (p0[0] + p1[0] - 2 * HB[0]) + nz[1] * (p0[1] + p1[1] - 2 * HB[1])) || 1, z = o * 2.55;
      for (const [w, t, L_] of [[6.2, .35, 'hi'], [7, .35, 'lo'], [7.8, .3, 'hi']]) M.at(hdRingGeo(w, 9 + (w - 6) / 2, t, .3), L_, L / 2, 12, z, 1, 1, o);
      for (const sd of [-1, 1]) { M.at('box', 'hi', L / 2 + sd * 3.5, 12, z + o * .1, .6, 6, .5); M.at('box', 'lo', L / 2 + sd * 3.5, 18, z + o * .1, .9, .4, .6); }
      M.at('box', 'hi', L / 2, 22.2, z + o * .12, L - 1, .4, .4);
      for (let u = 1; u < L - .5; u += 1.3) M.at('box', 'woodD', u, 22.8, z + o * .9, .28, .28, 2, 0); M.at('box', 'wood', L / 2, 24.2, z + o * 1.7, L - .6, 2.8, .22); M.at('box', 'woodD', L / 2, 26.9, z + o * 1.3, L - .2, .3, 1.5);
      for (let u = 1.6; u < L - 1; u += 2.1) M.at('box', 'gap', u, 24.6, z + o * 1.82, .5, .9, .04); });
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c = m(p0, p1), nrm = [c[0] - HB[0], c[1] - HB[1]], nl = Math.hypot(...nrm), ns = nrm[0] / nl, nx = nrm[1] / nl, hd = Math.atan2(p1[0] - p0[0], -(p1[1] - p0[1]));
    // (the horses in the spandrels: white relief on the stone)
    { const hm = ps1(new THREE.MeshLambertMaterial({ map: mkTex(128, 128, g => { g.clearRect(0, 0, 128, 128); hdHorse(g, 64, 118, 108, '#f2ede2'); }, false), transparent: true, alphaTest: .4 }));
      for (const sd of [-1, 1]) { const u = sd * 4.6, q = tw(c[0] + ns * 2.82 + Math.sin(hd) * 0 + (p1[0] - p0[0]) / Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) * u, c[1] + nx * 2.82 + (p1[1] - p0[1]) / Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) * u, 19.8);
        const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.6 * sd, 2.6), hm); pl.position.copy(q); pl.lookAt(tw(c[0] + ns * 9, c[1] + nx * 9, 19.8)); scene.add(pl); } }
    // (the doors, each leaf carved with the white horse, standing open against the gateway's sides)
    for (const sd of [-1, 1]) { const d = new THREE.Mesh(new THREE.PlaneGeometry(3, 8.6), doorM), q = tw(c[0] - ns * .8 + (p1[0] - p0[0]) / 12 * sd * 2.9, c[1] - nx * .8 + (p1[1] - p0[1]) / 12 * sd * 2.9, 16.3); d.position.copy(q); d.lookAt(tw(c[0] - ns * .8, c[1] - nx * .8, 16.3)); d.rotateY(sd * PI / 2); scene.add(d); } }
  // --- banners of Rohan on poles: along the causeway's parapets (every 10 m, side by side in turn), along the Deeping Wall's (every 20 m), at the gate
  const banners = []; const pole = (s, x, y, h = 5.5, face = 0) => { const q = tw(s, x, y); part(GEO.cyl, lam(0x6a4226), scene, q.x, q.y + h / 2, q.z, .09, h, .09); part(GEO.cone, lam(0x4a4a50, { emissive: 0x101014 }), scene, q.x, q.y + h + .22, q.z, .1, .45, .1);
    part(GEO.cyl, lam(0x6a4226), scene, q.x + Math.cos(face) * .6, q.y + h - .35, q.z + Math.sin(face) * .6, .04, 1.3, .04).rotation.z = PI / 2; banners.push([q.x + Math.cos(face) * .65, q.y + h - 1.95, q.z + Math.sin(face) * .65, face]); };
  for (const [id, every, sides] of [['cause', 10, [-1, 1]], ['dwW', 20, [1]], ['dwE', 20, [1]]]) { const R_ = S.RIB.find(r => r.id === id); let next = 4, n = 0;
    for (const p of R_.pts) { if (p[3] < next) continue; next += every; const i = R_.pts.indexOf(p), q = R_.pts[Math.min(i + 2, R_.pts.length - 1)], ds = q[0] - p[0], dx = q[1] - p[1], l = Math.hypot(ds, dx) || 1, sd = sides[n++ % sides.length], o = sd * (R_.hw + .55);
      pole(p[0] - dx / l * o, p[1] + ds / l * o, p[2] + 1.1, 5.5, Math.atan2(ds, -dx)); } }
  { const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.2, 3.2, 1, 6), bannerM, banners.length), Q = new THREE.Quaternion(); banners.forEach(([x, y, z, f], i) => { _m4.compose(_a.set(x, y, z), Q.setFromAxisAngle(UPV, -f), _sc.set(1, 1, 1)); im.setMatrixAt(i, _m4); }); im.frustumCulled = false; scene.add(im); }
  // --- braziers: an iron fire basket on a stone pedestal, burning: at the gate, round the courts, before the hall, along the walls
  const braz = (s, x, y) => { if (y === undefined) y = at(s, x); C.piece(M => { M.at('box', 'mar', 0, 0, 0, .8, 1.05, .8); M.at('box', 'hi', 0, 1.05, 0, .95, .15, .95); M.at('cyl', 'iron', 0, 1.2, 0, .5, .12, .5); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; M.at('box', 'iron', Math.sin(a) * .5, 1.3, Math.cos(a) * .5, .06, .55, .06, a); } M.at('cyl', 'iron', 0, 1.82, 0, .58, .07, .58); }, s, x, y, 0);
    BKT.fires.push([s, x, y + 1.75]); glow(s, x, y + 2.1, 0xffa040, 4.5, .55); B.push([s - .45, s + .45, x - .45, x + .45, y + 1.9, 'wall', y - .5]); };
  { const gA = hdAng(HD.GATE[0], HD.GATE[1]); for (const sd of [-1, 1]) { const [s, x] = ring(gA + sd * .075, hdRO(gA) + 4.2); braz(s, x, 12); } }
  for (const a of [-2.2, -2.6, -3.5, -3.85, -4.2]) { const [s, x] = ring(a, HD.R2 + 4.2); if (hdInLower(s, x)) braz(s, x, 12); }
  for (const [s, x] of [[20, 80], [20, 110], [36, 74], [36, 116]]) braz(s, x, 20);
  for (const [s, x] of [[52, 80], [52, 116], [61, 90], [61, 106]]) braz(s, x, 26);
  { const R_ = S.RIB.find(r => r.id === 'dwE'); for (const f of [.25, .6]) { const p = R_.pts[Math.floor(R_.pts.length * f)]; braz(p[0] - 1.4, p[1], 12); } }
  // --- the hall's front under the cliff: below, an arcade of five round arches on columns (the middle one the door), a frieze of running horses and a
  //     band of knotwork over it, above a gallery of smaller arches on columns, a cornice; the low steps up to it, torches either side of the door
  { const [s, x0, x1, y0] = HD.HALL, L = x1 - x0, zf = 1.65;   // (its front face, towards the forecourt: local +z is south here)
    C.piece(M => { const bay = L / 5; for (let k = 0; k <= 5; k++) { M.at('cyl', 'hi', k * bay, 0, zf + .35, .5, 6.2, .5); M.at('box', 'hi', k * bay, 6.1, zf + .35, 1.2, .45, 1.2); M.at('box', 'lo', k * bay, 0, zf + .35, 1.3, .45, 1.3); }
      for (let k = 0; k < 5; k++) { const u = (k + .5) * bay; M.at(hdArchGeo(bay - 1.1, 7.6, .1), k === 2 ? 'woodD' : 'gap', u, 0, zf - .05, 1, 1, 1); M.at(hdRingGeo(bay - 1.1, 7.6, .38, .4), 'hi', u, 0, zf, 1, 1, 1); }
      M.at('box', 'mar', L / 2, 8.4, zf - .05, L + .4, 1.5, .5); M.at('box', 'hi', L / 2, 8.3, zf + .25, L + .6, .2, .6); M.at('box', 'hi', L / 2, 9.95, zf + .25, L + .6, .25, .6);
      const gb = L / 10; for (let k = 0; k <= 10; k++) M.at('cyl', 'hi', k * gb, 10.2, zf + .2, .2, 2.4, .2); for (let k = 0; k < 10; k++) M.at(hdArchGeo(gb - .5, 2.9, .1), 'gap', (k + .5) * gb, 10.2, zf - .05, 1, 1, 1);
      for (let k = 0; k < 10; k++) M.at(hdRingGeo(gb - .5, 2.9, .16, .3), 'hi', (k + .5) * gb, 10.2, zf, 1, 1, 1);
      M.at('box', 'hi', L / 2, 13.2, zf + .4, L + 1, .6, 1.2); M.at('box', 'mar', L / 2, 13.8, zf - .2, L + .6, .8, .8);
      // (the upper storey, after the references: pilasters between the bays, two tall round-headed windows a bay, the middle bay's great window
      //  the cornice, a crenellated parapet along the top)
      for (let k = 0; k <= 5; k++) { M.at('box', 'hi', k * bay, 14.6, zf + .3, 1.2, 6.4, .6); M.at('box', 'lo', k * bay, 20.8, zf + .35, 1.5, .5, .8); }
      for (let k = 0; k < 5; k++) { const c = (k + .5) * bay; for (const u of k === 2 ? [c] : [c - 1.75, c + 1.75]) { const w = k === 2 ? 3.4 : 1.5, h = k === 2 ? 5.2 : 4.4; M.at(hdArchGeo(w, h, .1), 'gap', u, 15.4, zf - .05, 1, 1, 1); M.at(hdRingGeo(w, h, .2, .3), 'hi', u, 15.4, zf, 1, 1, 1); M.at('box', 'hi', u, 15.2, zf + .2, w + .6, .3, .5); } }
      M.at('box', 'hi', L / 2, 21.2, zf + .45, L + 1.4, .6, 1.4); M.at('box', 'mar', L / 2, 21.8, zf + .15, L + 1, .8, 1);
      for (let u = .6; u < L; u += 1.9) M.at('box', 'mar', u, 22.6, zf + .3, .95, 1, .7);
      for (let k = 0; k < 3; k++) M.at('box', 'lo', L / 2, -.2, zf + 1.4 + k * .9, 22 - k * 2, .12 * (3 - k) + .2, .9); }, s, x0, y0, PI);
    { const fr = new THREE.Mesh(new THREE.PlaneGeometry(L, 1.2), friezeM), q = tw(s - zf - .32, (x0 + x1) / 2, y0 + 9.15); fr.position.copy(q); fr.lookAt(tw(s - 10, (x0 + x1) / 2, y0 + 9.15)); scene.add(fr); }
    for (let k = 0; k < 3; k++) { const w = 11 - k, d = .9; B.push([s - zf - 1.4 - k * .9 - d / 2, s - zf - 1.4 - k * .9 + d / 2, (x0 + x1) / 2 - w, (x0 + x1) / 2 + w, y0 + .12 * (3 - k), 'wall', y0 - .5]); }
    for (const sd of [-1, 1]) { const ts = s - zf - 3.6, tx = (x0 + x1) / 2 + sd * 7.5, q = tw(ts, tx, y0); part(GEO.cyl, lam(0x3a3a3e), scene, q.x, q.y + 1.2, q.z, .06, 2.4, .06); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.fire, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); sp.position.set(q.x, q.y + 2.8, q.z); sp.scale.set(.6, 1, 1); scene.add(sp); torchSprites.push(sp); glow(ts, tx, y0 + 2.9, 0xffb060, 3, .5); } }
  // --- the Glittering Caves' mouth: a round arch carved with knotwork set in the rock at the forecourt's east end, a lantern on its bracket
  { const p0 = [58.4, 118.6], p1 = [53.2, 118.6]; run(p0, p1, (M, L) => { M.at(hdRingGeo(5, 6, .55, .9), 'hi', L / 2, 26, 0, 1, 1, 1); M.at(hdRingGeo(6.1, 6.55, .25, .7), 'lo', L / 2, 26, -.1, 1, 1, 1);
      for (const sd of [-1, 1]) M.at('box', 'hi', L / 2 + sd * 2.8, 26, 0, .6, 3.5, 1); M.at('box', 'iron', L / 2 + 3.3, 29.6, .6, .1, .1, 1.1); M.at('box', 'lamp', L / 2 + 3.3, 29.3, 1.2, .3, .45, .3); });
    glow(52.8, 121.4, 29.5, 0xffd890, 3, .6); }
  // --- the courts: stone benches, a well in the lower court, crates and barrels by the gate and the walls, timber doors into the walls
  for (const [s, x, a] of [[24, 86, 0], [24, 104, 0], [54, 86, 0], [54, 110, 0], [-2, 70, .9], [-6, 118, -.9]]) { C.piece(M => { M.at('box', 'hi', 0, .42, 0, 2.2, .16, .6); for (const u of [-.8, .8]) M.at('box', 'mar', u, 0, 0, .3, .42, .5); }, s, x, at(s, x), a); B.push([s - 1, s + 1, x - 1, x + 1, at(s, x) + .58, 'wall', at(s, x) - .5]); }
  { const [s, x] = ring(.15, HD.R2 + 11); C.piece(M => { M.at('cyl', 'mar', 0, 0, 0, 1.3, .9, 1.3); M.at('cyl', 'gap', 0, .85, 0, 1, .08, 1); for (const u of [-1.2, 1.2]) M.at('box', 'woodD', u, 0, 0, .18, 2.6, .18); M.at('box', 'woodD', 0, 2.5, 0, 2.6, .16, .16); M.at('cyl', 'wood', 0, 1.7, 0, .12, .6, .12); }, s, x, HD.WALK, .3); B.push([s - 1.3, s + 1.3, x - 1.3, x + 1.3, HD.WALK + .9, 'wall', HD.WALK - .5]); }
  const crate = (s, x, y, a) => { C.piece(M => { M.at('box', 'wood', 0, 0, 0, 1, 1, 1); M.at('box', 'woodD', 0, .45, 0, 1.04, .1, 1.04); }, s, x, y, a); B.push([s - .5, s + .5, x - .5, x + .5, y + 1, 'wall', y - .5]); };
  const barrel = (s, x, y) => { C.piece(M => { M.at('cyl', 'wood', 0, 0, 0, .42, 1.1, .42); for (const v of [.18, .9]) M.at('cyl', 'iron', 0, v, 0, .44, .06, .44); }, s, x, y, 0); B.push([s - .42, s + .42, x - .42, x + .42, y + 1.1, 'wall', y - .5]); };
  for (const [s, x] of [[-26, 70], [-27, 71.3], [-4, 64], [6, 121], [40, 64]]) { const y = at(s, x); crate(s, x, y, rand(0, 1)); barrel(s + 1.3, x + .4, y); }
  for (const a of [-2.3, -3.55, -4.0, -4.35]) { const r = hdRO(a) - 1.35, [s, x] = ring(a, r); C.piece(M => { M.at(hdArchGeo(2.2, 3.2, .1), 'woodD', 0, 0, 0, 1, 1, 1); M.at(hdRingGeo(2.2, 3.2, .3, .3), 'hi', 0, 0, -.05, 1, 1, 1); M.at('box', 'iron', 0, 1.5, .07, 1.9, .1, .04); }, s, x, HD.WALK, Math.atan2(HB[0] - s, HB[1] - x) + PI / 2); }
  // --- the Coomb: bright grass in tufts, drifts of flowers, round trees in clumps and alone; great rock at the cliffs' feet (single masses, never piled)
  { const tufts = [], flow = [], trees = [], rocks = [];
    const freeC = (s, x, r) => K.clearOf(s, x, r) && !hdOnPath(s, x) && Math.abs(x - hdStreamX(s)) > 4 + r && hdR(s, x) > 62;
    for (let k = 0, n = 0; k < 20000 && n < 900; k++) { const s = rand(-168, 78), x = rand(-150, 150), y = at(s, x); if (y < .3 || y > 6 || !freeC(s, x, .6)) continue; n++; const q = tw(s, x, y); (Math.random() < .25 ? flow : tufts).push([q.x, q.y, q.z, rand(.5, 1.1)]); }
    for (let c = 0, n = 0; c < 500 && n < 34; c++) { const s = rand(-165, 70), x = rand(-138, 138); if (!freeC(s, x, 5)) continue; n++; const k = 1 + (Math.random() * 4 | 0); for (let j = 0; j < k; j++) { const ss = s + rand(-5, 5), xx = x + rand(-5, 5), y = at(ss, xx); if (y < .3 || y > 5 || !freeC(ss, xx, 3)) continue; trees.push([ss, xx, y]); } }
    for (let k = 0, n = 0; k < 6000 && n < 44; k++) { const s = rand(-168, 30), x = rand(-160, 160), y = at(s, x), up = Math.max(at(s + 7, x), at(s - 7, x), at(s, x + 7), at(s, x - 7)), lo = Math.min(at(s + 2, x), at(s - 2, x), at(s, x + 2), at(s, x - 2)); if (y < .6 || y > 7 || up - y < 8 || y - lo > 1.2 || !K.clearOf(s, x, 7) || hdR(s, x) < 62) continue; n++; rocks.push([s, x, lo, rand(3, 7)]); }   // (at the cliffs' feet: low ground with a cliff close by, level enough to sit on)
    nkTufts(tufts, TX.nkGrass || (TX.nkGrass = nkGrassTex()), { color: hdSkG() ? 0xc8c896 : 0xd8f0a0 });   /* (muted on Skyrim's field grass) */ nkTufts(flow, TX.nkFlower || (TX.nkFlower = nkFlowerTex()));
    const SK = ['sk_aspen1', 'sk_aspen2', 'sk_aspen3', 'sk_aspen4', 'sk_aspen5', 'sk_aspen6'].filter(n => PROPS[n]);
    if (SK.length) { const by = new Map(); trees.forEach(([s, x, y], i) => { const n = SK[i % SK.length], q = tw(s, x, y - .3); if (!by.has(n)) by.set(n, []); by.get(n).push([q.x, q.y, q.z, rand(10, 15), rand(0, TAU)]); }); for (const [n, l] of by) propScatter(n, l, 'h'); }
    else nkTrees(trees.map(([s, x, y]) => { const q = tw(s, x, y); const h = rand(7, 11); return [q.x, q.y, q.z, h * .62, h, [0xffffff, 0xe8f4d0, 0xfff4d4][Math.random() * 3 | 0]]; }), { crown: { dark: 0x2e5a2a, mid: 0x4e8a34, lit: 0x9ac850 } });
    const SR = ['sk_rockl1', 'sk_rockl2', 'sk_rockl3', 'sk_rockl4', 'sk_rockl5', 'sk_rockcliff1', 'sk_rockcliff2', 'sk_rockcliff3'].filter(n => PROPS[n]);
    for (const [s, x, y, r] of rocks) { if (SR.length) propOne(SR[Math.random() * SR.length | 0], s, x, y - r * .25, rand(0, TAU), r * 2.4); else K.pillar(s, x, y - 3, y + r * rand(.6, 1.1), r, { mass: true, solid: false }); }
    // (Skyrim's great cliffs along the foot of the Coomb's walls, turned to face into it, where they've been converted)
    const SC = [];   /* (Skyrim's mountain pieces are made to sink into its own land: here they hung in the air, so the cliffs stay Valinor's) */
    if (SC.length) for (const [s0, x0, s1, x1] of [[-170, -150, 10, -150], [-170, 158, -20, 158], [40, -150, 60, -40]]) { const L = Math.hypot(s1 - s0, x1 - x0); for (let u = 0; u < L; u += 34) { const s = lerp(s0, s1, u / L), x = lerp(x0, x1, u / L), y = at(s, x); propOne(SC[(u / 34 | 0) % SC.length], s, x, Math.min(y, 20) - 6, Math.atan2(-(x - 0), -(s + 60)) + rand(-.3, .3), rand(60, 90)); } } }
  C.flush();
}


// =====================================================================
//  SKYRIM'S WALLS (where Convert-Skyrim.ps1 has made models/props/sk_wrwall.glb): the Hornburg as a Skyrim stronghold. All its stone (walls, towers,
//  the Deeping Wall, the tall tower, the gate) drawn in Whiterun's rubble masonry lifted to the Hornburg's warm pale (BK_PLACES.helm.prep: stoneTex,
//  stoneTri), the outer wall's runs built of Whiterun's wall pieces. The walls you walk on, fight on and climb stay the kit's, inside them; without
//  the piece, as before. (Tried and left out: Solitude's buttressed wall on the Deeping Wall's face, whose buttresses came out as thin posts squeezed
//  to its depth; Solitude's cut stone on the dressing, which the white city kit lays on its dark openings too)
// =====================================================================
const hdSk = () => !!PROPS.sk_wrwall;
// a curving run of wall ([[s, x]]) as straight lengths of about 11 m (Skyrim's wall pieces are straight), its ends kept
function hdChords(P_) { const cum = [0]; for (let i = 1; i < P_.length; i++) cum.push(cum[i - 1] + Math.hypot(P_[i][0] - P_[i - 1][0], P_[i][1] - P_[i - 1][1]));
  const L = cum[cum.length - 1], n = Math.max(1, Math.round(L / 11)), out = [];
  for (let k = 0; k <= n; k++) { const u = k / n * L; let i = 1; while (i < P_.length - 1 && cum[i] < u) i++; const f = clamp((u - cum[i - 1]) / (cum[i] - cum[i - 1] || 1), 0, 1); out.push([lerp(P_[i - 1][0], P_[i][0], f), lerp(P_[i - 1][1], P_[i][1], f)]); }
  return out; }
// a Skyrim picture brightened: its mean brought up to `mean` (0 to 255), its own colour kept a little (`keep`), the rest the warm pale of `hex`
const HD_SKT = new Map();
function hdSkLift(tex, hex = 0xf2ece0, mean = 196, keep = .3) {
  if (!tex || !tex.image || !tex.image.width) return tex; const key = tex.uuid + hex + mean + keep; if (HD_SKT.has(key)) return HD_SKT.get(key);
  const im = tex.image, cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, cv.width, cv.height), p = d.data, c = new THREE.Color(hex), lum = i => .3 * p[i] + .59 * p[i + 1] + .11 * p[i + 2]; let sum = 0;
  for (let i = 0; i < p.length; i += 4) sum += lum(i); const k = mean / Math.max(8, sum / (p.length / 4));
  for (let i = 0; i < p.length; i += 4) { const l = lum(i); for (let j = 0; j < 3; j++) p[i + j] = Math.min(255, (l * [c.r, c.g, c.b][j] * (1 - keep) + p[i + j] * keep) * k); p[i + 3] = 255; }
  g.putImageData(d, 0, 0); const t = tex.clone(); t.image = cv; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.needsUpdate = true; HD_SKT.set(key, t); return t;
}
// Whiterun's masonry (the wall piece's biggest picture), for the kit's stone
function hdSkStone() { const P_ = PROPS.sk_wrwall; if (!P_) return null; let best = null, n = 0;
  for (const p of P_.parts) { const c = p.g.index ? p.g.index.count : p.g.attributes.position.count; if (p.m.map && c > n) { n = c; best = p.m.map; } } return best && hdSkLift(best, 0xfff2dc, 220, .12); }
const HD_SKM = new Map();
const hdSkMat = m => { if (HD_SKM.has(m.uuid)) return HD_SKM.get(m.uuid); const map = m.map && hdSkLift(m.map), o = ps1(new THREE.MeshLambertMaterial({ map: map || null, color: map ? 0xffffff : 0xd8d2c4, emissive: 0x141210, side: THREE.DoubleSide }));   /* (some of Skyrim's walls come inside out) */ HD_SKM.set(m.uuid, o); return o; };
// many copies of one Skyrim piece, each stretched to its place: [world position of its foot's middle, heading (its length along d), length, height,
// thickness, lean (its top tipped back towards -z)]: one instanced mesh a part
function hdSkPieces(name, list) {
  const P_ = PROPS[name]; if (!P_ || !list.length) return 0; const sz = P_.size, Q = new THREE.Quaternion(), T = new THREE.Quaternion(), X = new V3(1, 0, 0);
  for (const p of P_.parts) { const im = new THREE.InstancedMesh(p.g, hdSkMat(p.m), list.length);
    list.forEach(([q, h, L, H, D, lean = 0], i) => { Q.setFromAxisAngle(UPV, h).multiply(T.setFromAxisAngle(X, -lean)); _m4.compose(q, Q, _sc.set(L / sz.x, H / sz.y, D / sz.z)); im.setMatrixAt(i, _m4); });
    im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; scene.add(im); }   /* (r128 culls an instanced mesh by its one model at the origin) */
  return list.length;
}
// a piece's place from level points: its foot's middle between p0 and p1 ([s, x]) moved out along the face's outward normal n ([s, x]) by off, at y;
// the heading that lays its length along p0-p1 with its +z out towards n
function hdSkAt(p0, p1, n, off, y) {
  const a = tw(p0[0], p0[1], 0), b = tw(p1[0], p1[1], 0), q = tw((p0[0] + p1[0]) / 2 + n[0] * off, (p0[1] + p1[1]) / 2 + n[1] * off, y), d = b.sub(a);
  let h = Math.atan2(-d.z, d.x); const out = tw(p0[0] + n[0], p0[1] + n[1], 0).sub(a); if (Math.sin(h) * out.x + Math.cos(h) * out.z < 0) h += Math.PI;   // (+z after turning by h: (sin h, 0, cos h))
  return [q, h];
}
function hdSkyrim(K) {
  if (!hdSk()) return; const { at } = K, HB = HD.HB;
  // --- the outer wall: a Whiterun wall piece on each of its straight lengths, from under the ground to the wall's top (the kit's merlons stand on
  //     it), a little thicker than the kit's wall so that's hidden inside
  const wr = [];
  for (const [P_, top, th] of HD.CURT || []) for (let k = 0; k + 1 < P_.length; k++) { const p0 = P_[k], p1 = P_[k + 1], len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); if (len < 2) continue;   // (the runs already straight lengths: hdChords)
    const nr = [(p0[0] + p1[0]) / 2 - HB[0], (p0[1] + p1[1]) / 2 - HB[1]], nl = Math.hypot(...nr) || 1, nn = [nr[0] / nl, nr[1] / nl];
    let foot = 1e9; for (let u = 0; u <= 1.001; u += .2) for (const o of [-1.6, 1.6]) foot = Math.min(foot, at(lerp(p0[0], p1[0], u) + nn[0] * o, lerp(p0[1], p1[1], u) + nn[1] * o)); foot -= 2;
    if (top - foot < 3) continue; const [q, h] = hdSkAt(p0, p1, nn, 0, foot); wr.push([q, h, len + .5, top - foot, th + .3]); }
  hdSkPieces('sk_wrwall', wr); HD.SK = { wr: wr.length };
  if (new URLSearchParams(location.search).get('info')) console.log(`Helm's Deep: ${wr.length} of Whiterun's wall pieces on the outer wall`);
}

// =====================================================================
//  SKYRIM'S GROUND (where Convert-SkyrimTextures.ps1 has made textures/skyrim/*.jpg): the Coomb's grass in Whiterun's field grass, the cliffs and
//  the mountains round it in Skyrim's mountain slabs, in place of Valinor's bright green and pale rock; without them, as before
// =====================================================================
const HD_SKP = {}, HD_SKPN = ['fieldgrass1', 'fieldgrass2', 'fielddirtgrass', 'tundra1', 'tundra2', 'tundramoss', 'tundrarocks', 'dirtpath', 'dirt', 'rocks', 'mountain1', 'mountain2', 'dirtcliffs'];
async function loadSkyrimPics() {
  if (!LOCAL_ASSETS || new URLSearchParams(location.search).get('props') === 'none') return;
  await Promise.all(HD_SKPN.map(async n => { try { HD_SKP[n] = await loadImage(`textures/skyrim/${n}.jpg`); } catch (e) { } }));
}
const hdSkG = () => !!HD_SKP.fieldgrass2;
// one of them as a tiling picture, brightened to sit in Valinor's light (hdSkLift: its mean brought up, how much of its own colour it keeps: HD_SKLIFT)
const HD_SKLIFT = { fieldgrass2: [0xffffff, 135, 1], fieldgrass1: [0xffffff, 150, 1], mountain1: [0xf2eadc, 165, .45], mountain2: [0xf2eadc, 165, .45] };
const HD_SKTX = new Map();
function hdSkTex(n) { if (HD_SKTX.has(n)) return HD_SKTX.get(n); const im = HD_SKP[n]; if (!im) return null;
  const t = new THREE.Texture(im); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; t.needsUpdate = true; const lf = HD_SKLIFT[n], o = lf ? hdSkLift(t, ...lf) : t; o.anisotropy = 4; HD_SKTX.set(n, o); return o; }
