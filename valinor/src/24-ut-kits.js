'use strict';
// =====================================================================
//  UNREAL TOURNAMENT 2004 KITS (only on your own computer): levels/ut/<kit>.json and textures/ut/*.png, made by bfme\tools\Prep-UTKit.ps1 with UT2004's own
//  UCC.exe: the game's static meshes (pillars, walls, towers, arches, statues, cliffs, trees) with their own pictures, re-toned to Valinor's bright look.
//  Levels place them with utPut; without the kit each piece is a plain block its size, so the level still stands online.
// =====================================================================
const UTK = {}, UT_SC = 1 / 50;   // (Unreal units to metres: a UT2004 player stands 88 high)
let UT_SKY = null;
const UT_MASK = /leaf|leav|plant|vine|fern|grass|bush|branch|cattail|cedar/i, UT_TEX = new Map(), UT_MAT = new Map();
async function loadUTKit(kit) {
  if (!LOCAL_ASSETS || new URLSearchParams(location.search).get('layout') === 'classic') return null;   // (?layout=classic: the levels as they're built online)
  const r = await fetch(`levels/ut/${kit}.json`).catch(() => null); if (!r || !r.ok) return null;
  let K; try { K = await r.json(); } catch (e) { console.warn(`Valinor: levels/ut/${kit}.json is there but could not be read:`, e.message); return null; }
  const imgs = await Promise.all(K.tex.map(n => loadUTImage(`textures/ut/${n}.png`).catch(() => null))), pieces = {};
  for (const [name, m] of Object.entries(K.meshes)) {
    const parts = [];
    for (const [ti, v, u] of m.g) {
      const n = v.length / 3, pos = new Float32Array(v.length), uv = new Float32Array(n * 2);
      for (let q = 0; q < n; q++) { const c = q - q % 3 + [0, 2, 1][q % 3]; pos[c * 3] = v[q * 3] * UT_SC; pos[c * 3 + 1] = v[q * 3 + 2] * UT_SC; pos[c * 3 + 2] = v[q * 3 + 1] * UT_SC; uv[c * 2] = u[q * 2]; uv[c * 2 + 1] = u[q * 2 + 1]; }   // (Unreal's x, y across and z up to three's x, y up and z; its triangles wound the other way)
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeVertexNormals(); g.computeBoundingSphere();
      parts.push({ geo: g, tex: ti >= 0 ? K.tex[ti] : null });
    }
    pieces[name.split('.').pop()] = { parts, b: m.b.map(v => v * UT_SC) };
  }
  console.log(`Valinor: ${Object.keys(pieces).length} Unreal Tournament 2004 pieces for ${kit} (levels/ut/${kit}.json)`);
  return UTK[kit] = { pieces, img: Object.fromEntries(K.tex.map((n, i) => [n, imgs[i]])) };
}
// a few of UT2004's pictures alone, as a kit with no pieces (textures/ut/<name>.png): CTF-MoonDragon's ground for Rivendell
async function loadUTPics(kit, names) {
  if (!LOCAL_ASSETS || new URLSearchParams(location.search).get('layout') === 'classic') return;
  const imgs = await Promise.all(names.map(n => loadUTImage(`textures/ut/${n}.png`).catch(() => null))); if (!imgs.some(Boolean)) return;
  UTK[kit] = { pieces: {}, img: Object.fromEntries(names.map((n, i) => [n, imgs[i]])) };
}
// a kit's picture, re-toned ([saturation, gamma]: toneCanvas) and tiled
function utTex(K, name, tone) {
  const key = name + '|' + (tone || ''); if (UT_TEX.has(key)) return UT_TEX.get(key);
  const img = K && K.img[name]; if (!img) return null;
  const c = mkCanvas(img.width, img.height, g => g.drawImage(img, 0, 0)); if (tone) toneCanvas(c, tone[0], tone[1]);
  const t = worldTex(new THREE.CanvasTexture(c)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; UT_TEX.set(key, t); return t;
}
// is a picture cut out (clear where there's nothing, solid where there is), though its name doesn't say so?
const UT_HOLES = new Map();
function utHoles(K, name) { if (UT_HOLES.has(name)) return UT_HOLES.get(name); let r = false; const im = K && K.img[name]; if (im) { const c = mkCanvas(64, 64, g => { g.clearRect(0, 0, 64, 64); g.drawImage(im, 0, 0, 64, 64); }), d = c.getContext('2d').getImageData(0, 0, 64, 64).data; let z = 0, mid = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 12) z++; else if (d[i] < 235) mid++; r = z > 4096 * .15 && mid < 4096 * .34 && z < 4096 * .97; } UT_HOLES.set(name, r); return r; }
// the material for one of a piece's pictures, by its look: { mat } as it is, or { tex (another picture instead), tone, color, rough, bump, env, metal, emissive };
// look may be a function of the picture's name. Leaves and grass are cut out of their pictures, both sides drawn
function utMat(K, tn, look) {
  const o = typeof look === 'function' ? look(tn || '') : look; if (o.mat) return o.mat;
  const pic = o.tex || tn, key = pic + '|' + JSON.stringify(o); if (UT_MAT.has(key)) return UT_MAT.get(key);
  const t = pic && utTex(K, pic, o.tone), cut = pic && (UT_MASK.test(pic) || utHoles(K, pic)); let m;
  if (!t) m = lam(o.color ?? 0xf4f0e8);
  else if (cut) m = ps1(new THREE.MeshLambertMaterial({ map: t, color: o.color ?? 0xffffff, emissive: o.emissive || 0, alphaTest: .45, side: THREE.DoubleSide }));
  else { m = surf(t, { sky: UT_SKY, color: o.color ?? 0xffffff, rough: o.rough ?? .7, bump: o.bump ?? 1.5, env: o.env ?? .25, metal: o.metal, tri: o.tri }); if (o.emissive) m.emissive.setHex(o.emissive); }
  UT_MAT.set(key, m); return m;
}
// ground that turns to rock where it's steep: the grass picture on the level ground, the rock laid on by where it is in the world (from all three sides) on slopes and cliffs
function slopeGround(t, rockT, k = 1 / 9, snowY = 1e4) {
  const m = new THREE.MeshLambertMaterial({ map: t, vertexColors: true }), rt = rockT.clone(); rt.needsUpdate = true; rt.wrapS = rt.wrapT = THREE.RepeatWrapping;
  m.onBeforeCompile = sh => {
    ps1Compile(sh); sh.uniforms.rockMap = { value: rt };
    sh.vertexShader = 'varying vec3 vWP;\nvarying vec3 vWN;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vWP = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = 'uniform sampler2D rockMap;\nvarying vec3 vWP;\nvarying vec3 vWN;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
      vec4 texelColor = mapTexelToLinear(texture2D(map, vUv));
      vec3 bw = pow(abs(vWN), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
      vec4 rk = texture2D(rockMap, vWP.zy * ${k.toFixed(4)}) * bw.x + texture2D(rockMap, vWP.xz * ${k.toFixed(4)}) * bw.y + texture2D(rockMap, vWP.xy * ${k.toFixed(4)}) * bw.z;
      texelColor = mix(texelColor, mapTexelToLinear(rk), smoothstep(.82, .62, vWN.y));
      texelColor.rgb = mix(texelColor.rgb, vec3(1.05, 1.07, 1.1) * (.82 + .18 * rk.r), smoothstep(${snowY.toFixed(1)}, ${(snowY + 9).toFixed(1)}, vWP.y + rk.g * 6.0) * (.55 + .45 * smoothstep(.3, .8, vWN.y)));   /* (snow on the heights) */
      diffuseColor *= texelColor;`);
    gfxLambertWet(sh, 'vWP', 'vWN');   // (wet by water: src/60-graphics.js)
  };
  m.customProgramCacheKey = () => 'slope' + k + '|' + snowY; return m;
}
// sizes (Unreal units: min x, y, z, max x, y, z) of the pieces levels use, for the plain blocks drawn without the kit
const UT_BOX = { WallI: [-256, -256, 0, 256, 256, 960], WallCub: [-512, -512, 0, 512, 512, 960], WallRound: [0, -1024, 0, 392, -473, 960], RoofRound: [-384, -384, 0, 384, 384, 432],
  PillarBig: [-144, -144, -528, 144, 144, 304], PilL1: [-16, -36, -136, 16, 36, 136], PilUp: [-224, -224, -144, 224, 224, 112], EgyptPillar_02: [-384, -384, 0, 384, 384, 656], ObeliskLittle: [-176, -176, 0, 176, 176, 824],
  Sig: [-152, -248, 0, 152, 248, 600], MiscStatue02BA: [-59, -44, -238, 59, 44, 252], MiscStatue01BA: [-33, -46, -196, 33, 46, 196], Brazier01BA: [-76, -62, -16, 72, 66, 43], WallN: [-256, -256, 0, 256, 256, 1216] };
// a piece at s, x, y facing h, scaled (a number, or [across, up, along]); look: utMat's; blocks: push its footprint there as a wall
function utPut(K, name, s, x, y, h = 0, sc = 1, look = {}, blocks = null) {
  const g = new THREE.Group(); place(g, s, x, y, h); if (Array.isArray(sc)) g.scale.set(sc[0], sc[1], sc[2]); else g.scale.setScalar(sc); scene.add(g);
  const p = K && K.pieces[name], b = p ? p.b : (UT_BOX[name] || [-100, -100, 0, 100, 100, 200]).map(v => v * UT_SC);
  if (p) for (const q of p.parts) g.add(new THREE.Mesh(q.geo, utMat(K, q.tex, look)));
  else if (!/Tree|Fern|Plant|Grass|Vine|Leaves/.test(name)) { const o = typeof look === 'function' ? look('') : look; part(GEO_BOX, o.mat || lam(o.color ?? 0xf4f0e8), g, (b[0] + b[3]) / 2, (b[2] + b[5]) / 2, (b[1] + b[4]) / 2, b[3] - b[0], b[5] - b[2], b[4] - b[1]); }
  if (blocks) {
    g.updateMatrixWorld(true); let s0 = 1e9, s1 = -1e9, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let k = 0; k < 8; k++) { _a.set(b[k & 1 ? 3 : 0], b[k & 2 ? 5 : 2], b[k & 4 ? 4 : 1]).applyMatrix4(g.matrixWorld); const ls = _a.z - CZ, lx = CX + R - _a.x; s0 = Math.min(s0, ls); s1 = Math.max(s1, ls); x0 = Math.min(x0, lx); x1 = Math.max(x1, lx); y0 = Math.min(y0, _a.y - Y0); y1 = Math.max(y1, _a.y - Y0); }
    const sh = blocks.shrink || 0; blocks.push([s0 + sh, s1 - sh, x0 + sh, x1 - sh, y1, 'wall', y0 - 2]);
  }
  return g;
}
// a piece inside a group, in the group's own frame (x across, y up, z along); look as utPut's. Without the kit a plain block its size
function utAdd(parent, K, name, x, y, z, ry = 0, sc = 1, look = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; if (Array.isArray(sc)) g.scale.set(sc[0], sc[1], sc[2]); else g.scale.setScalar(sc); parent.add(g);
  const p = K && K.pieces[name];
  if (p) for (const q of p.parts) g.add(new THREE.Mesh(q.geo, utMat(K, q.tex, look)));
  else { const b = (UT_BOX[name] || [-100, -100, 0, 100, 100, 200]).map(v => v * UT_SC), o = typeof look === 'function' ? look('') : look; part(GEO_BOX, o.mat || lam(o.color ?? 0xf4f0e8), g, (b[0] + b[3]) / 2, (b[2] + b[5]) / 2, (b[1] + b[4]) / 2, b[3] - b[0], b[5] - b[2], b[4] - b[1]); }
  return g;
}
// a paper lantern as CTF-MoonDragon hangs them: a glowing round shade between gold caps, on a cord (len) from where it hangs
function paperLantern(parent, x, y, z, r = .5, col = 0xff6a48, len = 0) {
  part(GEO.sph, new THREE.MeshBasicMaterial({ color: col }), parent, x, y, z, r, r * 1.2, r); const gold = lam(0xe0b040, { emissive: 0x3a2400 });
  part(GEO.cyl, gold, parent, x, y + r * 1.15, z, r * .55, r * .2, r * .55); part(GEO.cyl, gold, parent, x, y - r * 1.15, z, r * .45, r * .2, r * .45);
  if (len) part(GEO.cyl, lam(0x2a1a10), parent, x, y + r * 1.2 + len / 2, z, .03, len, .03);
  const gl = glowSprite(col === 0xff6a48 ? 0xff9a60 : col, r * 7, .6); gl.position.set(x, y, z); parent.add(gl);
}
// Elrond's house as CTF-MoonDragon's great hall: three storeys of Far East's red-lacquered panels (shoji doors at the front) on a marble plinth, each under a sweeping
// roof (Rivendell's jade, gold-edged), balconies with the Far East's red rails, round windows glowing in the gables, paper lanterns at every eave, bronze urns by the steps.
// The front faces the group's +z. sweep is buildRivKH's curved roof; pale its marble
const RIV_HALL = { W: 16.4, D: 12.3, H: 4.1 };
function rivHall(g, K, sweep, pale, paleD, sky) {
  const P = 4.1 / 5.12, wood = { tone: [1.35, .72], rough: .6, bump: 1.2, env: .25 }, lac = lam(0xc8322a, { emissive: 0x2a0402 }), goldM = lam(0xe8b848, { emissive: 0x3a2800 }), cream = lam(0xf6ecd8);
  const roofT = K ? utTex(K, 'FarEast.Architecture.roofdark', [.35, .55]) : null, roof = roofT ? surf(roofT, { sky, color: 0x62c4a8, rough: .45, bump: 1.4, env: .6, side: THREE.DoubleSide }) : lam(0x4a9a88, { side: THREE.DoubleSide });
  part(GEO_BOX, paleD, g, 0, .6, 0, RIV_HALL.W + 3, 1.2, RIV_HALL.D + 3);
  for (let k = 0; k < 4; k++) part(GEO_BOX, pale, g, 0, k * .3 + .15, RIV_HALL.D / 2 + 1.5 + (3 - k) * .55 + .3, 6, .3, .6);   // (the front steps)
  for (const sx of [-1, 1]) { utAdd(g, K, 'urnopen01', sx * 4, 1.2 + 64 * UT_SC * 1.5, RIV_HALL.D / 2 + 2.2, 0, 1.5, { tone: [1.4, .5], color: 0xfff0c8, metal: .15, rough: .4, env: .5, emissive: 0x2a1a08 }); paperLantern(g, sx * 4, 3.4, RIV_HALL.D / 2 + 2.2, .3, 0xffd890); }
  // one storey: panels on all four sides (the doors in the front middle), red pillars at the corners and between, a cream core so nothing shows through
  const storey = (y0, nw, nd, doors) => {
    const W = nw * 4.1, D = nd * 4.1; part(GEO_BOX, cream, g, 0, y0 + 2.05, 0, W - .3, 4.1, D - .3);
    for (let i = 0; i < nw; i++) for (const [sz, ry] of [[1, Math.PI], [-1, 0]]) {   /* (the panels' faces look along their -z) */ const x = (i - (nw - 1) / 2) * 4.1, door = doors && sz > 0 && Math.abs(x) < 4.2; utAdd(g, K, door ? 'wallpanelwood25625604' : 'wallpanelwood25625601', x, y0 + 64 * UT_SC * P, sz * D / 2, ry, P, wood); }
    for (let i = 0; i < nd; i++) for (const [sx, ry] of [[1, -Math.PI / 2], [-1, Math.PI / 2]]) utAdd(g, K, 'wallpanelwood25625601', sx * W / 2, y0 + 64 * UT_SC * P, (i - (nd - 1) / 2) * 4.1, ry, P, wood);
    for (let i = 0; i <= nw; i++) for (const sz of [-1, 1]) { const x = (i - nw / 2) * 4.1; part(GEO.cyl, lac, g, x, y0 + 2.1, sz * (D / 2 + .15), .2, 4.2, .2); part(GEO_BOX, goldM, g, x, y0 + 4.15, sz * (D / 2 + .15), .5, .16, .5); }
    for (let i = 1; i < nd; i++) for (const sx of [-1, 1]) part(GEO.cyl, lac, g, sx * (W / 2 + .15), y0 + 2.1, (i - nd / 2) * 4.1, .2, 4.2, .2);
    return [W, D];
  };
  // a sweeping roof over a storey (W by D), gold along its edge, lanterns hanging from its corners, a round window glowing in its front
  const eave = (y, W, D, h, over, lanterns = true) => {
    const r = (W / 2 + over) / .707, m = sweep(g, 0, y, 0, r, h, 4, roof); if (m) m.scale.z = (D + over * 2) / (W + over * 2);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { part(GEO.cone, goldM, g, sx * (W / 2 + over) * .98, y + .45, sz * (D / 2 + over) * .98, .22, .9, .22); if (lanterns) paperLantern(g, sx * (W / 2 + over - .5), y - 1.1, sz * (D / 2 + over - .5), .42, 0xff6a48, .7); }
    const win = part(new THREE.CircleGeometry(.85, 24), new THREE.MeshBasicMaterial({ color: 0xffe0a0 }), g, 0, y + h * .38, (D / 2 + over) * (1 - .38) * .9 + .2); const fr = part(new THREE.TorusGeometry(.9, .1, 6, 24), goldM, g, 0, y + h * .38, (D / 2 + over) * (1 - .38) * .9 + .22);
  };
  // the balcony round an upper storey: a deck on the roof below, the Far East's red rail at its edge
  const balcony = (y, W, D) => { part(GEO_BOX, paleD, g, 0, y - .15, 0, W, .3, D);
    for (const [len, ax] of [[W, 'x'], [D, 'z']]) for (const sd of [-1, 1]) for (let t = -len / 2 + 2.56; t <= len / 2 + .01; t += 2.56) { if (ax === 'x') utAdd(g, K, 'balconystraight128', t, y, sd * D / 2, sd > 0 ? 0 : Math.PI, 1, wood); else utAdd(g, K, 'balconystraight128', sd * W / 2, y, t, sd > 0 ? -Math.PI / 2 : Math.PI / 2, 1, wood); } };
  let y = 1.2; storey(y, 4, 3, true); eave(y + 4.1, 16.4, 12.3, 3, 2.2);
  y += 5.3; balcony(y, 15, 11); storey(y, 3, 2, true); eave(y + 4.1, 12.3, 8.2, 2.6, 1.9);
  y += 5.1; storey(y, 2, 1, false); eave(y + 4.1, 8.2, 4.1, 3.4, 1.7, false);
  const dg = glowSprite(0xffd890, 9, .55); dg.position.set(0, 3.4, RIV_HALL.D / 2 + .8); g.add(dg);
}
// a round tower of Unreal's curved wall pieces (sixteen to a ring), r its radius, one storey of height hh for each in rings: [[r, hh], ...]; returns the top's height
function utTower(K, s, x, y, rings, look, blocks) {
  let yy = y;
  for (const [r, hh] of rings) { const k = r / (1024 * UT_SC), ky = hh / (960 * UT_SC); for (let q = 0; q < 16; q++) utPut(K, 'WallRound', s, x, yy, q / 16 * TAU, [k, ky, k], look); yy += hh; }
  if (blocks) { const r = rings[0][0] * .8; blocks.push([s - r, s + r, x - r, x + r, yy, 'wall', y - 2]); }
  return yy;
}
