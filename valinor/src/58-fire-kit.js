'use strict';
// =====================================================================
//  THE FIRE KIT: Mount Doom's lava and fire (22-helms-deep.js, 25-gondolin.js: Stefan likes them there, after UT2004's CTF-Magma) made into a kit any place
//  can use, for Angband and its Pits. The same running lava (TX.lavaFlow: bright, with dark crust drifting on it) as rivers, streams, channels and falls;
//  flames, columns of smoke lit from below and rising embers. Each is one draw for the whole level, however many there are:
//    const F = fireKit();  F.lava / F.fall / F.pour / F.flame / F.smoke / F.glow ...;  F.flush();  then every frame F.update(dt)
//  Points are the level's own (s: north, x: east, y: up, in metres)
// =====================================================================
const FIRE_LOOK = { core: 0xffc040, edge: 0xff6a1a, window: 0xffa040, ember: 0xff8a2a, smoke: 0x2a2426, smokeLit: 0x8a3a1a, poison: 0x9ad83a, poisonGlow: 0x6ac020 };
// the poison: Mount Doom's lava picture turned acid green, the crust a dark scum on it
function fkPoisonTex() {
  if (TX.fkPoison) return TX.fkPoison; const im = TX.lavaFlow.image, w = im.width, h = im.height;
  return TX.fkPoison = hdTex(w, h, g => { g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, w, h), v = d.data; for (let i = 0; i < v.length; i += 4) { const k = (v[i] * .3 + v[i + 1] * .59 + v[i + 2] * .11) / 255, b = Math.pow(k, .8); v[i] = 30 + 150 * b * b; v[i + 1] = 70 + 185 * b; v[i + 2] = 14 + 50 * b * b; } g.putImageData(d, 0, 0); });
}
const FK_NOISE = `float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
  float fb(vec2 p) { return ns(p) * .55 + ns(p * 2.1) * .3 + ns(p * 4.3) * .15; }`;
function fireKit() {
  const c0 = tw(0, 0, 0), uT = { value: 0 }, PI = Math.PI, W = (s, x, y) => [-x, y, s], keep = m => { m.position.copy(c0); m.userData.keep = m.userData.noCast = true; m.userData.home = [c0.x, c0.z]; m.updateMatrixWorld(true); scene.add(m); return m; };
  const run = () => ({ p: [], u: [], c: [], f: [], i: [] }), LV_ = run(), PV = run(), flames = [], smokes = [], glows = [], F = { uT, feet: [], hot: [] };
  // a sheet through rows of points [s, x, y], its picture sc metres across, running along the rows at v (pictures a second); tint its brightness
  const sheet = (R_, rows, v, { sc = 9, tint = 1, across = 0 } = {}) => { const o = R_.p.length / 3, n = rows[0].length; let L_ = Math.random() * 7;
    rows.forEach((r, j) => { if (j) L_ += Math.hypot(r[n >> 1][0] - rows[j - 1][n >> 1][0], r[n >> 1][1] - rows[j - 1][n >> 1][1], r[n >> 1][2] - rows[j - 1][n >> 1][2]); let a = across;
      r.forEach((p, i) => { if (i) a += Math.hypot(p[0] - r[i - 1][0], p[1] - r[i - 1][1], p[2] - r[i - 1][2]); R_.p.push(...W(...p)); R_.u.push(a / sc, L_ / sc); const t = Array.isArray(tint) ? tint : [tint, tint, tint]; R_.c.push(...t); R_.f.push(0, -v); if (i && j) { const q = o + j * n + i; R_.i.push(q - n - 1, q - 1, q - n, q - n, q - 1, q); } }); }); };
  // a stream along points [s, x, y], hw its half width (a number, or one for each point), lying on y (+ lift); y may be a function of (s, x)
  const stream = (R_, pts, hw, v, o = {}) => { const crv = new THREE.CatmullRomCurve3(pts.map(p => new V3(p[0], p[2], p[1]))), n = Math.max(2, Math.ceil(crv.getLength() / (o.step || 2))), m = o.cols || 2, rows = [];
    for (let k = 0; k <= n; k++) { const t = k / n, p = crv.getPoint(t), d = crv.getTangent(t), l = Math.hypot(d.x, d.z) || 1, w = Array.isArray(hw) ? lerp(hw[Math.min(hw.length - 1, t * (hw.length - 1) | 0)], hw[Math.min(hw.length - 1, (t * (hw.length - 1) | 0) + 1)], t * (hw.length - 1) % 1) : hw;
      rows.push(Array.from({ length: m + 1 }, (_, i) => { const e = (i / m * 2 - 1) * w, s = p.x - d.z / l * e, x = p.z + d.x / l * e; return [s, x, (o.on ? o.on(s, x) : p.y) + (o.lift || 0)]; })); }
    sheet(R_, rows, v, o); };
  F.lava = (pts, hw, v = .1, o) => stream(LV_, pts, hw, v, o); F.poison = (pts, hw, v = .08, o) => stream(PV, pts, hw, v, o); F.sheet = (rows, v = .1, o) => sheet(LV_, rows, v, o);
  // a fall: over its lip at (s, x, top) facing (ds, dx), w wide, bowing out and spreading as it drops to bottom, fire leaping at its foot
  F.fall = (s, x, top, bottom, [ds, dx], w = 3, o = {}) => { const drop = top - bottom, k = clamp(drop / 26, .25, 1.6) * (o.bow ?? 1), rows = [], ns = -dx, nx = ds; for (let j = 0; j <= 16; j++) { const v = j / 16, wd = w * (1 + .5 * v), out = (2 * Math.sqrt(v) + .4 * v) * k, y = v < .08 ? top + .12 - v * 2 : top - (drop + .5) * Math.pow((v - .08) / .92, 1.25);
      rows.push(Array.from({ length: 7 }, (_, i) => { const c = i / 6 * 2 - 1, r = 1 - .1 * Math.abs(Math.sin(v * 11 + c * 3)); return [s + ds * (out - Math.abs(c) * .5 * k) + ns * c * wd / 2 * r, x + dx * (out - Math.abs(c) * .5 * k) + nx * c * wd / 2 * r, y]; })); }
    sheet(o.poison ? PV : LV_, rows, o.v ?? .42, { sc: o.sc || Math.max(3, w), tint: o.tint ?? 1.25 }); const f = [s + ds * 2.4 * k, x + dx * 2.4 * k, bottom, w]; F.feet.push([...f, !!o.poison]);
    const col = o.poison ? FIRE_LOOK.poison : FIRE_LOOK.edge; glows.push([f[0], f[1], bottom + 1.5, w * 3.2, col, .5]); glows.push([s + ds * k, x + dx * k, (top + bottom) / 2, Math.min(drop, w * 5), col, .22]); return f; };
  // a flame: burning from (s, x, y), w wide and h high; a glow round it (g: how strong, 0 none)
  F.flame = (s, x, y, w = .9, h = 1.7, g = .75) => { flames.push([s, x, y, w, h, Math.random() * 50]); if (g) { glows.push([s, x, y + h * .35, w * 5, FIRE_LOOK.edge, g]); } };
  // a column of smoke from (s, x, y): w its width at the foot, H how high it goes, lit 0 to 1 how much fire shows on it (-1: pale steam off the poison)
  F.smoke = (s, x, y, w = 3, H = 40, lit = 1, n = 22) => { for (let k = 0; k < n; k++) smokes.push([s, x, y, w, H, k / n + Math.random() * .04, lit]); };
  F.glow = (s, x, y, col = FIRE_LOOK.edge, sz = 6, op = .5) => glows.push([s, x, y, sz, col, op]);
  const quad = (list, attrs, mat, order) => { if (!list.length) return null; const b = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('uv', b.attributes.uv);
    for (const [nm, k, fn] of attrs) { const a = new Float32Array(list.length * k); list.forEach((e, i) => a.set(fn(e), i * k)); g.setAttribute(nm, new THREE.InstancedBufferAttribute(a, k)); } g.instanceCount = list.length; const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = order; return keep(m); };
  F.flush = (o = {}) => {
    for (const [R_, tex] of [[LV_, TX.lavaFlow], [PV, null]]) { if (!R_.i.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(R_.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(R_.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(R_.c, 3)); g.setAttribute('aFlow', new THREE.Float32BufferAttribute(R_.f, 2)); g.setIndex(R_.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(R_.i, 1) : R_.i);
      const t = (tex || fkPoisonTex()).clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; const m = new THREE.MeshBasicMaterial({ map: t, vertexColors: true, side: THREE.DoubleSide, fog: o.fog ?? true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
      m.onBeforeCompile = sh => { ps1Compile(sh); sh.uniforms.uT = uT; sh.vertexShader = 'uniform float uT; attribute vec2 aFlow;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vUv += aFlow * uT;'); }; m.customProgramCacheKey = () => 'fkLava'; keep(new THREE.Mesh(g, m)); }
    // the flames: tongues of fire licking up, bright at the heart, each flickering by itself
    quad(flames, [['iPos', 3, e => W(e[0], e[1], e[2])], ['iS', 3, e => [e[3], e[4], e[5]]]], new THREE.ShaderMaterial({ uniforms: { uT }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute vec3 iPos; attribute vec3 iS; varying vec2 vU; varying float vS; void main() { vU = vec2(uv.x * 2.0 - 1.0, uv.y); vS = iS.z; vec4 mv = modelViewMatrix * vec4(iPos + vec3(0.0, uv.y * iS.y * 1.25 - iS.y * .06, 0.0), 1.0); mv.x += position.x * iS.x * 2.0; gl_Position = projectionMatrix * mv; }',
      fragmentShader: `uniform float uT; varying vec2 vU; varying float vS; ${FK_NOISE} void main() { float t = uT * 1.7 + vS, v = vU.y; vec2 p = vec2(vU.x * 1.6 + vS, v * 2.0 - t); float n = fb(p), x = vU.x + (ns(vec2(v * 2.4 - t * 1.3, vS)) - .5) * .7 * v;
        float w = .62 * sqrt(clamp(v * 7.0, 0.0, 1.0)) * (1.0 - v * .9), a = smoothstep(w, w * .25, abs(x) + (n - .45) * (.35 + v * .7)); a *= smoothstep(1.0, .55, v + n * .3); vec3 c = mix(vec3(1.0, .2, .03), vec3(1.0, .62, .14), smoothstep(.2, .8, a)); c = mix(c, vec3(1.0, .92, .6), smoothstep(.75, 1.0, a) * (1.0 - v)); gl_FragColor = vec4(c * a * 1.15, 1.0); }` }), 4);
    // the smoke: great soft puffs climbing, swelling, leaning off to the north-east, the fire's light on them low down
    const lo = new THREE.Color(o.smoke ?? FIRE_LOOK.smoke), hi = new THREE.Color(o.smokeLit ?? FIRE_LOOK.smokeLit);
    TX.bkPuff = TX.bkPuff || mkTex(64, 64, g => { g.clearRect(0, 0, 64, 64); for (let i = 0; i < 9; i++) { const x = 32 + (sr() - .5) * 22, y = 32 + (sr() - .5) * 22, r = 12 + sr() * 12, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(.6, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); } }, false);
    quad(smokes, [['iPos', 3, e => W(e[0], e[1], e[2])], ['iS', 4, e => [e[3], e[4], e[5], e[6]]]], new THREE.ShaderMaterial({ uniforms: { uT, map: { value: TX.bkPuff }, uLo: { value: lo }, uHi: { value: hi }, uWind: { value: new THREE.Vector2(-(o.wind ? o.wind[1] : .5), o.wind ? o.wind[0] : .3) }, uA: { value: o.smokeA ?? .75 } }, transparent: true, depthWrite: false,
      vertexShader: 'uniform float uT; uniform vec2 uWind; attribute vec3 iPos; attribute vec4 iS; varying vec2 vU; varying float vP; varying float vL; void main() { float p = fract(iS.z + uT * 1.6 / iS.y); vP = p; vL = iS.w; vec3 q = iPos + vec3(uWind.x * p * p * iS.y, p * iS.y, uWind.y * p * p * iS.y); float a = iS.z * 40.0 + p * 1.2, c = cos(a), s = sin(a); vU = mat2(c, -s, s, c) * (uv - .5) * 1.1 + .5; vec4 mv = modelViewMatrix * vec4(q, 1.0); mv.xy += position.xy * iS.x * (1.2 + 2.6 * p); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform sampler2D map; uniform vec3 uLo, uHi; uniform float uA; varying vec2 vU; varying float vP; varying float vL; void main() { float a = texture2D(map, vU).a * smoothstep(0.0, .06, vP) * pow(1.0 - vP, .7) * uA; vec3 c = vL < 0.0 ? vec3(.5, .62, .36) : mix(uHi, uLo, smoothstep(0.0, .45, vP) * vL + 1.0 - vL); c *= .85 + .4 * (1.0 - vU.y) * (1.0 - vP); gl_FragColor = vec4(c, a); }' }), 2);
    if (glows.length) F.gm = mgGlows(glows, c0);
    // the embers: sparks rising everywhere there's fire (o.embers: [how many, a point (s, x, y) for each, how high they go]), glowing as they climb and dying
    if (o.embers) { const [n, at, H] = o.embers, pos = [], sd = []; for (let k = 0, m = 0; k < n * 6 && m < n; k++) { const e = at(); if (!e) continue; m++; pos.push(...W(...e)); sd.push(Math.random(), rand(.6, 1.4), rand(.05, .12), rand(0, 6)); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('iS', new THREE.Float32BufferAttribute(sd, 4));
      const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { uT, uScale: PSCALE, uH: { value: H } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: 'uniform float uT, uScale, uH; attribute vec4 iS; varying float vA; void main() { float p = fract(iS.x + uT * iS.y * 1.5 / uH); vec3 q = position + vec3(sin(uT * .9 + iS.w) * (.4 + p * 2.2) - p * 3.0, p * uH, cos(uT * .7 + iS.w * 2.0) * (.4 + p * 2.0) + p * 2.0); vA = smoothstep(0.0, .05, p) * (1.0 - p) * (.55 + .45 * sin(uT * 9.0 + iS.w * 7.0)); vec4 mv = modelViewMatrix * vec4(q, 1.0); gl_PointSize = clamp(iS.z * uScale * 1.6 / max(.5, -mv.z), 1.2, 9.0); gl_Position = projectionMatrix * mv; }',
        fragmentShader: 'varying float vA; void main() { float r = length(gl_PointCoord - .5); if (r > .5) discard; gl_FragColor = vec4(mix(vec3(1.0, .85, .5), vec3(1.0, .4, .08), r * 2.0) * vA * 1.3, 1.0); }' })); m.frustumCulled = false; m.renderOrder = 4; keep(m); }
  };
  // every frame: the running, and round you Mount Doom's sheets of flame leaping off the fire (F.leap(s, x): the lava's height there, else null) and the falls' feet
  F.update = dt => { uT.value = T % 2000; if (state === 'map' || state === 'title') return;
    if (F.leap) for (let k = 0; k < 5; k++) if (Math.random() < dt * 16) { const s = P.s + rand(-34, 34), x = P.x + rand(-34, 34), y = F.leap(s, x); if (y !== null && y !== undefined) bfire(tw(s, x, y + .1), rand(1, 2.4), rand(1.6, 3.6)); }
    for (const [s, x, y, w, poison] of F.feet) if (Math.hypot(s - P.s, x - P.x) < 48 && Math.random() < dt * 9) { if (poison) smoke.spawn(...tw(s + rand(-w, w) * .6, x + rand(-w, w) * .6, y + .4).toArray(), rand(-.4, .4), rand(1, 2.4), rand(-.4, .4), rand(3, 5), w * .7, w * 2, [.8, .95, .7], [.6, .75, .5], -.05, .1); else bfire(tw(s + rand(-w, w) * .4, x + rand(-w, w) * .4, y + .2), rand(1.2, 2.2), 2.6); } };
  return F;
}
