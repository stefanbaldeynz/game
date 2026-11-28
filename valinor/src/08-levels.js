'use strict';
// =====================================================================
//  LEVEL CONTENT
// =====================================================================
const crates = [], orcs = [], apples = [], plats = [], ladders = [];
const CRATE_MATS = {};
// crates light themselves a little by their own picture (as Hellkeep's do), so they read in the dark, and each kind
// glows its own colour round it
function crateMat(tex, basic) { return ps1(basic ? new THREE.MeshBasicMaterial({ map: tex }) : new THREE.MeshLambertMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .3 })); }
const CRATE_GLOW = { su: 0xffe090, b: 0xffb048, q: 0xffd84a, bo: 0x7ac8ff, c: 0x8aff8a, l: 0xff8ad0, p: 0xfff0c0, r: 0xff7a4a, n: 0x4aff6a, t: 0xff6a2a };
function initCrateMats() {
  const one = t => { const m = crateMat(t); return [m, m, m, m, m, m]; };
  CRATE_MATS.b = one(TX.cB); CRATE_MATS.q = one(TX.cQ); CRATE_MATS.bo = one(TX.cBo); CRATE_MATS.c = one(TX.cC); CRATE_MATS.l = one(TX.cL); CRATE_MATS.p = one(TX.cP); CRATE_MATS.r = one(TX.cR);
  CRATE_MATS.su = one(TX.cSu); CRATE_MATS.i = one(TX.iron); CRATE_MATS.ib = one(TX.ironBo);
  const n = crateMat(TX.nitro, true); CRATE_MATS.n = [n, n, n, n, n, n];
  const ts = crateMat(TX.tntSide), tops = [TX.tntTop, TX.tnt1, TX.tnt2, TX.tnt3].map(t => crateMat(t));
  CRATE_MATS.t = tops.map(tp => [ts, ts, tp, ts, ts, ts]);
}
function addCrate(type, s, x, stack = 0, from = 40) {   // (from: how high up to look down for the ground it sits on)
  const gy = groundBelow(s, x, from);
  const c = { type, s, x, y: gy + stack, y0: gy + stack, alive: true, bounces: 0, fuse: 0, brokenT: -1, vy: 0, squash: 0, jig: 0, float: stack % 1 !== 0 };
  c.mesh = new THREE.Mesh(GEO_BOX, type === 't' ? CRATE_MATS.t[0] : CRATE_MATS[type]); scene.add(c.mesh);
  if (CRATE_GLOW[type]) c.mesh.add(glowSprite(CRATE_GLOW[type], 1.9, .4));
  c.box = solid(s - .5, s + .5, x - .5, x + .5, c.y, c.y + 1, 'crate', c);
  crates.push(c); return c;
}
function syncCrate(c) { c.box.y0 = c.y; c.box.y1 = c.y + 1; const sq = c.squash; c.mesh.scale.set(1 + sq * .3, 1 - sq * .5, 1 + sq * .3); place(c.mesh, c.s, c.x, c.y + .5 - sq * .25 + (c.jig > 0 ? Math.abs(Math.sin(c.jig * 30)) * .15 : 0)); }
function addApple(s, x, y) { apples.push({ s, x, y, alive: true }); }
function aLine(s0, s1, x, y, n) { for (let i = 0; i < n; i++) addApple(n === 1 ? s0 : lerp(s0, s1, i / (n - 1)), x, y); }
function aArc(s0, s1, x, y, h, n) { for (let i = 0; i < n; i++) { const u = i / (n - 1); addApple(lerp(s0, s1, u), x, y + Math.sin(u * Math.PI) * h); } }
function addOrc(type, s, x, o = {}) {
  const m = makeOrc(type);
  orcs.push({ type, s0: s, x0: x, y0: o.y || 0, patrol: o.patrol || null, ladder: !!o.ladder, m, s, x, y: o.y || 0, h: Math.PI, state: 'walk', t: rand(0, 6), shootT: rand(1, 2), deathT: -1 });
  if (o.ladder) {
    const g = new THREE.Group(), w = lam(0x6a4422);
    for (const dx of [-.35, .35]) part(GEO.box, w, g, dx, -2, 0, .08, 7, .08);
    for (let i = 0; i < 9; i++) part(GEO.box, w, g, 0, -5.2 + i * .75, 0, .75, .06, .06);
    place(g, s, -4.6, 0, Math.PI / 2); g.rotation.z = .12; scene.add(g); ladders.push(g);
  }
}
function addPlat(s, x, y, o = {}) {
  const w = o.w || 2.2, l = o.l || 2;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, .5, l), ps1(new THREE.MeshLambertMaterial(o.stone ? { map: TX.doomRock, color: o.crumble ? 0xd89a70 : 0xffffff, emissive: 0x3a1004 } : { map: o.crumble ? TX.floor : TX.wood, color: o.crumble ? 0xd8d0d8 : 0xffffff })));
  scene.add(mesh);
  const pl = { bs: s, bx: x, by: y, cs: s, cx: x, cy: y, w, l, ax: o.ax || 0, ay: o.ay || 0, sp: o.sp || 1, ph: o.ph || 0, crumble: !!o.crumble, cr: 0, fv: 0, gone: 0, mesh };
  pl.box = solid(s - l / 2, s + l / 2, x - w / 2, x + w / 2, y - .5, y, 'plat', pl);
  if (!o.crumble && !o.stone) for (const d of [-.8, .8]) { const rope = part(GEO.cyl, lam(0x8a7a5a), scene, 0, 0, 0, .03, 40, .03); rope.userData.off = d; (pl.ropes = pl.ropes || []).push(rope); }
  plats.push(pl);
}
// =====================================================================
//  LEVEL DATA — floors [s0, s1, x0] (x0 > -3 = broken outer edge), pillars [s0, s1, x0, x1, top],
//  dragon zones, Balrog encounters and a content() that places platforms, crates, apples and orcs
// =====================================================================
const crateList = list => { for (const [t, s, x, st] of list) addCrate(t, s, x, st || 0); };
// Weathertop: the broken ring of Amon Sûl on its hilltop. The duel is fought inside the ring.
function weathertopLayout() {
  // Amon Sûl, a great ruined drum of a tower: steps round a flagged floor, and masonry far taller than Gandalf round them, block on block, broken off at every height.
  // Each wall is a run of columns of blocks round the ring: [from angle, to angle, radius, thickness, height along it, openings [angle, half width, height]]
  const L = { blocks: [], chimneys: [], stones: [], courses: [], lintels: [] }, CH = .78;
  const wall = (a0, a1, r, th, hAt, ops = []) => {
    const n = Math.ceil(Math.abs(a1 - a0) * r / 1.3);
    for (let k = 0; k <= n; k++) {
      const t = k / n, a = lerp(a0, a1, t), h = Math.max(CH, hAt(t) + rand(-.5, .5)), s = Math.cos(a) * r, x = Math.sin(a) * r, arc = (y) => ops.some(([oa, w, oh]) => { const u = (a - oa) * r / w; return Math.abs(u) < 1 && y < oh - w + w * Math.sqrt(1 - u * u); });
      let base = 0; for (let y = 0; y < h; y += CH) { const open = arc(y + CH * .5); if (open) { base = y + CH; continue; } const off = (Math.round(y / CH) % 2) * .32; L.courses.push([Math.cos(a + off / r) * r, Math.sin(a + off / r) * r, y + CH / 2, rand(1.12, 1.34), CH - .05, th + rand(-.1, .1), a]); }
      if (base < h) L.blocks.push([s - .85, s + .85, x - .85, x + .85, h, 'wall', base - .01]);
      L.stones.push([s, x, a, h]);
    }
  };
  const peaks = (...p) => t => { const q = t * (p.length - 1), i = Math.min(p.length - 2, q | 0), u = q - i; return lerp(p[i], p[i + 1], u); };
  wall(-.3, -1.28, 17.4, 1.7, peaks(10, 14, 12.5, 7, 9, 3.5), [[-.72, 1.6, 6]]);
  wall(.3, 1.34, 17.4, 1.7, peaks(10, 15, 11, 12, 6, 2.5), [[.62, 1.5, 5.6]]);
  wall(-.3, .3, 17.4, 2, () => 12.5, [[0, 2.5, 8.2]]);   // the great gate on the far side, whole to its lintel
  wall(1.72, 2.5, 17.4, 1.6, peaks(2.5, 8, 12, 6.5, 2), [[2.1, 1.3, 5]]);
  wall(-1.72, -2.5, 17.4, 1.6, peaks(3, 10, 6, 11.5, 3.5), [[-2.05, 1.3, 5]]);
  // the long low wall round the near side, outside the ring, pierced by a row of arches: you walk through them
  wall(2.72, 3.56, 22, 1.5, peaks(5.4, 5.8, 5.6, 5.8, 5.2), [[2.88, 1.05, 3.6], [3.14, 1.05, 3.6], [3.4, 1.05, 3.6]]);
  // the steps round the floor, climbing to the ring and down outside it
  for (const [r, y] of [[13.3, .35], [14.3, .7], [15.3, 1.05], [16.3, 1.05], [17.3, 1.05], [18.4, .7], [19.4, .35]]) { const n = Math.ceil(TAU * r / 1.1); for (let k = 0; k < n; k++) { const a = k / n * TAU, s = Math.cos(a) * r, x = Math.sin(a) * r; L.blocks.push([s - .62, s + .62, x - .62, x + .62, y, 'floor', -1]); } }
  return L;
}
// Hobbiton, laid out on a field 120 across (s runs north, x east). Everything here is both drawn and solid.
function hobbitonLayout() {
  const L = { homes: [], houses: [], terraces: [], tables: [], walls: [], stalls: [], blocks: [], chimneys: [] };
  const face = (s, x) => Math.atan2(-x, -s);   // turn to look at the middle of the field
  // Bag End's hill in the north: three grassy tiers to jump up, the smial and its oak on top
  L.terraces = [[32, 58, -17, 17, 1.3], [37, 58, -12.5, 12.5, 2.6], [42, 58, -8, 8, 3.9]];
  L.bagEnd = [52, 0, Math.PI, 4.4, 3.9];   // facing south, down the Hill
  // hobbit holes dug into mounds all round the edge of the field, and a few out in the middle
  for (let x = -48; x <= 48; x += 16) if (Math.abs(x) > 8) L.homes.push([-55, x, 0, rand(3.4, 4.2)]);
  for (const x of [-46, -30, 30, 46]) L.homes.push([55, x, Math.PI, rand(3.4, 4.2)]);
  for (let s = -40; s <= 40; s += 16) { L.homes.push([s, -55, Math.PI / 2, rand(3.4, 4.2)]); if (s < -20 || s > 20) L.homes.push([s, 55, -Math.PI / 2, rand(3.4, 4.2)]); }
  for (const [s, x] of [[-24, -12], [-6, -14], [20, 10], [-26, 12], [24, -16]]) L.homes.push([s, x, face(s, x), rand(3, 3.8)]);
  // the town to the east: cottages round a market square with a well
  for (const [s, x, f] of [[-14, 28, -Math.PI / 2], [-4, 42, -Math.PI / 2], [10, 28, Math.PI], [16, 42, Math.PI], [24, 30, Math.PI], [-20, 44, -Math.PI / 2]]) L.houses.push([s, x, 5.2, 4.2, 3.2, f]);
  L.well = [4, 36]; L.stalls = [[0, 26, -Math.PI / 2], [6, 26, -Math.PI / 2], [0, 46, Math.PI / 2]];
  // the Green Dragon by the pool, at the south-east corner of the town
  L.greenDragon = [-38, 36, 10, 7.5, 4.4, -Math.PI / 2];
  L.pool = [-48, -28, 10, 24];
  L.bridge = [-39.6, -36.4, 9.4, 24.6];   // the stone bridge over the Water to the Green Dragon
  L.mill = [-43.5, 8];                    // the mill on the west bank, its wheel in the Water
  // Bilbo's party in the field to the west: the Party Tree, the pavilion and long tables
  L.partyTree = [6, -30]; L.pavilion = [16, -42, 4.6];
  L.tables = [[-6, 6, -26, -24.8, .85], [-6, 6, -21, -19.8, .85], [10, 18, -24, -22.8, .85]];
  // low stone walls with grass on top along the road up from the south gate
  L.walls = [[-52, -30, 5, 6, .9], [-52, -30, -6, -5, .9], [-22, -6, 5, 6, .9], [-22, -6, -6, -5, .9]];
  // collision boxes: [s0, s1, x0, x1, top, kind]
  for (const t of L.terraces) { L.blocks.push([t[0], t[1], t[2], t[3], t[4], 'floor']); L.blocks.push([t[0] - .7, t[0], -1.1, 1.1, t[4] - .65, 'floor']); }   // and a stone step up to each
  const sq = (s, x, r, top, base) => L.blocks.push([s - r, s + r, x - r, x + r, top, 'wall', base]);
  for (const [s, x, , r] of L.homes) sq(s, x, r * .72, r * .8);
  sq(L.bagEnd[0], L.bagEnd[1], L.bagEnd[3] * .72, L.bagEnd[4] + L.bagEnd[3] * .7, L.bagEnd[4]);
  for (const [s, x, w, d, h, f] of [...L.houses, L.greenDragon]) { const side = Math.abs(Math.sin(f)) > .5, hs = (side ? w : d) / 2, hx = (side ? d : w) / 2; L.blocks.push([s - hs, s + hs, x - hx, x + hx, h + 2.5]); }
  sq(L.well[0], L.well[1], .8, 1.1); for (const [s, x] of L.stalls) sq(s, x, 1.1, 2.4);
  sq(L.partyTree[0], L.partyTree[1], 1.3, 12); sq(L.pavilion[0], L.pavilion[1], L.pavilion[2] * .72, 5);
  for (const t of L.tables) L.blocks.push([t[0], t[1], t[2], t[3], t[4], 'floor']);
  for (const w of L.walls) L.blocks.push([w[0], w[1], w[2], w[3], w[4], 'floor']);
  { const [a, b, c, d] = L.bridge; L.blocks.push([a, b, c, d, 0, 'floor'], [a, a + .4, c, d, .8, 'floor'], [b - .4, b, c, d, .8, 'floor']); }
  L.blocks.push([L.mill[0] - 2.5, L.mill[0] + 2.5, L.mill[1] - 1.8, L.mill[1] + 1.8, 5]);
  return L;
}
// Rivendell, laid out on a field 112 across (s runs north, x east): the Bruinen across the south with an elven bridge,
// the Last Homely House on its terraces to the north, the Council ring, Narsil's shrine, gardens, and cliffs and falls all round.
// The eight of the Fellowship are about the valley, waiting to be found.
function rivendellLayout() {
  const L = { terraces: [], houses: [], columns: [], stones: [], blocks: [] };
  L.pool = [-16, -8, -56, 56];             // the Bruinen, right across the valley (shallow enough to wade)
  L.bridge = [-17.5, -6.5, -2, 2, .5];     // and the bridge over it
  L.terraces = [[18, 56, -24, 24, 1.4], [26, 56, -17, 17, 2.8], [34, 56, -10, 10, 4.2]];
  L.hall = [44, 54, -8, 8, 7];             // the Last Homely House, on the top terrace
  L.council = [12, 28, 6, 1];              // the Council of Elrond: a round dais and its ring of columns
  L.shrine = [4, -32, 4, 1];               // the shards of Narsil, under a dome
  L.gazebo = [-32, -26, 4, 1.6];           // a little domed seat above the garden
  L.flet = [40, 41, 3, 5.6];               // a tree platform high in a mallorn, reached by stepping stones
  L.stones = [[30, 39, 1.2], [33, 43, 2.4], [36, 46, 3.6], [39.5, 45.5, 4.8]];
  L.garden = [-34, -22, 26, 42];           // Sam's flower beds
  L.houses = [[-40, 20, 6, 8, 4], [-40, -40, 6, 8, 4.4], [0, 42, 6, 8, 4], [4, -46, 8, 6, 4.6], [30, -40, 8, 8, 5], [10, -14, 6, 8, 4]];
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; L.columns.push([L.council[0] + Math.cos(a) * 5.4, L.council[1] + Math.sin(a) * 5.4]); }
  // who's where: [slot, name, s, x, y]
  L.fellowship = [
    ['boromir', 'BOROMIR', -12, 1, .5], ['sam', 'SAM', -26.5, 33, 0], ['pippin', 'PIPPIN', -32, -26, 1.6], ['merry', 'MERRY', -20, -46, 0],
    ['aragorn', 'ARAGORN', 4, -32, 1], ['gimli', 'GIMLI', 12, 28, 1], ['legolas', 'LEGOLAS', 40, 41, 5.6], ['frodo', 'FRODO', 38, 4, 4.2],
  ];
  // collision boxes: [s0, s1, x0, x1, top, kind, base]
  for (const t of L.terraces) { L.blocks.push([t[0], t[1], t[2], t[3], t[4], 'floor']); L.blocks.push([t[0] - .8, t[0], -1.4, 1.4, t[4] - .7, 'floor']); }
  { const [a, b, c, d, h] = L.bridge; L.blocks.push([a, b, c, d, h, 'floor'], [a, b, c - .3, c, h + .9, 'wall'], [a, b, d, d + .3, h + .9, 'wall']); }
  { const [a, b, c, d, h] = L.hall; L.blocks.push([a, b, c, d, 4.2 + h]); }
  const disc = ([s, x, r, top]) => { L.blocks.push([s - r, s + r, x - r, x + r, top, 'floor']); L.blocks.push([s - r - .8, s - r, x - 1.2, x + 1.2, top / 2, 'floor']); };
  disc(L.council); disc(L.shrine); disc(L.gazebo);
  for (const [s, x] of L.columns) L.blocks.push([s - .35, s + .35, x - .35, x + .35, L.council[3] + 4]);
  for (const [s, x, h] of L.stones) L.blocks.push([s - .9, s + .9, x - .9, x + .9, h, 'floor']);
  { const [s, x, r, top] = L.flet; L.blocks.push([s - r, s + r, x - r, x + r, top, 'floor', top - .4]); }
  for (const [s, x, w, d, h] of L.houses) L.blocks.push([s - w / 2, s + w / 2, x - d / 2, x + d / 2, h]);
  return L;
}
// =====================================================================
//  BELERIAND'S PLACES (version 1): each great place on the map of Beleriand is a level of its own, open country to roam as Hobbiton and Rivendell
//  are, with Kingdom Hearts squares of foes along the way and a champion at the last. Each is made from its kind of land (a hidden vale ringed by
//  mountains, a river gorge, forest, a burning plain, an island, a lake among hills, a fortress hill, a coast, a mountainside) and its own landmarks,
//  after what the books and the old maps say of them
// =====================================================================
const ANG = { LAVA: 0, G: [58, 0], TY: 11, WAY: [[-70, 0, 4, 3], [-58, -4, 4, 3.2], [-46, -12, 4.4, 3.4], [-34, -8, 4, 3], [-26, 4, 3.6, 3], [-18, 12, 3.4, 3.4], [-8, 13, 3.6, 3.6], [1, 9, 3.4, 3.6], [8, 2, 3.6, 3.6], [12, 0, 4, 4], [27, 0, 4.4, 10.8], [38, 0, 5, 11], [52, 0, 6, 11]] };   // (Angband's: see angbandLayout)
const BELV = [
  { loc: 'gondolin', name: 'GONDOLIN', sub: 'THE HIDDEN CITY OF TURGON · THE FALL', land: 'vale', mark: 'city', ground: 'meadow',
    env: { sky: [0x3a7ad8, 0x7ab4f0, 0xe8f0ff, 0xfff0c8], fog: [160, 700], fogC: 0xc8dcf4, amb: [0x98a4c0, .58], hemi: [0xeef4ff, 0x5a7a4a, .62], sun: [0xfff0d8, 1.08], east: [0xffd8a0, .22], cloud: 0xffffff, bloom: .22 },
    waves: [[['o', 'o', 'o', 'w']], [['o', 'M', 'w', 'w'], ['u', 'u', 'M']], [['R', 'o', 'o'], ['w', 'w', 'u']]], boss: ['B'], bossT: 'GOTHMOG, LORD OF BALROGS!', win: 'THE KING\'S TOWER HOLDS!' },
  { loc: 'nargo', name: 'NARGOTHROND', sub: 'FINROD\'S FORTRESS ABOVE THE NAROG', land: 'gorge', mark: 'gates', ground: 'grass',
    env: { sky: [0x3a5a8a, 0x7a9ac0, 0xd8e0e8, 0xffe0b0], fog: [90, 480], fogC: 0xb0c0c8, amb: [0x909aa8, .7], hemi: [0xdfe8f0, 0x4a5a3a, .7], sun: [0xfff0d8, 1.05], east: [0xffc890, .3], cloud: 0xf0f0f8, bloom: .3 },
    waves: [[['o', 'o', 'M']], [['o', 'w', 'w', 'M'], ['u', 'o', 'o']], [['R', 'w', 'u'], ['E', 'E', 'o']]], boss: ['A', 'o', 'o'], bossT: 'GLAURUNG\'S HOST AT THE DOORS!', win: 'THE DOORS OF NARGOTHROND HOLD!' },
  { loc: 'menegroth', name: 'MENEGROTH', sub: 'THE THOUSAND CAVES OF THINGOL IN DORIATH', land: 'forest', mark: 'caves', ground: 'lush',
    env: { sky: [0x2a4a3a, 0x6a9070, 0xd0e0c0, 0xfff0c0], fog: [60, 360], fogC: 0x8aa890, amb: [0x8a9a80, .7], hemi: [0xd8f0d0, 0x3a4a2a, .7], sun: [0xfff4d0, .95], east: [0xffd8a0, .25], cloud: 0xe8f0e0, bloom: .35 },
    waves: [[['Dwarf', 'Dwarf']], [['Dwarf', 'Dwarf', 'Dwarf']], [['Dwarf', 'Dwarf'], ['Dwarf', 'Dwarf', 'Dwarf']]], boss: ['Dwarf King'], bossT: 'THE LORD OF NOGROD COMES FOR THE NAUGLAMÍR!', win: 'THE THOUSAND CAVES ARE SAVED!' },
  { loc: 'angband', name: 'ANGBAND', sub: 'THE IRON HELL UNDER THANGORODRIM', land: 'fire', mark: 'iron', ground: 'lavaRock',
    env: { sky: [0x2a1420, 0x5a2430, 0xb0482c, 0xff9a3c], fog: [70, 420], fogC: 0x7a3426, amb: [0xa08478, .78], hemi: [0xffc8a0, 0x5a2414, .65], sun: [0xffd0a0, .95], east: [0xff6a20, .4], cloud: 0x4a2028, bloom: .4, embers: true, sunDir: [70, 60, -50] },
    waves: [[['o', 'o', 'o', 'M']], [['T']], [['R', 'R', 'o'], ['w', 'w', 'w', 'M']]], boss: ['B'], bossT: 'A BALROG OF MORGOTH!', win: 'THE GATES OF ANGBAND ARE BROKEN!' },
  { loc: 'tolsirion', name: 'TOL SIRION', sub: 'THE ISLE OF WEREWOLVES IN THE PASS OF SIRION', land: 'isle', mark: 'tower', ground: 'grass',
    env: { sky: [0x34407a, 0x6a7ab8, 0xc0b8d8, 0xffd8b0], fog: [80, 420], fogC: 0xa8a8c8, amb: [0x9098b0, .75], hemi: [0xd8e0f8, 0x3a4a2a, .65], sun: [0xffe8d0, .95], east: [0xc0a8e0, .3], cloud: 0xb0a8c8, bloom: .35 },
    waves: [[['w', 'w', 'w']], [['w', 'w', 'o', 'o']], [['w', 'w', 'w', 'c']]], boss: ['c', 'w', 'w', 'w'], bossT: 'DRAUGLUIN, SIRE OF WEREWOLVES!', win: 'THE ISLE OF WEREWOLVES IS CLEANSED!' },
  { loc: 'himring', name: 'HIMRING', sub: 'THE EVER-COLD HILL OF MAEDHROS', land: 'hill', mark: 'fort', ground: 'plains',
    env: { sky: [0x4a5a8a, 0x8a90b8, 0xf0c0a0, 0xffc880], fog: [100, 520], fogC: 0xd8c0b0, amb: [0xa89a94, .72], hemi: [0xf8e8d8, 0x5a5a3a, .7], sun: [0xffdcb0, 1.05], east: [0xffa070, .3], cloud: 0xf8e0d0, bloom: .3, sunDir: [-70, 50, -40] },   /* (an evening sky, as in the painting) */
    waves: [[['o', 'o', 'o']], [['E', 'E', 'o']], [['E', 'E', 'H'], ['o', 'M', 'M', 'u']]], boss: ['c', 'E', 'E'], bossT: 'ULFANG THE BLACK TURNS TRAITOR!', win: 'HIMRING STANDS!' },
  { loc: 'hithlum', name: 'HITHLUM', sub: 'THE LAND OF MIST BY LAKE MITHRIM', land: 'lake', mark: 'camp', ground: 'moss',
    env: { sky: [0x6a7a8a, 0xa0b0b8, 0xd8dcdc, 0xe8e0d0], fog: [30, 220], fogC: 0xb8c0c4, amb: [0xa0a8a8, .8], hemi: [0xe0e8ec, 0x4a5040, .7], sun: [0xe8e8e8, .7], east: [0xd0ccc0, .2], cloud: 0xe0e4e8, bloom: .25 },
    waves: [[['o', 'o', 'M']], [['E', 'E', 'o', 'o']], [['u', 'u', 'M'], ['E', 'H', 'o']]], boss: ['T', 'o', 'o'], bossT: 'A TROLL OUT OF THE MIST!', win: 'THE CAMP BY MITHRIM HOLDS!' },
  { loc: 'vinyamar', name: 'VINYAMAR', sub: 'TURGON\'S HALLS UNDER MOUNT TARAS, BY THE SEA', land: 'coast', mark: 'halls', ground: 'grass', mount: true,
    env: { sky: [0x3a7ab8, 0x8ac0e0, 0xe8f4f8, 0xfff0d0], fog: [120, 600], fogC: 0xc8dce8, amb: [0xa0a8b0, .7], hemi: [0xeaf4ff, 0x5a6a4a, .7], sun: [0xfff4e0, 1.1], east: [0xffe0c0, .2], cloud: 0xffffff, bloom: .3 },
    waves: [[['z', 'z', 'z']], [['z', 'k', 'z', 'z']], [['g', 'z', 'z'], ['k', 'k', 'f', 'i']]], boss: ['R', 'z', 'z'], bossT: 'THE SHADOWS OF NEVRAST!', win: 'VINYAMAR IS AT PEACE!' },
  { loc: 'falas', name: 'EGLAREST', sub: 'THE HAVEN OF CÍRDAN ON THE FALAS', land: 'coast', mark: 'haven', ground: 'meadow',
    env: { sky: [0x3a80c0, 0x90c8e8, 0xf0f8ff, 0xfff0d0], fog: [120, 600], fogC: 0xd0e4f0, amb: [0xa8b0b8, .7], hemi: [0xeef6ff, 0x6a6a4a, .7], sun: [0xfff6e8, 1.1], east: [0xffe0c0, .2], cloud: 0xffffff, bloom: .3 },
    waves: [[['o', 'o', 'o']], [['o', 'M', 'M', 'o']], [['u', 'u', 'o'], ['R', 'o', 'M']]], boss: ['A', 'o', 'M'], bossT: 'THE SIEGE OF THE HAVENS!', win: 'THE HAVENS OF THE FALAS STAND!' },
  { loc: 'sirion', name: 'THE HAVENS OF SIRION', sub: 'THE LAST REFUGE AT THE MOUTHS OF SIRION', land: 'coast', mark: 'haven', ground: 'meadow', delta: true,
    env: { sky: [0x4a80b0, 0xa0c8e0, 0xf0f0f0, 0xffe0c0], fog: [100, 560], fogC: 0xd8e0e8, amb: [0xa8b0b8, .7], hemi: [0xeef4ff, 0x6a6a4a, .7], sun: [0xfff0e0, 1.05], east: [0xffd0b0, .25], cloud: 0xffffff, bloom: .3 },
    waves: [[['E', 'E']], [['s', 'u', 'E']], [['p', 'p', 'u'], ['E', 'H', 'H']]], boss: ['L', 'E', 'E'], bossT: 'THE SONS OF FËANOR COME FOR THE SILMARIL!', win: 'ELWING FLIES WITH THE SILMARIL!' },
  { loc: 'balar', name: 'BALAR', sub: 'THE ISLE OF CÍRDAN IN THE BAY', land: 'isle', mark: 'haven', ground: 'meadow', big: true,
    env: { sky: [0x3a80c0, 0x90c8e8, 0xf0f8ff, 0xfff0d0], fog: [120, 620], fogC: 0xd0e4f0, amb: [0xa8b0b8, .7], hemi: [0xeef6ff, 0x6a6a4a, .7], sun: [0xfff6e8, 1.1], east: [0xffe0c0, .2], cloud: 0xffffff, bloom: .3 },
    waves: [[['Raider', 'Raider']], [['Raider', 'Raider', 'Raider']], [['Raider', 'Raider', 'Raider']]], boss: ['Kahn'], bossT: 'CORSAIRS ON THE ISLE!', win: 'BALAR IS SAFE!' },
  { loc: 'nogrod', name: 'NOGROD', sub: 'THE DWARF-CITY IN THE BLUE MOUNTAINS', land: 'mount', mark: 'dwarfgate', ground: 'rock',
    env: { sky: [0x4a6a90, 0x8aa8c8, 0xd8e0e8, 0xf0d8b0], fog: [90, 480], fogC: 0xb0bcc8, amb: [0x9098a4, .7], hemi: [0xdfe8f4, 0x4a4a40, .7], sun: [0xfff0dc, 1], east: [0xffc890, .3], cloud: 0xf0f0f8, bloom: .3 },
    waves: [[['o', 'o', 'M']], [['Troll']], [['o', 'w', 'w', 'u'], ['R', 'o', 'o']]], boss: ['Troll', 'o', 'o'], bossT: 'A TROLL AT THE DWARF-GATE!', win: 'THE GATES OF NOGROD HOLD!' },
  { loc: 'belegost', name: 'BELEGOST', sub: 'THE GREAT FORTRESS OF THE DWARVES', land: 'mount', mark: 'dwarfgate', ground: 'rock', snow: true,
    env: { sky: [0x6a80a0, 0xa8bcd0, 0xe8eef4, 0xf0e8d8], fog: [80, 440], fogC: 0xc8d0dc, amb: [0x9ca4b0, .75], hemi: [0xe8f0f8, 0x5a5a50, .7], sun: [0xf8f8ff, 1], east: [0xe0d0c0, .2], cloud: 0xffffff, bloom: .25 },
    waves: [[['o', 'o', 'o', 'w']], [['Rock Giant']], [['R', 'u', 'u'], ['w', 'w', 'M', 'M']]], boss: ['A', 'o', 'w'], bossT: 'MORGOTH\'S HOST AT BELEGOST!', win: 'BELEGOST HOLDS!' },
];
// --- each place's second level: inside, at its heart (belInLayout lays it out, belInBuild dresses it), after the concept paintings of Beleriand: a long hall with its own
//     pillars, roof and floor, sometimes a river, a flow of fire or the sea running through it, and at its far end what the place is for (a throne, a hoard, a forge, a ship
//     on the slip). pil: the pillars (beech, marble, stone, dwarf, iron, timber); roof: vault, cave or timber; feat: river, lava or sea; end: what stands at the far end
function envIn(fogC, amb, hemi, sun, bloom = .45, o = {}) { return { sky: [fogC, fogC, fogC, fogC], fog: [45, 260], fogC, amb: [amb, .5], hemi: [hemi[0], hemi[1], .55], sun: [sun, .55], east: [sun, .2], bloom, sunDir: [20, 80, 30], ...o }; }
const BELIN = {
  gondolin: { name: 'THE KING\'S HALL', sub: 'TURGON\'S HALL UNDER THE TOWER, AS THE CITY BURNS', pil: 'marble', roof: 'vault', end: 'throne', floor: 'marble', fcol: [1, .99, .96], st: [0xfffaf0, 0xeee9e2, 0xdcdae0], rib: 'gold', glow: 0xfff0c0, win: 0x8ac8ff, runner: 0x2a5ab8,
    env: envIn(0xe8e0d0, 0xd0c8b8, [0xfff8e8, 0x9a8a6a], 0xfff4e0, .35), bossT: 'GOTHMOG IN THE KING\'S HALL!', winT: 'THE KING\'S HALL IS HELD!' },
  nargo: { name: 'THE HALLS OF FINROD', sub: 'GLAURUNG\'S HOARD IN THE DEEP HALLS OF NARGOTHROND', pil: 'marble', roof: 'vault', end: 'hoard', floor: 'marble', fcol: [.9, .88, .82], st: [0xd8d0c0, 0xc8c0b0, 0xb8b0a0], rib: 'stone', glow: 0xffc870, win: 0x9ad890, runner: 0x2a7a4a,
    env: envIn(0x7a6a52, 0xb89a70, [0xffe8c0, 0x5a4a32], 0xffd8a0, .55), bossT: 'GLAURUNG\'S HOST ON THE HOARD!', winT: 'THE HALLS OF NARGOTHROND ARE FREE!' },
  menegroth: { name: 'THE THOUSAND CAVES', sub: 'THINGOL\'S HALL OF STONE BEECHES OVER THE ESGALDUIN', pil: 'beech', roof: 'cave', feat: 'river', end: 'throne', floor: 'marble', green: true, fcol: [.86, .8, .68], st: [0xe8dcc0, 0xd8c8a8, 0xc8b898], rcol: [.62, .56, .48], glow: 0xffd890, runner: 0x2a7a5a,
    env: envIn(0x5a6058, 0xc0a880, [0xfff0d0, 0x3a4a3a], 0xffe8c0, .75), bossT: 'THE DWARF-LORD IN THINGOL\'S HALL!', winT: 'THE THOUSAND CAVES ARE SAVED!' },
  angband: { name: 'THE PITS OF ANGBAND', sub: 'THE IRON HALLS UNDER THANGORODRIM', pil: 'iron', roof: 'cave', feat: 'lava', end: 'ironthrone', floor: 'rock', fcol: [.42, .36, .34], st: [0x3a3234, 0x2e282a, 0x4a3e3c], rcol: [.24, .17, .16], glow: 0xff6a20, runner: 0x5a1008,
    env: envIn(0x4a1c14, 0xb07860, [0xffb890, 0x5a2010, .7], 0xffa070, .6, { embers: true }), bossT: 'MORGOTH\'S BALROG AT THE IRON THRONE!', winT: 'THE PITS OF ANGBAND ARE BROKEN!' },
  tolsirion: { name: 'THE DUNGEONS OF TOL-IN-GAURHOTH', sub: 'THE WEREWOLVES\' PITS UNDER THE WHITE TOWER', pil: 'stone', roof: 'vault', end: 'pit', floor: 'rock', fcol: [.66, .66, .72], st: [0xb8b8c8, 0xa0a0b0, 0x8a8a9a], rib: 'stone', glow: 0xb0c0ff, win: 0x6a7ad8, runner: 0x3a2a5a,
    env: envIn(0x3a3a58, 0x9898b8, [0xd8d8ff, 0x3a3a4a], 0xc8d0ff, .6), bossT: 'DRAUGLUIN IN THE PITS!', winT: 'THE PITS OF THE WEREWOLVES ARE EMPTY!' },
  himring: { name: 'THE HALL OF MAEDHROS', sub: 'IN THE KEEP ON THE EVER-COLD HILL', pil: 'stone', roof: 'vault', end: 'hearth', floor: 'rock', fcol: [.76, .74, .72], st: [0x9a948c, 0x8a847c, 0x7a746c], rib: 'stone', glow: 0xffb060, win: 0x5a8ad8, runner: 0x2a4a9a, star: true,
    env: envIn(0x5a5048, 0xb8a890, [0xffe8d0, 0x4a4038], 0xffd8b0, .5), bossT: 'ULFANG\'S SONS IN THE KEEP!', winT: 'THE KEEP OF HIMRING HOLDS!' },
  hithlum: { name: 'THE HALL OF FINGOLFIN', sub: 'IN THE FORTRESS OF EITHEL SIRION', pil: 'stone', roof: 'timber', end: 'hearth', floor: 'rock', fcol: [.74, .76, .8], st: [0xb0b4bc, 0x9ca0a8, 0x888c94], glow: 0xffc070, runner: 0x2a5a9a,
    env: envIn(0x586068, 0xb0b0b0, [0xf0f4ff, 0x404448], 0xffe0c0, .45), bossT: 'A TROLL IN THE KING\'S HALL!', winT: 'THE HALL OF FINGOLFIN STANDS!' },
  vinyamar: { name: 'THE HOUSE OF TURGON', sub: 'WHERE ULMO\'S ARMS WERE LEFT IN VINYAMAR', pil: 'marble', roof: 'vault', end: 'armour', floor: 'marble', fcol: [.96, .98, 1], st: [0xf4f6f8, 0xe4e8ee, 0xd0d6de], rib: 'stone', glow: 0xc8e8ff, win: 0x6ac0e8, runner: 0x1a6a9a, spiral: true,
    env: envIn(0xc8d8e4, 0xb8c4d0, [0xf0f8ff, 0x6a7a8a], 0xe8f4ff, .4), bossT: 'THE SHADOWS IN TURGON\'S HOUSE!', winT: 'ULMO\'S ARMS ARE SAFE!' },
  falas: { name: 'THE SHIPYARDS OF CÍRDAN', sub: 'UNDER THE ROOFS OF THE SLIPWAYS IN EGLAREST', pil: 'timber', roof: 'timber', feat: 'sea', end: 'ship', floor: 'planks', fcol: [.95, .86, .72], st: [0xece6da, 0xdcd4c4, 0xc8c0ae], glow: 0xffe0a0, runner: 0x2a6aa8,
    env: envIn(0xb8c8d0, 0xc8c0b0, [0xfff8e8, 0x6a5a4a], 0xfff0d8, .35), bossT: 'THE SIEGE COMES INTO THE SHIPYARDS!', winT: 'CÍRDAN\'S SHIPS ARE SAVED!' },
  sirion: { name: 'ELWING\'S HALL', sub: 'WHERE THE SILMARIL WAS KEPT AT THE HAVENS', pil: 'timber', roof: 'timber', feat: 'river', end: 'silmaril', floor: 'planks', fcol: [.96, .88, .74], st: [0xe8e2d4, 0xd8d0c0, 0xc4bcaa], glow: 0xfff4d8, runner: 0xe8e8f8,
    env: envIn(0xc0ccd0, 0xc8c4b8, [0xfffaf0, 0x6a6050], 0xfff4e4, .45), bossT: 'THE SONS OF FËANOR AT THE SILMARIL!', winT: 'ELWING TAKES THE SILMARIL TO THE SEA!' },
  balar: { name: 'THE HIDDEN HARBOUR', sub: 'CÍRDAN\'S SEA-CAVE UNDER BALAR', pil: 'timber', roof: 'cave', feat: 'sea', end: 'seamouth', floor: 'planks', fcol: [.92, .84, .7], st: [0xd8d0c0, 0xc8c0b0, 0xb0a898], rcol: [.6, .62, .62], glow: 0xffe0a0, runner: 0x2a6aa8,
    env: envIn(0x4a6a78, 0xa8b4b8, [0xe8f4ff, 0x3a4a50], 0xe0f0ff, .5), bossT: 'THE CORSAIRS\' CHIEF IN THE HARBOUR!', winT: 'THE HIDDEN HARBOUR IS SAFE!' },
  nogrod: { name: 'THE FORGES OF NOGROD', sub: 'WHERE TELCHAR WORKED IN THE HOLLOW MOUNTAIN', pil: 'dwarf', roof: 'cave', feat: 'lava', end: 'forge', floor: 'rock', fcol: [.5, .46, .44], st: [0x4a4648, 0x3a3638, 0x5a5452], rcol: [.3, .26, .25], glow: 0xff8a30, runner: 0x8a2010,
    env: envIn(0x3a2a24, 0xb08a70, [0xffc8a0, 0x4a2a1a], 0xffb080, .6), bossT: 'A TROLL AMONG THE FORGES!', winT: 'THE FORGES OF NOGROD BURN ON!' },
  belegost: { name: 'THE MANSIONS OF BELEGOST', sub: 'THE GREAT HALL OF THE DWARF-KINGS', pil: 'dwarf', roof: 'vault', end: 'kings', floor: 'rock', fcol: [.86, .84, .8], st: [0xd8d0c4, 0xc4bcb0, 0xb0a89c], rib: 'gold', glow: 0xffd090, win: 0x8ab8e8, runner: 0x7a2a1a,
    env: envIn(0x8a8278, 0xc0b8a8, [0xfff4e4, 0x5a5248], 0xfff0dc, .45), bossT: 'MORGOTH\'S HOST IN THE DWARF-KINGS\' HALL!', winT: 'THE MANSIONS OF BELEGOST ARE HELD!' },
};
const BEL_N = 161, BEL_C = 80;
// the land of each kind (belGround): height at (s, x), and 'w' where it's water (sea or lake or river)
function belGround(c, s, x) {
  const r = Math.hypot(s, x), n = Math.sin(s * .07) * Math.cos(x * .06) * 1.4 + Math.sin(s * .19 + x * .13) * .5, ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  switch (c.land) {
    case 'vale': return [n * .4 + 10 * ss(30, 8, r) + 70 * ss(62, 82, r) * (1 + .2 * Math.sin(Math.atan2(x, s) * 7)), r > 60 ? 'c' : 'g'];   // (the Encircling Mountains round the plain of Tumladen, Amon Gwareth in the middle)
    case 'gorge': { const rv = Math.abs(x - 6 * Math.sin(s * .04)); return rv < 6 ? [-3, 'w'] : [n + 30 * ss(35, 50, s) - 2 * ss(12, 6, rv) + 3, s > 38 ? 'c' : 'g']; }   // (the Narog in its gorge, the cliffs of the fortress on the far side)
    case 'forest': { const rv = Math.abs(s + 18 + 5 * Math.sin(x * .05)); return rv < 4 ? [-2, 'w'] : [n * 1.2 + 14 * ss(50, 72, s) + 1, 'g']; }   // (the Esgalduin before the caves' hill)
    case 'fire': return [n * 1.5 + 55 * ss(45, 68, s) + 2 * Math.abs(Math.sin(x * .2)), s > 44 ? 'c' : 'g'];   // (Thangorodrim's cliffs to the north, the iron gates in them)
    case 'isle': { const R = c.big ? 70 : 48; return r > R ? [-4, 'w'] : [n + 4 * ss(R, R - 14, r) + (c.big ? 0 : 6 * ss(18, 4, r)), 'g']; }
    case 'hill': return [n * ss(17, 26, r) + 22 * ss(55, 20, r), 'g'];   // (flat on top, for the fort)
    case 'lake': { const lr = Math.hypot(s + 10, x * .8); return lr < 28 ? [-2.5, 'w'] : [n * 1.5 + 18 * ss(55, 78, r) + 1, 'g']; }
    case 'coast': { const sh = -34 + 6 * Math.sin(x * .05); if (c.delta && Math.abs(x - 10 * Math.sin(s * .05)) < 5 && s > sh) return [-2, 'w']; return s < sh ? [-3.5, 'w'] : [n * .6 + 1.5 * ss(sh, sh + 10, s) + (c.mount ? 60 * ss(40, 70, s) : 6 * ss(40, 70, s)), s > 42 && c.mount ? 'c' : 'g']; }
    case 'mount': return [n + 70 * ss(28, 52, s) + 3 * ss(-80, 20, s), s > 30 ? 'c' : 'g'];   // (the Blue Mountains' wall, the dwarf-gate cut into it)
  }
  return [n, 'g'];
}
function belLayout(c) {
  if (c.loc === 'angband') return angbandLayout(c);
  if (c.loc === 'gondolin') return gondolinLayout(c);
  const N = BEL_N, C = BEL_C, hs = new Float32Array(N * N), g = new Array(N * N).fill('g');
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const [y, k] = belGround(c, C - j, C - i); hs[j * N + i] = y; g[j * N + i] = k; }
  const at = (s, x) => belGround(c, s, x)[0], dry = (s, x) => belGround(c, s, x)[1] !== 'w';
  // the way: the start at the south, squares along it up towards the landmark, the last one before it
  const route = { vale: [[-50, 0], [-30, 14], [-14, 0], [12, 0]], gorge: [[-60, -20], [-34, -18], [-8, -16], [22, -18]], forest: [[-60, 0], [-38, 10], [-6, 8], [30, 0]], fire: [[-60, 0], [-32, -12], [-6, 10], [28, 0]],
    isle: c.big ? [[-50, 0], [-26, 16], [0, -10], [26, 6]] : [[-40, 0], [-20, 24], [14, 28], [32, -4]], hill: [[-66, -44], [-36, -46], [-62, -8], [-32, 2]], lake: [[-60, 20], [-30, 40], [10, 36], [32, 8]],
    coast: [[-22, -40], [-10, -14], [8, 10], [26, 0]], mount: [[-60, 0], [-36, 14], [-12, -10], [14, 0]] }[c.land];
  const pts = route.map(([s, x]) => { let q = [s, x]; for (let k = 0; k < 20 && !dry(...q); k++) q = [q[0] + 3, q[1] * .8]; return q; });
  const plazas = pts.slice(1).map(([s, x], i) => { const last = i === pts.length - 2, w = c.waves[Math.min(i, c.waves.length - 1)];
    return { s, x, y: Math.max(at(s, x), -.5), r: last ? 16 : 13, waves: last ? [...w, c.boss] : w, title: last ? c.bossT : c.name + ': THEY COME!', names: last ? [...w.map(() => 'MORE ARE COMING!'), c.bossT] : null, boss: last, last, breach: [s + 10, x], bossTo: [s + 6, x], bossHp: 900, noAdds: true }; });
  return { field: [-78, 78, -78, 78], start: pts[0], terrain: { w: N, h: N, hs, cx: C, cy: C, sea: -1.2, g }, layout: { blocks: [], plazas, bel: c } };
}
// --- Gondolin, in full (buildGondolin dresses it): up the ravine of Orfalch Echor through the Seven Gates (of wood, stone, bronze, iron, silver, gold and steel),
//     out over the green plain of Tumladen in the ring of the Encircling Mountains, up the Great Stair onto Amon Gwareth, in at the city gate between the towers
//     of the wall and up through the white streets to the King's Square: Turgon's tower, the fountain, and Glingal and Belthil, the trees of gold and silver.
//     RC, RR: the mountains' ring (its middle, the plain's radius); HS: the hill's middle; HR0, HR1: its foot and the top's edge (the wall), HY the city's
//     height; KR, KY: the King's Square's terrace; GS0: where the Great Stair starts; RW: half the ravine's width; GATES: where the Seven Gates stand
const GD = { N: 321, C: 160, RC: [-8, 0], RR: 112, HS: 48, HR0: 54, HR1: 42, HY: 24, KR: 20, KY: 29, GS0: -40, SW: 4.5, RW: 9, Y7: 12, GATES: [-152, -145, -138, -131, -124, -117, -110] };
function gondolinGround(s, x) {
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const n = Math.sin(s * .07) * Math.cos(x * .06) * .9 + Math.sin(s * .19 + x * .13) * .35, rr = Math.hypot(s - GD.RC[0], x - GD.RC[1]), ang = Math.atan2(x, s);
  // the Encircling Mountains: steep walls rising out of the plain, jagged along their tops
  const jag = Math.abs(Math.sin(ang * 9 + 1)) * 14 + Math.abs(Math.sin(ang * 23)) * 6 + Math.sin(ang * 51) * 2.5;
  let y = n * .6, k = 'g';
  const mt = (64 + jag) * ss(GD.RR, GD.RR + 26, rr) + 10 * ss(GD.RR + 26, GD.RR + 50, rr);
  // the ravine of Orfalch Echor cut through them from the south, climbing to the seventh gate; then the road falls away to the plain
  const wob = Math.sin(s * .09) * 2.2, rx = Math.abs(x - wob), inRav = s < GD.GATES[6] + 2;
  const floor = inRav ? lerp(4, GD.Y7, ss(-160, GD.GATES[6], s)) : GD.Y7 * ss(-78, GD.GATES[6] + 2, s);
  if (inRav) { const cut = ss(GD.RW + 7, GD.RW, rx); y = lerp(Math.max(mt, floor + 44 + jag * .5), floor, cut); k = cut > .5 ? 'r' : 'c'; }
  else {
    const spur = floor * ss(GD.RW + 12 + (s - GD.GATES[6]) * .4, GD.RW + 2, rx);   // (the road down from the last gate, a long spur of the mountainside)
    y = Math.max(y, mt, spur); if (mt > 6) k = 'c'; else if (spur > 1 && rx < GD.RW + 2) k = 'r';
  }
  // Amon Gwareth: steep sides, the city level on top, the King's Square raised in the middle (its stair to the south)
  const rh = Math.hypot(s - GD.HS, x);
  if (rh < GD.HR0) {
    let hy;
    if (rh > GD.HR1) { hy = GD.HY * ss(GD.HR0, GD.HR1, rh) + n * .4 * ss(GD.HR1, GD.HR0, rh); k = 'h'; }
    else {
      hy = GD.HY + (GD.KY - GD.HY) * ss(GD.KR + 1.2, GD.KR, rh); k = 'p';
      const ks = GD.HS - GD.KR, ramp = Math.abs(x) < 3.2 && s > ks - 7 && s < ks + 1;   // (the stair up to the King's Square)
      if (ramp) hy = lerp(GD.HY, GD.KY, clamp((s - (ks - 7)) / 7.6, 0, 1));
    }
    y = Math.max(y, hy);
  }
  // the Great Stair: a causeway up the south face of the hill to the city gate
  const st1 = GD.HS - GD.HR1 + .5;
  if (s > GD.GS0 - 2 && s < st1 + 1 && Math.abs(x) < GD.SW + 3) {
    const sy = GD.HY * clamp((s - GD.GS0) / (st1 - GD.GS0), 0, 1), side = ss(GD.SW + 2.5, GD.SW, Math.abs(x)) * ss(GD.GS0 - 2, GD.GS0, s);
    const v = lerp(y, Math.max(y, sy), side); if (v > y + .01 || Math.abs(x) < GD.SW) { y = Math.max(y, v); if (Math.abs(x) < GD.SW + .5) k = 's'; }
  }
  return [y, k];
}
function gondolinLayout(c) {
  const N = GD.N, C = GD.C, hs = new Float32Array(N * N), g = new Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const [y, k] = gondolinGround(C - j, C - i); hs[j * N + i] = y; g[j * N + i] = k; }
  const at = (s, x) => gondolinGround(s, x)[0], w = c.waves;
  const P = (s, x, r, i, o = {}) => ({ s, x, y: at(s, x), r, waves: w[i], title: c.name + ': THEY COME!', breach: [s + 10, x], bossTo: [s + 6, x], bossHp: 900, noAdds: true, ...o });
  const ks = GD.HS - 4;
  const plazas = [
    P((GD.GATES[2] + GD.GATES[3]) / 2, 0, 10, 0, { title: 'THE SEVEN GATES: ORCS IN THE WAY!', breach: [GD.GATES[3] + 4, 0] }),
    P(-62, 14, 15, 1, { title: 'TUMLADEN: THE HOST OF MORGOTH!', breach: [-50, 40] }),
    P(GD.HS - 30, 0, 9, 2, { title: 'THE CITY GATE: THEY ARE OVER THE WALL!', breach: [GD.HS - 24, 14] }),
    { s: ks, x: 0, y: GD.KY, r: 13, waves: [w[2][w[2].length - 1], c.boss], title: 'THE KING\'S SQUARE: THE FALL OF GONDOLIN!', names: ['THE KING\'S SQUARE: THE FALL OF GONDOLIN!', c.bossT], boss: true, last: true, breach: [GD.HS + 13, 9], bossTo: [GD.HS + 2, 4], bossHp: 1100, noAdds: true },
  ];
  return { field: [-158, 158, -158, 158], start: [-157, 0], terrain: { w: N, h: N, hs, cx: C, cy: C, sea: -99, g }, layout: { blocks: [], plazas, bel: c, gondolin: true } };
}
const USTAIR = { FLIGHTS: 6, STEPS: 30, RISE: 7, X: 18, LAND: 23 }, OSG = { TOP: 30, R: 8.6 };   // (the Stairs of Cirith Ungol's size; Osgiliath's tower)
const RACE_FORD = 520, RACE_END = 572;
const ER = { WALK: 12, X0: -46, X1: 46, TOWERS: [-46, -23, 0, 23, 46], TOP: 20 };   // (Erebor's ramparts: the walk's height and ends, its towers, their tops)   // (the race to the Ford: where the river crosses the road, and where the road ends)
const DOOM_R = 50, UNG_R = 50,   /* (Mount Doom long enough for its whole climb: its last gate stands on the top ledge, past the last flight) */ EAG_S1 = 760, EAG_END = 1560, EAG_V = 25;
// --- the Colosseum's foes: one round for each kind of foe in Kingdom Hearts II and in Overlord (2007), to try each one's fighting. Each wears its own model and
//     moves from its own game (KH2: bfme\tools\Export-Heartless.ps1, into models/kh; Overlord: Convert-Overlord.ps1 chars, into models/ov) and fights with its
//     own attacks: FM(kind, nearest, furthest, wind-up, its animation(s), the rest) is one attack (the kinds are in FOE_MOVES): used from that range, set for the
//     wind-up (marked on the ground in red) before it strikes. The animation: 'EX050+EX051+EX052' plays those in turn (KH2's attacks are numbered, a wind-up,
//     the blow and the recovery), 'Strike_A|Strike_B' one or the other. base is the built body a foe falls back on while its model isn't here (z shade,
//     k helm, g gut, f/i candle); n how many come in its round; rv its revenge value: that many blows in quick succession and it shrugs off the next and
//     strikes back, as in KH2; boss: a champion, which staggers rather than flies
const FM = (k, lo, hi, w, clip, o = {}) => ({ k, at: [lo, hi], w, clip, ...o });
const KH2_FOES = {
  // the Heartless
  'Shadow': { slot: 'khshadow', base: 'z', hp: 10, r: .45, speed: 4.8, dmg: 7, lite: true, n: 5, want: 2.4, rv: 4, mv: [FM('swipe', 0, 3, .35, 'EX050+EX051+EX052', { step: 6, hits: [.22] }), FM('sink', 3, 12, .3, 'EX010+EX011')] },
  'Soldier': { slot: 'khsoldier', base: 'k', hp: 22, r: .5, speed: 4.6, dmg: 9, n: 4, want: 3, mv: [FM('swipe', 0, 2.8, .4, 'EX000+EX001+EX002', { hits: [.15, .42], step: 3 }), FM('dash', 4, 10, .5, 'EX003+EX004', { len: 9, sp: 15 }), FM('whirl', 0, 5, .55, 'EX050+EX051+EX052+EX053', { dur: 1.2, rad: 2.6 })] },
  'Large Body': { slot: 'khlargebody', base: 'g', hp: 70, r: 1.05, speed: 2.6, dmg: 13, armor: true, front: true, n: 2, want: 3, rv: 2, mv: [FM('swipe', 0, 3.6, .5, 'EX050+EX051', { reach: 3.4, arc: -.3, hits: [.2], step: 8 }), FM('leap', 4, 11, .55, 'EX052+EX053+EX054', { rad: 3, h: 4.5, dizzy: 2.2 }), FM('dash', 5, 14, .7, 'EX082+EX083+EX084', { len: 13, sp: 11, steer: 1.4 })] },
  'Red Nocturne': { slot: 'khrednoc', base: 'f', hp: 12, r: .5, speed: 3.8, dmg: 8, lite: true, hover: 1.1, n: 4, want: 8, mv: [FM('shoot', 5, 16, .55, 'EX050+EX051+EX052', { shot: 'fire' }), FM('dash', 0, 5, .4, 'EX053+EX054+EX055', { len: 6, sp: 12 })] },
  'Darkball': { slot: 'khdarkball', base: 'z', hp: 28, r: .7, speed: 4.4, dmg: 12, hover: .8, n: 3, want: 4, mv: [FM('dash', 0, 9, .5, 'EX050+EX051+EX052+EX053', { len: 9, sp: 14 }), FM('blink', 7, 18, .25, 'EX000+EX001', { hitClip: 'EX050+EX051', reach: 2.6 })] },
  'Wight Knight': { slot: 'khwight', base: 'k', hp: 22, r: .5, speed: 5, dmg: 10, n: 4, want: 3.5, mv: [FM('leap', 3, 10, .45, 'EX050+EX051+EX052', { rad: 2.4, h: 5 }), FM('whirl', 0, 4, .5, 'EX053+EX054+EX055', { dur: 1, rad: 2.4 }), FM('swipe', 0, 2.6, .35, 'EX056+EX057', { hits: [.12, .34] }), FM('dash', 4, 11, .5, 'EX081+EX082', { len: 10, sp: 15 })] },
  'Air Pirate': { slot: 'khairpirate', base: 'k', hp: 24, r: .55, speed: 4.4, dmg: 10, hover: 1.6, n: 3, want: 6, mv: [FM('dive', 3, 13, .6, 'EX050+EX051+EX052', { len: 11, sp: 14 })] },
  'Luna Bandit': { slot: 'khluna', base: 'k', hp: 26, r: .6, speed: 4.6, dmg: 10, n: 3, want: 3, mv: [FM('swipe', 0, 3, .4, 'EX000+EX001', { hits: [.15, .35], step: 3 }), FM('whirl', 0, 6, .6, 'EX050+EX051+EX052', { dur: 1.6, rad: 2.6, sp: 5 }), FM('dash', 4, 11, .5, 'EX053+EX054+EX055', { len: 10, sp: 15 })] },
  'Hook Bat': { slot: 'khhookbat', base: 'k', hp: 14, r: .5, speed: 5, dmg: 8, lite: true, hover: 2, n: 4, want: 5, mv: [FM('dive', 2, 12, .5, 'EX050+EX051+EX052+EX053', { len: 10, sp: 15 })] },
  'Bookmaster': { slot: 'khbook', base: 'f', hp: 34, r: .7, speed: 3.6, dmg: 10, hover: .6, n: 2, want: 8, mv: [FM('shoot', 4, 16, .6, 'EX050+EX051', { shot: 'orb', n: 3 }), FM('blink', 0, 4, .3, 'EX052+EX053', { away: true })] },
  'Minute Bomb': { slot: 'khbomb', base: 'k', hp: 12, r: .5, speed: 5.2, dmg: 14, lite: true, n: 4, want: 1.5, rv: 9, mv: [FM('blast', 0, 2.6, .9, 'EX050+EX051+EX052', { rad: 3 }), FM('dash', 3, 10, .4, 'EX053+EX054+EX055', { len: 8, sp: 12 })] },
  'Creeper Plant': { slot: 'khplant', base: 'f', hp: 30, r: .7, speed: 0, dmg: 9, n: 3, want: 7, root: true, mv: [FM('shoot', 3, 16, .6, 'EX050+EX051', { shot: 'seed', n: 3 }), FM('swipe', 0, 3.2, .4, 'EX081', { reach: 3.2, arc: -.9, hits: [.2] })] },
  'Lance Soldier': { slot: 'khlance', base: 'k', hp: 30, r: .55, speed: 4.4, dmg: 11, n: 3, want: 4, mv: [FM('dash', 3, 10, .55, 'EX050+EX051+EX052', { len: 8, sp: 16 }), FM('whirl', 0, 4, .5, 'EX000+EX001', { dur: 1.1, rad: 3 }), FM('swipe', 0, 4, .4, 'EX053', { reach: 4, arc: .7, hits: [.2] })] },
  'Bulky Vendor': { slot: 'khvendor', base: 'g', hp: 40, r: .8, speed: 4, dmg: 6, n: 1, want: 7, mv: [FM('leap', 2, 9, .5, 'EX006+EX007', { rad: 2.4, h: 3 })] },
  // the Nobodies
  'Sniper': { slot: 'khsniper', base: 'k', hp: 26, r: .55, speed: 4, dmg: 10, n: 3, want: 10, mv: [FM('shoot', 5, 20, .6, 'EX004', { shot: 'bolt', n: 3, gap: .18 }), FM('blink', 0, 4, .25, 'EX081', { away: true }), FM('swipe', 0, 2.6, .35, 'EX051+EX052', { hits: [.2] })] },
  'Dancer': { slot: 'khdancer', base: 'k', hp: 28, r: .55, speed: 5, dmg: 10, n: 3, want: 3.5, mv: [FM('swipe', 0, 3, .35, 'EX051+EX052+EX053', { hits: [.15, .4], step: 5 }), FM('whirl', 0, 5, .5, 'EX054+EX055', { dur: 1.4, rad: 2.6, sp: 5 }), FM('leap', 3, 9, .45, 'EX056+EX057', { rad: 2.2, h: 4 }), FM('blink', 8, 18, .3, 'EX010+EX011', { hitClip: 'EX051+EX052' })] },
  'Berserker': { slot: 'khberserker', base: 'g', hp: 60, r: .8, speed: 3.8, dmg: 15, armor: true, n: 2, want: 3.5, rv: 2, mv: [FM('swipe', 0, 3.6, .55, 'EX050+EX051', { reach: 3.6, hits: [.3] }), FM('slam', 0, 5, .7, 'EX052+EX053', { wave: true, rad: 7 })] },
  'Gambler': { slot: 'khgambler', base: 'f', hp: 34, r: .55, speed: 4, dmg: 11, n: 2, want: 7, mv: [FM('shoot', 4, 16, .55, 'EX050+EX051+EX052', { shot: 'card', n: 4, gap: .12 }), FM('whirl', 0, 5, .5, 'EX001+EX002+EX003', { dur: 1.2, rad: 2.8 }), FM('blink', 0, 3, .25, 'EX080+EX081', { away: true })] },
  'Sorcerer': { slot: 'khsorcerer', base: 'f', hp: 50, r: .7, speed: 3.6, dmg: 12, hover: .8, n: 2, want: 6, rv: 2, mv: [FM('blink', 6, 18, .3, 'EX000+EX001', { hitClip: 'EX002', reach: 3.4 }), FM('slam', 0, 5, .55, 'EX003+EX004', { rad: 4.5 }), FM('shoot', 4, 15, .6, 'EX005+EX006', { shot: 'orb', n: 4, gap: .1 })] },
  // the champions of the Olympus Coliseum
  'Cerberus': { slot: 'khcerberus', base: 'g', hp: 420, r: 2.4, speed: 2.6, dmg: 18, boss: true, rv: 2, mv: [FM('breath', 0, 7, .7, 'EX054|EX050', { reach: 7, dur: 1.6, el: 'fire' }), FM('swipe', 0, 4.4, .5, 'EX060|EX061', { reach: 4.6, hits: [.3] }), FM('leap', 5, 14, .6, 'EX058', { rad: 4, h: 6 }), FM('rain', 6, 20, .6, 'EX080', { n: 5, el: 'fire' }), FM('slam', 0, 6, .7, 'EX062', { wave: true, rad: 9 })] },   // (its moves picked by look: see bfme\tools for the sheet)
  'Hades': { slot: 'khhades', base: 'f', hp: 450, r: 1, speed: 3.8, dmg: 16, boss: true, want: 6, rv: 2, mv: [FM('shoot', 4, 18, .5, 'EX050+EX051+EX052', { shot: 'fire', n: 3, gap: .25 }), FM('breath', 0, 6, .6, 'EX053+EX054+EX055', { reach: 6, dur: 1.4, el: 'fire' }), FM('rain', 5, 18, .6, 'EX040+EX041+EX042', { n: 6, el: 'fire' }), FM('dash', 3, 14, .55, 'EX000+EX001+EX002', { len: 13, sp: 17, el: 'fire' }), FM('slam', 0, 5, .6, 'EX080+EX081+EX082', { wave: true, rad: 8 })] },
  'Hercules': { slot: 'khhercules', base: 'k', hp: 450, r: .8, speed: 4.6, dmg: 18, boss: true, want: 3, rv: 2, mv: [FM('swipe', 0, 3, .4, 'EX050+EX051+EX052', { hits: [.15, .4, .65], step: 4 }), FM('dash', 4, 12, .5, 'EX053+EX054', { len: 11, sp: 18 }), FM('slam', 0, 5, .6, 'EX055+EX056+EX057', { wave: true, rad: 8 }), FM('leap', 4, 12, .5, 'EX006+EX007+EX008', { rad: 3.4, h: 7 })] },
  'Cloud': { slot: 'khcloud', base: 'k', hp: 340, r: .6, speed: 5.4, dmg: 16, boss: true, want: 3, rv: 3, mv: [FM('swipe', 0, 3.2, .35, 'EX050+EX051+EX052', { reach: 3, hits: [.12, .35, .6], step: 5 }), FM('dash', 3, 13, .45, 'EX053+EX054', { len: 12, sp: 22 }), FM('leap', 3, 10, .45, 'EX055+EX056+EX057', { rad: 2.8, h: 7 }), FM('blink', 8, 20, .25, 'EX010+EX011', { hitClip: 'EX050+EX051', reach: 3 })] },
  'Leon': { slot: 'khleon', base: 'k', hp: 340, r: .6, speed: 4.8, dmg: 16, boss: true, want: 3, rv: 3, mv: [FM('swipe', 0, 3.2, .4, 'EX050+EX051+EX052', { reach: 3.2, hits: [.15, .4], step: 4 }), FM('shoot', 5, 16, .55, 'EX040+EX041', { shot: 'orb', n: 1, el: 'fire' }), FM('dash', 3, 12, .5, 'EX081', { len: 11, sp: 18 })] },
  'Yuffie': { slot: 'khyuffie', base: 'f', hp: 240, r: .55, speed: 5.6, dmg: 12, boss: true, want: 8, rv: 3, mv: [FM('shoot', 4, 18, .45, 'EX050+EX051', { shot: 'star', n: 2, gap: .3 }), FM('blink', 0, 5, .25, 'EX010+EX011+EX012', { away: true, hitClip: 'EX050+EX051' }), FM('rain', 6, 18, .6, 'EX040', { n: 5, el: 'star' })] },
};
// --- Overlord's (2007): file, its model; sc, its size (Overlord's own units are kept, so each stands beside the others as big as it was in Overlord);
//     anims: OV_A(idle, run, hit, death), which of its own moves plays for what. Its attacks name its own moves
const OV_RX = s => new RegExp('^(' + s + ')$', 'i'), OV_A = (idle, walk, hit, die) => ({ idle: OV_RX(idle), walk: OV_RX(walk), attack: OV_RX('NONE'), hit: OV_RX(hit), die: OV_RX(die) });
const OV_STRIKE = 'Strike_Single_HIGH|Strike_Single_MID|Strike_Single_LOW';   // (every humanoid has Overlord's shared moves too)
const OV_FOES = {
  // the creatures of the fields, the woods and the swamps
  'Ram': { file: 'sheep_ram', base: 'k', hp: 10, r: .5, speed: 4.6, dmg: 6, n: 4, want: 4, anims: OV_A('idle_look', 'move_run', 'hitpose', 'Die'), mv: [FM('dash', 3, 11, .6, 'attack_charge', { len: 10, sp: 13 }), FM('swipe', 0, 2.4, .35, 'attack_high|attack_low', { hits: [.25] })] },
  'Rat': { file: 'rat', base: 'k', hp: 6, r: .4, speed: 5.4, dmg: 5, lite: true, n: 6, want: 2, anims: OV_A('Rat_idle', 'Rat_Run', 'Rat_shock', 'Rat_die1'), mv: [FM('swipe', 0, 2, .25, 'Bite|Bite_High', { hits: [.15], step: 5 }), FM('leap', 2.5, 6, .35, 'Bite_High', { rad: 1.6, h: 2 })] },
  'Beetle': { file: 'green_beetle', base: 'k', hp: 14, r: .6, speed: 4, dmg: 7, n: 4, want: 3, anims: OV_A('Idle_15fps', 'Run', 'Hitframe', 'New_Death_02'), mv: [FM('swipe', 0, 2.4, .4, 'Bite_atack_02', { hits: [.25] }), FM('breath', 0, 5, .6, 'Flame_attack08', { reach: 5, dur: 1.2, el: 'fire' })] },
  'Bobo Bird': { file: 'bobobird', base: 'k', hp: 10, r: .5, speed: 4.8, dmg: 6, n: 4, want: 3, anims: OV_A('Idle_Basic', 'Move_Run', 'HITpose', 'Death'), mv: [FM('swipe', 0, 2.4, .3, 'Strike_HIGH|Strike_MID|Strike_LOW', { hits: [.2] }), FM('leap', 3, 9, .45, 'Move_JumpToFly1', { rad: 2, h: 4 })] },
  'Toad': { file: 'toad11', base: 'k', hp: 16, r: .7, speed: 3.6, dmg: 9, n: 3, want: 4, anims: OV_A('Idle', 'Run', 'Hit', 'Die'), mv: [FM('leap', 3, 10, .4, 'Jump_Start+Jump_Fly+Jump_land', { rad: 2.4, h: 5 }), FM('swipe', 0, 4.5, .4, 'Tongue', { reach: 4.5, arc: .8, hits: [.25] })] },
  'Wisp': { file: 'whisp11', base: 'i', hover: 1.4, hp: 9, r: .4, speed: 4, dmg: 6, lite: true, n: 4, want: 8, anims: OV_A('whisp_fly', 'whisp_fly', 'whisp_fly', 'whisp_fly'), mv: [FM('shoot', 4, 15, .5, 'whisp_fly', { shot: 'ice', n: 3 }), FM('dash', 0, 6, .4, 'whisp_fly', { len: 7, sp: 12 })] },
  'Slug': { file: 'slog_normal', base: 'g', hp: 50, r: 1.4, speed: 2.2, dmg: 12, armor: true, n: 2, want: 4, anims: OV_A('slog_idle_standard', 'slog_walk', 'slog_hit_pose', 'slog_die'), mv: [FM('swipe', 0, 3.2, .5, 'slog_punch', { reach: 3.2, hits: [.3] }), FM('shoot', 4, 12, .6, 'slog_punch', { shot: 'bomb', el: 'poison' })] },
  'Pumpkin': { file: 'pumpkin', base: 'k', hp: 12, r: .5, speed: 4.2, dmg: 7, n: 4, want: 3, anims: OV_A('idle', 'run', 'hit', 'death'), mv: [FM('swipe', 0, 2.4, .3, 'strike01|strike02', { hits: [.22] }), FM('leap', 3, 8, .4, 'idleattack', { rad: 2, h: 3.5 })] },
  'Rolling Beast': { file: 'rolling_beast_lod_0', base: 'g', hp: 45, r: 1, speed: 3.4, dmg: 12, armor: true, front: true, n: 2, want: 6, anims: OV_A('idle_combat', 'walk', 'hitpose', 'die'), mv: [FM('dash', 4, 16, .8, 'Charge_startup_straigth_v02+roll_move+Charge_roll_out_normal', { len: 16, sp: 15, steer: 1.5 }), FM('swipe', 0, 3, .45, 'attack_bite|attack_slash', { reach: 2.8, hits: [.25] })] },
  'Unicorn': { file: 'bloody_unicorn_lod_0', base: 'g', hp: 45, r: 1, speed: 5, dmg: 13, n: 2, want: 5, anims: OV_A('Idle_Combat', 'N_move_run', 'N_get_hit_backwards', 'N_death_sideways'), mv: [FM('dash', 4, 14, .6, 'Move_Charge', { len: 13, sp: 16 }), FM('swipe', 0, 3, .45, 'N_strike_back_kick|N_strike_doube_kick|N_strike_toss_L|N_strike_toss_R', { reach: 3, hits: [.25] })] },
  // the folk of the Shire and the towns, and the dead
  'Halfling': { file: 'halfling_regular', base: 'k', hp: 9, r: .4, speed: 4.4, dmg: 6, lite: true, n: 6, want: 3, anims: OV_A('fight_idle', 'run', 'hit', 'die'), mv: [FM('swipe', 0, 2.2, .3, 'strike_high|strike_middle|strike_low', { hits: [.2] }), FM('shoot', 5, 13, .5, 'trower_trow', { shot: 'bomb', rad: 1.6 })] },
  'Peasant': { file: 'peasanta', base: 'k', hp: 10, r: .45, speed: 4.2, dmg: 6, lite: true, n: 5, want: 3, anims: OV_A('Idle_PassiveCombat', 'Move_Run_withweapon', 'HIT_Front', 'Death_Fast'), mv: [FM('swipe', 0, 2.4, .35, OV_STRIKE, { hits: [.22] }), FM('dash', 2.5, 6, .4, 'Strike_Single_Stab', { len: 4, sp: 10 })] },
  'Zombie': { file: 'old_rig_zombie_a', base: 'k', hp: 16, r: .45, speed: 2.6, dmg: 8, n: 5, want: 1.8, rv: 6, anims: OV_A('Idle_Basic', 'Move_Walk_Wobbly', 'HIT_Front', 'Death_Fast'), mv: [FM('swipe', 0, 2.4, .45, 'Strike_Punch_HIGH|Strike_Punch_MID|Strike_Punch_LOW', { hits: [.28] })] },
  'Scarecrow': { file: 'scarecrow', base: 'k', hp: 22, r: .5, speed: 3.8, dmg: 9, n: 3, want: 3, anims: OV_A('idle', 'run', 'hitfrontward', 'deathforward'), mv: [FM('swipe', 0, 2.6, .35, OV_STRIKE, { hits: [.22] }), FM('whirl', 0, 4, .5, 'Strike_Slave_Strike_HIGH2+Strike_Slave_Strike_MID2', { dur: 1, rad: 2.4 })] },
  // the dwarves, the elves, the raiders and the Skull Tribe
  'Dwarf': { file: 'dwarf', base: 'k', hp: 24, r: .5, speed: 3.6, dmg: 9, n: 4, want: 4, anims: OV_A('idle02', 'DwarfRun', 'Hit', 'Die'), mv: [FM('swipe', 0, 2.6, .4, 'Strike_A|Strike_B', { hits: [.25] }), FM('shoot', 7, 16, .6, 'Strike_Crossbow', { shot: 'bolt' }), FM('breath', 0, 5.5, .6, 'flame_attack_Start+flame_attack_Loop+flame_attack_End', { reach: 5.5, dur: 1.4, el: 'fire' }), FM('shoot', 4, 12, .6, 'Trow', { shot: 'bomb' })] },
  'Elf': { file: 'ghostelf', base: 'f', hp: 18, r: .45, speed: 4.2, dmg: 8, n: 3, want: 8, anims: OV_A('Idle_Combat', 'Move_Run_withweapon', 'GetHit_Backward', 'Death'), mv: [FM('shoot', 5, 16, .6, 'Strike_Magic', { shot: 'ice', n: 3 }), FM('swipe', 0, 2.6, .35, 'Strike_High_Left|Strike_Medium_Right', { hits: [.2] }), FM('blink', 9, 20, .3, 'Strike_Magic', { hitClip: 'Strike_High_Left' })] },
  'Raider': { file: 'raider', base: 'k', hp: 20, r: .5, speed: 4.6, dmg: 9, n: 4, want: 4, anims: OV_A('Idle_Attack', 'Run', 'HitFront', 'DeathBackward'), mv: [FM('swipe', 0, 2.6, .35, 'Strike_High|Strike_Mid|Strike_Low', { hits: [.22] }), FM('shoot', 5, 13, .55, 'Bomb_Trow', { shot: 'bomb' }), FM('leap', 3, 8, .4, 'JumpUp+JumpIdle+jumpDown', { rad: 2, h: 4 })] },
  'Skull Tribe': { file: 'boar_1', base: 'k', hp: 24, r: .6, speed: 4, dmg: 11, n: 3, want: 4, anims: OV_A('Idle_Boar', 'Run_Boar', 'Boar_Hit', 'Die_Boar'), mv: [FM('swipe', 0, 2.6, .4, 'Strike_Boar', { hits: [.25] }), FM('slam', 0, 4, .6, 'Shockwave_Deer', { wave: true, rad: 6 }), FM('shoot', 6, 14, .6, 'Shoot_Rat', { shot: 'bolt' })] },
  // the Red Cloaks and the paladins of the Empire
  'Red Cloak': { file: 'priest_red', base: 'f', hp: 20, r: .45, speed: 3.8, dmg: 9, n: 3, want: 8, anims: OV_A('combat_idle2', 'Run', 'Paladin_Hit', 'death_backwards'), mv: [FM('shoot', 5, 16, .6, 'strike_A_1', { shot: 'fire', n: 2, gap: .3 }), FM('slam', 0, 4, .6, 'shockwave5', { wave: true, rad: 7 }), FM('dash', 4, 12, .6, 'charge_start+charge+charge_stop', { len: 11, sp: 13 })] },
  'Paladin': { file: 'paladin', base: 'k', hp: 40, r: .6, speed: 3.6, dmg: 12, armor: true, n: 2, want: 3, rv: 2, anims: OV_A('Paladin_Idle', 'Paladin_Run', 'Paladin_Hit', 'Paladin_Dead'), mv: [FM('swipe', 0, 2.8, .45, 'Paladin_strike|strike_A_1', { hits: [.25] }), FM('dash', 4, 13, .6, 'Paladin_Charge_Start+Paladin_Charge_Run+Paladin_Charge_Stop', { len: 12, sp: 14 }), FM('slam', 0, 4, .6, 'shockwave5', { wave: true, rad: 7, el: 'light' })] },
  // the trolls, the fallen and the succubi
  'Troll': { file: 'forest_troll1', base: 'g', hp: 80, r: 1.3, speed: 2.8, dmg: 14, armor: true, n: 1, want: 3, rv: 2, anims: OV_A('Idle_basic', 'Move_Run_withweapon|Move_Walk', 'HitPose', 'DeathLong'), mv: [FM('swipe', 0, 3.6, .55, 'strike_mid_L|strike_low_R|strike_low_L', { reach: 3.6, hits: [.3] }), FM('slam', 0, 6, .8, 'skill_shockwave', { wave: true, rad: 8 })] },
  'Fallen Knight': { file: 'fallen_kinight', base: 'k', hp: 80, r: .7, speed: 3.4, dmg: 14, armor: true, n: 1, want: 3, rv: 2, anims: OV_A('IdleAttack', 'Run', 'HitBack', 'DeathForward'), mv: [FM('swipe', 0, 3, .45, 'SlashHigh+SlashMid+SlashLow', { hits: [.2, .5, .8], step: 3 }), FM('whirl', 0, 4, .6, 'IdleAttack', { dur: 1.3, rad: 3 }), FM('shoot', 5, 12, .5, 'Taunt_Spit', { shot: 'bomb', el: 'poison' })] },
  'Succubus': { file: 'succubus', base: 'k', hp: 55, r: .6, speed: 4.6, dmg: 12, n: 2, want: 4, anims: OV_A('Idle_Combat', 'Move_Walk', 'GetHit_Backward', 'Death_Backward'), mv: [FM('swipe', 0, 2.8, .35, 'Strike_WingBeat|Strike_SpinKick', { hits: [.22] }), FM('dive', 4, 12, .55, 'Idle_Dive+Strike_WingBeat_Both', { len: 10, sp: 14 }), FM('shoot', 6, 15, .6, 'Shootup', { shot: 'fire', n: 2, gap: .3 })] },
  // the champions
  'Dwarf King': { file: 'dwarf_king', base: 'k', hp: 260, r: .7, speed: 3.6, dmg: 15, boss: true, want: 3.5, rv: 3, anims: OV_A('King_Idle', 'DwarfRun', 'Hit', 'King_dead'), mv: [FM('swipe', 0, 3, .45, 'King_strike|Warrior_BIG_Strike', { reach: 3, hits: [.3] }), FM('breath', 0, 6, .6, 'flame_attack_Start+flame_attack_Loop+flame_attack_End', { reach: 6, dur: 1.6, el: 'fire' }), FM('shoot', 5, 14, .6, 'Trow', { shot: 'bomb', n: 2, gap: .35 }), FM('slam', 0, 4, .6, 'Warrior_Strike_03', { wave: true, rad: 7 })] },
  'Melvin Underbelly': { file: 'halfling_boss', base: 'g', hp: 280, r: 1.5, speed: 3, dmg: 16, boss: true, want: 4, rv: 2, anims: OV_A('Idle_04', 'Walk_01', 'Hitpose', 'Drop_Dead'), mv: [FM('dash', 4, 16, .8, 'Roll_in_Startup+Roll_in+Roll_out_2', { len: 16, sp: 15, steer: 1.4 }), FM('swipe', 0, 3.4, .5, 'strike_single|strike_doubel', { reach: 3.4, hits: [.3] }), FM('slam', 0, 5, .6, 'shock', { wave: true, rad: 7 })] },
  'Kahn': { file: 'warrior2', base: 'k', hp: 340, r: .8, speed: 3.8, dmg: 18, boss: true, want: 3.4, rv: 3, anims: OV_A('Idle', 'Walk2', 'Hit', 'deathForward'), mv: [FM('swipe', 0, 3.2, .45, 'Strike_high|Strike_low|Strike_Vertical', { reach: 3.2, hits: [.28] }), FM('whirl', 0, 4.5, .6, 'StrikeHigh_360|StrikeLow_360', { dur: 1.2, rad: 3.4 }), FM('slam', 0, 5, .7, 'Shockwave', { wave: true, rad: 8 })] },
  'Rock Giant': { file: 'rock_giant_lod_1', base: 'g', hp: 400, r: 2.2, speed: 2.6, dmg: 20, boss: true, want: 4, rv: 2, anims: OV_A('idle_fists|idle', 'walk', 'Hurt', 'N_Death'), mv: [FM('swipe', 0, 4.6, .6, 'punch|smash', { reach: 4.6, hits: [.35] }), FM('slam', 0, 7, .8, 'N_smash', { wave: true, rad: 10 }), FM('shoot', 6, 18, .7, 'N_Throw_close', { shot: 'rock' })] },
  'Water Serpent': { file: 'water_serpent_mesh_lod_01', base: 'g', hp: 380, r: 2.4, speed: 2.6, dmg: 16, boss: true, want: 5, rv: 2, anims: OV_A('Idle_Combat', 'Move_Walk', 'GetHit_High', 'Death_OnGround'), mv: [FM('swipe', 0, 5, .5, 'Strike_Snap_Near_OnGround|Strike_Snap_Near_High_OnGround', { reach: 5, arc: .6, hits: [.3] }), FM('swipe', 4, 9, .6, 'Strike_Snap_Far_OnGround|Strike_Snap_Far_High_OnGround', { reach: 9, arc: .85, hits: [.35] }), FM('breath', 0, 8, .6, 'Strike_Poison_OnGround', { reach: 8, dur: 1.4, el: 'poison' }), FM('slam', 0, 6, .6, 'Strike_Tail_Sweep_OnGround', { rad: 6 })] },
  'Sand Worm': { file: 'sandworm', sc: .5, base: 'z', hp: 360, r: 2.4, speed: 3.4, dmg: 18, boss: true, want: 5, rv: 2, anims: OV_A('Idle_Combat', 'Idle_Combat', 'Hurt', 'Death'), mv: [FM('sink', 6, 20, .4, 'Strike_Near_Low', { rad: 3.4 }), FM('swipe', 0, 6, .55, 'Strike_Near_High|Strike_Near_Low', { reach: 6, hits: [.35] }), FM('shoot', 6, 16, .6, 'Strike_Far_High|Strike_Far_Low', { shot: 'rock' })] },
  'Overseer': { file: 'overseer_eye51', base: 'f', hover: 1.5, hp: 320, r: 1.6, speed: 3, dmg: 15, boss: true, want: 8, rv: 3, anims: OV_A('Overseer_BasicIdle', 'Fly2', 'Hit_anim2', 'Overseer_Dead3'), mv: [FM('shoot', 4, 18, .55, 'Overseer_AttackAnim', { shot: 'fire', n: 3, gap: .2 }), FM('rain', 5, 18, .6, 'Summon', { n: 5, el: 'fire' }), FM('dash', 0, 6, .5, 'Overseer_AttackAnim', { len: 8, sp: 12 })] },
  'War Machine': { file: 'dwarf_machine', sc: .8, base: 'g', hp: 420, r: 2.4, speed: 3.2, dmg: 20, armor: true, front: true, boss: true, want: 6, rv: 2, anims: OV_A('Move', 'Move', 'Hit_animatie', 'Panic'), mv: [FM('dash', 4, 18, .8, 'Charge_start+Charge_attack+Charge_slowdown', { len: 16, sp: 14, steer: 1 }), FM('breath', 0, 7, .7, 'Flamer_In+Flamer_attack+Flamer_Out', { reach: 7, dur: 1.8, el: 'fire' })] },
  'The Wizard': { file: 'wizard', base: 'f', hp: 440, r: 1, speed: 3.6, dmg: 18, boss: true, want: 7, rv: 3, anims: OV_A('Wizard_Idle_Basic', 'Wizard_Foot_Walk', 'Wizard_Hit', 'Wizard_Death'), mv: [FM('shoot', 4, 18, .5, 'Wizard_Strike', { shot: 'fire', n: 3, gap: .2 }), FM('slam', 0, 5, .6, 'Wizard_Shockwave', { wave: true, rad: 9 }), FM('whirl', 0, 6, .6, 'Wizard_Whirlwind_Start+Wizard_Whirlwind_Idle+Wizard_Whirlwind_End', { dur: 2, rad: 3.6, sp: 4.5 }), FM('rain', 6, 20, .7, 'Wizard_Awaiting_FinalStrike', { n: 6, el: 'thunder' })] },
  'The Reaper': { file: 'reaper', base: 'g', hp: 440, r: 1.6, speed: 3.6, dmg: 18, boss: true, want: 4, rv: 3, anims: OV_A('idle01|idle_attack_N', 'run', 'hit', 'death'), mv: [FM('swipe', 0, 4.2, .5, 'strike_high|strike_mid|strikelow', { reach: 4.2, arc: -.2, hits: [.3] }), FM('rain', 5, 18, .6, 'summon', { n: 5, el: 'dark' }), FM('blink', 7, 20, .3, 'idle_attack_N', { hitClip: 'strike_high', reach: 4 })] },
  'The Forgotten God': { file: 'forgotten_god', sc: .35, base: 'g', hp: 650, r: 4, speed: .8, dmg: 22, armor: true, boss: true, want: 7, rv: 2, anims: OV_A('Idle2', 'Idle2', 'Rock_Hit', 'Forgotten_Dead'), mv: [FM('swipe', 0, 9, .7, 'Strike_Left5|Strike_Right', { reach: 9, arc: -.4, hits: [.4] }), FM('slam', 0, 12, .9, 'Shockwave_start+Shockwave_end', { wave: true, rad: 13 }), FM('rain', 6, 24, .7, 'Forgotten_Dead_Flame', { n: 7, el: 'fire' })] },
};
for (const n in OV_FOES) { const f = OV_FOES[n]; f.slot = 'ov_' + f.file + (f.sc ? '_' + f.sc : ''); }
const CUP_FOES = { ...KH2_FOES, ...OV_FOES }, FOE_GROW = 1.1;   // (every Colosseum foe a tenth bigger than its game made it)
for (const n in OV_FOES) { const f = OV_FOES[n]; f.hp = Math.round(f.hp * (f.boss ? 1.6 : 3.2)); f.dmg = Math.round(f.dmg * 1.3); f.agg = true; }   // (Overlord's too)
for (const n in KH2_FOES) { const f = KH2_FOES[n]; f.hp = Math.round(f.hp * (f.boss ? 1.6 : 3.2)); f.dmg = Math.round(f.dmg * 1.4); f.rv = Math.min(f.rv ?? 3, f.lite ? 3 : 2); f.agg = true; }   // (KH II's foes: tougher, harder-hitting, quicker to strike back)
for (const n in CUP_FOES) { const f = CUP_FOES[n]; f.n = f.n || 1; if (f.boss || f.r >= 1.2) f.heavy = true; if (f.boss) f.armor = true; }
// --- the Colosseum's two rolls: a round for each kind of foe, in the order above; choose where to start (see openSeeds)
const KH_CUPS = [['KINGDOM HEARTS II', 'KINGDOM HEARTS', KH2_FOES], ['OVERLORD', 'OVERLORD', OV_FOES]].map(([name, game, F]) => ({ name, game,
  seeds: Object.entries(F).map(([k, f], i) => ({ n: i + 1, team: (f.boss ? 'CHAMPION: ' : '') + k.toUpperCase(), all: [[k, f.n]], wave: Array(f.n).fill(k) })) }));
const ARENA_TRIALS = [
  { name: 'THE ORC TRIAL', sub: 'ORCS AND ARCHERS · 5 ROUNDS', rounds: [['o', 'o', 'o'], ['o', 'o', 'M', 'o'], ['M', 'M', 'o', 'o', 'o'], ['Q', 'o', 'o', 'M'], ['R', 'o', 'o']] },
  { name: 'THE TRIAL OF ISENGARD', sub: 'URUK-HAI · 6 ROUNDS · LURTZ', rounds: [['u', 'u', 'o'], ['s', 'u', 'a'], ['p', 'p', 'u'], ['b', 'a', 'a', 'u'], ['j', 'j', 's', 'c'], ['L']] },
  { name: 'THE TRIAL OF MORDOR', sub: 'THE DARK LORD\'S HOSTS · 6 ROUNDS · A TROLL', rounds: [['o', 'M', 'w'], ['E', 'E', 'H'], ['n', 'w', 'w'], ['Q', 'H', 'E', 'M'], ['R', 'n', 'j', 'E'], ['A']] },
  { name: 'THE TRIAL OF SHADOWS', sub: 'BLACK RIDERS AND BEASTS · 5 ROUNDS · THE WITCH-KING', rounds: [['n', 'w'], ['n', 'n', 'w', 'w'], ['T'], ['n', 'n', 'n', 'j'], ['W']] },
  { name: 'THE BARROW TRIAL', sub: 'SHADES AND WIGHTS OF THE BARROW-DOWNS · 7 ROUNDS · THE BARROW-KING', rounds: [['z', 'z', 'z', 'z'], ['z', 'z', 'k', 'k'], ['f', 'i', 'z', 'z'], ['g', 'z', 'z'], ['k', 'k', 'f', 'i'], ['g', 'g', 'z', 'z', 'z'], ['Y']] },
  { name: 'THE GAUNTLET', sub: 'EVERYTHING · 13 ROUNDS · THE BALROG', rounds: [['o', 'o', 'o', 'o'], ['z', 'z', 'z', 'z', 'z'], ['u', 'M', 'a'], ['w', 'w', 'n'], ['k', 'k', 'f', 'i'], ['s', 'p', 'Q'], ['E', 'H', 'j', 'j'], ['g', 'b', 'b'], ['c', 'R'], ['n', 'n', 'n', 'w'], ['T'], ['Y'], ['B']] },
];
const LEVELS = [
  {
    name: 'THE FIRST CIRCLE', sub: 'RIDE OF SHADOWFAX', loc: 'mt', next: 'CLIMB TO THE SECOND CIRCLE', R: 50, Y0: 0, base: -26, wallH: 12, fog: 0x2c1a48, ride: true,
    floors: [[-16.6, 46, -3.5], [50.5, 80, -3.5], [80, 98, .4], [98, 124, -3.5], [128.5, 140, -3.5], [144.5, 205, -3.5], [205, 222, -.4], [227, 258, -3.5], [262.5, 1e9, -3.5]],
    pillars: [],
    bars: [[18, -3.5, .3], [26, -.3, 3.5], [34, -3.5, 3.5], [40, .8, 3.5], [58, -3.5, -.5], [64, .5, 3.5], [72, -3.5, 3.5], [104, -3.5, .2], [110, -.2, 3.5], [117, -3.5, 3.5], [133, -3.5, 3.5],
      [152, -1.5, 3.5], [160, -3.5, .8], [168, -3.5, 3.5], [180, -.5, 3.5], [190, -3.5, -.3], [212, .9, 3.5], [233, -3.5, 3.5], [240, -3.5, .3], [247, -.3, 3.5], [270, -3.5, .5], [277, -.5, 3.5], [284, -3.5, 3.5]],
    dz: [{ s0: 48, s1: 100, int: 2.7 }, { s0: 205, s1: 286, int: 2.3, multi: 240 }], d3: 222,
    balrogs: [{ r0: 146, r1: 203, seq: ['smash', 'crack', 'smash', 'sweep', 'smash', 'crack'] }],
    content() {
      crateList([
        ['b', 8, 0], ['b', 10, 0], ['b', 12, 0], ['q', 22, 2.2], ['r', 30, -2.4], ['b', 37, -2], ['b', 37, 2], ['p', 44, 0],
        ['b', 53, -2], ['b', 55, -2], ['b', 61, 2], ['c', 68, 0], ['t', 76, 1.5], ['b', 76, -1.5],
        ['b', 84, 2.4], ['b', 88, 2.4], ['q', 92, 2.4], ['l', 95, 2.8], ['b', 101, 2], ['n', 114, -2], ['b', 114, 2], ['b', 121, 0],
        ['r', 136.5, 2], ['c', 148, 0], ['b', 156, 2], ['b', 164, -2], ['q', 174, 0], ['t', 185, -2], ['b', 186, 2], ['p', 196, 0],
        ['b', 208, 2.4], ['b', 216, 2.6], ['q', 219, 1.6], ['c', 230, 0], ['b', 236.5, 2], ['b', 244, -2], ['b', 255, -1.5], ['b', 255, 1.5],
        ['n', 268, 2], ['r', 273, -2], ['b', 281, 2], ['q', 288, 0], ['b', 292, -2], ['b', 292, 2],
      ]);
      aLine(3, 6.5, 0, .8, 5); aLine(14, 16, 0, .8, 3); aArc(30.5, 37.5, -.5, .8, 2.6, 7); aArc(42.5, 52, 0, .8, 3, 8);
      aLine(56, 62, 0, .8, 6); aArc(68.5, 75.5, 0, .8, 2.6, 6); aLine(82, 96, 1.2, .8, 10); aArc(113.5, 120.5, -.8, .8, 2.6, 6);
      aArc(121.5, 129, 0, .8, 3, 7); aArc(130, 136, 0, .8, 2.6, 5); aArc(137.5, 146, 0, .8, 3, 7);
      aLine(150, 155, -2.5, .8, 5); aArc(164.5, 171.5, .5, .8, 2.6, 6); aLine(176, 183, -1.2, .8, 6); aLine(192, 202, 1, .8, 7);
      aLine(206, 211, .2, .8, 4); aArc(218, 228.5, .5, .8, 3, 8); aArc(229.5, 236.5, 0, .8, 2.6, 6); aLine(241, 243.5, 1.5, .8, 3); aLine(248, 251, -1.5, .8, 3);
      aArc(253.5, 264, 0, .8, 3.2, 8); aArc(280.5, 287.5, 0, .8, 2.6, 6); aLine(289, 295, 0, .8, 5);
      addOrc('grunt', 24, -2);
      addOrc('archer', 54, 2.8);
      addOrc('grunt', 61, -1.4, { patrol: { ax: 'x', amp: 1.4, sp: 1.6 } });
      addOrc('grunt', 100, -3, { ladder: true }); addOrc('archer', 106, 2.8); addOrc('grunt', 120, -3, { ladder: true });
      addOrc('grunt', 156, -2.6);
      addOrc('grunt', 164, 2, { patrol: { ax: 'x', amp: 1.2, sp: 1.8 } });
      addOrc('grunt', 175, -3, { ladder: true }); addOrc('grunt', 195, -3, { ladder: true });
      addOrc('archer', 210, 3);
      addOrc('grunt', 244, 1, { patrol: { ax: 'x', amp: 1.2, sp: 2 } });
      addOrc('archer', 266, -2.8);
      addOrc('grunt', 289, 0, { patrol: { ax: 'x', amp: 2, sp: 1.8 } });
    },
  },
  {
    name: 'THE SECOND CIRCLE', loc: 'mt', next: 'CLIMB TO THE CITADEL', R: 33, Y0: 22, base: -10, wallH: 12, fog: 0x34183e,
    floors: [[-16.6, 40, -3.5], [50, 92, -3.5], [104, 128, -3.5], [128, 140, .6], [140, 158, -3.5], [161.5, 1e9, -3.5]],
    pillars: [[42.6, 44.4, -1.6, 1.2, 0], [46.4, 48.2, .2, 3.0, .8]],
    dz: [{ s0: 15, s1: 50, int: 2.6 }, { s0: 88, s1: 140, int: 2.2, multi: 112 }, { s0: 142, s1: 180, int: 2.8 }], d3: 80,
    balrogs: [
      { r0: 52, r1: 92, seq: ['smash', 'crack', 'sweep', 'smash', 'sweep', 'crack'] },
      { chase: true, r0: 142, r1: 180 },
    ],
    content() {
      addPlat(95, 0, 0, { ax: 1.9, sp: 1.4 });
      addPlat(99, .2, 0, { crumble: true });
      addPlat(102, 0, -.4, { ay: .8, sp: 1.8, ph: .5 });
      crateList([
        ['b', 6, -1.5], ['b', 6, 0], ['b', 6, 1.5], ['q', 10, 2.4], ['bo', 13, -2.2], ['t', 17, 0], ['b', 18, -2], ['b', 18, 2],
        ['r', 22, 2.4], ['b', 26, -2.5], ['b', 26, -2.5, 1], ['q', 26, -2.5, 2], ['n', 30, 1], ['b', 31, -1], ['c', 35, 0],
        ['b', 43.5, -.2], ['q', 47.3, 1.6],
        ['b', 53, 1], ['b', 54, 1], ['t', 58, -2], ['b', 62, 2.4], ['b', 63, 2.4], ['p', 67, 0], ['i', 72, 1.8], ['i', 72, 1.8, 1],
        ['b', 77, -2], ['bo', 81, 0], ['b', 85, 2.4], ['n', 88, -1],
        ['c', 106, -1.5], ['b', 110, 2], ['b', 111, 2], ['t', 114, -2], ['r', 118, 0], ['b', 122, -2.5], ['b', 122, 2.5], ['q', 126, 2.6],
        ['b', 131, 2.2], ['n', 134, 1.4], ['b', 137, 2.6], ['c', 141, 1.5], ['p', 143, -1.5],
        ['b', 148, 1.5], ['b', 152, -1.5], ['n', 155, 0], ['q', 165, 0], ['b', 169, -2], ['b', 172, 2], ['n', 175, 0], ['t', 178, -1.5],
        ['q', 183, 0], ['ib', 186, -2.5], ['l', 186, -2.5, 4.6], ['b', 188, 2],
      ]);
      aLine(2, 5, 0, .7, 4); aLine(13, 13, -2.2, 3.6, 1); aLine(13, 13, -2.2, 4.5, 1); aLine(13, 13, -2.2, 5.4, 1);
      aLine(20, 24, 0, .7, 5); aArc(40, 42.6, 0, .7, 2, 4); aArc(44.4, 46.4, .7, .7, 2, 3); aArc(48.2, 50.2, 1.5, 1.6, 1.5, 3);
      aLine(55, 60, 0, .7, 6); aLine(81, 81, 0, 4.4, 1); aLine(81, 81, 0, 5.3, 1); aArc(92, 94, 0, .7, 2, 3); aArc(96, 98, 0, .7, 2, 3);
      aArc(100, 101, 0, .7, 1.5, 2); aArc(103, 104.5, 0, .7, 1.5, 3); aLine(128.5, 139.5, 2, .7, 9); aLine(143, 147, 0, .7, 5);
      aArc(158, 161.5, 0, .7, 2.3, 5); aLine(166, 170, 1, .7, 5); aLine(180, 185, 0, .7, 6);
      addOrc('grunt', 9, 0, { patrol: { ax: 'x', amp: 2, sp: 1.5 } });
      addOrc('archer', 20, 2.6);
      addOrc('grunt', 28, 0, { patrol: { ax: 's', amp: 1.6, sp: 1.2 } });
      addOrc('grunt', 37, -3, { ladder: true });
      addOrc('grunt', 52, 0, { patrol: { ax: 'x', amp: 2.2, sp: 1.8 } });
      addOrc('grunt', 57, -3, { ladder: true }); addOrc('grunt', 64, -3, { ladder: true });
      addOrc('archer', 70, -2.4); addOrc('archer', 72, 1.8, { y: 2 });
      addOrc('grunt', 78, 1, { patrol: { ax: 'x', amp: 1.8, sp: 2 } });
      addOrc('grunt', 84, -3, { ladder: true });
      addOrc('grunt', 110, 0, { patrol: { ax: 'x', amp: 2, sp: 2.2 } });
      addOrc('archer', 116, 2.6); addOrc('grunt', 121, 0);
      addOrc('grunt', 124, -3, { ladder: true });
      addOrc('grunt', 133, 2.2, { patrol: { ax: 's', amp: 1.5, sp: 1.3 } });
      addOrc('archer', 146, -2.4);
      addOrc('grunt', 150, 0, { patrol: { ax: 'x', amp: 2, sp: 2.4 } });
      addOrc('grunt', 163, 1, { patrol: { ax: 'x', amp: 1.6, sp: 2.6 } });
      addOrc('grunt', 171, 0);
      addOrc('archer', 187, 2.4);
    },
  },
  {
    // a Kingdom Hearts boss fight with Sauron in the Court of the Fountain at the top of the city (on a straight frame laid over the old round court)
    straight: true, roam: true, kh: true, name: 'THE CITADEL', sub: 'BEWARE THE DARK LORD', loc: 'mt', theme: 'citadel', next: 'RETURN TO THE MAP', R: 40, Y0: 44, CX: -40, CZ: 21, base: -10, wallH: 0, fog: 0x3a1424, winTitle: 'SAURON IS OVERTHROWN!',
    field: [-14.5, 14.5, -14.5, 14.5], start: [-10, 0],
    layout: { blocks: [[-1, 1, -1, 1, 12], ...Array.from({ length: 40 }, (_, k) => { const a = k / 40 * TAU, s = Math.cos(a) * 14.6, x = Math.sin(a) * 14.6; return [s - 1.2, s + 1.2, x - 1.2, x + 1.2, 6]; })],
      plazas: [{ s: 0, x: 0, y: 0, r: 13, waves: [['X']], title: 'THE COURT OF THE FOUNTAIN', boss: true, last: true, breach: [0, 0], bossHp: 1150, noAdds: true }] },
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { for (const [k, s, x] of [['q', -11, 5], ['su', -11, -5], ['b', 11, 0]]) addCrate(k, s, x, 0, 4); },
  },
  // ---- one level for each of the other places on the map; each ring sits far out on its own so they never see each other ----
  {
    // a Kingdom Hearts level like Helm's Deep: up the lane through Hobbiton, over the Water, round the Party Field to Bag End (see HOBBITON)
    straight: true, roam: true, kh: true, stepUp: true, camWalls: true, name: 'HOBBITON', sub: 'THE BLACK RIDERS', loc: 'shire', theme: 'shirekh', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 5000, CZ: 0, base: -6, wallH: 0, winTitle: 'KHAMÛL FLEES THE SHIRE!',
    ...shireLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { shireContent(this); },
  },
  {
    // the hidden valley, rebuilt like the film's model: over the gorge, up the terraces to the Last Homely House; find the
    // other eight of the Fellowship, who follow Gandalf once found (see RIVENDELL)
    straight: true, roam: true, stepUp: true, camWalls: true, name: 'RIVENDELL', sub: 'THE FELLOWSHIP OF THE RING', loc: 'riv', theme: 'rivkh', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 10000, CZ: 0, base: -6, wallH: 0,
    ...rivLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { rivContent(this); },
  },
  {
    // Rivendell's second level: the race to the Ford of Bruinen on Shadowfax, the Nine riding him down (see THE FORD OF BRUINEN)
    straight: true, curve: raceCurve, roam: true, ride: true, race: true, name: 'THE FORD OF BRUINEN', sub: 'RACE THE NINE', loc: 'riv', theme: 'ford', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 80000, CZ: 0, base: -6, wallH: 0,
    ...raceLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { raceContent(this); },
  },
  {
    // the Watcher in the Water before the Doors of Durin: cut down its tentacles, then strike the thing itself (see the Watcher)
    straight: true, roam: true, kh: true, name: 'THE WATCHER IN THE WATER', sub: 'BEFORE THE DOORS OF DURIN', loc: 'moria', theme: 'watcher', next: 'ENTER THE MINES', R: 40, Y0: 0, CX: 115000, CZ: 0, base: -6, wallH: 0, winTitle: 'THE DOORS OF DURIN OPEN!',
    ...watcherLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { watcherContent(); },
  },
  {
    // Moria's first level, a Kingdom Hearts level: caverns and tunnels in the spirit of Unreal Tournament 2004's Rrajigar mines (see the Mines of Moria)
    straight: true, roam: true, kh: true, stepUp: true, camWalls: true, name: 'THE MINES OF MORIA', sub: "DURIN'S BANE AWAKES", loc: 'moria', theme: 'minekh', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 15000, CZ: 0, base: -30, wallH: 0, winTitle: 'THE WAY TO THE BRIDGE IS OPEN!',
    ...mineLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { mineContent(this); },
  },
  {
    // Moria's second level: Balin's Chamber, goblins through the door in waves and then a cave troll (see BALIN)
    straight: true, roam: true, kh: true, balin: true, name: "BALIN'S CHAMBER", sub: 'DRUMS IN THE DEEP', loc: 'moria', theme: 'balin', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 100000, CZ: 0, base: -4, wallH: 0, winTitle: 'THE TROLL IS SLAIN!',
    ...balinLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { balinContent(this); },
  },
  {
    // Moria's second part: the goblins on the ledge, then the Balrog head on at the far end of the bridge; it ends with the
    // bridge breaking and both of them falling into the abyss (see THE BRIDGE OF KHAZAD-DÛM)
    straight: true, roam: true, kh: true, name: 'THE BRIDGE OF KHAZAD-DÛM', sub: "DURIN'S BANE", loc: 'moria', theme: 'khazad', next: 'THE FALL', R: 40, Y0: 0, CX: 65000, CZ: 0, base: -4, wallH: 0, bridge: true,
    ...khazadLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { khazadContent(this); },
  },
  {
    // Moria's third part: falling down the shaft with the Balrog, fighting as you fall
    straight: true, roam: true, kh: true, name: 'THE FALL', sub: 'INTO THE DEEP', loc: 'moria', theme: 'fall', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 70000, CZ: 0, base: -4, wallH: 0, winTitle: 'THE BALROG IS SLAIN!',
    ...fallLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() {},
  },
  ...ARENA_TRIALS.map((T, k) => ({
    // the Colosseum of Rohan, where Edoras stood: pick a trial and fight it round by round (see the Colosseum)
    straight: true, roam: true, kh: true, camRing: 17, name: T.name, sub: T.sub, loc: 'rohan', theme: 'arena', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 20000, CZ: 0, base: -4, wallH: 0, winTitle: T.name.replace('THE ', '') + ' WON!',
    ...arenaLayout(k),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { arenaContent(); },
  })),
  ...KH_CUPS.map((C, ci) => ({
    // Kingdom Hearts' Olympus Coliseum cups, in the same arena: choose a seed and fight on from it to the cup's champion (see openSeeds)
    straight: true, roam: true, kh: true, camRing: 17, cup: ci, name: C.name, sub: `${C.game} · A ROUND FOR EACH OF ITS ${C.seeds.length} KINDS OF FOE`, loc: 'rohan', theme: 'arena', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 20000, CZ: 0, base: -4, wallH: 0, winTitle: C.name + ' WON!',
    ...cupLayout(ci),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { arenaContent(); },
  })),
  {
    // the plain of Gorgoroth on foot, a Kingdom Hearts level: war camps of all Mordor's kinds, the Eye searching the ground, the far gate to reach (see Mordor)
    straight: true, roam: true, kh: true, stepUp: true, camWalls: true, name: 'MORDOR', sub: 'THE EYE IS SEARCHING', loc: 'mordor', theme: 'mordorkh', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 25000, CZ: 0, base: -6, wallH: 0, winTitle: 'YOU HAVE CROSSED GORGOROTH!',
    ...mordorLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { mordorContent(this); },
  },
  {
    straight: true, name: 'THE PASS OF CIRITH UNGOL', sub: "SHELOB'S LAIR", loc: 'ungol', theme: 'ungol', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 30000, CZ: 0, base: -30, wallH: 26,
    floors: [[-16.6, 44, -3.5], [47.5, 82, -3.5], [82, 98, .3], [98, 128, -3.5], [131.5, 166, -3.5], [166, 182, -3.5, -.2], [185.5, 1e9, -3.5]],
    pillars: [], bars: [],
    webs: [[24, -3.5, .2], [34, -.2, 3.5], [58, -3.5, 3.5], [68, -3.5, .4], [106, -.4, 3.5], [114, -3.5, 3.5], [122, -3.5, 0], [140, 0, 3.5], [150, -3.5, 3.5], [158, -3.5, .2], [196, -3.5, 3.5], [204, -.3, 3.5], [212, -3.5, .3]],
    shelob: { r0: 8, r1: 222 },   // she drops in behind you near the start and chases you all the way down the pass
    dz: [], balrogs: [],
    content() {
      crateList([
        // during the chase you can't see far ahead, so the crates sit at the sides: grab them or leave them
        ['b', 16, -2.4], ['b', 16, 2.4], ['q', 30, 2.4], ['b', 40, 2.4], ['c', 52, 2.4], ['r', 63, 2.4], ['b', 76, -2.4], ['q', 90, 2.4], ['b', 102, -2.4],
        ['c', 118, -2.4], ['b', 136, 2.4], ['l', 146, -2.4], ['b', 162, -2.4], ['c', 176, -2.4], ['q', 192, 2.4], ['b', 200, -2.4], ['b', 218, 2.4],
      ]);
      aLine(3, 7, 0, .8, 5); aArc(22.5, 25.5, -1.6, .8, 2.2, 4); aArc(32.5, 35.5, 1.6, .8, 2.2, 4); aArc(42.5, 49, 0, .8, 3, 6); aArc(56.5, 59.5, 0, .8, 2.2, 4);
      aLine(84, 96, 2, .8, 8); aArc(104.5, 107.5, 1.6, .8, 2.2, 4); aArc(112.5, 115.5, 0, .8, 2.2, 4); aArc(126.5, 133, 0, .8, 3, 6); aArc(148.5, 151.5, 0, .8, 2.2, 4);
      aLine(168, 180, -2, .8, 8); aArc(183.5, 187.5, -1, .8, 2.6, 4); aArc(194.5, 197.5, 0, .8, 2.2, 4); aLine(224, 232, 0, .8, 6);
    },
  },
  {
    // a lightsaber duel with the Witch-king inside the ruined ring on Weathertop
    straight: true, roam: true, kh: true, stepUp: true, camRing: 15.2, name: 'WEATHERTOP', sub: 'THE WITCH-KING OF ANGMAR', loc: 'weather', theme: 'weathertop', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 45000, CZ: 0, base: -26, wallH: 0, winTitle: 'THE WITCH-KING IS DRIVEN OFF!',
    field: [-25.5, 25.5, -25.5, 25.5], start: [-10.5, 0], layout: { ...weathertopLayout(), plazas: [{ s: 0, x: 0, y: 0, r: 12.8, waves: [['W']], title: 'AMON SÛL', boss: true, last: true, breach: [0, 0], bossHp: 760, noAdds: true }] },   // (a Kingdom Hearts boss fight now: see the Witch-king)
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { for (const [k, s, x] of [['q', -10, 4.4], ['su', -10, -4.4], ['b', 11, 0]]) addCrate(k, s, x, 0, 4); },
  },
  {
    // Cirith Ungol's second level: the stairs, run into the screen like Mount Doom (see the Stairs of Cirith Ungol)
    straight: true, curve: ungolCurve, run: 'ungol', name: 'THE STAIRS OF CIRITH UNGOL', sub: 'THE LONG CLIMB', loc: 'ungol', theme: 'ungolrun', next: 'RETURN TO THE MAP', R: UNG_R, Y0: 0, CX: 105000, CZ: 0, base: -14, wallH: 8, wallTop: 90, open: [[-1.6, TAU * UNG_R - 16.5]],
    floors: [[-16.6, 6.5, -2.6]],
    pillars: runC('ungol').pillars,
    bars: [], dz: [], balrogs: [],
    lava: { fixed: true },
    content() {
      const C = runC('ungol');
      for (const p of C.plats) addPlat(p.s, p.x, p.y, { stone: true, w: p.w, l: p.l, ax: p.ax, ay: p.ay, sp: p.sp, ph: p.ph, crumble: p.crumble });
      for (const [k, s, x] of C.crates) addCrate(k, s, x, 0, 60);
      for (const [t, s, x, y] of C.orcs) addOrc(t, s, x, t === 'grunt' ? { y, patrol: { ax: 'x', amp: .8, sp: 1.5 } } : { y });
      for (const [a0, a1, x, y, n] of C.apples) aLine(a0, a1, x, y, n);
    },
  },
  {
    // a climb up the side of the mountain on spires of rock, with the lava rising underneath
    straight: true, curve: doomCurve, name: 'MOUNT DOOM', sub: 'THE WAY UP THROUGH THE FIRE', loc: 'doom', theme: 'doom', next: 'FLY OUT ON THORONDOR', R: DOOM_R, Y0: 0, CX: 35000, CZ: 0, base: -14, wallH: 8, wallTop: 90, open: [[-1.6, TAU * DOOM_R - 16.5]],
    floors: [[-16.6, 6.5, -3.5]],
    pillars: doomC().pillars,
    bars: [], dz: [], balrogs: [],
    lava: { fixed: true },
    content() {
      const C = doomC();
      for (const p of C.plats) addPlat(p.s, p.x, p.y, { stone: true, w: p.w, l: p.l, ax: p.ax, ay: p.ay, sp: p.sp, ph: p.ph, crumble: p.crumble });
      for (const [k, s, x] of C.crates) addCrate(k, s, x, 0, 60);
      for (const [t, s, x, y] of C.orcs) addOrc(t, s, x, t === 'grunt' ? { y, patrol: { ax: 'x', amp: 1, sp: 1.5 } } : { y });
      for (const [a0, a1, x, y, n] of C.apples) aLine(a0, a1, x, y, n);
    },
  },
  {
    // the Ring in the fire: out of the burning Mountain on the back of Thorondor (see The Escape)
    straight: true, roam: true, kh: true, name: 'THE ESCAPE FROM MOUNT DOOM', sub: 'ON THE WINGS OF THORONDOR', loc: 'doom', theme: 'eaglelv', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 120000, CZ: 0, base: -30, wallH: 0, winTitle: 'OUT OF THE FIRE!',
    ...eagleLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { eagleContent(); },
  },
  {
    // the War of Wrath: on Vingilot with Eärendil, against Ancalagon the Black over Thangorodrim (see THE WAR OF WRATH)
    straight: true, roam: true, kh: true, wrath: true, name: 'ANCALAGON THE BLACK', sub: 'THE WAR OF WRATH · ON VINGILOT WITH EÄRENDIL', loc: 'ancalagon', theme: 'wrath', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 140000, CZ: 0, base: -30, wallH: 0, winTitle: 'ANCALAGON IS FALLEN!',
    ...wrathLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { },
  },
  // Beleriand's places, each a level of its own (see BELERIAND'S PLACES)
  ...BELV.flatMap((c, i) => [{ straight: true, roam: true, kh: true, name: c.name, sub: c.sub, loc: c.loc, theme: 'bel_' + c.loc, next: 'INTO ' + BELIN[c.loc].name, R: 40, Y0: 0, CX: 150000 + i * 5000, CZ: 0, base: -4, wallH: 0, winTitle: c.win,
    ...belLayout(c), floors: [], pillars: [], bars: [], dz: [], balrogs: [], content() { } },
    // and inside, its second level (see BELIN): built the first time you go in
    { straight: true, roam: true, kh: true, name: BELIN[c.loc].name, sub: BELIN[c.loc].sub, loc: c.loc, theme: 'belin_' + c.loc, next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 150000 + i * 5000, CZ: 9000, base: -4, wallH: 0, winTitle: BELIN[c.loc].winT,
      utLazy: { name: BELIN[c.loc].name.replace(/^THE /, '').toLowerCase().replace(/(^|\s)\S/g, m => m.toUpperCase()), file: null, more: {} }, ...belInLayout(c), floors: [], pillars: [], bars: [], dz: [], balrogs: [], content() { } }]),
  {
    // Bree by starlight: through the lanes to The Prancing Pony, keeping out of sight of the Nazgûl (see Bree)
    straight: true, roam: true, kh: true, name: 'BREE', sub: 'THE NINE IN THE LANES', loc: 'bree', theme: 'bree', camGrid: true, next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 125000, CZ: 0, base: -4, wallH: 0, winTitle: 'SAFE AT THE PRANCING PONY!',
    ...breeLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { breeContent(this); },
  },
  {
    // the dark forest to roam, floor and walkways high in the giant trees: slay the spiders hunting there.
    // Built by applyMirkwood (on Tokara Forest when levels/mirkwood.json is there: see levels/README.md)
    straight: true, roam: true, stepUp: true, camWalls: true, camBlocks: true, name: 'MIRKWOOD', sub: 'THE SPIDERS OF MIRKWOOD', loc: 'mirk', theme: 'mirkwood', hunt: 'spider', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 50000, CZ: 0, base: -6, wallH: 0,
    field: [-60, 60, -60, 60], start: [0, 0], layout: { blocks: [] }, nazgul: [],
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { },
  },
  {
    // a Kingdom Hearts level: down the ramp from the Hornburg's broken gate in the storm, landing by landing, each with
    // wave after wave of orcs, Uruk-hai and berserkers coming over the parapet; at the
    // bottom the Deeping Wall is breached, and a Balrog comes out of the fire (see HELM'S DEEP)
    straight: true, roam: true, kh: true, name: "HELM'S DEEP", sub: 'THE HORNBURG', loc: 'helm', theme: 'helms', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 55000, CZ: 0, base: -4, wallH: 0,
    ...helmsLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { helmsContent(this); },
  },
  {
    // Helm's Deep's second level: the Deeping Wall blows up, and wave after wave comes through the breach (see DEEP)
    straight: true, roam: true, kh: true, deeping: true, horde: true, name: 'THE DEEPING WALL', sub: 'THE BREACH', loc: 'helm', theme: 'deeping', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 95000, CZ: 0, base: -4, wallH: 0, winTitle: 'THE BREACH IS HELD!',
    ...deepLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { deepContent(this); },
  },
  {
    // a Kingdom Hearts level like Helm's Deep: from the foot of Orthanc up the stair winding round it, fighting on its balconies,
    // to Saruman on the top (see ISENGARD)
    straight: true, roam: true, kh: true, name: 'ISENGARD', sub: 'THE TOWER OF ORTHANC', loc: 'isen', theme: 'isen', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 60000, CZ: 0, base: -4, wallH: 0, winTitle: 'SARUMAN IS DEFEATED!',
    ...isenLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { isenContent(this); },
  },
  {
    // Isengard's second level: on Treebeard's shoulder across the plain to Orthanc, shooting down the orcs and wargs that come at him (see THE MARCH OF THE ENTS)
    straight: true, roam: true, kh: true, bow: true, bowU: true, bow360: true, ent: true, name: 'THE MARCH OF THE ENTS', sub: "ON TREEBEARD'S SHOULDER TO ORTHANC", loc: 'isen', theme: 'isen', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 135000, CZ: 0, base: -4, wallH: 0, winTitle: 'ISENGARD IS TAKEN!',
    ...entLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { },
  },
  {
    // Erebor, the first level: on the ramparts before the Gate with a bow, the dragon wheeling over the valley (see EREBOR)
    straight: true, roam: true, kh: true, bow: true, bowU: true, startH: Math.PI, startY: 12, name: 'EREBOR', sub: 'THE RAMPARTS · SMAUG!', loc: 'erebor', theme: 'erebor', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 85000, CZ: 0, base: -20, wallH: 0, winTitle: 'THE DRAGON FLEES INTO THE MOUNTAIN!',
    ...ereborLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { ereborContent(this); },
  },
  {
    // Erebor, the second level: the dragon in the treasure hall under the Mountain, the Kingdom Hearts way (see EREBOR)
    straight: true, roam: true, kh: true, name: 'THE TREASURE HALL', sub: 'THE HOARD OF THRÓR', loc: 'erebor', theme: 'hoard', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 90000, CZ: 0, base: -20, wallH: 0, winTitle: 'SMAUG IS SLAIN!',
    ...hoardLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { hoardContent(this); },
  },
  {
    // Osgiliath: the top of a round tower in the ruins, shooting down the Nine on their fell beasts (see Osgiliath)
    straight: true, roam: true, kh: true, bow: true, bow360: true, flyers: true, name: 'OSGILIATH', sub: 'THE NINE ON THE WING', loc: 'osgil', theme: 'osg', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 110000, CZ: 0, base: -30, wallH: 0,
    ...osgLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { osgContent(this); },
  },
];

for (const L of LEVELS) if (L.lava) L.endY = L.pillars[L.pillars.length - 1][4];   // the climb's last gate stands on the top spire

// apples as instanced 3D fruit
const APPLE_MAX = 260;
const appleMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(.22, 7, 5), ps1(new THREE.MeshLambertMaterial({ color: 0xff5a1e, emissive: 0x501400 })), APPLE_MAX);
const leafMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(.16, .04, .08).translate(.06, .25, 0), lam(0x3ab02a, { emissive: 0x0a3008 }), APPLE_MAX);
appleMesh.frustumCulled = leafMesh.frustumCulled = false; scene.add(appleMesh, leafMesh);
const debris = []; const DEB_MAX = 90;
const debMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(.34, .07, .14), ps1(new THREE.MeshLambertMaterial({ color: 0xc07a34 })), DEB_MAX); debMesh.frustumCulled = false; scene.add(debMesh);

