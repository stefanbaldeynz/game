'use strict';
// =====================================================================
//  GRAPHICS: the rendering pass tried on Nargothrond (the briefs G1 to G5), for the HD look only (the retro look keeps its flat PS1 shading).
//  GFX holds one switch per feature; &gfx=-ao,-rays turns some off by name, &gfx=0 all of them (today's look), &gfx=ao:2 sets a level.
//  G1 the sky: a shader sky (sun disc and glow, clouds, a haze at the horizon) from each place's own env colours, caught in an HDR
//  environment that lights and reflects on every surf() material, and fog that lies thick low down and thins with height.
// =====================================================================
const GFX = { sky: 1, hfog: 1, detail: 1, ao: 1, farShadow: 1, reflect: 1, hitLights: 1, rays: 1 };
{ const g = new URLSearchParams(location.search).get('gfx'); if (g !== null) for (const t of g.split(',')) { if (t === '0') for (const k in GFX) GFX[k] = 0; else if (t === '1') continue; else if (t[0] === '-') GFX[t.slice(1)] = 0; else if (t) { const [k, v] = t.split(':'); GFX[k] = v === undefined ? 1 : +v; } } }
const gfxOn = k => !RETRO && !!GFX[k];
const GFX_DBG = !!new URLSearchParams(location.search).get('gfxdbg');   // (&gfxdbg=1: logs what the features did, for testing)
// what each place wants, by its theme (the rest get the defaults): clouds (0 none .. 1 overcast), fog: [floor, how fast it thins with height, strength]
const GFX_PLACE = { helmsday: { clouds: .3, rays: .22 },   // (Helm's Deep by day: its sky; the rest once it's dressed)
  bel_nargo: { clouds: .62, fog: [0, 25, .36], reflect: true, rays: .35, shade: true,
  spray: () => { const N_ = THEMES.bel_nargo.ng; return N_ ? [...N_.sprays.map(([s, x, r]) => [s, x, NG.WATER, r + 2, 1]), ...N_.wet.slice(0, 8).map(([s, x, r]) => [s, x, NG.WATER, r + .6, .25])] : []; },   // (spray: the foot of the fall, and where the river breaks round the rocks)
  wet: () => { const N_ = THEMES.bel_nargo.ng; if (!N_) return null; const spots = N_.sprays.map(([s, x]) => [s, x, NG.WATER + 1, 10]); if (N_.yardFx) spots.unshift([N_.yardFx[0], N_.yardFx[1], N_.yardFx[2] - 2.5, 3.6]);   /* (the basin, under the spout) */ return { y: NG.WATER, band: 2, spots }; } } };   // (wet: the Narog's edge, the foot of the fall, the fountain's basin)
const GFX_DEF = { clouds: .3, fog: null };
const gfxPlace = () => Object.assign({}, GFX_DEF, LV && GFX_PLACE[LV.theme]);

// ---- the sky ----
const GFX_SKY_VS = 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const GFX_SKY_FS = `uniform vec3 cTop, cMid, cHz, cHot, sunC, cloudC, hazeC, gC, sunD; uniform float uT, uCloud, uSun, uHaze, uHdr; varying vec3 vD;
  float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
  float fbm(vec3 p){ float a = .5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * n3(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= .5; } return s; }
  void main(){
    vec3 d = normalize(vD); float y = d.y, east = pow(max(0.0, d.x / max(.001, length(d.xz))), 3.0);
    /* (the place's four colours laid as today's dome lays them: top, middle, the horizon and its hot side) */
    vec3 c = y > .25 ? mix(cMid, cTop, clamp((y - .25) / .6, 0.0, 1.0)) : mix(mix(cHz, cHot, east * clamp(1.0 - y * 4.0, 0.0, 1.0)), cMid, clamp(y * 4.0, 0.0, 1.0));
    c *= mix(1.0, .6, smoothstep(0.0, -.1, y));
    float mu = dot(d, sunD), low = 1.0 - clamp(sunD.y, 0.0, 1.0), m0 = max(mu, 0.0);
    /* (the sun's glow, wide and soft, stronger the lower it is, and its light along the horizon under it) */
    float glow = pow(m0, 900.0) * .8 + pow(m0, 60.0) * .32 + pow(m0, 7.0) * .16 * (.55 + low);
    float hz = pow(max(0.0, dot(normalize(d.xz + 1e-5), normalize(sunD.xz + 1e-5))), 3.0) * exp(-abs(y) * 6.0) * .3 * (.35 + low);
    c += sunC * uSun * (glow * (1.0 + uHdr * 3.0) + hz);
    /* (clouds: two layers of drifting noise, lit on the sun's side) */
    float cov = 0.0;
    if (uCloud > 0.0 && y > 0.0) { vec2 q = d.xz / (y + .14);
      float f1 = fbm(vec3(q * vec2(.45, 1.5) + vec2(uT * .005, uT * .0017), uT * .006)), f2 = fbm(vec3(q * 2.4 + vec2(-uT * .0035, uT * .007), 5.0 + uT * .009));   /* (the first layer drawn out in streaks, as the old cloud picture was) */
      cov = smoothstep(.96 - uCloud * .7, 1.2 - uCloud * .7, f1 * .78 + f2 * .34) * smoothstep(.015, .16, y);
      vec3 cc = cloudC * (.8 + .34 * pow(mu * .5 + .5, 3.0)) * (.86 + .22 * f2) + sunC * uSun * pow(m0, 6.0) * .55 * (1.0 + uHdr);
      c = mix(c, cc, cov * .9); }
    /* (the haze at the horizon, into the fog the far land fades to) */
    c = mix(c, hazeC, exp(-abs(y) * 16.0) * uHaze);
    c = mix(c, gC, smoothstep(-.02, -.35, y) * uHdr);
    c += sunC * uSun * smoothstep(.99985, .99991, mu) * (1.0 - cov * .75) * (1.4 + uHdr * 14.0);
    gl_FragColor = vec4(c, 0.0); }`;   // (alpha 0: the sky marks itself in the picture, for the sunbeams)
const gfxSkyU = () => ({ cTop: { value: new THREE.Color() }, cMid: { value: new THREE.Color() }, cHz: { value: new THREE.Color() }, cHot: { value: new THREE.Color() }, sunC: { value: new THREE.Color() }, cloudC: { value: new THREE.Color() }, hazeC: { value: new THREE.Color() }, gC: { value: new THREE.Color() },
  sunD: { value: new V3(0, 1, 0) }, uT: { value: 0 }, uCloud: { value: 0 }, uSun: { value: 1 }, uHaze: { value: .5 }, uHdr: { value: 0 } });
const GFX_SKY = new THREE.ShaderMaterial({ uniforms: gfxSkyU(), vertexShader: GFX_SKY_VS, fragmentShader: GFX_SKY_FS, side: THREE.BackSide, fog: false, depthWrite: false });
const GFX_SKY_HDR = new THREE.ShaderMaterial({ uniforms: gfxSkyU(), vertexShader: GFX_SKY_VS, fragmentShader: GFX_SKY_FS, side: THREE.BackSide, fog: false, depthWrite: false });
GFX_SKY_HDR.uniforms.uHdr.value = 1;
let GFX_SKY_OLD = null;   // (today's vertex-coloured dome material, put back for the retro look or with the sky switched off)
// the sky's settings from a place's env (the same numbers, never changed), into both materials
function gfxSkySet(e) {
  const inside = e.sky.every(v => v === e.sky[0]), P_ = gfxPlace(), day = e.cloud !== undefined && !e.stars && !e.embers && !e.bolts;
  for (const m of [GFX_SKY, GFX_SKY_HDR]) { const u = m.uniforms;
    [u.cTop, u.cMid, u.cHz, u.cHot].forEach((c, i) => c.value.setHex(e.sky[i])); u.sunC.value.setHex(e.sun[0]); u.hazeC.value.setHex(e.fogC); u.gC.value.setHex(e.hemi[1]).multiplyScalar(.12);
    u.cloudC.value.setHex(e.cloud ?? 0xffffff); u.sunD.value.copy(SUN_DIR); u.uCloud.value = day && !inside ? P_.clouds : 0;
    u.uSun.value = inside ? 0 : clamp(e.sun[1], 0, 1.1) * (e.stars ? .35 : 1); u.uHaze.value = inside ? 0 : .5; }
  return day && !inside;
}

// ---- the HDR environment: the sky caught once per place in a small cube (half-float, so the sun's glow goes past 1), blurred for every roughness ----
const GFX_HALF = renderer.capabilities.isWebGL2 ? !!renderer.extensions.get('EXT_color_buffer_float') || !!renderer.extensions.get('EXT_color_buffer_half_float') : !!renderer.extensions.get('OES_texture_half_float') && !!renderer.extensions.get('EXT_color_buffer_half_float');
const GFX_ENVS = {}, gfxEnvKey = e => [e.sky, e.sun, e.sunDir, e.cloud, e.hemi, e.fogC, e.stars, e.embers, e.bolts].join('|');
let GFX_CUBE = null, GFX_SKYSC = null;
function gfxSkyEnv(e) {
  if (!e || !e.sky || RETRO || !GFX.sky || !GFX_HALF) return null; const k = gfxEnvKey(e); return GFX_ENVS[k] || null;
}
function gfxBakeEnv(e) {
  const k = gfxEnvKey(e); if (GFX_ENVS[k] || !GFX_HALF) return GFX_ENVS[k] || null;
  if (!GFX_CUBE) { const n = COARSE ? 64 : 128; GFX_CUBE = new THREE.CubeCamera(1, 2000, new THREE.WebGLCubeRenderTarget(n, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }));
    GFX_SKYSC = new THREE.Scene(); GFX_SKYSC.add(new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), GFX_SKY_HDR)); }
  const was = renderer.getRenderTarget(); GFX_CUBE.update(renderer, GFX_SKYSC); renderer.setRenderTarget(was);
  PMREM = PMREM || new THREE.PMREMGenerator(renderer); const t = PMREM.fromCubemap(GFX_CUBE.renderTarget.texture).texture; t.gfxHdr = true; return GFX_ENVS[k] = t;
}
// the place's materials were made with the plain sky gradient (skyEnv): swap in the HDR one, once, as the place starts
function gfxSwapEnv(e, hdr) {
  const gk = e.sky.join(), seen = new Set(); let nSw = 0;
  scene.traverse(o => { if (!o.material) return; for (const m of [].concat(o.material)) { if (!m || seen.has(m)) continue; seen.add(m);
    const g = m.gfxGrad || m.envMap; if (!g || g.gfxKey !== gk) continue; m.gfxGrad = g; m.gfxEnvI = m.gfxEnvI ?? m.envMapIntensity;
    const to = hdr || g; if (m.envMap !== to) { m.envMap = to; m.envMapIntensity = hdr ? m.gfxEnvI * GFX_ENVK : m.gfxEnvI; m.needsUpdate = true; nSw++; } } });
  if (GFX_DBG) console.log(`GFX sky: ${nSw} materials swapped to the ${hdr ? "HDR" : "plain"} sky (of ${seen.size})`);
}
const GFX_ENVK = 3;   // (the HDR sky is darker than the old gradient away from the sun, so it lights a little more strongly)

// ---- height fog: thick low down, thinning with height, on top of the distance fog (in every built-in material; shader materials are left alone) ----
const GFX_HF = { value: { x: 0, y: 0, z: 25, w: 140 } }, GFX_HFC = { value: { x: 0, y: 0, z: 0 } };   // (strength, floor, how fast it thins, how far before it's thick; its colour)
THREE.ShaderChunk.fog_pars_vertex += '\n#ifdef USE_FOG\n varying float vFogY;\n#endif';
THREE.ShaderChunk.fog_vertex += '\n#ifdef USE_FOG\n vFogY = dot(viewMatrix[1].xyz, mvPosition.xyz - viewMatrix[3].xyz);\n#endif';
THREE.ShaderChunk.fog_pars_fragment += '\n#ifdef USE_FOG\n varying float vFogY; uniform vec4 gfxHF; uniform vec3 gfxHFC;\n#endif';
THREE.ShaderChunk.fog_fragment = THREE.ShaderChunk.fog_fragment.replace('gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );', `gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
  if (gfxHF.x > 0.0) { float hf = gfxHF.x * exp(-max(0.0, vFogY - gfxHF.y) / gfxHF.z) * (1.0 - exp(-fogDepth / gfxHF.w)); gl_FragColor.rgb = mix(gl_FragColor.rgb, gfxHFC, clamp(hf, 0.0, 1.0)); }`);
for (const k in THREE.ShaderLib) { const u = THREE.ShaderLib[k].uniforms; if (u && u.fogColor) { u.gfxHF = GFX_HF; u.gfxHFC = GFX_HFC; } }

// ---- as each place starts (from applyEnv) ----
let GFX_CLOUDS_OLD = true, GFX_DAY = false;   // (whether the place had the old cloud dome, and whether the shader draws its clouds instead)
function gfxEnv(e) {
  if (!GFX_SKY_OLD) GFX_SKY_OLD = skyMesh.material;
  const day = gfxSkySet(e), P_ = gfxPlace(), hd = !RETRO;
  GFX_CLOUDS_OLD = e.cloud !== undefined; GFX_DAY = day; clouds.visible = GFX_CLOUDS_OLD;
  if (gfxOn('sky') && hd) { skyMesh.material = GFX_SKY; if (day) clouds.visible = false; gfxSwapEnv(e, gfxBakeEnv(e)); }
  else { skyMesh.material = GFX_SKY_OLD; gfxSwapEnv(e, null); }
  const f = gfxOn('sky') && gfxOn('hfog') && !COARSE && P_.fog, hv = GFX_HF.value;
  hv.x = f ? f[2] : 0; if (f) { hv.y = f[0] + Y0; hv.z = f[1]; const hc = new THREE.Color(e.fogC).lerp(new THREE.Color(e.sky[2]), .3).multiplyScalar(1.25);   /* (a clear sea-green haze, never grey) */ Object.assign(GFX_HFC.value, { x: hc.r, y: hc.g, z: hc.b }); }
  gfxWaterSky(e); gfxWetSet(P_); gfxShade(e); gfxReflStart();
}
// the water's sky colour at a low angle (Nargothrond's river): today's pale sheen, or the place's own horizon and sun
const GFX_WATER = { skyW: { value: new THREE.Color(.8, .94, .98) }, sunW: { value: new THREE.Color(0, 0, 0) }, sunD: { value: new V3(0, 1, 0) } };
function gfxWaterSky(e) {
  const on = gfxOn('sky'); GFX_WATER.sunD.value.copy(SUN_DIR);
  if (!on) { GFX_WATER.skyW.value.setRGB(.8, .94, .98); GFX_WATER.sunW.value.setRGB(0, 0, 0); return; }
  const c = new THREE.Color(e.sky[2]).lerp(new THREE.Color(e.sky[1]), .2); c.lerp(new THREE.Color(1, 1, 1), .35); c.r = Math.max(c.r, .55); c.g = Math.max(c.g, .8); c.b = Math.max(c.b, .8);
  GFX_WATER.skyW.value.copy(c); GFX_WATER.sunW.value.setHex(e.sun[0]).multiplyScalar(.5);
}

// ---- every frame, just before the picture is drawn ----
function gfxFrame(dt, onMap) {
  const sk = gfxOn('sky') && !onMap;
  if (GFX_SKY_OLD) { skyMesh.material = sk ? GFX_SKY : GFX_SKY_OLD; if (GFX_DAY) clouds.visible = GFX_CLOUDS_OLD && !sk; }
  GFX_SKY.uniforms.uT.value += dt || 0; GFX_G2.on.value = gfxOn('detail') ? 1 : 0;
  gfxParticles(dt || 0); for (let k = 4; k < plights.length; k++) plights[k].visible = gfxOn("hitLights");   // (the two lights more than today's pool only with the switch)
  if (!onMap) gfxReflDraw();   // (the water's mirror, drawn first)
  GFX_FSH.c.value.copy(moon.target.position); GFX_FSH.r.value = moon.shadow.camera.right;   // (where the real shadow map is: the baked far shadows give way to it)
}

// ---- measuring (testing): &gfxprof=400 draws that many frames where you stand, with the features switched on and off in turn (&gfxab=sky,hfog:
//      those; all of them if left out), and logs the middle frame time of each, the draw calls and the triangles ----
function gfxRefresh() { if (ENV) gfxEnv(ENV); }
function gfxProf(n, ab) {
  const gl = renderer.getContext(), px = new Uint8Array(4), fin = () => { renderer.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
  const keys = ab ? ab.split(',') : Object.keys(GFX), on = Object.assign({}, GFX), off = Object.assign({}, GFX); for (const k of keys) off[k] = 0;
  const set = g => { Object.assign(GFX, g); gfxRefresh(); for (let i = 0; i < 12; i++) { step(1 / 60); fin(); } };
  const count = () => { renderer.info.autoReset = false; renderer.info.reset(); step(1 / 60); fin(); step(1 / 60); fin(); const r = [Math.round(renderer.info.render.calls / 2), Math.round(renderer.info.render.triangles / 2)]; renderer.info.autoReset = true; return r; };   // (over two frames: some things are drawn every second one)
  const T_ = { on: [], off: [] }, C_ = {}, med = a => { const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; }, avg = a => a.reduce((x, y) => x + y, 0) / a.length;
  let tl = performance.now(); for (let i = 0; i < 60; i++) step(1 / 60, true); tl = (performance.now() - tl) / 60;
  for (let r = 0; r < 8; r++) for (const [nm, g] of r % 2 ? [['off', off], ['on', on]] : [['on', on], ['off', off]]) { set(g); C_[nm] = count();
    for (let i = 0; i < n / 8; i++) { const t0 = performance.now(); step(1 / 60); fin(); T_[nm].push(performance.now() - t0); } }
  set(on);
  const dbg = gl.getExtension('WEBGL_debug_renderer_info'), gpu = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '?', a = med(T_.on), b = med(T_.off);
  console.log(`GFXPROF ${LV ? LV.name : "-"} [${keys.join(",")}] on ${a.toFixed(2)} ms, off ${b.toFixed(2)} ms: costs ${(a - b).toFixed(2)} ms a frame (mean ${(avg(T_.on) - avg(T_.off)).toFixed(2)}) (logic ${tl.toFixed(2)}); draw calls ${C_.on[0]} against ${C_.off[0]} (${((C_.on[0] / C_.off[0] - 1) * 100).toFixed(0)}%), triangles ${C_.on[1]} against ${C_.off[1]}; ${RW}x${RH} on ${gpu}`);
}

// =====================================================================
//  G2 surfaces: a fine detail normal map on stone close to the camera; roughness from each picture's own light and dark (worn faces smoother,
//  joints rougher); stone by the water shining wet; the meadow's ground broken up; pebbles along the path edges, at wall and rock feet and on the
//  river's banks; paving flags that read as separate stones (each its own tilt and tone, a dark rough joint between)
// =====================================================================
const GFX_G2 = { on: { value: 1 }, detN: { value: null }, wetP: { value: new THREE.Vector4(0, 2, 0, 0) }, wetS: { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector4()) },
  sunD: { value: new V3(0, 1, 0) }, sunC: { value: new THREE.Color() } };
// pictures that get no detail grain: wood, thatch, roofs, leaves, grass, metal
const GFX_NODET = new Set(); let GFX_NODET_OK = false;
function gfxNoDetail(tex) { if (!GFX_NODET_OK) { GFX_NODET_OK = true; for (const k of ['wood', 'sThatch', 'leaf', 'sPlank', 'rrWood', 'rrCrate', 'rrBarrel', 'planks', 'gold', 'arRope', 'rrPlate', 'lush', 'meadow', 'roof', 'thatch', 'grass', 'water']) if (TX[k]) GFX_NODET.add(TX[k]); } return GFX_NODET.has(tex); }
// the detail picture: grain, cracks and chips in a tile that repeats, as a normal map (made once)
function gfxDetailTex() {
  if (GFX_G2.detN.value) return GFX_G2.detN.value;
  const N = 256, H = new Float32Array(N * N); let sd = 20270101; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647, wr = v => (Math.round(v) % N + N) % N;
  const vn = p => { const L = Float32Array.from({ length: p * p }, r), sm = t => t * t * (3 - 2 * t), a = (i, j) => L[((j % p) + p) % p * p + ((i % p) + p) % p];
    return (x, y) => { const fx = x / N * p, fy = y / N * p, i = Math.floor(fx), j = Math.floor(fy), u = sm(fx - i), v = sm(fy - j); return lerp(lerp(a(i, j), a(i + 1, j), u), lerp(a(i, j + 1), a(i + 1, j + 1), u), v); }; };
  const o1 = vn(8), o2 = vn(16), o3 = vn(32), o4 = vn(64);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) H[y * N + x] = o1(x, y) * .34 + o2(x, y) * .24 + o3(x, y) * .18 + o4(x, y) * .12 + r() * .08;
  for (let c = 0; c < 16; c++) { let x = r() * N, y = r() * N, a = r() * TAU; const n = 30 + r() * 70 | 0, d = .16 + r() * .18; for (let k = 0; k < n; k++) { a += (r() - .5) * .8; x += Math.cos(a); y += Math.sin(a); H[wr(y) * N + wr(x)] -= d; H[wr(y) * N + wr(x + 1)] -= d * .4; } }   // (cracks)
  for (let c = 0; c < 44; c++) { const cx = r() * N, cy = r() * N, rr = 1.5 + r() * 3.5, d = .1 + r() * .14; for (let yy = -6; yy <= 6; yy++) for (let xx = -6; xx <= 6; xx++) { const q = Math.hypot(xx, yy) / rr; if (q < 1) H[wr(cy + yy) * N + wr(cx + xx)] -= d * (1 - q * q); } }   // (chips)
  const cv = mkCanvas(N, N, g => { const im = g.createImageData(N, N); for (let i = 0; i < N * N; i++) { const v = clamp(H[i], 0, 1) * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); });
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; worldTex(t);
  const n = normalFrom(t, 3.2); n.wrapS = n.wrapT = THREE.RepeatWrapping; worldTex(n); return GFX_G2.detN.value = n;
}
// a picture's mean brightness and how much it spreads: roughness follows its light and dark, about .15 either way round the material's own
const GFX_LUM = new Map();
function roughFrom(tex) {
  const c = tex && tex.image; if (!c || !c.getContext) return [.5, 0]; if (GFX_LUM.has(c)) return GFX_LUM.get(c);
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let s = 0, s2 = 0, n = 0;
  for (let i = 0; i < d.length; i += 16) { const l = (d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114) / 255; s += l; s2 += l * l; n++; }
  const m = s / n, sd = Math.sqrt(Math.max(1e-6, s2 / n - m * m)), v = [m, .15 / (2 * sd)]; GFX_LUM.set(c, v); return v;
}
// paving: each flag of a picture found (the pale stones between its dark joints, wrapping round its edges), given its own tilt (r, g) and tone (b); alpha 0 on the joints
const GFX_FLAGT = new Map();
function gfxFlagsFrom(tex) {
  const c = tex.image; if (GFX_FLAGT.has(c)) return GFX_FLAGT.get(c);
  const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, L = new Float32Array(w * h), B = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) L[i] = (d[i * 4] * .299 + d[i * 4 + 1] * .587 + d[i * 4 + 2] * .114) / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let t = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) t += L[((y + j + h) % h) * w + (x + i + w) % w]; B[y * w + x] = t / 9; }
  // the joints: darker than the cut that best splits the picture's light and dark in two (Otsu's)
  const hist = new Float32Array(256); for (const v of B) hist[clamp(v * 255 | 0, 0, 255)]++;
  let sum = 0; for (let i = 0; i < 256; i++) sum += i * hist[i]; let wB = 0, sB = 0, best = 0, cut = 128;
  for (let i = 0; i < 256; i++) { wB += hist[i]; if (!wB) continue; const wF = w * h - wB; if (!wF) break; sB += i * hist[i]; const mB = sB / wB, mF = (sum - sB) / wF, v = wB * wF * (mB - mF) * (mB - mF); if (v > best) { best = v; cut = i; } }
  const J = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) J[i] = B[i] * 255 < cut - 10 ? 1 : 0;   // (a little darker than the cut: the joint itself, not the shaded foot of each flag)
  const id = new Int32Array(w * h).fill(-1), vals = [], st = []; let nid = 0; let s0 = 7; const r = () => (s0 = s0 * 16807 % 2147483647) / 2147483647;
  for (let i0 = 0; i0 < w * h; i0++) { if (J[i0] || id[i0] !== -1) continue; const cells = []; st.push(i0); id[i0] = nid;
    while (st.length) { const i = st.pop(); cells.push(i); const x = i % w, y = i / w | 0; for (const q of [y * w + (x + 1) % w, y * w + (x - 1 + w) % w, ((y + 1) % h) * w + x, ((y - 1 + h) % h) * w + x]) if (!J[q] && id[q] === -1) { id[q] = nid; st.push(q); } }
    if (cells.length < 60) { for (const i of cells) { J[i] = 1; id[i] = -2; } continue; }   /* (specks of grit go with the joints) */ vals.push([r(), r(), r()]); nid++; }
  const cv = mkCanvas(w, h, g => { const im = g.createImageData(w, h); for (let i = 0; i < w * h; i++) { const v = id[i] >= 0 ? vals[id[i]] : [.5, .5, .5]; im.data[i * 4] = v[0] * 255; im.data[i * 4 + 1] = v[1] * 255; im.data[i * 4 + 2] = v[2] * 255; im.data[i * 4 + 3] = J[i] ? 0 : 255; } g.putImageData(im, 0, 0); });
  const t = texLike(tex, cv); t.premultiplyAlpha = false; worldTex(t); if (GFX_DBG) console.log(`GFX flags: ${nid} flags found in a ${w}x${h} picture (joints darker than ${cut})`);
  GFX_FLAGT.set(c, t); return t;
}
// where stone is wet: below a height over the water, and round a few spots (the foot of a fall, a fountain's basin); strength 0 everywhere else
const GFX_WET_GLSL = `uniform vec4 gfxWetP; uniform vec4 gfxWetS[6]; uniform float gfxOnG2;
  float gfxWetAt(vec3 p){ if (gfxWetP.z * gfxOnG2 <= 0.0) return 0.0; float w = 1.0 - smoothstep(gfxWetP.x + gfxWetP.y * .35, gfxWetP.x + gfxWetP.y, p.y);
    for (int i = 0; i < 6; i++) { vec4 s = gfxWetS[i]; if (s.w > 0.0) w = max(w, 1.0 - smoothstep(s.w * .5, s.w, distance(p, s.xyz))); }
    return w * gfxWetP.z * gfxOnG2; }\n`;
// into surf()'s shader (from its onBeforeCompile): the detail grain, the roughness from the picture, the flags, the wet
function gfxSurfCompile(sh, tex, o) {
  if (RETRO) return;
  const det = COARSE ? 0 : o.detail ?? (gfxNoDetail(tex) ? 0 : .5), [lm, lg] = roughFrom(tex), flags = !!o.flags;
  if (det > 0) gfxDetailTex();
  Object.assign(sh.uniforms, { gfxDet: { value: new THREE.Vector4(det, o.detailScale || 5, 12, 25) }, gfxDetN: GFX_G2.detN, gfxRuf: { value: new THREE.Vector2(lm, lg) }, gfxWetP: GFX_G2.wetP, gfxWetS: GFX_G2.wetS, gfxOnG2: GFX_G2.on });
  if (flags) sh.uniforms.gfxFlagT = { value: gfxFlagsFrom(tex) };
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gfxWP;').replace('#include <project_vertex>', `{ vec4 gw = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        gw = instanceMatrix * gw;
      #endif
      gfxWP = (modelMatrix * gw).xyz; }
    #include <project_vertex>`);
  const nrm = THREE.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;', `mapN.xy *= normalScale;
      { float dk = gfxDet.x * gfxOnG2 * (1.0 - smoothstep(gfxDet.z, gfxDet.w, length(vViewPosition)));
        if (dk > .001) { vec3 dn = texture2D(gfxDetN, vUv * gfxDet.y).xyz * 2.0 - 1.0; mapN.xy += dn.xy * dk; } }
      #ifdef GFX_FLAGS
        mapN.xy += (gfxFl.rg - .5) * .22 * gfxOnG2;
      #endif`);
  sh.fragmentShader = (flags ? '#define GFX_FLAGS\n' : '') + sh.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 gfxWP; uniform vec4 gfxDet; uniform sampler2D gfxDetN; uniform vec2 gfxRuf;\n' + (flags ? 'uniform sampler2D gfxFlagT;\n' : '') + GFX_WET_GLSL)
    .replace('#include <map_fragment>', `#include <map_fragment>
      #ifdef GFX_FLAGS
        vec4 gfxFl = texture2D(gfxFlagT, vUv); float gfxJt = (1.0 - gfxFl.a) * gfxOnG2; diffuseColor.rgb *= mix(1.0, .9 + .2 * gfxFl.b, gfxOnG2) * (1.0 - gfxJt * .14);
      #endif`)
    .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      #ifdef USE_MAP
        roughnessFactor = clamp(roughnessFactor + clamp((gfxRuf.x - dot(texture2D(map, vUv).rgb, vec3(.299, .587, .114))) * gfxRuf.y, -.15, .15) * gfxOnG2, .04, 1.0);   /* (the picture read again: some looks replace how it is laid on) */
      #endif
      #ifdef GFX_FLAGS
        roughnessFactor = mix(roughnessFactor, 1.0, gfxJt * .7);
      #endif
      float gfxWk = gfxWetAt(gfxWP); roughnessFactor = mix(roughnessFactor, .12, gfxWk); diffuseColor.rgb *= 1.0 - gfxWk * .3;`)
    .replace('#include <normal_fragment_maps>', nrm);
}
// into the plain lit (Lambert) rock and ground, which have no shine of their own: wet, they darken a little and catch the sun and the sky
function gfxLambertWet(sh, P, N) {
  if (RETRO) return;
  Object.assign(sh.uniforms, { gfxWetP: GFX_G2.wetP, gfxWetS: GFX_G2.wetS, gfxOnG2: GFX_G2.on, gfxSunD: GFX_G2.sunD, gfxSunC: GFX_G2.sunC, gfxSkyC: GFX_WATER.skyW });
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 gfxSunD, gfxSunC, gfxSkyC;\n' + GFX_WET_GLSL).replace('#include <envmap_fragment>', `#include <envmap_fragment>
    { float wk = gfxWetAt(${P}); if (wk > .001) { vec3 wn = normalize(${N}), wv = normalize(cameraPosition - ${P}), wh = normalize(gfxSunD + wv);
      outgoingLight *= 1.0 - wk * .22; outgoingLight += (gfxSunC * pow(max(dot(wn, wh), 0.0), 70.0) * 1.8 * getShadowMask() + gfxSkyC * pow(1.0 - max(dot(wn, wv), 0.0), 4.0) * .4) * wk; } }`);
}
// where a place is wet (Nargothrond: the Narog's edge, the fall's foot, the fountain), as it starts
function gfxWetSet(P_) {
  const w = gfxOn('detail') && P_.wet ? P_.wet() : null, u = GFX_G2.wetP.value; u.z = w ? 1 : 0;
  GFX_G2.sunD.value.copy(SUN_DIR); GFX_G2.sunC.value.copy(moon.color).multiplyScalar(moon.intensity);
  for (const s of GFX_G2.wetS.value) s.set(0, 0, 0, 0); if (!w) return;
  u.x = w.y + Y0; u.y = w.band; w.spots.slice(0, 6).forEach(([s, x, y, r], i) => { const q = tw(s, x, y); GFX_G2.wetS.value[i].set(q.x, q.y, q.z, r); });
  if (GFX_DBG) console.log(`GFX wet: below ${u.x.toFixed(1)} and ${w.spots.length} spots`);
}

// ---- the ground, made once as the level is built (so &gfx=-detail must be in the address from the start) ----
// the distance in cells from every cell of the grid to the nearest of some kinds (two passes)
function gfxDist(T_, is) {
  const W = T_.w, H = T_.h, D = new Float32Array(W * H); for (let k = 0; k < W * H; k++) D[k] = is(k) ? 0 : 99;
  for (let pass = 0; pass < 2; pass++) for (let jj = 0; jj < H; jj++) for (let ii = 0; ii < W; ii++) { const j = pass ? H - 1 - jj : jj, i = pass ? W - 1 - ii : ii, k = j * W + i; let v = D[k];
    for (const [dj, di, c] of pass ? [[1, 0, 1], [0, 1, 1], [1, 1, 1.41], [1, -1, 1.41]] : [[-1, 0, 1], [0, -1, 1], [-1, -1, 1.41], [-1, 1, 1.41]]) { const j2 = j + dj, i2 = i + di; if (j2 >= 0 && i2 >= 0 && j2 < H && i2 < W) v = Math.min(v, D[j2 * W + i2] + c); } D[k] = v; }
  return D;
}
// soft noise over the ground (a few octaves of smooth random, by where it is)
const gfxHash = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
function gfxNoise(s, x) { let t = 0, a = .5, f = 1 / 9; for (let o = 0; o < 3; o++) { const u = s * f, v = x * f, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, su = fu * fu * (3 - 2 * fu), sv = fv * fv * (3 - 2 * fv);
    t += a * lerp(lerp(gfxHash(i, j), gfxHash(i + 1, j), su), lerp(gfxHash(i, j + 1), gfxHash(i + 1, j + 1), su), sv); a *= .5; f *= 2.3; } return t / .875; }
// the meadow and the banks a little uneven (about .3 m up and down), never where you walk on a way or a court: o.soft the kinds that get it,
// o.way the kinds of the ways (the wear lines and the pebbles follow them), o.bank(y) whether a height is the river's bank
function gfxGroundBreak(T_, o) {
  if (RETRO || !GFX.detail) return null;
  const W = T_.w, H = T_.h, hs = T_.hs, g = T_.g, q = T_.sc || 1, soft = k => o.soft.includes(g[k]) || g[k] === 'c' && o.bank(hs[k]);
  const D = gfxDist(T_, k => !soft(k)), DW = gfxDist(T_, k => o.way.includes(g[k]));
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i; if (!soft(k)) continue; const f = clamp((D[k] - 1) / 2, 0, 1); hs[k] += (gfxNoise((T_.cy - j) * q, (T_.cx - i) * q) - .5) * .6 * f; }
  return { D, DW, soft, o };
}
// its colour: soft patches of lighter and darker green, bare earth in the wear lines beside the ways
function gfxGroundTint(mesh, T_, GB) {
  if (!GB || !mesh) return; const W = T_.w, H = T_.h, q = T_.sc || 1, col = mesh.geometry.attributes.color;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i; if (!GB.soft(k)) continue;
    const s = (T_.cy - j) * q, x = (T_.cx - i) * q, n = gfxNoise(s * .6 + 40, x * .6 - 17), p = 1 + (n - .5) * .3, dw = GB.DW[k];
    let r = col.getX(k) * p, gg = col.getY(k) * (p + (n - .5) * .12), b = col.getZ(k) * p;
    const wear = dw < 3.2 ? clamp(1 - Math.abs(dw - 1.6) / 1.5, 0, 1) * (.55 + .45 * gfxNoise(s * 2.1, x * 2.1)) * .55 : 0;
    r = lerp(r, r * 1.18, wear); gg = lerp(gg, gg * .84, wear); b = lerp(b, b * .66, wear);
    col.setXYZ(k, r, gg, b); }
  col.needsUpdate = true;
}
// pebbles and little flat stones in three sizes (.1 to .5 m), one draw each: along the ways' edges, at the foot of walls and rock, on the river's
// gravel banks; never on a way. o: walls [[s, x, y]], rocks [[s, x, r, y]], free(s, x) (not on a way), at(s, x) the ground, rock, moss, n (about how many)
function gfxPebbles(T_, GB, o) {
  if (!GB) return; const W = T_.w, H = T_.h, q = T_.sc || 1, pts = [], add = (s, x, k) => { if (!o.free(s, x)) return; pts.push([s, x, k]); };
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const k = j * W + i; if (!GB.soft(k)) continue; const s = (T_.cy - j) * q, x = (T_.cx - i) * q, dw = GB.DW[k], y = T_.hs[k];
    if (dw > .9 && dw < 2.6 && Math.random() < .85) add(s + rand(-.5, .5) * q, x + rand(-.5, .5) * q, 0);
    if (GB.o.bank(y) && Math.random() < .6) for (let m = 0; m < 2; m++) add(s + rand(-.5, .5) * q, x + rand(-.5, .5) * q, 1); }
  for (const [s, x] of o.walls) for (let m = 0; m < 5; m++) { const a = rand(0, TAU), d = rand(.2, .9); add(s + Math.cos(a) * d, x + Math.sin(a) * d, 2); }
  for (const [s, x, r] of o.rocks) for (let m = 0; m < 7; m++) { const a = rand(0, TAU), d = r * rand(1, 1.15) + rand(0, .6); add(s + Math.cos(a) * d, x + Math.sin(a) * d, 2); }
  const want = Math.round((o.n || 1500) * (COARSE ? .5 : 1)); while (pts.length > want) pts.splice(Math.random() * pts.length | 0, 1);
  const geo = sz => { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = 1 + (gfxHash(p.getX(i) * 7 + sz, p.getZ(i) * 5) - .5) * .35; p.setXYZ(i, p.getX(i) * v, p.getY(i) * v * .55, p.getZ(i) * v); } g.computeVertexNormals(); return g; };
  const mat = nkRockMat(o.rock, o.moss, { size: 3, mossSize: 2, moss: .25, vc: false, color: 0xe8e0d0 }), SZ = [[.1, .2], [.2, .34], [.34, .5]], lists = SZ.map(() => []);
  for (const [s, x, k] of pts) { const u = Math.random(), z = k === 2 ? (u < .4 ? 2 : u < .8 ? 1 : 0) : k === 1 ? (u < .15 ? 2 : u < .55 ? 1 : 0) : (u < .08 ? 2 : u < .4 ? 1 : 0), r = rand(...SZ[z]), y = o.at(s, x), p = tw(s, x, y - r * .22);
    lists[z].push([p.x, p.y, p.z, r * rand(.8, 1.3), r, r * rand(.8, 1.3), rand(0, TAU)]); }
  lists.forEach((l, z) => { if (!l.length) return; const im = instanced(geo(z), mat, l); im.receiveShadow = true; im.userData.noCast = true; });
  if (GFX_DBG) console.log(`GFX pebbles: ${lists.map(l => l.length).join(' + ')}`);
}

// =====================================================================
//  G3 shade: soft cool contact shade where everything meets the ground and in its hollows, and the long shadows of the cliffs and the spire across
//  the whole level, both baked into the ground as the place starts (from a picture of the place's heights drawn once from straight above);
//  near shadows over ±48 m in a map of 4096 (from ±34 in 2048), their edges filtered over a wider grid so they stay soft; an optional
//  screen-space AO (GFX.ao = 2, off unless asked for)
// =====================================================================
const GFX_SHADOW = { size: COARSE ? 1024 : 4096, half: COARSE ? 34 : 48, soft: COARSE ? 1 : 1.6 };
if (GFX.farShadow && !COARSE) {
  moon.shadow.mapSize.set(GFX_SHADOW.size, GFX_SHADOW.size); Object.assign(moon.shadow.camera, { left: -GFX_SHADOW.half, right: GFX_SHADOW.half, top: GFX_SHADOW.half, bottom: -GFX_SHADOW.half }); moon.shadow.camera.updateProjectionMatrix();
  // (three.js r128's soft filter ignores shadow.radius: the same bilinear filter, laid on a grid that many texels wide)
  THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replace(/(SHADOWMAP_TYPE_PCF_SOFT \)\s*vec2 texelSize = vec2\( )1\.0( \) \/ shadowMapSize;)/, `$1${GFX_SHADOW.soft.toFixed(2)}$2`)
    .replace('vec2 f = fract( uv * shadowMapSize + 0.5 );', `vec2 f = fract( uv * shadowMapSize / ${GFX_SHADOW.soft.toFixed(2)} + 0.5 );`);
}
// the place's heights seen from straight above over a square (world x0, z0, its size, res texels a side): the top of whatever stands there (the
// level's own scenery only: no sky, water, sprites, particles or anything smaller than lim across)
const GFX_HMAT = new THREE.ShaderMaterial({ uniforms: { y0: { value: -50 }, yr: { value: 400 } }, vertexShader: `varying float vY; void main(){ vec4 p = vec4(position, 1.0);
    #ifdef USE_INSTANCING
      p = instanceMatrix * p;
    #endif
    vec4 w = modelMatrix * p; vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: 'uniform float y0, yr; varying float vY; void main(){ float v = floor(clamp((vY - y0) / yr, 0.0, 1.0) * 65535.0); gl_FragColor = vec4(floor(v / 256.0) / 255.0, mod(v, 256.0) / 255.0, 0.0, 1.0); }', side: THREE.DoubleSide });
function gfxHeights(x0, z0, size, res, lim = .7) {
  const rt_ = new THREE.WebGLRenderTarget(res, res, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true }), cam_ = new THREE.OrthographicCamera(-size / 2, size / 2, size / 2, -size / 2, 1, 3000);
  cam_.position.set(x0 + size / 2, 2000, z0 + size / 2); cam_.up.set(0, 0, -1); cam_.lookAt(x0 + size / 2, 0, z0 + size / 2); cam_.updateMatrixWorld();
  const hid = new Set(), hide = o => { o.visible = false; hid.add(o); };
  for (const o of scene.children) if (!o.userData.stat && o.visible) hide(o);
  scene.traverse(o => { if (!o.visible || hid.has(o)) return; if (o.isPoints || o.isSprite || o.isLine || o.isSkinnedMesh) return hide(o); if (!o.isMesh) return;
    const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m || m.transparent || m.alphaTest > 0 || m.blending === THREE.AdditiveBlending) return hide(o);   /* (cards of grass, leaves and flowers too) */
    if (!o.userData.gfxGround && !o.isInstancedMesh) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox; if (bb.max.y - bb.min.y < 1.2) return hide(o); }   // (whatever lies low: moss, tufts, pebbles)
    if (o.isInstancedMesh) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const e = o.instanceMatrix.array; if (o.geometry.boundingSphere.radius * 2 * Math.hypot(e[0], e[1], e[2]) < lim) hide(o); } });
  const was = renderer.getRenderTarget(), cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(), fg = scene.fog, sm = renderer.shadowMap.autoUpdate;
  scene.overrideMaterial = GFX_HMAT; scene.fog = null; renderer.shadowMap.autoUpdate = false; renderer.setClearColor(0, 1); renderer.setRenderTarget(rt_); renderer.clear(); renderer.render(scene, cam_);
  const px = new Uint8Array(res * res * 4); renderer.readRenderTargetPixels(rt_, 0, 0, res, res, px);
  scene.overrideMaterial = null; scene.fog = fg; renderer.shadowMap.autoUpdate = sm; renderer.setClearColor(cc, ca); renderer.setRenderTarget(was); for (const o of hid) o.visible = true; rt_.dispose();
  const H = new Float32Array(res * res), y0 = GFX_HMAT.uniforms.y0.value, yr = GFX_HMAT.uniforms.yr.value;
  for (let py = 0; py < res; py++) for (let i = 0; i < res; i++) { const k = (py * res + i) * 4, v = (px[k] * 256 + px[k + 1]) / 65535; H[(res - 1 - py) * res + i] = v > 0 ? y0 + v * yr : -1e4; }   // (rows from the smallest z down)
  const d = size / res, at = (x, z) => { const i = Math.floor((x - x0) / d), j = Math.floor((z - z0) / d); return i < 0 || j < 0 || i >= res || j >= res ? null : H[j * res + i]; };
  return { H, x0, z0, size, res, d, at };
}
// the ground meshes of the level (groundMesh tags them) and the far land if the place has one (it tags it)
const gfxGrounds = () => { const out = []; scene.traverse(o => { if (o.isMesh && o.userData.gfxGround && o.visible !== false) out.push(o); }); return out; };
// bake: for every corner of the ground, how shut in it is (hollows, the foot of walls, trunks and rocks: up to 35% darker, cooler), and whether
// the sun reaches it past everything up the sun's way (the spire, the cliffs: their long shadows)
function gfxBakeShade(e) {
  const gr = gfxGrounds(); if (!gr.length) return null; const t0 = performance.now();
  // the squares: the level's own field closely, and the land round it further out
  const box = new THREE.Box3(), wb = m => { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); m.updateMatrixWorld(true); return m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld); };
  for (const m of gr) if (m.userData.gfxGround === "near") box.union(wb(m));
  if (box.isEmpty()) gr.forEach(m => box.union(wb(m))); const c_ = box.getCenter(new V3()), sz = Math.min(320, Math.max(box.max.x - box.min.x, box.max.z - box.min.z) + 8);
  GFX_HMAT.uniforms.y0.value = box.min.y - 20; GFX_HMAT.uniforms.yr.value = 400;
  const NEAR = gfxHeights(c_.x - sz / 2, c_.z - sz / 2, sz, COARSE ? 256 : 512), FAR = gfxHeights(c_.x - 450, c_.z - 450, 900, COARSE ? 512 : 1024, 3);
  const hAt = (x, z) => { const a = NEAR.at(x, z); return a !== null ? a : FAR.at(x, z); };
  const sd = SUN_DIR.clone(), up = sd.y > .05, amb = new THREE.Color(e.amb[0]), mx = Math.max(amb.r, amb.g, amb.b, .01), shade = [amb.r / mx, amb.g / mx, amb.b / mx];
  const DIR = Array.from({ length: 12 }, (_, i) => [Math.cos(i / 12 * TAU), Math.sin(i / 12 * TAU)]), RAD = [.5, 1, 1.8, 3];
  let nv = 0;
  for (const m of gr) {
    const g = m.geometry, p = g.attributes.position, col = g.attributes.color, nrm = g.attributes.normal, n = p.count, mw = m.matrixWorld.elements; if (!col) continue; m.updateMatrixWorld(true);   /* (its corners are drawn from the level's middle: recentreLevel) */
    const base = m.userData.gfxCol0 || (m.userData.gfxCol0 = col.array.slice()), ao = new Float32Array(n), sun = new Float32Array(n).fill(1);
    for (let i = 0; i < n; i++) {
      const x = p.getX(i) + mw[12], y = p.getY(i) + mw[13], z = p.getZ(i) + mw[14]; let o = 0;
      if (NEAR.at(x, z) !== null) { for (let di = 0; di < 6; di++) { const [dx, dz] = DIR[di]; let t = 0; for (const r of RAD) { const h1 = NEAR.at(x + dx * r, z + dz * r), h2 = NEAR.at(x - dx * r, z - dz * r); if (h1 === null || h2 === null) continue;
          const a = Math.max(h1, h2) - y, b = Math.min(h1, h2) - y; t = Math.max(t, (Math.max(0, (a + Math.max(b, -a)) * .5) - .2) / r * (1 - r / 4.2)); } o += clamp(t * 1.2, 0, 1); } o /= 6; }   /* (how far the corner lies below the mean of either side: hollows, the foot of walls and trunks; a plain slope, none) */
      ao[i] = clamp(o * 1.35, 0, 1) * (nrm ? ngSS(.5, .8, nrm.getY(i)) : 1);   /* (only ground that faces up: a cliff can't be read from above) */
      if (up) { let sh = 0; for (let tt = 2; tt < 420; tt += tt < 40 ? 1 : tt < 120 ? 2.5 : 6) { const qx = x + sd.x * tt, qz = z + sd.z * tt, qy = y + .8 + sd.y * tt, h = hAt(qx, qz); if (h === null) break; if (qy > box.max.y + 160) break;
          sh = Math.max(sh, clamp((h - qy) / (.4 + tt * .015), 0, 1)); if (sh >= 1) break; } sun[i] = 1 - sh; }
    }
    m.userData.gfxShade = { ao, sun, base, shade }; g.setAttribute("gfxSun", new THREE.BufferAttribute(sun, 1)); nv += n;
    if (GFX_DBG) { let a = 0, s = 0; for (let i = 0; i < n; i++) { a += ao[i]; s += sun[i] < .5 ? 1 : 0; } console.log(`GFX shade: ${m.userData.gfxGround} ground, ${n} corners, shade ${(a / n).toFixed(3)} on average, ${(s / n * 100).toFixed(1)}% in the far shadows; heights near ${NEAR.res} over ${NEAR.size.toFixed(0)} m`); }
    gfxFarShadowMat(m);
  }
  if (GFX_DBG) console.log(`GFX shade: ${gr.length} ground meshes, ${nv} corners baked in ${(performance.now() - t0).toFixed(0)} ms`);
  return true;
}
// the contact shade into the ground's corner colours (or today's colours back)
function gfxApplyAO(on) {
  for (const m of gfxGrounds()) { const S = m.userData.gfxShade; if (!S) continue; const col = m.geometry.attributes.color, a = col.array;
    for (let i = 0; i < S.ao.length; i++) { const o = on ? S.ao[i] : 0, f = 1 - .35 * o; for (let c = 0; c < 3; c++) a[i * 3 + c] = S.base[i * 3 + c] * f * lerp(1, S.shade[c], o * .45); }
    col.needsUpdate = true; }
}
// the far shadows in the ground's own material: its sunlight times the baked shadow, except near you, where the real shadow map takes over
const GFX_FSH = { on: { value: 1 }, c: { value: new V3() }, r: { value: 48 } };
function gfxFarShadowMat(m) {
  const mat = m.material; if (mat.gfxFar) return; mat.gfxFar = true; const f0 = mat.onBeforeCompile, k0 = mat.customProgramCacheKey;
  mat.onBeforeCompile = (sh, r) => { if (f0) f0.call(mat, sh, r); if (RETRO) return; Object.assign(sh.uniforms, { gfxFshOn: GFX_FSH.on, gfxFshC: GFX_FSH.c, gfxFshR: GFX_FSH.r });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float gfxSun; varying float vGfxSun; varying vec3 vGfxW;').replace('#include <project_vertex>', '#include <project_vertex>\n vGfxSun = gfxSun; vGfxW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float gfxFshOn, gfxFshR; uniform vec3 gfxFshC; varying float vGfxSun; varying vec3 vGfxW;')
      .replace('* getShadowMask();', '* min(getShadowMask(), mix(1.0, vGfxSun, gfxFshOn * smoothstep(gfxFshR * .55, gfxFshR * .9, length(vGfxW.xz - gfxFshC.xz))));'); };
  mat.customProgramCacheKey = () => (k0 ? k0.call(mat) : '') + '|gfxfar'; mat.needsUpdate = true;
}
// the near shadow map's size with the switch (today's 2048 over ±34 m with it off)
function gfxShadowSize(on) {
  const big = on && !COARSE, s = big ? GFX_SHADOW.size : COARSE ? 1024 : 2048, h = big ? GFX_SHADOW.half : 34, sc = moon.shadow.camera;
  if (moon.shadow.mapSize.x !== s) { moon.shadow.mapSize.set(s, s); if (moon.shadow.map) { moon.shadow.map.dispose(); moon.shadow.map = null; } }
  if (sc.right !== h) { Object.assign(sc, { left: -h, right: h, top: h, bottom: -h }); sc.updateProjectionMatrix(); }
}
// as each place starts: its shade baked once (its own ground only), then laid on or taken off by the switches
function gfxShade(e) {
  if (RETRO) return; const want = (GFX.ao || GFX.farShadow) && gfxPlace().shade;   // (only where a place asks: tuned on Nargothrond, it dulled Hobbiton)
  if (want && gfxGrounds().some(m => !m.userData.gfxShade)) gfxBakeShade(e);
  gfxApplyAO(gfxOn('ao')); GFX_FSH.on.value = gfxOn('farShadow') ? 1 : 0; gfxShadowSize(gfxOn('farShadow'));
}

// =====================================================================
//  G4 the water as a mirror: the scene drawn upside down in the water's plane from a mirrored camera (clipped at the surface, half resolution, only
//  the big things: the land, the rock, the buildings, the trees, the sky and you) and laid on the water rippled by its current, strong at a low angle
//  and fading to the water's own turquoise looking down; broken up more where it runs fast. Nargothrond's Narog; the Beleriand kit's water is wired to
//  it too but only mirrors where GFX_PLACE says so. Phones: no mirror, the G1 sky instead
// =====================================================================
const GFX_RL = 1;   // (the camera layer the mirror draws)
const GFX_RFLMIN = [12, 3];   // (how big a thing must be to show in it, across: alone, and one of a batch)
const GFX_REFL = { on: { value: 0 }, tex: { value: null }, mat: { value: new THREE.Matrix4() }, k: { value: 1 } };
let GFX_RFL = null;   // { y, rt, cam, list } while a place's water mirrors
function gfxWaterCompile(sh) {
  if (RETRO) return;
  Object.assign(sh.uniforms, { gfxReflOn: GFX_REFL.on, gfxReflT: GFX_REFL.tex, gfxReflM: GFX_REFL.mat, gfxReflK: GFX_REFL.k });
  sh.fragmentShader = sh.fragmentShader.replace('varying vec3 vWP;', 'varying vec3 vWP; uniform float gfxReflOn, gfxReflK; uniform sampler2D gfxReflT; uniform mat4 gfxReflM;')
    .replace('diffuseColor.rgb = wc;', `if (gfxReflOn > .5) { vec4 rc = gfxReflM * vec4(vWP, 1.0);
        float fast = clamp(smoothstep(.45, .65, brk) * (1.0 - smoothstep(.5, 3.5, d)) + foam * .8, 0.0, 1.0);   /* (fast water: the shallows, round rocks, the foam) */
        vec2 ruv = rc.xy / rc.w + vec2(nR1 - .5 + (nR3 - .5) * .6, nR2 - .5 - (nR3 - .5) * .4) * (.022 + .06 * fast) * (1.0 - clamp(vd.y, 0.0, 1.0) * .5);
        vec3 rf = texture2D(gfxReflT, clamp(ruv, .001, .999)).rgb;
        rf = mix(rf, rf * vec3(.62, 1.02, .98) + vec3(.02, .05, .05), .55);   /* (tinted by the water: turquoise, never a grey mirror) */
        float fres = (.08 + .82 * pow(1.0 - clamp(vd.y, 0.0, 1.0), 3.0)) * gfxReflK * (1.0 - foam) * (1.0 - fast * .35);
        wc = mix(wc, max(rf, wc * .55), fres); }
      diffuseColor.rgb = wc;`);
}
// the things the mirror shows: everything big and solid in the place (ground, rock, buildings, trees), the sky, you; not particles, props, pebbles, tufts
function gfxReflList() {
  const L = []; scene.updateMatrixWorld();
  const big = o => { if (!o.geometry) return false; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const bs = o.geometry.boundingSphere; if (!bs) return false;
    let r = bs.radius * Math.max(o.matrixWorld.getMaxScaleOnAxis(), 1e-3); if (o.isInstancedMesh) { const e = o.instanceMatrix.array; r = Math.max(r, bs.radius * Math.hypot(e[0], e[1], e[2])); return o.count > 0 && r > GFX_RFLMIN[1]; } return r > GFX_RFLMIN[0]; };
  for (const top of scene.children) { if (!top.userData.stat || !top.visible) continue; top.traverse(o => { if (!o.isMesh || o.userData.gfxWater) return; const m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!m || m.transparent && !m.alphaTest || m.blending === THREE.AdditiveBlending) return; if (big(o)) L.push(o); }); }
  return L;
}
function gfxReflStart() {
  gfxReflStop(); const P_ = gfxPlace(); if (!gfxOn('reflect') || COARSE || !P_.reflect) return;
  let w = null; scene.traverse(o => { if (o.userData.gfxWater && o.visible) w = o; }); if (!w) return;
  const rt_ = new THREE.WebGLRenderTarget(8, 8, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }), cam_ = new THREE.PerspectiveCamera();
  cam_.layers.set(GFX_RL); const list = gfxReflList(); for (const o of list) o.layers.enable(GFX_RL); skyMesh.layers.enable(GFX_RL);
  scene.traverse(o => { if (o.isLight) o.layers.enable(GFX_RL); });   // (three.js r128 leaves out lights not on the camera's layer: every light, or the mirror is unlit and the shaders made again)
  w.updateMatrixWorld(); GFX_RFL = { y: w.getWorldPosition(new V3()).y, rt: rt_, cam: cam_, list, n: list.length, frame: 0 }; GFX_REFL.tex.value = rt_.texture;
  if (GFX_DBG) console.log(`GFX mirror: water at ${GFX_RFL.y.toFixed(1)}, ${list.length} things in it`);
}
function gfxReflStop() { if (!GFX_RFL) return; for (const o of GFX_RFL.list) o.layers.disable(GFX_RL); GFX_RFL.rt.dispose(); GFX_RFL = null; GFX_REFL.on.value = 0; }
// each frame before the picture: the mirrored camera (the plane y, normal up), an oblique near plane at the water so nothing under it shows
const _rN = new V3(0, 1, 0), _rP = new V3(), _rV = new V3(), _rT = new V3(), _rL = new V3(), _rQ = new THREE.Vector4(), _rC = new THREE.Vector4(), _rPl = new THREE.Plane();
function gfxReflDraw() {
  const R_ = GFX_RFL; GFX_REFL.on.value = 0; if (!R_ || !gfxOn('reflect')) return;
  const cw = camera.position; if (cw.y < R_.y + .05) return;
  if (++R_.frame % 2 && R_.drawn) { GFX_REFL.on.value = 1; GFX_REFL.mat.value.copy(R_.drawn); return; }   // (drawn every second frame: in between, the last one, with the matrix it was drawn with)
  const w = Math.max(8, RW >> 1), h = Math.max(8, RH >> 1); if (R_.rt.width !== w || R_.rt.height !== h) R_.rt.setSize(w, h);
  // the camera mirrored in the plane
  _rP.set(cw.x, R_.y, cw.z); const c_ = R_.cam; c_.position.set(cw.x, 2 * R_.y - cw.y, cw.z);
  camera.getWorldDirection(_rT); _rL.copy(cw).add(_rT); _rL.y = 2 * R_.y - _rL.y; c_.up.set(0, 1, 0).applyQuaternion(camera.quaternion); c_.up.y = -c_.up.y; c_.lookAt(_rL);
  c_.near = camera.near; c_.far = camera.far; c_.fov = camera.fov; c_.aspect = camera.aspect; c_.updateMatrixWorld(); c_.projectionMatrix.copy(camera.projectionMatrix);
  // (texture matrix: world to the mirror picture's 0..1)
  GFX_REFL.mat.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c_.projectionMatrix).multiply(c_.matrixWorldInverse);
  // (oblique clipping: the near plane laid along the water, Lengyel's way)
  _rPl.setFromNormalAndCoplanarPoint(_rN, _rP.set(0, R_.y, 0)).applyMatrix4(c_.matrixWorldInverse); _rC.set(_rPl.normal.x, _rPl.normal.y, _rPl.normal.z, _rPl.constant);
  const pm = c_.projectionMatrix, e = pm.elements; _rQ.x = (Math.sign(_rC.x) + e[8]) / e[0]; _rQ.y = (Math.sign(_rC.y) + e[9]) / e[5]; _rQ.z = -1; _rQ.w = (1 + e[10]) / e[14];
  _rC.multiplyScalar(2 / _rC.dot(_rQ)); e[2] = _rC.x; e[6] = _rC.y; e[10] = _rC.z + 1; e[14] = _rC.w;
  // you, in it too
  if (hob && hob.root) hob.root.traverse(o => { if (o.isMesh) o.layers.enable(GFX_RL); });
  const was = renderer.getRenderTarget(), sa = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
  renderer.setRenderTarget(R_.rt); renderer.clear(); renderer.render(scene, c_); renderer.setRenderTarget(was); renderer.shadowMap.autoUpdate = sa;
  GFX_REFL.on.value = 1; R_.drawn = (R_.drawn || new THREE.Matrix4()).copy(GFX_REFL.mat.value);
}

// =====================================================================
//  G5 light in motion: every blow, spell and burst of fire lights what's round it for a moment (the pool of point lights grown to 6, lights moving
//  between things without a pop); dust where you land, roll and dodge and where heavy foes step and fall, sparks off metal and stone, spray drifting
//  off the foot of the falls and the rapids in the sun, the pollen thicker in the beams; and sunbeams through the air (god rays): the sky's own
//  picture (the sky marks itself in the picture's alpha) blurred out from the sun, a quarter the size, added before the glow
// =====================================================================
const GFX_POOL = COARSE ? 4 : 6;
while (plights.length < GFX_POOL) { const l = new THREE.PointLight(0xff9a40, 0, 15, 1.4); scene.add(l); plights.push(l); }
// a flash of light: where, its colour, how bright, how long (the bigger, the longer it lasts)
function gfxFlash(p, c, i = 1.6, life) { if (!gfxOn('hitLights') || !p) return; const L_ = life ?? clamp(.15 + i * .14, .15, .6); tempLights.push({ p: p.clone ? p.clone() : new V3(p.x, p.y, p.z), c, i, life: L_, max: L_, gfx: 1 }); if (tempLights.length > 24) tempLights.splice(0, tempLights.length - 24); }
const GFX_LC = { fire: 0xffa040, bolt: 0xbcd8ff, phial: 0xe8f4ff, holy: 0xfff0c0, ice: 0xc8ecff, hit: 0xd8ecff, fin: 0xffd080, dark: 0xb080ff };
// the pool: the brightest and nearest take it, each light stays with what it lights while it can (the same thing, or one of its colour within 2 m:
// some are made anew each frame) and fades in and out instead of jumping from one to another
const GFX_PL = plights.map(() => ({ src: null, last: new V3(), col: 0, c: null, i: 0 }));
function gfxLights(cands, dt) {
  const n = plights.length, chosen = cands.slice(0, n), taken = new Set();
  const same = (S, c) => c.p === S.src || S.src && c.c === S.col && c.p.distanceToSquared(S.last) < 4;
  for (const S of GFX_PL) { S.c = null; if (!S.src) continue; const c = chosen.find(c => !taken.has(c) && same(S, c)); if (c) { S.c = c; taken.add(c); } }
  for (const c of chosen) { if (taken.has(c)) continue; const S = GFX_PL.find(S => !S.c && (!S.src || S.i <= .02)); if (!S) break; S.src = c.p; S.col = c.c; S.i = 0; S.c = c; taken.add(c); }
  plights.forEach((l, k) => { const S = GFX_PL[k]; if (k >= GFX_POOL) { l.intensity = 0; return; }
    if (S.c) { S.src = S.c.p; S.col = S.c.c; S.last.copy(S.c.p); l.position.copy(S.c.p); l.color.setHex(S.c.c); S.i = Math.min(S.c.i, S.i + dt * 24 * Math.max(S.c.i, 1)); }
    else { S.i = Math.max(0, S.i - dt * 24 * Math.max(S.i, 1)); if (S.i <= .02) S.src = null; }
    l.intensity = S.i; });
}
function gfxKindAt(s, x) { const T_ = TERR; if (!T_ || !T_.g) return null; const q = T_.sc || 1, i = Math.round(T_.cx - x / q), j = Math.round(T_.cy - s / q); return i < 0 || j < 0 || i >= T_.w || j >= T_.h ? null : T_.g[j * T_.w + i]; }
// dust off the ground, coloured by what it is (pale on stone, green-brown on grass); sparks off metal or stone
const GFX_DUSTC = { stone: [C(0xe0d8c8), C(0xcfc6b4)], grass: [C(0xa8a878), C(0x8a8a60)] };
function gfxDust(s, x, y, n, sz = 1) {
  if (!gfxOn('hitLights') && !gfxOn('rays')) return; let kd = 'stone'; { const k = gfxKindAt(s, x); if (k === "g" || k === "l") kd = "grass"; }
  const [c0, c1] = GFX_DUSTC[kd], q = tw(s, x, y + .08); n = Math.round(n * (COARSE ? .5 : 1));
  for (let i = 0; i < n; i++) { const a = rand(0, TAU), v = rand(.8, 2.2) * sz; smoke.spawn(q.x + Math.cos(a) * .25, q.y, q.z + Math.sin(a) * .25, Math.cos(a) * v, rand(.2, .8) * sz, Math.sin(a) * v, rand(.45, .8), .3 * sz, 1.1 * sz, c0, c1, -.2, 3.2); }
}
function gfxSparks(p, n = 10) { if (!gfxOn('hitLights')) return; sparks(p, Math.round(n * (COARSE ? .5 : 1)), 7, [1, .96, .8], [1, .6, .2], .14); }

// ---- sunbeams (god rays) ----
const GFX_RAYA = new THREE.WebGLRenderTarget(8, 8, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }), GFX_RAYB = GFX_RAYA.clone();
const GFX_RAYMASK = new THREE.ShaderMaterial({ uniforms: { tDiffuse: { value: null }, uSun: { value: new THREE.Vector2() }, uAsp: { value: 1 } }, vertexShader: QUAD_VS, depthTest: false, depthWrite: false,
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uSun; uniform float uAsp; varying vec2 vUv;
    void main(){ vec4 c = texture2D(tDiffuse, vUv); float sky = 1.0 - clamp(c.a, 0.0, 1.0); vec2 d = (vUv - uSun) * vec2(uAsp, 1.0);
      float near = exp(-dot(d, d) * 5.0), l = dot(c.rgb, vec3(.3, .5, .2)); gl_FragColor = vec4(c.rgb * sky * near * smoothstep(.5, .95, l), 1.0); }   /* (only the bright sky round the sun) */` });
const GFX_RAYBLUR = new THREE.ShaderMaterial({ uniforms: { tDiffuse: { value: null }, uSun: { value: new THREE.Vector2() }, uLen: { value: .9 }, uN: { value: 48 } }, vertexShader: QUAD_VS, depthTest: false, depthWrite: false,
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uSun; uniform float uLen, uN; varying vec2 vUv;
    void main(){ vec2 dl = (vUv - uSun) * uLen / uN; vec2 uv = vUv; vec3 s = vec3(0.0); float w = 1.0, tw_ = 0.0;
      for (int i = 0; i < 48; i++) { if (float(i) >= uN) break; s += texture2D(tDiffuse, uv).rgb * w; tw_ += w; w *= .955; uv -= dl; }
      gl_FragColor = vec4(s / tw_, 1.0); }` });
const GFX_RAYADD = new THREE.ShaderMaterial({ uniforms: { tDiffuse: { value: null }, uC: { value: new THREE.Color() }, uK: { value: 0 } }, vertexShader: QUAD_VS, depthTest: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending,
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec3 uC; uniform float uK; varying vec2 vUv;
    void main(){ vec3 r = texture2D(tDiffuse, vUv).rgb; float l = dot(r, vec3(.3, .5, .2)); gl_FragColor = vec4(uC * l * uK, 1.0); }` });
const _sunS = new V3(); let GFX_RAYK = 0;   // (how strong the beams were this frame: the pollen gathers in them)
// after the scene is drawn and before the glow: the beams, if the sun is in front of you
function gfxRays(onMap) {
  GFX_RAYK = 0; if (onMap) return;
  if (!gfxOn('rays') || !ENV) return; const P_ = gfxPlace(), k0 = P_.rays ?? 0; if (k0 <= 0) return;
  _sunS.copy(SUN_DIR).multiplyScalar(800).add(camera.position).project(camera); const fw = camera.getWorldDirection(_rT).dot(SUN_DIR);
  if (fw <= 0) return; const sx = _sunS.x * .5 + .5, sy = _sunS.y * .5 + .5, off = Math.max(Math.abs(_sunS.x), Math.abs(_sunS.y)), k = k0 * clamp((1.9 - off) / .8, 0, 1) * clamp(fw * 3, 0, 1) * (1 + (GFX_HF.value.x > 0 ? .25 : 0));
  if (k <= .001) return;
  const dv = COARSE ? 8 : 4, w = Math.max(8, RW / dv | 0), h = Math.max(8, RH / dv | 0); if (GFX_RAYA.width !== w || GFX_RAYA.height !== h) { GFX_RAYA.setSize(w, h); GFX_RAYB.setSize(w, h); }
  GFX_RAYMASK.uniforms.tDiffuse.value = rt.texture; GFX_RAYMASK.uniforms.uSun.value.set(sx, sy); GFX_RAYMASK.uniforms.uAsp.value = RW / RH; quadPass(GFX_RAYMASK, GFX_RAYA);
  GFX_RAYBLUR.uniforms.tDiffuse.value = GFX_RAYA.texture; GFX_RAYBLUR.uniforms.uSun.value.set(sx, sy); GFX_RAYBLUR.uniforms.uN.value = COARSE ? 24 : 48; quadPass(GFX_RAYBLUR, GFX_RAYB);
  GFX_RAYADD.uniforms.tDiffuse.value = GFX_RAYB.texture; GFX_RAYADD.uniforms.uC.value.setHex(ENV.sun[0]); GFX_RAYADD.uniforms.uK.value = k;
  const ac = renderer.autoClear; renderer.autoClear = false; quadPass(GFX_RAYADD, rt); renderer.autoClear = ac;   // (added onto the picture, not over it)
  GFX_RAYK = k;
}
// ---- every frame: dust as you land, heavy foes' steps and falls, spray in the sun at the foot of the falls and round the rocks, pollen in the beams ----
const GFX_PS = { ground: true, air: 0 }, _gP = new V3(), _gQ = new V3();
function gfxParticles(dt) {
  if (!gfxOn('hitLights') || state !== 'play' || !LV) { GFX_PS.ground = true; return; }
  if (P.ground && !GFX_PS.ground && GFX_PS.air > .35) gfxDust(P.s, P.x, P.y, 10 + Math.min(10, GFX_PS.air * 8) | 0, 1 + Math.min(.6, GFX_PS.air * .3));
  GFX_PS.ground = P.ground; GFX_PS.air = P.ground ? 0 : GFX_PS.air + dt;
  if (khOn()) for (const u of URUKS) { const K = UK_KINDS[u.kind]; if (!K || !K.heavy) continue; if (!u.gfxP) { u.gfxP = [u.s, u.x]; u.gfxW = 0; }
    const d = Math.hypot(u.s - u.gfxP[0], u.x - u.gfxP[1]); u.gfxP[0] = u.s; u.gfxP[1] = u.x; if (d < 2) u.gfxW += d; if (u.gfxW > 1.8) { u.gfxW = 0; gfxDust(u.s, u.x, u.y, 6, 1.3); }
    if (u.dead && !u.gfxDead) { u.gfxDead = 1; gfxDust(u.s, u.x, u.y, 22, 1.8); } }
  const P_ = gfxPlace(), sun = GFX_G2.sunC.value;
  if (P_.spray) for (const [s, x, y, r, k = 1] of P_.spray()) if (Math.random() < dt * 16 * k * (COARSE ? .5 : 1)) { const a = rand(0, TAU), q = tw(s + Math.cos(a) * r * rand(.2, 1), x + Math.sin(a) * r * rand(.2, 1), y + rand(0, 1.5), _gP);
    const lit = clamp(Math.cos(a) * SUN_DIR.z + Math.sin(a) * -SUN_DIR.x, 0, 1), c0 = [lerp(.9, Math.min(1, sun.r), lit), lerp(.97, Math.min(1, sun.g * .95), lit), lerp(1, Math.min(1, sun.b * .8), lit)];
    fx.spawn(q.x, q.y, q.z, rand(-.6, .6), rand(.5, 1.6), rand(-.6, .6), rand(1.2, 2.2), rand(.5, .9), rand(1.4, 2.4), c0, [.5, .6, .62], -.15, .5); }
  if (GFX_RAYK > .02 && Math.random() < dt * 60 * GFX_RAYK) { _gQ.copy(SUN_DIR).multiplyScalar(rand(4, 16)).add(camera.position); _gQ.x += rand(-5, 5); _gQ.y += rand(-3, 2); _gQ.z += rand(-5, 5);
    fx.spawn(_gQ.x, _gQ.y, _gQ.z, rand(-.15, .15), rand(-.05, .1), rand(-.15, .15), rand(2, 3.4), rand(.05, .09), .02, [1, .92, .6], [1, .8, .4], 0, .1); }
}
