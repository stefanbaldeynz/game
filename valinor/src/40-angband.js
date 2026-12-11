'use strict';
// =====================================================================
//  ANGBAND, the gates of Thangorodrim, as in Stefan's painting (concept/angband-fortress.png): the end-game fortress, built into the black cliff
//  under a crimson sky. From the rock outcrop where a gargoyle crouches, over the long stone bridge on its arches, gothic lamp spires burning along
//  its parapets, high over the river of lava in its gorge; the lava pouring down the cliff beside the bridge's end; to the forecourt before the great
//  pointed gate, tier on tier of black walls and slender spired towers rising over it up the cliff, fire in every window and lava running down the
//  stone in bright cracks; through the gate into the inner ward, up the ramp to the terrace before the keep's burning door. To the west the valley
//  of poison, its fumes glowing acid green among the jagged rocks; jagged black ranges all round. The one place besides the mines allowed to be dark,
//  but the way always readable: the lamps, the lava's glow, the fire in the windows.
//  Built with the Beleriand kit (36-bel-kit.js); ?layout=anfauglith: the old road and gate (angbandLayout, buildAngband)
// =====================================================================
// (s: north, x: east, y: up, in metres.) DECK: the bridge's height (and the outcrop's and the forecourt's); LAVA: the lava's height; BR: the bridge
// [s0, x0, s1, x1]; FACE: the fortress's front (s of its face, x from, x to, its top); GATE: the gate in it (x, half width, height); WARD: the
// inner ward's height; TERR: the terrace's height; KEEP: the keep (s of its front, x, half width, height); RIVER: the lava river's course [s, x];
// VALE: the poison valley's floor
const AN = { DECK: 20, LAVA: -.5, BR: [-50, -3, 10, 3], FACE: [37, -46, 66, 56], GATE: [4, 5.5, 20], WARD: 22, TERR: 38, KEEP: [93, 0, 18, 30],
  RIVER: [[22, 26], [12, 14], [-4, 4], [-16, 14], [-30, 27], [-46, 40], [-70, 58], [-100, 72]], VALE: 1.6 };
const anSS = ngSS;
// the cracks in the gorge's floor, where the fire shows through: a net of winding lines
const anCrack = (s, x) => Math.min(Math.abs(Math.sin(s * .071 + Math.sin(x * .043) * 1.7)), Math.abs(Math.sin(x * .083 + Math.sin(s * .057) * 1.9)));
// how far (s, x) is from the lava river's middle
const anRiver = (s, x) => { let m = 1e9; const R = AN.RIVER; for (let i = 0; i + 1 < R.length; i++) { const [s0, x0] = R[i], [s1, x1] = R[i + 1], ds = s1 - s0, dx = x1 - x0, t = clamp(((s - s0) * ds + (x - x0) * dx) / (ds * ds + dx * dx), 0, 1); m = Math.min(m, Math.hypot(s - s0 - ds * t, x - x0 - dx * t)); } return m + 2.2 * Math.sin(s * .13 + x * .07); };
BK_PLACES.angband = {
  C: 100, floor: -6, start: [-86, -12], moss: 0, wallMoss: false, ivy: false, blind: false, arch: 'point', noUTTrees: true, lava: { y: AN.LAVA },
  pal: { stone: 0x4a4246, stoneHi: 0x5e5254, stoneLo: 0x342e30, roof: 0x2a2224, pave: 0x6a5c60, paveEdge: 0x8a3a24, rock: 0x5a4c50, niche: 0x2a1410, door: 0x8a3020 },
  walks: [
    { id: 'outcrop', hw: 3, edge: false, pts: [[-86, -12, AN.DECK], [-78, -8, AN.DECK], [-70, -5, AN.DECK]] },
    { id: 'bridgeS', hw: 3, edge: false, pts: [[-56, -3.5, AN.DECK], [-50, -3, AN.DECK]] },
    { id: 'bridgeN', hw: 3, edge: false, pts: [[10, 3, AN.DECK], [14, 3.5, AN.DECK]] },
    { id: 'gate', hw: 3.4, edge: false, pts: [[30, 4, AN.DECK], [34, 4, AN.DECK + .5], [40, 4, AN.DECK + 1.5], [44, 5, AN.WARD]] },
    { id: 'ramp', hw: 3.2, edge: 'cren', pts: [[58, 17, AN.WARD + .4], [65, 22, AN.WARD + 4], [72, 21, AN.WARD + 8], [77, 15, AN.WARD + 12], [80, 8, AN.TERR]] },
  ],
  courts: [
    { id: 'rock', s: -64, x: -4, y: AN.DECK, a: 11, b: 12, p: 2, edge: false },
    { id: 'fore', s: 22, x: 4, y: AN.DECK, a: 10, b: 13, p: 2.4, edge: 'cren' },
    { id: 'ward', s: 52, x: 6, y: AN.WARD, a: 10, b: 13, p: 2.4, edge: false },
    { id: 'terrace', s: 82, x: 0, y: AN.TERR, a: 9, b: 13, p: 2.6, edge: 'cren' },
  ],
  bridges: [{ s0: AN.BR[0], x0: AN.BR[1], s1: AN.BR[2], x1: AN.BR[3], y: AN.DECK, hw: 3.2, ia: 'the gargoyle\'s rock', ib: 'the gate' }],
  plazas: [[-64, -4, AN.DECK, 11, [-72, 8]], [22, 4, AN.DECK, 10, [26, 16]], [82, 0, AN.TERR, 9, [86, 10]]],
  way: [[-86, -12], [-78, -8], [-70, -5], [-64, -4], [-56, -3.5], [-50, -3], [-20, 0], [10, 3], [14, 3.5], [22, 4], [30, 4], [34, 4], [40, 4], [44, 5], [52, 6], [58, 17], [65, 22], [72, 21], [77, 15], [80, 8], [82, 0]],
  // the land: the gargoyle's rock in the south and the fortress's rock in the north, both at the bridge's height, the gorge between them down to
  // the lava river; the poison valley low in the west; crags rising in the east; Thangorodrim behind the fortress
  natural(s, x) {
    const n = Math.sin(s * .07) * Math.cos(x * .06) * .9 + Math.sin(s * .19 + x * .13) * .35, rg = 1 - anCrack(s * 1.3, x * 1.3);
    const rock = anSS(-40, -47, s) * anSS(-42, -32, x) * anSS(30, 18, x), fort = anSS(5, 9, s), vale = anSS(-26, -36, x) * anSS(-48, -38, s) * anSS(36, 24, s);
    let y = 1.2 + n * .6 + rg * rg * 1.6;
    y = lerp(y, AN.DECK - .4 + n * .5 + rg * 1.4, Math.max(rock, fort));
    y += fort * (2 * anSS(40, 44, s) + 16 * anSS(63, 72, s) + 80 * Math.pow(anSS(94, 140, s), 1.1) * (.6 + .6 * rg));
    y += anSS(34, 70, x) * (fort * (10 + 26 * rg) + (1 - fort) * (6 + 16 * rg));   // (crags rising in the east)
    y = lerp(y, AN.VALE + n * .5, vale);
    const d = anRiver(s, x); if (d < 7 && y < 8) return [lerp(AN.LAVA - 1.8, y, anSS(3.5, 7, d)), d < 4.5 ? 'w' : 'c', true];   // (the river of fire in the gorge)
    if (vale > .5 && y < 5) return [y, 'v', true];
    const cr = anCrack(s, x); if (cr < .04 && y < 6 && !fort) return [lerp(AN.LAVA - 1.2, y, anSS(.02, .04, cr)), cr < .028 ? 'w' : 'c', true];   // (fire in the gorge floor's cracks)
    return [y, y > AN.DECK + 4 || Math.abs(y - AN.DECK) > 3 && y > 4 ? 'c' : 'g', true];
  },
  // beyond the level: jagged black ranges all round, highest and sharpest to the west (left of the painting), Thangorodrim's mass to the north
  far(s, x, d) {
    const n = Math.sin(s * .011 + 1.3) * Math.cos(x * .013 - .4) + .5 * Math.sin(s * .027 - x * .021 + 2) + .25 * Math.sin(s * .061 + x * .047);
    const jag = 1 - Math.abs(Math.sin(s * .031 + Math.sin(x * .017) * 2)) * .5 - Math.abs(Math.sin(x * .037 + Math.sin(s * .023) * 2)) * .5, west = anSS(40, -260, x), north = anSS(60, 260, s);
    return [6 + 140 * anSS(0, 260, d) * Math.pow(jag, 2.2) * (.5 + .7 * west + .4 * north) + n * 8 + north * 60 * (.5 + .7 * jag), [.24, .2, .22]];
  },
  gcol(k) { return k === 'w' ? [1.2, .5, .2] : k === 'v' ? [.5, .78, .22] : k === 'p' || k === 's' ? [.7, .64, .66] : k === 'c' ? [.3, .27, .3] : [.38, .34, .36]; },   // (charcoal; the poison valley sickly green; the paving a shade paler so the way reads)
  prep() { anTextures(); this.groundTex = TX.anGround; this.rockTex = TX.hdRock || TX.rock; this.stoneTex = TX.hdStone || TX.ngStone; },
  build: anBuild,
  update: angFireUpdate,
};
// the light: the crimson sky of the painting, streaked with cloud; the fire's red glow from below; a dim cold key; embers drifting
if (bkOwn('angband')) { const c = BELV.find(c => c.loc === 'angband'); c.env = THEMES.bel_angband.env = { sky: [0x2a080a, 0x6a1410, 0xb42a18, 0xff5a22], fog: [110, 520], fogC: 0x4a1a18, amb: [0xc09098, .85], hemi: [0xffb090, 0x4a1810, .62], sun: [0xffd0c4, .55], east: [0xff6a20, .6], cloud: 0x6a1410, bloom: .5, embers: true, sunDir: [-40, 70, -30] }; }
// the pictures: the burnt ground; the fortress's black stone in courses, and its lava, bright cracks running down it (an emissive map on the same
// tiles); the lava running down the crags
function anTextures() {
  if (TX.anGround) return;
  TX.anGround = hdTex(256, 256, g => { g.fillStyle = '#6a5c5e'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1600; i++) { const x = sr() * 256, y = sr() * 256, r = 2 + sr() * 8, v = 70 + (sr() * 50 | 0); g.fillStyle = `rgba(${v},${v - 10},${v - 8},.3)`; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(30,20,20,.55)'; g.lineWidth = 1.2; for (let i = 0; i < 40; i++) { let x = sr() * 256, y = sr() * 256; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (sr() - .5) * 30; y += (sr() - .5) * 30; g.lineTo(x, y); } g.stroke(); } });
  const veins = []; for (let k = 0; k < 4; k++) { let x = sr() * 256; const p = [[x, 0]]; for (let y = 0; y <= 512; y += 16) { x += (sr() - .5) * 22; p.push([x, y]); } veins.push(p); }   // (the same cracks in both pictures)
  TX.anFort = mkTex(256, 512, g => { g.fillStyle = '#4a4246'; g.fillRect(0, 0, 256, 512); for (let r = 0; r < 512 / 17; r++) { const off = r % 2 ? 0 : 24; for (let c = -1; c < 6; c++) { const v = 58 + (sr() * 22 | 0); g.fillStyle = `rgb(${v},${v - 6},${v - 3})`; g.fillRect(c * 48 + off + 1, r * 17 + 1, 46, 15); } }
    g.strokeStyle = 'rgba(20,10,10,.9)'; g.lineWidth = 3; for (const p of veins) { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } });
  TX.anFortGlow = mkTex(256, 512, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 256, 512); g.lineCap = 'round'; g.lineJoin = 'round'; for (const p of veins) { for (const [w, c] of [[3, '#801c06'], [1.6, '#ff7a20'], [.7, '#ffd070']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } } });
  for (const t of [TX.anFort, TX.anFortGlow]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 12, 1 / 24); }   // (one tile 12 m across, 24 m high, on the walls' faces measured in metres)
  TX.anRun = mkTex(64, 128, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 64, 128); for (let k = 0; k < 6; k++) { let x = sr() * 64; g.strokeStyle = sr() < .5 ? '#ff6a1a' : '#ffa040'; g.lineWidth = 1 + sr() * 1.5; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 128; y += 8) { x += (sr() - .5) * 6; g.lineTo(x, y); } g.stroke(); } });
  TX.anRun.wrapS = TX.anRun.wrapT = THREE.RepeatWrapping;
}
function anBuild(K) {
  const { S, at, B, wall, box, cyl, cone, glow, clearOf, stone, stoneHi, stoneLo, dark, BKT } = K, PI = Math.PI;
  const iron = lam(0x1c181a, { emissive: 0x060203 }), fireM = lam(0x501008, { emissive: 0xe0561a }), hotWin = lam(0x401008, { emissive: 0xf06a1c });   // (deep orange: brighter goes lemon-yellow)
  const fort = ps1(new THREE.MeshLambertMaterial({ map: TX.anFort, color: 0x6a6266, emissive: 0xffffff, emissiveMap: TX.anFortGlow, emissiveIntensity: .8 }));   // (the walls' black courses with the lava running down them)
  const towerTex = [TX.anFort.clone(), TX.anFortGlow.clone()]; for (const t of towerTex) { t.needsUpdate = true; t.repeat.set(2, 2); } const towerM = ps1(new THREE.MeshLambertMaterial({ map: towerTex[0], color: 0x6a6266, emissive: 0xffffff, emissiveMap: towerTex[1], emissiveIntensity: .7 }));
  const runs = TX.anRun.clone(); runs.needsUpdate = true; runs.repeat.set(1.5, 1); const cragM = ps1(new THREE.MeshLambertMaterial({ color: 0x2e2628, emissive: 0xffffff, emissiveMap: runs, emissiveIntensity: .55 }));
  // a spike: a tall iron cone leaning out, h long, from (s, x, y) turned to face a (and tipped out by tilt); all one batch
  const spikeG = new THREE.ConeGeometry(.5, 1, 6); spikeG.translate(0, .5, 0); const spikes = [];
  const spike = (s, x, y, h, a, tilt = .4, r = .5) => { const q = tw(s, x, y), q2 = tw(s + Math.cos(a), x + Math.sin(a), y); spikes.push([q.x, q.y, q.z, r * 1.6, h, r * 1.6, Math.atan2(q2.x - q.x, q2.z - q.z), tilt]); };
  // a lit window: a narrow pointed slit burning orange, on a face heading a
  const win = (s, x, y, a, w = .8, h = 2.4) => box(s, x, y, w, h, .3, hotWin, a);
  // a crag: a jagged black spire of rock, six-sided and twisted, lava running down its faces in thin bright lines (no moss here, no rounded boulders)
  const crag = (s, x, base, h, r, solid = true) => { const g = new THREE.CylinderGeometry(r * rand(.15, .4), r, h, 6, 4), p = g.attributes.position; const tw_ = rand(-.4, .4);
    for (let i = 0; i < p.count; i++) { const v = p.getY(i) / h + .5, a = Math.atan2(p.getZ(i), p.getX(i)) + tw_ * v, rr = Math.hypot(p.getX(i), p.getZ(i)) * (1 + (sr() - .5) * .35); p.setX(i, Math.cos(a) * rr); p.setZ(i, Math.sin(a) * rr); }
    g.computeVertexNormals(); const q = tw(s, x, base + h / 2); part(g, cragM, scene, q.x, q.y, q.z).rotation.set(rand(-.08, .08), rand(0, TAU), rand(-.08, .08)); if (solid) K.solidR(s, x, r * .8, base, base + h); };
  // a gothic spired tower: an eight-sided shaft tapering up, carved bands, windows burning on three sides, a crown of pinnacles round a tall spire
  // roof with an iron needle; the lava running down it
  const spire = (s, x, h, r, { y0 = at(s, x) - 2, face = PI, smoke = false } = {}) => { const top = y0 + h; cyl(s, x, y0, r * .84, r, h, towerM, 8);
    for (const v of [h * .35, h * .62, h - 1.6]) cyl(s, x, y0 + v, r * .86 + .3, r * .86 + .3, .5, stoneHi, 8);
    for (const da of [-.9, 0, .9]) { const a = face + da; for (const v of [h * .45, h * .72, h * .86]) if (Math.random() < .8) win(s + Math.cos(a) * r * .8, x + Math.sin(a) * r * .8, y0 + v, a); }
    for (let k = 0; k < 4; k++) { const a = k / 4 * 2 * PI + PI / 4; cone(s + Math.cos(a) * r * .8, x + Math.sin(a) * r * .8, top, r * .22, r * 1.6, iron, 6); }
    cone(s, x, top, r * .82, r * 3.6, iron, 8); spike(s, x, top + r * 3.4, r * 1.6, 0, 0, r * .12); glow(s + Math.cos(face) * r, x + Math.sin(face) * r, y0 + h * .72, 0xff6a20, r * 2.6, .45);
    K.solidR(s, x, r * .9, y0, top); if (smoke) K.smokeCol(s, x, top + r * 3, r * 1.4); };
  // a lamp spire on the bridge: a slender carved post, a lantern burning in its open top, a pointed cap and a crown of little spikes
  const lampSpire = (s, x, y) => { cyl(s, x, y, .32, .4, 3.2, stone, 8); box(s, x, y + 3.2, .9, 1, .9, hotWin); for (const k of [0, 1, 2, 3]) { const a = k * PI / 2; box(s + Math.cos(a) * .42, x + Math.sin(a) * .42, y + 3.2, .16, 1.1, .16, iron); }
    cone(s, x, y + 4.2, .62, 1.8, iron, 8); spike(s, x, y + 5.8, .9, 0, 0, .08); for (let k = 0; k < 4; k++) { const a = k / 4 * 2 * PI; spike(s + Math.cos(a) * .5, x + Math.sin(a) * .5, y + 4.2, .9, a, .5, .1); }
    glow(s, x, y + 3.7, 0xff8a30, 4.5, .8); BKT.fires.push([s, x, y + 3.8]); };
  // --- the bridge: one long span on round arches, the big one over the river of fire; crenellated parapets, lamp spires along both of them
  { const b = S.bridges[0], len = Math.hypot(b.s1 - b.s0, b.x1 - b.x0); K.bridge(b, { foot: -3, arches: [[.16, 4.5, 13], [.38, 5.5, 15], [.6, 5.5, 15], [.78, 7.5, 18], [.94, 2.6, 8]], cren: true });
    const ns = -(b.x1 - b.x0) / len, nx = (b.s1 - b.s0) / len; for (let u = 4; u < len - 2; u += 8) for (const sd of [-1, 1]) { const s = lerp(b.s0, b.s1, u / len) + ns * sd * (b.hw + .3), x = lerp(b.x0, b.x1, u / len) + nx * sd * (b.hw + .3); lampSpire(s, x, AN.DECK + .9); B.push([s - .5, s + .5, x - .5, x + .5, AN.DECK + 5, 'wall', AN.DECK]); } }
  // --- the gargoyle: crouched on a crag at the rock's edge over the gorge, wings half spread, horned, watching the bridge
  { const gs = -58, gx = -16, y0 = at(gs, gx), gm = lam(0x3a3236, { emissive: 0x0a0404 }), g = new THREE.Group(); box(gs, gx, y0 - 1, 3.4, 2.6, 3.4, stoneLo); K.solidR(gs, gx, 1.8, y0, y0 + 7);
    part(GEO.sph, gm, g, 0, 1.4, 0, .9, 1.1, .8); part(GEO.sph, gm, g, 0, 2.5, .35, .55, .5, .6); for (const sx of [-1, 1]) { part(GEO.cone, gm, g, sx * .3, 3.05, .2, .1, .7, .1).rotation.set(-.6, 0, sx * -.4); part(GEO.sph, bas(0xff5020), g, sx * .2, 2.6, .85, .07, .07, .07);
      const wg = new THREE.Shape(); wg.moveTo(0, 0); wg.lineTo(sx * 2.2, 1.6); wg.lineTo(sx * 2, .4); wg.lineTo(sx * 1.4, .7); wg.lineTo(sx * 1.2, -.2); wg.lineTo(0, -.4); const w = new THREE.Mesh(new THREE.ShapeGeometry(wg), lam(0x2e282c, { side: THREE.DoubleSide })); w.position.set(sx * .4, 1.8, -.4); w.rotation.y = sx * .5; g.add(w);
      part(GEO.sph, gm, g, sx * .55, .45, .5, .3, .45, .4); part(GEO.cone, gm, g, sx * .5, .05, .85, .08, .3, .08).rotation.x = 1.4; }
    g.scale.setScalar(1.9); place(g, gs, gx, y0 + 1.6, Math.atan2(AN.BR[3] - gx, AN.BR[2] - gs)); scene.add(g); }
  // --- the fortress's front: one great wall up the cliff from the forecourt, its gate a towering pointed arch (the doors standing open, the passage
  //     burning beyond), its face carved in tall blind arches with windows burning in them, bands, a crenellated top; spikes along its crown
  const [fS, fX0, fX1, fTop] = AN.FACE, [gX, gW, gH] = AN.GATE, y0 = AN.DECK - 3;
  { const L_ = fX1 - fX0, c = gX - fX0, blind = []; for (let u = 8; u < L_ - 4; u += 9) if (Math.abs(u - c) > 13) blind.push([u, 2.4, 16 + (u * 7 % 9), 'point', dark]);
    wall(fS, fX0, fS, fX1, y0, fTop - y0, 7, { ops: [[c, gW, gH, 'point']], blind, bands: [gH + 4, fTop - y0 - 8], cren: 'both', mat: fort });
    for (let u = 6; u < L_ - 3; u += 4.5) { if (Math.abs(u - c) < gW + 3) continue; for (const v of [gH + 8, gH + 14, gH + 20]) if (Math.random() < .55) win(fS - 3.6, fX0 + u, y0 + v, PI); }
    for (let x = fX0 + 2; x < fX1; x += 3) spike(fS - 2.5, x, fTop + 1, rand(2.5, 5), PI, .2, .5);
    for (const sd of [-1, 1]) { const q = tw(fS - .5, gX + sd * gW * .55, AN.DECK + gH * .4); const d = part(GEO_BOX, iron, scene, q.x, q.y, q.z, .4, gH * .8, gW * .9); d.rotation.y = sd * .9; }   // (the doors, swung open)
    const q = tw(fS + 3.6, gX, AN.DECK + 6); part(new THREE.PlaneGeometry(gW * 1.8, 12), new THREE.MeshBasicMaterial({ color: 0xff7a30, transparent: true, opacity: .45, depthWrite: false, side: THREE.DoubleSide }), scene, q.x, q.y, q.z);
    glow(fS - 2, gX, AN.DECK + 6, 0xff7a30, 20, .7); for (const sd of [-1, 1]) { const s = fS - 4, x = gX + sd * (gW + 2.4); cyl(s, x, AN.DECK, .5, .6, 2.6, stone, 8); box(s, x, AN.DECK + 2.6, 1, 1, 1, hotWin); glow(s, x, AN.DECK + 3.2, 0xff8a30, 6, .85); BKT.fires.push([s, x, AN.DECK + 3.4]); } }
  // the walls stepping back and up the cliff behind the front on either side of the inner ward, as the painting tiers them (not over the ward,
  // the ramp or the terrace)
  for (const [s, xa, xb, top] of [[44, -46, -17, 66], [44, 29, 66, 68], [68, -46, -26, 82], [68, 36, 66, 84]]) { const L_ = xb - xa, blind = [], g0 = at(s, (xa + xb) / 2) - 4; for (let u = 5; u < L_ - 3; u += 7) blind.push([u, 2, 12, 'point', dark]);
    wall(s, xa, s, xb, g0, top - g0, 8, { blind, bands: [top - g0 - 8], cren: 'both', mat: fort }); for (let u = 4; u < L_; u += 5) if (Math.random() < .6) win(s - 4.1, xa + u, top - 10 - (Math.random() * 3 | 0) * 6, PI); }
  // the lava running down the cliff under the fortress's front and the forecourt in bright cracks, as down the walls
  { const vm = new THREE.MeshBasicMaterial({ color: 0xff7020 }); for (let k = 0; k < 34; k++) { let x = rand(-44, 64); if (Math.abs(x - 8) < 9) continue; const pts = []; for (let y = AN.DECK - .6; y > AN.LAVA; y -= 1.6) { x += rand(-.8, .8); let s = 9; while (s > 2 && at(s, x) > y) s -= .25; pts.push(tw(s - .15, x, y)); } if (pts.length > 3) scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 2, rand(.12, .3), 4), vm)); } }
  // the gate's two great towers, and the spired towers crowding up the cliff behind and along the front, as the painting has them
  for (const sd of [-1, 1]) spire(fS - 1, gX + sd * (gW + 6.5), 50, 4.6, { y0, smoke: sd > 0 });
  for (const [s, x, h, r, sm] of [[fS + 2, -30, 40, 3.6, 0], [fS + 2, 28, 44, 3.8, 1], [fS + 3, 48, 38, 3.4, 0], [fS + 1, -42, 32, 3, 1], [fS + 3, 62, 34, 3, 0],
    [46, -24, 48, 3.4, 0], [48, 34, 52, 3.6, 1], [64, -30, 46, 3.2, 0], [62, 40, 58, 3.6, 0], [74, -22, 54, 3.2, 1], [74, 32, 60, 3.4, 0], [100, -14, 74, 4, 1], [100, 16, 78, 4.2, 0], [104, 0, 92, 5, 1],
    [88, -40, 56, 3.2, 0], [86, 46, 62, 3.4, 1], [58, 66, 44, 3, 0], [76, 62, 50, 3, 1], [40, 74, 40, 2.8, 0], [96, -50, 48, 3, 0], [96, 56, 54, 3, 0]]) { if (!clearOf(s, x, r + 1.5)) continue; spire(s, x, h, r, { smoke: !!sm }); }
  // --- the inner ward: walls round it on the west and east, a tower at each corner; the upper tier's front behind it, arcaded, the ramp up its
  //     east side (the kit's walls along it); the keep on the terrace, its door burning
  for (const [s0, x0, s1, x1] of [[fS + 4, -14, 66, -14], [fS + 4, 26, 56, 26]]) wall(s0, x0, s1, x1, AN.WARD - 3, 14, 3, { bands: [11], cren: 'both', mat: fort });
  { const L_ = 38, blind = []; for (let u = 4; u < L_; u += 5) blind.push([u, 1.6, 9, 'point', u % 10 < 5 ? dark : fireM]); wall(67, -24, 67, 14, AN.WARD - 3, AN.TERR - AN.WARD + 4, 4, { blind, bands: [10, AN.TERR - AN.WARD + 2], cren: 'both', mat: fort }); }
  { const [kS, kX, kW, kH] = AN.KEEP, ky = AN.TERR - 3, blind = [[kW, 3.4, 13, 'point', fireM]]; for (const o of [-12, -7, 7, 12]) blind.push([kW + o, 1.2, 9, 'point', hotWin]);
    wall(kS, kX - kW, kS, kX + kW, ky, kH, 6, { blind, bands: [16, kH - 4], cren: 'both', mat: fort }); box(kS + 12, kX, ky, kW * 2, kH, 18, fort); box(kS + 14, kX, ky + kH, kW * 1.3, 16, 12, fort);
    for (let v = 0; v < 3; v++) for (let k = 0; k < 6; k++) win(kS - 3.2, kX - kW + 3 + k * (kW * 2 - 6) / 5, ky + 18 + v * 4, PI);
    for (const [dx, dy, ht] of [[-kW, kH, 10], [kW, kH, 10], [-kW * .6, kH + 16, 12], [kW * .6, kH + 16, 12]]) spike(kS + 6, kX + dx, ky + dy, ht, 0, 0, 1.1);
    B.push([kS - 3, kS + 22, kX - kW, kX + kW, ky + kH, 'wall', ky - 6]); glow(kS - 4, kX, AN.TERR + 5, 0xff6a20, 16, .6); }
  // --- the lava: pouring down the cliff beside the bridge's end into the river, and down Thangorodrim behind; the river glowing in its gorge
  K.fall(8.6, 13, AN.DECK - .3, AN.LAVA + .3, [-1, 0], 8, true); K.fall(8.8, 30, AN.DECK + .5, AN.LAVA + .3, [-1, 0], 6, true);   // (off the cliff's lip beside the bridge's end, into the river)
  for (const [s, x] of [[96, -60], [92, 70], [98, 30], [94, -30]]) K.fall(s, x, at(s, x) + 2, AN.LAVA + .5, [-1, 0], 4, true);
  for (let k = 0, n = 0; k < 4000 && n < 70; k++) { const s = rand(-98, 40), x = rand(-98, 98); if (anRiver(s, x) > 2.5) continue; n++; glow(s, x, AN.LAVA + 1.2, 0xff5a14, rand(7, 12), .55); }
  for (let k = 0, n = 0; k < 3000 && n < 40; k++) { const s = rand(-44, 6), x = rand(-30, 40); if (anCrack(s, x) > .02 || anRiver(s, x) < 6) continue; n++; glow(s, x, AN.LAVA + .8, 0xff5a14, rand(5, 8), .5); }
  // --- the crags: jagged black spires of rock round the gargoyle's rock and the gorge, thick in the east and in the poison valley, lava down them
  for (let k = 0, n = 0; k < 6000 && n < 56; k++) { const s = rand(-98, 98), x = rand(-98, 98), r = rand(3.5, 9); if (s > 30 && Math.abs(x) < 40 || anRiver(s, x) < r + 3 || !clearOf(s, x, r + 2.5)) continue; const g0 = at(s, x); n++; crag(s, x, g0 - 2, rand(.9, 2.4) * r * (x > 30 || x < -30 ? 1.3 : 1), r); }
  // --- the poison valley: its fumes glowing acid green low among the rocks
  for (let k = 0, n = 0; k < 3000 && n < 46; k++) { const s = rand(-44, 34), x = rand(-98, -30); if (at(s, x) > AN.VALE + 3) continue; n++; glow(s, x, AN.VALE + rand(1, 4), k % 3 ? 0x8aff3a : 0xc8ff5a, rand(14, 26), .32); }
  // the spikes, all one batch of black iron
  if (spikes.length) { const m = nkInst(spikeG, iron, spikes.map(e => [e[0], e[1], e[2], e[3], e[4], e[5], e[6], e[7], 0])); m.castShadow = true; }
}
// each frame: in the fire, burned and thrown back to where you last stood on rock; the poison valley's fumes rolling green
function angFireUpdate(dt, B_) {
  if (state !== 'play') return; const y = terrainAt(P.s, P.x, true), inF = P.ground && y < AN.LAVA - .2 && P.y < AN.LAVA + .2;
  if (P.ground && !inF && y > AN.LAVA + 1) B_.safe = [P.s, P.x, P.y];
  if (inF) { for (let k = 0; k < 12; k++) bfire(tw(P.s + rand(-.6, .6), P.x + rand(-.6, .6), P.y + rand(0, 1)), 1.4, 3); hurt('burn'); if (state === 'play') { const q = B_.safe || [LV.start[0], LV.start[1], 0]; P.s = q[0]; P.x = q[1]; P.y = q[2] + .1; P.vs = P.vx = P.vy = 0; cam.snap = true; } }
  if (Math.random() < dt * 8) { const s = P.s + rand(-30, 30), x = P.x + rand(-30, 30); if (Math.abs(s) < 96 && Math.abs(x) < 96 && terrainAt(s, x, true) < AN.LAVA - .3) bfire(tw(s, x, AN.LAVA + .1), rand(.8, 1.5), 1.2); }
  if (Math.random() < dt * 6) { const s = rand(-44, 34), x = rand(-96, -32); if (terrainAt(s, x, true) < AN.VALE + 2.5) { const q = tw(s, x, AN.VALE + rand(.5, 2.5)); smoke.spawn(q.x, q.y, q.z, rand(.3, .8), rand(.05, .3), rand(-.3, .3), rand(7, 10), 5, 12, [.55, 1, .3], [.3, .7, .2], 0, .1); } }
}
