'use strict';
// =====================================================================
//  THE BELERIAND KIT: a place built the way Nargothrond is (33-nargothrond.js), from a table of its own (each place's file fills BK_PLACES): its ways
//  up as curves through [s, x, height] (ramps where gentle, flights of steps where steep), its courts as rounded ovals, the land falling away from every
//  way, the three fights on courts; then dressed from the same kit: paving laid in courses along the ways, walls swept along their curves with
//  parapets, round towers with conical caps, rock as outcrops with moss (or snow) on every face turned up, firs, ivy, water with foam, falls and mist.
//  Tol Sirion, Vinyamar, Hithlum and Angband are built with it. ?layout=<old> (BK_OLD) gives a place as it was
// =====================================================================
// A place's table (s: north, x: east, y: up, in metres):
//   C: half the level's width; start [s, x]; walks: the ways [{ id, hw (half width), pts: [[s, x, height]], edge (its walls: 'cren', 'bal', 'low',
//   'plain' or false) }]; courts: rounded ovals [{ id, s, x, y, a (half depth), b (half width), p (2 an oval, 4 squarer), k ('p' paved, 'l' lawn),
//   edge }]; pad(s, x): any other ground laid exactly ([height, kind, id] or null); natural(s, x): the land itself [height, kind, falls away from the
//   ways]; far(s, x): beyond the level [height, colour]; bridges [{ s0, x0, s1, x1, y, hw }]; plazas [[s, x, y, r, breach [s, x]]]; way: the route as
//   points [s, x]; water { y, shal, deep } or lava { y }; pal: its colours; snow; build(K) and update(dt, K): its own landmarks
// For a peaceful place (Gondolin): peaceful: true (no plazas, no foes); checkpoints [[s, x, y, radius]]: where you are is kept as you pass; goal [s, x, y,
//   radius]: reaching it ends the level; keep(s, x, y): true where you've fallen out of the place, and are put back (see peaceUpdate)
// For a big one: padBox [[s from, s to, x from, x to]]: where pad() lays ground, so only there and by the ways is it asked; chunks: the ground drawn in
//   squares that many metres across (2 * C a whole number of them), made of tiles (tile: how wide) each as fine as its land needs, coarse(s, x) true where it's only ever seen from afar, groundMat(picture) its material,
//   gcolAt(kind, slope, height, s, x) its colour; paveRings: its own paving laid in rings on the courts, as the kit's is; bakeChunk: how wide a patch of buildings is drawn at once. roofAt(s, x): a cave's roof there, for the camera; camGap: how
//   far the camera keeps off walls. A bridge may slope: yAt(0 to 1 along it) for y
const BK_LAYOUT = new URLSearchParams(location.search).get('layout');
const BK_OLD = { tolsirion: 'goopgod', vinyamar: 'desertisle', hithlum: 'grassyknoll', angband: 'anfauglith', himring: 'arctic', sirion: 'dawn', belegost: 'frostbite', nogrod: 'antalus', gondolin: 'fall' };
const BK_PLACES = {};
// Rivendell's trees (Overlord's birches, as 25-gondolin.js plants them), their leaves tinted: Stefan wants them in every Beleriand place. A planter
// (s, x, y, h) gathering them by leaf colour, then .done() puts them all in, one batch each; null without Overlord's models (then UT2004's or the
// nature kit's trees stand instead). leaves: the colours they're dealt in turn
const ELF_BIRCH = ['ov_birch1', 'ov_birch2', 'ov_birch3'], ELF_LEAVES = [0x80d8b4, 0xa8e070, 0xffd860, 0x80d8b4, 0xa8e070, 0xffb0d4];
function elfBirches(leaves = ELF_LEAVES, lift = 0) {   // (lift: the leaves lit this much by their own picture, where the light is low)
  const B_ = propsOf(ELF_BIRCH); if (!B_.length) return null; const L = new Map(); let n = 0;
  const put = (s, x, y, h) => { const b = B_[n % B_.length], c = leaves[(n++ / B_.length | 0) % leaves.length], nm = propTint(b, b + '_elf' + c.toString(16) + (lift || ''), c), q = tw(s, x, y - .2); if (!L.has(nm)) { L.set(nm, []); if (lift) for (const p of PROPS[nm].parts) if (p.leaf && p.m.map && !p.m.userData.lit) { p.m.userData.lit = 1; p.m.emissive.setScalar(lift); const im = p.m.map.image, g = im.getContext('2d'), d = g.getImageData(0, 0, im.width, im.height), v = d.data, k = new THREE.Color(c), m = [k.r, k.g, k.b]; for (let i = 0; i < v.length; i += 4) for (let j = 0; j < 3; j++) v[i + j] = 255 * m[j] * Math.pow(Math.min(1, v[i + j] / 255 / Math.max(.05, m[j])), .5); g.putImageData(d, 0, 0); p.m.map.needsUpdate = true; } } L.get(nm).push([q.x, q.y, q.z, h, rand(0, TAU)]); };
  put.done = () => { for (const [nm, l] of L) propScatter(nm, l, 'h'); L.clear(); }; return put;
}
const bkOwn = loc => !!BK_PLACES[loc] && BK_LAYOUT !== BK_OLD[loc] && BK_LAYOUT !== 'classic';
// each way measured, as Nargothrond's (NG_RIB): samples every half metre or so [s, x, y, length so far, steepness, which stretch], and its box
function bkRibs(walks) {
  return walks.map(w => { const P_ = w.pts, crv = new THREE.CatmullRomCurve3(P_.map(([s, x]) => new V3(s, 0, x))), out = []; let len = 0;
    for (let i = 0; i + 1 < P_.length; i++) { const seg = []; let sl = 0, prev = null; for (let k = 0; k <= 16; k++) { if (i && !k) continue; const p = crv.getPoint((i + k / 16) / (P_.length - 1)); if (prev) sl += Math.hypot(p.x - prev.x, p.z - prev.z); seg.push([p.x, p.z, sl]); prev = p; }
      const L = seg[seg.length - 1][2] || 1, st = (P_[i + 1][2] - P_[i][2]) / L; for (const [s, x, d] of seg) { if (out.length) len += Math.hypot(s - out[out.length - 1][0], x - out[out.length - 1][1]); out.push([s, x, lerp(P_[i][2], P_[i + 1][2], d / L), len, Math.abs(st), i]); } }
    const m = w.hw + .6, ss = out.map(p => p[0]), xs = out.map(p => p[1]); return { ...w, src: P_, pts: out, len, box: [Math.min(...ss) - m, Math.max(...ss) + m, Math.min(...xs) - m, Math.max(...xs) + m] }; });
}
// inside a court (a rounded oval, squarer the higher its power): its "radius", 1 on its edge
const bkOvalR = (c, s, x) => Math.pow(Math.pow(Math.abs(s - c.s) / c.a, c.p || 2) + Math.pow(Math.abs(x - c.x) / c.b, c.p || 2), 1 / (c.p || 2));
// the ground laid exactly where (s, x) is on a way or a court: [height, kind ('p' paved, 's' stair, 'l' lawn), which], else null
function bkPadExact(S, s, x) {
  for (const R_ of S.RIB) { const b = R_.box; if (s < b[0] || s > b[1] || x < b[2] || x > b[3]) continue; const q = ngOnRib(R_, s, x); if (q[0] < R_.hw) return [q[1], q[3] > .2 ? 's' : 'p', R_.id]; }
  for (const c of S.courts) if (Math.abs(s - c.s) < c.a && Math.abs(x - c.x) < c.b && bkOvalR(c, s, x) < 1) return [c.y, c.k || 'p', c.id];
  return S.pad ? S.pad(s, x) : null;
}
function bkPad(S, s, x) { if (!S.PADG) return bkPadExact(S, s, x); const C = S.C, n = C * 4 + 1, i = Math.round((x + C) * 2), j = Math.round((s + C) * 2); if (i < 0 || j < 0 || i >= n || j >= n) return null; return S.PADG[j * n + i]; }
// the ground as laid (read from the level's grid once bkLayout has made it)
function bkGround(S, s, x) { if (!S.HS) { const q = bkPadExact(S, s, x); return q ? [q[0], q[1]] : S.natural(s, x); } const N = S.N, C = S.C, fi = clamp(C - x, 0, N - 1.001), fj = clamp(C - s, 0, N - 1.001), i = fi | 0, j = fj | 0, u = fi - i, v = fj - j, H = S.HS.hs;
  return [(H[j * N + i] * (1 - u) + H[j * N + i + 1] * u) * (1 - v) + (H[(j + 1) * N + i] * (1 - u) + H[(j + 1) * N + i + 1] * u) * v, S.HS.g[Math.round(fj) * N + Math.round(fi)]]; }
// on a bridge's deck: the bridge, else null
const bkOnBridge = (S, s, x) => (S.bridges || []).find(b => { const L_ = Math.hypot(b.s1 - b.s0, b.x1 - b.x0), u = ((s - b.s0) * (b.s1 - b.s0) + (x - b.x0) * (b.x1 - b.x0)) / (L_ * L_); return u >= -.02 && u <= 1.02 && ngSeg(s, x, [b.s0, b.x0], [b.s1, b.x1]) < b.hw; });
const bkBrY = (b, s, x) => { if (!b.yAt) return b.y; const L2 = (b.s1 - b.s0) ** 2 + (b.x1 - b.x0) ** 2; return b.yAt(clamp(((s - b.s0) * (b.s1 - b.s0) + (x - b.x0) * (b.x1 - b.x0)) / L2, 0, 1)); };   // (a bridge's deck there, level or sloping)
function bkLayout(c, S) {
  const C = S.C, N = S.N = C * 2 + 1, hs = new Float32Array(N * N), g = new Array(N * N), cap = new Float32Array(N * N).fill(1e9), rocky = new Uint8Array(N * N); S.courts = S.courts || []; S.HS = null;
  // a way that runs into a court ends on the court's edge, at its height (so there's no step and no wall where it comes in)
  for (const w of S.walks) for (const end of [0, 1]) { const inC = p => S.courts.filter(c => bkOvalR(c, p[0], p[1]) < 1 && Math.abs(c.y - p[2]) < 6).sort((a, b) => Math.abs(a.y - p[2]) - Math.abs(b.y - p[2]))[0]; w.pts = [...w.pts]; if (!end) w.pts.reverse(); while (w.pts.length > 2 && inC(w.pts[w.pts.length - 1]) && inC(w.pts[w.pts.length - 2]) === inC(w.pts[w.pts.length - 1])) w.pts.splice(w.pts.length - 2, 1);   /* (the points inside it go) */
    const e = w.pts.length - 1, p = w.pts[e], q = w.pts[e - 1], c = inC(p); if (!end) w.pts.reverse(); if (!c) continue; const ei = end ? e : 0;
    let lo = 0, hi = 1; for (let it = 0; it < 24; it++) { const m = (lo + hi) / 2; if (bkOvalR(c, lerp(q[0], p[0], m), lerp(q[1], p[1], m)) < 1) hi = m; else lo = m; } w.pts[ei] = [lerp(q[0], p[0], hi), lerp(q[1], p[1], hi), c.y]; }
  S.RIB = bkRibs(S.walks);
  { const n = C * 4 + 1; S.PADG = new Array(n * n); if (S.padBox) { S.PADG.fill(null); for (const b of [...S.RIB.map(R => R.box), ...S.courts.map(c => [c.s - c.a, c.s + c.a, c.x - c.b, c.x + c.b]), ...S.padBox]) { const lim = v => clamp(Math.round((v + C) * 2), 0, n - 1); for (let j = lim(b[0]); j <= lim(b[1]); j++) for (let i = lim(b[2]); i <= lim(b[3]); i++) S.PADG[j * n + i] = S.PADG[j * n + i] || bkPadExact(S, j / 2 - C, i / 2 - C); } } else for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) S.PADG[j * n + i] = bkPadExact(S, j / 2 - C, i / 2 - C); }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const s = C - j, x = C - i, k = j * N + i, q = bkPad(S, s, x); if (q) { hs[k] = q[0]; g[k] = q[1]; cap[k] = q[0] - (q[1] === 'l' || q[1] === 'g' || q[1] === 'r' ? .25 : 2.7); } else { const [y, kd, rk] = S.natural(s, x); hs[k] = y; g[k] = kd; rocky[k] = rk ? 1 : 0; } }
  // the rock never stands over a way beside it: it falls away from every court and way (their walls hide where), rising again away from them
  { const o = 2.5, dg = 3.54; for (let pass = 0; pass < 2; pass++) for (let jj = 0; jj < N; jj++) for (let ii = 0; ii < N; ii++) { const j = pass ? N - 1 - jj : jj, i = pass ? N - 1 - ii : ii, k = j * N + i; let v = cap[k];
      for (const [dj, di, w] of pass ? [[1, 0, o], [0, 1, o], [1, 1, dg], [1, -1, dg]] : [[-1, 0, o], [0, -1, o], [-1, -1, dg], [-1, 1, dg]]) { const j2 = j + dj, i2 = i + di; if (j2 < 0 || i2 < 0 || j2 >= N || i2 >= N) continue; v = Math.min(v, cap[j2 * N + i2] + w); } cap[k] = v; } }
  for (let k = 0; k < N * N; k++) if (rocky[k] && hs[k] > cap[k]) hs[k] = Math.max(cap[k], S.floor ?? -60);
  for (const b of S.bridges || []) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i; if (g[k] === 'p' || g[k] === 's' || g[k] === 'l') continue; if (ngSeg(C - j, C - i, [b.s0, b.x0], [b.s1, b.x1]) < b.hw + 1.2) hs[k] = Math.min(hs[k], bkBrY(b, C - j, C - i) - .7); }   // (the ground under a bridge's deck kept just below it, so the deck is what you walk on)
  S.HS = { hs, g };
  // the three fights, the last with the champion (BELV)
  const w = c.waves, last = w[w.length - 1];
  const P = (q, i, o = {}) => ({ s: q[0], x: q[1], y: q[2], r: q[3], waves: w[i], title: c.name + ': THEY COME!', names: null, boss: false, last: false, breach: q[4], bossTo: [lerp(q[4][0], q[0], .6), lerp(q[4][1], q[1], .6)], bossHp: 900, noAdds: true, ...o });
  const plazas = S.peaceful ? [] : [P(S.plazas[0], 0), P(S.plazas[1], 1), P(S.plazas[2], 2, { waves: [...last, c.boss], title: c.bossT, names: [...last.map(() => 'MORE ARE COMING!'), c.bossT], boss: true, last: true })];
  // the way through, a point every .4 m [s, x, y, half width] (for &qa=1 and &autofight=1's walk from fight to fight)
  const way = S.way, path = [];
  const put = (s, x) => { const br = bkOnBridge(S, s, x), [y, kd] = bkGround(S, s, x); path.push([s, x, br ? bkBrY(br, s, x) : y, br ? Math.min(1.4, br.hw - .3) : kd === 's' || kd === 'w' ? 1.4 : 3]); };
  for (let i = 0; i + 1 < way.length; i++) { const [s0, x0] = way[i], [s1, x1] = way[i + 1];
    const R_ = S.RIB.find(R => ngOnRib(R, s0, x0)[0] < R.hw + .5 && ngOnRib(R, s1, x1)[0] < R.hw + .5);   // (both on one way: along its curve, not straight across)
    if (R_) { const la = ngOnRib(R_, s0, x0)[2], lb = ngOnRib(R_, s1, x1)[2], pts = R_.pts.filter(p => p[3] > Math.min(la, lb) && p[3] < Math.max(la, lb)); if (la > lb) pts.reverse(); put(s0, x0); let ps = s0, px = x0; for (const p of pts) { if (Math.hypot(p[0] - ps, p[1] - px) < .4) continue; put(p[0], p[1]); ps = p[0]; px = p[1]; } continue; }
    const m = Math.max(1, Math.ceil(Math.hypot(s1 - s0, x1 - x0) / .4)); for (let k = 0; k < m; k++) put(lerp(s0, s1, k / m), lerp(x0, x1, k / m)); }
  for (const p of plazas) p.pi = path.reduce((b, q, i) => Math.hypot(q[0] - p.s, q[1] - p.x) + Math.abs(q[2] - p.y) * 3 < Math.hypot(path[b][0] - p.s, path[b][1] - p.x) + Math.abs(path[b][2] - p.y) * 3 ? i : b, 0);
  return { camWalls: true, camBlocks: true, field: [-C, C, -C, C], start: S.start, ...(S.startH !== undefined ? { startH: S.startH } : {}), ...(S.camGap ? { camGap: S.camGap } : {}), terrain: { w: N, h: N, hs, cx: C, cy: C, sea: -99, g }, layout: { blocks: [], plazas, path, bel: c, bk: S, ...(S.roofAt ? { roofAt: (s, x) => S.roofAt(s, x) } : {}), ...(S.peaceful ? { peace: { goal: S.goal, checkpoints: S.checkpoints || [], keep: S.keep ? (s, x, y) => S.keep(s, x, y) : null } } : {}) } };
}
// --- the kit's own pictures: snow, soft and blue in its hollows
function bkTextures() {
  if (TX.bkSnow) return; ngTextures();
  TX.bkSnow = hdTex(128, 128, g => { g.fillStyle = '#f2f6fa'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 260; i++) { const x = sr() * 128, y = sr() * 128, r = 3 + sr() * 10; g.fillStyle = sr() < .5 ? 'rgba(168,188,212,.18)' : 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(x, y, r, r * .6, sr() * 3, 0, TAU); g.fill(); } });
}
// a pine with snow on its boughs: the nature kit's tiers, white wherever they face the sky
function bkSnowPine(tiers, seg) { const g = ngPineGeo(tiers, seg).clone(), n = g.attributes.normal, c = g.attributes.color, w = new THREE.Color(0xf4f8fc), t = new THREE.Color(); for (let i = 0; i < n.count; i++) { t.fromBufferAttribute(c, i).lerp(w, ngSS(.25, .6, n.getY(i)) * .9); c.setXYZ(i, t.r, t.g, t.b); } return g; }
// --- dressing a place (its table: L.layout.bk); its own landmarks are its build(K)
function bkBuild(L, TH) {
  const S = L.layout.bk, Y = L.layout, T_ = L.terrain, first = scene.children.length, at = (s, x) => terrainAt(s, x, true), B = Y.blocks, PI = Math.PI, sky = TH.env, W = T_.w, C = T_.cx, pal = S.pal || {};
  bkTextures(); if (S.prep) S.prep(); const BKT = TH.bk = { water: null, falls: [], sprays: [], mists: [], plumes: [], fires: [], ivy: null };
  const ST = (c, o = {}) => surf(S.stoneTex || TX.ngStone, { sky, color: c, rough: .8, bump: .6, env: .08, tri: S.stoneTri || 3.2, ...o });   // (S.stoneTri: how many metres its picture spans)
  const stone = ST(pal.stone ?? 0xffffff), stoneHi = ST(pal.stoneHi ?? 0xfff6e4, { bump: .4 }), stoneLo = ST(pal.stoneLo ?? 0xe0d0b0), roofM = surf(TX.hdPlate || TX.ngStone, { sky, color: pal.roof ?? 0x4e7a5a, rough: .6, bump: 1, env: .2, tri: 2 });
  const mossT = S.snow ? TX.bkSnow : TX.ngMoss, rockM = nkRockMat(S.rockTex || TX.ngRock, mossT, { size: 14, mossSize: 7, color: pal.rock ?? 0xffffff, moss: S.moss ?? 1 });
  const dark = lam(0x1a160e), lampM = lam(0xffe0a0, { emissive: 0xd09040 }), winLit = lam(0xffd890, { emissive: 0xffb050 });
  const pic = (map, o = {}) => ps1(new THREE.MeshLambertMaterial({ map, ...o })), bay = pic(TX.ngNiche, { color: pal.niche ?? 0xffffff }), doorM = pic(TX.ngDoor, { color: pal.door ?? 0xf0e0d0 });
  const ivy = [], merl = [], balu = [], mossRuns = [], lamps = [], firs = [], tufts = [], OC = new Map();
  // --- the ground: the land's own look (S.gcol by kind), the rock where it's steep
  if (S.chunks) bkChunkGround(S, T_, t => S.groundMat ? S.groundMat(t) : slopeGround(t, S.rockTex || TX.ngRock, 1 / (S.rockTile || 12), S.snowY ?? 1e4));
  else { let vi = 0; groundMesh(T_, S.groundTex || TX.ngMoss, k => { const x = C - vi % W; vi++; return S.gcol ? S.gcol(k, x) : k === 'w' ? [.35, .45, .42] : k === 'p' || k === 's' ? [1.2, 1.1, .95] : k === 'l' ? [1.05, 1.22, .86] : k === 'r' ? [1.1, 1.05, .9] : k === 'g' ? [.9, .96, .86] : [1, 1, .95]; }, 6, t => S.groundMat ? S.groundMat(t) : slopeGround(t, S.rockTex || TX.ngRock, 1 / (S.rockTile || 12), S.snowY ?? 1e4)); }
  // --- the paving, laid in courses along each way and round each court, never square by square
  const paveM = (() => { const m = surf(S.paveTex || TX.hdPlate || TX.ngStone, { sky, color: pal.pave ?? 0xe4dccc, rough: .8, bump: 1.2, env: .1, vc: true, side: THREE.DoubleSide }); m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -4; return m; })();
  const edgeC = new THREE.Color(pal.paveEdge ?? 0x9ab070), paleC = new THREE.Color(0xffffff);
  const paveGrid = V => { const pos = [], uv = [], col = [], idx = [], id = V.map(r => r ? r.map(() => -1) : null); let n = 0;
    V.forEach((r, i) => r && r.forEach((p, j) => { const q = tw(p[0], p[1], p[2]); pos.push(q.x, q.y, q.z); uv.push(p[3], p[4]); const c = paleC.clone().lerp(edgeC, p[5]); col.push(c.r, c.g, c.b); id[i][j] = n++; }));
    for (let i = 0; i + 1 < V.length; i++) { if (!V[i] || !V[i + 1]) continue; for (let j = 0; j + 1 < V[i].length; j++) { const a = id[i][j], b = id[i][j + 1], c = id[i + 1][j], d = id[i + 1][j + 1]; idx.push(a, c, b, b, c, d); } }
    if (!idx.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, paveM); m.receiveShadow = true; scene.add(m); };
  const paveStrip = (pts, hw, yAt, edge = .7) => { const crv = new THREE.CatmullRomCurve3(pts.map(([s, x]) => new V3(s, 0, x))), len = crv.getLength(), n = Math.max(2, Math.ceil(len / .5)), A = Math.max(4, Math.round(hw * 2)), V = [];
    for (let i = 0; i <= n; i++) { const p = crv.getPointAt(i / n), t = crv.getTangentAt(i / n), row = []; for (let a = 0; a <= A; a++) { const w = (a / A - .5) * 2 * hw, s = p.x - t.z * w, x = p.z + t.x * w; row.push([s, x, yAt(s, x) + .06, (w + hw) / 2.2, i / n * len / 2.2, ngSS(.55, 1, Math.abs(w) / hw) * edge]); } V.push(row); } paveGrid(V); };
  const paveOval = (cs, cx, y, a, b, p, r0 = 0, edge = 0) => { const NR = Math.ceil(Math.max(a, b) * (1 - r0) / .7), NA = Math.ceil(2 * PI * Math.max(a, b) / .8), V = [], m = (a + b) / 2;
    for (let i = 0; i <= NR; i++) { const rho = lerp(Math.max(r0, .002), 1, i / NR) * .995, row = []; for (let j = 0; j <= NA; j++) { const t = j / NA * 2 * PI, c = Math.cos(t), sn = Math.sin(t), ce = Math.sign(c) * Math.pow(Math.abs(c), 2 / p), se = Math.sign(sn) * Math.pow(Math.abs(sn), 2 / p);
      { const ps = cs + a * rho * ce, px = cx + b * rho * se; row.push([ps, px, y + .06, S.paveRings ? t / (2 * PI) * Math.max(1, Math.round(m * 1.7)) : S.paveTex ? px / 2.6 : t * rho * m / 2.2, S.paveTex && !S.paveRings ? ps / 2.6 : rho * m / 2.2, edge * ngSS(.8, 1, rho)]); }   /* (a place's own irregular flags laid flat; the kit's plates in rings) */ } V.push(row); } paveGrid(V); };
  for (const R_ of S.RIB) { if (R_.pave === false) continue; const P_ = R_.pts, A = Math.max(4, Math.round(R_.hw * 2)), V = [];
    for (let i = 0; i < P_.length; i++) { const [s, x, y, l, st] = P_[i], nb = P_[Math.min(i + 1, P_.length - 1)], pb = P_[Math.max(i - 1, 0)], ds = nb[0] - pb[0], dx = nb[1] - pb[1], L_ = Math.hypot(ds, dx) || 1, ns = -dx / L_, nx = ds / L_;
      if (st > .2) { V.push(null); continue; } const row = []; for (let a = 0; a <= A; a++) { const w = (a / A - .5) * 2 * (R_.hw - .05); row.push([s + ns * w, x + nx * w, y, (w + R_.hw) / 2.2, l / 2.2, ngSS(.75, 1, Math.abs(w) / R_.hw) * .35]); } V.push(row); }
    paveGrid(V); }
  for (const c of S.courts) if (c.k !== 'l' && c.pave !== false) paveOval(c.s, c.x, c.y, c.a, c.b, c.p || 2, 0, .3);
  // --- beyond the level, out to the haze (S.far): the land going on, the water under it all
  if (S.far) { const co = []; for (let c = 0, st = 4; c < 1000; ) { co.push(c); if (c < C) c += 4; else { c += st; st = Math.min(48, st * 1.1 + .5); } }
    const cs = [...co.slice(1).map(v => -v).reverse(), ...co], M = cs.length, pos = new Float32Array(M * M * 3), col = new Float32Array(M * M * 3), uv = new Float32Array(M * M * 2), idx = [], inF = v => Math.abs(v) <= C;
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const s = cs[j], x = cs[i], k = j * M + i, [y, c] = bkFar(S, s, x), p = tw(s, x, y); pos.set([p.x, p.y, p.z], k * 3); uv.set([x / 7, s / 7], k * 2); const v = .92 + Math.random() * .16; col.set([c[0] * v, c[1] * v, c[2] * v], k * 3);
      if (i + 1 < M && j + 1 < M && !(inF(cs[i]) && inF(cs[i + 1]) && inF(cs[j]) && inF(cs[j + 1]))) idx.push(k, k + 1, k + M, k + 1, k + M + 1, k + M); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const t = (S.groundTex || TX.ngMoss).clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; const m = new THREE.Mesh(geo, slopeGround(t, S.rockTex || TX.ngRock, 1 / 30, S.snowY ?? 1e4)); m.receiveShadow = true; m.userData.keep = true; scene.add(m);
    if (S.farTrees) { const pn = []; for (let k = 0, n = 0; k < 60000 && n < S.farTrees; k++) { const far = Math.random() < .6 ? 300 : 700, s = rand(-far, far), x = rand(-far, far); if (Math.max(Math.abs(s), Math.abs(x)) < C + 4) continue; const [y] = bkFar(S, s, x), [y2] = bkFar(S, s + 3, x), [y3] = bkFar(S, s, x + 3); if (y < (S.water ? S.water.y + .5 : 0) || Math.abs(y2 - y) + Math.abs(y3 - y) > 4.5 || y > (S.treeLine ?? 150) && Math.random() < .85) continue; n++; const q = tw(s, x, y - .5), h = rand(5, 9); pn.push([q.x, q.y, q.z, h * .66, h, h * .66, rand(0, 6)]); }
      instanced(S.snow ? bkSnowPine(2, 6) : ngPineGeo(2, 6), lam(0xc0d0c4, { vc: true, emissive: 0x06100c }), pn).userData.noCast = true; } }
  // the water: Kingdom Hearts-bright, pale in the shallows deepening in its middle (by how deep it is over the ground), ripples running, sparkles, foam at its edges
  if (S.water) { const WT = S.water, SP_ = 260, NW = 261, dd = new Uint8Array(NW * NW * 4);
    for (let j = 0; j < NW; j++) for (let i = 0; i < NW; i++) { const s = -SP_ + j * 2, x = -SP_ + i * 2, k = (j * NW + i) * 4; dd[k] = clamp((WT.y - bkFar(S, s, x)[0]) / 10, 0, 1) * 255; dd[k + 3] = 255; }
    const dt_ = new THREE.DataTexture(dd, NW, NW, THREE.RGBAFormat); dt_.magFilter = dt_.minFilter = THREE.LinearFilter; dt_.needsUpdate = true;
    const rip = TX.ngRipple.clone(); rip.needsUpdate = true; rip.wrapS = rip.wrapT = THREE.RepeatWrapping;
    const U_ = { uT: { value: 0 }, uDepth: { value: dt_ }, uRip: { value: rip }, uO: { value: new THREE.Vector2(CX + R, CZ) }, uSpan: { value: SP_ } }, sh_ = new THREE.Color(WT.shal ?? 0x6ad8c8), dp_ = new THREE.Color(WT.deep ?? 0x0a5a6a), v3 = c => `vec3(${c.r.toFixed(3)}, ${c.g.toFixed(3)}, ${c.b.toFixed(3)})`;
    const mat = new THREE.MeshPhongMaterial({ color: 0xffffff, emissive: 0x0a2826, specular: WT.spec ?? 0xfff8e8, shininess: WT.shine ?? 110, transparent: true });   // (spec: dimmer under a low sun, or its glare whitens the sea)
    mat.onBeforeCompile = sh => { ps1Compile(sh); Object.assign(sh.uniforms, U_);
      sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'uniform float uT; uniform sampler2D uDepth; uniform sampler2D uRip; uniform vec2 uO; uniform float uSpan; varying vec3 vWP; float nR1, nR2, nR3;\n' + sh.fragmentShader
        .replace('#include <map_fragment>', `
          float sN = vWP.z - uO.y, xN = uO.x - vWP.x, d = texture2D(uDepth, vec2((xN + uSpan) / (2.0 * uSpan), (sN + uSpan) / (2.0 * uSpan))).r * 10.0;
          nR1 = texture2D(uRip, vWP.xz * vec2(.03, .07) + vec2(uT * .045, uT * .012)).r; nR2 = texture2D(uRip, vWP.xz * vec2(.09, .05) + vec2(uT * .07, -uT * .02)).r;
          nR3 = texture2D(uRip, vWP.xz * vec2(.2, .14) + vec2(uT * .15, uT * .05)).r; float brk = texture2D(uRip, vWP.xz * vec2(.38, .15) + vec2(uT * .24, uT * .03)).r;
          vec3 wc = mix(${v3(sh_)}, ${v3(dp_)}, smoothstep(.3, 4.5, d)) * (.86 + .3 * (nR1 * .6 + nR2 * .4));
          wc += vec3(.6, 1.0, .95) * (1.0 - smoothstep(.0, .3, abs((nR1 - nR3) * 5.0))) * .3 * (1.0 - smoothstep(.6, 3.0, d));
          wc += vec3(.85, 1.0, 1.0) * smoothstep(.36, .5, nR1 * nR2) * .22;
          vec3 vd = normalize(cameraPosition - vWP); wc = mix(wc, vec3(.8, .94, .98), pow(1.0 - clamp(vd.y, 0.0, 1.0), 4.0) * ${(WT.fres ?? .4).toFixed(2)});
          wc += vec3(1.0) * smoothstep(.6, .66, nR3) * smoothstep(.54, .6, nR1) * (.5 + .5 * sin(uT * 5.0 + vWP.x * 3.1 + vWP.z * 2.3)) * ${(WT.glint ?? .6).toFixed(2)};
          float e_ = d + (nR2 - .5) * .45, foam = smoothstep(.55, .18, e_) * (.6 + .4 * smoothstep(.45, .6, brk)) + (1.0 - smoothstep(.0, .16, abs(e_ - .95))) * smoothstep(.5, .62, brk) * .55;
          foam = clamp(foam, 0.0, 1.0); wc = mix(wc, vec3(.96, 1.0, 1.0), foam * .85);
          diffuseColor.rgb = wc; diffuseColor.a = mix(.8, .95, smoothstep(.2, 2.0, d)) + foam * .1;`)
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(normal + vec3(nR1 - .5 + (nR3 - .5) * .7, 0.0, nR2 - .5 - (nR3 - .5) * .5) * .6);'); };
    { const f0 = mat.onBeforeCompile; mat.onBeforeCompile = sh => { f0(sh); gfxWaterCompile(sh); }; }   // (the mirror: src/60-graphics.js, only where GFX_PLACE says)
    mat.customProgramCacheKey = () => 'bkwater' + sh_.getHex() + '|' + dp_.getHex() + '|' + (WT.fres ?? .4) + (WT.glint ?? .6);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), mat); m.rotation.x = -PI / 2; tw(0, 0, WT.y, m.position); m.userData.keep = true; m.userData.gfxWater = true; scene.add(m); BKT.water = U_.uT; BKT.waterMat = mat; }
  if (S.lava) { const flow = TX.lavaFlow.clone(); flow.needsUpdate = true; flow.wrapS = flow.wrapT = THREE.RepeatWrapping; flow.repeat.set(70, 70); TH.flow = flow;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(640, 640), new THREE.MeshBasicMaterial({ map: flow, color: 0xffe0c8, fog: true })); m.rotation.x = -PI / 2; tw(0, 0, S.lava.y, m.position); m.userData.keep = true; scene.add(m); }
  // --- the building kit, as Nargothrond's: walls with pointed or round openings and blind arches, gables, rounded blocks, drums, conical caps with a ball (never a pyramid)
  const archPts = (c, w, h, v0, shape) => { const pts = []; if (shape === 'step') { const sp = v0 + Math.max(0, h - 1.3 * w); return [[c - w, sp], [c - w * .55, sp + w * .45], [c, sp + w * 1.3], [c + w * .55, sp + w * .45], [c + w, sp]]; }   /* (the Dwarves' arch: pointed, its shoulders cut at an angle) */
    if (shape === 'round') { const sp = v0 + Math.max(0, h - w); for (let k = 0; k <= 12; k++) { const a = PI - k / 12 * PI; pts.push([c + Math.cos(a) * w, sp + Math.sin(a) * w]); } }
    else { const sp = v0 + Math.max(0, h - 1.732 * w); for (let k = 0; k <= 6; k++) { const a = PI - k / 6 * (PI / 3); pts.push([c + w + Math.cos(a) * 2 * w, sp + Math.sin(a) * 2 * w]); } for (let k = 1; k <= 6; k++) { const a = PI / 3 - k / 6 * (PI / 3); pts.push([c - w + Math.cos(a) * 2 * w, sp + Math.sin(a) * 2 * w]); } }
    return pts; };
  const orient = (m, s0, x0, s1, x1, y0) => { const A = tw(s0, x0, y0), Bw = tw(s1, x1, y0), dir = Bw.clone().sub(A).normalize(), up = new V3(0, 1, 0), perp = dir.clone().cross(up); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(dir, up, perp)); m.position.copy(A); };
  const KEY = new THREE.OctahedronGeometry(1, 0), child = (m, geo, mat, x, y, z, sx, sy, sz) => { const c = new THREE.Mesh(geo, mat); c.position.set(x, y, z); c.scale.set(sx, sy, sz); m.add(c); return c; };
  const archShape = (c, w, oh, shape, v0 = 0) => { const s_ = new THREE.Shape(); s_.moveTo(c - w, v0); for (const [u, v] of archPts(c, w, oh, v0, shape)) s_.lineTo(u, v); s_.lineTo(c + w, v0); return s_; };
  const archFill = (m, c, w, oh, shape, mat, z, v0 = 0) => { const g = new THREE.ShapeGeometry(archShape(c, w, oh, shape, v0)), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - c + w) / (2 * w), (p.getY(i) - v0) / oh); g.translate(0, 0, z); const f = new THREE.Mesh(g, mat); m.add(f); return f; };
  const archRing = (m, c, w, oh, shape, t, d, z, mat = stoneHi, v0 = 0) => { const oo = shape === 'round' ? oh + t : shape === 'step' ? Math.max(0, oh - 1.3 * w) + 1.3 * (w + t) : Math.max(0, oh - 1.732 * w) + 1.732 * (w + t), O = archPts(c, w + t, oo, v0, shape), I = archPts(c, w, oh, v0, shape), s_ = new THREE.Shape();
    s_.moveTo(c - w - t, v0); for (const [u, v] of O) s_.lineTo(u, v); s_.lineTo(c + w + t, v0); s_.lineTo(c + w, v0); for (const [u, v] of [...I].reverse()) s_.lineTo(u, v); s_.lineTo(c - w, v0);
    const r = new THREE.Mesh(new THREE.ExtrudeGeometry(s_, { depth: d, bevelEnabled: false, curveSegments: 4 }).translate(0, 0, z), mat); m.add(r); return r; };
  const wall = (s0, x0, s1, x1, y0, h, th, { ops = [], wins = [], blind = [], mat = stone, solid = true, base = -2, bands = [], cap = false, keys = true, crown = 0, cren = false, bevel = Math.min(.2, th * .3) } = {}) => {
    const len = Math.hypot(s1 - s0, x1 - x0), sh = new THREE.Shape(); sh.moveTo(0, 0);
    for (const [c, w, oh, shape] of [...ops].sort((a, b) => a[0] - b[0])) { sh.lineTo(c - w, 0); for (const [u, v] of archPts(c, w, oh, 0, shape)) sh.lineTo(u, v); sh.lineTo(c + w, 0); }
    sh.lineTo(len, 0); sh.lineTo(len, h); if (crown) for (let k = 1; k < 16; k++) { const u = len * (1 - k / 16); sh.lineTo(u, h + crown * Math.sin(PI * u / len)); } sh.lineTo(0, h);
    for (const [c, w, v0, oh, shape] of wins) { const p = new THREE.Path(), pts = archPts(c, w, oh, v0, shape); p.moveTo(c - w, v0); for (const [u, v] of pts) p.lineTo(u, v); p.lineTo(c + w, v0); sh.holes.push(p); }
    const geo = new THREE.ExtrudeGeometry(sh, bevel > .02 ? { depth: th - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 6 } : { depth: th, bevelEnabled: false }); geo.translate(0, 0, bevel > .02 ? -th / 2 + bevel : -th / 2); const m = new THREE.Mesh(geo, mat); orient(m, s0, x0, s1, x1, y0); scene.add(m);
    blind.forEach(([c, w, oh, shape, bm], bi) => { const z = th / 2 + .03 + bi * .04; archFill(m, c, w, oh, shape, bm || bay, z); if (w > .7) archRing(m, c, w, oh, shape, Math.min(.32, w * .16), .2, z - .03); if (keys && shape !== 'round') child(m, KEY, stoneHi, c, oh + .75, z + .15, .42, .7, .2); });
    if (keys) { for (const [c, w, oh, shape] of ops) if (shape !== 'round') child(m, KEY, stoneHi, c, oh + .5, th / 2 + .1, .5, .8, .22); }
    for (const v of bands) child(m, GEO_BOX, stoneHi, len / 2, v, 0, len + .1, .32, th + .18);
    if (cap) child(m, GEO_BOX, stoneHi, len / 2, h + .18, 0, len + .2, .36, th + .3);
    if (cren) { const n = Math.max(1, Math.round(len / 1.9)); for (let k = 0; k < n; k++) { const u = (k + .5) / n, s = lerp(s0, s1, u), x = lerp(x0, x1, u), a = Math.atan2(x1 - x0, s1 - s0); for (const sd of cren === 'both' ? [-1, 1] : [1]) merl.push([s + Math.cos(a + PI / 2) * sd * (th / 2 - .25), x + Math.sin(a + PI / 2) * sd * (th / 2 - .25), y0 + h, a + PI / 2 * sd, 1]); } }
    if (solid) { const ds = (s1 - s0) / len, dx = (x1 - x0) / len, hs = Math.abs(ds) * .45 + Math.abs(dx) * Math.max(.35, th / 2), hx = Math.abs(dx) * .45 + Math.abs(ds) * Math.max(.35, th / 2);
      for (let u = .45; u < len; u += .8) { if (ops.some(([c, w, oh]) => Math.abs(u - c) < w - .1 && oh > 2.2)) continue; const s = s0 + ds * u, x = x0 + dx * u; B.push([s - hs, s + hs, x - hx, x + hx, y0 + h, 'wall', y0 + base]); } }
    return m; };
  const gable = (s0, x0, s1, x1, y0, h, th, mat = stone) => { const len = Math.hypot(s1 - s0, x1 - x0), sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(len, 0); sh.lineTo(len / 2, h); sh.lineTo(0, 0); const geo = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false }); geo.translate(0, 0, -th / 2); const m = new THREE.Mesh(geo, mat); orient(m, s0, x0, s1, x1, y0); scene.add(m);
    for (const sd of [0, 1]) { const e = child(m, GEO_BOX, stoneHi, sd ? len * .75 : len * .25, h / 2, 0, Math.hypot(len / 2, h) + .4, .4, th + .3); e.rotation.z = (sd ? -1 : 1) * Math.atan2(h, len / 2); } return m; };
  const box = (s, x, y, w, h, d, mat = stone, a = 0) => { const q = tw(s, x, y); const m = part(nkRBox(w, h, d), mat, scene, q.x, q.y + h / 2, q.z); m.rotation.y = a; return m; };
  // (with S.stoneTri, a round tower's stone laid on by its own corners, a whole number of times round: laid on by the world, it smears round a curve)
  const cylU = S.stoneTri ? new Map([[stone, ST(pal.stone ?? 0xffffff, { tri: 0 })], [stoneHi, ST(pal.stoneHi ?? 0xfff6e4, { bump: .4, tri: 0 })], [stoneLo, ST(pal.stoneLo ?? 0xe0d0b0, { tri: 0 })]]) : null;
  const cyl = (s, x, y, r0, r1, h, mat = stone, n = 16) => { const q = tw(s, x, y), g = new THREE.CylinderGeometry(r0, r1, h, n);
    if (cylU && cylU.has(mat)) { const U = g.attributes.uv, k = Math.max(1, Math.round(TAU * r0 / S.stoneTri)), v = h / S.stoneTri; for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) * k, U.getY(i) * v); mat = cylU.get(mat); }
    return part(g, mat, scene, q.x, q.y + h / 2, q.z); };
  const cone = (s, x, y, r, h, mat = stone, n = 16) => { const q = tw(s, x, y), m = part(new THREE.ConeGeometry(r, h, Math.max(n, 12)), mat, scene, q.x, q.y + h / 2, q.z); part(new THREE.SphereGeometry(Math.max(.1, r * .14), 8, 6), stoneHi, scene, q.x, q.y + h + r * .08, q.z); return m; };
  const dome = (s, x, y, r, mat = stone) => { const q = tw(s, x, y); return part(new THREE.SphereGeometry(r, 16, 8, 0, 2 * PI, 0, PI / 2), mat, scene, q.x, q.y, q.z); };
  const glow = (s, x, y, col, sz, op) => { const g = glowSprite(col, sz, op); tw(s, x, y, g.position); scene.add(g); return g; };
  const solidR = (s, x, r, y0, top) => B.push([s - r, s + r, x - r, x + r, top, 'wall', y0 - 2]);
  // a round tower: a drum from y0 (its foot hidden in the ground) h high, carved bands, a ring of windows near the top, a crenellated crown, and a
  // conical roof (roof: its colour, or false for an open crenellated top); r its radius
  const roundTower = (s, x, y0, h, r, { roof = true, wins = 4, bands = true, mat = stone, cren = true, roofH = r * 1.9 } = {}) => {
    cyl(s, x, y0 - 3, r, r * 1.06, h + 3, mat, 22); if (bands) for (const v of [h * .45, h - 1.6]) cyl(s, x, y0 + v, r + .14, r + .14, .36, stoneHi, 22);
    for (let k = 0; k < wins; k++) { const a = k / wins * 2 * PI + .4; box(s + Math.cos(a) * (r - .12), x + Math.sin(a) * (r - .12), y0 + h - 4.2, .5, 1.5, .5, k % 2 ? dark : winLit, -a); }
    cyl(s, x, y0 + h, r + .35, r + .35, .5, stoneHi, 22); if (cren) { const n = Math.max(6, Math.round(2 * PI * r / 1.5)); for (let k = 0; k < n; k++) { const a = k / n * 2 * PI; merl.push([s + Math.cos(a) * (r + .1), x + Math.sin(a) * (r + .1), y0 + h + .5, a, .9]); } }
    if (roof) { cyl(s, x, y0 + h + .5, r - .3, r - .2, 1.4, stoneLo, 20); cone(s, x, y0 + h + 1.9, r + .25, roofH, roofM, 20); }
    solidR(s, x, r * .85, y0, y0 + h + 1); return y0 + h; };
  const lantern = (s, x, y, r) => { cyl(s, x, y + .3, r * .45, r * .45, 1, lampM); cyl(s, x, y + 1.3, r, r, .3, stoneHi); cone(s, x, y + 1.6, r, r * 1.2, stone); glow(s, x, y + .9, 0xffe0a0, r * 4.2, .9); };
  // --- the rock: outcrops, one mass each from below the ground to a rounded top (nkOutcrop), moss (or snow) on every face turned up; never stacked boulders
  const onWay = (s, x) => { const q = bkPad(S, s, x); return !!(q && q[1] !== 'c') || !!bkOnBridge(S, s, x); };
  const clearOf = (s, x, r) => { if (onWay(s, x)) return false; for (const f of [.45, .8, 1.05]) for (let a = 0; a < 16; a++) if (onWay(s + Math.cos(a * PI / 8) * r * f, x + Math.sin(a * PI / 8) * r * f)) return false; return true; };
  const nearPath = (s, x, r) => Y.path.some(p => Math.hypot(p[0] - s, p[1] - x) < r + 14);
  const footMin = (s, x, r) => { let m = at(s, x); for (const f of [.6, .9, 1.12]) for (let a = 0; a < 12; a++) m = Math.min(m, at(s + Math.cos(a * PI / 6) * r * f, x + Math.sin(a * PI / 6) * r * f)); return m; };
  const pillar = (s, x, base, top, r, o = {}) => { if (!o.perch) { const fm_ = footMin(s, x, r * 1.6); base = Math.min(base, fm_ - 1.5); if (S.water && fm_ < S.water.y - .3) BKT.sprays.push([s, x, r]); } const h = top - base; if (h < 1.5) return;
    const q = tw(s, x, base), pcs = []; nkOutcrop(pcs, q, r * (o.mass ? 1.1 : 1), h); for (const [g, e] of pcs) { if (!OC.has(g)) OC.set(g, [[], []]); OC.get(g)[o.shadow === false ? 1 : 0].push(e); }
    if (o.ivy !== false && !S.snow && S.ivy !== false && Math.random() < .7) for (let k = 0, m = 1 + (r / 2.4 | 0); k < m; k++) { const a = rand(0, TAU), f = rand(.55, .8); ivy.push([s + Math.cos(a) * r * .95, x + Math.sin(a) * r * .95, base + h * f, rand(3, Math.min(10, h * f * .7)), a, rand(1.6, 3.2)]); }
    if (o.solid !== false && nearPath(s, x, r)) B.push([s - r * .7, s + r * .7, x - r * .7, x + r * .7, top, 'wall', base]); };
  // --- walls along the edge of every way and court where the ground beside it falls away: swept along its curve, the face leaning back a little, a
  //     rounded band under its top, blind arches let into it where it stands tall, a parapet with a rounded coping (crenellated 'cren', a balustrade
  //     'bal', 'low' or 'plain'); left open where a way beside it is as high
  const BAT = .09, triU = S.stoneTri ? { tri: 0 } : {}, stoneW = ST(pal.stone ?? 0xffffff, { side: THREE.DoubleSide, ...triU }), stoneWH = ST(pal.stoneHi ?? 0xfff6e4, { bump: .4, side: THREE.DoubleSide, ...triU });   // (with S.stoneTri, laid on by the sweep's own corners: by the world it smears round a curve)
  const sweep = (run, prof, mat) => { const pos = [], uv = [], idx = [], P_ = prof.length; let L_ = 0;
    run.forEach((r, i) => { if (i) L_ += Math.hypot(r[0] - run[i - 1][0], r[1] - run[i - 1][1]); prof.forEach(f => { const [o, y] = f(r[4], r[5]), q = tw(r[0] + r[2] * o, r[1] + r[3] * o, y); pos.push(q.x, q.y, q.z); uv.push(L_ / (S.stoneTri || 3), y / (S.stoneTri || 3)); }); });
    for (let i = 0; i + 1 < run.length; i++) for (let k = 0; k + 1 < P_; k++) { const a = i * P_ + k, b = a + P_; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; scene.add(m); return m; };
  const arc = (cs, cy, r, a0, a1, n = 5) => Array.from({ length: n + 1 }, (_, k) => { const a = lerp(a0, a1, k / n); return (f, t) => [cs + Math.cos(a) * r, t + cy + Math.sin(a) * r]; });
  const P_FACE = [(f, t) => [0, t], (f, t) => [(t - f) * BAT, f - 1]], P_BAND = arc(.05, -.55, .17, -PI / 2, PI / 2);
  const P_PARA = h => [(f, t) => [-.02, t - .05], (f, t) => [-.02, t + h - .25], ...arc(-.27, h - .25, .25, 0, PI, 6), (f, t) => [-.52, t - .05]];
  const P_RAIL = [(f, t) => [-.06, t + .78], (f, t) => [-.06, t + .9], ...arc(-.27, .9, .21, 0, PI, 4), (f, t) => [-.48, t + .78]];
  const P_PLINTH = [(f, t) => [-.04, t - .05], (f, t) => [-.04, t + .16], (f, t) => [-.5, t + .16], (f, t) => [-.5, t - .05]];
  const blindRun = run => { let L_ = 0, next = 2.4; for (let i = 1; i < run.length; i++) { const A = run[i - 1], Bq = run[i]; L_ += Math.hypot(Bq[0] - A[0], Bq[1] - A[1]); if (L_ < next) continue; next = L_ + 3.8; const j = Math.max(0, i - 3), C_ = run[j], D = run[Math.min(run.length - 1, i + 3)], top = Math.min(C_[5], D[5]), foot = Math.max(C_[4], D[4]), h = top - foot - 1.1; if (h < 2.6 || S.blind === false) continue;
      const g = new THREE.Object3D(), A_ = tw(C_[0], C_[1], 0), B_ = tw(D[0], D[1], 0), out_ = tw(Bq[0] + Bq[2], Bq[1] + Bq[3], 0).sub(tw(Bq[0], Bq[1], 0)), dir = B_.clone().sub(A_).normalize(), perp = dir.clone().cross(UPV), flip = perp.dot(out_) < 0, l = Math.hypot(D[0] - C_[0], D[1] - C_[1]);
      orient(g, flip ? D[0] : C_[0], flip ? D[1] : C_[1], flip ? C_[0] : D[0], flip ? C_[1] : D[1], foot); g.rotateX(-Math.atan(BAT)); const oh = Math.min(h * .82, 9), w = Math.min(l / 2 - .25, oh * .3, 1.6), z = (top - foot) * BAT;
      archFill(g, l / 2, w, oh, S.arch || 'point', bay, z + .02); archRing(g, l / 2, w, oh, S.arch || 'point', .2, .2, z - .05, stoneHi); g.updateMatrixWorld(true); [...g.children].forEach(c => scene.attach(c)); } };
  const blockRun = (run, o, top, foot, half = .4) => { let L_ = 99; for (let i = 0; i < run.length; i++) { if (i) L_ += Math.hypot(run[i][0] - run[i - 1][0], run[i][1] - run[i - 1][1]); if (L_ < .7 && i < run.length - 1) continue; L_ = 0; const r = run[i], s = r[0] + r[2] * o, x = r[1] + r[3] * o; B.push([s - half, s + half, x - half, x + half, top(r), 'wall', foot(r)]); } };
  const mossAlong = (run, o, dy, w) => { if (S.wallMoss === false) return; let i = 0; while (i < run.length - 2) { const n = 6 + (Math.random() * 20 | 0), seg = run.slice(i, i + n); if (Math.random() < (S.snow ? .95 : .7) && seg.length > 2) mossRuns.push({ w, pts: seg.map(r => tw(r[0] + r[2] * o, r[1] + r[3] * o, r[5] + dy).toArray()) }); i += n + (Math.random() * 7 | 0); } };
  const edgeWalls = (pts, which, yOf, para) => {
    const ok = pts.map(p => { if (p[5] === true) return null; const y = yOf(p), q0 = bkPadExact(S, p[0] + p[2] * .3, p[1] + p[3] * .3); if (q0 && q0[2] !== which && Math.abs(q0[0] - y) < 1.6) return null;   /* (a way meeting it, however slanting: open) */ let foot = 1e9, nb = null; if ([.6, 1.4, 2.4].some(d => bkOnBridge(S, p[0] + p[2] * d, p[1] + p[3] * d))) return null;   /* (open where a bridge lands) */ for (const d of [.9, 1.7, 2.8]) { const q = bkPadExact(S, p[0] + p[2] * d, p[1] + p[3] * d); if (q && (q[2] !== which || Math.abs(q[0] - y) > 1.5)) { nb = q; break; } if (q) { nb = 0; break; } foot = Math.min(foot, at(p[0] + p[2] * d, p[1] + p[3] * d)); }
      if (nb === 0) return null; if (nb) return nb[0] < y - (nb[1] === 's' || nb[1] === 'p' ? 1.2 : .6) ? [nb[0], y, para(nb[2])] : null; return foot < y - .6 ? [foot - .6, y, para(null)] : null; });   // (a pass of the same way below it: a wall down to it; the same way at its own height, where it turns: open)
    const runs = []; let cur = null; ok.forEach((e, i) => { if (!e) { cur = null; return; } if (!cur) runs.push(cur = []); const p = pts[i]; cur.push([p[0], p[1], p[2], p[3], e[0], e[1], e[2]]); });
    for (const run of runs) { if (run.length < 3) continue; sweep(run, P_FACE, stoneW); sweep(run, P_BAND, stoneWH); blindRun(run);
      for (const kind of ['plain', 'low', 'cren', 'bal']) { const sub = []; let c2 = null; run.forEach(r => { if (r[6] === kind && r[5] - r[4] > 1.1) { if (!c2) sub.push(c2 = []); c2.push(r); } else c2 = null; }); for (const r2 of sub) { if (r2.length < 2) continue;
        if (kind === 'bal') { sweep(r2, P_PLINTH, stoneWH); sweep(r2, P_RAIL, stoneWH); let L_ = 0; for (let i = 1; i < r2.length; i++) { L_ += Math.hypot(r2[i][0] - r2[i - 1][0], r2[i][1] - r2[i - 1][1]); if (L_ < .34) continue; L_ = 0; const r = r2[i]; balu.push([r[0] - r[2] * .27, r[1] - r[3] * .27, r[5] + .16]); } blockRun(r2, -.22, r => r[5] + 1, r => r[5] - 2, .28); mossAlong(r2, -.27, 1.1, .44); }
        else { const h = kind === 'low' ? .75 : kind === 'cren' ? .95 : 1.05; sweep(r2, P_PARA(h), stoneWH); blockRun(r2, -.22, r => r[5] + h + (kind === 'cren' ? .7 : 0), r => r[5] - 2, .28); mossAlong(r2, -.27, h - .02, .52);
          if (kind === 'cren') { let L_ = 0; for (let i = 1; i < r2.length; i++) { L_ += Math.hypot(r2[i][0] - r2[i - 1][0], r2[i][1] - r2[i - 1][1]); if (L_ < 1.7) continue; L_ = 0; const r = r2[i]; merl.push([r[0] - r[2] * .27, r[1] - r[3] * .27, r[5] + h - .05, Math.atan2(r[3], r[2]), 1]); } } } } }
      if (!S.snow && S.ivy !== false) for (let i = (Math.random() * 10) | 0; i < run.length; i += 12 + (Math.random() * 14 | 0)) { const r = run[i]; if (r[5] - r[4] > 3 && Math.random() < .5) ivy.push([r[0] + r[2] * .35, r[1] + r[3] * .35, r[5] + .6, rand(3, Math.min(10, r[5] - r[4] - .5)), Math.atan2(r[3], r[2]), rand(1.6, 3.4)]); } }
    return runs; };
  const outline = (cs, cx, inside, ra, rb) => { const n = Math.ceil(2 * PI * Math.max(ra, rb) * 1.5 / .5), P_ = [];
    for (let k = 0; k < n; k++) { const a = k / n * 2 * PI, ds = Math.cos(a) * ra, dx = Math.sin(a) * rb; let lo = 0, hi = 2.2; if (inside(cs + ds * hi, cx + dx * hi)) continue; for (let it = 0; it < 22; it++) { const m = (lo + hi) / 2; if (inside(cs + ds * m, cx + dx * m)) lo = m; else hi = m; } P_.push([cs + ds * lo, cx + dx * lo]); }
    return P_.map((p, i) => { const A = P_[(i + P_.length - 1) % P_.length], Bq = P_[(i + 1) % P_.length]; let ts = Bq[0] - A[0], tx = Bq[1] - A[1]; const l = Math.hypot(ts, tx) || 1; let os = tx / l, ox = -ts / l; if (os * (p[0] - cs) + ox * (p[1] - cx) < 0) { os = -os; ox = -ox; } return [p[0], p[1], os, ox]; }); };
  for (const c of S.courts) if (c.edge !== false) edgeWalls(outline(c.s, c.x, (s, x) => bkOvalR(c, s, x) < 1, c.a, c.b), c.id, () => c.y, () => c.edge || 'bal');
  for (const R_ of S.RIB) if (R_.edge !== false) for (const sd of [-1, 1]) { const P_ = R_.pts, pts = P_.map((p, i) => { const nb = P_[Math.min(i + 1, P_.length - 1)], pb = P_[Math.max(i - 1, 0)], ds = nb[0] - pb[0], dx = nb[1] - pb[1], l = Math.hypot(ds, dx) || 1, os = -dx / l * sd, ox = ds / l * sd; return [p[0] + os * R_.hw, p[1] + ox * R_.hw, os, ox, p[2], ngOnRib(R_, p[0] + os * R_.hw, p[1] + ox * R_.hw)[0] < R_.hw - .12]; });   // (the last: on the inside of a sharp bend, where its edge would cut across its own way)
    const runs = edgeWalls(pts, R_.id, p => p[4], () => R_.edge || 'cren');
    for (const run of runs) if (run.length > 6) for (const r of [run[0], run[run.length - 1]]) if (r[5] - r[4] > 1.1) lamps.push([r[0] - r[2] * .27, r[1] - r[3] * .27, r[5] + .95]); }
  // --- the stairs: steps up every steep stretch of the ways, curving with them, their noses rounded
  for (const R_ of S.RIB) { const P_ = R_.pts, src = R_.src;
    for (let c = 0; c + 1 < src.length; c++) { const i0 = P_.findIndex(p => p[5] === c), i1 = P_.length - 1 - [...P_].reverse().findIndex(p => p[5] === c), run = P_.slice(Math.max(0, i0 - 1), i1 + 1), y0 = src[c][2], y1 = src[c + 1][2];
      if (i0 < 0 || run.length < 2 || P_[i0][4] <= .2) continue; const n = Math.max(1, Math.round(Math.abs(y1 - y0) / .4)), l0 = run[0][3], l1 = run[run.length - 1][3];
      for (let k = 0; k < n; k++) { const la = lerp(l0, l1, k / n), lb = lerp(l0, l1, (k + 1) / n), lm = (la + lb) / 2; let j = 0; while (j + 2 < run.length && run[j + 1][3] < lm) j++; const A = run[j], Bq = run[j + 1], f = clamp((lm - A[3]) / (Bq[3] - A[3] || 1), 0, 1), s = lerp(A[0], Bq[0], f), x = lerp(A[1], Bq[1], f), a = Math.atan2(-(Bq[1] - A[1]), Bq[0] - A[0]), yt = lerp(y0, y1, (k + .8) / n);
        box(s, x, yt - .5, R_.hw * 2 - .3, .5, lb - la + .08, stoneHi, a); } } }
  // --- a bridge: its deck a walkable span, parapets along it (crenellated or capped), arches under it down to its foot
  const bridge = (b, { arches = [], foot = -10, cren = true, turret = null } = {}) => { const len = Math.hypot(b.s1 - b.s0, b.x1 - b.x0), ds = (b.s1 - b.s0) / len, dx = (b.x1 - b.x0) / len, ns = -dx, nx = ds;
    wall(b.s0, b.x0, b.s1, b.x1, foot, b.y - foot, b.hw * 2 + .6, { ops: arches.map(([u, w, h]) => [u * len, w, h, 'round']), solid: false, bands: [b.y - foot - .55], keys: false });
    for (const sd of [-1, 1]) { const o = sd * (b.hw + .3); wall(b.s0 + ns * o, b.x0 + nx * o, b.s1 + ns * o, b.x1 + nx * o, b.y, cren ? .9 : 1, .6, { mat: stoneHi, cap: !cren, keys: false, solid: false });
      for (let u = .4; u < len; u += .7) { const s = b.s0 + ds * u + ns * o, x = b.x0 + dx * u + nx * o; B.push([s - .35, s + .35, x - .35, x + .35, b.y + 1.2, 'wall', b.y - 2]); }
      if (cren) { const n = Math.round(len / 1.9); for (let k = 0; k < n; k++) { const u = (k + .5) / n * len; merl.push([b.s0 + ds * u + ns * o, b.x0 + dx * u + nx * o, b.y + .9, Math.atan2(nx * sd, ns * sd), .9]); } } }
    paveStrip([[b.s0, b.x0], [lerp(b.s0, b.s1, .5), lerp(b.x0, b.x1, .5)], [b.s1, b.x1]], b.hw - .05, () => b.y, 0);
    (L.spans = L.spans || []).push({ s0: b.s0, x0: b.x0, s1: b.s1, x1: b.x1, L: len, hw: b.hw - .1, ia: b.ia || 'the near side', ib: b.ib || 'the far side', yAt: () => b.y }); };
  // --- a catwalk: a walkway of planks across, on posts down to its foot (or hung on rods from above: hang, the height they hang from), a rail either
  //     side; b as a bridge (list it in S.bridges, so it's walked on and the way crosses it). mat/post: its planks and its posts and rails
  const woodM = surf(TX.wood || TX.ngStone, { sky, color: pal.wood ?? 0x9a7650, rough: .9, bump: 1.4, tri: 2 }), woodD = surf(TX.wood || TX.ngStone, { sky, color: pal.woodDark ?? 0x5e4a36, rough: .9, bump: 1.4, tri: 2 });
  const catwalk = (b, { foot = -4, mat = woodM, post = woodD, rail = true, every = 2.8, hang = 0, th = .2 } = {}) => { const len = Math.hypot(b.s1 - b.s0, b.x1 - b.x0), ds = (b.s1 - b.s0) / len, dx = (b.x1 - b.x0) / len, ns = -dx, nx = ds, a = -Math.atan2(dx, ds);   /* (box() turns the other way to the way's heading) */
    for (let u = .22; u < len - .1; u += .44) box(b.s0 + ds * u, b.x0 + dx * u, b.y - th, b.hw * 2 + .1, th, .4, Math.random() < .25 ? post : mat, a);
    for (const sd of [-1, 1]) { const o = sd * (b.hw - .05), n = Math.max(1, Math.round(len / every));
      for (let k = 0; k <= n; k++) { const u = k / n * len, s = b.s0 + ds * u + ns * o, x = b.x0 + dx * u + nx * o; if (hang) cyl(s, x, b.y - th, .05, .05, hang - b.y + th, post, 5); else cyl(s, x, foot, .13, .15, b.y - foot + (rail ? 1.05 : 0), post, 7); }
      if (rail) for (const h of [1.05, .55]) box(b.s0 + ds * len / 2 + ns * o, b.x0 + dx * len / 2 + nx * o, b.y + h - .07, .12, .12, len, post, a);
      if (rail) for (let u = .4; u < len; u += .7) { const s = b.s0 + ds * u + ns * o, x = b.x0 + dx * u + nx * o; B.push([s - .3, s + .3, x - .3, x + .3, b.y + 1.2, 'wall', b.y - 2]); } }
    if (hang) for (const sd of [-1, 1]) for (let u = 0; u <= len; u += every) { const s = b.s0 + ds * u + ns * sd * (b.hw + .1), x = b.x0 + dx * u + nx * sd * (b.hw + .1); box(s, x, b.y - th - .12, .12, .12, b.hw * 2 + .5, post, a + PI / 2); }
    (L.spans = L.spans || []).push({ s0: b.s0, x0: b.x0, s1: b.s1, x1: b.x1, L: len, hw: b.hw - .1, ia: b.ia || 'the near side', ib: b.ib || 'the far side', yAt: () => b.y, end: !!b.end }); };
  // a straight run of curtain wall from point to point (pts [[s, x]]), its foot on the ground (min of foot and the ground), top at y, crenellated
  const curtain = (pts, top, th = 2.2, o = {}) => { for (let i = 0; i + 1 < pts.length; i++) { const [s0, x0] = pts[i], [s1, x1] = pts[i + 1]; let fy = 1e9; for (let u = 0; u <= 1.001; u += .1) for (const sd of [-1, 1]) fy = Math.min(fy, at(lerp(s0, s1, u) - (x1 - x0) * sd * .05, lerp(x0, x1, u) + (s1 - s0) * sd * .05)); fy -= 3;   /* (its foot under the lowest ground all along it) */ wall(s0, x0, s1, x1, fy, top - fy, th, { cren: o.cren ?? 'both', bands: o.bands ?? [top - fy - 1.6], mat: o.mat || stone, ops: o.ops && o.ops[i] || [] }); } };
  // --- trees: the UT2004 firs (only on your own computer: the Antalus firs from DM-DesertIsle's kit, re-toned bright as at Nargothrond), else the
  //     nature kit's pines (snowy where S.snow)
  const UK = UTK.bel_desertisle, UT_FIR = UK ? ['AntTreeb', 'AntTree', 'AntTwoTrees', 'AntTreeGroup', 'AntTreeb'].filter(n => UK.pieces[n]).map(n => [UK, n]) : [], UTL = new Map();
  const utLook = Kt => tn => { if (!UT_MASK.test(tn)) return { tone: [1.45, .72], rough: .9, bump: 1.2, env: .05 }; if (UTL.has(tn)) return { mat: UTL.get(tn) };
    const tx = utTex(Kt, tn, [1.6, .66]), m = ps1(new THREE.MeshLambertMaterial({ map: tx, alphaTest: .45, side: THREE.DoubleSide, emissive: S.snow ? 0x1a2430 : 0x1a2c0e })); m.color.setRGB(...(S.firTint || [1.35, 1.45, 1.15]));
    m.onBeforeCompile = sh => { ps1Compile(sh); sh.fragmentShader = sh.fragmentShader.replace('gl_FrontFacing ) ? vLightFront : vLightBack', 'gl_FrontFacing ) ? vLightFront : vLightFront').replace('gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'gl_FrontFacing ) ? vIndirectFront : vIndirectFront'); };
    m.customProgramCacheKey = () => 'bkUTLeaf' + (S.snow ? 's' : ''); UTL.set(tn, m); return { mat: m }; };
  const elf = S.snow ? null : elfBirches(S.leaf);   // (Rivendell's birches, wherever it doesn't snow: see elfBirches)
  const fir = (s, x, h, y) => { if (S.start && Math.hypot(s - S.start[0], x - S.start[1]) < 14) return; y = y ?? at(s, x);   /* (never by the start, where the camera begins) */ if (elf) return elf(s, x, y, h * rand(.75, .95)); if (UT_FIR.length && !S.noUTTrees) { const [Kt, n] = UT_FIR[(Math.random() * UT_FIR.length) | 0], p = Kt.pieces[n], sc = h / (p.b[5] - p.b[2]); utPut(Kt, n, s, x, y - .25 - p.b[2] * sc, rand(0, TAU), sc, utLook(Kt)); return; } const q = tw(s, x, y); firs.push([q.x, q.y - .3, q.z, h * .62, h, h * .62, rand(0, 6)]); };
  const utFir = UT_FIR.length || elf ? (s, x, h, y) => { if (S.start && Math.hypot(s - S.start[0], x - S.start[1]) < 14) return; if (elf) return elf(s, x, y ?? at(s, x), h * rand(.8, 1)); const [Kt, n] = UT_FIR[(Math.random() * UT_FIR.length) | 0], p = Kt.pieces[n], sc = h / (p.b[5] - p.b[2]); utPut(Kt, n, s, x, (y ?? at(s, x)) - .25 - p.b[2] * sc, rand(0, TAU), sc, utLook(Kt)); } : null;   // (a UT2004 Antalus tree whatever the place says: Nargothrond's trees; null without the kits)
  const tuft = (s, x, y, sz = rand(.5, .75)) => { const q = tw(s, x, y ?? at(s, x)); tufts.push([q.x, q.y, q.z, sz]); };
  // --- a waterfall: a sheet sliding over its lip (s, x, top), bowing out as it pours (out: [ds, dx] the way it faces) and widening, fading at its sides; white water churning at its foot, mist
  const fallTex = TX.ngFall.clone(); fallTex.needsUpdate = true; fallTex.wrapS = fallTex.wrapT = THREE.RepeatWrapping; BKT.falls.push(fallTex);
  const lavaFall = TX.lavaFlow.clone(); lavaFall.needsUpdate = true; lavaFall.wrapS = lavaFall.wrapT = THREE.RepeatWrapping; BKT.falls.push(lavaFall);
  const fall = (s, x, top, bottom, [ds, dx], w = 4, lava = false) => { const drop = top - bottom, NV = 28, NI = 10, pos = [], uv = [], idx = [], ns = -dx, nx = ds, k = clamp(drop / 30, .4, 2.2);
    for (let j = 0; j <= NV; j++) { const v = j / NV, wd = w + w * .8 * v, out = (2.6 * Math.sqrt(v) + .4 * v) * k, y = v < .08 ? top + .15 - v * 2 : top - (drop + .6) * Math.pow((v - .08) / .92, 1.25);
      for (let i = 0; i <= NI; i++) { const c = i / NI * 2 - 1, q = tw(s + ds * out + ns * c * wd / 2, x + dx * out + nx * c * wd / 2 + Math.sin(v * 9 + c * 2) * .12, y); pos.push(q.x, q.y, q.z); uv.push(i / NI, (1 - v) * Math.max(1, drop / 9)); } }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NI; i++) { const a = j * (NI + 1) + i, b = a + NI + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); fg.setIndex(idx); fg.computeVertexNormals();
    const m = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ map: lava ? lavaFall : fallTex, color: lava ? 0xffc080 : 0xffffff, transparent: true, opacity: .95, side: THREE.DoubleSide, depthWrite: false })); m.userData.keep = true; scene.add(m);
    if (lava) { glow(s + ds * 3 * k, x + dx * 3 * k, bottom + 2, 0xff6a20, w * 3, .6); return; }   /* (a fall of fire: glowing at its foot, no foam) */
    const fs = s + ds * 3 * k, fx_ = x + dx * 3 * k, pm = new THREE.Mesh(new THREE.CircleGeometry(w * 1.1, 32).rotateX(-PI / 2), ps1(new THREE.MeshBasicMaterial({ map: TX.ngFoamRing, color: 0xf8ffff, transparent: true, opacity: .8, depthWrite: false }))); tw(fs, fx_, bottom + .07, pm.position); pm.userData.keep = true; scene.add(pm);
    BKT.mists.push([fs, fx_, bottom, w]); glow(fs, fx_, bottom + 1.2, 0xffffff, w * 1.8, .3); };
  // --- a column of smoke: big soft puffs rising from (s, x, y), swelling and leaning on the wind (S.wind: how far it leans [s, x] per metre up), fading near the top, then starting again; drawn without fog so it stands against the sky. cols: its two colours
  TX.bkPuff = TX.bkPuff || mkTex(64, 64, g => { g.clearRect(0, 0, 64, 64); for (let i = 0; i < 9; i++) { const x = 32 + (sr() - .5) * 22, y = 32 + (sr() - .5) * 22, r = 12 + sr() * 12, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(.6, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); } }, false);
  BKT.cols = []; const smokeCol = (s, x, y, w, cols = [0x141012, 0x241a1a]) => { const col = { s, x, y, w, sp: [], ph: Math.random() };
    for (let k = 0; k < 18; k++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.bkPuff, color: cols[k % 3 ? 0 : 1], transparent: true, depthWrite: false, opacity: .8, fog: false })); m.userData.keep = true; tw(s, x, y, m.position); m.userData.home = [m.position.x, m.position.z]; m.material.rotation = rand(0, TAU); scene.add(m); col.sp.push(m); } BKT.cols.push(col); };
  // --- the place's own landmarks
  // --- a cavern's roof: the rock arching over the whole level from its walls (S.far rises to meet it), at about y, bulging and hanging lower towards
  //     the walls, with openings to the sky (holes [[s, x, radius]], their edges ragged). Not walked on; lit from below
  const cavern = (y, holes = [], o = {}) => { const E = C + (o.over ?? 50), st = 4, n = Math.round(2 * E / st), pos = [], idx = [], uv = [], id = [];
    const hy = (s, x) => { const e = Math.max(Math.abs(s), Math.abs(x)) / E, nn = Math.sin(s * .09) * Math.cos(x * .07) * 3 + Math.sin(s * .23 + x * .17) * 1.6 + Math.sin(x * .41 - s * .3) * .7; return y + nn - 40 * ngSS(.62, 1, e); };
    const open = (s, x) => holes.some(([hs, hx, r]) => Math.hypot(s - hs, x - hx) < r * (1 + .18 * Math.sin(Math.atan2(x - hx, s - hs) * 5 + hs)));
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const s = -E + j * st, x = -E + i * st, q = tw(s, x, hy(s, x)); id.push(pos.length / 3); pos.push(q.x, q.y, q.z); uv.push(x / 9, s / 9); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const s = -E + (j + .5) * st, x = -E + (i + .5) * st; if (open(s, x)) continue; const a = j * (n + 1) + i, b = a + n + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    if (g.attributes.normal.getY(0) > 0) { const I = g.index.array; for (let k = 0; k < I.length; k += 3) { const t = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = t; } g.computeVertexNormals(); }   /* (facing down, to be seen from under it) */
    const m = new THREE.Mesh(g, o.mat || ps1(new THREE.MeshLambertMaterial({ map: S.rockTex || TX.ngRock, color: pal.roofRock ?? 0x6a7276, emissive: 0x141210, side: THREE.DoubleSide }))); m.userData.noCast = true; m.receiveShadow = false; scene.add(m);
    for (const [hs, hx, r] of holes) glow(hs, hx, hy(hs, hx) + 2, 0xe8f6ff, r * 3, .3); return m; };
  // --- a shaft of daylight falling from an opening: a soft beam (r at its top, widening as it falls to bottom), motes of dust drifting in it, pulsing gently
  TX.bkBeam = TX.bkBeam || mkTex(8, 64, g => { const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.6, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 8, 64); }, false);
  BKT.shafts = []; const shaft = (s, x, top, bottom, r, col = 0xfff4dc, op = .1) => { const h = top - bottom, q = tw(s, x, bottom + h / 2), g = new THREE.CylinderGeometry(r, r * 1.35, h, 24, 1, true);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: TX.bkBeam, color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.position.copy(q); m.userData.keep = true; m.userData.home = [q.x, q.z]; scene.add(m);
    const N = 90, pp = new Float32Array(N * 3); for (let k = 0; k < N; k++) { const a = rand(0, TAU), d = Math.sqrt(Math.random()) * r * 1.1; pp.set([Math.cos(a) * d, rand(-h / 2, h / 2), Math.sin(a) * d], k * 3); }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xfff0d0, size: .22, transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    pts.position.copy(q); pts.userData.keep = true; pts.userData.home = [q.x, q.z]; scene.add(pts); BKT.shafts.push({ m, pts, h, op, ph: rand(0, TAU) }); return m; };
  // --- the dwarven pieces (Belegost, Nogrod): squared and stepped by the Dwarves' way, but every edge chamfered and every face carved deep.
  //     a heading a faces (cos a, sin a) in (s, x)
  const chamG = new Map(), chamBox = (w, h, d) => { const c = Math.min(.32, Math.min(w, h, d) * .14), k = [w, h, d].map(v => v.toFixed(2)).join(); if (chamG.has(k)) return chamG.get(k);
    const sh = new THREE.Shape(), a = w / 2, b = h / 2; sh.moveTo(-a + c, -b); sh.lineTo(a - c, -b); sh.lineTo(a, -b + c); sh.lineTo(a, b - c); sh.lineTo(a - c, b); sh.lineTo(-a + c, b); sh.lineTo(-a, b - c); sh.lineTo(-a, -b + c); sh.lineTo(-a + c, -b);
    const g = new THREE.ExtrudeGeometry(sh, { depth: Math.max(.01, d - 2 * c), bevelEnabled: true, bevelThickness: c, bevelSize: 0, bevelSegments: 1 }); g.translate(0, 0, -(d - 2 * c) / 2); chamG.set(k, g); return g; };
  const dblock = (s, x, y, w, h, d, mat = stone, a = 0) => { const q = tw(s, x, y), m = part(chamBox(w, h, d), mat, scene, q.x, q.y + h / 2, q.z); m.rotation.y = -a; return m; };   /* (w across the heading, d along it) */
  const fwd = (a, u) => [Math.cos(a) * u, Math.sin(a) * u], side = (a, u) => [-Math.sin(a) * u, Math.cos(a) * u];
  // a carved front: a panel just proud of a face (its middle s, x; heading a; w wide, from y up h), rows of narrow stepped blind windows, deep bands
  const carve = (s, x, y, w, h, a, { rows = 1, win = 1.9, door = 0 } = {}) => { const [ls, lx] = side(a, -w / 2), [rs, rx] = side(a, w / 2), [fs, fx] = fwd(a, .1), bl = [], n = Math.max(1, Math.floor(w / 2.6));
    for (let r = 0; r < rows; r++) { const v0 = 1.2 + r * (h - 1) / rows, wh = Math.min(win * 2.2, (h - 1) / rows - 1.6); for (let k = 0; k < n; k++) { const u = (k + .5) * w / n; if (door && Math.abs(u - w / 2) < door + .8 && r === 0) continue; bl.push([u, .38, v0 + wh, 'step']); } }
    if (door) bl.push([w / 2, door, Math.min(h - 1, door * 3.2), 'step', K.doorM]);
    wall(s + rs + fs, x + rx + fx, s + ls + fs, x + lx + fx, y, h, .3, { blind: bl.map(([c, ww, oh, sh, m]) => [c, ww, oh, sh, m]), bands: [h - .5, .4], solid: false, keys: false, mat: stone, bevel: .08 });
    for (const u of [0, w]) { const [ps, px] = side(a, u - w / 2); dblock(s + ps + fs, x + px + fx, y, .7, h + .2, .8, stoneHi, a); } };
  // a stepped gable: three courses stepping in to a point, chamfered, on a front (its middle s, x, at y; heading a; w wide)
  const stepGable = (s, x, y, w, a, mat = stone) => { for (let k = 0; k < 4; k++) { const f = 1 - k * .24; dblock(s, x, y + k * w * .14, w * f, w * .14 + .02, 1.2, mat, a); } dblock(s, x, y + w * .56, .5, 1.6, .5, stoneHi, a); };
  // a tiered dwarven hall: masses stepping back and up (tiers [[height, width, depth]]), each front carved with rows of windows, a stepped gable on top,
  // round towers with crenellated tops at its corners. Its foot at y0, its front facing a. o.door: a great door in the lowest front (half width)
  const facade = (s, x, y0, tiers, a, o = {}) => { let y = y0 - 3, back = 0; tiers.forEach(([h, w, d], i) => { const [bs, bx] = fwd(a, -back), cs = s + bs, cx = x + bx; dblock(cs, cx, y, w, h + (i ? 0 : 3), d, i % 2 ? stoneLo : stone, a);
      const [fs, fx] = fwd(a, d / 2); carve(cs + fs, cx + fx, y + (i ? 0 : 3), w - 1.4, h - .2, a, { rows: h > 9 ? 2 : 1, door: i ? 0 : o.door || 0 }); dblock(cs, cx, y + h + (i ? 0 : 3), w + .6, .7, d + .6, stoneHi, a);
      for (const sd of [-1, 1]) if (i < 2 && o.towers !== false) { const [ts, tx] = side(a, sd * (w / 2 + .6)); roundTower(cs + ts + fs * .6, cx + tx + fx * .6, y, h + 5 + (i ? 0 : 3), 2.2, { roof: false, wins: 3 }); }
      y += h + (i ? 0 : 3); back += d * .22; });
    const [bs, bx] = fwd(a, -back + tiers[tiers.length - 1][2] * .22 + tiers[tiers.length - 1][2] / 2); stepGable(s + bs, x + bx, y + .7, tiers[tiers.length - 1][1] * .6, a);
    const [w0, d0] = [tiers[0][1], tiers[0][2]], hs = Math.abs(Math.cos(a)) * d0 / 2 + Math.abs(Math.sin(a)) * w0 / 2, hx = Math.abs(Math.sin(a)) * d0 / 2 + Math.abs(Math.cos(a)) * w0 / 2; B.push([s - hs, s + hs, x - hx, x + hx, y, 'wall', y0 - 3]); };
  // an iron portcullis in an opening (its middle s, x; heading a; w wide, h high, raised by up), and an iron sconce with a torch burning (s, x, y; out: heading)
  const ironM = lam(pal.iron ?? 0x3a3a40, { emissive: 0x080808 });
  const portcullis = (s, x, y, w, h, a, up = 0) => { for (let k = 0; k <= Math.round(w / .5); k++) { const [ps, px] = side(a, -w / 2 + k * w / Math.round(w / .5)); dblock(s + ps, x + px, y + up, .12, h, .12, ironM, a); }
    for (let k = 0; k <= Math.round(h / .7); k++) dblock(s, x, y + up + k * h / Math.round(h / .7), w, .12, .14, ironM, a); };
  const sconce = (s, x, y, a) => { const [fs, fx] = fwd(a, .45); dblock(s, x, y, .16, .9, .16, ironM, a); dblock(s + fs / 2, x + fx / 2, y + .7, .14, .14, .8, ironM, a); const q = tw(s + fs, x + fx, y + .8); part(new THREE.CylinderGeometry(.26, .12, .32, 8), ironM, scene, q.x, q.y, q.z);
    BKT.fires.push([s + fs, x + fx, y + 1.05]); glow(s + fs, x + fx, y + 1.2, 0xffb040, 3.4, .85); glow(s + fs, x + fx, y + 1, 0xff9030, 9, .2); };
  const K = { S, L, TH, B, at, sky, BKT, catwalk, woodM, woodD, cavern, shaft, chamBox, dblock, carve, stepGable, facade, portcullis, sconce, ironM, fwd, side, stone, stoneHi, stoneLo, roofM, rockM, dark, lampM, winLit, bay, doorM, ST, wall, gable, box, cyl, cone, dome, glow, solidR, roundTower, lantern, pillar, clearOf, onWay, nearPath, footMin, edgeWalls, outline, sweep,
    merl, balu, ivy, lamps, mossRuns, paveStrip, paveOval, bridge, curtain, fir, utFir, elf, tuft, fall, smokeCol, archFill, archRing, orient, child };
  if (S.build) S.build(K);
  // --- the land dressed the way Nargothrond's is (S.dress): clumps of 1-3 trees on the ledges near the route, trees along the ways a few metres off
  //     their edge (on alternate sides, clear of the camera behind you), woods further out, a tuft of grass here and there on the flat ground (never on or by a path). No bushes.
  //     The trees are UT2004's Antalus trees on your own computer (re-toned bright), else the nature kit's round broadleaf trees; pines (snowy where
  //     it snows) among them (pine: the share of pines). The numbers: clumps, along (every how many metres of way, 0 none), woods, tufts; band
  //     [near, far]: how far from the route the clumps and tufts go, woods beyond it
  if (S.dress) { const D = { clumps: 40, along: 22, woods: 80, tufts: 150, pine: .25, band: [5, 40], ...S.dress }, bt = [], TINT = [0xffffff, 0xe8f4d0, 0xfff4d4, 0xdcecd4];
    const wy = S.water ? S.water.y + .6 : -1e9, slope = (s, x) => Math.abs(at(s + 1, x) - at(s - 1, x)) + Math.abs(at(s, x + 1) - at(s, x - 1));
    const P_ = Y.path.filter((p, i) => i % 2 === 0), route = (s, x) => { let m = 1e9; for (const p of P_) { const d = (p[0] - s) ** 2 + (p[1] - x) ** 2; if (d < m) m = d; } return Math.sqrt(m); };
    const inField = (s, x) => Math.abs(s) < C - 3 && Math.abs(x) < C - 3, lava = (s, x) => !!S.lava && at(s, x) < S.lava.y + 1;
    const ledge = (s, x, r = 2.4) => inField(s, x) && at(s, x) > wy && !lava(s, x) && slope(s, x) < 1.8 && clearOf(s, x, r) && (!S.treeOK || S.treeOK(s, x, r));   // (treeOK: a place's own say, as where its houses stand)
    const broad = (s, x, cw) => { if (elf) return elf(s, x, at(s, x), cw * rand(1.5, 1.9) + 3); if (!S.snow && UT_FIR.length) return utFir(s, x, cw * rand(1.5, 1.9) + 2.5); if (S.snow) return fir(s, x, cw * 2.2); const q = tw(s, x, at(s, x)); bt.push([q.x, q.y, q.z, cw, cw * rand(1.15, 1.5), TINT[(Math.random() * TINT.length) | 0]]); };
    const tree = (s, x, cw) => S.start && Math.hypot(s - S.start[0], x - S.start[1]) < 14 ? null : !elf && Math.random() < D.pine ? fir(s, x, cw * rand(1.8, 2.6)) : broad(s, x, cw);
    for (let k = 0, n = 0; k < 9000 && n < D.clumps; k++) { const s = rand(-C, C), x = rand(-C, C), d = route(s, x); if (d < D.band[0] + 3 || d > D.band[1] || !ledge(s, x)) continue; n++;
      const m = UT_FIR.length ? 1 + (Math.random() * 2 | 0) : 2 + (Math.random() * 2 | 0); for (let j = 0; j < m; j++) { const ts = s + rand(-3, 3), tx = x + rand(-3, 3); if (ledge(ts, tx)) tree(ts, tx, rand(3, 6.5)); } }
    if (D.along) for (const R_ of S.RIB || []) { let side_ = Math.random() < .5 ? 1 : -1; for (let i = 4; i < R_.pts.length - 1; i++) { if ((R_.pts[i][3] / D.along | 0) === (R_.pts[i - 1][3] / D.along | 0)) continue; side_ = -side_;
      const p = R_.pts[i], nb = R_.pts[i + 1], ds = nb[0] - p[0], dx = nb[1] - p[1], l = Math.hypot(ds, dx) || 1, dd = R_.hw + rand(4, 7), s = p[0] - dx / l * dd * side_, x = p[1] + ds / l * dd * side_;
      if (ledge(s, x, 1.4) && Math.abs(at(s, x) - p[2]) < 3) tree(s, x, rand(3, 5)); } }
    for (let k = 0, n = 0; k < 6000 && n < D.woods; k++) { const s = rand(-C, C), x = rand(-C, C); if (route(s, x) < D.band[1] || !ledge(s, x, 3)) continue; n++; tree(s, x, rand(4.5, 7.5)); }
    for (let k = 0, n = 0; k < 8000 && n < D.tufts; k++) { const s = rand(-C, C), x = rand(-C, C), d = route(s, x); if (d < D.band[0] || d > D.band[1] || !inField(s, x) || at(s, x) < wy || slope(s, x) > 1.4 || [[0, 0], [.9, 0], [-.9, 0], [0, .9], [0, -.9]].some(([a, b]) => onWay(s + a, x + b))) continue; n++;
      tuft(s, x); if (Math.random() < .4) { const a = rand(0, TAU); tuft(s + Math.cos(a) * .5, x + Math.sin(a) * .5, undefined, rand(.35, .5)); } }
    if (bt.length) nkTrees(bt, { seed: 3 }); }
  if (elf) elf.done();
  // --- the rock, all placed: one batch per look and height
  for (const [g, [sh, ns]] of OC) { if (sh.length) { const m = nkInst(g, rockM, sh); m.castShadow = m.receiveShadow = true; } if (ns.length) { const m = nkInst(g, rockM, ns); m.receiveShadow = true; if (S.chunks) m.userData.noCast = true; } }
  // --- the merlons (rounded) and balusters, one batch each; lamps on their newel posts; the pines; grass; ivy; moss (or snow) along the walls' tops
  { const sh = new THREE.Shape(); sh.moveTo(-.42, 0); sh.lineTo(.42, 0); sh.lineTo(.42, .45); sh.absarc(0, .45, .42, 0, PI); sh.lineTo(-.42, 0); const mg = new THREE.ExtrudeGeometry(sh, { depth: .36, bevelEnabled: true, bevelThickness: .07, bevelSize: .07, bevelSegments: 1, curveSegments: 5 }); mg.translate(0, 0, -.18);
    if (merl.length) { const m = instanced(mg, stoneHi, merl.map(([s, x, y, a, k]) => { const q = tw(s, x, y), q2 = tw(s + Math.cos(a), x + Math.sin(a), y); return [q.x, q.y, q.z, k, k, k, Math.atan2(q2.x - q.x, q2.z - q.z)]; })); m.castShadow = m.receiveShadow = true; }
    const vase = new THREE.LatheGeometry([[0, 0], [.1, 0], [.1, .06], [.06, .1], [.09, .25], [.11, .38], [.07, .5], [.05, .58], [.08, .62], [.1, .62], [0, .62]].map(([r, y]) => new THREE.Vector2(r, y)), 6);
    if (balu.length) { const m = instanced(vase, stoneHi, balu.map(([s, x, y]) => { const q = tw(s, x, y); return [q.x, q.y, q.z, 1, 1, 1, 0]; })); m.receiveShadow = true; }
    for (const [s, x, y] of lamps) { cyl(s, x, y - 1.1, .3, .34, 1.5, stoneHi, 12); const q = tw(s, x, y + .78); part(new THREE.SphereGeometry(.26, 10, 8), lampM, scene, q.x, q.y, q.z); cone(s, x, y + 1.02, .3, .4, stoneHi); glow(s, x, y + .8, 0xffe0a0, 2.4, .85 * (S.lampGlow ?? 1)); } }
  if (firs.length) { const pm = nkFoliageMat({ vc: true, sway: .015, rim: .14, leafy: 30 }), c = new THREE.Color(), im = instanced(S.snow ? bkSnowPine(6, 12) : ngPineGeo(6, 12), pm, firs); for (let i = 0; i < im.count; i++) im.setColorAt(i, c.set([0xffffff, 0xd8ecd8, 0xc8dcc0][(Math.random() * 3) | 0])); im.instanceColor.needsUpdate = true; im.castShadow = true; }
  if (tufts.length) nkTufts(tufts, TX.nkGrass || (TX.nkGrass = nkGrassTex()), { color: S.tuftC ?? 0xd4eca8 });
  if (ivy.length) BKT.ivy = nkIvy(ivy.map(([s, x, top, len, a, wid]) => { const q = tw(s, x, top), d = tw(s + Math.cos(a), x + Math.sin(a), top).sub(q); return [q.x, q.y, q.z, len, Math.atan2(d.z, d.x), wid > 1.2 ? wid : 1 + wid * 2.4]; }));
  if (mossRuns.length) nkMossStrip(mossRuns, mossT, S.snow ? { lit: 0xffffff, dark: 0xbccce0, tongue: .3 } : {});   // (snow cushions along the walls' tops where it's snowy)
  for (const o of scene.children.slice(first)) if (o.isMesh && o.children.length) { o.updateMatrixWorld(true); [...o.children].forEach(c => scene.attach(c)); }
  bakeScenery(scene.children.slice(first), S.bakeChunk);
  recentreLevel(first);
}
// the ground of a big place, laid in squares (S.chunks metres across), so only what's in view is drawn: each square on the metre grid where the land
// needs it or a way crosses it, or every 2, 3 or 6 metres where that comes within a hand's breadth of it (or wherever S.coarse says it's only seen from afar); its edges
// hang down a little, so no crack shows between a fine square and a coarse one
function bkChunkGround(S, T_, matOf) {
  const C = S.C, N = S.N, H = T_.hs, G = T_.g, BIG = S.chunks, CH = S.tile || BIG, o = tw(0, 0, 0), t = (S.groundTex || TX.ngMoss).clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; const mat = matOf(t);
  const h = (j, i) => H[clamp(j, 0, N - 1) * N + clamp(i, 0, N - 1)], colOf = (j, i) => { j = clamp(j, 0, N - 1); i = clamp(i, 0, N - 1); const y = h(j, i); return S.gcolAt(G[j * N + i], Math.max(Math.abs(h(j, i + 1) - y), Math.abs(h(j + 1, i) - y)), y, C - j, C - i); };
  const err = (j0, i0, q) => { let m = 0; for (let j = j0; j <= j0 + CH; j++) for (let i = i0; i <= i0 + CH; i++) { const a = Math.floor((j - j0) / q) * q + j0, b = Math.floor((i - i0) / q) * q + i0, v = (j - a) / q, u = (i - b) / q, e = Math.abs((h(a, b) * (1 - u) + h(a, b + q) * u) * (1 - v) + (h(a + q, b) * (1 - u) + h(a + q, b + q) * u) * v - h(j, i)); if (e > m) { m = e; if (m > .2) return m; } } return m; };
  for (let J = 0; J < N - 1; J += BIG) for (let I = 0; I < N - 1; I += BIG) { const pos = [], nor = [], col = [], uv = [], idx = [];
  for (let j0 = J; j0 < J + BIG; j0 += CH) for (let i0 = I; i0 < I + BIG; i0 += CH) { const at0 = pos.length / 3;
    let far = !!S.coarse, way = false; for (let j = j0; j <= j0 + CH && !way; j++) for (let i = i0; i <= i0 + CH; i++) { const k = G[j * N + i]; if (k === 'p' || k === 's') { way = true; break; } } if (far) for (let a = 0; a <= 4 && far; a++) for (let b = 0; b <= 4; b++) if (!S.coarse(C - j0 - a * CH / 4, C - i0 - b * CH / 4)) { far = false; break; }
    const q = far && !way ? 6 : way ? 1 : [6, 3, 2].find(v => CH % v === 0 && err(j0, i0, v) < .2) || 1, n = CH / q + 1;
    const vert = (j, i, dn) => { const y = h(j, i), dX = (h(j, i + 1) - h(j, i - 1)) / 2, dZ = (h(j - 1, i) - h(j + 1, i)) / 2, l = Math.hypot(dX, 1, dZ), k = .94 + .12 * Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453 % 1), p = tw(C - j, C - i, y - dn); pos.push(p.x - o.x, p.y - o.y, p.z - o.z); nor.push(-dX / l, 1 / l, -dZ / l); uv.push(i / 6, j / 6);
      const c = [0, 0, 0]; for (const [a, b, w] of [[0, 0, .4], [1, 0, .15], [-1, 0, .15], [0, 1, .15], [0, -1, .15]]) { const e = colOf(j + a, i + b); for (let z = 0; z < 3; z++) c[z] += e[z] * w; } col.push(c[0] * k, c[1] * k, c[2] * k); };
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { vert(j0 + a * q, i0 + b * q, 0); if (a < n - 1 && b < n - 1) { const k = at0 + a * n + b; idx.push(k, k + 1, k + n, k + 1, k + n + 1, k + n); } }
    for (const e of [0, 1, 2, 3]) { const b0 = pos.length / 3; for (let a = 0; a < n; a++) { const [j, i] = e === 0 ? [0, a] : e === 1 ? [n - 1, a] : e === 2 ? [a, 0] : [a, n - 1]; vert(j0 + j * q, i0 + i * q, q > 1 ? 2.5 : .8); if (a < n - 1) { const t0 = at0 + j * n + i, t1 = e < 2 ? t0 + 1 : t0 + n, d = b0 + a, f = e === 0 || e === 3; if (f) idx.push(t0, d, t1, t1, d, d + 1); else idx.push(t0, t1, d, t1, d + 1, d); } } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new THREE.Mesh(g, mat); m.position.copy(o); m.receiveShadow = true; m.userData.keep = m.userData.noCast = true; scene.add(m); }
}
// --- a peaceful place (a level's layout.peace): nothing to fight. Where you pass is kept as a checkpoint, quietly; step out of the place (keep) and you're
//     back where you last stood on a way; reach the goal and the level's won. No banners
function peaceUpdate(dt) {
  const Z = LV.layout.peace; if (!Z || state !== 'play') return;
  for (const [s, x, y, r] of Z.checkpoints) if (Math.hypot(P.s - s, P.x - x) < (r || 5) && Math.abs(P.y - y) < 4 && (gs.cp.s !== s || gs.cp.x !== x)) gs.cp = { s, x, y, t: gs.time, deaths: 0 };
  const S = LV.layout.bk; if (S && P.ground) { Z.at = (Z.at || 0) - dt; if (Z.at <= 0) { Z.at = .25; if ([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => { const q = bkPad(S, P.s + a, P.x + b); return q && q[1] !== 'c' && Math.abs(q[0] - P.y) < 1.6; }) || bkOnBridge(S, P.s, P.x) && Math.abs(bkBrY(bkOnBridge(S, P.s, P.x), P.s, P.x) - P.y) < .5) Z.last = [LV, P.s, P.x, P.y]; } }
  if (Z.keep && Z.keep(P.s, P.x, P.y)) { const b = Z.last && Z.last[0] === LV ? Z.last.slice(1) : [gs.cp.s, gs.cp.x, gs.cp.y]; P.s = b[0]; P.x = b[1]; P.y = b[2] + .05; P.vs = P.vx = P.vy = 0; P.invT = 1; cam.snap = true; gs.falls = (gs.falls || 0) + 1; if (SIMMING || AUTOFIGHT) console.log('peace: put back at ' + b.map(v => v.toFixed(1)).join()); }
  const G_ = Z.goal; if (G_ && Math.hypot(P.s - G_[0], P.x - G_[1]) < G_[3] && Math.abs(P.y - G_[2]) < 3) roamWin(LV.winTitle);
}
// &autofight=1 in a peaceful place: along its way to the goal, never skipping ahead to where the way passes near itself
function peaceNext() { const Y = LV.layout, Z = Y.peace, W_ = Y.path; if (!W_) return [Z.goal[0], Z.goal[1]];
  if (Z.lv !== LV || Z.i === undefined) { Z.lv = LV; Z.i = W_.reduce((b, q, i) => Math.hypot(q[0] - P.s, q[1] - P.x) + Math.abs(q[2] - P.y) * 3 < Math.hypot(W_[b][0] - P.s, W_[b][1] - P.x) + Math.abs(W_[b][2] - P.y) * 3 ? i : b, 0); }
  for (let i = Z.i; i < Math.min(W_.length, Z.i + 12); i++) if (Math.hypot(W_[i][0] - P.s, W_[i][1] - P.x) < 1.6) Z.i = i; return Z.i > W_.length - 6 ? [Z.goal[0], Z.goal[1]] : W_[Math.min(W_.length - 1, Z.i + 5)].slice(0, 2); }
// beyond the level (S.far), meeting the level's own ground at its edge
function bkFar(S, s, x) { const C = S.C, d = Math.max(Math.abs(s) - C, Math.abs(x) - C, 0); if (d <= 0) { const e = bkGround(S, clamp(s, -C, C), clamp(x, -C, C))[0]; return [Math.abs(s) >= C || Math.abs(x) >= C ? e : e - 1.5, [.8, .9, .8]]; }
  const edge = bkGround(S, clamp(s, -C, C), clamp(x, -C, C))[0], [y, c] = S.far(s, x, d); return [lerp(edge, y, ngSS(0, 50, d)), c]; }
function belkUpdate(dt, TH) {
  const B_ = TH.bk, S = LV.layout.bk; if (!B_) return; if (!B_.dbg) { B_.dbg = 1; bkDebug(); }
  if (B_.water) B_.water.value = T; NK.uT.value = T; for (const t of B_.falls) t.offset.y += dt * 1.8;
  for (const [s, x, r] of B_.sprays) if (Math.hypot(s - P.s, x - P.x) < 60 && Math.random() < dt * 3) { const a = rand(0, TAU), p = tw(s + Math.cos(a) * r * 1.05, x + Math.sin(a) * r * 1.05, S.water.y + .1); fx.spawn(p.x, p.y, p.z, rand(-1, 1), rand(1, 2.2), rand(-1, 1), rand(.5, .9), .3, .1, [.95, 1, 1], [.75, .9, .95], 6, .3); }
  for (const [s, x, y, w] of B_.mists) if (Math.random() < dt * 4) smoke.spawn(...tw(s + rand(-w, w) * .4, x + rand(-w, w) * .4, y + rand(.2, 1.5)).toArray(), rand(-.3, .3), rand(.4, 1), rand(-.3, .3), rand(3, 5), w * .6, w * 1.6, [.9, .95, .96], [.85, .9, .92], -.05, .12);
  for (const [s, x, y, w] of B_.plumes) if (Math.random() < dt * 1.4) smoke.spawn(...tw(s + rand(-.4, .4), x + rand(-.4, .4), y).toArray(), rand(-.5, .5), rand(3, 5), rand(-.5, .5), 9, w * 1.2, w * 4, [.12, .08, .08], [.22, .16, .16], -.1, .3);
  for (const [s, x, y] of B_.fires) if (Math.hypot(s - P.s, x - P.x) < 50 && Math.random() < dt * 12) bfire(tw(s + rand(-.25, .25), x + rand(-.25, .25), y), .9, 1.6);
  const [wS, wX] = S.wind || [-.15, .55];   /* (how far the smoke leans, per metre up: away from you and off to the side) */
  for (const c of B_.cols || []) { const H = Math.min(90, c.w * 11), n = c.sp.length; c.sp.forEach((m, k) => { const p = ((k / n + T * .035 + c.ph) % 1), q = tw(c.s + p * p * H * wS, c.x + p * p * H * wX, c.y + p * H); m.position.copy(q); const sc = c.w * (1.1 + p * 2.4); m.scale.set(sc, sc, 1); m.material.opacity = Math.min(1, p * 30) * Math.pow(1 - p, .5); }); }
  for (const sh of B_.shafts || []) { sh.m.material.opacity = sh.op * (.8 + .2 * Math.sin(T * .6 + sh.ph)); const p = sh.pts.geometry.attributes.position; for (let k = 0; k < p.count; k++) { let y = p.getY(k) - dt * .3; if (y < -sh.h / 2) y += sh.h; p.setY(k, y); p.setX(k, p.getX(k) + Math.sin(T * .4 + k) * dt * .06); } p.needsUpdate = true; }   /* (the light shafts breathing, their motes of dust drifting down) */
  if (S.update) S.update(dt, B_);
  peaceUpdate(dt);
}
function bkDebug() { const q = new URLSearchParams(location.search).get('bkdbg'); if (!q || !LV || !LV.layout || !LV.layout.bk) return; const W_ = LV.layout.path; console.log('BKDBG walks', JSON.stringify(LV.layout.bk.walks.map(w => [w.id, w.pts.map(p => p.map(v => +v.toFixed(1)))]))); console.log('BKDBG plazas', JSON.stringify(LV.layout.plazas.map(p => [p.pi, W_[p.pi].map(v => +v.toFixed(1))])), W_.length); const [s, x] = q.split(',').map(Number); const B = LV.layout.blocks.filter(b => s + 3 > b[0] && s - 3 < b[1] && x + 3 > b[2] && x - 3 < b[3]); console.log('BKDBG blocks', JSON.stringify(B.map(b => b.map(v => typeof v === 'number' ? +v.toFixed(2) : v)))); const h = []; for (let ds = -2; ds <= 2; ds++) { const r = []; for (let dx = -2; dx <= 2; dx++) r.push(terrainAt(s + ds, x + dx, true).toFixed(1)); h.push(r.join(' ')); } console.log('BKDBG ground', h.join(' / '), 'pad', JSON.stringify(bkPadExact(LV.layout.bk, s, x))); }
