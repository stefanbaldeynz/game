'use strict';
// =====================================================================
//  EDORAS: the road from the gate in the palisade winds round the hill and up through the town to Meduseld.
//  In four squares on the way the Uruk-hai come over the walls in waves; Lurtz is in
//  the last, before the hall. Gandalf fights the Kingdom Hearts II way (see KH below). With your own files the town
//  and hall are Battle for Middle-earth's, and the Uruk-hai, Lurtz and Théoden are its models.
// =====================================================================
Object.assign(MODEL_SLOTS, { uruk: { height: 1.95, turn: -Math.PI / 2, hide: /forged/i }, lurtz: { height: 2.15, turn: -Math.PI / 2, hide: /forged/i }, theoden: { height: 1.9, turn: -Math.PI / 2 }, berserker: { height: 2.05, turn: -Math.PI / 2, hide: /forged/i }, gandalfw: { height: 1.75, turn: -Math.PI / 2, saberBone: 'B_SWORDBONE', glow: .45 }, saruman: { height: 1.95, turn: -Math.PI / 2 }, warg: { height: 1.6, turn: -Math.PI / 2 } });   // (the Uruk-hai come with the red glow of their Forged Blades upgrade on: left out)
HEROES.theoden = { h: 1.85, hair: 0xd8c8a0, coat: 0x2a5a2a, legs: 0x3a3020, cloak: 0x7a1a14, beard: 0xd8c8a0, sword: true };
// the hill, the road and where everything stands (made once, the same every time)
function edorasLayout() {
  const N = 181, C = 90, TOP = 24, R0 = 68, R1 = 16, TURNS = 1.15, hs = new Float32Array(N * N), g = new Array(N * N).fill('g');
  const rnd = (() => { let s = 5; return () => (s = s * 16807 % 2147483647) / 2147483647; })();
  const bumps = Array.from({ length: 30 }, () => [rnd() * 180 - 90, rnd() * 180 - 90, 6 + rnd() * 14, (rnd() - .5) * 1.6]);
  // a broad cone up to a level top, and rolling plains round it
  const hill = (s, x) => { const d = Math.hypot(s, x); let y = TOP * clamp((R0 - d) / (R0 - R1), 0, 1); for (const [bs, bx, br, bh] of bumps) y += bh * Math.exp(-((s - bs) ** 2 + (x - bx) ** 2) / (br * br)); return y; };
  // the road: in from the south, then round and up the hill on a spiral to the top, climbing as it goes
  const road = [];
  for (let s = -88; s < -R0; s += .5) road.push([s, 0, 0]);
  for (let i = 0; i <= 1400; i++) { const u = i / 1400, a = u * TURNS * TAU, r = R0 - u * (R0 - R1); road.push([-r * Math.cos(a), r * Math.sin(a), TOP * u]); }
  const wB = new Float32Array(N * N), yR = new Float32Array(N * N), cell = (s, x) => [Math.round(C - s), Math.round(C - x)];
  const carve = (s, x, y, half, fall, kind) => {
    const [j0, i0] = cell(s, x), R_ = Math.ceil(half + fall);
    for (let j = j0 - R_; j <= j0 + R_; j++) for (let i = i0 - R_; i <= i0 + R_; i++) {
      if (i < 0 || j < 0 || i >= N || j >= N) continue; const d = Math.hypot(C - j - s, C - i - x), e = clamp((d - half) / fall, 0, 1), w = 1 - e * e * (3 - 2 * e), k = j * N + i;
      if (w > wB[k]) { wB[k] = w; yR[k] = y; } if (kind && d < half - .4) g[k] = kind;
    }
  };
  // the four squares where the Uruk-hai come: inside the gate, on the way up, high on the hill, and before the hall
  const at = u => road[Math.round(clamp(u, 0, 1) * 1400) + (road.length - 1401)];
  const plazas = [[.06, 10, [['u', 'u', 'u']], 'THE GATE!'], [.36, 11, [['u', 'u', 'u'], ['u', 'u', 'u', 'u']], 'URUK-HAI IN THE TOWN!'], [.66, 11, [['u', 'u', 'u', 'u'], ['u', 'u', 'u', 'u']], 'THEY ARE EVERYWHERE!'], [1, 12, [['u', 'u', 'u'], ['L', 'u', 'u']], 'LURTZ!']]
    .map(([u, r, waves, title]) => { const p = at(u); return { s: p[0], x: p[1], y: p[2], r, waves, title, last: u === 1 }; });
  for (const p of road) carve(p[0], p[1], p[2], 3, 4, 'p');
  for (const p of plazas) carve(p.s, p.x, p.y, p.r, 4, 's');
  // the hall on the top, its doors towards the last square; houses beside the road, facing it, each on its own level pad
  const end = road[road.length - 1], dir = Math.atan2(end[1], end[0]);
  const hall = { s: Math.cos(dir) * -2, x: Math.sin(dir) * -2, y: TOP, h: dir, w: 12, d: 22 };
  hall.door = { s: hall.s + Math.cos(dir) * (hall.d / 2 + 1.5), x: hall.x + Math.sin(dir) * (hall.d / 2 + 1.5), y: TOP };
  carve(hall.s, hall.x, TOP, 13, 4, 's');
  const houses = []; let last = -99;
  for (let i = road.length - 1401; i < road.length - 60; i += 4) {
    const [s, x, y] = road[i], [s2, x2] = road[Math.min(road.length - 1, i + 4)], h = Math.atan2(x2 - x, s2 - s);
    for (const side of [-1, 1]) {
      const nh = h + side * Math.PI / 2, hs_ = s + Math.cos(nh) * 9.5, hx = x + Math.sin(nh) * 9.5, r = Math.hypot(hs_, hx);
      if (r > R0 - 4 || r < R1 + 6 || plazas.some(p => Math.hypot(hs_ - p.s, hx - p.x) < p.r + 9) || houses.some(o => Math.hypot(hs_ - o.s, hx - o.x) < 13) || road.some((q, k) => k % 6 === 0 && Math.hypot(hs_ - q[0], hx - q[1]) < 7.5)) continue;
      if (rnd() < .25) continue;
      const hy = TOP * clamp((R0 - r) / (R0 - R1), 0, 1); houses.push({ s: hs_, x: hx, y: hy, h: nh + Math.PI, w: 7, d: 10, k: houses.length }); carve(hs_, hx, hy, 6.5, 4);
    }
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, s = C - j, x = C - i; hs[k] = lerp(hill(s, x), yR[k], wB[k]); }
  // collision: houses and the hall (the box round each turned footprint, a little inside it), the palisade with its gate
  const blocks = [], box = (o, top) => { const c = Math.abs(Math.cos(o.h)), sn = Math.abs(Math.sin(o.h)), es = (o.d * c + o.w * sn) / 2 * .85, ex = (o.d * sn + o.w * c) / 2 * .85; blocks.push([o.s - es, o.s + es, o.x - ex, o.x + ex, o.y + top]); };
  houses.forEach(o => box(o, 6)); box(hall, 12);
  const wallR = R0 + 3;
  for (let a = 0; a < TAU; a += .03) { if (Math.abs(angDiff(a, 0)) < .07) continue; const s = -wallR * Math.cos(a), x = wallR * Math.sin(a); blocks.push([s - .5, s + .5, x - .5, x + .5, hill(s, x) + 4, 'wall', hill(s, x) - 3]); }
  return { field: [-88, 88, -88, 88], start: [-84, 0], terrain: { w: N, h: N, hs, cx: C, cy: C, sea: -999, g }, layout: { blocks, road, plazas, hall, houses, wallR, hill } };
}
function edorasContent(L) {
  const Y = L.layout;

  for (let i = 0; i < Y.road.length; i += 12) { const [s, x, y] = Y.road[i]; if (Y.plazas.some(p => Math.hypot(s - p.s, x - p.x) < p.r + 1)) continue; addApple(s, x, y + .8); }
  Y.houses.forEach((o, i) => { if (i % 2) return; const a = o.h + Math.PI, s = o.s + Math.cos(a) * (o.d / 2 + 1.4) + Math.cos(a + Math.PI / 2) * 2.4, x = o.x + Math.sin(a) * (o.d / 2 + 1.4) + Math.sin(a + Math.PI / 2) * 2.4; addCrate(i % 4 ? 'b' : 'q', s, x, 0, o.y + 4); });
}
// the town, the hall and the plains round them
function buildEdoras(L, TH) {
  const Y = L.layout, T_ = L.terrain, first = scene.children.length, at = (s, x) => terrainAt(s, x, true);
  groundMesh(T_, TX.meadow, (k, sl, y) => k === 'p' ? [.92, .76, .54] : k === 's' ? [.98, .93, .84] : sl > 1.2 ? [.7, .66, .58] : y < 1 ? [.86, .78, .48] : [.64, .78, .42]);   // golden on the plains, greener up the hill
  wideFloor(TX.grass, 0xb8a058, 180, -.3);
  // the White Mountains behind, snow on their peaks
  for (let i = 0; i < 16; i++) { const a = rand(-1.3, 1.3), r = rand(320, 520), h = rand(110, 220), m = gradCone(rand(70, 120), h, 6, 0xf4f4fa, 0x5a5a6a); tw(Math.cos(a) * r, Math.sin(a) * r, h / 2 - 14, m.position); scene.add(m); }
  // the palisade round the foot of the hill, with the gate where the road comes in
  const wallP = PROPS.rbedorwall ? 'rbedorwall' : null, gateP = PROPS.rbgate ? 'rbgate' : null, stakes = [], stakeM = lam(0x7a5a38), tips = [];
  if (wallP) { const len = 8; for (let a = .09; a < TAU - .09; a += len / Y.wallR) { const s = -Y.wallR * Math.cos(a), x = Y.wallR * Math.sin(a); propOne(wallP, s, x, Y.hill(s, x) - .4, a + Math.PI / 2, len); } }
  else for (let a = 0; a < TAU; a += .016) { if (Math.abs(angDiff(a, 0)) < .07) continue; const s = -Y.wallR * Math.cos(a), x = Y.wallR * Math.sin(a), p = tw(s, x, Y.hill(s, x)), h = rand(3.6, 4.4); stakes.push([p.x, p.y + h / 2 - .5, p.z, .32, h, .32]); tips.push([p.x, p.y + h - .3, p.z, .34, .7, .34]); }
  if (stakes.length) { instanced(GEO.cyl, stakeM, stakes); instanced(GEO.cone, stakeM, tips); }
  if (gateP) { propOne(gateP, -Y.wallR, 0, Y.hill(-Y.wallR, 0) - .3, 0, 15);   // (in line with the wall, the road through it)
    if (PROPS.rbwatchtow) for (const x of [-11, 11]) { const s = -Y.wallR + 3; propOne('rbwatchtow', s, x, Y.hill(s, x) - .2, Math.PI / 2, 4.5); Y.blocks.push([s - 1.8, s + 1.8, x - 1.8, x + 1.8, Y.hill(s, x) + 12]); } }
  else for (const x of [-4.6, 4.6]) { const p = tw(-Y.wallR, x, 0); part(GEO_BOX, stakeM, scene, p.x, p.y + 4, p.z, 1.6, 8, 1.6); part(GEO.cone, lam(0x3a5a2a), scene, p.x, p.y + 8.8, p.z, 1.6, 1.8, 1.6); }
  // the banners of Rohan along the road: green, a white horse on each
  const banT = mkTex(32, 64, g => { g.fillStyle = '#2a6a2a'; g.fillRect(0, 0, 32, 64); g.fillStyle = '#f0ead8'; g.beginPath(); g.ellipse(16, 30, 9, 5, -.3, 0, TAU); g.fill(); g.fillRect(8, 33, 2, 9); g.fillRect(21, 33, 2, 9); g.beginPath(); g.ellipse(23, 22, 3, 6, .5, 0, TAU); g.fill(); g.fillStyle = '#c8a040'; g.fillRect(0, 0, 32, 3); g.fillRect(0, 61, 32, 3); }, false);
  const banM = lam(0xffffff, { side: THREE.DoubleSide }); banM.map = banT;
  for (let i = 30; i < Y.road.length; i += 70) { const [s, x, y] = Y.road[i], [s2, x2] = Y.road[Math.min(Y.road.length - 1, i + 3)], h = Math.atan2(x2 - x, s2 - s); for (const side of [-1, 1]) { const ps = s + Math.cos(h + side * Math.PI / 2) * 3.6, px = x + Math.sin(h + side * Math.PI / 2) * 3.6, p = tw(ps, px, at(ps, px)); part(GEO.cyl, stakeM, scene, p.x, p.y + 2.4, p.z, .07, 4.8, .07); const b = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.8), banM); place(b, ps, px, at(ps, px) + 3.5, h); scene.add(b); } }
  // the houses: long timber halls under steep thatch (Battle for Middle-earth's Edoras pieces are its rocks, set out further down)
  const plank = ps1(new THREE.MeshLambertMaterial({ map: TX.planks, color: 0x8a6440 })), thatch = ps1(new THREE.MeshLambertMaterial({ map: TX.thatch, color: 0xd8b070 })), dark = lam(0x4a3220), goldB = lam(0xd8a830, { emissive: 0x3a2800 });
  for (const o of Y.houses) {
    const g = new THREE.Group(); place(g, o.s, o.x, o.y, o.h); scene.add(g);
    part(GEO_BOX, dark, g, 0, -.4, 0, o.w + .4, 1, o.d + .4);                                // the stone and timber footing
    part(GEO_BOX, plank, g, 0, 1.4, 0, o.w, 2.8, o.d);
    const rise = o.w * .7, slope = Math.hypot(o.w / 2 + .6, rise), ang = Math.atan2(rise, o.w / 2 + .6);
    for (const sx of [-1, 1]) { const r = part(GEO_BOX, thatch, g, sx * (o.w / 4 + .15), 2.8 + rise / 2, 0, slope, .4, o.d + 1.2); r.rotation.z = -sx * ang; }
    const gable = new THREE.Shape([new THREE.Vector2(-o.w / 2, 0), new THREE.Vector2(o.w / 2, 0), new THREE.Vector2(0, rise)]);
    for (const sz of [-1, 1]) { const m = part(new THREE.ShapeGeometry(gable), plank, g, 0, 2.8, sz * o.d / 2); m.material.side = THREE.DoubleSide; }
    for (const sx of [-1, 1]) { const b = part(GEO_BOX, goldB, g, sx * .55, 2.8 + rise + .3, -o.d / 2 - .65, .16, 1.5, .1); b.rotation.z = sx * .6; }   // crossed gable boards, carved as horses' heads
    part(GEO_BOX, lam(0x3a2414), g, 0, 1, -o.d / 2 - .05, 1.3, 2, .1);                       // the door, facing the road
  }
  // Meduseld on the top: Battle for Middle-earth's own, or a great hall of dark timber under a golden roof, with a porch on pillars
  { const o = Y.hall;
    if (!(PROPS.rbgoldhall && propOne('rbgoldhall', o.s, o.x, o.y - .2, o.h + Math.PI, o.d * 1.05))) {
      const g = new THREE.Group(); place(g, o.s, o.x, o.y, o.h + Math.PI); scene.add(g);
      part(GEO_BOX, lam(0xb8b0a0), g, 0, .4, 0, o.w + 3, .8, o.d + 3);
      part(GEO_BOX, plank, g, 0, 3.6, 0, o.w, 5.6, o.d);
      const rise = o.w * .55, slope = Math.hypot(o.w / 2 + 1, rise), ang = Math.atan2(rise, o.w / 2 + 1), roofM = lam(0xe0b030, { emissive: 0x4a3000 });
      for (const sx of [-1, 1]) { const r = part(GEO_BOX, roofM, g, sx * (o.w / 4 + .25), 6.4 + rise / 2, 0, slope, .5, o.d + 2); r.rotation.z = -sx * ang; }
      const gable = new THREE.Shape([new THREE.Vector2(-o.w / 2, 0), new THREE.Vector2(o.w / 2, 0), new THREE.Vector2(0, rise)]);
      for (const sz of [-1, 1]) { const m = part(new THREE.ShapeGeometry(gable), goldB, g, 0, 6.4, sz * o.d / 2); m.material.side = THREE.DoubleSide; }
      for (const sx of [-1, -.4, .4, 1]) part(GEO.cyl, goldB, g, sx * o.w * .42, 3.2, -o.d / 2 - 1.6, .3, 6.4, .3);   // the porch
      part(GEO_BOX, roofM, g, 0, 6.6, -o.d / 2 - 1.6, o.w + .6, .4, 3.6);
      part(GEO_BOX, lam(0x5a3a1a, { emissive: 0x1a0e04 }), g, 0, 2, -o.d / 2 - .05, 2.6, 4, .12);   // the great doors
      for (const sx of [-1, 1]) { const b = part(GEO_BOX, goldB, g, sx * .7, 6.4 + rise + .5, -o.d / 2 - 1, .2, 2.2, .14); b.rotation.z = sx * .6; }
    }
  }
  // the well, in the high square
  { const p = Y.plazas[2], a = Math.atan2(p.x, p.s), s = p.s + Math.cos(a) * (p.r + 3), x = p.x + Math.sin(a) * (p.r + 3);
    if (!(PROPS.rbwell && propOne('rbwell', s, x, at(s, x), 0, 3))) { const q = tw(s, x, at(s, x)); part(new THREE.CylinderGeometry(1.2, 1.3, 1, 12), lam(0xa8a090), scene, q.x, q.y + .5, q.z); } }
  // trees and golden grass on the plains, a few trees in the town (Battle for Middle-earth's leafy ones: its 'gldfield' trees are the Gladden Fields' bare ones)
  const treeP = propsOf(['ptree01', 'ptree02']), trees = [], trunks = [], crowns = [], tufts = [], shrubs = [];
  const clearOf = (s, x, r) => !Y.houses.some(o => Math.hypot(s - o.s, x - o.x) < 7 + r) && Math.hypot(s - Y.hall.s, x - Y.hall.x) > 16 && !Y.plazas.some(p => Math.hypot(s - p.s, x - p.x) < p.r + 2 + r) && !Y.road.some((q, k) => k % 5 === 0 && Math.hypot(s - q[0], x - q[1]) < 4 + r);
  // Battle for Middle-earth's Edoras rocks: outcrops breaking through the hillside, and boulders out on the plains
  const rockP = Object.keys(PROPS).filter(n => /^predoras/.test(n));
  for (let i = 0, n = 0; rockP.length && i < 400 && n < 46; i++) {
    const s = rand(-86, 86), x = rand(-86, 86), d = Math.hypot(s, x), sz = d > Y.wallR ? rand(5, 11) : rand(3.5, 7);
    if (Math.abs(d - Y.wallR) < sz / 2 + 4 || Math.abs(s + Y.wallR) < 16 && Math.abs(x) < 16 || !clearOf(s, x, sz / 2 + 1)) continue;
    const pr = propOne(rockP[n % rockP.length], s, x, at(s, x) - sz * .06, rand(0, TAU), sz); n++;
    if (pr && pr.size.y > 1.4) { const e = sz * .3; L.layout.blocks.push([s - e, s + e, x - e, x + e, at(s, x) + pr.size.y * .8]); }
  }
  for (let i = 0; i < 1400; i++) {
    const s = rand(-88, 88), x = rand(-88, 88), d = Math.hypot(s, x), y = at(s, x), p = tw(s, x, y);
    if (Math.abs(d - Y.wallR) < 4 || !clearOf(s, x, 1)) continue;
    if (Math.random() < (d > Y.wallR ? .08 : .03)) { if (treeP.length) trees.push([p.x, p.y, p.z, rand(7, 11), rand(0, TAU)]); else { const k = rand(1, 1.5); trunks.push([p.x, p.y + 1.6 * k, p.z, .25 * k, 3.2 * k, .25 * k]); crowns.push([p.x, p.y + 4 * k, p.z, 1.8 * k, 1.5 * k, 1.8 * k]); } L.layout.blocks.push([s - .4, s + .4, x - .4, x + .4, y + 6]); }
    else { tufts.push([p.x, p.y, p.z, rand(.9, 1.6), rand(0, TAU), d > Y.wallR ? 0xe8d070 : 0xffffff, rand(.8, 1.1)]); if (Math.random() < .1) shrubs.push([p.x, p.y, p.z, rand(.6, 1.1), rand(0, TAU)]); }
  }
  treeP.forEach((n, q) => propScatter(n, trees.filter((_, i) => i % treeP.length === q)));
  if (trunks.length) { instanced(GEO.cyl, lam(0x6a4a2a), trunks); instanced(new THREE.IcosahedronGeometry(1, 1), lam(0x7a9a3a), crowns); }
  if (PROPS.pshrubgdfield01) propScatter('pshrubgdfield01', shrubs, 'h', true);
  scatter(tuftGeo(), lam(0xffffff, { vc: true, side: THREE.DoubleSide }), tufts, true);
  bakeScenery(scene.children.slice(first));
}
THEMES.edoras = natTheme({
  wallTex: TX.turf, floorTex: TX.path, door: 0xc89a40,
  env: { sky: [0x3a78d0, 0x8ab4e0, 0xf0e4c0, 0xffe0a0], fog: [90, 420], fogC: 0xd0dce0, amb: [0x8a8070, .55], hemi: [0xe8f0ff, 0x6a5a2a, .7], sun: [0xfff0d0, 1], east: [0xffe0a0, .2], cloud: 0xffffff, sunDir: [-50, 80, -70] },
  orc: { sk: 0x3a3028, ska: 0x4a3c30, ar: 0x1a1a1e, le: 0x2a2018, met: 0x141418, sc: 1.1 },
  scenery(L) { buildEdoras(L, this); },
});

