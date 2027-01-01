'use strict';
// =====================================================================
//  OAKVALE (only on your own computer): levels/oakvale.json, made from Fable: The Lost Chapters by Prep-Oakvale.ps1,
//  turns Hobbiton into Oakvale: its hillside running down to the sea, its houses, tavern, shops, fences, walls, rocks
//  and crates where Fable has them, and trees, bushes, crops and flowers where Fable's ground says they grow.
//  ?layout=shire keeps the usual Hobbiton.
// =====================================================================
const OAK = { cx: 64, cy: 131, sea: 2.6 };
const oakPos = (fx, fy) => [OAK.cy - fy, OAK.cx - fx];          // Fable's east and north to the level's s and x
const oakHeading = (fwx, fwy) => Math.atan2(-fwx, -fwy);
// each building's size, by what Fable calls it: across the front, front to back, and the walls' height (0: a bridge)
// the Shire's hobbit homes, from Battle for Middle-earth (see models/props), in the order they're handed out
const HOBBIT_HOMES = ['sbgen_01', 'sbgen_02', 'sbgen_03', 'sbgen_04', 'sbgen_05', 'sbgen_06', 'cbhobbitbldg02'];   // (Bag End is only its front: it needs BFME's own hill behind it)
const OAK_BUILD = [[/TAVERN/, 14, 10, 5], [/HOUSE_LARGE/, 11, 8, 4.6], [/TWO_FLOORS/, 8, 7, 5.2], [/HOUSE_MEDIUM/, 8, 6, 3.2], [/SHOP/, 6, 6, 3.4], [/WAREHOUSE/, 14, 9, 5.2], [/TRADERBRIDGE/, 4, 12, 0]];
async function loadOakvale() {
  if (!LOCAL_ASSETS || new URLSearchParams(location.search).get('layout') !== 'oakvale') return;   // (?layout=oakvale: Hobbiton on Fable's Oakvale, as it was)
  const r = await fetch('levels/oakvale.json').catch(() => null); if (!r || !r.ok) return;
  try { applyOakvale(LEVELS.find(L => L.loc === 'shire'), await r.json()); console.log('Valinor: Hobbiton is Oakvale (levels/oakvale.json)'); }
  catch (e) { console.warn('Valinor: levels/oakvale.json is there but could not be used:', e.message); }
}
function applyOakvale(L, D) {
  const hs = new Float32Array(D.hs.length); for (let i = 0; i < hs.length; i++) hs[i] = D.hs[i] / 10;
  L.terrain = { w: D.w, h: D.h, hs, cx: OAK.cx, cy: OAK.cy, sea: OAK.sea, g: D.g };
  L.field = [OAK.cy - 222, OAK.cy - 40, OAK.cx - 126, OAK.cx - 2];
  L.theme = 'oakvale'; L.sub = 'OAKVALE · THE NINE RIDERS'; L.base = -2;
  const Y = L.layout = { blocks: [], buildings: [], fences: [], walls: [], rocks: [], lamps: [], benches: [], boats: [], logs: [], scarecrows: [], chickens: [], crates: [], chimneys: [] };
  for (const [def, fx, fy, fz, fwx, fwy] of D.things) {
    const [s, x] = oakPos(fx, fy), h = oakHeading(fwx, fwy);
    if (def.startsWith('BUILDING_')) { const b = OAK_BUILD.find(b => b[0].test(def)) || [0, 8, 6, 4]; Y.buildings.push({ def, s, x, y: fz, h, w: b[1], d: b[2], hgt: b[3] }); }
    else if (/FENCE/.test(def)) Y.fences.push({ s, x, y: fz, h, len: /TRIPLE/.test(def) ? 5.8 : /POST/.test(def) ? 0 : 2, broken: /BROKEN/.test(def) });
    else if (/WALL/.test(def)) Y.walls.push({ s, x, y: fz, h, len: /POST|PILLAR/.test(def) ? 0 : /BIG/.test(def) ? 6 : /CURVED/.test(def) ? 3 : 4.4, broken: /BROKEN/.test(def) });
    else if (/ROCK/.test(def)) Y.rocks.push({ s, x, y: fz, size: /LARGE/.test(def) ? 2.2 : /MEDIUM/.test(def) ? 1.2 : .6 });
    else if (/CRATE|BARREL/.test(def)) Y.crates.push({ s, x, kind: /PILE/.test(def) ? 'q' : 'b' });
    else if (/LAMP/.test(def)) Y.lamps.push({ s, x, y: fz });
    else if (/BENCH/.test(def)) Y.benches.push({ s, x, y: fz, h });
    else if (/ROWINGBOAT/.test(def)) Y.boats.push({ s, x, y: fz, h, wrecked: /WRECK/.test(def) });
    else if (/LOG_PILE/.test(def)) Y.logs.push({ s, x, y: fz, h });
    else if (/SCARECROW/.test(def)) Y.scarecrows.push({ s, x, y: fz, h });
    else if (/CHICKEN/.test(def)) Y.chickens.push({ s, x });
    else if (/HERO_FATHER/.test(def) && !Y.start) Y.start = [s + 3, x];
  }
  // the ground under each building made level at Fable's floor height, easing back into the hillside round it, so no house sinks into a slope
  for (const b of Y.buildings) {
    if (!b.hgt) continue; const c = Math.cos(b.h), sn = Math.sin(b.h), R_ = Math.max(b.w, b.d) / 2 + 4;
    for (let j = Math.floor(OAK.cy - b.s - R_); j <= Math.ceil(OAK.cy - b.s + R_); j++) for (let i = Math.floor(OAK.cx - b.x - R_); i <= Math.ceil(OAK.cx - b.x + R_); i++) {
      if (i < 0 || j < 0 || i >= D.w || j >= D.h) continue; const ds = OAK.cy - j - b.s, dx = OAK.cx - i - b.x;
      const out = Math.max(Math.abs(ds * c + dx * sn) - b.d / 2 - .8, Math.abs(-ds * sn + dx * c) - b.w / 2 - .8, 0); if (out > 3) continue;   // how far outside its footprint
      const k = j * D.w + i, e = out / 3; hs[k] = lerp(b.y, hs[k], e * e * (3 - 2 * e));
    }
  }
  // collision: each building as the box round its turned footprint (a little inside it); the bridge is a deck to walk on
  for (const b of Y.buildings) {
    const c = Math.abs(Math.cos(b.h)), sn = Math.abs(Math.sin(b.h)), es = (b.d * c + b.w * sn) / 2 * .88, ex = (b.d * sn + b.w * c) / 2 * .88;
    if (b.hgt) Y.blocks.push([b.s - es, b.s + es, b.x - ex, b.x + ex, b.y + b.hgt + 2.5]);
    else Y.blocks.push([b.s - es, b.s + es, b.x - ex, b.x + ex, b.y + .1, 'floor', b.y - .4]);
  }
  for (const r of Y.rocks) if (r.size > 1) Y.blocks.push([r.s - r.size * .6, r.s + r.size * .6, r.x - r.size * .6, r.x + r.size * .6, r.y + r.size * .7]);
  L.start = Y.start || [0, 0];
  // the nine Nazgûl: spread out over open ground, well away from the start and from the buildings
  TERR = L.terrain; const cand = [], [S0, S1, X0, X1] = L.field;
  for (let s = S0 + 6; s < S1 - 6; s += 4) for (let x = X0 + 6; x < X1 - 6; x += 4) {
    const g = D.g[Math.round(OAK.cy - s) * D.w + Math.round(OAK.cx - x)], y = terrainAt(s, x, true);
    if (g === 'w' || y < OAK.sea + 1 || Math.abs(terrainAt(s + 2, x) - terrainAt(s - 2, x)) > 1.5 || Math.hypot(s - L.start[0], x - L.start[1]) < 18) continue;
    if (Y.buildings.some(b => Math.hypot(s - b.s, x - b.x) < Math.max(b.w, b.d) * .7 + 3)) continue;
    cand.push([s, x]);
  }
  const naz = []; while (naz.length < 9 && cand.length) { let best = 0, bd = -1; cand.forEach((c, i) => { const d = Math.min(...naz.map(n => Math.hypot(c[0] - n[0], c[1] - n[1])), Math.hypot(c[0] - L.start[0], c[1] - L.start[1])); if (d > bd) { bd = d; best = i; } }); naz.push(cand.splice(best, 1)[0]); }
  L.nazgul = naz; TERR = null;
  L.content = function () {
    for (const c of Y.crates) addCrate(c.kind, c.s, c.x);
    // fruit along the paths
    const paths = []; for (let s = S0 + 3; s < S1 - 3; s += 3) for (let x = X0 + 3; x < X1 - 3; x += 3) if (D.g[Math.round(OAK.cy - s) * D.w + Math.round(OAK.cx - x)] === 'p' && !inSolid({ s, x, y: landAt(s, x) + .5 })) paths.push([s, x]);
    for (let i = 0; i < paths.length; i += 3) addApple(paths[i][0], paths[i][1], landAt(paths[i][0], paths[i][1]) + .8);
  };
}
// Oakvale's scenery, built from the layout above
function buildOakvale(L, TH) {
  const Y = L.layout, T_ = L.terrain, first = scene.children.length;
  const plaster = ps1(new THREE.MeshLambertMaterial({ map: TX.plaster, color: 0xf0e6d0 })), thatch = ps1(new THREE.MeshLambertMaterial({ map: TX.thatch, color: 0xd8b880 }));
  const beam = lam(0x4a3220), stone = ps1(new THREE.MeshLambertMaterial({ map: TX.rock, color: 0xb8b0a0 })), wood = ps1(new THREE.MeshLambertMaterial({ map: TX.planks, color: 0xa88a60 }));
  const glass = new THREE.MeshBasicMaterial({ color: 0xffd890 });
  // the ground: one mesh over every metre-square corner, coloured by what Fable says grows there, rock where it's steep
  const W = T_.w, H = T_.h, pos = new Float32Array(W * H * 3), col = new Float32Array(W * H * 3), uv = new Float32Array(W * H * 2), idx = [];
  const KC = { g: [.78, .95, .56], t: [.5, .66, .32], b: [.58, .78, .42], f: [.84, .96, .6], c: [.78, .58, .38], p: [.9, .74, .52], s: [1.25, 1.12, .82], w: [.62, .66, .52] };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i, y = T_.hs[k], p = tw(OAK.cy - j, OAK.cx - i, y, _a); pos.set([p.x, p.y, p.z], k * 3); uv.set([i / 3, j / 3], k * 2);
    const sl = Math.max(Math.abs((T_.hs[k + 1] ?? y) - y), Math.abs((T_.hs[k + W] ?? y) - y));
    let c = KC[T_.g[k]] || KC.g; if (sl > 1.1) c = [.72, .7, .66]; const n = .92 + Math.random() * .16; col.set([c[0] * n, c[1] * n, c[2] * n], k * 3);
    if (i < W - 1 && j < H - 1) idx.push(k, k + 1, k + W, k + 1, k + W + 1, k + W);
  }
  { const c2 = col.slice(); for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) for (let q = 0; q < 3; q++) { const k = (j * W + i) * 3 + q; col[k] = (c2[k] * 4 + c2[k - 3] + c2[k + 3] + c2[k - W * 3] + c2[k + W * 3]) / 8; } }   // soft edges between kinds of ground
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const gt = TX.meadow.clone(); gt.needsUpdate = true; gt.wrapS = gt.wrapT = THREE.RepeatWrapping;
  const ground = new THREE.Mesh(geo, ps1(new THREE.MeshLambertMaterial({ map: gt, vertexColors: true }))); ground.receiveShadow = true; ground.userData.keep = true; scene.add(ground);
  // the sea, and a floor far below it all
  wideFloor(TX.meadow, 0x5a7a4a, 90, -1.5);
  const st = TX.sea.clone(); st.needsUpdate = true; st.wrapS = st.wrapT = THREE.RepeatWrapping; st.repeat.set(40, 40); TH.seaTex = st;
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshPhongMaterial({ map: st, color: 0x3a7a9a, specular: 0xfff0d0, shininess: 70, transparent: true, opacity: .9 }));
  sea.rotation.x = -Math.PI / 2; tw(-60, 0, T_.sea, sea.position); sea.userData.keep = true; scene.add(sea);
  // green hills beyond the land on three sides, so the edge of the map never shows
  const hills = [], hillM = ps1(new THREE.MeshLambertMaterial({ map: (() => { const t = TX.meadow.clone(); t.needsUpdate = true; t.repeat.set(6, 6); return t; })(), color: 0x8aa868 }));
  for (let k = 0; k < 60; k++) {
    const side = k % 3, u = rand(0, 1), fx = side === 0 ? u * W : side === 1 ? -rand(6, 30) : W + rand(6, 30), fy = side === 0 ? H + rand(6, 30) : 60 + u * (H - 60);
    const ey = T_.hs[Math.round(clamp(fy, 0, H - 1)) * W + Math.round(clamp(fx, 0, W - 1))], r = rand(18, 34), p = tw(OAK.cy - fy, OAK.cx - fx, ey - r * .45);   // (deep enough that no underside shows)
    hills.push([p.x, p.y, p.z, r, r * rand(.5, .8), r]);
  }
  instanced(new THREE.SphereGeometry(1, 18, 12), hillM, hills);
  // the buildings: a stone footing down to the ground, plastered walls crossed with dark beams, thatched gable roofs,
  // a door, lit windows and a chimney (warehouses are planked and the trader's bridge is a wooden deck)
  // with Battle for Middle-earth's Shire models, each is a hobbit hole instead: the tavern the Green Dragon, the warehouse
  // the mill, the first big house Bag End, the trader's bridge the Shire's own, and the rest hobbit homes dug into the hill
  const homes = propsOf(HOBBIT_HOMES); let bagEnd = false, nHome = 0;
  for (const b of Y.buildings) {
    const low = Math.min(...[[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]].map(([a, c]) => terrainAt(b.s + Math.cos(b.h) * a * b.d / 2 - Math.sin(b.h) * c * b.w / 2, b.x + Math.sin(b.h) * a * b.d / 2 + Math.cos(b.h) * c * b.w / 2, true)));
    const own = /TRADERBRIDGE/.test(b.def) ? 'sbbridge' : /TAVERN/.test(b.def) ? 'sbgrndrg' : /WAREHOUSE/.test(b.def) ? 'sbmill' : /HOUSE_LARGE/.test(b.def) && !bagEnd && PROPS.cbhobbitbldg01 ? 'cbhobbitbldg01' : homes[nHome++ % Math.max(1, homes.length)];
    const pr = own && PROPS[own] && propOne(own, b.s, b.x, b.hgt ? b.y - .1 : b.y - .2, b.h, Math.max(b.w, b.d) * (b.hgt ? 1.15 : 1));
    if (pr && new URLSearchParams(location.search).get('propinfo')) console.log(`building ${own} at ${b.s.toFixed(0)},${b.x.toFixed(0)},${low.toFixed(1)} facing ${b.h.toFixed(2)}`);
    if (pr) { if (own === 'cbhobbitbldg01') bagEnd = true; if (b.hgt) { pr.g.updateMatrixWorld(true); Y.chimneys.push(pr.g.localToWorld(new V3(0, PROPS[own].size.y * .95, 0))); } continue; }
    const g = new THREE.Group(); place(g, b.s, b.x, b.y, b.h); scene.add(g);
    if (!b.hgt) {   // the trader's bridge
      part(GEO_BOX, wood, g, 0, -.15, 0, b.w, .3, b.d);
      for (const sx of [-1, 1]) { part(GEO_BOX, beam, g, sx * (b.w / 2 - .1), .55, 0, .12, .1, b.d); for (let z = -b.d / 2; z <= b.d / 2; z += 2) part(GEO_BOX, beam, g, sx * (b.w / 2 - .1), Math.min(0, low - b.y) / 2 + .3, z, .2, Math.max(1, b.y - low + .6), .2); }
      continue;
    }
    const w = b.w, d = b.d, h = b.hgt, ware = /WAREHOUSE/.test(b.def), foot = b.y - low + .3;
    part(GEO_BOX, stone, g, 0, -foot / 2, 0, w + .3, foot, d + .3);
    const wall = ware ? wood : ps1(new THREE.MeshLambertMaterial({ map: TX.plaster, color: [0xf4ead4, 0xf0dcb0, 0xf2d8cc, 0xe4ead8, 0xf6f0e4][(b.s * 7 + b.x * 3 & 7) % 5] }));
    const tall = /TWO_FLOORS|LARGE|TAVERN/.test(b.def) && !ware;
    if (tall) { part(GEO_BOX, wall, g, 0, h * .25, 0, w, h * .5, d); part(GEO_BOX, wall, g, 0, h * .75, 0, w + .5, h * .5, d + .5); for (let x = -w / 2; x <= w / 2; x += w / 4) part(GEO_BOX, beam, g, x, h * .5 - .05, d / 2 + .15, .2, .25, .4); }   // the upper floor juts out over the lower
    else part(GEO_BOX, wall, g, 0, h / 2, 0, w, h, d);
    if (!ware) {   // the timber frame
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) part(GEO_BOX, beam, g, sx * (w / 2 + .02), h / 2, sz * (d / 2 + .02), .25, h, .25);
      for (const yy of [.15, h / 2, h - .1]) { part(GEO_BOX, beam, g, 0, yy, d / 2 + .03, w, .2, .06); part(GEO_BOX, beam, g, 0, yy, -d / 2 - .03, w, .2, .06); part(GEO_BOX, beam, g, w / 2 + .03, yy, 0, .06, .2, d); part(GEO_BOX, beam, g, -w / 2 - .03, yy, 0, .06, .2, d); }
      for (let x = -w / 2 + 2; x < w / 2 - 1; x += 2) { part(GEO_BOX, beam, g, x, h / 2, d / 2 + .03, .18, h, .06); part(GEO_BOX, beam, g, x, h / 2, -d / 2 - .03, .18, h, .06); }
    }
    // the roof: two thatched slopes meeting over the ridge, running across the front, with plastered gable ends
    const rise = d * .45, slope = Math.hypot(d / 2 + .5, rise), ang = Math.atan2(rise, d / 2 + .5);
    for (const sz of [-1, 1]) { const r = part(GEO_BOX, ware ? wood : thatch, g, 0, h + rise / 2, sz * (d / 4 + .12), w + 1, .35, slope); r.rotation.x = sz * ang; }
    const gable = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, rise)]);
    for (const sx of [-1, 1]) { const m = part(new THREE.ShapeGeometry(gable), ware ? wood : plaster, g, sx * w / 2, h, 0); m.rotation.y = sx * Math.PI / 2; m.material.side = THREE.DoubleSide; }
    part(GEO_BOX, stone, g, w * .3, h + rise * .8, -d * .15, .8, rise * 1.2 + 1, .8);
    Y.chimneys.push(g.localToWorld(new V3(w * .3, h + rise * 1.45 + .5, -d * .15)));
    // a door in the front, windows either side and round the back, lit warm from inside
    part(GEO_BOX, lam(0x5a3a22), g, 0, 1.1, d / 2 + .06, 1.3, 2.2, .1); part(GEO.sph, lam(0xd8b040), g, .45, 1.1, d / 2 + .14, .07, .07, .07);
    { const pr = part(GEO_BOX, thatch, g, 0, 2.55, d / 2 + .55, 2.2, .14, 1.2); pr.rotation.x = .35; for (const x of [-.95, .95]) part(GEO_BOX, beam, g, x, 1.25, d / 2 + 1, .12, 2.5, .12); }   // a little porch roof on two posts
    for (let k = 0; k < 2; k++) part(GEO_BOX, stone, g, 0, -.15 - k * .25, d / 2 + .5 + k * .35, 1.8, .3, .4);
    const shut = lam([0x2e6a4a, 0x3a5a8a, 0x8a3a2a, 0x5a7a3a][(b.s * 3 + b.x & 7) % 4]), fl = [0xff5a7a, 0xffd040, 0xffffff, 0xc070ff];
    for (const x of [-w / 2 + 1.6, w / 2 - 1.6]) for (const z of [d / 2 + .05, -d / 2 - .05]) {
      const y = tall ? h * .3 : h * .55, sz = Math.sign(z); part(GEO_BOX, glass, g, x, y, z, 1, .9, .04);
      for (const sx of [-1, 1]) part(GEO_BOX, shut, g, x + sx * .68, y, z + sz * .04, .34, .95, .05);   // shutters
      part(GEO_BOX, lam(0x6a4a2c), g, x, y - .58, z + sz * .18, 1.1, .2, .3); for (let q = 0; q < 4; q++) part(GEO.sph, lam(fl[(q + (x > 0 ? 1 : 0)) % 4]), g, x - .4 + q * .27, y - .42, z + sz * .2, .1, .1, .1);   // and a flower box
      if (tall) part(GEO_BOX, glass, g, x, h * .78, z + sz * .25, .9, .8, .04);
    }
    if (/TAVERN/.test(b.def)) { const sg = new THREE.Group(); sg.position.set(w / 2 - 1, h * .7, d / 2 + .9); g.add(sg); part(GEO_BOX, beam, sg, 0, .5, -.4, .1, .1, 1); part(GEO_BOX, lam(0x2a5a8a), sg, 0, 0, 0, .1, .8, .9); }
  }
  // fences: posts and rails, across the way they face; broken ones lean and lose a rail
  const fenceM = propsOf(['pshirefence01', 'pshirefence02', 'sb_fence1']);
  for (const f of Y.fences) {
    if (fenceM.length && f.len) { const pr = propOne(fenceM[(f.s * 3 + f.x | 0) & 1 ? 0 : fenceM.length - 1], f.s, f.x, terrainAt(f.s, f.x, true), f.h, f.len); if (pr && f.broken) pr.g.rotation.z = rand(-.15, .15); continue; }
    const g = new THREE.Group(); place(g, f.s, f.x, terrainAt(f.s, f.x, true), f.h); scene.add(g); if (f.broken) g.rotation.z = rand(-.2, .2);
    const n = Math.max(1, Math.round(f.len / 2));
    for (let k = 0; k <= n; k++) part(GEO_BOX, beam, g, -f.len / 2 + k * f.len / n, .55, 0, .14, 1.1, .14);
    if (f.len) for (const y of f.broken ? [.75] : [.4, .85]) part(GEO_BOX, lam(0x6a4a2c), g, 0, y, 0, f.len, .1, .06);
  }
  // low walls of piled stone, and their posts
  for (const w of Y.walls) {
    const g = new THREE.Group(); place(g, w.s, w.x, terrainAt(w.s, w.x, true), w.h); scene.add(g);
    if (w.len) part(GEO_BOX, stone, g, 0, w.broken ? .3 : .45, 0, w.len, w.broken ? .6 : .9, .5); else part(GEO_BOX, stone, g, 0, .55, 0, .6, 1.1, .6);
  }
  const rockM = propsOf(['prhobbitstone', 'pcliffchunk_m']);
  for (const r of Y.rocks) {
    if (rockM.length) { propOne(rockM[r.size > 1.5 ? rockM.length - 1 : 0], r.s, r.x, terrainAt(r.s, r.x, true) - r.size * .15, rand(0, TAU), r.size * 2); continue; }
    const m = part(GEO.ico, lam(0x8a8478), scene, 0, 0, 0, r.size, r.size * .7, r.size * .9); tw(r.s, r.x, terrainAt(r.s, r.x, true) + r.size * .3, m.position); m.rotation.set(rand(0, 3), rand(0, 3), 0);
  }
  for (const l of Y.lamps) { const p = tw(l.s, l.x, terrainAt(l.s, l.x, true)); part(GEO.cyl, beam, scene, p.x, p.y + 1.2, p.z, .08, 2.4, .08); part(GEO_BOX, beam, scene, p.x, p.y + 2.5, p.z, .3, .4, .3); const s = glowSprite(0xffc070, 1.4, .8); s.position.set(p.x, p.y + 2.5, p.z); scene.add(s); L.torches.push({ s: l.s, p: new V3(p.x, p.y + 2.5, p.z) }); }
  for (const b of Y.benches) { const g = new THREE.Group(); place(g, b.s, b.x, terrainAt(b.s, b.x, true), b.h); scene.add(g); part(GEO_BOX, lam(0x7a5a38), g, 0, .45, 0, 1.8, .08, .45); part(GEO_BOX, lam(0x7a5a38), g, 0, .8, -.2, 1.8, .4, .06); for (const x of [-.75, .75]) part(GEO_BOX, beam, g, x, .22, 0, .08, .45, .4); }
  for (const b of Y.boats) { const g = new THREE.Group(); place(g, b.s, b.x, terrainAt(b.s, b.x, true) + .2, b.h); scene.add(g); if (b.wrecked) g.rotation.z = .5; part(new THREE.CylinderGeometry(.7, .7, 3.2, 10, 1, false, Math.PI / 2, Math.PI), wood, g, 0, .5, 0).rotation.x = Math.PI / 2; }
  for (const b of Y.logs) { const g = new THREE.Group(); place(g, b.s, b.x, terrainAt(b.s, b.x, true), b.h); scene.add(g); for (const [x, y] of [[-.3, .25], [.3, .25], [0, .7]]) part(GEO.cyl, lam(0x7a5a38), g, x, y, 0, .25, 2.4, .25).rotation.x = Math.PI / 2; }
  for (const c of Y.scarecrows) { const p = tw(c.s, c.x, terrainAt(c.s, c.x, true)); part(GEO.cyl, beam, scene, p.x, p.y + 1, p.z, .07, 2, .07); part(GEO_BOX, lam(0x8a6a3a), scene, p.x, p.y + 1.5, p.z, 1.4, .1, .1); part(GEO.sph, lam(0xd8c088), scene, p.x, p.y + 2.1, p.z, .25, .28, .25); part(GEO.cone, lam(0x6a4a2a), scene, p.x, p.y + 2.45, p.z, .4, .3, .4); }
  for (const c of Y.chickens) {   // little white hens
    const g = new THREE.Group(); place(g, c.s, c.x, terrainAt(c.s, c.x, true), rand(0, TAU)); scene.add(g);
    part(GEO.sph, lam(0xf4f0e6), g, 0, .28, 0, .18, .16, .24); part(GEO.sph, lam(0xf4f0e6), g, 0, .45, .16, .1, .1, .1); part(GEO.cone, lam(0xffb020), g, 0, .44, .27, .03, .08, .03).rotation.x = Math.PI / 2; part(GEO_BOX, lam(0xe02a2a), g, 0, .56, .16, .02, .06, .08);
    for (const x of [-.06, .06]) part(GEO.cyl, lam(0xffb020), g, x, .07, 0, .015, .14, .015);
  }
  // trees, bushes, crops and flowers wherever Fable's ground says they grow; grass everywhere else on the land
  const kindAt = (s, x) => T_.g[Math.round(OAK.cy - s) * W + Math.round(OAK.cx - x)];
  const free = (s, x, r) => !Y.blocks.some(b => s > b[0] - r && s < b[1] + r && x > b[2] - r && x < b[3] + r) && !Y.buildings.some(b => Math.hypot(s - b.s, x - b.x) < Math.max(b.w, b.d) * .6 + r);
  const oaks = [oakGeo(1), oakGeo(2), oakGeo(3)].map(g => ({ g, list: [] })), bushes = [], crops = [], blooms = [], tufts = [];
  const [S0, S1, X0, X1] = [OAK.cy - H + 1, OAK.cy, OAK.cx - W + 1, OAK.cx];
  for (let s = S0; s < S1; s += 1.5) for (let x = X0; x < X1; x += 1.5) {
    const ss = s + rand(-.6, .6), xx = x + rand(-.6, .6), k = kindAt(ss, xx), y = terrainAt(ss, xx, true); if (y < T_.sea) continue;
    const p = tw(ss, xx, y);
    if (k === 't' && Math.random() < .2 && free(ss, xx, 2.5)) { oaks[(Math.random() * 3) | 0].list.push([p.x, p.y, p.z, rand(.9, 1.4), rand(0, TAU)]); Y.blocks.push([ss - .5, ss + .5, xx - .5, xx + .5, y + 6]); }
    else if (k === 'b' && Math.random() < .45) { const r = rand(.6, 1.2); bushes.push([p.x, p.y + r * .3, p.z, r, r * .75, r]); }
    else if (k === 'c' && Math.random() < .8) crops.push([p.x, p.y + .12, p.z, .2, 0, Math.random() < .3 ? 0xe8822a : 0x6aa840]);
    else if (k === 'f' && Math.random() < .9) blooms.push([p.x, p.y + .2, p.z, .12, 0, [0xff4a5a, 0xffe040, 0xffffff][(Math.random() * 3) | 0]]);
    if (k !== 'p' && k !== 's' && k !== 'c' && Math.random() < .7) tufts.push([p.x, p.y, p.z, rand(.8, 1.5), rand(0, TAU), 0xffffff, rand(.8, 1.1)]);
  }
  // hedgerows: wherever a crop field meets grass, a low hedge along the edge
  const hedges = [];
  for (let s = S0; s < S1; s += 1.2) for (let x = X0; x < X1; x += 1.2) {
    if (kindAt(s, x) !== 'c') continue; const y = terrainAt(s, x, true); if (y < T_.sea) continue;
    if (['g', 't', 'f', 'b'].some((k, q) => [[1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]].some(([ds, dx]) => kindAt(s + ds, x + dx) === k)) && free(s, x, .3)) { const p = tw(s, x, y); hedges.push([p.x, p.y + .45, p.z, .75, .6, .75]); }
  }
  const hedgeM = propsOf(['pshirehedge01', 'pshirehedge02']);
  if (hedgeM.length) hedgeM.forEach((n, q) => propScatter(n, hedges.filter((_, i) => i % (2 * hedgeM.length) === q * 2).map(d => [d[0], d[1] - .45, d[2], 2.4, rand(0, TAU)]), 'w'));
  else instanced(GEO.sph, lam(0x3e6a2a), hedges);
  // little apple orchards on the grass near the houses: short round trees with red fruit
  const appleT = [], appleC = [], fruit = [];
  for (const b of Y.buildings) for (let k = 0; k < 6; k++) {
    const a = rand(0, TAU), r = Math.max(b.w, b.d) * .7 + rand(4, 9), s = b.s + Math.cos(a) * r, x = b.x + Math.sin(a) * r;
    if (kindAt(s, x) !== 'g' || !free(s, x, 1.5)) continue; const y = terrainAt(s, x, true); if (y < T_.sea + .5) continue;
    const p = tw(s, x, y); appleT.push([p.x, p.y + .9, p.z, .14, 1.8, .14]); appleC.push([p.x, p.y + 2.2, p.z, 1.1, .85, 1.1]);
    for (let q = 0; q < 6; q++) { const fa = rand(0, TAU); fruit.push([p.x + Math.cos(fa) * 1, p.y + 2.2 + rand(-.4, .4), p.z + Math.sin(fa) * 1, .1, 0, 0xd8302a]); }
    Y.blocks.push([s - .3, s + .3, x - .3, x + .3, y + 3]);
  }
  const treeM = propsOf(['sb_tree01', 'sb_tree02', 'sb_tree03', 'sb_tree04']);
  if (treeM.length) { const smallT = PROPS.sb_tree03 ? 'sb_tree03' : treeM[0]; propScatter(smallT, appleT.map(d => [d[0], d[1] - .9, d[2], rand(4.5, 6), rand(0, TAU)])); }   // little trees by the houses
  else { instanced(GEO.cyl, lam(0x6a4a2a), appleT); instanced(GEO.sph, lam(0x5a9a3a), appleC); scatter(GEO.sph, lam(0xffffff), fruit, true); }
  // the shore: a wooden jetty out from where the boats lie, nets drying on poles, and lobster pots
  if (Y.boats.length) {
    const bs = Y.boats.reduce((a, b) => a + b.s, 0) / Y.boats.length, bx = Y.boats.reduce((a, b) => a + b.x, 0) / Y.boats.length;
    let ds = 0; for (let k = 1; k < 40; k++) if (terrainAt(bs - k, bx, true) < T_.sea - .3) { ds = -1; break; } else if (terrainAt(bs + k, bx, true) < T_.sea - .3) { ds = 1; break; }   // which way the water is
    if (ds) {
      const jetty = new THREE.Group(); place(jetty, bs, bx + 3, T_.sea + .5, ds > 0 ? 0 : Math.PI); scene.add(jetty);
      part(GEO_BOX, wood, jetty, 0, 0, 7, 2.4, .2, 14);
      for (let z = 0; z <= 14; z += 2.3) for (const x of [-1.1, 1.1]) part(GEO.cyl, beam, jetty, x, -1, z, .14, 2.4, .14);
      for (let k = 0; k < 4; k++) part(GEO_BOX, lam(0x7a5a38), jetty, rand(-.8, .8), .35, 2 + k * 3.2, .45, .45, .45);   // lobster pots
      Y.blocks.push(ds > 0 ? [bs, bs + 14, bx + 1.8, bx + 4.2, T_.sea + .6, 'floor', T_.sea - 1] : [bs - 14, bs, bx + 1.8, bx + 4.2, T_.sea + .6, 'floor', T_.sea - 1]);
    }
    const net = new THREE.MeshLambertMaterial({ color: 0x8a7a5a, transparent: true, opacity: .6, side: THREE.DoubleSide });
    for (let k = 0; k < 2; k++) { const s = bs - ds * (5 + k * 3), x = bx - 4 + k * 2, y = terrainAt(s, x, true), p = tw(s, x, y); for (const o of [-1.2, 1.2]) part(GEO.cyl, beam, scene, p.x + o, p.y + 1, p.z, .07, 2, .07); part(new THREE.PlaneGeometry(2.4, 1.3), net, scene, p.x, p.y + 1.2, p.z); }
  }
  // a low mist drifting in off the sea
  for (let k = 0; k < 30; k++) { const m = glowSprite(0xe8f0f4, rand(16, 30), .22); const s = rand(OAK.cy - H, OAK.cy - H + 70), x = rand(OAK.cx - W, OAK.cx); m.position.copy(tw(s, x, T_.sea + rand(.8, 2.5))); m.scale.y *= .3; m.userData.keep = true; scene.add(m); }
  // the Shire's own trees, bushes, flowers and grass where there are models for them (handed out in turn), built shapes otherwise
  const deal = (names, list, fn) => names.forEach((n, q) => propScatter(n, list.filter((_, i) => i % names.length === q).map(fn)));
  if (treeM.length) deal(treeM, oaks.flatMap(o => o.list), d => [d[0], d[1], d[2], 9.5 * d[3], d[4]]);
  else oaks.forEach(o => scatter(o.g, lam(0xffffff, { vc: true }), o.list));
  const bushM = propsOf(['ptbush01', 'ptbush02', 'ptbush03', 'ptbushlg10']);
  if (bushM.length) deal(bushM, bushes, d => [d[0], d[1] - d[3] * .3, d[2], d[3] * 1.7, rand(0, TAU)]);
  else instanced(GEO.sph, lam(0x4a7a34), bushes);
  scatter(new THREE.IcosahedronGeometry(1, 0), lam(0xffffff), crops, true);
  const flowerM = propsOf(['ptflower01', 'ptflower02', 'ptflower03', 'ptflower04']);
  if (flowerM.length) deal(flowerM, blooms.filter((_, i) => i % 3 === 0), d => [d[0], d[1] - .2, d[2], rand(.4, .6), rand(0, TAU)]);
  scatter(new THREE.IcosahedronGeometry(1, 0), lam(0xffffff), flowerM.length ? blooms.filter((_, i) => i % 3) : blooms, true);
  const grassM = propsOf(['ptgrass01', 'ptgrass02', 'pfern', 'sb_pipeweed']);
  if (grassM.length) deal(grassM, tufts.filter((_, i) => i % 7 === 0), d => [d[0], d[1], d[2], rand(.5, .8), d[4]]);
  scatter(tuftGeo(), lam(0xffffff, { vc: true, side: THREE.DoubleSide }), tufts, true);
  bakeScenery(scene.children.slice(first));
}

// ground for a level built on a heightmap: one mesh over every corner of its metre squares, coloured by colAt(kind, slope)
function groundMesh(T_, tex, colAt, rep = 3, mat) {   // (mat: make its material from the texture, instead of plain lit paint)
  const W = T_.w, H = T_.h, pos = new Float32Array(W * H * 3), col = new Float32Array(W * H * 3), uv = new Float32Array(W * H * 2), idx = [];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i, y = T_.hs[k], q = T_.sc || 1, p = tw((T_.cy - j) * q, (T_.cx - i) * q, y, _a); pos.set([p.x, p.y, p.z], k * 3); uv.set([i / rep, j / rep], k * 2);
    const sl = Math.max(Math.abs((T_.hs[k + 1] ?? y) - y), Math.abs((T_.hs[k + W] ?? y) - y)), c = colAt(T_.g ? T_.g[k] : 'g', sl, y), n = .92 + Math.random() * .16;
    col.set([c[0] * n, c[1] * n, c[2] * n], k * 3);
    if (i < W - 1 && j < H - 1) idx.push(k, k + 1, k + W, k + 1, k + W + 1, k + W);
  }
  { const c2 = col.slice(); for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) for (let q = 0; q < 3; q++) { const k = (j * W + i) * 3 + q; col[k] = (c2[k] * 4 + c2[k - 3] + c2[k + 3] + c2[k - W * 3] + c2[k + W * 3]) / 8; } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const t = tex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const m = new THREE.Mesh(geo, mat ? mat(t) : ps1(new THREE.MeshLambertMaterial({ map: t, vertexColors: true }))); m.receiveShadow = true; m.userData.keep = true; m.userData.gfxGround = "near"; scene.add(m); return m;   // (gfxGround: its shade is baked, src/60-graphics.js)
}

// =====================================================================
//  RIVENDELL IN A FABLE GORGE (only on your own computer): levels/rivendell.json, made by Prep-Oakvale.ps1 from the river
//  gorge in Fable's Greatwood, gives Rivendell its ground: the Bruinen running deep down a ravine, high wooded banks either
//  side, and two bridges across high over the water. The Last Homely House, the elves' houses, towers and gazebo stand on
//  the level ground along the edge of the gorge looking down on the river; Fable's old walls are elven ruins. Battle for
//  Middle-earth's own Rivendell buildings, falls, cliffs and woods dress it when models/props has them.
//  ?layout=classic keeps the Rivendell built in.
// =====================================================================
const RIVF = { cx: 64, cy: 48 };
async function loadRivendell() {
  if (!LOCAL_ASSETS || new URLSearchParams(location.search).get('layout') !== 'gorge') return;   // (?layout=gorge: Rivendell in Fable's gorge, as it was)
  const r = await fetch('levels/rivendell.json').catch(() => null); if (!r || !r.ok) return;
  try { applyRivendell(LEVELS.find(L => L.loc === 'riv'), await r.json()); console.log('Valinor: Rivendell stands in a gorge from Fable (levels/rivendell.json)'); }
  catch (e) { console.warn('Valinor: levels/rivendell.json is there but could not be used:', e.message); TERR = null; }
}
function applyRivendell(L, D) {
  let lo = Infinity; for (const v of D.hs) lo = Math.min(lo, v);
  const W = D.w, H = D.h, C = RIVF, hs = new Float32Array(D.hs.length); for (let i = 0; i < hs.length; i++) hs[i] = (D.hs[i] - lo) / 10;
  const T_ = { w: W, h: H, hs, cx: C.cx, cy: C.cy, sea: -999, g: D.g };
  L.terrain = T_; L.field = [C.cy - H + 2, C.cy - 1, C.cx - W + 2, C.cx - 1]; L.theme = 'rivfable'; L.base = -2;
  const [S0, S1, X0, X1] = L.field, cell = (s, x) => clamp(Math.round(C.cy - s), 0, H - 1) * W + clamp(Math.round(C.cx - x), 0, W - 1);
  const kindAt = (s, x) => D.g[cell(s, x)]; TERR = T_; const at = (s, x) => terrainAt(s, x, true);
  const Y = L.layout = { blocks: [], sites: [], ruins: [], rocks: [], bridges: [], falls: [], lamps: [], kindAt };
  for (const [def, fx, fy, fz, fwx, fwy] of D.things) {
    const s = C.cy - fy, x = C.cx - fx, h = oakHeading(fwx, fwy);
    if (/BRIDGE/.test(def)) Y.bridges.push({ s, x, y: fz - lo / 10 });
    else if (/ROCK|STUMP/.test(def)) Y.rocks.push({ s, x, y: at(s, x), size: /LARGE/.test(def) ? 2.2 : /MEDIUM|STUMP/.test(def) ? 1.2 : .6 });
    else if (/WALL|PILLAR/.test(def)) Y.ruins.push({ s, x, y: at(s, x), h, len: /PILLAR/.test(def) ? 0 : /CORNER/.test(def) ? 2.5 : 4.4, broken: /BROKEN/.test(def) });
    else if (/ENTRANCE/.test(def)) Y.start = [s - 2, x];
  }
  L.start = Y.start || [S0 + 6, 0];
  // the bridges: each runs whichever way is shortest from bank to bank at its own height, a little onto each bank
  for (const b of Y.bridges) {
    let best = null;
    for (let k = 0; k < 36; k++) {
      const a = k / 36 * Math.PI, ds = Math.cos(a), dx = Math.sin(a);
      const end = sg => { for (let r = 1.5; r < 45; r += .5) if (at(b.s + ds * r * sg, b.x + dx * r * sg) >= b.y - .4) return r; return 0; };
      const r1 = end(1), r2 = end(-1); if (r1 && r2 && (!best || r1 + r2 < best.r1 + best.r2)) best = { a, r1, r2 };
    }
    if (!best) { b.len = 0; continue; }
    const ds = Math.cos(best.a), dx = Math.sin(best.a), mid = (best.r1 - best.r2) / 2;
    Object.assign(b, { h: best.a, len: best.r1 + best.r2 + 2, cs: b.s + ds * mid, cx: b.x + dx * mid, own: [] });
    for (let r = -b.len / 2; r <= b.len / 2; r += .6) { const s = b.cs + ds * r, x = b.cx + dx * r; const bk = [s - 1.1, s + 1.1, x - 1.1, x + 1.1, b.y + .15, 'floor', b.y - .5]; Y.blocks.push(bk); b.own.push(bk); }
    for (let r = -b.len / 2 + 1.2; r <= b.len / 2 - 1.2; r += .6) for (const sd of [-1, 1]) { const s = b.cs + ds * r - dx * sd * 1.7, x = b.cx + dx * r + ds * sd * 1.7; const bk = [s - .15, s + .15, x - .15, x + .15, b.y + 1.2, 'wall', b.y + .15]; Y.blocks.push(bk); b.own.push(bk); }
  }
  // how far every spot is from the river, for building along the edge of the gorge
  const dW = new Float32Array(W * H).fill(1e9), q = [];
  for (let k = 0; k < W * H; k++) if (D.g[k] === 'w') { dW[k] = 0; q.push(k); }
  for (let h = 0; h < q.length; h++) { const k = q[h], i = k % W, j = k / W | 0; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + di, jj = j + dj, kk = jj * W + ii; if (ii < 0 || jj < 0 || ii >= W || jj >= H || dW[kk] <= dW[k] + 1) continue; dW[kk] = dW[k] + 1; q.push(kk); } }
  const dwAt = (s, x) => dW[cell(s, x)];
  const spread = (s, x, r) => { let a = 1e9, b = -1e9; for (let k = 0; k < 8; k++) for (const rr of [r * .5, r]) { const y = at(s + Math.cos(k / 8 * TAU) * rr, x + Math.sin(k / 8 * TAU) * rr); a = Math.min(a, y); b = Math.max(b, y); } return [b - a, a]; };
  const clear = (s, x, r) => !Y.sites.some(t => Math.hypot(s - t.s, x - t.x) < r + t.r + 5) && !Y.bridges.some(b => b.len && Math.hypot(s - b.cs, x - b.cx) < r + b.len / 2 + 2) &&
    !Y.ruins.some(u => Math.hypot(s - u.s, x - u.x) < r + 2) && Math.hypot(s - L.start[0], x - L.start[1]) > r + 6;
  // the best level spot of this size near the river and high above it, facing down towards the water
  const site = (kind, r, d0, d1) => {
    let best = null;
    for (let s = S0 + r + 2; s < S1 - r - 2; s += 1.5) for (let x = X0 + r + 2; x < X1 - r - 2; x += 1.5) {
      const dw = dwAt(s, x); if (dw < d0 || dw > d1 || kindAt(s, x) === 'w' || !clear(s, x, r)) continue;
      const [fl] = spread(s, x, r); if (fl > 2.2) continue;
      const score = at(s, x) * .25 - fl * 3 - dw * .3 + rand(0, 1);
      if (!best || score > best.score) best = { s, x, score };
    }
    if (!best) return null;
    const { s, x } = best, gs_ = dwAt(s + 2, x) - dwAt(s - 2, x), gx = dwAt(s, x + 2) - dwAt(s, x - 2);
    const t = { kind, s, x, r, y: spread(s, x, r * .8)[1], h: Math.atan2(-gx, -gs_) }; Y.sites.push(t); return t;
  };
  const hall = site('hall', 9, 5, 30); site('gazebo', 3.5, 3, 14);
  for (let k = 0; k < 5; k++) site('house', 5, 4, 40);
  for (let k = 0; k < 3; k++) site('tower', 3, 3, 30);
  const tall = { hall: 12, house: 8, tower: 15, gazebo: 4.5 };
  for (const t of Y.sites) { const e = t.r * (t.kind === 'gazebo' ? .3 : .75); Y.blocks.push([t.s - e, t.s + e, t.x - e, t.x + e, t.y + tall[t.kind]]); }
  // the falls: where the river drops fastest down the gorge, a few well apart
  const drops = [];
  for (let j = 2; j < H - 2; j++) for (let i = 2; i < W - 2; i++) {
    const k = j * W + i; if (D.g[k] !== 'w') continue; let lowN = hs[k], dir = null;
    for (const [di, dj] of [[2, 0], [-2, 0], [0, 2], [0, -2], [2, 2], [-2, -2], [2, -2], [-2, 2]]) { const kk = (j + dj) * W + i + di; if (D.g[kk] === 'w' && hs[kk] < lowN) { lowN = hs[kk]; dir = [dj, di]; } }
    if (dir && hs[k] - lowN > 1.2) drops.push({ s: C.cy - j, x: C.cx - i, y: lowN, drop: hs[k] - lowN, h: Math.atan2(-dir[1], -dir[0]) });
  }
  drops.sort((a, b) => b.drop - a.drop);
  for (const d of drops) if (Y.falls.length < 4 && !Y.falls.some(f => Math.hypot(f.s - d.s, f.x - d.x) < 14)) Y.falls.push(d);
  // the Fellowship, waiting about the valley
  const by = (t, r, a = 0) => t ? [t.s + Math.cos(t.h + a) * (t.r + r), t.x + Math.sin(t.h + a) * (t.r + r)] : null;
  const houses = Y.sites.filter(t => t.kind === 'house'), towers = Y.sites.filter(t => t.kind === 'tower'), gaz = Y.sites.find(t => t.kind === 'gazebo'), br = Y.bridges.filter(b => b.len);
  const spots = [['aragorn', 'ARAGORN', by(hall, 2.5)], ['frodo', 'FRODO', by(gaz, 1.5)], ['sam', 'SAM', by(houses[0], 2, .6)], ['merry', 'MERRY', by(houses[1], 2, -.6)],
    ['pippin', 'PIPPIN', by(houses[2], 2, .6)], ['legolas', 'LEGOLAS', by(towers[0], 2)], ['gimli', 'GIMLI', Y.ruins[0] ? [Y.ruins[0].s + 2, Y.ruins[0].x + 2] : by(houses[3], 2)],
    ['boromir', 'BOROMIR', br[0] ? [br[0].cs + Math.cos(br[0].h) * (br[0].len / 2 + 2), br[0].cx + Math.sin(br[0].h) * (br[0].len / 2 + 2)] : by(houses[4], 2)]];
  Y.fellowship = spots.filter(f => f[2]).map(([slot, name, [s, x]]) => [slot, name, clamp(s, S0 + 2, S1 - 2), clamp(x, X0 + 2, X1 - 2), at(clamp(s, S0 + 2, S1 - 2), clamp(x, X0 + 2, X1 - 2))]);
  for (let s = S0 + 4; s < S1 - 4; s += 11) for (let x = X0 + 4; x < X1 - 4; x += 11) { const ps = s + rand(-4, 4), px = x + rand(-4, 4); if (kindAt(ps, px) === 'p' && clear(ps, px, 1)) Y.lamps.push([ps, px]); }
  TERR = null;
  L.content = function () {
    const paths = []; for (let s = S0 + 3; s < S1 - 3; s += 3) for (let x = X0 + 3; x < X1 - 3; x += 3) if (kindAt(s, x) === 'p' && !inSolid({ s, x, y: landAt(s, x) + .5 })) paths.push([s, x]);
    for (let i = 0; i < paths.length; i += 3) addApple(paths[i][0], paths[i][1], landAt(paths[i][0], paths[i][1]) + .8);
    for (const t of Y.sites) if (t.kind === 'house') { const [s, x] = by(t, 1.6, 1.1); addCrate(Math.random() < .3 ? 'q' : 'b', s, x); }
    for (const b of br) for (let r = -b.len / 2 + 2; r < b.len / 2 - 1; r += 2) addApple(b.cs + Math.cos(b.h) * r, b.cx + Math.sin(b.h) * r, b.y + .95);
  };
}
// the gorge's scenery
function buildRivFable(L, TH) {
  const Y = L.layout, T_ = L.terrain, first = scene.children.length, [S0, S1, X0, X1] = L.field, at = (s, x) => terrainAt(s, x, true);
  const pale = ps1(new THREE.MeshLambertMaterial({ map: TX.marble, color: 0xf4eedc })), gold = lam(0xb08a48, { emissive: 0x140c00 }), stoneT = 0xe8e2d0;
  const lamp = (p, s = 1.2) => { const g = glowSprite(0xffd890, s, .8); g.position.copy(p); scene.add(g); };
  const KC = { g: [.62, .86, .5], t: [.42, .6, .3], b: [.5, .72, .38], f: [.7, .9, .55], p: [1.18, 1.1, .96], s: [1.1, 1.02, .82], w: [.55, .58, .52], c: [.7, .6, .42] };
  groundMesh(T_, TX.meadow, (k, sl) => sl > 1.1 ? [.74, .72, .68] : KC[k] || KC.g);
  // the river running down the ravine, its surface just over the bed, and a floor far below everything
  wideFloor(TX.moss, 0x4a6a3a, 90, -6);
  { const W = T_.w, H = T_.h, D = T_.g, wy = new Float32Array(W * H), pos = [], uvs = [], idx = []; let n = 0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let m = 1e9; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const ii = clamp(i + di, 0, W - 1), jj = clamp(j + dj, 0, H - 1); if (D[jj * W + ii] === 'w') m = Math.min(m, T_.hs[jj * W + ii]); } wy[j * W + i] = m + .7; }
    const vi = new Map(), vtx = (i, j) => { const k = j * W + i; if (vi.has(k)) return vi.get(k); const p = tw(T_.cy - j, T_.cx - i, wy[k], _a); pos.push(p.x, p.y, p.z); uvs.push(i / 4, j / 4); vi.set(k, n); return n++; };
    for (let j = 0; j < H - 1; j++) for (let i = 0; i < W - 1; i++) { const ks = [j * W + i, j * W + i + 1, (j + 1) * W + i, (j + 1) * W + i + 1]; if (!ks.some(k => D[k] === 'w') || ks.some(k => wy[k] > 1e8)) continue; const a = vtx(i, j), b = vtx(i + 1, j), c = vtx(i, j + 1), d = vtx(i + 1, j + 1); idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
    const wt = TX.sea.clone(); wt.needsUpdate = true; wt.wrapS = wt.wrapT = THREE.RepeatWrapping; THEMES.rivendell.flow = wt;
    const w = new THREE.Mesh(g, new THREE.MeshPhongMaterial({ map: wt, color: 0x7ab8c0, specular: 0xfff0d0, shininess: 70, transparent: true, opacity: .85, side: THREE.DoubleSide })); w.userData.keep = true; scene.add(w);
    for (let k = 0; k < 40; k++) { const j = rand(0, H - 1) | 0, i = rand(0, W - 1) | 0; if (D[j * W + i] !== 'w') continue; const m = glowSprite(0xf0f8f4, rand(8, 16), .2); m.position.copy(tw(T_.cy - j, T_.cx - i, wy[j * W + i] + rand(.5, 2))); m.scale.y *= .35; m.userData.keep = true; scene.add(m); }
  }
  // wooded hills round about, so the edge of the land never shows
  const hills = [], hillM = ps1(new THREE.MeshLambertMaterial({ map: (() => { const t = TX.meadow.clone(); t.needsUpdate = true; t.repeat.set(6, 6); return t; })(), color: 0x6a8a58 }));
  for (let k = 0; k < 70; k++) { const side = k % 4, u = rand(0, 1), s = side === 0 ? S0 - rand(4, 24) : side === 1 ? S1 + rand(4, 24) : S0 + u * (S1 - S0), x = side === 2 ? X0 - rand(4, 24) : side === 3 ? X1 + rand(4, 24) : X0 + u * (X1 - X0); const ey = at(clamp(s, S0, S1), clamp(x, X0, X1)), r = rand(16, 30), p = tw(s, x, ey - r * .45); hills.push([p.x, p.y, p.z, r, r * rand(.6, .9), r]); }
  instanced(new THREE.SphereGeometry(1, 18, 12), hillM, hills);
  // the elves' buildings: Battle for Middle-earth's own if they're there, otherwise pale halls under golden roofs
  const OWN = { hall: ['rivrhall'], house: ['rivelhouse'], tower: ['rivbtower', 'rivrtower', 'rivgtower'], gazebo: ['rivgazebo'] }, SIZE = { hall: [20, 'w'], house: [10, 'w'], tower: [16, 'h'], gazebo: [7, 'w'] };
  const house = (s, x, w, d, y0, h, hd) => {
    const g = new THREE.Group(); place(g, s, x, y0, hd); scene.add(g);
    part(GEO_BOX, pale, g, 0, -1 + (h + 1) / 2, 0, w, h + 1, d);
    const roof = part(new THREE.ConeGeometry(1, 1, 4), gold, g, 0, h + Math.min(w, d) * .3, 0, w * .74, Math.min(w, d) * .6, d * .74); roof.rotation.y = Math.PI / 4;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) part(GEO.cyl, pale, g, sx * (w / 2 + .3), h / 2, sz * (d / 2 + .3), .22, h, .22);
    for (const z of [-d / 2 - .02, d / 2 + .02]) for (const xx of [-w / 4, w / 4]) part(GEO_BOX, bas(0xffe0a0), g, xx, h * .55, z, 1, 1.8, .05);
    g.updateMatrixWorld(true); lamp(g.localToWorld(new V3(0, h * .7, d / 2 + .6)), 1.3);
  };
  for (const t of Y.sites) {
    const names = propsOf(OWN[t.kind]), nm = names[(t.s * 7 + t.x * 3 & 15) % Math.max(1, names.length)];
    if (nm && propOne(nm, t.s, t.x, t.y, t.h, ...SIZE[t.kind])) continue;
    if (t.kind === 'tower') { const p = tw(t.s, t.x, t.y); part(new THREE.CylinderGeometry(1.6, 2, 13, 10), pale, scene, p.x, p.y + 6.5, p.z); part(GEO.cone, gold, scene, p.x, p.y + 15, p.z, 2.2, 4, 2.2); lamp(tw(t.s, t.x, t.y + 11), 1.6); }
    else if (t.kind === 'gazebo') { const p = tw(t.s, t.x, t.y); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; part(GEO.cyl, pale, scene, p.x + Math.cos(a) * 2.8, p.y + 1.7, p.z + Math.sin(a) * 2.8, .15, 3.4, .15); } part(new THREE.SphereGeometry(3.1, 18, 8, 0, TAU, 0, Math.PI / 2), gold, scene, p.x, p.y + 3.4, p.z); part(new THREE.CylinderGeometry(3, 3.2, .3, 20), pale, scene, p.x, p.y + .15, p.z); }
    else house(t.s, t.x, t.kind === 'hall' ? 16 : 7, t.kind === 'hall' ? 11 : 6, t.y, t.kind === 'hall' ? 8 : 5, t.h);
  }
  // the bridges: Battle for Middle-earth's elven bridge, or a pale stone span with a parapet and a lamp at each corner
  for (const b of Y.bridges) {
    if (!b.len) continue;
    const pr = PROPS.rivbridge && propOne('rivbridge', b.cs, b.cx, b.y, b.h, b.len, 'w');
    if (pr) {
      // walked on as the model is: its centre level with the bridge's height, its own deck laid into the walkway squares,
      // and rails at its sides (in place of the plain deck that was there for the built bridge)
      const tris = propTris(pr.g); let top = -Infinity; for (const tr of tris) for (const p of tr) if (Math.hypot(p[0] - b.cs, p[1] - b.cx) < 2.5 && p[2] > top) top = p[2];
      const dy = isFinite(top) ? b.y + .1 - top : 0; pr.g.position.y += dy;
      if (!L.deck) L.deck = newDeck(S0 - 2, X0 - 2, Math.ceil(X1 - X0) + 5, Math.ceil(S1 - S0) + 5);
      for (const [A, B, C] of tris) deckTri(L.deck, [A[0], A[1], A[2] + dy], [B[0], B[1], B[2] + dy], [C[0], C[1], C[2] + dy]);
      Y.blocks = L.layout.blocks = Y.blocks.filter(bk => !b.own.includes(bk));
      if (new URLSearchParams(location.search).get('propinfo')) console.log(`bridge at ${b.cs.toFixed(1)},${b.cx.toFixed(1)} height ${b.y.toFixed(1)} heading ${b.h.toFixed(2)} length ${b.len.toFixed(1)}`);
      const half = Math.min(pr.size.x, pr.size.z) / 2 - .4, ds = Math.cos(b.h), dx = Math.sin(b.h);
      for (let r = -b.len / 2 + 1.5; r <= b.len / 2 - 1.5; r += .6) for (const sd of [-1, 1]) { const s = b.cs + ds * r - dx * sd * half, x = b.cx + dx * r + ds * sd * half, dk = deckAt_(L.deck, s, x), y = dk > NO_DECK ? dk : b.y; Y.blocks.push([s - .2, s + .2, x - .2, x + .2, y + 1.1, 'wall', y - 2]); }
      continue;
    }
    const g = new THREE.Group(); place(g, b.cs, b.cx, b.y, b.h); scene.add(g);
    part(GEO_BOX, pale, g, 0, -.3, 0, 2.6, .9, b.len);
    for (const sx of [-1, 1]) { part(GEO_BOX, pale, g, sx * 1.6, .55, 0, .3, 1, b.len); for (const z of [-b.len / 2 + .3, b.len / 2 - .3]) { g.updateMatrixWorld(true); lamp(g.localToWorld(new V3(sx * 1.6, 1.4, z)), 1); } }
    for (let z = -b.len / 2 + 3; z < b.len / 2 - 2; z += 6) part(GEO_BOX, pale, g, 0, -2.4, z, 1.6, 3.4, .8);   // ribs under the deck
  }
  // the falls down the ravine, with spray where they land
  const ft = TX.falls.clone(); ft.needsUpdate = true; ft.repeat.set(1, 2); THEMES_FALLS.push(ft);
  const fallM = ps1(new THREE.MeshBasicMaterial({ map: ft, transparent: true, opacity: .85, side: THREE.DoubleSide }));
  const fallP = propsOf(['pmrivfalls01', 'pmrivfalls02']);
  Y.falls.forEach((f, i) => {
    const hgt = f.drop * 2 + 3;
    if (fallP.length) propOne(fallP[i % fallP.length], f.s, f.x, f.y, f.h, hgt, 'h');
    else { const m = new THREE.Mesh(new THREE.PlaneGeometry(4, hgt), fallM); place(m, f.s, f.x, f.y + hgt / 2, f.h); m.userData.keep = true; scene.add(m); }
    const sp = glowSprite(0xffffff, 6, .5); sp.position.copy(tw(f.s, f.x, f.y + .8)); scene.add(sp);
  });
  // the ruins: Fable's old walls and pillars as fallen elven stonework
  const wallP = propsOf(['rivopwall1', 'rivopwall2']);
  for (const u of Y.ruins) {
    if (u.len && wallP.length) { const pr = propOne(wallP[u.broken ? 1 % wallP.length : 0], u.s, u.x, u.y - .2, u.h, u.len); if (pr && u.broken) pr.g.rotation.z = rand(-.12, .12); continue; }
    const g = new THREE.Group(); place(g, u.s, u.x, u.y, u.h); scene.add(g);
    if (u.len) part(GEO_BOX, pale, g, 0, u.broken ? .5 : .9, 0, u.len, u.broken ? 1 : 1.8, .5);
    else { part(GEO.cyl, pale, g, 0, 1.6, 0, .3, 3.2, .3); part(GEO_BOX, pale, g, 0, 3.3, 0, .8, .25, .8); }
  }
  for (const u of Y.ruins) Y.blocks.push(u.len ? [u.s - .6, u.s + .6, u.x - .6, u.x + .6, u.y + 1] : [u.s - .4, u.s + .4, u.x - .4, u.x + .4, u.y + 3.4]);
  const rockP = propsOf(['pcliffchunk_m', 'prhobbitstone']);
  for (const r of Y.rocks) { if (rockP.length) { propOne(rockP[0], r.s, r.x, r.y - r.size * .2, rand(0, TAU), r.size * 2); continue; } const m = part(GEO.ico, lam(0x9a968a), scene, 0, 0, 0, r.size, r.size * .7, r.size * .9); tw(r.s, r.x, r.y + r.size * .3, m.position); m.rotation.set(rand(0, 3), rand(0, 3), 0); }
  // the steep sides of the gorge, faced with Rivendell's own cliffs where there are models for them
  const cliffP = propsOf(['prrivcliff01', 'prrivcliff02', 'prrivcliff03', 'prrivcliff04', 'prrivcliff05']), cliffs = cliffP.map(() => []);
  if (cliffP.length) for (let s = S0 + 3; s < S1 - 3; s += 7) for (let x = X0 + 3; x < X1 - 3; x += 7) {
    const ps = s + rand(-2, 2), px = x + rand(-2, 2), gs_ = at(ps + 1, px) - at(ps - 1, px), gx = at(ps, px + 1) - at(ps, px - 1), sl = Math.hypot(gs_, gx) / 2;
    if (sl < .9) continue; const p = tw(ps, px, at(ps, px) - 2.5); cliffs[Math.abs(ps * 3 + px | 0) % cliffP.length].push([p.x, p.y, p.z, rand(4, 7), -Math.atan2(-gx, -gs_) + rand(-.3, .3)]);
  }
  cliffP.forEach((n, i) => propScatter(n, cliffs[i] || []));
  // lanterns along the paths
  const wood = lam(0x8a6a40);
  for (const [s, x] of Y.lamps) { const p = tw(s, x, at(s, x)); part(GEO.cyl, wood, scene, p.x, p.y + 1.1, p.z, .07, 2.2, .07); lamp(tw(s, x, at(s, x) + 2.3)); L.torches.push({ s, p: tw(s, x, at(s, x) + 2.3) }); }
  // the elven woods: golden mallorns and tall elven trees where Fable's ground says the trees grow, grass and flowers between
  const free = (s, x, r) => !Y.blocks.some(b => s > b[0] - r && s < b[1] + r && x > b[2] - r && x < b[3] + r) && !Y.sites.some(t => Math.hypot(s - t.s, x - t.x) < t.r + r + 1) && Math.hypot(s - L.start[0], x - L.start[1]) > 5 && !Y.fellowship.some(f => Math.hypot(f[2] - s, f[3] - x) < r + 1.5);
  const treeP = propsOf(['ptlothlorien_1', 'ptlothlorien_2', 'ptelvnwood01', 'ptelvnwood02']), trees = [], trunks = [], crowns = [], tufts = [], blooms = [], grassP = propsOf(['ptelvengrassa', 'ptelvengrassb', 'ptelvengrassc']), grass = [];
  const leaf = [0xe0a030, 0xd86a20, 0xe8c840, 0x8ab040], flowers = [0xff6a8a, 0xffd040, 0xffffff, 0xb070ff, 0xff8a40];
  for (let s = S0 + 1; s < S1 - 1; s += 1.5) for (let x = X0 + 1; x < X1 - 1; x += 1.5) {
    const ss = s + rand(-.6, .6), xx = x + rand(-.6, .6), k = Y.kindAt(ss, xx), y = at(ss, xx), p = tw(ss, xx, y); if (k === 'w' || k === 'p') continue;
    const dense = k === 't' ? .22 : k === 'b' ? .05 : .012;
    if (Math.random() < dense && free(ss, xx, 2.5)) {
      Y.blocks.push([ss - .5, ss + .5, xx - .5, xx + .5, y + 6]);
      if (treeP.length) trees.push([p.x, p.y, p.z, rand(11, 18), rand(0, TAU)]);
      else { const kk = rand(1.2, 2); trunks.push([p.x, p.y + 1.5 * kk, p.z, .25 * kk, 3 * kk, .25 * kk]); crowns.push([p.x, p.y + 3.6 * kk, p.z, 1.6 * kk, 1.4 * kk, 1.6 * kk, 0, leaf[(ss * 5 + xx | 0) & 3]]); }
    } else if (Math.random() < .6 && free(ss, xx, .3)) { tufts.push([p.x, p.y, p.z, rand(.8, 1.5), rand(0, TAU), 0xffffff, rand(.8, 1.1)]); if (Math.random() < .08) blooms.push([p.x, p.y + .2, p.z, rand(.09, .15), 0, flowers[Math.abs(ss * 3 + xx | 0) % 5]]); if (grassP.length && Math.random() < .06) grass.push([p.x, p.y, p.z, rand(.5, .9), rand(0, TAU)]); }
  }
  treeP.forEach((n, q) => propScatter(n, trees.filter((_, i) => i % treeP.length === q)));
  grassP.forEach((n, q) => propScatter(n, grass.filter((_, i) => i % grassP.length === q), 'h', true));
  if (trunks.length) { instanced(GEO.cyl, lam(0x6a5038), trunks); const cm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), lam(0xffffff), crowns.length), cc = new THREE.Color(); crowns.forEach((c, i) => { _m4.compose(_a.set(c[0], c[1], c[2]), _q.identity(), _sc.set(c[3], c[4], c[5])); cm.setMatrixAt(i, _m4); cm.setColorAt(i, cc.setHex(c[7])); }); cm.frustumCulled = false; cm.userData.cast = true; scene.add(cm); }
  scatter(tuftGeo(), lam(0xffffff, { vc: true, side: THREE.DoubleSide }), tufts, true);
  scatter(new THREE.IcosahedronGeometry(1, 0), lam(0xffffff), blooms, true);
  bakeScenery(scene.children.slice(first));
}
