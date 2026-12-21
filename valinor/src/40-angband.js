'use strict';
// =====================================================================
//  ANGBAND, the gates of Thangorodrim, after Stefan's paintings and plans (concept/angband-*): the end-game fortress, built into the black cliff under a
//  crimson sky. From the rock outcrop where a gargoyle crouches, between lines of iron stakes, over the long stone bridge on its arches, gothic lamp spires
//  burning along its parapets, high over the river of lava that runs right across the level in its gorge; to the forecourt before the great gate; and in,
//  up through tiers of angled walls on one axis: the ward behind the outer wall, the straight stair in two flights through the gate in the inner wall, the
//  terrace standing in a moat of fire before the keep's burning door, and Thangorodrim behind it all, lava running down it and smoke pouring from its peaks.
//  From the north-west a river of poison winds down its valley, glowing acid green, and falls hissing into the lava. The one place besides the mines allowed
//  to be dark, but the way always readable: the lamps, the braziers, the lava's glow, the fire in the windows.
//  Its land and ways are the Beleriand kit's (36-bel-kit.js); its walls and towers are put together with the white city kit's still stonework (50) in black
//  (AN_PAL); its lava, flames, smoke and embers are Mount Doom's, from the fire kit (58). ?layout=anfauglith: the old road and gate (angbandLayout, buildAngband)
// =====================================================================
// (s: north, x: east, y: up, in metres.) DECK: the bridge's height (and the outcrop's and the forecourt's); LAVA: the lava's height; BR: the bridge
// [s0, x0, s1, x1]; AX: the fortress's axis (x); WARD: the inner ward's height; TERR: the terrace's; MOAT: the fire round the terrace; OUT, INN: the outer
// and the inner wall's front, corner by corner from west to east [s, x]; WALL: their tops; KEEP: the keep front's s; RIVER: the lava river [s, x, half
// width], TRIB: the streams into it from the falls; POISON: the poison river [s, x, its surface's height, half width]
const AN = { DECK: 20, LAVA: -.5, BR: [-50, -3, 10, 3], AX: 4, WARD: 22, TERR: 38, MOAT: 33.4, KEEP: 108.5, WALL: [39, 36.5],
  OUT: [[125, -62], [94, -62], [70, -57], [47, -43], [37, -16], [37, 24], [47, 51], [70, 65], [94, 70], [125, 70]], INN: [[125, -40], [98, -40], [82, -32], [71, -14], [71, 22], [82, 40], [98, 48], [125, 48]],
  RIVER: [[-1, -116, 8], [-8, -80, 8], [-15, -44, 9], [-20, -12, 8], [-18, 14, 8], [-9, 38, 9], [4, 60, 8], [10, 84, 8], [7, 116, 8]],
  TRIB: [[[31, -29, 3], [14, -31, 3], [-10, -28, 4]], [[30, 38, 3], [16, 40, 3.5], [-4, 38, 4]], [[8, 12, 3], [-2, 14, 3.5], [-14, 14, 4]], [[44, 66, 2.5], [22, 66, 3], [6, 62, 4]], [[6, -10, 2.5], [-6, -10, 3], [-14, -12, 4]]],
  POISON: [[114, -96, 19, 4], [90, -91, 14.5, 4.5], [66, -84, 10, 4], [46, -77, 6.8, 5], [28, -71, 4.4, 6], [14, -62, 3.2, 5], [6, -54, 2.6, 4]] };
const AN_PAL = { mar: [0x282224, 0], hi: [0x372e30, 0], lo: [0x231d1f, 0], sh: [0x140f10, 0], iron: [0x1c191a, 4], ironL: [0x3a3230, 4], rust: [0x5a2618, 4], gap: [0x0a0606, 4], fire: [0xc84a10, 8], fireL: [0xe86a18, 8], ember: [0x7a2206, 8], stake: [0x2a1e1a, 4], cone: [0x161213, 0], gold: [0x3a3230, 4] };
const anSS = ngSS;
// the cracks in the gorge's floor, where the fire shows through: a net of winding lines
const anCrack = (s, x) => Math.min(Math.abs(Math.sin(s * .071 + Math.sin(x * .043) * 1.7)), Math.abs(Math.sin(x * .083 + Math.sin(s * .057) * 1.9)));
// along a run of points [s, x, ...]: [how far off (s, x) is, the third number there, the fourth]
function anAlong(R, s, x) { let m = 1e9, a = 0, b = 0; for (let i = 0; i + 1 < R.length; i++) { const p = R[i], q = R[i + 1], ds = q[0] - p[0], dx = q[1] - p[1], t = clamp(((s - p[0]) * ds + (x - p[1]) * dx) / (ds * ds + dx * dx), 0, 1), d = Math.hypot(s - p[0] - ds * t, x - p[1] - dx * t); if (d < m) { m = d; a = lerp(p[2], q[2], t); b = lerp(p[3] || 0, q[3] || 0, t); } } return [m, a, b]; }
// how far (s, x) is outside the lava's banks (below 0: in the fire)
const anRiver = (s, x) => { const w = 1.6 * Math.sin(s * .13 + x * .07) + .7 * Math.sin(x * .31 - s * .2); let m = 1e9; for (const R of [AN.RIVER, ...AN.TRIB]) { const [d, hw] = anAlong(R, s, x); m = Math.min(m, d - hw + w * (hw > 5 ? 1 : .4)); } return m; };
// how far (s, x) is inside a line of walls (below 0: outside it); the walls' stone is the first 4 m in
function anIn(P_, s, x) { let m = 1e9, inside = false; for (let i = 0; i + 1 < P_.length; i++) { const [s0, x0] = P_[i], [s1, x1] = P_[i + 1], ds = s1 - s0, dx = x1 - x0, t = clamp(((s - s0) * ds + (x - x0) * dx) / (ds * ds + dx * dx), 0, 1); m = Math.min(m, Math.hypot(s - s0 - ds * t, x - x0 - dx * t)); }
  for (let i = 0, j = P_.length - 1; i < P_.length; j = i++) { const [s0, x0] = P_[i], [s1, x1] = P_[j]; if ((x0 > x) !== (x1 > x) && s < (s1 - s0) * (x - x0) / (x1 - x0) + s0) inside = !inside; } return inside ? m : -m; }
// where the fire (or the poison) lies at (s, x): its height and which it is
function anHot(s, x) { if (s > 60 && anIn(AN.INN, s, x) > 2.8 && !(BK_PLACES.angband.PADG && bkPad(BK_PLACES.angband, s, x))) return [AN.MOAT, 'fire'];   /* (the moat, not the stair or the terrace standing in it) */ const [d, y, hw] = anAlong(AN.POISON, s, x); if (d < hw + .3 && s > 5) return [y, 'poison']; return [AN.LAVA, 'fire']; }
BK_PLACES.angband = {
  C: 112, floor: -6, start: [-86, -12], moss: 0, wallMoss: false, ivy: false, blind: false, arch: 'point', noUTTrees: true, lava: { y: AN.LAVA },
  pal: { stone: 0x4a4246, stoneHi: 0x5e5254, stoneLo: 0x342e30, roof: 0x2a2224, pave: 0x6a5c60, paveEdge: 0x8a3a24, rock: 0x5a4c50, niche: 0x2a1410, door: 0x8a3020 },
  walks: [
    { id: 'outcrop', hw: 3, edge: false, pts: [[-86, -12, AN.DECK], [-78, -8, AN.DECK], [-70, -5, AN.DECK]] },
    { id: 'bridgeS', hw: 3, edge: false, pts: [[-56, -3.5, AN.DECK], [-50, -3, AN.DECK]] },
    { id: 'bridgeN', hw: 3, edge: false, pts: [[10, 3, AN.DECK], [14, 3.5, AN.DECK]] },
    { id: 'gate', hw: 3.4, edge: false, pts: [[30, AN.AX, AN.DECK], [34, AN.AX, AN.DECK + .5], [40, AN.AX, AN.DECK + 1.5], [44, AN.AX, AN.WARD]] },
    // the stair on the axis: a flight up to the landing in the inner wall's gate, and a second up to the terrace
    { id: 'stair', hw: 3.6, edge: 'low', pts: [[59, AN.AX, AN.WARD], [71, AN.AX, 30], [75, AN.AX, 30], [87.5, AN.AX, AN.TERR]] },
  ],
  courts: [
    { id: 'rock', s: -64, x: -4, y: AN.DECK, a: 11, b: 12, p: 2, edge: false },
    { id: 'fore', s: 22, x: 4, y: AN.DECK, a: 10, b: 13, p: 2.4, edge: 'none' },
    { id: 'ward', s: 51.5, x: 4, y: AN.WARD, a: 9.5, b: 14, p: 2.4, edge: false },
    { id: 'terrace', s: 97, x: 4, y: AN.TERR, a: 10.5, b: 14, p: 3, edge: 'none' },
  ],
  bridges: [{ s0: AN.BR[0], x0: AN.BR[1], s1: AN.BR[2], x1: AN.BR[3], y: AN.DECK, hw: 3.2, ia: 'the gargoyle\'s rock', ib: 'the gate' }],
  plazas: [[-64, -4, AN.DECK, 11, [-72, 8]], [22, 4, AN.DECK, 10, [29, 4]], [97, 4, AN.TERR, 9.5, [105, 4]]],
  way: [[-86, -12], [-78, -8], [-70, -5], [-64, -4], [-56, -3.5], [-50, -3], [-20, 0], [10, 3], [14, 3.5], [22, 4], [30, 4], [34, 4], [40, 4], [44, 4], [51.5, 4], [59, 4], [71, 4], [75, 4], [87.5, 4], [97, 4]],
  crates: [['su', 86, -51], ['su', 86, 58]],   // (the rewards: at the ends of the ward behind the outer wall, west and east)
  // the land: the gargoyle's rock in the south; the gorge right across, the lava river winding down it; the fortress's rock, its cliffs following the outer
  // wall, the forecourt on a bastion of its own; behind the wall the ward's level ground, behind the inner wall the moat of fire; the poison valley down
  // the west side; crags in the east
  natural(s, x) {
    const n = Math.sin(s * .07) * Math.cos(x * .06) * .9 + Math.sin(s * .19 + x * .13) * .35, rg = 1 - anCrack(s * 1.3, x * 1.3), dI = s > 60 ? anIn(AN.INN, s, x) : -9, dO = s > 20 ? anIn(AN.OUT, s, x) : -99;
    if (dI > 2.8) return [AN.MOAT - 1.8 + 1.2 * anSS(109, 112, s), 'w', false];
    if (dO > 1.2) { let y = AN.WARD - .15 + .5 * Math.max(0, n) * anSS(6, 12, dO) * anSS(-4, -9, dI); if (dI > 1.2) y = lerp(y, AN.MOAT - 1.8, anSS(1.2, 2.8, dI)); if (dO < 2.8) y = lerp(18.6, y, anSS(1.2, 2.8, dO)); y += 34 * anSS(97, 111, s); return [y, s > 99 ? 'c' : 'g', false]; }   // (the ward, level all round between the walls)
    const e = -dO, jag = 5 * Math.sin(x * .23 + 1) * Math.sin(x * .071) + 2 * Math.sin(x * .57 + s * .21), prom = bkOvalR({ s: 21, x: 4, a: 13.5, b: 17.5, p: 2.6 }, s, x);
    const rock = anSS(-40, -47, s) * anSS(-44, -32, x) * anSS(32, 19, x), fort = Math.max(anSS(13 + jag, 6.5 + jag * .5, e), anSS(1.14, 1, prom + .03 * Math.sin(x * .9)));
    let y = 1.2 + n * .6 + rg * rg * 1.6; y += anSS(76, 108, x) * (8 + 26 * rg) + anSS(-60, -100, s) * (1 - rock) * (4 + 12 * rg);   // (crags rising in the east and behind the start)
    const [dp, py, phw] = anAlong(AN.POISON, s, x), vale = s > -4 ? anSS(phw + 26, phw + 9, dp) * anSS(-4, 5, s) : 0; y += anSS(-98, -110, x) * 22 * rg; if (vale) y = lerp(y + 6 * anSS(30, 90, s), py + .6 + n * .4 + rg * rg * 1.4, vale);   // (the poison's valley, stepping down from the north-west)
    y = lerp(y, AN.DECK - .4 + n * .5 + rg * 1.4, rock); y = lerp(y, 19.3 + n * .35 + rg * .5, fort); if (prom < 1.2) y = Math.min(y, AN.DECK - .3);
    if (dp < phw + 1.5 && s > 5 && fort < .2) return [Math.min(y, lerp(py - 1.3, py + .5, anSS(phw - .6, phw + 1.5, dp))), dp < phw ? 'q' : 'v', true];
    const d = anRiver(s, x); if (d < 3.5 && fort < .3) return [lerp(AN.LAVA - 1.8, y, anSS(0, 3.5, d)), d < 1 ? 'w' : 'c', true];   // (the river of fire in the gorge)
    if (vale > .5 && fort < .2) return [y, 'v', true];
    const cr = anCrack(s, x); if (cr < .04 && y < 6 && !fort) return [lerp(AN.LAVA - 1.2, y, anSS(.02, .04, cr)), cr < .028 ? 'w' : 'c', true];   // (fire in the gorge floor's cracks)
    return [y, y > AN.DECK + 4 || Math.abs(y - AN.DECK) > 3 && y > 4 ? 'c' : 'g', true];
  },
  // beyond the level: jagged black ranges all round, highest and sharpest to the west (left of the painting), the gorge running on through them
  far(s, x, d) {
    const n = Math.sin(s * .011 + 1.3) * Math.cos(x * .013 - .4) + .5 * Math.sin(s * .027 - x * .021 + 2) + .25 * Math.sin(s * .061 + x * .047);
    const jag = 1 - Math.abs(Math.sin(s * .031 + Math.sin(x * .017) * 2)) * .5 - Math.abs(Math.sin(x * .037 + Math.sin(s * .023) * 2)) * .5, west = anSS(40, -260, x), go = anSS(14, 46, Math.abs(s - (x < 0 ? -1 : 7) - 14 * Math.sin((Math.abs(x) - 112) * .018)));
    return [lerp(-3, 6 + 140 * anSS(0, 260, d) * Math.pow(jag, 2.2) * (.5 + .7 * west) + n * 8, Math.abs(x) > 110 ? go : 1), [.24, .2, .22]];
  },
  gcol(k) { return k === 'w' ? [1.2, .5, .2] : k === 'q' ? [.5, 1.1, .2] : k === 'v' ? [.36, .46, .2] : k === 'p' || k === 's' ? [.62, .56, .57] : k === 'c' ? [.36, .31, .32] : [.3, .26, .27]; },   // (charcoal; the poison valley sickly green; the paving a shade paler so the way reads)
  prep() { anTextures(); this.groundTex = TX.anGround; this.rockTex = TX.doomRock; this.stoneTex = TX.hdStone || TX.ngStone; this.paveTex = TX.anFlags; },
  // the ground: burnt earth, Mount Doom's black rock with the fire showing in its cracks wherever it's steep, brightest down by the lava
  groundMat(t) { const m = slopeGround(t, TX.doomRock, 1 / 11), was = m.onBeforeCompile; m.onBeforeCompile = sh => { was(sh); sh.fragmentShader = sh.fragmentShader.replace('diffuseColor *= texelColor;', 'diffuseColor *= texelColor; float hotK = smoothstep(.25, .6, rk.r - rk.b) * smoothstep(.9, .6, vWN.y); totalEmissiveRadiance += rk.rgb * hotK * mix(1.0, .3, smoothstep(-2.0, 26.0, vWP.y));'); }; m.customProgramCacheKey = () => 'anGround'; return m; },
  build: anBuild,
  update: angFireUpdate,
};
// the light: the crimson sky of the painting, streaked with cloud; the fire's red glow from below; a dim cold key; embers drifting
if (bkOwn('angband')) { const c = BELV.find(c => c.loc === 'angband'); c.env = THEMES.bel_angband.env = { sky: [0x2a080a, 0x6a1410, 0xb42a18, 0xff5a22], fog: [110, 520], fogC: 0x4a1a18, amb: [0xc09098, .85], hemi: [0xffb090, 0x4a1810, .62], sun: [0xffd0c4, .55], east: [0xff6a20, .6], cloud: 0x6a1410, bloom: .5, embers: true, sunDir: [-40, 70, -30] }; }
// the pictures: the burnt ground; the fortress's black stone in big courses (its colour comes from what it's on); the way's great uneven flags
function anTextures() {
  if (TX.anGround) return;
  TX.anGround = hdTex(256, 256, g => { g.fillStyle = '#6a5c5e'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1600; i++) { const x = sr() * 256, y = sr() * 256, r = 2 + sr() * 8, v = 70 + (sr() * 50 | 0); g.fillStyle = `rgba(${v},${v - 10},${v - 8},.3)`; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(30,20,20,.55)'; g.lineWidth = 1.2; for (let i = 0; i < 40; i++) { let x = sr() * 256, y = sr() * 256; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (sr() - .5) * 30; y += (sr() - .5) * 30; g.lineTo(x, y); } g.stroke(); } });
  TX.anStone = hdTex(256, 256, g => { const n = 4, h = 256 / n; for (let r = 0; r < n; r++) for (const [x0, bw] of rowOf(256, 2, .6)) { const v = 190 + sr() * 50 | 0, hot = sr() * 14 | 0; for (const ox of [0, -256]) { g.fillStyle = `rgb(${v + hot},${v},${v})`; g.fillRect(x0 + ox, r * h, bw, h); g.strokeStyle = 'rgba(18,8,8,.85)'; g.lineWidth = 3; g.strokeRect(x0 + ox, r * h, bw, h); g.strokeStyle = 'rgba(255,240,235,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0 + ox + 3, r * h + 3); g.lineTo(x0 + ox + bw - 3, r * h + 3); g.stroke(); } } grit(g, 256, 256, 2600, .16); });
  // (the flags: great uneven slabs, no two alike, their joints black)
  TX.anFlags = hdTex(512, 512, g => { const N = 6, S_ = 512, c = S_ / N, P_ = Array.from({ length: N * N }, (_, k) => [(k % N + .5 + (sr() - .5) * .75) * c, ((k / N | 0) + .5 + (sr() - .5) * .75) * c, 165 + sr() * 80]), d = g.createImageData(S_, S_), v = d.data;
    for (let y = 0; y < S_; y++) for (let x = 0; x < S_; x++) { let a = 1e9, b = 1e9, t = 0; for (const [px, py, sh] of P_) { let dx = Math.abs(x - px), dy = Math.abs(y - py); if (dx > S_ / 2) dx = S_ - dx; if (dy > S_ / 2) dy = S_ - dy; const q = dx * dx + dy * dy; if (q < a) { b = a; a = q; t = sh; } else if (q < b) b = q; } const e = Math.sqrt(b) - Math.sqrt(a), k = e < 3.5 ? .2 : e < 8 ? .8 : 1, w = (t * .62 + (sr() - .5) * 22) * k, i = (y * S_ + x) * 4; v[i] = w; v[i + 1] = w * .97; v[i + 2] = w * .96; v[i + 3] = 255; } g.putImageData(d, 0, 0); });
}
// =====================================================================
//  THE FORTRESS'S PIECES: walls, towers, lamps and spikes, each put together in its own frame (x across, y up, its front towards z) with the white
//  city kit's M (wcMesh), then set in place with C.piece. No ball on any tip here: Angband's own rule; and never a pyramid
// =====================================================================
const AN_G = {}, anG = () => { if (!AN_G.b) { AN_G.b = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0); AN_G.s = new THREE.ConeGeometry(1, 1, 6, 1, true).translate(0, .5, 0); } return AN_G; };
// an outline round the middle: n-sided, or a square with its corners cut (sq: how much is cut)
const anSec = (n, sq = 0) => sq ? [[-1 + sq, 1], [1 - sq, 1], [1, 1 - sq], [1, -1 + sq], [1 - sq, -1], [-1 + sq, -1], [-1, -1 + sq], [-1, 1 - sq]].map(([x, z]) => [-x, z]) : Array.from({ length: n }, (_, k) => { const a = (k + .5) / n * TAU; return [-Math.sin(a) / Math.cos(Math.PI / n), Math.cos(a) / Math.cos(Math.PI / n)]; });
// a shaft through rows [height, half width] of that outline
const anLoft = (M, sec, rows, L, x = 0, z = 0) => M.loft(rows.map(([y, r]) => sec.map(([a, b]) => [x + a * r, y, z + b * r])), sec.map((_, k) => Array.isArray(L) ? L[k % L.length] : L));
// a horn: a tusk of iron from (x, y, z) leaning out along (dx, dz), curving back up to its point
function anHorn(M, x, y, z, dx, dz, h, w, curl = .3, L = 'iron') { const n = 6, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, rows = []; for (let k = 0; k <= n; k++) { const t = k / n, o = curl * h * Math.sin(t * 2.5), r = w * Math.pow(1 - t, .75) + .015; rows.push([[0, 1.3], [-1, 0], [0, -1.3], [1, 0]].map(([a, b]) => [x + ux * (o + b * r) - uz * a * r, y + t * h, z + uz * (o + b * r) + ux * a * r])); } M.loft(rows, [L, L, L, L]); }
// a slit of fire: a narrow pointed window in its stone ring on a face towards (0, 1) turned a
const anSlit = (M, x, y, z, w = .6, h = 2, a = 0, L = 'fire') => { M.at('arch', L, x + Math.sin(a) * .05, y, z + Math.cos(a) * .05, w, h / 1.6, 1, a); M.at('ring', 'hi', x + Math.sin(a) * .02, y - .05, z + Math.cos(a) * .02, w * 1.25, h / 1.6 * 1.05, .7, a); };
// a tower: r its half width, h its height over the ground (its foot runs on down), sq: squared with cut corners, else n-sided; a flared crown on corbels,
// horns at its corners and spikes between; spire: a tall black cone (how high); lit: rows of windows
function anTower(M, { r = 4, h = 26, foot = 6, n = 8, sq = 0, spire = 0, lit = 3, horn = 3.4, tiers = 0, fire = false, slim = .92 } = {}) {
  const G = anG(), sec = anSec(n, sq), m = sec.length, top = h, hd = Math.max(1.6, r * .5);
  anLoft(M, sec, [[-foot, r * 1.34], [0, r * 1.2], [h * .1, r * 1.04], [top - hd * 2, r * slim]], 'mar'); anLoft(M, sec, [[top - hd * 2, r * slim], [top - hd * .9, r * 1.2], [top - hd * .9, r * 1.24], [top + .5, r * 1.24]], ['mar', 'lo']); M.face(sec.map(([a, b]) => [a * r * 1.24, top - .3, b * r * 1.24]), 'sh');
  for (const v of [.1, .42, .7]) anLoft(M, sec, [[h * v, r * 1.1], [h * v + .12, r * 1.12], [h * v + .5, r * 1.12], [h * v + .62, r * 1.02]], 'hi');
  for (let k = 0; k < m; k++) { const [a, b] = sec[k], [c, d] = sec[(k + 1) % m], mx = (a + c) / 2, mz = (b + d) / 2, wd = Math.hypot(a - c, b - d) * r, ang = Math.atan2(mx, mz);
    M.at(G.b, 'hi', a * r * .99, h * .12, b * r * .99, .34, h * .88 - hd * 2, .34, ang);   /* (a rib up each corner) */
    anHorn(M, a * r * 1.22, top + .1, b * r * 1.22, a, b, horn * (k % 2 ? .8 : 1), r * .13 + .08, .16);
    if (wd > 1.6) { for (let j = 0, q = Math.max(1, Math.floor(wd / 1.1)); j < q; j++) { const t = (j + .5) / q; M.at(G.s, 'iron', lerp(a, c, t) * r * 1.2, top + .4, lerp(b, d, t) * r * 1.2, .2, 1.3, .2); } }
    if (wd > 1.5 && mz > -.5) for (let j = 0; j < lit; j++) if (j === lit - 1 || (k + j) % 2 === 0 || mz > .9) { const y = h * (.24 + .52 * j / Math.max(1, lit - 1)), f = lerp(1.04, slim, (y - h * .1) / (h * .9)) * r + .02; if (wd > 4 && mz > .9) for (const o of [-.2, .2]) anSlit(M, mx * f + o * wd * Math.cos(ang), y, mz * f - o * wd * Math.sin(ang), .7, 2.3, ang); else anSlit(M, mx * f, y, mz * f, Math.min(.8, wd * .3), 2.2, ang); } }
  let y = top - .3; for (let k = 0; k < tiers; k++) { const q = r * (.78 - k * .2), hh = h * .16; anLoft(M, sec, [[y, q * 1.05], [y + hh * .8, q * .94], [y + hh, q * 1.16], [y + hh + .5, q * 1.16]], 'lo'); for (let j = 0; j < m; j++) { const [a, b] = sec[j], [c, d] = sec[(j + 1) % m], ang = Math.atan2(a + c, b + d); anHorn(M, a * q * 1.14, y + hh + .3, b * q * 1.14, a, b, horn * .6, r * .09, .14); if (b + d > -.5) M.at('arch', 'fire', (a + c) / 2 * q * 1.02, y + hh * .14, (b + d) / 2 * q * 1.02, q * .36, hh * .4, 1, ang); } y += hh + .2; }
  if (fire) M.face(sec.map(([a, b]) => [a * r * .9, y + .25, b * r * .9]), 'ember');
  if (spire) { const q = r * (.8 - tiers * .16); anLoft(M, sec, [[y, q], [y + 1.4, q * .95], [y + 1.4, q * 1.1], [y + spire * .3, q * .6], [y + spire, .04]], ['cone', 'sh']); }
  return y + spire;
}
// a stretch of wall L long (x from 0), H high from the ground, its foot running down; its front leaning back at the foot, thick with ribs, a tusked buttress
// every few metres, bands, slits of fire, and a parapet on corbels bristling with spikes
function anWallM(M, L, H, { foot = 8, th = 4, butt = 6.4, rib = 1.6, lit = [.3, .62], seed = 1, b0 = .5, b1 = .5, tusk = 3.4, arches = 0 } = {}) {
  const G = anG(), pr = [[1.7, -foot], [1, 0], [.3, H * .16], [0, H * .3], [0, H - 2.4], [.95, H - 1.1], [.95, H - .1], [1.1, H - .1], [1.1, H + .3], [.95, H + .35], [.95, H + 1], [.5, H + 1], [.5, H], [-th, H], [-th, H + .7], [-th - .4, H + .7], [-th - .4, -foot]], lk = ['mar', 'mar', 'mar', 'mar', 'lo', 'mar', 'hi', 'hi', 'hi', 'lo', 'hi', 'lo', 'sh', 'lo', 'hi', 'lo', null];
  const nx = Math.max(1, Math.round(L / 8)); M.loft(Array.from({ length: nx + 1 }, (_, i) => pr.map(([z, y]) => [i / nx * L, y, z])), lk); M.at(G.b, 'hi', L / 2, H * .3 - .2, .02, L, .4, .3); M.at(G.b, 'hi', L / 2, H * .72, .02, L, .3, .24); for (const e of [0, L]) M.face(pr.filter((_, i) => i < 7 || i > 12).map(([z, y]) => [e, y, z]), 'lo');
  const nb = Math.max(1, Math.round(L / butt)), bw = L / nb; for (let k = 0; k <= nb; k++) { if (k === 0 && !b0 || k === nb && !b1) continue; const x = k * bw, w = .62; M.loft([[-foot, 3.6], [0, 2.8], [H * .34, 1.6], [H * .8, 1.05], [H + .4, .98]].map(([y, z]) => [[x + w, y, 0], [x + w * .8, y, z], [x - w * .8, y, z], [x - w, y, 0]]), ['hi', 'mar', 'hi', null]); anHorn(M, x, H + .2, .7, 0, 1, tusk, .34, .14); }
  for (let k = 0; k < nb; k++) { const a = k * bw, n = Math.max(2, Math.round(bw / rib)); for (let j = 1; j < n; j++) M.at(G.b, 'mar', a + j / n * bw, H * .3, .06, .3, H * .7 - 2, .34);
    if (arches) { const mid = a + bw / 2; M.at('arch', 'fire', mid, H * .34, .26, bw * .42, H * .4 / 1.6, 1); M.at('ring', 'hi', mid, H * .34 - .1, .3, bw * .46, H * .42 / 1.6, 1.2); }
    else lit.forEach((v, r) => { for (let j = 0; j < n; j++) if ((k * 7 + j * 3 + r * 5 + seed) % 4 < (r ? 2 : 1)) anSlit(M, a + (j + .5) / n * bw, H * v + (v > .3 ? .5 : 0), v < .3 ? .12 : .02, Math.min(.6, bw / n * .42), Math.min(2.2, H * .16)); }); }
  for (let x = .5, i = 0; x < L; x += 1, i++) M.at(G.s, 'iron', x, H + .95, .74, .15, i % 2 ? 1 : 1.5, .15);
}
// a lamp spire: a slender carved post, a lantern of fire in its iron cage, a pointed cap in a ring of spikes
function anLampM(M, k = 1) { const G = anG(), s4 = anSec(0, .3); anLoft(M, s4, [[0, .55 * k], [.5 * k, .5 * k], [.6 * k, .32 * k], [2.6 * k, .2 * k], [2.8 * k, .34 * k], [3 * k, .46 * k], [3.12 * k, .46 * k]], ['iron', 'ironL']); M.at('cyl', 'fireL', 0, 3.12 * k, 0, .24 * k, 1.1 * k, .24 * k); for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2 + Math.PI / 4; M.at(G.b, 'iron', Math.cos(a) * .4 * k, 3.1 * k, Math.sin(a) * .4 * k, .08 * k, 1.16 * k, .08 * k); anHorn(M, Math.cos(a) * .4 * k, 4.2 * k, Math.sin(a) * .4 * k, Math.cos(a), Math.sin(a), .8 * k, .08 * k, .3); }
  anLoft(M, s4, [[4.2 * k, .5 * k], [4.34 * k, .5 * k], [4.5 * k, .34 * k], [5 * k, .16 * k], [6.1 * k, .01]], 'iron'); }
// an iron brazier on three legs, its bowl full of coals, a ring of spikes round its lip (its flame is the fire kit's)
function anBrazierM(M, k = 1) { for (let j = 0; j < 3; j++) { const a = j / 3 * TAU + .5, c = Math.cos(a), s = Math.sin(a); M.loft([0, .5, 1].map(t => [[-1, 0], [0, 1], [1, 0], [0, -1]].map(([p, q]) => [c * k * (.62 - .4 * Math.sin(t * 2.2)) + p * .07 * k, t * 1.5 * k, s * k * (.62 - .4 * Math.sin(t * 2.2)) + q * .07 * k])), ['iron', 'iron', 'iron', 'iron']); anHorn(M, c * .66 * k, 1.9 * k, s * .66 * k, c, s, .7 * k, .07 * k, .2); }
  M.at('bowl', 'iron', 0, 1.3 * k, 0, .74 * k, .7 * k, .74 * k); M.at('cyl', 'ember', 0, 1.7 * k, 0, .64 * k, .18 * k, .64 * k); for (let j = 0; j < 9; j++) { const a = j / 9 * TAU; M.at('spike', 'ironL', Math.cos(a) * .74 * k, 1.95 * k, Math.sin(a) * .74 * k, .05 * k, .34 * k, .05 * k); } }
// a palisade n stakes long: iron-shod stakes driven in askew, two rails lashed across them, some crossed
function anStakesM(M, n, k = 1, seed = 0) { const G = anG(), R = i => Math.abs(Math.sin((i + seed) * 12.9898) * 43758.5453 % 1); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * .52 * k, h = (1.5 + R(i) * 1.1) * k, le = (R(i + 9) - .5) * .3, cr = i % 5 === 2; for (const sd of cr ? [-1, 1] : [1]) { const lz = cr ? sd * .5 : le; M.at(G.b, i % 3 ? 'stake' : 'iron', x, -.4, 0, .11 * k, h, .11 * k, 0, .28, lz); M.at(G.s, 'ironL', x - Math.sin(lz) * h * .98, -.4 + Math.cos(lz) * Math.cos(.28) * h * .97, Math.sin(.28) * h * .97, .13 * k, .7 * k, .13 * k, 0, .28, lz); } }
  for (const y of [.55, 1.1]) M.at(G.b, 'stake', 0, y * k, y * .26, n * .52 * k, .1 * k, .1 * k, 0, 0, (R(n) - .5) * .06); }
// a jagged crag: one mass, six or seven sides hacked off steep, h high and r round its foot; its corners pushed onto pos (plain triangles, so its faces stay flat)
function anCrag(pos, s, x, y, h, r, lean = rand(-.25, .25)) { const n = 6 + (Math.random() * 2 | 0), m = 5, a0 = rand(0, TAU), V = [], tw_ = rand(-.5, .5), la = rand(0, TAU); for (let j = 0; j <= m; j++) { const t = j / m, row = []; for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU + tw_ * t, rr = r * (Math.pow(1 - t, .8) * .92 + .05) * rand(.72, 1.2); row.push([s + Math.cos(a) * rr + Math.cos(la) * lean * h * t * t, y + h * (t + (j && j < m ? rand(-.06, .06) : 0)), x + Math.sin(a) * rr + Math.sin(la) * lean * h * t * t]); } V.push(row); }
  const T3 = (a, b, c) => { for (const p of [a, b, c]) pos.push(-p[2], p[1], p[0]); }; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n; T3(V[j][i], V[j + 1][i], V[j][k]); T3(V[j][k], V[j + 1][i], V[j + 1][k]); } for (let i = 1; i + 1 < n; i++) T3(V[m][0], V[m][i + 1], V[m][i]); }
const anRock = (pos, mat, c0) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.position.copy(c0); m.userData.keep = true; m.receiveShadow = true; m.updateMatrixWorld(true); scene.add(m); return m; };
// Thangorodrim and the fire-mountain in the west: their peaks [s, x, height, how wide]; the land's height there, hacked into ridges
const AN_PEAKS = [[214, 12, 196, 128], [186, -62, 112, 78], [196, 88, 124, 84], [262, -120, 130, 110], [250, 150, 118, 104], [150, -104, 74, 60], [158, 118, 82, 62]], AN_WEST = [[70, -330, 120, 120], [-30, -300, 62, 80], [150, -290, 78, 90]];
function anPeakH(L, s, x) { let y = -20; for (const [ps, px, h, r] of L) { const d = Math.hypot(s - ps, x - px), a = Math.atan2(x - px, s - ps), k = d / (r * (1 + .16 * Math.sin(a * 5 + ps) + .1 * Math.sin(a * 11 + px))); if (k < 1.4) y = Math.max(y, h * Math.pow(Math.max(0, 1 - k), 1.22) * (1 + .1 * Math.sin(a * 9 + d * .05)) + 9 * Math.abs(Math.sin(s * .09 + Math.sin(x * .07) * 2)) * Math.min(1, k * 3) - 6 - 30 * Math.max(0, k - 1)); } return y; }
function anMountain(pos, L, [s0, s1, x0, x1], st, cut) { const ns = Math.ceil((s1 - s0) / st), nx = Math.ceil((x1 - x0) / st), J = (i, j, q) => (Math.abs(Math.sin(i * 12.9898 + j * 78.233 + q) * 43758.5453 % 1) - .5) * st * .8, V = []; for (let j = 0; j <= ns; j++) { const r = []; for (let i = 0; i <= nx; i++) { const s = s0 + j * st + (j ? J(i, j, 1) : 0), x = x0 + i * st + J(i, j, 2); r.push([s, anPeakH(L, s, x) + J(i, j, 3) * .5, x]); } V.push(r); }
  const T3 = (a, b, c) => { if (Math.max(a[1], b[1], c[1]) < cut) return; for (const p of [a, b, c]) pos.push(-p[2], p[1], p[0]); }; for (let j = 0; j < ns; j++) for (let i = 0; i < nx; i++) { const a = V[j][i], b = V[j][i + 1], c = V[j + 1][i], d = V[j + 1][i + 1]; if ((i + j) % 2) { T3(a, b, c); T3(b, d, c); } else { T3(a, b, d); T3(a, d, c); } } }
// a stream of lava down a mountain's side from (s, x), feeling its way downhill until it's down to y
function anRunDown(L, s, x, yEnd, n = 60, st = 5) { const p = []; let a = 0; for (let k = 0; k < n; k++) { const y = anPeakH(L, s, x); p.push([s, x, y + 1.6]); if (y < yEnd) break; const gs = anPeakH(L, s + 3, x) - anPeakH(L, s - 3, x), gx = anPeakH(L, s, x + 3) - anPeakH(L, s, x - 3), l = Math.hypot(gs, gx) || 1; a = Math.sin(k * .9 + x) * .5; s -= (gs / l * Math.cos(a) - gx / l * Math.sin(a)) * st; x -= (gx / l * Math.cos(a) + gs / l * Math.sin(a)) * st; } return p; }
// =====================================================================
//  BUILDING IT
// =====================================================================
function anBuild(K) {
  const { S, at, B, clearOf, TH } = K, PI = Math.PI, AX = AN.AX, C = wcCity(K, { cell: 56, pal: AN_PAL, tex: TX.anStone }), F = TH.anF = fireKit(), G = anG();
  const hotRock = surf(TX.doomRock, { sky: K.sky, color: 0xa8958c, rough: .95, bump: 3, env: .05, glow: .5, tri: 8 }), crags = [];
  const solid = (s, x, r, y0, y1) => B.push([s - r, s + r, x - r, x + r, y1, 'wall', y0]);
  const lamp = (s, x, y, k = 1, solidR = .4) => { C.piece(M => anLampM(M, k), s, x, y, PI); F.glow(s, x, y + 3.6 * k, 0xff8a30, 4 * k, .55); F.flame(s, x, y + 3.2 * k, .42 * k, .9 * k, 0); if (solidR) solid(s, x, solidR * k, y - 1, y + 5 * k); };
  const brazier = (s, x, y, k = 1) => { C.piece(M => anBrazierM(M, k), s, x, y, PI); F.flame(s, x, y + 1.75 * k, 1 * k, 2.3 * k, .45); solid(s, x, .55 * k, y - 1, y + 2 * k); };
  // a run of walls along points [s, x] from west to east, from the ground (foot under it) up to top; o: anWallM's
  const wallRun = (P_, y0, top, o = {}) => { for (let i = 0; i + 1 < P_.length; i++) { const [s0, x0] = P_[i], [s1, x1] = P_[i + 1], L = Math.hypot(s1 - s0, x1 - x0), a = Math.atan2(s1 - s0, -(x1 - x0)), th = o.th || 4, os = -Math.cos(a), ox = -Math.sin(a); C.piece(M => anWallM(M, L, top - y0, { ...o, seed: i + 1 + (o.seed || 0) }), s0, x0, y0, a);
    if (o.solid !== false) for (let u = .4; u < L; u += .8) { const s = lerp(s0, s1, u / L) + os * th / 2, x = lerp(x0, x1, u / L) + ox * th / 2; for (const k of [-.28, .28]) solid(s + os * th * k, x + ox * th * k, .95, y0 - (o.foot || 8), top + 1.4); } } };
  const tower = (s, x, y, a, o) => { let t = 0; C.piece(M => { t = anTower(M, o); }, s, x, y, a); const r = o.r || 4; if (o.solid !== false) { solid(s, x, r * .98, y - (o.foot || 6), y + o.h); } F.glow(s + Math.cos(a) * r * 1.4, x + Math.sin(a) * r * 1.4, y + o.h * .7, FIRE_LOOK.edge, r * 3, .3); if (o.smoke) F.smoke(s, x, y + t * (o.spire ? .86 : 1), r * (o.fire ? 1.1 : .8), 60); if (o.fire) F.flame(s, x, y + t - .3, r * .6, r * 1.1, .4); return y + t; };

  // --- the bridge: one long span on round arches over the river of fire; lamp spires along both its parapets
  { const b = S.bridges[0], len = Math.hypot(b.s1 - b.s0, b.x1 - b.x0); K.bridge(b, { foot: -3, arches: [[.14, 4.5, 13], [.33, 6, 16], [.56, 7.5, 18], [.79, 6, 16], [.94, 2.4, 8]], cren: false });
    const ns = -(b.x1 - b.x0) / len, nx = (b.s1 - b.s0) / len; for (let u = 4; u < len - 2; u += 8.6) for (const sd of [-1, 1]) { const s = lerp(b.s0, b.s1, u / len) + ns * sd * (b.hw + .3), x = lerp(b.x0, b.x1, u / len) + nx * sd * (b.hw + .3); lamp(s, x, AN.DECK + 1.1, .82, .5); } }
  // --- the outer wall: three angled facets bending back at its ends, a round-fronted tower at every bend, the tall spired towers at its shoulders
  const O = AN.OUT, I = AN.INN, g0 = AN.DECK - .6, [oT, iT] = AN.WALL;
  wallRun([[O[1][0] + 16, O[1][1]], O[1], O[2], O[3], O[4], [O[4][0], AX - 13]], g0, oT, { foot: 14 }); wallRun([[O[5][0], AX + 13], O[5], O[6], O[7], O[8], [O[8][0] + 16, O[8][1]]], g0, oT, { foot: 14, seed: 4 });
  for (const [k, a, o] of [[4, PI + .35, { r: 3.8, h: 25 }], [5, PI - .35, { r: 3.8, h: 25 }], [2, -PI / 2 - .5, { r: 3.8, h: 24 }], [7, PI / 2 + .5, { r: 3.8, h: 24, smoke: 1, fire: true }], [1, -PI / 2, { r: 3.4, h: 26 }], [8, PI / 2, { r: 3.4, h: 26 }]]) tower(O[k][0] + 1.4, O[k][1] + (k < 5 ? 1 : -1) * .8, g0, a, { n: 10, foot: 14, ...o });
  tower(O[3][0] + 1.5, O[3][1] + 1, g0, PI + .5, { r: 4.2, h: 38, foot: 16, spire: 13, tiers: 1, lit: 4, horn: 4, smoke: 1 }); tower(O[6][0] + 1.5, O[6][1] - 1, g0, PI - .5, { r: 4.2, h: 38, foot: 16, spire: 13, tiers: 1, lit: 4, horn: 4, smoke: 1 });
  // --- the gatehouse: two square towers with their corners cut, the great pointed arch between them, a gallery of spikes over it
  anGatehouse(K, C, F, { tower, solid, brazier });
  anHeroes(K, C, F, { solid, lamp });   // (the gargoyle, the gate's doors and fire bowls, the railings, the terrace's dressing, the portcullis, the aqueduct)
  // --- the ward behind it, its ground running level between the walls to either side: braziers and lamps round it, crags, cracks with the fire showing
  for (const [s, x] of [[45, -8], [45, 16], [57, -7], [57, 15]]) brazier(s, x, AN.WARD, 1.05);
  for (const [s, x] of [[56, -24], [62, -36], [76, -47], [92, -52], [56, 32], [62, 44], [76, 55], [92, 60]]) lamp(s, x, at(s, x), .9);
  for (const [s, x] of [[86, -47.4], [86, 53.6]]) brazier(s, x, at(s, x), .8);
  // --- the inner wall, angled like the outer: a gate in it where the stair's landing passes, between two small towers
  wallRun([[I[1][0] + 13, I[1][1]], I[1], I[2], I[3], [I[3][0], AX - 7.4]], AN.WARD - .6, iT, { foot: 3, seed: 2 }); wallRun([[I[4][0], AX + 7.4], I[4], I[5], I[6], [I[6][0] + 13, I[6][1]]], AN.WARD - .6, iT, { foot: 3, seed: 5 });
  for (const [k, a] of [[3, PI + .3], [4, PI - .3], [2, -PI / 2 - .4], [5, PI / 2 + .4], [1, -PI / 2], [6, PI / 2]]) tower(I[k][0] + 1.4, I[k][1] + (k < 4 ? 1 : -1) * .8, AN.WARD - .6, a, { n: 10, r: 3.2, h: 21, foot: 3, smoke: k === 2 || k === 5 ? 1 : 0, fire: k === 2 || k === 5 });
  { const s = I[3][0]; for (const sd of [-1, 1]) tower(s + 1.4, AX + sd * 6.4, AN.WARD - .6, PI, { r: 2.5, h: 22, foot: 3, sq: .32, lit: 3, horn: 2.8 }); C.piece(M => { M.at(wcPlate(9, 9.4, 3.5, 7.4, 4), 'mar', 0, 0, 0); M.at('ring', 'hi', 0, 0, .14, 7.2, 7.5 / 1.6, 2); M.at(G.b, 'hi', 0, 8.2, -1.6, 9, .5, 4.6); for (let x = -3.6; x < 4; x += .9) M.at(G.s, 'iron', x, 9.4, .1, .17, 1.7, .17); anHorn(M, 0, 8.4, .4, 0, 1, 3.4, .4, .16); for (let x = -3; x <= 3; x += .75) M.at(G.s, 'ironL', x, 7.6 - Math.abs(x) * .75, -2, .1, -1.5, .1); }, s, AX, 30, PI); F.glow(s + 2, AX, 34.5, FIRE_LOOK.edge, 9, .35); }
  // (the stair: iron lamps either side of the foot, the landing and the head of every flight)
  for (const [s, y] of [[60, 22.3], [65.5, 26.2], [70, 29.2], [76, 30.6], [81.5, 34.2], [86.6, 37.4]]) for (const sd of [-1, 1]) lamp(s, AX + sd * 3.95, y + .3, .72, 0);
  // --- the moat of fire round the terrace
  { const rows = []; for (let s = 70; s <= 110; s += 4) { const lim = sd => { let x = AX; while (Math.abs(x - AX) < 60 && anIn(I, Math.min(s, 109), x) > 1.4) x += sd; return x; }, a = lim(-1), b = lim(1); if (b - a > 3) rows.push(Array.from({ length: 11 }, (_, k) => [s, lerp(a, b, k / 10), AN.MOAT])); } F.sheet(rows, .035, { sc: 9 }); for (const [s, x] of [[84, -22], [94, -28], [84, 30], [94, 36], [104, -30], [104, 38], [88, -16], [88, 24]]) F.glow(s, x, AN.MOAT + 1.5, FIRE_LOOK.edge, 13, .4); }
  // --- the keep: its front set into the mountain, the burning door, tier on tier of spiked walls stepping back over it to the crowned tower
  anKeep(K, C, F, { tower, solid, wallRun, brazier });
  // --- the lava: the falls off the fortress's cliffs into the gorge, each from an outlet in the wall's foot; the river's banks; cracks with the fire in them
  const lip = (x, from, y) => { let s = from; while (s > -10 && at(s, x) > y) s -= .25; return s; };
  for (const [x, from, w] of [[-29, 40, 4], [-46, 44, 2.6], [39, 40, 4.4], [60, 60, 3.2]]) { const wl = (() => { let s = from + 22; while (s > 10 && anIn(O, s, x) > 0) s -= .25; return s; })(), l = lip(x, Math.min(from, wl - 1.5), 15.5); F.lava([[wl - .2, x, at(wl - 2, x) + .5], [(wl + l) / 2, x + rand(-1, 1), 19.9], [l + .4, x, 19.6]], [w * .3, w * .42, w * .5], .16, { on: (s, x) => Math.max(at(s, x), 17) + .12, sc: 5, step: .8 }); C.piece(M => { M.at('arch', 'fireL', 0, 0, 1.9, w * .7, w * .32, 1); M.at('ring', 'hi', 0, -.1, 1.96, w * .76, w * .35, 2.4); }, wl, x, at(wl - 2, x) - .4, PI); F.fall(l + .3, x, 19.4, AN.LAVA + .1, [-1, 0], w); }
  for (const [x, w] of [[12.4, 5], [-9, 3.4]]) { const l = lip(x, 16, 15); F.fall(l + .4, x, 18.6, AN.LAVA + .1, [-1, 0], w); }   // (beside the bridge's end)
  F.leap = (s, x) => { if (Math.abs(s) > 108 || Math.abs(x) > 108) return null; const h = anHot(s, x); return h[1] === 'fire' && terrainAt(s, x, true) < h[0] - .5 ? h[0] : null; };
  for (let k = 0, n = 0; k < 6000 && n < 60; k++) { const s = rand(-60, 60), x = rand(-108, 108); if (anRiver(s, x) > -2) continue; n++; F.glow(s, x, AN.LAVA + 1.2, 0xff5a14, rand(9, 15), .42); }
  for (let k = 0, n = 0; k < 4000 && n < 46; k++) { const s = rand(-50, 50), x = rand(-110, 110); if (anRiver(s, x) > -2.5 || Math.abs(x) < 6) continue; n++; anCrag(crags, s, x, AN.LAVA - .5, rand(.7, 2.2), rand(.9, 2.6), .1); }   // (rocks and crust standing in the fire)
  const crack = (s, x, n, a) => { const p = []; for (let k = 0; k < n; k++) { p.push([s, x, at(s, x)]); a += rand(-.7, .7); s += Math.cos(a) * 1.5; x += Math.sin(a) * 1.5; } if (p.some(q => K.onWay(q[0], q[1]) || Math.abs(q[0]) > 108 || Math.abs(q[1]) > 108) || p.some((q, i) => i && Math.abs(q[2] - p[i - 1][2]) > 1.2)) return 0; F.lava(p, p.map((_, i) => .24 * Math.sin((i + .6) / n * 3) + .03), .02, { on: at, lift: .07, step: .5, sc: 2.4, tint: 1.3 }); const q = p[n >> 1]; F.glow(q[0], q[1], q[2] + .5, FIRE_LOOK.edge, 5, .3); return 1; };
  for (let k = 0, n = 0; k < 900 && n < 40; k++) { const s = rand(-100, 100), x = rand(-90, 90), h = at(s, x); if (h < 6 || anAlong(AN.POISON, s, x)[0] < 14) continue; n += crack(s, x, 5 + (Math.random() * 5 | 0), rand(0, TAU)); }
  // --- the poison river: down its valley from the north-west, over a last lip into the lava, white-green steam boiling up where they meet; its fumes
  { const P_ = AN.POISON, e = P_[P_.length - 1]; F.poison(P_.map(p => [p[0], p[1], p[2]]), P_.map(p => p[3] + 1.2), .07, { sc: 8, cols: 4 }); F.fall(e[0] - .6, e[1] + .4, e[2] + .05, AN.LAVA + .1, [-.86, .5], 7, { poison: true, tint: 1.1, v: .3 }); for (const [ds, dx, w] of [[-5, 2, 4], [-8, 5, 5], [-3, -3, 4]]) F.smoke(e[0] + ds, e[1] + dx, AN.LAVA + .6, w, 30, -1, 10);
    for (let k = 0, n = 0; k < 4000 && n < 58; k++) { const i = Math.random() * (P_.length - 1), a = P_[i | 0], b = P_[(i | 0) + 1], t = i % 1, s = lerp(a[0], b[0], t) + rand(-15, 15), x = lerp(a[1], b[1], t) + rand(-15, 15), h = at(s, x); if (h > lerp(a[2], b[2], t) + 4 || anIn(O, s, x) > -8) continue; n++; F.glow(s, x, h + rand(1, 3), k % 3 ? FIRE_LOOK.poisonGlow : FIRE_LOOK.poison, rand(8, 14), .2); } }
  // --- the crags: jagged black masses hacked out of the rock, round the gorge, thick in the east and up the poison valley
  for (let k = 0, n = 0; k < 9000 && n < 84; k++) { const s = rand(-108, 104), x = rand(-108, 108), r = rand(3, 8); if (s > 18 && anIn(O, s, x) > -r - 5 || anRiver(s, x) < r * .7 || s > -4 && anAlong(AN.POISON, s, x)[0] < r + 5 || !clearOf(s, x, r + 3) || Math.hypot(s + 86, x + 12) < r + 13 || Math.abs(x - 2) < 24 && s < -40 && r > 4.5 || Math.abs(x) < 18 && s > -52 && s < 14) continue; const y = K.footMin(s, x, r), h = rand(1.2, 2.8) * r * (Math.abs(x) > 60 ? 1.5 : 1); n++; anCrag(crags, s, x, y - 1.5, h, r); K.solidR(s, x, r * .62, y, y + h * .7); }
  for (const [s, x, r, h] of [[66, -30, 2.4, 6], [92, -57, 2.6, 8], [60, 38, 2.2, 5.5], [90, 64.6, 2.4, 8], [54, -34, 1.8, 4.4]]) { anCrag(crags, s, x, at(s, x) - .8, h, r); K.solidR(s, x, r * .6, at(s, x), at(s, x) + h * .7); }
  // --- the barricades: palisades and crossed stakes either side of the way over the gargoyle's rock, a few more at the rock's edge
  { let k = 0; const line = (s, x, a, n, kk = 1) => { const y = at(s, x); C.piece(M => anStakesM(M, n, kk, k++ * 7), s, x, y, a); const w = n * .52 * kk / 2; for (let u = -w; u <= w; u += .8) solid(s + Math.sin(a) * u, x - Math.cos(a) * u, .35, y - 1, y + 1.8 * kk); };
    for (const [s, x, a, n, kk] of [[-85, -5.6, -PI / 2 + .45, 8, 1.1], [-79.5, -2.2, -PI / 2 + .4, 8, 1.2], [-89, -19, PI / 2 + .5, 8, 1.2], [-82.5, -16.8, PI / 2 + .5, 9, 1.1], [-76, -13.6, PI / 2 + .6, 7, 1.3], [-53, -10.5, PI + .2, 8, 1.2], [-52.5, 4.5, PI - .3, 8, 1.2], [-55, 11, PI - .7, 7, 1.3], [-66, 11, -PI / 2, 9, 1.3], [-74, 6, -PI / 2 - .6, 9, 1.2], [-68, -18.5, PI / 2, 8, 1.2]]) line(s, x, a, n, kk); }
  for (const [s, x] of [[-73, -10.8], [-71, .6], [-56.4, -8], [-55, 1.6]]) lamp(s, x, at(s, x), .95);
  // --- Thangorodrim, its lava and its smoke; the fire-mountain far off in the west
  { const pos = [], far = []; anMountain(pos, AN_PEAKS, [112, 330, -215, 235], 6.5, 6); anMountain(far, AN_WEST, [-130, 240, -440, -200], 9, 2); anRock(pos, hotRock, C.c0); anRock(far, hotRock, C.c0);
    for (const [s, x, y, w] of [[206, 6, 52, 3], [208, 22, 40, 3], [212, -4, 60, 2.4], [186, -66, 30, 2.6], [194, 84, 34, 2.8], [204, 14, 90, 2]]) { const p = anRunDown(AN_PEAKS, s, x, y); if (p.length > 3) { F.lava(p, [w * .5, w, w * 1.3], .12, { sc: 7, tint: 1.2, step: 3 }); for (let k = 2; k < p.length; k += 5) F.glow(p[k][0] - 4, p[k][1], p[k][2] + 2, FIRE_LOOK.edge, 22, .3); } }
    for (const [s, x] of [[76, -322], [64, -324], [80, -336]]) { const p = anRunDown(AN_WEST, s, x, 14); if (p.length > 3) F.lava(p, [2.4, 4, 5], .1, { sc: 9, tint: 1.2, step: 4 }); }
    F.smoke(214, 12, 182, 16, 110, 1, 18); F.smoke(186, -62, 104, 9, 80, 1, 12); F.smoke(196, 88, 116, 10, 80, 1, 12); F.smoke(70, -330, 108, 14, 100, 1, 14); F.glow(212, 12, 186, FIRE_LOOK.edge, 60, .7); F.glow(70, -328, 112, FIRE_LOOK.edge, 50, .8); F.glow(186, -62, 106, FIRE_LOOK.edge, 26, .5); F.glow(196, 88, 118, FIRE_LOOK.edge, 28, .5); }
  anRock(crags, hotRock, C.c0);
  F.flush({ embers: [900, () => { const s = rand(-100, 112), x = rand(-90, 90), y = terrainAt(s, x, true); return y < AN.LAVA || s > 60 && Math.random() < .5 || Math.random() < .25 ? [s, x, y] : null; }, 26] });
  C.flush();
}
// the gatehouse in the outer wall (its front is angband-bridge.jpeg's): two square towers, the great arch, the way through burning beyond it
function anGatehouse(K, C, F, { tower, solid }) {
  const G = anG(), PI = Math.PI, s = AN.OUT[4][0], AX = AN.AX, y = AN.DECK;
  for (const sd of [-1, 1]) tower(s - .4, AX + sd * 9.4, y - .6, PI, { r: 4, h: 29, foot: 14, sq: .3, lit: 3, horn: 5, smoke: sd > 0 ? 1 : 0 });
  C.piece(M => { M.at(wcPlate(12, 20, 4.4, 14, 5), 'mar', 0, 0, .2); M.at('ring', 'hi', 0, 0, .3, 9, 14.2 / 1.6, 3); M.at('ring', 'lo', 0, 0, .55, 9.9, 15.2 / 1.6, 2); M.at(G.b, 'hi', 0, 16.6, .1, 12, .6, 1.4); M.at(G.b, 'lo', 0, 19.4, .3, 12, 1.4, 1.8); for (let x = -5.5; x < 6; x += 1) { M.at(G.s, 'iron', x, 20.7, .8, .2, 2.2, .2); } anHorn(M, 0, 16, .7, 0, 1, 6, .55, .12); for (const x of [-2.6, 2.6]) anSlit(M, x, 16.9, 1.1, .7, 2.2); }, s, AX, y, PI);
  for (const sd of [-1, 1]) solid(s + 2.2, AX + sd * 5.8, 1.4, y - 14, y + 20); F.glow(s - 1, AX, y + 6, FIRE_LOOK.edge, 16, .35); F.glow(s + 5, AX, y + 4, FIRE_LOOK.core, 8, .3);
}
// the keep's front at the terrace's north end, and the tiers over it
function anKeep(K, C, F, { tower, solid, wallRun }) {
  const G = anG(), PI = Math.PI, s = AN.KEEP, AX = AN.AX, y = AN.TERR;
  for (const sd of [-1, 1]) tower(s, AX + sd * 9.2, y - 5, PI, { r: 4, h: 32, foot: 4, sq: .3, lit: 3, horn: 5, smoke: sd < 0 ? 1 : 0 });
  C.piece(M => { M.at(G.b, 'lo', 0, -8, -2.4, 12, 8, 5); M.at(wcPlate(12, 19, 4, 13, 4), 'mar', 0, 0, .2); M.at('ring', 'hi', 0, 0, .3, 8.2, 13.2 / 1.6, 3); M.at('ring', 'lo', 0, 0, .55, 9.1, 14.2 / 1.6, 2); M.at(G.b, 'rust', 0, 0, -4.4, 9, 13.5, .3); M.at(G.b, 'hi', 0, 15.4, .1, 12, .6, 1.4); for (let x = -5.5; x < 6; x += 1) M.at(G.s, 'iron', x, 19, .5, .2, 2.4, .2); anHorn(M, 0, 15, .7, 0, 1, 6, .55, .12); }, s, AX, y, PI);
  for (let x = -6; x <= 6; x += 1.5) solid(s + 3.2, AX + x, 1, y - 6, y + 19); for (const sd of [-1, 1]) solid(s + 1.6, AX + sd * 5.4, 1.4, y - 6, y + 19);
  for (const [dx, h] of [[-2.6, 6], [0, 8.5], [2.6, 6.4], [-1.2, 5], [1.4, 5]]) F.flame(s + 2.6, AX + dx, y - .2, 2.2, h, 0); F.glow(s - 1, AX, y + 5, FIRE_LOOK.edge, 20, .5); F.glow(s + 2, AX, y + 3, FIRE_LOOK.core, 8, .35);
  wallRun([[s + 2, AX - 46], [s, AX - 13]], y - 9, 55, { foot: 4, seed: 3 }); wallRun([[s, AX + 13], [s + 2, AX + 46]], y - 9, 55, { foot: 4, seed: 6 });
  wallRun([[s + 24, AX - 34], [s + 13, AX - 17], [s + 13, AX + 17], [s + 24, AX + 34]], 50, 70, { foot: 12, solid: false, arches: 1, butt: 5.7, tusk: 4 }); wallRun([[s + 36, AX - 25], [s + 24, AX - 12], [s + 24, AX + 12], [s + 36, AX + 25]], 66, 85, { foot: 14, solid: false, butt: 4.8, seed: 8, tusk: 4 });
  for (const [ds, dx, h, r, o] of [[14.5, -17, 32, 3, { fire: true }], [14.5, 17, 32, 3, { fire: true }], [25, -34, 40, 3, { smoke: 1, fire: true }], [25, 34, 42, 3, { smoke: 1, fire: true }], [25.5, -12, 50, 2.6, { spire: 7 }], [25.5, 12, 50, 2.6, { spire: 7 }], [40, -30, 62, 2.8, { smoke: 1, fire: true }], [40, 32, 58, 2.8, { spire: 8 }]]) tower(s + ds, AX + dx, 46, PI, { r, h, foot: 16, solid: false, n: 8, lit: 3, ...o });
  // (the crowned tower over it all: long slits of fire, tusks like a crown, the fire burning in its head)
  C.piece(M => { const sec = anSec(8); anTower(M, { r: 8.4, h: 40, foot: 20, lit: 3, horn: 9, slim: .86 }); for (let k = 0; k < 8; k++) { const [a, b] = sec[k], [c, d] = sec[(k + 1) % 8], ang = Math.atan2(a + c, b + d); if (b + d < -.5) continue; for (const o of [-.22, .22]) anSlit(M, (a + c) / 2 * 7.55 + Math.cos(ang) * o * 6, 22, (b + d) / 2 * 7.55 - Math.sin(ang) * o * 6, .8, 9, ang); } M.at('cyl', 'fireL', 0, 39, 0, 6, 1, 6); }, s + 33, AX, 74, PI);
  F.flame(s + 33, AX, 113.4, 4.5, 7, .4); F.glow(s + 30, AX, 116, FIRE_LOOK.edge, 26, .45); F.smoke(s + 33, AX, 117, 7, 70, 1, 16); F.glow(s + 10, AX, 64, FIRE_LOOK.edge, 34, .35);
}
// =====================================================================
//  THE SIGNATURE PIECES, after concept/angband-bridge.jpeg and angband-terrace.jpeg: the gargoyle over the gorge, the gate's doors and the forecourt's fire
//  bowls, the spiked iron railings, the terrace's cracked flags and tripod braziers, the keep door's raised portcullis, the lava aqueduct
// =====================================================================
// a limb: a six-sided shaft from p to q ([x, y, z] in the piece's frame), r0 thick at p and r1 at q, a little fuller in its middle
function anLimb(M, p, q, r0, r1, L = 'lo', n = 6) {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d) || 1, D = d.map(v => v / l), up = Math.abs(D[1]) > .9 ? [1, 0, 0] : [0, 1, 0], u = [up[1] * D[2] - up[2] * D[1], up[2] * D[0] - up[0] * D[2], up[0] * D[1] - up[1] * D[0]], ul = Math.hypot(...u), U = u.map(v => v / ul), V = [D[1] * U[2] - D[2] * U[1], D[2] * U[0] - D[0] * U[2], D[0] * U[1] - D[1] * U[0]];
  M.loft([0, .5, 1].map(t => Array.from({ length: n }, (_, k) => { const a = -k / n * TAU, r = lerp(r0, r1, t) * (1 + .18 * Math.sin(t * Math.PI)); return [0, 1, 2].map(i => p[i] + d[i] * t + (U[i] * Math.cos(a) + V[i] * Math.sin(a)) * r); })), Array(n).fill(L));
}
// the gargoyle: crouched on its haunches at the rock's lip, its claws over the edge, leaning out over the gorge; horned, its jaws open, its wings half spread
// and its tail curling down the rock. About 6 m high as it crouches, its front towards z
function anGargoyleM(M) {
  const L = 'lo', H = 'mar', lump = (x, y, z, a, b, c, rx = 0, ry = 0, rz = 0, k = L) => M.at('lump', k, x, y, z, a, b, c, ry, rx, rz);
  for (const sd of [-1, 1]) { lump(sd * .95, 1.35, -.35, .85, 1.15, 1.25, -.3, sd * .2, 0); lump(sd * .95, .3, .7, .5, .32, .75); for (const o of [-.28, 0, .28]) anHorn(M, sd * .95 + o, .3, 1.25, 0, 1, .55, .1, .5, 'sh');   /* (its haunches and feet, the talons hooked over the lip) */
    anLimb(M, [sd * 1.05, 3.9, .7], [sd * .95, 2.2, 1.25], .42, .3, L); anLimb(M, [sd * .95, 2.2, 1.25], [sd * .8, .55, 1.45], .3, .22, L); lump(sd * .8, .4, 1.5, .34, .24, .44); for (const o of [-.18, 0, .18]) anHorn(M, sd * .8 + o, .32, 1.85, 0, 1, .4, .07, .6, 'sh');   /* (its arms, down to the claws gripping the rock) */
    // the wings: the arm of the wing up and out to its wrist and a long finger to its tip, three fingers spread down from the wrist, the skin stretched between them, scalloped
    const sh = [sd * .95, 4.3, -.5], el = [sd * 2.5, 6.1, -1.3], tip = [sd * 4.3, 7.3, -1.9], F_ = [[sd * 4.6, 4.4, -2.1], [sd * 3.9, 3.1, -1.8], [sd * 2.7, 2.6, -1.3]]; anLimb(M, sh, el, .26, .16, H); anLimb(M, el, tip, .14, .04, H); for (const f of F_) anLimb(M, el, f, .1, .03, H); anHorn(M, ...el, sd * .3, -1, .5, .1, .3, 'sh');
    const edge = [tip, ...F_, [sd * 1.2, 2.9, -.8], sh], mid = (a, b, k) => [lerp(a[0], b[0], .5) - sd * .15 * k, lerp(a[1], b[1], .5) + .35 * k, lerp(a[2], b[2], .5) + .1]; for (let i = 0; i + 1 < edge.length; i++) { const a = edge[i], b = edge[i + 1], m = mid(a, b, i < 4 ? 1 : 0); M.face([el, a, m], 'sh'); M.face([el, m, b], 'sh'); } }
  lump(0, 2.9, .05, 1.15, 1.55, 1, -.55); lump(0, 3.75, .62, .95, .85, .78, -.3); lump(0, 1.9, -.4, .9, .8, .9);   /* (its body, hunched forward) */
  for (let k = 0; k < 6; k++) anHorn(M, 0, 4.2 - k * .55, -.62 - k * .14 + (k > 3 ? .1 : 0), 0, -1, .45 - k * .04, .1, .3, 'sh');   /* (the ridge of spines down its back) */
  { const hy = 4.65, hz = 1.45; lump(0, hy, hz, .58, .52, .66, .15); lump(0, hy - .12, hz + .62, .36, .24, .48, .25); lump(0, hy - .62, hz + .5, .3, .14, .42, .62); lump(0, hy - .45, hz + .05, .4, .3, .4);   /* (the head; the snout; the lower jaw hanging open) */
    for (let k = -2; k <= 2; k++) { M.at('spike', 'hi', k * .1, hy - .3, hz + .82 - Math.abs(k) * .06, .03, -.16, .03); M.at('spike', 'hi', k * .09, hy - .62, hz + .74 - Math.abs(k) * .06, .03, .14, .03); }
    for (const sd of [-1, 1]) { lump(sd * .26, hy + .12, hz + .5, .1, .07, .08, 0, 0, 0, 'fireL'); lump(sd * .3, hy + .25, hz + .45, .16, .06, .12, 0, 0, -sd * .35); anHorn(M, sd * .3, hy + .3, hz - .05, sd * .5, -1, 1.5, .14, .55, 'sh'); anHorn(M, sd * .45, hy + .1, hz - .2, sd, -.4, .9, .09, .45, 'sh'); lump(sd * .52, hy + .2, hz + .1, .08, .26, .14, 0, 0, sd * .6, 'sh'); } }
  { const T_ = [[0, 1.5, -1.1], [.2, .7, -2], [.9, -.5, -2.3], [1.6, -1.6, -1.8], [1.9, -2.4, -1], [1.6, -2.7, -.4]]; for (let i = 0; i + 1 < T_.length; i++) anLimb(M, T_[i], T_[i + 1], .32 - i * .055, .27 - i * .055, L); anHorn(M, ...T_[T_.length - 1], 0, 1, .5, .1, .2, 'sh'); }
}
// a stretch of spiked iron railing L long (along x), its bars ending in spearheads, a post every 2 m, two rails
function anRailM(M, L, h = 1.3) { const G = anG(), n = Math.max(1, Math.round(L / .22)); M.at(G.b, 'iron', L / 2, h * .12, 0, L, .07, .07); M.at(G.b, 'iron', L / 2, h * .82, 0, L, .07, .07); for (let i = 0; i < n; i++) { const x = (i + .5) * L / n; M.at(G.b, 'iron', x, 0, 0, .035, h, .035); M.at('spike', 'ironL', x, h, 0, .055, .2, .055); }
  for (const x of [0, L]) { M.at(G.b, 'iron', x, -.2, 0, .14, h + .3, .14); M.at('spike', 'ironL', x, h + .1, 0, .09, .4, .09); } }
// a great fire bowl on its pedestal: a carved eight-sided column, the iron bowl on it rimmed with spikes, coals glowing in it
function anFireBowlM(M) { const sec = anSec(8); anLoft(M, sec, [[-1, 1.05], [0, 1.05], [.35, .95], [.45, .8], [2.2, .7], [2.3, .82], [2.6, .95], [2.75, .95]], ['mar', 'hi']); M.at('bowl', 'iron', 0, 2.7, 0, 1.6, 1.05, 1.6); M.at('cyl', 'ember', 0, 3.5, 0, 1.45, .2, 1.45); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; M.at('spike', 'ironL', Math.cos(a) * 1.62, 3.7, Math.sin(a) * 1.62, .07, .5, .07); } for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + .4; anHorn(M, Math.cos(a) * 1.5, 3.4, Math.sin(a) * 1.5, Math.cos(a), Math.sin(a), 1.3, .14, .5); } }
// a leaf of the gate's doors, w wide and h high from its hinge (along x): black iron in panels, strapped and studded
function anLeafM(M, w, h) { const G = anG(); M.at(G.b, 'iron', w / 2, 0, 0, w, h, .38); for (let y = 1.2; y < h; y += 2.2) M.at(G.b, 'ironL', w / 2, y, .2, w, .26, .1); for (let x = .5; x < w; x += .62) for (let y = .7; y < h; y += 1.1) M.at('lump', 'ironL', x, y, .22, .07, .07, .06); M.at(G.b, 'ironL', w - .3, h * .48, .3, .2, 1.6, .2); M.at('ring', 'ironL', w - .8, h * .45, .26, .5, .4, .4); }
// the parts of A2, put in by anBuild (its helpers: tower, solid, brazier, lamp)
function anHeroes(K, C, F, { solid, lamp }) {
  const { S, at } = K, PI = Math.PI, AX = AN.AX, G = anG();
  // --- the gargoyle, on its crag at the rock's lip, watching the bridge
  { const s = -58.4, x = -16.2, y = AN.DECK + .2, a = Math.atan2(-2 - x, -30 - s); C.piece(M => anGargoyleM(M), s, x, y, a); solid(s, x, 2.2, y - 2, y + 7); for (const sd of [-1, 1]) F.glow(s + Math.cos(a) * 2.2 - Math.sin(a) * sd * .27, x + Math.sin(a) * 2.2 + Math.cos(a) * sd * .27, y + 4.75, FIRE_LOOK.edge, .9, .7); }
  // --- the bridge's parapets: slits for archers in their outer faces, a narrow pointed niche each 2.4 m
  { const b = S.bridges[0], len = Math.hypot(b.s1 - b.s0, b.x1 - b.x0), ds = (b.s1 - b.s0) / len, dx = (b.x1 - b.x0) / len; for (const sd of [-1, 1]) { const o = sd * (b.hw + .62), a = Math.atan2(-dx * sd, ds * sd); for (let u = 2.6; u < len - 1; u += 2.4) { if ((u - 4) % 8.6 < 1.2) continue; C.at('arch', 'gap', b.s0 + ds * u - dx * o, b.x0 + dx * u + ds * o, AN.DECK + .2, .18, .62 / 1.6, 1, a); } } }
  // --- the gate's doors, shut but for a crack between them, the fire glowing through; the forecourt's two great fire bowls either side of the gate
  { const s = AN.OUT[4][0] + 5.3, y = AN.DECK + .1, w = 4.3, th = .95; C.piece(M => anLeafM(M, w, 10.5), s, AX - w, y, PI - th); C.piece(M => anLeafM(M, w, 10.5), s, AX + w, y, th);
    for (const sd of [-1, 1]) for (let u = .3; u < w; u += .6) solid(s + Math.sin(th) * u, AX + sd * (w - Math.cos(th) * u), .3, y - 1, y + 10.5);
    F.flame(s + 2.4, AX, y, 1.6, 5.5, 0); F.flame(s + 3.4, AX - .8, y, 1.4, 4.5, 0); F.flame(s + 3.4, AX + .9, y, 1.4, 4.6, 0); F.glow(s - .5, AX, y + 5, FIRE_LOOK.core, 7, .6);
    for (const sd of [-1, 1]) { const bs = AN.OUT[4][0] - 6, bx = AX + sd * 8.4; C.piece(M => anFireBowlM(M), bs, bx, y - .1, PI); F.flame(bs, bx, y + 3.4, 2.1, 4.4, .5); F.glow(bs, bx, y + 5, FIRE_LOOK.edge, 14, .28); solid(bs, bx, 1.1, y - 1, y + 4); } }
  // --- spiked iron railings along the open sides of the forecourt and the terrace (where the ground beyond falls away), lamp posts on the forecourt's edge
  for (const c of S.courts.filter(c => c.id === 'fore' || c.id === 'terrace')) { const pts = K.outline(c.s, c.x, (s, x) => bkOvalR(c, s, x) < 1, c.a, c.b), open = pts.map(([s, x, os, ox]) => !K.onWay(s + os * 1.4, x + ox * 1.4) && at(s + os * 1.6, x + ox * 1.6) < c.y - .6 && (c.id !== 'fore' || s < AN.OUT[4][0] - 6.5) && (c.id !== 'terrace' || s < AN.KEEP - 2.5));
    const runs = []; let cur = null; pts.forEach((p, i) => { if (!open[i]) { cur = null; return; } if (!cur) runs.push(cur = []); cur.push(p); }); if (runs.length > 1 && open[0] && open[pts.length - 1]) { runs[0] = [...runs.pop(), ...runs[0]]; }
    for (const r of runs) { if (r.length < 3) continue; let last = r[0], L_ = 0; const seg = [r[0]]; for (const p of r) { L_ = Math.hypot(p[0] - last[0], p[1] - last[1]); if (L_ > 1.9) { seg.push(p); last = p; } } if (seg[seg.length - 1] !== r[r.length - 1]) seg.push(r[r.length - 1]);
      for (let i = 0; i + 1 < seg.length; i++) { const [s0, x0, os, ox] = seg[i], [s1, x1] = seg[i + 1], l = Math.hypot(s1 - s0, x1 - x0); if (l < .3) continue; const a = Math.atan2(s1 - s0, -(x1 - x0)); C.piece(M => anRailM(M, l), s0 - os * .25, x0 - ox * .25, c.y, a); for (let u = 0; u < l; u += .6) solid(lerp(s0, s1, u / l) - os * .25, lerp(x0, x1, u / l) - ox * .25, .32, c.y - 2, c.y + 1.7); } } }
  for (const [s, x] of [[14.5, -6.4], [14.5, 14.4], [23, -8.6], [23, 16.6]]) lamp(s, x, AN.DECK, .8);
  // --- the terrace: lava glowing in the cracks between its flags (only a glow: it doesn't burn), the tripod braziers either side of the keep door
  { const c = S.courts.find(c => c.id === 'terrace'); for (let k = 0; k < 16; k++) { let s = c.s + rand(-c.a, c.a) * .8, x = c.x + rand(-c.b, c.b) * .8, a = rand(0, TAU); const p = []; for (let j = 0; j < 7; j++) { if (bkOvalR(c, s, x) > .94) break; p.push([s, x, c.y + .08]); a += rand(-.8, .8); s += Math.cos(a) * 1.1; x += Math.sin(a) * 1.1; } if (p.length > 2) F.lava(p, p.map((_, i) => .055 * Math.sin((i + .5) / p.length * PI) + .015), .01, { step: .4, sc: 2, tint: .95 }); }
    for (const sd of [-1, 1]) { const s = AN.KEEP - 3.2, x = AX + sd * 7, y = c.y; C.piece(M => anBrazierM(M, 1.45), s, x, y, PI); F.flame(s, x, y + 2.55, 1.5, 3.4, .8); solid(s, x, .8, y - 1, y + 3); } }
  // --- the keep door's portcullis, raised, its teeth hanging in the top of the arch; sparks blowing out of the fire behind it
  C.piece(M => { for (let x = -3.4; x <= 3.4; x += .57) { M.at(G.b, 'iron', x, 10.4, -.6, .14, 3.4, .14); M.at('spike', 'ironL', x, 10.45, -.6, .1, -.7, .1); } for (const y of [10.8, 12]) M.at(G.b, 'iron', 0, y, -.6, 7.2, .14, .16); }, AN.KEEP, AX, AN.TERR, PI);
  // --- the lava aqueduct: tall round arches striding from the western heights over the poison valley, the outer wall and the ward to the inner wall, a channel of fire along its top
  //     feeding the moat round the terrace, pouring from it over the rocks at the mountain's end and into the moat at the other
  { const A = [106, -104], Bq = [88, -38.6], len = Math.hypot(Bq[0] - A[0], Bq[1] - A[1]), a = Math.atan2(Bq[0] - A[0], -(Bq[1] - A[1])), ds = (Bq[0] - A[0]) / len, dx = (Bq[1] - A[1]) / len, top = 45, n = 5, sp = len / n;
    let y0 = 1e9; for (let u = 0; u <= len; u += 2) y0 = Math.min(y0, at(A[0] + ds * u, A[1] + dx * u)); y0 -= 4; const h = top - y0;
    C.piece(M => { for (let k = 0; k < n; k++) { const cx = (k + .5) * sp; M.at(wcPlate(+(sp + .02).toFixed(2), h, sp / 2 - 1.3, h - 7.5, 3.2, true), 'mar', cx, 0, 1.6); M.at(G.b, 'hi', cx, h - 7.5 - sp / 2 + 1.3, 1.75, .9, .5, .3); }
      for (const z of [1.75, -1.75]) M.at(G.b, 'hi', len / 2, h - 2, z, len, .5, .4); M.at(G.b, 'lo', len / 2, h, 1.35, len, .9, .5); M.at(G.b, 'lo', len / 2, h, -1.35, len, .9, .5); for (let x = .6; x < len; x += 1.4) for (const z of [1.5, -1.5]) M.at(G.s, 'iron', x, h + .9, z, .12, .8, .12); for (let k = 0; k <= n; k++) anHorn(M, k * sp, h + .4, 1.8, 0, 1, 2.6, .3, .2); }, A[0], A[1], y0, a);
    F.lava([[A[0] - ds * 3, A[1] - dx * 3, top + .55], [Bq[0], Bq[1], top + .55]], .85, .22, { sc: 4, cols: 2, tint: 1.2 }); F.glow(A[0], A[1], top + 2, FIRE_LOOK.edge, 14, .55);
    { const s = A[0] + ds * len * .1, x = A[1] + dx * len * .1, o = 1.95; F.fall(s - dx * o, x + ds * o, top + .3, at(s - dx * (o + 2), x + ds * (o + 2)) + .2, [-dx, ds], 1.3, { bow: .3, tint: 1.2 }); } F.fall(Bq[0] + ds * 1.2, Bq[1] + dx * 1.2, top + .3, AN.MOAT + .1, [ds, dx], 1.7, { bow: .5, tint: 1.2 });
    for (let k = 1; k < n; k++) solid(A[0] + ds * k * sp, A[1] + dx * k * sp, 1.8, y0, top + 1.5);
    for (let k = 1; k < n; k++) F.glow(A[0] + ds * k * sp, A[1] + dx * k * sp, top - 4, FIRE_LOOK.edge, 8, .25); }
}
// each frame: in the fire (or the poison), burned and thrown back to where you last stood on rock; the poison valley's fumes rolling green
function angFireUpdate(dt, B_) {
  const TH = THEMES[LV.theme], F = TH.anF; if (F) F.update(dt); if (TH.flow) { TH.flow.offset.x += dt * .05; TH.flow.offset.y += Math.sin(T * .2) * dt * .006; }   // (the river runs east)
  if (Math.hypot(P.s - AN.KEEP, P.x - AN.AX) < 40 && Math.random() < dt * 14) { const q = tw(AN.KEEP + rand(1, 3), AN.AX + rand(-3, 3), AN.TERR + rand(0, 6)); sparks(q, 2, 4, [1, .9, .5], [1, .4, .1], .14); bfire(q, rand(1, 1.8), 3); }   // (sparks and flames blowing out of the keep door)
  if (state !== 'play') return; const y = terrainAt(P.s, P.x, true), h = anHot(P.s, P.x), inF = P.ground && y < h[0] - .2 && P.y < h[0] + .2;
  if (P.ground && !inF && y > h[0] + 1) B_.safe = [P.s, P.x, P.y];
  if (inF) { for (let k = 0; k < 12; k++) { const q = tw(P.s + rand(-.6, .6), P.x + rand(-.6, .6), P.y + rand(0, 1)); if (h[1] === 'fire') bfire(q, 1.4, 3); else fx.spawn(q.x, q.y, q.z, rand(-1, 1), rand(1, 3), rand(-1, 1), .8, .5, .1, [.7, 1, .3], [.3, .7, .1]); } hurt('burn'); if (state === 'play') { const q = B_.safe || [LV.start[0], LV.start[1], 0]; P.s = q[0]; P.x = q[1]; P.y = q[2] + .1; P.vs = P.vx = P.vy = 0; cam.snap = true; } }
  if (Math.random() < dt * 6) { const Q = AN.POISON, a = Q[Math.random() * Q.length | 0], s = a[0] + rand(-12, 12), x = a[1] + rand(-12, 12); if (Math.abs(s) < 110 && Math.abs(x) < 110) { const q = tw(s, x, terrainAt(s, x, true) + rand(.5, 2.5)); smoke.spawn(q.x, q.y, q.z, rand(.3, .8), rand(.05, .3), rand(-.3, .3), rand(6, 9), 2, 5, [.5, .9, .28], [.3, .6, .18], 0, .1); } }
}
