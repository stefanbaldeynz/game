'use strict';
// =====================================================================
//  ISENGARD: a Kingdom Hearts level, like Helm's Deep. From the plain at the foot of Orthanc, up the great stair to its doors,
//  and inside: a spiral stair winding up round a pillar in the middle of the tower, gothic and ceremonial, the White Hand on
//  its banners, candles all the way up, stopping on two landings to fight orcs, Uruk-hai, berserkers and wargs. At the top
//  of the stair an archway of light, and through it the top of the tower, between Orthanc's four horns: Saruman.
//  The stair winds over itself, so it's a walkway (DECK, as in Mirkwood) over the tower's floor.
// =====================================================================
function isenLayout() {
  const N = 201, C = 100, SC = 2, I = ISEN, hs = new Float32Array(N * N), g = new Array(N * N).fill('g'), TT = I.TURNS * TAU, RM = (I.IN0 + I.IN1) / 2;   // (SC: metres to a square of the ground)
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  // the stair's height as it climbs round inside: level on the two landings and for a little at the bottom
  const LAND = [[0, .04], [.38, .06], [.76, .06]], M = 2000, ys = new Float32Array(M + 1); let acc = 0;
  const flat = u => LAND.some(([c, w]) => (c === 0 ? u < w : Math.abs(u - c) < w / 2));
  for (let i = 0; i <= M; i++) { ys[i] = acc; if (!flat(i / M)) acc++; }
  const yAt = t => { const u = clamp(t / TT, 0, 1); return lerp(I.Y0, I.YIN, ys[Math.round(u * M)] / acc); };
  const ptAt = (t, r = RM) => { const a = I.A0 + t; return [Math.cos(a) * r, Math.sin(a) * r, yAt(t)]; };
  // the places the enemy comes: the plain at the foot of Orthanc, its doors, two landings inside, and the top
  const landing = (u, w, waves, title) => { const t = u * TT, y = ptAt(t)[2]; return { s: 0, x: 0, y, r: I.DISK, waves, title, t, ang: I.A0 + t, inside: true }; };   // (a round platform in the middle of the shaft, met by the stair)
  const plazas = [
    { s: -50, x: 0, y: 0, r: 11, waves: [['o', 'o', 'w'], ['u', 'o', 'o', 'w'], ['w', 'w', 'u']], title: 'THE RING OF ISENGARD' },
    { s: -19.5, x: 0, y: I.Y0, r: 6, waves: [['u', 'u', 'b'], ['o', 'o', 'o', 'u', 'w']], title: 'THE DOORS OF ORTHANC', ladders: [Math.PI - .9, Math.PI, Math.PI + .9], fromY: 0, rim: true },
    landing(.38, .14, [['w', 'w', 'o', 'o'], ['u', 'b', 'u', 'o'], ['w', 'w', 'w']], 'THE STAIR OF ORTHANC'),
    landing(.76, .14, [['b', 'u', 'u', 'w'], ['w', 'w', 'u', 'u', 'b'], ['L', 'u', 'u']], 'THE HALL OF THE WHITE HAND'),
    { s: 0, x: 0, y: I.TOP, r: 8.6, waves: [['S']], title: 'SARUMAN!', boss: true, last: true, ladders: [0, Math.PI / 2, Math.PI, Math.PI * 1.5], fromY: I.TOP - 8, breach: [0, 0] },
  ];
  // the land: the plain of Isengard, gently uneven, pits dug in it, the cliffs of the ring round it; inside Orthanc, its floor;
  // the great stair from the plain to its doors
  const pits = [[-20, -40], [25, -42], [42, -12], [40, 26], [8, 46], [-30, 38], [-48, 18], [-58, -26], [-90, 60], [80, 80], [110, -20], [60, -100], [-30, -110], [-120, -50], [-110, 100], [20, 130], [130, 50], [-70, -130]];
  const base = (s, x) => {
    const r = Math.hypot(s, x); let y = Math.sin(s * .08) * Math.cos(x * .07) * .5 + Math.sin(s * .21 + x * .17) * .25;
    for (const [ps, px] of pits) y -= 4 * (1 - ss(5, 9, Math.hypot(s - ps, x - px)));
    return y + 60 * ss(168, 190, r);
  };
  const wB = new Float32Array(N * N), yR = new Float32Array(N * N), dB = new Float32Array(N * N).fill(1e9), cell = (s, x) => [Math.round(C - s / SC), Math.round(C - x / SC)];
  const carve = (s, x, y, half, fall, kind) => {
    const [j0, i0] = cell(s, x), R_ = Math.ceil((half + fall) / SC) + 1;
    for (let j = j0 - R_; j <= j0 + R_; j++) for (let i = i0 - R_; i <= i0 + R_; i++) {
      if (i < 0 || j < 0 || i >= N || j >= N) continue; const d = Math.hypot((C - j) * SC - s, (C - i) * SC - x), e = clamp((d - half) / fall, 0, 1), w = 1 - e * e * (3 - 2 * e), k = j * N + i;
      if (w > wB[k] || (w === wB[k] && d < dB[k])) { wB[k] = w; yR[k] = y; dB[k] = d; }   // (the nearest point of the stair sets the height, so its slope comes out true)
      if (kind && d < half - .3) g[k] = kind;
    }
  };
  for (let s = -40; s <= -24; s += .5) carve(s, 0, lerp(0, I.Y0, ss(-40, -24, s)), 3.4, 1.5, 'p');   // the great stair to the doors
  carve(-19.5, 0, I.Y0, 6.4, 1.5, 's'); carve(-50, 0, 0, 11.5, 3, 's');
  for (let s = -14; s <= -9; s += .5) carve(s, 0, I.Y0, 3, 1.2, 's');   // (the threshold, from the landing in at the door)
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, s = (C - j) * SC, x = (C - i) * SC, r = Math.hypot(s, x); hs[k] = r < I.INW + 1.2 ? I.Y0 : lerp(base(s, x), yR[k], wB[k]); if (r < I.INW + 1.2) g[k] = 'o';
    // (where the stair is still low over the floor the floor rises under it, so there's no walking in beneath its first steps)
    if (r > I.IN0 - .4 && r < I.IN1 + .6) { const t0 = ((Math.atan2(x, s) - I.A0) % TAU + TAU) % TAU, ys0 = yAt(t0); if (ys0 < I.Y0 + 2.6) hs[k] = Math.max(I.Y0, ys0 - .3); } }
  // the walkway: the stair round the pillar (its turns over one another), and the top of the tower
  const D = newDeck(-12, -12, 25, 25);
  for (let j = 0; j < D.h; j++) for (let i = 0; i < D.w; i++) {
    const s = D.s0 + j, x = D.x0 + i, r = Math.hypot(s, x), a = Math.atan2(x, s), k = j * D.w + i;
    if (r >= I.IN0 - .2 && r <= I.IN1 + .4) for (let q = 0; q < 4; q++) { const t = ((a - I.A0) % TAU + TAU) % TAU + q * TAU; if (t <= TT + .03) deckPut(D, k, yAt(t)); }
    if (r < 10.3) deckPut(D, k, I.TOP);
    for (const p of plazas) if (p.inside && (r < I.DISK + .3 || (r < I.IN0 + .4 && Math.abs(angDiff(a, p.ang)) < .7))) deckPut(D, k, p.y);   // (the platform, and the bridge where the stair meets it)
  }
  // the path the way goes (for the test autopilot): [s, x, height, half its width]
  const path = []; for (let s = -62; s < -40; s += .5) path.push([s, 0, 0, 3]); for (let s = -40; s <= -24; s += .5) path.push([s, 0, lerp(0, I.Y0, ss(-40, -24, s)), 3]);
  for (let s = -24; s < -8; s += .5) path.push([s, 0, I.Y0, 3]);
  { const [s1, x1] = ptAt(0); for (let k = 0; k <= 10; k++) path.push([lerp(-8, s1, k / 10), lerp(0, x1, k / 10), I.Y0, 2]); }
  for (let t = 0; t <= TT; t += .04) { const [s, x, y] = ptAt(t); path.push([s, x, y, 2.4]); }
  for (let s = -7.5; s <= 0; s += .5) path.push([s, 0, I.TOP, 3]);
  for (const p of plazas) { let bi = 0, bd = 1e9; path.forEach((q, i) => { const d = Math.hypot(q[0] - p.s, q[1] - p.x) + Math.abs(q[2] - p.y) * 3; if (d < bd) { bd = d; bi = i; } }); p.pi = bi; }
  // the walls: the tower's own wall (open at the door) and the pillar in the middle; past the top of the stair, a wall
  // across it; the doors' landing's rim (open to the great stair and the door); the rim round the top
  const blocks = [], walls = [];
  for (let a = 0; a < TAU; a += .07) { if (Math.abs(angDiff(a, Math.PI)) < .27) { const s = Math.cos(a) * I.INW, x = Math.sin(a) * I.INW; blocks.push([s - .6, s + .6, x - .6, x + .6, I.TOP, 'wall', I.Y0 + 6.5]); continue; } const s = Math.cos(a) * I.INW, x = Math.sin(a) * I.INW; blocks.push([s - .6, s + .6, x - .6, x + .6, I.TOP, 'wall', -6]); }
  for (let s = -10; s < 10; s += 1) { const h = Math.sqrt(Math.max(0, 100 - Math.max(s * s, (s + 1) * (s + 1)))); if (h > .5) blocks.push([s, s + 1, -h, h, I.TOP, 'floor', I.TOP - 1]); }   // (the top of the tower: solid underfoot)
  { const ea = I.A0 + TT + .12; for (let r = I.IN0; r <= I.IN1 + .4; r += .5) { const s = Math.cos(ea) * r, x = Math.sin(ea) * r; blocks.push([s - .35, s + .35, x - .35, x + .35, I.YIN + 8, 'wall', I.YIN - 3]); } }
  const dp = plazas[1]; for (let a = 0; a < TAU; a += .5 / (dp.r + .45)) { const ns = Math.cos(a), nx = Math.sin(a), s = dp.s + ns * (dp.r + .45), x = dp.x + nx * (dp.r + .45); if (Math.abs(x) < 3.8 && (s < dp.s - 2 || s > dp.s + 2)) continue; walls.push([s, x, dp.y, ns, nx, 1.1]); }   // (open to the great stair and to the door)
  for (let a = 0; a < TAU; a += .045) { const s = Math.cos(a) * 10.1, x = Math.sin(a) * 10.1; walls.push([s, x, I.TOP, Math.cos(a), Math.sin(a), 1.1]); }
  // the stair's inner rail, over the shaft (open where it meets a platform, and low down by the floor); each platform's rim
  for (let t = 0; t <= TT; t += .1) { const a = I.A0 + t, y = yAt(t); if (y < I.Y0 + 1.2 || plazas.some(p => p.inside && Math.abs(angDiff(a, p.ang)) < .8)) continue; walls.push([Math.cos(a) * (I.IN0 - .25), Math.sin(a) * (I.IN0 - .25), y, -Math.cos(a), -Math.sin(a), 1.1]); }
  for (const p of plazas) if (p.inside) for (let a = 0; a < TAU; a += .09) { if (Math.abs(angDiff(a, p.ang)) < .8) continue; walls.push([Math.cos(a) * (I.DISK - .1), Math.sin(a) * (I.DISK - .1), p.y, Math.cos(a), Math.sin(a), 1.1, 'rim']); }
  for (const [s, x, y, , , hh, k] of walls) { const e = k === 'rim' ? .28 : .4; blocks.push([s - e, s + e, x - e, x + e, y + hh + .2, 'wall', k === 'rim' ? y - .2 : y - 2]); }
  for (const k of [0, 1, 2, 3]) { const a = Math.PI / 4 + k * Math.PI / 2, s = Math.cos(a) * 8.6, x = Math.sin(a) * 8.6; blocks.push([s - 1.2, s + 1.2, x - 1.2, x + 1.2, I.TOP + 14, 'wall', I.TOP - 1]); }   // (the four horns)
  const end = ptAt(TT, RM + .8);
  return { field: [-185, 185, -185, 185], start: [-64, 0], deck: D, terrain: { w: N, h: N, hs, cx: C, cy: C, sea: -999, g, sc: SC }, layout: { blocks, path, plazas, walls, pits, yAt, ptAt, TT, RM, exit: end } };
}
function isenContent(L) {
  const Y = L.layout, I = ISEN;

  for (let i = 30; i < Y.path.length - 20; i += 22) { const [s, x, y] = Y.path[i]; if (Y.plazas.some(p => Math.hypot(s - p.s, x - p.x) < p.r + 1 && Math.abs(y - p.y) < 3)) continue; addApple(s, x, y + .8); }
  Y.plazas.forEach((p, n) => { if (p.boss) return;
    const spots = [.9, 2.6, 4.3].map(a => [a, p.s + Math.cos(a + (p.ang || 0)) * (p.r - 1.6), p.x + Math.sin(a + (p.ang || 0)) * (p.r - 1.6)]);
    spots.forEach(([, s, x], k) => { if (!p.arc && Math.hypot(s, x) < 11) return; addCrate(k === 1 ? (n % 2 ? 'su' : 'q') : 'b', s, x, 0, p.y + .5); }); });   // (a Summon crate on every other)
}
// a White Hand: the palm and five fingers, white, on a field (on a canvas, w x h, centred at cx, cy, s its size)
function whiteHand(g, cx, cy, s, col = '#f2f2f4') {
  g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy + s * .18, s * .26, s * .3, 0, 0, TAU); g.fill();
  [[-.2, -.18, .3], [-.07, -.3, .38], [.07, -.32, .4], [.2, -.24, .34]].forEach(([dx, dy, l]) => { g.save(); g.translate(cx + dx * s, cy + dy * s * .4); g.rotate(dx * .5); g.beginPath(); g.ellipse(0, -l * s * .45, s * .065, l * s * .55, 0, 0, TAU); g.fill(); g.restore(); });
  g.save(); g.translate(cx - s * .3, cy + s * .2); g.rotate(-.9); g.beginPath(); g.ellipse(0, -s * .12, s * .07, s * .2, 0, 0, TAU); g.fill(); g.restore();
}
TX.whBanner = mkTex(64, 160, g => {
  g.fillStyle = '#0b0b0e'; g.fillRect(0, 0, 64, 160); g.fillStyle = '#2a2a30'; g.fillRect(0, 0, 64, 6); g.fillRect(0, 0, 4, 160); g.fillRect(60, 0, 4, 160);
  for (let x = 0; x < 64; x += 16) { g.fillStyle = '#0b0b0e'; g.beginPath(); g.moveTo(x, 150); g.lineTo(x + 8, 160); g.lineTo(x + 16, 150); g.lineTo(x + 16, 160); g.lineTo(x, 160); g.fill(); }
  g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 150, 64, 10); for (let x = 0; x < 64; x += 16) { g.fillStyle = '#0b0b0e'; g.beginPath(); g.moveTo(x, 150); g.lineTo(x + 16, 150); g.lineTo(x + 8, 159); g.fill(); }
  whiteHand(g, 32, 70, 46); g.fillStyle = '#c8c8d0'; g.fillRect(14, 112, 36, 2);
}, false);
TX.whFloor = mkTex(128, 128, g => {
  g.fillStyle = '#16161c'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#8a8a96'; g.lineWidth = 3; g.beginPath(); g.arc(64, 64, 58, 0, TAU); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.arc(64, 64, 52, 0, TAU); g.stroke();
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; g.beginPath(); g.moveTo(64 + Math.cos(a) * 52, 64 + Math.sin(a) * 52); g.lineTo(64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58); g.stroke(); }
  whiteHand(g, 64, 66, 70, '#e8e8ee');
}, false);
// Battle for Middle-earth's own White Hand banner (fx/, when it's there) on the banners, and its hand in the floors
function isenBanners(img) {
  const c = TX.whBanner.image; c.width = c.height = 128; const g = c.getContext('2d'); g.clearRect(0, 0, 128, 128); g.drawImage(img, 0, 0, 128, 128); TX.whBanner.needsUpdate = true;
  const f = TX.whFloor.image; f.width = f.height = 256; const h = f.getContext('2d'); h.scale(2, 2); h.fillStyle = '#121216'; h.fillRect(0, 0, 128, 128); h.strokeStyle = '#8a8a96'; h.lineWidth = 3; h.beginPath(); h.arc(64, 64, 58, 0, TAU); h.stroke(); h.lineWidth = 1.5; h.beginPath(); h.arc(64, 64, 52, 0, TAU); h.stroke();
  h.save(); h.beginPath(); h.arc(64, 64, 50, 0, TAU); h.clip(); h.globalCompositeOperation = 'lighter'; h.translate(64, 64); h.rotate(-Math.PI / 2); h.drawImage(img, 0, 0, img.width, img.height, -44, -44, 88, 88); h.restore(); TX.whFloor.magFilter = THREE.LinearFilter; TX.whFloor.needsUpdate = true;
}
function buildIsen(L, TH) {
  const Y = L.layout, T_ = L.terrain, I = ISEN, first = scene.children.length, at = (s, x) => terrainAt(s, x, true), sky = TH.env;
  const rotOf = (ns, nx) => Math.atan2(-nx, ns), W0 = tw(0, 0, 0);
  const obsid = surf(TX.hdRock, { sky, color: 0x24262e, rough: .28, metal: .2, bump: 2.2, env: 1.1 }), stone = surf(TX.hdStone, { sky, color: 0x5a5c66, rough: .5, bump: 3, env: .6, tri: 3.2 });
  const stepM = surf(TX.hdStone, { sky, color: 0x3a3c48, rough: .3, bump: 2.6, env: .9, tri: 2.4 }), flagM = surf(TX.hdFlag, { sky, color: 0x8a8e9a, rough: .4, bump: 3, env: .8 });
  const inner = surf(TX.hdStone, { sky, color: 0x4a4650, rough: .55, bump: 3.2, env: .4, tri: 2.6, side: THREE.BackSide }), gold = lam(0xc8a050, { emissive: 0x3a2808 });
  // the ground: ash and mud on the plain, scorched round the pits, rock in the cliffs of the ring
  const grd = surf(TX.hdMud, { sky, vc: true, rough: .9, bump: 2.2, env: .3 });
  groundMesh(T_, TX.hdMud, (k, sl, y) => k === 'p' || k === 's' ? [.55, .55, .58] : k === 'o' ? [.15, .15, .18] : y < -1.5 ? [.35, .2, .14] : sl > 1.2 ? [.55, .5, .48] : [.45, .4, .34], 9, () => grd);
  wideFloor(TX.hdMud, 0x2a2420, 120, -1.2, 600);
  // Orthanc: a shell of black stone, open at the door (three.js's cylinders start at +z: the door is at -z, an angle of pi)
  { const cyl = (r, y0, y1, gap, mat, side) => { const g_ = gap ? new THREE.CylinderGeometry(r, r, y1 - y0, 56, 1, true, Math.PI + gap, TAU - gap * 2) : new THREE.CylinderGeometry(r, r, y1 - y0, 56, 1, true); const m = new THREE.Mesh(g_, mat); tw(0, 0, (y0 + y1) / 2, m.position); m.userData.cast = true; scene.add(m); return m; };
    cyl(10.2, -2, I.Y0, 0, obsid); cyl(10.2, I.Y0, I.Y0 + 7, .25, obsid); cyl(10.2, I.Y0 + 7, I.TOP, 0, obsid);
    cyl(8.95, I.Y0, I.Y0 + 7, .28, inner); cyl(8.95, I.Y0 + 7, I.YIN + 8, 0, inner);
    // the doorway's sides, and a pointed gothic arch over it
    const fr = []; for (const sd of [-1, 1]) { const a = Math.PI + sd * .27, p = tw(Math.cos(a) * 9.6, Math.sin(a) * 9.6, I.Y0 + 3.5); fr.push([p.x, p.y, p.z, 1.4, 7, 1.6, rotOf(Math.cos(a), Math.sin(a))]); }
    stoneBox(fr, obsid);
    for (const sd of [-1, 1]) { const arc = new THREE.Mesh(GEO_BOX, obsid); tw(-10.25, sd * 1.15, I.Y0 + 7.9, arc.position); arc.scale.set(.8, 3.4, .7); arc.rotation.x = -sd * .55; scene.add(arc); }
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(10.3, 10.3, .6, 48), flagM); tw(0, 0, I.TOP - .3, lid.position); scene.add(lid);
    const ceil = new THREE.Mesh(new THREE.CircleGeometry(9, 48), lam(0x0e0e12, { side: THREE.DoubleSide })); ceil.rotation.x = Math.PI / 2; tw(0, 0, I.YIN + 8, ceil.position); scene.add(ceil);
    const piers = [], thorns = [];
    for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2, ns = Math.cos(a), nx = Math.sin(a);
      for (let y = 0; y < I.TOP; y += 6) { const w = 4.6 - y / I.TOP * 1.4, p = tw(ns * (10 + w * .4), nx * (10 + w * .4), y + 3); piers.push([p.x, p.y, p.z, w, 6.05, w * .8, rotOf(ns, nx)]); }
      for (let y = 4; y < I.TOP; y += 4.5) for (const sd of [-1, 1]) { const ta = a + sd * .2, p = tw(Math.cos(ta) * 10.5, Math.sin(ta) * 10.5, y); thorns.push(p); } }
    stoneBox(piers, obsid);
    for (const p of thorns) { const c = new THREE.Mesh(new THREE.ConeGeometry(.35, 2.2, 6), obsid); c.position.copy(p); c.lookAt(_a.set(W0.x, p.y + 40, W0.z).add(p.clone().sub(W0).setY(0).multiplyScalar(1.6))); c.rotateX(Math.PI / 2); scene.add(c); }
    for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2, ns = Math.cos(a), nx = Math.sin(a), pts = [[8.6, 0], [9.2, 4], [10.4, 8.5], [10.2, 12], [8.8, 15.5]].map(([r, h]) => tw(ns * r, nx * r, I.TOP + h));
      const curve = new THREE.CatmullRomCurve3(pts); for (let q = 0; q < 10; q++) { const p0 = curve.getPoint(q / 10), p1 = curve.getPoint((q + 1) / 10), r = lerp(1.3, .12, q / 10), seg = new THREE.Mesh(new THREE.CylinderGeometry(r * .85, r, p0.distanceTo(p1) * 1.05, 10), obsid); seg.position.copy(p0).add(p1).multiplyScalar(.5); seg.quaternion.setFromUnitVectors(UPV, p1.clone().sub(p0).normalize()); scene.add(seg); } }
    for (let k = 0; k < 14; k++) { const a = rand(.4, TAU - .4) + Math.PI, y = rand(14, I.TOP - 4), w = new THREE.Mesh(GEO_BOX, lam(0xffa050, { emissive: 0xc05010 })), p = tw(Math.cos(a) * 10.25, Math.sin(a) * 10.25, y); w.position.copy(p); w.scale.set(.5, 1.6, .5); scene.add(w); }   // (lit slits)
  }
  // the great stair from the plain to the doors
  { const st = []; for (let s = -40; s <= -24; s += .55) { const u = clamp((s + 40) / 16, 0, 1), y = I.Y0 * u * u * (3 - 2 * u), p = tw(s, 0, y - .46); st.push([p.x, p.y, p.z, 6.8, 1, .6, 0]); } stoneBox(st, stepM); }
  // inside: the floor with the White Hand inlaid, the pillar with ribs, and the stair round it
  { const fl = new THREE.Mesh(new THREE.CircleGeometry(9, 64), flagM); fl.rotation.x = -Math.PI / 2; tw(0, 0, I.Y0 + .05, fl.position); scene.add(fl);
    const em = new THREE.Mesh(new THREE.CircleGeometry(3.4, 40), new THREE.MeshLambertMaterial({ map: TX.whFloor, polygonOffset: true, polygonOffsetFactor: -2 })); em.rotation.x = -Math.PI / 2; tw(0, 0, I.Y0 + .09, em.position); scene.add(em);
    const ribs = []; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; for (const [r, w] of [[8.85, .5]]) { const p = tw(Math.cos(a) * r, Math.sin(a) * r, (I.Y0 + I.YIN + 8) / 2); ribs.push([p.x, p.y, p.z, w, I.YIN + 8 - I.Y0, w, rotOf(Math.cos(a), Math.sin(a))]); } }
    stoneBox(ribs, obsid);
    const st = [], trim = [];
    for (let t = 0; t <= Y.TT; t += .07) { const a = I.A0 + t, y = Y.yAt(t), p = tw(Math.cos(a) * Y.RM, Math.sin(a) * Y.RM, y - .4), r = rotOf(Math.cos(a), Math.sin(a)); st.push([p.x, p.y, p.z, .07 * 9 + .14, .8, I.IN1 - I.IN0 + .9, r]); const q = tw(Math.cos(a) * (I.IN0 - .05), Math.sin(a) * (I.IN0 - .05), y - .4); trim.push([q.x, q.y, q.z, .07 * I.IN0 + .1, .82, .25, r]); }
    stoneBox(st, stepM); instanced(GEO_BOX, gold, trim);
  }
  // candles everywhere: on the steps by the pillar and the wall, a few lighting the stair (by distance, not along the track)
  { const wax = [], wick = [], cand = (s, x, y, h, light) => { const p = tw(s, x, y); wax.push([p.x, p.y + h / 2, p.z, .07, h, .07, 0]); const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.fire, color: 0xffe0a0, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); f.position.set(p.x, p.y + h + .14, p.z); f.scale.set(.16, .3, 1); scene.add(f); torchSprites.push(f); wick.push(f); const gl = glowSprite(0xffb050, .9, .45); gl.position.copy(f.position); scene.add(gl); if (light) buildL.torches.push({ s, p: f.position.clone(), d3: true }); };
    let n = 0; for (let t = .1; t <= Y.TT; t += .2) { const a = I.A0 + t, y = Y.yAt(t); for (const r of [I.IN0 + .1, I.IN1 + .05]) cand(Math.cos(a) * r, Math.sin(a) * r, y, rand(.25, .55), n++ % 7 === 0); }
    for (let k = 0; k < 24; k++) { const a = Math.PI + .5 + k / 24 * (TAU - 1); cand(Math.cos(a) * 8.4, Math.sin(a) * 8.4, I.Y0, rand(.4, .9), k % 6 === 0); }   // (round the floor)
    instanced(new THREE.CylinderGeometry(1, 1, 1, 6), lam(0xf4eedc, { emissive: 0x2a2418 }), wax);
    // the landings: a ring of tall candles and a hanging candle-crown
    for (const p of Y.plazas) if (p.inside) { const dk = new THREE.Mesh(new THREE.CylinderGeometry(I.DISK, I.DISK - .4, 1, 48), stepM), br = new THREE.Mesh(GEO_BOX, stepM); place(br, Math.cos(p.ang) * (I.DISK + .35), Math.sin(p.ang) * (I.DISK + .35), p.y - .46, p.ang - Math.PI / 2); br.scale.set(4.2, 1, 1.4); scene.add(br); tw(0, 0, p.y - .46, dk.position); dk.receiveShadow = true; scene.add(dk); for (let k = 0; k < 14; k++) { const a = p.ang + .9 + k / 13 * (TAU - 1.8); cand(Math.cos(a) * (I.DISK - .5), Math.sin(a) * (I.DISK - .5), p.y, .9, k % 5 === 0); }
      const cr = tw(p.s, p.x, p.y + 6); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, f = glowSprite(0xffc070, .7, .8); f.position.set(cr.x + Math.cos(a) * 1.2, cr.y, cr.z + Math.sin(a) * 1.2); scene.add(f); } const ring = new THREE.Mesh(new THREE.TorusGeometry(1.2, .06, 6, 24), gold); ring.position.copy(cr); ring.rotation.x = Math.PI / 2; scene.add(ring);
      const em = new THREE.Mesh(new THREE.CircleGeometry(3.4, 40), new THREE.MeshLambertMaterial({ map: TX.whFloor, polygonOffset: true, polygonOffsetFactor: -2 })); em.rotation.x = -Math.PI / 2; tw(p.s, p.x, p.y + .07, em.position); scene.add(em); }
  }
  // White Hand banners on the wall the whole way up, between the ribs
  { const bm = new THREE.MeshLambertMaterial({ map: TX.whBanner, side: THREE.DoubleSide, transparent: true, alphaTest: .5 });
    for (let t = .5; t <= Y.TT; t += TAU / 6) { const a = I.A0 + t + TAU / 24, y = Y.yAt(Math.min(Y.TT, t)) + 4.6, b = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.8), bm); place(b, Math.cos(a) * 8.8, Math.sin(a) * 8.8, y, a - Math.PI / 2); scene.add(b); }
    for (const a of [Math.PI + .9, Math.PI - .9]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 3.3), bm); place(b, Math.cos(a) * 8.8, Math.sin(a) * 8.8, I.Y0 + 4, a - Math.PI / 2); scene.add(b); }
    for (const sd of [-1, 1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(3, 3.5), bm); place(b, -10.6, sd * 3.6, I.Y0 + 5, -Math.PI / 2); scene.add(b); }   // (and either side of the door outside)
  }
  // the archway of light at the top of the stair, through to the top of the tower
  { const ex = Y.exit, a = Math.atan2(ex[1], ex[0]), lt = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.4), new THREE.MeshBasicMaterial({ color: 0xfff6dc, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    const e2 = Y.ptAt(Y.TT + .14, Y.RM); place(lt, e2[0], e2[1], I.YIN + 2.2, a); scene.add(lt); TH.exitGlow = lt; const g2 = glowSprite(0xfff0c0, 7, .6); tw(e2[0], e2[1], I.YIN + 2.2, g2.position); g2.userData.keep = true; scene.add(g2); }
  // the doors' landing's rim and the rim round the top
  { const rail = []; for (const [s, x, y, ns, nx, hh] of Y.walls) { const p = tw(s, x, y + hh / 2); rail.push([p.x, p.y, p.z, .45, hh, .72, rotOf(ns, nx)]); } stoneBox(rail, stone); }
  { const fl = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.4, .9, 40), flagM); tw(-19.5, 0, I.Y0 - .41, fl.position); scene.add(fl); const th = tw(-11.3, 0, I.Y0 - .41), tb = new THREE.Mesh(GEO_BOX, stepM); tb.position.copy(th); tb.scale.set(4.4, .9, 4.6); scene.add(tb); }
  // the plain: Battle for Middle-earth's own pits, forges, diggings, furnaces and watchtowers when they're there; fire in the pits
  const PIECES = ['ibwargpit', 'iburukpit_a', 'ibfbforgb', 'ibfexcav', 'mbfurnace_a', 'ibfwtower', 'ibfitower'].filter(n => PROPS[n]);
  const spots = [[-36, -28], [30, -30], [52, 2], [32, 46], [-12, 58], [-44, 44], [-66, 8], [-70, -40], [12, -62], [60, -36], [64, 34], [-24, -62]];
  for (let k = 0; k < 44; k++) { const a = k * 2.399, r = 85 + (k * 37 % 80); spots.push([Math.cos(a) * r, Math.sin(a) * r]); }   // (and out across the whole ring)
  spots.forEach(([s, x], k) => { if (!PIECES.length) return; const n = PIECES[k % PIECES.length]; propOne(n, s, x, at(s, x) - .2, Math.atan2(-x, -s), /tower/.test(n) ? 6 : 13); const r = /tower/.test(n) ? 1.6 : 4; Y.blocks.push([s - r, s + r, x - r, x + r, at(s, x) + 6]); });
  if (PROPS.sarumanstatue01) propOne('sarumanstatue01', -56, 14, at(-56, 14), Math.PI / 2, 7, 'h');
  TH.plumes = spots.filter((_, k) => !/tower/.test(PIECES[k % PIECES.length] || '')).map(([s, x]) => [s, x, at(s, x) + 8]);
  for (const [s, x] of spots) { const g = glowSprite(0xff6a20, 12, .4); tw(s, x, at(s, x) + 3, g.position); g.userData.keep = true; scene.add(g); }   // (forge-glow under each)
  // Saruman's army mustering on the plain: ranks of dark helmets and pikes, a torch to every few (seen from the top of the tower)
  { const bodies = [], heads = [], pikes = [], torches = [];
    for (let i = 0, n = 0; i < 40000 && n < 6000; i++) {
      const s = rand(-165, 165), x = rand(-165, 165), r = Math.hypot(s, x), y = at(s, x);
      if (r > 162 || r < 17 || (L.ent && Math.abs(x) < 18 && s < -12) || Math.hypot(s + 50, x) < 15 || (Math.abs(x) < 7 && s < -8 && s > -46) || Y.pits.some(([ps, px]) => Math.hypot(s - ps, x - px) < 9) || spots.some(([ps, px]) => Math.hypot(s - ps, x - px) < 8)) continue;
      n++; const p = tw(s, x, y), h = Math.atan2(-x, -s) + rand(-.3, .3);
      bodies.push([p.x, p.y + .75, p.z, .55, 1.4, .36, h]); heads.push([p.x, p.y + 1.62, p.z, .19, .2, .19, h]);
      if (n % 2) pikes.push([p.x + rand(-.3, .3), p.y + 1.9, p.z + rand(-.3, .3), .035, 3.4, .035, 0]);
      if (n % 6 === 0) torches.push(tw(s, x, y + 2.3));
    }
    const armyM = lam(0x121216), helmM = lam(0x2a2a30, { emissive: 0x050508 });
    { const imB = instanced(GEO_BOX, armyM, bodies), imH = instanced(GEO.sph, helmM, heads), imP = instanced(GEO.cyl, armyM, pikes); imB.userData.noCast = imH.userData.noCast = imP.userData.noCast = true; armyModels(bodies, imB, imH, imP, L.ent ? b => { const q = toTrack(_g.set(b[0], b[1], b[2])); return Math.hypot(Math.max(0, Math.abs(q.x) - 18), q.s < -150 ? q.s + 150 : q.s > -20 ? q.s + 20 : 0); } : b => Math.hypot(b[0] - tw(0, 0, 0).x, b[2] - tw(0, 0, 0).z));   /* (on the March of the Ents: those nearest Treebeard's way) */ }
    for (const p of torches) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.fire, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); sp.position.copy(p); sp.scale.set(.7, 1.1, 1); scene.add(sp); torchSprites.push(sp); const gl = glowSprite(0xff7a2a, 3, .4); gl.position.copy(p); scene.add(gl); }
  }
  for (const [ps, px] of Y.pits) for (let k = 0; k < 3; k++) { const gl = glowSprite(0xff5a14, rand(6, 9), .55); tw(ps + rand(-2, 2), px + rand(-2, 2), at(ps, px) + 1, gl.position); gl.userData.keep = true; scene.add(gl); }
  TH.pits = Y.pits.map(([s, x]) => [s, x, at(s, x)]);
  if (PROPS.ibfwtower) for (let a = .3; a < TAU - .2; a += TAU / 20) { const s = Math.cos(a) * 166, x = Math.sin(a) * 166; propOne('ibfwtower', s, x, at(s, x) - 1, a + Math.PI / 2, 14, 'h'); }   // (watchtowers along the cliffs of the ring; BFME's wall tower has only a placeholder picture)
  if (PROPS.ibgate1) propOne('ibgate1', -170, 0, at(-170, 0) - .5, Math.PI / 2, 22);
  for (let i = 0; i < 16; i++) { const a = rand(-Math.PI, Math.PI), r = rand(200, 420), h = rand(90, 200), m = gradCone(rand(60, 110), h, 6, 0x8a7a70, 0x1a1614); tw(Math.cos(a) * r, Math.sin(a) * r, h / 2 - 20, m.position); scene.add(m); }   // (the mountains)
  bakeScenery(scene.children.slice(first));
}
// each frame at Isengard: fire and smoke from the pits; the archway of light at the top of the stair takes you to the top
function updateIsen(dt) {
  const H = THEMES.isen; if (!LV || LV.theme !== 'isen' || state === 'map' || state === 'title' || !H.pits) return;
  if (FIRE) FIRE.update(dt);
  for (const [s, x, y] of H.pits) { if (Math.random() < dt * 6) bfire(tw(s + rand(-3, 3), x + rand(-3, 3), y + .3), rand(1.4, 2.4), 2.2); if (Math.random() < dt * 2) smoke.spawn(...tw(s + rand(-2, 2), x + rand(-2, 2), y + 2).toArray(), rand(-.3, .3), rand(2, 3.5), rand(-.3, .3), rand(4, 6), 2, 7, [.12, .1, .1], [.25, .22, .22], -.2, .3); }
  if (H.exitGlow) H.exitGlow.material.opacity = .6 + Math.sin(T * 3) * .2;
  for (const [s, x, y] of H.plumes || []) { if (Math.random() < dt * 2.5) smoke.spawn(...tw(s + rand(-1.5, 1.5), x + rand(-1.5, 1.5), y).toArray(), rand(-.4, .4), rand(3, 5), rand(-.4, .4), rand(7, 10), 3, 12, [.08, .07, .07], [.22, .2, .2], -.15, .2); if (Math.random() < dt * 5) bfire(tw(s + rand(-1, 1), x + rand(-1, 1), y - 2), 1.6, 2); }   // (the forges and furnaces smoking)
  if (state === 'play' && KH.plaza && KH.plaza.boss && P.y < ISEN.TOP - 6) { P.s = -5; P.x = 0; P.y = ISEN.TOP + .5; P.vs = P.vx = P.vy = 0; KH.hp = Math.max(1, KH.hp - 10); KH.invT = 1.5; cam.snap = true; flashV = .6; }   // (thrown off the top: back up onto it)
  const Y = LV.layout, e = Y.ptAt(Y.TT, Y.RM);
  if (state === 'play' && !(KH.plaza && KH.plaza.boss) && Math.hypot(P.s - e[0], P.x - e[1]) < 2.6 && Math.abs(P.y - e[2]) < 2.5) {   // through the archway: out onto the top of Orthanc
    P.s = -7.4; P.x = 0; P.y = ISEN.TOP + .3; P.vs = P.vx = P.vy = 0; P.heading = 0; cam.yaw = 0; cam.snap = true; flashV = 1; S.whoosh(); banner('THE TOP OF ORTHANC', 1.6);
  }
}
// --- the March of the Ents: Gandalf rides on Treebeard's shoulder across the plain of Isengard to Orthanc. The Ent walks on by himself; Saruman's orcs, Uruk-hai and wargs come running
//     at him from ahead and the sides, and every one that reaches him hacks at his bark. Press U to take aim (W A S D move the sight, the view turns after it at the edge of the
//     screen) and K to loose; U again lowers the bow. Treebeard stamps on anything at his feet now and then. Keep him standing to the foot of the tower.
const ENT = { s: 0, x: 0, hp: 100, foes: [], m: null, spawnT: 0, sent: 0, total: 48, stompT: 3, goal: -26, hurtT: 0 };
function entLayout() { const L = isenLayout(); L.layout.plazas = []; L.start = [-150, 0]; L.startY = undefined; return L; }
function makeEnt() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); const bark = lam(0x5a4632), barkD = lam(0x3a2c20), moss = lam(0x4e6a2c), leaf = lam(0x3e5e26);
  part(new THREE.CylinderGeometry(1.05, 1.45, 5.6, 9), bark, body, 0, 6.3, 0); part(new THREE.CylinderGeometry(.85, 1.05, 2.2, 9), bark, body, 0, 10, .1);
  for (let k = 0; k < 10; k++) { const a = rand(0, TAU); part(GEO_BOX, barkD, body, Math.cos(a) * 1.15, rand(4, 9), Math.sin(a) * 1.15, .12, rand(1.2, 2.6), .12).rotation.y = -a; }   // (ridges of bark)
  const head = new THREE.Group(); head.position.set(0, 11.6, .35); body.add(head); part(GEO.sph, bark, head, 0, 0, 0, .85, 1.15, .8);
  for (const sx of [-1, 1]) part(GEO.sph, bas(0xffc040), head, sx * .3, .2, .7, .1, .07, .05);
  for (let k = 0; k < 9; k++) part(GEO.cone, moss, head, rand(-.5, .5), -1.1, .45 + rand(-.1, .2), .14, rand(1, 1.8), .14).rotation.x = Math.PI;   // (his beard of moss)
  for (let k = 0; k < 14; k++) part(GEO.ico, leaf, head, rand(-1, 1), rand(.8, 1.9), rand(-.9, .6), rand(.4, .8));   // (leaves for hair)
  const legs = [-1, 1].map(sx => { const g = new THREE.Group(); g.position.set(sx * .7, 3.6, 0); body.add(g); part(GEO.cylT, bark, g, 0, 0, 0, .55, 3.6, .55); for (let k = 0; k < 4; k++) part(GEO.cone, barkD, g, Math.cos(k * 1.6) * .5, -3.4, Math.sin(k * 1.6) * .5 + .3, .2, .9, .2).rotation.set(Math.PI / 2 + .9, k * 1.6, 0); return g; });
  const arm = sx => { const g = new THREE.Group(); g.position.set(sx * 1.3, 9.6, 0); body.add(g); part(GEO.cylT, bark, g, 0, 0, 0, .38, 4.8, .38); for (let k = 0; k < 4; k++) part(GEO.cylT, barkD, g, (k - 1.5) * .14, -4.8, .1, .07, 1.1, .07).rotation.z = (k - 1.5) * .25; for (let k = 0; k < 3; k++) part(GEO.ico, leaf, g, rand(-.4, .4), -rand(.5, 3), rand(-.3, .3), rand(.3, .5)); return g; };
  const armR = arm(1), armL = arm(-1);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(2.6, 16), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .4, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; scene.add(shadow); scene.add(root);
  const M = { root, body, head, legs, armR, armL, shadow }; addSkin(M, 'ent', body, root); return M;
}
function setupEnt() {
  for (const f of ENT.foes) { scene.remove(f.m.root); scene.remove(f.m.shadow); } ENT.foes = [];
  if (!LV || !LV.ent) { if (ENT.m) ENT.m.root.visible = ENT.m.shadow.visible = false; return; }
  if (!ENT.m) ENT.m = makeEnt(); ENT.m.root.visible = ENT.m.shadow.visible = true;
  Object.assign(ENT, { s: gs.cp.s, x: 0, hp: 100, spawnT: 3, sent: Math.min(ENT.sent, ENT.cpSent || 0), stompT: 3, won: false, said: false, hurtT: 0, ph: 0 }); ENT.down = false; if (gs.cp.s <= LV.start[0] + 1) { ENT.sent = ENT.cpSent = 0; ENT.cp1 = ENT.cp2 = false; }
  BOW.aim = false; BOW.hintAt = T + 2.5;
}
function entFoeHit(f, dmg) { if (f.dead) return; f.hp -= dmg; sparks(tw(f.s, f.x, f.y + 1), 10, 4, [1, .9, .7], [.7, .3, .1]); if (f.hp <= 0) { f.dead = true; f.t = 0; gs.kills++; S.orcHit && S.orcHit(); const p = tw(f.s, f.x, f.y + 1); collectApple(p, 0); } }
function entSpawn() {
  const late = ENT.sent > ENT.total * .5, kind = Math.random() < (late ? .4 : .2) ? 'w' : Math.random() < .3 ? 'u' : 'o', a = rand(-1.25, 1.25), r = rand(46, 60);
  const s = ENT.s + Math.cos(a) * r, x = ENT.x + Math.sin(a) * r * 1.2, m = makeUruk(kind === 'u' ? 'u' : kind); m.root.visible = m.shadow.visible = true;
  ENT.foes.push({ m, kind, s, x, y: terrainAt(s, x, true), h: 0, hp: kind === 'w' ? 12 : kind === 'u' ? 14 : 8, sp: kind === 'w' ? 8.4 : kind === 'u' ? 4.6 : 5.6, cd: rand(.3, 1), aimY: kind === 'w' ? .9 : 1.2, hitR: 1.5, hitFn: entFoeHit, dead: false, t: 0 }); ENT.sent++;
}
function updateEnt(dt) {
  if (!LV || !LV.ent || !ENT.m || state === 'map' || state === 'title') return; const M = ENT.m, play = state === 'play';
  const alive = ENT.foes.filter(f => !f.dead); LV.entLeft = ENT.total - ENT.sent + alive.length;
  if (play) {
    // he walks on toward the tower, a little slower with foes hacking at him
    const busy = alive.filter(f => Math.hypot(f.s - ENT.s, f.x - ENT.x) < 3).length; if (ENT.s < ENT.goal) { ENT.s = Math.min(ENT.goal, ENT.s + (busy ? 1.5 : 2.5) * dt); ENT.ph += dt * (busy ? 1.6 : 2.6); }
    if (ENT.s > -110 && !ENT.cp1) { ENT.cp1 = true; gs.cp = { s: ENT.s, x: 0, y: 0, t: gs.time, deaths: 0 }; ENT.cpSent = ENT.sent; S.check(); banner('CHECKPOINT', 1); }
    if (ENT.s > -65 && !ENT.cp2) { ENT.cp2 = true; gs.cp = { s: ENT.s, x: 0, y: 0, t: gs.time, deaths: 0 }; ENT.cpSent = ENT.sent; S.check(); banner('CHECKPOINT', 1); }
    ENT.spawnT -= dt; if (ENT.sent < ENT.total && ENT.spawnT <= 0 && alive.length < 12) { const n = 1 + (Math.random() * (ENT.sent > 20 ? 4 : 3) | 0); for (let k = 0; k < n && ENT.sent < ENT.total; k++) entSpawn(); ENT.spawnT = rand(1.6, 3); if (!ENT.said) { ENT.said = true; banner('ORCS OF ISENGARD! U: TAKE AIM · K: LOOSE', 2.6); } }
    // a stamp of his great feet on anything about them
    ENT.stompT -= dt; if (ENT.stompT <= 0) { ENT.stompT = rand(2.6, 3.6); const near = alive.filter(f => Math.hypot(f.s - ENT.s, f.x - ENT.x) < 4.2); if (near.length) { for (const f of near) entFoeHit(f, 99); dustAt(ENT.s, ENT.x, terrainAt(ENT.s, ENT.x, true), 18); S.smash(); cam.shake = Math.max(cam.shake, .5); skinClip(M, 'attack_a', .9); } }
    if (ENT.hp <= 0 && !ENT.down) { ENT.down = true; banner('TREEBEARD IS BROUGHT DOWN!', 2); KH.hp = 0; die('hit'); }
    if (ENT.s >= ENT.goal - .2 && ENT.sent >= ENT.total && !alive.length && !ENT.won) { ENT.won = true; banner('ISENGARD IS TAKEN!', 2.4); roamWin(LV.winTitle || 'ISENGARD IS TAKEN!'); }
  }
  // the orcs: run at him, hack at his legs; the fallen sink away
  for (const f of ENT.foes) {
    const m = f.m;
    if (f.dead) { f.t += dt; m.body.rotation.x = -Math.min(1.4, f.t * 4); m.body.position.y = -Math.max(0, f.t - .5) * .8; if (f.t > 1.4) { scene.remove(m.root); scene.remove(m.shadow); f.gone = true; } continue; }
    const ds = ENT.s - f.s, dx = ENT.x - f.x, d = Math.hypot(ds, dx) || .01; f.h = Math.atan2(dx, ds);
    if (d > 2.6) { if (play) { f.s += ds / d * f.sp * dt; f.x += dx / d * f.sp * dt; } skinPlay(m, 'walk'); f.ph = (f.ph || 0) + dt * 12; m.legs.forEach((l, i) => l.rotation.x = Math.sin(f.ph + i * Math.PI) * .7); }
    else { f.cd -= dt; skinPlay(m, 'attack'); m.armR.rotation.x = Math.sin(T * 9) * 1.4 - 1; if (play && f.cd <= 0) { f.cd = rand(1.1, 1.5); if (!cheats.god) ENT.hp -= f.kind === 'w' ? 1.5 : 1; ENT.hurtT = .25; S.orcGrunt(); sparks(tw(f.s + ds / d * .8, f.x + dx / d * .8, f.y + 1.2), 8, 4, [.8, .6, .4], [.4, .3, .2]); } }
    f.y = terrainAt(f.s, f.x, true); place(m.root, f.s, f.x, f.y, f.h); tw(f.s, f.x, f.y + .03, m.shadow.position);
  }
  ENT.foes = ENT.foes.filter(f => !f.gone);
  // Treebeard himself, and Gandalf up on his shoulder
  const gy = terrainAt(ENT.s, ENT.x, true); place(M.root, ENT.s, ENT.x, gy, 0); tw(ENT.s, ENT.x, gy + .05, M.shadow.position); ENT.hurtT -= dt;
  M.legs.forEach((l, i) => l.rotation.x = Math.sin(ENT.ph + i * Math.PI) * .35); M.armR.rotation.x = Math.sin(ENT.ph + Math.PI) * .25; M.armL.rotation.x = Math.sin(ENT.ph) * .25; M.body.rotation.z = Math.sin(ENT.ph) * .03;
  skinPlay(M, ENT.s < ENT.goal && play ? 'walk' : 'idle');
  if (play) { P.s = ENT.s - .3; P.x = ENT.x - 1.7; P.y = gy + 10.2; P.vs = P.vx = P.vy = 0; P.ground = true; }
}
THEMES.isen = natTheme({
  wallTex: TX.hdStone, floorTex: TX.hdFlag, tint: [.7, .7, .74], door: 0x3a3a44,
  env: { sky: [0x1a1418, 0x3a2a26, 0x8a5a3e, 0xd08a4a], fog: [45, 280], fogC: 0x3a2c26, amb: [0x6a5a50, .7], hemi: [0xb0a090, 0x2a1a12, .6], sun: [0xffc090, .7], east: [0xff7a30, .35], cloud: 0x5a4a42, embers: true, bloom: .9, sunDir: [-60, 70, 40] },
  orc: MT_ORC,
  scenery(L) { buildIsen(L, this); },
});

