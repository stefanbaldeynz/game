'use strict';
// =====================================================================
//  VINYAMAR, Turgon's city by the sea, abandoned but still warm, as in Stefan's painting (concept/vinyamar.jpg): from the round bastion on the clifftop
//  down the cliff path, over the little bridge where the stream falls to the cove, to the sandy cove and the old quays; up the quay stair into the
//  empty city, to the tower square; up the grand stair in two flights to Turgon's forecourt before his long hall. Slender towers wound with spiralling
//  stone ribbons, snail-shell scrolls (Ulmo's sea) on every wall end and newel, green roofs, a gold sunset over a teal sea. Built with the Beleriand
//  kit (36-bel-kit.js); ?layout=desertisle: the old one on UT2004's DM-DesertIsle
// =====================================================================
// (s: north, x: east, y: up, in metres.) H: the headland's middle; COVE: the cove (s, x, its radius); HALL: Turgon's hall (s, x, length, depth, height);
// STREAM: the stream's course down to the cove, its fall at the end; TOWERS: the spiral-wound towers (s, x, height)
const VN = { H: [16, -26], COVE: [-36, 2, 17], HALL: [46, -22, 34, 16, 15], SEA: 0, STREAM: [[80, 66], [40, 58], [12, 50], [-8, 44], [-23, 39], [-22, 28], [-24, 16], [-27, 7]],
  TOWERS: [[-7, -26, 30], [0, -52, 40], [26, -46, 44], [40, -4, 38], [-16, -38, 26], [56, -42, 34]] };
const vnSS = ngSS;
const vnStreamD = (s, x) => { let d = 1e9; for (let i = 1; i < VN.STREAM.length; i++) d = Math.min(d, ngSeg(s, x, VN.STREAM[i - 1], VN.STREAM[i])); return d; };
BK_PLACES.vinyamar = {
  C: 100, floor: -8, start: [-26, 70],
  pal: { stone: 0xfff0d4, stoneHi: 0xfff8e8, stoneLo: 0xdcc090, roof: 0x4e8a6a, pave: 0xf0e2c0, paveEdge: 0x9ab070, rock: 0xb8c4bc, door: 0xc0a080, niche: 0x8a8070 },
  water: { y: VN.SEA, shal: 0x3fa0a0, deep: 0x1e6a66, spec: 0x302418, shine: 30, fres: .1, glint: .2 }, farTrees: 1600, treeLine: 90, noUTTrees: true, dress: { clumps: 30, along: 24, woods: 60, tufts: 170, pine: .5 },
  walks: [
    { id: 'cliffA', hw: 2.1, edge: 'low', pts: [[-28, 63, 30], [-22, 56.5, 27], [-17.6, 52, 24.5], [-20.5, 45, 22]] },   // (coming onto the bridge in its line)
    { id: 'cliffB', hw: 2.1, edge: 'low', pts: [[-25.5, 33, 22], [-26.8, 29.8, 22], [-29, 25, 17.5], [-32.5, 20.5, 10.5], [-36.5, 13.5, 3.5], [-36.5, 8, 1.5]] },
    { id: 'quay', hw: 2.7, edge: 'bal', pts: [[-27, -6, 1.5], [-24.5, -12.5, 4.5], [-21.5, -18, 8], [-17.5, -22, 12], [-13, -23.5, 15.5], [-8.5, -21, 18]] },
    { id: 'flight1', hw: 3, edge: 'bal', pts: [[-4, -14, 18], [2, -27, 22], [8, -40, 26]] },
    { id: 'flight2', hw: 3, edge: 'bal', pts: [[8, -40, 26], [19, -34, 30], [30, -22, 34]] },
  ],
  courts: [
    { id: 'bastion', s: -26, x: 70, y: 30, a: 7.5, b: 7.5, p: 2, edge: 'bal' },
    { id: 'cove', s: -33, x: 0, y: 1.5, a: 10, b: 11, p: 2, k: 'l', pave: false, edge: false },
    { id: 'square', s: -4, x: -14, y: 18, a: 10, b: 10, p: 2.2, edge: 'bal' },
    { id: 'landing', s: 8, x: -40, y: 26, a: 5, b: 5, p: 2, edge: 'bal' },   // (the grand stair's landing, where it turns back)
    { id: 'forecourt', s: 30, x: -22, y: 34, a: 12, b: 13, p: 2.4, edge: 'bal' },
  ],
  bridges: [{ s0: -20.5, x0: 45, s1: -25.5, x1: 33, y: 22, hw: 2.2, ia: 'the cliff path', ib: 'the way down' }],
  plazas: [[-33, 0, 1.5, 11, [-38, 14]], [-4, -14, 18, 10, [-4, -28]], [30, -22, 34, 12, [40, -34]]],
  way: [[-26, 70], [-28, 63], [-22, 56.5], [-17.6, 52], [-20.5, 45], [-25.5, 33], [-26.8, 29.8], [-29, 25], [-32.5, 20.5], [-36.5, 13.5], [-36.5, 8], [-33, 0], [-27, -6], [-24.5, -12.5], [-21.5, -18], [-17.5, -22], [-13, -23.5], [-8.5, -21], [-4, -14], [2, -27], [8, -40], [19, -34], [30, -22]],
  // the land: the headland the city stands on, the clifftop to the east and its stream, the cove between them; the sea all round the west and south
  natural(s, x) {
    const n = Math.sin(s * .07) * Math.cos(x * .06) * .9 + Math.sin(s * .19 + x * .13) * .35, a = Math.atan2(x - VN.H[1], s - VN.H[0]), rH = Math.hypot((s - VN.H[0]) / 1.05, (x - VN.H[1]) / .95) * (1 + .07 * Math.sin(a * 3 + 1) + .04 * Math.sin(a * 7));
    const head = 36 * vnSS(60, 10, rH), cliff = 31 * vnSS(14, 34, x - 5 * Math.sin(s * .04)) * vnSS(-80, -56, s) + 30 * vnSS(40, 90, s) * vnSS(-20, 40, x);
    let land = Math.max(head, cliff) + n * vnSS(2, 8, Math.max(head, cliff)); const sd = vnStreamD(s, x), rc = Math.hypot((s - VN.COVE[0]) / 1.15, x - VN.COVE[1]);
    if (sd < 6 && s > -26) land = Math.min(land, lerp(land - 5, land, vnSS(2, 6, sd)));   // (the stream's little ravine)
    land = lerp(1.2 + (rc / VN.COVE[2]) * .5, land, vnSS(VN.COVE[2] - 4, VN.COVE[2] + 6, rc));   // (the cove's sand)
    if (land < 3 && rc > VN.COVE[2] - 2) land = lerp(-7, land, vnSS(0, 3, land));   // (the sea floor off the shore)
    if (rc < VN.COVE[2] + 1 && s < VN.COVE[0] - 6) land = Math.min(land, lerp(-4, 1.2, vnSS(VN.COVE[0] - 18, VN.COVE[0] - 8, s)));   // (the cove opening south to the sea)
    const kind = land < .3 ? 'w' : rc < VN.COVE[2] + 2 && land < 3.5 ? 'r' : land > 4 && rH < 58 ? 'c' : 'g';
    return [land, kind, rH < 58 && land > 3];
  },
  // beyond the level: the mountains of Nevrast inland (north and east) with falls and cloud; the sea west and south
  far(s, x, d) {
    const n = Math.sin(s * .011 + 1.3) * Math.cos(x * .013 - .4) + .5 * Math.sin(s * .027 - x * .021 + 2) + .25 * Math.sin(s * .061 + x * .047), inland = vnSS(30, 140, s + x * .7);
    const rg = 1 - Math.abs(Math.sin(s * .019 + Math.sin(x * .011) * 2)) * .5 - Math.abs(Math.sin(x * .023 + Math.sin(s * .017) * 2)) * .5;
    if (inland < .02) return [-10, [.3, .42, .4]]; return [lerp(-10, 30 + 210 * vnSS(0, 340, d) * (.5 + .7 * rg) + n * 14, inland), [.6, .72, .5]];
  },
  gcol(k) { return k === 'w' ? [.5, .55, .5] : k === 'r' ? [1.02, .9, .66] : k === 'p' || k === 's' ? [1.15, 1.08, .92] : k === 'l' ? [1.02, .9, .66] : k === 'c' ? [.62, .74, .44] : [.6, .78, .38]; },
  prep() { vnTextures(); this.groundTex = TX.vnGround; },
  build: vnBuild,
};
// the sunset light: a low warm sun out over the sea to the west, a teal sky, light fog
if (bkOwn('vinyamar')) { const c = BELV.find(c => c.loc === 'vinyamar'); c.env = THEMES.bel_vinyamar.env = { sky: [0x6aa8b8, 0xb8d0c8, 0xf4d8a4, 0xfdca7b], fog: [150, 650], fogC: 0xecd8b4, amb: [0x9a98a8, .55], hemi: [0xfff0d8, 0x4a6a5a, .6], sun: [0xffd8a0, 1.08], east: [0x8ad0c8, .2], cloud: 0xfde0b0, bloom: .4, sunDir: [100, 38, 10] }; }
// its own ground: pale and plain, so the grass and the sand take their colour from it
function vnTextures() { if (TX.vnGround) return; TX.vnGround = hdTex(256, 256, g => { g.fillStyle = '#d8d8c8'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1800; i++) { const x = sr() * 256, y = sr() * 256, r = 1 + sr() * 5, v = 190 + (sr() * 60 | 0); g.fillStyle = `rgba(${v},${v},${v - 14},.35)`; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } }); }
function vnBuild(K) {
  const { S, at, B, wall, box, cyl, dome, glow, roundTower, pillar, clearOf, onWay, tuft, fall, bridge, stone, stoneHi, stoneLo, roofM, dark } = K, PI = Math.PI;
  // the snail-shell scroll, Ulmo's sea carved in stone: a spiral rolled in on itself, standing on wall ends, newels and gables (size: its height)
  const scrollG = (() => { const pts = []; for (let k = 0; k <= 64; k++) { const t = k / 64 * 2.6 * PI, r = .5 * Math.exp(-t * .22); pts.push(new V3(Math.cos(t) * r, .5 + Math.sin(t) * r, 0)); } const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .085, 6, false), p = g.attributes.position;
    void p; return g; })();
  const scroll = (s, x, y, h, a) => { const q = tw(s, x, y), m = part(scrollG, stoneHi, scene, q.x, q.y, q.z, h, h, h); m.rotation.y = a; return m; };
  // the bridge over the stream, a single round arch, scrolls on its ends
  const b = S.bridges[0]; bridge(b, { foot: at((b.s0 + b.s1) / 2, (b.x0 + b.x1) / 2) - 3, arches: [[.5, 3.2, 5]], cren: false });
  for (const [s, x] of [[b.s0, b.x0], [b.s1, b.x1]]) for (const sd of [-1, 1]) { const a = Math.atan2(b.x1 - b.x0, b.s1 - b.s0), o = sd * (b.hw + .3); scroll(s + Math.cos(a + PI / 2) * o, x + Math.sin(a + PI / 2) * o, b.y + 1, 1.4, a + PI / 2); }
  // the stream: down its ravine, then over the cliff into the cove in a fall
  { const crv = new THREE.CatmullRomCurve3(VN.STREAM.map(([s, x]) => new V3(s, 0, x))), n = 120, pos = [], idx = [], uv = []; for (let i = 0; i <= n; i++) { const p = crv.getPointAt(i / n), t = crv.getTangentAt(i / n); for (const sd of [-1, 1]) { const s = p.x - t.z * sd * 1.6, x = p.z + t.x * sd * 1.6, q = tw(s, x, at(p.x, p.z) + .25); pos.push(q.x, q.y, q.z); uv.push(sd < 0 ? 0 : 1, i / 6); } if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const t_ = TX.ngFall.clone(); t_.needsUpdate = true; t_.wrapS = t_.wrapT = THREE.RepeatWrapping; K.BKT.falls.push(t_);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t_, color: 0xa8e0e0, transparent: true, opacity: .85, depthWrite: false, side: THREE.DoubleSide })); m.userData.keep = true; scene.add(m);
    const [fs, fx_] = VN.STREAM[VN.STREAM.length - 2]; fall(fs - 1, fx_, at(fs, fx_) - .3, VN.SEA + 1.2, [-1, -.3], 2.6); }
  // the sea stacks off the point and the headland's rocks, waves breaking white round them
  for (const [s, x, r, h] of [[-30, -70, 6, 18], [-46, -60, 4.5, 11], [-14, -82, 5, 14], [10, -86, 4, 9], [-56, -36, 3.5, 7], [-58, -20, 5, 10]]) pillar(s, x, -8, h, r, { solid: false });
  for (let a = -PI; a < PI; a += rand(.11, .18)) { const r = rand(54, 62), s = VN.H[0] + Math.cos(a) * r * 1.05, x = VN.H[1] + Math.sin(a) * r * .95; if (at(s, x) > 12 || !clearOf(s, x, 6) || Math.hypot(s - VN.COVE[0], x - VN.COVE[1]) < VN.COVE[2] + 4) continue; pillar(s, x, -8, Math.max(4, at(s, x) + rand(-2, 6)), rand(4, 7.5), { solid: false }); }
  for (let k = 0, n = 0; k < 2000 && n < 26; k++) { const r = rand(20, 50), a = rand(-PI, PI), s = VN.H[0] + Math.cos(a) * r, x = VN.H[1] + Math.sin(a) * r, rr = rand(2.5, 5); if (!clearOf(s, x, rr + 2)) continue; n++; const g0 = at(s, x); pillar(s, x, g0 - 3, g0 + rand(1.5, 5), rr); }
  // the spiral-wound towers: slender, a stone ribbon wound up each two or three times, an open lantern on top; one by the tower square
  const helix = (r, h, turns) => { const pts = []; for (let k = 0; k <= turns * 40; k++) { const t = k / (turns * 40); pts.push(new V3(Math.cos(t * turns * 2 * PI) * r, t * h, Math.sin(t * turns * 2 * PI) * r)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 80, .34, 5, false); };
  const spiralTower = (s, x, h) => { const y0 = at(s, x) - 2, H = h + 2, r = 2.3; cyl(s, x, y0, r * .86, r, H, stone, 20); const q = tw(s, x, y0 + 1); part(helix(r + .2, H - 3, 2 + (h > 34 ? 1 : 0)), stoneHi, scene, q.x, q.y, q.z);
    cyl(s, x, y0 + H, r + .5, r + .3, .6, stoneHi, 20); for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI; cyl(s + Math.cos(a) * (r - .3), x + Math.sin(a) * (r - .3), y0 + H + .6, .22, .22, 3.2, stoneHi, 8); }
    cyl(s, x, y0 + H + 3.8, r + .4, r + .4, .5, stoneHi, 20); dome(s, x, y0 + H + 4.3, r + .1, stone); cyl(s, x, y0 + H + 4.3 + r, .1, .3, 2, stoneHi, 8); glow(s, x, y0 + H + 2.2, 0xffe0a0, 4, .5);
    for (let k = 0; k < 4; k++) { const a = k / 4 * 2 * PI + .5; scroll(s + Math.cos(a) * (r + .1), x + Math.sin(a) * (r + .1), y0 + H - .2, 1.3, a); }
    K.solidR(s, x, r, y0, y0 + H); };
  for (const [s, x, h] of VN.TOWERS) spiralTower(s, x, h);
  // the houses, empty: terraces of small houses with green roofs stepping up the headland, following its curves; their doors and windows dark
  const prism = new THREE.Shape(); prism.moveTo(-.5, 0); prism.lineTo(.5, 0); prism.lineTo(0, .7); prism.lineTo(-.5, 0); const roofG = new THREE.ExtrudeGeometry(prism, { depth: 1, bevelEnabled: false }); roofG.translate(0, 0, -.5);
  const house = (s, x, len, wd, h, a, ground) => { const y0 = ground - 1.5, H = h + 1.5, q = tw(s, x, 0), ca = Math.cos(a), sa = Math.sin(a); const m = part(nkRBox(wd, H, len), stone, scene, q.x, y0 + H / 2, q.z); m.rotation.y = a;
    const r = part(roofG, roofM, scene, q.x, y0 + H, q.z, wd + .8, wd * .8, len + .6); r.rotation.y = a;
    for (let k = -1; k <= 1; k += 2) for (const sd of [-1, 1]) { const u = k * len / 4, o = sd * (wd / 2 + .03), w_ = part(nkRBox(.14, 1.6, .9), dark, scene, q.x + ca * o + sa * u, y0 + H - 1.9, q.z - sa * o + ca * u); w_.rotation.y = a; }
    B.push([s - Math.max(len, wd) / 2, s + Math.max(len, wd) / 2, x - Math.max(len, wd) / 2, x + Math.max(len, wd) / 2, ground + h, 'wall', y0]); };
  for (let k = 0, n = 0; k < 9000 && n < 72; k++) { const r = rand(14, 48), a = rand(-PI, PI), s = VN.H[0] + Math.cos(a) * r, x = VN.H[1] + Math.sin(a) * r, g0 = at(s, x); if (g0 < 6 || !clearOf(s, x, 5.2) || VN.TOWERS.some(t => Math.hypot(t[0] - s, t[1] - x) < 6) || Math.hypot(s - VN.HALL[0], x - VN.HALL[1]) < 22) continue;
    const sl = Math.abs(at(s + 2, x) - at(s - 2, x)) + Math.abs(at(s, x + 2) - at(s, x - 2)); if (sl > 7) continue; n++; house(s, x, rand(6, 9), rand(4.5, 6), rand(4.5, 7.5), a + PI / 2 + rand(-.2, .2), g0); }
  // Turgon's hall: long, a steep green roof, tall pointed windows, a great arched door facing the forecourt, towers at its ends with green caps
  { const [s, x, len, dep, h] = VN.HALL, y0 = 34 - .2, sF = s - dep / 2;
    wall(sF, x - len / 2, sF, x + len / 2, y0 - 6, h + 6, 1.6, { blind: [[len / 2, 2.6, 16, 'point', K.doorM], ...[-11, -6, 6, 11].map(o => [len / 2 + o, 1.3, 15, 'point'])], bands: [6.6, h + 5.4], cap: true });   // (the great arched door into the hall, tall pointed windows either side)
    wall(sF + dep, x - len / 2, sF + dep, x + len / 2, y0 - 6, h + 6, 1.6, { bands: [h + 5.4], cap: true }); for (const sd of [-1, 1]) wall(sF, x + sd * len / 2, sF + dep, x + sd * len / 2, y0 - 6, h + 6, 1.6, { bands: [h + 5.4], cap: true });
    const q = tw(s, x, 0), rf = part(roofG, roofM, scene, q.x, y0 + h, q.z, dep + 2.2, dep * .95, len + 1.4); rf.rotation.y = PI / 2;
    K.gable(sF, x - 4, sF, x + 4, y0 + h, 7, 1.4); for (const sd of [-1, 1]) { roundTower(s, x + sd * (len / 2 + 2.4), y0 - 6, h + 12, 3.2, { wins: 4 }); scroll(sF - .9, x + sd * 4.4, y0 + h + .2, 1.8, PI); }
    glow(sF - .5, x, y0 + 4, 0xffd890, 8, .25); }
  // the quay and the jetties out into the cove, a broken plank or two, boats drawn up on the sand
  const wood = lam(0x8a6a48, { emissive: 0x140c06 });
  { for (const [s0, x0, len, a] of [[-42, -6, 16, -PI * .55], [-45, 12, 12, -PI * .45], [-38, 20, 9, -.2]]) { for (let u = 0; u < len; u += .9) { if (Math.random() < .07) continue; const s = s0 + Math.cos(a) * u, x = x0 + Math.sin(a) * u; box(s, x, 1.1, 2.6, .18, .8, wood, a); } for (let u = 0; u < len; u += 3) for (const sd of [-1, 1]) { const s = s0 + Math.cos(a) * u + Math.cos(a + PI / 2) * sd * 1.2, x = x0 + Math.sin(a) * u + Math.sin(a + PI / 2) * sd * 1.2; cyl(s, x, -3, .16, .18, 4.6, wood, 6); } }
    const hull = new THREE.SphereGeometry(1, 12, 6, 0, 2 * PI, PI / 2, PI / 2); for (const [s, x, a] of [[-30, 10, .6], [-27, -5, 2.2]]) { const q = tw(s, x, at(s, x) + .55), m = part(hull, wood, scene, q.x, q.y, q.z, 1.1, .7, 3); m.rotation.set(.12, a, .2); } }
  // grass in the paving's joints and on the slopes; ivy on the walls (the kit's); a few fallen stones
  for (let k = 0, n = 0; k < 4000 && n < 140; k++) { const s = rand(-90, 90), x = rand(-90, 90), g0 = at(s, x); if (g0 < 2 || onWay(s, x) && Math.random() < .7) continue; n++; tuft(s, x, g0); }
  for (let k = 0, n = 0; k < 600 && n < 14; k++) { const s = rand(-30, 40), x = rand(-40, 0), q = bkPad(S, s, x); if (!q || q[1] !== 'p') continue; n++; box(s, x, q[0], rand(.5, 1), rand(.4, .7), rand(.5, 1.1), stoneLo, rand(0, PI)); }
  // the bastion at the start: a round wall-walk on the clifftop, scrolls on its parapet's ends
  for (const a of [.4, 2.2, 4.2]) { const s = -26 + Math.cos(a) * 7.8, x = 70 + Math.sin(a) * 7.8; scroll(s, x, 31.2, 1.2, a); }
  // round trees in the city here and there (the nature kit's)
  { const tr = []; for (let k = 0, n = 0; k < 3000 && n < 22; k++) { const r = rand(18, 50), a = rand(-PI, PI), s = VN.H[0] + Math.cos(a) * r, x = VN.H[1] + Math.sin(a) * r, g0 = at(s, x); if (g0 < 4 || !clearOf(s, x, 3)) continue; n++; if (K.elf) { K.elf(s, x, g0, rand(8, 11)); continue; } const q = tw(s, x, g0); tr.push([q.x, q.y, q.z, rand(3.5, 5), rand(5, 7), 0xffffff]); } nkTrees(tr, { seed: 21 }); }   // (Rivendell's birches on your own computer)
}
