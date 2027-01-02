'use strict';
// =====================================================================
//  WHOLE UT2004 MAPS (only on your own computer): levels/ut/<name>.json and textures/ut/*.png, made by bfme\tools\Prep-UTLevel.ps1 (UT2004's own UCC.exe for the
//  layout, UE Viewer for the meshes and pictures). utCarve builds the map's halls from its brushes as UnrealEd's CSG does: each brush face is kept where it parts
//  open space from solid (by the brushes in their own order: the last one round a point says whether it's carved out or filled), cut finer where that changes
//  across it. Its floors become walkways, its walls walls (in WGRID); its static meshes stand where the map put them, its lights are baked into the stone.
// =====================================================================
// (the pieces of UT2004's far future left out of Middle-earth: machines, tech, pipes, crates and containers, vehicles and their pads)
const UT_SCIFI = /(^|\.)(SG_LO_meshes|X_SG_LO_meshes|XGame_rc|Plutonic_BP2_static|X_SC-MechBase1|X_SC-NewMech1|skyline-meshes-epic|AS_Decos|AS_Vehicles_SM|ShiptechHardware|HumanoidHardware|AlienTech|AW-Tech|X_AW-Tech|AW-MechMeshes|X_AW-MechMeshes|cp_Mechstaticpack1|Industrial_Static|Pipe_Static|Pipe_staticmeshes|JumpShipObjects|2k4ChargerMeshes|ONSWeapons-SM|ONSFullStaticMeshes|VehicleMeshes|Egypt_techmeshes_Epic|CP_UT2K3_TechSetMesh1)\.|mech|tech|container|antenna|generator|monitor|console|charger|turret|vehicle/i;
const UTM = {}, UTM_SC = 1 / 50, UTH_S = -700, UT_NOWALL = new URLSearchParams(location.search).get('utreach') === '2';
async function loadUTMap(name) {
  if (!LOCAL_ASSETS || new URLSearchParams(location.search).get('layout') === 'classic') return null;
  const r = await fetch(`levels/ut/${name}.json`).catch(() => null); if (!r || !r.ok) return null;
  let D; try { D = await r.json(); } catch (e) { console.warn(`Valinor: levels/ut/${name}.json is there but could not be read:`, e.message); return null; }
  const imgs = await Promise.all(D.tex.map(n => n ? loadUTImage(`textures/ut/${n}.png`).catch(() => null) : null));
  const pieces = {};
  for (const [nm, m] of Object.entries(D.meshes)) {
    const parts = [];
    for (const [ti, v, u] of m.g) {
      const n = v.length / 3, pos = new Float32Array(v.length), uv = new Float32Array(n * 2);
      for (let q = 0; q < n; q++) { const c = q - q % 3 + [0, 2, 1][q % 3]; pos[c * 3] = v[q * 3] * UTM_SC; pos[c * 3 + 1] = v[q * 3 + 2] * UTM_SC; pos[c * 3 + 2] = v[q * 3 + 1] * UTM_SC; uv[c * 2] = u[q * 2]; uv[c * 2 + 1] = u[q * 2 + 1]; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeVertexNormals();
      parts.push({ geo: g, tex: D.tex[ti] });
    }
    pieces[nm] = { parts, b: m.b };
  }
  console.log(`Valinor: ${D.name} from Unreal Tournament 2004 (levels/ut/${name}.json): ${D.brushes.length} brushes, ${D.placed.length} meshes`);
  return UTM[name] = { D, pieces, img: Object.fromEntries(D.tex.map((n, i) => [n, imgs[i]])), K: { img: Object.fromEntries(D.tex.map((n, i) => [n, imgs[i]])) } };
}
// Unreal's rotation (65536 to the turn) as its three axes: a local vector v goes to v.x * X + v.y * Y + v.z * Z
function utAxes(p, y, r) {
  const k = TAU / 65536, SP = Math.sin(p * k), CP = Math.cos(p * k), SY = Math.sin(y * k), CY = Math.cos(y * k), SR = Math.sin(r * k), CR = Math.cos(r * k);
  return [[CP * CY, CP * SY, SP], [SR * SP * CY - CR * SY, SR * SP * SY + CR * CY, -SR * CP], [-(CR * SP * CY + SR * SY), CY * SR - CR * SP * SY, CR * CP]];
}
// the map's surfaces from its brushes: { tex index: { p: [x, y, z, ...] (Unreal units), t: [u, v, ...] (texels), n: [nx, ny, nz, ...] } } and its floors and walls
function utCarve(D) {
  const Bs = D.brushes.map(b => {
    let cx = 0, cy = 0, cz = 0, n = 0; for (const [, , v] of b.p) for (let i = 0; i < v.length; i += 5) { cx += v[i]; cy += v[i + 1]; cz += v[i + 2]; n++; } cx /= n; cy /= n; cz /= n;
    const planes = b.p.map(([, , v]) => { let nx = 0, ny = 0, nz = 0; const m = v.length / 5; for (let i = 0; i < m; i++) { const a = i * 5, c = ((i + 1) % m) * 5; nx += (v[a + 1] - v[c + 1]) * (v[a + 2] + v[c + 2]); ny += (v[a + 2] - v[c + 2]) * (v[a] + v[c]); nz += (v[a] - v[c]) * (v[a + 1] + v[c + 1]); }
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; let d = nx * v[0] + ny * v[1] + nz * v[2]; if (nx * cx + ny * cy + nz * cz - d > 0) { nx = -nx; ny = -ny; nz = -nz; d = -d; } return [nx, ny, nz, d]; });
    return { op: b.op, planes, bb: b.b, polys: b.p };
  });
  const inside = (B, x, y, z) => { const b = B.bb; if (x < b[0] - 1 || y < b[1] - 1 || z < b[2] - 1 || x > b[3] + 1 || y > b[4] + 1 || z > b[5] + 1) return false; for (const p of B.planes) if (p[0] * x + p[1] * y + p[2] * z - p[3] > 0) return false; return true; };
  const BG = new Map(); Bs.forEach((B, i) => { for (let gx = Math.floor((B.bb[0] - 2) / 512); gx <= Math.floor((B.bb[3] + 2) / 512); gx++) for (let gy = Math.floor((B.bb[1] - 2) / 512); gy <= Math.floor((B.bb[4] + 2) / 512); gy++) { const k = gx * 4096 + gy; let l = BG.get(k); if (!l) BG.set(k, l = []); l.push(i); } });   /* (each 512-unit column of the map: the brushes in it, in order) */
  const last = (x, y, z) => { const l = BG.get(Math.floor(x / 512) * 4096 + Math.floor(y / 512)); if (!l) return -1; for (let k = l.length - 1; k >= 0; k--) if (inside(Bs[l[k]], x, y, z)) return l[k]; return -1; };
  const empty = (x, y, z) => { const i = last(x, y, z); return i >= 0 && Bs[i].op < 0; };
  const out = {}, floors = [], walls = [];
  const emit = (ti, A, Bv, C, nrm) => {
    const g = out[ti] || (out[ti] = { p: [], t: [], n: [] });
    for (const q of [A, Bv, C]) { g.p.push(q[0], q[1], q[2]); g.t.push(q[3], q[4]); g.n.push(nrm[0], nrm[1], nrm[2]); }
    (nrm[2] > .55 ? floors : Math.abs(nrm[2]) < .55 ? walls : []).push([A, Bv, C]);
  };
  const mid = (a, b) => a.map((v, i) => (v + b[i]) / 2), len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  Bs.forEach((B, bi) => B.polys.forEach(([ti, fl, v], pi) => {
    if (fl & 1 || fl & 128) return;   // (invisible faces, and the sky)
    const pl = B.planes[pi], n = [pl[0], pl[1], pl[2]], face = B.op < 0 ? n.map(c => -c) : n;
    const vis = q => { const ix = q[0] - n[0] * 2, iy = q[1] - n[1] * 2, iz = q[2] - n[2] * 2; if (last(ix, iy, iz) !== bi) return false; return B.op < 0 ? !empty(q[0] + n[0] * 2, q[1] + n[1] * 2, q[2] + n[2] * 2) : empty(q[0] + n[0] * 2, q[1] + n[1] * 2, q[2] + n[2] * 2); };
    const fine = (A, Bv, C) => { const e = Math.max(len(A, Bv), len(Bv, C), len(C, A)); if (e < 460) { emit(ti, A, Bv, C, face); return; } const ab = mid(A, Bv), bc = mid(Bv, C), ca = mid(C, A); fine(A, ab, ca); fine(ab, Bv, bc); fine(ca, bc, C); fine(ab, bc, ca); };   // (cut to a few metres, for the light)
    const tri = (A, Bv, C, depth) => {
      const c = [0, 1, 2, 3, 4].map(i => (A[i] + Bv[i] + C[i]) / 3), s = [c, mid(c, A), mid(c, Bv), mid(c, C)].map(vis);
      if (s.every(x => x === s[0])) { if (s[0]) fine(A, Bv, C); return; }
      if (depth > 6 || Math.max(len(A, Bv), len(Bv, C), len(C, A)) < 24) { if (s[0]) fine(A, Bv, C); return; }
      const ab = mid(A, Bv), bc = mid(Bv, C), ca = mid(C, A); tri(A, ab, ca, depth + 1); tri(ab, Bv, bc, depth + 1); tri(ca, bc, C, depth + 1); tri(ab, bc, ca, depth + 1);
    };
    const P_ = []; for (let i = 0; i < v.length; i += 5) P_.push([v[i], v[i + 1], v[i + 2], v[i + 3], v[i + 4]]);
    for (let i = 1; i < P_.length - 1; i++) tri(P_[0], P_[i], P_[i + 1], 0);
  }));
  return { out, floors, walls };
}
// a light's colour from Unreal's hue and saturation (0..255; 255 saturation is white)
const utLightCol = (h, s) => new THREE.Color().setHSL(h / 255, 1 - s / 255, .5 + (s / 255) * .5);
// the Dwarrowdelf on CTF-BridgeOfFate, the halls you come through to the Bridge of Khazad-dûm: its halls of arches and columns and banners, set far off from the bridge's own
// chamber; goblins in three of them, and at the far end a dwarven gate that brings you out on the ledge before the bridge. Without the file the level starts in its own halls
async function loadMoriaUT() {
  await loadUTMap('bridgeoffate');   // (its stone, its pieces and its light, for the Bridge's own halls: see buildKhazadUT)
}
function applyUTMines(L, U, opt = { shift: UTH_S, gate: true, keepBoss: true, name: 'the Dwarrowdelf before the Bridge of Khazad-dûm' }) {   /* (also a whole outdoor map: opt.terrain, and no gate; see applyUTMap) */
  const D = U.D, SC = UTM_SC, t0 = performance.now(), C = utCarve(D), tC = performance.now(), SH = opt.shift || 0, TR = opt.terrain ? (D.terrains || []).filter(T => Math.abs(T.sc[0]) < 1000) : [];   /* (not a far-off backdrop terrain) */
  // the level's frame: Unreal's middle at s = x = 0, its lowest floor at 0
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9; if (TR.length) for (const T of TR) { x0 = Math.min(x0, T.loc[0] - T.w / 2 * T.sc[0]); x1 = Math.max(x1, T.loc[0] + T.w / 2 * T.sc[0]); y0 = Math.min(y0, T.loc[1] - T.h / 2 * T.sc[1]); y1 = Math.max(y1, T.loc[1] + T.h / 2 * T.sc[1]); for (const v of T.hs) z0 = Math.min(z0, v); }
  else for (const b of D.brushes) if (b.op < 0) { x0 = Math.min(x0, b.b[0]); x1 = Math.max(x1, b.b[3]); y0 = Math.min(y0, b.b[1]); y1 = Math.max(y1, b.b[4]); }
  if (opt.crop) { const ps = D.paths.length ? D.paths : D.starts; let cx = 0, cy = 0; for (const p of ps) { cx += p[0]; cy += p[1]; } cx /= ps.length; cy /= ps.length; const half = opt.crop / 2 / SC; x0 = Math.max(x0, cx - half); x1 = Math.min(x1, cx + half); y0 = Math.max(y0, cy - half); y1 = Math.min(y1, cy + half); }   // (a great outdoor map: its busiest part, where its bots walk)
  for (const [A, B_, Cc] of C.floors) z0 = Math.min(z0, A[2], B_[2], Cc[2]);
  const ox = (x0 + x1) / 2, oy = (y0 + y1) / 2, oz = z0, XF = opt.xf, XC = XF ? Math.cos(XF.th) : 1, XS = XF ? Math.sin(XF.th) : 0, lv = XF ? (X, Y, Z) => { const ds = (Y - oy) * SC - XF.g[0], dx = -(X - ox) * SC - XF.g[1]; return [ds * XC - dx * XS + XF.to[0], ds * XS + dx * XC + XF.to[1], (Z - oz) * SC - XF.g[2] + XF.to[2]]; } : (X, Y, Z) => [(Y - oy) * SC + SH, -(X - ox) * SC, (Z - oz) * SC];   /* (the Dwarrowdelf: turned and moved so its far door opens on the bridge's ledge) */
  const BC = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([X, Y]) => lv(X, Y, oz)), S0 = Math.floor(Math.min(...BC.map(p => p[0]))) - 4, S1 = Math.ceil(Math.max(...BC.map(p => p[0]))) + 4, X0 = Math.floor(Math.min(...BC.map(p => p[1]))) - 4, X1 = Math.ceil(Math.max(...BC.map(p => p[1]))) + 4;
  // what's kept of the map: not past the door on to the bridge (the Dwarrowdelf), not outside the crop (a great outdoor map: its busiest part)
  const cut = (X, Y, Z) => { const q = lv(X, Y, Z); return (XF && q[0] > XF.to[0] + .5) || (opt.crop && (q[0] < S0 + 3 || q[0] > S1 - 3 || q[1] < X0 + 3 || q[1] > X1 - 3)); };
  if (XF || opt.crop) { const keep = tri => !tri.some(q => cut(q[0], q[1], q[2])); C.floors = C.floors.filter(keep); C.walls = C.walls.filter(keep); for (const g of Object.values(C.out)) { const p = [], tt = [], n = []; for (let i = 0; i < g.p.length; i += 9) { if (cut(g.p[i], g.p[i + 1], g.p[i + 2]) || cut(g.p[i + 3], g.p[i + 4], g.p[i + 5]) || cut(g.p[i + 6], g.p[i + 7], g.p[i + 8])) continue; p.push(...g.p.slice(i, i + 9)); tt.push(...g.t.slice(i / 3 * 2, i / 3 * 2 + 6)); n.push(...g.n.slice(i, i + 9)); } g.p = p; g.t = tt; g.n = n; } }
  // the floors: walkways (each face turned up, laid into metre squares)
  const DK = newDeck(S0, X0, X1 - X0 + 1, S1 - S0 + 1);
  // the blocking volumes (often smooth ramps laid over stairs): their tops are floor, their sides wall; and the tops of the map's meshes that are walked on (its bridges)
  const volF = [], volW = [], meshF = [];
  for (const bl of D.blocks) { if (!bl.p) continue; let cx = 0, cy = 0, cz = 0, n = 0; for (const [, , v] of bl.p) for (let i = 0; i < v.length; i += 5) { cx += v[i]; cy += v[i + 1]; cz += v[i + 2]; n++; } cx /= n; cy /= n; cz /= n;
    for (const [, , v] of bl.p) { const P_ = []; for (let i = 0; i < v.length; i += 5) P_.push([v[i], v[i + 1], v[i + 2]]); let nx = 0, ny = 0, nz = 0; for (let i = 0; i < P_.length; i++) { const a = P_[i], c = P_[(i + 1) % P_.length]; nx += (a[1] - c[1]) * (a[2] + c[2]); ny += (a[2] - c[2]) * (a[0] + c[0]); nz += (a[0] - c[0]) * (a[1] + c[1]); }
      const l = Math.hypot(nx, ny, nz) || 1, mx = P_.reduce((s, p) => s + p[0], 0) / P_.length, my = P_.reduce((s, p) => s + p[1], 0) / P_.length, mz = P_.reduce((s, p) => s + p[2], 0) / P_.length; if (nx * (mx - cx) + ny * (my - cy) + nz * (mz - cz) < 0) nz = -nz;
      for (let i = 1; i < P_.length - 1; i++) (nz / l > .55 ? volF : Math.abs(nz / l) < .55 ? volW : []).push([P_[0], P_[i], P_[i + 1]]); } }
  for (const m of D.placed) { if (/column|banner|vine|light|charger|symbol|teamicon|firepot|pillar/i.test(m[0]) || UT_SCIFI.test(m[0])) continue; const pc = D.meshes[m[0]]; if (!pc) continue; const ax = utAxes(m[4], m[5], m[6]);
    for (const [, v] of pc.g) for (let i = 0; i < v.length; i += 9) { const w = [0, 1, 2].map(k => { const X = v[i + k * 3] * m[7], Y = v[i + k * 3 + 1] * m[8], Z = v[i + k * 3 + 2] * m[9]; return [m[1] + X * ax[0][0] + Y * ax[1][0] + Z * ax[2][0], m[2] + X * ax[0][1] + Y * ax[1][1] + Z * ax[2][1], m[3] + X * ax[0][2] + Y * ax[1][2] + Z * ax[2][2]]; });
      const a = w[0], b = w[2], c = w[1], e1 = [b[0] - a[0], b[2] - a[2], b[1] - a[1]], e2 = [c[0] - a[0], c[2] - a[2], c[1] - a[1]], ny = e1[2] * e2[0] - e1[0] * e2[2], nl = Math.hypot(e1[1] * e2[2] - e1[2] * e2[1], ny, e1[0] * e2[1] - e1[1] * e2[0]);   /* (in three's frame, as drawn: up is its y) */
      if (nl > 1e-6 && ny / nl > .6) meshF.push(w); } }
  for (const [A, B_, Cc] of [...C.floors, ...volF, ...meshF]) if (!cut(A[0], A[1], A[2])) deckTri(DK, lv(A[0], A[1], A[2]), lv(B_[0], B_[1], B_[2]), lv(Cc[0], Cc[1], Cc[2]));
  // the walls: what each metre square has of wall in it, high and low; a step's riser (lower than .7) is no wall, the walkway climbs it
  const tD = performance.now(); const wc = new Map();   // (each metre square: its pieces of wall, as height ranges [low, high], those that touch joined)
  for (const [A, B_, Cc] of [...C.walls, ...volW.filter(tri => !cut(...tri[0]))]) { const e = Math.max(Math.hypot(A[0] - B_[0], A[1] - B_[1], A[2] - B_[2]), Math.hypot(B_[0] - Cc[0], B_[1] - Cc[1], B_[2] - Cc[2]), Math.hypot(Cc[0] - A[0], Cc[1] - A[1], Cc[2] - A[2])), n = Math.max(1, Math.ceil(e / 30)), own = new Map();
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const a = i / n, b = j / n, c = 1 - a - b, p = lv(A[0] * a + B_[0] * b + Cc[0] * c, A[1] * a + B_[1] * b + Cc[1] * c, A[2] * a + B_[2] * b + Cc[2] * c), k = Math.round(p[0]) * 100003 + Math.round(p[1]); const w = own.get(k); if (!w) own.set(k, [Math.round(p[0]), Math.round(p[1]), p[2], p[2]]); else { w[2] = Math.min(w[2], p[2]); w[3] = Math.max(w[3], p[2]); } }
    for (const [k, [s, x, lo, hi]] of own) { let c = wc.get(k); if (!c) wc.set(k, c = { s, x, r: [] }); let a = lo, b = hi; c.r = c.r.filter(r => { if (r[0] <= b + .15 && r[1] >= a - .15) { a = Math.min(a, r[0]); b = Math.max(b, r[1]); return false; } return true; }); c.r.push([a, b]); } }
  const walls = []; for (const c of wc.values()) for (const [lo, hi] of c.r) if (hi - lo > .7) walls.push({ s0: c.s - .5, s1: c.s + .5, x0: c.x - .5, x1: c.x + .5, y0: lo, y1: hi, kind: 'wall', on: true });  // the map's columns are walls too
  for (const m of D.placed) { if (!/column|Pillar/i.test(m[0])) continue; const pc = U.pieces[m[0]]; if (!pc) continue; const r = Math.max(pc.b[3] - pc.b[0], pc.b[4] - pc.b[1]) * Math.max(m[7], m[8]) * SC * .4, p = lv(m[1], m[2], m[3]); walls.push({ s0: p[0] - r, s1: p[0] + r, x0: p[1] - r, x1: p[1] + r, y0: p[2] + pc.b[2] * m[9] * SC, y1: p[2] + pc.b[5] * m[9] * SC, kind: 'wall', on: true }); }
  const tW = performance.now(); const grid = new Map(); for (const b of walls) for (let s = Math.floor((b.s0 - 1) / 4); s <= Math.floor((b.s1 + 1) / 4); s++) for (let x = Math.floor((b.x0 - 1) / 4); x <= Math.floor((b.x1 + 1) / 4); x++) { const k = s * 100003 + x; let l = grid.get(k); if (!l) grid.set(k, l = []); l.push(b); }
  // a flat floor far down, under the chasm (fall to it and you're put back where you last stood)
  const lowY = -24, N = 9; let T_ = { w: N, h: N, hs: new Float32Array(N * N).fill(lowY), cx: 4, cy: 4, sea: -999, sc: Math.max(S1 - S0, X1 - X0), g: new Array(N * N).fill('c') };
  if (TR.length) T_ = utTerrainGrid(TR, S0, S1, X0, X1, ox, oy, oz, SC, SH);   // (a whole outdoor map: its own ground)
  // where you start (a player start, the one furthest from the middle), and four squares to fight in: open halls, further and further from it, the last at the far end
  const lay = TR.length ? utWithGround(DK, T_) : DK.lay;   // (the floors, and for a whole outdoor map its ground too)
  const deckY = (s, x, y) => { const i = Math.round(x - DK.x0), j = Math.round(s - DK.s0); if (i < 0 || j < 0 || i >= DK.w || j >= DK.h) return NO_DECK; let b = NO_DECK; for (let q = 0; q < DECK_L; q++) { const v = lay[(j * DK.w + i) * DECK_L + q]; if (v <= y + 1.2 && v > b) b = v; } return b; };
  const wallAt = (s, x, y) => { const w = wc.get(Math.round(s) * 100003 + Math.round(x)); return !!w && w.r.some(r => r[1] - r[0] > .7 && r[1] > y + .3 && r[0] < y + 2.5); };
  const open = (s, x, y, r) => { let ok = 0, n = 0; for (let a = 0; a < TAU; a += .5) for (const d of [r * .35, r * .7, r]) { n++; const ss = s + Math.cos(a) * d, xx = x + Math.sin(a) * d, g = deckY(ss, xx, y); if (Math.abs(g - y) < .8 && !wallAt(ss, xx, y)) ok++; } return ok / n; };
  const starts = D.starts.map(p => lv(...p)).map(p => [p[0], p[1], deckY(p[0], p[1], p[2])]).filter(p => p[2] > NO_DECK);
  const st = starts.sort((a, b) => Math.hypot(b[0], b[1]) - Math.hypot(a[0], a[1]))[0] || [0, 0, 0];
  // how far each floor square is from the start on foot (up steps under a metre, down drops under four, never through a wall): the squares go in halls you can reach
  const NL = DECK_L, dist = new Int32Array(DK.w * DK.h * NL).fill(-1), layerOf = (k, y, up, down) => { let b = -1, bd = 1e9; for (let q = 0; q < NL; q++) { const v = lay[k * NL + q]; if (v <= NO_DECK) continue; const dy = v - y; if (dy <= up && dy >= -down && Math.abs(dy) < bd) { bd = Math.abs(dy); b = q; } } return b; };
  // (search the floors from some squares: how many steps to each, up steps under 1.9 m (a jump), down drops under 5 m, never through a wall)
  const bfs = (src, dd = dist, keep) => { if (!keep) dd.fill(-1); const Q = src.slice(); for (const n of Q) dd[n] = 0; for (let h = 0; h < Q.length; h++) { const n = Q[h], k = n / NL | 0, y = lay[n], i = k % DK.w, j = k / DK.w | 0; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= DK.w || jj >= DK.h) continue; const kk = jj * DK.w + ii, q = layerOf(kk, y, 1.9, 5); if (q < 0) continue; const nn = kk * NL + q; if (dd[nn] >= 0 || (!UT_NOWALL && wallAt(DK.s0 + jj, DK.x0 + ii, Math.min(y, lay[nn])))) continue; dd[nn] = dd[n] + 1; Q.push(nn); } } return Q; };
  // the biggest stretch of floor you can walk, and the two ends of the longest walk across it: you start at one, the last fight is at the other
  { const seen = new Int32Array(dist.length).fill(-1), lab = new Int32Array(dist.length).fill(-1), comps = [];   /* (every stretch marked once, in one pass; the one the map's bots walk most is the one) */
    for (let n = 0; n < lay.length; n += 7) { if (lay[n] <= NO_DECK || seen[n] >= 0) continue; const Q = bfs([n], seen, true); for (const m of Q) lab[m] = comps.length; comps.push({ Q, hits: 0 }); }
    for (const p of D.paths) { const q = lv(...p), i = Math.round(q[1] - DK.x0), j = Math.round(q[0] - DK.s0); if (i < 0 || j < 0 || i >= DK.w || j >= DK.h) continue; const k = j * DK.w + i, ly = layerOf(k, q[2] - .8, 1.5, 1.5); if (ly >= 0 && lab[k * NL + ly] >= 0) comps[lab[k * NL + ly]].hits++; }
    var best = comps.reduce((a, c) => !a || c.hits > a.hits || (c.hits === a.hits && c.Q.length > a.Q.length) ? c : a, null); best = best && best.Q;
    if (best) { let a = best[best.length - 1]; const Q2 = bfs([a]), b = Q2[Q2.length - 1]; const k = b / NL | 0; st[0] = DK.s0 + (k / DK.w | 0); st[1] = DK.x0 + k % DK.w; st[2] = lay[b]; bfs([b]); } }
  if (new URLSearchParams(location.search).get('utreach') === '3') { const W = 300, cv = document.createElement('canvas'); cv.width = cv.height = W * 3; cv.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#000;width:900px;height:900px'; const g = cv.getContext('2d');
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const s = st[0] + (W / 2 - j), x = st[1] + (i - W / 2), ii = Math.round(x - DK.x0), jj = Math.round(s - DK.s0); if (ii < 0 || jj < 0 || ii >= DK.w || jj >= DK.h) continue; const k = jj * DK.w + ii; let reach = false, any = false; for (let q = 0; q < NL; q++) { if (lay[k * NL + q] > NO_DECK) any = true; if (dist[k * NL + q] >= 0) reach = true; } const w = wc.get(Math.round(s) * 100003 + Math.round(x)); g.fillStyle = reach ? '#2c2' : w && w.r.some(r => r[1] - r[0] > .7) ? '#c22' : any ? '#555' : '#000'; g.fillRect(i * 3, j * 3, 3, 3); }
    g.fillStyle = '#ff0'; g.fillRect(W * 1.5 - 4, W * 1.5 - 4, 8, 8); addEventListener('load', () => document.body.appendChild(cv)); setTimeout(() => document.body.appendChild(cv), 3000); }
  const walkD = (s, x, y) => { const i = Math.round(x - DK.x0), j = Math.round(s - DK.s0); if (i < 0 || j < 0 || i >= DK.w || j >= DK.h) return -1; const q = layerOf(j * DK.w + i, y, .5, .5); return q < 0 ? -1 : dist[(j * DK.w + i) * NL + q]; };
  // (the start: the most open floor near that end of the walk; and the lowest floor you can walk to, under which a fall puts you back)
  let lowWalk = 1e9, maxD = 0; for (let n = 0; n < dist.length; n++) if (dist[n] >= 0) { lowWalk = Math.min(lowWalk, lay[n]); maxD = Math.max(maxD, dist[n]); }
  { let best = null, bs = -1; for (let n = 0; n < dist.length; n += 3) { if (dist[n] < 0 || dist[n] > maxD * .18) continue; const k = n / NL | 0, s = DK.s0 + (k / DK.w | 0), x = DK.x0 + k % DK.w, sc = open(s, x, lay[n], 6) - dist[n] / maxD * .3; if (sc > bs) { bs = sc; best = [s, x, lay[n]]; } } if (best) { st[0] = best[0]; st[1] = best[1]; st[2] = best[2]; } }  let cand = D.paths.map(p => lv(...p)).map(p => [p[0], p[1], deckY(p[0], p[1], p[2])]).filter(p => p[2] > NO_DECK).map(p => [...p, open(p[0], p[1], p[2], 8), walkD(p[0], p[1], p[2])]).filter(p => p[4] > 0); { const good = cand.filter(p => p[3] > .8), fair = cand.filter(p => p[3] > .45 && p[3] <= .8); cand = good.length >= 3 ? good : [...good, ...fair]; }   /* (open places to fight; on a tight map, the most open there are) */
  if (new URLSearchParams(location.search).get('utreach')) { let n = 0, all = 0; for (const v of dist) if (v >= 0) n++; for (const v of lay) if (v > NO_DECK) all++; console.log(`Dwarrowdelf: ${n} of ${all} floor squares reachable from the start (${st.map(v => v.toFixed(1))}), ${cand.length} open places to fight, furthest ${Math.max(0, ...cand.map(p => p[4]))} squares' walk`); }
  const far = Math.max(...cand.map(p => p[4]), 40), picks = [];
  for (const f of [.3, .65, .95]) { let best = null, bd = 1e9; for (const p of cand) { const d = Math.abs(p[4] - far * f) + (picks.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 22) ? 1e5 : 0); if (d < bd) { bd = d; best = p; } } if (best) picks.push(best); }
  const old = L.layout.plazas, plazas = opt.fellow ? [] : opt.keepBoss ? [...picks.map((p, i) => ({ ...old[Math.min(i, old.length - 2)], s: p[0], x: p[1], y: p[2], fromY: p[2], r: 9.5, breach: [p[0] + 6, p[1]], bossTo: [p[0] + 3, p[1]], noAdds: true, open: true })), old[old.length - 1]]
    : picks.map((p, i) => ({ ...old[Math.min(i, old.length - 1)], s: p[0], x: p[1], y: p[2], fromY: p[2], r: i === picks.length - 1 ? 13 : 10.5, breach: [p[0] + 7, p[1]], bossTo: [p[0] + 4, p[1]], noAdds: true }));
  if (opt.join && !XF) { let cs = 0, cx = 0; for (const n of best) { const k = n / NL | 0; cs += DK.s0 + (k / DK.w | 0); cx += DK.x0 + k % DK.w; } cs /= best.length; cx /= best.length; let bd = -1, g = null; for (let n = 0; n < dist.length; n += 2) if (dist[n] > bd) { bd = dist[n]; const k = n / NL | 0; g = [DK.s0 + (k / DK.w | 0), DK.x0 + k % DK.w, lay[n]]; }
    const xf = { g, th: Math.PI - Math.atan2(cx - g[1], cs - g[0]), to: opt.join }; try { localStorage.setItem('utJoin:' + D.name + ':' + D.brushes.length, JSON.stringify(xf)); } catch (e) { } return applyUTMines(L, U, { ...opt, xf }); }   // (first time: where its far end is, and which way to turn it so the halls lie behind it; kept for next time)
  let gate = null; if (opt.gate) { let bd = -1; for (let n = 0; n < dist.length; n += 2) if (dist[n] > bd) { bd = dist[n]; const k = n / NL | 0; gate = [DK.s0 + (k / DK.w | 0), DK.x0 + k % DK.w, lay[n]]; } }   // (the dwarven gate on to the bridge: the far end of the walk)
  if (opt.fellow) { let best = null, bs = -1; for (const p of D.starts) { const q = lv(...p), y = deckY(q[0], q[1], q[2] + .5); if (y <= NO_DECK || walkD(q[0], q[1], y) < 0) continue; const o = open(q[0], q[1], y, 6); if (o > bs) { bs = o; best = [q[0], q[1], y]; } } if (!best) { const dens = new Map(); for (const m of D.placed) { const q = lv(m[1], m[2], m[3]), k = Math.floor(q[0] / 12) * 1000 + Math.floor(q[1] / 12); dens.set(k, (dens.get(k) || 0) + 1); } for (let n = 0; n < dist.length; n += 5) { if (dist[n] < 0) continue; const k = n / NL | 0, s = DK.s0 + (k / DK.w | 0), x = DK.x0 + k % DK.w; let c = 0; for (let a = -2; a <= 2; a++) for (let b2 = -2; b2 <= 2; b2++) c += dens.get((Math.floor(s / 12) + a) * 1000 + Math.floor(x / 12) + b2) || 0; if (c > bs && open(s, x, lay[n], 4) > .6) { bs = c; best = [s, x, lay[n]]; } } }   /* (or, if none of them can be walked to, among its buildings: the busiest part you can reach) */ if (best) { st[0] = best[0]; st[1] = best[1]; st[2] = best[2]; } }   // (start where the map starts its players: in its temple halls)
  if (opt.fog && THEMES[L.theme]) THEMES[L.theme].env.fog = opt.fog;
  let fellow = null; if (opt.fellow) {   // (the Fellowship, spread as far apart as they can be over the floor you can reach, each somewhere open)
    const pts = []; for (let n = 0; n < dist.length; n += 7) { if (dist[n] < 0) continue; const k = n / NL | 0; pts.push([DK.s0 + (k / DK.w | 0), DK.x0 + k % DK.w, lay[n]]); }
    const got = [st.slice()]; for (let q = 0; q < 8 && pts.length; q++) { let best = null, bd = -1; for (let i = 0; i < pts.length; i += 3) { const p = pts[i], d = Math.min(...got.map(g => Math.hypot(g[0] - p[0], g[1] - p[1]) + Math.abs(g[2] - p[2]))); if (d > bd && open(p[0], p[1], p[2], 3) > .6) { bd = d; best = p; } } if (!best) break; got.push(best); }
    fellow = got.slice(1).map((p, i) => [...[['frodo', 'FRODO'], ['sam', 'SAM'], ['merry', 'MERRY'], ['pippin', 'PIPPIN'], ['aragorn', 'ARAGORN'], ['legolas', 'LEGOLAS'], ['gimli', 'GIMLI'], ['boromir', 'BOROMIR']][i], p[0], p[1], p[2]]); }
  const kc = L.content; Object.assign(L, { field: opt.gate || opt.join ? [S0 + 3, Math.max(S1 - 3, L.field[1]), Math.min(X0 + 3, L.field[2]), Math.max(X1 - 3, L.field[3])] : [S0 + 3, S1 - 3, X0 + 3, X1 - 3], start: [st[0], st[1]], startY: st[2], startH: plazas.length ? Math.atan2(plazas[0].x - st[1], plazas[0].s - st[0]) : 0, deck: DK, wgrid: grid, stepUp: true, camWalls: true, utFall: TR.length ? -1e4 : lowWalk - 8, ...(TR.length || !(opt.gate || opt.join) ? { terrain: T_, noFloor: false } : {}),
    ...(XF ? { utZone: XF.to[0] + .5 } : {}), layout: { ...L.layout, blocks: opt.join ? L.layout.blocks.filter(b => b[0] >= -24.5) : opt.gate ? L.layout.blocks : [], walls: opt.join ? [] : L.layout.walls, pil: opt.join ? [] : L.layout.pil, plazas, utGate: gate, utDoor: XF ? XF.to : null, ...(fellow ? { fellowship: fellow } : {}), ut: { U, C, lv, ox, oy, oz, SC, TR, dark: opt.dark, cut, th: XF ? XF.th : 0 } }, content() { if (opt.gate || opt.join) kc.call(this); mineUTContent(this); } });
  console.log(`Valinor: ${opt.name}, on ${D.name}: ${Object.values(C.out).reduce((n, g) => n + g.p.length / 9, 0) | 0} faces, ${C.floors.length} floor, ${walls.length} walls, ${plazas.length} squares, built in ${(performance.now() - t0) | 0} ms (carving ${(tC - t0) | 0}, floors ${(tD - tC) | 0}, walls ${(tW - tD) | 0})`);
}
// a map's terrains as the level's ground: its heights sampled to the metre squares (where terrains overlap, the higher)
function utTerrainGrid(TR, S0, S1, X0, X1, ox, oy, oz, SC, SH) {
  const w = X1 - X0 + 1, h = S1 - S0 + 1, hs = new Float32Array(w * h).fill(-30), g = new Array(w * h).fill('g');
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const s = S1 - j, x = X1 - i, X = ox - x / SC, Y = oy + (s - SH) / SC; let best = -1e9;
    for (const T of TR) { const fi = (X - T.loc[0]) / T.sc[0] + T.w / 2, fj = (Y - T.loc[1]) / T.sc[1] + T.h / 2; if (fi < 0 || fj < 0 || fi > T.w - 1.001 || fj > T.h - 1.001) continue; const a = fi | 0, b = fj | 0, u = fi - a, v = fj - b, H = T.hs, W = T.w; best = Math.max(best, (H[b * W + a] * (1 - u) + H[b * W + a + 1] * u) * (1 - v) + (H[(b + 1) * W + a] * (1 - u) + H[(b + 1) * W + a + 1] * u) * v); }
    hs[j * w + i] = best > -1e8 ? (best - oz) * SC : -30;
  }
  return { w, h, hs, cx: X1, cy: S1, sea: -999, g };
}
// the floors with the ground laid in as one more surface on every square (for working out where you can walk)
function utWithGround(DK, T_) { const D2 = { ...DK, lay: DK.lay.slice(), top: DK.top.slice() }; for (let j = 0; j < DK.h; j++) for (let i = 0; i < DK.w; i++) { const s = DK.s0 + j, x = DK.x0 + i, ti = T_.cx - x, tj = T_.cy - s; if (ti < 0 || tj < 0 || ti >= T_.w || tj >= T_.h) continue; const y = T_.hs[tj * T_.w + ti]; if (y > -29) deckPut(D2, j * DK.w + i, y); } return D2.lay; }
// pale beach sand, for a map whose own sands are painted as the sea's bed
let UT_SAND = null; const utSand = () => UT_SAND || (UT_SAND = (() => { const t = worldTex(new THREE.CanvasTexture(mkCanvas(256, 256, g => { g.fillStyle = '#d8bc84'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 5200; i++) { const v = Math.random(); g.fillStyle = v < .5 ? 'rgba(150,116,66,.16)' : 'rgba(255,240,200,.18)'; g.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 3, 1 + Math.random() * 2); } g.strokeStyle = 'rgba(140,108,62,.16)'; for (let k = 0; k < 16; k++) { g.lineWidth = 2 + Math.random() * 3; g.beginPath(); for (let x = -8; x <= 264; x += 8) g.lineTo(x, k * 16 + Math.sin(x / 256 * TAU * 2 + k) * 4); g.stroke(); } }))); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; return t; })());
// (a layer whose picture the map stretches out of all measure, or along one way only, is tiled evenly instead)
const layScale = l => { if (!l) return [1, 1]; let u = l.u, v = l.v; const a = Math.max(Math.abs(u), Math.abs(v)); if (a < 5e-4) return [.0016, .0016]; if (Math.abs(u) < a / 3) u = a; if (Math.abs(v) < a / 3) v = a; return [u, v]; };
// the terrain drawn as Unreal paints it: each layer's picture tiled as the map sets it, laid over the ones under it as its own painted map says, lit by the map's lights
function buildUTTerrain(L, TH) {
  const bel_ = L.layout.bel, snowy = !!bel_ && !!bel_.snow, { U, TR, ox, oy, oz, SC, light, fill, shade } = L.layout.ut, T_ = L.terrain, K = U.K, W = T_.w, H = T_.h;   // (fill: every square painted, off the map's terrain too, by the nearest; shade: darker down slopes and in hollows, brighter on tops)
  const pos = new Float32Array(W * H * 3), uu = new Float32Array(W * H * 2), col = new Float32Array(W * H * 3), idx = TR.map(() => []), c = new THREE.Color(), hs = T_.hs, own = new Int8Array(W * H).fill(-1);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i, s = T_.cy - j, x = T_.cx - i, y = hs[k], p = tw(s, x, y, _a); pos.set([p.x, p.y, p.z], k * 3); const X = ox - x / SC, Y = oy + s / SC; uu.set([X, Y], k * 2);
    own[k] = TR.findIndex(T => { const fi = (X - T.loc[0]) / T.sc[0] + T.w / 2, fj = (Y - T.loc[1]) / T.sc[1] + T.h / 2; return fi >= 0 && fj >= 0 && fi <= T.w - 1 && fj <= T.h - 1; });   // (which terrain this square is: each paints its own)
    if (own[k] < 0 && fill) own[k] = 0;
    const dx = (hs[k + (i < W - 1 ? 1 : 0)] - hs[k - (i > 0 ? 1 : 0)]), ds = (hs[k - (j > 0 ? W : 0)] - hs[k + (j < H - 1 ? W : 0)]), nl = Math.hypot(dx, ds, 2);
    if (light) light(X, Y, y / SC + oz + 30, dx / nl, ds / nl, 2 / nl, c); else c.setRGB(1, 1, 1);
    if (shade) { let av = 0, n = 0; for (let q = -3; q <= 3; q += 3) for (let r = -3; r <= 3; r += 3) { const ii = i + q, jj = j + r; if (ii >= 0 && jj >= 0 && ii < W && jj < H) { av += hs[jj * W + ii]; n++; } } const cav = clamp((y - av / n) * .08, -.16, .1), sl = 1 - 2 / nl; c.multiplyScalar(.9 + cav - sl * .22); }   /* (hollows and slopes darker, ridges lighter) */
    if (L.layout.utOpen) c.multiplyScalar(L.layout.utOpen.dim);
    if (L.layout.utOpen && L.layout.utOpen.green) { c.r *= .82; c.g *= 1.12; c.b *= .7; }
    if (snowy) { c.r *= .6; c.g *= .67; c.b *= .78; }   /* (snow in shade and sun, not all one white) */
    col.set([c.r, c.g, c.b], k * 3);
  }
  for (let j = 0; j < H - 1; j++) for (let i = 0; i < W - 1; i++) { const k = j * W + i; if (own[k] < 0 || hs[k] < -29 || hs[k + 1] < -29 || hs[k + W] < -29 || hs[k + W + 1] < -29) continue; idx[own[k]].push(k, k + 1, k + W, k + 1, k + W + 1, k + W); }
  const black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, THREE.RGBAFormat); black.needsUpdate = true;
  TR.forEach((T0, ti) => {
    if (!idx[ti].length) return;
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aUU', new THREE.BufferAttribute(uu, 2)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(idx[ti]); geo.computeVertexNormals();
    const LY = T0.layers.slice(0, 4);
    const tl = LY.map(l => fill && /beach|water|deepsand|sandrock/i.test(U.D.tex[l.t] || '') ? utSand() : utTex(K, U.D.tex[l.t], fill ? [1.12, 1.02] : [1.3, .75]) || TX.grass), ta = LY.map(l => { const d = new Uint8Array(l.w * l.h * 4); for (let q = 0; q < l.a.length; q++) d[q * 4] = d[q * 4 + 1] = d[q * 4 + 2] = d[q * 4 + 3] = l.a[q]; const t = new THREE.DataTexture(d, l.w, l.h, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; });
    if (!tl.length) { tl.push(TX.grass); ta.push(black); } while (tl.length < 4) { tl.push(tl[0]); ta.push(black); }
    const m = new THREE.MeshLambertMaterial({ vertexColors: true }), rockT = L.layout.ut.rock || null;   // (rock: a picture for the cliffs, laid on from the side where the ground is steep, as the map's pictures would smear down them)
    m.onBeforeCompile = sh => {
      ps1Compile(sh); for (let q = 0; q < 4; q++) { sh.uniforms['tL' + q] = { value: tl[q] }; sh.uniforms['tA' + q] = { value: ta[q] }; sh.uniforms['sL' + q] = { value: new THREE.Vector2(...layScale(LY[q])) }; }
      sh.uniforms.uTA = { value: new THREE.Vector4(T0.loc[0] - T0.w / 2 * T0.sc[0], T0.loc[1] - T0.h / 2 * T0.sc[1], T0.w * T0.sc[0], T0.h * T0.sc[1]) }; sh.uniforms.tRk = { value: rockT || tl[0] };
      sh.vertexShader = 'attribute vec2 aUU;\nvarying vec2 vUU;\nvarying vec3 vWP;\nvarying vec3 vWN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vUU = aUU;').replace('#include <project_vertex>', '#include <project_vertex>\n vWP = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);');
      sh.fragmentShader = 'uniform sampler2D tL0, tL1, tL2, tL3, tA0, tA1, tA2, tA3, tRk;\nuniform vec2 sL0, sL1, sL2, sL3;\nuniform vec4 uTA;\nvarying vec2 vUU;\nvarying vec3 vWP;\nvarying vec3 vWN;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
        vec2 at = (vUU - uTA.xy) / uTA.zw;
        vec3 cc = texture2D(tL0, vUU * sL0).rgb;
        cc = mix(cc, texture2D(tL1, vUU * sL1).rgb, texture2D(tA1, at).r);
        cc = mix(cc, texture2D(tL2, vUU * sL2).rgb, texture2D(tA2, at).r);
        cc = mix(cc, texture2D(tL3, vUU * sL3).rgb, texture2D(tA3, at).r);
        ${rockT ? `vec3 bw = pow(abs(vWN), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
        vec3 rk = texture2D(tRk, vWP.zy * .11).rgb * bw.x + texture2D(tRk, vWP.xz * .11).rgb * bw.y + texture2D(tRk, vWP.xy * .11).rgb * bw.z;
        cc = mix(cc, rk * ${snowy ? '1.7' : '1.0'}, smoothstep(.72, .5, vWN.y));` : ''}
        diffuseColor.rgb *= cc;`);
    };
    m.customProgramCacheKey = () => 'utTerrain' + (rockT ? 'R' : '') + (snowy ? 'S' : '');
    const me = new THREE.Mesh(geo, m); me.receiveShadow = true; me.userData.keep = true; scene.add(me);
  });
}// waterfalls wherever a map's ground falls away in a cliff: white water down the drop, spray where it lands (as many as n, spread out)
function utFalls(L, TH, n) {
  const T_ = L.terrain, W = T_.w, H = T_.h, hs = T_.hs, cand = [];
  for (let j = 2; j < H - 2; j += 2) for (let i = 2; i < W - 2; i += 2) { const k = j * W + i, y = hs[k]; if (y < -29) continue; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const y2 = hs[k + dj * 2 * W + di * 2]; if (y2 > -29 && y - y2 > 9) cand.push({ s: T_.cy - j, x: T_.cx - i, y, drop: y - y2, a: Math.atan2(-di, -dj) }); } }
  cand.sort((p, q) => q.drop - p.drop); const got = []; for (const c of cand) { if (got.length >= n) break; if (got.some(g => Math.hypot(g.s - c.s, g.x - c.x) < 22)) continue; got.push(c); }
  const wt = TH.waterTex || (TH.waterTex = (() => { const t = TX.sea.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 5); return t; })()), fm = new THREE.MeshBasicMaterial({ map: wt, color: 0xf4faff, transparent: true, opacity: .85, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  TH.mists = TH.mists || [];
  for (const c of got) { const w = rand(3, 6), s = c.s + Math.cos(c.a) * 1.2, x = c.x + Math.sin(c.a) * 1.2, m = new THREE.Mesh(new THREE.PlaneGeometry(w, c.drop + 2), fm); m.position.copy(tw(s, x, c.y - c.drop / 2)); m.rotation.y = -c.a; m.userData.keep = true; scene.add(m); TH.mists.push([s + Math.cos(c.a) * 2, x + Math.sin(c.a) * 2, c.y - c.drop, w]); }
}// whole outdoor UT2004 maps as places in Beleriand (only on your own computer: Prep-UTLevel.ps1): the map's ground, its buildings carved from its brushes, its meshes
// where it put them, the place's own foes in three of its open places, the last at the far end of the longest walk
const UT_PLACES = [['menegroth', 'lostfaith', 'Menegroth', { green: true }],
  ['nargo', 'adara', 'Nargothrond', { crop: 440, green: true }], ['tolsirion', 'goopgod', 'Tol Sirion', { green: true }], ['himring', 'arctic', 'Himring', { tall: 8, green: true, dim: .72 }], ['hithlum', 'grassyknoll', 'Hithlum', { crop: 440 }],
  ['vinyamar', 'desertisle', 'Vinyamar', { green: true, dim: .72 }], ['nogrod', 'antalus', 'Nogrod'], ['belegost', 'frostbite', 'Belegost', { crop: 440 }], ['falas', 'serenity', 'Eglarest', { crop: 440, green: true, dim: .95 }], ['balar', 'islandhop', 'Balar', { crop: 440, dim: .74 }], ['sirion', 'dawn', 'The Havens of Sirion', { green: true, dim: .8 }]];
let UTP_READY = false;
async function loadUTPlaces() {   // (each built when you first go there: see utLazyFirst; here, only whether its file is there)
  if (!LOCAL_ASSETS || new URLSearchParams(location.search).get('layout') === 'classic') { UTP_READY = true; return; }
  setTimeout(() => { UTP_READY = true; }, 20000);   // (whatever happens)
  await Promise.all(UT_PLACES.map(async ([loc, file, name, more]) => { if (loc === 'nargo' && !NG_ADARA || bkOwn(loc)) return;   /* (Nargothrond has its own climb now, and DM-Adara only with ?layout=adara) */ const r = await fetch(`levels/ut/${file}.json`, { method: 'HEAD' }).catch(() => null); if (!r || !r.ok) return; const L = LEVELS.find(L => L.loc === loc && (!more || !more.theme || L.theme === more.theme)); if (L) L.utLazy = { file, name, more: more || {} }; }));
  UTP_READY = true;
}
// while you're on the map, the map of the Beleriand place you're standing by is read ahead, so going in is quick
function utReadAhead() { if (state !== 'map' || typeof tok === 'undefined' || tok.near == null) return; const n = NODES[tok.near]; if (!n || !n.bel) return; const L = LEVELS.find(L => L.loc === n.loc), Z = L && L.utLazy; if (Z && Z.file && !Z.done && !Z.pre) Z.pre = loadUTMap(Z.file).catch(() => null); }
setInterval(() => { try { utReadAhead(); } catch (e) { } }, 1500);
// the first time you go to a place built on a whole UT2004 map: the map is read, carved and dressed then (a few seconds), and the level starts
function utLazyFirst(li, then) {
  const L = LEVELS[li], Z = L.utLazy; if (!Z || Z.done) return false; if (Z.busy) return true; Z.busy = true; banner(`TO ${Z.name.toUpperCase()}...`, 30, true);
  setTimeout(async () => {
    let U = null; if (Z.file) try { U = await (Z.pre || (Z.pre = loadUTMap(Z.file))); } catch (e) { console.warn(`Valinor: ${Z.file} could not be read:`, e.message); }   /* (no file: a place of its own, only built late) */ const keep = { ...L, layout: L.layout, terrain: L.terrain }, ok = () => Z.more.fellow ? (L.layout.fellowship || []).length >= 4 : L.layout.plazas.length >= 1;
    if (U) try { if (L.layout.bel) applyUTOpen(L, U, { name: Z.name, ...Z.more }); else applyUTMines(L, U, { terrain: true, name: Z.name, ...Z.more }); if (!ok()) throw new Error('nowhere to fight on the floor it can walk'); } catch (e) { console.warn(`Valinor: ${Z.name} could not be built on ${Z.file}, so it keeps its own:`, e.message); for (const k of Object.keys(L)) if (!(k in keep)) delete L[k]; Object.assign(L, keep); }   /* (a map that doesn't work out: the place as it was) */
    setFrame(L); buildL = L; const before = new Set(scene.children); try { if (L.theme) THEMES[L.theme].scenery(L); } catch (e) { console.warn(`Valinor: ${Z.name}'s scenery:`, e.message); } for (const o of scene.children) if (!before.has(o)) o.userData.stat = true;
    Z.done = true; Z.pre = null; banner('', .01, true); then();
  }, 30);
  return true;
}
// a place in Beleriand on a UT2004 map's land, in the map's style rather than the map itself: the place keeps its own way through, its squares to fight in and
// its landmark at the end (belLayout), and takes the map's rolling ground (its terrain's heights, squeezed to a medium open level, blended into the place's own
// water, shores and cliffs, levelled where you fight, a trail graded between them), the map's own painted ground, and the map's meshes where the map put them
// (its trees, rocks and ruins, standing on the new ground). A map without much terrain (Magma, Calandras, GoopGod) keeps the place's ground, painted with the
// pictures the map floors and walls itself with, and the place is dressed from that map's kit (BEL_UT)
function applyUTOpen(L, U, opt = {}) {
  L.terrain = { ...L.terrain, hs: L.terrain.hs.slice() }; L.layout = { ...L.layout, blocks: L.layout.blocks.slice(), plazas: L.layout.plazas.map(p => ({ ...p })) };   // (its own copies: if the map doesn't work out, the place is as it was)
  const D = U.D, SC = UTM_SC, c = L.layout.bel, T_ = L.terrain, N = T_.w, CX_ = T_.cx, CY_ = T_.cy, t0 = performance.now(), smoothstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const TR = (D.terrains || []).filter(T => T.hs && T.hs.length && Math.abs(T.sc[0]) < 1000 && T.w * Math.abs(T.sc[0]) * SC > 120 && T.h * Math.abs(T.sc[1]) * SC > 120);   /* (not a far backdrop, not a little patch) */
  const fi_ = (T, X, Y) => [(X - T.loc[0]) / T.sc[0] + T.w / 2, (Y - T.loc[1]) / T.sc[1] + T.h / 2], inT = (T, X, Y) => { const [fi, fj] = fi_(T, X, Y); return fi >= 0 && fj >= 0 && fi <= T.w - 1.001 && fj <= T.h - 1.001; };
  const H = (X, Y) => { let best = -1e9; for (const T of TR) { if (!inT(T, X, Y)) continue; const [fi, fj] = fi_(T, X, Y), a = fi | 0, b = fj | 0, u = fi - a, v = fj - b, W = T.w, hs = T.hs; best = Math.max(best, (hs[b * W + a] * (1 - u) + hs[b * W + a + 1] * u) * (1 - v) + (hs[(b + 1) * W + a] * (1 - u) + hs[(b + 1) * W + a + 1] * u) * v); } return best; };
  // the map's most-used pictures for floors and for walls (by area), for a map whose ground isn't terrain, and for the cliffs
  const area = [{}, {}]; for (const b of D.brushes) for (const [ti, fl, v] of b.p) { if (fl & 1 || fl & 128) continue; const nm = D.tex[ti]; if (!nm || !U.img[nm] || /sky|water|fluid|glass|light|fx|sign|trim|tech|pipe|metal|grate|panel|door|lava|fire|decal|blend|alpha/i.test(nm)) continue; let nx = 0, ny = 0, nz = 0; const m = v.length / 5; for (let i = 0; i < m; i++) { const a = i * 5, q = ((i + 1) % m) * 5; nx += (v[a + 1] - v[q + 1]) * (v[a + 2] + v[q + 2]); ny += (v[a + 2] - v[q + 2]) * (v[a] + v[q]); nz += (v[a] - v[q]) * (v[a + 1] + v[q + 1]); } const A = Math.hypot(nx, ny, nz) / 2, k = Math.abs(nz) / (2 * A || 1) > .6 ? 0 : 1; area[k][nm] = (area[k][nm] || 0) + A; }
  const NAT = /grass|dirt|ground|moss|sand|earth|mud|terrain|rock|snow|lava|volcan|mountain|cliff|stone|gravel|ash/i, top = o => Object.entries(o).filter(e => NAT.test(e[0])).sort((a, b) => b[1] - a[1]).map(e => e[0])[0] || null;
  const paint = { floor: top(area[0]), wall: top(area[1]) || top(area[0]) };   // (only the map's natural ground: a map floored in brick leaves the place its own ground)
  const ok = (s, x) => Math.abs(s) < CY_ && Math.abs(x) < CX_, gAt = (s, x) => T_.g[(CY_ - Math.round(s)) * N + CX_ - Math.round(x)];
  const stops = [L.start, ...L.layout.plazas.map(p => [p.s, p.x])], segD = (s, x) => { let d = 1e9; for (let i = 0; i + 1 < stops.length; i++) { const q = stops[i], n = stops[i + 1], ds = n[0] - q[0], dx = n[1] - q[1], k = clamp(((s - q[0]) * ds + (x - q[1]) * dx) / (ds * ds + dx * dx), 0, 1); d = Math.min(d, Math.hypot(s - q[0] - ds * k, x - q[1] - dx * k)); } return d; };
  const way = (s, x) => segD(s, x) < 5 || L.layout.plazas.some(p => Math.hypot(s - p.s, x - p.x) < p.r + 2) || Math.hypot(s - L.start[0], x - L.start[1]) < 6;
  const MARK = { gates: [32, 0, 16], caves: [50, 0, 22], iron: [42, 0, 18], tower: [0, 0, 16], fort: [0, 0, 22], halls: [32, 0, 18], dwarfgate: [30, 0, 18], city: [0, 0, 38] }[c.mark];   // (the landmark's own ground, kept as the place made it)
  const O = { green: opt.green, dim: opt.dim || 1, U, TR, paint, SC, ox: 0, oy: 0, oz: 0, meshes: [] };
  if (TR.length) {
    // where on the map: the middle of where its bots walk over its ground (or of its ground), moved as the place says
    let ox = 0, oy = 0, n = 0; for (const p of D.paths.length ? D.paths : D.starts) if (TR.some(T => inT(T, p[0], p[1]))) { ox += p[0]; oy += p[1]; n++; } if (n) { ox /= n; oy /= n; } else { ox = TR[0].loc[0]; oy = TR[0].loc[1]; }
    if (opt.at) { ox += opt.at[0] / SC; oy += opt.at[1] / SC; }
    const XY = (s, x) => [ox - x / SC, oy + s / SC], uy = new Float32Array(N * N), vals = [];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const [X, Y] = XY(CY_ - j, CX_ - i), h = H(X, Y); uy[j * N + i] = h; if (h > -1e8) vals.push(h); }
    vals.sort((a, b) => a - b); const base = vals[Math.floor(vals.length * .1)] || 0, hi = vals[Math.floor(vals.length * .985)] || base, vs = Math.min(1, (opt.tall || 20) / Math.max(1, (hi - base) * SC));   /* (its hills at most so high over its low ground) */
    const mapY = h => h > -1e8 ? Math.max(.25, (h - base) * SC * vs) : 0;
    // how much of the place's own ground to keep: its water and the shores round it, its cliffs, its landmark's ground; blended out smoothly
    let wb = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, s = CY_ - j, x = CX_ - i, g = T_.g[k]; wb[k] = g === 'w' || g === 'c' || (MARK && Math.hypot(s - MARK[0], x - MARK[1]) < MARK[2]) || uy[k] < -1e8 ? 1 : 0; }
    const grow = (a, r, f) => { const b = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let m = f === 'max' ? 0 : 0, cnt = 0; for (let q = -r; q <= r; q++) { const ii = i + q; if (ii < 0 || ii >= N) continue; const v = a[j * N + ii]; if (f === 'max') m = Math.max(m, v); else { m += v; cnt++; } } b[j * N + i] = f === 'max' ? m : m / cnt; } const c2 = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let m = 0, cnt = 0; for (let q = -r; q <= r; q++) { const jj = j + q; if (jj < 0 || jj >= N) continue; const v = b[jj * N + i]; if (f === 'max') m = Math.max(m, v); else { m += v; cnt++; } } c2[j * N + i] = f === 'max' ? m : m / cnt; } return c2; };
    wb = grow(grow(wb, 7, 'max'), 6, 'mean');
    const hs = new Float32Array(N * N); for (let k = 0; k < N * N; k++) hs[k] = lerp(mapY(uy[k]), T_.hs[k], wb[k]);
    // a rim of the map's own hills round the edge (not where the place looks out over water), so the level's edge is land rising, as a UT2004 map's is
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, e = Math.max(Math.abs(CY_ - j), Math.abs(CX_ - i)); if (T_.g[k] !== 'w') hs[k] += 26 * smoothstep(64, 80, e) * (1 - wb[k] * .6); }
    // a trail graded from each stop to the next (never steeper than a walk), and each square levelled to fight on
    const hAt = (s, x) => { const fx = clamp(CX_ - x, 0, N - 1.001), fy = clamp(CY_ - s, 0, N - 1.001), i = fx | 0, j = fy | 0, u = fx - i, v = fy - j; return (hs[j * N + i] * (1 - u) + hs[j * N + i + 1] * u) * (1 - v) + (hs[(j + 1) * N + i] * (1 - u) + hs[(j + 1) * N + i + 1] * u) * v; };
    const sy = stops.map(([s, x]) => Math.max(hAt(s, x), -.4)); for (let q = sy.length - 2; q >= 0; q--) { const m = Math.max(3, Math.hypot(stops[q + 1][0] - stops[q][0], stops[q + 1][1] - stops[q][1]) - (q ? 30 : 22)) * .3; sy[q] = clamp(sy[q], sy[q + 1] - m, sy[q + 1] + m); }   /* (never a steeper way than one in five) */
    const flat = hs.slice(); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, s = CY_ - j, x = CX_ - i; let w = 0, y = 0;
      for (let q = 0; q + 1 < stops.length; q++) { const a = stops[q], b = stops[q + 1], ds = b[0] - a[0], dx = b[1] - a[1], t = clamp(((s - a[0]) * ds + (x - a[1]) * dx) / (ds * ds + dx * dx), 0, 1), d = Math.hypot(s - a[0] - ds * t, x - a[1] - dx * t), ww = smoothstep(15, 4, d); if (ww > w) { w = ww; const Ls = Math.hypot(ds, dx), ra = q ? L.layout.plazas[q - 1].r + 3 : 6, rb = L.layout.plazas[q].r + 3, u = clamp((t * Ls - ra) / Math.max(4, Ls - ra - rb), 0, 1); y = lerp(sy[q], sy[q + 1], u); } }   /* (level across each square, the slope all between them, so no ledge where the trail meets a square) */
      stops.forEach(([ps, px], q) => { const r = q ? L.layout.plazas[q - 1].r + 2 : 5, d = Math.hypot(s - ps, x - px), ww = smoothstep(r + 12, r, d); if (ww >= w) { w = ww; y = sy[q]; } });
      if (T_.g[k] !== 'w' || (c.delta && w > .5)) flat[k] = lerp(hs[k], y, w); }
    T_.hs.set(flat); L.layout.plazas.forEach((p, q) => { p.y = p.fromY = sy[q + 1]; }); L.startY = sy[0];
    // the map's meshes standing on its ground in this part of it (not its far future, not in the water, not on the way through), on the new ground as high as they stood on the old
    const boughs = D.placed.filter(m => { const p = U.pieces[m[0]]; return p && p.parts.some(q => /branch|leaf|leav/i.test(q.tex || '')); }), bare = m => { const p = U.pieces[m[0]]; return (p.b[5] - p.b[2]) * m[9] * SC > 9 && p.parts.every(q => /bark|trunk/i.test(q.tex || '')) && !boughs.some(b => Math.hypot(b[1] - m[1], b[2] - m[2]) < 200); };   /* (a bare trunk with no boughs of its own) */
    const trunks = [], high = [];   // (what stands higher: a tree's boughs are meshes of their own, hung on its trunk)
    for (const m of D.placed) { if (UT_SCIFI.test(m[0]) || /platform|lift|crate|Bridge_hold|WindChime|Shield|banner|flag|sign|Alb_tower_top|web|bsp|wires?_|LightCone|light|Reactor|Tech|Pipe|goop|Acolumn|plank|fogring|ropehold/i.test(m[0])) continue; const s = (m[2] - oy) * SC, x = -(m[1] - ox) * SC; if (!ok(s, x) || Math.max(Math.abs(s), Math.abs(x)) > 74) continue; const pc = U.pieces[m[0]]; if (!pc || pc.parts.some(q => !U.img[q.tex]) || bare(m)) continue;   /* (none whose picture isn't here) */
      const g0 = H(m[1], m[2]); if (g0 < -1e8) continue; const up = (m[3] - g0) * SC; if (up > 5 || up < -8) { if (up > 0 && up < 45 && pc.parts.some(q => /branch|leaf|leav|palm|frond/i.test(q.tex || ''))) high.push([m, s, x, up]); continue; }   /* (on the ground, not up on a building the place hasn't got) */
      const b = pc.b, rr = Math.max(b[3] - b[0], b[4] - b[1]) / 2 * Math.max(m[7], m[8]) * SC, hh = (b[5] - b[2]) * m[9] * SC, plant = /tree|bush|plant|fern|grass|flower|weed|leaf|leav|vine|shrub|reed|foliage|ivy|moss|clover/i.test(m[0]);
      if (gAt(s, x) === 'w' || (MARK && Math.hypot(s - MARK[0], x - MARK[1]) < MARK[2] + 2)) continue; if ((!plant || rr > 2) && way(s, x) || (rr > 3 && segD(s, x) < rr + 3)) continue;
      if (!plant && (hh > 12 || rr > 5) && (Math.hypot(s - L.start[0], x - L.start[1]) < 26 || L.layout.plazas.some(p => Math.hypot(s - p.s, x - p.x) < p.r + rr + 2))) continue;   /* (nothing huge hanging over where you start or fight) */ const ax = utAxes(m[4], m[5], m[6]), bx = (b[0] + b[3]) / 2 * m[7], by = (b[1] + b[4]) / 2 * m[8], cs = s + (ax[0][1] * bx + ax[1][1] * by) * SC, cx = x - (ax[0][0] * bx + ax[1][0] * by) * SC, foot = up + b[2] * m[9] * SC; if (foot > 1 && plant && pc.parts.every(q => /branch|leaf|leav/i.test(q.tex || ''))) { high.push([m, s, x, up]); continue; }   /* (boughs alone hang on a trunk) */ const y = hAt(s, x) + (foot > .2 ? up - foot - .1 : up); O.meshes.push([m, s, x, y]); const meB = O.meshes[O.meshes.length - 1]; if (hh > 9 && rr < 9 && !/rock|cliff|stone/i.test(m[0])) trunks.push([s, x, y, m[3], hh, meB, 0]);
      if (plant ? /tree/i.test(m[0]) && hh > 3 : rr > .6 && hh > 1.2) { const r = plant ? .45 : Math.min(rr * .5, 4); if (plant || Math.hypot(cs - s, cx - x) < 1 || !way(cs, cx)) L.layout.blocks.push([cs - r, cs + r, cx - r, cx + r, y + b[2] * m[9] * SC + Math.min(hh, 14), 'wall', y - 2]); } }   /* (round the middle of the mesh, wherever its own origin is) */
    for (const [m, s, x] of high) { const q = trunks.find(q => Math.hypot(q[0] - s, q[1] - x) < 3.5 && (m[3] - q[3]) * SC + U.pieces[m[0]].b[2] * m[9] * SC < q[4] + .5); if (q) { q[6]++; O.meshes.push([m, s, x, q[2] + (m[3] - q[3]) * SC]); } }
    for (const q of trunks) if (!q[6] && U.pieces[q[5][0][0]].parts.every(p => /bark|trunk|wood/i.test(p.tex || '')) && !O.meshes.some(o => o !== q[5] && Math.hypot(o[1] - q[0], o[2] - q[1]) < 3 && U.pieces[o[0][0]].parts.some(p => /branch|leaf|leav/i.test(p.tex || '')))) { O.meshes = O.meshes.filter(o => o !== q[5]); L.layout.blocks = L.layout.blocks.filter(b => Math.hypot((b[0] + b[1]) / 2 - q[0], (b[2] + b[3]) / 2 - q[1]) > 1.2); }   /* (no bare poles) */
    Object.assign(O, { ox, oy, oz: base, vs });
  }
  L.layout.utOpen = O;
  console.log(`Valinor: ${opt.name || c.name} in the style of ${D.name}: ${TR.length ? `its ground (${TR.length} terrain${TR.length > 1 ? 's' : ''}) and ${O.meshes.length} of its meshes` : `the place's own ground in its pictures (${paint.floor}, ${paint.wall})`}, made in ${(performance.now() - t0) | 0} ms`);
}
// the ground of a place on a map's land (applyUTOpen): painted as the map paints its terrain; or, where the map has none, in its floors' and walls' pictures
function buildUTOpen(L, TH) {
  const O = L.layout.utOpen, K = O.U.K, first = scene.children.length;
  if (O.TR.length) {
    // the cliffs' picture: a rock of the map's own (one of its terrain's, or its walls'), else Valinor's
    const D = O.U.D, rn = [...O.TR.flatMap(T => T.layers.map(l => D.tex[l.t])), O.paint.wall].find(n => n && /rock|cliff|stone|crag/i.test(n) && O.U.img[n]);
    let rock = rn ? utTex(K, rn, [1.15, .8]) : null; if (!rock) { rock = (TX.hdRock || TX.rock).clone(); rock.needsUpdate = true; rock.wrapS = rock.wrapT = THREE.RepeatWrapping; }
    L.layout.ut = { U: O.U, TR: O.TR, ox: O.ox, oy: O.oy, oz: 0, SC: O.SC, fill: true, shade: true, rock }; buildUTTerrain(L, TH); delete L.layout.ut; }
  else { const ft = O.paint.floor && utTex(K, O.paint.floor, [1.25, .78]), wt = O.paint.wall && utTex(K, O.paint.wall, [1.2, .8]); if (ft) groundMesh(L.terrain, ft, (k, sl) => k === 'w' ? [.55, .55, .6] : [1 - Math.min(.2, sl * .06), 1 - Math.min(.2, sl * .06), 1 - Math.min(.2, sl * .06)], 6, () => slopeGround(ft, wt || ft, 1 / 7)); }
  // the map's meshes, each kind drawn at once wherever it stands
  const byMesh = {}; for (const q of O.meshes) (byMesh[q[0][0]] = byMesh[q[0][0]] || []).push(q);
  const M4 = new THREE.Matrix4(), cx = new V3(), cy = new V3(), cz = new V3(), pp = new V3(), look = { tone: [1.32, .74], rough: .85, bump: 1.4, env: .08 };
  for (const [nm, list] of Object.entries(byMesh)) { const pc = O.U.pieces[nm]; if (!pc) continue;
    for (const q of pc.parts) { const im = new THREE.InstancedMesh(q.geo, utMat(K, q.tex, look), list.length);
      list.forEach(([m, s, x, y], i) => { const ax = utAxes(m[4], m[5], m[6]); tw(s, x, y, pp); cx.set(ax[0][0], ax[0][2], ax[0][1]).multiplyScalar(m[7]); cy.set(ax[2][0], ax[2][2], ax[2][1]).multiplyScalar(m[9]); cz.set(ax[1][0], ax[1][2], ax[1][1]).multiplyScalar(m[8]); M4.makeBasis(cx, cy, cz).setPosition(pp); im.setMatrixAt(i, M4); });
      im.castShadow = list.length < 60; im.receiveShadow = true; im.frustumCulled = false; im.userData.keep = true; scene.add(im); } }
  bakeScenery(scene.children.slice(first));
}
function mineUTContent(L) {
  const Y = L.layout; for (const f of Y.fellowship || []) addCrate(['b', 'q', 'c'][Math.random() * 3 | 0], f[2] + 2, f[3] + 1, 0, f[4] + 2);   // (a crate by each of the Fellowship)
  for (const p of Y.plazas) if (!Y.utGate || p.s < UTH_S / 2) for (const [a, k] of [[.8, 'b'], [2.7, 'q'], [4.7, 'b']]) { const s = p.s + Math.cos(a) * (p.r - 2), x = p.x + Math.sin(a) * (p.r - 2); addCrate(k, s, x, 0, p.y + 2); }
}
// the map's stone, its own pictures made brighter, each face lit by the map's own lights (baked in), and its meshes where it put them
function buildDwarrowdelf(L, TH) {
  const { U, C, lv, ox, oy, oz, SC, cut, th } = L.layout.ut, D = U.D, first = scene.children.length, sky = TH.env, K = U.K, RC = Math.cos(th || 0), RS = Math.sin(th || 0), rot = v => v.set(RC * v.x - RS * v.z, v.y, RS * v.x + RC * v.z);   /* (the halls turned to meet the bridge: their faces' and meshes' directions turned with them) */
  const out_ = (L.layout.ut.TR || []).length, tone = out_ ? [1.35, .72] : [1.2, .82], AMB = out_ ? new THREE.Color(.56, .55, .52) : new THREE.Color(.17, .16, .16);   /* (outdoors bright; down in the mines darker, pools of light from its lamps and deep shadow between) */
  // the lights: those near each point light it, by Unreal's falloff (radius in Unreal units is 25 to each of its LightRadius)
  const LG = new Map(), lights = D.lights.map(([x, y, z, h, s, b, r]) => ({ x, y, z, c: utLightCol(h, s).multiplyScalar(clamp(b / 140, .2, 1.6)), R: Math.max(200, (r || 64) * 25) }));
  for (const l of lights) { const k = Math.floor(l.x / 1024) * 1000 + Math.floor(l.y / 1024); let a = LG.get(k); if (!a) LG.set(k, a = []); a.push(l); }
  const light = (x, y, z, nx, ny, nz, out) => { out.copy(AMB); const gx = Math.floor(x / 1024), gy = Math.floor(y / 1024); for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const a = LG.get((gx + i) * 1000 + gy + j); if (!a) continue; for (const l of a) { const dx = l.x - x, dy = l.y - y, dz = l.z - z, d = Math.hypot(dx, dy, dz); if (d > l.R) continue; const ndl = d > 1 ? Math.max(0, (dx * nx + dy * ny + dz * nz) / d) * .7 + .3 : 1, f = 1 - d / l.R; const kk = out_ ? .3 : .85; out.r += l.c.r * f * f * ndl * kk; out.g += l.c.g * f * f * ndl * kk; out.b += l.c.b * f * f * ndl * kk; } } const cap = out_ ? .95 : 1.2; out.r = Math.min(out.r, cap); out.g = Math.min(out.g, cap); out.b = Math.min(out.b, cap); return out; };
  L.layout.ut.light = light; const col = new THREE.Color();
  for (const [ti, g] of Object.entries(C.out)) {
    const tn = D.tex[ti], img = U.img[tn], n = g.p.length / 3, pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), cl = new Float32Array(n * 3), nr = new Float32Array(n * 3);
    const w = img ? img.naturalWidth : 256, h = img ? img.naturalHeight : 256;
    for (let i = 0; i < n; i += 3) {
      const tri = [0, 1, 2].map(k => { const q = (i + k) * 3, p = lv(g.p[q], g.p[q + 1], g.p[q + 2]); return tw(p[0], p[1], p[2], new V3()); });
      const nx = g.n[i * 3], ny = g.n[i * 3 + 1], nz = g.n[i * 3 + 2], want = rot(new V3(nx, nz, ny)), e1 = tri[1].clone().sub(tri[0]), e2 = tri[2].clone().sub(tri[0]), flip = e1.cross(e2).dot(want) < 0;
      [0, flip ? 2 : 1, flip ? 1 : 2].forEach((k, o) => { const q = i + k, d = i + o; pos.set([tri[k].x, tri[k].y, tri[k].z], d * 3); uv.set([g.t[q * 2] / w, g.t[q * 2 + 1] / h], d * 2); nr.set([want.x, want.y, want.z], d * 3); light(g.p[q * 3], g.p[q * 3 + 1], g.p[q * 3 + 2], nx, ny, nz, col); cl.set([col.r, col.g, col.b], d * 3); });
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('normal', new THREE.BufferAttribute(nr, 3)); geo.setAttribute('color', new THREE.BufferAttribute(cl, 3)); geo.computeBoundingSphere();
    const t = img ? utTex(K, tn, tone) : TX.hdRock, m = ps1(new THREE.MeshLambertMaterial({ map: t, vertexColors: true }));
    const me = new THREE.Mesh(geo, m); me.userData.keep = true; me.receiveShadow = true; scene.add(me);
  }
  // the meshes, each kind drawn at once wherever the map has it, turned and sized as there, lit by the lights round it
  const byMesh = {}; for (const m of D.placed) if ((!cut || !cut(m[1], m[2], m[3])) && !UT_SCIFI.test(m[0])) (byMesh[m[0]] = byMesh[m[0]] || []).push(m);
  const M4 = new THREE.Matrix4(), cx = new V3(), cy = new V3(), cz = new V3(), pp = new V3(), fires = [];
  for (const [nm, list] of Object.entries(byMesh)) {
    const pc = U.pieces[nm]; if (!pc) continue;
    for (const q of pc.parts) {
      const im = new THREE.InstancedMesh(q.geo, utMat(K, q.tex, { tone, rough: .8, bump: 1.2, env: .1 }), list.length);
      list.forEach((m, i) => { const ax = utAxes(m[4], m[5], m[6]), p = lv(m[1], m[2], m[3]); tw(p[0], p[1], p[2], pp);
        // (Unreal's axes in three's frame: its x as x, its z as y, its y as z; and the level's x runs the other way to Unreal's)
        rot(cx.set(ax[0][0], ax[0][2], ax[0][1])).multiplyScalar(m[7]); rot(cy.set(ax[2][0], ax[2][2], ax[2][1])).multiplyScalar(m[9]); rot(cz.set(ax[1][0], ax[1][2], ax[1][1])).multiplyScalar(m[8]);
        M4.makeBasis(cx, cy, cz).setPosition(pp); im.setMatrixAt(i, M4); im.setColorAt(i, light(m[1], m[2], m[3] + 40, 0, 0, 1, col).clone().multiplyScalar(1.1));
        if (/FirePot/i.test(nm) && q === pc.parts[0]) fires.push(pp.clone()); });
      im.frustumCulled = false; im.userData.keep = true; scene.add(im);
    }
  }
  for (const p of fires) { const g = glowSprite(0xffa040, 3.4, .8); g.position.copy(p).add(new V3(0, .9, 0)); scene.add(g); }
  TH.fires = fires;
  // glows at the brighter lights, so the halls shine as the map's do
  lights.forEach((l, i) => { if (i % 4 || (cut && cut(l.x, l.y, l.z))) return; const p = lv(l.x, l.y, l.z), g = glowSprite('#' + l.c.getHexString(), 3, .35); tw(p[0], p[1], p[2], g.position); scene.add(g); });
  // the dwarven gate on to the bridge: two pillars, a lintel with runes of blue fire, the doorway full of light
  { const G = L.layout.utGate || L.layout.utDoor; if (G) { const g = new THREE.Group(); place(g, G[0], G[1], G[2], 0); scene.add(g); const st = surf(TX.hdStone, { sky, color: 0x9a96a2, rough: .55, bump: 3, env: .45, tri: 2.2 }); for (const sx of [-1, 1]) part(GEO_BOX, st, g, sx * 2.4, 3.2, 0, 1.2, 6.4, 1.6); part(GEO_BOX, st, g, 0, 6.9, 0, 6.4, 1.1, 1.8); part(GEO_BOX, new THREE.MeshBasicMaterial({ color: 0x7ad0ff }), g, 0, 6.9, .92, 4, .2, .05); if (L.layout.utGate) { const d = part(new THREE.PlaneGeometry(3.6, 6.2), new THREE.MeshBasicMaterial({ color: 0xbfe8ff, transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false }), g, 0, 3.1, 0); d.userData.keep = true; }   /* (an open doorway where the halls meet the ledge) */ const gl = glowSprite(0x8ad8ff, 9, .7); gl.position.set(0, 3.2, 0); g.add(gl); g.userData.keep = true; } }
  bakeScenery(scene.children.slice(first));
}
function updateMineUT(dt) {
  if (!LV || !LV.layout || !LV.layout.ut || state !== 'play' || P.s > (LV.utZone ?? UTH_S / 2)) return; const TH = THEMES[LV.theme], G = LV.layout.utGate;
  if (!TH.gateTest && LV.layout.utDoor && new URLSearchParams(location.search).get('utgate')) { TH.gateTest = 1; P.s = LV.layout.utDoor[0] - 5; P.x = 0; P.y = .05; P.heading = cam.yaw = 0; }
  if (G && !TH.gateTest && new URLSearchParams(location.search).get('utgate')) { TH.gateTest = 1; LV.layout.plazas.slice(0, -1).forEach(p => p.done = true); P.s = G[0]; P.x = G[1]; P.y = G[2] + .05; }   /* (&utgate=1: straight to the gate, the halls done, for testing) */
  if (G && Math.hypot(P.s - G[0], P.x - G[1]) < 3.2 && Math.abs(P.y - G[2]) < 3) { if (LV.layout.plazas.slice(0, -1).every(p => p.done)) { P.s = -20; P.x = 0; P.y = .05; P.vs = P.vx = P.vy = 0; P.heading = cam.yaw = 0; LV.utSafe = null; banner('THE BRIDGE OF KHAZAD-DÛM: DURIN\'S BANE!', 2.4); return; } else if (!TH.gateSaid) { TH.gateSaid = 1; banner('THE DWARROWDELF: CLEAR THE HALLS FIRST!', 1.8); } } else TH.gateSaid = 0;
  TH.airT = P.ground ? 0 : (TH.airT || 0) + dt;   /* (a fall into a hole the halls don't show a floor for, or to the bottom of the chasm: back to where you last stood) */
  if (P.ground && P.y > LV.utFall) LV.utSafe = [P.s, P.x, P.y]; else if ((P.y < LV.utFall || TH.airT > 2.5) && LV.utSafe) { TH.airT = 0; [P.s, P.x, P.y] = LV.utSafe; P.vy = P.vs = P.vx = 0; banner('THE DWARROWDELF: BACK FROM THE BRINK!', 1.6); }
  for (const p of TH.fires || []) if (Math.random() < dt * 3 && p.distanceTo(tw(P.s, P.x, P.y)) < 40) bfire(p.clone().add(new V3(0, .7, 0)), rand(.5, .9), 1.4);
  if (Math.random() < dt * 10) fx.spawn(...tw(P.s + rand(-12, 12), P.x + rand(-12, 12), P.y + rand(.5, 7)).toArray(), rand(-.15, .15), rand(-.1, .1), rand(-.15, .15), rand(2, 4), .05, .05, [1, .9, .7], [.6, .5, .35], 0, 0);
}
// the Balrog in The Fall: his bones posed by hand each frame (no clip of his lies him out): flat on his back, wings spread wide to each side, arms flung out,
// legs trailing, head up the screen looking at Gandalf; then the whole of him moved so his body's middle lies on the middle of the shaft
const _fq = new THREE.Quaternion(), _fw = new THREE.Quaternion(), _fp = new THREE.Quaternion(), _f1 = new V3(), _f2 = new V3(), _f3 = new V3();
let FALL_HEAD = Number(new URLSearchParams(location.search).get('fhead') || 1.3);
function fallBones(b) {
  const m = b.m, K = m.skin; if (!K || !K.obj || !m.root.visible) return; if (!m.bb) { m.bb = {}; K.obj.traverse(o => { if (o.isBone && !m.bb[o.name]) m.bb[o.name] = o; }); }
  const B = m.bb; if (!B.BAT_CLAV_L || !B.BAT_CLAV_R) return; m.root.updateMatrixWorld(true);
  const R0 = _f3.set(-1, 0, 0), U = new V3(0, 0, 1), C_ = new V3(0, 1, 0), wp = (o, v) => o.getWorldPosition(v);
  const dirOf = (side, a, b_, c) => new V3().addScaledVector(R0, a * side).addScaledVector(U, b_).addScaledVector(C_, c).normalize();
  const aim = (from, to, d) => { const f = B[from], t = typeof to === 'string' ? B[to] : to; if (!f || !t) return; wp(f, _f1); wp(t, _f2).sub(_f1); if (_f2.lengthSq() < 1e-6) return; _f2.normalize(); _fq.setFromUnitVectors(_f2, d); f.getWorldQuaternion(_fw).premultiply(_fq); f.parent.getWorldQuaternion(_fp); f.quaternion.copy(_fp.invert().multiply(_fw)); f.updateMatrixWorld(true); };
  const cL = wp(B.BAT_CLAV_L, new V3()), cR = wp(B.BAT_CLAV_R, new V3()), chest = cL.clone().add(cR).multiplyScalar(.5), sL = Math.sign(cL.clone().sub(chest).dot(R0)) || 1;
  const fl = Math.sin(T * 2.1) * .07;
  for (const [n, side] of [['L', sL], ['R', -sL]]) {
    const W = q => 'BAT_W_' + q + '_' + n;
    aim(W('CLAV'), W('SHLDR'), dirOf(side, 1, .3, -.1)); aim(W('SHLDR'), W('ELBO'), dirOf(side, 1, .62, fl)); aim(W('ELBO'), W('HAND'), dirOf(side, 1, .05, fl));
    // the fingers of the wing fan out from the hand: the first up and out, the last back down towards his hip
    const hand = B[W('HAND')]; if (hand) { const fingers = []; hand.traverse(o => { if (o !== hand && o.isBone && o.parent === hand) fingers.push(o); }); const lead = fingers.filter(o => o.children.some(c => c.isBone)).map(o => { wp(o.children.find(c => c.isBone), _f1); wp(o, _f2); return { o, up: _f1.sub(_f2).dot(U), kid: o.children.find(c => c.isBone) }; }).sort((a, b_) => b_.up - a.up); lead.forEach((f, i) => { const ang = lerp(.85, -1.3, lead.length > 1 ? i / (lead.length - 1) : .5), d = dirOf(side, Math.cos(ang), Math.sin(ang), fl * .5); const f0 = f.o; wp(f0, _f1); wp(f.kid, _f2).sub(_f1); if (_f2.lengthSq() > 1e-6) { _f2.normalize(); _fq.setFromUnitVectors(_f2, d); f0.getWorldQuaternion(_fw).premultiply(_fq); f0.parent.getWorldQuaternion(_fp); f0.quaternion.copy(_fp.invert().multiply(_fw)); f0.updateMatrixWorld(true); } const gk = f.kid.children.find(c => c.isBone); if (gk) { wp(f.kid, _f1); wp(gk, _f2).sub(_f1); if (_f2.lengthSq() > 1e-6) { _f2.normalize(); _fq.setFromUnitVectors(_f2, d); f.kid.getWorldQuaternion(_fw).premultiply(_fq); f.kid.parent.getWorldQuaternion(_fp); f.kid.quaternion.copy(_fp.invert().multiply(_fw)); f.kid.updateMatrixWorld(true); } } }); }
    aim('BAT_CLAV_' + n, 'BAT_SHOULDER_' + n, dirOf(side, 1, .15, 0)); aim('BAT_SHOULDER_' + n, 'BAT_ELBOW_' + n, dirOf(side, 1, .25, .1)); aim('BAT_ELBOW_' + n, 'BAT_HAND_' + n, dirOf(side, .85, .55, .22));
    aim('BAT_HIP_' + n, 'BAT_KNEE_' + n, dirOf(side, .32, -1, .12)); aim('BAT_KNEE_' + n, 'BAT_ANCLE_' + n, dirOf(side, .18, -1, -.1)); aim('BAT_ANCLE_' + n, 'BAT_FOOT_' + n, dirOf(side, .08, -.7, .7));
  }
  aim('BAT_NECK', 'BAT_HEAD', new V3(0, .45, 1).normalize());
  // his middle on the middle of the shaft
  const hipL = B.BAT_HIP_L, hipR = B.BAT_HIP_R; if (hipL && hipR) { const hip = wp(hipL, new V3()).add(wp(hipR, new V3())).multiplyScalar(.5), mid = wp(B.BAT_CLAV_L, new V3()).add(wp(B.BAT_CLAV_R, new V3())).multiplyScalar(.5).add(hip).multiplyScalar(.5), want = tw(b.s, b.x, b.y); m.root.position.add(want.sub(mid)); m.root.updateMatrixWorld(true); }
  // fire along him: at the wings, the shoulders and the hips, not in Gandalf's way
  const pts = [W_('L', 'ELBO'), W_('R', 'ELBO'), W_('L', 'HAND'), W_('R', 'HAND'), 'BAT_HIP_L', 'BAT_HIP_R', 'BAT_CLAV_L', 'BAT_CLAV_R']; for (let k = 0; k < (b.phase > 1 ? 4 : 3); k++) { const o = B[pts[Math.random() * pts.length | 0]]; if (o) bfire(wp(o, new V3()).add(_f1.set(rand(-1.4, 1.4), rand(-.6, .4), rand(-1.4, 1.4))), rand(1.2, 2.3), 2.4); }
  // his face turned up out of the screen to you, not along his body up the screen (FALL_HEAD: how far the head is tipped back)
  if (B.BAT_HEAD) { const h = B.BAT_HEAD; h.getWorldQuaternion(_fw); _fq.setFromAxisAngle(R0, FALL_HEAD); _fw.premultiply(_fq); h.parent.getWorldQuaternion(_fp); h.quaternion.copy(_fp.invert().multiply(_fw)); h.updateMatrixWorld(true); }
}
const W_ = (n, q) => 'BAT_W_' + q + '_' + n;
function buildHelms(L, TH) {
  const Y = L.layout, T_ = L.terrain, first = scene.children.length, at = (s, x) => terrainAt(s, x, true), sky = TH.env;
  const stone = surf(TX.hdStone, { sky, rough: .82, bump: 3.2, wet: .75, env: .5, tri: 3.2 }), stoneDark = surf(TX.hdStone, { sky, color: 0x8a8a90, rough: .85, bump: 3.2, wet: .6, env: .4, tri: 3.2 });
  const wW = (s, x, y) => tw(s, x, y);   // (world position of a point on the level)
  const rotOf = (ns, nx) => Math.atan2(-nx, ns);   // the turn that faces a box's front (+z) along the level's direction (ns, nx)
  // the ground: rock for the Hornburg and the gorge, mud in the coomb, stone under the way, scorched round the arena
  const grd = surf(TX.hdRock, { sky, vc: true, rough: .92, bump: 2.6, wet: .55, env: .35 });
  groundMesh(T_, TX.hdRock, (k, sl, y) => k === 'p' || k === 's' ? [.5, .52, .54] : k === 'a' ? [.32, .27, .24] : k === 'h' ? [.56, .56, .6] : sl > 1.2 ? [.58, .58, .62] : y > 6 ? [.5, .5, .52] : [.42, .4, .3], 7, () => grd);
  wideFloor(TX.hdMud, 0x2a2820, 120, -1.2, 600);
  // flagstones down the way and across the places, wet and shining in the torchlight
  const flagM = surf(TX.hdFlag, { sky, rough: .6, bump: 3.4, wet: 1, env: .8 });
  { const pos = [], uv = [], idx = []; let v = 0, n = 0; const R = Y.path;
    for (let i = 0; i < R.length; i += 4) {
      const [s, x, y, h] = R[i], j = Math.min(R.length - 1, i + 4), q = Math.max(0, i - 4), a = Math.atan2(R[j][1] - R[q][1], R[j][0] - R[q][0]);
      if (i) v += Math.hypot(s - R[i - 4][0], x - R[i - 4][1]);
      for (const side of [-1, 1]) { const p = tw(s - Math.sin(a) * side * h, x + Math.cos(a) * side * h, y + .1); pos.push(p.x, p.y, p.z); uv.push((side + 1) / 2 * h * 2 / 4, v / 4); }
      if (n) { const k = n * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); } n++;
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    if (geo.attributes.normal.getY(0) < 0) { idx.reverse(); geo.setIndex(idx); geo.computeVertexNormals(); }
    const m = new THREE.Mesh(geo, flagM); m.receiveShadow = true; m.userData.keep = true; scene.add(m);
  }
  for (const p of Y.plazas) {
    const r = p.boss ? p.r + 1.5 : p.r + .3, geo = new THREE.CircleGeometry(r, 48), uvs = geo.attributes.uv; for (let i = 0; i < uvs.count; i++) uvs.setXY(i, uvs.getX(i) * r / (p.boss ? 6 : 2), uvs.getY(i) * r / (p.boss ? 6 : 2));
    const m = new THREE.Mesh(geo, p.boss ? surf(TX.hdScorch, { sky, rough: .8, bump: 3, color: 0x7a7070, glow: .18, crust: .06, wet: .5 }) : flagM); m.rotation.x = -Math.PI / 2; tw(p.s, p.x, p.y + .06, m.position); m.receiveShadow = true; m.userData.keep = true; scene.add(m);
  }
  // the walls: each a stone box from the rock below up past the walk, battlements on top
  const boxes = [], merlons = [];
  for (const [s, x, y, ns, nx, hh] of Y.walls) {
    const lo = Math.min(at(s + ns * 1.2, x + nx * 1.2), at(s, x), y) - 1.5, hi = y + hh, p = wW(s, x, (lo + hi) / 2);
    boxes.push([p.x, p.y, p.z, .62, hi - lo, hh > 2 ? 1.6 : .9, rotOf(ns, nx)]);
  }
  for (let k = 0; k < Y.walls.length; k += 3) { const [s, x, y, ns, nx, hh] = Y.walls[k], p = wW(s, x, y + hh + .45); merlons.push([p.x, p.y, p.z, .75, .9, hh > 2 ? 1.7 : .95, rotOf(ns, nx)]); }
  stoneBox(boxes, stone); stoneBox(merlons, stone);
  for (let k = 6; k < Y.walls.length; k += 20) { const [s, x, y, ns, nx] = Y.walls[k]; addTorch(s - ns * .5, x - nx * .5, y + 1.6); }
  // the Great Hall at the back of the top court: a stone front with three tall arches, and three smaller above
  const H = Y.plazas[0], hall = [], dark = [], hs0 = H.s - H.r - 3.2;
  { const p = wW(hs0, H.x, H.y + 7), w = 26; hall.push([p.x, p.y, p.z, w, 14, 6, 0]); const r = wW(hs0 - .5, H.x, H.y + 14.6); hall.push([r.x, r.y, r.z, w + 1, 1.2, 7, 0]);
    for (const dx of [-8, 0, 8]) { const d = wW(hs0 + 3.02, H.x + dx, H.y + 3.4), d2 = wW(hs0 + 3.02, H.x + dx, H.y + 10.4); dark.push([d.x, d.y, d.z, 4.2, 6.8, .2, 0], [d2.x, d2.y, d2.z, 2.4, 3, .2, 0]);
      for (const sx of [-1, 1]) { const c = wW(hs0 + 3.4, H.x + dx + sx * 2.5, H.y + 3.6); hall.push([c.x, c.y, c.z, .9, 7.2, .9, 0]); } }
    for (let k = 0; k < 4; k++) { const st = wW(hs0 + 4 + k * .7, H.x, H.y + .2 + (3 - k) * .3); hall.push([st.x, st.y, st.z, 22, .3 + (3 - k) * .6, .8, 0]); }   // the steps up to it
    for (let x = -12.5; x <= 12.5; x += 1.8) { const m = wW(hs0 + 2.6, H.x + x, H.y + 15.6); hall.push([m.x, m.y, m.z, .9, 1, .9, 0]); }
  }
  stoneBox(hall, stoneDark); instanced(GEO_BOX, lam(0x080a0e), dark);
  for (const dx of [-8, 0, 8]) addTorch(hs0 + 3.6, H.x + dx + 2.9, H.y + 4.5);
  // the tower of the Hornburg beside it, tall and slender, with a square top
  { const ts = H.s - 4, tx = H.x - 18, g0 = at(ts, tx) - 2, t = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 6, 50 - g0, 28), stoneDark); tw(ts, tx, (g0 + 50) / 2, t.position); t.userData.cast = true; scene.add(t);
    const top = []; const p = wW(ts, tx, 54); top.push([p.x, p.y, p.z, 8, 8, 8, 0]); for (let a = 0; a < TAU; a += TAU / 20) { const q = wW(ts + Math.cos(a) * 5.4, tx + Math.sin(a) * 5.4, 50.5); top.push([q.x, q.y, q.z, 1.1, 1.2, 1, -a]); }
    for (const [ds, dx] of [[-3.6, -3.6], [-3.6, 0], [-3.6, 3.6], [0, -3.6], [0, 3.6], [3.6, -3.6], [3.6, 0], [3.6, 3.6]]) { const q = wW(ts + ds, tx + dx, 58.6); top.push([q.x, q.y, q.z, 1, 1.2, 1, 0]); }
    stoneBox(top, stoneDark); const sl = new THREE.Mesh(GEO_BOX, lam(0xffb050, { emissive: 0xc06010 })); const sp = wW(ts + 4.02, tx, 55); sl.position.copy(sp); sl.scale.set(1, 2, .1); scene.add(sl);   // a lit window
    const gl = glowSprite(0xffa040, 4, .5); gl.position.copy(sp); scene.add(gl);
  }
  // the gatehouse where the way leaves the Hornburg: two towers, the arch over the gateway, the gate broken in
  { const gi = Y.nodeAt[8], [s, x, y, h] = Y.path[gi], a = Math.atan2(Y.path[gi + 6][1] - Y.path[gi - 6][1], Y.path[gi + 6][0] - Y.path[gi - 6][0]), ns = -Math.sin(a), nx = Math.cos(a), gt = [];
    for (const side of [-1, 1]) { const ps = s + ns * side * (h + 2.8), px = x + nx * side * (h + 2.8); if (PROPS.rbcasttowr) propOne('rbcasttowr', ps, px, Math.min(at(ps, px), y) - .4, a + Math.PI / 2, 6.5); else { const lo = Math.min(at(ps, px), y) - 1, p = wW(ps, px, (lo + y + 12) / 2); gt.push([p.x, p.y, p.z, 5, y + 12 - lo, 5, -a]); } }
    const p = wW(s, x, y + 8.5); gt.push([p.x, p.y, p.z, h * 2 + 5, 3.5, 4, -a]); stoneBox(gt, stoneDark);
    const wood = surf(TX.wood, { sky, color: 0x5a4030, rough: .7, bump: 2, wet: .5 }), d = new THREE.Group(); place(d, s - Math.cos(a) * 1, x - Math.sin(a) * 1 - nx * (h - 1), y, a - .9); scene.add(d); part(GEO_BOX, wood, d, 2, 3, 0, 4.2, 6, .4);
    const d2 = new THREE.Group(); place(d2, s - Math.cos(a) * 1.5, x + nx * (h - 1), y + .2, a + 1.3); scene.add(d2); part(GEO_BOX, wood, d2, -2, 1.2, 0, 4.2, 6, .4).rotation.z = 1.35;
  }
  if (PROPS.rbcastkeep) propOne('rbcastkeep', H.s + 2, H.x + 18, at(H.s + 2, H.x + 18) - .2, Math.PI, 14);   // (a hall of Rohan's beside the court)
  // the Deeping Wall, running out across the coomb from the Hornburg, with the culvert where the stream runs under it
  const DS = Y.deepS, cv = Y.arena.breach, dw = [], SEGS = [[-94, 24], [-70, 24], [cv[1], 24], [-22, 24], [-3, 14], [10, 12]];
  if (PROPS.nbhddeepingw) for (const [cx, len] of SEGS) propOne(PROPS.nbhddeepingwdrn && cx === cv[1] ? 'nbhddeepingwdrn' : 'nbhddeepingw', DS, cx, Math.min(at(DS, cx - len / 2), at(DS, cx + len / 2), at(DS, cx)) - .6, Math.PI / 2, len * 1.02);
  else {
    for (const [cx, len] of SEGS) { const lo = at(DS, cx) - 2, top = 13, p = wW(DS, cx, (lo + top) / 2); dw.push([p.x, p.y, p.z, len, top - lo, 7, 0]); for (const ss_ of [DS - 3.2, DS + 3.2]) for (let q = -len / 2 + .8; q < len / 2; q += 1.8) { const pm = wW(ss_, cx + q, top + .55); dw.push([pm.x, pm.y, pm.z, .9, 1.1, .7, 0]); } }
    stoneBox(dw, stone); const c = wW(DS + 3.55, cv[1], 1.6); const hole = new THREE.Mesh(GEO_BOX, lam(0x0a0604)); hole.position.copy(c); hole.scale.set(4, 3.2, .2); scene.add(hole);   // the culvert's mouth
  }
  for (let i = 0; i < 4; i++) { const gl = glowSprite(0xff5a14, rand(5, 8), .55); tw(DS + 4 + rand(0, 2), cv[1] + rand(-2, 2), rand(.8, 2.5), gl.position); gl.userData.keep = true; scene.add(gl); }   // fire in the culvert
  TH.breach = [DS + 4, cv[1]];
  // ladders up the walls, where the enemy comes over
  const lad = PROPS.eb_ladder ? null : ps1(new THREE.MeshLambertMaterial({ color: 0x4a3420 }));
  for (const p of Y.plazas) if (!p.boss && p.ladders) for (const a of p.ladders) {
    const s = p.s + Math.cos(a) * (p.r + 1.4), x = p.x + Math.sin(a) * (p.r + 1.4), lo = at(s, x), hgt = p.y + p.wallH + .2 - lo;
    if (hgt < 2) continue;
    if (PROPS.eb_ladder) { const pr = propOne('eb_ladder', s, x, lo, a + Math.PI / 2, hgt, 'h'); if (pr) pr.g.rotation.z = .25; continue; }
    const g = new THREE.Group(); place(g, s, x, lo, a); scene.add(g); g.rotation.x = -.22;
    for (const sx of [-.4, .4]) part(GEO_BOX, lad, g, sx, hgt / 2, 0, .1, hgt + .6, .1);
    for (let y = .4; y < hgt; y += .55) part(GEO_BOX, lad, g, 0, y, 0, .8, .07, .07);
  }
  // the White Mountains round the coomb, black against the storm
  for (let i = 0; i < 18; i++) { const a = rand(-Math.PI, Math.PI), r = rand(200, 420), h = rand(90, 200), m = gradCone(rand(60, 110), h, 6, 0x6a7080, 0x14161c); tw(Math.cos(a) * r, Math.sin(a) * r, h / 2 - 20, m.position); scene.add(m); }
  // Saruman's army, filling the coomb in front of the walls: ranks of dark helmets and pikes, a torch to every few
  const bodies = [], heads = [], pikes = [], torches = [];
  for (let i = 0, n = 0; i < 9000 && n < 1500; i++) {
    const s = rand(-38, 92), x = rand(-90, 64), y = at(s, x);
    if (y > 2.5 || (s < -28 && x > -16) || nearOf(Y.path, s, x, 11) || Math.hypot(s - Y.arena.s, x - Y.arena.x) < Y.arena.r + 6) continue;
    n++; const p = wW(s, x, y), h = rand(-.4, .4);
    bodies.push([p.x, p.y + .75, p.z, .55, 1.4, .36, h]); heads.push([p.x, p.y + 1.62, p.z, .19, .2, .19, h]);
    if (n % 2) pikes.push([p.x + rand(-.3, .3), p.y + 1.9, p.z + rand(-.3, .3), .035, 3.4, .035, 0]);
    if (n % 9 === 0) torches.push(wW(s, x, y + 2.3));
  }
  const armyM = lam(0x121216), helmM = lam(0x2a2a30, { emissive: 0x050508 });
  { const imB = instanced(GEO_BOX, armyM, bodies), imH = instanced(GEO.sph, helmM, heads), imP = instanced(GEO.cyl, armyM, pikes); imB.userData.noCast = imH.userData.noCast = imP.userData.noCast = true; armyModels(bodies, imB, imH, imP, b => Math.hypot(b[0] - tw(0, 0, 0).x, b[2] - tw(0, 0, 0).z)); }
  for (const p of torches) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.fire, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); sp.position.copy(p); sp.scale.set(.6, 1, 1); scene.add(sp); torchSprites.push(sp); const gl = glowSprite(0xff7a2a, 2.6, .35); gl.position.copy(p); scene.add(gl); }
  helmsRain(TH);
  bakeScenery(scene.children.slice(first));
}
// rain, falling round wherever the camera is (made with the storm's scenery, or when the Deeping Wall first wants it: by day Helm's Deep has none)
function helmsRain(TH) {
  const n = 2600, pos = new Float32Array(n * 6), geo = new THREE.BufferGeometry();
  for (let i = 0; i < n; i++) { const x = rand(-30, 30), y = rand(-4, 26), z = rand(-30, 30); pos.set([x, y, z, x - .15, y - .9, z + .05], i * 6); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const rain = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xa8bcd8, transparent: true, opacity: .32, depthWrite: false }));
  rain.frustumCulled = false; rain.visible = false; rain.userData.keep = true; scene.add(rain); TH.rain = rain;
}
function nearOf(path, s, x, r) { for (let i = 0; i < path.length; i += 8) if (Math.hypot(s - path[i][0], x - path[i][1]) < r) return true; return false; }
// each frame at Helm's Deep: the rain, fire flickering in the breach
function updateHelms(dt) {
  const H = THEMES.helms, on = !!(LV && (LV.theme === 'helms' || LV.deeping)) && state !== 'map' && state !== 'title';
  if (FIRE) FIRE.update(dt);
  if (on && !H.rain) { helmsRain(H); scene.remove(H.rain); }   // (as it always was at the Deeping Wall: the rain made with the storm's scenery was away with it, so none fell there)
  if (H.rain) H.rain.visible = on; if (!on) return;
  const pos = H.rain.geometry.attributes.position, a = pos.array;
  for (let i = 0; i < a.length; i += 6) { a[i + 1] -= 30 * dt; a[i] -= 5 * dt; a[i + 4] -= 30 * dt; a[i + 3] -= 5 * dt; if (a[i + 1] < -4) { const x = rand(-30, 30), z = rand(-30, 30), y = 26; a.set([x, y, z, x - .15, y - .9, z + .05], i); } }
  pos.needsUpdate = true; H.rain.position.copy(camera.position);
  const br = H.breach; if (br && Math.random() < dt * 22) bfire(tw(br[0] + rand(-1, 2), br[1] + rand(-2.4, 2.4), rand(0, 2.2)), rand(1.2, 2.4), 2.2);   // (fire in the culvert)
}
THEMES.helms = natTheme({
  wallTex: TX.hdStone, floorTex: TX.hdFlag, tint: [.8, .82, .86], door: 0x6a6a7a,
  env: { sky: [0x020308, 0x0a1018, 0x1a2230, 0x3a2a20], fog: [35, 240], fogC: 0x0c1118, amb: [0x4a5870, .75], hemi: [0x8a9ab8, 0x1a1410, .55], sun: [0xa8b8e8, .55], east: [0xff8a40, .3], bolts: true, cloud: 0x3a4250, bloom: 1, sunDir: [40, 90, 60] },
  orc: MT_ORC,
  scenery(L) { buildHelms(L, this); },
});

