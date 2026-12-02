'use strict';
// =====================================================================
//  MENEGROTH, THE THOUSAND CAVES (inside; see menInLayout), as in Stefan's painting (concept/menegroth-caves.png): a great cavern with the Esgalduin
//  running down its middle in cascades, cave homes in its walls on both banks. You zig-zag up it: over a bridge to the left bank and up its stair,
//  over a bridge to the right bank and up, over a bridge to the left and up, to Thingol's hall across the top, the river springing from under it.
//  Built in two briefs: the climb and its fights (brief 1), then its dressing (brief 2, from mgTextures on). The level outside stays on DM-LostFaith.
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
// --- the looks of Menegroth (brief 2, the dressing): elven-gothic carving in warm limestone, the cave homes glowing amber in the rock, lanterns everywhere,
//     the stone beeches with gold leaves, ferns and moss and ivy, the Esgalduin foaming down its falls, warm against the cave's cool blue
// a pointed arch's outline, w its half width, h its height (apex), as points from its left foot round to its right foot
function mgArchPts(w, h, n = 8) { const sp = Math.max(0, h - 1.732 * w), pts = [[-w, 0], [-w, sp]]; for (let k = 1; k <= n; k++) { const a = Math.PI - k / n * Math.PI / 3; pts.push([w + Math.cos(a) * 2 * w, sp + Math.sin(a) * 2 * w]); } for (let k = 1; k <= n; k++) { const a = Math.PI / 3 - k / n * Math.PI / 3; pts.push([-w + Math.cos(a) * 2 * w, sp + Math.sin(a) * 2 * w]); } pts.push([w, 0]); return pts; }
const mgShape = pts => { const s = new THREE.Shape(); s.moveTo(...pts[0]); for (const p of pts.slice(1)) s.lineTo(...p); return s; };
// the arch's filling (its picture laid across it, foot to apex) and a moulded frame round it, t wide, d deep; both facing +z, their feet at 0
function mgArchFill(w, h) { const g = new THREE.ShapeGeometry(mgShape(mgArchPts(w, h))), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w) / (2 * w), p.getY(i) / h); return g; }
function mgArchRing(w, h, t, d) { const o = mgShape(mgArchPts(w + t, h + t * 1.8)); o.holes.push(new THREE.Path(mgArchPts(w, h).reverse().map(p => new THREE.Vector2(...p)))); return new THREE.ExtrudeGeometry(o, { depth: d, bevelEnabled: false, curveSegments: 4 }); }
function mgTextures() {
  if (TX.mgGlow) return; ngTextures();   // (Nargothrond's carved doors, windows and foam are used here too)
  TX.mgGlow = hdTex(64, 128, g => { const gr = g.createRadialGradient(32, 112, 4, 32, 96, 90); gr.addColorStop(0, '#fff0c0'); gr.addColorStop(.35, '#ffb060'); gr.addColorStop(1, '#5a2a08'); g.fillStyle = gr; g.fillRect(0, 0, 64, 128); });   // (a doorway's light, deeper inside)
  TX.mgIvy = mkTex(32, 128, g => { g.clearRect(0, 0, 32, 128); for (let n = 0; n < 7; n++) { let x = 2 + n * 4.3 + Math.random() * 2; for (let y = 0; y < 128; y += 3) { x += (Math.random() - .5) * 1.4; g.fillStyle = ['#3e6a2a', '#5a8a3a', '#7aa84a', '#2e5420'][Math.random() * 4 | 0]; g.beginPath(); g.ellipse(x, y, 1.6 + Math.random() * 1.6, 1.2 + Math.random(), Math.random() * 3, 0, 7); g.fill(); if (y > 90 && Math.random() < .25) break; } } });
}
// halos of light, many in one draw: soft glows facing the camera, [s, x, y, size, colour, strength]; positions kept from the level's middle (see recentreLevel)
function mgGlows(list, c) {
  const n = list.length, base = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = base.index; g.setAttribute('position', base.attributes.position); g.setAttribute('uv', base.attributes.uv);
  const pos = new Float32Array(n * 3), sz = new Float32Array(n), col = new Float32Array(n * 4), C3 = new THREE.Color();
  list.forEach(([s, x, y, size, color, a], i) => { const q = tw(s, x, y).sub(c); pos.set([q.x, q.y, q.z], i * 3); sz[i] = size; C3.set(color); col.set([C3.r, C3.g, C3.b, a], i * 4); });
  g.setAttribute('iPos', new THREE.InstancedBufferAttribute(pos, 3)); g.setAttribute('iSize', new THREE.InstancedBufferAttribute(sz, 1)); g.setAttribute('iCol', new THREE.InstancedBufferAttribute(col, 4)); g.instanceCount = n;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { map: { value: TX.glow } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute vec3 iPos; attribute float iSize; attribute vec4 iCol; varying vec2 vUv; varying vec4 vC; void main() { vUv = uv; vC = iCol; vec4 mv = modelViewMatrix * vec4(iPos, 1.0); mv.xy += position.xy * iSize; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform sampler2D map; varying vec2 vUv; varying vec4 vC; void main() { vec4 t = texture2D(map, vUv); gl_FragColor = vec4(vC.rgb * t.rgb * t.a * vC.a, 1.0); }' }));
  m.position.copy(c); m.frustumCulled = false; m.renderOrder = 5; m.userData.keep = true; m.userData.home = [c.x, c.z]; scene.add(m); return m;
}
function buildMenegrothIn(L, TH) {
  const Y = L.layout, T_ = L.terrain, first = scene.children.length, B = Y.blocks, PI = Math.PI, sky = TH.env, c0 = tw(0, 0, 0);
  mgTextures();
  // the stone in three tones (lit trim, the main stone, the shade), the cave's rock, the beeches' bark; the lamps' light; the doorways' glow, dimmer up the storeys
  const ST = (col, o = {}) => surf(TX.hdStone || TX.marble, { sky, color: col, rough: .85, bump: 1.4, env: .05, tri: 2.6, ...o });
  const stoneL = ST(0xe8d49a), stone = ST(0xc8b07a), stoneS = ST(0x9a7448), bark = surf(TX.hdRock || TX.rock, { sky, color: 0x9a6a40, rough: .9, bump: 3, env: 0, tri: 3 });
  const rock = surf(TX.hdRock || TX.rock, { sky, color: 0xffffff, rough: .95, bump: 3, env: 0, tri: 6, side: THREE.DoubleSide, vc: true });
  const dark = lam(0x1c140c), wood = lam(0x7e5630, { emissive: 0x1a0e04 }), lampM = lam(0xfff0c0, { emissive: 0xffc870 }), gold = lam(0xe8b840, { emissive: 0x3a2604 }), iron = lam(0x3a3028, { emissive: 0x0a0804 });
  const glowAt = k => ps1(new THREE.MeshLambertMaterial({ color: 0x3a2008, emissive: 0xffffff, emissiveMap: TX.mgGlow, emissiveIntensity: [1, .7, .45, .3][k] }));
  const glowD = [0, 1, 2, 3].map(glowAt);
  const GL = [], glow = (s, x, y, size = 3.2, col = 0xffc870, a = .8) => GL.push([s, x, y, size, col, a]) - 1;   // (halos: see mgGlows)
  // repeated pieces, instanced: IB(geometry, material, shadow?) gathers [s, x, y, sx, sy, sz, turn] and draws them all at once at the end
  const IBS = [], IB = (geo, mat, shadow = false) => { const b = { geo, mat, shadow, list: [] }; IBS.push(b); return (s, x, y, sx = 1, sy = sx, sz = sx, r = 0) => { const q = tw(s, x, y); b.list.push([q.x, q.y, q.z, sx, sy, sz, r]); }; };
  const face = sd => sd > 0 ? PI / 2 : -PI / 2;   // (a thing on the cave's wall turned to face the river)
  const GV = [], FL = [], ELF = [], MR = [];   // (ivy [s, x, top, length, turn]; glowing flowers [s, x, y, colour]; elves [s, x, y, turn, robe colour, hooded]; moss along the rails (nkMossStrip))
  const box = (s, x, y, w, h, d, m = stone, a = 0) => { const q = tw(s, x, y), b = part(nkRBox(w, h, d), m, scene, q.x, q.y + h / 2, q.z); b.rotation.y = a; return b; };   /* (its edges rounded off) */   // (w across x, d along s, its foot at y)
  const solid = (s0, s1, x0, x1, top, bot) => B.push([Math.min(s0, s1), Math.max(s0, s1), Math.min(x0, x1), Math.max(x0, x1), top, 'wall', bot]);
  const tierY = s => 10 * (ngSS(-29, -17, s) + ngSS(14, 26, s) + ngSS(35, 47, s));   // (the banks' height, smoothed: the roof rises with it)
  const roofY = (s, x) => tierY(s) + 16 + 26 * Math.sqrt(Math.max(0, 1 - (x / (mgHW(s) + 2)) ** 2));
  const inPlaza = (s, x, m = 2) => [MG.P1, MG.P2, MG.P3].some(p => Math.hypot(s - p[0], x - p[1]) < p[3] + m);
  // the pieces: balustrades (a plinth, little columns, a rail), lamp posts, lanterns, the homes' arches, the elves
  const BAL = new THREE.CylinderGeometry(.08, .1, 1, 6).translate(0, .5, 0), baluster = IB(BAL, stone), rail = IB(nkRBox(1, 1, 1), stoneL, true), plinth = IB(nkRBox(1, 1, 1), stoneS), moss = IB(GEO_BOX, lam(0x4a6430, { emissive: 0x0a1004 }));
  const post = IB(new THREE.CylinderGeometry(.07, .1, 1, 6).translate(0, .5, 0), iron), lantern = IB(new THREE.CylinderGeometry(.2, .16, .46, 6), lampM), lcap = IB(new THREE.ConeGeometry(.26, .28, 6), iron);
  const lampPost = (s, x, y, h = 2.4) => { post(s, x, y, 1, h, 1); lantern(s, x, y + h + .25); lcap(s, x, y + h + .62); glow(s, x, y + h + .25, 2.4, 0xffc870, .75); glow(s, x, y + h + .25, 5.5, 0xc78536, .12); };
  const wallLamp = (s, x, y, sd) => { post(s, x - sd * .25, y, 1, .5, 1); lantern(s, x - sd * .5, y + .2); lcap(s, x - sd * .5, y + .58); glow(s, x - sd * .5, y + .2, 2.6, 0xffc870, .85); };
  // a run of balustrade from (s0, x0) to (s1, x1) at height y (a plinth, columns every .45 m, a rail, now and then moss on the rail)
  const balRun = (s0, x0, s1, x1, y, h = 1.1) => { const l = Math.hypot(s1 - s0, x1 - x0), n = Math.max(1, Math.round(l / .45)), alongS = Math.abs(s1 - s0) >= Math.abs(x1 - x0), sm = (s0 + s1) / 2, xm = (x0 + x1) / 2;
    plinth(sm, xm, y + .12, alongS ? .5 : l, .24, alongS ? l : .5); rail(sm, xm, y + h - .1, alongS ? .44 : l + .02, .18, alongS ? l + .02 : .44);
    for (let k = 0; k < n; k++) { const u = (k + .5) / n; baluster(lerp(s0, s1, u), lerp(x0, x1, u), y + .24, 1, h - .42, 1); }
    if (Math.random() < .3) MR.push({ w: .46, pts: [0, .25, .5, .75, 1].map(u => tw(lerp(s0, s1, u), lerp(x0, x1, u), y + h).toArray()) }); };   // (moss draped on the rail here and there)
  // --- the ground: the banks' warm stone and paving, the walls' rock warm brown low down near the homes' lamps, going cool blue-grey up into the dark
  groundMesh(T_, TX.mgFlags || (TX.mgFlags = nkFlagTex('#c6bca6', '#9e927a', '#524634')), (k, sl, y) => { if (k === 'w') return [.3, .34, .36]; if (k === 'p') return [1.12, 1, .8]; if (k === 's') return [1.05, .95, .76]; if (k === 'g') return [.96, .86, .66];
    const t = clamp((y - 6) / 34, 0, 1); return [lerp(.92, .52, t), lerp(.76, .6, t), lerp(.6, .7, t)]; }, 4, t => slopeGround(t, TX.hdRock || TX.rock, 1 / 8));
  // --- the roof: a rough vault over the whole cavern, rising with the tiers; warm over the lamps low down, cool blue-grey up in the dark; stone icicles
  { const n1 = 28, n2 = 90, pos = [], col = [], idx = [];
    for (let j = 0; j <= n2; j++) for (let i = 0; i <= n1; i++) { const s = -80 + j / n2 * (MG.HALL[1] + 82), th = i / n1 * PI, r = mgHW(s) + 2, w = 1 + .12 * Math.sin(th) * Math.sin(th * 5 + s * .2) + .07 * Math.sin(th) * Math.sin(s * .37 + th * 11), hy = 16 + Math.sin(th) * 26 * w, q = tw(s, Math.cos(th) * r * w, tierY(s) + hy); pos.push(q.x, q.y, q.z);
      const t = clamp((hy - 14) / 26, 0, 1), v = .9 + Math.random() * .2; col.push(lerp(.56, .3, t) * v, lerp(.46, .36, t) * v, lerp(.38, .42, t) * v); if (i < n1 && j < n2) { const a = j * (n1 + 1) + i; idx.push(a, a + n1 + 1, a + 1, a + 1, a + n1 + 1, a + n1 + 2); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, rock); m.userData.noCast = true; scene.add(m);
    const sta = IB(new THREE.ConeGeometry(1, 1, 6), lam(0x3a322a)); for (let k = 0; k < 90; k++) { const s = rand(-74, 70), x = rand(-22, 22), h = rand(2, 7); sta(s, x, roofY(s, x) - 1 - h / 2, rand(.5, 1.1), -h, rand(.5, 1.1), rand(0, 3)); } }
  // --- the Esgalduin: clear blue water running in each reach, white falls where it steps down, rocks with foam round them, the spring out of its carved arch
  { const t = TX.sea.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 20); TH.flow = t;
    const ft = (TX.ngFall || TX.falls).clone(); ft.needsUpdate = true; ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(1, 2); TH.mgFall = ft;
    const wm = new THREE.MeshPhongMaterial({ map: t, color: 0x6aa8c8, emissive: 0x123a4c, specular: 0xffffff, shininess: 80, transparent: true, opacity: .88, side: THREE.DoubleSide }), fm = new THREE.MeshBasicMaterial({ map: ft, color: 0xc8e4f0, transparent: true, opacity: .9, side: THREE.DoubleSide, depthWrite: false });
    const reaches = MG.WAT.map(([s0, h], i) => [Math.max(s0, -78), i + 1 < MG.WAT.length ? MG.WAT[i + 1][0] : MG.SPRING, h]);
    for (const [s0, s1, h] of reaches) { const n = Math.ceil((s1 - s0) / 2), pos = [], uv = [], idx = [];   // (a strip following the river's bends)
      for (let k = 0; k <= n; k++) { const s = lerp(s0, s1, k / n), rx = mgRiver(s); for (const sd of [-1, 1]) { const q = tw(s, rx + sd * (MG.RW + .6), h); pos.push(q.x, q.y, q.z); uv.push(sd < 0 ? 0 : 1, s / 8); } if (k < n) { const a = k * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, wm); m.userData.keep = true; scene.add(m); }
    const foam = IB(new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), ps1(new THREE.MeshBasicMaterial({ map: TX.ngFoam, color: 0xdff0f4, transparent: true, opacity: .85, depthWrite: false }))), rk = IB(new THREE.DodecahedronGeometry(1, 0), stoneS, true);
    TH.mgFoam = []; for (let i = 1; i < MG.WAT.length; i++) { const [s0, h] = MG.WAT[i], lo = MG.WAT[i - 1][1], rx = mgRiver(s0), q = tw(s0, rx, (h + lo) / 2), f = new THREE.Mesh(new THREE.PlaneGeometry(2 * MG.RW + 1, h - lo + .3), fm); f.position.copy(q); f.userData.keep = true; scene.add(f);
      TH.mgFoam.push([s0 - 1.2, rx]); for (let k = 0; k < 14; k++) foam(s0 - rand(.5, 3.5), rx + rand(-MG.RW, MG.RW), lo + .05, rand(.8, 1.6), 1, rand(.8, 1.6), rand(0, 3)); glow(s0 - 1, rx, lo + .8, 9, 0x8ad0f0, .35); }
    for (const [s0, s1, h] of reaches) for (let k = 0, n = Math.round((s1 - s0) / 6); k < n; k++) { const s = rand(s0 + 2, s1 - 3), x = mgRiver(s) + rand(-MG.RW + 1, MG.RW - 1), r = rand(.5, 1.1); rk(s, x, h - r * .4, r, r * .7, r, rand(0, 3)); for (let f = 0; f < 3; f++) foam(s + rand(-.6, .6), x + rand(-.6, .6), h + .04, r * rand(.8, 1.3), 1, r * rand(.8, 1.3), rand(0, 3)); }
    // the spring: out of a carved pointed arch in the front of Thingol's hall, a little fall, foam, mist
    { const s = MG.SPRING - .7, rx = mgRiver(s), y0 = MG.WAT[3][1] - 2.5, hh = MG.HALL[2] - y0, f = new THREE.Mesh(new THREE.PlaneGeometry(2 * MG.RW - 1, 2.6), fm); tw(MG.SPRING, rx, MG.WAT[3][1] + 1.2, f.position); f.userData.keep = true; scene.add(f); TH.mgFoam.push([MG.SPRING - 1.5, rx]);
      for (const sd of [-1, 1]) box(s, rx + sd * (MG.RW + .9), y0, 1.6, hh, 1.4, stoneS);
      const fr = new THREE.Mesh(mgArchRing(MG.RW + .2, hh - 1.4, .55, .7), stoneL); tw(s - .2, rx, y0, fr.position); fr.rotation.y = PI; scene.add(fr); box(s, rx, MG.HALL[2] - 1, 2 * MG.RW + 3.6, 1, 1.5, stone);   /* (its frame, a band over it) */
      glow(s - 1, rx, MG.WAT[3][1] + 1, 8, 0x8ad0f0, .4); } }
  // --- along each bank: a balustrade at the river's edge (pierced with little columns, but where a bridge leaves), a lamp post every 6 m, ferns at its foot
  const fern = IB(mergeGeos([new THREE.PlaneGeometry(1.6, 1.1).translate(0, .5, 0).toNonIndexed(), new THREE.PlaneGeometry(1.6, 1.1).translate(0, .5, 0).rotateY(PI / 2).toNonIndexed()]), ps1(new THREE.MeshLambertMaterial({ map: TX.rrFern, color: 0x9ab870, emissive: 0x0e1606, alphaTest: .4, side: THREE.DoubleSide })));
  for (const sd of [-1, 1]) { const side = sd < 0 ? 'L' : 'R';
    for (let s = -76; s < MG.SPRING - 1; s += 2) { if (MG.BR.some(([bs]) => Math.abs(s + 1 - bs) < 3.2) || MG.BANK[side].some(([s0]) => s0 > -999 && s + 2 > s0 - 1.4 && s < s0 + 1.4)) continue;
      const x = mgRiver(s + 1) + sd * (MG.RW + 1.5), y = mgBank(side, s + 1); balRun(s, x, s + 2, x, y); solid(s, s + 2, x - .35, x + .35, y + 1.1, y - 2);
      if (Math.round(s) % 6 === 0) lampPost(s + 1, x, y + 1.1, 1.3); if (Math.random() < .45) fern(s + rand(0, 2), x + sd * .7, y, rand(.6, 1), rand(.6, 1), rand(.6, 1), rand(0, 3)); } }
  // --- the bridges: one pointed arch each over the river, a carved band under the deck, balustrades with moss, a lamp on a post at each end; ivy off their sides;
  //     the water's cool glow under them. A span to walk on
  for (const [bs, dk] of MG.BR) { const rx = mgRiver(bs), n = 16, hwB = 2, lo = mgWater(bs) - 2.5;
    { const w = MG_BW + .4, h = dk - lo, sh = mgShape([[-w, 0], ...mgArchPts(MG.RW + .3, h - .9), [w, 0], [w, h], [-w, h]]);   /* (its outline, the arch's opening cut up into it from below) */
      const g = new THREE.ExtrudeGeometry(sh, { depth: 2 * hwB - .2, bevelEnabled: false }); const m = new THREE.Mesh(g, stone); tw(bs - hwB + .1, rx, lo, m.position); scene.add(m); }   // (the arch under the deck)
    for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, xa = lerp(-MG_BW, MG_BW, t0), xb = lerp(-MG_BW, MG_BW, t1), xm = (xa + xb) / 2, y = dk + mgArch(xm);
      box(bs, rx + xm, y - .6, xb - xa + .05, .6, 2 * hwB, stone);
      for (const sd of [-1, 1]) { box(bs + sd * (hwB + .05), rx + xm, y - 1, xb - xa + .05, .45, .4, stoneL); balRun(bs + sd * (hwB + .2), rx + xa, bs + sd * (hwB + .2), rx + xb, y, 1); solid(bs + sd * (hwB + .05) - .25, bs + sd * (hwB + .05) + .25, rx + xa, rx + xb, y + 1, y - 2); } }   /* (the carved band, the balustrade) */
    for (const ex of [-1, 1]) for (const sd of [-1, 1]) lampPost(bs + sd * (hwB + .3), rx + ex * (MG_BW + .2), dk, 2.2);
    for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) GV.push([bs + sd * (hwB + .45), rx + rand(-MG_BW + 1, MG_BW - 1), dk - .9, rand(1.5, 3.5), sd > 0 ? 0 : PI]);   // (ivy off the sides)
    glow(bs, rx, dk - 2.6, 9, 0x6ab8e0, .45);
    (L.spans = L.spans || []).push({ s0: bs, x0: rx + MG_BW + .2, s1: bs, x1: rx - MG_BW - .2, L: 2 * MG_BW + .4, hw: hwB - .05, ia: 'the right bank', ib: 'the left bank', yAt: u => dk + mgArch(lerp(MG_BW + .2, -MG_BW - .2, u)) }); }
  // --- the stairs up the walls: steps of stone, a balustrade on the river side, a lamp post every 6 m, ferns in their corners
  for (const [side, s0, s1, y0, y1] of MG.ST) { const sd = side === 'L' ? -1 : 1, n = Math.round((y1 - y0) / .4), d = (s1 - s0) / n;
    for (let i = 0; i < n; i++) { const s = lerp(s0, s1, (i + .5) / n), y = lerp(y0, y1, (i + 1) / n), xc = sd * (mgHW(s) - .8 - MG.STW / 2), xo = sd * (mgHW(s) - .8 - MG.STW - .3), yb = Math.max(y, mgBank(side, s));
      box(s, xc, y - .5, MG.STW, .5, d + .04, stone); const lo = Math.min(y, mgBank(side, s)); box(s, xc, lo - 4, MG.STW, y - .5 - (lo - 4), d + .04, stoneS);
      box(s, xo, yb - .4, .5, .4, d + .04, stoneS); balRun(s - d / 2, xo, s + d / 2, xo, yb - .05, 1.15); solid(s - d / 2, s + d / 2, xo - .3, xo + .3, yb + 1.1, y - 2); }   /* (the whole length: the way on is at its foot) */
    for (let s = s0; s <= s1; s += 6) lampPost(s, sd * (mgHW(s) - .8 - MG.STW - .3), Math.max(lerp(y0, y1, (s - s0) / (s1 - s0)), mgBank(side, s)) + 1.1, 1.2);
    for (const [s, y] of [[s0 - 1, y0], [s1 + 1, y1]]) for (let k = 0; k < 3; k++) fern(s + rand(-.8, .8), sd * (mgHW(s) - .9 - rand(0, .6)), mgBank(side, s), rand(.7, 1.1), rand(.7, 1.1), rand(.7, 1.1), rand(0, 3)); }
  // --- the cave homes, the heart of it: houses carved in the walls on both banks, every tier, two or three storeys up into the roof's gloom. Each door and window
  //     in a moulded pointed frame between slim paired columns, a leaf finial over it, warm light inside (deeper within, dimmer up the storeys); some doors
  //     half-open oak; balconies with balustrades, hanging ivy and pots of flowers; the odd curtain; lanterns by doors, benches and planters at their feet

  { const DF = mgArchFill(1.2, 3.9), DR = mgArchRing(1.2, 3.9, .26, .32), DR2 = mgArchRing(1.02, 3.66, .1, .22), WF = mgArchFill(.55, 2.2), WR = mgArchRing(.55, 2.2, .16, .24);
    const facG = (() => { const sh = new THREE.Shape(), w = 3.3, h = 16.2; sh.moveTo(-w, 0); sh.lineTo(w, 0); sh.lineTo(w, h); sh.quadraticCurveTo(w * .9, h + 2.4, 0, h + 3.4); sh.quadraticCurveTo(-w * .9, h + 2.4, -w, h); sh.lineTo(-w, 0);   /* (a house's front: its top rising to a point, every edge rounded) */
      const g = new THREE.ExtrudeGeometry(sh, { depth: .36, bevelEnabled: true, bevelThickness: .12, bevelSize: .12, bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, -.18); g.rotateY(-PI / 2); return g; })();
    const fac = IB(facG, stone, true), doorFill = [IB(DF, dark), ...glowD.map(m => IB(DF, m))], winFill = [IB(WF, dark), ...glowD.map(m => IB(WF, m))], frame = IB(DR, stoneL), frame2 = IB(DR2, stoneL), wframe = IB(WR, stoneL);
    const col = IB(new THREE.CylinderGeometry(.09, .11, 1, 8).translate(0, .5, 0), stoneL), capB = IB(GEO_BOX, stoneL), fin = IB(new THREE.OctahedronGeometry(1, 0), gold), leaf = IB(GEO_BOX, wood), curtain = IB(new THREE.PlaneGeometry(1, 1), lam(0x3a1810, { emissive: 0x1a0804 }));
    const slab = IB(GEO_BOX, stone, true), pot = IB(new THREE.CylinderGeometry(.22, .16, .34, 8), stoneS), bench = IB(GEO_BOX, stoneS);
    const robes = [0xf4f2ee, 0xa8c4e0, 0xb8b8c4, 0xe8eef8];
    for (const sd of [-1, 1]) { const side = sd < 0 ? 'L' : 'R', r = face(sd);
      for (let s = -72; s < MG.HALL[0] - 2; s += rand(7, 9)) { if (MG.ST.some(([sdd, a, b]) => sdd === side && s > a - 3 && s < b + 3)) continue; const y = mgBank(side, s), wx = sd * (mgHW(s) + .1), fx = wx - sd * .32, floors = Math.random() < .5 ? 3 : 2;
        fac(s, wx, y, 1, 1, 1, sd > 0 ? 0 : PI); box(s, wx - sd * .15, y + 16, .5, .4, 6.9, stoneL);   // (the house's front in the rock, pointed over its top storey, a carved band)
        const open = Math.random() < .35, lit = Math.random() < .8;
        doorFill[lit ? 1 : 0](s, fx, y, 1, 1, 1, r); frame(s, fx + sd * .02, y, 1, 1, 1, r); frame2(s, fx - sd * .02, y, 1, 1, 1, r);
        if (open) { const hx = fx - sd * .1, a = r + sd * .9; leaf(s - 1.05 * Math.cos(.9), hx - sd * .55 * Math.sin(.9), y + 1.6, .12, 3.2, 1.15, a); }   // (an oak door swung half open)
        for (const o of [-1.75, 1.75]) for (const k of [-.14, .14]) { col(s + o + k, fx - sd * .14, y, 1, 3.4, 1); } for (const o of [-1.75, 1.75]) { capB(s + o, fx - sd * .14, y + 3.5, .44, .2, .55); fin(s + o, fx - sd * .14, y + 3.9, .14, .3, .14); }
        fin(s, fx - sd * .1, y + 4.7, .2, .42, .14);   // (the leaf over the door)
        if (lit) glow(s, fx - sd * .6, y + 1.6, 4.5, 0xffb060, .55);
        for (let fl = 1; fl <= floors; fl++) for (const o of [-1.7, 1.7]) { const ly = y + fl * 5 - .4, on = Math.random() < .75 - fl * .15, lv = Math.min(3, fl);
          winFill[on ? lv + 1 : 0](s + o, fx, ly, 1, 1, 1, r); wframe(s + o, fx + sd * .02, ly, 1, 1, 1, r);
          if (on) { glow(s + o, fx - sd * .4, ly + 1, 2.4, 0xffb060, .45 - fl * .08); if (Math.random() < .25) curtain(s + o + .22 * (Math.random() < .5 ? -1 : 1), fx - sd * .04, ly + .9, .5, 1.6, 1, r); } }
        if (Math.random() < .6) { const fl = 1 + (Math.random() * (floors - 1) | 0), by = y + fl * 5 - .7, bx = wx - sd * 1.05;   // (a balcony, with its balustrade, ivy, flowers; an elf on it now and then)
          slab(s, bx, by - .15, 1.6, .3, 3.6); balRun(s - 1.7, wx - sd * 1.75, s + 1.7, wx - sd * 1.75, by, .9); for (let k = 0; k < 3; k++) GV.push([s + rand(-1.6, 1.6), wx - sd * 1.85, by - .1, rand(1.5, 4), r]);
          pot(s + 1.3, bx, by + .17); FL.push([s + 1.3, bx, by + .45, sd < 0 ? 0x8ab8ff : 0xff9ac8]); if (Math.random() < .45 && ELF.length < 40) ELF.push([s - .6, bx + sd * .1, by, r + PI, robes[ELF.length % 4], Math.random() < .5]); }
        if (Math.random() < .5) wallLamp(s + 2.4 * (Math.random() < .5 ? -1 : 1), fx, y + 2.6, sd);
        if (!inPlaza(s, wx - sd * 1.5, 3)) { if (Math.random() < .35) { bench(s + 2.6, wx - sd * .7, y + .22, .6, .1, 1.8); bench(s + 2.6, wx - sd * .7, y + .5, .7, .1, 1.9); }
          if (Math.random() < .5) { pot(s - 2.6, wx - sd * .6, y + .17, 1.5, 1, 1.5); fern(s - 2.6, wx - sd * .6, y + .3, .6, .6, .6, rand(0, 3)); for (let k = 0; k < 3; k++) FL.push([s - 2.6 + rand(-.4, .4), wx - sd * .6 + rand(-.3, .3), y + .45, sd < 0 ? (k % 2 ? 0x8ab8ff : 0xffffff) : (k % 2 ? 0xff9ac8 : 0xffe070)]); }
          if (Math.random() < .3 && ELF.length < 40) ELF.push([s + .6, wx - sd * 1.1, y, r + PI, robes[ELF.length % 4], Math.random() < .5]); } } }
    // the people of Doriath, standing still: a long robe, a hood or long hair, pale faces
    { const robe = new THREE.InstancedMesh(new THREE.ConeGeometry(.42, 1.75, 10).translate(0, .875, 0), lam(0xffffff), ELF.length), head = new THREE.InstancedMesh(new THREE.SphereGeometry(.15, 10, 8), lam(0xf0d8c0), ELF.length), hood = new THREE.InstancedMesh(new THREE.ConeGeometry(.2, .42, 10), lam(0xffffff), ELF.length), C3 = new THREE.Color(), Q = new THREE.Quaternion(), S3 = new V3();
      ELF.forEach(([s, x, y, a, rc, hd], i) => { const q = tw(s, x, y); Q.setFromAxisAngle(UPV, a); robe.setMatrixAt(i, _m4.compose(q, Q, S3.set(1, rand(.95, 1.08), 1))); head.setMatrixAt(i, _m4.compose(_a.copy(q).setY(q.y + 1.86), Q, S3.set(1, 1.1, 1)));
        hood.setMatrixAt(i, _m4.compose(_b.copy(q).setY(q.y + (hd ? 1.98 : 1.72)), Q, S3.set(hd ? 1 : 1.1, hd ? 1 : 1.4, hd ? 1 : .7))); C3.set(rc); robe.setColorAt(i, C3); hood.setColorAt(i, hd ? C3 : C3.set(0xe8d8a0)); });   /* (hooded, or long fair hair) */
      for (const m of [robe, head, hood]) { if (m.instanceColor) m.instanceColor.needsUpdate = true; m.frustumCulled = false; m.castShadow = true; scene.add(m); } } }
  // --- lanterns hung on long chains from the roof, in clusters at several heights over both banks and the river, swaying a little (see updateMenegrothIn)
  { const H = TH.mgHang = [], n = 16;
    for (let k = 0; k < n; k++) { const s = lerp(-70, 44, (k + rand(.1, .9)) / n), sd = k % 5 === 4 ? 0 : (k % 2 ? 1 : -1), x = sd ? sd * rand(11, mgHW(s) - 5) : mgRiver(s) + rand(-2, 2), by = sd ? mgBank(sd < 0 ? 'L' : 'R', s) : mgWater(s), m = 3 + (Math.random() * 2 | 0);
      for (let j = 0; j < m; j++) { const ls = s + rand(-2.2, 2.2), lx = x + rand(-2.2, 2.2), top = roofY(ls, lx) - 1.5, ly = by + rand(6.5, 15); if (top - ly < 2 || inPlaza(ls, lx, 1) && ly < by + 8) continue; H.push({ a: tw(ls, lx, top).sub(c0), L: top - ly, ph: rand(0, TAU), g: glow(ls, lx, ly, 2.2, 0xffc870, .7), g2: glow(ls, lx, ly, 5, 0xc78536, .1) }); } }
    const ch = new THREE.InstancedMesh(new THREE.CylinderGeometry(.025, .025, 1, 4), iron, H.length), lb = new THREE.InstancedMesh(new THREE.CylinderGeometry(.26, .2, .6, 6), lampM, H.length), lc = new THREE.InstancedMesh(new THREE.ConeGeometry(.33, .36, 6), iron, H.length);
    for (const m of [ch, lb, lc]) { m.position.copy(c0); m.frustumCulled = false; m.userData.home = [c0.x, c0.z]; scene.add(m); } TH.mgHangM = [ch, lb, lc]; }
  // --- stone beeches against the walls on the banks, reaching up into the roof's gloom: carved bark, gold leaves glowing (one in Thingol's silver), lamps from their boughs
  { const leafG = lam(0xe8b04a, { emissive: 0x7a5010 }), leafS = lam(0xeef2ff, { emissive: 0x5a6070 }), CG = new THREE.IcosahedronGeometry(1, 1), crownG = IB(CG, lam(0xe8b04a, { emissive: 0x6a4008 }), true), crownS = IB(CG, lam(0xe4ecff, { emissive: 0x4a5468 }), true);
    const crown = (s, x, y, rch, silver) => { for (let k = 0; k < 46; k++) { const a = rand(0, TAU), d = rch * Math.sqrt(Math.random()) * 1.15, r = rand(.9, 1.9); (silver ? crownS : crownG)(s + Math.cos(a) * d, x + Math.sin(a) * d, y + rand(-1.2, 2.4) - d * .18, r, r * .7, r, rand(0, 3)); } };   // (a canopy of soft leafy lumps over its boughs, as in the painting)
    for (const [s, sd] of [[-60, -1], [-22, 1], [-2, -1], [26, -1], [38, 1], [-44, 1]]) { const side = sd < 0 ? 'L' : 'R', x = sd * (mgHW(s) - 3), y = mgBank(side, s), H = Math.min(45, Math.max(25, tierY(s) + 40 - y - 6));
      if (mgStair(s, x) || [MG.P1, MG.P2].some(p => Math.hypot(s - p[0], x - p[1]) < p[3] + 3)) continue; belBeech(s, x, y, H, { bark, gold, leaf: s === -2 ? leafS : leafG, r: 1.3, reach: 8, rise: 4, boughs: 8, lamp: 0xffc870 }); solid(s - 1.6, s + 1.6, x - 1.6, x + 1.6, y + H, y - 2);
      crown(s, x, y + H + 4, 8, s === -2); glow(s, x, y + H + 3, 14, s === -2 ? 0xdce8ff : 0xffc860, .12); for (let k = 0; k < 4; k++) fern(s + rand(-2.5, 2.5), x + rand(-2.5, 2.5), y, rand(.8, 1.2), rand(.8, 1.2), rand(.8, 1.2), rand(0, 3)); } }
  // --- Thingol's hall: a dais of three steps up a green runner, the throne in pale stone and gold under a canopy of carved beech boughs, a great beech of
  //     silver leaves either side, the carved wall behind with one tall arch onto the far cave
  { const [ts, tx] = MG.THRONE, y0 = MG.HALL[2], pale = surf(TX.marble, { sky, color: 0xf4ecdc, rough: .55, bump: .8, env: .25 }), Hw = MG.HALL[1], runner = lam(0x0e3424, { emissive: 0 }), trim = lam(0x6a5020, { emissive: 0 });   /* (the runner BELIN.menegroth.runner's green, deepened for the hall's light) */
    for (let k = 0; k < 3; k++) box(ts - 1 + k * .2, tx, y0 + k * .35, 10 - k * 1.6, .35, 7 - k * 1.4, stoneL); solid(ts - 4.5, ts + 2.5, tx - 5, tx + 5, y0 + 1.05, y0 - 2);
    { const a = MG.SPRING + 1.5, b = ts - 4.4, q = tw((a + b) / 2, tx, y0 + .03), r = part(new THREE.PlaneGeometry(3, b - a), runner, scene, q.x, q.y, q.z); r.rotation.x = -PI / 2; for (const sd of [-1, 1]) { const e = part(new THREE.PlaneGeometry(.16, b - a), trim, scene, q.x - sd * 1.58, q.y + .005, q.z); e.rotation.x = -PI / 2; } for (let k = 0; k < 3; k++) box(ts - 4.1 + k * 1.1, tx, y0 + k * .35 + .35, 3, .02, 1.2, runner); }   // (the runner, up the steps)
    box(ts + .4, tx, y0 + 1.05, 2.6, 1.2, 2, pale); for (const sd of [-1, 1]) { box(ts + .4, tx + sd * 1.35, y0 + 1.05, .35, 2.1, 2, gold); box(ts + .4, tx + sd * 1.35, y0 + 3.15, .45, .3, .45, gold); }
    { const bk = new THREE.Mesh(new THREE.ShapeGeometry(mgShape(mgArchPts(1.4, 6.2))), pale); tw(ts + 1.4, tx, y0 + 1.05, bk.position); bk.rotation.y = PI; scene.add(bk); const bf = new THREE.Mesh(mgArchRing(1.4, 6.2, .22, .3), gold); tw(ts + 1.5, tx, y0 + 1.05, bf.position); bf.rotation.y = PI; scene.add(bf); box(ts + 1.55, tx, y0 + 1.05, 2.8, 6.4, .3, pale); }   // (its tall pointed back, gold-framed)
    // the canopy: boughs of carved stone rising behind the throne and arching over it, gold and silver leaves at their ends, lamps hung from them
    { const g = new THREE.Group(); tw(ts + 2, tx, y0, g.position); scene.add(g); const ends = [];
      for (let k = 0; k < 7; k++) { const a = (k / 6 - .5) * 2.2, e = [Math.sin(a) * 4.5, 10 + Math.cos(a) * 1.5, -2.6 + Math.abs(Math.sin(a)) * 1.5]; g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(0, 6, .3), new V3(Math.sin(a) * 1, 8.5, 0), new V3(Math.sin(a) * 2.6, 10, -1), new V3(...e)]), 16, .22 - Math.abs(a) * .03, 6), bark)); ends.push(e); }
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(.5, .7, 7, 10).translate(0, 3.5, .3), bark));
      for (const e of ends) for (let l = 0; l < 14; l++) { const lf = part(GEO.ico, l % 3 ? lam(0xeef2ff, { emissive: 0x5a6070 }) : gold, g, e[0] + rand(-1.4, 1.4), e[1] + rand(-.5, 1), e[2] + rand(-1.4, 1.4), rand(.25, .45), rand(.1, .16), rand(.35, .6)); lf.rotation.set(rand(-.5, .5), rand(0, TAU), rand(-.5, .5)); }
      for (const e of ends.filter((_, k) => k % 2)) { part(GEO.cyl, iron, g, e[0], e[1] - 1.2, e[2], .03, 2, .03); part(GEO_BOX, lampM, g, e[0], e[1] - 2.4, e[2], .3, .45, .3); glow(ts + 2 + e[2], tx - e[0], y0 + e[1] - 2.4, 3, 0xe8f0ff, .8); } }
    for (const sd of [-1, 1]) { belBeech(ts - 2, tx + sd * 9, y0, 30, { bark, gold, leaf: lam(0xeef2ff, { emissive: 0x5a6070 }), r: 1.5, reach: 8, rise: 4, boughs: 8, lamp: 0xe8f0ff }); solid(ts - 3.8, ts - .2, tx + sd * 9 - 1.8, tx + sd * 9 + 1.8, y0 + 30, y0 - 2); glow(ts - 2, tx + sd * 9, y0 + 33, 14, 0xdce8ff, .12); }
    // the wall behind, across the cavern: carved pointed blind arches either side, the tall arch in the middle onto the far cave
    for (const sd of [-1, 1]) { box(Hw - .4, sd * 17, y0, 28, 26, 1.4, stone); for (const o of [8, 14, 20, 26]) { const bx = sd * o, bf = new THREE.Mesh(mgArchFill(1.6, 9), lam(0x3a2a18, { emissive: 0x1a0e04 })); tw(Hw - 1.15, bx, y0 + 1, bf.position); bf.rotation.y = PI; scene.add(bf); const rr = new THREE.Mesh(mgArchRing(1.6, 9, .3, .3), stoneL); tw(Hw - 1.1, bx, y0 + 1, rr.position); rr.rotation.y = PI; scene.add(rr); wallLamp(Hw - 1.2, bx + 2.9 * sd, y0 + 4, 0); } }
    box(Hw - .4, 0, y0 + 12, 6, 14, 1.4, stone); { const rr = new THREE.Mesh(mgArchRing(2.6, 11.5, .5, 1.8), stoneL); tw(Hw - 1.2, 0, y0, rr.position); scene.add(rr); }
    box(Hw - 1.3, 0, y0 + 25, 62, 1, 1.2, stoneL); solid(Hw - 1.2, Hw + .4, -31, 31, y0 + 26, y0 - 2);   // (a carved band along its top; the wall is to look through, not to walk)
    glow(ts - 4, tx - 4, y0 + 2.4, 3.4); glow(ts - 4, tx + 4, y0 + 2.4, 3.4); lampPost(ts - 4, tx - 4, y0, 1.6); lampPost(ts - 4, tx + 4, y0, 1.6); glow(ts - 3, tx, y0 + 6, 18, 0xffe0a0, .15); }
  // --- the far cave, through the arch: not walkable, only seen: a dim blue cavern going on, little bridges with their lamps, clusters of tiny lit windows, into fog
  { const y0 = MG.HALL[2] - 12, farM = lam(0x2e3a48, { emissive: 0x0c121a }), winF = lam(0xffd080, { emissive: 0xffa040 });
    box(120, 0, y0 - 1, 60, 1, 92, farM); for (const sd of [-1, 1]) box(120, sd * 32, y0, 2, 70, 92, farM);
    for (const [s, y] of [[96, y0 + 8], [122, y0 + 14], [150, y0 + 20]]) { box(s, 0, y, 26, .8, 3, farM); glow(s - 1.6, -12, y + 1.2, 3, 0xffc870, .7); glow(s - 1.6, 12, y + 1.2, 3, 0xffc870, .7); }
    const wins = []; for (let k = 0; k < 200; k++) { const sd = Math.random() < .5 ? -1 : 1, cs = rand(80, 165), cy = y0 + rand(2, 40); for (let j = 0; j < 3; j++) { const q = tw(cs + rand(-2, 2), sd * 30.9, cy + rand(-1.5, 1.5)); wins.push([q.x, q.y, q.z, .4, .55, .4, 0]); } } instanced(GEO_BOX, winF, wins);
    glow(110, 0, y0 + 20, 60, 0x6990a9, .25); }
  // --- the rock where the banks step up and the river falls: rounded boulders piled along every step's face so none is a straight cut, moss over
  //     their tops (in their own paint); ivy hanging down each face from the tier above, moss and ferns along its edge; boulders either side of each fall
  { TX.mgRock = TX.mgRock || nkRockTex('#c8b698', '#9c8a6c', '#665846'); const rkM = nkRockMat(TX.mgRock, TX.ngMoss, { size: 9, mossSize: 5 }), BG = [0, 1, 2, 3, 4, 5].map(v => nkBoulderGeo(v)), bl = BG.map(() => []), IVY = [], tufts = [];
    const pile = (s, x, y, r, h, block) => { const q = tw(s, x, y - .8), p = []; nkStack(p, q, r, h + .8); for (const e of p) bl[e[0]].push(e.slice(1)); if (block) solid(s - r * .7, s + r * .7, x - r * .7, x + r * .7, y + h, y - 2); };
    const south = (() => { const a = tw(0, 0, 0), b = tw(-1, 0, 0); return Math.atan2(b.z - a.z, b.x - a.x); })();   /* (the way the faces look: down the river) */
    for (const sd of [-1, 1]) { const side = sd < 0 ? 'L' : 'R';
      for (const [s0] of MG.BANK[side]) { if (s0 < -900) continue; const lo = mgBank(side, s0 - 3), hi = mgBank(side, s0 + 3), rx = mgRiver(s0);
        for (let ax = MG.RW + 2.4; ax < mgHW(s0) - 5.6; ax += rand(1.8, 2.8)) { const x = rx + sd * ax; if (mgStair(s0 - 2, x) || mgStair(s0 + 2, x) || MG.BR.some(([bs]) => Math.abs(bs - s0) < 4)) continue;
          const r = rand(1.1, 2.1); pile(s0 - rand(.4, 1.2), x, lo, r, hi - lo + rand(-2, .6), true); if (Math.random() < .5) pile(s0 + rand(.6, 1.6), x + rand(-1, 1), hi, rand(.7, 1.3), rand(.8, 1.8), false);   // (in front of the face, and small ones along its top)
          if (Math.random() < .7) { const q = tw(s0 + .2, x + rand(-1, 1), hi + .1); IVY.push([q.x, q.y, q.z, rand(3, hi - lo - 1), south, rand(1.4, 2.8)]); }
          for (let k = 0; k < 2; k++) { const q = tw(s0 + rand(.4, 2), x + rand(-1.4, 1.4), hi); tufts.push([q.x, q.y, q.z, rand(.6, 1)]); } } } }
    for (let i = 1; i < MG.WAT.length; i++) { const [s0, h] = MG.WAT[i], lo = MG.WAT[i - 1][1], rx = mgRiver(s0); for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) pile(s0 + rand(-2.5, 1.5), rx + sd * (MG.RW + rand(-.4, .8)), lo - .5, rand(.9, 1.7), h - lo + rand(-.5, 1.2), false); }
    BG.forEach((g, v) => { if (bl[v].length) { const m = nkInst(g, rkM, bl[v]); m.castShadow = m.receiveShadow = true; } });
    nkIvy([...IVY, ...GV.map(([s, x, top, len, r]) => { const q = tw(s, x, top); return [q.x, q.y, q.z, len * 1.3, Math.atan2(Math.cos(r), Math.sin(r)), rand(1, 1.8)]; })]);
    nkMossStrip(MR, TX.ngMoss); nkTufts(tufts, TX.nkGrass || (TX.nkGrass = nkGrassTex()), { color: 0xc8e0a0 }); }
  // --- ivy hanging off the balconies and the bridges' sides; glowing flowers, blue and pink, by the homes
  {

    const fl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.11, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), FL.length * 3), C3 = new THREE.Color(); let i = 0;
    for (const [s, x, y, col] of FL) for (let k = 0; k < 3; k++) { const q = tw(s + rand(-.3, .3), x + rand(-.3, .3), y + rand(0, .25)); fl.setMatrixAt(i, _m4.makeTranslation(q.x, q.y, q.z)); fl.setColorAt(i++, C3.set(col)); }
    fl.instanceColor.needsUpdate = true; fl.frustumCulled = false; scene.add(fl); for (const [s, x, y, col] of FL.filter((_, k) => k % 3 === 0)) glow(s, x, y + .2, 1.6, col, .5); }
  // --- everything repeated, drawn in batches; the halos all in one; the rest merged; all of it drawn from the level's middle (see recentreLevel)
  for (const b of IBS) if (b.list.length) { const m = instanced(b.geo, b.mat, b.list); m.castShadow = b.shadow; m.receiveShadow = true; if (!b.shadow) m.userData.noCast = true; }
  TH.mgGlow = mgGlows(GL, c0);
  bakeScenery(scene.children.slice(first)); recentreLevel(first);
}
// what moves: the river's water and falls running, foam and mist at the foot of each fall, the hanging lanterns swaying; falling into the river puts you back on the bank
function updateMenegrothIn(dt, TH) {
  NK.uT.value = T;   // (the ivy and ferns swaying)
  if (TH.flow) TH.flow.offset.y -= dt * .25; if (TH.mgFall) TH.mgFall.offset.y += dt * 1.4;
  for (const [s, x] of TH.mgFoam || []) { if (Math.random() < dt * 10) { const p = tw(s + rand(-1, 1), x + rand(-MG.RW, MG.RW), mgWater(s) + .1); fx.spawn(p.x, p.y, p.z, rand(-1, 1), rand(1, 2.4), rand(-1, 1), rand(.6, 1.1), .3, .1, [.9, .96, 1], [.75, .9, .95], 6, .3); }
    if (Math.random() < dt * 1.2) smoke.spawn(...tw(s + rand(-1.5, 1.5), x + rand(-MG.RW, MG.RW), mgWater(s) + rand(.2, 1)).toArray(), rand(-.3, .3), rand(.3, .6), rand(-.3, .3), rand(2.5, 4), 1.2, 3.5, [.86, .94, 1], [.8, .9, .96], -.05, .07); }   // (mist)
  const H = TH.mgHang, M = TH.mgHangM, G = TH.mgGlow;
  if (H && M && G) { const ip = G.geometry.attributes.iPos, Q = new THREE.Quaternion(), S3 = new V3(), up = new V3(0, 1, 0), d = new V3(), p = new V3(), t = T;
    H.forEach((h, i) => { const ax = .045 * Math.sin(t * .7 + h.ph), az = .045 * Math.cos(t * .53 + h.ph * 1.3); d.set(Math.sin(az), -Math.cos(ax) * Math.cos(az), Math.sin(ax)).normalize(); p.copy(h.a).addScaledVector(d, h.L);
      Q.setFromUnitVectors(up, d.clone().negate()); M[0].setMatrixAt(i, _m4.compose(_a.copy(h.a).addScaledVector(d, h.L / 2), Q, S3.set(1, h.L, 1))); M[1].setMatrixAt(i, _m4.compose(p, Q, S3.set(1, 1, 1))); M[2].setMatrixAt(i, _m4.compose(_b.copy(p).addScaledVector(d, -.45), Q, S3.set(1, 1, 1)));
      ip.setXYZ(h.g, p.x, p.y, p.z); ip.setXYZ(h.g2, p.x, p.y, p.z); });
    for (const m of M) m.instanceMatrix.needsUpdate = true; ip.needsUpdate = true; }
  if (state === 'play' && Math.abs(P.x - mgRiver(P.s)) < MG.RW && P.s < MG.HALL[0] && P.y < mgWater(P.s) + .2) die('fall');
}
