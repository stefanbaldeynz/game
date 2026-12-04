'use strict';
// =====================================================================
//  ANGBAND, the gates of Thangorodrim, as in Stefan's painting (concept/angband.jpg): the end-game fortress. The cracked road between rows of leaning
//  spiked stakes, lava glowing in the cracks of the black rock either side, to the open ground before the huge spiked gatehouse and its two
//  braziers; through it into the outer ward; up the curving ramp on the second tier's face, lava channels beside it; to the iron terrace before the
//  keep's burning door. The outer wall curves round, ribbed with great horn-like spikes; tier on tier of black walls and spiky towers, fire in their
//  windows, chimneys pouring smoke; Thangorodrim behind with lava running down it; the burnt plain to the east. Dark and red-lit, the one place
//  besides the mines allowed to be dark, but the way always readable: braziers every ten metres or so, lava glow under every edge.
//  Built with the Beleriand kit (36-bel-kit.js); ?layout=anfauglith: the old road and gate (angbandLayout, buildAngband)
// =====================================================================
// (s: north, x: east, y: up, in metres.) RING: the outer wall's middle and its half depth and width; GATE: the gatehouse (s, its half width,
// height); KEEP: the keep (s of its front, x, width, height); LAVA: the fire's height (under everything; it shows in the cracks and channels)
const AN = { RING: [32, 0, 44, 52], GATE: [-12, 12, 22], KEEP: [62, 0, 30, 34], LAVA: -1.2 };
const anSS = ngSS;
// the cracks in the plain, where the fire shows through: a net of winding lines
const anCrack = (s, x) => Math.min(Math.abs(Math.sin(s * .071 + Math.sin(x * .043) * 1.7)), Math.abs(Math.sin(x * .083 + Math.sin(s * .057) * 1.9)));
BK_PLACES.angband = {
  C: 100, floor: -6, start: [-80, 0], moss: 0, ivy: false, blind: false, arch: 'point', noUTTrees: true, lava: { y: AN.LAVA },
  pal: { stone: 0x4a4246, stoneHi: 0x5e5254, stoneLo: 0x342e30, roof: 0x2a2224, pave: 0x6a5c60, paveEdge: 0x8a3a24, rock: 0x6a5a5c, niche: 0x2a1410, door: 0x8a3020 },
  walks: [
    { id: 'road', hw: 3.2, edge: false, pts: [[-80, 0, 0], [-62, 2, 0], [-46, -1, .8], [-42, 0, 1.4]] },
    { id: 'gateway', hw: 3, edge: false, pts: [[-16, 0, 2], [-12, 0, 3.5], [-4, 0, 6]] },
    { id: 'ramp', hw: 3.4, edge: 'cren', pts: [[8, 0, 6], [16, -14, 8.5], [24, -20, 11.5], [32, -16, 14.5], [38, -8, 17], [44, 0, 18]] },
  ],
  courts: [
    { id: 'before', s: -29, x: 0, y: 2, a: 13, b: 14, p: 2.2, edge: false },
    { id: 'outer', s: 8, x: 0, y: 6, a: 12, b: 13, p: 2.2, edge: 'cren' },
    { id: 'terrace', s: 46, x: 0, y: 18, a: 13, b: 15, p: 2.6, edge: 'cren' },
  ],
  plazas: [[-29, 0, 2, 13, [-30, 16]], [8, 0, 6, 12, [12, 14]], [46, 0, 18, 13, [54, 12]]],
  way: [[-80, 0], [-62, 2], [-46, -1], [-42, 0], [-29, 0], [-16, 0], [-12, 0], [-4, 0], [8, 0], [16, -14], [24, -20], [32, -16], [38, -8], [44, 0], [46, 0]],
  // the land: the burnt plain, cracked with fire, jagged black outcrops; the fortress's terrace rising in tiers; Thangorodrim's knees to the north
  natural(s, x) {
    const n = Math.sin(s * .07) * Math.cos(x * .06) * .9 + Math.sin(s * .19 + x * .13) * .35, rg = 1 - anCrack(s * 1.3, x * 1.3);
    let y = .8 + n * .7 + rg * rg * 3 * anSS(8, 24, Math.abs(x)) + 4 * anSS(-20, 10, s) * anSS(48, 30, Math.abs(x));
    y += 70 * Math.pow(anSS(66, 98, s + Math.abs(x) * .25), 1.2) * (.6 + .6 * rg) * (x < 0 ? 1 : lerp(1, .25, anSS(0, 40, x)));   // (Thangorodrim's knees, rising on the west as the painting has them; the east lower, the sky and the plain beyond)
    const cr = anCrack(s, x), far = Math.abs(x) > 7 || s < -46;   // (the fire in the cracks, away from the road)
    if (cr < .045 && far && s < 60 && y < 12) return [lerp(AN.LAVA - 1.5, y, anSS(.02, .045, cr)), cr < .03 ? 'w' : 'c', true];
    return [y, y > 9 ? 'c' : 'g', true];
  },
  // beyond the level: Thangorodrim's peaks to the north, jagged ranges round, the burnt plain of Anfauglith running away east
  far(s, x, d) {
    const n = Math.sin(s * .011 + 1.3) * Math.cos(x * .013 - .4) + .5 * Math.sin(s * .027 - x * .021 + 2) + .25 * Math.sin(s * .061 + x * .047), rg = 1 - Math.abs(Math.sin(s * .019 + Math.sin(x * .011) * 2)) * .5 - Math.abs(Math.sin(x * .023 + Math.sin(s * .017) * 2)) * .5;
    const north = anSS(60, 260, s - Math.max(0, x) * .4), plain = anSS(80, 300, x) * (1 - north);
    return [lerp(6 + 110 * anSS(0, 300, d) * (.4 + .8 * rg) * (1 - plain) + n * 6, 1 + n * 2, plain) + north * 70 * (.5 + .7 * rg), [.36, .34, .36]];   // (grey ranges, lower, so the sky and its smoke show over them)
  },
  gcol(k) { return k === 'w' ? [1.2, .5, .2] : k === 'p' || k === 's' ? [.7, .64, .66] : k === 'c' ? [.34, .3, .33] : [.4, .36, .38]; },   // (charcoal, the paving a shade paler so the way reads)
  prep() { anTextures(); this.groundTex = TX.anGround; this.rockTex = TX.hdRock || TX.rock; this.stoneTex = TX.hdStone || TX.ngStone; },
  build: anBuild,
  update: angFireUpdate,
};
// the light: a dim cold key, the fire's red glow from below, embers drifting
if (bkOwn('angband')) { const c = BELV.find(c => c.loc === 'angband'); c.env = THEMES.bel_angband.env = { sky: [0x403a3e, 0x5e565a, 0x8a4434, 0xe85a24], fog: [100, 460], fogC: 0x4a4042, amb: [0xb89098, .8], hemi: [0xffc0a0, 0x5a2414, .62], sun: [0xd8c8d0, .6], east: [0xff6a20, .55], cloud: 0x2a2024, bloom: .5, embers: true, sunDir: [-40, 70, -30] }; }
// the burnt ground: ash grey, scorched darker, its cracks
function anTextures() { if (TX.anGround) return; TX.anGround = hdTex(256, 256, g => { g.fillStyle = '#6a5c5e'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1600; i++) { const x = sr() * 256, y = sr() * 256, r = 2 + sr() * 8, v = 70 + (sr() * 50 | 0); g.fillStyle = `rgba(${v},${v - 10},${v - 8},.3)`; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(30,20,20,.55)'; g.lineWidth = 1.2; for (let i = 0; i < 40; i++) { let x = sr() * 256, y = sr() * 256; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (sr() - .5) * 30; y += (sr() - .5) * 30; g.lineTo(x, y); } g.stroke(); } }); }
function anBuild(K) {
  const { at, B, wall, box, cyl, glow, pillar, clearOf, stone, stoneLo, dark, BKT } = K, PI = Math.PI;
  const iron = lam(0x1c181a, { emissive: 0x060203 }), fireM = lam(0xff9a3c, { emissive: 0xff6a20 }), hotWin = lam(0xff7a2a, { emissive: 0xc8380a });
  // a brazier: an iron bowl on a stone foot, its fire; and fire in a window
  const brazier = (s, x, y0 = at(s, x)) => { box(s, x, y0 - .2, 1.3, .9, 1.3, stoneLo); const q = tw(s, x, y0 + .7); part(new THREE.CylinderGeometry(.75, .35, .6, 8), iron, scene, q.x, q.y + .3, q.z); BKT.fires.push([s, x, y0 + 1.3]); glow(s, x, y0 + 1.6, 0xff8a30, 6, .75); B.push([s - .7, s + .7, x - .7, x + .7, y0 + 1.2, 'wall', y0 - 2]); };
  // a spike: a tall iron cone leaning out, h long, from (s, x, y) turned to face a (and tipped out by tilt)
  const spikeG = new THREE.ConeGeometry(.5, 1, 6); spikeG.translate(0, .5, 0); const spikes = [];
  const spike = (s, x, y, h, a, tilt = .4, r = .5) => { const q = tw(s, x, y), q2 = tw(s + Math.cos(a), x + Math.sin(a), y); spikes.push([q.x, q.y, q.z, r * 1.6, h, r * 1.6, Math.atan2(q2.x - q.x, q2.z - q.z), tilt]); };   // (r: how thick at its foot, whatever its length)
  // the road's stakes: rows of leaning sharpened posts along both sides, crossbars between, some broken
  for (const sd of [-1, 1]) for (let s = -78; s < -44; s += 1.4) { if (Math.random() < .12) continue; const x = sd * (4.6 + Math.sin(s * .3) * .4), y = at(s, x) - .3, h = rand(1.6, 3.2); spike(s, x, y, h, sd > 0 ? PI / 2 : -PI / 2, rand(.2, .55), .35); if (Math.random() < .5) box(s + .7, x, y + h * .4, .14, .14, 1.4, iron); }
  // braziers every ten metres or so along the way, two before the gate, more round the wards
  for (let s = -74, k = 0; s < -44; s += 10, k++) brazier(s, k % 2 ? 5.2 : -5.2, 0);
  for (const sd of [-1, 1]) { brazier(-17.5, sd * 7.5, 2); brazier(-40, sd * 9, 1); }
  for (const [s, x] of [[2, 11], [2, -11], [14, 11], [-2, -11], [40, 13], [40, -13], [52, 13], [52, -13]]) brazier(s, x, at(s, x));
  // the outer wall: curving round the fortress, black courses, crenellated, ribbed with great curved spikes like horns leaning out; open at the gate
  const ring = a => [AN.RING[0] + Math.cos(a) * AN.RING[2], AN.RING[1] + Math.sin(a) * AN.RING[3]], gA = PI, gap = .16;
  { const pts = []; for (let k = 0; k <= 26; k++) pts.push(ring(gA + gap + k / 26 * (PI * .9 - gap))); K.curtain(pts, 16, 3, { mat: stone }); const pts2 = []; for (let k = 0; k <= 26; k++) pts2.push(ring(gA - gap - k / 26 * (PI * .9 - gap))); K.curtain(pts2, 16, 3, { mat: stone });
    for (let k = 0; k <= 60; k++) { for (const sd of [-1, 1]) { const a = gA + sd * (gap + k / 60 * (PI * .88 - gap)); if (k % 2) continue; const [s, x] = ring(a), out = a; spike(s + Math.cos(out) * 1.6, x + Math.sin(out) * 1.6, at(s, x) - 1, rand(9, 14), out, .55, 1.3); } } }
  // the gatehouse: huge, the way through it 6 wide, its arch glowing; a spiked crown along its top, towers either side crowned with spikes
  { const [s, hw, h] = AN.GATE, y0 = 0; wall(s, -hw - 6, s, hw + 6, y0 - 3, h + 3, 7, { ops: [[hw + 6, 3, 13, 'point']], bands: [16, h], cren: 'both', mat: stone });
    for (const sd of [-1, 1]) { const tx = sd * (hw + 8); box(s, tx, y0 - 3, 9, h + 13, 9, stone); for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI; spike(s + Math.cos(a) * 3.6, tx + Math.sin(a) * 3.6, h + 10, rand(5, 8), a, .25, .7); } spike(s, tx, h + 10, 12, 0, 0, 1);
      for (const v of [8, 15, 22]) box(s - 4.6, tx, v, 1, 2.4, .3, hotWin); K.solidR(s, tx, 4.5, y0, h + 10); }
    for (let x = -hw - 4; x <= hw + 4; x += 2.4) spike(s - 2.6, x, h + 1, rand(3, 6), PI, .15, .6);
    const q = tw(s + 3.6, 0, y0 + 6.5); part(new THREE.PlaneGeometry(5.6, 13), new THREE.MeshBasicMaterial({ color: 0xff7a30, transparent: true, opacity: .55, depthWrite: false, side: THREE.DoubleSide }), scene, q.x, q.y, q.z);
    glow(s - 1, 0, y0 + 6, 0xff7a30, 18, .7); }
  // the second tier's face under the terrace: black courses rising, spiky towers on it; lava channels down either side of the ramp behind parapets
  for (const [s, x, h] of [[30, -22, 30], [30, 22, 34], [58, -20, 38], [58, 20, 40], [20, -30, 26], [20, 30, 24]]) { if (!clearOf(s, x, 5)) continue; const y0 = at(s, x) - 2; cyl(s, x, y0, 3.2, 4, h, stone, 10); for (let k = 0; k < 8; k++) { const a = k / 8 * 2 * PI; spike(s + Math.cos(a) * 3, x + Math.sin(a) * 3, y0 + h, rand(4, 7), a, .3, .6); } spike(s, x, y0 + h, 10, 0, 0, 1.2); for (const v of [h * .4, h * .7]) box(s - 3.2, x, y0 + v, .9, 2.2, .3, hotWin); K.solidR(s, x, 3.6, y0, y0 + h); }
  // the keep: tier on tier of black walls, spiky pinnacles, windows burning orange, its door alight; chimneys pouring smoke
  { const [sF, x, w, h] = AN.KEEP, y0 = 18; wall(sF, x - w / 2, sF, x + w / 2, y0 - 6, h + 6, 3, { blind: [[w / 2, 3.2, 11, 'point', fireM], ...[-10, -5, 5, 10].map(o => [w / 2 + o, 1.1, 10, 'point', hotWin])], bands: [13, h + 4], cren: 'both' });
    box(sF + 9, x, y0 - 6, w, h + 6, 16, stone); box(sF + 12, x, y0 + h, w * .66, 14, 10, stone); box(sF + 14, x, y0 + h + 14, w * .36, 12, 6, stone);
    for (const [dx, dy, ht] of [[-w * .33, h + 14, 10], [w * .33, h + 14, 12], [0, h + 26, 16], [-w * .5, h, 8], [w * .5, h, 8]]) spike(sF + 10, x + dx, y0 + dy, ht, 0, 0, 1.1);
    for (const [cs, cx, ch] of [[sF + 18, -16, 56], [sF + 22, 14, 62], [sF + 8, -26, 44], [sF + 10, 26, 48]]) { const y = at(cs, cx) - 2; cyl(cs, cx, y, 1.6, 2.2, ch, iron, 8); BKT.plumes.push([cs, cx, y + ch, 5]); glow(cs, cx, y + ch, 0xff6a20, 6, .6); }
    for (let v = 0; v < 3; v++) for (let k = 0; k < 5; k++) box(sF - .1, x - w * .36 + k * w * .18, y0 + 14 + v * 6, .9, 2.6, .3, (k + v) % 2 ? hotWin : dark);
    B.push([sF, sF + 18, x - w / 2, x + w / 2, y0 + h, 'wall', y0 - 6]); glow(sF - 1, x, y0 + 5, 0xff6a20, 14, .6); }
  // the spires, as the painting crowds them: slender black towers tapering up, carved bands, fire in their windows, a crown of spikes round a tall
  // iron needle; thick round the keep and the terrace, rising to the great spire over everything, more standing on the outer wall
  const smokeAt = [];
  const spire = (s, x, h, r, smoke = false) => { if (!clearOf(s, x, r + 1.2)) return; const y0 = at(s, x) - 2, top = y0 + h; cyl(s, x, y0, r * .7, r, h, stone, 8);
    for (const v of [h * .5, h - 2.2]) cyl(s, x, y0 + v, r * .8 + .25, r * .8 + .25, .5, K.stoneHi, 8);
    for (const v of [h * .62, h * .8]) box(s - r * .78, x, y0 + v, .7, 2.2, .3, hotWin); for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI; spike(s + Math.cos(a) * r * .62, x + Math.sin(a) * r * .62, top, r * rand(1.4, 2.2), a, .32, .5); }
    spike(s, x, top, h * .42, 0, 0, r * .45); glow(s, x, top - 1.5, 0xff6a20, r * 2.4, .5); K.solidR(s, x, r * .8, y0, top); if (smoke) smokeAt.push([s, x, top, r * 2.2]); };
  for (const [s, x, h, r, sm] of [[78, 0, 84, 4.6, 1], [76, -13, 62, 3.4, 0], [76, 13, 66, 3.4, 1], [72, -23, 48, 3, 1], [73, 23, 52, 3, 0], [90, -24, 60, 3.2, 1], [90, 24, 58, 3.2, 0], [76, -34, 40, 2.6, 0], [77, 34, 42, 2.6, 0], [66, -36, 32, 2.4, 1], [66, 36, 34, 2.4, 1],
    [94, -44, 50, 3, 0], [94, 44, 52, 3, 1], [52, -27, 34, 2.6, 0], [52, 27, 36, 2.6, 0], [40, -25, 28, 2.4, 0], [40, 25, 30, 2.4, 0], [62, -46, 30, 2.4, 0], [62, 46, 30, 2.4, 0]]) spire(s, x, h, r, !!sm);
  for (const a of [.55, 1.1, 1.7, 2.3]) for (const sd of [-1, 1]) { const [s, x] = ring(PI + sd * a); spire(s, x, rand(26, 34), 2.5); }   // (on the outer wall)
  // the smoke: thick black columns pouring up from the chimneys, the spires' tops and the vents on Thangorodrim, leaning away on the wind
  TX.anPuff = TX.anPuff || mkTex(64, 64, g => { g.clearRect(0, 0, 64, 64); for (let i = 0; i < 9; i++) { const x = 32 + (sr() - .5) * 22, y = 32 + (sr() - .5) * 22, r = 12 + sr() * 12, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(.6, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); } }, false);
  BKT.cols = []; for (const [s, x, y, w] of [...BKT.plumes, ...smokeAt, [96, -60, at(96, -60) + 6, 9], [96, 62, at(96, 62) + 6, 9], [92, -10, at(92, -10) + 10, 8]]) { const col = { s, x, y, w, sp: [], ph: Math.random() };
    for (let k = 0; k < 18; k++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.anPuff, color: k % 3 ? 0x141012 : 0x241a1a, transparent: true, depthWrite: false, opacity: .8, fog: false })); m.userData.keep = true; m.material.rotation = rand(0, TAU); scene.add(m); col.sp.push(m); } BKT.cols.push(col); }
  BKT.plumes.length = 0;   // (the columns take their place)
  // the rock: jagged black outcrops on the plain, lit red from the cracks; Thangorodrim's knees; no moss
  for (let k = 0, n = 0; k < 4000 && n < 70; k++) { const s = rand(-96, 70), x = rand(-96, 96), r = rand(2.5, 7); if (Math.abs(x) < 12 && s < 60 || !clearOf(s, x, r + 3) || Math.hypot((s - AN.RING[0]) / AN.RING[2], (x - AN.RING[1]) / AN.RING[3]) < 1.15) continue; n++; const g0 = at(s, x); pillar(s, x, g0 - 2, g0 + rand(3, 12), r, { ivy: false }); }
  for (let k = 0; k < 30; k++) { const s = rand(74, 98), x = rand(-96, 24), r = rand(10, 16), hi = x < 0 ? rand(10, 40) : rand(2, 12); pillar(s, x, at(s, x) - 4, at(s, x) + hi, r, { mass: true, solid: false, ivy: false }); }
  // lava falling down Thangorodrim's knees behind the fortress
  for (const [s, x] of [[86, -40], [90, 30], [84, 60], [80, -62], [92, -78], [88, -20]]) K.fall(s, x, at(s, x) + 2, AN.LAVA + .5, [-1, 0], 4, true);   // (more of it down the west, where the mountain stands highest)
  // the spikes, all one batch of black iron
  if (spikes.length) { const m = nkInst(spikeG, iron, spikes.map(e => [e[0], e[1], e[2], e[3], e[4], e[5], e[6], e[7], 0])); m.castShadow = true; }
  // the fire's glow under every edge: glows along the cracks near the way
  for (let k = 0, n = 0; k < 3000 && n < 60; k++) { const s = rand(-90, 60), x = rand(-60, 60); if (anCrack(s, x) > .02 || Math.abs(x) < 7) continue; n++; glow(s, x, AN.LAVA + .8, 0xff5a14, rand(6, 10), .55); }
}
// in the fire: burned, and thrown back to where you last stood on rock
function angFireUpdate(dt, B_) {
  // the smoke columns: each puff rising from its column's foot, swelling and leaning on the wind, fading near the top, then starting again
  for (const c of B_.cols || []) { const H = Math.min(90, c.w * 11), n = c.sp.length; c.sp.forEach((m, k) => { const p = ((k / n + T * .035 + c.ph) % 1), q = tw(c.s - p * p * H * .15, c.x + p * p * H * .55, c.y + p * H); m.position.copy(q); const sc = c.w * (1.1 + p * 2.4); m.scale.set(sc, sc, 1); m.material.opacity = Math.min(1, p * 30) * Math.pow(1 - p, .5); }); }
  if (state !== 'play') return; const y = terrainAt(P.s, P.x, true), inF = P.ground && y < AN.LAVA - .2 && P.y < AN.LAVA + .2;
  if (P.ground && !inF && y > AN.LAVA + 1) B_.safe = [P.s, P.x, P.y];
  if (inF) { for (let k = 0; k < 12; k++) bfire(tw(P.s + rand(-.6, .6), P.x + rand(-.6, .6), P.y + rand(0, 1)), 1.4, 3); hurt('burn'); if (state === 'play') { const q = B_.safe || [LV.start[0], LV.start[1], 0]; P.s = q[0]; P.x = q[1]; P.y = q[2] + .1; P.vs = P.vx = P.vy = 0; cam.snap = true; } }
  if (Math.random() < dt * 8) { const s = P.s + rand(-30, 30), x = P.x + rand(-30, 30); if (Math.abs(s) < 96 && Math.abs(x) < 96 && terrainAt(s, x, true) < AN.LAVA - .3) bfire(tw(s, x, AN.LAVA + .1), rand(.8, 1.5), 1.2); }
}
