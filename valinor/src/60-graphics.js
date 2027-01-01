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
const GFX_PLACE = { bel_nargo: { clouds: .62, fog: [0, 25, .36] } };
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
    gl_FragColor = vec4(c, 1.0); }`;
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
  gfxWaterSky(e);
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
  GFX_SKY.uniforms.uT.value += dt || 0;
}

// ---- measuring (testing): &gfxprof=400 draws that many frames where you stand, with the features switched on and off in turn (&gfxab=sky,hfog:
//      those; all of them if left out), and logs the middle frame time of each, the draw calls and the triangles ----
function gfxRefresh() { if (ENV) gfxEnv(ENV); }
function gfxProf(n, ab) {
  const gl = renderer.getContext(), px = new Uint8Array(4), fin = () => { renderer.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
  const keys = ab ? ab.split(',') : Object.keys(GFX), on = Object.assign({}, GFX), off = Object.assign({}, GFX); for (const k of keys) off[k] = 0;
  const set = g => { Object.assign(GFX, g); gfxRefresh(); for (let i = 0; i < 12; i++) { step(1 / 60); fin(); } };
  const count = () => { renderer.info.autoReset = false; renderer.info.reset(); step(1 / 60); fin(); const r = [renderer.info.render.calls, renderer.info.render.triangles]; renderer.info.autoReset = true; return r; };
  const T_ = { on: [], off: [] }, C_ = {}, med = a => { const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; };
  let tl = performance.now(); for (let i = 0; i < 60; i++) step(1 / 60, true); tl = (performance.now() - tl) / 60;
  for (let r = 0; r < 8; r++) for (const [nm, g] of r % 2 ? [['off', off], ['on', on]] : [['on', on], ['off', off]]) { set(g); C_[nm] = count();
    for (let i = 0; i < n / 8; i++) { const t0 = performance.now(); step(1 / 60); fin(); T_[nm].push(performance.now() - t0); } }
  set(on);
  const dbg = gl.getExtension('WEBGL_debug_renderer_info'), gpu = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '?', a = med(T_.on), b = med(T_.off);
  console.log(`GFXPROF ${LV ? LV.name : '-'} [${keys.join(',')}] on ${a.toFixed(2)} ms, off ${b.toFixed(2)} ms: costs ${(a - b).toFixed(2)} ms a frame (logic ${tl.toFixed(2)}); draw calls ${C_.on[0]} against ${C_.off[0]} (${((C_.on[0] / C_.off[0] - 1) * 100).toFixed(0)}%), triangles ${C_.on[1]} against ${C_.off[1]}; ${RW}x${RH} on ${gpu}`);
}
