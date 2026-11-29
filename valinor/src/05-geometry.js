'use strict';
// =====================================================================
//  WORLD GEOMETRY (curved boxes following the ring)
// =====================================================================
class Geo {
  constructor() { this.p = []; this.uv = []; this.c = []; this.ix = []; }
  grid(nu, nv, f) {
    const b = this.p.length / 3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j / nv); this.p.push(q[0], q[1], q[2]); this.uv.push(q[3], q[4]); this.c.push(q[5], q[6], q[7]); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i, c = a + nu + 1; this.ix.push(a, c, a + 1, a + 1, c, c + 1); }
  }
  build(mat) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.ix); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); scene.add(m); return m;
  }
}
// faces: t top, b bottom, o outer (x0), i inner (x1), a start cap (s0), z end cap (s1)
function cbox(G, s0, s1, x0, x1, y0, y1, o = {}) {
  const f = o.f || 'tboiaz', k = o.k || .25, seg = o.seg || 2.5, ys = o.ys || 4, tint = o.tint || [1, 1, 1], sh = o.sh;
  const ns = Math.max(1, Math.ceil((s1 - s0) / seg)), nx = Math.max(1, Math.ceil((x1 - x0) / seg)), ny = Math.max(1, Math.ceil((y1 - y0) / ys));
  const vo = o.vo || 0;
  const V = (s, x, y, u, v) => { tw(s, x, y, _g); let m = sh ? sh(s, x, y) : 1; m *= .95 + .05 * hsh(s, x, y); return [_g.x, _g.y, _g.z, u, v, tint[0] * m, tint[1] * m, tint[2] * m]; };
  if (f.includes('t')) G.grid(ns, nx, (u, v) => { const s = lerp(s0, s1, u), x = lerp(x0, x1, v); return V(s, x, y1, s * k, x * k + vo); });
  if (f.includes('b')) G.grid(ns, nx, (u, v) => { const s = lerp(s0, s1, u), x = lerp(x0, x1, v); return V(s, x, y0, s * k, x * k); });
  if (f.includes('o')) G.grid(ns, ny, (u, v) => { const s = lerp(s0, s1, u), y = lerp(y0, y1, v); return V(s, x0, y, s * k, y * k); });
  if (f.includes('i')) G.grid(ns, ny, (u, v) => { const s = lerp(s0, s1, u), y = lerp(y0, y1, v); return V(s, x1, y, s * k, y * k); });
  if (f.includes('a')) G.grid(nx, ny, (u, v) => { const x = lerp(x0, x1, u), y = lerp(y0, y1, v); return V(s0, x, y, x * k, y * k); });
  if (f.includes('z')) G.grid(nx, ny, (u, v) => { const x = lerp(x0, x1, u), y = lerp(y0, y1, v); return V(s1, x, y, x * k, y * k); });
}
const wallSh = (s, x, y) => clamp(.5 + (y + 26) / 40 * .5, .45, 1);
const floorSh = (s, x, y) => 1 - .22 * clamp((Math.abs(x) - 2.2) / 1.3, 0, 1);
const MARBLE_T = [1, .97, .93];

// --- collision solids (track-space boxes) for the level being played ---
const solids = [], spikes = [];
// a level's many fixed walls (a whole UT2004 map's) kept in a grid of 4 m squares, each checked only where you are: see solidsNear
let WGRID = null; const _sn = [];
const wgKey = (s, x) => Math.floor(s / 4) * 100003 + Math.floor(x / 4);
function solidsNear(s, x) { if (!WGRID) return solids; const w = WGRID.get(wgKey(s, x)); if (!w) return solids; _sn.length = 0; for (const b of solids) _sn.push(b); for (const b of w) _sn.push(b); return _sn; }
function solid(s0, s1, x0, x1, y0, y1, kind = 'wall', ref = null) { const b = { s0, s1, x0, x1, y0, y1, kind, ref, on: true }; solids.push(b); return b; }
function groundBelow(s, x, y, skip) { let g = -100; for (const b of solidsNear(s, x)) { if (!b.on || b === skip) continue; if (s >= b.s0 && s <= b.s1 && x >= b.x0 && x <= b.x1 && b.y1 <= y + .06 && b.y1 > g) g = b.y1; } if (TERR) { const t = terrainAt(s, x); if (t <= y + .06 && t > g) g = t; } if (DECK) { const d = deckAt(s, x, y + .06); if (d > g) g = d; } return g; }
// rolling ground for an open level built from a heightmap (Oakvale, from Fable: see levels/README.md). TERR is the level's, or null.
// Its height under any point, smoothly between the metre-square corners; the sea floor counts as just under the water, for wading.
let TERR = null;
function terrainAt(s, x, real) {
  const T_ = TERR, q = T_.sc || 1, fx = clamp(T_.cx - x / q, 0, T_.w - 1.001), fy = clamp(T_.cy - s / q, 0, T_.h - 1.001),   // (sc: metres to a square, where it isn't 1)
    i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, H = T_.hs, w = T_.w;
  const h = (H[j * w + i] * (1 - u) + H[j * w + i + 1] * u) * (1 - v) + (H[(j + 1) * w + i] * (1 - u) + H[(j + 1) * w + i + 1] * u) * v;
  return real ? h : Math.max(h, T_.sea - .6);
}
const landAt = (s, x) => TERR ? terrainAt(s, x) : 0;
// walkways up in the trees (Mirkwood's catwalks): a second height grid over the ground, metre squares in s and x, with
// NO_DECK where there's no walkway. Gandalf walks up its ramps and stands on it like the ground, and under it too.
const NO_DECK = -1e9;
let DECK = null;
// each square keeps up to DECK_L surfaces one over another (a walkway over a walkway, a rail over its deck); top is the highest
const DECK_L = 5;   // (Orthanc's stair has three turns over one spot, and the tower's top over them)
// Isengard's stair round Orthanc: inner and outer radius, the tower's top, where the stair starts and how many turns (see ISENGARD)
const ISEN = { R0: 10, TOP: 60, Y0: 6, IN0: 6.1, IN1: 8.6, INW: 9.4, DISK: 5.5, YIN: 34, TURNS: 2.25, A0: Math.PI + .75 };   // (inside: the stair's inner and outer edge, the wall, the round platforms, the stair's top)
function newDeck(s0, x0, w, h) { return { s0, x0, w, h, top: new Float32Array(w * h).fill(NO_DECK), lay: new Float32Array(w * h * DECK_L).fill(NO_DECK) }; }
// the highest walkway surface at s, x no higher than y
let SPANS = null;   // (a level's arched bridges as exact curves, where a metre's square is too coarse: {s0, x0, s1, x1, L, hw (half width), yAt}; see Rivendell)
function spanAt(s, x, y) { let b = NO_DECK; for (const q of SPANS) { const ux = (q.s1 - q.s0) / q.L, uy = (q.x1 - q.x0) / q.L, ds = s - q.s0, dx = x - q.x0, d = ds * ux + dx * uy; if (d < -1.6 || d > q.L + 1.6 || Math.abs(dx * ux - ds * uy) > q.hw) continue; const v = q.yAt(clamp(d / q.L, 0, 1)); if (v <= y && v > b) b = v; } return b; }
function deckAt(s, x, y = Infinity) { if (SPANS) { const v = spanAt(s, x, y); if (v > NO_DECK) return v; } const D = DECK, i = Math.round(x - D.x0), j = Math.round(s - D.s0); if (i < 0 || j < 0 || i >= D.w || j >= D.h) return NO_DECK; let b = NO_DECK; for (let q = 0, k = (j * D.w + i) * DECK_L; q < DECK_L; q++) { const v = D.lay[k + q]; if (v <= y && v > b) b = v; } return b; }
// a surface at height y on square k: joins one within .6 of it, or takes a free place (or the lowest's)
function deckPut(D, k, y) {
  const L = D.lay, b = k * DECK_L; if (y > D.top[k]) D.top[k] = y;
  for (let q = 0; q < DECK_L; q++) if (L[b + q] > NO_DECK && Math.abs(L[b + q] - y) < .6) { if (y > L[b + q]) L[b + q] = y; return; }
  let lo = 0; for (let q = 0; q < DECK_L; q++) { if (L[b + q] <= NO_DECK) { lo = q; break; } if (L[b + q] < L[b + lo]) lo = q; }
  if (L[b + lo] <= NO_DECK || y > L[b + lo]) L[b + lo] = y;
}
// a triangle's face, laid into the squares under it (corners [s, x, y]); only faces turned up are walked on
function deckTri(D, A, B, C) {
  const e1 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], e2 = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
  const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], nl = Math.hypot(...n); if (nl < 1e-6 || Math.abs(n[2]) / nl < .6) return;
  const d = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]); if (Math.abs(d) < 1e-9) return;
  const j0 = Math.max(0, Math.ceil(Math.min(A[0], B[0], C[0]) - D.s0 - .5)), j1 = Math.min(D.h - 1, Math.floor(Math.max(A[0], B[0], C[0]) - D.s0 + .5));
  const i0 = Math.max(0, Math.ceil(Math.min(A[1], B[1], C[1]) - D.x0 - .5)), i1 = Math.min(D.w - 1, Math.floor(Math.max(A[1], B[1], C[1]) - D.x0 + .5));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const ps = D.s0 + j, px = D.x0 + i, w1 = ((B[1] - C[1]) * (ps - C[0]) + (C[0] - B[0]) * (px - C[1])) / d, w2 = ((C[1] - A[1]) * (ps - C[0]) + (A[0] - C[0]) * (px - C[1])) / d, w3 = 1 - w1 - w2;
    if (w1 < -.2 || w2 < -.2 || w3 < -.2) continue; deckPut(D, j * D.w + i, w1 * A[2] + w2 * B[2] + w3 * C[2]);
  }
}
// ground distance between two track points: in the small courtyard ring, track units aren't metres, so measure in the world
const _h1 = new V3(), _h2 = new V3();
function hd(s1, x1, s2, x2) { if (!LV || !LV.arena) return Math.hypot(s1 - s2, x1 - x2); tw(s1, x1, 0, _h1); tw(s2, x2, 0, _h2); return Math.hypot(_h1.x - _h2.x, _h1.z - _h2.z); }
function inSolid(t) { for (const b of solidsNear(t.s, t.x)) if (b.on && t.s > b.s0 && t.s < b.s1 && t.x > b.x0 && t.x < b.x1 && t.y > b.y0 && t.y < b.y1) return b; return null; }

// =====================================================================
//  LEVEL RINGS — each circle of the city is a ring with its own radius (R) and walkway height (Y0).
//  Every ring's visuals are built once so the circles you've climbed stay visible below; solids only for the level being played.
// =====================================================================
let LV = null, LI = 0, START_S = 1.2, END_S = 298.16, torches = [], buildL = null;
function setFrame(L) { R = L.R; Y0 = L.Y0; CIRC = TAU * R; CX = L.CX || 0; CZ = L.CZ || 0; STRAIGHT = !!L.straight; CURVE = L.curve ? (L.curveT || (L.curveT = buildCurve(L.curve))) : null; TERR = L.terrain || null; DECK = L.deck || (L.spans ? newDeck(0, 0, 1, 1) : null); SPANS = L.spans || null; WGRID = L.wgrid || null; }
const GM = new Geo(), GF = new Geo();
const rubbleList = [], cityFires = [], torchSprites = [];
function rubble(s, x, y) { rubbleList.push({ p: tw(s, x, y), sz: rand(.3, .8) }); }
const wallShFor = base => (s, x, y) => clamp(.5 + (y - base) / (12 - base) * .5, .45, 1);
// an open level you roam freely (Hobbiton, Weathertop): one big field, cut around a pool, walled in, with blocks on it
function buildRoam(L) {
  const [S0, S1, X0, X1] = L.field, P0 = L.layout.pool;
  const pieces = P0 ? [[S0, P0[0], X0, X1], [P0[1], S1, X0, X1], [P0[0], P0[1], X0, P0[2]], [P0[0], P0[1], P0[3], X1]] : [[S0, S1, X0, X1]];
  if (!L.terrain && !L.noFloor) for (const [a, b, c, d] of pieces) if (b > a && d > c) solid(a, b, c, d, -30, 0, 'floor');   // (on a heightmap the ground is the floor)
  if (P0) solid(P0[0], P0[1], P0[2], P0[3], -30, -.55, 'floor');   // wade into the pool
  solid(S0 - 6, S0, X0 - 6, X1 + 6, -30, 60, 'wall'); solid(S1, S1 + 6, X0 - 6, X1 + 6, -30, 60, 'wall');
  solid(S0, S1, X0 - 6, X0, -30, 60, 'wall'); solid(S0, S1, X1, X1 + 6, -30, 60, 'wall');
  for (const b of L.layout.blocks) solid(b[0], b[1], b[2], b[3], b[6] ?? -30, b[4], b[5] || 'wall');
}
function buildRing(L, vis) {
  if (L.roam) { buildRoam(L); return; }
  const B = L.base, ws = wallShFor(B), H = L.wallH, E = END_S;
  const TH = THEMES[L.theme || 'mt'], GM = TH.gm, GF = TH.gf, MARBLE_T = TH.tint;
  if (L.arena) {
    // the Court of the Fountain: a round mosaic courtyard in front of the Tower, the White Tree on its lawn in the middle
    const LAWN = R - L.lawnX;
    if (vis) {
      const fg = new THREE.RingGeometry(LAWN, R, 64, 3); fg.rotateX(-Math.PI / 2);
      const uv = fg.attributes.uv, p = fg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, .5 + p.getX(i) / (2 * R), .5 - p.getZ(i) / (2 * R));
      const floor = new THREE.Mesh(fg, ps1(new THREE.MeshLambertMaterial({ map: TX.mosaic }))); floor.position.set(CX, Y0, CZ); scene.add(floor);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(R + .8, R + 1.6, 16, 48, 2, true), ps1(new THREE.MeshLambertMaterial({ map: TX.marble, color: 0xd8d0dc, side: THREE.DoubleSide })));
      base.position.set(CX, Y0 - 8, CZ); scene.add(base);
      cbox(GM, 0, CIRC, -.8, 0, B, 1.05, { f: 'oit', sh: ws, tint: MARBLE_T, seg: 1.5 });
      for (let s = .6; s < CIRC - .4; s += 1.6) cbox(GM, s - .4, s + .4, -.8, 0, 1.05, 1.8, { seg: 5, ys: 5, tint: MARBLE_T });
      cbox(GM, 0, CIRC, L.lawnX, L.lawnX + .45, -.2, .45, { f: 'oti', tint: MARBLE_T, seg: 1 });
      const lawn = new THREE.Mesh(new THREE.CircleGeometry(LAWN, 32), ps1(new THREE.MeshLambertMaterial({ map: TX.grass })));
      lawn.rotation.x = -Math.PI / 2; lawn.position.set(CX, Y0 + .3, CZ); scene.add(lawn);
      L.tree = makeWhiteTree(); L.tree.position.set(CX, Y0 + .3, CZ); L.tree.scale.setScalar(1.25); scene.add(L.tree);
      for (let i = 0; i < 8; i++) addTorch((i + .5) * CIRC / 8, -.35, 1.9);
      // the Eye rises off to the north-west, clear of the tree from where the camera looks
      L.eye = makeEye(); L.eye.baseY = Y0 + 11.5; L.eye.g.position.set(CX - 10, L.eye.baseY, CZ - 13); L.eye.g.visible = false;
    }
    solid(-1e6, 1e6, 0, L.lawnX, -30, 0, 'floor'); solid(-1e6, 1e6, -7, 0, -30, 6, 'wall'); solid(-1e6, 1e6, L.lawnX, R + 10, -30, 40, 'wall');
    return;
  }
  for (const fl of L.floors) {
    // an optional fourth number narrows the floor on the inner side too, for a bridge across open space
    const [s0, s1r, x0] = fl, x1 = fl[3] ?? 3.5, s1 = Math.min(s1r, E), full = x0 < -3, bridge = x1 < 3.5;
    if (vis) {
      cbox(GF, s0, s1, x0, x1, -1, 0, { f: 'taz' + (full ? '' : 'o') + (bridge ? 'i' : ''), sh: floorSh, seg: 2, vo: .875 });
      cbox(GM, s0, s1, x0, x1, bridge ? -2.6 : B, -1, { f: 'abz' + (full ? '' : 'o') + (bridge ? 'i' : ''), sh: ws, tint: MARBLE_T });
      if (full && TH.edge) { cbox(GM, s0, s1, -4.3, -3.5, B, 0, { f: 'oiaz', sh: ws, tint: MARBLE_T }); TH.edge(s0, s1); }
      else if (full) {
        cbox(GM, s0, s1, -4.3, -3.5, B, 1.05, { f: 'oitaz', sh: ws, tint: MARBLE_T });
        for (let s = s0 + .8; s < s1 - .5; s += 1.7) cbox(GM, s - .45, s + .45, -4.3, -3.5, 1.05, 1.8, { seg: 5, ys: 5, tint: MARBLE_T });
      } else for (let i = 0; i < 6; i++) rubble(rand(s0, s1), x0 - rand(0, .4), rand(-2.5, -.6));
      if (s0 > -10) for (let i = 0; i < 5; i++) rubble(s0 + rand(-.3, .3), rand(-4, 3), rand(-3, -.4));
      if (s1 < E - 1) for (let i = 0; i < 5; i++) rubble(s1 + rand(-.3, .3), rand(-4, 3), rand(-3, -.4));
    }
    solid(s0, s1, x0, x1, -30, 0, 'floor');
    if (full) solid(s0, s1, -7, -3.5, -30, 6, 'wall');
  }
  for (const [s0, s1, x0, x1, top] of L.pillars) {
    if (vis && TH.island) TH.island(s0, s1, x0, x1, top);
    else if (vis) {
      cbox(GF, s0, s1, x0, x1, top - .6, top, { f: 'toiaz', sh: () => .95, seg: 2, vo: .875 });
      cbox(GM, s0, s1, x0 + .15, x1 - .15, B, top - .6, { f: 'oiaz', sh: ws, tint: MARBLE_T });
    }
    solid(s0, s1, x0, x1, -30, top, 'floor');
  }
  // orc barricades of sharpened stakes across the road: steer round them or jump them
  for (const [s, x0, x1] of L.bars || []) {
    if (vis) {
      const g = new THREE.Group(), w = x1 - x0, WOOD = lam(0x5a3a1e), TIP = lam(0xd0c0a0); place(g, s, (x0 + x1) / 2, 0);
      part(GEO.cyl, WOOD, g, 0, .55, 0, .14, w, .14).rotation.z = Math.PI / 2;
      for (const ex of [-w / 2 + .15, w / 2 - .15]) part(GEO.cyl, WOOD, g, ex, .35, 0, .1, .7, .1);
      for (let x = -w / 2 + .22, k = 0; x <= w / 2 - .15; x += .38, k++) { const f = k % 2 ? 1 : -1, st = part(GEO.cone, k % 2 ? WOOD : TIP, g, x, .72, f * .22, .085, 1.5, .085); st.rotation.x = f * .95; }
      scene.add(g);
    }
    spikes.push({ s, x0, x1 });
  }
  // webs across the road (Cirith Ungol): sticky, so jump them like the barricades
  for (const [s, x0, x1] of L.webs || []) {
    if (vis) {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 1.3), THEMES.ungol.webMat); place(w, s, (x0 + x1) / 2, .65); scene.add(w);
      for (const ex of [x0, x1]) { const st = new THREE.Mesh(GEO.cyl, lam(0xd8d8cc)); place(st, s, ex, .65); st.scale.set(.03, 1.3, .03); scene.add(st); }
    }
    spikes.push({ s, x0, x1 });
  }
  const TS0 = -16.6, TS1 = -1.6;
  // inner wall (the next circle of the city, or the hillside, cliff or cave wall) runs all the way round, except where L.open leaves a gap
  const runs = []; { let a = TS0; for (const [g0, g1] of L.open || []) { runs.push([a, g0]); a = g1; } runs.push([a, E]); }
  const walled = s => runs.some(([a, b]) => s > a + 1 && s < b - 1);
  if (vis && TH.pil) {
    for (const [a, b] of runs) { cbox(GM, a, b, 3.5, 4.6, B, H, { f: 'ot' + (L.open ? 'az' : ''), sh: ws, tint: MARBLE_T, seg: 2.5, ys: 3 }); if (TH.innerTop) TH.innerTop(a, b, H); }
    for (let s = 14; s < E - 3; s += 14) if (walled(s)) TH.pil(s, H);
  } else if (vis) {
    cbox(GM, TS0, E, 3.5, 4.6, B, H, { f: 'ot', sh: ws, tint: MARBLE_T, seg: 2.5, ys: 3 });
    for (let s = -15; s < E - 1; s += 2.2) cbox(GM, s - .55, s + .55, 3.5, 4.2, H, H + .9, { seg: 5, ys: 5, tint: MARBLE_T });
  }
  for (const [a, b] of runs) solid(a === TS0 ? -20 : a, b === E ? CIRC + 20 : b, 3.5, 9, -30, L.wallTop || 40, 'wall');
  // pilasters with torches, banners between
  if (!TH.pil) for (let s = 14; s < E - 3; s += 14) {
    if (vis) {
      cbox(GM, s - .6, s + .6, 3.15, 3.5, 0, H - 1, { f: 'toaz', seg: 3, tint: MARBLE_T });
      addTorch(s, 3.0, 2.7);
      if (s + 7 < E - 2) { const bn = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 3.2), ps1(new THREE.MeshLambertMaterial({ map: TX.banner, side: THREE.DoubleSide }))); place(bn, s + 7, 3.46, 5.4, -Math.PI / 2); scene.add(bn); }
    }
    solid(s - .6, s + .6, 3.15, 3.5, -1, 11, 'wall');
  }
  // gate tower: start tunnel, and the gate up to the next circle at the end
  if (vis) {
    // on the ring the road ends back at the gate it started from; a straight road gets a second gate tower at its end
    for (const off of STRAIGHT ? [0, CIRC] : [0]) {
      const a0 = TS0 + off, a1 = TS1 + off, yo = off ? (L.endY || 0) : 0;   // a climbing level's last gate stands at the top
      cbox(GM, a0, a1, -7.5, -3.5, B, 8 + yo, { tint: MARBLE_T, f: 'toaz' });
      cbox(GM, a0, a1, -3.46, -3.4, yo, 5.6 + yo, { f: 'o', tint: [.8, .78, .8] });
      cbox(GM, a0, a1, 3.5, 7.5, B, 8 + yo, { tint: MARBLE_T, f: 'toaz' });
      cbox(GM, a0, a1, -3.5, 3.5, 5.6 + yo, 8 + yo, { f: 'tbaz', tint: MARBLE_T });
      cbox(GM, a0 + 1, a1 - 1, -6.5, 6.5, 8 + yo, 21 + yo, { f: 'oiazt', tint: MARBLE_T, ys: 3 });
      for (let x = -6; x <= 6; x += 2) { cbox(GM, a0 + .6, a0 + 1.6, x - .45, x + .45, 21 + yo, 22.2 + yo, { seg: 5, ys: 5, tint: MARBLE_T }); cbox(GM, a1 - 1.6, a1 - .6, x - .45, x + .45, 21 + yo, 22.2 + yo, { seg: 5, ys: 5, tint: MARBLE_T }); }
    }
    if (STRAIGHT) cbox(GM, TS0 - .4, TS0, -3.5, 3.5, 0, 5.6, { f: 'z', tint: [.35, .33, .38] });   // the start gate is shut behind you
    addTorch(-6, 3.1, 2.8); addTorch(-12, -3.1, 2.8); addTorch(-12, 3.1, 2.8, true); addTorch(-6, -3.1, 2.8, true);
    addTorch(E - 1.2, -3.0, 3.4 + (L.endY || 0)); addTorch(E - 1.2, 3.0, 3.4 + (L.endY || 0));
    const door = L.door = {}, dg = new THREE.Group(); place(dg, TS0 - .05 + (STRAIGHT ? CIRC : 0), 0, L.endY || 0); scene.add(dg);
    const dmat = ps1(new THREE.MeshLambertMaterial({ map: TX.door, color: TH.door || 0xffffff, side: THREE.DoubleSide, emissive: 0x101820 }));
    for (const side of [-1, 1]) {
      const geo = new THREE.PlaneGeometry(3.5, 5.6); geo.translate(-side * 1.75, 2.8, 0);
      const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, side < 0 ? uv.getX(i) * .5 : .5 + uv.getX(i) * .5);
      const leaf = new THREE.Group(); leaf.position.x = side * 3.5; leaf.add(new THREE.Mesh(geo, dmat)); dg.add(leaf);
      door[side < 0 ? 'L' : 'Rr'] = leaf;
    }
    door.light = new THREE.Mesh(new THREE.PlaneGeometry(7, 5.6), bas(0xfff2c0, { side: THREE.DoubleSide })); door.light.position.set(0, 2.8, 3); door.light.visible = false; dg.add(door.light);
    door.glow = glowSprite(0xffe8a0, 1, .6); door.glow.position.set(0, 3, 2); door.glow.scale.set(8, 6, 1); door.glow.visible = false; dg.add(door.glow);
  }
  solid(TS0, TS1, -9, -3.5, -30, 30, 'wall');
  solid(TS0, TS0 + .7, -4, 4, -30, 30, 'wall');
  L.door.endBlock = solid(E - .55, E + 3, -9, 9, -30, 30 + (L.endY || 0), 'wall');
  // a wall of fire across the road that only dies with the boss
  if (L.gateS) {
    if (vis) { L.fireGate = []; for (let x = -1.8; x <= 1.8; x += .6) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.fire, color: 0xffa060, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); tw(L.gateS, x, 1.3, sp.position); sp.scale.set(1.2, 2.9, 1); scene.add(sp); L.fireGate.push(sp); } }
    L.gate = solid(L.gateS - .3, L.gateS + .3, -9, 9, -30, 30, 'wall');
  }
}

// --- the city around the rings: lower city, the circles' houses, the Tower of Ecthelion, the plain and the orc host ---
function buildCity() {
  const ringFloor = (r0, r1, y, tex, rep, tint) => { const g = new THREE.RingGeometry(r0, r1, 96, 2); g.rotateX(-Math.PI / 2); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / rep, p.getZ(i) / rep); const m = new THREE.Mesh(g, ps1(new THREE.MeshLambertMaterial({ map: tex, color: tint, side: THREE.DoubleSide }))); m.position.y = y; scene.add(m); return m; };
  ringFloor(53.5, 90, -26, TX.dark, 4, 0x9a90a8);
  ringFloor(37.2, 46.6, 12, TX.dark, 4, 0xb0a8c0);
  ringFloor(17.7, 29.6, 34, TX.dark, 4, 0xbcb4cc);
  const cyl = (r, y0, y1, tex, rep, tint) => { const g = new THREE.CylinderGeometry(r, r, y1 - y0, 96, 3, true); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * r * TAU / rep, uv.getY(i) * (y1 - y0) / rep); const m = new THREE.Mesh(g, ps1(new THREE.MeshLambertMaterial({ map: tex, color: tint, side: THREE.DoubleSide }))); m.position.y = (y0 + y1) / 2; scene.add(m); };
  cyl(90, -64, -24, TX.marble, 5, 0xd8d0dc);
  const pl = new THREE.Mesh(new THREE.CircleGeometry(900, 40), ps1(new THREE.MeshLambertMaterial({ map: TX.plains, color: 0x9a7a70 })));
  TX.plains.repeat.set(70, 70); pl.rotation.x = -Math.PI / 2; pl.position.y = -63; scene.add(pl);
  // houses on each circle
  const houseGeo = new THREE.BoxGeometry(1, 1, 1); houseGeo.translate(0, .5, 0);
  const roofGeo = new THREE.ConeGeometry(.75, .7, 4); roofGeo.rotateY(Math.PI / 4); roofGeo.translate(0, .35, 0);
  const houses = [];
  for (let i = 0; i < 340; i++) houses.push({ th: rand(0, TAU), r: rand(57, 87), y: -26, s: rand(2.5, 5) });
  for (let i = 0; i < 150; i++) houses.push({ th: rand(0, TAU), r: rand(38.6, 45.4), y: 12, s: rand(2.2, 4) });
  for (let i = 0; i < 70; i++) houses.push({ th: rand(0, TAU), r: rand(19.5, 28.5), y: 34, s: rand(2, 3.5) });
  const hm = new THREE.InstancedMesh(houseGeo, ps1(new THREE.MeshLambertMaterial({ map: TX.marble, color: 0xe0d8e0 })), houses.length);
  const rm = new THREE.InstancedMesh(roofGeo, ps1(new THREE.MeshLambertMaterial({ map: TX.roof })), houses.length);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), SC = new V3();
  houses.forEach((h, i) => {
    const w = h.s, ht = h.s * rand(.8, 1.6), p = new V3(Math.cos(h.th) * h.r, h.y, Math.sin(h.th) * h.r);
    Q.setFromAxisAngle(UPV, -h.th); M4.compose(p, Q, SC.set(w, ht, w * rand(.8, 1.3))); hm.setMatrixAt(i, M4);
    M4.compose(p.clone().setY(h.y + ht), Q, SC.set(w * 1.4, w * .9, w * 1.4)); rm.setMatrixAt(i, M4);
    if (i < 340 && Math.random() < .07) cityFires.push(p.clone().setY(h.y + ht + .5));
  });
  hm.frustumCulled = rm.frustumCulled = false; scene.add(hm); scene.add(rm);
  // Tower of Ecthelion rising from the citadel lawn
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.6, 80, 12), ps1(new THREE.MeshLambertMaterial({ map: TX.marble, color: 0xf4f0ff }))); tower.position.y = 84; scene.add(tower);
  for (let i = 0; i < 4; i++) { const band = new THREE.Mesh(new THREE.CylinderGeometry(3.5 - i * .1, 3.5 - i * .1, .8, 12), lam(0xd8d4e4)); band.position.y = 52 + i * 18; scene.add(band); }
  const spire = new THREE.Mesh(new THREE.ConeGeometry(3.2, 12, 12), lam(0xe8e4f4)); spire.position.y = 130; scene.add(spire);
  const tg = glowSprite(0xfff0d0, 10); tg.position.y = 124; scene.add(tg);
  // the orc host: thousands of torches on the plain
  {
    const pos = [], col = [];
    for (let i = 0; i < 5000; i++) { const a = Math.random() < .75 ? rand(-1.4, 1.4) : rand(0, TAU), r = rand(105, 520); pos.push(Math.cos(a) * r, -62.5, Math.sin(a) * r); const c = C(Math.random() < .6 ? 0xffa040 : 0xff4a1a); col.push(...c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 1.4, sizeAttenuation: false, vertexColors: true, fog: false })));
  }
  for (let i = 0; i < 9; i++) { const a = rand(-1.2, 1.2), m = new THREE.Mesh(new THREE.BoxGeometry(5, 26, 5), lam(0x2a201c)); m.position.set(Math.cos(a) * 98, -50, Math.sin(a) * 98); m.rotation.y = -a; scene.add(m); cityFires.push(m.position.clone().setY(-36)); }
}
