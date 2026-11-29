'use strict';
// =====================================================================
//  MENEGROTH, THE THOUSAND CAVES (inside; see menInLayout), as in Stefan's painting (concept/menegroth-caves.png): a great cavern with the Esgalduin
//  running down its middle in cascades, cave homes in its walls on both banks. You zig-zag up it: over a bridge to the left bank and up its stair,
//  over a bridge to the right bank and up, over a bridge to the left and up, to Thingol's hall across the top, the river springing from under it.
//  Brief 1 of 2: the climb in plain shapes, with the fights in place (the dressing is brief 2). The level outside stays on DM-LostFaith.
// =====================================================================
// (s: north, up the river; x: east (+) / west (-); y: up, in metres.) RW: the river's half width; WAT: the water's height in each reach [from s, height],
// cascading down southwards; HW: the cavern's half width; BANK: where each bank steps up a tier [side, from s, height] (the left bank is x < 0);
// ST: the stairs up the walls [side, from s, to s, from y, to y]; BR: the bridges [at s, deck height]; P1, P2, P3: the fights [s, x, y, r];
// HALL: Thingol's hall across the top [from s, to s, height]; THRONE: [s, x]; START: [s, x]
const MG = { N: 161, C: 80, RW: 5, WAT: [[-999, -3], [-24, 7], [20, 17], [42, 27]], SPRING: 50, HW: 28,
  BANK: { L: [[-999, 0], [-23, 10], [20, 20], [40, 30]], R: [[-999, 0], [-24, 10], [19, 20], [42, 30]] },
  ST: [['L', -30, -16, 0, 10], ['R', 12, 26, 10, 20], ['L', 34, 46, 20, 30]], STW: 4, BR: [[-50, 0], [-8, 10], [30, 20]],
  P1: [-38, -15, 0, 9], P2: [4, 15, 10, 9], P3: [62, 0, 30, 12], HALL: [50, 74, 30], THRONE: [70, 0], START: [-66, 14] };
const mgRiver = s => 1.5 * Math.sin(s * .05);   // (the river's middle)
const mgHW = s => MG.HW + 1.2 * Math.sin(s * .11 + 1);   // (the cavern's half width, a natural wobble)
const mgWater = s => { let y = MG.WAT[0][1]; for (const [s0, h] of MG.WAT) if (s >= s0) y = h; return y; };
const mgBank = (side, s) => { let y = 0; for (const [s0, h] of MG.BANK[side]) if (s >= s0) y = h; return s >= MG.HALL[0] ? MG.HALL[2] : y; };
// the stair up the wall at (s, x), if there's one: [its height there, how far along it is], else null. Stairs run against the wall, MG.STW wide
function mgStair(s, x) {
  for (const [side, s0, s1, y0, y1] of MG.ST) { const sd = side === 'L' ? -1 : 1, wx = sd * mgHW(s), d = sd * (wx - x); if (d < .8 || d > .8 + MG.STW || s < s0 - .5 || s > s1 + .5) continue;
    const u = clamp((s - s0) / (s1 - s0), 0, 1); return [lerp(y0, y1, u), u, side]; }
  return null;
}
// the ground: height and kind ('w' the river, 'c' rock you can't walk, 'p' a fight's paving, 's' a stair, 'g' the banks' stone)
function menGround(s, x) {
  const ss = ngSS, rx = mgRiver(s), dx = x - rx, side = dx < 0 ? 'L' : 'R', hw = mgHW(s), ax = Math.abs(x), ow = Math.max(0, ax - hw), hall = s >= MG.HALL[0];
  // the cave's walls, rising sheer from the banks; its ends
  const far = s > MG.HALL[1] - .5 && ax < 5;   // (behind the hall's arch: the far cave, seen through it, far below)
  if (far) return [MG.HALL[2] - 12, 'c'];
  const wall = Math.max(ss(0, 1.6, ow), ss(MG.HALL[1] - .5, MG.HALL[1] + 1.5, s), ss(-76, -78, s));
  const st = !hall && mgStair(s, x);
  let y = mgBank(side, s), k = 'g';
  if (st) { y = st[0]; k = 's'; }
  else if (!hall && Math.abs(dx) < MG.RW) { y = mgWater(s) - 2.5; k = 'w'; }   // (the river's bed, its water 2.5 above it)
  else if (!hall && Math.abs(dx) < MG.RW + 1.2) k = 'c';   // (the river's edge)
  else { const b0 = MG.BANK[side].find(([s0]) => s0 > -999 && Math.abs(s - s0) < 1.3); if (b0 && !hall) k = 'c'; }   // (the face where a bank steps up a tier)
  const pl = [MG.P1, MG.P2, MG.P3].find(p => Math.hypot(s - p[0], x - p[1]) < p[3]); if (pl && k === 'g') k = 'p';
  if (hall && Math.abs(s - MG.SPRING) < 1.2 && Math.abs(dx) < MG.RW) k = 'c';
  if (wall > 0) { y = lerp(y, y + 46, wall); if (wall > .3) k = 'c'; }
  return [y, k];
}
function menInLayout(c) {
  const N = MG.N, C = MG.C, hs = new Float32Array(N * N), g = new Array(N * N), I = BELIN[c.loc];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const [y, k] = menGround(C - j, C - i); hs[j * N + i] = y; g[j * N + i] = k; }
  // the three fights, each on its own bank and tier (its foes come in along that bank, never over the water); the last in Thingol's hall, then the Dwarf-lord
  const W_ = c.waves, wv = [W_[1] || W_[0], W_[2] || W_[0], W_[0]];
  const P = (q, i, breach, o = {}) => ({ s: q[0], x: q[1], y: q[2], r: q[3], waves: wv[i], title: I.name + ': THEY COME!', names: null, boss: false, last: false, breach, bossTo: [breach[0] - 4, breach[1]], bossHp: 900, noAdds: true, ...o });
  const plazas = [P(MG.P1, 0, [-46, -14]), P(MG.P2, 1, [-4, 16]),
    P(MG.P3, 2, [72, 0], { waves: [...wv[2], I.boss || c.boss], title: I.bossT, names: [...wv[2].map(() => 'MORE ARE COMING!'), I.bossT], boss: true, last: true, bossTo: [66, 0] })];
  // the way up, a point every metre or so [s, x, y, half width] (for the QA scan, &qa=1, and &autofight=1's walk from fight to fight)
  const sx = (side, s) => (side === 'L' ? -1 : 1) * (mgHW(s) - .8 - MG.STW / 2);
  const way = [MG.START, [-56, 12], [-50, 9], [-50, -9], [-42, -14], [-36, sx('L', -30)], [-31, sx('L', -30)], [-15, sx('L', -16)], [-12, sx('L', -16)], [-10, -14], [-8, -9], [-8, 9], [2, 14], [6, sx('R', 12)], [11, sx('R', 12)], [27, sx('R', 26)], [29.5, sx('R', 26)], [30, 14], [30, 9], [30, -9], [30, -14], [29, sx('L', 34)], [33, sx('L', 34)], [47, sx('L', 46)], [50, sx('L', 46)], [52, -10], [MG.P3[0], MG.P3[1]]], path = [];
  for (let i = 0; i + 1 < way.length; i++) { const [s0, x0] = way[i], [s1, x1] = way[i + 1], m = Math.max(1, Math.ceil(Math.hypot(s1 - s0, x1 - x0))); for (let k = 0; k < m; k++) { const s = lerp(s0, s1, k / m), x = lerp(x0, x1, k / m), br = MG.BR.find(([bs]) => Math.abs(s - bs) < .1 && Math.abs(x - mgRiver(s)) < MG.RW + 1.6), [y, kd] = menGround(s, x); path.push([s, x, br ? br[1] + mgArch(x - mgRiver(s)) : y, kd === 's' || br ? 1.6 : 3.5]); } }
  for (const p of plazas) p.pi = path.reduce((b, q, i) => Math.hypot(q[0] - p.s, q[1] - p.x) + Math.abs(q[2] - p.y) * 3 < Math.hypot(path[b][0] - p.s, path[b][1] - p.x) + Math.abs(path[b][2] - p.y) * 3 ? i : b, 0);
  return { camWalls: true, camBlocks: true, field: [-80, 80, -80, 80], start: MG.START, terrain: { w: N, h: N, hs, cx: C, cy: C, sea: -99, g }, layout: { blocks: [], plazas, path, belin: c, menegrothIn: true, HW: MG.HW, CH: null, hw: mgHW, SB: 76 } };
}
// a bridge's deck over its height at the banks, by how far across it is (dx from the river's middle): an arch rising 2 m
const MG_BW = MG.RW + 1.6, mgArch = dx => 2 * Math.pow(Math.cos(clamp(dx / MG_BW, -1, 1) * Math.PI / 2), 1.2);
// --- building it, in plain shapes for now: the banks' stone, the rock of the walls and roof, the river and its falls, the bridges, the stairs and their
//     balustrades, the cave homes' fronts, the stone beeches, Thingol's hall and throne, the far cave through the arch behind it
function buildMenegrothIn(L, TH) {
  const Y = L.layout, T_ = L.terrain, first = scene.children.length, at = (s, x) => terrainAt(s, x, true), B = Y.blocks, PI = Math.PI, sky = TH.env, I = BELIN[Y.belin.loc];
  const stone = surf(TX.hdStone || TX.marble, { sky, color: 0xa48f61, rough: .85, bump: 1.5, env: .05, tri: 3 }), stoneD = surf(TX.hdStone || TX.marble, { sky, color: 0x7e6a48, rough: .9, bump: 1.5, env: .03, tri: 3 });
  const rock = surf(TX.hdRock || TX.rock, { sky, color: 0x6a6e64, rough: .95, bump: 3, env: 0, tri: 6, side: THREE.DoubleSide });
  const dark = lam(0x14100c), warm = lam(0x5a3a1c, { emissive: 0x6a3a10 }), lampM = lam(0xffe0a0, { emissive: 0xffb050 }), gold = lam(0xe8b840, { emissive: 0x2a1c02 });
  const box = (s, x, y, w, h, d, m = stone, a = 0) => { const q = tw(s, x, y), b = part(GEO_BOX, m, scene, q.x, q.y + h / 2, q.z, w, h, d); b.rotation.y = a; return b; };   // (w across x, d along s, its foot at y)
  const solid = (s0, s1, x0, x1, top, bot) => B.push([Math.min(s0, s1), Math.max(s0, s1), Math.min(x0, x1), Math.max(x0, x1), top, 'wall', bot]);
  const lamp = (s, x, y, sz = 3.2) => { const gl = glowSprite(0xffc870, sz, .85); tw(s, x, y, gl.position); scene.add(gl); const q = tw(s, x, y); part(GEO_BOX, lampM, scene, q.x, q.y, q.z, .3, .42, .3); };
  // --- the ground: the banks' stone, the rock where it's steep (slopeGround), the river's bed dark
  groundMesh(T_, TX.hdStone || TX.marble, k => k === 'w' ? [.3, .32, .32] : k === 'c' ? [.55, .56, .52] : k === 'p' ? [1.05, .95, .78] : k === 's' ? [1, .92, .75] : [.86, .78, .6], 4, t => slopeGround(t, TX.hdRock || TX.rock, 1 / 8));
  // --- the roof: a rough vault over the whole cavern, rising with the tiers, about 40 m over each; stone icicles hanging from it
  const tierY = s => 10 * (ngSS(-29, -17, s) + ngSS(14, 26, s) + ngSS(35, 47, s));   // (the banks' height, smoothed: the roof rises with it)
  { const n1 = 28, n2 = 90, pos = [], idx = [];
    for (let j = 0; j <= n2; j++) for (let i = 0; i <= n1; i++) { const s = -80 + j / n2 * (MG.HALL[1] + 82), th = i / n1 * PI, r = mgHW(s) + 2, w = 1 + .12 * Math.sin(th) * Math.sin(th * 5 + s * .2) + .07 * Math.sin(th) * Math.sin(s * .37 + th * 11), q = tw(s, Math.cos(th) * r * w, tierY(s) + 16 + Math.sin(th) * 26 * w); pos.push(q.x, q.y, q.z); if (i < n1 && j < n2) { const a = j * (n1 + 1) + i; idx.push(a, a + n1 + 1, a + 1, a + 1, a + n1 + 1, a + n1 + 2); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, rock); m.userData.keep = m.userData.noCast = true; scene.add(m);
    const st = []; for (let k = 0; k < 70; k++) { const s = rand(-74, 70), x = rand(-20, 20), h = rand(2, 6), q = tw(s, x, tierY(s) + 16 + 26 * Math.sqrt(Math.max(0, 1 - (x / 30) ** 2)) - 1); st.push([q.x, q.y - h / 2, q.z, rand(.5, 1.1), -h, rand(.5, 1.1), rand(0, 3)]); }
    instanced(new THREE.ConeGeometry(1, 1, 6), rock, st); }
  // --- the Esgalduin: its water in each reach, a fall where it steps down, the spring under Thingol's hall
  { const t = TX.sea.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 20); TH.flow = t;
    const wm = new THREE.MeshPhongMaterial({ map: t, color: 0x518daa, emissive: 0x0c2a38, specular: 0xffffff, shininess: 70, transparent: true, opacity: .9 }), fm = new THREE.MeshBasicMaterial({ map: TX.falls, color: 0xe8f6ff, transparent: true, opacity: .92, side: THREE.DoubleSide });
    const reaches = MG.WAT.map(([s0, h], i) => [Math.max(s0, -78), i + 1 < MG.WAT.length ? MG.WAT[i + 1][0] : MG.SPRING, h]);
    for (const [s0, s1, h] of reaches) { const n = Math.ceil((s1 - s0) / 2), pos = [], uv = [], idx = [];   // (a strip following the river's bends)
      for (let k = 0; k <= n; k++) { const s = lerp(s0, s1, k / n), rx = mgRiver(s); for (const sd of [-1, 1]) { const q = tw(s, rx + sd * (MG.RW + .6), h); pos.push(q.x, q.y, q.z); uv.push(sd < 0 ? 0 : 1, s / 8); } if (k < n) { const a = k * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, wm); m.material.side = THREE.DoubleSide; m.userData.keep = true; scene.add(m); }
    for (let i = 1; i < MG.WAT.length; i++) { const [s0, h] = MG.WAT[i], lo = MG.WAT[i - 1][1], q = tw(s0, mgRiver(s0), (h + lo) / 2), f = new THREE.Mesh(new THREE.PlaneGeometry(2 * MG.RW + 1, h - lo + .3), fm); f.position.copy(q); f.userData.keep = true; scene.add(f); (TH.mgFoam = TH.mgFoam || []).push([s0 - 1.2, mgRiver(s0)]); }
    { const q = tw(MG.SPRING, mgRiver(MG.SPRING), MG.WAT[3][1] + 1.2), f = new THREE.Mesh(new THREE.PlaneGeometry(2 * MG.RW, 2.6), fm); f.position.copy(q); f.userData.keep = true; scene.add(f); TH.mgFoam.push([MG.SPRING - 1.5, mgRiver(MG.SPRING)]); }   // (the spring, out of the grotto)
    // the grotto's arch in the hall's front edge, over the spring
    { const s = MG.SPRING - .6, rx = mgRiver(s); box(s, rx, MG.HALL[2] - 3.4, 2 * MG.RW + 3, 3.4, 1.2, stoneD); box(s, rx - MG.RW - .9, MG.WAT[3][1] - 2.5, 1.6, MG.HALL[2] - MG.WAT[3][1] + 2.5, 1.4, stoneD); box(s, rx + MG.RW + .9, MG.WAT[3][1] - 2.5, 1.6, MG.HALL[2] - MG.WAT[3][1] + 2.5, 1.4, stoneD); } }
  // --- along each bank: a low wall at the river's edge (but where a bridge leaves), lamps on it now and then
  for (const sd of [-1, 1]) { const side = sd < 0 ? 'L' : 'R';
    for (let s = -76; s < MG.SPRING - 1; s += 2) { if (MG.BR.some(([bs]) => Math.abs(s + 1 - bs) < 3.2) || MG.BANK[side].some(([s0]) => s0 > -999 && s + 2 > s0 - 1.4 && s < s0 + 1.4)) continue;
      const x = mgRiver(s + 1) + sd * (MG.RW + 1.5), y = mgBank(side, s + 1); box(s + 1, x, y, .6, 1.1, 2.04, stone); solid(s, s + 2, x - .35, x + .35, y + 1.1, y - 2); if (Math.round(s) % 10 === 0) lamp(s + 1, x, y + 1.6, 2.6); } }
  // --- the bridges: an arch of stone over the river, solid parapets, a lamp at each end; a span to walk on
  for (const [bs, dk] of MG.BR) { const rx = mgRiver(bs), n = 16, hwB = 2;
    for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, xa = lerp(-MG_BW, MG_BW, t0), xb = lerp(-MG_BW, MG_BW, t1), xm = (xa + xb) / 2, y = dk + mgArch(xm);
      box(bs, rx + xm, y - .6, xb - xa + .05, .6, 2 * hwB, stone); box(bs, rx + xm, y - 2.2, xb - xa + .05, 1.6, 2 * hwB - .4, stoneD);
      for (const sd of [-1, 1]) { box(bs + sd * (hwB + .2), rx + xm, y, xb - xa + .05, 1, .4, stone); solid(bs + sd * (hwB + .05) - .25, bs + sd * (hwB + .05) + .25, rx + xa, rx + xb, y + 1, y - 2); } }
    for (const ex of [-1, 1]) for (const sd of [-1, 1]) lamp(bs + sd * (hwB + .3), rx + ex * (MG_BW + .2), dk + 1.8, 2.8);
    (L.spans = L.spans || []).push({ s0: bs, x0: rx + MG_BW + .2, s1: bs, x1: rx - MG_BW - .2, L: 2 * MG_BW + .4, hw: hwB - .05, ia: 'the right bank', ib: 'the left bank', yAt: u => dk + mgArch(lerp(MG_BW + .2, -MG_BW - .2, u)) }); }
  // --- the stairs up the walls: steps of stone, a balustrade on the river side, a lamp every 6 m
  for (const [side, s0, s1, y0, y1] of MG.ST) { const sd = side === 'L' ? -1 : 1, n = Math.round((y1 - y0) / .4);
    for (let i = 0; i < n; i++) { const s = lerp(s0, s1, (i + .5) / n), y = lerp(y0, y1, (i + 1) / n), xc = sd * (mgHW(s) - .8 - MG.STW / 2), xo = sd * (mgHW(s) - .8 - MG.STW - .3);
      box(s, xc, y - .5, MG.STW, .5, (s1 - s0) / n + .04, stone); const lo = Math.min(y, mgBank(side, s)); box(s, xc, lo - 4, MG.STW, y - .5 - (lo - 4), (s1 - s0) / n + .04, stoneD);
      box(s, xo, Math.max(y, mgBank(side, s)) - .4, .5, 1.5, (s1 - s0) / n + .04, stone); solid(s - (s1 - s0) / n / 2, s + (s1 - s0) / n / 2, xo - .3, xo + .3, Math.max(y, mgBank(side, s)) + 1.1, y - 2); }   /* (the whole length: the way on is at its foot) */
    for (let s = s0; s <= s1; s += 6) lamp(s, sd * (mgHW(s) - .8 - MG.STW - .3), lerp(y0, y1, (s - s0) / (s1 - s0)) + 1.7, 2.6); }
  // --- the cave homes: in the walls on both banks, every tier: an arched doorway at the bank (dark, not to walk into), rows of arched windows and
  //     balconies over it, two or three storeys up into the roof's gloom; the warm glow of a few of them
  { const doorG = new THREE.Shape(); doorG.moveTo(-1.25, 0); doorG.lineTo(-1.25, 2.75); doorG.absarc(0, 2.75, 1.25, PI, 0, true); doorG.lineTo(1.25, 0); doorG.lineTo(-1.25, 0); const DOOR = new THREE.ShapeGeometry(doorG, 6);
    const winS = new THREE.Shape(); winS.moveTo(-.6, 0); winS.lineTo(-.6, 1.4); winS.absarc(0, 1.4, .6, PI, 0, true); winS.lineTo(.6, 0); winS.lineTo(-.6, 0); const WIN = new THREE.ShapeGeometry(winS, 5);
    const put = (geo, m, s, x, y, sd) => { const q = tw(s, x, y), o = new THREE.Mesh(geo, m); o.position.copy(q); o.rotation.y = sd > 0 ? PI / 2 : -PI / 2; scene.add(o); return o; };   // (facing the river)
    for (const sd of [-1, 1]) { const side = sd < 0 ? 'L' : 'R';
      for (let s = -72; s < MG.HALL[0] - 2; s += rand(7, 9)) { if (MG.ST.some(([sdd, a, b]) => sdd === side && s > a - 3 && s < b + 3)) continue; const y = mgBank(side, s), wx = sd * (mgHW(s) + .1);
        box(s, wx, y, .6, 18, 6.6, stoneD); put(DOOR, Math.random() < .55 ? warm : dark, s, wx - sd * .32, y, sd);   // (a house's front in the rock, its door)
        for (let fl = 1; fl <= (Math.random() < .5 ? 3 : 2); fl++) for (const o of [-1.7, 1.7]) { const lit = Math.random() < .45 - fl * .1; put(WIN, lit ? warm : dark, s + o, wx - sd * .32, y + fl * 5, sd); if (lit && Math.random() < .3) lamp(s + o, wx - sd * .9, y + fl * 5 + .8, 2.2); }
        if (Math.random() < .5) { const fl = 1 + (Math.random() * 2 | 0); box(s, wx - sd * 1, y + fl * 5 - .3, 1.6, .3, 3.4, stone); box(s, wx - sd * 1.75, y + fl * 5, .12, .9, 3.4, stone); }   // (a balcony)
        if (Math.random() < .4) lamp(s + 2, wx - sd * .9, y + 3.2, 2.4); } } }
  // --- stone beeches: six against the walls on the banks, reaching up into the roof's gloom, lamps hung from their boughs
  { const bark = stoneD, leaf = lam(0xe8b04a, { emissive: 0x5a3a08 });
    for (const [s, sd] of [[-60, -1], [-22, 1], [-2, -1], [26, -1], [38, 1], [-44, 1]]) { const side = sd < 0 ? 'L' : 'R', x = sd * (mgHW(s) - 3), y = mgBank(side, s), H = Math.min(45, Math.max(25, tierY(s) + 40 - y - 6));
      if (mgStair(s, x) || [MG.P1, MG.P2].some(p => Math.hypot(s - p[0], x - p[1]) < p[3] + 3)) continue; belBeech(s, x, y, H, { bark, gold, leaf, r: 1.3, reach: 8, rise: 4, lamp: 0xffc870 }); solid(s - 1.6, s + 1.6, x - 1.6, x + 1.6, y + H, y - 2); } }
  // --- Thingol's hall: a dais of three steps, the throne in pale stone and gold, a great beech either side, the carved wall behind with one tall arch onto the far cave
  { const [ts, tx] = MG.THRONE, y0 = MG.HALL[2], pale = surf(TX.marble, { sky, color: 0xf0e8d8, rough: .6, bump: 1, env: .2 }), Hw = MG.HALL[1];
    for (let k = 0; k < 3; k++) box(ts - 1 + k * .2, tx, y0 + k * .35, 10 - k * 1.6, .35, 7 - k * 1.4, stone); solid(ts - 4.5, ts + 2.5, tx - 5, tx + 5, y0 + 1.05, y0 - 2);
    box(ts + .4, tx, y0 + 1.05, 2.6, 1.2, 2, pale); box(ts + 1.3, tx, y0 + 1.05, 2.8, 4.6, .5, pale); for (const sd of [-1, 1]) box(ts + .4, tx + sd * 1.35, y0 + 1.05, .35, 2, 2, gold); box(ts + 1.3, tx, y0 + 5.6, 1, .9, .5, gold);
    for (const sd of [-1, 1]) { belBeech(ts - 2, tx + sd * 9, y0, 30, { bark: stoneD, gold, leaf: lam(0xe8ecff, { emissive: 0x3a4050 }), r: 1.5, reach: 8, rise: 4, lamp: 0xe8f0ff }); solid(ts - 3.8, ts - .2, tx + sd * 9 - 1.8, tx + sd * 9 + 1.8, y0 + 30, y0 - 2); }
    // the wall behind, across the cavern, with its tall arch
    for (const sd of [-1, 1]) { box(Hw - .4, sd * 17, y0, 28, 26, 1.4, stoneD); }   // (either side of the arch)
    box(Hw - .4, 0, y0 + 12, 6, 14, 1.4, stoneD); { const sh = new THREE.Shape(); sh.moveTo(-3, 0); sh.lineTo(3, 0); sh.lineTo(3, 9); sh.absarc(0, 9, 3, 0, PI, false); sh.lineTo(-3, 0); sh.holes.push(new THREE.Path().moveTo(-2.4, 0).lineTo(-2.4, 9).absarc(0, 9, 2.4, PI, 0, true).lineTo(2.4, 0)); const g = new THREE.ExtrudeGeometry(sh, { depth: 1.6, bevelEnabled: false }); g.translate(0, 0, -.8); const m = new THREE.Mesh(g, stone); tw(Hw - .4, 0, y0, m.position); m.rotation.y = PI; scene.add(m); }
    solid(Hw - 1.2, Hw + .4, -31, 31, y0 + 26, y0 - 2);   // (the wall: the arch is to look through, not to walk)
    lamp(ts - 4, tx - 4, y0 + 2.4, 3); lamp(ts - 4, tx + 4, y0 + 2.4, 3); { const gl = glowSprite(0xffe0a0, 22, .35); tw(ts - 3, tx, y0 + 6, gl.position); scene.add(gl); } }
  // --- the far cave, through the arch: not walkable, only seen: a dim blue cavern going on, a few little bridges, clusters of tiny lit windows, fading into fog
  { const y0 = MG.HALL[2] - 12, farM = lam(0x2a323c, { emissive: 0x0a0e14 }), winF = lam(0xffd080, { emissive: 0xffa040 });
    box(120, 0, y0 - 1, 60, 1, 92, farM); for (const sd of [-1, 1]) box(120, sd * 32, y0, 2, 70, 92, farM);
    for (const [s, y] of [[96, y0 + 8], [122, y0 + 14], [150, y0 + 20]]) { box(s, 0, y, 26, .8, 3, farM); lamp(s - 1.6, -12, y + 1.2, 2.4); lamp(s - 1.6, 12, y + 1.2, 2.4); }
    const wins = []; for (let k = 0; k < 160; k++) { const sd = Math.random() < .5 ? -1 : 1, s = rand(80, 165), y = y0 + rand(2, 40), q = tw(s, sd * 30.9, y); wins.push([q.x, q.y, q.z, .4, .55, .4, 0]); } instanced(GEO_BOX, winF, wins); }
  bakeScenery(scene.children.slice(first));
}
// what moves: the river's water running, foam at the foot of each fall; falling into the river puts you back on the bank
function updateMenegrothIn(dt, TH) {
  if (TH.flow) TH.flow.offset.y -= dt * .25;
  for (const [s, x] of TH.mgFoam || []) if (Math.random() < dt * 10) { const p = tw(s + rand(-1, 1), x + rand(-MG.RW, MG.RW), mgWater(s) + .1); fx.spawn(p.x, p.y, p.z, rand(-1, 1), rand(1, 2.4), rand(-1, 1), rand(.6, 1.1), .3, .1, [.9, .96, 1], [.75, .9, .95], 6, .3); }
  if (state === 'play' && Math.abs(P.x - mgRiver(P.s)) < MG.RW && P.s < MG.HALL[0] && P.y < mgWater(P.s) + .2) die('fall');
}
