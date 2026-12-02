'use strict';
// =====================================================================
//  WORLD MAP — a little diorama of Middle-earth; Gandalf hops between places, and Minas Tirith opens the level select
// =====================================================================
const mapScene = new THREE.Scene();
mapScene.background = new THREE.Color(0x9ab8d4);
mapScene.fog = new THREE.Fog(0x9ab8d4, 80, 190);
const mapCam = new THREE.PerspectiveCamera(50, 4 / 3, .5, 600);
mapScene.add(new THREE.HemisphereLight(0xe4ecff, 0x5a4a30, .75));
const mapSun = new THREE.DirectionalLight(0xffe6bc, .8); mapSun.position.set(-40, 80, 50); mapScene.add(mapSun);

// mountain ranges and rivers as polylines on the ground plane (x = east, z = south)
const RANGES = [
  { p: [[-6, -50], [-9, -32], [-7, -17], [-10, -3], [-8, 8]], h: 7.5, w: 5 },     // the Misty Mountains
  { p: [[-4, 25], [10, 23], [22, 24], [30, 26]], h: 5.5, w: 4.5 },               // the White Mountains
  { p: [[51, -15], [50.5, 0], [51.5, 14], [54, 28]], h: 4.5, w: 3 },             // the Mountains of Shadow
  { p: [[51, -15], [62, -18], [76, -16]], h: 4, w: 3 },                          // the Ashen Mountains
];
const RIVERS = [[[41, -60], [43, -30], [41, -14], [45, 0], [46, 12], [47.6, 26], [46, 45]]];   // the Great River
const DOOM = [60, 5];
const SITES = [{ x: -50, z: -8, r: 6, y: 1.2 }, { x: -20, z: -29, r: 4, y: 1.3 }, { x: 10, z: 12, r: 3.5, y: 1.1 }, { x: 37, z: 21, r: 4.6, y: 1 }, { x: 66, z: -6, r: 3.5, y: 1 }, { x: 50.5, z: 10, r: 2.2, y: 2.2 }, { x: 62.5, z: 11.5, r: 2, y: 1.4 }, { x: -34, z: -14, r: 2.4, y: 2.2 }];
function polyDist(px, pz, pts) {
  let best = 1e9;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], dx = bx - ax, dz = bz - az;
    const t = clamp(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz), 0, 1);
    best = Math.min(best, Math.hypot(px - ax - dx * t, pz - az - dz * t));
  }
  return best;
}
function coastAt(x, z) { return Math.min(x + 64 + Math.sin(z * .13) * 4 + Math.sin(z * .31) * 1.5, 38 + Math.sin(x * .09) * 3 + Math.sin(x * .27) * 1.2 - z, z + 54 + Math.sin(x * .1) * 3, 84 + Math.sin(z * .2) * 3 - x); }
function landH(x, z) {
  const coast = coastAt(x, z);
  let h = coast < 0 ? coast * .6 - .3 : Math.min(1, coast * .25) * (1 + .3 * Math.sin(x * .21 + z * .17) * Math.sin(z * .23 - x * .11));
  for (const m of RANGES) { const d = polyDist(x, z, m.p); if (d < m.w) { const k = 1 - d / m.w; h += m.h * k * k * (.75 + .5 * hsh(Math.round(x * 1.3), Math.round(z * 1.3), 3)); } }
  const dd = Math.hypot(x - DOOM[0], z - DOOM[1]); h += Math.max(0, 6.5 - dd * 1.25) - (dd < 1 ? (1 - dd) * 1.6 : 0);
  for (const s of SITES) { const d = Math.hypot(x - s.x, z - s.z); if (d < s.r + 3) h = lerp(s.y, h, smooth((d - s.r) / 3)); }
  for (const r of RIVERS) { const d = polyDist(x, z, r); if (d < 1.5 && coast > 0) h = Math.min(h, lerp(-.45, h, smooth((d - .5) / 1))); }
  return h;
}
// with your own War of the Ring board (see useBoard), the ground and the land are the board's
let BOARD = null;
// --- Beleriand, west over the Blue Mountains: the drowned lands of the First Age, drawn as old maps of Arda draw them (parchment plains, stippled green woods,
//     hatched mountains, blue rivers and lettered names), joined onto Middle-earth along Ered Luin. Laid out in the reference map's own pixels (x east,
//     y south, the Shire at 830,370 and Imladris at 1163,357 on it), and fitted onto whichever map is in (the little diorama or your War of the Ring board):
//     the same size against the Shire and Rivendell as there, Ered Luin along Middle-earth's west coast. It only fills in where Middle-earth has sea, so
//     the coasts meet. Gandalf may walk all over it; there are no levels there yet
const BEL = {
  luin: 600,   // (Ered Luin's crest, across the reference: laid on the board's own westernmost range)
  coast: [[25, 175], [32, 140], [45, 95], [70, 62], [120, 48], [200, 40], [300, 36], [400, 42], [480, 38], [560, 48], [600, 70], [612, 110], [600, 150], [615, 190], [692, 230], [697, 600],
    [680, 618], [600, 628], [560, 636], [480, 640], [400, 638], [330, 636], [290, 640], [250, 648], [210, 657], [230, 640], [250, 620], [268, 595], [282, 565], [288, 540], [278, 522],
    [262, 514], [240, 512], [205, 516], [188, 505], [182, 480], [172, 462], [150, 450], [130, 440], [125, 418], [118, 424], [100, 428], [80, 429], [72, 415], [70, 400], [62, 378], [55, 345],
    [48, 326], [52, 306], [66, 294], [112, 278], [80, 270], [72, 258], [62, 245], [45, 222], [28, 205]],
  isles: [[[160, 585], [170, 568], [195, 557], [212, 553], [205, 565], [185, 577]], [[236, 540], [244, 538], [247, 546], [240, 550]]],   // (Balar, and its little sister)
  ranges: [
    { p: [[40, 150], [150, 160], [240, 150], [330, 125], [420, 140], [500, 150], [600, 135], [690, 112]], h: 3.6, w: 30 },   // Ered Engrin, the Iron Mountains
    { p: [[50, 170], [68, 230], [80, 268]], h: 2.4, w: 14 },   // Ered Lómin
    { p: [[140, 160], [200, 188], [232, 215]], h: 2.6, w: 12 },   // the Mountains of Mithrim
    { p: [[112, 290], [160, 284], [210, 290], [248, 300]], h: 2.6, w: 10 },   // Ered Wethrin, the Mountains of Shadow
    { p: [[276, 278], [294, 274], [308, 284], [310, 302], [298, 314], [280, 314], [270, 302], [272, 288], [276, 278]], h: 4.2, w: 9 },   // the Encircling Mountains round Gondolin (the hidden vale in the middle stays low)
    { p: [[308, 280], [340, 276], [375, 279], [410, 276], [430, 282]], h: 3.8, w: 16 },   // Dorthonion: high, dark pine-clad mountains
    { p: [[325, 290], [360, 293], [400, 291]], h: 2.6, w: 10 },   // (its southern heights, over Ered Gorgoroth)
    { p: [[318, 304], [378, 302]], h: 2, w: 7 },   // Ered Gorgoroth
    { p: [[340, 424], [380, 432], [425, 446]], h: 1.2, w: 6 },   // Andram, the Long Wall
    { p: [[165, 402], [228, 405]], h: .9, w: 8 },   // Taur-en-Faroth
    { p: [[446, 298], [456, 302]], h: 1.8, w: 9 },   // Himring
    { p: [[636, 120], [628, 180], [624, 230], [634, 300], [640, 360], [645, 420], [648, 480], [654, 540], [664, 596]], h: 4, w: 18, luin: true },   // Ered Luin, whole: drawn over the board's own, unbroken (the Gulf of Lhûn closed)
  ],
  thango: [[350, 182], [372, 170], [394, 184]],   // Thangorodrim's three peaks, over Angband
  woods: [
    [[305, 315], [395, 315], [402, 378], [345, 388], [300, 376], [298, 340]],   // Doriath: Neldoreth and Region
    [[250, 318], [298, 318], [304, 345], [255, 350]],   // Brethil
    [[122, 320], [175, 314], [198, 330], [186, 346], [140, 346]],   // the Woods of Nuath
    [[380, 334], [404, 332], [410, 352], [384, 358]],   // Nan Elmoth
    [[285, 520], [340, 505], [400, 498], [468, 505], [470, 560], [445, 615], [380, 624], [310, 626], [280, 600], [276, 560]],   // Taur-im-Duinath
    [[440, 592], [560, 582], [640, 572], [700, 592], [690, 620], [560, 630], [450, 624]],   // Dor Firn-i-Guinar
    [[205, 488], [250, 484], [255, 500], [210, 504]],   // Arvernien
    [[258, 440], [276, 438], [280, 480], [262, 482]],   // by the Gates of Sirion
    [[52, 300], [90, 292], [98, 306], [60, 312]],   // Nevrast
  ],
  rivers: [
    [[268, 285], [262, 320], [270, 360], [275, 400], [272, 440], [278, 480], [268, 508]],   // Sirion
    [[205, 315], [205, 360], [210, 395], [225, 415], [272, 430]],   // Narog
    [[185, 330], [190, 370], [207, 390]],   // Ginglith
    [[240, 330], [264, 352]],   // Teiglin
    [[140, 358], [136, 400], [134, 408]],   // Nenning
    [[110, 350], [92, 385], [80, 396]],   // Brithon
    [[330, 330], [345, 360], [330, 390], [300, 405], [276, 410]],   // Esgalduin
    [[400, 320], [390, 360], [370, 395], [330, 410]],   // Aros
    [[430, 300], [420, 330], [400, 370], [382, 400]],   // Celon
    [[500, 300], [500, 340], [510, 380], [518, 420], [505, 460], [485, 490], [470, 540], [465, 580], [455, 615], [450, 640]],   // Gelion
    [[600, 400], [560, 410], [518, 420]], [[600, 435], [560, 440], [512, 445]], [[600, 465], [560, 470], [500, 470]], [[600, 498], [560, 505], [488, 508]], [[605, 520], [540, 525], [478, 522]], [[600, 538], [560, 545], [472, 545]],   // Ascar, Thalos, Legolin, Brilthor, Duilwen, Adurant
    [[225, 250], [250, 248], [265, 280]],   // from Lake Mithrim
  ],
  lava: [[[350, 188], [328, 214], [305, 240]], [[372, 180], [380, 225], [396, 250]], [[392, 190], [412, 215]]],
  lakes: [[218, 250, 6], [560, 312, 4]],   // Mithrim, Helevorn
  // the land's own borders, drawn as the board draws its own (thick and black)
  borders: [[[110, 285], [160, 290], [248, 300], [256, 266], [240, 222], [250, 170]], [[256, 266], [330, 262], [420, 270], [500, 282]], [[268, 300], [270, 360], [275, 440], [270, 510]], [[500, 300], [510, 380], [505, 460], [470, 540], [452, 630]]],
  places: [['Vinyamar', 52, 323], ['Brithombar', 80, 395], ['Barad Nimras', 78, 425], ['Eglarest', 134, 409], ['Nargothrond', 209, 391], ['Bar-erib', 259, 400], ['Gates of Sirion', 258, 417],
    ['Havens of Sirion', 258, 509], ['Tol Sirion', 270, 280], ['Gondolin', 290, 295], ["Húrin's House", 225, 284], ['Brithiach', 280, 313], ['Dimrast', 272, 331], ['Menegroth', 363, 352], ['Lant Laur', 372, 323],
    ['Arossiach', 424, 315], ['Himring', 452, 300], ['Lake Helevorn', 560, 306], ['Lake Mithrim', 218, 243], ['Balar', 190, 566]],
  names: [['HITHLUM', 182, 225, 16, 0], ['DOR-LÓMIN', 186, 276, 9, 0], ['MITHRIM', 246, 262, 8, 0], ['NEVRAST', 116, 296, 11, -.2], ['LAMMOTH', 76, 232, 9, .75],
    ['DOR DAIDELOS', 490, 62, 16, 0], ['DOR DAEDELOTH', 292, 240, 8, .3], ['ANGBAND', 365, 133, 12, 0], ['THANGORODRIM', 372, 215, 9, .45], ['ARD-GALEN / ANFAUGLITH', 470, 245, 10, 0],
    ['LOTHLANN', 482, 282, 9, .06], ['DORTHONION', 372, 277, 10, 0], ['HIMLAD', 420, 320, 9, 0], ['ESTOLAD', 440, 345, 10, 0], ['THARGELION', 515, 342, 11, 0], ['EAST BELERIAND', 445, 418, 11, 0],
    ['WEST BELERIAND', 207, 432, 11, .08], ['DOR-CUARTHOL', 218, 366, 9, .1], ['FALAS', 102, 405, 11, -.05], ['DORIATH', 352, 365, 13, 0], ['NAN ELMOTH', 420, 352, 7, 0], ['ARVERNIEN', 225, 488, 9, 0],
    ['TAUR-IM-DUINATH', 348, 535, 11, -.15], ['OSSIRIAND', 552, 500, 12, -1.5], ['RAMDAL', 442, 446, 9, -.25], ['ANDRAM', 392, 432, 9, .2], ['DOR FIRN-I-GUINAR', 528, 600, 10, -.12]],
  sea: [['B E L E G A E R', -120, 500, 0], ['BAY OF BALAR', 205, 600, -.6]],
};
function polyIn(px, py, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) c = !c; } return c; }
// built once the map is ready, and again if your War of the Ring board comes in (it moves the Shire and Rivendell)
let BELG = null;
const belAt = (x, z) => BELG ? [(x - BELG.x0) / BELG.s + BEL.luin, (z - BELG.z0) / BELG.s + 370] : [0, 0];   // the world to the reference map's pixels
const belIn = (px, py) => (polyIn(px, py, (BELG && BELG.coast) || BEL.coast) || ((BELG && BELG.isles) || BEL.isles).some(P => polyIn(px, py, P)));
function belH(x, z) {
  const [px, py] = belAt(x, z), sea = BELG ? BELG.sea : 0; if (!belIn(px, py)) return sea + .06;   // (flat out to sea: the picture cuts the coast, so no wall shows)
  const u = BELG ? BELG.s / .09 : 1;
  let h = (.1 * u * (1 + Math.sin(px * .05 + py * .03) * Math.sin(py * .07 - px * .02)) + belM(px, py) * belHS()) * smooth(clamp((py - ((BELG && BELG.top) || 30) - 4) / 26, 0, 1)) + sea + .06;   // (down to nothing at the board's top edge)
  for (const [lx, ly, r] of BEL.lakes) if (Math.hypot(px - lx, py - ly) < r) h = Math.min(h, sea + .05);
  return BOARD && belCovers(x, z) && boardLand(x, z) ? Math.max(h, boardY(x, z) + .1) : h;   // (over the board's own land, never under it)
}
const meLand = (x, z) => BOARD ? boardLand(x, z) : coastAt(x, z) > .8;   // (on the diorama, where Gandalf may walk on it: Beleriand takes over from there, with no strip of shore between that's neither's)
// the board's land west of its Ered Luin is what was left of Ossiriand: Beleriand is drawn over it, Ered Luin and all
function belCovers(x, z) { if (!BELG || !BELG.luin) return false; const [px, py] = belAt(x, z); return px < BEL.luin + 95 && py < 645; }   // (all of it, and the whole of Ered Luin: one unbroken range)
const belLand = (x, z) => { if (!BELG || (meLand(x, z) && !belCovers(x, z))) return false; const [px, py] = belAt(x, z); return belIn(px, py) && !BEL.lakes.some(([lx, ly, r]) => Math.hypot(px - lx, py - ly) < r); };
// where Beleriand goes. On your War of the Ring board, its own westernmost range is Ered Luin: the reference map's Ered Luin (BEL.luin across, 100 to 470 down)
// is laid along it, which sets Beleriand's size too. On the little diorama: by the Shire and Rivendell, Ered Luin along its west coast
function belFit() {
  const shire = NODES.find(n => n.loc === 'shire'), riv = NODES.find(n => n.loc === 'riv');
  if (BOARD) {
    const B = BOARD, rows = [];
    for (let j = 0; j < B.H; j++) {
      const z = B.z0 + j * B.step; let i0 = -1; for (let i = 0; i < B.W; i++) if (boardLand(B.x0 + i * B.step, z)) { i0 = i; break; } if (i0 < 0) continue;
      let bi = i0, bh = -1; for (let i = i0; i < Math.min(B.W, i0 + Math.round(22 / B.step)); i++) if (B.h[j * B.W + i] > bh) { bh = B.h[j * B.W + i]; bi = i; }
      if (bh > B.sea + 1.1 && z > shire.z - 40 && z < shire.z + 40) rows.push([z, B.x0 + bi * B.step]);
    }
    // the longest unbroken run of ridge rows near the Shire's latitude
    let best = [], run = []; for (const r of rows) { if (run.length && r[0] - run[run.length - 1][0] > 2.5) run = []; run.push(r); if (run.length > best.length) best = run.slice(); }
    // the size: the reference map laid onto the board by six places on both (one scale, no turning), so Beleriand is as big beside Middle-earth as there
    const REF = { shire: [842, 384], weather: [955, 388], riv: [1165, 358], isen: [1118, 645], mt: [1395, 828], erebor: [1462, 295] }, prs = Object.entries(REF).map(([l, p]) => [p, NODES.find(n => n.loc === l)]).filter(q => q[1]);
    const ma = [0, 1].map(k => prs.reduce((a, q) => a + q[0][k], 0) / prs.length), mb = [prs.reduce((a, q) => a + q[1].x, 0) / prs.length, prs.reduce((a, q) => a + q[1].z, 0) / prs.length];
    let num = 0, den = 0; for (const [a, n] of prs) { num += (a[0] - ma[0]) * (n.x - mb[0]) + (a[1] - ma[1]) * (n.z - mb[1]); den += (a[0] - ma[0]) ** 2 + (a[1] - ma[1]) ** 2; }
    const s = num / den, z0 = mb[1] + (370 - ma[1]) * s;
    // and Ered Luin (BEL.luin across on the reference) on the board's own westernmost range
    if (best.length > 10) { const xs = best.map(r => r[1]).sort((a, b) => a - b); return { s, x0: xs[xs.length >> 1], z0, luin: true, ridge: best }; }
    return { s, x0: mb[0] + (BEL.luin - ma[0]) * s, z0, luin: true };
  }
  const s = Math.hypot(riv.x - shire.x, riv.z - shire.z) / 333; let cx = shire.x; while (cx > shire.x - 80 && meLand(cx, shire.z)) cx -= .25;
  return { s, x0: cx - 2.5 * s, z0: shire.z, luin: false };
}
// your own picture of Beleriand (models/beleriand.jpg or .png), if you've made one: it's laid over the same frame as the guide (see ?belguide=1)
let BEL_IMG = null; const MAPSHOT = new URLSearchParams(location.search).get('mapshot');   // (1: the whole map; bel: Beleriand alone)
// the board's own ground pictures cut into little squares and sorted by what they show (grass, forest, rock, snow), to paint Beleriand in the board's look
function belPools() {
  if (BOARD.pools !== undefined) return BOARD.pools; const P = { plain: [], forest: [], rock: [], snow: [] }, c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  for (const img of BOARD.tiles || []) {
    try { g.clearRect(0, 0, 256, 256); g.drawImage(img, 0, 0, 256, 256); const D = g.getImageData(0, 0, 256, 256).data;
      for (let v = 0; v < 256; v += 16) for (let u = 0; u < 256; u += 16) {
        let r = 0, gg = 0, b = 0; for (let y = v; y < v + 16; y += 2) for (let x = u; x < u + 16; x += 2) { const i = (y * 256 + x) * 4; r += D[i]; gg += D[i + 1]; b += D[i + 2]; } r /= 64; gg /= 64; b /= 64;
        const lum = (r + gg + b) / 3, sat = Math.max(r, gg, b) - Math.min(r, gg, b), k = b > r + 22 && b > gg ? null : lum > 150 && sat < 45 ? 'snow' : sat < 28 && lum > 70 ? 'rock' : gg >= r + 6 && gg >= b + 6 && gg > 42 && lum > 26 && lum < 70 ? 'forest' : gg >= b && lum >= 62 && lum < 140 && sat > 14 ? 'plain' : null;
        if (k && P[k].length < 400) P[k].push([img, u / 256, v / 256]);
      } } catch (e) { }
  }
  return BOARD.pools = Object.values(P).every(a => a.length > 4) ? P : null;
}
// Beleriand's mountains, as the board's own are: a crest along each range with spurs running off it, snow on the heights, shaded from the north-west.
// Worked out once onto a grid (a cell to each pixel of the reference), which both the ground's heights and its picture read
const belVH = (i, j) => { let n = (Math.imul(i, 374761393) + Math.imul(j, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const belVN = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = belVH(i, j), b = belVH(i + 1, j), c = belVH(i, j + 1), d = belVH(i + 1, j + 1), su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v); return a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv; };
const belHS = () => BELG ? (BOARD ? 2.4 : 3.2 * BELG.s / .09) : 0;   // (how high a range's crest stands: the board's own are about this)
function belMountains(X0, Y0, W, H) {
  const E = new Float32Array(W * H), TH = new Float32Array(W * H), segs = [];
  BEL.ranges.forEach((m, ri) => { for (let i = 0; i < m.p.length - 1; i++) { const [ax, ay] = m.p[i], [bx, by] = m.p[i + 1], L = Math.hypot(bx - ax, by - ay) || 1; segs.push({ m, ri, ax, ay, dx: (bx - ax) / L, dy: (by - ay) / L, L, w: m.w * 1.8, x0: Math.min(ax, bx) - m.w * 1.8, x1: Math.max(ax, bx) + m.w * 1.8, y0: Math.min(ay, by) - m.w * 1.8, y1: Math.max(ay, by) + m.w * 1.8 }); } });   // (broad, with foothills)
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const px = X0 + i, py = Y0 + j; let best = 0, dir = null;
    for (const q of segs) { if (px < q.x0 || px > q.x1 || py < q.y0 || py > q.y1) continue; const t = clamp((px - q.ax) * q.dx + (py - q.ay) * q.dy, 0, q.L), d = Math.hypot(px - q.ax - q.dx * t, py - q.ay - q.dy * t); if (d >= q.w) continue; const k = 1 - d / q.w, b = q.m.h / 4.4 * k * k * (3 - 2 * k); if (b > best) { best = b; dir = q; } }
    let e = 0;
    if (dir) {   // (ridged noise, stretched across the range: spurs running off the crest)
      const al = px * dir.dx + py * dir.dy, ac = -px * dir.dy + py * dir.dx; let r = 0;
      for (const [f, a, o, st] of [[.07, .45, 0, .55], [.15, .3, 5, .7], [.3, .25, 11, 1]]) { const q = 1 - Math.abs(2 * belVN(al * f + o * 7.3 + dir.ri * 31, ac * f * st + o * 3.1) - 1); r += q * q * a; }
      e = best * (.2 + 1.05 * r) + best ** 3 * .35;
    }
    if (BELG.top < 30) { const n = clamp((70 + 22 * Math.sin(px * .035) + 12 * Math.sin(px * .09 + 1) - py) / 45, 0, 1); if (n) { let q = 0; for (const [f, a] of [[.035, .45], [.07, .28], [.14, .17], [.28, .1]]) q += belVN(px * f + 91, py * f + 17) * a; e = Math.max(e, n * (.08 + .7 * q * q)); } }   // (the snowy far north, rough as the board's own)
    let th = 0; for (const [tx, ty] of BEL.thango) { const d = Math.hypot(px - tx, py - ty); if (d < 28) th = Math.max(th, (1 - d / 28) ** 1.5); }
    if (th) e = Math.max(e, 1.7 * th * (.85 + .3 * belVN(px * .3, py * .3)));
    E[j * W + i] = e; TH[j * W + i] = th;
  }
  BELG.mg = { E, TH, X0, Y0, W, H };
}
const belM = (px, py, A = 'E') => { const G = BELG && BELG.mg; if (!G) return 0; const x = clamp(px - G.X0, 0, G.W - 1.001), y = clamp(py - G.Y0, 0, G.H - 1.001), i = x | 0, j = y | 0, u = x - i, v = y - j, D = G[A], W = G.W; return (D[j * W + i] * (1 - u) + D[j * W + i + 1] * u) * (1 - v) + (D[(j + 1) * W + i] * (1 - u) + D[(j + 1) * W + i + 1] * u) * v; };
// the mountains painted over the ground: blue-grey rock, dark on the shadowed side, snow white on the heights; Thangorodrim black and burnt
function belPaintMountains(g, c, K, dio) {
  const G = BELG.mg, id = g.getImageData(0, 0, c.width, c.height), D = id.data, f = belHS() / BELG.s * .45, Lx = -.55, Ly = -.6, Lz = .58;
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const [RS, RM, RL, SS, SL, TD, TL] = dio ? [[70, 66, 58], [126, 120, 108], [176, 170, 156], [196, 200, 214], [246, 246, 252], [44, 34, 34], [110, 72, 54]]   /* (on the diorama: its own grey-brown rock and white snow) */
    : [[34, 36, 60], [92, 96, 124], [176, 180, 204], [118, 128, 172], [244, 247, 255], [40, 30, 30], [120, 78, 56]];
  for (let j = 1; j < G.H - 1; j++) for (let i = 1; i < G.W - 1; i++) {
    const k = j * G.W + i, e = G.E[k]; if (e < .03) continue;
    const a = smooth(clamp((e - .02) / .4, 0, 1)), nx = -(G.E[k + 1] - G.E[k - 1]) * .5 * f, ny = -(G.E[k + G.W] - G.E[k - G.W]) * .5 * f, sh = clamp((nx * Lx + ny * Ly + Lz) / Math.hypot(nx, ny, 1) * 1.15, 0, 1);
    let col = mix(sh < .5 ? mix(RS, RM, sh * 2) : mix(RM, RL, (sh - .5) * 2), mix(SS, SL, sh), smooth(clamp((e - .45) / .45, 0, 1)));
    const th = G.TH[k]; if (th) col = mix(col, mix(TD, TL, sh * .6), Math.min(1, th * 1.3));
    for (let b = 0; b < K; b++) for (let q = 0; q < K; q++) { const o = ((j * K + b) * c.width + i * K + q) * 4; if (D[o + 3] < 200) continue; D[o] += (col[0] - D[o]) * a; D[o + 1] += (col[1] - D[o + 1]) * a; D[o + 2] += (col[2] - D[o + 2]) * a; }
  }
  g.putImageData(id, 0, 0);
}
// a river as the board draws its own: winding, thin at its spring and broadening to its mouth, pale blue with a dark edge
function belRiver(g, R) {
  const pts = [], seed = R[0][0] * .13 + R[0][1] * .07; let cum = 0;
  for (let i = 0; i < R.length - 1; i++) { const [ax, ay] = R[i], [bx, by] = R[i + 1], L = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / L, ny = (bx - ax) / L, n = Math.max(2, Math.ceil(L / 2.5));
    for (let q = 0; q < n; q++) { const t = q / n, cc = cum + L * t, o = Math.sin(cc * .32 + seed) * 1.3 + Math.sin(cc * .83 + seed * 2) * .55; pts.push([ax + (bx - ax) * t + nx * o, ay + (by - ay) * t + ny * o, cc]); } cum += L; }
  pts.push([...R[R.length - 1], cum]);
  for (const [lw, col] of [[1.4, 'rgba(14,34,50,.5)'], [0, 'rgba(96,170,205,.92)']]) for (let i = 0; i < pts.length - 1; i++) { g.beginPath(); g.moveTo(pts[i][0], pts[i][1]); g.lineTo(pts[i + 1][0], pts[i + 1][1]); g.lineWidth = .6 + pts[i][2] / cum * 1.7 + lw; g.strokeStyle = col; g.stroke(); }
}
// a coastline broken up as a real one is: bays and points along every stretch (not the board's top edge, nor where it runs under Middle-earth)
function belJag(P, top = -1e9) {
  const out = []; let cum = 0;
  for (let i = 0; i < P.length; i++) {
    const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length], L = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / L, ny = (bx - ax) / L, n = Math.max(1, Math.round(L / 2.5)), keep = (ay <= top + 4 && by <= top + 4) || (ax >= 690 && bx >= 690 && ay > 240 && by > 240);   // (the north-east side, down into the board's northern bay, is a coast too)
    for (let q = 0; q < n; q++) { const t = q / n, c = cum + L * t, o = keep ? 0 : (belVN(c * .06, 3.3) - .5) * 10 + (belVN(c * .2, 7.1) - .5) * 4 + (belVN(c * .6, 1.7) - .5) * 1.6; out.push([ax + (bx - ax) * t + nx * o, ay + (by - ay) * t + ny * o]); }
    cum += L;
  }
  return out;
}
// the coast as the board paints its own: sand along the very edge, speckled pale shallows breaking into foam out over the sea, a dark line between
function belCoast(g, c, lands) {
  const W = c.width, H = c.height, m = document.createElement('canvas'); m.width = W; m.height = H; const q = m.getContext('2d'); q.setTransform(g.getTransform()); q.lineJoin = 'round';
  const shape = cx => { cx.beginPath(); for (const P of lands) { P.forEach(([x, y], i) => i ? cx.lineTo(x, y) : cx.moveTo(x, y)); cx.closePath(); } };
  for (const [w, v] of [[34, 1], [22, 2], [13, 3], [6, 4], [2.4, 5]]) { shape(q); q.lineWidth = w; q.strokeStyle = `rgb(${v * 50},0,0)`; q.stroke(); }
  const M = q.getImageData(0, 0, W, H).data, id = g.getImageData(0, 0, W, H), D = id.data;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const o = (j * W + i) * 4, b = Math.round(M[o] / 50); if (!b) continue;
    const n = belVN(i * .05, j * .05);
    if (D[o + 3] > 200) { if (b >= 5) { const k = .4 + n * .5; D[o] = 140 + 70 * k; D[o + 1] = 128 + 62 * k; D[o + 2] = 96 + 50 * k; } continue; }   // (sand)
    if (belVN(i * .42 + 50, j * .42) < [0, .14, .3, .5, .72, .95][b] * (.55 + n * .7)) { const col = b >= 4 ? [196, 226, 230] : b >= 3 ? [140, 200, 216] : b >= 2 ? [96, 168, 200] : [70, 136, 182]; D[o] = col[0]; D[o + 1] = col[1]; D[o + 2] = col[2]; D[o + 3] = 255; }
  }
  g.putImageData(id, 0, 0);
  shape(g); g.lineWidth = 1.5; g.strokeStyle = 'rgba(10,12,10,.8)'; g.stroke();
}
// Beleriand's great places, marked as the levels are (a gold disc and a glow), to make levels for: loc, name, where on the reference, what it is
// where Gandalf stands on the map when the game starts (a Beleriand stop's loc): Nargothrond, Stefan's choice; ?tok= overrides it
const MAP_START = 'nargo';
const BEL_STOPS = [['gondolin', 'GONDOLIN', 290, 295, 'THE HIDDEN CITY'], ['nargo', 'NARGOTHROND', 209, 391, "FINROD'S HIDDEN FORTRESS"], ['menegroth', 'MENEGROTH', 363, 352, 'THE THOUSAND CAVES OF DORIATH'],
  ['angband', 'ANGBAND', 372, 190, 'THE IRON HELL UNDER THANGORODRIM'], ['tolsirion', 'TOL SIRION', 270, 280, 'THE ISLE OF WEREWOLVES'], ['himring', 'HIMRING', 452, 300, 'THE FORTRESS OF MAEDHROS'],
  ['hithlum', 'HITHLUM', 175, 240, 'THE LAND OF MIST'], ['vinyamar', 'VINYAMAR', 52, 323, "TURGON'S HALLS IN NEVRAST"], ['falas', 'EGLAREST', 134, 409, 'THE HAVENS OF THE FALAS'],
  ['sirion', 'HAVENS OF SIRION', 258, 509, 'THE LAST REFUGE'], ['balar', 'BALAR', 190, 566, 'THE ISLE OF CÍRDAN'], ['nogrod', 'NOGROD', 598, 405, 'THE DWARF-CITY OF THE BLUE MOUNTAINS'], ['belegost', 'BELEGOST', 608, 512, 'THE GREAT FORTRESS OF THE DWARVES'], ['ancalagon', 'ANCALAGON THE BLACK', 372, 96, 'THE WAR OF WRATH · ON VINGILOT WITH EÄRENDIL']];
const BEL_FORD = [[252, 515], [222, 540], [196, 560]];   // (the ford's stones, from the Mouths of Sirion out to Balar: declared before the map's stops are first laid, which use it)
function belStops() {
  try { belFordStones(); } catch (e) { console.warn('Valinor: the ford to Balar:', e.message); }
  for (const [loc, name, px, py, sub] of BEL_STOPS) {
    let n = NODES.find(q => q.loc === loc); if (!n) { n = { name, open: true, loc, bel: true, sub: 'BELERIAND · ' + sub + (LEVELS.filter(L => L.loc === loc).length > 1 ? ' · 2 LEVELS' : LEVELS.some(L => L.loc === loc) ? '' : ' · NO LEVEL YET') }; NODES.push(n); }
    n.x = BELG.x0 + (px - BEL.luin) * BELG.s; n.z = BELG.z0 + (py - 370) * BELG.s;
    const y = groundY(n.x, n.z); mcyl(1, 1.15, .3, 16, 0xffc21a, n.x, y + .08, n.z, BELG.g, { emissive: 0x6a4000 });
    const gl = glowSprite(0xffd040, 3.2, .75); gl.position.set(n.x, y + 1.1, n.z); gl.material.depthTest = false; BELG.g.add(gl); mapFx.marks = (mapFx.marks || []).concat(gl);
  }
}
// the ford to Balar: flat pale stones over the sea, a lantern now and then
function belFordStones() { for (let i = 0; i + 1 < BEL_FORD.length; i++) { const [ax, ay] = BEL_FORD[i], [bx, by] = BEL_FORD[i + 1], n = Math.round(Math.hypot(bx - ax, by - ay) / 3.2); for (let k = 0; k < n; k++) { const px = lerp(ax, bx, k / n) + Math.sin(k * 1.7) * 1.2, py = lerp(ay, by, k / n) + Math.cos(k * 1.3) * 1.2, x = BELG.x0 + (px - BEL.luin) * BELG.s, z = BELG.z0 + (py - 370) * BELG.s, y = Math.max(groundY(x, z), BELG.sea || 0); mcyl(.5, .6, .14, 9, k % 3 ? 0xd8d0c0 : 0xc8c0b0, x, y + .06, z, BELG.g); if (k % 6 === 3) { const gl = glowSprite(0xffd890, 1.4, .7); gl.position.set(x, y + .7, z); BELG.g.add(gl); } } } }
function buildBeleriand(guide) {
  if (BELG) { mapScene.remove(BELG.g); BELG.g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); BELG = null; }
  BELG = { ...belFit(), sea: BOARD ? BOARD.sea : 0, g: new THREE.Group() }; const s = BELG.s, ranges = BEL.ranges;
  // the far north: on the board, the land goes on up to the board's own top edge and east over the northern sea to its Forochel, all one land (Dor Daidelos)
  const top = BELG.top = BOARD ? Math.min(30, Math.round((BOARD.ez0 + 6 - BELG.z0) / s + 370)) : 30;
  BELG.coast = BOARD ? [[20, 175], [8, 150], [22, 125], [6, 96], [20, 70], [4, 40], [16, top + 62], [2, top + 26], [34, top], [BEL.luin + 95, top]].concat(BEL.coast.slice(14)) : BEL.coast;
  BELG.coast = belJag(BELG.coast, top); BELG.isles = BEL.isles.map(P => belJag(P));   // (a broken northern coast, then the board's top edge)
  const pools = !guide && BOARD && !BEL_IMG && belPools(), boardLook = !!pools;
  // the map itself, painted at two canvas pixels to the reference's one, over 0,40 to 840,700
  const PX0 = 0, PY0 = Math.min(40, top - 4), PW = 920, PH = 700 - PY0, K = 2, c = document.createElement('canvas'); c.width = PW * K; c.height = PH * K; const g = c.getContext('2d');
  g.setTransform(K, 0, 0, K, -PX0 * K, -PY0 * K); belMountains(PX0, PY0, PW, PH);
  const path = P => { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); };
  const rnd = (() => { let q = 7; return () => (q = (q * 16807) % 2147483647) / 2147483647; })();
  const lands = [BELG.coast, ...BELG.isles], landPath = () => { g.beginPath(); for (const P of lands) { P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); } };
  // the shallows round the coast (as the board has them), then the land
  // with no board (a phone, or anyone without the BFME files): painted as the little diorama of Middle-earth is, green land, grey and white mountains,
  // dark woods of cone trees, a sand shore, so the two read as one map
  const dio = !boardLook && !BEL_IMG && !guide;
  if (dio) { landPath(); g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = 'rgba(164,208,240,.45)'; g.stroke(); }
  else if (!boardLook) { landPath(); g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = 'rgba(150,140,70,.35)'; g.stroke(); }   // (on the board, the coast is painted afterwards: see belCoast)
  landPath(); g.fillStyle = boardLook ? '#4a6a32' : dio ? '#5f9440' : '#cfc58c'; g.fill();
  if (dio) { landPath(); g.lineWidth = 3.2; g.strokeStyle = '#d8c890'; g.stroke(); }
  const what = (px, py) => {   // (grass, forest, rock or snow, here)
    const m = 0;   // (the mountains are painted afterwards, over everything)
    const north = BELG.top < 30 ? clamp((70 + 22 * Math.sin(px * .035) + 12 * Math.sin(px * .09 + 1) - py) / 45, 0, 1) : 0;   // (the far north: snow and bare rock, as the board's own north)
    return m > .6 || north > .55 ? 'snow' : m > .28 || north > .2 ? 'rock' : BEL.woods.some(P => polyIn(px, py, P)) ? 'forest' : 'plain';
  };
  if (BEL_IMG && !guide) { g.save(); landPath(); g.clip(); g.drawImage(BEL_IMG, PX0, PY0, PW, PH); g.restore(); }
  else if (boardLook) {
    // the board's own ground: soft squares of it laid edge over edge, each of the kind its spot wants
    const S = 34, tmp = document.createElement('canvas'); tmp.width = tmp.height = S * K; const q = tmp.getContext('2d'), mask = q.createRadialGradient(S * K / 2, S * K / 2, S * K * .2, S * K / 2, S * K / 2, S * K / 2); mask.addColorStop(0, '#000'); mask.addColorStop(1, 'rgba(0,0,0,0)');
    g.save(); landPath(); g.clip();
    for (let y = PY0 - 10; y < PY0 + PH + 10; y += S * .45) for (let x = PX0 - 10; x < PX0 + PW + 10; x += S * .45) {
      const px = x + (rnd() - .5) * 8, py = y + (rnd() - .5) * 8; if (!belIn(px, py) && !lands.some(P => polyDist(px, py, P.concat([P[0]])) < S)) continue;
      const pool = pools[what(px, py)], [img, u, v] = pool[rnd() * pool.length | 0], sw = img.width / 16, sh = img.height / 16;
      q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, S * K, S * K); q.drawImage(img, u * img.width, v * img.height, sw, sh, 0, 0, S * K, S * K); q.globalCompositeOperation = 'destination-in'; q.fillStyle = mask; q.fillRect(0, 0, S * K, S * K);
      g.drawImage(tmp, px - S / 2, py - S / 2, S, S);
    }
    g.restore(); belPaintMountains(g, c, K); belCoast(g, c, lands);
  } else if (dio) {
    g.save(); landPath(); g.clip();
    for (let i = 0; i < 14000; i++) { const x = PX0 + rnd() * PW, y = PY0 + rnd() * PH; g.fillStyle = rnd() < .5 ? 'rgba(40,80,24,.22)' : 'rgba(150,200,100,.2)'; g.fillRect(x, y, 2.2, 2.2); }   // (the grass, mottled as the diorama's facets are)
    for (const P of BEL.woods) { path(P); g.closePath(); g.fillStyle = '#3e6030'; g.fill(); }
    g.restore(); belPaintMountains(g, c, K, true);
  } else {
    for (let i = 0; i < 9000; i++) { const x = PX0 + rnd() * PW, y = PY0 + rnd() * PH; g.fillStyle = rnd() < .5 ? 'rgba(120,110,40,.12)' : 'rgba(255,250,200,.18)'; g.fillRect(x, y, 1.2, 1.2); }
    { const gr = g.createLinearGradient(0, 66, 0, 120); gr.addColorStop(0, 'rgba(225,232,220,.9)'); gr.addColorStop(1, 'rgba(225,232,220,0)'); g.fillStyle = gr; g.fillRect(0, 60, 840, 60); }
    for (const P of BEL.woods) {
      path(P); g.closePath(); g.fillStyle = '#3f7636'; g.fill(); g.save(); g.clip();
      for (let i = 0; i < 600; i++) { const x = rnd() * 840, y = PY0 + rnd() * 660; if (!polyIn(x, y, P)) continue; g.fillStyle = rnd() < .55 ? '#2e6428' : '#6aa850'; g.beginPath(); g.arc(x, y, .8 + rnd() * 1.4, 0, TAU); g.fill(); }
      g.restore(); path(P); g.closePath(); g.lineWidth = 1; g.strokeStyle = '#2a4a20'; g.stroke();
    }
    const peak = (x, y, w, h) => { g.beginPath(); g.moveTo(x - w, y); g.lineTo(x, y - h); g.lineTo(x + w, y); g.closePath(); g.fillStyle = '#a89470'; g.fill(); g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + w, y); g.lineTo(x + w * .2, y); g.closePath(); g.fillStyle = '#6a5640'; g.fill(); };
    for (const m of ranges) for (let i = 0; i < m.p.length - 1; i++) { const [ax, ay] = m.p[i], [bx, by] = m.p[i + 1], L = Math.hypot(bx - ax, by - ay); for (let d = 0; d < L; d += 5) { const t = d / L; peak(ax + (bx - ax) * t + (rnd() - .5) * m.w * .9, ay + (by - ay) * t + (rnd() - .5) * m.w * .9, 2.5 + m.h * .8, 3 + m.h * 1.6); } }
    for (const [x, y] of BEL.thango) { g.fillStyle = '#2a2224'; peak(x, y + 8, 12, 26); }
  }
  // rivers, lakes, and the fire running down from Thangorodrim (over whichever ground)
  g.lineCap = g.lineJoin = 'round';
  if (!BEL_IMG || guide) {
    for (const R of BEL.rivers) if (boardLook) belRiver(g, R); else { path(R); g.lineWidth = 1.6; g.strokeStyle = '#3a6ab8'; g.stroke(); }
    for (const [x, y, r] of BEL.lakes) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = boardLook ? '#2a5a90' : '#3a6ab8'; g.fill(); g.lineWidth = 1; g.strokeStyle = boardLook ? '#8ac0d8' : '#24467e'; g.stroke(); }
    for (const R of BEL.lava) { path(R); g.lineWidth = 2.4; g.strokeStyle = '#f0a020'; g.stroke(); g.lineWidth = .8; g.strokeStyle = '#ffe070'; g.stroke(); }
    if (!dio) for (const R of BEL.borders) { path(R); g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.3)'; g.stroke(); g.lineWidth = 2.4; g.strokeStyle = 'rgba(6,6,4,.9)'; g.stroke(); }   // (the land's borders, thick and black as the board's)
    // the names: dark lettering, as the board's own region names are
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const [t, x, y, sz, rot] of BEL.names) { if (BELG.luin && t === 'ERED LUIN') continue; g.save(); g.translate(x, y); g.rotate(rot); g.font = `bold ${boardLook ? sz * 1.2 : sz}px Georgia, 'Times New Roman', serif`; const sp = t.split('').join(sz > 16 ? String.fromCharCode(8202, 8202) : String.fromCharCode(8202));
      if (dio) { g.lineWidth = 3; g.strokeStyle = 'rgba(20,34,12,.75)'; g.strokeText(sp, 0, 0); g.fillStyle = '#fff6d8'; g.fillText(sp, 0, 0); g.restore(); continue; }   /* (on the diorama's green: pale letters edged dark) */
      if (!boardLook) { g.lineWidth = 3; g.strokeStyle = 'rgba(240,232,180,.7)'; g.strokeText(sp, 0, 0); } g.fillStyle = boardLook ? 'rgba(6,7,4,.9)' : '#20301a'; g.fillText(sp, 0, 0); g.restore(); }   // (on the board: plain black letters, as its own names are)
    for (const [t, x, y] of BEL.places) { g.beginPath(); if (!BEL_STOPS.some(q => q[1] === t.toUpperCase())) g.arc(x, y, 1.6, 0, TAU);   /* (the great places have their gold discs) */ g.fillStyle = boardLook ? 'rgba(6,7,4,.9)' : '#20301a'; g.fill(); g.font = `italic bold ${boardLook ? 9 : 7}px Georgia, serif`; if (!boardLook) { g.lineWidth = 2; g.strokeStyle = 'rgba(240,232,180,.7)'; g.strokeText(t, x, y + 7); } g.fillStyle = boardLook ? 'rgba(6,7,4,.88)' : '#20301a'; g.fillText(t, x, y + 7); }
  }
  // ?belguide=1: the frame as it is, on screen, to repaint (see BEL_IMG), with Middle-earth's land shaded where it covers Beleriand
  if (guide) { const id = g.getImageData(0, 0, c.width, c.height), D = id.data; for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) { const px = PX0 + i / K, py = PY0 + j / K, x = BELG.x0 + (px - BEL.luin) * s, z = BELG.z0 + (py - 370) * s, o = (j * c.width + i) * 4; if (meLand(x, z)) { D[o] = D[o] * .4 + 60; D[o + 1] = D[o + 1] * .4 + 60; D[o + 2] = D[o + 2] * .4 + 60; D[o + 3] = 255; } else if (D[o + 3] < 128) { D[o] = 30; D[o + 1] = 60; D[o + 2] = 120; D[o + 3] = 255; } } g.putImageData(id, 0, 0);
    c.style.cssText = 'position:fixed;left:0;top:0;z-index:99;width:' + c.width + 'px;height:' + c.height + 'px'; document.body.appendChild(c); return; }
  // only where Middle-earth has sea: where its own land is, it shows through
  { const id = g.getImageData(0, 0, c.width, c.height), D = id.data;
    for (let j = 0; j < c.height; j += 2) for (let i = 0; i < c.width; i += 2) { const px = PX0 + i / K, py = PY0 + j / K, x = BELG.x0 + (px - BEL.luin) * s, z = BELG.z0 + (py - 370) * s; const ml = meLand(x, z), cov = ml && belCovers(x, z), al = !ml ? 1 : !cov ? 0 : clamp((BEL.luin + 95 - px) / 28, 0, 1); if (al < 1) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const o = ((j + b) * c.width + i + a) * 4 + 3; D[o] = D[o] * al; } }   // (over the board's own land it fades out towards its east edge: no seam)
    g.putImageData(id, 0, 0); }
  const tex = new THREE.CanvasTexture(c); tex.encoding = dio ? THREE.LinearEncoding : THREE.sRGBEncoding; tex.anisotropy = Math.min(8, MAX_ANI);   // (the diorama's colours are taken as they are, as its own vertex colours are)
  // the ground, raised into its mountains
  BELG.ranges = ranges;
  const wx0 = BELG.x0 + (PX0 - BEL.luin) * s, wz0 = BELG.z0 + (PY0 - 370) * s, W = PW * s, H = PH * s, geo = new THREE.PlaneGeometry(W, H, 210, 165); geo.rotateX(-Math.PI / 2); geo.translate(wx0 + W / 2, 0, wz0 + H / 2);
  const P_ = geo.attributes.position; for (let i = 0; i < P_.count; i++) P_.setY(i, belH(P_.getX(i), P_.getZ(i))); geo.computeVertexNormals();
  const land = new THREE.Mesh(geo, dio ? ps1(new THREE.MeshPhongMaterial({ map: tex, alphaTest: .02, transparent: true, side: THREE.DoubleSide, flatShading: true, shininess: 0, specular: 0, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }))   /* (faceted as the diorama is, and drawn over its shore where they meet) */
    : new THREE.MeshLambertMaterial({ map: tex, alphaTest: .02, transparent: true, side: THREE.DoubleSide, color: boardLook || BEL_IMG ? 0xffffff : 0xd4ccb4 })); BELG.g.add(land);
  // (on the parchment, and the diorama's green, the woods' trees: on the diorama, its own cone trees, as thick as its own woods)
  const trees = [], m4 = new THREE.Matrix4();
  if (!boardLook && !BEL_IMG) for (const P of BEL.woods) { const xs = P.map(p => p[0]), ys = P.map(p => p[1]), n = dio ? Math.min(900, (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys)) * s * s * .45) : 70; for (let i = 0; i < n; i++) { const px = lerp(Math.min(...xs), Math.max(...xs), rnd()), py = lerp(Math.min(...ys), Math.max(...ys), rnd()); if (!polyIn(px, py, P)) continue; const x = BELG.x0 + (px - BEL.luin) * s, z = BELG.z0 + (py - 370) * s; if (!belLand(x, z) || dio && belM(px, py) > .3) continue; const k = dio ? .7 + rnd() * .6 : (.5 + rnd() * .5) * s / .09; trees.push(m4.clone().makeScale(k, k, k).setPosition(x, belH(x, z) + (dio ? .8 : .55) * k, z)); } }
  if (trees.length) { const im = new THREE.InstancedMesh(dio ? new THREE.ConeGeometry(.6, 1.7, 6) : new THREE.ConeGeometry(.45, 1.3, 6), lam(0x2e6a2c), trees.length); trees.forEach((m, i) => im.setMatrixAt(i, m)); BELG.g.add(im); }
  for (const [px, py] of BEL.thango) { const x = BELG.x0 + (px - BEL.luin) * s, z = BELG.z0 + (py - 370) * s, gl = glowSprite(0xff6a10, 4 * s / .09, .7); gl.position.set(x, belH(x, z) + .6, z); BELG.g.add(gl); }
  // the sea's names, out on the water
  for (const [t, px, py, rot] of BEL.sea) { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 64; const q = cv.getContext('2d'); q.font = `italic bold ${t.length > 14 ? 40 : 32}px Georgia, serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = 'rgba(200,220,255,.75)'; q.fillText(t, 256, 32);
    const tx = new THREE.CanvasTexture(cv), pl = new THREE.Mesh(new THREE.PlaneGeometry(cv.width / 512 * 260 * s, 32 * s), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); pl.rotation.set(-Math.PI / 2, 0, rot); pl.position.set(BELG.x0 + (px - BEL.luin) * s, BELG.sea + .05, BELG.z0 + (py - 370) * s); BELG.g.add(pl); }
  belStops(); mapScene.add(BELG.g);
  const tq = BOARD && (new URLSearchParams(location.search).get('tok') || MAP_START), tn = tq && NODES.find(n => n.bel && n.loc === tq); if (tn) {   // (only once the board's in: the first build is before the map's camera)
    tok.p.set(tn.x, 0, tn.z + 2); mc.snap = true; }   // (Gandalf starts by MAP_START; ?tok=gondolin puts him elsewhere, for testing)
}
const groundY = (x, z) => BELG && belLand(x, z) ? belH(x, z) : BOARD ? boardY(x, z) : Math.max(landH(x, z), .12);

// --- land: one low-poly sheet, coloured by region and height ---
{
  const geo = new THREE.PlaneGeometry(180, 120, 180, 120); geo.rotateX(-Math.PI / 2); geo.translate(5, 0, -3);
  const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), h = landH(x, z), j = hsh(x, z, 9) * .08 - .04;
    pos.setY(i, h);
    const wob = Math.sin(x * .4 + z * .7) * 1.6 + Math.sin(z * .23 - x * .5) * 1.2;
    const mordor = x > 48.5 + wob * .5 && z < 32 && coastAt(x, z) > 0, rohan = x > -2 + wob && x < 31 + wob && z > 1 + wob && z < 20.5 + wob * .5, mirk = x > 12 + wob && x < 36 + wob && z < -20 + wob;
    if (h < .1) c.setHex(0xc8b888);
    else if (mordor) c.setHex(h > 2.2 ? 0x2c2422 : 0x4a3530);
    else if (h > 6) c.setHex(0xf2f2fa);
    else if (h > 2.6) c.setHex(0x7e786c);
    else if (h < .35) c.setHex(0xd8c890);
    else if (rohan) c.setHex(0xb8aa52);
    else if (mirk) c.setHex(0x3e6030);
    else c.setHex(0x5f9440);
    if (mordor && Math.hypot(x - DOOM[0], z - DOOM[1]) < 1.6) c.setHex(0xff6a10);
    col[i * 3] = clamp(c.r + j, 0, 1); col[i * 3 + 1] = clamp(c.g + j, 0, 1); col[i * 3 + 2] = clamp(c.b + j, 0, 1);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  mapScene.add(new THREE.Mesh(geo, ps1(new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, shininess: 0, specular: 0 }))));
  TX.sea = worldTex(mkTex(64, 64, g => {
    g.fillStyle = '#2f6aa8'; g.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 46; i++) { const x = sr() * 64 | 0, y = sr() * 64 | 0, w = 4 + sr() * 8 | 0; g.fillStyle = sr() < .6 ? '#4a88c4' : '#a4d0f0'; g.fillRect(x, y, w, 1); if (x + w > 64) g.fillRect(x - 64, y, w, 1); }
  }));
  TX.sea.repeat.set(60, 60);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), ps1(new THREE.MeshBasicMaterial({ map: TX.sea })));
  sea.rotation.x = -Math.PI / 2; mapScene.add(sea);
}

// --- forests ---
{
  const spots = { g: [], o: [] };
  const woods = [[-60, -40, -16, 2, 60, 'g'], [-30, -24, -36, -20, 18, 'g'], [-3, 6, -17, -8, 26, 'o'], [-6, 4, 3, 14, 40, 'g'], [12, 36, -50, -20, 150, 'g'], [44, 49, 0, 32, 22, 'g'], [16, 30, 15, 20, 14, 'g']];
  for (const [x0, x1, z0, z1, n, k] of woods) for (let i = 0; i < n; i++) {
    const x = rand(x0, x1), z = rand(z0, z1), h = landH(x, z);
    if (h < .4 || h > 2.4 || coastAt(x, z) < 1) continue;
    spots[k].push([x, h, z, rand(.7, 1.3)]);
  }
  const m4 = new THREE.Matrix4();
  for (const [k, colr] of [['g', 0x2e6a2c], ['o', 0xd8a830]]) {
    const im = new THREE.InstancedMesh(new THREE.ConeGeometry(.6, 1.7, 6), lam(colr), spots[k].length);
    spots[k].forEach(([x, y, z, s], i) => im.setMatrixAt(i, m4.makeScale(s, s, s).setPosition(x, y + .8 * s, z)));
    mapScene.add(im);
  }
}

// --- places ---
const mapFx = { fires: [], eye: null, doom: null, clouds: [], ring: null };
function mbox(w, h, d, colr, x, y, z, p, o) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lam(colr, o)); m.position.set(x, y, z); p.add(m); return m; }
function mcyl(rt, rb, h, seg, colr, x, y, z, p, o) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), lam(colr, o)); m.position.set(x, y, z); p.add(m); return m; }
function mcone(r, h, seg, colr, x, y, z, p) { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), lam(colr)); m.position.set(x, y, z); p.add(m); return m; }
function mfire(x, y, z, s, p) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.fire, color: 0xffc080, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); sp.position.set(x, y + s * .35, z); sp.scale.setScalar(s); p.add(sp); mapFx.fires.push({ sp, s, ph: rand(0, 6) }); }
function site(x, z, y) { const g = new THREE.Group(); g.position.set(x, y === undefined ? landH(x, z) : y, z); mapScene.add(g); return g; }
// the Shire: round green hills with bright round doors, and the party tree
{
  const g = site(-50, -8);
  [[-3, 1, 1.9], [1.5, 2, 1.6], [3.6, -1.5, 1.5], [-1, -3, 2.1], [-4.5, -2.5, 1.3]].forEach(([x, z, r], i) => {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 5, 0, TAU, 0, Math.PI / 2), lam(0x6aa444)); hill.position.set(x, -.05, z); g.add(hill);
    const door = new THREE.Mesh(new THREE.CircleGeometry(.32, 10), lam([0xf0c030, 0x3a8a3a, 0xc83a2a][i % 3])); const dy = .4; door.position.set(x, dy, z + Math.sqrt(r * r - dy * dy) - .02); g.add(door);
  });
  mcyl(.22, .3, 1.6, 6, 0x6a4420, 0, .8, -.5, g); const crown = new THREE.Mesh(new THREE.SphereGeometry(1.5, 7, 5), lam(0x3e8a2a)); crown.position.set(0, 2.3, -.5); g.add(crown);
}
// Rivendell: pale houses in a cliff-sided valley with falling water
{
  const g = site(-20, -29);
  mbox(10, 6, 2, 0x8a8478, 0, 2.2, -3.2, g); mbox(2, 4.5, 6, 0x8a8478, -4.6, 1.6, -.5, g); mbox(2, 4.5, 6, 0x8a8478, 4.6, 1.6, -.5, g);
  for (const x of [-2.2, 1.6]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(.9, 5), bas(0xdff4ff, { op: .85 })); f.position.set(x, 2.5, -2.15); g.add(f); }
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1.4, 12), bas(0x5aa8e0)); pool.rotation.x = -Math.PI / 2; pool.position.set(0, .03, -1.4); g.add(pool);
  [[-2.4, .4], [0, 1.2], [2.4, .2], [-.8, 2.4], [1.6, 2.2]].forEach(([x, z]) => { mbox(.9, .7, .8, 0xece4cc, x, .35, z, g); const r = mcone(.75, .7, 4, 0x6a8a5a, x, 1.05, z, g); r.rotation.y = Math.PI / 4; });
  [[-3.2, 2.6], [3.4, 1.8]].forEach(([x, z]) => { const t = new THREE.Mesh(new THREE.SphereGeometry(.6, 6, 4), lam(0xd89030)); t.position.set(x, .8, z); g.add(t); });
}
// Moria: the great doors in the mountainside, traced in silver
{
  const g = site(-12.5, -7); g.rotation.y = -.7;
  mbox(4.2, 4.4, 1, 0x6e6a62, 0, 1.4, 0, g);
  mbox(1.6, 2.4, .2, 0x0a0a10, 0, 1.2, .45, g); mcyl(.8, .8, .2, 12, 0x0a0a10, 0, 2.4, .45, g).rotation.x = Math.PI / 2;
  for (const x of [-1.1, 1.1]) mbox(.24, 2.6, .3, 0xd0e4ff, x, 1.3, .5, g, { emissive: 0x6080c0 });
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.1, .1, 4, 12, Math.PI), lam(0xd0e4ff, { emissive: 0x6080c0 })); arch.position.set(0, 2.5, .52); g.add(arch);
  mbox(2.6, .16, 1.4, 0x8a8478, 0, .02, 1, g);
}
// Edoras: the golden hall on its green hill
{
  const g = site(10, 12);
  mcyl(1.3, 2.8, 1.4, 10, 0x7a9a40, 0, .7, 0, g);
  mbox(1.6, .75, .9, 0x8a5428, 0, 1.75, 0, g);
  const roof = mcyl(.6, .6, 1.9, 3, 0xe8b830, 0, 2.3, 0, g); roof.rotation.z = Math.PI / 2; roof.rotation.y = 0; roof.scale.set(1, 1, .9);
  mcyl(.04, .04, 1.6, 4, 0x4a3018, 1.1, 2.1, .6, g); mbox(.6, .35, .04, 0x2a7a2a, 1.4, 2.7, .6, g);
  for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; mbox(.12, .5, .12, 0x6a4420, Math.cos(a) * 2.4, .55, Math.sin(a) * 2.4, g); }
}
// Minas Tirith: seven white tiers against the mountain, the prow of rock and the Tower of Ecthelion, all under siege
const MT = new V3(37, 1, 21);
{
  const g = site(MT.x, MT.z, MT.y); mapFx.mt = g;
  const mt = mcone(5.5, 9, 7, 0x8a8478, -5.5, 4.5, -1.5, g); mcone(1.7, 2.6, 7, 0xf2f2fa, -5.5, 7.8, -1.5, g); mt.rotation.y = .3;
  const houses = [], m4 = new THREE.Matrix4();
  for (let i = 0; i < 7; i++) {
    const r = 3.6 - i * .45, top = (i + 1) * .6;
    mcyl(r, r * 1.03, top, 32, 0xeceaf2, 0, top / 2, 0, g);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(r + .02, r + .02, .1, 32, 1, true), lam(0x8a8698)); rim.position.y = top - .06; g.add(rim);
    if (i < 6) for (let k = 0, n = 14 * (6 - i) + 6; k < n; k++) { const a = rand(0, TAU), rr = rand(r - .4, r - .55) - .05, s = rand(.8, 1.4); houses.push(m4.clone().makeScale(1, s, 1).setPosition(Math.cos(a) * rr, top + .1 * s, Math.sin(a) * rr)); }
  }
  const hm = new THREE.InstancedMesh(new THREE.BoxGeometry(.22, .2, .22), lam(0xd4d0dc), houses.length); houses.forEach((m, i) => hm.setMatrixAt(i, m)); g.add(hm);
  mbox(3.4, 3.6, .35, 0xf4f2f8, 1.8, 1.8, 0, g);
  mbox(.12, .45, .6, 0x1a1a22, 3.6, .25, 0, g);
  mcyl(.18, .24, 3.2, 8, 0xf4f2f8, 0, 4.2 + 1.6, 0, g); mcone(.24, .6, 8, 0xc8ccdc, 0, 7.7, 0, g);
  const tip = glowSprite(0xdfe8ff, 1.2, .8); tip.position.set(0, 8.1, 0); g.add(tip);
  [[4.5, -2], [5, 1.5], [3.8, 3.2], [6, -.5], [4.2, -3.6], [6.5, 2.6], [2.6, 1.2], [1.4, -2.6]].forEach(([x, z], i) => mfire(x, i > 5 ? (i - 4) * .6 : .05, z, i > 5 ? .9 : 1.3, g));
  const army = []; for (let i = 0; i < 320; i++) { const x = rand(39.5, 46), z = rand(7, 17.5); if (Math.hypot(x - MT.x, z - MT.z) < 4.6) continue; army.push(x, landH(x, z) + .12, z); }
  const ag = new THREE.BufferGeometry(); ag.setAttribute('position', new THREE.Float32BufferAttribute(army, 3));
  mapScene.add(new THREE.Points(ag, new THREE.PointsMaterial({ color: 0x2a0806, size: 2, sizeAttenuation: false })));
}
// Mordor: the Dark Tower and its Eye, and the fire of the Mountain
{
  const g = site(66, -6);
  let y = 0; for (const [rt, rb, h] of [[2.2, 2.8, 1.6], [1.4, 1.9, 4.2], [.95, 1.3, 3.2], [.65, .85, 2]]) { mcyl(rt, rb, h, 6, 0x1c1618, 0, y + h / 2, 0, g); y += h; }
  for (const s of [-1, 1]) { const h = mcone(.28, 2.4, 5, 0x1c1618, s * .45, y + 1, 0, g); h.rotation.z = -s * .25; }
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; mcone(.18, 1.2, 4, 0x1c1618, Math.cos(a) * 1.5, 5.6, Math.sin(a) * 1.5, g); }
  const eg = glowSprite(0xff3a08, 7, .7); eg.position.set(0, y + 1.3, 0); g.add(eg);
  mapFx.eye = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.eye, transparent: true, depthWrite: false, fog: false })); mapFx.eye.position.set(0, y + 1.3, 0); mapFx.eye.scale.set(1.6, 2.2, 1); g.add(mapFx.eye);
  mapFx.doom = glowSprite(0xff5010, 7, .9); mapFx.doom.position.set(DOOM[0], landH(DOOM[0], DOOM[1]) + 1.2, DOOM[1]); mapScene.add(mapFx.doom);
  const dl = new THREE.PointLight(0xff4a10, 1.4, 26); dl.position.set(DOOM[0], 9, DOOM[1]); mapScene.add(dl);
}
for (let i = 0; i < 12; i++) {
  const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, color: 0xffffff, transparent: true, opacity: .4, depthWrite: false }));
  c.scale.set(rand(14, 22), rand(4, 6), 1); c.position.set(rand(-80, 90), rand(13, 17), rand(-55, 40)); mapScene.add(c); mapFx.clouds.push(c);
}

// --- the road: stepping stones from the Shire to Mordor, with a marker at every stop ---
// loc ties each stop to its levels in LEVELS; Minas Tirith opens its own three-level menu instead
const NODES = [
  { name: 'THE SHIRE', x: -50, z: -2.5, open: true, loc: 'shire', sub: 'OPEN COUNTRY · DEFEAT THE NINE NAZGÛL' },
  { name: 'RIVENDELL', x: -20, z: -23.5, open: true, loc: 'riv', sub: 'MOONLIT PEAKS · FIND THE FELLOWSHIP' },
  { name: 'MORIA', x: -14.5, z: -3.5, open: true, loc: 'moria', sub: "THE WATCHER · THE MINES · BALIN'S CHAMBER · THE BRIDGE · THE FALL" },
  { name: 'THE COLOSSEUM', x: 10, z: 16.8, open: true, loc: 'rohan', sub: 'CHOOSE YOUR TRIAL · 5 TRIALS' },
  { name: 'MINAS TIRITH', x: 42.2, z: 21, open: true, loc: 'mt', sub: 'THE SIEGE OF GONDOR · 3 LEVELS' },
  { name: 'CIRITH UNGOL', x: 50.5, z: 10, open: true, loc: 'ungol', sub: "THE PASS · THE STAIRS · 2 LEVELS" },
  { name: 'MORDOR', x: 57, z: -3, open: true, loc: 'mordor', sub: 'ACROSS GORGOROTH · AVOID THE EYE' },
  { name: 'MOUNT DOOM', x: 62.5, z: 11.5, open: true, loc: 'doom', sub: 'THE WAY UP · THE ESCAPE · 2 LEVELS' },
  { name: 'WEATHERTOP', x: -34, z: -14, open: true, loc: 'weather', sub: 'DUEL THE WITCH-KING' },   // added last: the road and Minas Tirith go by position in this list
  { name: 'MIRKWOOD', x: 8, z: -24, open: true, loc: 'mirk', sub: 'THE DARK FOREST · SLAY THE SPIDERS' },
  { name: 'ISENGARD', x: -18, z: 9, open: true, loc: 'isen', sub: 'UP THE TOWER OF ORTHANC · SARUMAN BOSS' },
  { name: "HELM'S DEEP", x: -14.6, z: 15.8, open: true, loc: 'helm', sub: 'DOWN THE RAMP · BALROG BOSS' },
  { name: 'EREBOR', x: 24, z: -34, open: true, loc: 'erebor', sub: 'THE LONELY MOUNTAIN · SMAUG · 2 LEVELS' },
  { name: 'OSGILIATH', x: 47.5, z: 19.5, open: true, loc: 'osgil', sub: 'THE RUINED CITY · SHOOT DOWN THE NINE' },
  { name: 'BREE', x: -40, z: -6.5, open: true, loc: 'bree', sub: 'A MAZE OF LANES BY NIGHT · AVOID THE NINE' },
];
const ROAD = (() => {
  const way = [NODES[0], [-40, -6], [-30, -17], NODES[1], [-18.5, -13], NODES[2], [-5, 3], [1, 11], NODES[3], [21, 17], [31, 14.5], [40, 15.5], NODES[4], [46, 14.5], NODES[5], [54, 3], NODES[6], [62, 0], [65, 6], NODES[7]];
  const curve = new THREE.CatmullRomCurve3(way.map(w => w.x !== undefined ? new V3(w.x, 0, w.z) : new V3(w[0], 0, w[1])), false, 'centripetal');
  const N = 1600, pts = curve.getSpacedPoints(N), len = curve.getLength();
  pts.forEach(p => p.y = groundY(p.x, p.z));
  const at = NODES.map(n => { let b = 0, bd = 1e9; pts.forEach((p, i) => { const d = Math.hypot(p.x - n.x, p.z - n.z); if (d < bd) { bd = d; b = i; } }); return b; });
  return { pts, N, len, at };
})();
{
  const step = Math.round(1.6 * ROAD.N / ROAD.len), stones = [];
  for (let i = 0; i <= ROAD.N; i += step) { const p = ROAD.pts[i]; if (NODES.some(n => Math.hypot(p.x - n.x, p.z - n.z) < 1.5)) continue; stones.push(p); }
  const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(.32, .38, .14, 8), lam(0xf2dca0, { emissive: 0x3a2a08 }), stones.length), m4 = new THREE.Matrix4();
  stones.forEach((p, i) => im.setMatrixAt(i, m4.makeTranslation(p.x, p.y + .04, p.z))); mapScene.add(im);
  TX.lock = mkTex(32, 32, g => {
    g.beginPath(); g.arc(16, 14, 7, Math.PI, 0); g.strokeStyle = '#1a0800'; g.lineWidth = 7; g.stroke(); g.strokeStyle = '#c8ccd8'; g.lineWidth = 3.5; g.stroke();
    g.fillStyle = '#1a0800'; g.fillRect(6, 13, 20, 17); g.fillStyle = '#e8b830'; g.fillRect(8, 15, 16, 13); g.fillStyle = '#1a0800'; g.fillRect(15, 18, 3, 6);
  }, false);
  for (const n of NODES) {
    const y = groundY(n.x, n.z);
    mcyl(1, 1.15, .3, 16, n.open ? 0xffc21a : 0x8a3a2a, n.x, y + .08, n.z, mapScene, { emissive: n.open ? 0x6a4000 : 0x200800 });
    if (!n.open) { n.lock = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.lock, transparent: true, depthWrite: false })); n.lock.position.set(n.x, y + 2.1, n.z); n.lock.scale.setScalar(1.3); mapScene.add(n.lock); }
  }
  mapFx.ring = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.55, 24), bas(0xffe070, { add: true, side: THREE.DoubleSide })); mapFx.ring.rotation.x = -Math.PI / 2; mapScene.add(mapFx.ring);
}

// --- Gandalf's map token ---
const tok = { g: new THREE.Group(), p: new V3(NODES[4].x, 0, NODES[4].z + 2), dest: null, near: -1, face: 0, hop: 0 };
{
  const g = tok.g, b = new THREE.Group(); g.add(b); tok.body = b;
  mcone(.55, 1.5, 8, 0xf4f4fa, 0, .75, 0, b);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.3, 8, 6), lam(0xf0c8a0)); head.position.y = 1.62; b.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(.33, 8, 6, 0, TAU, 0, Math.PI * .55), lam(0xffffff)); hair.position.set(0, 1.66, -.03); b.add(hair);
  const beard = mcone(.22, .6, 6, 0xffffff, 0, 1.3, .2, b); beard.rotation.x = Math.PI + .3;
  mcyl(.04, .04, 2, 5, 0xe8e8f0, .45, 1, .1, b);
  const gl = glowSprite(0xcfe0ff, 1, .9); gl.position.set(.45, 2.05, .1); b.add(gl);
  const sh = new THREE.Mesh(new THREE.CircleGeometry(.6, 12), bas(0x000000, { op: .35 })); sh.rotation.x = -Math.PI / 2; sh.position.y = .03; g.add(sh);
  g.scale.setScalar(1.35); mapScene.add(g);
}

// --- map state, controls and camera ---
const mc = { zoom: 0, zt: 0, p: new V3(), l: new V3(), snap: true };
const mapUI = document.getElementById('mapUI'), signEl = document.getElementById('sign');
let signShown = null, mapUIOn = null;
// Gandalf walks freely over Middle-earth: keys, stick or gamepad, or tap/hold where he should go.
// Walk up to a place and its sign comes up; Enter (or the ENTER button, or tapping the place) goes in.
const NEAR_R = 2.4;
function nodeNear() { let best = -1, bd = NEAR_R; NODES.forEach((n, i) => { const d = Math.hypot(tok.p.x - n.x, tok.p.z - n.z); if (d < bd) { bd = d; best = i; } }); return best; }
const onLand = (x, z) => (BOARD ? boardLand(x, z) : coastAt(x, z) > .8) || belLand(x, z);   // (Beleriand too)
// where Gandalf may walk on the map: the land, and the ford of stepping stones out over the sea from the Mouths of Sirion to Balar (BEL_FORD, in Beleriand's own measure)
const mapPass = (x, z) => { if (onLand(x, z)) return true; if (!BELG) return false; const [px, py] = belAt(x, z); for (let i = 0; i + 1 < BEL_FORD.length; i++) { const [ax, ay] = BEL_FORD[i], [bx, by] = BEL_FORD[i + 1], dx = bx - ax, dy = by - ay, t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1); if (Math.hypot(px - ax - dx * t, py - ay - dy * t) < 6) return true; } return false; };
// a place with several levels opens its own menu to choose from (Moria; Minas Tirith flies down into the city instead)
const CHAP_DESC = { ungol: ['The pass: run from Shelob', 'The stairs: the long climb up the cliff'], helm: ['Down through the Hornburg to the Balrog', 'The Deeping Wall blows: hold the breach'], erebor: ['The ramparts: sword for the orcs, bow and sight (U) for Smaug on the wing', 'The treasure hall: Smaug in his hoard'], doom: ['The way up through the fire to the Crack', 'Fly out of the burning Mountain on Thorondor'], riv: ['Find the Fellowship on the moonlit peaks', 'Race the Nine to the Ford of Bruinen'], moria: ['Before the Doors of Durin: the Watcher in the Water', 'The dwarf-halls, to the doors of the bridge', 'Goblins and a cave troll at the tomb of Balin', 'Through the great halls of Dwarrowdelf to the Bridge and the Balrog', 'Fall with the Balrog into the deep'] };
let CHAP = null;
function openChap(loc) {
  const ls = LEVELS.map((L, i) => [L, i]).filter(([L]) => L.loc === loc); CHAP = { loc, ls: ls.map(([, i]) => i), sel: 0 }; tok.dest = null;
  document.getElementById('chapName').textContent = (NODES.find(n => n.loc === loc) || {}).name || '';
  document.getElementById('chapMenu').classList.toggle('long', ls.length > 6); document.getElementById('chapMenu').scrollTop = 0;
  document.getElementById('chapMenu').innerHTML = ls.map(([L], k) => `<div class="mi${k ? '' : ' on'}" data-c="${k}"><b>${k + 1}</b><span>${L.name}</span><i>${(CHAP_DESC[loc] || [])[k] || L.sub}</i></div>`).join('');
  showScreen('sChap');
}
function chapSel(k) { CHAP.sel = (k + CHAP.ls.length) % CHAP.ls.length; document.querySelectorAll('#chapMenu .mi').forEach((m, i) => m.classList.toggle('on', i === CHAP.sel)); const on = document.querySelector('#chapMenu .mi.on'); if (on) on.scrollIntoView({ block: 'nearest' }); }
function chapKey(code) {
  if (code === 'Escape' || code === 'Backspace' || code === 'KeyB') { CHAP = null; showScreen(null); S.click(); return; }
  const cols = document.getElementById('chapMenu').classList.contains('long') ? 2 : 1;   // (in two columns: up and down a row, left and right along it)
  if (code === 'ArrowUp' || code === 'KeyW') chapSel(CHAP.sel - cols); else if (code === 'ArrowDown' || code === 'KeyS') chapSel(CHAP.sel + cols);
  else if (cols > 1 && (code === 'ArrowLeft' || code === 'KeyA')) chapSel(CHAP.sel - 1); else if (cols > 1 && (code === 'ArrowRight' || code === 'KeyD')) chapSel(CHAP.sel + 1);
  else if (/^(Digit|Numpad)[1-9]$/.test(code) && +code.slice(-1) <= CHAP.ls.length) { chapSel(+code.slice(-1) - 1); chapKey('Enter'); }
  else if (code === 'Enter' || code === 'Space') { const li = CHAP.ls[CHAP.sel]; if (LEVELS[li].cup !== undefined) { openSeeds(li); return; } CHAP = null; showScreen(null); startGame(li); }
}
// a Kingdom Hearts cup's seeds, to start from any of them: arrows (or the mouse) to choose, Enter to fight, Esc back to the cups. A seed shows its team and
// all its KH1 foes; those Kingdom Hearts II doesn't have are struck through, and a seed with none of its foes in KH2 can't be chosen
let SEEDS = null;
function openSeeds(li) {
  const C = KH_CUPS[LEVELS[li].cup]; SEEDS = { li, ci: LEVELS[li].cup, sel: Math.max(0, C.seeds.findIndex(s => s.wave.length)), back: CHAP ? CHAP.loc : 'rohan' }; CHAP = null;
  document.getElementById('chapName').textContent = C.name;
  document.getElementById('chapMenu').innerHTML = `<div class="seeds">` + C.seeds.map((s, k) => `<div class="mi sd${s.wave.length ? '' : ' off'}" data-s="${k}"><b>${s.n}</b><span>${s.team}</span><i>${s.all.map(([e, c]) => CUP_FOES[e] ? `${e} ×${c}` : `<s>${e} ×${c}</s>`).join(' · ')}</i></div>`).join('') + `</div>`;
  showScreen('sChap'); seedSel(SEEDS.sel);
}
function seedSel(k) {
  const C = KH_CUPS[SEEDS.ci], n = C.seeds.length; k = (k + n) % n; SEEDS.sel = k;
  document.querySelectorAll('#chapMenu .sd').forEach((m, i) => m.classList.toggle('on', i === k)); const on = document.querySelector('#chapMenu .sd.on'); if (on) on.scrollIntoView({ block: 'nearest' });
}
function seedKey(code) {
  const C = KH_CUPS[SEEDS.ci], cols = 4;
  if (code === 'Escape' || code === 'Backspace' || code === 'KeyB') { const b = SEEDS.back; SEEDS = null; openChap(b); S.click(); return; }
  if (code === 'ArrowUp' || code === 'KeyW') seedSel(SEEDS.sel - cols); else if (code === 'ArrowDown' || code === 'KeyS') seedSel(SEEDS.sel + cols);
  else if (code === 'ArrowLeft' || code === 'KeyA') seedSel(SEEDS.sel - 1); else if (code === 'ArrowRight' || code === 'KeyD') seedSel(SEEDS.sel + 1);
  else if (code === 'Enter' || code === 'Space') {
    const s = C.seeds[SEEDS.sel]; if (!s.wave.length) { S.click(); return; }
    const from = C.seeds.slice(0, SEEDS.sel).filter(q => q.wave.length).length, L = LEVELS[SEEDS.li]; Object.assign(L, cupLayout(SEEDS.ci, from));
    const li = SEEDS.li; SEEDS = null; showScreen(null); startGame(li);
  }
}
document.getElementById('sChap').addEventListener('click', e => { const sd = e.target.closest('.sd'); if (sd && SEEDS) { seedSel(+sd.dataset.s); seedKey('Enter'); } });
document.getElementById('sChap').addEventListener('mouseover', e => { const mi = e.target.closest('.mi'); if (mi && CHAP) chapSel(+mi.dataset.c); else if (mi && SEEDS && mi.dataset.s) seedSel(+mi.dataset.s); });
function mapSelect() {
  if (tok.near < 0) { S.click(); return; }
  const n = NODES[tok.near];
  if (!n.open) { S.click(); signEl.classList.remove('shake'); void signEl.offsetWidth; signEl.classList.add('shake'); return; }
  if (n.loc !== 'mt' && !LEVELS.some(L => L.loc === n.loc)) { S.click(); signEl.classList.remove('shake'); void signEl.offsetWidth; signEl.classList.add('shake'); return; }   // (a place with no level yet)
  S.dbl();
  if (n.loc === 'mt') enterCity(false); else if (LEVELS.filter(L => L.loc === n.loc).length > 1) openChap(n.loc); else startGame(LEVELS.findIndex(L => L.loc === n.loc));
}
// after a place is finished (or quit), come back out onto the map with Gandalf standing just in front of it
function backToMap(loc) {
  newGame(0); state = 'map'; iris.mode = 'none'; showScreen(null);
  const n = NODES.find(n => n.loc === loc) || NODES[0]; tok.p.set(n.x, 0, n.z + 1.6); for (let r = 0, k = 0; !mapPass(tok.p.x, tok.p.z) && r < 12; k++) { r = .3 + k * .08; const a = k * 2.4; tok.p.set(n.x + Math.cos(a) * r, 0, n.z + Math.sin(a) * r); } tok.dest = null;   // (on dry land by it: Sirion's dot is on the shore)
  mc.zoom = mc.zt = 0; mc.snap = true; signShown = null;
}
function enterCity(instant) {
  state = 'title'; mc.zt = 1; iris.mode = 'none'; tok.dest = null;
  if (instant) { mc.zoom = 1; tok.p.set(NODES[4].x, 0, NODES[4].z + 1.6); mc.snap = true; showScreen('sTitle'); } else showScreen(null);
}
function toMap() { state = 'map'; mc.zt = 0; showScreen(null); S.click(); }
// where on the land a screen point is (null over the sea)
function groundAt(cx, cy) {
  const r = canvas.getBoundingClientRect();
  _a.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1, .5).unproject(mapCam);
  const dir = _a.sub(mapCam.position).normalize(), o = mapCam.position;
  let y = 1, x = 0, z = 0;
  for (let k = 0; k < 4; k++) { const t = (y - o.y) / dir.y; x = o.x + dir.x * t; z = o.z + dir.z * t; y = groundY(x, z); }
  return mapPass(x, z) ? { x, z } : null;
}
function mapClick(cx, cy, held) {
  const r = canvas.getBoundingClientRect(); let best = -1, bd = Math.max(40, r.height * .08);
  if (!held) NODES.forEach((n, i) => {
    _a.set(n.x, groundY(n.x, n.z) + 1, n.z).project(mapCam);
    const d = Math.hypot(r.left + (_a.x * .5 + .5) * r.width - cx, r.top + (-_a.y * .5 + .5) * r.height - cy);
    if (d < bd) { bd = d; best = i; }
  });
  if (best >= 0) { if (best === tok.near) mapSelect(); else { tok.dest = { x: NODES[best].x, z: NODES[best].z + .6 }; S.jump(); } return; }
  const g = groundAt(cx, cy); if (g) { if (!held && !tok.dest) S.jump(); tok.dest = g; }
}
function updateMap(dt) {
  TX.sea.offset.x += dt * .012; TX.sea.offset.y += dt * .005;
  for (const f of mapFx.fires) { const k = 1 + Math.sin(T * 9 + f.ph) * .15; f.sp.scale.set(f.s * k, f.s * (2 - k), 1); }
  for (const c of mapFx.clouds) { c.position.x += dt * .8; if (c.position.x > 100) c.position.x = -170; }
  if (BOARD || MAP_LOADING) mapFx.mt.visible = false;   // (on the War of the Ring board, its own Minas Tirith: the little model city stays hidden)
  mapFx.eye.material.opacity = .85 + Math.sin(T * 3) * .15; mapFx.doom.material.opacity = .7 + Math.sin(T * 2.3) * .2;
  for (const n of NODES) if (n.lock) n.lock.position.y += Math.sin(T * 2.5 + n.x) * .004;
  // Gandalf walks where he's told
  let mx = 0, mz = 0;
  if (state === 'map' && !CHAP) {
    mx = inp.x; mz = -inp.z;
    if (mx || mz) tok.dest = null;
    else if (tok.dest) { mx = tok.dest.x - tok.p.x; mz = tok.dest.z - tok.p.z; if (Math.hypot(mx, mz) < .25) { tok.dest = null; mx = mz = 0; } }
  }
  const ml = Math.hypot(mx, mz), moving = ml > 0;
  if (moving) {
    const sp = 11 * dt * Math.min(1, ml) / ml, nx = tok.p.x + mx * sp, nz = tok.p.z + mz * sp;
    const free = !mapPass(tok.p.x, tok.p.z), ok = (x, z) => free || mapPass(x, z);   // (somehow off the land: walk anywhere until he's back on it)
    if (ok(nx, nz)) tok.p.set(nx, 0, nz);                      // slide along the coast rather than stopping dead
    else if (ok(nx, tok.p.z)) tok.p.x = nx;
    else if (ok(tok.p.x, nz)) tok.p.z = nz;
    else tok.dest = null;
    tok.hop += dt * 10; tok.face = Math.atan2(mx, mz);
  } else tok.hop = 0;
  tok.g.position.set(tok.p.x, groundY(tok.p.x, tok.p.z) + .05, tok.p.z);
  tok.body.position.y = TOK.skin && TOK.skin.obj ? 0 : moving ? Math.abs(Math.sin(tok.hop)) * .4 : Math.sin(T * 2.5) * .03;
  skinPlay(TOK, moving ? 'walk' : 'idle');
  tok.g.rotation.y = damp(tok.g.rotation.y, tok.g.rotation.y + angDiff(tok.g.rotation.y, moving ? tok.face : 0), 12, dt);
  tok.near = nodeNear();
  const sel = NODES[tok.near];
  mapFx.ring.visible = !!sel;
  if (sel) { mapFx.ring.position.set(sel.x, groundY(sel.x, sel.z) + .3, sel.z); mapFx.ring.scale.setScalar(1 + Math.sin(T * 5) * .08); }
  // the sign names the place Gandalf is standing at
  if (signShown !== tok.near) {
    signShown = tok.near;
    document.getElementById('signName').textContent = sel ? sel.name : 'MIDDLE-EARTH';
    document.getElementById('signSub').textContent = sel ? (sel.open ? sel.sub : 'LOCKED · COMING SOON') : MAP_LOADING ? 'LOADING THE MAP…' : 'WALK TO A PLACE TO PLAY IT';
    signEl.classList.toggle('locked', !!sel && !sel.open);
    document.getElementById('mapGo').classList.toggle('off', !sel);
  }
  // camera: high over the road following Gandalf, then down into the city for the level select
  mc.zoom = approach(mc.zoom, mc.zt, dt * 1.1);
  (mapFx.marks || []).forEach((g, i) => g.scale.setScalar(3.2 + Math.sin(T * 3 + i) * .5));
  if (state === 'title' && mc.zoom > .78 && !document.getElementById('sTitle').classList.contains('on')) showScreen('sTitle');
  const e = smooth(mc.zoom), tp = tok.g.position;
  // follow Gandalf from high above
  _b.set(tp.x, 30, tp.z + 27); _c.set(tp.x, 1, tp.z - 4);
  const oa = .95 + Math.sin(T * .15) * .25;
  _d.set(MT.x + Math.sin(oa) * 11, MT.y + 6.5, MT.z + Math.cos(oa) * 11); _g.set(MT.x, MT.y + 3.6, MT.z);
  _b.lerp(_d, e); _b.y += Math.sin(e * Math.PI) * 5; _c.lerp(_g, e);
  if (mc.snap) { mc.p.copy(_b); mc.l.copy(_c); mc.snap = false; }
  const k = 1 - Math.exp(-6 * dt); mc.p.lerp(_b, k); mc.l.lerp(_c, k);
  mapCam.position.copy(mc.p); mapCam.lookAt(mc.l);
  if (MAPSHOT && BOARD) {   // (?mapshot=1: the whole map from straight above, Beleriand and all, for a picture of it)
    const bel = MAPSHOT === 'bel' && BELG, bx = p => BELG.x0 + (p - BEL.luin) * BELG.s, bz = p => BELG.z0 + (p - 370) * BELG.s;
    const x0 = bel ? bx(10) : BOARD.pic ? BOARD.x0 : BELG ? Math.min(BOARD.ex0, BELG.x0 - 590 * BELG.s) : BOARD.ex0, x1 = bel ? bx(920) : BOARD.pic ? BOARD.x0 + (BOARD.W - 1) * BOARD.step : BOARD.ex1, z0 = bel ? bz(BELG.top) : BOARD.pic ? BOARD.z0 : BOARD.ez0, z1 = bel ? bz(665) : BOARD.pic ? BOARD.z0 + (BOARD.H - 1) * BOARD.step : BOARD.ez1, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, f = 12, half = Math.max((x1 - x0) / 2 / mapCam.aspect, (z1 - z0) / 2), h = half / Math.tan(f / 2 * Math.PI / 180);
    mapCam.fov = f; mapCam.near = h * .7; mapCam.far = h * 1.3; mapCam.updateProjectionMatrix(); mapCam.position.set(cx, h, cz + .001); mapCam.up.set(0, 0, -1); mapCam.lookAt(cx, 0, cz); mapScene.fog.near = 1e5; mapScene.fog.far = 1e6; tok.g.visible = false; document.body.classList.add('mapshot');
  }
  const on = state === 'map' && mc.zoom < .25;
  if (on !== mapUIOn) { mapUIOn = on; mapUI.classList.toggle('on', on); }
}

// --- your own War of the Ring board (models/livingmap.glb and livingmap.json, from Battle for Middle-earth II: see
//     models/README.md): it replaces the little diorama, each stop moves onto its region, and Gandalf walks over its hills ---
const STOP_REGION = { shire: 'The_Shire', riv: 'Rhudaur', moria: 'Redhorn_Pass', weather: 'Amon_Sul', rohan: 'Rohan', mt: 'Minas_Tirith', ungol: 'Minas_Morgul', mordor: 'Mordor', doom: 'Mount_Doom', mirk: 'Mirkwood', helm: 'Helms_Deep', isen: 'Isengard', erebor: 'Erebor', osgil: 'Osgiliath' };
// what's hidden (clouds, smoke and BFME's own markers), what's water, and what's the ground itself (its 20 painted tiles)
const BOARD_HIDE = /^(.*(cloud|pick|smok|sunray|flash|marker|brdr|rallyflag|hero)|impassable|lm_coast)/i, BOARD_WATER = /ocean|water|sea\b|wtr/i, BOARD_GROUND = /^LM_\d\d(_\d+)?$/;   // (three.js adds _1 when a part shares its name with the node holding it)
// the tiles' pictures, small, so the map can tell the painted sea (blue) from land where Gandalf may walk
function tilePixels(tex) {
  const img = tex && tex.image; if (!img || !img.width) return null;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.drawImage(img, 0, 0, 256, 256);
  const D = g.getImageData(0, 0, 256, 256).data; return D;
}
const seaBlue = (px, u, v) => { const i = ((clamp(v, 0, .999) * 256 | 0) * 256 + (clamp(u, 0, .999) * 256 | 0)) * 4, r = px[i], g = px[i + 1], b = px[i + 2]; return b > r + 30 && b > g + 8; };
// the board fades into the dark blue of the sea over its last few steps, so its edges (where BFME's model just stops) don't show
const EDGE = { value: new THREE.Vector4(-1e4, 1e4, -1e4, 1e4) }, EDGE_COL = { value: new THREE.Color(0x14295a) };
function edgeFade(sh) {
  sh.uniforms.uEdge = EDGE; sh.uniforms.uEdgeCol = EDGE_COL;
  sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vWP = (modelMatrix * vec4(transformed, 1.)).xyz;');
  sh.fragmentShader = 'varying vec3 vWP; uniform vec4 uEdge; uniform vec3 uEdgeCol;\n' + sh.fragmentShader.replace('#include <fog_fragment>', 'float ed = min(min(vWP.x - uEdge.x, uEdge.y - vWP.x), min(vWP.z - uEdge.z, uEdge.w - vWP.z));\n gl_FragColor.rgb = mix(uEdgeCol, gl_FragColor.rgb, smoothstep(0., 12., ed));\n#include <fog_fragment>');
}
function boardY(x, z) { const B = BOARD, i = clamp((x - B.x0) / B.step, 0, B.W - 1.001), j = clamp((z - B.z0) / B.step, 0, B.H - 1.001), a = i | 0, b = j | 0, u = i - a, v = j - b, h = B.h, W = B.W; return (h[b * W + a] * (1 - u) + h[b * W + a + 1] * u) * (1 - v) + (h[(b + 1) * W + a] * (1 - u) + h[(b + 1) * W + a + 1] * u) * v; }
function boardLand(x, z) { const B = BOARD, i = Math.round((x - B.x0) / B.step), j = Math.round((z - B.z0) / B.step); if (B.ex1 && (x < B.ex0 + 6 || x > B.ex1 - 6 || z < B.ez0 + 6 || z > B.ez1 - 6)) return false; return i >= 0 && j >= 0 && i < B.W && j < B.H && B.land[j * B.W + i] === 1; }
// the little diorama's own pieces, hidden while the board loads and once it's in (the sea can stay while it loads)
let DIORAMA = null, MAP_LOADING = false;
function hideDiorama(on, keepSea) {
  if (!DIORAMA) { const keep = new Set(); for (const o of [tok.g, mapFx.ring, mapFx.mt]) o.traverse(c => keep.add(c)); DIORAMA = []; mapScene.traverse(o => { if ((o.isMesh || o.isSprite || o.isPoints) && !keep.has(o) && o.visible) DIORAMA.push(o); }); }
  for (const o of DIORAMA) o.visible = !on || (keepSea && o.material && o.material.map === TX.sea);
  if (on && !keepSea) for (const o of DIORAMA) if (o.parent) o.parent.remove(o);   // the board is in for good: take them out altogether
}
// your own Gandalf as the map token, walking and standing with his own animations
const TOK = { root: tok.g };
function mapGandalf() { addSkin(TOK, 'gandalf', tok.body, tok.body, [], tok.g); }
function useBoard(gl, regions) {
  hideDiorama(true);
  const obj = gl.scene, pivot = new THREE.Group(); pivot.add(obj); mapScene.add(pivot);
  obj.traverse(o => {
    if (!o.isMesh) return;
    if (BOARD_HIDE.test(o.name)) { o.visible = false; return; }
    const mats = [].concat(o.material);
    // the ground tiles are solid; everything else (the dark haze over impassable mountains, coast mist, lava, the names) stays see-through as BFME made it
    // the ground tiles are solid where there's land and cut away where BFME paints the sea (the water shows through from below);
    // the water is solid underneath; the rest (haze over impassable mountains, coast mist, lava, the names) stays see-through as BFME made it
    for (const m of mats) { m.onBeforeCompile = edgeFade; if (m.map) m.map.encoding = THREE.sRGBEncoding; if (BOARD_GROUND.test(o.name)) { m.transparent = false; m.alphaTest = 0; m.depthWrite = true; } else { m.depthWrite = false; m.alphaTest = .03; o.renderOrder = 1; } }
    // BFME's water sheet needs its own water shader, which doesn't come across (it draws plain white): the tiles paint the sea anyway
    if (BOARD_WATER.test(o.name)) o.material = new THREE.MeshBasicMaterial({ visible: false });
  });
  // which way the board's x and y run in the model: whichever way fits the regions inside the board best
  obj.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(obj);
  const pts = Object.entries(STOP_REGION).map(([loc, r]) => ({ n: NODES.find(n => n.loc === loc), r: regions[r] })).filter(p => p.n && p.r);
  const all = Object.values(regions), opts = [[1, -1, false], [1, 1, false], [-1, -1, false], [-1, 1, false], [1, 1, true], [1, -1, true], [-1, 1, true], [-1, -1, true]];
  const toM = (o, [X, Y]) => { const a = o[2] ? Y : X, b = o[2] ? X : Y; return [a * o[0], b * o[1]]; };   // board units to the model's x and z
  let opt = opts[0], bestIn = -1; for (const o of opts) { const n = all.filter(r => { const [x, z] = toM(o, r); return x > bb.min.x && x < bb.max.x && z > bb.min.z && z < bb.max.z; }).length; if (n > bestIn) { bestIn = n; opt = o; } }
  // fit the board onto the map so the regions land as near the stops as they can (one scale, no turning), then move the stops onto them
  const A = pts.map(p => toM(opt, p.r)), Bp = pts.map(p => [p.n.x, p.n.z]), ma = [0, 1].map(k => A.reduce((s, a) => s + a[k], 0) / A.length), mb = [0, 1].map(k => Bp.reduce((s, b) => s + b[k], 0) / Bp.length);
  let num = 0, den = 0; A.forEach((a, i) => { num += (a[0] - ma[0]) * (Bp[i][0] - mb[0]) + (a[1] - ma[1]) * (Bp[i][1] - mb[1]); den += (a[0] - ma[0]) ** 2 + (a[1] - ma[1]) ** 2; });
  const k = num / den; pivot.scale.setScalar(k); pivot.position.set(mb[0] - k * ma[0], -k * bb.min.y, mb[1] - k * ma[1]);
  for (const p of pts) { const [x, z] = toM(opt, p.r); p.n.x = pivot.position.x + k * x; p.n.z = pivot.position.z + k * z; }
  { const by = l => NODES.find(n => n.loc === l), a = by('shire'), b = by('weather'), n = by('bree'); n.x = lerp(a.x, b.x, .5); n.z = lerp(a.z, b.z, .5); }   // (Bree has no region of its own on the board: halfway along the road from the Shire to Weathertop)
  // the ground: every board triangle laid into a height grid (the highest wins); land is wherever the tile on top isn't painted sea
  pivot.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(pivot), step = .5;
  const W = Math.ceil((box.max.x - box.min.x) / step) + 1, H = Math.ceil((box.max.z - box.min.z) / step) + 1, h = new Float32Array(W * H).fill(-99), wetc = new Uint8Array(W * H);
  let water = [], v = [new V3(), new V3(), new V3()];
  obj.traverse(o => {
    if (!o.isMesh || !o.visible) return; const wet = BOARD_WATER.test(o.name); if (!wet && !BOARD_GROUND.test(o.name)) return;
    const P = o.geometry.attributes.position, I = o.geometry.index, UV = o.geometry.attributes.uv, pix = !wet && UV && tilePixels([].concat(o.material)[0].map), uv = [0, 0, 0];
    for (let t = 0, n = I ? I.count : P.count; t < n; t += 3) {
      for (let q = 0; q < 3; q++) { uv[q] = I ? I.getX(t + q) : t + q; v[q].fromBufferAttribute(P, uv[q]).applyMatrix4(o.matrixWorld); }
      if (wet) { water.push(v[0].y); continue; }
      const [a, b, c] = v, i0 = Math.max(0, Math.floor((Math.min(a.x, b.x, c.x) - box.min.x) / step)), i1 = Math.min(W - 1, Math.ceil((Math.max(a.x, b.x, c.x) - box.min.x) / step));
      const j0 = Math.max(0, Math.floor((Math.min(a.z, b.z, c.z) - box.min.z) / step)), j1 = Math.min(H - 1, Math.ceil((Math.max(a.z, b.z, c.z) - box.min.z) / step));
      const d = (b.z - c.z) * (a.x - c.x) + (c.x - b.x) * (a.z - c.z); if (Math.abs(d) < 1e-9) continue;
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const px = box.min.x + i * step, pz = box.min.z + j * step, w1 = ((b.z - c.z) * (px - c.x) + (c.x - b.x) * (pz - c.z)) / d, w2 = ((c.z - a.z) * (px - c.x) + (a.x - c.x) * (pz - c.z)) / d, w3 = 1 - w1 - w2;
        if (w1 < -.01 || w2 < -.01 || w3 < -.01) continue; const y = w1 * a.y + w2 * b.y + w3 * c.y; if (y <= h[j * W + i]) continue;
        h[j * W + i] = y; wetc[j * W + i] = pix ? +seaBlue(pix, w1 * UV.getX(uv[0]) + w2 * UV.getX(uv[1]) + w3 * UV.getX(uv[2]), w1 * UV.getY(uv[0]) + w2 * UV.getY(uv[1]) + w3 * UV.getY(uv[2])) : 0;
      }
    }
  });
  water.sort((a, b) => a - b); let low = 1e9; for (const y of h) if (y > -99 && y < low) low = y;
  const sea = water.length ? water[water.length >> 1] : low + .2, land = new Uint8Array(W * H);
  // (only where most of the cells round about are sea too, so bluish shadows on the snowy peaks don't dot the land with puddles)
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let n = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) n += wetc[clamp(j + b, 0, H - 1) * W + clamp(i + a, 0, W - 1)]; land[j * W + i] = h[j * W + i] > -99 && n < 6 ? 1 : 0; }
  let ci0 = W, ci1 = 0, cj0 = H, cj1 = 0; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (h[j * W + i] > -99) { ci0 = Math.min(ci0, i); ci1 = Math.max(ci1, i); cj0 = Math.min(cj0, j); cj1 = Math.max(cj1, j); }   // where the tiles are (other pieces reach further)
  for (let i = 0; i < h.length; i++) if (h[i] < sea) h[i] = sea;
  const tiles = new Set(); obj.traverse(o => { if (o.isMesh && BOARD_GROUND.test(o.name)) { const m = [].concat(o.material)[0]; if (m.map && m.map.image) tiles.add(m.map.image); } });
  BOARD = { x0: box.min.x, z0: box.min.z, step, W, H, h, land, k, sea, tiles: [...tiles], ex0: box.min.x + ci0 * step, ex1: box.min.x + ci1 * step, ez0: box.min.z + cj0 * step, ez1: box.min.z + cj1 * step };
  if (new URLSearchParams(location.search).get('mask')) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), id = g.createImageData(W, H); for (let i = 0; i < land.length; i++) { const q = h[i] > -99 ? (land[i] ? 255 : 60) : 0; id.data.set([q, q, wetc[i] ? 255 : q, 255], i * 4); } g.putImageData(id, 0, 0); c.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:99;image-rendering:pixelated'; document.body.appendChild(c); }   // &mask=1 shows where Gandalf may walk
  // a sea the colour of the board's own, right out to the edges and just under the board, so nothing beyond it shows
  const far = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), ps1(new THREE.MeshBasicMaterial({ color: 0x14295a }))); far.rotation.x = -Math.PI / 2; far.position.y = low - .1; mapScene.add(far);
  if (new URLSearchParams(location.search).get('tok')) console.log('stops on land: ' + NODES.map(n => n.loc + (boardLand(n.x, n.z) ? '' : '(NO)')).join(' '));
  EDGE.value.set(BOARD.ex0, BOARD.ex1, BOARD.ez0, BOARD.ez1);
  mapScene.background.setHex(0x14295a); mapScene.fog.color.setHex(0x14295a); mapScene.fog.near = 110; mapScene.fog.far = 230;   // and the far distance fades into it
  // the stop markers again, on the board, and Minas Tirith's little city at its new place (the camera flies into it)
  for (const n of NODES) { if (n.bel) continue; const y = groundY(n.x, n.z); mcyl(1, 1.15, .3, 16, 0xffc21a, n.x, y + .08, n.z, mapScene, { emissive: 0x6a4000 });
    const gl = glowSprite(0xffd040, 3.2, .75); gl.position.set(n.x, y + 1.1, n.z); gl.material.depthTest = false; mapScene.add(gl); mapFx.marks = (mapFx.marks || []).concat(gl); }   // (a glow over each place, seen over the hills)
  const mtn = NODES.find(n => n.loc === 'mt'); MT.set(mtn.x - 5.2, groundY(mtn.x, mtn.z), mtn.z); mapFx.mt.position.copy(MT);
  tok.p.set(mtn.x, 0, mtn.z + 2); mc.snap = true;
  const tq = new URLSearchParams(location.search).get('tok'); if (tq) { const n = NODES.find(n => n.loc === tq), [x, z] = n ? [n.x, n.z] : tq.split(',').map(Number); tok.p.set(x, 0, z); }   // ?tok=shire (or x,z) puts Gandalf there, for testing
  buildBeleriand();   // (fitted again, onto the board)
  console.log(`Valinor: the War of the Ring board, ${Math.round(bb.max.x - bb.min.x)} x ${Math.round(bb.max.z - bb.min.z)} board units, axes ${opt.join(',')}, ${bestIn}/${all.length} regions on it, scale ${k.toFixed(4)}`);
}

// --- your own painted map of the whole of Arda's west (models/worldmap.png or .jpg: Beleriand and Middle-earth in one picture): it takes the place of the
//     War of the Ring board. It's toned darker and deeper, its own lettering blended out and the names written again in dark letters set into the land;
//     its mountains are raised from the picture itself (snow and bare rock stand up, the sea sinks), and Thangorodrim smokes in the north. The places
//     below are where each stop is in the picture (1731 x 908); another picture can bring its own in models/worldmap.json ({ stops, names, erase })
const WORLD_PIC = {
  stops: { shire: [640, 300], bree: [715, 290], weather: [790, 270], riv: [895, 240], moria: [920, 370], isen: [965, 430], helm: [940, 482], rohan: [1015, 492], mt: [1170, 555],
    osgil: [1205, 562], ungol: [1255, 522], mordor: [1390, 520], doom: [1470, 592], mirk: [1090, 250], erebor: [1190, 140] },
  // the picture's own lettering, painted over from just above it ('down': from below)
  erase: [[335, 22, 522, 50], [355, 160, 482, 190], [362, 193, 478, 217], [236, 245, 448, 308], [655, 155, 800, 192], [665, 278, 845, 338], [118, 572, 548, 708, 'down'], [698, 720, 942, 766], [1055, 26, 1325, 58],
    [1375, 240, 1495, 282], [1495, 322, 1585, 372], [925, 422, 1065, 474], [975, 536, 1145, 594], [1335, 545, 1505, 612], [1275, 786, 1405, 824], [130, 140, 150, 162]],
  // name, x, y, size, turn; water: pale, as the sea's names are
  names: [['BELERIAND', 300, 285, 30, -.08], ['HITHLUM', 320, 140, 17, 0], ['NEVRAST', 120, 195, 13, 0], ['FALAS', 150, 405, 13, 0], ['DORIATH', 405, 318, 16, 0], ['TAUR-IM-DUINATH', 395, 420, 13, 0],
    ['OSSIRIAND', 478, 360, 12, -1.45], ['DOR DAIDELOS', 430, 38, 15, 0], ['ERED LUIN', 548, 230, 13, -1.52], ['ARNOR', 728, 172, 24, 0], ['ERIADOR', 760, 315, 28, -.05], ['FOROCHEL', 760, 62, 14, 0],
    ['HITHAEGLIR', 962, 250, 12, -1.5], ['MIRKWOOD', 1090, 290, 15, 0], ['WILDERLAND', 1210, 210, 16, 0], ['RHÛN', 1440, 262, 22, 0], ['NORTHERN WASTE', 1190, 42, 17, 0], ['ROHAN', 995, 452, 20, .1],
    ['GONDOR', 1065, 568, 24, .06], ['MORDOR', 1420, 578, 26, -.05], ['HARAD', 1340, 805, 20, 0], ['ANGBAND', 330, 60, 11, 0]],
  sea: [['B E L E G A E R', 330, 645, 30, .08], ['BAY OF BELFALAS', 820, 745, 15, 0], ['SEA OF RHÛN', 1542, 347, 11, 0]],
  thango: [330, 92],   // Thangorodrim, over Angband
  width: 300,   // how wide the whole picture is on the map
};
let WORLDPIC = null;
function useWorldPic(img, info) {
  const WP = { ...WORLD_PIC, ...(info || {}) }; hideDiorama(true); if (BELG) { mapScene.remove(BELG.g); BELG = null; } for (let i = NODES.length - 1; i >= 0; i--) if (NODES[i].bel) NODES.splice(i, 1);   // (Beleriand's in the picture)
  const IW = img.naturalWidth || img.width, IH = img.naturalHeight || img.height, sx = IW / 1731, sy = IH / 908, K = Math.max(1, Math.round(3400 / IW));
  const c = document.createElement('canvas'); c.width = IW * K; c.height = IH * K; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, c.width, c.height);
  const X = x => x * sx * K, Y = y => y * sy * K;
  // its own lettering: each patch painted over from the ground just above (or below) it, feathered in
  const tmp = document.createElement('canvas'), q = tmp.getContext('2d');
  for (const [a0, b0, a1, b1, way] of WP.erase) { const x0 = a0 - 6, y0 = b0 - 6, x1 = a1 + 6, y1 = b1 + 6;
    const w = X(x1 - x0), h = Y(y1 - y0), up = way !== 'down' && Y(y0) > h + 8, sy0 = up ? Y(y0) - h - 4 : Y(y1) + 4; tmp.width = Math.ceil(w); tmp.height = Math.ceil(h);
    q.globalCompositeOperation = 'source-over'; q.drawImage(c, X(x0), sy0, w, h, 0, 0, w, h);
    const f = Math.min(w, h) * .3, gr = q.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(f / h, '#000'); gr.addColorStop(1 - f / h, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    q.globalCompositeOperation = 'destination-in'; q.fillStyle = gr; q.fillRect(0, 0, w, h); const gx = q.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(0,0,0,0)'); gx.addColorStop(f / w, '#000'); gx.addColorStop(1 - f / w, '#000'); gx.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gx; q.fillRect(0, 0, w, h); g.drawImage(tmp, X(x0), Y(y0));   // (feathered all round)
  }
  // darker and deeper, as the reference: the land's greens richer and its middle tones lower, the sea a deep blue
  { const id = g.getImageData(0, 0, c.width, c.height), D = id.data, lut = new Uint8ClampedArray(256); for (let i = 0; i < 256; i++) lut[i] = 255 * Math.pow(i / 255, 1.06);
    for (let i = 0; i < D.length; i += 4) { const r = D[i], gg = D[i + 1], b = D[i + 2];
      if (b > r + 20 && b >= gg) { D[i] = r * .8; D[i + 1] = gg * .9; D[i + 2] = b; continue; }
      const l = .3 * r + .59 * gg + .11 * b; D[i] = lut[clamp(l + (r - l) * 1.15, 0, 255) | 0]; D[i + 1] = lut[clamp(l + (gg - l) * 1.15, 0, 255) | 0]; D[i + 2] = lut[clamp(l + (b - l) * 1.15, 0, 255) | 0]; }
    g.putImageData(id, 0, 0); }
  // the height of the land, from the picture: the sea (blue) low, snow and bare rock (bright and grey, or rough) raised; then smoothed
  const GW = Math.round(IW / 4), GH = Math.round(IH / 4), sc = document.createElement('canvas'); sc.width = GW; sc.height = GH; const sg = sc.getContext('2d'); sg.drawImage(img, 0, 0, GW, GH);
  const SD = sg.getImageData(0, 0, GW, GH).data, lum = new Float32Array(GW * GH), wet = new Uint8Array(GW * GH), mnt = new Float32Array(GW * GH);
  for (let i = 0; i < GW * GH; i++) { const r = SD[i * 4], gg = SD[i * 4 + 1], b = SD[i * 4 + 2]; lum[i] = (r + gg + b) / 3; wet[i] = b > r + 18 && b >= gg ? 1 : 0; const sat = Math.max(r, gg, b) - Math.min(r, gg, b); mnt[i] = smooth(clamp((lum[i] - 120) / 90, 0, 1)) * clamp(1 - sat / 70, 0, 1); }
  const blur = (A, r) => { const B = new Float32Array(A.length); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { let s = 0, n = 0; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= GW || y >= GH) continue; s += A[y * GW + x]; n++; } B[j * GW + i] = s / n; } return B; };
  const bl = blur(lum, 2); for (let i = 0; i < mnt.length; i++) if (!wet[i]) mnt[i] = Math.min(1, mnt[i] + Math.max(0, Math.abs(lum[i] - bl[i]) - 10) / 60 * smooth(clamp((lum[i] - 60) / 60, 0, 1)));   // (rough and pale: rock; the plains' own texture stays flat)
  let M = blur(blur(mnt, 2), 2);
  const s = WP.width / IW, step = s * (IW / GW), sea = 0, h = new Float32Array(GW * GH), land = new Uint8Array(GW * GH), [tx, ty] = WP.thango;
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const k = j * GW + i; let n = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) n += wet[clamp(j + b, 0, GH - 1) * GW + clamp(i + a, 0, GW - 1)];
    land[k] = n < 5 ? 1 : 0; const dt = Math.hypot(i * 4 / sx - tx, j * 4 / sy - ty);
    h[k] = land[k] ? sea + .25 + M[k] * 5.2 + (dt < 46 ? 7 * (1 - dt / 46) ** 1.6 : 0) : sea - .35;
  }
  // the names: dark letters set into the land (water's pale), spaced as old maps space them
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const write = (t, x, y, sz, rot, water) => { g.save(); g.translate(X(x), Y(y)); g.rotate(rot); g.font = `${water ? 'italic ' : ''}bold ${sz * K * sx}px Georgia, 'Times New Roman', serif`; const sp = water ? t : t.split('').join(String.fromCharCode(8202, 8202));
    if (water) { g.fillStyle = 'rgba(190,210,235,.5)'; g.fillText(sp, 0, 0); } else { g.lineJoin = 'round'; g.lineWidth = K * 1.6 * sx; g.strokeStyle = 'rgba(225,215,170,.42)'; g.strokeText(sp, 0, 0); g.fillStyle = 'rgba(10,10,6,.88)'; g.fillText(sp, 0, 0); } g.restore(); };   // (dark letters with a faint light edge, set into the land)
  for (const [t, x, y, sz, rot] of WP.names) write(t, x, y, sz, rot, false);
  for (const [t, x, y, sz, rot] of WP.sea) write(t, x, y, sz, rot, true);
  const tex = new THREE.CanvasTexture(c); tex.encoding = dio ? THREE.LinearEncoding : THREE.sRGBEncoding; tex.anisotropy = Math.min(8, MAX_ANI);   // (the diorama's colours are taken as they are, as its own vertex colours are)
  // the ground, one sheet over the height grid
  const W = (GW - 1) * step, H = (GH - 1) * step, x0 = -W / 2, z0 = -H / 2, geo = new THREE.PlaneGeometry(W, H, GW - 1, GH - 1); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, 0);
  const P_ = geo.attributes.position; for (let i = 0; i < P_.count; i++) P_.setY(i, h[i]); geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: 0xaaaaaa })); mapScene.add(ground);   // (lit by its own picture too, so it keeps the picture's colours, the hills shaded over it)
  const far = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshBasicMaterial({ color: 0x0c1c3e })); far.rotation.x = -Math.PI / 2; far.position.y = sea - .5; mapScene.add(far);
  BOARD = { x0, z0, step, W: GW, H: GH, h, land, k: s, sea, tiles: [], ex0: x0 - 99, ex1: x0 + W + 99, ez0: z0 - 99, ez1: z0 + H + 99, pic: true };
  for (let i = 0; i < h.length; i++) if (h[i] < sea) h[i] = sea;   // (Gandalf walks the sea's surface, where he can't go anyway)
  EDGE.value.set(-1e4, 1e4, -1e4, 1e4); WORLDPIC = { g: ground };
  // Thangorodrim's fire and smoke, and Mount Doom's
  const at = (x, y) => [x0 + x * sx / IW * W, z0 + y * sy / IH * H];
  { const [x, z] = at(tx, ty), gl = glowSprite(0xff5a10, 9, .8); gl.position.set(x, boardY(x, z) + 1, z); mapScene.add(gl); mapFx.fires.push({ sp: gl, s: 9, ph: 0 }); }
  mapScene.background.setHex(0x0c1c3e); mapScene.fog.color.setHex(0x0c1c3e); mapScene.fog.near = 110; mapScene.fog.far = 240;
  // the stops, where the picture has them
  for (const n of NODES) { const p = WP.stops[n.loc]; if (!p) continue; [n.x, n.z] = at(p[0], p[1]); }
  for (const n of NODES) { if (n.bel) continue; const y = groundY(n.x, n.z); mcyl(1, 1.15, .3, 16, 0xffc21a, n.x, y + .08, n.z, mapScene, { emissive: 0x6a4000 });
    const gl = glowSprite(0xffd040, 3.2, .75); gl.position.set(n.x, y + 1.1, n.z); gl.material.depthTest = false; mapScene.add(gl); mapFx.marks = (mapFx.marks || []).concat(gl); }
  const mtn = NODES.find(n => n.loc === 'mt'); MT.set(mtn.x - 5.2, groundY(mtn.x, mtn.z), mtn.z); mapFx.mt.position.copy(MT); mapFx.mt.visible = false;
  tok.p.set(mtn.x, 0, mtn.z + 2); mc.snap = true;
  const tq = new URLSearchParams(location.search).get('tok'); if (tq) { const n = NODES.find(n => n.loc === tq), [x, z] = n ? [n.x, n.z] : tq.split(',').map(Number); tok.p.set(x, 0, z); }
  console.log(`Valinor: your own map, ${IW} x ${IH}, ${W.toFixed(0)} x ${H.toFixed(0)} map units`);
}

