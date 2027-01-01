'use strict';
// =====================================================================
//  SURFACE MAPS, the way Hellkeep's Brimstone Gorge is lit: each picture gets a normal map worked out from its own light
//  and dark, so joints, chips and cracks catch the light and torchlight rakes across them; what's hot in a picture (lava
//  cracks, embers) lights itself and blooms; stone facing up shines wet in the rain; and each surface softly reflects its
//  level's sky. surf(tex, { ... }) makes such a material. (The retro look keeps its flat PS1 shading.)
// =====================================================================
const NRM_MAPS = new Map(), GLOW_MAPS = new Map(), SKY_ENVS = {};
let PMREM = null;
function texLike(tex, canvas) { const t = new THREE.CanvasTexture(canvas); t.wrapS = tex.wrapS; t.wrapT = tex.wrapT; t.repeat.copy(tex.repeat); t.magFilter = tex.magFilter; t.minFilter = tex.minFilter; t.generateMipmaps = tex.generateMipmaps; t.anisotropy = tex.anisotropy; return t; }
// the slopes of the picture's brightness (Sobel), wrapping at the edges so tiles join, as a normal map
function normalFrom(tex, k = 2.5) {
  const key = tex.image.id + '|' + tex.uuid + k; if (NRM_MAPS.has(key)) return NRM_MAPS.get(key);
  const c = tex.image, w = c.width, h = c.height, src = c.getContext('2d').getImageData(0, 0, w, h).data, H = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) H[i] = (src[i * 4] * .299 + src[i * 4 + 1] * .587 + src[i * 4 + 2] * .114) / 255;
  const at = (x, y) => H[((y + h) % h) * w + ((x + w) % w)];
  const out = mkCanvas(w, h, g => {
    const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dx = at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1) - at(x - 1, y - 1) - 2 * at(x - 1, y) - at(x - 1, y + 1);
      const dy = at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1) - at(x - 1, y - 1) - 2 * at(x, y - 1) - at(x + 1, y - 1);
      const nx = -dx * k, ny = dy * k, l = Math.hypot(nx, ny, 1), q = (y * w + x) * 4;
      img.data[q] = (nx / l * .5 + .5) * 255; img.data[q + 1] = (ny / l * .5 + .5) * 255; img.data[q + 2] = (1 / l * .5 + .5) * 255; img.data[q + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  });
  const t = texLike(tex, out); NRM_MAPS.set(key, t); return t;
}
// the hot parts of a picture (bright, and far redder than blue) alone on black, to light themselves
function glowFrom(tex) {
  if (GLOW_MAPS.has(tex.uuid)) return GLOW_MAPS.get(tex.uuid);
  const c = tex.image, w = c.width, h = c.height, img = c.getContext('2d').getImageData(0, 0, w, h), d = img.data;
  for (let i = 0; i < d.length; i += 4) if (!(d[i] > 140 && d[i] - d[i + 2] > 90 && d[i] > d[i + 1] * 1.3)) d[i] = d[i + 1] = d[i + 2] = 0;
  const t = texLike(tex, mkCanvas(w, h, g => g.putImageData(img, 0, 0))); GLOW_MAPS.set(tex.uuid, t); return t;
}
// a level's sky as soft reflected light (a blurred picture of its colours, top to horizon, dark ground below)
function skyEnv(e) {
  if (!e || !e.sky || RETRO) return null; const k = e.sky.join(); if (SKY_ENVS[k]) return SKY_ENVS[k];
  const [a, b, c, d] = e.sky.map(v => '#' + new THREE.Color(v).getHexString());
  const cv = mkCanvas(64, 32, g => { const gr = g.createLinearGradient(0, 0, 0, 32); gr.addColorStop(0, a); gr.addColorStop(.3, b); gr.addColorStop(.47, c); gr.addColorStop(.5, d); gr.addColorStop(.56, '#14120f'); gr.addColorStop(1, '#090807'); g.fillStyle = gr; g.fillRect(0, 0, 64, 32); });
  const t = new THREE.CanvasTexture(cv); t.mapping = THREE.EquirectangularReflectionMapping;
  PMREM = PMREM || new THREE.PMREMGenerator(renderer); SKY_ENVS[k] = PMREM.fromEquirectangular(t).texture; SKY_ENVS[k].gfxKey = k; return SKY_ENVS[k];   /* (gfxKey: so 60-graphics can swap in the HDR sky) */
}
// o: color, rough(ness), metal, bump (normal strength), sky (an env, for reflections) and env (how much), glow (lights its
// hot parts), wet (stone facing up shines and darkens), crust (embers smoulder on every surface facing up), tri (the
// picture laid on by where things are in the world, every tri metres, so walls of any size tile evenly), vc, side; and for src/60-graphics.js: detail (the fine grain
// near the camera, default .5, 0 for none), detailScale, flags (paving: each flag its own tilt and tone, a dark joint between)
function surf(tex, o = {}) {
  const m = new THREE.MeshStandardMaterial({ map: tex, color: o.color ?? 0xffffff, roughness: o.rough ?? .85, metalness: o.metal ?? 0, vertexColors: !!o.vc, side: o.side || THREE.FrontSide });
  if (!RETRO) { m.normalMap = normalFrom(tex, o.bump ?? 2.5); const e = skyEnv(o.sky); if (e) { m.envMap = e; m.envMapIntensity = o.env ?? .6; } }
  if (o.glow) { m.emissive.setHex(0xffffff); m.emissiveMap = glowFrom(tex); m.emissiveIntensity = o.glow; }
  const wet = o.wet || 0, crust = o.crust || 0, tri = o.tri || 0, world = wet || crust || tri;
  m.onBeforeCompile = sh => {
    ps1Compile(sh); gfxSurfCompile(sh, tex, o); if (!world) return;   // (the detail grain, roughness, flags and wet: src/60-graphics.js)
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vUpW;\nvarying vec3 vPosW;').replace('#include <project_vertex>', `{
        vec4 wp = vec4(transformed, 1.0); vec3 wn = objectNormal;
        #ifdef USE_INSTANCING
          wp = instanceMatrix * wp; wn = mat3(instanceMatrix) * wn;
        #endif
        wp = modelMatrix * wp; wn = normalize(mat3(modelMatrix) * wn); vPosW = wp.xyz; vUpW = wn.y;
        ${tri ? `vec2 tg = normalize(vec2(-wn.z, wn.x) + 1e-5); vUv = (abs(wn.y) > .7 ? wp.xz : vec2(dot(wp.xz, tg), wp.y)) / ${tri.toFixed(2)};` : ''}
      }
      #include <project_vertex>`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vUpW;\nvarying vec3 vPosW;')
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        float wetK = smoothstep(.5, .9, vUpW) * ${wet.toFixed(2)};
        roughnessFactor = mix(roughnessFactor, .14, wetK); diffuseColor.rgb *= 1.0 - wetK * .35;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float emb = .55 + .45 * sin(vPosW.x * 3.7 + sin(vPosW.x * 1.3 + vPosW.z * 2.1) * 2.5);
        totalEmissiveRadiance += vec3(1.0, .28, .04) * smoothstep(.6, .95, vUpW) * emb * ${crust.toFixed(2)};`);
  };
  m.customProgramCacheKey = () => 'surf' + wet + '|' + crust + '|' + tri + (o.flags ? '|f' : '');
  return m;
}
// pictures drawn finer than the rest (256 squares, smooth and mipmapped), for surfaces seen up close in a storm
const hdTex = (w, h, draw) => { const t = mkTex(w, h, draw); t.magFilter = THREE.LinearFilter; return worldTex(t); };
function grit(g, w, h, n, a) { for (let i = 0; i < n; i++) { const v = sr(); g.fillStyle = v < .5 ? `rgba(0,0,0,${a * sr()})` : `rgba(255,255,255,${a * .7 * sr()})`; g.fillRect(sr() * w | 0, sr() * h | 0, sr() < .2 ? 2 : 1, 1); } }
// a row of pieces whose widths add up to the picture's, from an offset, so it repeats seamlessly
function rowOf(w, n, jit) { const ws = Array.from({ length: n }, () => 1 + (sr() - .5) * jit), t = ws.reduce((a, b) => a + b, 0); let x = sr() * w; return ws.map(v => { const p = [x, v / t * w]; x += v / t * w; return p; }); }
// Helm's Deep's stone: big grey-green blocks, bevelled, chipped and cracked, streaked by rain and mossy in the joints
TX.hdStone = hdTex(256, 256, g => {
  g.fillStyle = '#262826'; g.fillRect(0, 0, 256, 256);
  const rows = 5, bh = 256 / rows;
  for (let r = 0; r < rows; r++) for (const [x0, bw] of rowOf(256, 4, .7)) {
    const y = r * bh, b = 108 + sr() * 36 | 0, tn = sr() * 10 - 5, chips = [0, 1, 2].map(() => [4 + sr() * (bw - 8), 4 + sr() * (bh - 8), sr()]), crack = sr() < .35 ? sr() * bw : -1;
    for (const ox of [0, -256]) {
      const x = x0 + ox, gr = g.createLinearGradient(0, y, 0, y + bh);
      gr.addColorStop(0, `rgb(${b + 14 + tn},${b + 16},${b + 14 - tn})`); gr.addColorStop(1, `rgb(${b - 20 + tn},${b - 17},${b - 16 - tn})`);
      g.fillStyle = gr; g.fillRect(x + 2, y + 2, bw - 3, bh - 3);
      g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(x + 2, y + 2, bw - 3, 2); g.fillRect(x + 2, y + 2, 2, bh - 3);   // the bevel catching the light
      g.fillStyle = 'rgba(0,0,0,.38)'; g.fillRect(x + 2, y + bh - 3, bw - 3, 2); g.fillRect(x + bw - 3, y + 2, 2, bh - 3);
      for (const [cx, cy, q] of chips) { if (q < .45) continue; let s = q * 1e4; const lr = () => (s = (s * 9301 + 49297) % 233280) / 233280; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.moveTo(x + cx, y + cy); for (let k = 0; k < 6; k++) g.lineTo(x + cx + (lr() - .5) * 10, y + cy + (lr() - .5) * 8); g.fill(); }
      if (crack >= 0) { let s = crack * 77, cx = x + crack, cy = y + 3; const lr = () => (s = (s * 9301 + 49297) % 233280) / 233280; g.strokeStyle = 'rgba(8,8,8,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, cy); while (cy < y + bh - 4) { cx += (lr() - .5) * 6; cy += 3 + lr() * 4; g.lineTo(cx, cy); } g.stroke(); }
    }
  }
  for (let i = 0; i < 70; i++) { const x = sr() * 256, y = sr() * 200, l = 20 + sr() * 60, gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, 'rgba(14,18,16,.24)'); gr.addColorStop(1, 'rgba(14,18,16,0)'); g.fillStyle = gr; g.fillRect(x, y, 2 + sr() * 4, l); }
  for (let i = 0; i < 500; i++) { const y = ((sr() * rows | 0) + 1) * bh - 2 + sr() * 3; g.fillStyle = `rgba(${55 + sr() * 30 | 0},${78 + sr() * 30 | 0},36,${.25 + sr() * .3})`; g.fillRect(sr() * 256, y % 256, 2, 1 + sr() * 2); }
  grit(g, 256, 256, 9000, .18);
});
// the ramp's flagstones: worn smooth in the middle, dark in the gaps, puddles lying in the dips
TX.hdFlag = hdTex(256, 256, g => {
  g.fillStyle = '#1c1c1c'; g.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 4; r++) for (const [x0, bw] of rowOf(256, 3, .8)) {
    const y = r * 64, b = 92 + sr() * 30 | 0, wear = sr();
    for (const ox of [0, -256]) {
      const x = x0 + ox; g.fillStyle = `rgb(${b},${b + 2},${b + 3})`; g.fillRect(x + 3, y + 3, bw - 5, 59);
      const gr = g.createRadialGradient(x + bw / 2, y + 32, 4, x + bw / 2, y + 32, bw * .6); gr.addColorStop(0, `rgba(255,255,255,${.08 + wear * .1})`); gr.addColorStop(1, 'rgba(0,0,0,.18)'); g.fillStyle = gr; g.fillRect(x + 3, y + 3, bw - 5, 59);
      g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x + 3, y + 3, bw - 5, 1); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 3, y + 60, bw - 5, 2);
    }
  }
  for (let i = 0; i < 14; i++) { const x = sr() * 256, y = sr() * 256, rx = 8 + sr() * 22, ry = 4 + sr() * 10; g.fillStyle = 'rgba(16,20,26,.45)'; g.beginPath(); g.ellipse(x, y, rx, ry, sr() * 3, 0, TAU); g.fill(); }
  grit(g, 256, 256, 8000, .2);
});
// the rock of the Hornburg and the gorge: layered, cracked, lighter on the ledges
TX.hdRock = hdTex(256, 256, g => {
  g.fillStyle = '#4a4a4a'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) { const v = 64 + Math.sin(y * .09) * 10 + Math.sin(y * .31 + 1) * 6 + sr() * 8 | 0; g.fillStyle = `rgba(${v},${v},${v + 2},.55)`; g.fillRect(0, y, 256, 2); }
  for (let i = 0; i < 260; i++) { const x = sr() * 256, y = sr() * 256, r = 3 + sr() * 14, v = sr() < .5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${.05 + sr() * .08})`; g.beginPath(); g.ellipse(x, y, r * 1.8, r, 0, 0, TAU); g.fill(); }
  for (let i = 0; i < 26; i++) { let x = sr() * 256, y = sr() * 256; g.strokeStyle = 'rgba(10,10,10,.55)'; g.lineWidth = 1 + sr(); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (sr() - .5) * 30; y += sr() * 12; g.lineTo(x, y); } g.stroke(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(x, y - 1); g.stroke(); }
  grit(g, 256, 256, 9000, .2);
});
// the floor of the coomb, churned to mud by ten thousand feet; and the scorched ground where the Balrog broke through
TX.hdMud = hdTex(128, 128, g => {
  g.fillStyle = '#3a3626'; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 900; i++) { const v = sr(); g.fillStyle = v < .4 ? '#2a281c' : v < .75 ? '#4a4a2e' : '#3e4a28'; g.fillRect(sr() * 128 | 0, sr() * 128 | 0, 2 + sr() * 3 | 0, 1 + sr() * 2 | 0); }
  for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(14,16,20,.5)'; g.beginPath(); g.ellipse(sr() * 128, sr() * 128, 5 + sr() * 10, 3 + sr() * 5, sr() * 3, 0, TAU); g.fill(); }
  grit(g, 128, 128, 2500, .2);
});
TX.hdScorch = hdTex(256, 256, g => {
  g.fillStyle = '#1a1412'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 300; i++) { const v = 20 + sr() * 30 | 0; g.fillStyle = `rgba(${v + 6},${v},${v - 4},.6)`; g.beginPath(); g.ellipse(sr() * 256, sr() * 256, 4 + sr() * 16, 3 + sr() * 9, sr() * 3, 0, TAU); g.fill(); }
  for (let i = 0; i < 9; i++) {   // the cracks, glowing: long wandering fissures, a dull red seam with a hot core (drawn again across each edge so they tile)
    let x = sr() * 256, y = sr() * 256, a = sr() * TAU; const pts = [[x, y]]; for (let k = 0; k < 16; k++) { a += (sr() - .5) * .9; x += Math.cos(a) * 11; y += Math.sin(a) * 11; pts.push([x, y]); }
    for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) for (const [w, c] of [[4, 'rgba(120,30,8,.8)'], [2, '#e8601a'], [.8, '#ffd060']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([px, py], k) => k ? g.lineTo(px + ox, py + oy) : g.moveTo(px + ox, py + oy)); g.stroke(); }
  }
  grit(g, 256, 256, 9000, .2);
});

