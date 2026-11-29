'use strict';
// =====================================================================
//  MIRKWOOD: a forest bowl under giant trees, old walkways high in their branches, webs everywhere and spiders hunting.
//  On your own computer levels/mirkwood.json (Prep-Tokara.ps1, from Unreal Tournament 2004's DM-TokaraForest) gives it
//  Tokara's ground, its giant trees, branches, rocks and catwalks (built again here in bark and old wood), its lanterns,
//  pods, jump pads and paths; Battle for Middle-earth's Mirkwood trees, webs and egg sacs dress it from models/props.
//  Without the file it grows a forest bowl of its own.
// =====================================================================
const MIRK_SC = 1 / 80;   // Unreal units to metres
const MIRK_DECK = /^(Catwalk|WidePlatform|Arena1FloorQtr)/;
async function loadMirkwood() {
  { const L0 = LEVELS.find(L => L.loc === 'mirk'); if (new URLSearchParams(location.search).get('layout') !== 'tokara') { Object.assign(L0, primevalLayout()); L0.content = function () { primevalContent(this); }; return; } }   // (?layout=tokara: the old forest)
  const L = LEVELS.find(L => L.loc === 'mirk'); let D = null;
  if (LOCAL_ASSETS && new URLSearchParams(location.search).get('layout') !== 'classic') { const r = await fetch('levels/mirkwood.json').catch(() => null); if (r && r.ok) try { D = await r.json(); } catch (e) { } }
  try { applyMirkwood(L, D || mirkSynth()); if (D) console.log('Valinor: Mirkwood grows on Tokara Forest (levels/mirkwood.json)'); }
  catch (e) { console.warn('Valinor: Mirkwood could not be built from levels/mirkwood.json:', e.message); applyMirkwood(L, mirkSynth()); }
}
// a forest bowl of its own, in the same form as Tokara's (Unreal units): low in the middle, a high rim, giant trees round it
function mirkSynth() {
  const N = 128, hs = new Array(N * N), rnd = (() => { let s = 11; return () => (s = s * 16807 % 2147483647) / 2147483647; })();
  const bumps = Array.from({ length: 16 }, () => [rnd() * N, rnd() * N, 5 + rnd() * 9, (rnd() - .5) * 600]);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const d = Math.hypot(i - 64, j - 64) / 40, t = clamp((d - .55) / .45, 0, 1); let z = -4200 + 2400 * t * t * (3 - 2 * t);
    for (const [bx, by, br, bh] of bumps) z += bh * Math.exp(-((i - bx) ** 2 + (j - by) ** 2) / (br * br));
    hs[j * N + i] = d > 1.25 ? -5644 : Math.round(z);
  }
  const at = (i, j) => [(i - 64) * 192, (j - 64) * 192, hs[Math.round(j) * N + Math.round(i)]];
  const meshes = [], paths = [];
  for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + .3, r = 14 + (k % 3) * 6, [x, y, z] = at(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); meshes.push(['StaticMesh1', x, y, z - 150, k * 7000, 1]); }
  for (let k = 0; k < 70; k++) { const a = rnd() * TAU, r = rnd() * 30, p = at(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); paths.push([p[0], p[1], p[2] + 40]); }
  const st = at(64, 40);
  return { w: N, h: N, hs, origin: [0, 0], scale: [192, 192], meshes, lights: [], pickups: [], starts: [[st[0], st[1], st[2] + 40]], jumppads: [], paths, shapes: {} };
}
function applyMirkwood(L, D) {
  const SC = MIRK_SC, [ox, oy] = D.origin, stp = D.scale[0], N = D.w, mid = N / 2, k2 = stp * SC;
  // the ground: Unreal hides the low ground round the bowl, so it's raised to the height of the rim, a forest beyond it
  let lo = Infinity, hi = -Infinity; for (const v of D.hs) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
  const out = D.hs.map(v => v < lo + 40), raw = D.hs.map(v => v < lo + 40 ? hi + 120 : v); let base = Infinity; for (const v of raw) base = Math.min(base, v);
  const uu = (i, j) => raw[clamp(j, 0, N - 1) * N + clamp(i, 0, N - 1)];
  const bil = (fi, fj) => { fi = clamp(fi, 0, N - 1.001); fj = clamp(fj, 0, N - 1.001); const i = fi | 0, j = fj | 0, u = fi - i, v = fj - j; return (uu(i, j) * (1 - u) + uu(i + 1, j) * u) * (1 - v) + (uu(i, j + 1) * (1 - u) + uu(i + 1, j + 1) * u) * v; };
  const Wm = Math.floor((N - 1) * k2), CX = Math.floor(mid * k2), CY = Math.floor((N - 1 - mid) * k2);
  const hs = new Float32Array(Wm * Wm), g = new Array(Wm * Wm);
  for (let r = 0; r < Wm; r++) for (let c = 0; c < Wm; c++) {
    const s = CY - r, x = CX - c, fi = mid - x / k2, fj = mid + s / k2;
    hs[r * Wm + c] = (bil(fi, fj) - base) * SC; g[r * Wm + c] = out[clamp(Math.round(fj), 0, N - 1) * N + clamp(Math.round(fi), 0, N - 1)] ? 't' : 'g';
  }
  const T_ = { w: Wm, h: Wm, hs, cx: CX, cy: CY, sea: -999, g };
  L.terrain = T_; L.field = [CY - Wm + 3, CY - 2, CX - Wm + 3, CX - 2];
  TERR = T_; const at = (s, x) => terrainAt(s, x, true);
  // Unreal's x, y (across) and z (up) to the level's s, x and height; and a placed mesh's own corner to the level
  const toLvl = (X, Yy, Z) => [(Yy - oy) * SC, -(X - ox) * SC, (Z - base) * SC];
  const inst = (m, vx, vy, vz) => { const a = m[4] / 65536 * TAU, ca = Math.cos(a), sa = Math.sin(a), d = m[5]; return toLvl(m[1] + (vx * ca - vy * sa) * d, m[2] + (vx * sa + vy * ca) * d, m[3] + vz * d); };
  const Y = L.layout = { blocks: [], trunks: [], lanterns: [], glows: [], pods: [], obelisks: [], springs: [], D, inst, toLvl };
  // the walkways: every face of a catwalk, ramp or the arena floor that's turned up, laid into a grid of metre squares
  const s0 = CY - Wm + 1, x0 = CX - Wm + 1, DK = newDeck(s0, x0, Wm, Wm), top = DK.top;
  for (const m of D.meshes) {
    const sh = D.shapes[m[0]]; if (!sh || !MIRK_DECK.test(m[0])) continue;
    const v = sh.v;
    for (let t = 0; t < sh.k.length; t++) if (sh.k[t] === 2) deckTri(DK, inst(m, v[t * 9], v[t * 9 + 1], v[t * 9 + 2]), inst(m, v[t * 9 + 3], v[t * 9 + 4], v[t * 9 + 5]), inst(m, v[t * 9 + 6], v[t * 9 + 7], v[t * 9 + 8]));
  }
  // down at the ground, the ground will do
  for (let k = 0; k < top.length; k++) { const g = hs[(CY - (s0 + (k / Wm | 0))) * Wm + (CX - (x0 + k % Wm))] + .3; top[k] = NO_DECK; for (let q = 0; q < DECK_L; q++) { const v = DK.lay[k * DECK_L + q]; if (v < g) DK.lay[k * DECK_L + q] = NO_DECK; else if (v > top[k]) top[k] = v; } }
  L.deck = DK;
  if (new URLSearchParams(location.search).get('deck')) { let n = 0, lo2 = 1e9, hi2 = -1e9, ex = []; for (let k = 0; k < top.length; k++) if (top[k] > NO_DECK) { n++; lo2 = Math.min(lo2, top[k]); hi2 = Math.max(hi2, top[k]); if (n % 400 === 1) ex.push([s0 + (k / Wm | 0), x0 + k % Wm, top[k].toFixed(1), (top[k] - hs[(CY - (s0 + (k / Wm | 0))) * Wm + (CX - (x0 + k % Wm))]).toFixed(1)].join(',')); } for (const STEPT of [.95]) { const W_ = DK.w, NL = DECK_L, lay = DK.lay, comp = new Int32Array(lay.length).fill(-1), sizes = [], reach = []; for (let n0 = 0; n0 < lay.length; n0++) { if (lay[n0] <= NO_DECK || comp[n0] >= 0) continue; const id = sizes.length, st = [n0]; comp[n0] = id; let n2 = 0, low = 1e9; while (st.length) { const nn = st.pop(), k = nn / NL | 0, y = lay[nn]; n2++; const i = k % W_, j = k / W_ | 0; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= W_ || jj >= W_) continue; const kk = jj * W_ + ii; let any = false; for (let q = 0; q < NL; q++) { const m = kk * NL + q; if (lay[m] > NO_DECK && Math.abs(lay[m] - y) < STEPT) { any = true; if (comp[m] < 0) { comp[m] = id; st.push(m); } } } if (!any) low = Math.min(low, y - hs[(CY - (s0 + jj)) * Wm + (CX - (x0 + ii))]); } } sizes.push(n2); reach.push(low); } const ord = sizes.map((n, i) => i).sort((a, b) => sizes[b] - sizes[a]); console.log('step ' + STEPT + ' walkway pieces: ' + sizes.length + '; biggest (squares / step up from the ground at its lowest edge): ' + ord.slice(0, 10).map(i => sizes[i] + '/' + reach[i].toFixed(1)).join(' ')); }
    console.log(`walkway: ${n} squares, ${lo2.toFixed(1)}..${hi2.toFixed(1)} up; e.g. (s,x,y,above ground) ${ex.join(' ')}`); }   // &deck=1
  const deckAtL = (s, x) => { const i = Math.round(x - x0), j = Math.round(s - s0); return i < 0 || j < 0 || i >= Wm || j >= Wm ? NO_DECK : top[j * Wm + i]; };
  // the giant trees (collision round each trunk), Tokara's lanterns, pods, statues and lights
  const trunkR = (() => { const sh = D.shapes.StaticMesh1; if (!sh) return 2.6 / SC; let n = 0, r = 0; for (let i = 0; i < sh.v.length; i += 3) if (sh.v[i + 2] > -100 && sh.v[i + 2] < 500) { r += Math.hypot(sh.v[i], sh.v[i + 1]); n++; } return n ? r / n : 2.6 / SC; })();
  for (const m of D.meshes) {
    const p = inst(m, 0, 0, 0);
    if (m[0] === 'StaticMesh1') { const r = trunkR * m[5] * SC * .45; Y.trunks.push({ m, s: p[0], x: p[1], y: p[2], r }); Y.blocks.push([p[0] - r, p[0] + r, p[1] - r, p[1] + r, p[2] + 90, 'wall', p[2] - 20]); }
    else if (m[0] === 'HanginLight2') Y.lanterns.push({ s: p[0], x: p[1], y: p[2], top: inst(m, 0, 0, 990)[2] });
    else if (m[0] === 'BioPod01LowAR') Y.pods.push({ s: p[0], x: p[1], y: inst(m, 0, 0, 15)[2], size: 145 * m[5] * SC });
    else if (m[0] === 'Obelisk1') Y.obelisks.push({ s: p[0], x: p[1], y: p[2], h: m[4] / 65536 * TAU, size: 157 * m[5] * SC });
  }
  D.lights.forEach((l, i) => { if (i % 3) return; const [s, x, y] = toLvl(l[0], l[1], l[2]); Y.glows.push({ s, x, y, r: clamp(l[5] * .12, 1.2, 5), col: i % 2 ? 0x8aff9a : 0x9ac8ff }); });
  // where you come in: a player start on the ground if there is one
  const starts = D.starts.map(p => toLvl(...p)), ground = starts.filter(p => p[2] - at(p[0], p[1]) < 2.5);
  const st = ground[0] || starts[0] || [0, 0, 0]; L.start = [st[0], st[1]];
  // the web springs, where Tokara has its jump pads: each throws you up to the highest walkway near it
  for (const jp of D.jumppads) {
    const [s, x, py] = toLvl(...jp), dk0 = deckAtL(s, x), y = dk0 > NO_DECK && dk0 <= py + 1 ? dk0 : at(s, x); let best = null;   // on what's really under it (some pads stand on things not built here)
    for (let ds = -16; ds <= 16; ds += 1) for (let dx = -16; dx <= 16; dx += 1) { const r = Math.hypot(ds, dx); if (r > 16 || r < 2) continue; const dk = deckAtL(s + ds, x + dx); if (dk > y + 4 && (!best || (dk - y) + r * .6 < (best.y - y) + best.r * .6)) best = { s: s + ds, x: x + dx, y: dk, r }; }
    Y.springs.push({ s, x, y, to: best, cd: 0 });
  }
  L.springs = Y.springs;
  // the spiders: spread out over Tokara's bot paths (up on the walkways too), well away from where you come in
  const cand = D.paths.map(p => toLvl(...p)).filter(p => Math.hypot(p[0] - L.start[0], p[1] - L.start[1]) > 16 && !Y.trunks.some(t => Math.hypot(p[0] - t.s, p[1] - t.x) < t.r + 1.5));
  const naz = []; while (naz.length < 12 && cand.length) { let best = 0, bd = -1; cand.forEach((c, i) => { const d = Math.min(...naz.map(n => Math.hypot(c[0] - n[0], c[1] - n[1])), 999); if (d > bd) { bd = d; best = i; } }); const c = cand.splice(best, 1)[0]; naz.push([c[0], c[1], c[2] - .5]); }
  L.nazgul = naz;
  // pickups: health becomes crates of apples, weapons crates of plenty, the rest apples
  const pickups = D.pickups.map(p => [p[0], ...toLvl(p[1], p[2], p[3])]);
  const deckSpots = []; for (let j = 0; j < Wm; j += 6) for (let i = 0; i < Wm; i += 6) { const k = j * Wm + i; if (top[k] > NO_DECK) deckSpots.push([s0 + j, x0 + i, top[k]]); }
  TERR = null;
  L.content = function () {
    for (const [cls, s, x, y] of pickups) {
      if (/Health|Keg/.test(cls)) addCrate('b', s, x, 0, y + 1); else if (/WeaponBase|Charger/.test(cls)) addCrate('q', s, x, 0, y + 1);
      else addApple(s, x, groundBelow(s, x, y + 1) + .8);
    }
    for (let i = 0; i < deckSpots.length && apples.length < 200; i += 2) addApple(deckSpots[i][0], deckSpots[i][1], deckSpots[i][2] + .9);
    if (pickups.length < 4) for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, s = L.start[0] + Math.cos(a) * 24, x = L.start[1] + Math.sin(a) * 24; addCrate(k % 3 ? 'b' : 'q', s, x, 0, 80); }
  };
}
// the web springs: step on one and it flings you up to the walkway above
function updateSprings(dt) {
  if (!LV || !LV.springs || state !== 'play') return;
  for (const sp of LV.springs) {
    sp.cd -= dt; if (sp.cd > 0 || !P.ground || Math.hypot(P.s - sp.s, P.x - sp.x) > 1.3 || Math.abs(P.y - sp.y) > 1) continue;
    const to = sp.to || { s: sp.s, x: sp.x, y: sp.y + 7 }, up = to.y - P.y + 2.2, vy = Math.sqrt(2 * GRAV * Math.max(1, up)), tf = (vy + Math.sqrt(2 * GRAV * 2.2)) / GRAV;
    P.vy = vy; P.vs = (to.s - P.s) / tf; P.vx = (to.x - P.x) / tf; P.launchT = tf; P.ground = false; P.coyote = 0; P.dbl = false; sp.cd = 1;
    S.bounce(); dustAt(P.s, P.x, P.y, 6); sparks(tw(sp.s, sp.x, sp.y + .3), 16, 4, [.8, 1, .8], [.5, .9, .6]);
  }
}
function buildMirkwood(L, TH) {
  const Y = L.layout, T_ = L.terrain, D = Y.D, first = scene.children.length, [S0, S1, X0, X1] = L.field, at = (s, x) => terrainAt(s, x, true);
  // the forest floor, dark and mossy, rock on the steep sides of the bowl, darker still in the forest beyond the rim
  groundMesh(T_, TX.moss, (k, sl) => sl > 1.4 ? [.34, .34, .3] : k === 't' ? [.2, .24, .16] : [.32, .38, .24], 2);
  wideFloor(TX.dark, 0x141a10, 90, -8);
  // Tokara's giant trees, branches, rocks and catwalks, built again: bark, stone, and old planks (lighter where they're walked on)
  const barkT = TX.bark, wood = { pos: [], uv: [], col: [] }, bark = { pos: [], uv: [], col: [] }, rock = { pos: [], uv: [], col: [] };
  for (const m of D.meshes) {
    const sh = D.shapes[m[0]]; if (!sh) continue;
    const deck = MIRK_DECK.test(m[0]), v = sh.v, tone = .85 + ((m[1] * 7 + m[2]) & 7) * .03;
    for (let t = 0; t < sh.k.length; t++) {
      const k = sh.k[t], dst = k === 0 ? bark : k === 1 ? rock : wood, c = [];
      for (const q of [0, 2, 1]) { const L_ = Y.inst(m, v[t * 9 + q * 3], v[t * 9 + q * 3 + 1], v[t * 9 + q * 3 + 2]); c.push(L_); }   // (Unreal turns the other way round)
      const e1 = [c[1][0] - c[0][0], c[1][1] - c[0][1], c[1][2] - c[0][2]], e2 = [c[2][0] - c[0][0], c[2][1] - c[0][1], c[2][2] - c[0][2]], nz = Math.abs(e1[0] * e2[1] - e1[1] * e2[0]) / (Math.hypot(e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]) || 1);
      const flat = nz > .6, shade = (k === 2 ? (flat && deck ? 1.15 : .6) : 1) * tone;
      for (const [s, x, y] of c) {
        const p = tw(s, x, y, _a); dst.pos.push(p.x, p.y, p.z);
        dst.uv.push(...(flat ? [x * .35, s * .35] : [(s + x) * .25, y * .25]));
        dst.col.push(shade, shade, shade);
      }
    }
  }
  const mkGeo = b => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.col, 3)); g.computeVertexNormals(); return g; };
  const plankT = TX.planks.clone(); plankT.needsUpdate = true; plankT.wrapS = plankT.wrapT = THREE.RepeatWrapping;
  if (bark.pos.length) { const m = new THREE.Mesh(mkGeo(bark), ps1(new THREE.MeshLambertMaterial({ map: barkT, color: 0x6a6056, vertexColors: true, side: THREE.DoubleSide }))); m.userData.cast = true; m.userData.keep = true; scene.add(m); }
  if (wood.pos.length) { const m = new THREE.Mesh(mkGeo(wood), ps1(new THREE.MeshLambertMaterial({ map: plankT, color: 0x7a5e40, vertexColors: true, side: THREE.DoubleSide }))); m.userData.cast = true; m.userData.keep = true; scene.add(m); }
  if (rock.pos.length) { const rt = TX.rock.clone(); rt.needsUpdate = true; rt.wrapS = rt.wrapT = THREE.RepeatWrapping; const m = new THREE.Mesh(mkGeo(rock), ps1(new THREE.MeshLambertMaterial({ map: rt, color: 0x5a6050, vertexColors: true, side: THREE.DoubleSide }))); m.userData.keep = true; scene.add(m); }
  // giant trees with no shape to build from: great tapering trunks with roots and bare branches
  const barkM = ps1(new THREE.MeshLambertMaterial({ map: barkT, color: 0x6a6056 }));
  for (const t of Y.trunks) {
    if (D.shapes.StaticMesh1) continue;
    const p = tw(t.s, t.x, t.y), r = t.r / .7;
    part(new THREE.CylinderGeometry(r * .5, r, 46, 10), barkM, scene, p.x, p.y + 23, p.z);
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + t.s, rt = part(new THREE.CylinderGeometry(.3, r * .45, 7, 6), barkM, scene, p.x + Math.cos(a) * r * 1.2, p.y + 1.2, p.z + Math.sin(a) * r * 1.2); rt.rotation.set(Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1); }
    for (let k = 0; k < 5; k++) { const a = k * 2.4 + t.x, h = 18 + k * 5, b = part(new THREE.CylinderGeometry(.25, r * .3, 14, 6), barkM, scene, p.x + Math.cos(a) * 6, p.y + h + 3, p.z + Math.sin(a) * 6); b.rotation.set(Math.sin(a) * 1, 0, -Math.cos(a) * 1); }
  }
  // Morgul lanterns hanging on chains from the branches, a cold green light in each
  const iron = lam(0x2a2a26), chainM = lam(0x3a3a34);
  for (const l of Y.lanterns) {
    const p = tw(l.s, l.x, l.y), len = Math.max(.5, l.top - l.y);
    part(GEO.cyl, chainM, scene, p.x, p.y + len / 2, p.z, .03, len, .03); part(GEO_BOX, iron, scene, p.x, p.y, p.z, .35, .5, .35);
    const g = glowSprite(0x8aff9a, 3.2, .85); g.position.copy(p); scene.add(g); L.torches.push({ s: l.s, p: p.clone() });
  }
  for (const g of Y.glows) { const sp = glowSprite(g.col, g.r, .35); sp.position.copy(tw(g.s, g.x, g.y)); scene.add(sp); }
  // Tokara's pods are the spiders' egg sacs; its statues are black Morgul stones with a green rune glowing on them
  const eggP = PROPS.muspideregg ? 'muspideregg' : null, eggs = [], sacM = lam(0xd8d2b8, { emissive: 0x141410 });
  for (const e of Y.pods) { const p = tw(e.s, e.x, e.y); if (eggP) eggs.push([p.x, p.y, p.z, e.size * 1.3, rand(0, TAU)]); else for (let k = 0; k < 3; k++) part(GEO.sph, sacM, scene, p.x + rand(-.4, .4) * e.size, p.y + e.size * (.4 + k * .25), p.z + rand(-.4, .4) * e.size, e.size * .3, e.size * .45, e.size * .3); }
  if (eggP) propScatter(eggP, eggs);
  const blackStone = lam(0x16161a, { emissive: 0x040406 });
  for (const o of Y.obelisks) { const p = tw(o.s, o.x, o.y); part(GEO.cyl, blackStone, scene, p.x, p.y + o.size * .45, p.z, o.size * .22, o.size * .9, o.size * .22); part(GEO.cone, blackStone, scene, p.x, p.y + o.size, p.z, o.size * .24, o.size * .25, o.size * .24); const g = glowSprite(0x7aff8a, o.size * .7, .6); g.position.set(p.x, p.y + o.size * .55, p.z); scene.add(g); }
  // webs: strung round the giant trees and hanging under the walkways
  const webP = propsOf(['pmspiderwebs01', 'pmspiderwebs02', 'pmspiderwebs03', 'pmspiderwebs04', 'pmspiderwebs05']), webs = webP.map(() => []), webM = THEMES.ungol.webMat;
  const web = (s, x, y, size, h) => { if (webP.length) { const p = tw(s, x, y); webs[Math.abs(s * 7 + x * 3 | 0) % webP.length].push([p.x, p.y, p.z, size, h]); } else { const w = new THREE.Mesh(new THREE.PlaneGeometry(size, size * .7), webM); place(w, s, x, y + size * .35, h); scene.add(w); } };
  for (const t of Y.trunks) for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + t.s; web(t.s + Math.cos(a) * (t.r + 2.5), t.x + Math.sin(a) * (t.r + 2.5), t.y + rand(2, 16), rand(6, 11), a + Math.PI / 2); }
  { const dk = L.deck; let n = 0; for (let k = 0; k < dk.top.length && n < 40; k += 97) { if (dk.top[k] <= NO_DECK) continue; const s = dk.s0 + (k / dk.w | 0), x = dk.x0 + k % dk.w; if (dk.top[k] - at(s, x) < 6) continue; web(s, x, dk.top[k] - 5, rand(5, 8), rand(0, TAU)); n++; } }
  webP.forEach((n, i) => propScatter(n, webs[i], 'w', true));
  // the spiders' lair down in the deepest part of the bowl
  { let low = null; for (let s = S0 + 20; s < S1 - 20; s += 4) for (let x = X0 + 20; x < X1 - 20; x += 4) { const y = at(s, x); if (L.deck.top && deckAt_(L.deck, s, x) > NO_DECK) continue; if (Math.hypot(s - L.start[0], x - L.start[1]) < 30) continue; if (!low || y < low.y) low = { s, x, y }; }
    if (low) { if (!(PROPS.nbspiderlair && propOne('nbspiderlair', low.s, low.x, low.y - .5, rand(0, TAU), 16))) for (let k = 0; k < 6; k++) web(low.s + rand(-5, 5), low.x + rand(-5, 5), low.y, rand(7, 11), rand(0, TAU)); Y.lair = low; } }
  // Mirkwood's own dark trees and undergrowth on the floor of the bowl and thick in the forest round it (clear of the
  // walkways overhead, the giant trunks, the springs and where you come in), built trees if there aren't models for them
  const treeP = propsOf(['ptreemirkwood01', 'ptreemirkwood02', 'ptreemirkwood03', 'ptreemirkwood04', 'ptreemirkwood05', 'ptreemirkwood06']), webbedP = propsOf(['ptreemirknweb03', 'ptreemirknweb04', 'ptreemirknweb05', 'ptreemirknweb06']);
  const shrubP = propsOf(['pshrubmrkwood01', 'pshrubmrkwood02', 'pshrubmrkwood03', 'pshrubmmorgul01', 'pshrubmmorgul02', 'ptlowmirkwood']);
  const trees = [], webbed = [], shrubs = [], trunks = [], crowns = [], bushes = [];
  const clearOf = (s, x, r) => !Y.trunks.some(t => Math.hypot(s - t.s, x - t.x) < t.r + r) && !Y.springs.some(p => Math.hypot(s - p.s, x - p.x) < r + 2) && Math.hypot(s - L.start[0], x - L.start[1]) > r + 5 && !(Y.lair && Math.hypot(s - Y.lair.s, x - Y.lair.x) < 9);
  const overhead = (s, x, y) => { for (let ds = -3; ds <= 3; ds += 1.5) for (let dx = -3; dx <= 3; dx += 1.5) { const dk = deckAt_(L.deck, s + ds, x + dx); if (dk > NO_DECK && dk - y < 26) return true; } return false; };
  const rimD = (s, x) => { const k = Math.round(T_.cy - s) * T_.w + Math.round(T_.cx - x); return T_.g[k]; };
  for (let s = S0 + 2; s < S1 - 2; s += 11) for (let x = X0 + 2; x < X1 - 2; x += 11) {
    const ss = s + rand(-3.5, 3.5), xx = x + rand(-3.5, 3.5), y = at(ss, xx), outside = rimD(ss, xx) === 't';
    if (outside && Math.random() < .55) continue;   // thinner further out, where nobody goes
    if (!clearOf(ss, xx, 3) || overhead(ss, xx, y)) { if (Math.random() < .2 && clearOf(ss, xx, 1)) { const p = tw(ss, xx, y); shrubs.push([p.x, p.y, p.z, rand(1.2, 2.4), rand(0, TAU)]); } continue; }
    const p = tw(ss, xx, y), near = Math.hypot(ss - (Y.lair ? Y.lair.s : 0), xx - (Y.lair ? Y.lair.x : 0)) < 40;
    if (!outside) Y.blocks.push([ss - .6, ss + .6, xx - .6, xx + .6, y + 9]);
    if (treeP.length) (near && webbedP.length ? webbed : trees).push([p.x, p.y - .3, p.z, rand(15, 24), rand(0, TAU)]);
    else { const k = rand(1.4, 2.2); trunks.push([p.x, p.y + 3 * k, p.z, .3 * k, 6 * k, .3 * k]); crowns.push([p.x, p.y + 6.5 * k, p.z, 2 * k, 1.8 * k, 2 * k]); }
    for (let q = 0; q < 1; q++) { const ps = ss + rand(-3, 3), px = xx + rand(-3, 3), py = at(ps, px), pp = tw(ps, px, py); (shrubP.length ? shrubs : bushes).push(shrubP.length ? [pp.x, pp.y, pp.z, rand(1.2, 2.4), rand(0, TAU)] : [pp.x, pp.y + .4, pp.z, rand(.6, 1.1), rand(.5, .8), rand(.6, 1.1)]); }
  }
  treeP.forEach((n, q) => propScatter(n, trees.filter((_, i) => i % treeP.length === q)));
  webbedP.forEach((n, q) => propScatter(n, webbed.filter((_, i) => i % webbedP.length === q)));
  shrubP.forEach((n, q) => propScatter(n, shrubs.filter((_, i) => i % shrubP.length === q), 'h', true));
  if (trunks.length) { instanced(GEO.cyl, lam(0x2a2018), trunks); instanced(new THREE.IcosahedronGeometry(1, 1), lam(0x1e2e18), crowns); }
  if (bushes.length) instanced(GEO.sph, lam(0x22301a), bushes);
  // Dol Guldur's tower on the highest point of the rim, black against the gloom, a green light in its top
  { let hi = null; for (let s = S0 + 10; s < S1 - 10; s += 5) for (let x = X0 + 10; x < X1 - 10; x += 5) { if (rimD(s, x) === 't') continue; const y = at(s, x); if (!hi || y > hi.y) hi = { s, x, y }; }
    if (hi) { if (!(PROPS.dolgultower && propOne('dolgultower', hi.s, hi.x, hi.y - 1, Math.atan2(-hi.x, -hi.s), 34, 'h'))) { const p = tw(hi.s, hi.x, hi.y); part(new THREE.CylinderGeometry(3, 4.5, 30, 8), blackStone, scene, p.x, p.y + 15, p.z); part(GEO.cone, blackStone, scene, p.x, p.y + 33, p.z, 4, 7, 4); }
      const g = glowSprite(0x6aff7a, 9, .8); g.position.copy(tw(hi.s, hi.x, hi.y + 27)); scene.add(g); Y.blocks.push([hi.s - 4, hi.s + 4, hi.x - 4, hi.x + 4, hi.y + 30]); } }
  // the springs: a web stretched on a ring of stakes, glowing faintly
  const stake = lam(0x3a2c20);
  for (const sp of Y.springs) { const p = tw(sp.s, sp.x, sp.y); const w = new THREE.Mesh(new THREE.CircleGeometry(1.2, 16), webM); w.rotation.x = -Math.PI / 2; w.position.set(p.x, p.y + .25, p.z); scene.add(w); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; part(GEO.cyl, stake, scene, p.x + Math.cos(a) * 1.25, p.y + .2, p.z + Math.sin(a) * 1.25, .06, .5, .06); } const g = glowSprite(0xb8ffc0, 2.4, .35); g.position.set(p.x, p.y + .5, p.z); scene.add(g); }
  // a pale green mist hanging low in the bowl
  for (let k = 0; k < 40; k++) { const s = rand(S0 + 30, S1 - 30), x = rand(X0 + 30, X1 - 30), m = glowSprite(0x9ab89a, rand(14, 26), .14); m.position.copy(tw(s, x, at(s, x) + rand(1, 4))); m.scale.y *= .35; m.userData.keep = true; scene.add(m); }
  bakeScenery(scene.children.slice(first));
}
const deckAt_ = (D, s, x) => { const i = Math.round(x - D.x0), j = Math.round(s - D.s0); return i < 0 || j < 0 || i >= D.w || j >= D.h ? NO_DECK : D.top[j * D.w + i]; };
// rough dark bark, grey-brown with streaks of moss, for Mirkwood's giant trees
TX.bark = smoothTex(mkTex(64, 64, g => {
  g.fillStyle = '#6a6258'; g.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 90; i++) { const x = sr() * 64, w = 1 + sr() * 3; g.fillStyle = sr() < .5 ? 'rgba(30,26,22,.55)' : 'rgba(150,140,125,.35)'; g.fillRect(x, 0, w, 64); }
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(70,95,50,.35)'; g.fillRect(sr() * 64, sr() * 64, 2 + sr() * 6, 6 + sr() * 14); }
}));
THEMES.mirkwood = natTheme({
  wallTex: TX.rock, floorTex: TX.dark, tint: [.5, .55, .45], door: 0x3a4a2a,
  env: { sky: [0x0a160c, 0x142a18, 0x24402a, 0x36583a], fog: [16, 118], fogC: 0x1c3220, amb: [0x6a8a66, 1], hemi: [0xc0e0a0, 0x1a2610, .8], sun: [0xd0e8a8, .6], east: [0x8affb0, .25], bloom: .8 },
  orc: MT_ORC,
  scenery(L) { if (L.layout.prime) buildPrimeval(L, this); else buildMirkwood(L, this); },
});
