'use strict';
// =====================================================================
//  TEXTURES (procedural pixel art)
// =====================================================================
let _seed = 11;
const sr = () => (_seed = (_seed * 16807) % 2147483647) / 2147483647;
function mkCanvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
function mkTex(w, h, draw, rep = true) {
  const t = new THREE.CanvasTexture(mkCanvas(w, h, draw));
  t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function speckle(g, w, h, n, a) { for (let i = 0; i < n; i++) { g.fillStyle = sr() < .5 ? `rgba(80,70,100,${a * sr()})` : `rgba(255,255,255,${a * sr()})`; g.fillRect(sr() * w | 0, sr() * h | 0, 1, 1); } }
const TX = {};
// clean masonry: crisp joints, bevelled edges and a soft top-lit gradient; blocks that cross the edge are drawn twice so the tile repeats seamlessly
function masonry(w, h, rows, bw, mortar, shade, veins) {
  return mkTex(w, h, g => {
    g.fillStyle = mortar; g.fillRect(0, 0, w, h);
    const bh = h / rows;
    for (let row = 0; row < rows; row++) {
      const off = (row % 2) * bw / 2, y = row * bh;
      for (let x0 = off; x0 < w; x0 += bw) {
        const b = shade(), vseed = hsh(x0, row, 7);
        const draw = x => {
          const gr = g.createLinearGradient(0, y, 0, y + bh);
          gr.addColorStop(0, `rgb(${b[0] + 10},${b[1] + 8},${b[2] + 6})`); gr.addColorStop(1, `rgb(${b[0] - 14},${b[1] - 16},${b[2] - 12})`);
          g.fillStyle = gr; g.fillRect(x + 2, y + 2, bw - 4, bh - 4);
          g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(x + 2, y + 2, bw - 4, 1); g.fillRect(x + 2, y + 2, 1, bh - 4);
          g.fillStyle = 'rgba(50,40,70,.38)'; g.fillRect(x + 2, y + bh - 3, bw - 4, 1); g.fillRect(x + bw - 3, y + 2, 1, bh - 4);
          if (veins && vseed < .5) {
            let q = vseed * 1e4; const lr = () => (q = (q * 9301 + 49297) % 233280) / 233280;
            g.strokeStyle = 'rgba(140,130,165,.28)'; g.lineWidth = 1; g.beginPath();
            let vx = x + 8 + lr() * (bw - 16), vy = y + 3; g.moveTo(vx, vy);
            for (let j = 0; j < 4; j++) { vx += lr() * 12 - 6; vy = Math.min(vy + (bh - 6) / 4, y + bh - 3); g.lineTo(vx, vy); }
            g.stroke();
          }
        };
        draw(x0); if (x0 + bw > w) draw(x0 - w);
      }
    }
    for (let i = 0; i < w * h / 28; i++) { g.fillStyle = sr() < .5 ? 'rgba(80,70,100,.07)' : 'rgba(255,255,255,.09)'; g.fillRect(sr() * w | 0, sr() * h | 0, 1, 1); }
  });
}
TX.marble = masonry(128, 128, 4, 64, '#9c96a8', () => { const b = 232 + sr() * 16 | 0; return [b, b - 4, b - 12]; }, true);
TX.floor = masonry(128, 128, 4, 64, '#8a8494', () => { const b = 206 + sr() * 18 | 0; return [b, b - 5, b - 14]; }, false);
TX.dark = mkTex(32, 32, g => {
  g.fillStyle = '#4a4452'; g.fillRect(0, 0, 32, 32);
  for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++) { const b = 110 + sr() * 30 | 0; g.fillStyle = `rgb(${b},${b - 6},${b + 4})`; g.fillRect(c * 16 + (r % 2) * 8 + 1, r * 8 + 1, 14, 6); }
  speckle(g, 32, 32, 80, .3);
});
TX.roof = mkTex(16, 16, g => { g.fillStyle = '#3a3a52'; g.fillRect(0, 0, 16, 16); for (let y = 0; y < 16; y += 4) { g.fillStyle = '#56567a'; g.fillRect(0, y, 16, 3); g.fillStyle = '#2a2a3a'; for (let x = (y / 4 % 2) * 2; x < 16; x += 4) g.fillRect(x, y, 1, 3); } });
TX.plains = mkTex(64, 64, g => {
  g.fillStyle = '#2a1a16'; g.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 600; i++) { const v = sr(); g.fillStyle = v < .5 ? '#3a2418' : v < .85 ? '#1a100e' : '#50301e'; g.fillRect(sr() * 64 | 0, sr() * 64 | 0, 2, 2); }
});
TX.wood = mkTex(32, 32, g => {
  g.fillStyle = '#8a5428'; g.fillRect(0, 0, 32, 32);
  for (let y = 0; y < 32; y += 8) { g.fillStyle = '#5a3414'; g.fillRect(0, y, 32, 1); g.fillStyle = '#a8703a'; g.fillRect(0, y + 1, 32, 1); }
  for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(50,25,10,.35)'; g.fillRect(sr() * 32 | 0, sr() * 32 | 0, 4 + sr() * 6 | 0, 1); }
});
TX.metal = mkTex(32, 32, g => {
  g.fillStyle = '#8a8e9a'; g.fillRect(0, 0, 32, 32);
  g.fillStyle = '#5a5e6a'; g.fillRect(0, 0, 32, 3); g.fillRect(0, 29, 32, 3); g.fillRect(0, 0, 3, 32); g.fillRect(29, 0, 3, 32);
  g.fillStyle = '#c4c8d4'; g.fillRect(1, 1, 30, 1); g.fillRect(1, 1, 1, 30);
  g.strokeStyle = '#6a6e7a'; g.lineWidth = 3; g.beginPath(); g.moveTo(4, 4); g.lineTo(28, 28); g.moveTo(28, 4); g.lineTo(4, 28); g.stroke();
  g.fillStyle = '#e0e4ee'; [[5, 5], [26, 5], [5, 26], [26, 26], [15, 15]].forEach(([x, y]) => g.fillRect(x, y, 2, 2));
});
TX.banner = mkTex(32, 64, g => {
  g.fillStyle = '#0c0c14'; g.fillRect(0, 0, 32, 64);
  g.fillStyle = '#b8bccc'; g.fillRect(0, 0, 32, 2); g.fillRect(0, 0, 2, 64); g.fillRect(30, 0, 2, 64);
  for (let x = 0; x < 32; x += 8) { g.fillRect(x, 58, 4, 6); }
  g.fillStyle = '#f2f4ff';
  g.fillRect(15, 22, 2, 30);
  [[-1, 26, 6], [1, 26, 6], [-1, 32, 8], [1, 32, 8], [-1, 39, 7], [1, 39, 7]].forEach(([d, y, l]) => { for (let i = 0; i < l; i++) g.fillRect(16 + d * (i + 1) - (d < 0 ? 1 : 0), y - (i >> 1), 1, 1); });
  [[16, 8], [10, 11], [22, 11], [7, 16], [25, 16], [12, 6], [20, 6]].forEach(([x, y]) => g.fillRect(x, y, 2, 2));
  g.fillRect(12, 52, 8, 2);
}, false);
TX.fire = mkTex(64, 32, g => {
  for (let f = 0; f < 4; f++) for (let y = 0; y < 32; y++) {
    const t = y / 32, w = 7.5 * Math.pow(t, .8) * (1 + .3 * Math.sin(y * .7 + f * 1.9)), cx = 8 + Math.sin(y * .35 + f * 1.3) * 1.6 * (1 - t);
    for (let x = 0; x < 16; x++) {
      const d = Math.abs(x + .5 - cx) / Math.max(w, .01); if (d > 1) continue;
      g.fillStyle = d < .35 && t > .45 ? '#fff6c0' : d < .65 ? '#ffb030' : '#e8401a';
      g.fillRect(f * 16 + x, y, 1, 1);
    }
  }
}, false);
TX.fire.repeat.set(.25, 1);
TX.glow = mkTex(32, 32, g => { for (let r = 16; r > 0; r -= 2) { g.fillStyle = `rgba(255,255,255,${.08 + (1 - r / 16) * .5})`; g.beginPath(); g.arc(16, 16, r, 0, TAU); g.fill(); } }, false);
TX.cloud = mkTex(128, 32, g => {
  for (let i = 0; i < 70; i++) { const x = sr() * 128, y = 6 + sr() * 18, rw = 6 + sr() * 16, rh = 2 + sr() * 4; g.fillStyle = `rgba(${120 + sr() * 50 | 0},${90 + sr() * 30 | 0},${150 + sr() * 40 | 0},${.18 + sr() * .25})`; for (const dx of [0, -128, 128]) { g.beginPath(); g.ellipse(x + dx, y, rw, rh, 0, 0, TAU); g.fill(); } }
});
TX.dayCloud = mkTex(128, 32, g => {   // soft white clouds for daytime skies (the one above is tinted for the burning city)
  for (let i = 0; i < 46; i++) { const x = sr() * 128, y = 8 + sr() * 16, r = 5 + sr() * 9; for (const dx of [0, -128, 128]) { const gr = g.createRadialGradient(x + dx, y, 0, x + dx, y, r); gr.addColorStop(0, `rgba(255,255,255,${.3 + sr() * .3})`); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(x + dx - r, y - r, r * 2, r * 2); } }
});
TX.dayCloud.repeat.set(4, 1);
TX.swirl = mkTex(32, 16, g => { for (let x = -16; x < 32; x += 6) { g.fillStyle = 'rgba(255,255,255,.75)'; for (let y = 0; y < 16; y++) g.fillRect(x + y, y, 2, 1); } });
TX.door = mkTex(64, 64, g => {
  g.fillStyle = '#1c2230'; g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#2c3446'; for (let x = 2; x < 64; x += 8) g.fillRect(x, 0, 5, 64);
  g.fillStyle = '#c8ccdc'; g.fillRect(0, 0, 64, 3); g.fillRect(0, 61, 64, 3); g.fillRect(0, 0, 3, 64); g.fillRect(61, 0, 3, 64); g.fillRect(31, 0, 2, 64);
  g.fillRect(0, 20, 64, 2); g.fillRect(0, 44, 64, 2);
  g.fillStyle = '#f4f6ff'; g.fillRect(31, 24, 2, 26);
  for (let i = 0; i < 8; i++) { g.fillRect(31 - i, 30 - (i >> 1), 1, 1); g.fillRect(32 + i, 30 - (i >> 1), 1, 1); g.fillRect(31 - i, 37 - (i >> 1), 1, 1); g.fillRect(32 + i, 37 - (i >> 1), 1, 1); }
  [[32, 10], [24, 13], [40, 13], [20, 18], [44, 18]].forEach(([x, y]) => g.fillRect(x - 1, y, 2, 2));
}, false);

// Balrog lava rock: dark stone with a crack network; the same cracks drive a glow (emissive) map
const CRACKS = [];
for (let k = 0; k < 16; k++) { let x = sr() * 64, y = sr() * 64; const pts = [[x, y]]; for (let j = 0; j < 7; j++) { x += sr() * 12 - 6; y += sr() * 12 - 6; pts.push([x, y]); } CRACKS.push({ pts, w: k < 6 ? 2 : 1 }); }
// glowing pock-marks, like embers showing through the hide
const POCKS = Array.from({ length: 34 }, () => [sr() * 64, sr() * 64, .8 + sr() * 1.6]);
function drawCracks(g, outer, inner) {
  for (const c of CRACKS) for (const dx of [-64, 0, 64]) for (const dy of [-64, 0, 64]) {
    g.beginPath(); c.pts.forEach(([x, y], i) => i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy));
    g.strokeStyle = outer; g.lineWidth = c.w + 1; g.stroke(); g.strokeStyle = inner; g.lineWidth = Math.max(1, c.w - .5); g.stroke();
  }
  for (const [x, y, r] of POCKS) { g.fillStyle = outer; g.beginPath(); g.arc(x, y, r + .9, 0, TAU); g.fill(); g.fillStyle = inner; g.beginPath(); g.arc(x, y, r * .6, 0, TAU); g.fill(); }
}
TX.lavaRock = mkTex(64, 64, g => { g.fillStyle = '#140c0a'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 300; i++) { g.fillStyle = sr() < .5 ? '#261612' : '#0a0606'; g.fillRect(sr() * 64 | 0, sr() * 64 | 0, 2 + sr() * 3 | 0, 2 + sr() * 3 | 0); } drawCracks(g, '#5a1606', '#ff8a20'); });
TX.lavaGlow = mkTex(64, 64, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 64, 64); drawCracks(g, '#3a0a00', '#ffb040'); });
TX.horn = mkTex(16, 32, g => { for (let y = 0; y < 32; y++) { const v = 34 + (y % 4 < 2 ? 14 : 0) + (sr() * 6 | 0); g.fillStyle = `rgb(${v + 6},${v - 6},${v - 12})`; g.fillRect(0, y, 16, 1); } });
// the Eye: a slit of black in a whirl of fire
TX.eye = mkTex(128, 128, g => {
  const gr = g.createRadialGradient(64, 64, 3, 64, 64, 64);
  gr.addColorStop(0, '#fffbe0'); gr.addColorStop(.22, '#ffd040'); gr.addColorStop(.5, '#ff6a10'); gr.addColorStop(.8, '#a01800'); gr.addColorStop(1, 'rgba(60,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 110; i++) { const a = sr() * TAU, r0 = 8 + sr() * 16, r1 = r0 + 16 + sr() * 34; g.strokeStyle = sr() < .55 ? `rgba(255,236,150,${.2 + sr() * .35})` : `rgba(150,20,0,${.25 + sr() * .3})`; g.lineWidth = 1 + sr() * 1.6; g.beginPath(); g.moveTo(64 + Math.cos(a) * r0, 64 + Math.sin(a) * r0); g.quadraticCurveTo(64 + Math.cos(a + .25) * (r0 + r1) / 2, 64 + Math.sin(a + .25) * (r0 + r1) / 2, 64 + Math.cos(a + .1) * r1, 64 + Math.sin(a + .1) * r1); g.stroke(); }
  g.fillStyle = '#ffb030'; g.beginPath(); g.ellipse(64, 64, 9, 52, 0, 0, TAU); g.fill();
  g.fillStyle = '#000'; g.beginPath(); g.ellipse(64, 64, 4.5, 48, 0, 0, TAU); g.fill();
}, false);
// the citadel's courtyard mosaic: marble rings, a sunburst and the seven stars of Gondor
TX.mosaic = mkTex(512, 512, g => {
  const c = 256;
  g.fillStyle = '#b4aec2'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) { g.fillStyle = sr() < .5 ? 'rgba(255,255,255,.18)' : 'rgba(90,80,110,.12)'; g.fillRect(sr() * 512 | 0, sr() * 512 | 0, 2 + sr() * 4 | 0, 1 + sr() * 2 | 0); }
  const ring = (r, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(c, c, r, 0, TAU); g.stroke(); };
  // paving courses: concentric rings cut into radial slabs
  for (let r = 70; r < 256; r += 26) { ring(r, 2, 'rgba(70,64,86,.55)'); const n = Math.round(r / 9); for (let k = 0; k < n; k++) { const a = (k + (r / 26 % 2) * .5) / n * TAU; g.beginPath(); g.moveTo(c + Math.cos(a) * r, c + Math.sin(a) * r); g.lineTo(c + Math.cos(a) * (r + 26), c + Math.sin(a) * (r + 26)); g.stroke(); } }
  // sunburst of dark and gold rays
  for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; g.fillStyle = k % 2 ? 'rgba(60,56,80,.45)' : 'rgba(210,170,70,.5)'; g.beginPath(); g.moveTo(c + Math.cos(a - .09) * 72, c + Math.sin(a - .09) * 72); g.lineTo(c + Math.cos(a) * (k % 2 ? 150 : 196), c + Math.sin(a) * (k % 2 ? 150 : 196)); g.lineTo(c + Math.cos(a + .09) * 72, c + Math.sin(a + .09) * 72); g.fill(); }
  ring(200, 10, '#4a4660'); ring(200, 3, '#e0b850'); ring(238, 14, '#3e3a52'); ring(238, 3, '#e0b850'); ring(74, 6, '#4a4660');
  for (let k = 0; k < 7; k++) { const a = k / 7 * TAU - Math.PI / 2, x = c + Math.cos(a) * 219, y = c + Math.sin(a) * 219; drawStar(g, x, y, 11, '#1a1426'); drawStar(g, x, y, 8, '#f4f0ff'); }
}, false);
TX.scales = mkTex(64, 64, g => {
  g.fillStyle = '#2a0a0a'; g.fillRect(0, 0, 64, 64);
  for (let r = 0; r < 9; r++) { const y = r * 8 - 4, off = (r % 2) * 4; for (let x = -8 + off; x < 72; x += 8) { g.fillStyle = r % 3 ? '#6a1a16' : '#7c2618'; g.beginPath(); g.arc(x, y, 4.6, 0, Math.PI); g.fill(); g.fillStyle = 'rgba(255,170,110,.35)'; g.fillRect(x - 2, y + 3, 4, 1); } }
});
TX.scales.repeat.set(3, 2);
TX.belly = mkTex(32, 32, g => { g.fillStyle = '#c07a34'; g.fillRect(0, 0, 32, 32); for (let y = 0; y < 32; y += 8) { g.fillStyle = '#6a3a14'; g.fillRect(0, y, 32, 1); g.fillStyle = '#e8a858'; g.fillRect(0, y + 1, 32, 1); } });
// mipmaps + anisotropic filtering keep distant stonework clean instead of shimmering
const MAX_ANI = renderer.capabilities.getMaxAnisotropy();
function worldTex(t) { t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(8, MAX_ANI); t.needsUpdate = true; return t; }
TX.armor = mkTex(64, 64, g => {
  g.fillStyle = '#2c2c36'; g.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 16) { g.fillStyle = '#4c4c5a'; g.fillRect(0, y, 64, 2); g.fillStyle = '#121218'; g.fillRect(0, y + 14, 64, 2); for (let x = 4; x < 64; x += 12) { g.fillStyle = '#80808e'; g.fillRect(x + (y / 16 % 2) * 6, y + 4, 2, 2); } }
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(160,160,180,${.06 + sr() * .1})`; g.fillRect(sr() * 64 | 0, sr() * 64 | 0, 3 + sr() * 8 | 0, 1); }
});
TX.grass = mkTex(32, 32, g => { g.fillStyle = '#3c5a32'; g.fillRect(0, 0, 32, 32); for (let i = 0; i < 160; i++) { g.fillStyle = sr() < .5 ? '#4e7040' : '#2c4426'; g.fillRect(sr() * 32 | 0, sr() * 32 | 0, 1, 2); } });
TX.grass.repeat.set(5, 5);
TX.path = mkTex(64, 64, g => { g.fillStyle = '#8a6a44'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 520; i++) { const v = sr(); g.fillStyle = v < .4 ? '#7a5a38' : v < .75 ? '#9a7a52' : v < .9 ? '#b89a70' : '#5a8a3a'; g.fillRect(sr() * 64 | 0, sr() * 64 | 0, 1 + sr() * 2 | 0, 1 + sr() * 2 | 0); } });
TX.turf = mkTex(64, 64, g => { g.fillStyle = '#6a5034'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 520; i++) { const v = sr(); g.fillStyle = v < .45 ? '#5a4028' : v < .75 ? '#7a5e3e' : '#4e7a2e'; g.fillRect(sr() * 64 | 0, sr() * 64 | 0, 2, 1 + sr() * 2 | 0); } });
TX.falls = mkTex(16, 64, g => { g.fillStyle = '#9ccbe8'; g.fillRect(0, 0, 16, 64); for (let i = 0; i < 70; i++) { g.fillStyle = sr() < .5 ? '#ffffff' : '#d4ecfa'; g.fillRect(sr() * 16 | 0, sr() * 64 | 0, 1, 4 + sr() * 14 | 0); } });
TX.rock = mkTex(64, 64, g => { g.fillStyle = '#6a6460'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 40; i++) { const x = sr() * 64, y = sr() * 64, w = 6 + sr() * 14, h = 4 + sr() * 8, b = 80 + sr() * 50 | 0; g.fillStyle = `rgb(${b},${b - 4},${b - 8})`; for (const dx of [-64, 0, 64]) for (const dy of [-64, 0, 64]) g.fillRect(x + dx, y + dy, w, h); } speckle(g, 64, 64, 300, .25); });
TX.moss = mkTex(64, 64, g => {   // old elven paving with moss growing in the joints
  g.fillStyle = '#4a6a34'; g.fillRect(0, 0, 64, 64);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { const x = c * 32 + (r % 2) * 16, v = 150 + sr() * 30 | 0; g.fillStyle = `rgb(${v},${v - 6},${v - 22})`; g.fillRect(x + 1.5, r * 16 + 1.5, 29, 13); g.fillRect(x - 32 + 1.5, r * 16 + 1.5, 29, 13); }
  for (let i = 0; i < 90; i++) { g.fillStyle = sr() < .5 ? 'rgba(70,120,40,.55)' : 'rgba(110,160,60,.45)'; const x = sr() * 64, y = (sr() * 4 | 0) * 16 + (sr() < .5 ? 0 : 15); g.beginPath(); g.arc(x, y, 1 + sr() * 3, 0, TAU); g.fill(); }
  speckle(g, 64, 64, 120, .12);
});
TX.leaf = mkTex(32, 64, g => {   // one big jungle leaf, cut out
  g.clearRect(0, 0, 32, 64); const gr = g.createLinearGradient(0, 64, 0, 0); gr.addColorStop(0, '#2a6a22'); gr.addColorStop(1, '#7ac850'); g.fillStyle = gr;
  g.beginPath(); g.moveTo(16, 63); g.bezierCurveTo(-4, 44, 2, 12, 16, 1); g.bezierCurveTo(30, 12, 36, 44, 16, 63); g.fill();
  g.strokeStyle = 'rgba(200,240,150,.7)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(16, 62); g.lineTo(16, 4); g.stroke();
  g.lineWidth = .8; for (let y = 12; y < 58; y += 6) { g.beginPath(); g.moveTo(16, y + 4); g.lineTo(5, y); g.moveTo(16, y + 4); g.lineTo(27, y); g.stroke(); }
}, false);
TX.puff = mkTex(64, 64, g => {   // a soft ball of mist
  g.clearRect(0, 0, 64, 64);
  for (let k = 0; k < 9; k++) { const x = 18 + sr() * 28, y = 22 + sr() * 20, r = 12 + sr() * 10, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
}, false);
// a tuft of big leaves, all in one geometry so hundreds can be drawn at once
function fernGeo(n = 6, w = .55, h = 1.7, tilt = .7) {
  const pos = [], uv = [], ix = [];
  for (let k = 0; k < n; k++) {
    const pl = new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0).rotateX(-tilt - (k % 2) * .25).rotateY(k / n * TAU + (k % 2) * .4);
    const b = pos.length / 3, P = pl.attributes.position, U = pl.attributes.uv;
    for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); uv.push(U.getX(i), U.getY(i)); }
    for (const v of pl.index.array) ix.push(b + v);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
TX.web = mkTex(64, 64, g => {   // a spider web: spokes and a spiral, pale on clear
  g.clearRect(0, 0, 64, 64); g.strokeStyle = 'rgba(235,235,225,.85)'; g.lineWidth = 1;
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; g.beginPath(); g.moveTo(32, 32); g.lineTo(32 + Math.cos(a) * 46, 32 + Math.sin(a) * 46); g.stroke(); }
  g.beginPath(); for (let t = 0; t < 60; t += .05) { const r = 2 + t * .5, a = t * 1.1; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.stroke();
}, false);
[TX.marble, TX.floor, TX.dark, TX.roof, TX.plains, TX.wood, TX.lavaRock, TX.lavaGlow, TX.scales, TX.belly, TX.armor, TX.grass, TX.horn, TX.mosaic, TX.path, TX.turf, TX.rock].forEach(worldTex);

// --- crate textures ---
function woodBase(g) {
  g.fillStyle = '#c47c34'; g.fillRect(0, 0, 64, 64);
  for (let y = 9; y < 56; y += 12) { g.fillStyle = '#9a5a22'; g.fillRect(7, y, 50, 1); g.fillStyle = '#e09a54'; g.fillRect(7, y + 1, 50, 1); }
  for (let i = 0; i < 130; i++) { g.fillStyle = `rgba(90,40,10,${.12 + sr() * .22})`; g.fillRect(7 + sr() * 48 | 0, 7 + sr() * 50 | 0, 3 + sr() * 9 | 0, 1); }
  g.fillStyle = '#7a4214'; g.fillRect(0, 0, 64, 7); g.fillRect(0, 57, 64, 7); g.fillRect(0, 0, 7, 64); g.fillRect(57, 0, 7, 64);
  g.fillStyle = '#a8662a'; g.fillRect(1, 1, 62, 2); g.fillRect(1, 1, 2, 62);
  g.fillStyle = '#3e1e06'; g.fillRect(0, 63, 64, 1); g.fillRect(63, 0, 1, 64); g.fillRect(7, 7, 50, 1); g.fillRect(7, 7, 1, 50);
  g.fillStyle = '#2a1a10'; [[3, 3], [59, 3], [3, 59], [59, 59], [31, 3], [31, 59], [3, 31], [59, 31]].forEach(([x, y]) => g.fillRect(x, y, 2, 2));
}
function glyph(g, txt, fill, size = 34, y = 33) { g.font = `900 ${size}px Impact, 'Arial Black', sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = '#1a0800'; g.strokeText(txt, 32, y); g.fillStyle = fill; g.fillText(txt, 32, y); }
function drawApple(g, cx, cy, r) {
  g.fillStyle = '#4a0c00'; g.beginPath(); g.arc(cx, cy, r + 1, 0, TAU); g.fill();
  g.fillStyle = '#e2401a'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
  g.fillStyle = '#ff8a2a'; g.beginPath(); g.arc(cx - r * .25, cy - r * .25, r * .6, 0, TAU); g.fill();
  g.fillStyle = '#fff0a0'; g.fillRect(cx - r * .55, cy - r * .55, r * .35, r * .3);
  g.fillStyle = '#4a2a10'; g.fillRect(cx - .5, cy - r - 2, 1.5, 3);
  g.fillStyle = '#3ab02a'; g.beginPath(); g.ellipse(cx + r * .45, cy - r - .5, r * .4, r * .2, -.4, 0, TAU); g.fill();
}
// Gandalf the White: a mane of white hair, bushy brows and a long beard
function drawFace(g, cx, cy, r) {
  g.fillStyle = '#2a2a38'; g.beginPath(); g.arc(cx, cy, r + 1, 0, TAU); g.fill();
  g.fillStyle = '#f4f4fa'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
  g.fillStyle = '#f0c8a0'; g.beginPath(); g.ellipse(cx, cy - r * .08, r * .6, r * .58, 0, 0, TAU); g.fill();
  g.fillStyle = '#2a2a38'; g.beginPath(); g.moveTo(cx - r * .66, cy + r * .1); g.lineTo(cx + r * .66, cy + r * .1); g.lineTo(cx, cy + r * 1.3); g.fill();
  g.fillStyle = '#f4f4fa'; g.beginPath(); g.moveTo(cx - r * .58, cy + r * .12); g.lineTo(cx + r * .58, cy + r * .12); g.lineTo(cx, cy + r * 1.18); g.fill();
  g.fillStyle = '#d8d8e4'; g.fillRect(cx - r * .56, cy - r * .36, r * .46, r * .16); g.fillRect(cx + r * .1, cy - r * .36, r * .46, r * .16);
  g.fillStyle = '#1a2a5a'; g.fillRect(cx - r * .4, cy - r * .18, r * .2, r * .2); g.fillRect(cx + r * .2, cy - r * .18, r * .2, r * .2);
  g.fillStyle = '#d89a78'; g.fillRect(cx - r * .09, cy - r * .12, r * .18, r * .3);
}
function drawRocket(g, cx, cy, r) {
  g.save(); g.translate(cx, cy); g.rotate(-.8);
  g.fillStyle = '#1a0800'; g.fillRect(-r * .35 - 1, -r - 1, r * .7 + 2, r * 1.6 + 2);
  g.fillStyle = '#d8302a'; g.fillRect(-r * .35, -r * .7, r * .7, r * 1.3);
  g.fillStyle = '#ffe070'; g.fillRect(-r * .35, -r * .2, r * .7, r * .25);
  g.fillStyle = '#3a6ad8'; g.beginPath(); g.moveTo(-r * .35, -r * .7); g.lineTo(0, -r * 1.2); g.lineTo(r * .35, -r * .7); g.fill();
  g.fillStyle = '#ffd040'; g.fillRect(-r * .15, r * .6, r * .3, r * .4);
  g.restore();
}
function drawStar(g, cx, cy, r, col) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, rr = i % 2 ? r * .45 : r; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.fill(); }
function crateTex(icon) { return mkTex(64, 64, g => { woodBase(g); if (icon) icon(g); }, false); }
TX.cB = crateTex(null);
TX.cQ = crateTex(g => glyph(g, '?', '#ffd23a', 40));
TX.cBo = crateTex(g => { g.fillStyle = '#1a0800'; g.beginPath(); g.moveTo(32, 9); g.lineTo(52, 32); g.lineTo(40, 32); g.lineTo(40, 54); g.lineTo(24, 54); g.lineTo(24, 32); g.lineTo(12, 32); g.fill(); g.fillStyle = '#ffe24a'; g.beginPath(); g.moveTo(32, 14); g.lineTo(46, 30); g.lineTo(37, 30); g.lineTo(37, 51); g.lineTo(27, 51); g.lineTo(27, 30); g.lineTo(18, 30); g.fill(); });
TX.cC = crateTex(g => glyph(g, 'C', '#ffffff', 40));
TX.cL = crateTex(g => drawFace(g, 32, 33, 16));
TX.cP = crateTex(g => { g.fillStyle = 'rgba(160,220,255,.5)'; g.beginPath(); g.arc(32, 32, 20, 0, TAU); g.fill(); drawStar(g, 32, 32, 18, '#1a0800'); drawStar(g, 32, 32, 14, '#eaf8ff'); });
TX.cR = crateTex(g => drawRocket(g, 32, 34, 18));
TX.cSu = crateTex(g => { const gr = g.createRadialGradient(32, 30, 2, 32, 30, 22); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(.45, '#ffd060'); gr.addColorStop(1, 'rgba(255,160,40,0)'); g.fillStyle = gr; g.fillRect(8, 6, 48, 48); g.fillStyle = '#5a3a10'; g.beginPath(); g.arc(26, 28, 2.6, 0, TAU); g.arc(38, 28, 2.6, 0, TAU); g.fill(); g.beginPath(); g.ellipse(32, 37, 4, 2.4, 0, 0, TAU); g.fill(); });   // (the Summon crate: a spirit's face)
function tntTex(txt, top) { return mkTex(64, 64, g => { woodBase(g); g.fillStyle = '#d84a10'; g.fillRect(7, 7, 50, 50); if (top) glyph(g, txt, '#ffe24a', 40); else { g.fillStyle = '#1a0800'; g.fillRect(7, 22, 50, 22); glyph(g, txt, '#ff3a1a', 24); } }, false); }
TX.tntSide = tntTex('TNT', false); TX.tntTop = tntTex('', true);
TX.tnt3 = tntTex('3', true); TX.tnt2 = tntTex('2', true); TX.tnt1 = tntTex('1', true);
TX.nitro = mkTex(64, 64, g => { g.fillStyle = '#1e5a14'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#4ad02a'; g.fillRect(4, 4, 56, 56); g.fillStyle = '#2a8a1a'; g.fillRect(0, 0, 64, 4); g.fillRect(0, 60, 64, 4); g.fillRect(0, 0, 4, 64); g.fillRect(60, 0, 4, 64); glyph(g, 'NITRO', '#d8ff9a', 17); }, false);
TX.iron = mkTex(64, 64, g => { g.drawImage(TX.metal.image, 0, 0, 64, 64); }, false);
TX.ironBo = mkTex(64, 64, g => { g.drawImage(TX.metal.image, 0, 0, 64, 64); g.fillStyle = '#1a0800'; g.beginPath(); g.moveTo(32, 12); g.lineTo(48, 32); g.lineTo(16, 32); g.fill(); g.fillStyle = '#ffe24a'; g.beginPath(); g.moveTo(32, 16); g.lineTo(43, 30); g.lineTo(21, 30); g.fill(); }, false);

// HUD icons
function iconDraw(id, fn) { const c = document.getElementById(id), g = c.getContext('2d'); g.imageSmoothingEnabled = false; fn(g); return c; }
iconDraw('iApple', g => drawApple(g, 10, 11, 7));
iconDraw('iRocket', g => drawRocket(g, 10, 10, 8));
iconDraw('iCrate', g => g.drawImage(TX.cB.image, 1, 1, 18, 18));
iconDraw('iFace', g => drawFace(g, 10, 11, 7));
const APPLE_URL = document.getElementById('iApple').toDataURL();

