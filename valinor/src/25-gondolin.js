'use strict';
// =====================================================================
//  GONDOLIN (see gondolinLayout): white marble and gold from UT2004's Barrens and Crossfire stonework, Arborea's and Antalus's rocks and trees
// =====================================================================
const GD_GATES = [['WOOD', 0x9a6438, .1, .85], ['STONE', 0xc8c4bc, 0, .9], ['BRONZE', 0xd08a48, .8, .35], ['IRON', 0x5a6068, .7, .45], ['SILVER', 0xeef2fa, .95, .2], ['GOLD', 0xffc23a, .85, .25], ['STEEL', 0xa8c4e8, .9, .25]];
const GD_HOUSES = [0x3a6ad8, 0x2aa8e8, 0xfafafa, 0xe8f4ff, 0x2fb04a, 0xffc828, 0x2ad0d8, 0xe0a020, 0xe0402a, 0x8a6a4a, 0x7a4ad8];   // (the banners of the Houses: the Swallow, the Heavenly Arch, the Pillar, the Tower of Snow, the Tree, the Golden Flower, the Fountain, the Harp, the Hammer of Wrath, the Mole, and the King's)
function buildGondolin(L, TH) {
  const Y = L.layout, T_ = L.terrain, first = scene.children.length, sky = TH.env, at = (s, x) => terrainAt(s, x, true), B = Y.blocks, K = UTK.gondolin || null;
  UT_SKY = sky;
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  // --- the looks: Barrens' sandstone become white marble (its picture-writing swapped for plain stone), its gold kept gold; Arborea's rock pale and clean, its leaves bright
  const envT = skyEnv(sky), metal = (c, me, ro, em = 0) => { const m = new THREE.MeshStandardMaterial({ color: c, metalness: me, roughness: ro, emissive: em }); if (envT) { m.envMap = envT; m.envMapIntensity = 1.1; } return ps1(m); };
  const GOLD = K && K.img['BarrensArchitecture.Base.gold01'] ? (() => { const m = surf(utTex(K, 'BarrensArchitecture.Base.gold01', [1.3, .8]), { sky, color: 0xffeab0, rough: .32, metal: .45, bump: .6, env: .9 }); m.emissive.setHex(0x5a3a00); return m; })() : metal(0xffc23a, .5, .3, 0x5a3a00);
  const MARBLE = { tone: [.16, .62], color: 0xf6f1e8, rough: .45, bump: 1.3, env: .35 };
  const marble = tn => /gold/i.test(tn) ? { mat: GOLD } : /wal03BA|bdr0|deco0|wal04BA|wal06BAb|bas15|bdr05/i.test(tn) ? { ...MARBLE, tex: 'BarrensArchitecture.Base.base01BO' } : MARBLE;
  const ROCK = { tone: [.6, .78], color: 0xdcd6cc, rough: .95, bump: 3, env: .05 }, GREEN = { tone: [1.45, .72], rough: .9, bump: 1.2, env: .05 };
  const plantLook = tn => /bark|trunk/i.test(tn) ? { tone: [1.1, .7], color: 0xd8c8b0, rough: .95, bump: 2 } : GREEN;
  const wallT = K ? utTex(K, 'BarrensArchitecture.Walls.wal02BA', MARBLE.tone) : TX.marble, plainT = K ? utTex(K, 'BarrensArchitecture.Base.base01BO', MARBLE.tone) : TX.marble;
  const paveT = K ? utTex(K, 'BarrensArchitecture.Floors.flr02BA', [.5, .6]) : TX.marble;
  const white = surf(wallT, { sky, color: 0xfffdf8, rough: .45, bump: 1.1, env: .4, tri: 4 }), whiteP = surf(plainT, { sky, color: 0xfffdf8, rough: .5, bump: 1, env: .35, tri: 3 });
  const pave = surf(paveT, { sky, color: 0xe4def0, rough: .35, bump: 1.4, env: .45, tri: 2.5 });
  const roofs = [0x3a7ac8, 0x2a9aa0, 0xd8a840, 0x4a9ad0, 0x3ab0a8].map(c => surf(TX.hdPlate || TX.marble, { sky, color: c, rough: .6, bump: 2, tri: 1.6 }));
  const M = stoneKit(sky, [0xfffaf0, 0xeee9e2, 0xdcdae0], B), utTower = (K_, s, x, y, st) => M.tower(s, x, y, st);   /* (the city's walls, towers and houses laid in Weathertop's masonry, white) */
  // --- the ground: the bright meadow of Tumladen, pale rock and snow on the mountains, the white road and stair, the city's paving laid over its levels
  const rockT = K ? utTex(K, 'AntalusTextures.All.AntStoneb', [.55, .72]) : TX.rock;
  groundMesh(T_, TX.meadow, (k, sl, y) => k === 'c' ? (y > 44 ? [1.08, 1.08, 1.1] : [.74, .78, .84]) : k === 'r' ? [.86, .82, .74] : k === 's' || k === 'p' ? [.95, .95, .92] : k === 'h' ? (sl > 1.1 ? [.8, .82, .86] : [.66, .84, .46]) : [.74, .9, .52], 6, t => slopeGround(t, rockT, 1 / 9, 46));
  wideFloor(TX.meadow, 0x8a9a7a, 90, -3, 900);
  { const ring = new THREE.Mesh(new THREE.RingGeometry(GD.KR + 1.2, GD.HR1 + .4, 128, 4), pave); ring.rotation.x = -Math.PI / 2; tw(GD.HS, 0, GD.HY + .05, ring.position); ring.userData.keep = true; scene.add(ring);
    const sq = new THREE.Mesh(new THREE.CircleGeometry(GD.KR + .2, 96), pave); sq.rotation.x = -Math.PI / 2; tw(GD.HS, 0, GD.KY + .05, sq.position); sq.userData.keep = true; scene.add(sq);
    if (K) { const sun = new THREE.Mesh(new THREE.CircleGeometry(4.5, 48), surf(utTex(K, 'BarrensArchitecture.Ceilings.cel04BA', [.35, .6]), { sky, color: 0xfff4d8, rough: .4, bump: 1.4, env: .5 })); sun.rotation.x = -Math.PI / 2; tw(GD.HS - 4, 0, GD.KY + .07, sun.position); sun.userData.keep = true; scene.add(sun); } }   // (a sun of gold and white in the paving, where Gothmog is fought)
  // --- the road from the last gate across the plain to the foot of the Great Stair, white flags along it
  { const pos = [], uv = [], idx = []; let n = 0; for (let s = -160; s <= GD.GS0 + .5; s += 1) { const xc = s < GD.GATES[6] + 2 ? Math.sin(s * .09) * 2.2 : 0, hw = s < GD.GATES[6] + 2 ? 3.4 : 2.8; for (const d of [-hw, hw]) { const p = tw(s, xc + d, at(s, xc + d) + .07); pos.push(p.x, p.y, p.z); uv.push(d > 0 ? 1 : 0, s / 5); } if (n) idx.push((n - 1) * 2, n * 2, (n - 1) * 2 + 1, (n - 1) * 2 + 1, n * 2, n * 2 + 1); n++; }
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); rg.setIndex(idx); rg.computeVertexNormals(); const rm = new THREE.Mesh(rg, surf(paveT, { sky, color: 0xf2ecf8, rough: .4, bump: 1.2, env: .4, tri: 3, side: THREE.DoubleSide })); rm.userData.keep = true; scene.add(rm); }   // (the road, a paved ribbon over the ground)
  // --- the Seven Gates up the ravine, each of its own metal: two great pillars, a lintel, doors thrown open, a crest, fire burning on top
  GD.GATES.forEach((s, k) => {
    const [nm, col, me, ro] = GD_GATES[k], wob = Math.sin(s * .09) * 2.2, y = at(s, wob), M = k === 0 ? surf(TX.planks, { sky, color: 0xc08848, rough: .8, bump: 1.2, env: .05 }) : k === 1 ? whiteP : k === 5 ? GOLD : metal(col, me, ro, k === 6 ? 0x081420 : 0);
    const mlook = tn => /gold/i.test(tn) ? { mat: GOLD } : { mat: M }, w = GD.RW - .3;
    for (const sx of [-1, 1]) {
      utPut(K, 'EgyptPillar_02', s, wob + sx * w, y - .5, 0, [.3, .8, .3], marble, B);
      const br = utPut(K, 'Brazier01BA', s, wob + sx * w, y + 10, 0, 2.2, { mat: M }); const fl = glowSprite(0xffb040, 5, .8); tw(s, wob + sx * w, y + 11.6, fl.position); scene.add(fl);
      const d = new THREE.Group(); place(d, s + 2.6, wob + sx * (w - 2.2), y, sx * 1.25); scene.add(d); part(GEO_BOX, M, d, 0, 4.1, 0, .35, 8.2, 4.6); part(GEO_BOX, GOLD, d, 0, 4.1, 0, .45, .4, 4.7);   // (the doors, swung back)
    }
    const q = tw(s, wob, y + 10); part(GEO_BOX, M, scene, q.x, q.y, q.z, 2 * w + 4.6, 2.4, 3.2); part(GEO_BOX, k === 5 ? whiteP : GOLD, scene, q.x, q.y + 1.3, q.z, 2 * w + 4.6, .35, 3.4);
    utPut(K, 'Sig', s, wob, y + 11.2, 0, .32, { mat: M });
  });
  // --- the ravine's walls: Arborea's cliffs along both sides, boulders and ferns at their feet
  for (let s = -160; s < GD.GATES[6] + 6; s += 6.5) for (const sx of [-1, 1]) {
    const wob = Math.sin(s * .09) * 2.2, x = wob + sx * (GD.RW + 9 + Math.random() * 1.5), n = 1 + Math.abs((s * 7 + sx * 3) | 0) % 6;
    utPut(K, 'cliffwall0' + n, s, x, at(s, wob) - 3, sx > 0 ? Math.PI / 2 : -Math.PI / 2, [.9, 1.5 + Math.random() * .5, .9], ROCK);
    if (Math.random() < .6) utPut(K, 'littlerock01', s + rand(-2, 2), wob + sx * (GD.RW - 1), at(s, wob) - .6, rand(0, TAU), rand(.3, .55), ROCK);
    if (Math.random() < .7) utPut(K, Math.random() < .5 ? 'AbFernA' : 'AbPlantA', s + rand(-3, 3), wob + sx * (GD.RW - 1.5), at(s, wob), rand(0, TAU), rand(1, 1.6), GREEN);
  }
  // --- the Encircling Mountains' feet: great cliffs all round the plain, broken by the ravine
  /* (the mountains' own rock and snow: see slopeGround) */
  // --- Tumladen: groves of pines and broad trees, boulders, flowers in drifts, tall grass (kept off the road, the stair, the squares and the hill)
  const clear = (s, x, r) => Math.abs(x) < 7 + r && s > GD.GATES[6] && s < GD.GS0 + 4 || Math.abs(x) < GD.SW + 4 + r && s > GD.GS0 - 5 && s < 12 || Math.hypot(s - GD.HS, x) < GD.HR0 + 3 + r || Y.plazas.some(p => Math.hypot(s - p.s, x - p.x) < p.r + 2 + r) || Math.hypot(s - GD.RC[0], x - GD.RC[1]) > GD.RR - 2;
  const treeN = [['AntTreeSmall', 1.4], ['AntTreeb', 1], ['AntTreeSmallGroup', 1], ['AntTwoTrees', 1.1], ['AbTreeB', .24], ['AbTreeG', .22], ['AntTreeSmall', 1.5]], groves = [];
  for (let k = 0; k < 14; k++) { const a = rand(0, TAU), r = rand(30, GD.RR - 14); groves.push([GD.RC[0] + Math.cos(a) * r, GD.RC[1] + Math.sin(a) * r, rand(8, 16)]); }
  let nt = 0; for (const [gs, gx, gr] of groves) for (let k = 0; k < 12 && nt < 150; k++) { const s = gs + rand(-gr, gr), x = gx + rand(-gr, gr); if (clear(s, x, 2)) continue; const [n, tk] = treeN[(k + Math.abs(gs | 0)) % treeN.length]; utPut(K, n, s, x, at(s, x) - .2, rand(0, TAU), rand(.85, 1.25) * tk, plantLook); if (!K) { const q = tw(s, x, at(s, x)); part(GEO.cyl, lam(0x6a5038), scene, q.x, q.y + 2.5, q.z, .3, 5, .3); part(GEO.cone, lam(0x2e8a3c), scene, q.x, q.y + 6.5, q.z, 2.2, 7, 2.2); } B.push([s - .5, s + .5, x - .5, x + .5, at(s, x) + 8, 'wall', at(s, x) - 2]); nt++; }
  for (let k = 0; k < 40; k++) { const a = rand(0, TAU), r = rand(GD.RR - 16, GD.RR - 4), s = GD.RC[0] + Math.cos(a) * r, x = GD.RC[1] + Math.sin(a) * r; if (Math.abs(angDiff(a, Math.PI)) < .2) continue; utPut(K, ['ARockBunchedA', 'ARockBunchedAHigh', 'AntRockAHigh', 'littlerock01'][k % 4], s, x, at(s, x) - .6, rand(0, TAU), rand(.5, 1), k % 4 < 2 ? GREEN : ROCK); }
  { const tufts = [], blooms = [], grass = [], FL = [0xffe040, 0xff6aa0, 0xffffff, 0x7ac0ff, 0xff8a30, 0xc890ff];
    for (let k = 0; k < 12000; k++) { const s = rand(-118, 104), x = rand(-110, 110); if (clear(s, x, 0)) continue; const p = tw(s, x, at(s, x)), d = Math.sin(s * .05) * Math.cos(x * .06) + Math.sin(s * .13 + x * .08) * .5;
      if (d > .55) blooms.push([p.x, p.y + .25, p.z, rand(.12, .2), 0, FL[Math.abs((s * .3 + x * .2) | 0) % FL.length]]); else if (k % 3) tufts.push([p.x, p.y, p.z, rand(.9, 1.6), rand(0, TAU), 0xffffff, rand(.9, 1.15)]); else grass.push([p.x, p.y, p.z, rand(.8, 1.3), rand(0, TAU)]); }
    scatter(tuftGeo(), lam(0xffffff, { vc: true, side: THREE.DoubleSide }), tufts, true); scatter(new THREE.IcosahedronGeometry(1, 0), lam(0xffffff, { emissive: 0x202020 }), blooms, true);
    const gt = K && utTex(K, 'TowerTerrain.General.TowerGrassA_t', [1.5, .75]);
    if (gt) { const gm = ps1(new THREE.MeshLambertMaterial({ map: gt, color: 0xc8f0a0, alphaTest: .45, side: THREE.DoubleSide })), gg = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), gi = new THREE.InstancedMesh(gg, gm, grass.length * 2), Q = new THREE.Quaternion(), S3 = new V3(), P3 = new V3();
      grass.forEach((d, i) => { for (let c = 0; c < 2; c++) { Q.setFromAxisAngle(UPV, d[4] + c * Math.PI / 2); _m4.compose(P3.set(d[0], d[1], d[2]), Q, S3.set(d[3] * 1.3, d[3], 1)); gi.setMatrixAt(i * 2 + c, _m4); } }); gi.frustumCulled = false; scene.add(gi); } }
  // --- the Great Stair: white steps up a causeway faced with marble, a rail of posts, statues of the Elf-lords on plinths, fire in bowls
  { const st1 = GD.HS - GD.HR1 + .5, n = 60, run = (st1 - GD.GS0) / n;
    for (let i = 0; i < n; i++) { const s = GD.GS0 + (i + .5) * run, y = GD.HY * (i + 1) / n, q = tw(s, 0, y - .25); part(GEO_BOX, whiteP, scene, q.x, q.y, q.z, GD.SW * 2, .5, run + .02); part(GEO_BOX, white, scene, q.x, q.y + .2, q.z - run * .45, GD.SW * 2 + .05, .12, .14); }
    for (const sx of [-1, 1]) {
      for (let s = GD.GS0; s < st1; s += 3) { const y = GD.HY * clamp((s - GD.GS0) / (st1 - GD.GS0), 0, 1), g0 = at(s, sx * (GD.SW + 2.5)), q = tw(s, sx * (GD.SW + .35), (y + g0) / 2 - .5); part(GEO_BOX, white, scene, q.x, q.y, q.z, .7, y - g0 + 1, 3.02); utPut(K, 'PilL1', s, sx * (GD.SW + .35), y + 1.1, 0, .4, marble); }
      const rl = tw((GD.GS0 + st1) / 2, sx * (GD.SW + .35), GD.HY / 2 + 2), rail = part(GEO_BOX, GOLD, scene, rl.x, rl.y, rl.z, .22, .16, Math.hypot(st1 - GD.GS0, GD.HY) + .4); rail.rotation.x = -Math.atan2(GD.HY, st1 - GD.GS0);
      for (let k = 0; k < 4; k++) { const s = GD.GS0 + 5 + k * 12, y = GD.HY * clamp((s - GD.GS0) / (st1 - GD.GS0), 0, 1); const q = tw(s, sx * (GD.SW + 1.6), y); part(GEO_BOX, whiteP, scene, q.x, q.y + .5, q.z, 2.2, 1, 2.2); utPut(K, k % 2 ? 'MiscStatue02BA' : 'MiscStatue01BA', s, sx * (GD.SW + 1.6), y + 1 + (k % 2 ? 238 : 196) * UT_SC * 1.3, sx > 0 ? -Math.PI / 2 : Math.PI / 2, 1.3, marble); }
    }
    for (const sx of [-1, 1]) { utPut(K, 'Brazier01BA', GD.GS0 - 1, sx * (GD.SW + 1), at(GD.GS0 - 1, sx * (GD.SW + 1)) + 1.2, 0, 2.4, { mat: GOLD }); const f = glowSprite(0xffb040, 4, .8); tw(GD.GS0 - 1, sx * (GD.SW + 1), at(GD.GS0 - 1, sx * (GD.SW + 1)) + 2.6, f.position); scene.add(f); }
  }
  // --- the city wall round the top of the hill: Crossfire's carved wall blocks, white, with round towers and their golden domes, banners of the Houses flying; the gate to the south
  const WR = GD.HR1 - .4, NW = 34, gateA = Math.PI;
  for (let k = 0; k < NW; k++) {
    const a = k / NW * TAU, s = GD.HS + Math.cos(a) * WR, x = Math.sin(a) * WR; if (Math.abs(angDiff(a, gateA)) < .12) continue;
    M.ring(GD.HS, 0, WR, GD.HY - 3, 10.5, 1.8, { a0: a - Math.PI / NW, a1: a + Math.PI / NW, cren: true, solid: false });
    for (const d of [-2.6, 0, 2.6]) { const bs = s - Math.sin(a) * d, bx = x + Math.cos(a) * d; B.push([bs - 1.4, bs + 1.4, bx - 1.4, bx + 1.4, GD.HY + 7.5, 'wall', GD.HY - 30]); }
  }
  for (let k = 0; k < 12; k++) {
    const a = (k + .5) / 12 * TAU + .04; if (Math.abs(angDiff(a, gateA)) < .3) continue;
    const s = GD.HS + Math.cos(a) * (WR + .6), x = Math.sin(a) * (WR + .6), top = utTower(K, s, x, GD.HY - 3, [[3.2, 5], [3.2, 5], [2.8, 4]], marble, B);
    utPut(K, 'RoofRound', s, x, top, 0, [.46, .22, .46], marble); if (k % 2) crystal(s, x, top + 1.6, 1.9, 12); else spire(s, x, top + 1.9, 3.6, 8, GOLD); flagPole(s, x, top + 11.5, GD_HOUSES[k % GD_HOUSES.length]);
  }
  // the gate: two great towers, a gilded arch between them, the doors of steel thrown open
  { const s = GD.HS - WR, gw = 5.2;
    for (const sx of [-1, 1]) { const top = utTower(K, s, sx * (gw + 3.4), GD.HY - 3, [[4, 6], [4, 6], [3.4, 5]], marble, B); utPut(K, 'RoofRound', s, sx * (gw + 3.4), top, 0, [.58, .25, .58], marble); spire(s, sx * (gw + 3.4), top + 2.2, 4.4, 10, roofs[0]); flagPole(s, sx * (gw + 3.4), top + 14, 0xfafafa); longBanner(s - 4.2, sx * (gw + 3.4), top - 2, 9, GD_HOUSES[10]); }
    const q = tw(s, 0, GD.HY + 8.5); part(GEO_BOX, white, scene, q.x, q.y, q.z, gw * 2 + 2, 3, 3); part(GEO_BOX, GOLD, scene, q.x, q.y - 1.6, q.z - 1.55, gw * 2 + 2, .4, .2); utPut(K, 'Sig', s - 1, 0, GD.HY + 10, 0, .38, marble);
    const stl = surf(TX.hdPlate || TX.marble, { sky, color: 0x9aa8c0, rough: .35, bump: 2, metal: .5, env: .8, tri: 2 }); for (const sx of [-1, 1]) { const d = new THREE.Group(); place(d, s + 2.4, sx * (gw - .2), GD.HY, sx * 1.3); scene.add(d); part(GEO_BOX, stl, d, 0, 3.6, 0, .3, 7.2, 5); part(GEO_BOX, GOLD, d, 0, 3.6, 0, .4, .3, 5.1); } }
  // --- the houses of the city on the ring inside the wall: white blocks carved with friezes under roofs of blue and gold, round towers among them, streets running out from the square
  { const lots = [];
    for (const ring of [0, 2]) { const r = GD.KR + 5 + ring * 5.6, n = Math.floor(TAU * r / 7.4); for (let k = 0; k < n; k++) { const a = (k + ring * .5) / n * TAU, s = GD.HS + Math.cos(a) * r, x = Math.sin(a) * r;
      if (Math.abs(angDiff(a, gateA)) < .32 || [0, 1.57, 4.71, 2.36, 3.93, .78, 5.5].some(st => Math.abs(angDiff(a, st)) < .07) || Y.plazas.some(p => Math.hypot(s - p.s, x - p.x) < p.r + 2.5)) continue; lots.push([s, x, a, r, k]); } }
    lots.forEach(([s, x, a, r, k], i) => {
      const kind = (i * 7 + k) % 9, hh = 4.4 + (i * 13 % 5) * .7;
      if (kind === 0) { const top = utTower(K, s, x, GD.HY - .2, [[2.2, hh], [1.9, 3.5 + (i % 3) * 3]], marble, B); crystal(s, x, top, 1.5, 9 + (i % 2) * 4); return; }
      const w = 4.6 + (i % 3) * .5; M.house(s, x, w, w * .86, hh, a + Math.PI, GD.HY - .2, [0x3a7ac8, 0x2a9aa0, 0xc89a38, 0x4a9ad0, 0x3ab0a8][(i * 3 + kind) % 5]);
      B.push([s - w / 2 + .3, s + w / 2 - .3, x - w / 2 + .3, x + w / 2 - .3, GD.HY + hh, 'wall', GD.HY - 2]);
      if (i % 5 === 0) longBanner(s - Math.cos(a) * (w / 2 + .1), x - Math.sin(a) * (w / 2 + .1), GD.HY + hh - .3, 3, GD_HOUSES[i % 10]);
    });
    for (let k = 0; k < 18; k++) { const a = rand(0, TAU), r = rand(GD.KR + 3, GD.HR1 - 3), s = GD.HS + Math.cos(a) * r, x = Math.sin(a) * r; if (Math.abs(angDiff(a, gateA)) < .3 || lots.some(l => Math.hypot(l[0] - s, l[1] - x) < 4) || Y.plazas.some(p => Math.hypot(s - p.s, x - p.x) < p.r + 1)) continue; utPut(K, 'AbTreeA', s, x, GD.HY, rand(0, TAU), .8, plantLook); }
  }
  // --- the ring of gardens between the houses, as in the painting of the city: lawns between the streets edged in white, beds of flowers, domed halls of green glass
  { const G0 = GD.KR + 8, G1 = GD.KR + 13.4, ST = [0, .78, 1.57, 2.36, Math.PI, 3.93, 4.71, 5.5], lawn = surf(TX.meadow, { sky, color: 0xb8f08a, rough: .9, bump: 1.2, side: THREE.DoubleSide }), kerbM = whiteP;
    for (let i = 0; i < ST.length; i++) { const a0 = ST[i] + (ST[i] === Math.PI ? .34 : .1), a1 = (i + 1 < ST.length ? ST[i + 1] : TAU) - ((i + 1 < ST.length ? ST[i + 1] : TAU) === Math.PI ? .34 : .1); if (a1 <= a0) continue;
      const rg = new THREE.Mesh(new THREE.RingGeometry(G0, G1, Math.max(6, Math.round((a1 - a0) * 30)), 1, a0 + Math.PI / 2, a1 - a0), lawn); rg.rotation.x = Math.PI / 2; tw(GD.HS, 0, GD.HY + .07, rg.position); rg.userData.keep = true; scene.add(rg);
      for (const rr of [G0, G1]) for (let a = a0 + .5 / rr; a < a1; a += 1 / rr) M.put(GD.HS + Math.cos(a) * rr, Math.sin(a) * rr, GD.HY + .14, 1.04, .28, .42, a); }   // (a low kerb of white stone, to step over)
    const FL = [0xffe040, 0xff6aa0, 0xffffff, 0x7ac0ff, 0xff8a30, 0xc890ff], beds = []; for (let k = 0; k < 1400; k++) { const a = rand(0, TAU), r = rand(G0 + .6, G1 - .6); if (ST.some(st => Math.abs(angDiff(a, st)) < (st === Math.PI ? .4 : .16))) continue; const band = Math.sin(a * 22) * Math.sin(r * 1.7); if (band < .2) continue; const q = tw(GD.HS + Math.cos(a) * r, Math.sin(a) * r, GD.HY + .25); beds.push([q.x, q.y, q.z, rand(.12, .2), 0, FL[(Math.abs(Math.round(a * 22)) + (r > (G0 + G1) / 2 ? 2 : 0)) % FL.length]]); }
    scatter(new THREE.IcosahedronGeometry(1, 0), lam(0xffffff, { emissive: 0x202020 }), beds, true);
    const glass = new THREE.MeshStandardMaterial({ color: 0x5ad0c0, metalness: .35, roughness: .18, emissive: 0x0a3a34 }); if (envT) { glass.envMap = envT; glass.envMapIntensity = 1.4; }
    for (let k = 0; k < 8; k++) { const a = (k + .5) / 8 * TAU, r = (G0 + G1) / 2, s = GD.HS + Math.cos(a) * r, x = Math.sin(a) * r; if (Math.abs(angDiff(a, gateA)) < .3 || Y.plazas.some(p => Math.hypot(s - p.s, x - p.x) < p.r + 3)) continue; const q = tw(s, x, GD.HY);
      part(new THREE.CylinderGeometry(2.5, 2.6, 3.4, 24), white, scene, q.x, q.y + 1.7, q.z); part(new THREE.CylinderGeometry(2.75, 2.75, .35, 24), GOLD, scene, q.x, q.y + 3.5, q.z); part(new THREE.SphereGeometry(2.6, 24, 12, 0, TAU, 0, Math.PI / 2), glass, scene, q.x, q.y + 3.6, q.z); part(new THREE.ConeGeometry(.22, 1.6, 8), GOLD, scene, q.x, q.y + 6.9, q.z);
      for (let d = 0; d < 6; d++) { const da = d / 6 * TAU, w = part(GEO_BOX, lam(0x2a5a7a, { emissive: 0x0a2030 }), scene, q.x + Math.cos(da) * 2.56, q.y + 1.9, q.z + Math.sin(da) * 2.56, .5, 1.8, .5); w.rotation.y = -da; }
      B.push([s - 2.2, s + 2.2, x - 2.2, x + 2.2, GD.HY + 3.6, 'wall', GD.HY - 2]); }
  }
  M.steps(GD.HS - GD.KR - 7, GD.HS - GD.KR + .6, 0, 6, GD.HY + .02, GD.KY + .08, 16);   // (the stair up to the King's Square)
  M.arch(GD.HS - WR, 0, GD.HY, Math.PI, 4.8, 8.4, 1.7);   // (the stones of the city gate's arch)
  // --- the King's Square: its terrace wall and stair, a ring of great pillars, the fountain, Glingal and Belthil, and Turgon's tower over all
  for (let k = 0; k < 28; k++) { const a = k / 28 * TAU, s = GD.HS + Math.cos(a) * (GD.KR + .6), x = Math.sin(a) * (GD.KR + .6); if (Math.abs(angDiff(a, gateA)) < .14) continue;
    M.ring(GD.HS, 0, GD.KR + .6, GD.HY - .5, GD.KY - GD.HY + 1.6, 1, { a0: a - Math.PI / 28, a1: a + Math.PI / 28, solid: false }); for (const d of [-1.6, 0, 1.6]) { const bs = s - Math.sin(a) * d, bx = x + Math.cos(a) * d; B.push([bs - .8, bs + .8, bx - .8, bx + .8, GD.KY + 1, 'wall', GD.HY - 2]); }
    if (k % 2 === 0) utPut(K, 'PilL1', s, x, GD.KY + 1.4, a, .45, marble); }
  for (let k = 0; k < 16; k++) { const a = (k + .5) / 16 * TAU, s = GD.HS + Math.cos(a) * (GD.KR - 2), x = Math.sin(a) * (GD.KR - 2); if (Math.abs(angDiff(a, gateA)) < .25 || Math.abs(angDiff(a, 0)) < .3) continue; utPut(K, 'PillarBig', s, x, GD.KY + 528 * UT_SC * .44, a, .44, marble, Object.assign(B, { shrink: .4 })); }
  B.shrink = 0;
  // the fountain: a broad basin, a pillar with a golden bowl on it, the water leaping up and falling back in spray
  { const fs = GD.HS + 6, q = tw(fs, 0, GD.KY); const lip = new THREE.Mesh(new THREE.TorusGeometry(4.2, .45, 10, 48), white); lip.rotation.x = Math.PI / 2; lip.position.set(q.x, q.y + .55, q.z); scene.add(lip);
    const wt = TX.sea.clone(); wt.needsUpdate = true; wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(3, 3); TH.flow = wt; const wm = new THREE.MeshPhongMaterial({ map: wt, color: 0x6ad8ff, emissive: 0x0a3a5a, specular: 0xffffff, shininess: 80, transparent: true, opacity: .88 });
    const pool = new THREE.Mesh(new THREE.CircleGeometry(4, 40), wm); pool.rotation.x = -Math.PI / 2; pool.position.set(q.x, q.y + .7, q.z); pool.userData.keep = true; scene.add(pool);
    utPut(K, 'PilUp', fs, 0, GD.KY + 144 * UT_SC * .42, 0, .42, marble); utPut(K, 'Brazier01BA', fs, 0, GD.KY + 2.4, 0, 1.4, { mat: GOLD });
    const jet = new THREE.Mesh(new THREE.CylinderGeometry(.12, .35, 6, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xc8f4ff, transparent: true, opacity: .55, depthWrite: false })); jet.position.set(q.x, q.y + 6, q.z); jet.userData.keep = true; scene.add(jet);
    B.push([fs - 4.4, fs + 4.4, -4.4, 4.4, GD.KY + 1, 'wall', GD.KY - 2]); TH.gdFount = { s: fs, x: 0, y: GD.KY, jet }; }
  // Glingal and Belthil: Arborea's broad tree, its leaves of light, gold and silver, in marble planters, glowing
  TH.gdTrees = [];
  for (const [sx, col, em] of [[-1, 0xffd040, 0x8a5a00], [1, 0xc8dcff, 0x3a4a7a]]) {
    const s = GD.HS + 6, x = sx * 10, q = tw(s, x, GD.KY); part(new THREE.CylinderGeometry(2.6, 2.8, 1, 24), white, scene, q.x, q.y + .5, q.z);
    const lk = tn => /bark|trunk/i.test(tn) ? { tone: [.3, .6], color: sx < 0 ? 0xf0e0c0 : 0xf4f4ff, rough: .6, bump: 1.5 } : { tone: [.2, .6], color: col, emissive: em };
    utPut(K, 'AbTreeA', s, x, GD.KY + .9, sx * .8, sx < 0 ? 3.1 : 2.1, lk);   // (Glingal, the golden, the greater: in the painting it stands over the city beside the tower)
    { const cr = [], CH_ = sx < 0 ? [12, 22, 7] : [8, 15, 4.5]; for (let k = 0; k < (sx < 0 ? 260 : 120); k++) { const a = rand(0, TAU), rr = Math.sqrt(Math.random()) * CH_[2], q2 = tw(s + Math.cos(a) * rr, x + Math.sin(a) * rr, GD.KY + rand(CH_[0], CH_[1]) - rr * .3); cr.push([q2.x, q2.y, q2.z, rand(.25, .5), rand(.12, .25), rand(.3, .55), rand(0, 3)]); } instanced(GEO.ico, lam(col, { emissive: em }), cr);
      for (let k = 0; k < 4; k++) { const g = glowSprite(col, sx < 0 ? 14 : 8, .3); tw(s + rand(-3, 3), x + rand(-3, 3), GD.KY + (sx < 0 ? 17 : 12), g.position); scene.add(g); } }
    if (!K) { part(GEO.cyl, lam(0xf0e8d8), scene, q.x, q.y + 4, q.z, .5, 7, .5); part(GEO.ico, lam(col, { emissive: em }), scene, q.x, q.y + 9, q.z, 4.5, 3.5, 4.5); }
    for (let k = 0; k < 4; k++) { const g = glowSprite(col, rand(5, 8), .45); g.position.set(q.x + rand(-2.5, 2.5), q.y + rand(7, 12), q.z + rand(-2.5, 2.5)); scene.add(g); }
    B.push([s - 2.6, s + 2.6, x - 2.6, x + 2.6, GD.KY + 1, 'wall', GD.KY - 2]); TH.gdTrees.push({ s, x, y: GD.KY, col });
  }
  // Turgon's tower: storeys of curved white wall narrowing as they rise, a golden dome and spire, the King's banners hanging from it, a light at its top
  { const ts = GD.HS + 14, top = utTower(K, ts, 0, GD.KY, [[5.6, 9], [4.8, 9], [4, 9], [3.2, 9], [2.6, 7]], marble, B);
    for (const yy of [GD.KY + 9, GD.KY + 18, GD.KY + 27, GD.KY + 36]) { const q = tw(ts, 0, yy); const band = new THREE.Mesh(new THREE.TorusGeometry(yy < GD.KY + 10 ? 5.6 : yy < GD.KY + 19 ? 4.8 : yy < GD.KY + 28 ? 4 : 3.2, .3, 8, 48), GOLD); band.rotation.x = Math.PI / 2; band.position.copy(q); scene.add(band); }
    utPut(K, 'RoofRound', ts, 0, top, 0, [.42, .9, .42], { mat: GOLD }); const sp = tw(ts, 0, top + 9.5); part(new THREE.ConeGeometry(.9, 9, 12), GOLD, scene, sp.x, sp.y, sp.z);
    const star = glowSprite(0xfff4c0, 16, .85); tw(ts, 0, top + 15, star.position); scene.add(star); TH.gdStar = star;
    for (const a of [-.5, .5, Math.PI - .5, Math.PI + .5]) longBanner(ts - Math.cos(a) * 5.8, Math.sin(a) * 5.8, GD.KY + 26, 14, a > 2 ? 0xfafafa : GD_HOUSES[10]);
    const dq = tw(ts - 5.7, 0, GD.KY + 2.6); part(GEO_BOX, GOLD, scene, dq.x, dq.y, dq.z, 3, 5.2, .4); }
  // banners on poles round the square, the colours of the Houses
  for (let k = 0; k < 10; k++) { const a = (k + .5) / 10 * TAU + .3; if (Math.abs(angDiff(a, gateA)) < .3) continue; flagPole(GD.HS + Math.cos(a) * (GD.KR - .5), Math.sin(a) * (GD.KR - .5), GD.KY + 7, GD_HOUSES[k]); }
  function crystal(s, x, y, r, h) { const q = tw(s, x, y); part(new THREE.ConeGeometry(r, h, 16), white, scene, q.x, q.y + h / 2, q.z); part(new THREE.CylinderGeometry(r * .55, r * .55, .3, 16), GOLD, scene, q.x, q.y + h * .42, q.z); const c = part(new THREE.OctahedronGeometry(1), lam(0xa8e4ff, { emissive: 0x3a8ac8 }), scene, q.x, q.y + h + .9, q.z, r * .38, 1.3, r * .38); const g = glowSprite(0x9ad8ff, 3.4, .7); g.position.set(q.x, q.y + h + .9, q.z); scene.add(g); }   // (a slender spire tipped with a crystal shining blue)
  function spire(s, x, y, r, h, m) { const q = tw(s, x, y); part(new THREE.ConeGeometry(r, h, 20), m, scene, q.x, q.y + h / 2, q.z); part(GEO.sph, GOLD, scene, q.x, q.y + h + .25, q.z, r * .1 + .1, r * .1 + .1, r * .1 + .1); }
  function flagPole(s, x, y, col) { const q = tw(s, x, y); part(GEO.cyl, GOLD, scene, q.x, q.y - 2, q.z, .09, 4.2, .09); const f = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.4), lam(col, { side: THREE.DoubleSide, emissive: 0x141414 })); f.position.set(q.x, q.y - .8, q.z + 1.25); f.rotation.y = Math.PI / 2; f.userData.keep = true; scene.add(f); (TH.gdFlags = TH.gdFlags || []).push(f); }
  function longBanner(s, x, y, len, col) { const q = tw(s, x, y), g = new THREE.Group(); g.position.copy(q); g.rotation.y = Math.atan2(q.x - tw(GD.HS, 0, 0).x, q.z - tw(GD.HS, 0, 0).z); scene.add(g); part(new THREE.PlaneGeometry(2, len).translate(0, -len / 2, 0), lam(col, { side: THREE.DoubleSide, emissive: 0x101010 }), g, 0, 0, .3); part(GEO_BOX, GOLD, g, 0, 0, .3, 2.3, .18, .18); part(new THREE.ConeGeometry(1, .8, 3).rotateZ(Math.PI), lam(col, { side: THREE.DoubleSide }), g, 0, -len - .35, .3, 1, 1, .05); }
  // --- smoke rising far off over the north of the city, where the dragons of Morgoth are already in it
  M.flush();
  TH.gdSmoke = [[GD.HS + 30, -24], [GD.HS + 26, 30], [GD.HS + 36, 6]];
  bakeScenery(scene.children.slice(first));
}
function updateGondolin(dt, TH) {
  const F = TH.gdFount;
  if (F) { F.jet.scale.y = 1 + Math.sin(T * 6) * .06; const p = tw(F.s, F.x, F.y + 9); if (Math.random() < dt * 30) fx.spawn(p.x + rand(-.2, .2), p.y, p.z + rand(-.2, .2), rand(-2.4, 2.4), rand(1, 3), rand(-2.4, 2.4), rand(.9, 1.4), .22, .08, [.85, .97, 1], [.5, .8, 1], 9, .4); }
  for (const t of TH.gdTrees || []) if (Math.random() < dt * 6) { const p = tw(t.s + rand(-4, 4), t.x + rand(-4, 4), t.y + rand(7, 13)); const c = new THREE.Color(t.col); fx.spawn(p.x, p.y, p.z, rand(-.3, .3), rand(-.6, -.2), rand(-.3, .3), rand(2.5, 4), .2, .05, [c.r, c.g, c.b], [1, 1, 1], 0, .5); }
  if (TH.gdStar) TH.gdStar.material.opacity = .7 + Math.sin(T * 2.2) * .15;
  for (const f of TH.gdFlags || []) f.rotation.x = Math.sin(T * 3 + f.position.x) * .12;
  for (const [s, x] of TH.gdSmoke || []) if (Math.random() < dt * 3) smoke.spawn(...tw(s + rand(-2, 2), x + rand(-2, 2), GD.HY + 4).toArray(), rand(-.3, .3), rand(2, 3.5), rand(-.3, .3), rand(5, 8), 2.5, 9, [.5, .48, .46], [.8, .8, .82], -.2, .1);
  // the names of the Seven Gates, as you pass through each
  if (state === 'play') { const k = GD.GATES.findIndex(s => P.s > s && P.s < s + 3); if (k >= 0 && TH.gdGate !== k) { TH.gdGate = k; banner(`THE SEVEN GATES: THE GATE OF ${GD_GATES[k][0]}`, 2.2); if (k === 6) setTimeout(() => banner('TUMLADEN: THE HIDDEN CITY OF GONDOLIN', 3), 2400); } }
}
function resetWrath() { Object.assign(WR, { ang: 0, rad: 165, y: WR_C.Y, vr: 0, va: 0, spin: 1, vy: 0, rollT: 0, rollCD: 0, shotCD: 0, said: 0, won: false, boss: null, bolts: [] }); }
// --- The Watcher in the Water: before the Doors of Durin, by moonlight, on the paved shore of the black lake. It bursts up through the stones into a crater of broken slabs and
//     churning water, as Battle for Middle-earth's Watcher does: only the top of its head out of the pool, its long tentacles sprawling out over the shore on every side. It's
//     fought like a many-headed beast: each tentacle must be cut down when it comes down to the stones: they slam along a red line (and lie there a moment: strike), sweep
//     round a red fan, or burst up under you on a red circle. Beaten limp, STRIKE THE EYE sends the blow up the tentacle into it. Hurt, it grows more arms and spits; badly
//     hurt, it heaves itself up over the rim at you, and can be struck there too. Beat it and the Doors open.
function watcherLayout() {
  const cs = 30, cx = 0, bases = [Math.PI, Math.PI - .5, Math.PI + .5, Math.PI - 1, Math.PI + 1, Math.PI - 1.35, Math.PI + 1.35, Math.PI - .25].map(a => [cs + Math.cos(a) * 6.5, cx + Math.sin(a) * 6.5, a]);   // (it rises out of the lake just off the shore; its arms come up out of the shallows along the edge)
  const blocks = [[-6, -4.4, -18.5, -16.5, 1.3, 'wall', -1], [-14, -12, 17, 19.5, 1.7, 'wall', -1]];
  return { field: [-18, 22, -21, 21], start: [-15, 0], layout: { blocks, bases, crater: [cs, cx], door: [-3, -20.6], plazas: [{ s: 8, x: 0, y: 0, r: 16, waves: [['V']], title: 'THE WATCHER IN THE WATER!', boss: true, last: true, breach: [cs, cx], bossHp: 1000, noAdds: true }], crater: [cs, cx] } };
}
function watcherContent() { for (const [k, s, x] of [['q', -13, 7], ['su', -13, -7], ['b', -9, 14], ['q', -9, -14]]) addCrate(k, s, x, 0, 4); }
function makeTentacle() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); const SK = lam(0x2a3a30, { emissive: 0x040a06 }), SK2 = lam(0x4a5a48), N = 11, segs = [];
  for (let k = 0; k < N; k++) { const r = lerp(.72, .16, k / (N - 1)), m = part(new THREE.CylinderGeometry(r * .9, r, 1, 8), SK, scene, 0, 0, 0); m.visible = false; m.userData.keep = true; const su = part(GEO.sph, SK2, m, 0, 0, r * .9, .3, .12, .3); su.scale.set(r * .55, .12, r * .55); segs.push(m); }
  const shadow = new THREE.Group(); scene.add(root); root.visible = false; const M = { root, body, segs, shadow }; addSkin(M, 'tentacle', body, root); if (M.skin) M.skin.temp = true; return M;
}
// the tentacle's arm, drawn as a chain from its root in the water through a bend to its tip
function tnDraw(u) {
  const M = u.m, own = !!(M.skin && M.skin.obj), b = u.base, tip = u.tip, c = [lerp(b[0], tip[0], .55) + (u.bendS || 0), lerp(b[1], tip[1], .55) + (u.bendX || 0), Math.max(tip[2], 0) * .6 + u.arch]; const N = M.segs.length; let prev = null; const yw = u.rootY;
  M.root.visible = own && !u.sunk; if (own) { place(M.root, b[0], b[1], yw - .5, Math.atan2(u.tgtX - b[1], u.tgtS - b[0])); }
  for (let k = 0; k <= N; k++) { const t = k / N, a = 1 - t, s = a * a * b[0] + 2 * a * t * c[0] + t * t * tip[0], x = a * a * b[1] + 2 * a * t * c[1] + t * t * tip[1], y = a * a * yw + 2 * a * t * c[2] + t * t * tip[2], q = tw(s, x, y); if (prev && !own) { const m = M.segs[k - 1], d = q.clone().sub(prev), L_ = d.length(); m.visible = !u.sunk; m.position.copy(prev).addScaledVector(d, .5); m.scale.set(1, L_ * 1.1, 1); m.quaternion.setFromUnitVectors(UPV, d.normalize()); } else if (prev) M.segs[k - 1].visible = false; prev = q.clone ? q.clone() : q; }
}
// the Watcher, fought like a many-headed beast: it stays risen in the lake, out of reach, and fights with its great tentacles. Strike a tentacle when it comes down to the shore until it
// falls limp across the stones: then STRIKE THE EYE (the reaction command) and the blow runs up it into the Watcher. A cut tentacle sinks and grows back. Hurt, it grows more of them and
// spits; badly hurt, it heaves itself up onto the shore with its maw open, and can be struck there too.
function spawnTentacle(body, base, hp, delay) {
  const pl = body.plaza, u = { m: makeTentacle(), boss: true, kind: 'V', name: 'TENTACLE', parent: body, base, hp, max: hp, r: 1.2, tall: 8, plaza: pl, flash: 0, rev: 0, phase: 1, a: null, state: 'rise', t: -delay, s: base[0], x: base[1], out: [Math.cos(base[2] ?? Math.PI), Math.sin(base[2] ?? Math.PI)], y: 0, h: Math.PI, cd: rand(.8, 2.2), rootY: -3, tip: [base[0], base[1], -3], arch: 2, tgtS: 0, tgtX: 0, sway: rand(0, 6), upd: tnUpdate, hitFn: tnHit,
    reactFn: (q, d) => q.state === 'limp' && d < 7.5 ? 'eye' : null, reaction: () => { const B = u.parent; wtHit(B, B.max * .14, true, false, true); u.state = 'cut'; u.t = 0; u.used = true; } };
  if (u.m.skin && u.m.skin.obj) u.m.root.scale.setScalar(1.25); URUKS.push(u); body.arms.push(u); return u;
}
function tnHit(u, dmg, fin) {
  if (!ukLive(u) || u.state === 'rise' || u.state === 'cut' || u.state === 'limp') return; if (u.state === 'stuck') dmg *= 1.5; if (KH.form > 0) dmg *= 1.4;
  u.hp -= dmg; u.flash = .1; KH.target = u; KH.targetT = 3; KH.drive = Math.min(100, KH.drive + 2); KH.hitstop = Math.max(KH.hitstop, fin ? .07 : .035); cam.shake = Math.max(cam.shake, fin ? .25 : .1); sparks(tw(u.s, u.x, 1.4), fin ? 18 : 9, 5, [.8, 1, .8], [.2, .5, .3]); S.saberHit();
  if (u.hp <= 0) { u.hp = 0; if (u.a) u.a.fx.forEach(f => f.dead = true); u.a = null; u.state = 'limp'; u.t = 0; const ang = Math.atan2(P.x - u.base[1], P.s - u.base[0]); u.tipFix = [u.base[0] + Math.cos(ang) * 12, u.base[1] + Math.sin(ang) * 12, .35]; u.s = lerp(u.base[0], u.tipFix[0], .5); u.x = lerp(u.base[1], u.tipFix[1], .5); S.roar(); cam.shake = .5; banner('IT FALLS LIMP! STRIKE THE EYE!', 1.6); }
}
function tnUpdate(u, dt) {
  u.t += dt; if (u.t < 0) return; const B = u.parent, [bs, bx] = u.base, ds = P.s - bs, dx = P.x - bx, d = Math.hypot(ds, dx) || .01, toP = Math.atan2(dx, ds), live = state === 'play', A = u.a; u.tgtS = P.s; u.tgtX = P.x;
  const O = u.out, rest = () => [bs + O[0] * 1.6 + Math.cos(T * .9 + u.sway) * 1.3, bx + O[1] * 1.6 + Math.sin(T * .7 + u.sway) * 1.6, 7.6 + Math.sin(T * 1.2 + u.sway) * 1.1]; let want = null, k = 8;
  switch (u.state) {
    case 'rise': want = rest(); k = 2.4; u.rootY = -.6; if (u.t < .05) { S.orcGrunt(); for (let q = 0; q < 16; q++) puff(tw(bs + rand(-1.4, 1.4), bx + rand(-1.4, 1.4), .1), 1, .6, [.5, .6, .7]); } if (u.t > 1.2) { u.state = 'idle'; u.t = 0; } break;
    case 'idle': { want = rest(); u.s = damp(u.s, bs + O[0] * .8, 4, dt); u.x = damp(u.x, bx + O[1] * .8, 4, dt); u.cd -= dt; const busy = B.arms.filter(q => ukLive(q) && q.a).length; if (!live || u.cd > 0 || busy >= (B.phase > 1 ? 3 : 2) || d > 20 || B.state === 'lunge') break;
      const r = Math.random(), type = d < 7 ? (r < .5 ? 'sweep' : 'slam') : d < 13 ? (r < .65 ? 'slam' : 'grab') : 'grab'; u.a = { type, t: 0, fx: [], at: toP, gs: P.s, gx: P.x, ph: 0 }; u.state = 'atk'; u.t = 0; S.orcGrunt();
      const mk = mm => u.a.fx.push(khFx(mm, f => { warnPulse(f); return true; }));
      if (type === 'slam') mk(warnMesh(bs, bx, 1, 14, toP - .1, toP + .1)); if (type === 'sweep') mk(warnMesh(bs, bx, 1, 9, toP - 1, toP + 1)); if (type === 'grab') mk(warnMesh(P.s, P.x, 0, 2.3)); break; }
    case 'atk': { A.t += dt; const dur = A.type === 'grab' ? .95 : A.type === 'sweep' ? .85 : .8;
      if (A.ph === 0) { want = A.type === 'grab' ? [bs - .4, bx, -3] : [bs + Math.cos(A.at) * 2.5, bx + Math.sin(A.at) * 2.5, 10.5]; k = 5; if (A.t > dur) { A.ph = 1; A.t = 0; A.fx.forEach(f => f.dead = true); }
      } else if (A.type === 'slam') { const ts = bs + Math.cos(A.at) * 14, tx = bx + Math.sin(A.at) * 14; want = [ts, tx, .35]; k = 26; if (!A.hit && A.t > .12) { A.hit = true; S.smash(); cam.shake = .6; for (let q = 0; q < 8; q++) dustAt(lerp(bs, ts, q / 8), lerp(bx, tx, q / 8), 0, 3); const qx = (P.s - bs) * -Math.sin(A.at) + (P.x - bx) * Math.cos(A.at), al = (P.s - bs) * Math.cos(A.at) + (P.x - bx) * Math.sin(A.at); if (Math.abs(qx) < 1.5 && al > 0 && al < 14.5 && P.y < 1.2) khHurt(16, { s: bs, x: bx }, { kb: 8 }); u.state = 'stuck'; u.t = 0; u.a = null; u.s = lerp(bs, ts, .55); u.x = lerp(bx, tx, .55); u.tipFix = [ts, tx, .35]; }
      } else if (A.type === 'sweep') { const a = A.at + lerp(1, -1, Math.min(1, A.t / .35)); want = [bs + Math.cos(a) * 9, bx + Math.sin(a) * 9, 1.1]; k = 30; if (!A.hit && A.t > .1) { A.hit = true; S.whoosh(); cam.shake = .3; if (d < 9.3 && Math.abs(angDiff(toP, A.at)) < 1.05 && P.y < 1.6) khHurt(13, { s: bs, x: bx }, { kb: 10 }); } if (A.t > .55) { u.state = 'idle'; u.t = 0; u.cd = rand(1, 2.2); u.a = null; }
      } else { want = [A.gs, A.gx, 4]; k = 20; if (!A.hit && A.t > .1) { A.hit = true; S.smash(); for (let q = 0; q < 10; q++) dustAt(A.gs + rand(-1, 1), A.gx + rand(-1, 1), 0, 2); u.s = lerp(bs, A.gs, .85); u.x = lerp(bx, A.gx, .85); if (Math.hypot(P.s - A.gs, P.x - A.gx) < 2.4 && P.y < 2) khHurt(14, { s: A.gs, x: A.gx }, { unblock: true, kb: 5 }); } if (A.t > .8) { u.state = 'idle'; u.t = 0; u.cd = rand(1, 2.2); u.a = null; } }
      break; }
    case 'stuck': want = u.tipFix; k = 30; if (u.t > 2.4) { u.state = 'idle'; u.t = 0; u.cd = rand(.8, 1.8); } break;
    case 'limp': want = u.tipFix; k = 6; if (u.t > 6.5) { u.state = 'cut'; u.t = 0; } break;   // (no strike: it sinks, and grows back all the same)
    case 'cut': want = [u.tip[0], u.tip[1], -4]; k = 1.6; u.rootY = -.6 - u.t * 2; if (u.t > 1.6) { u.state = 'gone'; u.t = 0; u.sunk = true; tnDraw(u); } break;
    case 'gone': if (B.dead) { for (const m of u.m.segs) scene.remove(m); khRemove(u); return; } if (u.t > (B.phase > 2 ? 3 : 4.5)) { u.sunk = false; u.state = 'rise'; u.t = 0; u.max = Math.round(u.max * 1.08); u.hp = u.max; u.rootY = -3; u.tip = [bs, bx, -3]; banner('IT GROWS BACK!', 1); } break;
  }
  u.arch = damp(u.arch, u.state === 'stuck' || u.state === 'limp' ? .9 : 3, 3, dt); if (want) for (let q = 0; q < 3; q++) u.tip[q] = damp(u.tip[q], want[q], k, dt);
  tnDraw(u); skinPlay(u.m, u.state === 'cut' || u.state === 'limp' ? 'die' : u.state === 'stuck' || u.state === 'atk' ? 'attack' : 'idle');
}
// the Watcher's head in its pool: Battle for Middle-earth's own (models/watcher.glb) when it's here; otherwise a great low warty head, brown-grey, a lipless maw and small pale eyes
function makeWatcherHead() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); const SK = lam(0x4a3e34, { emissive: 0x060404 }), SK2 = lam(0x6a5a48), eyes = [];
  part(new THREE.SphereGeometry(1, 20, 14), SK, body, 0, 1.6, 0, 3.2, 2.6, 3.4);
  for (let k = 0; k < 30; k++) { const a = rand(0, TAU), e = rand(.15, 1.25); part(GEO.sph, SK2, body, Math.cos(a) * 3.1 * Math.cos(e), 1.6 + Math.sin(e) * 2.5, Math.sin(a) * 3.3 * Math.cos(e), rand(.25, .5), rand(.2, .4), rand(.25, .5)); }   // (warts and knobs)
  for (const [x, y, z, r] of [[-1.2, 2.9, 2.55, .34], [1.2, 2.9, 2.55, .34], [-.5, 3.45, 2.3, .18], [.5, 3.45, 2.3, .18]]) { const e = part(GEO.sph, bas(0xe8f060), body, x, y, z, r, r, r); e.material = e.material.clone(); eyes.push(e); }
  part(new THREE.SphereGeometry(1, 16, 10), bas(0x1a0505), body, 0, 1.3, 2.85, 2.1, 1, .7);
  for (let k = 0; k < 13; k++) { const a = (k / 12 - .5) * 2.4; part(GEO.cone, lam(0xd8d0b0), body, Math.sin(a) * 1.9, 2.05 - Math.abs(Math.sin(a)) * .3, 3.05 - Math.abs(a) * .3, .12, .55, .12).rotation.x = Math.PI; }
  scene.add(root); root.visible = false; const M = { root, body, eyes, shadow: new THREE.Group(), extra: [] }; addSkin(M, 'watcher', body, body); if (M.skin) M.skin.temp = true; return M;
}
function spawnWatcher(pl, delay = 0) {
  const M = makeWatcherHead(), [cs, cx] = LV.layout.crater;
  const b = { m: M, boss: true, kind: 'V', name: 'THE WATCHER', hp: pl.bossHp, max: pl.bossHp, bars: 4, r: 3, tall: 7, plaza: pl, stag: 0, flash: 0, rev: 0, phase: 1, a: null, state: 'rise', t: -delay, s: cs, x: cx, y: -8, h: Math.PI, cd: 2, arms: [], eyes: M.eyes, upd: wtUpdate, hitFn: wtHit, reactFn: () => null, lungeT: 9 };
  URUKS.push(b); KH.boss = b; Music.mode = 1; return b;
}
function wtHit(b, dmg, fin, air, eye) {
  if (!ukLive(b)) return; if (!eye && b.state !== 'lunge') { if (fin) { S.clash(); sparks(tw(lerp(b.s, P.s, .45), lerp(b.x, P.x, .45), 1.6), 6, 3, [.8, 1, .8], [.3, .5, .3]); } return; }   // (down in its pool it can't be reached: strike the tentacles)
  if (KH.form > 0) dmg *= 1.3;
  b.hp -= dmg; b.flash = .12; KH.target = b; KH.targetT = 6; KH.drive = Math.min(100, KH.drive + (eye ? 12 : 2)); KH.hitstop = Math.max(KH.hitstop, eye ? .25 : fin ? .08 : .04); cam.shake = Math.max(cam.shake, eye ? .9 : fin ? .3 : .12); S.saberHit();
  const hd = tw(b.s + Math.cos(b.h) * 2.2, b.x + Math.sin(b.h) * 2.2, b.y + 3.6);
  if (eye) { const p0 = tw(P.s, P.x, P.y + 1.4); for (let k = 0; k <= 14; k++) sparks(p0.clone().lerp(hd, k / 14), 3, 3, [1, 1, 1], [.7, .9, 1]); sparks(hd, 70, 12, [1, 1, .9], [.8, 1, .5], .35); flashV = Math.max(flashV, .55); S.roar(); banner('THE EYE!', 1.2); }
  else sparks(hd, fin ? 26 : 12, 7, [.8, 1, .7], [.3, .6, .3]);
  if (b.phase === 1 && b.hp < b.max * .62) { b.phase = 2; banner('IT GROWS MORE ARMS!', 1.8); S.roar(); LV.layout.bases.slice(5).forEach((q, i) => spawnTentacle(b, q, 75, i * .6)); }
  if (b.phase === 2 && b.hp < b.max * .28) { b.phase = 3; banner('IT HEAVES ITSELF UP OVER THE RIM!', 1.8); S.roar(); b.lungeT = 1.5; }
  if (b.hp <= 0) { b.hp = 0; b.dead = true; b.state = 'fall'; b.t = 0; KH.react = null; banner('THE WATCHER SINKS!', 2.6); S.roar(); cam.shake = 1; flashV = Math.max(flashV, .4); Music.mode = 0; for (const u of URUKS) if (u.parent === b && ukLive(u)) { u.dead = true; u.state = 'cut'; u.t = 0; } }
}
function wtUpdate(b, dt) {
  b.t += dt; if (b.t < 0) return; const m = b.m, live = state === 'play', B = LV.layout.bases, [cs, cx] = LV.layout.crater, toP = Math.atan2(P.x - cx, P.s - cs);
  switch (b.state) {
    case 'rise': {   // up through the shore in a burst of broken paving, the pool welling round it
      if (b.t < .05 && !b.burst) { b.burst = true; m.root.visible = true; banner('THE WATCHER IN THE WATER!', 2); S.roar(); S.smash(); cam.shake = 1.3; flashV = Math.max(flashV, .3); b.h = toP;
        const st = THEMES.watcher.slabM || lam(0x6a6e78); for (let k = 0; k < 0; k++) { const q = new THREE.Mesh(GEO_BOX, st), a = rand(0, TAU), v = new V3(Math.cos(a) * rand(3, 9), rand(7, 15), Math.sin(a) * rand(3, 9)); q.scale.set(rand(.5, 1.4), rand(.15, .3), rand(.5, 1.2)); q.position.copy(tw(cs + rand(-2, 2), cx + rand(-2, 2), .5)); khFx(q, (f, d) => { v.y -= 24 * d; q.position.addScaledVector(v, d); q.rotation.x += d * 4; q.rotation.z += d * 3; return q.position.y > -1 && f.t < 3; }); } }
      const k = Math.min(1, b.t / 2.2); b.y = lerp(-8, -1.8, easeOut(k)); for (let q = 0; q < 4; q++) { const a = rand(0, TAU), r = rand(0, 5); fx.spawn(...tw(cs + Math.cos(a) * r, cx + Math.sin(a) * r, .4).toArray(), rand(-1, 1), rand(3, 7), rand(-1, 1), rand(.5, 1), .5, 1, [.9, .95, 1], [.6, .7, .8], 9); }
      if (k >= 1) { b.state = 'watch'; b.t = 0; banner('STRIKE ITS ARMS WHEN THEY COME DOWN!', 2.2); B.slice(0, 5).forEach((q, i) => spawnTentacle(b, q, 70, i * .4)); } break;
    }
    case 'watch': b.y = -1.8 + Math.sin(T * 1.6) * .2; b.h += angDiff(b.h, toP) * Math.min(1, dt * 1.4); b.s = damp(b.s, cs, 3, dt); b.x = damp(b.x, cx, 3, dt); b.cd -= dt;
      if (live && b.phase > 1 && b.cd <= 0) { b.cd = b.phase > 2 ? 2.2 : 3.2; const s = P.s + P.vs * .5, x = P.x + P.vx * .5, RR = 2.1, blob = glowSprite(0xa0ff70, 2.6, .9), p0 = tw(b.s + Math.cos(b.h) * 2.4, b.x + Math.sin(b.h) * 2.4, b.y + 2.6), p1 = tw(s, x, .3); scene.add(blob); S.whoosh(); khFx(warnMesh(s, x, 0, RR, 0, TAU, 0x60ff40), f => { warnPulse(f); const kk = Math.min(1, f.t / 1); blob.position.lerpVectors(p0, p1, kk); blob.position.y += Math.sin(kk * Math.PI) * 5; if (kk < 1) return true; scene.remove(blob); puff(p1, 14, 1.4, [.4, .7, .4]); S.smash(); if (Math.hypot(P.s - s, P.x - x) < RR && P.y < 2) khHurt(12, { s, x }, { unblock: true, kb: 6 }); return false; }); }
      if (b.phase > 2 && live && (b.lungeT -= dt) <= 0) { b.state = 'lunge'; b.t = 0; b.lh = toP; b.slam = false; S.roar(); banner('IT LUNGES! STRIKE IT!', 1.4); cam.shake = .8; khFx(warnMesh(cs, cx, 6.6, 11.5, toP - .5, toP + .5), f => { warnPulse(f); return f.t < .95; }); } break;
    case 'lunge': {   // up over the rim, its maw open on the stones: strike it while it's there
      const k = b.t < 1 ? easeOut(b.t) : b.t > 6.4 ? Math.max(0, 7.4 - b.t) : 1; b.h = b.lh; b.s = cs + Math.cos(b.lh) * 4.6 * k; b.x = cx + Math.sin(b.lh) * 4.6 * k; b.y = lerp(-1.8, -.3, k);
      if (b.t > .95 && !b.slam) { b.slam = true; S.smash(); cam.shake = 1; const ls = cs + Math.cos(b.lh) * 9, lx = cx + Math.sin(b.lh) * 9; for (let q = 0; q < 10; q++) dustAt(ls + rand(-2, 2), lx + rand(-2, 2), 0, 3); if (Math.hypot(P.s - ls, P.x - lx) < 3.2 || (Math.abs(angDiff(b.lh, toP)) < .5 && Math.hypot(P.s - cs, P.x - cx) < 11.5)) khHurt(18, { s: cs, x: cx }, { unblock: true, kb: 12 }); }
      if (b.t > 7.4) { b.state = 'watch'; b.t = 0; b.lungeT = 11; } break;
    }
    case 'fall': b.y -= dt * 2.6; for (let q = 0; q < 3; q++) puff(tw(b.s + rand(-3, 3), b.x + rand(-3, 3), .1), 1, .8, [.5, .6, .7]); if (b.t > 3) { scene.remove(m.root); khRemove(b); return; } break;
  }
  place(m.root, b.s, b.x, b.y, b.h); m.body.scale.setScalar(1 + (b.flash > 0 ? .03 : 0)); b.flash -= dt; for (const e of b.eyes) e.material.color.setHex(b.state === 'lunge' ? 0xff6040 : 0xe8f060);
  skinPlay(m, b.state === 'lunge' ? 'attack' : b.state === 'fall' ? 'die' : b.state === 'rise' ? 'jump' : 'idle');
}
function buildWatcher(L, TH) {
  const first = scene.children.length, sky = TH.env, Y = L.layout, rock = surf(TX.hdStone || TX.rock, { sky, color: 0x8a8e98, rough: .95, bump: 3, tri: 5 }), rough = surf(TX.rock, { sky, color: 0x5a5e68, rough: .95, bump: 4, tri: 7 });
  // the shore of old paving, broken; the black water; the cliffs of the Misty Mountains shutting it in
  { const t = TX.floor.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(11, 11); const sh = new THREE.Mesh(new THREE.PlaneGeometry(58, 53), ps1(new THREE.MeshLambertMaterial({ map: t, color: 0x8a8e94 }))); sh.rotation.x = -Math.PI / 2; sh.position.copy(tw(-2.5, 0, -.01)); scene.add(sh); }
  const wt = TX.sea.clone(); wt.needsUpdate = true; wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(14, 10); TH.waterTex = wt; const water = new THREE.Mesh(new THREE.PlaneGeometry(200, 130), new THREE.MeshPhongMaterial({ map: wt, color: 0x1a2a34, specular: 0x8ab0d0, shininess: 70 })); water.rotation.x = -Math.PI / 2; water.position.copy(tw(89, 0, -.28)); water.userData.keep = true; scene.add(water);
  { const rub = []; for (let k = 0; k < 130; k++) { const s = rand(-17, 22), x = rand(-20, 20), z = rand(.1, .4), q = tw(s, x, z * .4); rub.push([q.x, q.y, q.z, rand(.25, .8), z, rand(.25, .8), rand(0, 3)]); } instanced(GEO_BOX, rock, rub); const edge = []; for (let x = -24; x < 24; x += 2.1) { const q = tw(24.1 + rand(-.2, .2), x, -.1); edge.push([q.x, q.y, q.z, 2.1, .55, rand(.7, 1.1), rand(-.08, .08)]); } instanced(GEO_BOX, rock, edge); }
  const crag = new THREE.IcosahedronGeometry(1, 1), cl = []; for (let k = 0; k < 90; k++) { const a = k / 90 * Math.PI * 1.45 - Math.PI * 1.22, r = rand(40, 64), s = 6 + Math.cos(a) * r * .9, x = Math.sin(a) * r, h = rand(14, 40), q = tw(s, x, h * .4); cl.push([q.x, q.y, q.z, rand(7, 13), h, rand(7, 13), rand(0, 3)]); } for (let k = 0; k < 34; k++) { const sd = k % 2 ? 1 : -1, s = rand(-34, 40), x = sd * rand(36, 46), h = rand(16, 34), q = tw(s, x, h * .4); cl.push([q.x, q.y, q.z, rand(5, 9), h, rand(5, 9), rand(0, 3)]); } for (let k = 0; k < 12; k++) { const x = rand(-40, 40), h = rand(10, 20), q = tw(-38, x, h * .4); cl.push([q.x, q.y, q.z, rand(5, 9), h, rand(4, 7), rand(0, 3)]); } instanced(crag, rough, cl);
  // the Doors of Durin, drawn in moon-silver on the sheer rock to the west, two great holly trees standing beside them
  { const [ds, dx] = Y.door, g = new THREE.Group(); place(g, ds, dx, 0, Math.PI / 2); scene.add(g); part(GEO_BOX, rock, g, 0, 5.4, -1.4, 13, 12, 2.6); const tx = mkTex(256, 320, c => { c.fillStyle = '#10141c'; c.fillRect(0, 0, 256, 320); c.strokeStyle = '#cfe4ff'; c.fillStyle = '#e8f4ff'; c.shadowColor = '#9ad0ff'; c.shadowBlur = 8; c.lineWidth = 3; c.beginPath(); c.moveTo(34, 320); c.lineTo(34, 120); c.arc(128, 120, 94, Math.PI, 0); c.lineTo(222, 320); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(128, 26); c.lineTo(128, 320); c.stroke(); for (const sx of [-1, 1]) { const tx0 = 128 + sx * 62; c.beginPath(); c.moveTo(tx0, 320); c.lineTo(tx0, 150); c.stroke(); for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(tx0, 190 + k * 24); c.quadraticCurveTo(tx0 + sx * 18, 170 + k * 24, tx0 + sx * 28, 158 + k * 24); c.moveTo(tx0, 190 + k * 24); c.quadraticCurveTo(tx0 - sx * 18, 170 + k * 24, tx0 - sx * 26, 158 + k * 24); c.stroke(); } } c.beginPath(); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, r = k % 2 ? 7 : 26; c[k ? 'lineTo' : 'moveTo'](128 + Math.cos(a) * r, 112 + Math.sin(a) * r); } c.closePath(); c.fill(); c.beginPath(); c.arc(128, 60, 6, 0, TAU); c.fill(); c.lineWidth = 2; c.beginPath(); c.arc(128, 120, 78, Math.PI, 0); c.stroke(); }, false); tx.magFilter = THREE.LinearFilter; const m = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 8), new THREE.MeshBasicMaterial({ map: tx, fog: false })); m.position.set(0, 4, .02); m.userData.keep = true; g.add(m); TH.doorM = m; const gl = glowSprite(0x9ad0ff, 11, .4); gl.material.fog = false; gl.position.set(0, 4, .6); gl.userData.keep = true; g.add(gl); TH.doorGl = gl;
    const bark = lam(0x2a2620), leaf = lam(0x1e3626); for (const sx of [-1, 1]) { part(new THREE.CylinderGeometry(.34, .6, 7, 8), bark, g, sx * 5.2, 3.5, 1); for (let k = 0; k < 16; k++) { const a = rand(0, TAU), r = rand(0, 2.2); part(GEO.ico, leaf, g, sx * 5.2 + Math.cos(a) * r, rand(6, 9.4), 1 + Math.sin(a) * r, rand(.7, 1.3), rand(.6, 1), rand(.7, 1.3)); } } }
  { const moon = glowSprite(0xdde4ff, 60, .85); moon.material.fog = false; moon.position.copy(tw(120, 40, 80)); scene.add(moon); const d = new THREE.Mesh(new THREE.CircleGeometry(7, 22), new THREE.MeshBasicMaterial({ color: 0xf2f4ff, fog: false })); d.position.copy(tw(121, 40, 80)); d.rotation.y = Math.PI; scene.add(d); }
  bakeScenery(scene.children.slice(first));
  // where it comes up: the black lake churning white round it, just off the shore (TH.cald: the foam, hidden until it rises)
  { const [cs, cx] = Y.crater, g = new THREE.Group(); tw(cs, cx, -.22, g.position); TH.caldY = g.position.y; g.visible = false; scene.add(g); TH.cald = g; TH.slabM = rock;
    const foam = new THREE.Mesh(new THREE.RingGeometry(2.5, 9, 40), new THREE.MeshBasicMaterial({ map: TX.glow, color: 0xdce8f0, transparent: true, opacity: .35, depthWrite: false })); foam.rotation.x = -Math.PI / 2; g.add(foam); TH.foam = foam;
    const inner = new THREE.Mesh(new THREE.CircleGeometry(4.5, 32), new THREE.MeshBasicMaterial({ map: TX.glow, color: 0x8aa0b0, transparent: true, opacity: .3, depthWrite: false })); inner.rotation.x = -Math.PI / 2; inner.position.y = .02; g.add(inner); }}
function updateWatcher(dt) {
  if (!LV || LV.theme !== 'watcher' || state === 'map' || state === 'title') return; const TH = THEMES.watcher; if (TH.waterTex) { TH.waterTex.offset.x += dt * .006; TH.waterTex.offset.y += dt * .01; }
  if (Math.random() < dt * 6) { smoke.spawn(...tw(rand(4, 34), rand(-26, 26), rand(.1, .6)).toArray(), rand(-.3, .3), .05, rand(-.3, .3), rand(6, 9), 3, 8, [.2, .24, .3], [.32, .36, .42], 0, .14); }
  const won = LV.layout.plazas[0].done; if (TH.doorGl) { TH.doorGl.material.opacity = won ? .95 : .34 + Math.sin(T * 1.3) * .08; TH.doorGl.scale.setScalar(won ? 18 : 11); }
  // the crater: under the shore until the Watcher bursts up, then the pool churning and throwing up spray round it
  const b = KH.boss && KH.boss.kind === 'V' && !KH.boss.gone ? KH.boss : null, up = !!b || won, [cs, cx] = LV.layout.crater;
  if (TH.cald) TH.cald.visible = !!b;
  if (TH.foam) { TH.foam.rotation.z += dt * .4; TH.foam.material.opacity = .28 + Math.sin(T * 3) * .08; }
  if (b && b.state !== 'fall') for (let q = 0; q < 2; q++) if (Math.random() < dt * 14) { const a = rand(0, TAU), r = rand(1, 7); fx.spawn(...tw(cs + Math.cos(a) * r, cx + Math.sin(a) * r, 0).toArray(), rand(-.6, .6), rand(1.5, 4), rand(-.6, .6), rand(.4, .8), .35, .7, [.9, .95, 1], [.6, .7, .8], 8); }
}
THEMES.watcher = natTheme({
  wallTex: TX.rock, floorTex: TX.floor, tint: [.75, .76, .82], door: 0x6a6a7a,
  env: { sky: [0x04060e, 0x0e1626, 0x202c44, 0x3a4660], fog: [26, 170], fogC: 0x141c2a, bloom: .9, amb: [0x6a7a96, .9], hemi: [0xa0b4dc, 0x1a1e24, .7], sun: [0xc0d0ff, .75], east: [0x6a7aa0, .22], stars: true },
  orc: MT_ORC,
  scenery(L) { buildWatcher(L, this); },
});
// --- Bree: a walled town at night in the rain, cobbled and streaming, its streets a labyrinth. Gandalf can't fight what's hunting here: the Nazgûl walk the lanes, each with a pale cone of
//     dread on the cobbles ahead of it. Keep out of it, keep walls between you, slip into the hay when one comes by. Seen, and they come after you: break away, round corners, until they
//     lose you. Reach the door of The Prancing Pony at the north wall. The town's open squares are checkpoints.
function breeLayout() {
  const G = 23, C = 6.5, H = (G - 1) / 2, open = Array.from({ length: G }, () => new Array(G).fill(false)); let seed = 417;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const stack = [[1, 11]]; open[1][11] = true;
  while (stack.length) { const [r, c] = stack[stack.length - 1], nx = [[2, 0], [-2, 0], [0, 2], [0, -2]].filter(([a, b]) => r + a > 0 && r + a < G - 1 && c + b > 0 && c + b < G - 1 && !open[r + a][c + b]); if (!nx.length) { stack.pop(); continue; } const [a, b] = nx[rnd() * nx.length | 0]; open[r + a / 2][c + b / 2] = true; open[r + a][c + b] = true; stack.push([r + a, c + b]); }
  for (let r = 2; r < G - 2; r++) for (let c = 2; c < G - 2; c++) if (!open[r][c] && ((open[r - 1][c] && open[r + 1][c] && !open[r][c - 1] && !open[r][c + 1]) || (open[r][c - 1] && open[r][c + 1] && !open[r - 1][c] && !open[r + 1][c])) && rnd() < .26) open[r][c] = true;   // (some walls knocked through, so there's more than one way)
  const squares = [[7, 7], [11, 15], [16, 7]]; for (const [r, c] of squares) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) open[r + a][c + b] = true;
  const cellS = r => (r - H) * C, cellX = c => (c - H) * C, blocks = [], houses = [];
  const deadEnds = []; for (let r = 1; r < G - 1; r++) for (let c = 1; c < G - 1; c++) if (open[r][c]) { const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => open[r + a][c + b]).length; if (n === 1 && !(r === 1 && c === 11) && !(r === G - 2 && c === 11)) deadEnds.push([r, c]); }
  open[G - 2][11] = true; open[G - 3][11] = true;
  for (let r = 0; r < G; r++) for (let c = 0; c < G; c++) if (!open[r][c]) { const edge = r === 0 || c === 0 || r === G - 1 || c === G - 1, h = edge ? 8 : 5 + rnd() * 2.6; houses.push({ r, c, s: cellS(r), x: cellX(c), h, edge, rise: 1.8 + rnd() * 1.2, turn: rnd() < .5, tone: rnd() }); blocks.push([cellS(r) - C / 2, cellS(r) + C / 2, cellX(c) - C / 2, cellX(c) + C / 2, h + 3, 'wall', -2]); }
  const hay = []; for (let k = 0; k < deadEnds.length && hay.length < 14; k += 2) hay.push([cellS(deadEnds[k][0]), cellX(deadEnds[k][1])]);
  const free = (s, x) => { const r = Math.round(s / C + H), c = Math.round(x / C + H); return r >= 0 && c >= 0 && r < G && c < G && open[r][c]; };
  const lane = (s0, x0, s1, x1) => { const d = Math.hypot(s1 - s0, x1 - x0), n = Math.ceil(d / .7); for (let k = 1; k < n; k++) if (!free(lerp(s0, s1, k / n), lerp(x0, x1, k / n))) return false; return true; };
  const path = (r0, c0, r1, c1) => { const prev = new Int32Array(G * G).fill(-1), q = [r0 * G + c0]; prev[q[0]] = q[0]; for (let i = 0; i < q.length; i++) { const k = q[i], r = k / G | 0, c = k % G; if (r === r1 && c === c1) break; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nr = r + a, nc = c + b; if (nr < 0 || nc < 0 || nr >= G || nc >= G || !open[nr][nc]) continue; const nk = nr * G + nc; if (prev[nk] < 0) { prev[nk] = k; q.push(nk); } } } const out = []; let k = r1 * G + c1; if (prev[k] < 0) return out; while (k !== r0 * G + c0) { out.push([cellS(k / G | 0), cellX(k % G)]); k = prev[k]; } return out.reverse(); };
  const cellOf = (s, x) => [clamp(Math.round(s / C + H), 0, G - 1), clamp(Math.round(x / C + H), 0, G - 1)];
  return { field: [-(H + .4) * C, (H + .4) * C, -(H + .4) * C, (H + .4) * C], start: [cellS(1), 0], layout: { blocks, plazas: [], G, C, H, open, houses, squares: squares.map(([r, c]) => [cellS(r), cellX(c)]), hay, free, lane, path, cellOf, cellS, cellX, goal: [cellS(G - 2) + 1.2, 0] } };
}
function breeContent(L) { const Y = L.layout; let n = 0; for (const [s, x] of Y.squares) { addCrate(n++ % 2 ? 'su' : 'q', s + 3, x + 3, 0, 3); addCrate('b', s - 3, x - 3, 0, 3); } for (let r = 3; r < Y.G - 3; r += 4) for (let c = 1; c < Y.G - 1; c += 4) if (Y.open[r][c]) addApple(Y.cellS(r), Y.cellX(c), .9); }
function buildBree(L, TH) {
  // Bree on a clear starry night, a tight warm maze of a town: honey plaster and chunky dark timber, jettied upper storeys on stone footings, steep shingled roofs and chimneys,
  // glowing shop signs and awnings over the doors, curled iron lamp posts standing in rings of grass, terracotta paving between low stone kerbs, steps up to raised doorways
  const Y = L.layout, first = scene.children.length, sky = TH.env, C = Y.C;
  const paveT = mkTex(128, 128, g => { g.fillStyle = '#5a3a2a'; g.fillRect(0, 0, 128, 128); for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const v = Math.random(); g.fillStyle = v < .35 ? '#b8705a' : v < .7 ? '#c88468' : '#a86452'; g.fillRect(i * 32 + (j % 2) * 16 + 1.5, j * 16 + 1.5, 29, 13); g.fillStyle = 'rgba(255,220,190,.12)'; g.fillRect(i * 32 + (j % 2) * 16 + 2, j * 16 + 2, 28, 3); } }); paveT.magFilter = THREE.LinearFilter; paveT.repeat.set(70, 70);
  { const g = new THREE.Mesh(new THREE.PlaneGeometry(C * Y.G + 2, C * Y.G + 2, 46, 46), ps1(new THREE.MeshPhongMaterial({ map: paveT, color: 0x6a5048, specular: 0x6a6460, shininess: 70 })));   /* (wet: it shines where the lamps are) */ g.rotation.x = -Math.PI / 2; g.position.copy(tw(0, 0, .01)); g.receiveShadow = true; g.userData.keep = true; scene.add(g); }
  wideFloor(TX.grass, 0x2a3a22, 90, -.5, 700);
  const stoneT = mkTex(128, 64, g => { g.fillStyle = '#6a6a72'; g.fillRect(0, 0, 128, 64); for (let j = 0; j < 4; j++) for (let i = -1; i < 5; i++) { const v = Math.random(); g.fillStyle = v < .4 ? '#9a9aa4' : v < .75 ? '#a8a8b2' : '#8a8a94'; g.fillRect(i * 32 + (j % 2) * 16 + 2, j * 16 + 2, 28, 12); } }); stoneT.magFilter = THREE.LinearFilter;
  const plasT = mkTex(64, 64, g => { g.fillStyle = '#e8c890'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 260; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(255,240,200,.3)' : 'rgba(170,120,70,.12)'; g.fillRect(Math.random() * 64, Math.random() * 64, 3, 2); } }); plasT.magFilter = THREE.LinearFilter;
  const shinT = mkTex(64, 64, g => { g.fillStyle = '#5a3424'; g.fillRect(0, 0, 64, 64); for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { g.fillStyle = Math.random() < .5 ? '#6e4030' : '#4e2c1e'; g.fillRect(i * 16 + (j % 2) * 8 + 1, j * 8 + 1, 14, 7); } }); shinT.magFilter = THREE.LinearFilter;
  const stone = ps1(new THREE.MeshLambertMaterial({ map: stoneT })), plasA = ps1(new THREE.MeshLambertMaterial({ map: plasT, color: 0xc8a888 })), plasB = ps1(new THREE.MeshLambertMaterial({ map: plasT, color: 0xb88e70 })), plasC = ps1(new THREE.MeshLambertMaterial({ map: plasT, color: 0xbcae96 }));
  const roofA = ps1(new THREE.MeshLambertMaterial({ map: shinT, side: THREE.DoubleSide })), roofB = ps1(new THREE.MeshLambertMaterial({ map: shinT, color: 0xc89a8a, side: THREE.DoubleSide })), beam = lam(0x5a3420), beamD = lam(0x3a2014), wall = ps1(new THREE.MeshLambertMaterial({ map: stoneT, color: 0xb0a8a0 }));
  const roofG = new THREE.BufferGeometry(); { const v = [-.5, 0, .5, .5, 0, .5, .5, 1, 0, -.5, 0, .5, .5, 1, 0, -.5, 1, 0, .5, 0, -.5, -.5, 0, -.5, -.5, 1, 0, .5, 0, -.5, -.5, 1, 0, .5, 1, 0, .5, 0, .5, .5, 0, -.5, .5, 1, 0, -.5, 0, -.5, -.5, 0, .5, -.5, 1, 0]; roofG.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); roofG.setAttribute('uv', new THREE.Float32BufferAttribute(v.map((q, i) => q * 3).filter((q, i) => i % 3 !== 1), 2)); roofG.computeVertexNormals(); }
  const L_ = { st: [], pa: [], pb: [], pc: [], ra: [], rb: [], bm: [], bd: [], wn: [], dr: [], wl: [], cn: [], ch: [], aw: [], kerb: [], step: [], wd: [] }, glows = [], signs = [], spill = [], pools = [], box = (a, s, x, y, ws, h, wx, r = 0) => { const q = tw(s, x, y); a.push([q.x, q.y, q.z, wx, h, ws, r]); };
  const signCols = ['#ffd040', '#ff8a40', '#ff6a9a', '#8ae0ff', '#b0ff70'], signWords = ['ITEMS', 'ARMOUR', 'POTIONS', 'BAKER', 'SMITH', 'TAILOR', 'HERBS', 'MAPS', 'CANDLES', 'PIPEWEED'];
  const signMat = k => { const t = mkTex(160, 64, c => { c.fillStyle = '#2a1408'; c.beginPath(); c.moveTo(8, 4); c.lineTo(152, 4); c.lineTo(156, 32); c.lineTo(152, 60); c.lineTo(8, 60); c.lineTo(4, 32); c.closePath(); c.fill(); c.strokeStyle = signCols[k % 5]; c.lineWidth = 4; c.stroke(); c.fillStyle = signCols[k % 5]; c.shadowColor = signCols[k % 5]; c.shadowBlur = 10; c.font = "bold 28px Georgia, serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(signWords[k % signWords.length], 80, 33); }, false); t.magFilter = THREE.LinearFilter; return new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }); };
  const signMats = signWords.map((_, k) => signMat(k)); let nSign = 0;
  for (const o of Y.houses) { const { s, x, h, r, c } = o, W = C + .04;
    if (o.edge) { box(L_.wl, s, x, h / 2, W, h, W); for (const [ds, dx] of [[-1.8, -1.8], [-1.8, 1.8], [1.8, -1.8], [1.8, 1.8]]) box(L_.cn, s + ds, x + dx, h + .5, 1.2, 1, 1.2); continue; }
    const tone = o.tone < .33 ? L_.pa : o.tone < .66 ? L_.pb : L_.pc, J = .45;   // (the upper storey jetties out over the lane)
    box(L_.st, s, x, .9, W, 1.8, W); box(tone, s, x, 1.8 + 1.5, W - .1, 3, W - .1); box(tone, s, x, 4.8 + (h - 4.8) / 2, W + J * 2, h - 4.8, W + J * 2); box(L_.bd, s, x, 4.86, W + J * 2 + .1, .3, W + J * 2 + .1);
    { const q = tw(s, x, h), a = o.tone < .5 ? L_.ra : L_.rb; a.push([q.x, q.y - .02, q.z, W + J * 2 + .9, o.rise + .8, W + J * 2 + .9, o.turn ? Math.PI / 2 : 0]); }
    for (const [ds, dx] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) { box(L_.bm, s + ds * (W / 2 - .05), x + dx * (W / 2 - .05), 3.3, .34, 3, .34); box(L_.bm, s + ds * (W / 2 + J - .05), x + dx * (W / 2 + J - .05), 4.8 + (h - 4.8) / 2, .3, h - 4.8, .3); }
    for (const [a, b, fs, fx_] of [[1, 0, 1, 0], [-1, 0, -1, 0], [0, 1, 0, 1], [0, -1, 0, -1]]) { const nr = r + a, nc = c + b; if (nr < 0 || nc < 0 || nr >= Y.G || nc >= Y.G || !Y.open[nr][nc]) continue; const fw = (W / 2 + .06), ps = s + fs * fw, px = x + fx_ * fw, pu = s + fs * (fw + J), xu = x + fx_ * (fw + J), y = 4.8 + (h - 4.8) * .45;
      for (const k of [-1, 1]) { const ss_ = fs ? pu : pu + k * 1.25, xx = fs ? xu + k * 1.25 : xu, lit = Math.random() < .8, wa = lit ? L_.wn : L_.wd; fs ? box(wa, ss_, xx, y, .1, 1.1, .8) : box(wa, ss_, xx, y, .8, 1.1, .1); if (lit) { glows.push(tw(ss_ + fs * .4, xx + fx_ * .4, y)); spill.push([ss_ + fs * 2.2, xx + fx_ * 2.2, 3.4]); } }
        for (const k of [-1.95, 1.95]) { if (Math.random() < .3) continue; const ss_ = fs ? ps : ps + k, xx = fs ? px + k : px; fs ? box(L_.wn, ss_, xx, 2.35, .1, .9, .75) : box(L_.wn, ss_, xx, 2.35, .75, .9, .1); glows.push(tw(ss_ + fs * .3, xx + fx_ * .3, 2.35)); spill.push([ss_ + fs * 1.5, xx + fx_ * 1.5, 3]); }   // (the shop windows below, lit low on the cobbles)
      for (const k of [-.8, .8]) { const dd = (fs ? box : box); if (fs) { box(L_.bd, pu + fs * .02, xu + k * 2.1, y, .12, 1.5, .14); } else box(L_.bd, pu + k * 2.1, xu + fx_ * .02, y, .14, 1.5, .12); }
      if ((r * 3 + c * 5) % 3 === 0) { fs ? box(L_.dr, ps, px, 1.25, .12, 2.5, 1.3) : box(L_.dr, ps, px, 1.25, 1.3, 2.5, .12); for (let k = 0; k < 2; k++) fs ? box(L_.step, ps + fs * (.35 + k * .4), px, .1 + k * .1 * 0, .4, .2 - k * .08, 2) : box(L_.step, ps, px + fx_ * (.35 + k * .4), .1, 2, .2 - k * .08, .4);
        const aw = tw(ps + fs * .6, px + fx_ * .6, 2.85); L_.aw.push([aw.x, aw.y, aw.z, fs ? .9 : 2.4, .12, fs ? 2.4 : .9, 0]);
        if (nSign < 40 && (r + c) % 2 === 0) { const q = tw(ps + fs * .12, px + fx_ * .12, 3.35), m = new THREE.Mesh(new THREE.PlaneGeometry(2.1, .84), signMats[nSign++ % signMats.length]); m.position.copy(q); m.rotation.y = fs ? (fs > 0 ? 0 : Math.PI) : fx_ > 0 ? -Math.PI / 2 : Math.PI / 2;   /* (flat on the wall, facing the lane) */ m.userData.keep = true; scene.add(m); signs.push(q); } } }
    if ((r * 7 + c) % 4 === 0) { const q = tw(s + 1.4, x - 1.4, h + o.rise * .5); L_.ch.push([q.x, q.y + 1.2, q.z, .9, 3, .9]); } }
  instanced(GEO_BOX, stone, L_.st); instanced(GEO_BOX, plasA, L_.pa); instanced(GEO_BOX, plasB, L_.pb); instanced(GEO_BOX, plasC, L_.pc); instanced(GEO_BOX, wall, L_.wl); instanced(GEO_BOX, wall, L_.cn); instanced(GEO_BOX, stone, L_.ch); instanced(roofG, roofA, L_.ra); instanced(roofG, roofB, L_.rb); instanced(GEO_BOX, beam, L_.bm); instanced(GEO_BOX, beamD, L_.bd); instanced(GEO_BOX, new THREE.MeshBasicMaterial({ color: 0xc8843a }), L_.wn); instanced(GEO_BOX, lam(0x141018), L_.wd); instanced(GEO_BOX, lam(0x5a2a14), L_.dr); instanced(GEO_BOX, lam(0x7a1e22), L_.aw); instanced(GEO_BOX, stone, L_.step);
  for (const p of signs) { const g = glowSprite(0xffd890, 2.6, .18); g.position.copy(p); scene.add(g); }
  // kerbs along the lanes, and curled iron lamp posts, each in a ring of grass, with a cluster of lanterns
  { const kb = []; for (let r = 1; r < Y.G - 1; r++) for (let c = 1; c < Y.G - 1; c++) { if (!Y.open[r][c]) continue; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!Y.open[r + a][c + b]) { const q = tw(Y.cellS(r) + a * (C / 2 - .2), Y.cellX(c) + b * (C / 2 - .2), .12); kb.push([q.x, q.y, q.z, b ? .4 : C, .24, b ? C : .4]); } } instanced(GEO_BOX, stone, kb); }
  const iron = lam(0x1a1410), lanternM = new THREE.MeshBasicMaterial({ color: 0xffd070 }), grassM = lam(0x2a5a22); let nL = 0; L.glows = [];
  const lampPost = (s, x) => { const q = tw(s, x, 0), g = new THREE.Group(); g.position.copy(q); scene.add(g); part(new THREE.CylinderGeometry(1.1, 1.2, .3, 16), stone, g, 0, .15, 0); part(new THREE.CylinderGeometry(.95, .95, .06, 16), grassM, g, 0, .31, 0); const pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12; pts.push(new V3(Math.sin(t * 2.4) * .35 * t, t * 4.2, 0)); } const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, .1, 6), iron); g.add(tube); for (const a of [0, 2.1, 4.2]) { const ax = Math.cos(a) * .55, az = Math.sin(a) * .55; const arm = part(GEO_BOX, iron, g, ax / 2 + .2, 4, az / 2, Math.hypot(ax, az) + .1, .06, .06); arm.rotation.y = -a; part(new THREE.CylinderGeometry(.22, .14, .4, 6), lanternM, g, ax + .2, 3.75, az); part(new THREE.ConeGeometry(.28, .22, 6), iron, g, ax + .2, 4.05, az); } const gl = glowSprite(0xffb050, 3.4, .5); gl.position.set(.2, 3.8, 0); g.add(gl); pools.push([s, x, 9]); L.glows.push({ p: tw(s, x, 3.6), c: 0xffa850, i: .75 }); };
  for (let r = 2; r < Y.G - 2 && nL < 40; r += 2) for (let c = 1; c < Y.G - 1 && nL < 40; c += 2) if (Y.open[r][c] && (r * 5 + c) % 3 === 0) { nL++; lampPost(Y.cellS(r) + 1.2, Y.cellX(c) - 1.2); }
  for (const [s, x] of Y.squares) { lampPost(s - 3.5, x - 3.5); lampPost(s + 3.5, x + 3.5); }
  // the south gate shut behind you, hay to hide in, a fountain in each square
  { const gt = tw(Y.cellS(0) + C / 2 + .1, 0, 2.3); part(GEO_BOX, lam(0x4a2a14), scene, gt.x, gt.y, gt.z, 4, 4.6, .3); }
  { const hayM = surf(TX.sThatch, { sky, rough: 1, bump: 3 }); for (const [s, x] of Y.hay) { const q = tw(s, x, .8); part(new THREE.SphereGeometry(1, 10, 7), hayM, scene, q.x, q.y - .2, q.z, 1.5, 1.25, 1.5); } }
  TH.fount = []; for (const [s, x] of Y.squares) { const q = tw(s, x, 0); part(new THREE.CylinderGeometry(2.4, 2.6, .7, 20), stone, scene, q.x, .35, q.z); part(new THREE.CylinderGeometry(2.05, 2.05, .72, 20), new THREE.MeshPhongMaterial({ color: 0x3a6a9a, shininess: 90, specular: 0xffffff }), scene, q.x, .36, q.z); part(new THREE.CylinderGeometry(.35, .5, 1.8, 10), stone, scene, q.x, .9, q.z); part(new THREE.CylinderGeometry(.9, .3, .3, 12), stone, scene, q.x, 1.9, q.z); TH.fount.push([s, x]); }
  // The Prancing Pony: three great storeys against the north wall, every window lit, its sign out over the door
  { const s0 = Y.cellS(Y.G - 1), Wd = C * 5, g = new THREE.Group(); place(g, s0, 0, 0, Math.PI); scene.add(g); part(GEO_BOX, stone, g, 0, 1.5, 0, Wd, 3, C); part(GEO_BOX, plasA, g, 0, 6, 0, Wd + .3, 6, C + .3); part(roofG, roofB, g, 0, 9, 0, Wd + 1.2, 5, C + 2); for (let k = -3; k <= 3; k++) { part(GEO_BOX, beam, g, k * Wd / 7, 6, C / 2 + .2, .3, 6, .12); for (const y of [4.6, 7.4]) part(GEO_BOX, new THREE.MeshBasicMaterial({ color: 0xffc860 }), g, k * Wd / 7 + 1, y, C / 2 + .22, 1, 1.1, .05); } for (const y of [3, 6, 9]) part(GEO_BOX, beam, g, 0, y, C / 2 + .22, Wd + .3, .24, .12);
    part(GEO_BOX, lam(0x5a2a14), g, 0, 1.3, C / 2 + .08, 2, 2.6, .06); const lit = glowSprite(0xffc060, 9, .8); lit.position.set(0, 1.6, C / 2 + 1); g.add(lit); TH.door = lit;
    const sg = (() => { const t = mkTex(160, 128, c => { c.fillStyle = '#2a1a0c'; c.fillRect(0, 0, 160, 128); c.strokeStyle = '#ffd040'; c.lineWidth = 4; c.strokeRect(4, 4, 152, 120); c.fillStyle = '#f0e8d8'; c.beginPath(); c.ellipse(72, 58, 26, 14, -.1, 0, 7); c.fill(); c.fillRect(50, 66, 6, 18); c.fillRect(88, 66, 6, 18); c.save(); c.translate(98, 40); c.rotate(-.5); c.fillRect(-7, -16, 14, 28); c.restore(); c.beginPath(); c.ellipse(112, 28, 11, 7, -.3, 0, 7); c.fill(); c.fillStyle = '#ffd040'; c.font = 'bold 15px Georgia, serif'; c.textAlign = 'center'; c.fillText('The Prancing Pony', 80, 112); }, false); t.magFilter = THREE.LinearFilter; return new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }); })(); part(new THREE.PlaneGeometry(2.6, 2.1), sg, g, 3, 3.2, C / 2 + 1.7); part(GEO_BOX, beam, g, 3, 4.4, C / 2 + 1, .12, .12, 1.8); const gl2 = glowSprite(0xffc070, 3.6, .7); gl2.position.set(3, 3.2, C / 2 + 2.2); g.add(gl2); }
  bakeScenery(scene.children.slice(first));
  // the light of the town on a black wet night: a soft glow round every lit window, pools of lamplight and window light on the cobbles
  const glowPts = (list, col, size, op) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(list.flatMap(p => [p.x, p.y, p.z]), 3)); const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: TX.glow, color: col, size, sizeAttenuation: true, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); pts.frustumCulled = false; scene.add(pts); return pts; };
  glowPts(glows, 0xffa040, 2, .2); glowPts(glows, 0xffd8a0, .8, .36);
  const decals = (list, col, op) => { const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: TX.glow, color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }), list.length), Q = new THREE.Quaternion(); list.forEach(([s, x, r], i) => { _m4.compose(tw(s, x, .04), Q, new V3(r, 1, r)); im.setMatrixAt(i, _m4); }); im.frustumCulled = false; scene.add(im); return im; };
  decals(pools, 0xffa850, .13); decals(spill, 0xff9a40, .08); TH.pools = pools;
  // the rain: streaks all round you, the dark low cloud
  { const NR = 4200, A = new Float32Array(NR * 6), vel = new Float32Array(NR); for (let i = 0; i < NR; i++) { const x = rand(-22, 22), z = rand(-22, 22), y = rand(0, 26); A.set([x, y, z, x + .12, y + 1.1, z + .06], i * 6); vel[i] = rand(26, 34); }
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(A, 3)); TH.rainM = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0x8a9cc0, transparent: true, opacity: .5 })); TH.rainM.frustumCulled = false; TH.rainM.visible = false; scene.add(TH.rainM); TH.rain = { NR, vel }; }
  // the Nazgûl and their cones of dread
  TH.riders = []; for (let k = 0; k < 8; k++) { const M = makeNazgul(), fan = new THREE.BufferGeometry(); fan.setAttribute('position', new THREE.BufferAttribute(new Float32Array(16 * 3), 3)); const idx = []; for (let i = 1; i < 15; i++) idx.push(0, i, i + 1); fan.setIndex(idx); const cone = new THREE.Mesh(fan, new THREE.MeshBasicMaterial({ color: 0x9ab8ff, transparent: true, opacity: .2, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); cone.frustumCulled = false; cone.userData.keep = true; cone.visible = false; scene.add(cone); M.root.visible = false; if (M.shadow) M.shadow.visible = false; TH.riders.push({ M, cone }); }
}
const BREE = { det: 0, said: false, hidden: false, seenT: 0 };
function resetBree() {
  const TH = THEMES.bree, Y = LV.layout; BREE.det = 0; BREE.said = false; BREE.hidden = false; Music.mode = 0; TH.riders.forEach((n, k) => { let r, c; for (let t = 0; t < 400; t++) { r = 5 + (Math.random() * (Y.G - 6) | 0); c = 1 + (Math.random() * (Y.G - 2) | 0); if (Y.open[r][c] && Math.hypot(Y.cellS(r) - P.s, Y.cellX(c) - P.x) > 22) break; } Object.assign(n, { s: Y.cellS(r), x: Y.cellX(c), h: rand(0, TAU), way: [], state: 'walk', pause: rand(0, 2), lost: 0, repath: 0, last: null }); });
}
function updateBree(dt) {
  const TH = THEMES.bree, on = !!LV && LV.theme === 'bree' && state !== 'map' && state !== 'title'; if (TH.rainM) TH.rainM.visible = on; if (TH.riders) for (const n of TH.riders) { n.M.root.visible = on; n.cone.visible = on; if (n.M.shadow) n.M.shadow.visible = on; } if (!on) return;
  const Y = LV.layout, play = state === 'play', Cp = camera.position, pa = TH.rainM.geometry.attributes.position, A = pa.array; TH.rainM.position.set(Cp.x, 0, Cp.z);
  TH.rainM.position.y = Y0; for (let i = 0; i < TH.rain.NR; i++) { const k = i * 6; let y = A[k + 1] - TH.rain.vel[i] * dt; if (y < 0) y += 26; A[k + 1] = y; A[k + 4] = y + 1.1; } pa.needsUpdate = true;
  if (play && Math.random() < dt * .12) { const a = rand(0, TAU), r = rand(40, 120); boltAt(new V3(camera.position.x + Math.cos(a) * r, rand(-40, -10), camera.position.z + Math.sin(a) * r)); }   // (the storm right over the town, more often than elsewhere)
  for (let q = 0; q < 4; q++) if (Math.random() < dt * 30) { const a = rand(0, TAU), r = rand(.5, 13); tw(P.s + Math.cos(a) * r, P.x + Math.sin(a) * r, .05, _a); fx.spawn(_a.x, _a.y, _a.z, rand(-.5, .5), rand(1.2, 2.2), rand(-.5, .5), .22, .12, .03, [.75, .8, .95], [.45, .5, .7], 12); }   // (it splashes on the cobbles)

  if (AUTORUN && play) { const [r0, c0] = Y.cellOf(P.s, P.x), w = Y.path(r0, c0, Y.G - 2, 11); WALKTO = w.length > 1 ? w[1] : Y.goal; }   // testing
  // hiding in the hay
  const inHay = Y.hay.some(([s, x]) => Math.hypot(s - P.s, x - P.x) < 1.5); if (inHay !== BREE.hidden) { BREE.hidden = inHay; if (inHay && play) banner('HIDDEN IN THE HAY', 1); }
  let chasing = false;
  for (const n of TH.riders) {
    const ds = P.s - n.s, dx = P.x - n.x, d = Math.hypot(ds, dx) || .01, toP = Math.atan2(dx, ds), los = d < 26 && Y.lane(n.s, n.x, P.s, P.x);
    n.pause -= dt; n.repath -= dt;
    if (n.state === 'chase') { chasing = true; if (los && !BREE.hidden) { n.lost = 0; n.last = [P.s, P.x]; } else n.lost += dt;
      if (n.repath <= 0 && n.last) { n.repath = .4; const a = Y.cellOf(n.s, n.x), b = Y.cellOf(n.last[0], n.last[1]); n.way = Y.path(a[0], a[1], b[0], b[1]); }
      if (n.lost > 3.6) { n.state = 'walk'; n.way = []; if (!TH.riders.some(o => o.state === 'chase')) { if (play) banner('THEY HAVE LOST YOU', 1.4); Music.mode = 0; } }
    } else {
      if (!n.way.length && n.pause <= 0) { let r, c; for (let t = 0; t < 40; t++) { r = 1 + (Math.random() * (Y.G - 2) | 0); c = 1 + (Math.random() * (Y.G - 2) | 0); if (Y.open[r][c] && Math.hypot(Y.cellS(r) - n.s, Y.cellX(c) - n.x) > 12) break; } const a = Y.cellOf(n.s, n.x); n.way = Y.open[r][c] ? Y.path(a[0], a[1], r, c) : []; }
      if (play && !BREE.hidden && KH.invT <= 0) { const inCone = d < 13 && Math.abs(angDiff(n.h, toP)) < .62 && los, close = d < 2.6 && los; if (inCone || close) BREE.det += dt * (close ? 4 : 1.1 + (13 - d) * .14); }
    }
    const sp = n.state === 'chase' ? 6.2 : 2.5; let walk = 0; if (n.way.length && n.pause <= 0) { const [ws, wx] = n.way[0], es = ws - n.s, ex = wx - n.x, e = Math.hypot(es, ex); if (e < .35) n.way.shift(); else { n.s += es / e * sp * dt; n.x += ex / e * sp * dt; n.h += angDiff(n.h, Math.atan2(ex, es)) * Math.min(1, dt * 6); walk = 1; } }
    else if (n.state === 'chase' && los) n.h += angDiff(n.h, toP) * Math.min(1, dt * 6);
    if (play && d < 1.25 && !BREE.hidden && KH.invT <= 0 && n.pause <= 0) { n.pause = 1.3; S.screech(); flashV = Math.max(flashV, .5); cam.shake = .6; if (!cheats.god) khHurt(34, n, { unblock: true, kb: 9 }); else KH.invT = 1.2; banner('THE COLD OF THE BLACK BREATH!', 1.6); }
    place(n.M.root, n.s, n.x, 0, n.h); if (n.M.shadow) tw(n.s, n.x, .04, n.M.shadow.position); skinPlay(n.M, walk ? 'walk' : 'idle');
    // the cone on the cobbles, stopped by the walls
    const pp = n.cone.geometry.attributes.position, base = tw(n.s, n.x, .07); pp.setXYZ(0, base.x, base.y, base.z); for (let i = 0; i < 15; i++) { const a = n.h + (i / 14 - .5) * 1.24; let L_ = 13; for (let q = 1; q <= 13; q += .7) { if (!Y.free(n.s + Math.cos(a) * q, n.x + Math.sin(a) * q)) { L_ = q - .2; break; } } const e = tw(n.s + Math.cos(a) * L_, n.x + Math.sin(a) * L_, .07); pp.setXYZ(i + 1, e.x, e.y, e.z); } pp.needsUpdate = true; n.cone.material.color.setHex(n.state === 'chase' ? 0xff3a20 : 0x9ab8ff); n.cone.material.opacity = n.state === 'chase' ? .26 : .2;
  }
  BREE.det = clamp(BREE.det - dt * .45, 0, 1.2);
  if (play && BREE.det > .35 && !BREE.said) { BREE.said = true; banner('SOMETHING SENSES YOU...', 1.2); S.screech(); }
  if (BREE.det <= 0) BREE.said = false;
  if (play && BREE.det >= 1) { BREE.det = 0; BREE.said = false; banner('THE NINE HAVE SEEN YOU! RUN!', 2); S.screech(); S.roar(); cam.shake = .5; Music.mode = 1; for (const n of TH.riders) if (Math.hypot(n.s - P.s, n.x - P.x) < 32 && n.state !== 'chase') { n.state = 'chase'; n.last = [P.s, P.x]; n.lost = 0; n.repath = 0; n.pause = 0; n.way = []; } }
  // the squares are checkpoints; The Prancing Pony's door is the way out
  if (play) { for (const [s, x] of Y.squares) if (Math.hypot(s - P.s, x - P.x) < 6 && (gs.cp.s !== s + 0 || gs.cp.x !== x) && gs.cp.s < s) { gs.cp = { s, x, y: 0, t: gs.time, deaths: 0 }; S.check(); banner('A QUIET CORNER: CHECKPOINT', 1.2); }
    if (Math.hypot(P.s - Y.goal[0], P.x - Y.goal[1]) < 2.8) { banner('INTO THE PRANCING PONY!', 2.2); roamWin('SAFE AT THE PRANCING PONY!'); } }
  if (TH.door) TH.door.material.opacity = .65 + Math.sin(T * 3) * .15;
}
THEMES.bree = natTheme({
  wallTex: TX.rock, floorTex: TX.floor, tint: [.75, .76, .82], door: 0x6a6a7a,
  env: { sky: [0x000104, 0x020308, 0x060810, 0x0a0c16], fog: [12, 72], fogC: 0x06080e, bloom: 1, amb: [0x3a3c58, .36], hemi: [0x6a7498, 0x100c0a, .26], sun: [0x7a88c8, .14], east: [0xff9050, .1], bolts: true, cloud: 0x1a1e2a },   // (a black night of rain and thunder)
  orc: MT_ORC,
  scenery(L) { buildBree(L, this); },
});
// --- Mirkwood: a primeval forest. Trees as wide as towers on great flaring roots, their tops lost in a roof of leaves that lets down only a few shafts of green light, giant ferns, hanging vines
//     and pale fungus on the floor, the moss-eaten ruins of a people long gone among them. Stairs of root and plank climb to walkways slung between the trunks. Twelve spiders are hunting in it.
function primevalLayout() {
  const N = 201, C = 100, hs = new Float32Array(N * N), g = new Array(N * N).fill('g'); let seed = 91; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const ruins = [[-52, -30, 12], [0, 0, 15], [48, 34, 12], [-20, 54, 10], [44, -48, 11]];
  const lie = (s, x) => 2 + Math.sin(s * .045) * Math.cos(x * .038) * 2.6 + Math.sin(s * .11 + 1) * Math.sin(x * .09) * 1.1 + Math.sin(s * .29 + x * .21) * .25 + 16 * Math.max(ss(82, 98, Math.abs(s)), ss(82, 98, Math.abs(x))) - 3 * Math.exp(-Math.pow(s - Math.sin(x * .05) * 18 - 22, 2) / 40);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, s = C - j, x = C - i; let y = lie(s, x); for (const [rs, rx, r] of ruins) { const d = Math.hypot(s - rs, x - rx), w = ss(r + 7, r - 1, d), top = lie(rs, rx) + 1; y = lerp(y, top, w); if (d < r) g[k] = 'r'; } hs[k] = y; }
  const at = (s, x) => { const q = clamp(C - x, 0, N - 1.01), v = clamp(C - s, 0, N - 1.01), i = q | 0, j = v | 0; return hs[j * N + i]; };
  // the giants: well spread, off the ruins' floors
  const giants = []; for (let t = 0; t < 900 && giants.length < 40; t++) { const s = rnd() * 176 - 88, x = rnd() * 176 - 88, r = 3 + rnd() * 3.6; if (giants.some(q => Math.hypot(q.s - s, q.x - x) < q.r + r + 11) || ruins.some(([rs, rx, rr]) => Math.hypot(rs - s, rx - x) < rr + r + 3) || Math.hypot(s + 82, x) < 12) continue; giants.push({ s, x, r, y: at(s, x), ph: rnd() * 6 }); }
  const blocks = giants.flatMap(q => [[q.s - q.r * .95, q.s + q.r * .95, q.x - q.r * .95, q.x + q.r * .95, q.y + 80, 'wall', -20], [q.s - q.r * 1.75, q.s + q.r * 1.75, q.x - q.r * 1.75, q.x + q.r * 1.75, q.y + 1.8, 'wall', -20]]);   // (the trunk, and the knot of roots round its foot)
  // the ruins: columns standing and fallen, broken walls, a great gate, a stepped plinth with a stone head
  const cols = [], rwalls = [], heads = [];
  ruins.forEach(([rs, rx, r], n) => { const yr = at(rs, rx), m = n === 1 ? 14 : 10; for (let k = 0; k < m; k++) { const a = k / m * TAU + n, cs = rs + Math.cos(a) * r * .9, cx = rx + Math.sin(a) * r * .9, h = k % 3 === 2 ? 1 + rnd() * 2 : 6 + rnd() * 7; cols.push([cs, cx, yr, h]); blocks.push([cs - .85, cs + .85, cx - .85, cx + .85, yr + h, 'wall', -20]); } for (let k = 0; k < 3; k++) { const a = rnd() * TAU, d = r * (.5 + rnd() * .2), ws = rs + Math.cos(a) * d, wx = rx + Math.sin(a) * d, along = rnd() < .5, L_ = 4 + rnd() * 5, h = 1.6 + rnd() * 3; rwalls.push([ws, wx, yr, along, L_, h]); blocks.push(along ? [ws - L_ / 2, ws + L_ / 2, wx - .7, wx + .7, yr + h, 'wall', -20] : [ws - .7, ws + .7, wx - L_ / 2, wx + L_ / 2, yr + h, 'wall', -20]); } heads.push([rs, rx, yr, a0(n)]); blocks.push([rs - 2.1, rs + 2.1, rx - 2.1, rx + 2.1, yr + 3.4, 'wall', -20]); });
  function a0(n) { return n * 1.3; }
  // the walkways: rings round some of the giants joined by plank bridges, climbed by long ramps from the ground
  const W = 13, deck = newDeck(-100, -100, 201, 201), put = (s, x, y) => { const i = Math.round(x + 100), j = Math.round(s + 100); if (y < at(s, x) + .25) return; if (i >= 0 && j >= 0 && i < deck.w && j < deck.h) deckPut(deck, j * deck.w + i, y); };
  const inner = giants.filter(q => Math.hypot(q.s, q.x) < 72), hubs = []; for (const q of inner) { if (hubs.length >= 12) break; if (hubs.every(h => Math.hypot(h.s - q.s, h.x - q.x) > 16)) hubs.push(q); }
  const links = []; hubs.forEach((a, i) => { const near = hubs.map((b, j) => [Math.hypot(a.s - b.s, a.x - b.x), j]).filter(o => o[1] !== i).sort((u, v) => u[0] - v[0]).slice(0, 2); for (const [d, j] of near) if (d < 52 && !links.some(l => (l[0] === i && l[1] === j) || (l[0] === j && l[1] === i))) links.push([i, j]); });
  for (const h of hubs) { h.yw = Math.max(W, h.y + 9); h.yw = W + 1; const R0 = h.r + 2.8; for (let a = 0; a < TAU; a += .4 / R0) for (const w of [-1.1, -.4, .4, 1.1]) put(h.s + Math.cos(a) * (R0 + w), h.x + Math.sin(a) * (R0 + w), h.yw); }
  const spans = []; for (const [i, j] of links) { const a = hubs[i], b = hubs[j], ang = Math.atan2(b.x - a.x, b.s - a.s), s0 = a.s + Math.cos(ang) * (a.r + 3.2), x0 = a.x + Math.sin(ang) * (a.r + 3.2), s1 = b.s - Math.cos(ang) * (b.r + 3.2), x1 = b.x - Math.sin(ang) * (b.r + 3.2), L_ = Math.hypot(s1 - s0, x1 - x0); if (L_ < 3) continue; spans.push({ s0, x0, s1, x1, L: L_, ang, y: a.yw, sag: Math.min(1, L_ * .03) }); for (let t = 0; t <= 1; t += .3 / L_) { const y = a.yw - Math.sin(t * Math.PI) * Math.min(1, L_ * .03); for (let w = -1.4; w <= 1.4; w += .5) put(lerp(s0, s1, t) - Math.sin(ang) * w, lerp(x0, x1, t) + Math.cos(ang) * w, y); } }
  const ramps = []; for (const h of hubs.slice(0, 5)) { const ang = h.ph, R0 = h.r + 3.2, sa = h.s + Math.cos(ang) * R0, xa = h.x + Math.sin(ang) * R0, tang = ang + Math.PI / 2, L_ = 26, sb = sa + Math.cos(tang) * L_, xb = xa + Math.sin(tang) * L_, gy = at(sb, xb); if (Math.abs(sb) > 90 || Math.abs(xb) > 90) continue; ramps.push({ sa, xa, sb, xb, ya: h.yw, yb: gy, tang, L: L_ }); for (let t = 0; t <= 1; t += .3 / L_) { const y = lerp(h.yw, gy + .1, t); for (let w = -2; w <= 2; w += .5) put(lerp(sa, sb, t) - Math.sin(tang) * w, lerp(xa, xb, t) + Math.cos(tang) * w, y); } }
  // the spiders: on the floor among the roots and up on the walkways, well away from where you come in
  const naz = []; for (let t = 0; t < 400 && naz.length < 12; t++) { const up = naz.length % 3 === 2 && hubs.length, h = up ? hubs[rnd() * hubs.length | 0] : null, s = up ? h.s + Math.cos(t) * (h.r + 2.8) : rnd() * 160 - 80, x = up ? h.x + Math.sin(t) * (h.r + 2.8) : rnd() * 160 - 80; if (Math.hypot(s + 82, x) < 34 || naz.some(n => Math.hypot(n[0] - s, n[1] - x) < 16) || giants.some(q => Math.hypot(q.s - s, q.x - x) < q.r + 1.5 && !up)) continue; naz.push([s, x, up ? h.yw : at(s, x)]); }
  return { field: [-92, 92, -92, 92], start: [-84, 0], startH: 0, deck, terrain: { w: N, h: N, hs, cx: C, cy: C, sea: -999, g }, nazgul: naz, springs: [], layout: { blocks, prime: true, giants, cols, rwalls, heads, ruins, hubs, spans, ramps } };
}
function primevalContent(L) {
  const Y = L.layout, at = (s, x) => terrainAt(s, x, true); let n = 0;
  for (const [rs, rx, r] of Y.ruins) for (const [a, k] of [[.8, n % 2 ? 'q' : 'b'], [2.8, 'c'], [4.7, n % 2 ? 'b' : 'r']]) addCrate(k, rs + Math.cos(a) * r * .6, rx + Math.sin(a) * r * .6, 0, at(rs, rx) + 3), n++;
  for (const h of Y.hubs) { addCrate(n++ % 3 ? 'b' : 'q', h.s + h.r + 2.8, h.x, 0, h.yw + 2); }
  for (const sp of Y.spans) for (let d = 1; d < sp.L; d += 4) addApple(lerp(sp.s0, sp.s1, d / sp.L), lerp(sp.x0, sp.x1, d / sp.L), sp.y + .5);
  for (let k = 0; k < 40; k++) { const s = rand(-85, 85), x = rand(-85, 85); if (!Y.giants.some(q => Math.hypot(q.s - s, q.x - x) < q.r + 1)) addApple(s, x, at(s, x) + .8); }
}
function buildPrimeval(L, TH) {
  const Y = L.layout, T_ = L.terrain, first = scene.children.length, at = (s, x) => terrainAt(s, x, true), sky = TH.env;
  const TLeaf = TX.arMoss, grd = surf(TLeaf, { sky, vc: true, rough: 1, bump: 2.4, env: .03 });   // (Tokara's own mossy forest floor, from Unreal Tournament 2004's Arborea)
  groundMesh(T_, TLeaf, (k, sl, y) => k === 'r' ? [.5, .5, .44] : [.58 + Math.random() * .1, .66 + clamp(y / 20, 0, .08), .5], 7, () => grd);
  wideFloor(TLeaf, 0x3a4a2a, 90, 12, 800);
  const barkT = TX.arBark || mkTex(128, 256, c => { c.fillStyle = '#3a2c20'; c.fillRect(0, 0, 128, 256); for (let i = 0; i < 700; i++) { const v = Math.random(); c.fillStyle = v < .45 ? 'rgba(14,10,6,.5)' : v < .8 ? 'rgba(92,72,50,.35)' : 'rgba(60,90,40,.28)'; c.fillRect(Math.random() * 128, Math.random() * 256, 1 + Math.random() * 3, 12 + Math.random() * 48); } }); barkT.magFilter = THREE.LinearFilter; const bark = surf(barkT, { sky, color: 0xc0b0a0, rough: .95, bump: 5, env: .03 });
  const stone = surf(TX.rock, { sky, color: 0x7e8a70, rough: .95, bump: 3.5, env: .05, tri: 3 }), stoneD = surf(TX.rock, { sky, color: 0x5a6650, rough: .95, bump: 3.5, env: .05, tri: 3 }), moss = lam(0x4a7a30), wood = surf(TX.rrWood || TX.wood, { sky, color: 0x9a7a5a, rough: .9, bump: 2, tri: 1.2 }), rope = surf(TX.arRope, { sky, color: 0xc8b890, rough: 1, bump: 1 }), vine = lam(0x2a4a20);   // (the planks in Rrajigar's wood, the ropes in Arborea's)
  // the great trees: a trunk with flaring root-buttresses that spread far out over the floor, boughs high above
  const giantGeo = r => { const NA = 26, NY = 13, H = 86, pos = [], uv = [], idx = []; for (let j = 0; j <= NY; j++) { const t = j / NY, y = t * t * H - 1.5, fl = 1 + .7 * Math.exp(-y / 2) + .25 * Math.exp(-y / 14); for (let i = 0; i <= NA; i++) { const a = i / NA * TAU, lobe = 1 + (.34 * Math.pow(Math.abs(Math.sin(a * 3.5)), 2.4) - .1) * Math.exp(-y / 9) * .9, rr = r * (1 - t * .55) * fl * lobe * (1 + Math.sin(a * 11 + y * .3) * .025); pos.push(Math.cos(a) * rr, y, Math.sin(a) * rr); uv.push(i / NA * 3, y / 14); if (j < NY && i < NA) { const k = j * (NA + 1) + i; idx.push(k, k + NA + 1, k + 1, k + 1, k + NA + 1, k + NA + 2); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const lA = [], lB = [], lC = [], bough = []; const geoCache = [giantGeo(1)];
  for (const q of Y.giants) { const p = tw(q.s, q.x, q.y), m = new THREE.Mesh(geoCache[0], bark); m.position.copy(p); m.scale.set(q.r, 1, q.r); m.rotation.y = q.ph; scene.add(m);
    for (let k = 0; k < 7; k++) { const a = rand(0, TAU), y0 = rand(26, 58), L_ = rand(12, 26), e = tw(q.s + Math.cos(a) * L_, q.x + Math.sin(a) * L_, q.y + y0 + rand(4, 10)), b0 = tw(q.s + Math.cos(a) * q.r * .6, q.x + Math.sin(a) * q.r * .6, q.y + y0), d = e.clone().sub(b0), b = part(new THREE.CylinderGeometry(.35, q.r * .28, d.length(), 7), bark, scene, (b0.x + e.x) / 2, (b0.y + e.y) / 2, (b0.z + e.z) / 2); b.quaternion.setFromUnitVectors(UPV, d.normalize());
      for (let c = 0; c < 9; c++) { const rr = rand(2, 9), pa = rand(0, TAU), sc = rand(4, 9); (c % 3 ? c % 3 === 1 ? lA : lB : lC).push([e.x + Math.cos(pa) * rr, e.y + rand(-2, 3), e.z + Math.sin(pa) * rr, sc, sc * .55, sc]); } } }
  // lesser trees, the roof of leaves, vines hanging out of it
  { const sm = [], tr = new THREE.CylinderGeometry(1, 1.25, 1, 7); for (let k = 0; k < 150; k++) { const s = rand(-90, 90), x = rand(-90, 90); if (Y.giants.some(q => Math.hypot(q.s - s, q.x - x) < q.r * 2.2) || Y.ruins.some(([rs, rx, r]) => Math.hypot(rs - s, rx - x) < r)) continue; const q = tw(s, x, at(s, x)), h = rand(9, 20), r = rand(.22, .5); sm.push([q.x, q.y + h / 2, q.z, r, h, r, 0]); for (let c = 0; c < 4; c++) { const sc = rand(1.6, 3.6); (c % 2 ? lB : lC).push([q.x + rand(-2.5, 2.5), q.y + h + rand(-1.5, 2), q.z + rand(-2.5, 2.5), sc, sc * .6, sc]); } } instanced(tr, bark, sm); }
  for (let k = 0; k < 900; k++) { const q = tw(rand(-120, 120), rand(-120, 120), rand(44, 62)), sc = rand(7, 14); (k % 3 ? k % 3 === 1 ? lA : lB : lC).push([q.x, q.y, q.z, sc, sc * .45, sc]); }
  const leafM = c => { const m = surf(TX.leaf, { sky, color: c, rough: 1, bump: 2, env: .03 }); return m; }, lg = new THREE.IcosahedronGeometry(1, 1); {   // the roof of leaves: crossed cards of Arborea's leafy sprays and bare branches, thousands of them, so the light comes through in flecks (TX.arLeaves, TX.arBranch)
    const card = new THREE.PlaneGeometry(1, 1), Q = new THREE.Quaternion(), S3 = new V3(), Pq = new V3(), E_ = new THREE.Euler();
    const cards = (list, tex, col, per, k = 1.5) => { const m = ps1(new THREE.MeshLambertMaterial({ map: tex, color: col, alphaTest: .42, side: THREE.DoubleSide })), im = new THREE.InstancedMesh(card, m, list.length * per); let i = 0; for (const [x, y, z, sx, sy] of list) for (let c = 0; c < per; c++) { E_.set(rand(-.9, .9), rand(0, TAU), rand(-.5, .5)); Q.setFromEuler(E_); _m4.compose(Pq.set(x + rand(-sx, sx) * .4, y + rand(-sy, sy) * .5, z + rand(-sx, sx) * .4), Q, S3.set(sx * k, sx * k, 1)); im.setMatrixAt(i++, _m4); } im.frustumCulled = false; scene.add(im); return im; };
    cards(lA, TX.arLeaves, 0xb0d090, 3); cards(lB, TX.arLeaves, 0x8ab070, 3); cards(lC, TX.arBranch, 0x6a7a5a, 2, 1.8); cards(lC, TX.arLeaves, 0x6a9058, 2);
  }
  { const vs = []; for (let k = 0; k < 340; k++) { const s = rand(-88, 88), x = rand(-88, 88), y0 = at(s, x) + rand(3, 14), h = rand(20, 44), q = tw(s, x, y0 + h / 2); vs.push([q.x, q.y, q.z, rand(.03, .08), h, rand(.03, .08), rand(0, 3)]); } { const vm = ps1(new THREE.MeshLambertMaterial({ map: TX.arVines, color: 0x9ab080, alphaTest: .4, side: THREE.DoubleSide })), vg = new THREE.PlaneGeometry(1, 1), vi = new THREE.InstancedMesh(vg, vm, vs.length), Q = new THREE.Quaternion(), S3 = new V3(), Pq = new V3(); vs.forEach((v, i) => { Q.setFromAxisAngle(UPV, v[6]); _m4.compose(Pq.set(v[0], v[1], v[2]), Q, S3.set(rand(1.6, 3.2), v[4], 1)); vi.setMatrixAt(i, _m4); }); vi.frustumCulled = false; scene.add(vi); } }   // (hanging curtains of Arborea's vines)
  // giant ferns (crossed cards), pale fungus that glows, roots and boulders on the floor
  const fernT = mkTex(128, 128, c => { c.clearRect(0, 0, 128, 128); for (let f = 0; f < 7; f++) { const a = -1.5 + f * .5, bx = 64, by = 126; let x = bx, y = by, d = a; c.lineWidth = 2; c.strokeStyle = '#3e7a2e'; for (let k = 0; k < 14; k++) { const nx = x + Math.sin(d) * 8, ny = y - Math.cos(d) * 8; c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke(); const L_ = (14 - k) * 1.5; c.strokeStyle = k % 2 ? '#5aa03a' : '#4a8e32'; c.beginPath(); c.moveTo(nx, ny); c.lineTo(nx + Math.cos(d) * L_, ny + Math.sin(d) * L_ * .4); c.moveTo(nx, ny); c.lineTo(nx - Math.cos(d) * L_, ny - Math.sin(d) * L_ * .4); c.stroke(); x = nx; y = ny; d += a * .05; } } }, false); fernT.magFilter = THREE.LinearFilter;
  { const fm = new THREE.MeshLambertMaterial({ map: TX.arFern || fernT, color: 0xc0d8a8, alphaTest: .4, side: THREE.DoubleSide }), fg = new THREE.PlaneGeometry(1, 1), l = []; for (let k = 0; k < 1700; k++) { const s = rand(-90, 90), x = rand(-90, 90); if (Y.giants.some(q => Math.hypot(q.s - s, q.x - x) < q.r * .9)) continue; const q = tw(s, x, at(s, x)), z = rand(1.2, 3.4); const r = rand(0, 3); l.push([q.x, q.y + z * .45, q.z, z * 1.5, z, 1, r], [q.x, q.y + z * .45, q.z, z * 1.5, z, 1, r + 1.57]); } instanced(fg, fm, l); }
  { const caps = [], stems = [], gl = []; for (let k = 0; k < 170; k++) { const s = rand(-90, 90), x = rand(-90, 90), q = tw(s, x, at(s, x)), z = rand(.2, .75); stems.push([q.x, q.y + z * .5, q.z, z * .14, z, z * .14]); caps.push([q.x, q.y + z, q.z, z * .6, z * .24, z * .6]); if (k % 5 === 0) gl.push(q.clone().setY(q.y + z)); } instanced(GEO.cyl, lam(0xc8c8a0), stems); instanced(GEO.sph, new THREE.MeshBasicMaterial({ color: 0x8affc8 }), caps); gl.slice(0, 26).forEach(p => { const g = glowSprite(0x6affb0, 3, .4); g.position.copy(p); scene.add(g); }); }
  { const bo = []; for (let k = 0; k < 150; k++) { const s = rand(-90, 90), x = rand(-90, 90), q = tw(s, x, at(s, x)), r = rand(.5, 2.2); bo.push([q.x, q.y + r * .2, q.z, r, r * .6, r, rand(0, 3)]); } instanced(new THREE.IcosahedronGeometry(1, 1), stoneD, bo); }
  // tall grass over the floor in clumps, thickest in the open between the trunks (Arborea's grass cards, crossed)
  { const gm = ps1(new THREE.MeshLambertMaterial({ map: TX.arGrass, color: 0xa8c088, alphaTest: .45, side: THREE.DoubleSide })), gg = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), list = [];
    for (let k = 0; k < 9000 && list.length < 5200; k++) { const s = rand(-90, 90), x = rand(-90, 90); if (Y.giants.some(q => Math.hypot(q.s - s, q.x - x) < q.r * 1.9) || Y.ruins.some(([rs, rx, r]) => Math.hypot(rs - s, rx - x) < r * .8)) continue; if (Math.sin(s * .13) * Math.cos(x * .11) + Math.sin(s * .05 + x * .07) < -.4) continue; list.push(tw(s, x, at(s, x) - .05)); }
    const gi = new THREE.InstancedMesh(gg, gm, list.length * 2), Q = new THREE.Quaternion(), S3 = new V3(); list.forEach((p, i) => { const a = rand(0, Math.PI), h = rand(.8, 1.6), w = rand(1.2, 2.2); for (let c = 0; c < 2; c++) { Q.setFromAxisAngle(UPV, a + c * Math.PI / 2); _m4.compose(p, Q, S3.set(w, h, 1)); gi.setMatrixAt(i * 2 + c, _m4); } }); gi.frustumCulled = false; scene.add(gi); }
  // the ruins: fluted columns, some standing to their capitals, some broken; walls with a lintel; a great stone head on a plinth, staring
  for (const [s, x, y, h] of Y.cols) { const q = tw(s, x, y); part(new THREE.CylinderGeometry(.75, .9, h, 10), stone, scene, q.x, q.y + h / 2, q.z); part(GEO_BOX, stoneD, scene, q.x, q.y + .3, q.z, 2.2, .6, 2.2); if (h > 5) part(new THREE.CylinderGeometry(1.25, .8, .9, 10), stone, scene, q.x, q.y + h + .1, q.z); part(GEO.ico, moss, scene, q.x + rand(-.7, .7), q.y + rand(1, h), q.z + rand(-.7, .7), rand(.4, .9), rand(.3, .8), rand(.4, .9)); }
  for (const [s, x, y, along, L_, h] of Y.rwalls) { const q = tw(s, x, y + h / 2); part(GEO_BOX, stoneD, scene, q.x, q.y, q.z, along ? 1.4 : L_, h, along ? L_ : 1.4); part(GEO.ico, moss, scene, q.x, q.y + h / 2, q.z, along ? 1 : L_ * .45, .4, along ? L_ * .45 : 1); }
  for (const [s, x, y, f] of Y.heads) { const g = new THREE.Group(); place(g, s, x, y, f); scene.add(g); part(GEO_BOX, stoneD, g, 0, .5, 0, 5, 1, 5); part(GEO_BOX, stone, g, 0, 1.3, 0, 3.8, .7, 3.8); part(GEO_BOX, stone, g, 0, 3.6, 0, 2.4, 3.2, 2.4); part(GEO_BOX, stoneD, g, 0, 3.4, 1.28, .5, 1, .4); for (const sx of [-1, 1]) { part(GEO_BOX, stoneD, g, sx * .62, 4.1, 1.22, .55, .28, .12); part(GEO.sph, new THREE.MeshBasicMaterial({ color: 0x8affc8 }), g, sx * .62, 4.1, 1.26, .12, .12, .06); } part(GEO_BOX, stoneD, g, 0, 2.5, 1.25, 1.2, .25, .1); part(GEO.ico, moss, g, 0, 5.3, 0, 1.5, .5, 1.5); const gl = glowSprite(0x6affb0, 4, .3); gl.position.set(0, 4.1, 1.5); g.add(gl); }
  // the walkways: plank rings round the trunks, swaying rope bridges, long ramps up from the floor
  const pl = [], rp = [], ps_ = []; for (const h of Y.hubs) { const R0 = h.r + 2.8, n = Math.ceil(TAU * R0 / 1); for (let k = 0; k < n; k++) { const a = k / n * TAU, s = h.s + Math.cos(a) * R0, x = h.x + Math.sin(a) * R0, q = tw(s, x, h.yw - .08); pl.push([q.x, q.y, q.z, 3, .14, TAU * R0 / n + .1, a]); if (k % 3 === 0) { const o = tw(h.s + Math.cos(a) * (R0 + 1.5), h.x + Math.sin(a) * (R0 + 1.5), h.yw + .6); ps_.push([o.x, o.y, o.z, .07, 1.3, .07]); } } const gl = tw(h.s + h.r + 1.2, h.x, h.yw + 2), gs_ = glowSprite(0xffc870, 3, .55); gs_.position.copy(gl); scene.add(gs_); }
  const lay = (s0, x0, y0, s1, x1, y1, w, sag) => { const L_ = Math.hypot(s1 - s0, x1 - x0), n = Math.ceil(L_ / .7), ang = Math.atan2(x1 - x0, s1 - s0); for (let k = 0; k < n; k++) { const t = (k + .5) / n, s = lerp(s0, s1, t), x = lerp(x0, x1, t), y = lerp(y0, y1, t) - Math.sin(t * Math.PI) * sag, q = tw(s, x, y - .06); pl.push([q.x, q.y, q.z, w, .1, .62, ang]); if (k % 2 === 0) for (const sd of [-1, 1]) { const o = tw(s - Math.sin(ang) * sd * (w / 2 - .05), x + Math.cos(ang) * sd * (w / 2 - .05), y + .95); rp.push([o.x, o.y, o.z, .05, .05, 1.5, ang]); const v = tw(s - Math.sin(ang) * sd * (w / 2 - .05), x + Math.cos(ang) * sd * (w / 2 - .05), y + .45); ps_.push([v.x, v.y, v.z, .03, 1, .03]); } } };
  for (const sp of Y.spans) lay(sp.s0, sp.x0, sp.y, sp.s1, sp.x1, sp.y, 3, sp.sag); for (const r of Y.ramps) lay(r.sa, r.xa, r.ya, r.sb, r.xb, r.yb + .1, 4, 0);
  instanced(GEO_BOX, wood, pl); instanced(GEO_BOX, rope, rp); instanced(GEO.cyl, rope, ps_);
  // webs between the trunks, thick as sheets, with cocoons hanging in them
  { const webT = mkTex(256, 256, c => { c.clearRect(0, 0, 256, 256); c.strokeStyle = 'rgba(220,230,220,.7)'; c.lineWidth = 1.4; for (let k = 0; k < 18; k++) { const a = k / 18 * TAU; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.cos(a) * 128, 128 + Math.sin(a) * 128); c.stroke(); } for (let r = 12; r < 128; r += 11) { c.beginPath(); for (let k = 0; k <= 18; k++) { const a = k / 18 * TAU, rr = r + (k % 2 ? -2 : 2); c[k ? 'lineTo' : 'moveTo'](128 + Math.cos(a) * rr, 128 + Math.sin(a) * rr); } c.stroke(); } }, false); webT.magFilter = THREE.LinearFilter; const wm = new THREE.MeshBasicMaterial({ map: webT, transparent: true, opacity: .55, depthWrite: false, side: THREE.DoubleSide }); let n = 0; for (const a of Y.giants) { for (const b of Y.giants) { if (a === b || n >= 34) continue; const d = Math.hypot(a.s - b.s, a.x - b.x); if (d > 26 || a.s > b.s) continue; const ms = (a.s + b.s) / 2, mx = (a.x + b.x) / 2, w = d - a.r * .5 - b.r * .5, m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * .75), wm); tw(ms, mx, at(ms, mx) + w * .42 + 2, m.position); m.rotation.y = Math.atan2(b.s - a.s, -(b.x - a.x)); m.userData.keep = true; scene.add(m); n++; if (n % 2) part(GEO.sph, lam(0xc8c8b8), scene, m.position.x, m.position.y - rand(.5, 2), m.position.z, .55, 1.1, .55); } } }
  // shafts of green-gold light through the roof, each with its pool on the floor
  for (let k = 0; k < 24; k++) { const s = rand(-82, 82), x = rand(-82, 82); if (Y.giants.some(q => Math.hypot(q.s - s, q.x - x) < q.r + 2)) continue; const y = at(s, x), w = rand(3, 6.4), H = 48, m = new THREE.Mesh(new THREE.ConeGeometry(w, H, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xc8f08a, transparent: true, opacity: .085, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.rotation.x = Math.PI; tw(s, x, y + H / 2 - .3, m.position); m.userData.keep = true; scene.add(m); const pool = new THREE.Mesh(new THREE.CircleGeometry(w * .95, 18), new THREE.MeshBasicMaterial({ color: 0xc8f08a, transparent: true, opacity: .14, depthWrite: false, blending: THREE.AdditiveBlending })); pool.rotation.x = -Math.PI / 2; tw(s, x, y + .25, pool.position); pool.userData.keep = true; scene.add(pool); }
  bakeScenery(scene.children.slice(first));
}
function updatePrimeval(dt) {
  if (!LV || LV.theme !== 'mirkwood' || !LV.layout.prime || state === 'map' || state === 'title') return;
  for (let k = 0; k < 3; k++) if (Math.random() < dt * 20) fx.spawn(...tw(P.s + rand(-18, 18), P.x + rand(-18, 18), P.y + rand(.2, 7)).toArray(), rand(-.15, .15), rand(-.05, .15), rand(-.15, .15), rand(3, 6), .07, .02, [.8, 1, .6], [.4, .7, .3]);   // (motes in the green light)
  if (Math.random() < dt * 5) smoke.spawn(...tw(P.s + rand(-30, 30), P.x + rand(-30, 30), terrainAt(P.s, P.x, true) + rand(.1, .8)).toArray(), rand(-.2, .2), .02, rand(-.2, .2), rand(7, 11), 4, 10, [.2, .32, .2], [.32, .44, .3], 0, .14);   // (ground mist)
}
// --- the Colosseum of Rohan: a round arena of pale stone under banners, its stands packed and roaring. Choose a trial from the list, then fight it round by round. A place to try
//     out any foe in the game, and any new one: a trial is just a list of rounds, each a list of foe kinds (see UK_KINDS and the bosses in spawnUruk)
// a Kingdom Hearts cup from one seed on: its rounds are the seeds still to fight, as in the Coliseum, each announced by its number and team
function cupLayout(ci, from = 0) {
  const C = KH_CUPS[ci], ss = C.seeds.filter(s => s.wave.length).slice(from), L = arenaLayout(-1, { name: C.name, rounds: ss.map(s => s.wave) });
  L.layout.plazas[0].names = ss.map(s => `SEED ${s.n}: ${s.team.toUpperCase()}`); L.layout.plazas[0].title = L.layout.plazas[0].names[0]; return L;
}
function arenaLayout(k, T0) {
  const T = T0 || ARENA_TRIALS[k], names = T.rounds.map((_, i) => i ? `ROUND ${i + 1} OF ${T.rounds.length}` + (i === T.rounds.length - 1 ? ': THE CHAMPION!' : '') : '');
  const blocks = []; for (let k = 0; k < 96; k++) { const a = k / 96 * TAU, s = Math.cos(a) * 23, x = Math.sin(a) * 23; blocks.push([s - .9, s + .9, x - .9, x + .9, 3, 'wall', -2]); }   // (the wall round the floor)
  return { field: [-26, 26, -26, 26], start: [-15, 0], layout: { blocks, arena: true, plazas: [{ s: 0, x: 0, y: 0, r: 19, waves: T.rounds, names, title: T.name + ' · ROUND 1', boss: true, last: true, breach: [0, 0], bossTo: [8, 0], bossHp: 700, noAdds: true }] } };
}
function arenaContent() { for (const [k, s, x] of [['q', -16, 8], ['su', -16, -8], ['b', 16, 8], ['q', 16, -8]]) addCrate(k, s, x, 0, 4); }
function buildArena(L, TH) {
  if (THEMES.arena.built) return; THEMES.arena.built = true;   // (every trial is fought in the one arena)
  const first = scene.children.length, sky = TH.env;
  const sand = (() => { const t = mkTex(128, 128, g => { g.fillStyle = '#c8a878'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 1600; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(120,90,50,.18)' : 'rgba(255,240,200,.2)'; g.fillRect(Math.random() * 128, Math.random() * 128, 1.5, 1.5); } }); t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 10); return t; })();
  const floor = new THREE.Mesh(new THREE.CircleGeometry(22, 48), ps1(new THREE.MeshLambertMaterial({ map: sand }))); floor.rotation.x = -Math.PI / 2; floor.position.copy(tw(0, 0, .01)); floor.receiveShadow = true; floor.userData.keep = true; scene.add(floor);
  { const ring = new THREE.Mesh(new THREE.RingGeometry(7.6, 8.2, 48), lam(0x8a6a3a)); ring.rotation.x = -Math.PI / 2; ring.position.copy(tw(0, 0, .03)); scene.add(ring); const em = new THREE.Mesh(new THREE.CircleGeometry(3.4, 6), lam(0x2a6a2a)); em.rotation.x = -Math.PI / 2; em.position.copy(tw(0, 0, .04)); scene.add(em); }   // (the horse of Rohan's green, in the middle)
  const stone = surf(TX.marble, { sky, color: 0xe8dcc0, rough: .7, bump: 1.6, env: .3, tri: 3 }), stoneD = surf(TX.marble, { sky, color: 0xb8a888, rough: .7, bump: 1.6, env: .2, tri: 3 }), gold = lam(0xd8a840, { emissive: 0x2a1a04 }), wood = lam(0x6a4422);
  // the wall round the floor, and the tiers of seats rising behind it, crowded
  { const w = new THREE.Mesh(new THREE.CylinderGeometry(22.4, 22.4, 3, 48, 1, true), stoneD); w.position.copy(tw(0, 0, 1.5)); w.material.side = THREE.DoubleSide; scene.add(w); part(new THREE.TorusGeometry(22.5, .3, 6, 48), gold, scene, ...tw(0, 0, 3).toArray()).rotation.x = Math.PI / 2; }
  const crowd = [], cols = [0x7a2a1a, 0x2a4a7a, 0x3a6a2a, 0xc8a050, 0x6a3a6a, 0x8a8a8a]; for (let t = 0; t < 7; t++) { const r = 23.6 + t * 1.6, y = 3.4 + t * 1.1; const step = new THREE.Mesh(new THREE.CylinderGeometry(r + .8, r + .8, 1.1, 56, 1, true), stone); step.material.side = THREE.DoubleSide; step.position.copy(tw(0, 0, y - .55)); scene.add(step); const top = new THREE.Mesh(new THREE.RingGeometry(r - .8, r + .8, 56), stone); top.rotation.x = -Math.PI / 2; top.position.copy(tw(0, 0, y)); scene.add(top); for (let k = 0; k < r * 3.3; k++) { const a = k / (r * 3.3) * TAU + t; if (Math.abs(Math.sin(a)) < .08 && Math.cos(a) < 0) continue; const q = tw(Math.cos(a) * r, Math.sin(a) * r, y); crowd.push([q.x, q.y + .55, q.z, .26, rand(.85, 1.05), .26, cols[(k * 7 + t * 3) % 6]]); } }
  if (!AOFF.includes('crowd')) for (const c of cols) instanced(new THREE.CylinderGeometry(1, 1.3, 1, 5), lam(c), crowd.filter(q => q[6] === c).map(q => q.slice(0, 6)));
  TH.crowdHeads = crowd.length;
  // the great arches round the top, banners of the horse between them, braziers
  const banT = mkTex(64, 128, g => { g.fillStyle = '#2a6a2a'; g.fillRect(0, 0, 64, 128); g.fillStyle = '#e8c860'; g.fillRect(0, 0, 64, 8); g.beginPath(); g.moveTo(14, 90); g.lineTo(22, 60); g.lineTo(18, 44); g.lineTo(34, 34); g.lineTo(46, 40); g.lineTo(40, 52); g.lineTo(50, 62); g.lineTo(42, 92); g.lineTo(36, 70); g.lineTo(28, 92); g.closePath(); g.fill(); g.beginPath(); g.moveTo(0, 128); g.lineTo(32, 112); g.lineTo(64, 128); g.lineTo(64, 120); g.lineTo(0, 120); g.fill(); }, false); banT.magFilter = THREE.LinearFilter; const banM = ps1(new THREE.MeshLambertMaterial({ map: banT, side: THREE.DoubleSide }));
  TH.braz = []; for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, r = 35.5, q = tw(Math.cos(a) * r, Math.sin(a) * r, 10.5); part(new THREE.CylinderGeometry(.7, .9, 14, 10), stone, scene, q.x, 5, q.z); const na = (k + .5) / 16 * TAU, ar = part(new THREE.TorusGeometry(r * Math.sin(Math.PI / 16), .55, 6, 14, Math.PI), stone, scene, ...tw(Math.cos(na) * r * Math.cos(Math.PI / 16), Math.sin(na) * r * Math.cos(Math.PI / 16), 11.6).toArray()); ar.rotation.y = -na + Math.PI / 2; const b = tw(Math.cos(a) * (r - 1.6), Math.sin(a) * (r - 1.6), 10.2), bn = part(new THREE.PlaneGeometry(2.2, 4.4), banM, scene, b.x, b.y, b.z); bn.rotation.y = -a + Math.PI / 2; part(new THREE.CylinderGeometry(.6, .4, .7, 8), lam(0x2a2018), scene, q.x, 12.4, q.z); TH.braz.push([Math.cos(a) * r, Math.sin(a) * r, 12.9]); const gl = glowSprite(0xffa040, 5, .7); gl.position.set(q.x, 13.1, q.z); scene.add(gl); }
  { const g = new THREE.Group(); place(g, -22.6, 0, 0, Math.PI / 2); scene.add(g); for (const sx of [-1, 1]) part(GEO_BOX, stone, g, sx * 3, 3.5, 0, 1.4, 7, 2); part(new THREE.TorusGeometry(3, .6, 8, 18, Math.PI), stone, g, 0, 7, 0); part(GEO_BOX, wood, g, 0, 3, .2, 4.6, 6, .3); part(GEO_BOX, gold, g, 0, 10, 0, 7, .8, 2.2); }   // (the gates you came in by)
  { const q = tw(23, 0, 9); part(GEO_BOX, stoneD, scene, q.x, q.y, q.z, 4, 1.2, 8); part(GEO_BOX, lam(0x7a1a14), scene, q.x, q.y + .7, q.z, 3.8, .3, 7.6); part(new THREE.ConeGeometry(5, 3, 4), gold, scene, q.x, q.y + 4, q.z).rotation.y = Math.PI / 4; }   // (the king's box)
  { const hl = []; for (let k = 0; k < 36; k++) { const a = k / 36 * TAU, r = rand(110, 200), q = tw(Math.cos(a) * r, Math.sin(a) * r, -r * .2); hl.push([q.x, q.y, q.z, rand(40, 80), rand(20, 50), rand(40, 80)]); } instanced(new THREE.SphereGeometry(1, 16, 9), lam(0x6a7a3a), hl); }
  if (AOFF.includes('scen')) for (const o of scene.children.slice(first)) o.visible = false; if (AOFF.includes('shadow')) renderer.shadowMap.enabled = false;
  bakeScenery(scene.children.slice(first));
}
const AOFF = (new URLSearchParams(location.search).get('aoff') || '').split(',');   // (testing: parts of the arena left out, to find what's slow)
function updateArena(dt) {
  if (!LV || LV.theme !== 'arena' || state === 'map' || state === 'title' || AOFF.includes('upd')) return; const TH = THEMES.arena;
  for (const [s, x, y] of TH.braz || []) if (Math.random() < dt * 8) bfire(tw(s, x, y), .8, 1.4);
  const p = LV.layout.plazas[0]; if (p.wave !== TH.lastWave) { if (TH.lastWave !== undefined && p.wave > 0 && S.roar) { S.check && S.check(); } TH.lastWave = p.wave; }
  if (Math.random() < dt * 1.2) for (let k = 0; k < 6; k++) { const a = rand(0, TAU), r = rand(24, 33); fx.spawn(...tw(Math.cos(a) * r, Math.sin(a) * r, 5 + (r - 23.6) * .7).toArray(), rand(-.3, .3), rand(1, 2.5), rand(-.3, .3), .5, .14, .05, [1, .9, .5], [1, .7, .3]); }   // (the crowd throws up its hats)
}
THEMES.arena = natTheme({
  wallTex: TX.marble, floorTex: TX.floor, tint: [1, .98, .94], door: 0x8a6a3a,
  env: { sky: [0x3a78c8, 0x8ab8e0, 0xf0e4c8, 0xffd8a0], fog: [90, 420], fogC: 0xd8d8d0, amb: [0x9a8a78, .6], hemi: [0xe4f0ff, 0x6a5a3a, .65], sun: [0xfff0d8, 1.1], east: [0xffc890, .2], cloud: 0xffffff, sunDir: [40, 80, -60] },
  orc: MT_ORC,
  scenery(L) { buildArena(L, this); },
});
// --- the Stairs of Cirith Ungol, run into the screen like Mount Doom: up the endless stair cut into the cliffs of the Ephel Dúath, winding left and right, the gorge falling
//     away into darkness under you. Steep flights and broken ledges, stepping stones over the drop, slabs that slide and rise, steps that crumble the moment you stand on
//     them, grates that blow pale Morgul-fire in turn, boulders rolled down from above onto the marked stair, orcs on the landings. Fall and the dark has you. The tunnel is at the top.
function ungolCurve(s) { const E = TAU * UNG_R, k = clamp((s - 8) / 22, 0, 1) * clamp((E - 14 - s) / 22, 0, 1); return k * (.42 * Math.sin(s * .031 + 2.2) + .22 * Math.sin(s * .067 + .4)); }
function ungolCourse() {
  const c = { pillars: [], plats: [], jets: [], crates: [], orcs: [], apples: [], bombs: [], R: UNG_R }; let s = 6.5, y = 0;
  const land = (len, x0 = -2.6, x1 = 2.6) => { c.pillars.push([s, s + len, x0, x1, +y.toFixed(2)]); const a = s; s += len; return a; };
  const stairs = (n, x0 = -1.5, x1 = 1.5, rs = .38, l = .8) => { for (let k = 0; k < n; k++) { y += rs; land(l, x0, x1); } };
  const gap = g => { s += g; };
  const line = (a, b, x, n) => c.apples.push([a, b, x, y + .8, n]);
  // the foot of the stair: a ledge, crates, and the first long flight
  y = 1; let a = land(8); c.crates.push(['b', a + 3, -1.6], ['b', a + 4.1, -1.6], ['q', a + 6, 1.6]); line(a + 1, a + 7, 0, 5);
  stairs(10); a = land(5, -2.2, 2.2); c.orcs.push(['grunt', a + 3, 0, y]); line(a + 1, a + 4, 0, 3);
  // broken steps over the drop: left, right, left
  for (const [x0, x1] of [[-2.2, -.2], [.2, 2.2], [-2.2, -.2], [.2, 2.2]]) { gap(1.9); y += .5; a = land(3.2, x0, x1); c.apples.push([a + 1.6, a + 1.6, (x0 + x1) / 2, y + .8, 1]); }
  gap(1.8); y += .3; a = land(6); c.crates.push(['c', a + 3, 2]); stairs(8, -1.3, 1.3);
  // a ledge with grates of pale fire in it, blowing one after another
  a = land(16, -1.7, 1.7); for (const [d, ph] of [[3, 0], [7, 1], [11, 2], [14.5, 3]]) c.jets.push({ s: a + d, x: 0, y, per: 4, ph }); line(a + 1, a + 15, 0, 8);
  // slabs sliding from side to side over the gorge
  for (const [ax, ph] of [[2, 0], [2.2, 1.5], [2, 3]]) { gap(1.8); y += .45; c.plats.push({ s: s + 1.7, x: 0, y, w: 2.8, l: 3.4, ax, sp: 1.15, ph }); s += 3.4; }
  gap(1.4); y += .3; a = land(8); c.crates.push(['r', a + 3, -1.8], ['l', a + 6, 1.8]); c.orcs.push(['archer', a + 6.5, -1.4, y], ['grunt', a + 3.5, 1, y]); line(a + 1, a + 7, 0, 5);
  // the long stair under the boulders: they come bounding down onto the marked steps
  stairs(6); a = s; for (let k = 0; k < 14; k++) { y += .36; land(.85, -1.4, 1.4); } c.bombs.push([a, s]); line(a, s, 0, 8);
  a = land(5, -2, 2); c.crates.push(['su', a + 2.5, 1.6]);
  // stones that give way under you: keep going
  for (const x of [0, .9, -.5, -1.1, .2]) { gap(1.7); y += .35; c.plats.push({ s: s + 1.6, x, y, w: 2.4, l: 3.2, crumble: true }); s += 3.2; }
  gap(1.4); y += .3; a = land(9); c.orcs.push(['grunt', a + 3, -1, y], ['grunt', a + 6, 1, y], ['archer', a + 8.5, 0, y]); c.crates.push(['q', a + 5, 2.2]); line(a + 1, a + 8, 0, 6);
  // slabs rising and falling up a sheer face: wait for each
  for (const [ph, x] of [[0, 0], [1.3, -1], [2.6, 1], [3.9, 0]]) { gap(1.7); y += .75; c.plats.push({ s: s + 1.7, x, y, w: 2.8, l: 3.4, ay: .6, sp: 1.1, ph }); s += 3.4; }
  gap(1.4); y += .8; stairs(8, -1.2, 1.2);
  // two lanes of grates out of step, then the last stair under falling rock to the tunnel mouth
  a = land(18, -2, 2); for (let k = 0; k < 4; k++) c.jets.push({ s: a + 3 + k * 4, x: -1.1, y, per: 3.2, ph: k % 2 ? 0 : 1.6 }, { s: a + 3 + k * 4, x: 1.1, y, per: 3.2, ph: k % 2 ? 1.6 : 0 }); line(a + 1, a + 17, 0, 10);
  a = s; stairs(12, -1.3, 1.3, .42); c.bombs.push([a, s]);
  c.pillars.push([s, TAU * UNG_R + 2, -2.6, 2.6, +y.toFixed(2)]); c.end = s; return c;
}
function buildUngolRun(L, TH) {
  const first = scene.children.length, sky = TH.env, E = TAU * UNG_R, Ya = doomYAt;
  const rock = surf(TX.hdRock || TX.rock, { sky, color: 0x6a6a72, rough: .95, bump: 4, tri: 3, side: THREE.DoubleSide }), rockD = surf(TX.hdStone || TX.rock, { sky, color: 0x4a4a52, rough: .95, bump: 4, tri: 3 });
  // the gorge: its walls going up sheer on either side of the stair and down out of sight below it
  const strip = (x0, x1, nx, yAtX, mat) => { const ns = 90, pos = [], uv = [], idx = []; for (let j = 0; j <= ns; j++) { const s = -24 + j / ns * (E + 60); for (let i = 0; i <= nx; i++) { const x = lerp(x0, x1, i / nx), q = tw(s, x, Ya(s) + 5 + yAtX(x, s)); pos.push(q.x, q.y, q.z); uv.push(s * .08, x * .08 + yAtX(x, s) * .05); } } for (let j = 0; j < ns; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i; idx.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; scene.add(m); };
  const wall = (x, s) => { const d = Math.abs(x) - 5.5, v = Math.sin(s * .21 + x * .4) * 1.4 + Math.sin(s * .53 - x * .3) * .7; return d < 0 ? -40 + Math.abs(x) * 2 : Math.min(48, d * 6 + v * (1 + d * .3)); };
  for (const [a, b] of [[-5.5, -22], [5.5, 22]]) strip(a, b, 18, wall, rock);
  strip(-5.5, 5.5, 4, x => -40 + Math.abs(x) * 2, rockD);   // (the bottom of the gorge, far down in the dark)
  // crags and fallen blocks clinging to the walls; mist lying in the gorge
  const crag = new THREE.IcosahedronGeometry(1, 1), cr = []; for (let k = 0; k < 150; k++) { const sd = k % 2 ? 1 : -1, s = rand(-20, E + 40), x = sd * rand(6, 16), q = tw(s, x, Ya(s) + 5 + wall(x, s) * rand(.2, .9)), r = rand(.8, 3); cr.push([q.x, q.y, q.z, r, r * rand(.6, 1.4), r, rand(0, 3)]); } instanced(crag, rockD, cr);
  TH.mist = []; for (let k = 0; k < 40; k++) { const s = rand(-10, E + 20), g = glowSprite(0x8a9aa8, rand(16, 26), .16); tw(s, rand(-4, 4), Ya(s) - rand(4, 12), g.position); g.material.blending = THREE.NormalBlending; scene.add(g); TH.mist.push(g); }
  // the grates in the stair, and braziers of pale Morgul-fire on the landings
  for (const j of runC('ungol').jets) { const q = tw(j.s, j.x, j.y + .02); part(new THREE.CylinderGeometry(.62, .72, .12, 8), lam(0x1a1c1e), scene, q.x, q.y + .05, q.z); const h = part(new THREE.CircleGeometry(.44, 8), bas(0x0a1a0e), scene, q.x, q.y + .12, q.z); h.rotation.x = -Math.PI / 2; const gl = glowSprite(0x7aff8a, 1.8, .22); gl.position.set(q.x, q.y + .3, q.z); scene.add(gl); j.gl = gl; }
  TH.braz = []; for (const [s0, s1, x0, x1, top] of runC('ungol').pillars) { if (s1 - s0 < 5) continue; for (const x of [x0 + .35, x1 - .35]) { const q = tw(s0 + .6, x, top); part(GEO.cyl, lam(0x1a1c1e), scene, q.x, q.y + .55, q.z, .1, 1.1, .1); part(new THREE.CylinderGeometry(.3, .18, .3, 7), lam(0x1a1c1e), scene, q.x, q.y + 1.2, q.z); const g = glowSprite(0x8affa0, 2.2, .7); g.position.set(q.x, q.y + 1.5, q.z); scene.add(g); TH.braz.push([s0 + .6, x, top + 1.4]); } }
  // the tower of Cirith Ungol high above the pass ahead, a pale light in it; the mouth of the tunnel at the top of the stair
  { const q = tw(E + 140, -30, 0), tg = lam(0x2a2a30); let y = Ya(E) + 10; for (const [rt, rb, h] of [[9, 14, 30], [6, 9, 26], [4, 6, 18], [2, 4, 12]]) { const m = part(new THREE.CylinderGeometry(rt, rb, h, 6), tg, scene, q.x, y + h / 2, q.z); y += h; } const g = glowSprite(0x9affb0, 30, .5); g.material.fog = false; g.position.set(q.x, y + 2, q.z); scene.add(g); }
  { const q = tw(E - 6, 0, Ya(E - 6) + 5); const mouth = part(new THREE.CircleGeometry(3.2, 18), bas(0x000000), scene, q.x, q.y + 2.6, q.z); mouth.rotation.y = Math.PI - trackAng(E - 6); }
  bakeScenery(scene.children.slice(first));
}
THEMES.ungolrun = natTheme({
  wallTex: TX.hdRock || TX.rock, floorTex: TX.hdStone || TX.rock, tint: [.62, .64, .7], door: 0x4a4a52,
  env: { sky: [0x020304, 0x06080a, 0x0e1214, 0x1a2420], fog: [26, 160], fogC: 0x0c1012, amb: [0x5a6a6a, .7], hemi: [0x9aaab0, 0x101414, .45], sun: [0xa8c0c0, .45], east: [0x7aff9a, .1], cloud: 0x14181a, bloom: .6, sunDir: [40, 70, -60] },
  orc: MT_ORC,
  scenery(L) { buildUngolRun(L, this); },
});
THEMES.doom.floorTex = TX.doomRock; THEMES.doom.wallTex = TX.doomRock;
const DOOM_JETS_ON = 1.15;   // (how long each vent blows)
function updateDoom(dt) {
  if (!LV || (LV.theme !== 'doom' && LV.theme !== 'ungolrun') || state === 'map' || state === 'title') return;
  const ung = LV.theme === 'ungolrun', TH = THEMES[LV.theme], play = state === 'play', C = curC(), yf = doomYAt(P.s);
  const vf = ung ? (p, a, b) => fx.spawn(p.x + rand(-.2, .2) * a, p.y, p.z + rand(-.2, .2) * a, rand(-.3, .3), rand(.8, 1.4) * b, rand(-.3, .3), rand(.3, .6), .55 * a, .1 * a, [.75, 1, .7], [.15, .7, .3]) : bfire;   // (Cirith Ungol's fire is the pale green of Minas Morgul)
  if (ung) { for (const [s, x, y] of TH.braz || []) if (Math.abs(s - P.s - 6) < 26 && Math.random() < dt * 10) vf(tw(s, x, y), .5, 1.2); if (Math.random() < dt * 8) fx.spawn(...tw(P.s + rand(-4, 30), P.x + rand(-6, 6), P.y + rand(2, 10)).toArray(), rand(-.2, .2), -rand(1, 2), rand(-.2, .2), rand(1.5, 3), .05, .02, [.7, .75, .8], [.4, .45, .5]); for (const g of TH.mist || []) g.position.y += Math.sin(T * .3 + g.position.x) * .002; }
  else {
  if (TH.flow) { TH.flow.offset.y -= dt * .1; TH.flow.offset.x += Math.sin(T * .2) * dt * .006; } if (TH.fallT) TH.fallT.offset.y += dt * .34;
  // sheets of fire leaping off the river, curtains of it along the banks, embers rising past you, black smoke overhead
  for (let k = 0; k < 7; k++) if (Math.random() < dt * 22) { const s = P.s + rand(-8, 40), x = (Math.random() < .5 ? -1 : 1) * rand(3.8, 12.5); bfire(tw(s, x, doomYAt(s) + .2), rand(1.2, 2.8), rand(2, 4.5)); }
  for (let k = 0; k < 4; k++) if (Math.random() < dt * 20) { const s = P.s + rand(-4, 32), sd = Math.random() < .5 ? -1 : 1; bfire(tw(s, sd * rand(10.8, 12), doomYAt(s) + rand(0, 2)), rand(2, 3.6), rand(3, 6)); }
  for (let k = 0; k < 5; k++) if (Math.random() < dt * 26) fx.spawn(...tw(P.s + rand(-6, 22), P.x + rand(-10, 10), P.y + rand(-4, 2)).toArray(), rand(-.6, .6), rand(2, 5), rand(-.6, .6), rand(.8, 1.8), .09, .02, [1, .85, .4], [1, .25, .05], -.4, 1);
  if (Math.random() < dt * 5) { const s = P.s + rand(6, 46); smoke.spawn(...tw(s, rand(-22, 22), doomYAt(s) + rand(5, 12)).toArray(), rand(-.5, .5), rand(2, 4), rand(-.5, .5), rand(7, 11), 3, 14, [.07, .05, .05], [.2, .14, .12], -.15, .28); }
  for (const [s, x, y] of TH.falls || []) if (Math.abs(s - P.s - 10) < 40 && Math.random() < dt * 14) bfire(tw(s + rand(-2, 2), x * .92, y + .3), rand(1.6, 2.8), 3.2);
  for (const [s, x, y] of TH.braz || []) if (Math.abs(s - P.s - 6) < 26 && Math.random() < dt * 12) bfire(tw(s, x, y), .55, 1.4);
  }
  // the vents: each one glows up, then blows
  for (const j of C.jets) { const t = (gs.time + j.ph) % j.per, on = t < DOOM_JETS_ON, warn = !on && t > j.per - .6, near = Math.abs(j.s - P.s) < 34; if (j.gl) { j.gl.material.opacity = on ? 1 : warn ? .75 : .22; j.gl.scale.setScalar(on ? 4.6 : warn ? 3 : 1.8); } if (!near) continue;
    if (on) { for (let k = 0; k < 4; k++) vf(tw(j.s + rand(-.3, .3), j.x + rand(-.3, .3), j.y + rand(.1, 3.2)), rand(.8, 1.3), 4); if (play && Math.abs(P.s - j.s) < .95 && Math.abs(P.x - j.x) < .95 && P.y < j.y + 3.4 && P.y > j.y - 1) hurt('burn'); }
    else if (warn && Math.random() < dt * 24) sparks(tw(j.s, j.x, j.y + .3), 1, 3, [1, .9, .5], [1, .4, .1], .2); }
  // burning rocks thrown down from the summit, each marked on the path before it lands
  if (play) for (const [a, b] of C.bombs) if (P.s > a - 2 && P.s < b + 2) { TH.bombT = (TH.bombT ?? 1) - dt; if (TH.bombT <= 0) { TH.bombT = rand(.9, 1.5); const s = clamp(P.s + P.vs * .9 + rand(-1.5, 2), a + 1, b - 1), x = clamp(P.x + rand(-1.4, 1.4), -1.6, 1.6), y = groundBelow(s, x, P.y + 4), RR = 1.5, ring = new THREE.Mesh(new THREE.RingGeometry(RR * .72, RR, 22), new THREE.MeshBasicMaterial({ color: 0xff3a10, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide })), rock = ung ? fallRock() : glowSprite(0xffa040, 2.2, 1); if (ung) rock.scale.setScalar(.8); ring.rotation.x = -Math.PI / 2; tw(s, x, y + .08, ring.position); scene.add(ring); scene.add(rock); const p0 = tw(s + 14, x, y + 20), p1 = tw(s, x, y + .2); khFx(ring, f => { ring.material.opacity = .45 + Math.sin(f.t * 18) * .35; const k = f.t / 1.05; rock.position.lerpVectors(p0, p1, Math.min(1, k)); if (ung) rock.rotation.x += .2; else bfire(rock.position, 1.1, .4); if (k < 1) return true; scene.remove(rock); if (ung) { dustAt(s, x, y, 14); sparks(p1, 14, 6, [.8, .8, .8], [.4, .4, .4]); } else bblast(p1.clone(), 3); S.smash(); cam.shake = Math.max(cam.shake, .35); if (Math.hypot(P.s - s, P.x - x) < RR && Math.abs(P.y - y) < 2.4 && state === 'play') hurt('burn'); return false; }); } }
  // fall and the fire has you
  if (play && P.y < yf - .4) { if (!ung) for (let k = 0; k < 10; k++) bfire(tw(P.s + rand(-1, 1), P.x + rand(-1, 1), yf + rand(0, 1)), 1.6, 3); die('fall'); }
}
// --- Rivendell, rebuilt like the film's model: a high bridge over the gorge of the Bruinen onto a promontory of three
//     terraces climbing to the Last Homely House, elven halls and towers on each, waterfalls falling from the cliffs
//     behind into its pools and over the lip into the gorge. Battle for Middle-earth's halls, towers, gazebo, gate and
//     bridge where they're here, built ones where not. The Fellowship are about the valley, waiting to be found.
function rivGorge(x) { return -30 + Math.sin(x * .04) * 3; }   // (the Bruinen's middle, at each x)
function rivLayout() {
  // Rivendell under the moon: elven halls and pavilions on a cluster of tall rock peaks standing out of a sea of mist, joined by long high bridges. The Last Homely House crowns the great peak
  // in the middle; the rest of the Fellowship are out on the other peaks, waiting to be found. Falls pour off the rock into the mist below. Fall in and you're back at the last solid ground.
  const N = 161, C = 80, hs = new Float32Array(N * N), g = new Array(N * N).fill('g');
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const PK = [[-60, 0, 11, 14], [-28, -30, 10, 20], [-28, 30, 10, 22], [6, 0, 20, 27], [10, -48, 10, 33], [10, 48, 9.5, 35], [42, -24, 10, 38], [42, 26, 9.5, 40], [60, 0, 9, 46]];   // [s, x, top radius, top]
  const LINK = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 7], [6, 8], [7, 8], [3, 8]], FL = -14;
  const hAt = (s, x) => { let y = FL; for (const [ps, px, r, top] of PK) { const a = Math.atan2(x - px, s - ps), d = Math.hypot(s - ps, x - px) / (1 + Math.sin(a * 3 + ps) * .07 + Math.sin(a * 7 + px) * .04), k = ss(r + 7, r - .4, d), lump = (1 - k) * Math.sin(a * 9 + d) * 1.4; y = Math.max(y, lerp(FL, top, k) + lump * k); } return y; };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, s = C - j, x = C - i; hs[k] = hAt(s, x); g[k] = PK.some(([ps, px, r]) => Math.hypot(s - ps, x - px) < r - 1) ? 'g' : 'c'; }
  // the bridges: long, arched, with a stone rail each side; you walk on them, under them there's nothing
  const deck = newDeck(-76, -76, 153, 153), bridges = [], blocks = [];
  for (const [ia, ib] of LINK) { const A = PK[ia], B = PK[ib], ang = Math.atan2(B[1] - A[1], B[0] - A[0]), s0 = A[0] + Math.cos(ang) * (A[2] + .2), x0 = A[1] + Math.sin(ang) * (A[2] + .2), s1 = B[0] - Math.cos(ang) * (B[2] + .2), x1 = B[1] - Math.sin(ang) * (B[2] + .2), L_ = Math.hypot(s1 - s0, x1 - x0), yAt = t => lerp(A[3], B[3], t) + Math.pow(Math.sin(t * Math.PI), 1.4) * Math.min(3.6, L_ * .1) + .04;   // (it leaves either rim almost level)
    bridges.push({ s0, x0, s1, x1, L: L_, ang, yAt, hw: 2.5, ia, ib }); }
  // the ground at either end of every bridge: flat out to the rim, so the bridge starts on it, and cut away under the bridge beyond
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, s = C - j, x = C - i; for (const b of bridges) { const ux = Math.cos(b.ang), uy = Math.sin(b.ang), d = (s - b.s0) * ux + (x - b.x0) * uy, w = Math.abs((x - b.x0) * ux - (s - b.s0) * uy); if (w > 4.2 || d < -9 || d > b.L + 9) continue; const A = PK[b.ia], B = PK[b.ib]; if (d <= .8 && w < 3.4) hs[k] = A[3]; else if (d >= b.L - .8 && w < 3.4) hs[k] = B[3]; else if (d > .8 && d < b.L - .8) hs[k] = Math.min(hs[k], b.yAt(d / b.L) - .9); } }
  const offB = (b, s, x) => { const ux = Math.cos(b.ang), uy = Math.sin(b.ang), d = (s - b.s0) * ux + (x - b.x0) * uy; return d < -2 || d > b.L + 2 || Math.abs((x - b.x0) * ux - (s - b.s0) * uy) > 2.9; };
  for (const b of bridges) for (let d = 1; d < b.L - .6; d += .8) for (const sd of [-1, 1]) { const t = d / b.L, s = lerp(b.s0, b.s1, t) - Math.sin(b.ang) * sd * 2.55, x = lerp(b.x0, b.x1, t) + Math.cos(b.ang) * sd * 2.55, y = b.yAt(t); if (bridges.some(q => q !== b && !offB(q, s, x))) continue; blocks.push([s - .3, s + .3, x - .3, x + .3, y + 1.2, 'wall', y - .3]); }   // (the rails, never across another bridge)
  // what stands on each peak (a kind of building and where); the solid middle of each
  const H3 = PK[3][3], builds = [
    { kind: 'house', s: 13, x: 0, y: H3, f: Math.PI }, { kind: 'tower', s: 2, x: -12, y: H3, h: 15 }, { kind: 'tower', s: 2, x: 12, y: H3, h: 13 }, { kind: 'pav', s: -8, x: 0, y: H3, r: 4.5 },
    { kind: 'gate', s: -60, x: 0, y: PK[0][3] }, { kind: 'pav', s: -28, x: -30, y: PK[1][3], r: 4 }, { kind: 'tower', s: -24, x: 30, y: PK[2][3], h: 11 }, { kind: 'pav', s: 10, x: -48, y: PK[4][3], r: 3.6 }, { kind: 'tower', s: 13, x: 50, y: PK[5][3], h: 12 },
    { kind: 'pav', s: 42, x: -24, y: PK[6][3], r: 4.2 }, { kind: 'tower', s: 44, x: 28, y: PK[7][3], h: 10 }, { kind: 'shrine', s: 60, x: 0, y: PK[8][3] },
  ];
  for (const b of builds) { if (b.kind === 'house') blocks.push([b.s - 7.7, b.s + 7.7, -9.7, 9.7, b.y + 18, 'wall', -20]); else if (b.kind === 'tower') blocks.push([b.s - 1.8, b.s + 1.8, b.x - 1.8, b.x + 1.8, b.y + b.h, 'wall', -20]); }
  const FEL_ = [['frodo', 'FRODO', -22, -34, 1], ['sam', 'SAM', -32, -27, 1], ['merry', 'MERRY', -30, 33, 2], ['pippin', 'PIPPIN', 7, -46, 4], ['aragorn', 'ARAGORN', 8, 45, 5], ['legolas', 'LEGOLAS', 40, -21, 6], ['gimli', 'GIMLI', 39, 28, 7], ['boromir', 'BOROMIR', 58, 3, 8]];
  const fellowship = FEL_.map(([sl, nm, s, x, pi]) => [sl, nm, s, x, PK[pi][3]]);
  return { field: [-76, 76, -76, 76], start: [-66, 0], deck, spans: bridges, terrain: { w: N, h: N, hs, cx: C, cy: C, sea: -999, g },
    layout: { blocks, builds, bridges, peaks: PK, fellowship, FL, plazas: [] } };
}
function rivContent(L) {
  const Y = L.layout; for (const b of Y.bridges) for (let d = 2; d < b.L - 1; d += 5) { const t = d / b.L; addApple(lerp(b.s0, b.s1, t), lerp(b.x0, b.x1, t), b.yAt(t) + .8); }
  const P_ = Y.peaks; [['c', 0, 5, 3], ['q', 1, 5, -3], ['b', 2, -5, 4], ['r', 3, -9, 8], ['c', 3, -9, -8], ['p', 4, 4, 4], ['q', 5, -4, 4], ['l', 6, -5, -4], ['b', 7, -5, 4], ['c', 8, -5, 5]].forEach(([k, pi, ds, dx]) => addCrate(k, P_[pi][0] + ds, P_[pi][1] + dx, 0, P_[pi][3] + 2));
}
function buildRivKH(L, TH) {
  if (L.layout.ut) { buildDwarrowdelf(L, TH); buildUTTerrain(L, TH); utFalls(L, TH, 20); return; }   // (Rivendell on the whole of CTF-MoonDragon: see UT_PLACES)
  const Y = L.layout, T_ = L.terrain, first = scene.children.length, at = (s, x) => terrainAt(s, x, true), sky = TH.env;
  const grd = surf(TX.rock, { sky, vc: true, rough: .95, bump: 4, env: .04, tri: 3 }), rep = (t, a, b) => { const c = t.clone(); c.needsUpdate = true; c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(a, b); return c; };
  { const MG = UTK.mdground, gT = MG && utTex(MG, 'ArboreaTerrain.ground.flr10ar', [1.12, .84]), rT = MG && utTex(MG, 'FarEast.Rockage.Rock_Moss2', [1.05, .84]);   // (CTF-MoonDragon's own ground: its grass on the peaks' tops, its mossy rock down their sides)
    if (gT && rT) groundMesh(T_, gT, (k, sl, y) => { const v = .92 + clamp(y / 90, 0, .14); return [v, v, v * 1.02]; }, 5, t => slopeGround(t, rT, 1 / 7));
    else groundMesh(T_, TX.rock, (k, sl, y) => k === 'g' ? (sl < .6 ? [.42, .62, .46] : [.5, .55, .56]) : [.42 + clamp(y / 80, 0, .14), .42 + clamp(y / 80, 0, .14), .5 + clamp(y / 80, 0, .14)], 6, () => grd); }
  const pale = surf(TX.marble, { sky, color: 0xe8e8f4, rough: .55, bump: 1.4, env: .55, tri: 3 }), paleD = surf(TX.marble, { sky, color: 0xb8bcd0, rough: .6, bump: 1.4, env: .45, tri: 3 }), goldM = lam(0xd8b060, { emissive: 0x3a2806 }), roofM = surf(TX.hdPlate || TX.marble, { sky, color: 0x4a7a7a, rough: .4, bump: 1, env: .8, side: THREE.DoubleSide }), roofG = lam(0xb89040, { emissive: 0x2a1c04, side: THREE.DoubleSide }), glassM = new THREE.MeshBasicMaterial({ color: 0xffd890 });
  // a roof that sweeps up at its edge, round (or squared, n = 4), with a golden finial
  const roofPts = (r, h) => { const a = []; for (let k = 0; k <= 10; k++) { const t = k / 10; a.push(new THREE.Vector2(r * (1 - t) * (1 - t) + .02, h * Math.pow(t, 1.5) + (1 - t) * (1 - t) * r * .14)); } return a; };
  const sweep = (g, x, y, z, r, h, n = 16, m = roofM) => { const R_ = new THREE.Mesh(new THREE.LatheGeometry(roofPts(r, h), n), m); R_.position.set(x, y, z); if (n === 4) R_.rotation.y = Math.PI / 4; g.add(R_); part(GEO.cyl, goldM, g, x, y + h + .5, z, .05, 1.2, .05); part(GEO.sph, goldM, g, x, y + h + 1.1, z, .13, .13, .13); return R_; };
  const colonnade = (g, r, h, n, y0 = 0) => { for (let k = 0; k < n; k++) { const a = k / n * TAU, cx = Math.cos(a) * r, cz = Math.sin(a) * r; part(new THREE.CylinderGeometry(.13, .17, h, 8), pale, g, cx, y0 + h / 2, cz); part(new THREE.CylinderGeometry(.24, .13, .28, 8), goldM, g, cx, y0 + h - .1, cz); const na = (k + .5) / n * TAU, arch = part(new THREE.TorusGeometry(r * Math.sin(Math.PI / n), .07, 5, 10, Math.PI), pale, g, Math.cos(na) * r * Math.cos(Math.PI / n), y0 + h - r * Math.sin(Math.PI / n) * .35, Math.sin(na) * r * Math.cos(Math.PI / n)); arch.rotation.y = -na + Math.PI / 2; } part(new THREE.TorusGeometry(r, .11, 6, 24), pale, g, 0, y0 + h, 0).rotation.x = Math.PI / 2; };
  const lamp = (g, x, y, z, s = 2.4) => { part(GEO.sph, glassM, g, x, y, z, .14, .18, .14); const gl = glowSprite(0xffd890, s, .75); gl.position.set(x, y, z); g.add(gl); };
  const K = UTK.rivendell || null, MD = { tone: [1.35, .7], rough: .7, bump: 1.3, env: .2 }, has = n => K && K.pieces[n];   // (CTF-MoonDragon's own pieces, from UT2004's Far East: Prep-UTKitGltf.ps1 -Kit rivendell)
  for (const b of Y.builds) { const g = new THREE.Group(); place(g, b.s, b.x, b.y, b.f || 0); scene.add(g);
    if (b.kind === 'pav') { part(new THREE.CylinderGeometry(b.r + .7, b.r + 1, .45, 18), paleD, g, 0, .22, 0); if (has('pillar01')) { for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; utAdd(g, K, 'pillar01', Math.cos(a) * b.r, .45, Math.sin(a) * b.r, -a, [1.4, 4.05 / 5.12, 1.4], MD); if (has('lampion01')) { utAdd(g, K, 'lampion01', Math.cos(a + .39) * (b.r + .9), 3.6, Math.sin(a + .39) * (b.r + .9), 0, 2.4, MD); const gl = glowSprite(0xff8a50, 2.4, .6); gl.position.set(Math.cos(a + .39) * (b.r + .9), 3.8, Math.sin(a + .39) * (b.r + .9)); g.add(gl); } } part(new THREE.TorusGeometry(b.r, .12, 6, 24), lam(0xc8322a, { emissive: 0x2a0402 }), g, 0, 4.45, 0).rotation.x = Math.PI / 2; } else colonnade(g, b.r, 4, 10, .45); sweep(g, 0, 4.5, 0, b.r + 1.4, 3.2); lamp(g, 0, 3.4, 0, 4); }
    if (b.kind === 'tower') { part(new THREE.CylinderGeometry(1.5, 1.9, b.h, 12), pale, g, 0, b.h / 2, 0); for (let k = 1; k * 4.2 < b.h; k++) { part(new THREE.CylinderGeometry(2, 2, .18, 14), goldM, g, 0, k * 4.2, 0); for (let q = 0; q < 6; q++) { const a = q / 6 * TAU + k; part(GEO_BOX, glassM, g, Math.cos(a) * 1.72, k * 4.2 - 1.6, Math.sin(a) * 1.72, .35, .9, .35); } } colonnade(g, 1.9, 2.8, 8, b.h); if (has('roundedtower01')) utAdd(g, K, 'roundedtower01', 0, b.h + 2.75 + 72 * UT_SC * .9, 0, b.s, .9, MD); else sweep(g, 0, b.h + 2.8, 0, 3.2, 3.6); lamp(g, 0, b.h + 1.8, 0, 4); }   /* (a MoonDragon pagoda for its crown) */
    if (b.kind === 'house') rivHall(g, UTK.rivendell || null, sweep, pale, paleD, sky);   // (Elrond's house: see rivHall)
    if (b.kind === 'gate' && has('torii02')) { utAdd(g, K, 'torii02', 448 * UT_SC * .55, 128 * UT_SC * .55, 0, 0, .55, MD); for (const sx of [-1, 1]) { const gl = glowSprite(0xff9a60, 4, .7); gl.position.set(sx * 4.6, 5.5, 0); g.add(gl); } }
    else if (b.kind === 'gate') { for (const sx of [-1, 1]) { part(new THREE.CylinderGeometry(.42, .6, 8, 10), pale, g, sx * 3.6, 4, 0); sweep(g, sx * 3.6, 8, 0, 1.3, 1.5, 8); lamp(g, sx * 3.6, 6.8, 0, 3); } part(new THREE.TorusGeometry(3.6, .26, 7, 20, Math.PI), pale, g, 0, 8, 0).scale.y = .55; part(GEO_BOX, goldM, g, 0, 8, 0, 7.6, .25, .35); }
    if (b.kind === 'shrine') { part(new THREE.CylinderGeometry(6.6, 7, .7, 22), paleD, g, 0, .35, 0); part(new THREE.CylinderGeometry(5, 5.2, .4, 22), pale, g, 0, .9, 0); colonnade(g, 4.6, 6.2, 12, 1.1); sweep(g, 0, 7.3, 0, 6.2, 5); part(GEO_BOX, paleD, g, 0, 1.6, 0, 3, 1.1, 1); const glw = glowSprite(0xbfd8ff, 7, .7); glw.position.set(0, 3.4, 0); g.add(glw); const sw = part(GEO_BOX, lam(0xd8e0f0, { emissive: 0x2a3040 }), g, 0, 2.9, 0, .1, 1.7, .03); if (has('minaret02')) for (const sx of [-1, 1]) { utAdd(g, K, 'minaret02', sx * 8.4, -16 * UT_SC * 2.6, 2, 0, 2.6, { ...MD, tone: [1.4, .6], emissive: 0x2a1a00 }); const gl = glowSprite(0xffd890, 5, .5); gl.position.set(sx * 8.4, 9.6, 2); g.add(gl); } }
  }
  // the bridges: pale, arched, a rail of slender balusters, a lamp on a post at intervals, and a great curved rib under each
  const planks = [], bal = [], railT = [], posts = [], under = [];
  for (const b of Y.bridges) { const ry = Math.atan2(b.s0 - b.s1, b.x0 - b.x1), n = Math.round(b.L / .8); for (let k = 0; k < n; k++) { const t = (k + .5) / n, t0 = k / n, t1 = (k + 1) / n, s = lerp(b.s0, b.s1, t), x = lerp(b.x0, b.x1, t), y = b.yAt(t);
      for (const sd of [-1, 1]) { const ss_ = s - Math.sin(b.ang) * sd * 2.25, sx = x + Math.cos(b.ang) * sd * 2.25, r = tw(ss_, sx, y + .55); if (Y.bridges.some(q => q !== b && Math.abs((sx - q.x0) * Math.cos(q.ang) - (ss_ - q.s0) * Math.sin(q.ang)) < 2.4 && (d_ => d_ > -2 && d_ < q.L + 2)((ss_ - q.s0) * Math.cos(q.ang) + (sx - q.x0) * Math.sin(q.ang)))) continue; bal.push([r.x, r.y, r.z, .12, 1.1, .12, 0]); const c = tw(ss_, sx, y + 1.13); railT.push([c.x, c.y, c.z, b.L / n + .16, .2, .3, ry]); if (k % 12 === 5) { const m = tw(ss_, sx, y + 2); posts.push([m.x, m.y, m.z, .08, 2, .08]); if (K && K.pieces.lampion01) { const lg = new THREE.Group(); lg.position.set(m.x, m.y + .9, m.z); scene.add(lg); utAdd(lg, K, 'lampion01', 0, 0, 0, b.ang, 2.2, MD); const gl = glowSprite(k % 2 ? 0xff8a50 : 0xffc870, 2.2, .6); lg.add(gl); } else paperLantern(scene, m.x, m.y + 1.3, m.z, .3, k % 2 ? 0xff6a48 : 0xffd890); } } } }
  const palebridge = new THREE.MeshStandardMaterial({ map: (() => { const t = TX.marble.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })(), color: 0xb8bcd0, roughness: .6, side: THREE.DoubleSide });
  instanced(new THREE.CylinderGeometry(1, 1, 1, 6), pale, bal); instanced(GEO_BOX, pale, railT); instanced(new THREE.CylinderGeometry(1, 1, 1, 6), goldM, posts);
  // (each bridge's deck and the deep curved rib under it, one smooth piece)
  for (const b of Y.bridges) { const n = Math.max(10, Math.round(b.L / 1.2)), pos = [], idx = [], nx_ = Math.cos(b.ang), ns_ = -Math.sin(b.ang); for (let k = 0; k <= n; k++) { const t = k / n, s = lerp(b.s0, b.s1, t), x = lerp(b.x0, b.x1, t), y = b.yAt(t), u = Math.abs(t - .5) * 2, low = y - .4 - .5 - u * u * Math.min(9, b.L * .22); for (const [w, yy] of [[-2.25, y - .05], [2.25, y - .05], [2.25, low + .55], [1.1, low], [-1.1, low], [-2.25, low + .55]]) { const q = tw(s + ns_ * w, x + nx_ * w, yy); pos.push(q.x, q.y, q.z); } if (k < n) { const a = k * 6, c = a + 6; for (let e = 0; e < 6; e++) { const e2 = (e + 1) % 6; idx.push(a + e, c + e, a + e2, a + e2, c + e, c + e2); } } } const gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const uvb = []; for (let i = 0; i < pos.length / 3; i++) uvb.push(pos[i * 3] * .25, pos[i * 3 + 2] * .25); gm.setAttribute('uv', new THREE.Float32BufferAttribute(uvb, 2)); gm.setIndex(idx); gm.computeVertexNormals(); const dm = new THREE.Mesh(gm, palebridge); dm.userData.keep = true; dm.frustumCulled = false; scene.add(dm); }
  // trees in blossom and gold on the peaks' grass, flowers, ferns on the rock
  const leafG = new THREE.IcosahedronGeometry(1, 1), lA = [], lB = [], lC = [], bark = lam(0x3a3238), blooms = [];
  // (with Overlord's models here: its birches, their leaves in the same blossom pink, gold and sea-green, where the built ones would stand)
  const BIRCH = propsOf(['ov_birch1', 'ov_birch2', 'ov_birch3']), ELF_LEAF = [['_pink', 0xffb0d4], ['_gold', 0xffd860], ['_sea', 0x80d8b4]]; let nElf = 0;
  const elfTree = (s, x, sz) => { if (BIRCH.length) { const [sfx, col] = ELF_LEAF[nElf % 3], b = BIRCH[(nElf++ / 3 | 0) % BIRCH.length]; if (propOne(propTint(b, b + sfx, col), s, x, at(s, x) - .2, rand(0, TAU), 6.2 * sz, 'h')) return; }
    const y = at(s, x), q = tw(s, x, y), h = 3.6 * sz; part(new THREE.CylinderGeometry(.14 * sz, .3 * sz, h, 7), bark, scene, q.x, q.y + h / 2, q.z); for (let k = 0; k < 12; k++) { const a = rand(0, TAU), r = Math.sqrt(Math.random()) * 1.9 * sz, sc = rand(.55, 1) * sz; (k % 3 === 0 ? lA : k % 3 === 1 ? lB : lC).push([q.x + Math.cos(a) * r, q.y + h + rand(-.4, 1.4) * sz - r * .22, q.z + Math.sin(a) * r, sc, sc * .72, sc]); } };
  for (const [ps, px, r] of Y.peaks) for (let k = 0; k < Math.round(r * .75); k++) { const a = rand(0, TAU), d = rand(r * .45, r * .95), s = ps + Math.cos(a) * d, x = px + Math.sin(a) * d; if (Y.bridges.some(b => { const u = clamp(((s - b.s0) * (b.s1 - b.s0) + (x - b.x0) * (b.x1 - b.x0)) / (b.L * b.L), 0, 1); return Math.hypot(lerp(b.s0, b.s1, u) - s, lerp(b.x0, b.x1, u) - x) < 3.5; })) continue; if (Y.builds.some(b => Math.hypot(b.s - s, b.x - x) < (b.kind === 'house' ? 11 : 6.5))) continue; elfTree(s, x, rand(1, 1.7)); }
  { const lm = c => { const m = surf(TX.leaf, { sky, color: c, rough: 1, bump: 2, env: .05 }); return m; }; instanced(leafG, lm(0xd890b0), lA); instanced(leafG, lm(0xd0b060), lB); instanced(leafG, lm(0x5a8a78), lC); }
  { const tu = [], fl = {}; for (let k = 0; k < 1400; k++) { const [ps, px, r] = Y.peaks[k % Y.peaks.length], a = rand(0, TAU), d = Math.sqrt(Math.random()) * r, s = ps + Math.cos(a) * d, x = px + Math.sin(a) * d, q = tw(s, x, at(s, x)); if (k % 3 === 0) { const c = [0xffffff, 0xbfd8ff, 0xffd0e8, 0xfff0a0][k % 4]; (fl[c] = fl[c] || []).push([q.x, q.y + .24, q.z, .065, .065, .065]); } else tu.push([q.x, q.y + .14, q.z, rand(.03, .05), rand(.2, .36), rand(.03, .05), rand(0, 3)]); } instanced(new THREE.ConeGeometry(1, 1, 3), lam(0x6aa080), tu); for (const c in fl) instanced(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({ color: +c }), fl[c]); }
  // the falls: long white ropes of water off the rock into the mist
  const wt = TX.sea.clone(); wt.needsUpdate = true; wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(1, 5); TH.waterTex = wt; const fallM = new THREE.MeshBasicMaterial({ map: wt, color: 0xf4faff, transparent: true, opacity: .85, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }); TH.mists = [];
  { const ft = mkTex(64, 256, c => { c.clearRect(0, 0, 64, 256); for (let k = 0; k < 90; k++) { const x = 32 + (Math.random() + Math.random() - 1) * 28, y = Math.random() * 256, l = 30 + Math.random() * 90, e = 1 - Math.abs(x - 32) / 32; c.fillStyle = `rgba(${200 + e * 50 | 0},${225 + e * 30 | 0},255,${.16 + e * .3})`; for (const oy of [0, -256]) c.fillRect(x, y + oy, 1 + Math.random() * 3, l); } }); ft.wrapS = THREE.ClampToEdgeWrapping; ft.wrapT = THREE.RepeatWrapping; ft.magFilter = THREE.LinearFilter; TH.fallT = ft; fallM.map = ft; fallM.color.setHex(0xe8f4ff); }   // (soft at its edges, not a sheet)
  const rope = (s0, x0, a, w, y1) => { const pos = [], uv = [], idx = [], ca = Math.cos(a), sa = Math.sin(a), D = []; for (let d = 0; d <= 8.5; d += .6) { let y = at(s0 + ca * d, x0 + sa * d); for (const e of [-1, 1]) y = Math.max(y, at(s0 + ca * d - sa * e * w * .4, x0 + sa * d + ca * e * w * .4)); D.push([d + .25, y + .28]); if (y < y1) break; } const l = D[D.length - 1]; if (l[1] > y1) D.push([l[0] + .4, y1]); let v = 0; D.forEach(([d, y], i) => { if (i) v += Math.hypot(d - D[i - 1][0], y - D[i - 1][1]) / 9; for (const e of [-1, 1]) { const q = tw(s0 + ca * d - sa * e * w / 2, x0 + sa * d + ca * e * w / 2, y); pos.push(q.x, q.y, q.z); uv.push((e + 1) / 2, -v); } if (i) { const b = i * 2; idx.push(b - 2, b - 1, b, b - 1, b + 1, b); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); const m = new THREE.Mesh(g, fallM); m.userData.keep = true; scene.add(m); };
  Y.peaks.forEach(([ps, px, r, top], i) => { for (let k = 0; k < 6; k++) { const a = i * 1.7 + k * 1.05 + rand(-.15, .15); if (Y.bridges.some(b => (b.ia === i && Math.abs(angDiff(a, b.ang)) < .55) || (b.ib === i && Math.abs(angDiff(a, b.ang + Math.PI)) < .55))) continue; const s = ps + Math.cos(a) * (r + .2), x = px + Math.sin(a) * (r + .2), w = rand(1.6, 3.2); rope(s, x, a, w, -9); TH.mists.push([ps + Math.cos(a) * (r + 5), px + Math.sin(a) * (r + 5), -5, w]); } });   // (never across a bridge's foot)
  // CTF-MoonDragon about the peaks: stone lanterns lit on every peak's rim, red maples and bamboo among the elven trees, needles of rock rising out of the mist,
  // and its great cliffs all round the valley, falls pouring off them into the mist far below
  if (K) {
    const onB = (s, x) => Y.bridges.some(b => { const u = clamp(((s - b.s0) * (b.s1 - b.s0) + (x - b.x0) * (b.x1 - b.x0)) / (b.L * b.L), 0, 1); return Math.hypot(lerp(b.s0, b.s1, u) - s, lerp(b.x0, b.x1, u) - x) < 3.5; }), byB = (s, x, r) => Y.builds.some(b => Math.hypot(b.s - s, b.x - x) < (b.kind === 'house' ? 12 : r));
    Y.peaks.forEach(([ps, px, r, top], i) => {
      for (let k = 0; k < 3; k++) { const a = i + k * 2.1, s = ps + Math.cos(a) * (r - 1.6), x = px + Math.sin(a) * (r - 1.6); if (onB(s, x) || byB(s, x, 5)) continue; utPut(K, 'lamp03', s, x, at(s, x) - 36 * UT_SC * 1.7, a, 1.7, MD); const gl = glowSprite(0xffc070, 3.2, .7); tw(s, x, at(s, x) + 2.6, gl.position); scene.add(gl); }
      for (let k = 0; k < Math.round(r * .35); k++) { const a = rand(0, TAU), d = rand(r * .35, r * .9), s = ps + Math.cos(a) * d, x = px + Math.sin(a) * d; if (onB(s, x) || byB(s, x, 6.5)) continue; const red = k % 3 !== 2; utPut(K, red ? 'redoak01' : 'bambootree01', s, x, at(s, x) - .1, rand(0, TAU), red ? rand(1.4, 1.9) : rand(1.3, 1.7), red ? { tone: [1.7, .5], color: 0xffb0a0, emissive: 0x401008, rough: .9, bump: 1 } : { tone: [1.4, .72], rough: .9, bump: 1 }); }
    });
    for (let k = 0; k < 14; k++) { const a = k / 14 * TAU + rand(-.15, .15), r = rand(84, 118), s = Math.cos(a) * r, x = Math.sin(a) * r; utPut(K, k % 3 ? 'rockpiton01' : 'rock02', s, x, Y.FL - 30, rand(0, TAU), k % 3 ? rand(.6, .95) : rand(1, 1.5), { tone: [.9, .75], color: 0xb8c0d8, rough: .95, bump: 2.5 }); }
    const fallM2 = new THREE.MeshBasicMaterial({ map: TH.fallT, color: 0xd0e4ff, transparent: true, opacity: .8, side: THREE.DoubleSide, depthWrite: false });
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + .2, R0 = 260, s = Math.cos(a) * R0, x = Math.sin(a) * R0, c = utPut(K, k % 2 ? 'MDcliffsA' : 'MDcliffsB', s, x, Y.FL - 40 - 10037 * UT_SC * 1.1, a + Math.PI / 2, 1.1, { tone: [.85, .75], color: 0xa8b4d0, rough: .95, bump: 2 }); c.userData.keep = true;
      }
  }
  // the sea of mist below, all round, and the moon
  const mt = mkTex(256, 256, c => { c.fillStyle = '#5e7096'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 120; i++) { const x = Math.random() * 256, y = Math.random() * 256, r = 14 + Math.random() * 38, g_ = c.createRadialGradient(x, y, 0, x, y, r); g_.addColorStop(0, 'rgba(235,240,255,.5)'); g_.addColorStop(1, 'rgba(235,240,255,0)'); c.fillStyle = g_; for (const [ox, oy] of [[0, 0], [256, 0], [-256, 0], [0, 256], [0, -256]]) c.fillRect(x + ox - r, y + oy - r, r * 2, r * 2); } }); mt.magFilter = THREE.LinearFilter; mt.repeat.set(10, 10); TH.mistT = mt; const sea = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshBasicMaterial({ map: mt, color: 0x8090b0, fog: false })); sea.rotation.x = -Math.PI / 2; sea.position.copy(tw(0, 0, -8)); sea.userData.keep = true; scene.add(sea);
  { const q = tw(240, -120, 150); const md = new THREE.Mesh(new THREE.CircleGeometry(46, 40), new THREE.MeshBasicMaterial({ color: 0xf6f4ea, fog: false })); md.position.copy(q); md.lookAt(tw(0, 0, 30)); md.userData.keep = true; scene.add(md); const mg = glowSprite(0xcfe0ff, 280, .85); mg.material.fog = false; mg.position.copy(q); scene.add(mg); }
  // far peaks standing in the mist on every side
  { const geos = [0, 1, 2].map(v => { const g = new THREE.ConeGeometry(1, 1, 22, 14, true), p = g.attributes.position, col = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), t = y + .5, k = 1 + (Math.sin(a * 5 + v * 2) * .16 + Math.sin(a * 11 + t * 5 + v) * .1 + Math.sin(a * 17 + t * 11) * .06 + Math.sin(t * 23 + a * 3 + v) * .05) * (1 - t * .4); p.setXYZ(i, x * k, y, z * k); const sn = clamp((t - .62 + Math.sin(a * 11 + v) * .07) * 6, 0, 1), sh = .72 + Math.sin(a * 11 + t * 5 + v) * .16; col.push(lerp(.42, 1, sn) * sh, lerp(.5, 1.02, sn) * sh, lerp(.68, 1.12, sn) * sh); } g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; }), m = surf(TX.hdRock || TX.rock, { sky, vc: true, rough: 1, bump: 3, env: .05, tri: 14 }), fp = [[], [], []];
    for (let k = 0; k < 40; k++) { const a = k / 40 * TAU + rand(-.05, .05), r = rand(165, 270), h = rand(80, 170), w = rand(26, 46), q = tw(Math.cos(a) * r, Math.sin(a) * r, h * .4 - 12); fp[k % 3].push([q.x, q.y, q.z, w, h, w, rand(0, 3)]); } geos.forEach((g, i) => instanced(g, m, fp[i])); }
  bakeScenery(scene.children.slice(first));
  // floating lanterns drifting up past the peaks
  TH.lan = []; for (let k = 0; k < 38; k++) { const sp = glowSprite(0xffc870, rand(1.2, 2.2), .85); sp.material.fog = false; sp.userData.keep = true; scene.add(sp); TH.lan.push({ sp, s: rand(-70, 70), x: rand(-70, 70), y: rand(-8, 60), v: rand(.3, .9), ph: rand(0, 6) }); }
}
function updateRivKH(dt) {
  if (!LV || LV.theme !== 'rivkh' || state === 'map' || state === 'title') { for (const l of THEMES.rivkh.lan || []) l.sp.visible = false; return; } const TH = THEMES.rivkh;
  if (TH.waterTex) TH.waterTex.offset.y += dt * .5; if (TH.fallT) TH.fallT.offset.y += dt * .45; if (TH.mistT) { TH.mistT.offset.x += dt * .004; TH.mistT.offset.y += dt * .002; }
  for (const l of TH.lan || []) { l.sp.visible = true; l.y += l.v * dt; if (l.y > 70) l.y = -8; tw(l.s + Math.sin(T * .3 + l.ph) * 2, l.x + Math.cos(T * .27 + l.ph) * 2, l.y, l.sp.position); }
  for (const [s, x, y, w] of TH.mists || []) if (Math.hypot(s - P.s, x - P.x) < 70 && Math.random() < dt * 3) smoke.spawn(...tw(s + rand(-.5, .5), x + rand(-w / 2, w / 2), y).toArray(), rand(-.4, .4), rand(.4, 1.2), rand(-.4, .4), rand(2.5, 4), 2, 6, [.75, .8, .92], [.9, .93, 1], 0, .2);
}
THEMES.rivkh = natTheme({
  wallTex: TX.rock, floorTex: TX.meadow, tint: [1, .98, .94], door: 0x8a6a3a,
  env: { sky: [0x050a1e, 0x0e1a3a, 0x24355e, 0x56688e], fog: [70, 360], fogC: 0x2a3a5c, amb: [0x5a6890, .72], hemi: [0x98acdc, 0x20283c, .55], sun: [0xc0d0f8, .85], east: [0xffc890, .12], stars: true, bloom: .55, sunDir: [120, 90, -70] },
  orc: MT_ORC,
  scenery(L) { buildRivKH(L, this); },
});
// --- the race to the Ford of Bruinen: Gandalf on Shadowfax down the road through the Trollshaws to Rivendell, the Nine
//     riding him down. They close up alongside and raise their swords (their eyes go red): spin to cut first, or fire at
//     them; three blows unhorse one. Fallen trees across the road to jump. Over the Ford, the river rises in a flood of
//     white horses and sweeps away every rider still behind.
const RACE = { list: [], left: 0, cut: null, cpN: 0 };
// the road through the Trollshaws winds left and right through the woods (straight at the start and down to the Ford)
function raceCurve(s) { const k = clamp((s - 15) / 40, 0, 1) * clamp(Math.abs(s - RACE_FORD) / 45 - .3, 0, 1); return k * (.5 * Math.sin(s * .0135 + .4) + .24 * Math.sin(s * .034 + 1.7)); }
function raceGround(s, x) {
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  let y = 3.2 * Math.sin(s * .011) + 1.7 * Math.sin(s * .029 + 1) + .55 * Math.sin(s * .071 + 2) + 2.4;   // (rising and dipping through the hills)
  y += ss(6.5, 16, Math.abs(x)) * (5 + Math.sin(s * .07 + x * .2) * 2) + ss(16, 40, Math.abs(x)) * 10;   // (wooded banks either side)
  const fd = Math.abs(s - RACE_FORD); y = lerp(-1.1, y, ss(6, 14, fd));   // (down to the Ford and out again)
  return y;
}
function raceLayout() {
  const SC = 2, W = 41, H = 311, CXg = 20, CYg = 300, hs = new Float32Array(W * H), g = new Array(W * H).fill('g');
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i, s = (CYg - j) * SC, x = (CXg - i) * SC; hs[k] = raceGround(s, x); if (Math.abs(x) < 5.5) g[k] = 'p'; if (Math.abs(s - RACE_FORD) < 7) g[k] = 'r'; }
  const logs = [[86, -6, 1], [150, -1, 6], [214, -6, 6], [270, -6, 0], [330, 0, 6], [392, -6, 6], [452, -6, -1], [488, -6, 6]];
  // the Nine: [first seen at, side]: three behind at the start, the rest out of the trees along the way
  const riders = [[0, -1], [0, 1], [0, -1], [120, 1], [140, -1], [250, 1], [270, -1], [380, 1], [400, -1]];
  return { field: [-12, RACE_END + 10, -6.5, 6.5], start: [0, 0], terrain: { w: W, h: H, hs, cx: CXg, cy: CYg, sc: SC, sea: -999, g }, layout: { blocks: [], logs, riders, plazas: [] } };
}
function raceContent(L) {
  const at = (s, x) => terrainAt(s, x, true);
  for (const s of [40, 120, 200, 280, 360, 440]) addCrate('r', s, (s / 40 % 2 ? 2 : -2), 0, at(s, 0) + 2);
  for (const s of [70, 240, 410]) addCrate('l', s, 0, 0, at(s, 0) + 2);
  for (let s = 20; s < RACE_FORD - 10; s += 7) { const x = Math.sin(s * .05) * 3; addApple(s, x, at(s, x) + 1.3); }
}
function buildRace(L, TH) {
  const T_ = L.terrain, first = scene.children.length, at = (s, x) => terrainAt(s, x, true), sky = TH.env;
  const grd = surf(TX.meadow, { sky, vc: true, rough: .95, bump: 1.6, env: .2 });
  groundMesh(T_, TX.meadow, (k, sl, y) => k === 'p' ? [.85, .7, .5] : k === 'r' ? [.45, .42, .35] : [.55, .7, .45], 3, () => grd);
  wideFloor(TX.meadow, 0x3a4a2a, 90, -2.5, 900);   /* (below the lowest of the road, the Ford: the hills rise above it) */
  const wt = TX.sea.clone(); wt.needsUpdate = true; wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(10, 2); TH.waterTex = wt;
  const ford = new THREE.Mesh(new THREE.PlaneGeometry(90, 13), new THREE.MeshPhongMaterial({ map: wt, color: 0x5a8aa0, specular: 0xffffff, shininess: 90, transparent: true, opacity: .85 })); ford.rotation.x = -Math.PI / 2; tw(RACE_FORD, 0, -.4, ford.position); scene.add(ford);
  // the flood: a wall of white water held back upstream, loosed when Gandalf is over
  const fl = new THREE.Group(); TH.flood = fl; fl.visible = false; scene.add(fl);
  const foam = new THREE.MeshBasicMaterial({ map: TX.falls, color: 0xf4faff, transparent: true, opacity: .9, side: THREE.DoubleSide, depthWrite: false });
  for (let k = 0; k < 8; k++) { const h = k === 3 ? 9 : 4 + k % 3 * 2, m = new THREE.Mesh(new THREE.PlaneGeometry(19, h), foam); m.position.set((3 - k) * 1.8, h / 2 - .5, 0); m.rotation.y = Math.PI / 2; fl.add(m); }
  // trees on the banks, Battle for Middle-earth's or built; fallen ones across the road
  // (with Overlord's models here: its pines, every one of them, the built cones and the other trees giving way)
  const pines = propsOf(['ov_d0_pine', 'ov_d0_pinetaller', 'ov_d1_pine', 'ov_d1_pinetaller', 'ov_pine_tree_small']), trees = pines.length ? pines : propsOf(['ptree01', 'ptree02', 'sb_tree01', 'sb_tree03', 'ptelvnwood01']), wood = lam(0x5a3e24), leaf = lam(0x3a5a2a), list = [];
  for (let k = 0; k < 260; k++) { const s = rand(-10, RACE_END + 20), side = k % 2 ? 1 : -1, x = side * rand(9, 38); if (s > RACE_FORD - 10 && s < RACE_FORD + 42 && (s < RACE_FORD + 10 || Math.abs(x) < 26)) continue;   /* (the far bank kept open where the camera turns back on the Ford) */ list.push([s, x]); }
  list.forEach(([s, x], n) => { const y = at(s, x); if (trees.length && (pines.length || n % 2)) { propOne(trees[n % trees.length], s, x, y - .3, rand(0, TAU), rand(9, 15), 'h'); return; } const q = tw(s, x, y); part(GEO.cyl, wood, scene, q.x, q.y + 3, q.z, .45, 6, .45); part(GEO.cone, leaf, scene, q.x, q.y + 8, q.z, 3, 7, 3); });
  for (const [s, x0, x1] of L.layout.logs) { const w = x1 - x0, x = (x0 + x1) / 2, q = tw(s, x, at(s, x) + .4), m = part(GEO.cyl, wood, scene, q.x, q.y, q.z, .4, w + .6, .4); m.rotation.set(0, -trackAng(s), Math.PI / 2); m.updateMatrixWorld(); for (let k = 0; k < 3; k++) { const b = tw(s + rand(-.3, .3), x0 + rand(0, w), at(s, x) + .7); part(GEO.cyl, wood, scene, b.x, b.y, b.z, .08, 1.2, .08).rotation.set(rand(-1, 1), 0, rand(-1, 1)); } }
  // the woods closing in: great old trees leaning in from both banks, their boughs meeting over the road in long green tunnels, ferns and bracken on the banks
  { const bark = surf(TX.rrWood || TX.wood, { sky, color: 0x6a5440, rough: .95, bump: 3, tri: 2 }), leafT = TX.rrFern || null, leafM = ps1(new THREE.MeshLambertMaterial({ color: 0x3e6a2c, map: leafT, side: THREE.DoubleSide, alphaTest: leafT ? .4 : 0 })), leafD = ps1(new THREE.MeshLambertMaterial({ color: 0x2a4a22, side: THREE.DoubleSide }));
    const trunks = [], boughs = [], clumps = [], clumpsD = [], ferns = [], tunnel = s => Math.sin(s * .045) + Math.sin(s * .017 + 2) > .1;
    for (let s = -6; s < RACE_END + 12; s += rand(5.5, 9)) { if (s > RACE_FORD - 12 && s < RACE_FORD + 42) continue;
      for (const sd of [-1, 1]) { if (Math.random() < .25) continue; const x = sd * rand(7.5, 11), y = at(s, x) - .4, h = rand(10, 15), lean = rand(.12, .3), a = -trackAng(s);
        const top = tw(s + rand(-1, 1), x - sd * h * lean, y + h); const base = tw(s, x, y), mid = base.clone().lerp(top, .5), dir = top.clone().sub(base), L_ = dir.length(); dir.normalize();
        trunks.push([mid, L_, dir, rand(.55, .9)]);
        if (tunnel(s)) { const reach = rand(5, 9); for (let b = 0; b < 3; b++) { const bs = s + rand(-2.5, 2.5), bx = x - sd * (h * lean + reach * (b + 1) / 3), by = y + h - rand(.5, 2.5); boughs.push([top.clone(), tw(bs, bx, by), rand(.18, .3)]); (b % 2 ? clumpsD : clumps).push([tw(bs, bx, by + .6), rand(2.4, 3.6)]); } }
        for (let c = 0; c < 4; c++) (c % 2 ? clumpsD : clumps).push([tw(s + rand(-2.5, 2.5), x - sd * h * lean + rand(-2.5, 2.5), y + h + rand(-1, 2)), rand(2.6, 4)]); }
      for (let q = 0; q < 3; q++) { const sd = q % 2 ? 1 : -1, x = sd * rand(5.8, 9); ferns.push(tw(s + rand(-3, 3), x, at(s, x) + .25)); } }
    const cyl = new THREE.CylinderGeometry(.6, 1, 1, 7), Q = new THREE.Quaternion(), S3 = new V3(), stick = (list, mat) => { const im = new THREE.InstancedMesh(cyl, mat, list.length); list.forEach(([m, L_, d, r], i) => { Q.setFromUnitVectors(UPV, d); _m4.compose(m, Q, S3.set(r, L_, r)); im.setMatrixAt(i, _m4); }); scene.add(im); };
    stick(trunks, bark); stick(boughs.map(([a, b, r]) => [a.clone().lerp(b, .5), a.distanceTo(b), b.clone().sub(a).normalize(), r]), bark);
    const blob = new THREE.IcosahedronGeometry(1, 1), cl = (list, mat) => { const im = new THREE.InstancedMesh(blob, mat, list.length); list.forEach(([p, r], i) => { Q.setFromEuler(new THREE.Euler(rand(0, 3), rand(0, 3), 0)); _m4.compose(p, Q, S3.set(r, r * .6, r)); im.setMatrixAt(i, _m4); }); scene.add(im); };
    if (!ovLeafClumps([...clumps, ...clumpsD])) { cl(clumps, leafM); cl(clumpsD, leafD); }   // (Overlord's oak leaves, where it has them)
    const ovF = propsOf(['ov_fern_dark_a', 'ov_fern_dark_b', 'ov_fern_dark_c', 'ov_fern_a', 'ov_fern_b']); if (ovF.length) { ovF.forEach((n, j) => propScatter(n, ferns.filter((p, i) => i % ovF.length === j).map(p => [p.x, p.y - .3, p.z, rand(1, 1.6), rand(0, TAU)]), 'h', true)); ferns.length = 0; }
    const fern = new THREE.PlaneGeometry(1.6, 1.1), fm = ps1(new THREE.MeshLambertMaterial({ map: TX.rrFern || null, color: TX.rrFern ? 0xb0d090 : 0x4a7a3a, side: THREE.DoubleSide, alphaTest: TX.rrFern ? .4 : 0 })), fi = new THREE.InstancedMesh(fern, fm, ferns.length * 3);
    ferns.forEach((p, i) => { for (let k = 0; k < 3; k++) { Q.setFromEuler(new THREE.Euler(rand(-.4, .4), k * 1.05 + rand(0, 1), 0)); _m4.compose(p, Q, S3.setScalar(rand(.8, 1.4))); fi.setMatrixAt(i * 3 + k, _m4); } }); scene.add(fi);
    TH.shafts = []; for (let s = 30; s < RACE_FORD - 20; s += 40) { const g = glowSprite(0xfff0c0, 14, .12); tw(s, rand(-3, 3), at(s, 0) + 7, g.position); g.scale.set(5, 16, 1); scene.add(g); }   // (light coming down through the leaves)
  }
  // Rivendell's arch at the end of the road
  { const q = tw(RACE_END - 4, 0, at(RACE_END - 4, 0)); const pale = lam(0xf0e8d8); for (const sx of [-1, 1]) part(GEO_BOX, pale, scene, q.x + sx * 5, q.y + 3.5, q.z, 1, 7, 1); const ar = new THREE.Mesh(new THREE.TorusGeometry(5, .45, 6, 18, Math.PI), pale); ar.position.set(q.x, q.y + 7, q.z); scene.add(ar); }
  bakeScenery(scene.children.slice(first));
}
// a Nazgûl on a black horse (with your own models, Battle for Middle-earth's mounted Nazgûl)
function makeRaceRider() {
  const m = makeNazgul('blackrider'), hz = makeHorse(); if (hz.skin) { const i = SKINS.indexOf(hz.skin); if (i >= 0) SKINS.splice(i, 1); hz.skin = null; }
  hz.root.traverse(o => { if (o.isMesh && o.material && o.material.color) { o.material = o.material.clone(); o.material.color.multiplyScalar(.12); if (o.material.emissive) o.material.emissive.setHex(0x020203); } });
  hz.root.visible = false; scene.add(hz.root); return { m, hz };
}
function raceGallop(hz, spd) {   // (a horse's legs, body, neck and tail at a gallop)
  const g = clamp(spd / 8, 0, 1); hz.ph += (1 / 60) * (2 + spd * .62); hz.body.position.y = Math.abs(Math.sin(hz.ph)) * .16 * g; hz.body.rotation.x = Math.sin(hz.ph) * .09 * g; hz.neck.rotation.x = .62 + Math.sin(hz.ph + 1) * .14 * g; hz.tail.rotation.x = -.4 - g * .7 + Math.sin(T * 9) * .1;
  hz.legs.forEach((l, i) => { const off = [0, .55, Math.PI, Math.PI + .55][i], a = Math.sin(hz.ph + off); l.up.rotation.x = -a * .85 * g; l.lo.rotation.x = (l.front > 0 ? 1 : -1) * Math.max(0, Math.cos(hz.ph + off)) * 1.4 * g; });
}
const raceLive = n => n.state === 'ride' || n.state === 'wind' || n.state === 'recover';
function setupRace() {
  BOW.aim = false; BOW.hintAt = LV && LV.bow ? T + 4.5 : 0; cam.by = 0; cam.bp = 0;
  const defs = (LV && LV.race && LV.layout.riders) || [];
  for (const n of RACE.list) { n.m.root.visible = n.m.shadow.visible = false; n.hz.root.visible = false; }
  while (RACE.list.length < defs.length) RACE.list.push(makeRaceRider());
  RACE.list.forEach((n, i) => { const d = defs[i]; n.on = !!d; if (d) Object.assign(n, { at: d[0], side: d[1], state: 'wait', hp: 3, s: -14 - i * 2, x: d[1] * 3, y: 0, vs: 0, h: 0, cd: rand(1, 3), off: -4, wt: 0, flash: 0, t: rand(0, 6) }); });
  RACE.left = defs.length; RACE.cut = null; RACE.cpN = 0; if (THEMES.ford && THEMES.ford.flood) THEMES.ford.flood.visible = false; for (const h of RACE.horses || []) h.hz.root.visible = false;
}
function resetRace() {   // after a fall: those already riding come up again from behind
  for (const [i, n] of RACE.list.entries()) if (n.on && (raceLive(n) || n.state === 'fall')) { if (n.state === 'fall') continue; Object.assign(n, { state: 'ride', s: P.s - 14 - i * 1.5, vs: RIDE_V, off: -4, cd: rand(1.5, 3) }); }
  for (const n of RACE.list) if (n.state === 'wait' && n.at <= P.s) n.at = P.s + 20;
}
function raceHit(n) {
  if (!raceLive(n)) return; n.hp--; n.flash = .25; S.screech(); cam.shake = Math.max(cam.shake, .3); sparks(tw(n.s, n.x, n.y + 2), 18, 5, [1, 1, 1], [.6, .6, .8]);
  if (n.hp > 0) { n.state = 'recover'; n.wt = 0; n.off = -3; n.vs -= 4; return; }
  n.state = 'fall'; n.wt = 0; RACE.left--; gs.kills++; banner(RACE.left ? `A RIDER IS UNHORSED! ${RACE.left} LEFT` : 'THE NINE ARE UNHORSED!', 1.6);
}
function updateRace(dt) {
  if (!LV || !LV.race) return; const live = state === 'play';
  if (THEMES.ford.waterTex) THEMES.ford.waterTex.offset.x -= dt * .2;
  if (live && P.ground && P.s > (RACE.cpN + 1) * 110 && P.s < RACE_FORD - 10) { RACE.cpN++; Object.assign(gs.cp, { s: P.s, x: P.x, y: P.y, t: T }); }   // (a checkpoint every 110 m)
  // the fallen trees: jump them or fall
  if (live && P.invT <= 0) for (const [s, x0, x1] of LV.layout.logs) if (Math.abs(P.s - s) < .55 && P.x > x0 - .4 && P.x < x1 + .4 && P.y - terrainAt(P.s, P.x, true) < .85) { hurt('hit'); break; }
  // the Ford: once Gandalf is over he stops and turns on the far bank, the Nine ride into the water after him, and the river rises in a wave of white horses
  if (!RACE.cut && live && P.s > RACE_FORD + 12) {
    RACE.cut = { t: 0, hit: false }; setLetterbox(true); cam.snap = true; P.invT = 30; RACE.left = 9; banner('THE NINE AT THE FORD', 2.2);
    RACE.list.forEach((n, i) => { n.on = true; Object.assign(n, { state: 'ford', s: RACE_FORD - 9 - (i % 3) * 2.4, x: -8.8 + i * 2.2, vs: 6, h: 0, wt: 0, flash: 0 }); n.m.body.rotation.set(0, 0, 0); n.m.root.rotation.set(0, 0, 0); });
    if (!RACE.horses) RACE.horses = Array.from({ length: 14 }, (_, k) => { const hz = makeHorse(); if (hz.skin) { const i = SKINS.indexOf(hz.skin); if (i >= 0) SKINS.splice(i, 1); hz.skin = null; } hz.root.traverse(o => { if (o.isMesh) { o.material = new THREE.MeshPhongMaterial({ color: 0xd8f0ff, emissive: 0x4a7a9a, specular: 0xffffff, shininess: 90, transparent: true, opacity: .78 }); } }); addSkin(hz, 'floodhorse', hz.body, hz.root); hz.root.visible = false; hz.root.scale.setScalar(1.7); scene.add(hz.root); return { hz, ds: (k % 5 - 2) * 2.9 + rand(-.6, .6), lag: rand(-1, 7), bob: rand(0, 6) }; });
  }
  const FL = THEMES.ford.flood, C = RACE.cut;
  if (C) {
    C.t += dt; P.invT = 5; P.heading = damp(P.heading, Math.PI, 3, dt);
    if (C.t > 2.4 && !C.rum) { C.rum = true; S.thunder && S.thunder(); S.roar(); banner('THE RIVER RISES!', 2); }
    if (C.t > 2.4) cam.shake = Math.max(cam.shake, .25);
    const k = Math.max(0, C.t - 3.2), fx_ = -58 + k * 19; FL.visible = C.t > 3.2 && fx_ < 70; tw(RACE_FORD, fx_, -.4, FL.position); FL.rotation.y = -trackAng(RACE_FORD);
    if (FL.visible) for (let q = 0; q < 8; q++) smoke.spawn(FL.position.x + rand(-2, 2), FL.position.y + rand(0, 7), FL.position.z + rand(-9, 9), rand(-4, 4), rand(1, 4), rand(-2, 2), rand(.8, 1.5), 2, 5, [.95, .98, 1], [.8, .9, 1], .4, .4);
    for (const h of RACE.horses) { const x = fx_ + h.lag * .9 + 2, hz = h.hz; hz.root.visible = C.t > 3.2 && x < 72; if (!hz.root.visible) continue; tw(RACE_FORD + h.ds, x, -1.15 + Math.abs(Math.sin(T * 5 + h.bob)) * .4, hz.root.position); hz.root.rotation.set(0, -(trackAng(RACE_FORD) + Math.PI / 2), 0); raceGallop(hz, 14); if (hz.skin) skinPlay(hz, 'walk'); }
    for (const n of RACE.list) if (n.state === 'ford' && fx_ + 2 > n.x) { n.state = 'swept'; n.wt = 0; S.screech(); sparks(tw(n.s, n.x, 1.5), 20, 8, [1, 1, 1], [.7, .85, 1], .3); }
    if (C.t > 3.2 + 110 / 19 && !C.done) { C.done = true; RACE.left = 0; banner('THE NINE ARE SWEPT AWAY!', 2.4); }
    if (C.t > 3.2 + 110 / 19 + 2) { RACE.cut = null; RACE.ended = true; setLetterbox(false); for (const h of RACE.horses) h.hz.root.visible = false; FL.visible = false; roamWin('YOU REACH RIVENDELL!'); return; }
  }
  for (const [i, n] of RACE.list.entries()) {
    const m = n.m, hz = n.hz; if (!n.on) continue; n.t += dt; n.cd -= dt; n.flash -= dt;
    if (n.state === 'ford') { n.s = Math.min(n.s + 2.6 * dt, RACE_FORD - 3); n.vs = 7; n.wt += dt; }
    if (n.state === 'wait') { m.root.visible = m.shadow.visible = hz.root.visible = false; if (live && P.s > n.at - (n.at ? 28 : 0)) { n.state = 'ride'; n.s = n.at ? P.s + 6 : P.s - 12 - i * 2; n.x = n.at ? n.side * 18 : n.side * 3; n.vs = RIDE_V; if (n.at) { S.screech(); if (!RACE.met) { RACE.met = true; } } } continue; }
    if (n.state === 'gone') { m.root.visible = m.shadow.visible = hz.root.visible = false; continue; }
    const ds = P.s - n.s, dx = P.x - n.x;
    if (raceLive(n)) {
      const want = n.state === 'wind' ? P.s + .2 : P.s + n.off, pv = live ? Math.max(P.vs, 4) : 0;
      n.vs = approach(n.vs, pv + clamp((want - n.s) * 1.6, -6, 8), 10 * dt); n.s += n.vs * dt;
      const sw = n.state === 'recover' ? 3.6 : 2.2; let tx = P.x - n.side * sw; if (Math.abs(tx) > 5.6) { n.side = -n.side; tx = P.x - n.side * sw; } tx = clamp(tx, -5.6, 5.6);
      for (const o of RACE.list) if (o !== n && raceLive(o) && Math.abs(o.s - n.s) < 2.2 && Math.abs(o.x - n.x) < 1.6) tx += (n.x >= o.x ? 1 : -1) * 1.5;
      n.x = approach(n.x, clamp(tx, -6, 6), (Math.abs(n.x) > 7 ? 8 : 4) * dt);
      if (n.state === 'ride' && live && n.cd <= 0 && Math.abs(ds) < 1.8 && Math.abs(dx) < 2.8) { n.state = 'wind'; n.wt = 0; S.screech(); }
      if (n.state === 'ride' && n.cd <= 0 && n.off < -1) n.off = rand(-.6, 1.8);
      if (n.state === 'wind') { n.wt += dt; if (n.wt > .75) { S.whoosh(); sparks(tw(n.s + .6, n.x - n.side * 1.2, n.y + 1.8), 10, 4, [.9, .9, 1], [.5, .5, .7]); if (live && Math.abs(P.s - n.s) < 2.3 && Math.abs(P.x - n.x) < 3 && P.spinT <= 0) hurt('hit'); n.state = 'recover'; n.wt = 0; n.off = -2.6; n.cd = rand(3.2, 5.2); } }
      if (n.state === 'recover') { n.wt += dt; if (n.wt > 1.3) n.state = 'ride'; }
      if (live && P.spinT > 0 && Math.hypot(ds, dx) < 3 && n.spinHit !== P.spinId) { n.spinHit = P.spinId; raceHit(n); }
      n.h = Math.atan2(clamp((tx - n.x) * .3, -.6, .6), 1);
    } else if (n.state === 'fall') { n.wt += dt; n.vs = approach(n.vs, 0, 8 * dt); n.s += n.vs * dt; if (Math.random() < .5) puff(tw(n.s, n.x, n.y + 1), 1, .8, CSM); if (n.wt > 1.6) n.state = 'gone'; }
    else if (n.state === 'swept') { n.wt += dt; n.x += 17 * dt; n.s = lerp(n.s, RACE_FORD, Math.min(1, dt * 2)); n.h += dt * 3; if (n.wt > 2.2) n.state = 'gone'; }
    n.y = n.state === 'swept' ? .8 + Math.sin(n.t * 7) * .6 - n.wt * .6 : Math.max(terrainAt(n.s, n.x, true), n.state === 'ford' ? -.55 : -9);
    // drawing: the horse at a gallop under the rider (the built one; Battle for Middle-earth's comes with its own horse)
    const own = !!(m.skin && m.skin.obj); m.root.visible = m.shadow.visible = true; hz.root.visible = !own;
    const rotY = -(trackAng(n.s) + n.h); tw(n.s, n.x, n.y, hz.root.position); hz.root.rotation.set(n.state === 'fall' ? -.3 : 0, rotY, n.state === 'swept' ? .6 : 0);
    raceGallop(hz, n.state === 'swept' ? 8 : Math.max(Math.abs(n.vs), n.state === 'fall' ? 0 : 7));
    if (own) place(m.root, n.s, n.x, n.y, n.h); else { hz.root.updateMatrixWorld(true); hz.body.localToWorld(m.root.position.set(0, 1.3, -.1)); m.root.rotation.set(0, rotY, 0); }
    if (n.state === 'fall' && !own) { m.root.position.y -= Math.min(1.3, n.wt * 2); m.root.rotation.x = -Math.min(1.4, n.wt * 2); }
    tw(n.s, n.x, n.y + .03, m.shadow.position);
    const up = n.state === 'wind' ? -2.6 * Math.min(1, n.wt / .3) : n.state === 'recover' ? .9 : -.5;
    m.armR.rotation.x = damp(m.armR.rotation.x, up, n.state === 'recover' ? 30 : 10, dt);
    m.eyes.forEach(e => e.material.color.setHex(n.state === 'wind' ? 0xff4040 : 0xc8d0ff));
    skinPlay(m, n.state === 'fall' || n.state === 'swept' ? 'die' : n.state === 'wind' || n.state === 'recover' ? 'attack' : 'walk');
    if (own && n.state === 'wind' && m.skin.obj) sparks(tw(n.s, n.x, n.y + 3.4), 1, 1, [1, .3, .3], [.6, .1, .1]);   // (a red glint over the BFME rider as he strikes)
    const fl = n.flash > 0; m.mats.forEach(o => o.material.emissive && o.material.emissive.setHex(fl ? 0x8888aa : 0x050407));
  }
}
THEMES.ford = natTheme({
  wallTex: TX.rock, floorTex: TX.path, tint: [1, .98, .94], door: 0x6a5a3a,
  env: { sky: [0x2a4a7a, 0x6a8ab0, 0xd8c8b0, 0xffb878], fog: [40, 220], fogC: 0x8a9aa8, amb: [0x6a6a70, .5], hemi: [0xb8c8e8, 0x3a4a2a, .55], sun: [0xffe0b8, .9], east: [0xff9a50, .3], cloud: 0xe8e8f0, sunDir: [-30, 40, 90] },
  orc: MT_ORC,
  scenery(L) { buildRace(L, this); },
});
