'use strict';
// =====================================================================
//  THE BRIDGE OF KHAZAD-DÛM and THE FALL: Moria's second and third parts, Kingdom Hearts levels like Helm's Deep.
//  The bridge: goblins on the ledge, then out along the narrow bridge over the abyss to face the Balrog at its far end,
//  head on. Beaten, he's held at the bridge: YOU SHALL NOT PASS! Gandalf strikes the bridge in a blaze of light, it breaks
//  under the Balrog, and as he falls his whip catches Gandalf and drags him down too. Then the fall: down and down the
//  shaft under Moria, fighting the Balrog as they fall.
// =====================================================================
function khazadLayout() {
  // the way in: a colossal pillared hall, a gateway, a second great round chamber, another gateway, then the ledge and the abyss with the bridge across it
  const plazas = [
    { s: -104, x: 0, y: 0, r: 13, waves: [['o', 'o', 'o', 'o'], ['a', 'o', 'o', 'u'], ['s', 'o', 'a', 'o']], names: ['', 'CROSSBOWS AMONG THE PILLARS!', 'SHIELDS!'], title: 'THE HALLS OF DWARROWDELF', noAdds: true, open: true },
    { s: -49, x: 0, y: 0, r: 11, waves: [['o', 'o', 'u', 'a'], ['p', 'o', 'u', 'a', 'o']], names: ['', 'PIKES!'], title: 'THE FIRST DEEP', noAdds: true, open: true },
    { s: -14, x: 0, y: 0, r: 8.5, waves: [['o', 'o', 'o', 'o'], ['o', 'o', 'u', 'o', 'o']], title: 'THE GOBLINS OF MORIA', noAdds: true, open: true },
    { s: 40, x: 0, y: 0, r: 10, waves: [['B']], title: "DURIN'S BANE!", boss: true, last: true, breach: [57, 0], bossTo: [54, 0], bossHp: 900, noAdds: true,
      bound: (s, x) => s > 31 && s < 57.5 && Math.abs(x) < .6 },   // (he stands on the bridge itself, and comes along it at you)
  ];
  const WH = 40, walls = [
    [-136, -132, -30, 30], [-132, -80, 26, 30], [-132, -80, -30, -26], [-82, -80, 10.5, 26], [-82, -80, -26, -10.5], [-80, -68, 10.5, 30], [-80, -68, -30, -10.5],
    [-68, -30, 20, 30], [-68, -30, -30, -20], [-30, -24, 17, 30], [-30, -24, -30, -17],   // (the chamber's north face stands wide open on the ledge: the bridge is in sight all down the halls)
  ], pil = [], blocks = walls.map(w => [w[0], w[1], w[2], w[3], WH, 'wall', -9]);
  for (let s = -126; s <= -86; s += 13.3) for (const x of [-12, 12]) pil.push([s, x, 2.4]);
  for (let k = 0; k < 8; k++) { const a = (k + .5) / 8 * TAU; if (Math.abs(Math.cos(a)) > .92) continue; pil.push([-49 + Math.cos(a) * 14.5, Math.sin(a) * 14.5, 1.9]); }
  for (const [s, x, r] of pil) blocks.push([s - r * .8, s + r * .8, x - r * .8, x + r * .8, WH, 'wall', -9]);
  for (const sd of [-1, 1]) { blocks.push([-24, -2, sd > 0 ? 16 : -17, sd > 0 ? 17 : -16, 3, 'wall', -9], [58, 82, sd > 0 ? 11 : -12, sd > 0 ? 12 : -11, 3, 'wall', -9]); }
  return { field: [-136, 82, -30, 30], start: [-129, 0], noFloor: true, camBlocks: true, layout: { blocks, walls, pil, plazas } };
}
function khazadContent(L) {
  const Y = L.layout;
  Y.segSol = []; for (let s = -2; s < 58; s++) Y.segSol.push({ s, b: solid(s, s + 1, -1.6, 1.6, -6, 0, 'floor') });   // (the bridge, a metre at a time: it breaks)
  if (Y.ut) solid(-26, -2, -12, 12, -8, 0, 'floor'); else { solid(-136, -2, -17, 17, -8, 0, 'floor'); solid(-136, -24, -30, -17, -8, 0, 'floor'); solid(-136, -24, 17, 30, -8, 0, 'floor'); } solid(58, 82, -12, 12, -8, 0, 'floor');
  solid(-2, 58, 1.6, 2.4, -6, 2.6, 'wall'); solid(-2, 58, -2.4, -1.6, -6, 2.6, 'wall');   // (no rails on the bridge, but you can't step off it)
  for (const g of THEMES.khazad.segs || []) { g.m.position.copy(g.p); g.m.rotation.copy(g.r); g.vy = 0; g.fall = false; g.m.visible = true; }
  for (const [k, s, x] of [['b', -122, 20], ['q', -122, -20], ['b', -90, 20], ['su', -90, -20], ['q', -60, 13], ['b', -60, -13], ['su', -38, 13], ['b', -20, 7], ['q', -20, -7], ['su', -8, 8], ['b', -8, -8]]) addCrate(k, s, x, 0, 4);
  if (!Y.ut) { for (let s = -128; s < -84; s += 5) addApple(s, 0, .8); for (let s = -76; s < -28; s += 5) addApple(s, 0, .8); }
  for (let s = 2; s < 28; s += 3) addApple(s, 0, .8);
}
// the Bridge of Khazad-dûm in CTF-BridgeOfFate's stone and light (only on your own computer: levels/ut/bridgeoffate.json): the same halls and fights, their floors and walls in the
// map's pictures, its great pillars, arches and lamps, the one bridge in the shape of its own, and its pillars and cliffs standing in the abyss. The light is baked into every
// face as Unreal bakes it, from lamps of the map's own two colours (amber lamplight, deep blue from above), in its own warm grey fog
function buildKhazadUT(L, TH, U) {
  const first = scene.children.length, Y = L.layout, K = { img: U.img, pieces: {} }, sky = TH.env;
  for (const n in U.pieces) { const p = U.pieces[n]; K.pieces[n.split('.').pop()] = { parts: p.parts, b: p.b.map(v => v * UTM_SC) }; }
  const A_ = 'ArboreaArchitecture.', WALL = A_ + 'Walls.wal44ar', FLR = A_ + 'Floors.flr51ar', BASE = A_ + 'Bases.bas04ar', TRIM = A_ + 'Bases.wal12ar', tone = [1.2, .82];
  Object.assign(TH.env, { fog: [30, 200], fogC: 0x302e38 }); const amber = utLightCol(32, 96), blue = utLightCol(176, 192), AMB = new THREE.Color(.2, .185, .18);
  const LT = []; const lamp = (s, x, y, b = .62, R = 15.5) => LT.push({ s, x, y, c: amber.clone().multiplyScalar(b), R }), fill = (s, x, y, b = .5, R = 34) => LT.push({ s, x, y, c: blue.clone().multiplyScalar(b), R });
  const lamps = []; for (const [s, x, r] of Y.pil) { const a = s > -70 ? Math.atan2(-x, -49 - s) : x > 0 ? -Math.PI / 2 : Math.PI / 2; lamps.push([s + Math.cos(a) * (r + .5), x + Math.sin(a) * (r + .5), 5, a]); }
  for (const s of [-129, -112.7, -99.3, -86]) for (const x of [-25.6, 25.6]) lamps.push([s, x, 6, x > 0 ? -Math.PI / 2 : Math.PI / 2]);
  for (const x of [-10.2, 10.2]) lamps.push([-74, x, 5, x > 0 ? -Math.PI / 2 : Math.PI / 2]); for (const x of [-15.5, 15.5]) for (const s of [-20, -6]) lamps.push([s, x, 3.2, 0]); for (const x of [-9, 9]) for (const s of [62, 76]) lamps.push([s, x, 3.2, 0]);
  for (const [s, x, y] of lamps) lamp(s, x, y); lamp(-49, 0, 1.5, 1.1, 22);
  for (let s = -128; s <= -86; s += 14) fill(s, 0, 26); fill(-49, 0, 28, .6); for (let s = -20; s <= 84; s += 13) { fill(s, 0, 26, .6, 46); fill(s, 34, -8, .5, 44); fill(s, -34, -8, .5, 44); } for (let s = 0; s < 60; s += 15) LT.push({ s, x: 0, y: -62, c: new THREE.Color(1, .32, .08), R: 70 });
  const C = new THREE.Color(), light = (s, x, y, nx, ny, ns) => { C.copy(AMB); for (const l of LT) { const ds = l.s - s, dx = l.x - x, dy = l.y - y; if (ds > l.R || ds < -l.R || dx > l.R || dx < -l.R || dy > l.R || dy < -l.R) continue; const d = Math.hypot(ds, dx, dy); if (d > l.R) continue; const n = d > .5 ? Math.max(0, (ds * ns + dx * nx + dy * ny) / d) * .7 + .3 : 1, f = 1 - d / l.R, k = f * f * n * 1.35; C.r += l.c.r * k; C.g += l.c.g * k; C.b += l.c.b * k; } C.r = Math.min(C.r, 1.25); C.g = Math.min(C.g, 1.25); C.b = Math.min(C.b, 1.25); return C; };
  // faces, gathered by picture
  const BUF = {}, buf = n => BUF[n] || (BUF[n] = { p: [], u: [], c: [] }), v3 = new V3();
  const vert = (B, s, x, y, u, v, nx, ny, ns) => { const q = tw(s, x, y, v3); B.p.push(q.x, q.y, q.z); B.u.push(u, v); const c = light(s, x, y, nx, ny, ns); B.c.push(c.r, c.g, c.b); };
  // a flat face in squares of about 2 m: from a corner [s, x, y] along A and along B, facing n ([s, x, y])
  const face = (tex, o, A, B, n, rep = 5.12) => { const la = Math.hypot(...A), lb = Math.hypot(...B), na = Math.max(1, Math.ceil(la / 2)), nb = Math.max(1, Math.ceil(lb / 2)), G = buf(tex), pt = (i, j) => [0, 1, 2].map(k => o[k] + A[k] * i / na + B[k] * j / nb);
    for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) { const q = pt(i + a, j + b); vert(G, q[0], q[1], q[2], (i + a) / na * la / rep, (j + b) / nb * lb / rep, n[1], n[2], n[0]); } };
  const box = (tex, s0, s1, x0, x1, y0, y1, topTex) => { face(tex, [s0, x0, y0], [0, x1 - x0, 0], [0, 0, y1 - y0], [-1, 0, 0]); face(tex, [s1, x0, y0], [0, x1 - x0, 0], [0, 0, y1 - y0], [1, 0, 0]); face(tex, [s0, x0, y0], [s1 - s0, 0, 0], [0, 0, y1 - y0], [0, -1, 0]); face(tex, [s0, x1, y0], [s1 - s0, 0, 0], [0, 0, y1 - y0], [0, 1, 0]); face(topTex || tex, [s0, x0, y1], [s1 - s0, 0, 0], [0, x1 - x0, 0], [0, 0, 1]); face(tex, [s0, x0, y0], [s1 - s0, 0, 0], [0, x1 - x0, 0], [0, 0, -1]); };
  // one of the map's pieces, its light baked where it stands (its foot at y; sc: across, up, along)
  const O3 = new THREE.Object3D(), nv = new V3(); const piece = (name, s, x, y, h, sc, rename) => { const p = K.pieces[name]; if (!p) return; const S3 = Array.isArray(sc) ? sc : [sc, sc, sc]; tw(s, x, y - p.b[2] * S3[1], O3.position); O3.rotation.set(0, h, 0); O3.scale.set(...S3); O3.updateMatrix(); const nm = new THREE.Matrix3().getNormalMatrix(O3.matrix);
    for (const q of p.parts) { const P0 = q.geo.attributes.position, N0 = q.geo.attributes.normal, U0 = q.geo.attributes.uv, G = buf(rename || q.tex); for (let i = 0; i < P0.count; i++) { v3.fromBufferAttribute(P0, i).applyMatrix4(O3.matrix); nv.fromBufferAttribute(N0, i).applyMatrix3(nm).normalize(); const X = v3.x, Yy = v3.y, Z = v3.z; G.p.push(X, Yy, Z); G.u.push(U0.getX(i), U0.getY(i)); const c = light(Z - CZ, CX + R - X, Yy - Y0, -nv.x, nv.y, nv.z); G.c.push(c.r, c.g, c.b); } } };
  // the halls: floors laid in the map's flags with a dark border, walls with a plinth, a ceiling lost in shadow
  face(FLR, [-132, -26, 0], [52, 0, 0], [0, 52, 0], [0, 0, 1], 5.12); face(FLR, [-80, -10.5, 0], [12, 0, 0], [0, 21, 0], [0, 0, 1]); face(FLR, [-68, -20, 0], [44, 0, 0], [0, 40, 0], [0, 0, 1]); box(WALL, -24, -2, -17, 17, -30, 0, FLR); box(WALL, 58, 82, -12, 12, -30, 0, FLR);
  for (const x of [-12, 12]) face(BASE, [-132, x - 2.8, .012], [52, 0, 0], [0, 5.6, 0], [0, 0, 1], 2.56);   // (a border down each line of pillars)
  for (const [s0, s1, x0, x1] of Y.walls) { box(WALL, s0, s1, x0, x1, 0, 38); box(BASE, s0 - .25, s1 + .25, x0 - .25, x1 + .25, 0, 2.2); box(TRIM, s0 - .2, s1 + .2, x0 - .2, x1 + .2, 11, 12); }
  for (const [s0, s1, hw] of [[-136, -80, 30], [-80, -68, 12], [-68, -24, 22]]) face(WALL, [s0, -hw, 36], [s1 - s0, 0, 0], [0, hw * 2, 0], [0, 0, -1]);
  box(WALL, -82, -68, -10.5, 10.5, 17, 38); box(WALL, -30, -24, -17, 17, 25, 38);   // (over the passage and the great north opening)
  for (const s of [-81.6, -68.4]) piece('ArchA', s, 0, 0, 0, [32 / 15.36, 18 / 32, 1], TRIM); for (const s of [-29.6, -24.6]) piece('ArchA', s, 0, 0, 0, [52 / 15.36, 27 / 32, 1.2], TRIM);
  // the pillars, the arches from each to the next, the lamps
  for (const [s, x, r] of Y.pil) { piece('PillarG1', s, x, 0, 0, [r * 2.05 / 11.5, 36 / 53.8, r * 2.05 / 11.5]); box(BASE, s - r * 1.15, s + r * 1.15, x - r * 1.15, x + r * 1.15, 0, .5); }
  for (let s = -126; s <= -86; s += 13.3) piece('ArchA', s, 0, 4, 0, [30 / 15.36, 1, 1.4], TRIM);
  for (let s = -119.35; s <= -92; s += 13.3) for (const x of [-12, 12]) piece('ArchA', s, x, 8, Math.PI / 2, [16 / 15.36, .8, 1], TRIM);
  for (const s of [-119.4, -106.1, -92.8]) for (const x of [-25.4, 25.4]) piece('PillarG2', s, x, 0, x > 0 ? -Math.PI / 2 : Math.PI / 2, [.8, 2.2, .7]);
  for (const [s, x, y, a] of lamps) { if (s > -24) { piece('PillarG2', s, x, 0, 0, [.32, .24, .5]); } else piece('Misclight01AR', s, x, y, a, .8); const g = glowSprite('#' + amber.getHexString(), 3.6, .6); tw(s, x, y + 1, g.position); scene.add(g); }
  for (const [s0, s1, hw] of [[-24, -2, 16.5], [58, 82, 11.5]]) for (const sd of [-1, 1]) { box(BASE, s0, s1, sd * hw - .5, sd * hw + .5, 0, 1.2); for (let s = s0 + 1.3; s < s1; s += 3.4) piece('colAcolumn05AR', s, sd * hw, 1.2, 0, [.4, .5, .4]); }
  // the abyss: the map's great pillars rising out of it past sight, its cliffs to either side
  for (let s = -10; s <= 84; s += 23) for (const x of [-24, 24, -47, 47]) for (const y of [-64, -10.2]) piece('PillarG1', s + (Math.abs(x) > 30 ? 11 : 0), x, y, 0, [.72, 1, .72]);
  for (const sd of [-1, 1]) for (const s of [-10, 90]) piece('Terrain_Sides_G2', s, sd * 92, -95, Math.PI / 2, [.45, .62, sd * .3]);
  box(WALL, 82, 86, -60, 60, -30, 60); box(WALL, -24.2, -23.8, -70, -17, -60, 40); box(WALL, -24.2, -23.8, 17, 70, -60, 40);
  for (const n in BUF) { const B = BUF[n], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(B.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(B.c, 3)); const t = utTex(K, n, tone); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t || TX.hdStone, vertexColors: true, side: THREE.DoubleSide })); m.frustumCulled = false; m.userData.keep = true; scene.add(m); }
  // the bridge, the map's own in shape: its arch, levelled along the top to fight on and made narrow, a metre at a time (it breaks)
  TH.segs = []; const segT = {}, BR = K.pieces.Bridge2 || K.pieces.BridgeG2, tris = []; if (BR) for (const q of BR.parts) { const p = q.geo.attributes.position; for (let i = 0; i < p.count; i += 3) tris.push([0, 1, 2].map(k => { const al = p.getZ(i + k), u = Math.min(1, Math.abs(al) / 30); let ac = p.getX(i + k) * .42, y = p.getY(i + k) - 4.75 * (1 - u * u * u); if (y > -1.1) y = 0; return [al + 28, ac, Math.min(0, y)]; })); }
  const cutT = (a, b, c, d = 0) => { const l = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (d < 6 && Math.max(l(a, b), l(b, c), l(c, a)) > 1.3) { const m = (p, q) => p.map((v, k) => (v + q[k]) / 2), ab = m(a, b), bc = m(b, c), ca = m(c, a); cutT(a, ab, ca, d + 1); cutT(ab, b, bc, d + 1); cutT(ca, bc, c, d + 1); cutT(ab, bc, ca, d + 1); return; } const s = clamp(Math.floor((a[0] + b[0] + c[0]) / 3), -2, 57); (segT[s] = segT[s] || []).push(a, b, c); };
  for (const T3 of tris) cutT(...T3); const bt = utTex(K, TRIM, tone) || TX.hdStone, bm = new THREE.MeshBasicMaterial({ map: bt, vertexColors: true, side: THREE.DoubleSide });
  for (let s = -2; s < 58; s++) { const G = { p: [], u: [], c: [] }, o = tw(s + .5, 0, 0, new V3()), add = (a, b, c) => { const e1 = [0, 1, 2].map(k => b[k] - a[k]), e2 = [0, 1, 2].map(k => c[k] - a[k]), n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], l = Math.hypot(...n) || 1, sg = n[2] < 0 && a[2] > -.2 ? -1 : 1; for (const q of [a, b, c]) { tw(q[0], q[1], q[2], v3); G.p.push(v3.x - o.x, v3.y - o.y, v3.z - o.z); const flat = Math.abs(n[2]) / l > .6; G.u.push(flat ? q[1] / 3.2 : q[0] / 3.2, flat ? q[0] / 3.2 : q[2] / 3.2); const k = light(q[0], q[1], q[2] + .3, sg * n[1] / l, sg * n[2] / l, sg * n[0] / l); G.c.push(k.r * 1.15, k.g * 1.15, k.b * 1.15); } };
    const B = (x0, x1, y0, y1) => { const P8 = (i, j, k) => [s + i * 1.02, j ? x1 : x0, k ? y1 : y0]; for (const [a, b, c, d] of [[P8(0, 0, 1), P8(1, 0, 1), P8(1, 1, 1), P8(0, 1, 1)], [P8(0, 0, 0), P8(1, 0, 0), P8(1, 1, 0), P8(0, 1, 0)], [P8(0, 0, 0), P8(1, 0, 0), P8(1, 0, 1), P8(0, 0, 1)], [P8(0, 1, 0), P8(1, 1, 0), P8(1, 1, 1), P8(0, 1, 1)], [P8(0, 0, 0), P8(0, 1, 0), P8(0, 1, 1), P8(0, 0, 1)], [P8(1, 0, 0), P8(1, 1, 0), P8(1, 1, 1), P8(1, 0, 1)]]) { add(a, b, c); add(a, c, d); } };
    B(-1.62, 1.62, -.75, 0); B(-1.8, -1.6, -1, .12); B(1.6, 1.8, -1, .12); const L_ = segT[s] || []; for (let i = 0; i < L_.length; i += 3) add(L_[i], L_[i + 1], L_[i + 2]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(G.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(G.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(G.c, 3)); const m = new THREE.Mesh(g, bm); m.position.copy(o); m.userData.keep = true; scene.add(m); TH.segs.push({ m, s, p: m.position.clone(), r: m.rotation.clone(), vy: 0 }); }
  // the hearth in the round chamber, shafts of cold light from above, fires far below, braziers
  { const q = tw(-49, 0, .03), r0 = part(new THREE.RingGeometry(3.4, 5.6, 28), lam(0x3a3630), scene, q.x, q.y, q.z); r0.rotation.x = -Math.PI / 2; const h = part(new THREE.CircleGeometry(3.4, 24), new THREE.MeshBasicMaterial({ color: 0xff7a20 }), scene, q.x, q.y + .01, q.z); h.rotation.x = -Math.PI / 2; const gh = glowSprite(0xff7a20, 14, .6); gh.position.set(q.x, 1, q.z); scene.add(gh); TH.hearth = [-49, 0]; }
  for (const [s, x, w, op] of [[-106, 19, 4, .05], [-92.9, -19, 4, .05], [-49, 12, 3.5, .05], [-49, -12, 3.5, .05], [28, 14, 7, .05]]) { const m = new THREE.Mesh(new THREE.ConeGeometry(w, 36, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0x8ab0ff, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); tw(s, x, 17.8, m.position); m.userData.keep = true; scene.add(m); }
  for (let k = 0; k < 16; k++) { const g = glowSprite(0xff4a10, rand(40, 80), .4); tw(rand(-10, 80), rand(-40, 40), rand(-90, -60), g.position); g.userData.keep = true; g.material.fog = false; scene.add(g); }
  TH.braz = []; for (const [s, x] of [[-129, 8], [-129, -8], [-84, 8], [-84, -8], [-64, 15], [-64, -15], [-34, 15], [-34, -15], [-4, 5], [-4, -5], [60, 4], [60, -4]]) { const p = tw(s, x, 0); part(new THREE.CylinderGeometry(.55, .35, 1.3, 8), lam(0x2a2226), scene, p.x, .65, p.z); const gl = glowSprite(0xff8a30, 5, .65); gl.position.set(p.x, 1.8, p.z); scene.add(gl); TH.braz.push([s, x]); }
  { const d = new THREE.Mesh(GEO_BOX, lam(0x050405)); tw(81.9, 0, 4, d.position); d.scale.set(6, 8, .3); scene.add(d); }
  bakeScenery(scene.children.slice(first));
}
function buildKhazad(L, TH) {
  if (UTM.bridgeoffate && UTM.bridgeoffate.pieces) { buildKhazadUT(L, TH, UTM.bridgeoffate); return; }
  const first = scene.children.length, sky = TH.env, Y = L.layout;
  const rock = surf(TX.hdRock, { sky, color: 0x4a4a54, rough: .7, bump: 2.6, env: .3, tri: 4 }), stone = surf(TX.hdStone, { sky, color: 0x77727e, rough: .6, bump: 3, env: .4, tri: 2.2 }), stoneL = surf(TX.hdStone, { sky, color: 0x9a96a2, rough: .55, bump: 3, env: .45, tri: 2.2 }), iron = lam(0x1a1a20), flag = surf(TX.hdFlag || TX.hdStone, { sky, color: 0x8a8690, rough: .45, bump: 2.5, env: .6, tri: 3 });
  // the floors of the halls, polished by the feet of dwarves; the two ledges falling away into the dark
  for (const [s0, s1, x0, x1] of [...(Y.ut ? [] : [[-136, -24, -30, 30]]), [-24, -2, -17, 17], [58, 82, -12, 12]]) { const m = new THREE.Mesh(GEO_BOX, s0 < -30 ? flag : rock); tw((s0 + s1) / 2, (x0 + x1) / 2, -14, m.position); m.scale.set(x1 - x0, 28, s1 - s0); scene.add(m); }
  // the walls, sheer into the dark, a band of carved lozenges and a line of cold blue runes along them
  const band = (() => { const t = mkTex(256, 64, c => { c.fillStyle = '#16161e'; c.fillRect(0, 0, 256, 64); c.strokeStyle = '#6a6a78'; c.lineWidth = 3; for (let i = 0; i < 8; i++) { const x = i * 32 + 16; c.beginPath(); c.moveTo(x, 6); c.lineTo(x + 13, 32); c.lineTo(x, 58); c.lineTo(x - 13, 32); c.closePath(); c.stroke(); } c.strokeStyle = '#7ad0ff'; c.lineWidth = 2; c.shadowColor = '#4ab0ff'; c.shadowBlur = 6; for (let i = 0; i < 8; i++) { const x = i * 32 + 16; c.beginPath(); c.moveTo(x, 22); c.lineTo(x, 42); c.moveTo(x - 5, 26); c.lineTo(x + 5, 38); c.stroke(); } }); t.magFilter = THREE.LinearFilter; return t; })();
  const bandM = new THREE.MeshBasicMaterial({ map: band });
  for (const [s0, s1, x0, x1] of Y.walls) { const m = new THREE.Mesh(GEO_BOX, stone); tw((s0 + s1) / 2, (x0 + x1) / 2, 15, m.position); m.scale.set(x1 - x0, 50, s1 - s0); scene.add(m);
    const lenS = s1 - s0, lenX = x1 - x0; if (Math.max(lenS, lenX) > 6) { const q = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), bandM); tw((s0 + s1) / 2, (x0 + x1) / 2, 7.4, q.position); q.scale.set(lenX + .06, 1.4, lenS + .06); q.userData.keep = true; band.repeat.set(1, 1); scene.add(q); } }
  // the roof, lost in shadow, with great ribs of stone springing from pillar to pillar
  if (!Y.ut) for (const [s0, s1, hw] of [[-136, -80, 30], [-80, -68, 8], [-68, -28, 22], [-28, -24, 8]]) { const q = tw((s0 + s1) / 2, 0, 37); part(GEO_BOX, lam(0x08080c), scene, q.x, q.y, q.z, hw * 2, 2, s1 - s0); }
  if (!Y.ut) for (let s = -126; s <= -86; s += 13.3) { const q = tw(s, 0, 15), rb = part(new THREE.TorusGeometry(19, .9, 8, 26, Math.PI), stone, scene, q.x, q.y, q.z, 1, 1.05, 1); const q2 = tw(s, 12, 26), q3 = tw(s, -12, 26); for (const p of [q2, q3]) part(new THREE.TorusGeometry(6, .5, 6, 16, Math.PI), stone, scene, p.x, p.y, p.z); }
  if (!Y.ut) for (let s = -119.5; s <= -92; s += 13.3) for (const x of [-12, 12]) { const q = tw(s, x, 21), a = part(new THREE.TorusGeometry(6.6, .55, 6, 16, Math.PI), stone, scene, q.x, q.y, q.z); a.rotation.y = Math.PI / 2; }
  // the pillars: great shafts, each on a stepped foot, flaring at the top into the ribs
  for (const [s, x, r] of Y.pil) { const q = tw(s, x, 0); part(new THREE.CylinderGeometry(r, r * 1.05, 34, 8), stone, scene, q.x, 17, q.z); part(new THREE.CylinderGeometry(r * 1.35, r * 1.5, 1.1, 8), stoneL, scene, q.x, .55, q.z); part(new THREE.CylinderGeometry(r * 1.18, r * 1.35, .8, 8), stoneL, scene, q.x, 1.5, q.z); part(new THREE.CylinderGeometry(r * 1.9, r, 4, 8), stoneL, scene, q.x, 25, q.z); part(new THREE.CylinderGeometry(r * 1.1, r * 1.1, .4, 8), lam(0x40506a, { emissive: 0x18283a }), scene, q.x, 8, q.z); }
  // the kings of the dwarves, hewn from the rock, leaning on their axes down each side of the great hall
  const statue = (s, x, f) => { const g = new THREE.Group(); place(g, s, x, 0, f); scene.add(g); part(GEO_BOX, stoneL, g, 0, .9, 0, 5, 1.8, 4); part(new THREE.CylinderGeometry(1.5, 2.2, 8, 8), stone, g, 0, 5.8, 0); part(GEO_BOX, stone, g, 0, 10.5, 0, 4.6, 2.2, 2.6); part(GEO.sph, stoneL, g, 0, 12.8, .2, 1.3, 1.45, 1.3); const bd = part(GEO.cone, stoneL, g, 0, 10.6, 1.1, 1.05, 3.2, .45); bd.rotation.x = Math.PI; part(new THREE.CylinderGeometry(1.45, 1.55, .9, 8), stoneL, g, 0, 13.8, .1); part(GEO.cyl, stone, g, 0, 7, 2.1, .32, 11, .32); part(GEO_BOX, stoneL, g, 0, 11.7, 2.1, 3, 2.1, .3); for (const sx of [-1, 1]) part(new THREE.CylinderGeometry(.75, .65, 4.6, 7), stone, g, sx * 1.2, 9.2, 1.1).rotation.x = -.42; };
  if (!Y.ut) for (const s of [-119.5, -106.2, -92.9]) { statue(s, 24.8, -Math.PI / 2); statue(s, -24.8, Math.PI / 2); }
  // the gateways: tall arched portals between the halls
  const gate = (s, hw, h) => { const g = new THREE.Group(); place(g, s, 0, 0); scene.add(g); for (const sx of [-1, 1]) { part(GEO_BOX, stoneL, g, sx * (hw + 1), h / 2, 0, 2, h, 2.6); part(GEO_BOX, stone, g, sx * (hw + 1), .5, 0, 2.8, 1, 3.2); } const a = part(new THREE.TorusGeometry(hw + .5, 1, 8, 20, Math.PI), stoneL, g, 0, h, 0); part(GEO_BOX, stone, g, 0, h + hw + 2.4, 0, hw * 2 + 8, 3, 2.6); const gl = part(GEO_BOX, new THREE.MeshBasicMaterial({ color: 0x7ad0ff }), g, 0, h + hw + 1.2, 1.32, 2, .3, .06); };
  if (!Y.ut) { gate(-80.5, 10, 12); gate(-68.5, 10, 12); } gate(-.6, 8, 12);
  // the round chamber: a ring of steps sunk round a hearth of old fire in the floor, galleries high on its walls
  if (!Y.ut) { const q = tw(-49, 0, .02); const r0 = part(new THREE.RingGeometry(3.4, 5.6, 28), lam(0x2a2a30), scene, q.x, q.y, q.z); r0.rotation.x = -Math.PI / 2; const h = part(new THREE.CircleGeometry(3.4, 24), new THREE.MeshBasicMaterial({ color: 0xff7a20 }), scene, q.x, q.y + .01, q.z); h.rotation.x = -Math.PI / 2; const gh = glowSprite(0xff7a20, 14, .6); gh.position.set(q.x, 1, q.z); scene.add(gh); TH.hearth = [-49, 0];
    for (const yb of [14, 24]) for (let k = 0; k < 24; k++) { const a = k / 24 * TAU, s = -49 + Math.cos(a) * 18.5, x = Math.sin(a) * 18.5, p = tw(s, x, yb); part(GEO_BOX, stone, scene, p.x, p.y, p.z, 5.2, .7, 3).rotation.y = -a; if (k % 2) { const r = tw(-49 + Math.cos(a) * 17, Math.sin(a) * 17, yb + 1); part(GEO_BOX, stoneL, scene, r.x, r.y, r.z, .4, 1.6, .4); } } }
  // shafts of cold light falling from far above; lamps of blue fire on chains
  TH.shafts = []; const shaft = (s, x, top, w, op) => { const m = new THREE.Mesh(new THREE.ConeGeometry(w, top, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0x9ad8ff, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.rotation.x = Math.PI; tw(s, x, top / 2 - .2, m.position); m.userData.keep = true; scene.add(m); const pool = part(new THREE.CircleGeometry(w * .95, 20), new THREE.MeshBasicMaterial({ color: 0x8ac8ff, transparent: true, opacity: op * 1.4, depthWrite: false, blending: THREE.AdditiveBlending }), scene, m.position.x, .03, m.position.z); pool.rotation.x = -Math.PI / 2; pool.userData.keep = true; };
  if (!Y.ut) { for (const s of [-119.5, -106.2, -92.9]) shaft(s, 0, 36, 7.2, .1); shaft(-49, 8, 36, 5, .07); shaft(-49, -8, 36, 5, .07); }
  if (!Y.ut) for (const [s, x, h] of [[-113, 5, 16], [-99, -5, 14], [-86, 5, 17], [-120, -5, 18], [-59, 7, 15], [-40, -7, 15]]) { const p = tw(s, x, h); part(GEO.cyl, iron, scene, p.x, (h + 37) / 2, p.z, .05, 37 - h, .05); part(GEO.ico, lam(0x28303a), scene, p.x, h, p.z, .45, .6, .45); const gl = glowSprite(0x6ac0ff, 6, .7); gl.position.copy(p); scene.add(gl); }
  // the bridge: a narrow span of stone with no rail, built a metre at a time (it breaks), deeper towards its ends
  TH.segs = [];
  for (let s = -2; s < 58; s++) { const u = Math.abs((s + .5 - 28) / 30), th = .9 + u * u * 9, m = new THREE.Mesh(GEO_BOX, stoneL); tw(s + .5, 0, -th / 2, m.position); m.scale.set(3.2, th, 1.02); m.userData.keep = true; scene.add(m); TH.segs.push({ m, s, p: m.position.clone(), r: m.rotation.clone(), vy: 0 }); }
  // the abyss: a chamber past seeing across, cliffs either side, the great pillars of Dwarrowdelf rising out of it, flaring into the dark above, stone stairways that end in nothing
  const pil = []; for (let s = -24; s <= 82; s += 13) for (const x of [-22, 22, -42, 42, -66, 66]) { const p = tw(s, x, -40); pil.push([p.x, p.y, p.z, 2.4, 170, 2.4, 0]); }
  instanced(new THREE.CylinderGeometry(1, 1.15, 1, 10), surf(TX.hdStone, { sky, color: 0x4a4852, rough: .7, bump: 2.6, env: .2, tri: 3 }), pil).userData.noCast = true;
  for (const [s, x0] of [[10, -22], [46, 22]]) for (let k = 0; k < 9; k++) { const sg = x0 < 0 ? 1 : -1, q = tw(s + k * .7, x0 + sg * (2.6 + k * 1.1), -6 - k * .9); part(GEO_BOX, stone, scene, q.x, q.y, q.z, 1.2, .55, 3); }
  for (const sd of [-1, 1]) { const m = new THREE.Mesh(GEO_BOX, rock); tw(29, sd * 96, 10, m.position); m.scale.set(40, 180, 130); scene.add(m); for (const [s0, s1] of [[-24, -2], [58, 82]]) { const pr = tw((s0 + s1) / 2, sd * 11.5, .65); part(GEO_BOX, stoneL, scene, pr.x, pr.y, pr.z, 1, 1.3, s1 - s0); } }
  // fire far below, and braziers
  for (let k = 0; k < 16; k++) { const g = glowSprite(0xff4a10, rand(40, 80), .4); tw(rand(-20, 80), rand(-40, 40), rand(-90, -60), g.position); g.userData.keep = true; g.material.fog = false; scene.add(g); }
  TH.braz = []; for (const [s, x] of [[-129, 8], [-129, -8], [-84, 8], [-84, -8], [-64, 15], [-64, -15], [-34, 15], [-34, -15], [-22, 9], [-22, -9], [-4, 4], [-4, -4], [60, 4], [60, -4], [80, 9], [80, -9]]) { if (Y.ut && s < -24) continue; const p = tw(s, x, 0); part(new THREE.CylinderGeometry(.55, .35, 1.3, 8), lam(0x2a2226), scene, p.x, .65, p.z); const gl = glowSprite(0xff8a30, 5, .65); gl.position.set(p.x, 1.8, p.z); scene.add(gl); TH.braz.push([s, x]); }
  { const d = new THREE.Mesh(GEO_BOX, lam(0x050405)); tw(81.8, 0, 4, d.position); d.scale.set(6, 8, .3); scene.add(d); gate(80, 3.4, 7); }   // (the way on, dark)
  if (!Y.ut) { const rub = []; for (let k = 0; k < 120; k++) { const s = rand(-130, -30), x = rand(-20, 20), r = rand(.2, .8), q = tw(s, x, r * .3); if (Math.abs(x) < 2.5) continue; rub.push([q.x, q.y, q.z, r * rand(1, 1.8), r * .6, r, rand(0, 3)]); } instanced(GEO_BOX, stone, rub); }
  bakeScenery(scene.children.slice(first));
}
function updateKhazad(dt) {
  if (!LV || LV.theme !== 'khazad' || state === 'map' || state === 'title') return; const TH = THEMES.khazad;
  if (FIRE) FIRE.update(dt);
  for (const [s, x] of TH.braz || []) if (Math.abs(s - P.s) < 50 && Math.random() < dt * 14) bfire(tw(s + rand(-.2, .2), x + rand(-.2, .2), 1.6), .85, 1.6);
  if (Math.abs(P.s + 49) < 40 && Math.random() < dt * 22) bfire(tw(-49 + rand(-2.6, 2.6), rand(-2.6, 2.6), .2), rand(1, 1.8), 2.6);
  if (P.s < -24 && Math.random() < dt * 10) fx.spawn(...tw(P.s + rand(-14, 14), P.x + rand(-14, 14), rand(1, 14)).toArray(), rand(-.1, .1), -rand(.1, .4), rand(-.1, .1), rand(4, 7), .08, .03, [.6, .8, 1], [.3, .5, .7]);   // (dust in the shafts of light)
  if (Math.random() < dt * 30 && P.s > -30) { const p = tw(P.s + rand(-15, 25), P.x + rand(-14, 14), P.y - rand(6, 20)); fx.spawn(p.x, p.y, p.z, rand(-.3, .3), rand(2, 5), rand(-.3, .3), rand(1.5, 3), .2, .05, [1, .7, .3], [1, .2, .05]); }   // (embers rising from the deep)
  for (const g of THEMES.khazad.segs || []) if (g.fall) { g.vy += 14 * dt; g.m.position.y -= g.vy * dt; g.m.rotation.x += g.spin * dt; g.m.rotation.z += g.spin * .6 * dt; if (g.m.position.y < -120) g.m.visible = false; }
}
THEMES.khazad = natTheme({
  wallTex: TX.hdStone, floorTex: TX.hdStone, tint: [.62, .6, .66], door: 0x9aa0b8,
  env: { sky: [0x020406, 0x04080a, 0x081010, 0x200a04], fog: [30, 210], fogC: 0x0a1620, amb: [0x4a6a7e, 1], hemi: [0x7ab4cc, 0x3a1408, .65], sun: [0x90b8d0, .4], east: [0xff6a30, .35], embers: true, bloom: 1 },
  orc: { sk: 0x8a907a, ska: 0xa0a488, ar: 0x2a2630, le: 0x3a2a1a, met: 0x1e1c22, sc: .85 },
  scenery(L) { buildKhazad(L, this); },
});
// the end of the fight on the bridge: YOU SHALL NOT PASS!, the strike, the bridge breaking, the fall
function bridgeCut(dt) {
  const C = KH.cut, b = C.b, Y = LV.layout, TH = THEMES.khazad; C.t += dt; KH.invT = 9;
  if (P.ground) { P.vs = P.vx = 0; }
  const breakFrom = s0 => { for (const g of Y.segSol) if (g.s >= s0 && g.b.on) g.b.on = false; for (const g of TH.segs || []) if (g.s >= s0 && !g.fall) { g.fall = true; g.vy = rand(0, 2); g.spin = rand(-1.5, 1.5); } };
  if (!C.s1 && C.t > .15) { C.s1 = true; P.heading = Math.atan2(b.x - P.x, b.s - P.s); banner('YOU SHALL NOT PASS!', 2.6); S.roar(); skinClip(hob, khc(KH_SORA.ground[4], 'attack_e'), 1); }
  if (!C.s2 && C.t > 1) {   // the staff... the blade comes down on the bridge in a blaze of white light
    C.s2 = true; flashV = 1; cam.shake = 1.2; S.smash(); KH.hitstop = .3;
    const p = tw(P.s + Math.cos(P.heading) * 1.4, P.x + Math.sin(P.heading) * 1.4, .2), lt = glowSprite(0xffffff, 2, 1); lt.position.copy(p); khFx(lt, f => { lt.scale.setScalar(2 + f.t * 40); lt.material.opacity = 1 - f.t / 1.4; return f.t < 1.4; });
    sparks(p, 90, 14, [1, 1, 1], [.8, .9, 1], .35);
    breakFrom(Math.floor(P.s + 1.6)); b.state = 'cutfall'; b.t = 0; b.vy = 0; skinClip(b.m, 'fly_a', 6) || skinClip(b.m, 'jump_2', 6); S.roar();
  }
  if (!C.s3 && C.t > 2.6) {   // ...but as he falls, his whip lashes up and catches Gandalf
    C.s3 = true; S.whip(); banner('', .1);
    const from = () => tw(b.s, b.x, b.y + 6), to = () => tw(P.s, P.x, P.y + .8);
    khLast(1.2, () => { for (let k = 0; k < 6; k++) bfire(from().lerp(to(), Math.random()), .7, .3); });
    C.drag = true;
  }
  if (C.drag && C.t > 3.1 && !C.s4) { C.s4 = true; breakFrom(Math.floor(P.s - 4)); P.vy = 2; P.vs = (b.s - P.s) * .3; S.whoosh(); }
  if (C.t > 5.6 && !C.done) { C.done = true; flashV = .8; roamWin('INTO THE ABYSS!'); }
}

// --- the fall: down the shaft under Moria with the Balrog. Seen from above, looking down the shaft: Gandalf glides anywhere
//     across it (W A S D), dodging fireballs the Balrog hurls up from below and rocks shooting up out of the dark (each marked
//     by a red circle first). Now and then the Balrog surges up level with him and swipes; after the swipe he hangs there,
//     open to the blade, for a few seconds. Thunder and Fire reach him wherever he is.
function fallLayout() {
  return { field: [-13, 13, -13, 13], start: [-6, 0], fall: true,
    layout: { blocks: [], plazas: [{ s: 0, x: 0, y: 0, r: 11.5, waves: [['F']], title: 'THE FALL', boss: true, last: true, breach: [0, 0], bossHp: 700, noAdds: true }] } };
}
function spawnFallBalrog(pl, delay = 0) {
  const b = { m: makeKHBalrog(), boss: true, kind: 'B', name: 'BALROG', hp: pl.bossHp, max: pl.bossHp, bars: 4, r: 3.6, tall: 8, plaza: pl, stag: 0, flash: 0, rev: 0, phase: 1, a: null,
    state: 'below', t: -delay, h: 0, kneel: 0, cd: 2.2, s: 0, x: 0, y: -16, ang: 0, upd: fallBossUpdate, hitFn: fallBossHit, reactFn: () => null };
  URUKS.push(b); KH.boss = b; Music.mode = 1; return b;
}
const FALL_LOW = -6.5, FALL_UP = -2.6, FALL_MID = .8, FALL_CLIP = (new URLSearchParams(location.search).get('fallclip') || 'fly_a,.05').split(',').map((v, i) => i ? +v : v);   // (how far down he falls below Gandalf, level with him, his body's middle above his feet, and the frame of which clip he's held in)
function fallBossHit(b, dmg, fin) {
  if (!ukLive(b) || b.state === 'die') return;
  const p = tw(b.s, b.x, b.y + (b.state === 'open' || b.state === 'rise' ? 3 : 5));
  if (KH.form > 0) dmg *= 1.5; if (b.state === 'open') dmg *= 1.4;
  b.hp -= dmg; b.flash = .1; KH.target = b; KH.targetT = 6; if (KH.form <= 0) KH.drive = Math.min(100, KH.drive + 2);
  KH.hitstop = Math.max(KH.hitstop, fin ? .07 : .035); cam.shake = Math.max(cam.shake, fin ? .3 : .12); sparks(p, fin ? 26 : 12, fin ? 8 : 5, [1, .95, .8], [1, .5, .1]); S.saberHit();
  if (b.phase === 1 && b.hp <= b.max * .5) { b.phase = 2; S.roar(); flashV = Math.max(flashV, .3); }
  if (b.hp <= 0) { b.hp = 0; b.dead = true; b.state = 'die'; b.t = 0; KH.react = null; banner('THE BALROG IS SLAIN!', 2.4); S.roar(); cam.shake = 1; KH.hitstop = .35; flashV = Math.max(flashV, .6); Music.mode = 0; }
}
// a red circle on Gandalf's level where something will come up through it, and what comes
function fallStrike(s, x, warn, r, dmg, make) {
  const thing = make(); scene.add(thing); const p1 = tw(s, x, 0), p0 = tw(s, x, -40);
  khFx(warnMesh(s, x, 0, r), fm => { warnPulse(fm); const k = fm.t / warn; thing.position.lerpVectors(p0, p1, Math.min(1, k)); if (thing.isSprite) bfire(thing.position, .8, -.3);
    if (k < 1) return true;
    sparks(p1, 22, 7, [1, .9, .6], [1, .4, .1], .25); if (Math.hypot(P.s - s, P.x - x) < r) khHurt(dmg, { s, x }, { unblock: true, kb: 9 });
    const v = 20; khFx(thing, (f, dt) => { thing.position.y += v * dt; if (thing.isMesh) { thing.rotation.x += dt * 2; thing.rotation.z += dt; } return f.t < 2; }); return false; });
}
const fallRock = () => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), surf(TX.hdStone, { color: 0x5a5660, rough: .6, bump: 3, tri: 1.5 })); m.scale.setScalar(rand(1.1, 1.7)); return m; };
const fallFire = () => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: FX_TEX.exfireballc || TX.glow, color: FX_TEX.exfireballc ? 0xffffff : 0xff7a20, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); sp.scale.setScalar(2.4); return sp; };
const fallSpot = () => { const a = rand(0, TAU), r = Math.sqrt(Math.random()) * 10.5; return [Math.cos(a) * r, Math.sin(a) * r]; };
function fallBossUpdate(b, dt) {
  const m = b.m; b.t += dt; b.flash -= dt; if (b.t < 0) return; m.root.visible = true; m.shadow.visible = false;
  const p2 = b.phase > 1, A = b.a;
  switch (b.state) {
    case 'below': {   // circling far below, hurling fire and rock up the shaft
      b.ang += dt * (p2 ? .55 : .4); b.s = damp(b.s, Math.cos(b.ang) * .25, 3, dt); b.x = damp(b.x, Math.sin(b.ang) * .25, 3, dt); b.y = damp(b.y, FALL_LOW, 2, dt); b.h = Math.atan2(P.x - b.x, P.s - b.s);
      b.cd -= dt; if (state !== 'play' || b.cd > 0) break;
      const r = Math.random(); b.n = (b.n || 0) + 1;
      if (b.n % 3 === 0) { b.state = 'rise'; b.t = 0; b.to = [0, 0]; b.ry = b.y; S.roar(); break; }
      if (r < .5) { const k = p2 ? 5 : 3; for (let i = 0; i < k; i++) setTimeout(() => { if (state === 'play' && ukLive(b)) fallStrike(P.s + rand(-.8, .8), P.x + rand(-.8, .8), 1, 1.5, 12, fallFire); }, i * 380); S.whoosh(); }
      else { const k = p2 ? 5 : 4; for (let i = 0; i < k; i++) { const [s, x] = fallSpot(); setTimeout(() => { if (state === 'play' && ukLive(b) && b.state === 'below') fallStrike(s, x, 1.3, 1.6, 14, fallRock); }, i * 330); } }
      b.cd = rand(1.6, 2.4) / (p2 ? 1.3 : 1); break;
    }
    case 'rise': {   // up through the dark to Gandalf's level, and a great swipe round him (the red circle)
      const k = clamp(b.t / 1.1, 0, 1); b.s = lerp(b.s, b.to[0], Math.min(1, dt * 4)); b.x = lerp(b.x, b.to[1], Math.min(1, dt * 4)); b.y = lerp(b.ry, FALL_UP, k * k * (3 - 2 * k)); b.h = Math.atan2(P.x - b.x, P.s - b.s);
      if (!b.wm && b.t > .2) { b.wm = khFx(warnMesh(b.to[0], b.to[1], 0, 4.6), f => { warnPulse(f); return b.state === 'rise'; }); }
      if (b.t > 1.45) { b.wm = null; S.whip(); for (let q = 0; q < 30; q++) { const a = q / 30 * TAU; bfire(tw(b.s + Math.cos(a) * 4, b.x + Math.sin(a) * 4, .3), 1.4, .6); } if (Math.hypot(P.s - b.s, P.x - b.x) < 4.6) khHurt(16, b, { unblock: true, kb: 12 }); cam.shake = .5; b.state = 'open'; b.t = 0; }
      break;
    }
    case 'open':   // spent, hanging level with Gandalf: strike now
      b.h = Math.atan2(P.x - b.x, P.s - b.s); b.y = FALL_UP + Math.sin(b.t * 3) * .2; if (b.t > (p2 ? 3 : 4)) { b.state = 'below'; b.t = 0; b.cd = 1.2; }
      break;
    case 'die': b.y -= dt * (4 + b.t * 10); for (let k = 0; k < 4; k++) bfire(tw(b.s + rand(-2.5, 2.5), b.x + rand(-2.5, 2.5), b.y + rand(0, 8)), 2.4, 2.4); if (b.t > 2.5) { khRemove(b); return; } break;
  }
  if (false) { const d = Math.hypot(P.s - b.s, P.x - b.x) || 1; P.s = b.s + (P.s - b.s) / d * (b.r + .5); P.x = b.x + (P.x - b.x) / d * (b.r + .5); }
  b.h = Math.PI; drawBoss(b, dt, 0); m.shadow.visible = false;   // (always the same way round: on his back, chest up to the camera, head to the top of the screen)
  if (b.state === 'open' && Math.random() < .3) sparks(tw(b.s, b.x, b.y + 6), 2, 2, [1, 1, .8], [1, .7, .2]);   // (the opening: he glitters)
}
function buildFall(L, TH) {
  const first = scene.children.length, sky = TH.env;
  // the shaft, its rock rushing upward past you (the picture scrolls)
  const t = TX.hdRock.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 16);
  const wallM = surf(t, { sky, color: 0x3a3a46, rough: .7, bump: 2.8, env: .25, side: THREE.BackSide }); TH.wallM = wallM;
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(18, 18, 400, 40, 1, true), wallM); tw(0, 0, 0, sh.position); sh.userData.keep = true; scene.add(sh);
  // fire far below, where the Balrog's light falls ahead of you
  for (let k = 0; k < 6; k++) { const g = glowSprite(0xff5a14, rand(40, 70), .35); tw(rand(-8, 8), rand(-8, 8), -rand(120, 180), g.position); g.userData.keep = true; scene.add(g); }
  // boulders and pieces of the broken bridge falling with you
  TH.rocks = []; const rm = surf(TX.hdStone, { sky, color: 0x5a5660, rough: .6, bump: 3, tri: 1.5 });
  for (let k = 0; k < 36; k++) { const big = k < 10, m = new THREE.Mesh(big ? GEO_BOX : new THREE.DodecahedronGeometry(1, 0), rm); const a = rand(0, TAU), r = rand(13, 17), sc = big ? [3.2, .9, rand(1, 3)] : [rand(.4, 1.6), rand(.4, 1.6), rand(.4, 1.6)];
    m.scale.set(...sc); m.userData.keep = true; scene.add(m); TH.rocks.push({ m, s: Math.cos(a) * r, x: Math.sin(a) * r, y: rand(-60, 60), v: rand(-6, 10), spin: rand(-1, 1) }); }
  // streaks of wind rushing up past you
  { const n = 500, pos = new Float32Array(n * 6), geo = new THREE.BufferGeometry(); for (let i = 0; i < n; i++) { const x = rand(-16, 16), y = rand(-30, 30), z = rand(-16, 16); pos.set([x, y, z, x, y + rand(1.5, 3.5), z], i * 6); }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const w = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xb0c0d8, transparent: true, opacity: .22, depthWrite: false })); w.frustumCulled = false; w.visible = false; w.userData.keep = true; scene.add(w); TH.wind = w; }
  bakeScenery(scene.children.slice(first));
}
function updateFall(dt) {
  const TH = THEMES.fall, on = !!(LV && LV.fall) && state !== 'map' && state !== 'title'; if (TH.wind) TH.wind.visible = on; if (!on) return;
  if (FIRE) FIRE.update(dt);
  const V = 34;   // (how fast the world rushes up past you)
  for (const m of [TH.wallM.map, TH.wallM.normalMap]) if (m) m.offset.y -= V * dt / 400 * 16;
  for (const r of TH.rocks) { r.y += (V + r.v) * dt * .35; if (r.y > 60) { r.y = -60; const a = rand(0, TAU), rr = rand(13, 17); r.s = Math.cos(a) * rr; r.x = Math.sin(a) * rr; } tw(r.s, r.x, r.y, r.m.position); r.m.rotation.x += r.spin * dt; r.m.rotation.y += r.spin * .7 * dt; }
  const a = TH.wind.geometry.attributes.position, w = a.array; for (let i = 0; i < w.length; i += 3) { w[i + 1] += V * 1.4 * dt; } for (let i = 0; i < w.length; i += 6) if (w[i + 1] > 30) { const x = rand(-16, 16), z = rand(-16, 16), l = rand(1.5, 3.5); w.set([x, -30, z, x, -30 + l, z], i); } a.needsUpdate = true; TH.wind.position.copy(camera.position);
  if (Math.random() < dt * 40) { const p = tw(P.s + rand(-12, 12), P.x + rand(-12, 12), P.y - rand(4, 14)); fx.spawn(p.x, p.y, p.z, 0, V * .9, 0, rand(.6, 1.2), .15, .04, [1, .7, .3], [1, .2, .05]); }   // (embers flying up past)

}
THEMES.fall = natTheme({
  wallTex: TX.hdRock, floorTex: TX.hdRock, tint: [.6, .6, .66], door: 0x6a6a7a,
  env: { sky: [0x010203, 0x02040a, 0x050a14, 0x1a0804], fog: [12, 90], fogC: 0x04070c, amb: [0x4a5a70, .75], hemi: [0x8aa0c0, 0x3a1408, .5], sun: [0x9ab0d0, .35], east: [0xff6a30, .45], bloom: 1 },
  orc: MT_ORC,
  scenery(L) { buildFall(L, this); },
});

// --- the Witch-king on Weathertop, the Kingdom Hearts II way: a boss of four bars in the ring of Amon Sûl, mist between
//     the stones. He circles with his red blade, then: a combo of three cuts (guard them); a lunge along a red line;
//     a leap down onto a red circle that bursts in green Morgul fire (jump the ring); a stream of lightning from his hand
//     (DEFLECT it back into him). Half his gauge gone, he fades into the mist and strikes from behind, and calls
//     wraith-orcs out of the dark. Beaten down near the end: FLAME OF ANOR finishes him.
function spawnWitchKing(pl, delay = 0, slot) {
  const m = makeWitchKing(slot); m.root.visible = m.shadow.visible = false; if (m.skin) m.skin.temp = true;
  const b = { m, boss: true, kind: 'W', name: 'WITCH-KING', hp: pl.bossHp || 760, max: pl.bossHp || 760, bars: 4, r: .7, tall: 2.9, plaza: pl, stag: 0, flash: 0, rev: 0, phase: 1, a: null,
    state: 'intro', t: -delay - .3, h: 0, cd: 1.4, n: 0, upd: wkUpdate, hitFn: wkHit, reactFn: wkReact, reaction: wkReaction, s: pl.s + 6, x: pl.x, y: pl.y };
  b.h = Math.atan2(P.x - b.x, P.s - b.s); URUKS.push(b); KH.boss = b; Music.mode = 1; return b;
}
function wkEnd(b) { if (b.a) { for (const f of b.a.fx || []) f.dead = true; b.a = null; } if (b.state === 'atk') { b.state = 'idle'; b.t = 0; b.cd = rand(.7, 1.4) / (b.phase > 1 ? 1.3 : 1); } }
function wkStart(b, type) {
  const f = b.phase > 1 ? .78 : 1, A = b.a = { type, t: 0, ph: 'wind', wT: { combo: .45, lunge: .8, leap: .5, bolt: .7, vanish: .3, wraiths: .8 }[type] * f, fx: [], n: 0 };
  b.state = 'atk'; b.t = 0; b.n++; skinPlay(b.m, 'attack');
  const mark = mm => { const x = khFx(mm, f2 => { warnPulse(f2); return true; }); A.fx.push(x); return x; };
  if (type === 'lunge') { A.h = b.h; const p0 = [b.s, b.x]; A.from = p0; A.to = [b.s + Math.cos(A.h) * 13, b.x + Math.sin(A.h) * 13]; mark(warnMesh(b.s, b.x, .5, 13, A.h - .12, A.h + .12)); S.whoosh(); }
  if (type === 'leap') { A.from = [b.s, b.x]; A.tgt = [P.s, P.x]; mark(warnMesh(P.s, P.x, 0, 3.4, 0, TAU, 0x60ff60)); }
  if (type === 'bolt') { A.h = b.h; S.zap(); }
  if (type === 'wraiths') banner('THE NAZGÛL ANSWER!', 1.1);
}
function wkAttack(b, dt, d, toP) {
  const A = b.a; A.t += dt; const pl = b.plaza, inArena = (s, x) => Math.hypot(s - pl.s, x - pl.x) < pl.r - 1.2;
  if (A.ph === 'wind') { if (A.type !== 'lunge') b.h += angDiff(b.h, toP) * Math.min(1, dt * 6); if (A.t >= A.wT) { A.ph = 'go'; A.t = 0; } return; }
  switch (A.type) {
    case 'combo': {   // in close and three cuts
      if (A.t < .25 && d > 1.6) { const ns = b.s + Math.cos(b.h) * 9 * dt, nx = b.x + Math.sin(b.h) * 9 * dt; if (inArena(ns, nx)) { b.s = ns; b.x = nx; } }
      b.h += angDiff(b.h, toP) * Math.min(1, dt * 4);
      for (const [at, n] of [[.25, 1], [.55, 2], [.9, 3]]) if (A.t >= at && A.n < n) { A.n = n; S.saberSwing(); skinClip(b.m, ['attack_a', 'attack_b', 'attack_c'][n - 1], .35); if (d < 2.6 && Math.abs(angDiff(toP, b.h)) < 1.2) khHurt(n === 3 ? 14 : 9, b, { kb: n === 3 ? 10 : 5 }); }
      if (A.t > 1.3) wkEnd(b); break;
    }
    case 'lunge': {   // along the red line, fast
      const k = clamp(A.t / .35, 0, 1), ns = lerp(A.from[0], A.to[0], k), nx = lerp(A.from[1], A.to[1], k); if (inArena(ns, nx)) { b.s = ns; b.x = nx; }
      if (!A.hit && d < 1.6) { A.hit = true; khHurt(16, b, { kb: 12 }); S.saberHit(); }
      if (A.ph === 'go' && k >= 1) { A.fx.forEach(x => x.dead = true); A.ph = 'spent'; A.t = 0; }
      if (A.ph === 'spent' && A.t > 1.1) wkEnd(b); break;   // (spent after a lunge: strike him)
    }
    case 'leap': {   // up and down onto the green circle, and a ring of Morgul fire rolls out
      if (!A.clip) { A.clip = true; skinClip(b.m, 'charge_a', .8); }
      const k = clamp(A.t / .8, 0, 1); b.s = lerp(A.from[0], A.tgt[0], k); b.x = lerp(A.from[1], A.tgt[1], k); b.y = pl.y + Math.sin(k * Math.PI) * 6; A.air = k < 1;
      if (k >= 1 && !A.hit) { A.hit = true; A.fx.forEach(x => x.dead = true); b.y = pl.y; const p = tw(b.s, b.x, b.y + .3); sparks(p, 50, 10, [.8, 1, .8], [.2, .9, .3], .3); S.smash(); cam.shake = .7; if (d < 3.4) khHurt(18, b, { unblock: true, kb: 12 });
        const ring = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 64), new THREE.MeshBasicMaterial({ color: 0x60ff70, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); ring.rotation.x = -Math.PI / 2; tw(b.s, b.x, b.y + .25, ring.position); let hit = false; const s0 = b.s, x0 = b.x;
        khFx(ring, f => { const r = .5 + f.t * 10; ring.scale.setScalar(r); ring.material.opacity = .85 * (1 - r / 13); for (let q = 0; q < 3; q++) { const a = rand(0, TAU); fx.spawn(...tw(s0 + Math.cos(a) * r, x0 + Math.sin(a) * r, b.y + .3).toArray(), 0, rand(1, 2), 0, .5, .45, .1, [.8, 1, .8], [.1, .8, .2]); } const dd = Math.hypot(P.s - s0, P.x - x0); if (!hit && Math.abs(dd - r) < .7 && P.y - pl.y < .6) { hit = true; khHurt(10, { s: s0, x: x0 }, { unblock: true, kb: 6 }); } return r < 13; }); }
      if (A.t > 1.5) wkEnd(b); break;
    }
    case 'bolt': {   // a stream of lightning from his hand; guarding holds it off, DEFLECT throws it back
      A.h += angDiff(A.h, toP) * Math.min(1, dt * 1.5); b.h = A.h; A.next = (A.next || 0) - dt;
      const pa = Math.atan2(P.x - b.x, P.s - b.s), onP = d < 13 && Math.abs(angDiff(pa, A.h)) < .2, hand = () => b.m.armL.localToWorld(new V3(0, -.9, .1)), end = tw(b.s + Math.cos(A.h) * 13, b.x + Math.sin(A.h) * 13, b.y + 1.2);
      if (A.next <= 0) { A.next = .08; khArc(hand, () => onP ? tw(P.s, P.x, P.y + 1.2) : end, .12); }
      if (onP && A.t % .25 < dt) { if (KH.guardT > 0) { KH.guardT = .3; sparks(tw(P.s, P.x, P.y + 1.2), 6, 4, [.9, .95, 1], [.4, .5, 1]); } else khHurt(5, b, { unblock: true, kb: 3 }); }
      if (A.t > 2.2) wkEnd(b); break;
    }
    case 'vanish': {   // into the mist, and out of it behind Gandalf, cutting
      if (!A.gone) { A.gone = true; puff(tw(b.s, b.x, b.y + 1), 16, 1.5, [.05, .05, .07]); b.m.root.visible = b.m.shadow.visible = false; S.whoosh(); }
      if (A.t > .8 && !A.back) { A.back = true; const s = P.s - Math.cos(P.heading) * 1.8, x = P.x - Math.sin(P.heading) * 1.8; if (inArena(s, x)) { b.s = s; b.x = x; } b.h = Math.atan2(P.x - b.x, P.s - b.s); b.m.root.visible = b.m.shadow.visible = true; puff(tw(b.s, b.x, b.y + 1), 10, 1.2, [.05, .05, .07]); S.saberSwing(); }
      if (A.back && !A.hit && A.t > 1.05) { A.hit = true; if (Math.hypot(P.s - b.s, P.x - b.x) < 2.6) khHurt(14, b, { kb: 9 }); }
      if (A.t > 1.5) wkEnd(b); break;
    }
    case 'wraiths': if (!A.hit) { A.hit = true; S.roar && S.roar(); ['o', 'o', 'o', 'o'].forEach((k, i) => { const u = spawnUruk(k, pl, rand(0, TAU), i * .3); u.name = 'WRAITH'; }); } if (A.t > 1) wkEnd(b); break;
  }
}
function wkPick(b, d) {
  const p2 = b.phase > 1, r = Math.random(); let t;
  if (p2 && b.n % 5 === 4) t = 'vanish';
  else if (d < 3.2) t = r < .7 ? 'combo' : 'vanish';
  else if (d < 9) t = r < .35 ? 'lunge' : r < .6 ? 'leap' : r < .85 ? 'bolt' : 'combo';
  else t = r < .45 ? 'lunge' : r < .75 ? 'bolt' : 'leap';
  if (p2 && !URUKS.some(u => u !== b && ukLive(u)) && (b.callT || 0) < T) { t = 'wraiths'; b.callT = T + 22; }
  if (!p2 && t === 'vanish') t = 'combo';
  if (t === b.last && Math.random() < .6) t = d < 3.2 ? 'combo' : 'lunge';
  b.last = t; wkStart(b, t);
}
function wkReact(b, d) {
  if (b.state === 'atk' && b.a && b.a.type === 'bolt' && b.a.ph === 'go' && d < 11) return 'deflect';
  if (b.state === 'stun' && b.hp <= b.max * .3 && d < 5) return 'anor';
  return null;
}
function wkReaction(cmd) {
  const b = KH.boss; if (!b) return; const p = tw(lerp(P.s, b.s, .5), lerp(P.x, b.x, .5), P.y + 1.4);
  if (cmd === 'deflect') {   // the blade catches the lightning and drives it back
    wkEnd(b); S.clash(); S.zap(); KH.hitstop = .25; cam.shake = .7; flashV = Math.max(flashV, .5); skinClip(hob, khc(KH_SORA.guard, 'attack_b'), .5);
    for (let k = 0; k < 5; k++) khArc(() => tw(P.s, P.x, P.y + 1.4), () => tw(b.s, b.x, b.y + 1.8), .5); sparks(p, 50, 10, [1, 1, 1], [.6, .75, 1], .3);
    wkHit(b, 45, true, false, true); if (ukLive(b) && b.state !== 'fall') { b.state = 'stun'; b.t = 0; b.stunT = 3.5; }
  } else {   // the Flame of Anor: white fire, and the Witch-king is undone
    S.smash(); KH.hitstop = .4; cam.shake = 1; flashV = Math.max(flashV, .9); banner('THE FLAME OF ANOR!', 2); skinClip(hob, khc(KH_SORA.ground[4], 'attack_e'), .8);
    const lt = glowSprite(0xffffff, 2, 1); lt.position.copy(p); khFx(lt, f => { lt.scale.setScalar(2 + f.t * 30); lt.material.opacity = 1 - f.t; return f.t < 1; });
    for (let k = 0; k < 40; k++) bfire(tw(b.s + rand(-1, 1), b.x + rand(-1, 1), b.y + rand(0, 2.5)), 1.4, 2);
    wkHit(b, 9999, true, false, true);
  }
}
function wkHit(b, dmg, fin, air, react) {
  if (!ukLive(b)) return; const p = tw(lerp(b.s, P.s, .4), lerp(b.x, P.x, .4), P.y + 1.2);
  if (b.state === 'intro' || (b.a && b.a.type === 'vanish' && b.a.gone && !b.a.back)) { S.clash(); sparks(p, 8, 4, [1, .6, .5], [.8, .2, .2]); return; }
  if (!react && b.state === 'atk' && b.a && b.a.type === 'combo' && Math.random() < .35) { S.clash(); sparks(p, 12, 5, [1, .6, .5], [.8, .2, .2]); b.rev += 10; return; }   // (he parries some blows mid-combo)
  if (KH.form > 0) dmg *= 1.5; if (b.state === 'stun' || (b.a && b.a.ph === 'spent')) dmg *= 1.5;
  b.hp -= dmg; b.flash = .1; if (!react) b.rev += fin ? 20 : 8; KH.target = b; KH.targetT = 6; if (KH.form <= 0) KH.drive = Math.min(100, KH.drive + 2);
  KH.hitstop = Math.max(KH.hitstop, react ? .12 : fin ? .07 : .035); cam.shake = Math.max(cam.shake, fin ? .3 : .12); sparks(p, fin ? 24 : 12, fin ? 8 : 5, [1, .7, .6], [.8, .2, .2]); S.saberHit();
  if (b.hp <= 0) { b.hp = 0; wkEnd(b); b.state = 'fall'; b.t = 0; b.dead = true; KH.react = null; skinPlay(b.m, 'die'); for (const o of URUKS) if (!o.boss && ukLive(o)) khHit(o, 999, true); banner(b.endTitle || 'THE WITCH-KING IS DRIVEN OFF!', 2.4); KH.hitstop = .35; flashV = Math.max(flashV, .5); Music.mode = 0; return; }
  if (fin && !react && b.state === 'idle') { b.state = 'stagger'; b.t = 0; const ds = b.s - P.s, dx = b.x - P.x, d = Math.hypot(ds, dx) || 1; b.vs = ds / d * 5; b.vx = dx / d * 5; }
  if (b.phase === 1 && b.hp <= b.max * .5) { b.phase = 2; wkEnd(b); b.state = 'roar'; b.t = 0; banner('THE SHADOW DEEPENS', 1.6); S.roar && S.roar(); puff(tw(b.s, b.x, b.y + 1), 30, 3, [.04, .04, .06]); }
}
function wkUpdate(b, dt) {
  const m = b.m; b.t += dt; b.flash -= dt; b.rev = Math.max(0, b.rev - dt * 12);
  const ds = P.s - b.s, dx = P.x - b.x, d = Math.hypot(ds, dx) || .01, toP = Math.atan2(dx, ds), live = state === 'play', pl = b.plaza, A = b.a;
  let walk = 0, arm = -.3;
  switch (b.state) {
    case 'intro':   // out of a pillar of black mist in the middle of the ring
      if (b.t < 0) return; if (!b.shown) { b.shown = true; m.root.visible = m.shadow.visible = true; puff(tw(b.s, b.x, b.y + 1), 40, 3, [.03, .03, .05]); S.roar && S.roar(); cam.shake = .5; banner(b.title || 'THE WITCH-KING OF ANGMAR!', 2.2); flashV = Math.max(flashV, .3); }
      if (Math.random() < .6) smoke.spawn(...tw(b.s + rand(-1, 1), b.x + rand(-1, 1), b.y + rand(0, 2)).toArray(), rand(-.5, .5), rand(.5, 1.5), rand(-.5, .5), 1.4, 1.5, 3, [.03, .03, .05], [.1, .1, .12], 0, .3);
      b.h += angDiff(b.h, toP) * Math.min(1, dt * 3); arm = -2.4; if (b.t > 2.2) { b.state = 'idle'; b.t = 0; b.cd = .8; } break;
    case 'idle': {   // circling, his blade low
      b.h += angDiff(b.h, toP) * Math.min(1, dt * 5); const want = 5, k = clamp(d - want, -1, 1), side = Math.sin(b.t * .8 + 1) > 0 ? 1 : -1;
      const ns = b.s + (ds / d * k * 3 - dx / d * side * 2) * dt, nx = b.x + (dx / d * k * 3 + ds / d * side * 2) * dt; if (Math.hypot(ns - pl.s, nx - pl.x) < pl.r - 1.5) { b.s = ns; b.x = nx; } walk = 1;
      b.cd -= dt; if (live && b.cd <= 0) wkPick(b, d); break;
    }
    case 'atk': arm = A && A.ph === 'wind' ? -2.6 : A && A.type === 'bolt' ? -1.5 : .6; wkAttack(b, dt, d, toP); break;
    case 'stagger': { const ns = b.s + b.vs * dt, nx = b.x + b.vx * dt; if (Math.hypot(ns - pl.s, nx - pl.x) < pl.r - 1.5) { b.s = ns; b.x = nx; } b.vs *= Math.exp(-6 * dt); b.vx *= Math.exp(-6 * dt); if (b.t > .55) { b.state = 'idle'; b.t = 0; b.cd = .3; } break; }
    case 'stun': if (b.t > b.stunT) { b.state = 'idle'; b.t = 0; b.cd = .4; } break;
    case 'roar': arm = -2.6; if (b.t > 1.8) { b.state = 'idle'; b.t = 0; b.cd = .4; } break;
    case 'fall':   // he fades into the dark with a scream
      if (Math.random() < .8) smoke.spawn(...tw(b.s + rand(-1, 1), b.x + rand(-1, 1), b.y + rand(0, 2.5)).toArray(), 0, rand(1, 2.5), 0, 1.6, 1.4, 3.4, [.03, .03, .05], [.1, .1, .12], -.3, .3);
      if (b.t > 2.4) { khRemove(b); return; } break;
  }
  if (b.rev >= 100 && b.state === 'idle') { b.rev = 0; wkStart(b, 'vanish'); }   // (too many blows at once: he slips away into the mist)
  if (d < b.r + .45 && b.state !== 'fall' && m.root.visible) { P.s = b.s + ds / d * (b.r + .45); P.x = b.x + dx / d * (b.r + .45); }
  if (!(A && A.air)) b.y = landAt(b.s, b.x);
  place(m.root, b.s, b.x, b.y, b.h); tw(b.s, b.x, landAt(b.s, b.x) + .03, m.shadow.position);
  m.body.rotation.x = damp(m.body.rotation.x, b.state === 'stun' ? .45 : b.state === 'fall' ? .9 : 0, 6, dt);
  m.armR.rotation.x = damp(m.armR.rotation.x, arm, 14, dt); saberToBone(m.saber, m); if (m.saber.g) m.saber.g.visible = b.state !== 'fall';
  skinPlay(m, b.state === 'fall' ? 'die' : b.state === 'stun' || b.state === 'stagger' ? 'hit' : b.state === 'atk' || b.state === 'roar' || b.state === 'intro' ? 'attack' : walk ? 'walk' : 'idle');
}
// --- Sauron in the Court of the Fountain, the Kingdom Hearts II way: a boss of five bars round the White Tree. He stalks
//     Gandalf with his great mace: a wide sweep (a red fan: guard or jump it); an overhead slam onto a red circle that
//     sticks the mace in the stones (strike him while he pulls it free, or DEFLECT the blow as it comes down); a stamp
//     that sends a ring of fire rolling out (jump it); a charge along a red line; fire raining onto red circles.
//     Half his gauge gone, the Eye opens in the sky over the Tower: its beam hunts Gandalf across the court, and orcs
//     come up the stair. Beaten to his knees near the end: CUT THE RING finishes him, and he goes up in a blast of light.
function spawnSauronKH(pl, delay = 0) {
  const m = SAURON; scene.add(m.root); scene.add(m.shadow); m.root.visible = m.shadow.visible = false; m.root.scale.setScalar(SKL);
  const b = { m, boss: true, kind: 'X', name: 'SAURON', hp: pl.bossHp || 900, max: pl.bossHp || 900, bars: 4, r: 1.5, tall: 5.6, plaza: pl, stag: 0, flash: 0, rev: 0, phase: 1, a: null,
    state: 'intro', t: -delay - .4, h: 0, cd: 1.6, n: 0, upd: sxUpdate, hitFn: sxHit, reactFn: sxReact, reaction: sxReaction, s: pl.s + 8, x: pl.x, y: 0, pose: null };
  b.h = Math.atan2(P.x - b.x, P.s - b.s); URUKS.push(b); KH.boss = b; Music.mode = 1;
  if (LV.eyeK) { LV.eyeK.g.visible = false; LV.eyeK.g.scale.setScalar(.01); }
  return b;
}
const SX_IN = 4.3;   // (the White Tree's lawn in the middle: nobody fights on it)
function sxKeep(s, x, pl) { const d = Math.hypot(s, x) || .01, r = clamp(d, SX_IN, pl.r - 1.6); return [s / d * r, x / d * r]; }
function sxEnd(b) { if (b.a) { for (const f of b.a.fx || []) f.dead = true; b.a = null; } if (b.state === 'atk') { b.state = 'idle'; b.t = 0; b.cd = rand(.9, 1.6) / (b.phase > 1 ? 1.35 : 1); } }
function sxStart(b, type) {
  const f = b.phase > 1 ? .8 : 1, A = b.a = { type, t: 0, ph: 'wind', wT: { swipe: .75, slam: .95, quake: .7, charge: .85, rain: .6, beam: .5, orcs: .8 }[type] * f, fx: [], n: 0 };
  b.state = 'atk'; b.t = 0; b.n++;
  const mark = mm => { const x = khFx(mm, f2 => { warnPulse(f2); return true; }); A.fx.push(x); return x; };
  const fw = (h, r) => [b.s + Math.cos(h) * r, b.x + Math.sin(h) * r];
  if (type === 'swipe') { A.h = b.h; mark(warnMesh(b.s, b.x, 1, SWIPE.r + 1.8, A.h - 1.35, A.h + 1.35)); skinClip(b.m, 'attack_b1', A.wT + .6); S.whoosh(); }
  if (type === 'slam') { A.h = b.h; A.at = fw(A.h, slamR()); mark(warnMesh(A.at[0], A.at[1], 0, 2.8)); skinClip(b.m, 'attack_a', A.wT + .5); }
  if (type === 'quake') { mark(warnMesh(b.s, b.x, 0, 3.2)); skinClip(b.m, 'attack_c', A.wT + .5); }
  if (type === 'charge') { A.h = b.h; A.from = [b.s, b.x]; A.to = fw(A.h, 12); mark(warnMesh(b.s, b.x, .5, 12, A.h - .16, A.h + .16)); skinClip(b.m, 'attack_d', A.wT); S.roar(); }
  if (type === 'rain') { skinClip(b.m, 'attack_e', 1.4); banner('FIRE OF MORDOR!', 1); }
  if (type === 'beam') { A.at = [P.s + rand(-3, 3), P.x + rand(-3, 3)]; S.zap(); }
  if (type === 'orcs') { banner('THE ORCS OF MORDOR!', 1.1); skinClip(b.m, 'gtpa', 1.2); }
}
function sxAttack(b, dt, d, toP) {
  const A = b.a; A.t += dt; const pl = b.plaza;
  if (A.ph === 'wind') { if (A.type !== 'swipe' && A.type !== 'slam' && A.type !== 'charge') b.h += angDiff(b.h, toP) * Math.min(1, dt * 4); if (A.t >= A.wT) { A.ph = 'go'; A.t = 0; } return; }
  switch (A.type) {
    case 'swipe': {   // the mace sweeps round in front of him
      const k = clamp(A.t / .35, 0, 1); A.tw = lerp(1.5, -1.7, k);
      if (!A.hit && k > .4) { A.hit = true; A.fx.forEach(x => x.dead = true); S.smash(); cam.shake = .4; const pa = Math.atan2(P.x - b.x, P.s - b.s); if (d < SWIPE.r + 1.8 && Math.abs(angDiff(pa, A.h)) < 1.4 && P.y < b.y + 1.4) khHurt(16, b, { kb: 12 }); }
      if (A.t > 1) sxEnd(b); break;
    }
    case 'slam': {   // down onto the red circle; the mace sticks in the stones
      if (!A.hit) { A.hit = true; A.fx.forEach(x => x.dead = true); const [s, x] = A.at, p = tw(s, x, .3); sparks(p, 50, 10, [1, .8, .5], [.9, .3, .1], .3); bblast(p, 3); S.smash(); cam.shake = .9; KH.react = null;
        if (Math.hypot(P.s - s, P.x - x) < 2.8 && P.y < 1.4) khHurt(22, { s, x }, { kb: 14 });
        if (b.phase > 1) bossWave(b, s, x, 9, 8, 10); }
      A.ph = A.t < 1.6 ? 'stuck' : 'go';   // (pulling the mace free: open to the blade)
      if (A.t > 2) sxEnd(b); break;
    }
    case 'quake': {   // a stamp: the stones jump and a ring of fire rolls out
      if (!A.hit) { A.hit = true; A.fx.forEach(x => x.dead = true); S.smash(); cam.shake = .8; sparks(tw(b.s, b.x, .3), 40, 9, [1, .8, .5], [.8, .3, .1], .3); if (d < 3.2 && P.y < .8) khHurt(14, b, { unblock: true, kb: 12 }); bossWave(b, b.s, b.x, 13, 9, 12); }
      if (A.t > 1.1) sxEnd(b); break;
    }
    case 'charge': {   // along the red line, the court shaking under him
      const k = clamp(A.t / .55, 0, 1); [b.s, b.x] = sxKeep(lerp(A.from[0], A.to[0], k), lerp(A.from[1], A.to[1], k), pl); skinPlay(b.m, 'walk');
      if (Math.random() < .5) puff(tw(b.s, b.x, .2), 2, 1.2, [.2, .18, .2]);
      if (!A.hit && d < 2.4) { A.hit = true; khHurt(18, b, { unblock: true, kb: 15 }); S.smash(); cam.shake = .6; }
      if (k >= 1 && A.ph === 'go') { A.fx.forEach(x => x.dead = true); A.ph = 'spent'; A.t = 0; }
      if (A.ph === 'spent' && A.t > 1) sxEnd(b); break;
    }
    case 'rain': {   // fire out of the dark sky, onto red circles round Gandalf
      const n = b.phase > 1 ? 9 : 6;
      while (A.n < n && A.t > A.n * .22) { A.n++; const s = clamp(P.s + rand(-4, 4), -pl.r + 1, pl.r - 1), x = clamp(P.x + rand(-4, 4), -pl.r + 1, pl.r - 1), y0 = 26, fb = fallFire(); fb.scale.setScalar(1.8); scene.add(fb);
        khFx(warnMesh(s, x, 0, 1.7), f => { warnPulse(f); const k = Math.min(1, f.t / 1.1); tw(s, x, lerp(y0, .3, k * k), fb.position); bfire(fb.position, .7, .5);
          if (k < 1) return true; scene.remove(fb); const p = tw(s, x, .3); sparks(p, 20, 7, [1, .9, .6], [1, .4, .1], .25); S.boom && S.boom(); if (Math.hypot(P.s - s, P.x - x) < 1.7 && P.y < 1.2) khHurt(12, { s, x }, { unblock: true, kb: 7 }); return false; }); }
      if (A.t > 2.6) sxEnd(b); break;
    }
    case 'beam': {   // the Eye's gaze: a burning point that hunts Gandalf across the stones (guarding holds it off)
      const e = LV.eyeK, k = Math.min(1, dt * (b.phase > 1 ? 2.2 : 1.6)); A.at[0] = lerp(A.at[0], P.s, k); A.at[1] = lerp(A.at[1], P.x, k);
      if (e) { const from = () => e.disc.getWorldPosition(new V3()), to = tw(A.at[0], A.at[1], .2); A.next = (A.next || 0) - dt; if (A.next <= 0) { A.next = .06; khArc(from, () => to.clone(), .1); } bfire(to, 1.4, 1.2); }
      if (Math.hypot(P.s - A.at[0], P.x - A.at[1]) < 1.5 && A.t % .25 < dt) { if (KH.guardT > 0) { KH.guardT = .3; sparks(tw(P.s, P.x, P.y + 1.2), 6, 4, [1, .8, .5], [1, .4, .1]); } else khHurt(6, { s: A.at[0], x: A.at[1] }, { unblock: true, kb: 3 }); }
      if (A.t > 3.2) sxEnd(b); break;
    }
    case 'orcs': if (!A.hit) { A.hit = true; S.roar(); for (let i = 0; i < 4; i++) spawnUruk('o', pl, rand(0, TAU), i * .3); } if (A.t > 1) sxEnd(b); break;
  }
}
function sxPick(b, d) {
  const p2 = b.phase > 1, r = Math.random(); let t;
  if (d < 5) t = r < .4 ? 'swipe' : r < .75 ? 'slam' : 'quake';
  else if (d < 10) t = r < .35 ? 'charge' : r < .6 ? 'slam' : r < .8 ? 'rain' : 'swipe';
  else t = r < .5 ? 'charge' : 'rain';
  if (p2 && b.n % 4 === 3) t = 'beam';
  if (p2 && !URUKS.some(u => u !== b && ukLive(u)) && (b.callT || 0) < T) { t = 'orcs'; b.callT = T + 25; }
  if (t === b.last && Math.random() < .6) t = d < 5 ? 'swipe' : 'charge';
  b.last = t; sxStart(b, t);
}
function sxReact(b, d) {
  if (b.state === 'atk' && b.a && b.a.type === 'slam' && b.a.ph === 'wind' && b.a.t > .25 && d < 6.5) return 'deflect';
  if (b.state === 'stun' && b.hp <= b.max * .3 && d < 6) return 'narsil';
  return null;
}
function sxReaction(cmd) {
  const b = KH.boss; if (!b) return; const p = tw(lerp(P.s, b.s, .5), lerp(P.x, b.x, .5), P.y + 1.6);
  if (cmd === 'deflect') {   // the blade meets the mace as it comes down and throws it back over his head
    sxEnd(b); S.clash(); S.smash(); KH.hitstop = .3; cam.shake = .9; flashV = Math.max(flashV, .5); skinClip(hob, khc(KH_SORA.guard, 'attack_b'), .5);
    sparks(p, 60, 11, [1, 1, 1], [.7, .85, 1], .3); sxHit(b, 50, true, false, true); if (ukLive(b) && b.state !== 'fall') { b.state = 'stun'; b.t = 0; b.stunT = 3; skinPlay(b.m, 'hit'); }
  } else {   // the blade takes the Ring from his hand, as Isildur's did
    S.smash(); KH.hitstop = .45; cam.shake = 1.2; flashV = Math.max(flashV, 1); banner('THE RING IS CUT FROM HIS HAND!', 2.2); skinClip(hob, khc(KH_SORA.ground[4], 'attack_e'), .8);
    const lt = glowSprite(0xffd060, 2, 1); lt.position.copy(p); khFx(lt, f => { lt.scale.setScalar(2 + f.t * 30); lt.material.opacity = 1 - f.t; return f.t < 1; });
    sxHit(b, 9999, true, false, true);
  }
}
function sxHit(b, dmg, fin, air, react) {
  if (!ukLive(b)) return; const p = tw(lerp(b.s, P.s, .35), lerp(b.x, P.x, .35), P.y + 1.4);
  if (b.state === 'intro' || b.state === 'roar') { S.clash(); sparks(p, 8, 4, [1, .7, .4], [.6, .2, .1]); return; }
  if (KH.form > 0) dmg *= 1.5; if (b.state === 'stun' || (b.a && (b.a.ph === 'stuck' || b.a.ph === 'spent'))) dmg *= 1.6;
  b.hp -= dmg; b.flash = .1; if (!react) b.rev += fin ? 18 : 7; KH.target = b; KH.targetT = 6; if (KH.form <= 0) KH.drive = Math.min(100, KH.drive + 2);
  KH.hitstop = Math.max(KH.hitstop, react ? .12 : fin ? .07 : .035); cam.shake = Math.max(cam.shake, fin ? .3 : .12); sparks(p, fin ? 26 : 12, fin ? 8 : 5, [1, .8, .5], [.8, .3, .1]); S.saberHit();
  if (b.hp <= 0) { b.hp = 0; sxEnd(b); b.state = 'fall'; b.t = 0; b.dead = true; KH.react = null; skinPlay(b.m, 'die'); for (const o of URUKS) if (!o.boss && ukLive(o)) khHit(o, 999, true); banner('SAURON IS OVERTHROWN!', 2.6); KH.hitstop = .4; flashV = Math.max(flashV, .6); Music.mode = 0; return; }
  if (fin && !react && b.state === 'idle') { b.state = 'stagger'; b.t = 0; }
  if (b.phase === 1 && b.hp <= b.max * .5) { b.phase = 2; sxEnd(b); b.state = 'roar'; b.t = 0; banner('THE EYE OPENS!', 1.8); S.roar(); S.thunder && S.thunder(); flashV = Math.max(flashV, .4); }
}
// his body, posed the old way (the built Sauron) or by BFME's clips when his model is here
function sxPose(b, dt) {
  const A = b.a, st = b.state; let tgt, k = 8;
  if (st === 'fall') tgt = poseRage();
  else if (st === 'roar' || st === 'intro') { tgt = poseRage(); k = 4; }
  else if (st === 'stun') { tgt = poseStuck(SLAM.ang); tgt.hipY = 8; k = 6; }
  else if (st === 'stagger') tgt = poseHurt();
  else if (A && A.type === 'slam') { if (A.ph === 'wind') tgt = poseSlamWind(); else { tgt = poseStuck(SLAM.ang); k = A.ph === 'go' && !A.hit ? 30 : A.ph === 'stuck' ? 30 : 4; } }
  else if (A && A.type === 'swipe') { tgt = poseSwipe(A.ph === 'wind' ? 1.5 : A.tw ?? 1.5, SWIPE.ang); k = 14; }
  else if (A && A.type === 'quake') { tgt = poseQuake(A.ph !== 'wind'); k = A.ph === 'wind' ? 6 : 25; }
  else if (A && (A.type === 'rain' || A.type === 'beam' || A.type === 'orcs')) tgt = poseRain();
  else { b.walkPh = (b.walkPh || 0) + dt * (A && A.type === 'charge' ? 9 : b.walk ? 4 : 0); tgt = poseWalk(b.walkPh, b.walk || (A && A.type === 'charge') ? 1 : 0); }
  if (!b.pose) b.pose = poseWalk(0, 0); blendPose(b.pose, tgt, Math.min(1, dt * k)); applySauronPose(b.pose);
  skinPlay(b.m, st === 'fall' ? 'die' : st === 'stun' || st === 'stagger' ? 'hit' : st === 'roar' || st === 'atk' ? 'attack' : b.walk ? 'walk' : 'idle');
}
function sxUpdate(b, dt) {
  const m = b.m; b.t += dt; b.flash -= dt; b.rev = Math.max(0, b.rev - dt * 12); b.walk = 0;
  const ds = P.s - b.s, dx = P.x - b.x, d = Math.hypot(ds, dx) || .01, toP = Math.atan2(dx, ds), live = state === 'play', pl = b.plaza, A = b.a;
  switch (b.state) {
    case 'intro': {   // up out of a pool of shadow and fire on the far side of the Tree
      if (b.t < 0) return; if (!b.shown) { b.shown = true; m.root.visible = m.shadow.visible = true; S.roar(); S.thunder && S.thunder(); cam.shake = .6; flashV = Math.max(flashV, .3); }
      const k = clamp(b.t / 2.2, 0, 1); b.y = lerp(-6.5, 0, 1 - (1 - k) * (1 - k));
      for (let q = 0; q < 3; q++) { const a = rand(0, TAU), r = rand(.5, 3); bfire(tw(b.s + Math.cos(a) * r, b.x + Math.sin(a) * r, .2), 1.6, 2.4); }
      if (Math.random() < .7) smoke.spawn(...tw(b.s + rand(-2, 2), b.x + rand(-2, 2), rand(0, 4)).toArray(), rand(-.5, .5), rand(1, 2.5), rand(-.5, .5), 1.6, 2, 4, [.04, .03, .04], [.12, .08, .08], 0, .3);
      if (k >= 1 && !b.landed) { b.landed = true; skinClip(m, 'land_a', .8); banner('SAURON, THE DARK LORD!', 2.4); bossWave(b, b.s, b.x, 7, 10, 0); cam.shake = 1; }
      b.h += angDiff(b.h, toP) * Math.min(1, dt * 3); if (b.t > 3.6) { b.state = 'idle'; b.t = 0; b.cd = .8; } break;
    }
    case 'idle': {   // stalking round the Tree after Gandalf
      b.h += angDiff(b.h, toP) * Math.min(1, dt * 3); const want = 4, k = clamp(d - want, -1, 1), side = Math.sin(b.t * .5 + 1) > 0 ? 1 : -1;
      const sp = b.phase > 1 ? 2.6 : 2.1; [b.s, b.x] = sxKeep(b.s + (ds / d * k * sp - dx / d * side * .8) * dt, b.x + (dx / d * k * sp + ds / d * side * .8) * dt, pl); b.walk = Math.abs(k) > .2 ? 1 : 0;
      b.cd -= dt; if (live && b.cd <= 0) sxPick(b, d); break;
    }
    case 'atk': sxAttack(b, dt, d, toP); break;
    case 'stagger': if (b.t > .6) { b.state = 'idle'; b.t = 0; b.cd = .4; } break;
    case 'stun': if (Math.random() < .3) sparks(tw(b.s, b.x, 4.5), 2, 2, [1, 1, .8], [1, .7, .2]); if (b.t > b.stunT) { b.state = 'idle'; b.t = 0; b.cd = .5; } break;   // (on one knee: strike, or cut the Ring)
    case 'roar': {   // the Eye opens over the Tower
      const e = LV.eyeK; if (e) { e.g.visible = true; e.g.scale.setScalar(Math.max(.01, Math.min(1, b.t / 1.2))); }
      if (b.t > 2) { b.state = 'idle'; b.t = 0; b.cd = .4; } break;
    }
    case 'fall': {   // light breaks out of him, and he is gone in a blast that throws the court back
      b.y = 0; if (Math.random() < .9) { const a = rand(0, TAU); khArc(() => tw(b.s, b.x, 3), () => tw(b.s + Math.cos(a) * 6, b.x + Math.sin(a) * 6, rand(1, 8)), .12); }
      if (b.t > 2.4 && !b.blown) { b.blown = true; m.root.visible = m.shadow.visible = false; flashV = 1.2; cam.shake = 1.4; S.boom && S.boom(); S.thunder && S.thunder(); bblast(tw(b.s, b.x, 3), 9); sparks(tw(b.s, b.x, 3), 120, 16, [1, 1, .9], [1, .6, .2], .4); bossWave(b, b.s, b.x, 16, 14, 0);
        const lt = glowSprite(0xffe0a0, 4, 1); tw(b.s, b.x, 3, lt.position); khFx(lt, f => { lt.scale.setScalar(4 + f.t * 60); lt.material.opacity = 1 - f.t / 1.2; return f.t < 1.2; });
        if (LV.eyeK) LV.eyeK.g.visible = false; if (LV.tree) LV.tree.userData.bloomT = 0; }
      if (b.t > 3.4) { m.root.visible = m.shadow.visible = false; b.m = { root: new THREE.Group(), shadow: new THREE.Group() }; khRemove(b); b.m = m; return; }
      break;
    }
  }
  if (b.rev >= 100 && b.state === 'idle') { b.rev = 0; sxStart(b, 'quake'); }   // (too many blows at once: he stamps them away)
  if (d < b.r + .5 && b.state !== 'fall' && m.root.visible) { P.s = b.s + ds / d * (b.r + .5); P.x = b.x + dx / d * (b.r + .5); }
  place(m.root, b.s, b.x, b.y - (b.state === 'stun' ? .4 : 0), b.h); tw(b.s, b.x, .03, m.shadow.position); m.root.scale.setScalar(SKL);
  m.ringGlow.material.opacity = b.state === 'stun' ? .6 + Math.sin(T * 12) * .4 : 1;
  sxPose(b, dt);
}
// each frame in the Citadel: embers on the wind, the Eye watching from over the Tower
function updateCitadel(dt) {
  if (!LV || LV.theme !== 'citadel' || state === 'map' || state === 'title') return;
  const e = LV.eyeK; if (e && e.g.visible) { e.g.position.y = e.baseY + Math.sin(T * 1.3) * .3; e.disc.lookAt(camera.position); const s = 1 + Math.sin(T * 5) * .04; e.disc.scale.set(3.6 * s, 2.3 * s, 1); e.halo.material.opacity = .5 + Math.sin(T * 7) * .1; }
  if (Math.random() < dt * 14) { const a = rand(0, TAU), r = rand(2, 16); fx.spawn(...tw(Math.cos(a) * r, Math.sin(a) * r, rand(0, 2)).toArray(), rand(-.6, .6), rand(.6, 1.8), rand(-.6, .6), rand(1.5, 3), .14, .05, [1, .7, .3], [1, .3, .1], 0, -.2); }
}
// each frame on Weathertop: mist drifting between the standing stones and over the hill, ghost-lights, the storm
function updateWeathertop(dt) {
  if (!LV || LV.theme !== 'weathertop' || state === 'map' || state === 'title') return;
  const st = LV.layout.stones; if (!st) return;
  for (let k = 0; k < 3; k++) if (Math.random() < dt * 10) { const [s, x] = st[Math.random() * st.length | 0], o = rand(-2, 2); smoke.spawn(...tw(s + o, x - o, rand(0, 1.5)).toArray(), rand(-.4, .4), rand(.05, .3), rand(-.4, .4), rand(5, 8), 3, 7, [.16, .18, .24], [.3, .32, .4], 0, .2); }
  if (Math.random() < dt * 6) { const a = rand(0, TAU), r = rand(4, 15); smoke.spawn(...tw(Math.cos(a) * r, Math.sin(a) * r, .2).toArray(), rand(-.3, .3), .05, rand(-.3, .3), rand(6, 9), 4, 8, [.14, .16, .22], [.26, .28, .36], 0, .1); }
  if (Math.random() < dt * 2) { const a = rand(0, TAU), r = rand(17, 22), g = glowSprite(0x8ac0ff, .6, .7); tw(Math.cos(a) * r, Math.sin(a) * r, rand(1, 3), g.position); khFx(g, f => { g.position.y += .3 * (1 / 60); g.material.opacity = .7 * Math.sin(Math.min(1, f.t / 3) * Math.PI); return f.t < 3; }); }
}

// --- wargs: great wolves, low and quick; they circle like the orcs and pounce from further off
function makeWarg() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const FUR = lam(0x3a3430), DARK = lam(0x1e1a18), EYE = bas(0xffd040);
  part(GEO_BOX, FUR, body, 0, .95, -.1, .7, .7, 1.7); part(GEO_BOX, FUR, body, 0, 1.15, .55, .8, .8, .7);   // body and shoulders
  const head = new THREE.Group(); head.position.set(0, 1.25, .95); body.add(head);
  part(GEO_BOX, FUR, head, 0, 0, .15, .5, .45, .55); part(GEO_BOX, DARK, head, 0, -.08, .5, .3, .25, .4);   // skull and snout
  for (const sx of [-1, 1]) part(GEO.cone, FUR, head, sx * .16, .32, 0, .08, .25, .08);
  const eyes = [-.13, .13].map(x => part(GEO.sph, EYE, head, x, .08, .43, .045, .035, .03));
  const tail = part(GEO.cylT || GEO.cyl, FUR, body, 0, 1.1, -1.05, .08, .7, .08); tail.rotation.x = -.9;
  const legs = [];
  for (const [x, z] of [[.25, .6], [-.25, -.7], [-.25, .6], [.25, -.7]]) { const g = new THREE.Group(); g.position.set(x, .8, z); body.add(g); part(GEO_BOX, DARK, g, 0, -.38, 0, .16, .8, .2); legs.push(g); }
  const armL = new THREE.Group(); body.add(armL);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(.9, 12), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .45, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; scene.add(shadow); scene.add(root);
  const mats = []; root.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); if (!eyes.includes(o)) mats.push(o); } });
  const dizzy = glowSprite(0xffe060, 1, 0); dizzy.position.y = 2; root.add(dizzy);
  const M = { root, body, legs, armR: head, armL, head, eyes, shadow, mats, dizzy }; addSkin(M, 'warg', body, root, [dizzy]); if (M.skin) M.skin.temp = true; return M;
}

// --- Saruman, the Kingdom Hearts II way: a boss of four bars on the top of Orthanc. He keeps his distance and casts:
//     Lightning on red circles round you; three fireballs that hunt you (guard as one reaches you and it flies back at him);
//     a blast of power from his staff all round him, rolling out as a ring to jump; Force Push across a red wedge; and he
//     vanishes in smoke and comes back elsewhere. Half his gauge gone, his power grows: a storm of lightning, a beam of it
//     sweeping at you, and he calls his Uruk-hai. Reaction commands: when he pours his beam into you, WIZARDS' DUEL breaks
//     it and throws him down; and when he's down and nearly beaten, BREAK HIS STAFF.
function makeSaruman() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const ROBE = lam(0xe4e4ea, { emissive: 0x18181c }), SKIN = lam(0xd8b8a0), HAIR = lam(0xf0f0f4), BLK = lam(0x101014);
  part(new THREE.CylinderGeometry(.32, .62, 1.55, 12), ROBE, body, 0, .78, 0);   // the robe
  part(new THREE.CylinderGeometry(.24, .33, .55, 12), ROBE, body, 0, 1.8, 0);
  const head = new THREE.Group(); head.position.set(0, 2.18, .02); body.add(head);
  part(GEO.sph, SKIN, head, 0, 0, 0, .16, .19, .17); part(GEO.sph, HAIR, head, 0, .04, -.05, .19, .21, .19);
  part(new THREE.ConeGeometry(.14, .55, 8), HAIR, head, 0, -.3, .1).rotation.x = Math.PI;   // the beard
  const arm = new THREE.Group(); arm.position.set(.36, 1.95, 0); body.add(arm); part(GEO.cylT || GEO.cyl, ROBE, arm, 0, -.35, 0, .11, .7, .11);
  const staff = new THREE.Group(); staff.position.set(0, -.68, .1); arm.add(staff); part(GEO.cyl, BLK, staff, 0, .3, 0, .045, 2.2, .045);
  const tip = new THREE.Group(); tip.position.y = 1.45; staff.add(tip); part(GEO.sph, bas(0xf0f4ff), tip, 0, 0, 0, .09, .14, .09);
  const glow = glowSprite(0xdde8ff, 1.2, .8); tip.add(glow);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(.6, 14), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .5, depthWrite: false })); shadow.rotation.x = -Math.PI / 2;
  scene.add(root); scene.add(shadow);
  const M = { root, body, head, arm, staff, tip, glow, shadow }; addSkin(M, 'saruman', body, root, [glow]); if (M.skin) M.skin.temp = true; return M;
}
function spawnSaruman(pl, delay = 0) {
  const b = { m: makeSaruman(), boss: true, kind: 'S', name: 'SARUMAN', hp: 640, max: 640, bars: 4, r: .7, tall: 2.3, plaza: pl, stag: 0, flash: 0, rev: 0, phase: 1, a: null,
    state: 'intro', t: -delay - .4, h: 0, cd: 1.6, n: 0, upd: sarUpdate, hitFn: sarHit, reactFn: sarReact, reaction: sarReaction };
  b.s = pl.s + 4; b.x = pl.x; b.y = pl.y; b.h = Math.atan2(P.x - b.x, P.s - b.s); b.m.root.visible = b.m.shadow.visible = false;
  URUKS.push(b); KH.boss = b; Music.mode = 1; return b;
}
const sarTip = b => b.m.tip.getWorldPosition(new V3());
function sarStart(b, type) {
  const f = b.phase > 1 ? .8 : 1, W = { bolts: .7, fireballs: .55, blast: .9, push: .75, teleport: .3, storm: 1, beam: 1, summon: .8 }[type] * f, A = b.a = { type, t: 0, ph: 'wind', wT: W, fx: [], n: 0, next: 0 };
  b.state = 'atk'; b.t = 0; b.n++; skinClip(b.m, 'attack', W + .4);
  const mark = m => { const fx_ = khFx(m, f2 => { warnPulse(f2); return true; }); A.fx.push(fx_); return fx_; };
  if (type === 'blast') mark(warnMesh(b.s, b.x, 0, 5.5));
  if (type === 'push') { A.h = b.h; mark(warnMesh(b.s, b.x, .8, 11, A.h - .6, A.h + .6)); }
  if (type === 'beam') { A.h = b.h; S.zap(); }
  if (type === 'storm') banner('THE STORM OF SARUMAN!', 1);
}
function sarEnd(b) { if (b.a) { for (const f of b.a.fx || []) f.dead = true; b.a = null; } if (b.state === 'atk') { b.state = 'idle'; b.t = 0; b.cd = rand(.8, 1.6) / (b.phase > 1 ? 1.3 : 1); } }
// a strike of lightning on a red circle, a beat after it's marked
function sarStrike(b, s, x, warn = .65) {
  const y = khLand(s, x, ISEN.TOP);
  khFx(warnMesh(s, x, 0, 1.7, 0, TAU, 0xb0c8ff), fm => { warnPulse(fm); if (fm.t < warn) return true;
    const p = tw(s, x, y + .2); khArc(() => sarTip(b), () => p, .3); zapFlash(p, 3); sparks(p, 20, 7, [.9, .95, 1], [.4, .5, 1]); S.zap(); cam.shake = Math.max(cam.shake, .2);
    if (Math.hypot(P.s - s, P.x - x) < 1.7 && P.y - y < 2) khHurt(11, { s, x }, { unblock: true, kb: 6 }); return false; });
}
// a fireball that hunts Gandalf; guarded as it reaches him, it flies back at Saruman
function sarFireball(b, k) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: FX_TEX.exfireballc || TX.glow, color: FX_TEX.exfireballc ? 0xffffff : 0xff7a20, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })), ang = b.h + (k - 1) * .9;
  sp.scale.setScalar(1.5); sp.position.copy(sarTip(b)).add(_a.set(Math.sin(-ang) * 0, 0, 0)); let back = false; const v = tw(b.s + Math.cos(ang) * 3, b.x + Math.sin(ang) * 3, b.y + 1.6).sub(tw(b.s, b.x, b.y + 1.6)).normalize().multiplyScalar(6);
  khFx(sp, (f, dt) => {
    const tgt = back ? tw(b.s, b.x, b.y + 1.3) : tw(P.s, P.x, P.y + 1); v.lerp(tgt.clone().sub(sp.position).normalize().multiplyScalar(back ? 22 : 9), Math.min(1, dt * (back ? 8 : 1.6))); sp.position.addScaledVector(v, dt); sp.material.rotation += .2; bfire(sp.position, .5, .3);
    if (sp.position.distanceTo(tgt) < (back ? 1.1 : .9)) {
      if (back) { bblast(sp.position.clone(), 4); S.smash(); sarHit(b, 28, true, false, true); if (ukLive(b) && b.state !== 'fall') { sarEnd(b); b.state = 'stun'; b.t = 0; b.stunT = 1.4; } return false; }
      if (KH.guardT > 0) { back = true; KH.guardT = 0; S.clash(); sparks(sp.position, 20, 6, [1, 1, 1], [1, .7, .3]); KH.hitstop = .08; return true; }   // (guarded: back it goes)
      bblast(sp.position.clone(), 3); khHurt(12, { s: P.s - 1, x: P.x }, { unblock: true, kb: 7 }); return false;
    }
    return f.t < 4.5 || back;
  });
}
function sarAttack(b, dt, d, toP) {
  const A = b.a; A.t += dt;
  if (A.ph === 'wind') { b.h += angDiff(b.h, toP) * Math.min(1, dt * 5); if (A.t >= A.wT) { A.ph = 'go'; A.t = 0; } return; }
  switch (A.type) {
    case 'bolts': A.next -= dt; if (A.next <= 0 && A.n < 4) { A.next = .35; A.n++; sarStrike(b, P.s + rand(-1, 1) * (A.n > 1), P.x + rand(-1, 1) * (A.n > 1)); } if (A.t > 2.2) sarEnd(b); break;
    case 'fireballs': A.next -= dt; if (A.next <= 0 && A.n < 3) { A.next = .3; sarFireball(b, A.n); A.n++; S.whoosh(); } if (A.t > 1.4) sarEnd(b); break;
    case 'blast': if (!A.hit) { A.hit = true; A.fx.forEach(x => x.dead = true); const p = tw(b.s, b.x, b.y + .3); zapFlash(tw(b.s, b.x, b.y + 1.5), 6); sparks(p, 50, 10, [.9, .95, 1], [.5, .6, 1], .3); S.smash(); cam.shake = .6; if (d < 5.5 && P.y - b.y < 2) khHurt(16, b, { unblock: true, kb: 13 }); bossWave(b, b.s, b.x, 13, 11, 9); } if (A.t > .8) sarEnd(b); break;
    case 'push': if (!A.hit) { A.hit = true; A.fx.forEach(x => x.dead = true); S.forcePush(); const pa = Math.atan2(P.x - b.x, P.s - b.s); if (d < 11 && Math.abs(angDiff(pa, A.h)) < .6) khHurt(13, b, { unblock: true, kb: 17 }); const p = sarTip(b); for (let k = 0; k < 30; k++) { const a = A.h + rand(-.6, .6), w = tw(b.s + Math.cos(a) * 6, b.x + Math.sin(a) * 6, b.y + 1.2).sub(tw(b.s, b.x, b.y + 1.2)).normalize().multiplyScalar(14); fx.spawn(p.x, p.y, p.z, w.x, w.y, w.z, .5, .5, 1.6, [.8, .85, 1], [.3, .35, .7]); } } if (A.t > .7) sarEnd(b); break;
    case 'teleport':
      if (!A.gone) { A.gone = true; puff(tw(b.s, b.x, b.y + 1), 14, 1.5, [.2, .2, .25]); b.m.root.visible = b.m.shadow.visible = false; S.whoosh(); }
      if (A.t > .7 && !A.back) { A.back = true; const pl = b.plaza; let s = pl.s, x = pl.x; for (let k = 0; k < 20; k++) { const a = rand(0, TAU), r = rand(2, pl.r - 2); s = pl.s + Math.cos(a) * r; x = pl.x + Math.sin(a) * r; if (Math.hypot(s - P.s, x - P.x) > 6) break; } b.s = s; b.x = x; b.m.root.visible = b.m.shadow.visible = true; zapFlash(tw(s, x, b.y + 1.2), 4); puff(tw(s, x, b.y + 1), 10, 1.2, [.2, .2, .25]); }
      if (A.t > 1) sarEnd(b); break;
    case 'storm': A.next -= dt; if (A.next <= 0 && A.n < 10) { A.next = .22; A.n++; const pl = b.plaza, a = rand(0, TAU), r = A.n === 1 ? 0 : rand(.5, 4); let s = P.s + Math.cos(a) * r, x = P.x + Math.sin(a) * r; const dd = Math.hypot(s - pl.s, x - pl.x); if (dd > pl.r - 1) { s = pl.s + (s - pl.s) / dd * (pl.r - 1); x = pl.x + (x - pl.x) / dd * (pl.r - 1); } sarStrike(b, s, x, .9); } if (A.n >= 10 && A.t > 3.2) sarEnd(b); break;
    case 'beam': {   // a stream of lightning sweeping after Gandalf; guarding holds it off; WIZARDS' DUEL breaks it
      A.h += angDiff(A.h, toP) * Math.min(1, dt * 1.2); b.h = A.h; A.next -= dt;
      const end = tw(b.s + Math.cos(A.h) * 14, b.x + Math.sin(A.h) * 14, b.y + 1.2), pa = Math.atan2(P.x - b.x, P.s - b.s), onP = d < 14 && Math.abs(angDiff(pa, A.h)) < .16;
      if (A.next <= 0) { A.next = .08; khArc(() => sarTip(b), () => onP ? tw(P.s, P.x, P.y + 1.2) : end, .12); }
      if (onP && A.t % .25 < dt) { if (KH.guardT > 0) { KH.guardT = .3; P.vs -= Math.cos(A.h) * 2; P.vx -= Math.sin(A.h) * 2; sparks(tw(P.s, P.x, P.y + 1.2), 6, 4, [.9, .95, 1], [.4, .5, 1]); } else khHurt(5, b, { unblock: true, kb: 3 }); }
      if (A.t > 2.6) sarEnd(b); break;
    }
    case 'summon': if (!A.hit) { A.hit = true; S.roar && S.roar(); banner('TO ME, MY URUK-HAI!', 1.2); (b.phase > 1 ? ['w', 'u', 'o', 'w'] : ['o', 'w', 'u']).forEach((k, i) => spawnUruk(k, b.plaza, rand(0, TAU), i * .3)); } if (A.t > 1) sarEnd(b); break;
  }
}
function sarPick(b, d) {
  const p2 = b.phase > 1, r = Math.random(); let t;
  if (b.n > 0 && b.n % 4 === 0 && b.last !== 'teleport') t = 'teleport';
  else if (d < 4.5) t = r < .55 ? 'blast' : r < .8 ? 'push' : 'teleport';
  else if (d < 11) t = p2 && r < .2 ? 'beam' : p2 && r < .35 ? 'storm' : r < .55 ? 'bolts' : r < .8 ? 'fireballs' : 'push';
  else t = p2 && r < .3 ? 'beam' : r < .6 ? 'fireballs' : 'bolts';
  if (p2 && !URUKS.some(u => u !== b && ukLive(u)) && (b.summonT || 0) < T) { t = 'summon'; b.summonT = T + 25; }
  if (t === b.last && Math.random() < .6) t = d < 4.5 ? 'push' : 'bolts';
  b.last = t; sarStart(b, t);
}
function sarReact(b, d) {
  if (b.state === 'atk' && b.a && b.a.type === 'beam' && b.a.ph === 'go' && d < 10) return 'duel';
  if (b.state === 'stun' && b.hp <= b.max * .3 && d < 6) return 'staff';
  return null;
}
function sarReaction(cmd) {
  const b = KH.boss; if (!b) return; const p = tw(lerp(P.s, b.s, .5), lerp(P.x, b.x, .5), P.y + 1.4);
  if (cmd === 'duel') {   // Gandalf's blade meets the lightning and drives it back into him
    sarEnd(b); S.clash(); S.zap(); KH.hitstop = .3; cam.shake = .9; flashV = Math.max(flashV, .7); banner("WIZARDS' DUEL!", 1.6); skinClip(hob, khc(KH_SORA.ground[4], 'attack_e'), .8);
    for (let k = 0; k < 6; k++) khArc(() => tw(P.s, P.x, P.y + 1.4), () => sarTip(b), .5); sparks(p, 70, 12, [1, 1, 1], [.6, .75, 1], .3);
    sarHit(b, 50, true, false, true); if (ukLive(b) && b.state !== 'fall') { b.state = 'stun'; b.t = 0; b.stunT = 4; }
  } else {   // the staff, broken across his knee: the end of Saruman's power
    S.smash(); KH.hitstop = .4; cam.shake = 1; flashV = Math.max(flashV, .8); banner('YOUR STAFF IS BROKEN!', 2); skinClip(hob, khc(KH_SORA.ground[4], 'attack_e'), .8);
    sparks(sarTip(b), 90, 12, [1, 1, 1], [.7, .8, 1], .35); b.m.staff.visible = false; sarHit(b, 9999, true, false, true);
  }
}
function sarHit(b, dmg, fin, air, react) {
  if (!ukLive(b)) return; const p = tw(lerp(b.s, P.s, .4), lerp(b.x, P.x, .4), P.y + 1.2);
  if (b.state === 'intro' || (b.a && b.a.type === 'teleport' && b.a.gone && !b.a.back)) { S.clash(); sparks(p, 8, 4, [.9, .95, 1], [.5, .6, 1]); return; }
  if (KH.form > 0) dmg *= 1.5; if (b.state === 'stun') dmg *= 1.5;
  b.hp -= dmg; b.flash = .1; if (!react) b.rev += fin ? 22 : 9; KH.target = b; KH.targetT = 6; if (KH.form <= 0) KH.drive = Math.min(100, KH.drive + 2);
  KH.hitstop = Math.max(KH.hitstop, react ? .12 : fin ? .07 : .035); cam.shake = Math.max(cam.shake, fin ? .3 : .12); sparks(p, fin ? 24 : 12, fin ? 8 : 5, [1, 1, 1], [.7, .8, 1]); S.saberHit();
  if (b.hp <= 0) { sarFall(b); return; }
  if (fin && !react && b.state === 'idle') { b.state = 'stagger'; b.t = 0; const ds = b.s - P.s, dx = b.x - P.x, d = Math.hypot(ds, dx) || 1; b.vs = ds / d * 5; b.vx = dx / d * 5; }   // (a finisher staggers him)
  if (b.phase === 1 && b.hp <= b.max * .5) { b.phase = 2; sarEnd(b); b.state = 'roar'; b.t = 0; banner("SARUMAN'S POWER GROWS!", 1.8); S.zap(); flashV = Math.max(flashV, .4); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; sarStrike(b, b.s + Math.cos(a) * 4, b.x + Math.sin(a) * 4, .3); } }
}
function sarFall(b) {
  b.hp = 0; sarEnd(b); b.state = 'fall'; b.t = 0; b.dead = true; KH.react = null; skinPlay(b.m, 'die');
  for (const o of URUKS) if (!o.boss && ukLive(o)) khHit(o, 999, true);
  banner('SARUMAN IS DEFEATED!', 2.4); KH.hitstop = .35; flashV = Math.max(flashV, .5); Music.mode = 0;
}
function sarUpdate(b, dt) {
  const m = b.m; b.t += dt; b.flash -= dt; b.rev = Math.max(0, b.rev - dt * 12);
  const ds = P.s - b.s, dx = P.x - b.x, d = Math.hypot(ds, dx) || .01, toP = Math.atan2(dx, ds), live = state === 'play', pl = b.plaza;
  let walk = 0, cast = 0;
  switch (b.state) {
    case 'intro':   // out of the doors of his tower in a crack of lightning
      if (b.t < 0) return; if (!b.shown) { b.shown = true; m.root.visible = m.shadow.visible = true; zapFlash(tw(b.s, b.x, b.y + 1.2), 6); S.zap(); cam.shake = .5; banner('SARUMAN THE WHITE!', 2); }
      b.h += angDiff(b.h, toP) * Math.min(1, dt * 3); cast = 1; if (b.t > 2) { b.state = 'idle'; b.t = 0; b.cd = .8; } break;
    case 'idle': {   // he keeps his distance, gliding round you
      b.h += angDiff(b.h, toP) * Math.min(1, dt * 4); const want = 7.5, k = clamp(want - d, -1, 1), side = Math.sin(b.t * .7) > 0 ? 1 : -1;
      const ms = (-ds / d * k * 3 - dx / d * side * 1.6) * dt, mx = (-dx / d * k * 3 + ds / d * side * 1.6) * dt, ns = b.s + ms, nx = b.x + mx; if (Math.hypot(ns - pl.s, nx - pl.x) < pl.r - 1.5) { b.s = ns; b.x = nx; } walk = Math.abs(k) > .2 ? 1 : .4;
      b.cd -= dt; if (live && b.cd <= 0) sarPick(b, d); break;
    }
    case 'atk': cast = b.a && b.a.ph === 'wind' ? 1 : .6; sarAttack(b, dt, d, toP); break;
    case 'stagger': { const ns = b.s + b.vs * dt, nx = b.x + b.vx * dt; if (Math.hypot(ns - pl.s, nx - pl.x) < pl.r - 1.5) { b.s = ns; b.x = nx; } b.vs *= Math.exp(-6 * dt); b.vx *= Math.exp(-6 * dt); if (b.t > .55) { b.state = 'idle'; b.t = 0; b.cd = .3; } break; }
    case 'stun': if (b.t > b.stunT) { b.state = 'idle'; b.t = 0; b.cd = .4; } break;
    case 'roar': cast = 1; if (b.t > 1.8) { b.state = 'idle'; b.t = 0; b.cd = .4; } break;
    case 'fall':   // to his knees, and over the edge of his tower
      if (b.t > 1.6) { const a = Math.atan2(b.x - pl.x, b.s - pl.s); b.s += Math.cos(a) * dt * 5; b.x += Math.sin(a) * dt * 5; if (Math.hypot(b.s - pl.s, b.x - pl.x) > ISEN.R0) b.y -= dt * (b.t - 1.6) * 14; }
      if (b.t > 4.5) { khRemove(b); return; } break;
  }
  if (b.rev >= 100 && (b.state === 'idle' || (b.state === 'atk' && b.a && b.a.ph === 'wind' && b.a.type !== 'blast'))) { b.rev = 0; sarEnd(b); sarStart(b, 'blast'); b.a.wT = .3; }   // (too many blows at once: he bursts free)
  if (d < b.r + .45 && b.state !== 'fall') { P.s = b.s + ds / d * (b.r + .45); P.x = b.x + dx / d * (b.r + .45); }   // (Gandalf eased out of him, on his own side)
  if (b.state !== 'fall') b.y = khLand(b.s, b.x, pl.y);
  // drawing: he floats a hand's breadth off the stone; the staff goes up to cast, the crystal on it burns brighter
  place(m.root, b.s, b.x, b.y + (b.state === 'fall' ? 0 : .08 + Math.sin(T * 2) * .05), b.h); tw(b.s, b.x, khLand(b.s, b.x, b.y) + .04, m.shadow.position); m.shadow.visible = m.root.visible && b.state !== 'fall';
  m.arm.rotation.x = damp(m.arm.rotation.x, cast ? -2.4 : -.3 - walk * .2, 10, dt); m.body.rotation.x = damp(m.body.rotation.x, b.state === 'stun' ? .5 : b.state === 'fall' ? 1.2 : 0, 6, dt);
  m.glow.material.opacity = .5 + cast * .45 + Math.sin(T * 9) * .1; m.glow.scale.setScalar(1 + cast * 1.6);
  if (cast && Math.random() < .5) { const p = sarTip(b); fx.spawn(p.x, p.y, p.z, rand(-1, 1), rand(-1, 1), rand(-1, 1), .3, .25, .05, [1, 1, 1], [.5, .6, 1]); }
  if (b.state === 'cutfall') { m.root.rotateX(-clamp(b.t * .6, 0, 1.3)); m.root.rotateZ(Math.sin(b.t * 2) * .15); }   // (tipping back as he falls, flailing)
  skinPlay(m, b.state === 'cutfall' ? 'jump' : b.state === 'fall' ? 'die' : b.state === 'stun' || b.state === 'stagger' ? 'hit' : b.state === 'atk' || b.state === 'roar' ? 'attack' : walk > .5 ? 'walk' : 'idle');
}
