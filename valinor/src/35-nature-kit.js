'use strict';
// =====================================================================
//  THE NATURE KIT: rounded rock, moss, ivy, cloud-crowned trees, bushes, grass and flowers, painted soft like Stefan's Beleriand paintings
//  (first for Nargothrond, concept/nargothrond-gate.png). Shared by the outdoor places, so none of them falls back to blocks:
//  - nkBoulderGeo: a rounded boulder (a subdivided icosphere pushed out by smooth noise), in six shapes; nkStack piles them into a formation
//  - nkRockMat: the rock's paint laid on from all three sides by where it is in the world, with moss growing over every face turned up
//  - nkCrownGeo, nkTrunkGeo, nkCardGeo: trees of soft lumps on curving trunks, a fringe of leaf cards round the crown; nkFoliageMat sways them
//  - nkIvy: curtains of leaf cards hanging off a top; nkMossStrip: moss draped along a wall's top with tongues over its edges
//  Everything is drawn in instanced batches, leaves alpha-tested (no blending). NK.uT is the time the swaying runs on (set it each frame).
// =====================================================================
const NK = { uT: { value: 0 } };
// --- pictures (each painted once, by its colours)
// weathered limestone: soft blotches every way, faint level bedding, short cracks at all angles; never streaks or bands running down it
function nkRockTex(lit, mid, shade) {
  return hdTex(256, 256, g => {
    g.fillStyle = mid; g.fillRect(0, 0, 256, 256);
    const blob = (x, y, r, col, a) => { for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); gr.addColorStop(0, col.replace('A', a)); gr.addColorStop(1, col.replace('A', 0)); g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2); } };
    const rgba = h => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},A)`; };
    const L = rgba(lit), S = rgba(shade);
    for (let i = 0; i < 70; i++) blob(sr() * 256, sr() * 256, 14 + sr() * 46, sr() < .55 ? L : S, (.18 + sr() * .3).toFixed(2));   // (big soft blotches)
    for (let i = 0; i < 260; i++) blob(sr() * 256, sr() * 256, 3 + sr() * 10, sr() < .5 ? L : S, (.15 + sr() * .25).toFixed(2));   // (pitting)
    for (let k = 0; k < 7; k++) { const y0 = sr() * 256, a = .05 + sr() * .07; g.strokeStyle = (sr() < .5 ? S : L).replace('A', a); g.lineWidth = 2 + sr() * 5; g.beginPath(); for (let x = -8; x <= 264; x += 8) { const y = y0 + Math.sin(x * .03 + k) * 3 + (sr() - .5) * 2; x < 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }   // (faint bedding, roughly level)
    for (let i = 0; i < 34; i++) { let x = sr() * 256, y = sr() * 256, a = sr() * TAU; const n = 3 + (sr() * 5 | 0); g.strokeStyle = S.replace('A', .28 + sr() * .2); g.lineWidth = .8 + sr() * 1.4; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < n; k++) { a += (sr() - .5) * 1.4; x += Math.cos(a) * (4 + sr() * 7); y += Math.sin(a) * (4 + sr() * 7); g.lineTo(x, y); } g.stroke();
      g.strokeStyle = L.replace('A', .25); g.lineWidth = .7; g.beginPath(); g.moveTo(x + 1, y + 1); g.stroke(); }   // (short cracks, any way)
    grit(g, 256, 256, 3500, .05); });
}
// moss: soft cushions in three greens
function nkMossTex(lit, mid, deep) {
  return hdTex(128, 128, g => {
    g.fillStyle = mid; g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 320; i++) { const x = sr() * 128, y = sr() * 128, r = 2 + sr() * 8, v = sr(); g.fillStyle = v < .4 ? deep : v < .75 ? lit : mid; g.globalAlpha = .25 + sr() * .3; for (const ox of [-128, 0, 128]) for (const oy of [-128, 0, 128]) { g.beginPath(); g.ellipse(x + ox, y + oy, r, r * .8, sr() * 3, 0, TAU); g.fill(); } }
    g.globalAlpha = 1; grit(g, 128, 128, 1800, .06); });
}
// a card of leaves (see-through between them), dark at its heart and light at its edges; tall: a hanging spray for ivy, ragged at its foot
function nkLeafTex(dark, light, tall) {
  const W = 64, H = tall ? 192 : 64, t = mkTex(W, H, g => {
    g.clearRect(0, 0, W, H); const cD = new THREE.Color(dark), cL = new THREE.Color(light), n = tall ? 210 : 70;
    for (let i = 0; i < n; i++) { let x, y, e; if (tall) { y = sr() * H * (sr() < .3 ? 1 : .8); const w = W * .5 * (1 - y / H * .55); x = W / 2 + (sr() - .5) * 2 * w; e = clamp(y / H + (sr() - .5) * .4, 0, 1); }
      else { const a = sr() * TAU, d = Math.sqrt(sr()) * 27; x = 32 + Math.cos(a) * d; y = 32 + Math.sin(a) * d * .9; e = d / 27; }
      const c = cD.clone().lerp(cL, clamp(e * .8 + sr() * .35, 0, 1)), r = tall ? 3 + sr() * 3 : 3 + sr() * 3.5, rot = sr() * TAU;
      g.fillStyle = '#' + c.getHexString(); g.beginPath(); g.ellipse(x, y, r, r * .55, rot, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,230,.18)'; g.beginPath(); g.ellipse(x - Math.cos(rot) * r * .3, y - Math.sin(rot) * r * .3, r * .45, r * .22, rot, 0, TAU); g.fill(); } }, false);
  t.magFilter = THREE.LinearFilter; return t;
}
// a tuft of grass blades, and a cluster of little flowers, see-through round them
// (the grass: a neat clump of soft tapering blades fanning out from one root, deep green at its foot to bright at the tips, so it melts into the lawn)
function nkGrassTex() {
  const t = mkTex(128, 128, g => { g.clearRect(0, 0, 128, 128); const N = 34;
    for (let i = 0; i < N; i++) { const f = (i + sr() * .6) / N - .5, x0 = 64 + f * 34, h = 66 + (1 - Math.abs(f) * 1.6) * 48 * (.7 + sr() * .3), b = f * 70 + (sr() - .5) * 10, w = 3.2 + sr() * 1.6, tx = x0 + b, ty = 128 - h;
      const gr = g.createLinearGradient(0, 128, 0, ty); gr.addColorStop(0, '#2f5a22'); gr.addColorStop(.45, ['#5e8f36', '#679a3c', '#588a32'][i % 3]); gr.addColorStop(1, ['#98c45c', '#8ebc56', '#a2cc66'][i % 3]); g.fillStyle = gr;
      g.beginPath(); g.moveTo(x0 - w, 128); g.quadraticCurveTo(x0 + b * .25 - w * .6, 128 - h * .55, tx, ty); g.quadraticCurveTo(x0 + b * .25 + w * .6, 128 - h * .55, x0 + w, 128); g.closePath(); g.fill(); } }, false);
  t.magFilter = THREE.LinearFilter; return t;
}
// (the flowers: a soft mound of leaves, light green, and blooms in cream, white and soft pink held over it on short stems)
function nkFlowerTex() {
  const t = mkTex(128, 128, g => { g.clearRect(0, 0, 128, 128);
    for (let i = 0; i < 22; i++) { const f = (i + sr() * .6) / 22 - .5, x0 = 64 + f * 50, h = 30 + (1 - Math.abs(f) * 1.5) * 26 * (.7 + sr() * .3), b = f * 46, w = 4 + sr() * 2, gr = g.createLinearGradient(0, 128, 0, 128 - h);
      gr.addColorStop(0, '#3e6a2a'); gr.addColorStop(1, ['#8ec05a', '#9ccc64', '#86b852'][i % 3]); g.fillStyle = gr; g.beginPath(); g.moveTo(x0 - w, 128); g.quadraticCurveTo(x0 + b * .3 - w, 128 - h * .6, x0 + b, 128 - h); g.quadraticCurveTo(x0 + b * .3 + w, 128 - h * .6, x0 + w, 128); g.closePath(); g.fill(); }
    for (let i = 0; i < 18; i++) { const x = 18 + sr() * 92, y = 34 + sr() * 46, r = 5 + sr() * 4, c = ['#fff8e8', '#ffd8e4', '#ffffff', '#f8b8cc', '#fff0c8'][i % 5];
      g.strokeStyle = '#5a8a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (sr() - .5) * 6, 128 - 20); g.stroke();
      g.fillStyle = c; for (let p = 0; p < 5; p++) { const a = p / 5 * TAU + i; g.beginPath(); g.arc(x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .55, 0, TAU); g.fill(); } g.fillStyle = '#f2c040'; g.beginPath(); g.arc(x, y, r * .32, 0, TAU); g.fill(); } }, false);
  t.magFilter = THREE.LinearFilter; return t;
}
// --- shapes
// smooth normals for a shape whose faces don't share their corners: every corner at the same place gets the faces' normals averaged
function nkSmooth(g) {
  g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, acc = new Map(), key = i => `${Math.round(p.getX(i) * 1e4)},${Math.round(p.getY(i) * 1e4)},${Math.round(p.getZ(i) * 1e4)}`;
  for (let i = 0; i < p.count; i++) { const k = key(i); let a = acc.get(k); if (!a) acc.set(k, a = [0, 0, 0]); a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); }
  for (let i = 0; i < p.count; i++) { const a = acc.get(key(i)), l = Math.hypot(a[0], a[1], a[2]) || 1; n.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); }
  return g;
}
const nkNoise = (x, y, z, s) => .5 * Math.sin(1.7 * x + 2.1 * y + s) * Math.cos(1.3 * z - .7 * x + s * .5) + .3 * Math.sin(2.9 * y - 1.3 * z + 2 * s) + .2 * Math.sin(3.7 * z + 1.1 * x - s) * Math.cos(2.3 * y + s);
// the six boulders: round, a flat slab, tall, leaning, a wide hump and a lumpy knob. About a unit round its middle (scale each to size).
// Shaded darker underneath by their corners' colour, so a pile reads as weight resting on weight
const NK_SHAPES = [[1, .86, 1, 0, .2], [1.35, .52, 1.12, 0, .16], [.82, 1.4, .86, 0, .2], [.9, 1.22, .9, .32, .2], [1.45, .78, 1.2, 0, .18], [1, 1, 1, 0, .34]];   // ([across, up, along, lean, how lumpy])
function nkBoulderGeo(v, detail = 3) {
  const [sx, sy, sz, lean, lump] = NK_SHAPES[v % 6], g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, sd = v * 1.71 + .4, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { _a.set(p.getX(i), p.getY(i), p.getZ(i)).normalize(); const d = 1 + lump * nkNoise(_a.x * 1.2, _a.y * 1.2, _a.z * 1.2, sd) + lump * .35 * nkNoise(_a.x * 3.1, _a.y * 3.1, _a.z * 3.1, sd * 2.3);
    let x = _a.x * d * sx, y = _a.y * d * sy, z = _a.z * d * sz; if (y < -sy * .55) y = -sy * .55 + (y + sy * .55) * .3; x += lean * y; p.setXYZ(i, x, y, z);   /* (a flattish foot, so it sits) */
    const k = .72 + .28 * clamp(.5 + .6 * _a.y, 0, 1); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = k; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return nkSmooth(g);
}
// an outcrop of rock: one mass from its foot to a rounded top (not boulders piled up), a unit round at its foot and A high. It tapers as it rises,
// bulges in lobes that wander round it, and is weathered into soft shelves along its height (where the moss settles), its top a lumpy dome; it flares
// a little at its foot. Darker low down and in its hollows by its corners' colour. Made once for each look and height, then scaled near evenly
const NK_OC = new Map();
function nkOutcropGeo(v, A) {
  const key = v + '/' + A; if (NK_OC.has(key)) return NK_OC.get(key);
  const sd = v * 2.37 + .9, NA = 30, NB = Math.max(10, Math.round(A * 7)), NC = 7, pos = [], col = [], idx = [], ph = v * .37;
  const rad = (a, t, y) => { const f = ((y / .95 + ph) % 1 + 1) % 1, shelf = .075 * ngSS(0, .2, f) * (1 - ngSS(.25, 1, f));   /* (a shelf every metre or so of a unit-round rock) */
    return (1 - .3 * t + .12 * (1 - ngSS(0, .45, y))) * (1 + .15 * Math.sin(a * 3 + sd + t * 2.2) + .07 * Math.sin(a * 5 - sd * 1.3 + t * 4) + .04 * Math.sin(a * 9 + t * 7)) * (1 + shelf); };
  const put = (a, r, y) => { const x = Math.cos(a) * r, z = Math.sin(a) * r, n = nkNoise(x * 1.4, y * 1.4, z * 1.4, sd) * .1 + nkNoise(x * 3.3, y * 3.3, z * 3.3, sd * 1.7) * .04, k = 1 + n;
    pos.push(x * k, y + n * .3, z * k); const c = clamp(.68 + .22 * Math.min(1, y / 1.5) + n * 1.6, .5, 1); col.push(c, c, c); };
  const body = A * .88, rt = j => rad(0, 1, body);
  for (let j = 0; j <= NB; j++) { const t = j / NB, y = t * body; for (let i = 0; i <= NA; i++) { const a = i / NA * TAU; put(a, rad(a, t, y), y); } }
  for (let j = 1; j <= NC; j++) { const u = j / NC * Math.PI / 2; for (let i = 0; i <= NA; i++) { const a = i / NA * TAU, r = rad(a, 1, body) * Math.cos(u); put(a, r, body + Math.sin(u) * (A - body + .3 * rt()) * (1 + .15 * Math.sin(a * 2 + sd))); } }
  for (let j = 0; j < NB + NC; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + NA + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  const out = nkSmooth(g.toNonIndexed()); NK_OC.set(key, out); return out;
}
// an outcrop from its foot (q, in the world) h high and r round, in one of four looks: pushes [geometry, [x, y, z, sx, sy, sz, turn]] onto out
const NK_OCA = [1, 1.8, 3, 5, 8];
function nkOutcrop(out, q, r, h, v) { const want = h / r; let A = NK_OCA[0]; for (const a of NK_OCA) if (Math.abs(Math.log(a / want)) < Math.abs(Math.log(A / want))) A = a; out.push([nkOutcropGeo(v ?? (Math.random() * 4 | 0), A), [q.x, q.y, q.z, r, h / A, r, rand(0, TAU), rand(-.07, .07), rand(-.07, .07)]]); }   // (each leaning a little)
// instances turned every way: [x, y, z, sx, sy, sz, turn, tilt about x, tilt about z]
function nkInst(geo, mat, list) {
  const im = new THREE.InstancedMesh(geo, mat, list.length), Q = new THREE.Quaternion(), E = new THREE.Euler(), S3 = new V3(), P3 = new V3();
  list.forEach((d, i) => { Q.setFromEuler(E.set(d[7] || 0, d[6] || 0, d[8] || 0, 'YXZ')); _m4.compose(P3.set(d[0], d[1], d[2]), Q, S3.set(d[3], d[4] ?? d[3], d[5] ?? d[3])); im.setMatrixAt(i, _m4); });
  im.frustumCulled = false; scene.add(im); return im;
}
// a formation of rock from its foot (q, in the world) h high and r round: a stack of 2-4 boulders, each smaller than the one under it, set off and
// tilted a little, so its outline is lumpy and rounded. Pushes [shape, x, y, z, sx, sy, sz, turn, tilt, tilt] onto out
// o.mass: a cliff's mass instead, as many wide bulging boulders as its height needs, hardly smaller as they go up, overlapping with no gaps
function nkStack(out, q, r, h, o = {}) {
  const n = o.mass ? Math.max(1, Math.round(h / (r * 1.6))) : clamp(Math.round(h / (r * 1.25)), 1, 4), wide = o.wide || 1; let y = q.y, ox = 0, oz = 0, rr = r;
  const fr = o.mass ? Array(n).fill(1.45 / n) : n === 1 ? [1] : n === 2 ? [.6, .5] : n === 3 ? [.44, .36, .32] : [.34, .28, .24, .22];
  for (let k = 0; k < n; k++) { const hk = h * fr[k] * (o.mass ? 1 : 1.12), v = o.shapes ? o.shapes[(Math.random() * o.shapes.length) | 0] : o.mass ? [0, 2, 3, 5, 2][(Math.random() * 5) | 0] : k === n - 1 ? [0, 5, 2][(Math.random() * 3) | 0] : [0, 2, 3, 4, 5][(Math.random() * 5) | 0], [sx, sy] = NK_SHAPES[v];
    const syK = hk / (2 * sy), rx = rr * wide / sx, rz = rr / NK_SHAPES[v][2];
    out.push([v, q.x + ox, y + hk * .5, q.z + oz, rx, syK, rz * rand(.85, 1.1), rand(0, TAU), rand(-.12, .12), rand(-.12, .12)]);
    y += hk * (o.mass ? .64 : .8); ox += rand(-.22, .22) * rr * (o.mass ? 1.4 : 1); oz += rand(-.22, .22) * rr * (o.mass ? 1.4 : 1); rr *= o.mass ? rand(.9, 1.02) : rand(.72, .86); }
  return y;
}
// the rock's paint: the picture laid on from three sides by where it is in the world, moss over every face turned up (normal.y above about .55)
// with a ragged edge from a noise in the world, creeping down the sides in patches. o.moss: how much moss (0 none), o.color: a tint
const NK_GLSL_NOISE = `float nkH(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float nkN(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(nkH(i), nkH(i + vec3(1, 0, 0)), f.x), mix(nkH(i + vec3(0, 1, 0)), nkH(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(nkH(i + vec3(0, 0, 1)), nkH(i + vec3(1, 0, 1)), f.x), mix(nkH(i + vec3(0, 1, 1)), nkH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`;
function nkRockMat(rockT, mossT, o = {}) {
  const S_ = (o.size || 14).toFixed(2), MS = (o.mossSize || 6).toFixed(2), MO = (o.moss ?? 1).toFixed(2), m = new THREE.MeshLambertMaterial({ map: rockT, color: o.color ?? 0xffffff, vertexColors: o.vc !== false });
  m.onBeforeCompile = sh => {
    ps1Compile(sh); sh.uniforms.nkMoss = { value: mossT };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRW;\nvarying vec3 vRN;').replace('#include <project_vertex>', `{ vec4 wp = vec4(transformed, 1.0); vec3 wn = objectNormal;
        #ifdef USE_INSTANCING
          wp = instanceMatrix * wp; wn = mat3(instanceMatrix) * wn;
        #endif
        wp = modelMatrix * wp; vRW = wp.xyz; vRN = mat3(modelMatrix) * wn; }
      #include <project_vertex>`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D nkMoss;\nvarying vec3 vRW;\nvarying vec3 vRN;\n' + NK_GLSL_NOISE).replace('#include <map_fragment>', `vec3 nN = normalize(vRN), bl = pow(abs(nN), vec3(4.0)); bl /= bl.x + bl.y + bl.z;
      vec4 tx = texture2D(map, vRW.zy / ${S_}) * bl.x + texture2D(map, vRW.xz / ${S_}) * bl.y + texture2D(map, vRW.xy / ${S_}) * bl.z;
      vec4 ms = texture2D(nkMoss, vRW.zy / ${MS}) * bl.x + texture2D(nkMoss, vRW.xz / ${MS}) * bl.y + texture2D(nkMoss, vRW.xy / ${MS}) * bl.z;
      float nz = nkN(vRW * .3) * .55 + nkN(vRW * 1.1) * .3 + nkN(vRW * 3.7) * .15;
      float mk = smoothstep(.6, .8, nN.y + (nz - .5) * .7);
      mk = max(mk, smoothstep(.72, .86, nz) * smoothstep(-.1, .4, nN.y) * .8) * ${MO};
      tx.rgb *= .9 + .2 * nkN(vRW * .08);
      diffuseColor *= mapTexelToLinear(mix(tx, ms, mk));`);
    gfxLambertWet(sh, 'vRW', 'vRN');   // (wet by water: src/60-graphics.js)
  };
  m.customProgramCacheKey = () => 'nkRock' + S_ + MS + MO; return m;
}
// --- trees: a crown of soft lumps gathered in 4-6 puffy clusters round a middle one, with one on top, so its outline breaks up into puffs with gaps
//     between (shape 0 round, 1 broad and spreading, 2 tall), a little flattened, a unit across about its middle. Shaded in three bands by its corners'
//     colour (dark inside and below, mid, lit on top and outside: nkBand); limbs from the trunk's top out into its lower clusters, seen from under it.
//     o.lumps: one cloud of that many lumps instead (the bushes)
const nkBand = (C3, x, y, z) => { const l = Math.hypot(x, y, z) || 1, L = clamp(.42 + .5 * y / l, 0, 1) * .62 + clamp(Math.hypot(x, z) / .45, 0, 1) * .2 + y * .5; return L < .45 ? C3[0].clone().lerp(C3[1], ngSS(.2, .45, L)) : C3[1].clone().lerp(C3[2], ngSS(.5, .85, L)); };
function nkCrownGeo(seed, o = {}) {
  const s0 = _seed; _seed = 7919 + seed * 104729; const gs = [], C3 = [new THREE.Color(o.dark ?? 0x22402a), new THREE.Color(o.mid ?? 0x436c34), new THREE.Color(o.lit ?? 0x86aa4c)];
  const shape = o.shape ?? seed % 3, fl = o.flat ?? [.8, .68, .9][shape], spread = [1, 1.18, .82][shape], tall = [1, .72, 1.3][shape], lumps = [], limbs = [];
  if (o.lumps) { lumps.push([0, .02, 0, .44]); for (let k = 1; k < o.lumps; k++) { const a = k / (o.lumps - 1) * TAU * 1.618 + sr(), d = .2 + sr() * .2, up = sr() * .5 - .15; lumps.push([Math.cos(a) * d, up * .5, Math.sin(a) * d, .2 + sr() * .14]); } }
  else { lumps.push([0, .08 * tall, 0, .28]); const nc = 4 + (sr() * 3 | 0);
    for (let c = 0; c <= nc; c++) { const top = c === nc, a = c / nc * TAU + sr() * .7, d = top ? sr() * .06 : (.25 + sr() * .1) * spread, cy = top ? .27 * tall : (sr() * .36 - .16) * tall, cx = Math.cos(a) * d, cz = Math.sin(a) * d, r = top ? .21 : .16 + sr() * .06;
      lumps.push([cx, cy, cz, r]); if (!top && cy < .1) limbs.push([cx, cy, cz]);
      for (let k = 0, m = 2 + (sr() * 2 | 0); k < m; k++) { const b = a + (sr() - .5) * 2.4, e = r * (.7 + sr() * .3); lumps.push([cx + Math.cos(b) * e, cy + (sr() * .9 - .25) * r, cz + Math.sin(b) * e, r * (.5 + sr() * .25)]); } } }
  for (const [lx, ly, lz, r] of lumps) { const g = new THREE.IcosahedronGeometry(1, r > .25 && !o.small ? 2 : 1), p = g.attributes.position, nn = new Float32Array(p.count * 3), col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { _a.set(p.getX(i), p.getY(i), p.getZ(i)).normalize(); const w = 1 + .08 * Math.sin(_a.x * 7 + seed) * Math.sin(_a.z * 6 - _a.y * 5), y = _a.y * fl, px = lx + _a.x * r * w, py = ly + y * r * w, pz = lz + _a.z * r * w; p.setXYZ(i, px, py, pz);
      _b.set(lx + _a.x * r, (ly + y * r) / fl, lz + _a.z * r).normalize(); _a.lerp(_b, .45).normalize(); _a.toArray(nn, i * 3);   /* (normals leaning out from the whole crown, so it shades as one soft cloud) */
      nkBand(C3, px, py, pz).toArray(col, i * 3); }
    g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); gs.push(g); }
  // the limbs: from the trunk just under the crown's middle, curving up and out into each low cluster, thinning as they go
  const B0 = new THREE.Color(0x4a3420), B1 = new THREE.Color(0x7a5a3a);
  for (const [cx, cy, cz] of limbs) { const crv = new THREE.QuadraticBezierCurve3(new V3(0, -.2, 0), new V3(cx * .3, cy - .14, cz * .3), new V3(cx * .9, cy - .02, cz * .9)), TS = 6, RS = 5, g = new THREE.TubeGeometry(crv, TS, .032, RS, false), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = Math.floor(i / (RS + 1)) / TS, c_ = crv.getPoint(t), k = 1 - .6 * t; p.setXYZ(i, c_.x + (p.getX(i) - c_.x) * k, c_.y + (p.getY(i) - c_.y) * k, c_.z + (p.getZ(i) - c_.z) * k); }
    g.computeVertexNormals(); const ng = g.toNonIndexed(), col = new Float32Array(ng.attributes.position.count * 3); for (let i = 0; i < ng.attributes.position.count; i++) B0.clone().lerp(B1, .3 + .4 * clamp(ng.attributes.position.getY(i) + .2, 0, 1)).toArray(col, i * 3);
    ng.setAttribute('color', new THREE.BufferAttribute(col, 3)); gs.push(ng); }
  _seed = s0; const out = mergeGeos(gs); Object.assign(out.userData, { lumps, fl, C3 }); return out;
}
// a trunk a unit tall, curving as it goes up (bend: how far its top leans), thick at its foot; bark-brown, darker below
function nkTrunkGeo(bend, seg = 6) {
  const pts = []; for (let k = 0; k <= 6; k++) { const t = k / 6; pts.push(new V3(Math.sin(t * 2.2) * bend * t, t, Math.sin(t * 3.1 + 1) * bend * .3 * t)); }
  const crv = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(crv, 8, .5, seg, false), p = g.attributes.position, col = new Float32Array(p.count * 3), c0 = new THREE.Color(0x3e2c1c), c1 = new THREE.Color(0x7a5a3a);
  for (let i = 0; i < p.count; i++) { const t = clamp(p.getY(i), 0, 1), c_ = crv.getPoint(t), k = 1.2 - .7 * t + (t < .08 ? .5 * (1 - t / .08) : 0); p.setXYZ(i, c_.x + (p.getX(i) - c_.x) * k, p.getY(i), c_.z + (p.getZ(i) - c_.z) * k); c0.clone().lerp(c1, .3 + .5 * t).toArray(col, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); g.userData.top = crv.getPoint(1); return g;
}
// a leaf card: crossed quads a unit across, its foot at its middle (for a crown's fringe) or at 0 (grass, flowers: o.foot)
function nkCardGeo(o = {}) {
  const gs = [], n = o.n || 2; for (let k = 0; k < n; k++) { const g = new THREE.PlaneGeometry(1, 1); if (o.foot) g.translate(0, .5, 0); g.rotateY(k / n * Math.PI); if (o.tilt) g.rotateX(o.tilt); gs.push(g.toNonIndexed()); }
  const g = mergeGeos(gs), p = g.attributes.position, nn = g.attributes.normal; for (let i = 0; i < p.count; i++) nn.setXYZ(i, 0, 1, 0);   /* (lit from above, like the crown under it, not by their own facing) */
  return g;
}
// the leaves' look: lit, coloured by their corners (and each one's own tint), a soft lighter rim towards the edges, swaying slightly.
// sway: how far it moves, per metre over its foot (in its own terms); card: alpha-tested see-through leaves; leafy: cover the green with little clusters
// of leaves, this many to a unit (each one a shade lighter on top, darker in the cracks between them: not on phones, where it costs too much)
function nkFoliageMat(o = {}) {
  const m = new THREE.MeshLambertMaterial({ color: o.color ?? 0xffffff, map: o.map || null, vertexColors: !!o.vc, alphaTest: o.map ? .5 : 0, side: o.map ? THREE.DoubleSide : THREE.FrontSide, emissive: o.emissive ?? 0x081008 });
  const SW = (o.sway ?? .04).toFixed(3), RIM = (o.rim ?? .22).toFixed(2), RC = new THREE.Color(o.rimC ?? 0xd8f0a0);
  const LF = o.leafy && o.vc && !COARSE ? (+o.leafy).toFixed(1) : '';
  m.onBeforeCompile = sh => { ps1Compile(sh); sh.uniforms.uT = NK.uT;
    sh.vertexShader = 'uniform float uT;\nvarying float vRim;\nvarying vec3 vLP;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vLP = position;
        { vec3 ip = vec3(0.0);
          #ifdef USE_INSTANCING
            ip = instanceMatrix[3].xyz;
          #endif
          float ph = ip.x * .37 + ip.z * .23, k = max(0.0, position.y + .5) * ${SW};
          transformed.x += sin(uT * 1.1 + ph) * k; transformed.z += cos(uT * .83 + ph * 1.3) * k * .8; }`)
      .replace('#include <project_vertex>', '#include <project_vertex>\n vRim = 1.0 - abs(dot(normalize(transformedNormal), normalize(-mvPosition.xyz)));');
    sh.fragmentShader = 'varying float vRim;\nvarying vec3 vLP;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(${RC.r.toFixed(3)}, ${RC.g.toFixed(3)}, ${RC.b.toFixed(3)}) * pow(vRim, 2.5) * ${RIM} * diffuseColor.rgb;`);
    if (o.map) sh.fragmentShader = sh.fragmentShader.replace('gl_FrontFacing ) ? vLightFront : vLightBack', 'gl_FrontFacing ) ? vLightFront : vLightFront').replace('gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'gl_FrontFacing ) ? vIndirectFront : vIndirectFront');   /* (a card lit the same from both its sides, as the crown or the ground under it is: not dark from behind) */
    if (LF) sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 p = vLP * ${LF}, ip = floor(p), fp = fract(p), best = vec3(0.0); float d1 = 9.0, d2 = 9.0, id = 0.0;
          for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) for (int k = -1; k <= 1; k++) { vec3 g = vec3(float(i), float(j), float(k)), c = ip + g;
            vec3 h = fract(sin(vec3(dot(c, vec3(127.1, 311.7, 74.7)), dot(c, vec3(269.5, 183.3, 246.1)), dot(c, vec3(113.5, 271.9, 124.6)))) * 43758.5453), r = g + h * .9 - fp; float d = dot(r, r);
            if (d < d1) { d2 = d1; d1 = d; id = h.x; best = r; } else if (d < d2) d2 = d; }
          float e = sqrt(d2) - sqrt(d1), lf = smoothstep(.0, .45, e), up = smoothstep(-.45, .45, -best.y), w = step(vColor.r * 1.04, vColor.g);
          diffuseColor.rgb *= mix(1.0, mix(.86, 1.0, lf) * (.95 + .1 * id) * (.8 + .32 * up), w); }`); };
  m.customProgramCacheKey = () => 'nkFol' + SW + RIM + (o.map ? 'c' : '') + (o.vc ? 'v' : '') + LF; return m;
}
// a whole wood of round trees in batches: list of [x, y, z (foot), crown across, height, tint]; o.kinds crown shapes; o.leaf the fringe's picture.
// Returns the batches. Each crown sits on its own curving trunk; leaf cards stand out of every cluster, each coloured as the crown is where it sits
// (darker below and inside, lighter on top), so its outline is soft and leafy, not faceted
function nkTrees(list, o = {}) {
  if (!list.length) return []; const K = o.kinds || 3, crowns = Array.from({ length: K }, (_, v) => nkCrownGeo(v + (o.seed || 0), o.crown || {})), trunks = [nkTrunkGeo(.18), nkTrunkGeo(-.22), nkTrunkGeo(.3)];
  const cl = crowns.map(() => []), tl = trunks.map(() => []), fr = [], tints = o.tints || [0xffffff, 0xe8f4d0, 0xfff4d4, 0xdcecd4], c = new THREE.Color();
  for (const [x, y, z, cw, h, tint] of list) { const v = (Math.random() * K) | 0, tv = (Math.random() * 3) | 0, ry = rand(0, TAU), th = Math.max(cw * .35, h - cw * .55), top = trunks[tv].userData.top, cs = Math.cos(ry), sn = Math.sin(ry);
    const tx = x + (top.x * cs + top.z * sn) * th, tz = z + (-top.x * sn + top.z * cs) * th, cy = y + th + cw * .12;
    tl[tv].push([x, y - .3, z, cw * .1, th + .3, cw * .1, ry]); cl[v].push([tx, cy, tz, cw, cw, cw, ry, tint]);
    const U = crowns[v].userData, tc = c.set(tint ?? 0xffffff).clone();
    for (const [lx, ly, lz, r] of U.lumps) { if (Math.hypot(lx, lz) < .12 && ly < .15) continue; for (let k = 0; k < 3; k++) { _a.set(rand(-1, 1), rand(.05, 1), rand(-1, 1)).normalize(); const px = lx + _a.x * r * .95, py = ly + _a.y * r * U.fl * .95, pz = lz + _a.z * r * .95;
      const wx = px * cs + pz * sn, wz = -px * sn + pz * cs, sz = cw * rand(.13, .2), col = nkBand(U.C3, px, py, pz).multiply(tc).multiplyScalar(.82 + .3 * clamp(_a.y + .3, 0, 1));
      fr.push([tx + wx * cw, cy + py * cw - sz * .3, tz + wz * cw, sz, sz, sz, rand(0, TAU), col]); } } }
  const out = [], fol = nkFoliageMat({ vc: true, sway: o.sway ?? .05, rimC: o.rimC, leafy: 24 }), bark = nkFoliageMat({ vc: true, sway: .01, rim: .05, emissive: 0x050302 });
  const tinted = (im, l) => { if (l[0] && l[0][7] !== undefined) { l.forEach((e, i) => im.setColorAt(i, c.set(e[7] ?? 0xffffff))); im.instanceColor.needsUpdate = true; } return im; };
  trunks.forEach((g, v) => { if (tl[v].length) { const m = instanced(g, bark, tl[v]); m.castShadow = true; out.push(m); } });
  crowns.forEach((g, v) => { if (cl[v].length) { const m = tinted(instanced(g, fol, cl[v]), cl[v]); m.castShadow = m.receiveShadow = true; out.push(m); } });
  if (fr.length && o.leaf !== false) { const m = tinted(instanced(nkCardGeo({ n: 2 }), nkFoliageMat({ map: o.leaf || NK.leafG(), color: o.leafC ?? 0xffffff, sway: (o.sway ?? .05) * 1.4, rim: .06, emissive: 0x060a04 }), fr), fr); m.userData.noCast = true; out.push(m); }
  return out;
}
NK.leafT = () => TX.nkLeaf || (TX.nkLeaf = nkLeafTex('#22402a', '#86aa4c'));
NK.leafG = () => TX.nkLeafG || (TX.nkLeafG = nkLeafTex('#b0b0a6', '#ffffff'));   // (pale leaves, for cards that take their colour from the crown)
// little round bushes (mini crowns, 1-2 m), on the ground: list of [x, y, z, across, tint]
function nkBushes(list, o = {}) {
  if (!list.length) return []; const geos = [0, 1].map(v => nkCrownGeo(40 + v + (o.seed || 0), { lumps: 7, flat: .7, small: true, ...(o.crown || {}) })), L2 = [[], []], fr = [], c = new THREE.Color();
  for (const [x, y, z, w, tint] of list) { const v = (Math.random() * 2) | 0, ry = rand(0, TAU), tc = c.set(tint ?? 0xffffff).clone(); L2[v].push([x, y + w * .3, z, w, w * .85, w, ry, tint]);
    for (let k = 0; k < 7; k++) { const a = rand(0, TAU), h = rand(-.1, .45), sz = w * rand(.26, .38), col = nkBand(geos[v].userData.C3, Math.cos(a) * .42, h, Math.sin(a) * .42).multiply(tc).multiplyScalar(.7 + .5 * h); fr.push([x + Math.cos(a) * w * .42, y + w * (.3 + h * .85) - sz * .3, z + Math.sin(a) * w * .42, sz, sz, sz, rand(0, TAU), col]); } }
  const out = [], fol = nkFoliageMat({ vc: true, sway: .03, leafy: 12 });
  const tinted = (im, l) => { l.forEach((e, i) => im.setColorAt(i, c.set(e[7] ?? 0xffffff))); im.instanceColor.needsUpdate = true; return im; };
  geos.forEach((g, v) => { if (L2[v].length) { const m = tinted(instanced(g, fol, L2[v]), L2[v]); m.receiveShadow = true; m.userData.noCast = true; out.push(m); } });
  if (o.leaf !== false) { const m = tinted(instanced(nkCardGeo({ n: 2 }), nkFoliageMat({ map: NK.leafG(), sway: .05, rim: .06, emissive: 0x060a04 }), fr), fr); m.userData.noCast = true; out.push(m); }
  return out;
}
// tufts of grass and clusters of flowers: [x, y, z, size]
function nkTufts(list, tex, o = {}) {
  if (!list.length) return null; const m = instanced(nkCardGeo({ n: 3, foot: true }), nkFoliageMat({ map: tex, sway: o.sway ?? .12, rim: .05, color: o.color ?? 0xffffff, emissive: o.emissive ?? 0x0c1408 }), list.map(([x, y, z, s]) => [x, y - .05, z, s, s * rand(.8, 1.2), s, rand(0, TAU)]));
  m.userData.noCast = true; m.receiveShadow = true; return m;
}
// ivy: thick curtains hanging off a top. list of [x, y, z (where it hangs from, in the world), length, facing (radians, the way out from the face it
// hangs on, in the world's x-z), width]. Each is 2-3 layers of leaf cards, darker at the root and lighter at the tips, tapering to ragged ends, swaying slowly
function nkIvy(list, o = {}) {
  const tex = o.tex || TX.nkIvy || (TX.nkIvy = nkLeafTex(o.dark || '#3e5a34', o.light || '#8aaa54', true)), pos = [], uv = [], col = [], sw = [], ph = [], idx = []; let n = 0;
  const cR = new THREE.Color(o.root ?? 0x3e5a34), cT = new THREE.Color(o.tip ?? 0x8aaa54), c = new THREE.Color();
  for (const [x, y, z, len, face, wid] of list) { const ox = Math.cos(face), oz = Math.sin(face), ax = -oz, az = ox, nc = Math.max(1, Math.round(wid / .8)), layers = len > 4 ? 3 : 2, p0 = rand(0, 6);
    for (let L = 0; L < layers; L++) for (let k = 0; k < nc; k++) { const w = wid / nc * rand(1.1, 1.5), off = (k + .5) / nc - .5, l_ = len * rand(.55, 1) * (L ? rand(.6, .9) : 1), out = .08 + L * .14, cx = x + ax * off * wid + ox * out, cz = z + az * off * wid + oz * out, seg = 4;
      for (let j = 0; j <= seg; j++) { const v = j / seg, taper = 1 - v * .55, yy = y + .15 - v * l_, bow = Math.sin(v * Math.PI) * .12 * (1 + L);   /* (a little belly outwards) */
        for (const sd of [-.5, .5]) { pos.push(cx + ax * sd * w * taper + ox * bow, yy, cz + az * sd * w * taper + oz * bow); uv.push(sd + .5, 1 - v * l_ / 4.5 - L * .31); c.copy(cR).lerp(cT, Math.min(1, v * 1.1 + L * .15)); col.push(c.r, c.g, c.b); sw.push(v * l_ / 6); ph.push(p0 + k * .7); } }
      for (let j = 0; j < seg; j++) { const a = n + j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } n += (seg + 1) * 2; } }
  if (!n) return null; const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute('aSw', new THREE.Float32BufferAttribute(sw, 1)); geo.setAttribute('aPh', new THREE.Float32BufferAttribute(ph, 1)); geo.setIndex(idx); geo.computeVertexNormals();
  { const nn = geo.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, nn.getX(i) * .4, .8, nn.getZ(i) * .4); }   /* (lit mostly from above, so the curtains don't go black when the sun's behind them) */
  const mat = new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, color: 0xffffff, emissive: 0x0a1408, alphaTest: .5, side: THREE.DoubleSide });
  mat.onBeforeCompile = sh => { ps1Compile(sh); sh.uniforms.uT = NK.uT; sh.vertexShader = 'uniform float uT;\nattribute float aSw;\nattribute float aPh;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.x += sin(uT * .9 + aPh) * aSw * aSw * .5; transformed.z += cos(uT * .7 + aPh) * aSw * aSw * .4;'); };
  mat.customProgramCacheKey = () => 'nkivy'; const m = new THREE.Mesh(geo, mat); m.userData.keep = true; m.userData.noCast = true; scene.add(m); return m;
}
// weeping willows: list of [x, y, z (foot), crown across, height]. A round crown on a curving trunk, and long curtains of leaves falling from all round it
// almost to the ground, in two rings (the ivy's curtains, swaying), deep green at the root and pale yellow-green at the tips
function nkWillows(list, o = {}) {
  if (!list.length) return []; const out = nkTrees(list.map(([x, y, z, cw, h]) => [x, y, z, cw, h, 0xffffff]), { seed: o.seed ?? 51, crown: { dark: 0x3e6a2a, mid: 0x6a9a3c, lit: 0xb0d060, flat: .66, ...(o.crown || {}) }, sway: .03, leaf: false }), cur = [];
  for (const [x, y, z, cw, h] of list) { const cy = y + h - cw * .43, n = Math.max(8, Math.round(cw * 1.6)), a0 = rand(0, TAU);
    for (let k = 0; k < n; k++) { const a = a0 + k / n * TAU + rand(-.12, .12), r = cw * rand(.4, .47); cur.push([x + Math.cos(a) * r, cy + cw * .12, z + Math.sin(a) * r, Math.max(1.5, cy - y - rand(.3, 1.2)), a, cw * .42]); }
    for (let k = 0; k < (n >> 1); k++) { const a = a0 + (k + .5) / (n >> 1) * TAU, r = cw * .26; cur.push([x + Math.cos(a) * r, cy + cw * .3, z + Math.sin(a) * r, (cy - y) * rand(.55, .8), a, cw * .4]); } }
  const iv = nkIvy(cur, { tex: TX.nkWillow || (TX.nkWillow = nkLeafTex('#4a7a30', '#c0dc70', true)), root: o.root ?? 0x5a8a38, tip: o.tip ?? 0xc8e070 }); if (iv) out.push(iv); return out;
}
// reed beds: tall see-through tufts of thin blades, olive at the foot to pale straw at the tips, a brown head here and there, swaying in the wind.
// list of [x, y, z (foot), height]
function nkReedTex() {
  const t = mkTex(64, 128, g => { g.clearRect(0, 0, 64, 128);
    for (let i = 0; i < 26; i++) { const x0 = 10 + sr() * 44, h = 70 + sr() * 56, b = (sr() - .5) * 18, w = 1.3 + sr() * 1.1, tx = x0 + b, ty = 128 - h, gr = g.createLinearGradient(0, 128, 0, ty);
      gr.addColorStop(0, '#4e5a26'); gr.addColorStop(.5, ['#8a8a40', '#9a9448', '#7a8a38'][i % 3]); gr.addColorStop(1, ['#e0d488', '#d0c878', '#e8e098'][i % 3]); g.fillStyle = gr;
      g.beginPath(); g.moveTo(x0 - w, 128); g.quadraticCurveTo(x0 + b * .3 - w * .4, 128 - h * .5, tx, ty); g.quadraticCurveTo(x0 + b * .3 + w * .4, 128 - h * .5, x0 + w, 128); g.closePath(); g.fill();
      if (i % 6 === 0) { g.fillStyle = '#7a5434'; g.beginPath(); g.ellipse(x0 + b * .8, ty + 10, 2.2, 6.5, -b * .01, 0, TAU); g.fill(); } } }, false);
  t.magFilter = THREE.LinearFilter; return t;
}
function nkReeds(list, o = {}) {
  if (!list.length) return null; const tex = TX.nkReed || (TX.nkReed = nkReedTex());
  const m = instanced(nkCardGeo({ n: 3, foot: true }), nkFoliageMat({ map: tex, sway: o.sway ?? .09, rim: .05, color: o.color ?? 0xffffff, emissive: o.emissive ?? 0x0e1006 }), list.map(([x, y, z, h]) => { const w = h * rand(.55, .8); return [x, y - .15, z, w, h, w, rand(0, TAU)]; }));
  m.userData.noCast = true; m.receiveShadow = true; return m;
}
// moss draped along a wall's top: pts [[x, y, z]] in the world along its top's middle, w the top's width. A soft cushion over the top and tongues hanging
// over both edges, ragged; drawn in the moss's own look
function nkMossStrip(runs, mossT, o = {}) {
  const pos = [], uv = [], col = [], idx = []; let n = 0; const cL = new THREE.Color(o.lit ?? 0x7a9a48), cD = new THREE.Color(o.dark ?? 0x3e5a34), c = new THREE.Color();   // (o.lit, o.dark: its colours, snow instead of moss)
  for (const { pts, w } of runs) { if (pts.length < 2) continue; const prof = [[-1, -1], [-1, 0], [-.75, .09], [-.35, .14], [0, .15], [.35, .14], [.75, .09], [1, 0], [1, -1]], P = prof.length;   /* (across the top: [-1..1 of its half width (and out past it), up]) */
    for (let i = 0; i < pts.length; i++) { const A = pts[Math.max(0, i - 1)], Bq = pts[Math.min(pts.length - 1, i + 1)], tx = Bq[0] - A[0], tz = Bq[2] - A[2], l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l, [x, y, z] = pts[i];
      const tongue = [o.tongue ?? .55, o.tongue ?? .55].map((t, sd) => t * Math.max(0, .25 + nkNoise(x * .9 + sd * 7, z * .7, i * .37, 1.3) * 1.1 + (Math.random() - .5) * .5));
      prof.forEach(([u, v], k) => { const sd = u < 0 ? 0 : 1, hw = w / 2 + .06, dy = v < 0 ? -tongue[sd] : v * (o.puff ?? .22), out = v < 0 ? .1 : 0, uu = u * hw + Math.sign(u) * out;
        pos.push(x + nx * uu, y + dy, z + nz * uu); uv.push(k / (P - 1) * w / 2, i * .5); c.copy(cD).lerp(cL, v < 0 ? .25 : .55 + v * 3); col.push(c.r, c.g, c.b); });
      if (i) for (let k = 0; k + 1 < P; k++) { const a = n + (i - 1) * P + k, b = a + P; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
    n += pts.length * P; }
  if (!n) return null; const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const t = mossT.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; const m = new THREE.Mesh(geo, ps1(new THREE.MeshLambertMaterial({ map: t, vertexColors: true, side: THREE.DoubleSide, emissive: 0x0a1406 }))); m.receiveShadow = true; m.userData.keep = true; scene.add(m); return m;
}
// a block with its edges rounded off (about .15-.3 m, less on small ones), centred, w across, h up, d deep; made once per size
const NK_RBG = new Map();
function nkRBox(w, h, d) { const k = [w, h, d].map(v => v.toFixed(2)).join(); if (NK_RBG.has(k)) return NK_RBG.get(k); const r = Math.min(.28, Math.min(w, h, d) * .22), q = r * .4, sh = new THREE.Shape(), hw = Math.max(.005, w / 2 - r - q), hh = Math.max(.005, h / 2 - r - q), w2 = hw + q, h2 = hh + q;
  sh.moveTo(-hw, -h2); sh.lineTo(hw, -h2); sh.absarc(hw, -hh, q, -Math.PI / 2, 0); sh.lineTo(w2, hh); sh.absarc(hw, hh, q, 0, Math.PI / 2); sh.lineTo(-hw, h2); sh.absarc(-hw, hh, q, Math.PI / 2, Math.PI); sh.lineTo(-w2, -hh); sh.absarc(-hw, -hh, q, Math.PI, Math.PI * 1.5);
  const g = new THREE.ExtrudeGeometry(sh, { depth: Math.max(.01, d - 2 * r), bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 2, curveSegments: 3 }); g.translate(0, 0, -(d - 2 * r) / 2); NK_RBG.set(k, g); return g; }
// flagstones laid every which way: irregular rounded stones of a few sizes, mortar and moss between (a picture with no grid in it), in three tones
function nkFlagTex(lit, mid, joint) {
  return hdTex(256, 256, g => { g.fillStyle = joint; g.fillRect(0, 0, 256, 256); const P_ = []; for (let i = 0; i < 46; i++) P_.push([sr() * 256, sr() * 256]);
    const near = (x, y) => { let a = 1e9, b = 1e9, k = 0; for (let i = 0; i < P_.length; i++) for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { const d = Math.hypot(x - P_[i][0] - ox, y - P_[i][1] - oy); if (d < a) { b = a; a = d; k = i; } else if (d < b) b = d; } return [b - a, k]; };
    const img = g.getImageData(0, 0, 256, 256), L = new THREE.Color(lit), M = new THREE.Color(mid), J = new THREE.Color(joint), shade = P_.map(() => .82 + sr() * .3);
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const [e, k] = near(x, y), t = clamp((e - 1.5) / 5, 0, 1), c = M.clone().lerp(L, t * .7).multiplyScalar(shade[k] * (.94 + Math.random() * .1)); if (e < 2.4) c.lerp(J, 1 - e / 2.4); const o = (y * 256 + x) * 4; img.data[o] = c.r * 255; img.data[o + 1] = c.g * 255; img.data[o + 2] = c.b * 255; img.data[o + 3] = 255; }
    g.putImageData(img, 0, 0); grit(g, 256, 256, 2500, .05); });
}
