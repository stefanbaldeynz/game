'use strict';
// =====================================================================
//  HELM'S DEEP: a Kingdom Hearts level. Down the great ramp from the Hornburg's broken gate in a storm at night, landing
//  by landing: on each, wave after wave of orcs, Uruk-hai and berserkers come up the
//  ladders over the parapet. Below, Saruman's army fills the Deeping Coomb with torches. At the bottom the Deeping Wall
//  is breached, and out of the fire in the breach comes a Balrog: a boss fight the way Kingdom Hearts II does them.
// =====================================================================
function helmsLayout() {
  const N = 201, C = 100, hs = new Float32Array(N * N), g = new Array(N * N).fill('g');
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  // the way down, as points [s, x, height, half its width]: from the Great Hall's court at the top of the Hornburg, down a
  // stair to a bastion on the wall-walk, down again to the court inside the gate, out through the gate, and down the
  // causeway, curving away to the floor of the coomb in front of the Deeping Wall
  const WAY = [[-84, 16, 32, 5], [-74, 22, 32, 3], [-68, 30, 28.5, 2.6], [-62, 38, 25, 3], [-55, 40, 25, 2.6], [-50, 36, 21.5, 2.6], [-46, 30, 18, 3.5], [-44, 24, 18, 4],
    [-36, 24, 18, 4.5], [-26, 25, 16, 4.5], [-12, 25, 12.5, 4.5], [2, 20, 9, 4.5], [12, 8, 6, 4.5], [10, -10, 3, 4.5], [2, -24, 1, 4.5], [-4, -34, .3, 4.5]];
  const P_ = (i, k) => WAY[clamp(i, 0, WAY.length - 1)][k];
  const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  const path = [], nodeAt = [];
  for (let i = 0; i < WAY.length - 1; i++) {
    nodeAt[i] = path.length; const n = Math.max(4, Math.ceil(Math.hypot(WAY[i + 1][0] - WAY[i][0], WAY[i + 1][1] - WAY[i][1]) / .25));
    for (let k = 0; k < n; k++) { const t = k / n; path.push([cr(P_(i - 1, 0), P_(i, 0), P_(i + 1, 0), P_(i + 2, 0), t), cr(P_(i - 1, 1), P_(i, 1), P_(i + 1, 1), P_(i + 2, 1), t), lerp(WAY[i][2], WAY[i + 1][2], t), lerp(WAY[i][3], WAY[i + 1][3], t)]); }
  }
  nodeAt[WAY.length - 1] = path.length; path.push(WAY[WAY.length - 1].slice());
  // the places the enemy comes: the Great Hall's court, the bastion on the wall, the court inside the gate, two landings
  // on the causeway; and the arena below, in front of the culvert in the Deeping Wall
  const dirAt = i => { const a = path[Math.max(0, i - 6)], b = path[Math.min(path.length - 1, i + 6)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  const at = (w, r, waves, title, ladders) => { const i = nodeAt[w], [s, x, y] = path[i], a = dirAt(i); return { s, x, y, r, waves, title, pi: i, ladders: ladders === 'side' ? [a + 1.2, a + 1.95, a - 1.2, a - 1.95] : ladders, fromY: y - 6 }; };
  const plazas = [
    { ...at(0, 10, [['o', 'o', 'o'], ['u', 'o', 'o', 'o']], 'THEY\'RE INSIDE THE HORNBURG!'), wallH: 4.5 },
    { ...at(3, 6.5, [['o', 'o', 'u'], ['b', 'o', 'o', 'u']], 'THEY\'RE ON THE WALLS!', [1.25, 1.95, .6]), wallH: 1.1 },
    { ...at(7, 8.5, [['u', 'u', 'o', 'o'], ['b', 'u', 'o', 'o', 'o'], ['u', 'u', 'b']], 'THE GATE IS BROKEN!', [-.8, -1.6, -2.4]), wallH: 3.2 },
    { ...at(10, 7.5, [['u', 'u', 'b', 'o', 'o'], ['o', 'o', 'o', 'o', 'b', 'u']], 'HOLD THE CAUSEWAY!', 'side'), wallH: 1.1 },
    { ...at(12, 7.5, [['b', 'b', 'u', 'u'], ['u', 'u', 'u', 'o', 'o', 'b'], ['b', 'b', 'b', 'u', 'u']], 'BERSERKERS!', 'side'), wallH: 1.1 },
  ];
  plazas[0].ladders = null; plazas[0].fromY = undefined;   // (into the Great Hall's court they come over the walls)
  const arena = { s: -14, x: -46, y: .3, r: 16, waves: [['B']], title: 'THE CULVERT! SOMETHING IS COMING THROUGH!', boss: true, last: true, breach: [-44, -46], pi: path.length - 1 };
  plazas.push(arena);
  // the way is level across each place
  for (const q of path) for (const p of plazas) if (!p.boss && Math.hypot(q[0] - p.s, q[1] - p.x) < p.r) q[2] = p.y;
  // the ground: the coomb gently rolling, the walls of the gorge round it, and the rock the Hornburg stands on
  const base = (s, x) => {
    let y = Math.sin(s * .09) * Math.cos(x * .07) * .5 + Math.sin(s * .23 + x * .17) * .25;
    y += 46 * Math.max(ss(66, 92, x), ss(-92, -100, x)) + 40 * Math.max(ss(86, 100, s), ss(-90, -100, s));
    const horn = ss(-28, -36, s) * ss(-16, -10, x) * ss(58, 50, x);
    return Math.max(y, horn * (15 + Math.sin(s * .2 + x * .13) * 1.5));
  };
  const wB = new Float32Array(N * N), yR = new Float32Array(N * N), dB = new Float32Array(N * N).fill(1e9), cell = (s, x) => [Math.round(C - s), Math.round(C - x)];
  const carve = (s, x, y, half, fall, kind, prio) => {   // (prio: a place, level all over, wins over the way running into it)
    const [j0, i0] = cell(s, x), R_ = Math.ceil(half + fall);
    for (let j = j0 - R_; j <= j0 + R_; j++) for (let i = i0 - R_; i <= i0 + R_; i++) {
      if (i < 0 || j < 0 || i >= N || j >= N) continue; const d = Math.hypot(C - j - s, C - i - x), e = clamp((d - half) / fall, 0, 1), w = 1 - e * e * (3 - 2 * e), k = j * N + i;
      if (w > wB[k] || (w === wB[k] && (prio ? 0 : d) < dB[k])) { wB[k] = w; yR[k] = y; dB[k] = prio ? 0 : d; }   // (the nearest point of the way sets the height, so its slope comes out true)
      if (kind && d < half - .3) g[k] = kind;
    }
  };
  for (let i = 0; i < path.length; i += 2) { const [s, x, y, h] = path[i]; carve(s, x, y, h + .4, 1.4, 'p'); }
  for (const p of plazas) carve(p.s, p.x, p.y, p.r + (p.boss ? 2 : .4), p.boss ? 6 : 1.4, p.boss ? 'a' : 's', true);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, s = C - j, x = C - i; hs[k] = lerp(base(s, x), yR[k], wB[k]); if (g[k] === 'g' && s < -34 && x > -12 && x < 52 && hs[k] > 8) g[k] = 'h'; }
  // the walls: along both sides of the way, and round each place (open where the way runs through); [s, x, the walk's
  // height there, outward s, outward x, how high it stands above the walk]
  const blocks = [], walls = [], inPlaza = (s, x, pad) => plazas.some(p => Math.hypot(s - p.s, x - p.x) < p.r + pad);
  const nearWay = (s, x, pad) => { for (let i = 0; i < path.length; i += 4) if (Math.hypot(s - path[i][0], x - path[i][1]) < path[i][3] + pad) return true; return false; };
  for (let i = 4; i < path.length; i += 2) {
    const [s, x, y, h] = path[i], a = dirAt(i);
    for (const side of [-1, 1]) {
      const ns = -Math.sin(a) * side, nx = Math.cos(a) * side, ps = s + ns * (h + .45), px = x + nx * (h + .45);
      if (inPlaza(ps, px, .4) || Math.hypot(ps - arena.s, px - arena.x) < arena.r + 3) continue;
      walls.push([ps, px, y, ns, nx, 1.1]);
    }
  }
  for (const p of plazas) { if (p.boss) continue; for (let a = 0; a < TAU; a += .5 / (p.r + .45)) { const ns = Math.cos(a), nx = Math.sin(a), ps = p.s + ns * (p.r + .45), px = p.x + nx * (p.r + .45); if (nearWay(ps, px, .7)) continue; walls.push([ps, px, p.y, ns, nx, p.wallH]); } }
  for (const [s, x, y, , , hh] of walls) blocks.push([s - .45, s + .45, x - .45, x + .45, y + Math.max(2.4, hh + 1), 'wall', -40]);
  // the arena's edge, open to the causeway
  const end = path[path.length - 1], ea = Math.atan2(end[1] - arena.x, end[0] - arena.s);
  for (let a = 0; a < TAU; a += .05) { if (Math.abs(angDiff(a, ea)) < .32) continue; const s = arena.s + Math.cos(a) * (arena.r + 2), x = arena.x + Math.sin(a) * (arena.r + 2); blocks.push([s - .6, s + .6, x - .6, x + .6, 8, 'wall', -40]); }
  return { field: [-98, 98, -98, 98], start: [-79, 16], terrain: { w: N, h: N, hs, cx: C, cy: C, sea: -999, g }, layout: { blocks, path, nodeAt, plazas, walls, arena, entryA: ea, base, deepS: -44 } };
}
function helmsContent(L) {
  const Y = L.layout;

  for (let i = 30; i < Y.path.length - 20; i += 18) { const [s, x, y] = Y.path[i]; if (Y.plazas.some(p => Math.hypot(s - p.s, x - p.x) < p.r + 1)) continue; addApple(s, x, y + .8); }
  for (const p of Y.plazas) { if (p.boss) continue; for (const [a, k] of [[.7, 'b'], [2.4, Y.plazas.indexOf(p) % 2 ? 'su' : 'q'], [4.4, 'b']]) { const s = p.s + Math.cos(a) * (p.r - 1.6), x = p.x + Math.sin(a) * (p.r - 1.6); if (Y.path.some(q => Math.hypot(q[0] - s, q[1] - x) < q[3] + .6 && Math.abs(q[2] - p.y) > .5)) continue; addCrate(k, s, x, 0, p.y + 4); } }   // (a Summon crate on every other landing)
}
// a wall of any length and height as one box, laid with stone by where it stands in the world (so it tiles evenly)
function stoneBox(list, mat) { const im = instanced(GEO_BOX, mat, list); im.userData.noCast = false; return im; }
// --- Hobbiton, a Kingdom Hearts level like Helm's Deep: its own rolling ground, the lane from the south road over the
//     Water by the stone bridge, past the mill and a spur to the Green Dragon, through the Party Field and up to Bag End in the Hill.
//     Hobbit holes are dug into knolls along the way (Battle for Middle-earth's, or built ones: a mound, a round door).
//     Black Riders and orcs come at Gandalf on the road, at the bridge and on the Party Field; Khamûl waits at Bag End.
function shireRiv(x) { return -12 + Math.sin(x * .05) * 3.5; }   // (the Water's middle, at each x)
// how high a hobbit house's roof is over its plot, u along its front and v out of it (the front is v = 0): eaves that roll up over the door, a green back falling to the ground
function burrowH(h, u, v) {
  const a = Math.abs(u) / (h.W / 2 + 2), t = (.75 - v) / 10; if (a >= 1 || t < 0 || t >= 1) return 0;
  const e = 3.15 * (1 - Math.pow(a, 2.8)) + .7 * Math.exp(-Math.pow((u - h.door) / 1.7, 2)) + .18 * Math.sin(u * 1.1 + h.i);
  return Math.max(0, e * Math.min(1, (1 - a) * 4) * (1 + .95 * t) * (1 - Math.pow(t, 2.3)));
}
function shireLayout() {
  const N = 161, C = 80, hs = new Float32Array(N * N), g = new Array(N * N).fill('g');
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const dome = (s, x, cs, cx, r, h) => { const d = Math.hypot(s - cs, x - cx) / r; return d >= 1 ? 0 : h * (1 - d * d) * (1 - d * d); };
  const spline = W => { const P_ = (i, k) => W[clamp(i, 0, W.length - 1)][k], cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), out = [];
    for (let i = 0; i < W.length - 1; i++) { const n = Math.ceil(Math.hypot(W[i + 1][0] - W[i][0], W[i + 1][1] - W[i][1]) / .5); for (let k = 0; k < n; k++) { const t = k / n; out.push([cr(P_(i - 1, 0), P_(i, 0), P_(i + 1, 0), P_(i + 2, 0), t), cr(P_(i - 1, 1), P_(i, 1), P_(i + 1, 1), P_(i + 2, 1), t), 0, lerp(W[i][2], W[i + 1][2], t)]); } }
    const e = W[W.length - 1]; out.push([e[0], e[1], 0, e[2]]); return out; };
  // the lane, winding: points [s, x, half its width]. It runs dead straight over the bridge, touches the Party Field and climbs to Bag End; a spur goes off to the Green Dragon
  const path = spline([[-68, 0, 2.6], [-56, -2, 2.6], [-44, 3, 2.4], [-32, 2, 2.4], [-25, 0, 2.2], [-21, 0, 2.2], [-12, 0, 2.2], [-3, 0, 2.2], [1, 0, 2.2], [7, -5, 2.4], [11, -14, 2.4], [14, -24, 2.6], [20, -28, 2.6], [28, -19, 2.4], [32, -8, 2.4], [34.5, -3, 2.6], [37, 0, 2.8]]);
  const spur = spline([[-2, 0, 1.8], [1, 5, 1.8], [4, 12, 1.8], [6, 20, 1.8], [8.5, 27, 2]]);
  // Bagshot Row and the other lanes of the village, off the main one: west and east of the first bend, and on past the Green Dragon
  const lanes = [spline([[-44, 3, 1.7], [-41, -9, 1.7], [-37, -21, 1.7], [-37, -35, 1.7], [-42, -50, 1.7]]), spline([[-44, 3, 1.7], [-41, 14, 1.7], [-38, 26, 1.7], [-40, 39, 1.7], [-46, 52, 1.7]]), spline([[8.5, 27, 1.7], [4, 38, 1.7], [7, 48, 1.7], [16, 56, 1.7], [28, 58, 1.7]])];
  const PARTY = [14, -36], INN = [15, 28];
  const plazas = [
    { s: -54, x: 0, r: 9, waves: [['o', 'o', 'o'], ['n', 'o', 'o', 'o']], title: 'BLACK RIDERS ON THE ROAD!' },
    { s: -29, x: 2, r: 8, waves: [['w', 'o', 'o'], ['n', 'w', 'w', 'o']], title: 'THE BRIDGE OF THE WATER!' },
    { s: PARTY[0], x: PARTY[1], r: 12, waves: [['o', 'o', 'u', 'o'], ['n', 'n', 'o', 'o'], ['u', 'n', 'n', 'o', 'o']], title: 'THE PARTY FIELD!' },
    { s: 36, x: 0, r: 11, waves: [['K']], title: 'BAG END', boss: true, last: true, breach: [44, 0], bossHp: 620, noAdds: true },
  ];
  // the hobbit houses: each a long green mound of its own with a thatched front (see burrow), on its own level plot, facing the lane or the square it stands by, none in another's way.
  // h.s, h.x: the middle of its front; h.cs, h.cx: the middle of its mound; h.W how wide; h.door how far along its front the door is
  const homes = [], roads = [...path, ...spur, ...lanes.flat()];
  { const FR = 7.8, tryAt = (cs, cx, ts, tx) => { if (homes.length >= 22 || Math.abs(cs) > 67 || Math.abs(cx) > 66 || (cs > 40 && Math.abs(cx) < 22) || Math.abs(cs - shireRiv(cx)) < 14 + (cx > 10 && cx < 48 ? 8 : 0) || Math.hypot(cs - INN[0] - 3, cx - INN[1] - 2) < 20 || Math.hypot(cs - PARTY[0], cx - PARTY[1]) < 27.5 || Math.hypot(cs - shireRiv(-26) - 7.5, cx + 26) < 15 || Math.hypot(cs + 24, cx + 58) < 9) return;
    if (plazas.some(p => Math.hypot(cs - p.s, cx - p.x) < p.r + FR) || roads.some(q => Math.hypot(cs - q[0], cx - q[1]) < q[3] + FR + .4) || homes.some(h => Math.hypot(h.cs - cs, h.cx - cx) < 17)) return;
    const f = Math.atan2(tx - cx, ts - cs), i = homes.length; homes.push({ cs, cx, s: cs + Math.cos(f) * 3.7, x: cx + Math.sin(f) * 3.7, f, to: [ts, tx], W: [9.6, 11, 10.2][i % 3], door: [0, -1.7, 1.5, .8][i % 4], i }); };
    for (const sd of [1, -1]) { tryAt(39.5, sd * 24.5, 36, sd * 8); tryAt(49, sd * 40, 36, sd * 12); }   // (either side of Bag End's court, and two more up behind them)
    for (const p of [plazas[0], plazas[1], plazas[3]]) for (let k = 0; k < 24; k++) { const a = Math.PI / 2 + k * 2.618, d = p.r + FR + .8; tryAt(p.s + Math.cos(a) * d, p.x + Math.sin(a) * d, p.s, p.x); }
    for (const off of [FR + 1.2, FR + 2.6, FR + 5, FR + 11, FR + 19]) for (const R_ of [path, spur, ...lanes]) for (let i = 8; i < R_.length - 3; i += 5) for (const sd of i % 2 ? [1, -1] : [-1, 1]) { const q = R_[i], n = R_[i + 1], a = Math.atan2(n[1] - q[1], n[0] - q[0]), d = q[3] + off; tryAt(q[0] - Math.sin(a) * sd * d, q[1] + Math.cos(a) * sd * d, q[0], q[1]); } }  const riverW = x => 3.4 + 7 * ss(14, 24, x) * ss(44, 34, x);   // (the Water widens into the pond by the Green Dragon)
  const lie = (s, x) => .8 + Math.sin(s * .06) * Math.cos(x * .05) * .7 + Math.sin(s * .17 + x * .11) * .2 + 20 * Math.max(ss(66, 84, Math.abs(s)), ss(66, 84, Math.abs(x)));   // (the lie of the land, before the hills)
  const hills = [[-20, -50, 24, 8], [-52, 42, 24, 7], [14, 56, 22, 9], [24, -60, 20, 6], [-68, -46, 20, 10], [-70, 62, 22, 12], [50, -64, 22, 12], [54, 62, 24, 13], [-14, 70, 18, 10], [-2, -70, 18, 9], [70, 30, 18, 12], [70, -32, 18, 12]];   // (round green hills all about)
  // the Hill: long and whale-backed, steep along the front. It stands forward either side of Bag End's face, so the face sits back in it under the turf
  const BW_ = 10.4, hill = (s, x) => { const a = Math.abs(x), ka = ss(BW_ / 2 - 1, BW_ / 2 + 1.6, a), foot = lerp(53.6, 49.4, ka) + (a / 34) * (a / 34) * 8; return 13 * ss(foot - .4, foot + lerp(3.6, 6.4, ka), s) * ss(1, .5, Math.hypot((s - 62) / 24, x / 42)); };
  const base = (s, x) => {
    let k = 0; for (const [cs, cx, r, h] of hills) { const q = dome(s, x, cs, cx, r, h); k += q * q * q; }   // (they run together smoothly)
    const y = lie(s, x) + Math.cbrt(k) + hill(s, x), rd = Math.abs(s - shireRiv(x)), w = riverW(x); return lerp(-1.6, y, ss(w - .2, w + 2.6 + 26 * ss(54, 78, Math.abs(x)), rd));   /* (the Water's valley opening out where it leaves through the hills) */
  };
  const wB = new Float32Array(N * N), yR = new Float32Array(N * N), cell = (s, x) => [Math.round(C - s), Math.round(C - x)];
  const carve = (s, x, y, half, fall, kind) => {
    const [j0, i0] = cell(s, x), R_ = Math.ceil(half + fall);
    for (let j = j0 - R_; j <= j0 + R_; j++) for (let i = i0 - R_; i <= i0 + R_; i++) {
      if (i < 0 || j < 0 || i >= N || j >= N) continue; const d = Math.hypot(C - j - s, C - i - x), e = clamp((d - half) / fall, 0, 1), w = 1 - e * e * (3 - 2 * e), k = j * N + i;
      if (w > wB[k]) { wB[k] = w; yR[k] = y; } if (kind && d < half - .3) g[k] = kind;
    }
  };
  // the bridge's measures: the deck rises from the level of the banks in one smooth hump and comes down to it again
  const bs = shireRiv(0), BL = 15, BW = 2.2, BANK = 1.03, by = s => { const t = clamp((s - (bs - BL / 2)) / BL, 0, 1), q = Math.sin(t * Math.PI); return BANK + 1.5 * q * q; };
  for (const p of plazas) { p.y = lie(p.s, p.x); p.pi = path.reduce((b, q, i) => Math.hypot(q[0] - p.s, q[1] - p.x) < Math.hypot(path[b][0] - p.s, path[b][1] - p.x) ? i : b, 0); }
  plazas[2].y = Math.max(1, lie(PARTY[0], PARTY[1]));
  plazas[3].y = Math.max(1, lie(30, 0));
  const y0 = plazas[3].y, yB = y0 + 1.3;
  for (const q of path) { const rd = Math.abs(q[0] - shireRiv(q[1])); q[2] = lerp(BANK, lie(q[0], q[1]), ss(9, 16, rd)); for (const p of plazas) if (Math.hypot(q[0] - p.s, q[1] - p.x) < p.r) q[2] = p.y; }
  for (const q of spur) { const rd = Math.abs(q[0] - shireRiv(q[1])); q[2] = lerp(BANK, lie(q[0], q[1]), ss(8, 15, rd)); }
  // (the Party Field: one wide level meadow in a bowl of low hills)
  carve(PARTY[0], PARTY[1], plazas[2].y, 20, 5);
  for (let i = 0; i < path.length; i += 2) { const [s, x, y, h] = path[i]; if (Math.abs(s - shireRiv(x)) < 7.6) continue; carve(s, x, y, h + .5, 3, 'p'); }
  for (let i = 0; i < spur.length; i += 2) { const [s, x, y, h] = spur[i]; if (Math.abs(s - shireRiv(x)) < 7.6) continue; carve(s, x, y, h + .4, 2.6, 'p'); }
  for (const p of plazas) if (p !== plazas[2]) carve(p.s, p.x, p.y, p.r + .5, p.boss ? 3 : 5, p.boss ? 'a' : 's');
  for (const sgn of [-1, 1]) for (const xo of [-2.6, 0, 2.6]) carve(bs + sgn * 8.8, xo, BANK - .03, 2.4, 3);   // (the banks come up level to meet the bridge at either end)
  // the ground before each door, cut level into the foot of its hill
  for (const R_ of lanes) { let y = base(R_[0][0], R_[0][1]); for (const q of R_) { y += clamp(base(q[0], q[1]) - y, -.12, .12); q[2] = Math.abs(q[0] - shireRiv(q[1])) < 14 ? Math.max(y, BANK) : y; } for (let i = 4; i < R_.length; i += 2) carve(R_[i][0], R_[i][1], R_[i][2], R_[i][3] + .5, 7, 'p'); }
  for (const h of homes) { let y = 1e9; for (const q of roads) { const d = Math.hypot(q[0] - h.s, q[1] - h.x); if (d < 12) { y = q[2] + .25; break; } } h.y = y < 1e8 ? y : clamp(base(h.cs, h.cx), .8, 7); carve(h.cs, h.cx, h.y, 8.2, 9); carve(h.s + Math.cos(h.f) * 2, h.x + Math.sin(h.f) * 2, h.y, 3.5, 3); }
  // Bag End's front garden: a terrace behind a curved stone wall round the north side of the court, a little above it
  for (let a = -1.25; a <= 1.26; a += .1) carve(36 + Math.cos(a) * 14.7, Math.sin(a) * 14.7, yB, 2.2, .7);
  carve(50.6, 0, yB, 3, 1.6);
  // the Green Dragon's ground and its forecourt by the pond; the mill's
  const yI = lie(INN[0], INN[1]) + .2; carve(INN[0] + 4, INN[1] + 2, yI, 12, 4); carve(INN[0] - 7, INN[1], yI, 6, 3);
  for (const q of spur.slice(-14)) q[2] = yI;
  const mill = [shireRiv(-26) + 7.5, -26]; carve(mill[0] + 4.2, mill[1], lie(mill[0], mill[1]), 5.5, 3);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, s = C - j, x = C - i; hs[k] = lerp(base(s, x), yR[k], wB[k]); if (Math.abs(s - shireRiv(x)) < riverW(x)) g[k] = 'r'; }
  // the ground inside each house's mound, just under its turf (so you can climb the back of one), and nothing under its front
  for (const h of homes) { const cf = Math.cos(h.f), sf = Math.sin(h.f), [j0, i0] = cell(h.cs, h.cx); for (let j = j0 - 11; j <= j0 + 11; j++) for (let i = i0 - 11; i <= i0 + 11; i++) { if (i < 0 || j < 0 || i >= N || j >= N) continue; const k = j * N + i, s = C - j, x = C - i, v = (s - h.s) * cf + (x - h.x) * sf, u = -(s - h.s) * sf + (x - h.x) * cf, y = burrowH(h, u, v); if (v < -1.5 && y > .5) { hs[k] = Math.max(h.y, h.y + y - .22); g[k] = 'h'; } } }
  const blocks = [], deck = newDeck(Math.floor(bs - BL / 2), -2, 5, Math.ceil(BL) + 2);
  // the bridge: you walk on its curve (a walkway, so foes can chase you over it too), between parapets, past the pier in the Water below
  for (let j = 0; j < deck.h; j++) for (let i = 0; i < deck.w; i++) { const s = deck.s0 + j; if (s >= bs - BL / 2 - .4 && s <= bs + BL / 2 + .4) deckPut(deck, j * deck.w + i, by(s)); }
  for (let k = 0; k < 16; k++) { const s0 = bs - BL / 2 + k / 16 * BL, s1 = s0 + BL / 16, t = by((s0 + s1) / 2) + .9; blocks.push([s0, s1, BW, BW + .5, t, 'wall', -6], [s0, s1, -BW - .5, -BW, t, 'wall', -6]); }
  blocks.push([bs - 1.3, bs + 1.3, -BW - .1, BW + .1, 1.4, 'wall', -6]);
  for (const sg of [-1, 1]) for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { const t = k / 3, s = bs + sg * (BL / 2 + t * 3), x = sd * (BW + .25 + t * 1.8); blocks.push([s - .45, s + .45, x - .45, x + .45, BANK + .95, 'wall', -6]); }
  for (const h of homes) for (let u = -h.W / 2 - .9; u <= h.W / 2 + .95; u += .6) { const e = burrowH(h, u, 0); if (e < .9) continue; const cf = Math.cos(h.f), sf = Math.sin(h.f); for (const v of [-.42, -1.1]) blocks.push([h.s + cf * v - sf * u - .36, h.s + cf * v - sf * u + .36, h.x + sf * v + cf * u - .36, h.x + sf * v + cf * u + .36, h.y + burrowH(h, u, v), 'wall', -10]); }   // (its front wall, solid up to the thatch, no thicker than it looks)
  // Bag End's face, its garden wall and the steps up through it
  blocks.push([50.4, 56, -BW_ / 2 - .2, BW_ / 2 + .2, yB + 8, 'wall', -10]);
  for (const sg of [-1, 1]) for (let a = .17; a < 1.2; a += .08) { const s = 36 + Math.cos(a) * 12, x = sg * Math.sin(a) * 12; blocks.push([s - .45, s + .45, x - .45, x + .45, yB + .35, 'wall', y0 - 2]); }
  for (let k = 0; k < 4; k++) blocks.push([46.2 + k * .6, 48.9, -1.7, 1.7, y0 + (k + 1) * .325, 'floor', y0 - 2]);
  // the Green Dragon's walls (facing south, the pond), its porch and brewhouse; the Party Tree, the tables, the bandstand, the tables outside the inn
  blocks.push([INN[0], INN[0] + 8, INN[1] - 7.5, INN[1] + 7.5, yI + 9, 'wall', -10, 'inn'], [INN[0] - 3, INN[0], INN[1] - 2.8, INN[1] + 2.8, yI + 7, 'wall', -10, 'inn'], [INN[0] + 1, INN[0] + 7, INN[1] + 7.5, INN[1] + 13.5, yI + 7, 'wall', -10, 'inn']);
  const YP = plazas[2].y, tables = [[.5, -36], [-3.5, -36], [1, -47], [-3, -47], [25, -45]], stage = [9.2, -50.2], ale = [[8.5, 24], [8.5, 32], [5.8, 28]];
  blocks.push([PARTY[0] - 1.3, PARTY[0] + 1.3, PARTY[1] - 1.3, PARTY[1] + 1.3, YP + 12, 'wall', -10]);
  for (const [s, x] of tables) blocks.push([s - .55, s + .55, x - 4.5, x + 4.5, YP + .8, 'floor', YP - 1]);
  blocks.push([stage[0] - 3, stage[0] + 3, stage[1] - 3, stage[1] + 3, YP + .34, 'floor', YP - 1]);
  for (const [s, x] of ale) blocks.push([s - .5, s + .5, x - 1.4, x + 1.4, yI + .8, 'floor', yI - 1]);
  const gi = path.reduce((b, q, i) => Math.hypot(q[0] - 12.2, q[1] + 18.5) < Math.hypot(path[b][0] - 12.2, path[b][1] + 18.5) ? i : b, 0);
  return { field: [-74, 74, -74, 74], start: [-66, 0], deck, spans: [{ s0: bs - BL / 2, x0: 0, s1: bs + BL / 2, x1: 0, L: BL, hw: BW + .1, ia: 'the', ib: 'Water', yAt: t => by(bs - BL / 2 + t * BL) + .03 }], terrain: { w: N, h: N, hs, cx: C, cy: C, sea: -999, g },
    layout: { blocks, path, spur: roads.slice(path.length), roads: [path, spur, ...lanes], plazas, homes, bag: { s: 50.4, x: 0, y: yB, y0, W: BW_ }, bridge: { bs, BL, BW, by, BANK }, chimneys: [], mill, inn: { s: INN[0], x: INN[1], y: yI, ale }, party: { s: PARTY[0], x: PARTY[1], y: YP, tables, stage, gate: gi }, riverW } };
}
function shireContent(L) {
  const Y = L.layout;
  for (let i = 10; i < Y.path.length - 10; i += 14) { const [s, x, y] = Y.path[i]; if (Y.plazas.some(p => Math.hypot(s - p.s, x - p.x) < p.r + 1) || Math.abs(s - shireRiv(x)) < 8.5) continue; addApple(s, x, y + .8); }
  for (const p of Y.plazas) { if (p.boss) continue; for (const [a, k] of [[.8, 'b'], [2.6, Y.plazas.indexOf(p) % 2 ? 'su' : 'q'], [4.6, 'b']]) addCrate(k, p.s + Math.cos(a) * (p.r - 1.8), p.x + Math.sin(a) * (p.r - 1.8), 0, p.y + 3); }
  addCrate('q', 30, -6, 0, Y.plazas[3].y + 3); addCrate('su', 30, 6, 0, Y.plazas[3].y + 3);
}
// ground in four of UT2004's pictures, blended as its terrains are: meadow and moss in broad patches, bare earth where feet go (the lane's edges, the squares, the river's
// bed), mossy rock down the steep sides, laid on from the side; lighter on the tops, darker in the hollows
function layGround(T_, [tA, tB, tE, tR]) {
  const W = T_.w, H = T_.h, hs = T_.hs, m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = sh => { ps1Compile(sh); Object.assign(sh.uniforms, { gA: { value: tA }, gB: { value: tB }, gE: { value: tE }, gR: { value: tR } });
    sh.vertexShader = 'attribute vec2 aW;\nvarying vec2 vW;\nvarying vec3 vWP;\nvarying vec3 vWN;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vW = aW; vWP = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = 'uniform sampler2D gA, gB, gE, gR;\nvarying vec2 vW;\nvarying vec3 vWP;\nvarying vec3 vWN;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
      vec2 q = vWP.xz; vec3 a = texture2D(gA, q * .14).rgb, b = texture2D(gB, q * .17).rgb, e = texture2D(gE, q * .22).rgb;
      a = mix(a, texture2D(gA, q * .031).rgb, .35);   /* (a second, broad tiling, so the first doesn't show) */
      vec3 cc = mix(a, b, smoothstep(.3, .7, vW.y + (a.g - .4) * .5)); float lu = dot(cc, vec3(.3, .6, .1)); vec3 gr = mix(vec3(.07, .27, .07), vec3(.22, .43, .11), clamp(lu * 1.5 + vW.y * .25 + vWP.y * .02 - .1, 0.0, 1.0)) * (.5 + lu * 1.35); cc = mix(cc * vec3(.85, 1.08, .55), gr, .6);   /* (picture-book greens: emerald in the hollows, spring green on the tops) */ cc = mix(cc, e * vec3(1.25, 1.04, .72), smoothstep(.45, .85, vW.x + (b.g - .4) * .5));
      vec3 bw = pow(abs(vWN), vec3(4.0)); bw /= (bw.x + bw.y + bw.z); vec3 r = texture2D(gR, vWP.zy * .14).rgb * bw.x + texture2D(gR, vWP.xz * .14).rgb * bw.y + texture2D(gR, vWP.xy * .14).rgb * bw.z;
      diffuseColor.rgb *= mix(cc, mix(r * vec3(1.05, 1.2, .8), cc, .45), smoothstep(.3, .12, vWN.y));`); };
  m.customProgramCacheKey = () => 'layGround';
  const g = groundMesh(T_, tA, () => [1, 1, 1], 6, () => m), w = new Float32Array(W * H * 2), col = g.geometry.attributes.color;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i, s = T_.cy - j, x = T_.cx - i; let e = 0, n = 0, av = 0, c = 0;
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const ii = i + a, jj = j + b; if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue; n++; const gk = T_.g[jj * W + ii]; if (gk !== 'g' && gk !== 'h' && !(gk === 'r' && hs[jj * W + ii] > .9)) e += gk === 's' ? .3 : gk === 'a' ? .55 : 1; if (!(a % 2) && !(b % 2)) { av += hs[jj * W + ii]; c++; } }
    w[k * 2] = e / n; w[k * 2 + 1] = .5 + .5 * Math.sin(s * .13 + Math.sin(x * .09) * 2) * Math.cos(x * .11 + Math.sin(s * .07) * 2);
    const v = 1.02 + clamp((hs[k] - av / c) * .25, -.18, .14); col.setXYZ(k, v, v, v); }
  g.geometry.setAttribute('aW', new THREE.BufferAttribute(w, 2)); return g;
}
// one of a kit's pieces stood in many places, drawn at once: list is [s, x, y (its foot), facing, size]
function utScatter(K, name, list, look) {
  const p = K && K.pieces[name]; if (!p || !list.length) return; const o = new THREE.Object3D();
  for (const q of p.parts) { const im = new THREE.InstancedMesh(q.geo, utMat(K, q.tex, look), list.length); list.forEach(([s, x, y, h, sc], i) => { tw(s, x, y - p.b[2] * sc, o.position); o.rotation.y = h; o.scale.setScalar(sc); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.frustumCulled = false; im.castShadow = im.receiveShadow = true; im.userData.keep = true; scene.add(im); }
}
// UT2004's growing things about Hobbiton: boulders and pines up on the hills round its edge, ferns and leafy plants along the Water and in the hollows
function shireUT(L, at) {
  const Y = L.layout, KG = UTK.bel_goopgod, KA = UTK.bel_antalus, look = { tone: [1.4, .7], rough: .9, bump: 1.2, env: .05 }, lists = {};
  const clear = (s, x, m) => Math.abs(s) < 78 && Math.abs(x) < 78 && ![...Y.path, ...Y.spur].some(q => Math.hypot(q[0] - s, q[1] - x) < q[3] + m) && !Y.plazas.some(p => Math.hypot(p.s - s, p.x - x) < p.r + m) && !Y.homes.some(h => Math.hypot(h.cs - s, h.cx - x) < 8.5 + m) && Math.hypot(s - Y.inn.s - 3, x - Y.inn.x) > 13 && Math.hypot(s - Y.mill[0], x - Y.mill[1]) > 8 && Math.hypot(s - Y.party.s, x - Y.party.x) > 22 && !(s > 44 && Math.abs(x) < 16);
  const put = (K, n, s, x, sc, sink = .2) => { (lists[n] = lists[n] || [K, []])[1].push([s, x, at(s, x) - sink, rand(0, TAU), sc]); };
  const solidAt = (s, x, r, h) => Y.blocks.push([s - r, s + r, x - r, x + r, at(s, x) + h, 'wall', -10]);
  for (let k = 0, n = 0; k < 900 && n < 46; k++) { const s = rand(-77, 77), x = rand(-77, 77), e = Math.max(Math.abs(s), Math.abs(x)); if (e < 60 || !clear(s, x, 3) || Math.abs(s - shireRiv(x)) < Y.riverW(x) + 4) continue; n++; if (n % 4 === 0) { put(KG, 'ARockBunchedA', s, x, rand(.5, .9), 2); solidAt(s, x, 1.6, 2.4); } else { put(KA, n % 3 ? 'AntTreeb' : 'AntTreeSmall', s, x, rand(.75, 1.05), .3); solidAt(s, x, .5, 8); } }
  for (let k = 0, n = 0; k < 1600 && n < 130; k++) { const s = rand(-72, 72), x = rand(-72, 72), rd = Math.abs(s - shireRiv(x)) - Y.riverW(x); if (rd < 1 || !clear(s, x, 1.2) || (rd > 7 && Math.random() < .75)) continue; n++; put(KG, ['AbFernA', 'AbFernB', 'AbPlantA', 'ArbGrassA'][n % 4], s, x, rand(.35, .6), .05); }
  for (const n in lists) utScatter(lists[n][0], n, lists[n][1], look);
}
function buildShire(L, TH) {
  const Y = L.layout, T_ = L.terrain, first = scene.children.length, at = (s, x) => terrainAt(s, x, true), sky = TH.env, rep = (t, a, b) => { const c = t.clone(); c.needsUpdate = true; c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(a, b); return c; };
  // (and Overlord's oaks, most in full green leaf and a few turning, where the built ones would stand)
  const OAKS = ['ov_d0_oak_a_green', 'ov_d0_oak_b_green', 'ov_d0_oak_a_green', 'ov_d0_oak_b_green', 'ov_d0_oak_a_yellow', 'ov_d0_oak_b_yellow'].filter(n => PROPS[n]);
  const ovOak = (s, x, h) => OAKS.length > 0 && !!propOne(OAKS[Math.random() * OAKS.length | 0], s, x, at(s, x) - .2, rand(0, TAU), h, 'h');
  // lush grass: deep in the hollows, golden-green on the tops, the river bed and the lane's soil under its cobbles
  const grd = surf(TX.lush, { sky, vc: true, rough: 1, bump: 1, env: .08 });
  for (let q = 0; q < 18; q++) { const h0 = T_.hs.slice(), W = T_.w; for (let j = 1; j < T_.h - 1; j++) for (let i = 1; i < W - 1; i++) { const k = j * W + i; if (T_.g[k] !== 'g') continue; const av = (h0[k - 1] + h0[k + 1] + h0[k - W] + h0[k + W]) / 4; if (h0[k] - av > .3) T_.hs[k] = av + .25; } }   // (no knoll left standing up in a point)
  const SG = UTK.shireground, sgT = n => SG && utTex(SG, n, [1.3, .74]), utG = ['ArboreaTerrain.ground.moss01ar', 'ArboreaTerrain.ground.flr10ar', 'AbaddonTerrain.ground.dirt01GO', 'FarEast.Rockage.Rock_Moss2'].map(sgT);   // (UT2004's outdoor ground: see layGround)
  let shireTurf = grd; if (utG.every(Boolean)) shireTurf = layGround(T_, utG).material;
  else groundMesh(T_, TX.lush, (k, sl, y) => k === 'r' ? [.42, .4, .3] : k === 'p' ? [.5, .48, .34] : [.5 + clamp(y / 16, 0, 1) * .3 + (sl > .9 ? -.08 : 0), .74 + clamp(y / 16, 0, 1) * .12 + (sl > .9 ? -.1 : 0), .34], 6, () => grd);
  const shireTurfR = surf(TX.lush, { sky, color: 0x9ad060, rough: 1, bump: 1, env: .05 });
  wideFloor(TX.lush, 0x6a9a48, 90, 14, 900);
  // the lane: a ribbon of cobbles over the ground, on over the bridge's deck without a break; and the spur to the Green Dragon
  { const cob = surf(rep(TX.cobble, 1, 1), { sky, rough: .8, bump: 3, env: .15 }), { bs, BL, by } = Y.bridge; cob.side = THREE.DoubleSide;
    const ribbon = P0 => { const pos = [], uv = [], idx = [], n = P0.length; let vv = 0;
      for (let i = 0; i < n; i++) { const a = P0[Math.max(0, i - 1)], b = P0[Math.min(n - 1, i + 1)], h = Math.atan2(b[1] - a[1], b[0] - a[0]), [s, x, , hw] = P0[i], wob = Math.abs(s - bs) < BL / 2 + 5 ? 0 : Math.sin(i * .37) * .15; if (i) vv += Math.hypot(P0[i][0] - P0[i - 1][0], P0[i][1] - P0[i - 1][1]) / 4;
        for (let e = 0; e <= 6; e++) { const t = e / 6 * 2 - 1, ps = s - Math.sin(h) * t * (hw + wob), px = x + Math.cos(h) * t * (hw + wob), onB = Math.abs(ps - bs) <= BL / 2 && Math.abs(px) < 3, q = tw(ps, px, onB ? by(ps) + .05 : Math.max(at(ps, px), (at(ps + .5, px) + at(ps - .5, px)) / 2, (at(ps, px + .5) + at(ps, px - .5)) / 2, Math.abs(ps - bs) < BL / 2 + 1 && Math.abs(px) < 3 ? Y.bridge.BANK : -9) + .13); pos.push(q.x, q.y, q.z); uv.push((t + 1) * hw / 1.1, vv * 2.2); }
        if (i) for (let e = 0; e < 6; e++) { const a0 = (i - 1) * 7 + e, b0 = a0 + 7; idx.push(a0, a0 + 1, b0, b0, a0 + 1, b0 + 1); } }
      const gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gm.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gm.setIndex(idx); gm.computeVertexNormals(); const m = new THREE.Mesh(gm, cob); m.receiveShadow = true; m.userData.keep = true; scene.add(m); };
    for (const R_ of Y.roads) ribbon(R_); }
  // the Water and the pond
  const wt = TX.sea.clone(); wt.needsUpdate = true; wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(30, 5); TH.waterTex = wt;
  const wg = new THREE.PlaneGeometry(1, 1, 80, 1), wp = wg.attributes.position; for (let i = 0; i < wp.count; i++) { const u = wp.getX(i), v = wp.getY(i), x = u * 150, s = shireRiv(x) + v * 32, q = tw(s, x, -.45); wp.setXYZ(i, q.x, q.y, q.z); }
  wg.computeVertexNormals(); const water = new THREE.Mesh(wg, new THREE.MeshPhongMaterial({ map: wt, color: 0x4a88a8, specular: 0xffe8c0, shininess: 90, transparent: true, opacity: .86, side: THREE.DoubleSide })); water.userData.keep = true; scene.add(water);
  const stoneM = surf(TX.hdStone || TX.rock, { sky, color: 0xc8bea8, rough: .85, bump: 2.6, tri: 1.6 }), wood = lam(0x6a4a2a), dark = lam(0x4a3018);
  // the arched stone bridge, whole from bank to bank: two arches and a pier, a deck that rises and comes down level with the lane, parapets that follow its curve and flare out
  // at each end onto the banks to squared pillars with lanterns. The lane's cobbles run on over it without a break
  { const { bs, BL, BW, by, BANK } = Y.bridge, g = new THREE.Group(); place(g, bs, 0, 0, Math.PI / 2); scene.add(g); g.updateMatrixWorld(true);
    const curve = (o, n = 30) => { const a = []; for (let k = 0; k <= n; k++) { const u = -BL / 2 + k / n * BL; a.push([u, by(bs + u) + o]); } return a; }, SPR = -.8, AR = 2.2, AC = 3.5;
    const body = new THREE.Shape(); body.moveTo(-BL / 2 - .3, -2.4); for (const c of [-AC, AC]) { body.lineTo(c - AR, -2.4); body.lineTo(c - AR, SPR); body.absarc(c, SPR, AR, Math.PI, 0, true); body.lineTo(c + AR, -2.4); } body.lineTo(BL / 2 + .3, -2.4); body.lineTo(BL / 2 + .3, BANK - .02); for (const [u, y] of curve(-.02).reverse()) body.lineTo(u, y); body.lineTo(-BL / 2 - .3, BANK - .02); body.closePath();
    part(new THREE.ExtrudeGeometry(body, { depth: BW * 2 + .5, bevelEnabled: false, curveSegments: 14 }), stoneM, g, 0, 0, -BW - .25);
    const stone2 = surf(TX.hdStone || TX.rock, { sky, color: 0xa89a84, rough: .85, bump: 2.6, tri: 1.6 });
    for (const wz of [-BW - .28, BW + .28]) for (const c of [-AC, AC]) for (let k = 0; k <= 12; k++) { const a = k / 12 * Math.PI, big = k === 6, v = part(GEO_BOX, stone2, g, c + Math.cos(a) * (AR + .24), SPR + Math.sin(a) * (AR + .24), wz, .5, big ? .62 : .46, .1); v.rotation.z = a - Math.PI / 2; }   // (the arch stones round each opening)
    for (const wz of [-BW - .25, BW + .25]) { part(new THREE.CylinderGeometry(.95, 1.2, 3.1, 4), stoneM, g, 0, -1.1, wz); }   // (the cutwater on the pier)
    for (const sd of [-1, 1]) {
      for (const [o0, o1, th, m] of [[.0, .88, .46, stoneM], [.86, 1.02, .68, stone2]]) { const sh = new THREE.Shape(), a = curve(o0), b = curve(o1).reverse(); sh.moveTo(a[0][0], a[0][1]); for (const [u, y] of a) sh.lineTo(u, y); for (const [u, y] of b) sh.lineTo(u, y); sh.closePath(); part(new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false }), m, g, 0, 0, sd * (BW + .22) - th / 2); }
      // the wing walls, flaring onto the banks, and the pillars at their ends
      for (const en of [-1, 1]) { const a = [bs + en * BL / 2, sd * (BW + .22)], b = [bs + en * (BL / 2 + 3), sd * (BW + 2.05)], m = tw((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, BANK + .38), ry = Math.atan2(a[0] - b[0], a[1] - b[1]), L_ = Math.hypot(b[0] - a[0], b[1] - a[1]) + .1;
        const w = part(GEO_BOX, stoneM, scene, m.x, m.y, m.z, L_, 1.3, .46); w.rotation.y = ry; const cp = part(GEO_BOX, stone2, scene, m.x, BANK + 1.08, m.z, L_ + .02, .13, .66); cp.rotation.y = ry;
        const pl = tw(b[0], b[1], BANK); part(GEO_BOX, stoneM, scene, pl.x, pl.y + .25, pl.z, .95, 2.2, .95); part(GEO_BOX, stone2, scene, pl.x, pl.y + 1.42, pl.z, 1.16, .16, 1.16); part(GEO_BOX, lam(0x2a2a20), scene, pl.x, pl.y + 1.74, pl.z, .32, .48, .32); part(new THREE.ConeGeometry(.3, .24, 4), lam(0x2a2a20), scene, pl.x, pl.y + 2.08, pl.z); const gl = glowSprite(0xffc870, 1.1, .5); gl.position.set(pl.x, pl.y + 1.74, pl.z); scene.add(gl); }
    } }
  // the hobbit holes: dug into the foot of the hill. A cream plaster front under a curved timber beam and a lip of turf, a brick arch round a round painted plank
  // door with a brass knob in the middle, round brick-edged windows with flower boxes, a curved stone doorstep, lanterns either side, a brick chimney up in the turf
  const plasterM = surf(rep(TX.plaster, 2, 1), { sky, color: 0xc8b890, rough: .95, bump: 1.4, env: .05 }), brickM = surf(rep(TX.brick, 3, 3), { sky, rough: .85, bump: 2.6 }), winM = lam(0xf0c870, { emissive: 0x806020, emissiveIntensity: .7 }), knobM = lam(0xffd040, { emissive: 0x6a4a10 }), turfM = surf(rep(TX.lush, 2, 1), { sky, color: 0x90b868, rough: 1, bump: 1, env: .05 });
  const doorCols = [0x1e6a44, 0xc89a18, 0x96301f, 0x204e90, 0x1f7050, 0x6a3a8a, 0x1e6a44], blooms = {}, bushes = [], stones = [], cs = [0x9a5ae0, 0xffd040, 0xff6a9a, 0xffffff, 0x6a5af0, 0xff9a30];
  const bloom = (x, y, z, c, r = .11) => (blooms[c] = blooms[c] || []).push([x, y, z, r, r, r]);
  const bed = (g, lx, lz, n, spread) => { for (let k = 0; k < 4; k++) { const p = g.localToWorld(new V3(lx + rand(-spread, spread) * .7, 0, lz + rand(-.5, .5))); p.y = T_at(p); bushes.push([p.x, p.y + .4, p.z, rand(.5, .8), rand(.45, .7), rand(.5, .8)]); } const c0 = cs[(Math.abs(lx * 7 + lz * 3) | 0) % 6], c1 = cs[(Math.abs(lx * 5 + lz) + 2 | 0) % 6]; for (let k = 0; k < n; k++) { const p = g.localToWorld(new V3(lx + rand(-spread, spread), 0, lz + rand(-.7, .7))); p.y = T_at(p); bloom(p.x, p.y + rand(.45, 1), p.z, k % 3 ? c0 : c1); } };
  const T_at = p => { const q = toTrack(p); return tw(q.s, q.x, at(q.s, q.x)).y; };
  const brickC = [lam(0xa8583a), lam(0xbd7048), lam(0x8e4a30), lam(0xc4805a)], bricks = (g, cx, cy, z, r, n, len, wid) => { for (let k = 0; k <= n; k++) { const a = k / n * TAU; if (cy + Math.sin(a) * r < -.1) continue; const b = part(GEO_BOX, brickC[(k * 7 + (k >> 2)) % 4], g, cx + Math.cos(a) * r, cy + Math.sin(a) * r, z + (k % 2 ? .03 : 0), len * (k % 2 ? 1 : .86), Math.max(wid, TAU * r / n - .025), .1); b.rotation.z = a; } };
  const hole = (s, x, f, y, col, big) => {
    const K = big ? 1.3 : 1, W = 5.6 * K, H = 3.3 * K, dr = 1.08 * K, wx = 1.85 * K, g = new THREE.Group(); place(g, s, x, y, f); scene.add(g); g.updateMatrixWorld(true);
    part(GEO_BOX, plasterM, g, 0, H / 2 - .3, -1.5, W, H + .6, 3);                                           // the plaster front, going back into the hill
    part(GEO_BOX, stoneM, g, 0, .12, .02, W + .2, .5, .14);                                                  // its stone footing
    for (const sx of [-1, 1]) part(GEO_BOX, dark, g, sx * (W / 2 - .06), H / 2, .05, .2, H, .16);
    const beam = new THREE.Mesh(new THREE.TorusGeometry(W * .62, .13, 6, 18, Math.PI * .56), dark); beam.position.set(0, H - W * .62 * .94 + .1, .1); beam.rotation.z = Math.PI * .22; g.add(beam);   // the curved beam under the eaves
    part(GEO_BOX, turfM, g, 0, H + .2, -.65, W + 1, .55, 1.6);                                               // a lip of turf over it
    part(new THREE.RingGeometry(dr * 1.0, dr * 1.32, 30), brickM, g, 0, dr + .22, .05);                     // the brick arch
    const door = part(new THREE.CircleGeometry(dr, 30), lam(col), g, 0, dr + .22, .06);
    for (let k = -2; k <= 2; k++) { const px = k * dr * .38; part(GEO_BOX, lam(new THREE.Color(col).multiplyScalar(.6).getHex()), g, px, dr + .22, .07, .03, Math.sqrt(dr * dr - px * px) * 1.92, .015); }
    part(GEO.sph, knobM, g, 0, dr + .22, .14, .11 * K, .11 * K, .08);
    for (let k = 0; k < 2; k++) part(new THREE.CylinderGeometry((dr * 1.3) - k * .22 * K, (dr * 1.3) - k * .22 * K, .16, 20, 1, false, -Math.PI / 2, Math.PI), stoneM, g, 0, .16 - k * .14 + .02, .1 + k * .34);   // the curved doorstep
    for (const sx of [-1, 1]) { const wy = 1.45 * K; part(new THREE.RingGeometry(.44 * K, .64 * K, 22), brickM, g, sx * wx, wy, .05); part(new THREE.CircleGeometry(.44 * K, 22), winM, g, sx * wx, wy, .055); part(GEO_BOX, dark, g, sx * wx, wy, .065, .05, .88 * K, .02); part(GEO_BOX, dark, g, sx * wx, wy, .065, .88 * K, .05, .02);
      part(GEO_BOX, dark, g, sx * wx, wy - .62 * K, .18, 1.1 * K, .14, .3); for (let k = 0; k < 7; k++) { const b = g.localToWorld(new V3(sx * wx - .42 + k * .14, wy - .5 * K, .2)); bloom(b.x, b.y, b.z, cs[(k + (sx > 0 ? 1 : 3)) % 6], .08); } }
    for (const sx of [-1, 1]) { const lx = sx * (W / 2 - .35), lb = g.localToWorld(new V3(lx, 0, .55)), yb = Math.max(0, T_at(lb) - y); part(GEO.cyl, dark, g, lx, yb + 1, .55, .05, 2, .05); part(GEO_BOX, lam(0x2a2a20), g, lx, yb + 2.05, .55, .22, .3, .22); const gl = glowSprite(0xffc870, .9, .45); gl.position.set(lx, yb + 2.05, .55); g.add(gl); }
    // a brick chimney up in the turf
    { const ch = g.localToWorld(new V3((big ? 3.6 : 1.6) * (col % 2 ? 1 : -1), 0, -5 * K)), q = toTrack(ch), cy = at(q.s, q.x), p = tw(q.s, q.x, cy); part(GEO_BOX, brickM, scene, p.x, p.y + .7, p.z, .95, 2, .95); part(GEO_BOX, stoneM, scene, p.x, p.y + 1.74, p.z, 1.2, .16, 1.2); Y.chimneys.push(new V3(p.x, p.y + 1.9, p.z)); }
    bed(g, -W / 2 - 1.5, .9, big ? 20 : 12, .9); bed(g, W / 2 + 1.5, .9, big ? 20 : 12, .9);
    return g;
  };
  // the hobbit houses: a closed green mound with a deep roll of thatch along its front, a plaster wall in dark timber under it, a round door and round windows. The turf is the hill's own
  // ground, so house and hill are one green
  const thatchB = surf(rep(TX.sThatch, 1, 1), { sky, color: 0xb49a6c, rough: 1, bump: 3.5, env: .04, side: THREE.DoubleSide }), plasterW = surf(rep(TX.plaster, .5, .5), { sky, color: 0xfff0d0, rough: .95, bump: .8, env: .05, side: THREE.DoubleSide }), frameM = lam(0x5a3a1e), timber = surf(rep(TX.sPlank, 1, 1), { sky, color: 0x8a5a34, rough: .9, bump: 2 });
  const burrow = h => {
    const { W, door, i } = h, g = new THREE.Group(), cf = Math.cos(h.f), sf = Math.sin(h.f), U1 = W / 2 + 2, at_ = (u, v, y) => tw(h.s + cf * v - sf * u, h.x + sf * v + cf * u, h.y + y); place(g, h.s, h.x, h.y, h.f); scene.add(g); g.updateMatrixWorld(true);   // (in g's own frame x is -u)
    const shell = (v0, v1, nv, lift, mat, uvS, skirt) => { const nu = 40, pos = [], uv = [], col = [], aw = [], idx = []; let arc = 0, py = 0; for (let b = 0; b <= nv; b++) for (let a = 0; a <= nu; a++) { const u = lerp(-U1, U1, a / nu), v = lerp(v0, v1, b / nv), y = burrowH(h, u, v); arc = a ? arc + Math.hypot(2 * U1 / nu, y - py) : 0; py = y; const q = at_(u, v, y > .02 ? y + lift * Math.min(1, y) : skirt); pos.push(q.x, q.y, q.z); uv.push(arc * uvS, v * uvS); const c = .97 + Math.min(.12, y * .03); col.push(c, c, c); aw.push(0, .5); if (a < nu && b < nv) { const k = b * (nu + 1) + a; idx.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2); } }
      const m3 = new THREE.BufferGeometry(); m3.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m3.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); m3.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); m3.setAttribute('aW', new THREE.Float32BufferAttribute(aw, 2)); m3.setIndex(idx); m3.computeVertexNormals(); if (m3.attributes.normal.getY(((nv / 2 | 0) * (nu + 1)) + nu / 2) < 0) { for (let k = 0; k < idx.length; k += 3) { const w = idx[k]; idx[k] = idx[k + 1]; idx[k + 1] = w; } m3.setIndex(idx); m3.computeVertexNormals(); }
      const m = new THREE.Mesh(m3, mat); m.castShadow = m.receiveShadow = true; m.userData.keep = true; scene.add(m); };
    shell(-1.7, -9.3, 22, 0, shireTurf, .2, -.5); shell(.75, -2, 8, .2, thatchB, .8, -.3);
    const along = (v, lift, r, mat, lo = .5) => { const P3 = []; for (let k = 0; k <= 40; k++) { const u = lerp(-U1, U1, k / 40), y = burrowH(h, u, v); if (y > lo) P3.push(at_(u, v, y + lift)); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P3), 60, r, 8), mat); m.castShadow = true; m.userData.keep = true; scene.add(m); };
    along(.72, .04, .3, thatchB, .3); along(.06, -.36, .12, frameM); along(-2, .16, .2, shireTurfR, .4);   // (the rolled eave, the beam under it, the turf's lip where it meets the thatch)
    const eave = u => burrowH(h, u, 0), ends = (() => { let u = U1; while (eave(u) < .35) u -= .05; let d = -U1; while (eave(d) < .35) d += .05; return [d, u]; })();
    { const sh = new THREE.Shape(); sh.moveTo(-ends[0], -.6); for (let k = 0; k <= 36; k++) { const u = lerp(ends[0], ends[1], k / 36); sh.lineTo(-u, eave(u) - .05); } sh.lineTo(-ends[1], -.6); sh.closePath(); part(new THREE.ShapeGeometry(sh, 4), plasterW, g, 0, 0, 0); }
    for (let u = ends[0] + .25; u < ends[1] - .2; u += .78) { if (Math.abs(u - door) < 1.75) continue; const hh = Math.min(.62, eave(u) - .1); part(GEO_BOX, stoneM, g, -u, hh / 2 - .25, .06, .8, hh + .5, .22); }   // (its stone footing)
    const dr = 1.12, dy = dr + .16, col = doorCols[i % doorCols.length], wins = [-3.3, 3.3, -W / 2 + .9, W / 2 - .9].map(d => Math.abs(d) < 3.4 ? door + d : d).filter((u, k, A) => Math.abs(u - door) > 2.5 && eave(u) > 2.15 && A.findIndex(q => Math.abs(q - u) < 1.9) === k);
    part(new THREE.RingGeometry(dr, dr + .34, 30), brickM, g, -door, dy, .05); part(new THREE.CircleGeometry(dr, 30), lam(col), g, -door, dy, .06); for (let k = -2; k <= 2; k++) { const px = k * dr * .38; part(GEO_BOX, lam(new THREE.Color(col).multiplyScalar(.6).getHex()), g, -door + px, dy, .07, .03, Math.sqrt(dr * dr - px * px) * 1.92, .015); } part(GEO.sph, knobM, g, -door, dy, .14, .11, .11, .08); part(new THREE.TorusGeometry(dr + .02, .07, 6, 30), frameM, g, -door, dy, .07);
    for (let k = 0; k < 3; k++) part(new THREE.CylinderGeometry(1.5 - k * .2, 1.5 - k * .2, .14, 22, 1, false, -Math.PI / 2, Math.PI), stoneM, g, -door, .12 - k * .1, .05 + (2 - k) * .02);
    { const b = part(new THREE.TorusGeometry(dr + .62, .1, 6, 24, Math.PI), frameM, g, -door, dy, .08); for (const sx of [-1, 1]) part(GEO_BOX, frameM, g, -door + sx * (dr + .62), dy / 2, .08, .2, dy, .16); }
    for (const u of wins) { const wy = 1.36, r = .46; part(new THREE.RingGeometry(r, r + .18, 22), brickM, g, -u, wy, .05); part(new THREE.CircleGeometry(r, 22), winM, g, -u, wy, .055); for (const rz of [0, Math.PI / 2]) { const w = part(GEO_BOX, frameM, g, -u, wy, .07, .05, r * 2, .02); w.rotation.z = rz; } part(GEO_BOX, frameM, g, -u, wy - r - .26, .2, 1.2, .16, .32); for (let k = 0; k < 8; k++) { const b = g.localToWorld(new V3(-u - .48 + k * .137, wy - r - .06, .24)); bloom(b.x, b.y, b.z, cs[(k + i) % 6], .085); } for (const sx of [-1, 1]) part(GEO_BOX, lam(col), g, -u + sx * (r + .36), wy, .06, .26, .92, .05); }
    for (let u = ends[0] + .9; u < ends[1] - .6; u += 1.5) { if (Math.abs(u - door) < 2 || wins.some(w => Math.abs(w - u) < .95)) continue; const e = eave(u); if (e > .9) part(GEO_BOX, frameM, g, -u, e / 2, .05, .17, e, .13); }
    for (const sx of [-1, 1]) { const u = door + sx * 2.15, y = 1.9; part(GEO_BOX, ironM_, g, -u, y + .3, .22, .05, .05, .4); part(GEO_BOX, ironM_, g, -u, y, .4, .2, .3, .2); const gl = glowSprite(0xffc870, 1, .5); gl.position.set(-u, y, .42); g.add(gl); }
    { const u = (i % 2 ? 1 : -1) * W * .27, v = -2.9, y = burrowH(h, u, v), p = at_(u, v, y); for (const [dy_, w, hh, m] of [[.55, .9, 1.9, brickM], [1.55, 1.12, .16, stoneM]]) { const b = part(GEO_BOX, m, scene, p.x, p.y + dy_, p.z, w, hh, w); b.rotation.y = -h.f; } part(new THREE.CylinderGeometry(.18, .22, .5, 8), lam(0xa8583a), scene, p.x, p.y + 1.85, p.z); Y.chimneys.push(new V3(p.x, p.y + 2.15, p.z)); }
    for (const sx of [-1, 1]) bed(g, -door + sx * (W / 2 - .6), 1.1, 13, 1.1);
    for (let k = 0; k < 16; k++) { const u = rand(-U1 * .7, U1 * .7), v = rand(-7, -2.4), y = burrowH(h, u, v); if (y < .8) continue; const p = at_(u, v, y); bloom(p.x, p.y + .1, p.z, cs[(k + i) % 6], .09); }   // (flowers in the turf of the roof)
  };
  const ironM_ = lam(0x2a2a20);
  Y.homes.forEach((h, i) => {
    burrow(h); const ds = h.s - Math.sin(h.f) * h.door, dx = h.x + Math.cos(h.f) * h.door, n = Math.round(Math.hypot(h.to[0] - ds, h.to[1] - dx) / .75); for (let k = 2; k < n - 2; k++) { const t = k / n, s = lerp(ds, h.to[0], t), x = lerp(dx, h.to[1], t); if (Y.homes.some(o => o !== h && Math.hypot(o.cs - s, o.cx - x) < 8.5) || Y.roads.some(R_ => R_.some(q => Math.hypot(q[0] - s, q[1] - x) < q[3] + .2)) || Y.plazas.some(p => Math.hypot(p.s - s, p.x - x) < p.r - 1)) continue; const q = tw(s, x, at(s, x) + .05), r = rand(.28, .42); stones.push([q.x, q.y, q.z, r, .1, r * rand(.8, 1)]); }
  });
  // low stone garden walls and lamp posts along the lane; wooden fences along the ridges
  { const SK = stoneKit(sky, [0xb8a890, 0xa89880, 0x94866e], Y.blocks), free = (s, x) => Math.abs(s - shireRiv(x)) > 11.5 && !Y.plazas.some(p => Math.hypot(s - p.s, x - p.x) < p.r + 2) && !Y.homes.some(h => Math.hypot(h.cs - s, h.cx - x) < 7.6) && !Y.spur.some(q => Math.hypot(q[0] - s, q[1] - x) < 3) && Math.hypot(s - Y.party.s, x - Y.party.x) > 20;
    for (const side of [-1, 1]) { const edge = i => { const [s, x, , hw] = Y.path[i], n = Y.path[Math.min(i + 1, Y.path.length - 1)], p = Y.path[Math.max(0, i - 1)], a = Math.atan2(n[1] - p[1], n[0] - p[0]); return [s - Math.sin(a) * side * (hw + 1.3), x + Math.cos(a) * side * (hw + 1.3)]; };
      for (let i = 10; i < Y.path.length - 18; i += 2) { let j = i; while (j < Y.path.length - 10 && j - i < 26 && free(...edge(j))) j += 2; if (j - i < 8 || (side > 0) === ((i / 30 | 0) % 2 === 0)) { i = Math.max(i, j); continue; } for (let k = i; k + 2 <= j; k += 2) { const A = edge(k), E = edge(k + 2); SK.line(A[0], A[1], E[0], E[1], (s, x) => at(s, x) - .1, .95, .6, {}); } for (const k of [i, j]) { const [s, x] = edge(k), y = at(s, x); SK.put(s, x, y + .6, .95, 1.5, .95, 0); SK.put(s, x, y + 1.45, 1.2, .24, 1.2, 0); const q = tw(s, x, y + 1.6); bushes.push([q.x, q.y + .2, q.z, .45, .4, .45]); for (let f = 0; f < 10; f++) bloom(q.x + rand(-.4, .4), q.y + rand(.3, .6), q.z + rand(-.4, .4), cs[(k + f) % 6], .09); } i = j + 14; } }
    // the gate into Hobbiton: two little round towers of the same stone under thatch, an arch between
    { const q = Y.path[24], n = Y.path[28], a = Math.atan2(n[1] - q[1], n[0] - q[0]), th = surf(rep(TX.sThatch || TX.lush, 2, 1), { sky, rough: 1, bump: 3.5, env: .04 }); for (const sd of [-1, 1]) { const s = q[0] - Math.sin(a) * sd * 4.6, x = q[1] + Math.cos(a) * sd * 4.6, y = at(s, x), top = SK.tower(s, x, y - .4, [[1.2, 3.4]], { cren: false, win: false }), p = tw(s, x, top); part(new THREE.ConeGeometry(1.75, 2.1, 16), th, scene, p.x, p.y + 1.2, p.z); const gl = glowSprite(0xffc870, 1.6, .5); tw(s - Math.cos(a) * 1.7, x - Math.sin(a) * 1.7, y + 2.6, gl.position); scene.add(gl); } for (const o of [-.3, .3]) SK.arch(q[0] + Math.cos(a) * o, q[1] + Math.sin(a) * o, at(q[0], q[1]), a + Math.PI, 3, 4.6, 0); for (let k = 0; k <= 16; k++) { const e = k / 16 * Math.PI, al = Math.cos(e) * 3.5, p = tw(q[0] - Math.sin(a) * al, q[1] + Math.cos(a) * al, at(q[0], q[1]) + 1.7 + Math.sin(e) * 3.6); bushes.push([p.x, p.y, p.z, .4, .28, .4]); bloom(p.x + rand(-.3, .3), p.y + .25, p.z + rand(-.3, .3), cs[k % 6], .12); } }
    SK.flush();    for (let i = 20; i < Y.path.length - 8; i += 34) { const [s, x, , hw] = Y.path[i], a = Math.atan2(Y.path[i + 1][1] - Y.path[i - 1][1], Y.path[i + 1][0] - Y.path[i - 1][0]), side = i % 68 ? 1 : -1, ps = s - Math.sin(a) * side * (hw + .6), px = x + Math.cos(a) * side * (hw + .6); if (Math.abs(ps - shireRiv(px)) < 11.5) continue; const q = tw(ps, px, at(ps, px)), ovl = null; if (!ovl) { part(GEO.cyl, dark, scene, q.x, q.y + 1.2, q.z, .07, 2.4, .07); part(GEO_BOX, lam(0x2a2a20), scene, q.x, q.y + 2.5, q.z, .3, .34, .3); } const gl = glowSprite(0xffc870, 1, .45); gl.position.set(q.x, q.y + (ovl ? 2.9 : 2.5), q.z); scene.add(gl); }   /* (Overlord's lantern posts, where it has them) */
    const ovF = [], ovFL = ovF.map(() => []);   /* (Overlord's wooden fence, some of it under ivy, in place of the built posts and rails) */
    const posts = [], rails = [], fenceRun = (pts) => { if (ovF.length) { for (let k = 0; k < pts.length - 1; k++) { const [s0, x0] = pts[k], [s1, x1] = pts[k + 1], n = Math.max(1, Math.round(Math.hypot(s1 - s0, x1 - x0) / 4.6)); for (let j = 0; j < n; j++) { const sa = lerp(s0, s1, j / n), xa = lerp(x0, x1, j / n), sb = lerp(s0, s1, (j + 1) / n), xb = lerp(x0, x1, (j + 1) / n), a = tw(sa, xa, 0), b = tw(sb, xb, 0), sm = (sa + sb) / 2, xm = (xa + xb) / 2, m = tw(sm, xm, at(sm, xm) - .1); ovFL[(k + j) % 3 === 2 ? ovF.length - 1 : 0].push([m.x, m.y, m.z, Math.hypot(b.x - a.x, b.z - a.z) * 1.03, Math.atan2(-(b.z - a.z), b.x - a.x)]); } } return; } for (let k = 0; k < pts.length - 1; k++) { const [s0, x0] = pts[k], [s1, x1] = pts[k + 1], n = Math.round(Math.hypot(s1 - s0, x1 - x0) / 2.6); for (let j = 0; j < n; j++) { const a = tw(lerp(s0, s1, j / n), lerp(x0, x1, j / n), 0), b = tw(lerp(s0, s1, (j + 1) / n), lerp(x0, x1, (j + 1) / n), 0), ya = at(lerp(s0, s1, j / n), lerp(x0, x1, j / n)), yb = at(lerp(s0, s1, (j + 1) / n), lerp(x0, x1, (j + 1) / n)); posts.push([a.x, ya + .6, a.z, .09, 1.3, .09, 0]); for (const h of [.55, 1]) { const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, my = (ya + yb) / 2 + h; rails.push([mx, my, mz, Math.hypot(b.x - a.x, b.z - a.z) + .1, .07, .06, Math.atan2(-(b.z - a.z), b.x - a.x)]); } } } };
    fenceRun([[62, -46], [66, -20], [68, 8], [62, 34], [52, 58]]); fenceRun([[-8, 50], [8, 64], [30, 68]]); fenceRun([[-58, -64], [-40, -60], [-20, -66], [2, -68]]);
    instanced(new THREE.CylinderGeometry(1, 1, 1, 6), wood, posts); instanced(GEO_BOX, wood, rails); ovF.forEach((n, i) => propScatter(n, ovFL[i], 'w')); }
  // --- little makers for the inn, the party and Bag End ---
  const canvasM = (w, h, draw) => { const t = mkTex(w, h, draw, false); t.magFilter = THREE.LinearFilter; return ps1(new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide })); };
  const thatchM = surf(rep(TX.sThatch, 1, 1), { sky, rough: 1, bump: 3.5, env: .04, side: THREE.DoubleSide }), planks = surf(rep(TX.sPlank, 1, 1), { sky, color: 0xb89a70, rough: .9, bump: 2 }), ironM = lam(0x2a2a20), clothM = lam(0xf4efe0), hoopM = lam(0x3a3a34);
  const slopes = (w, d, h, u = .3) => { const hw = w / 2, hd = d / 2, g = new THREE.BufferGeometry(), v = [-hw, 0, hd, hw, 0, hd, hw, h, 0, -hw, 0, hd, hw, h, 0, -hw, h, 0, hw, 0, -hd, -hw, 0, -hd, -hw, h, 0, hw, 0, -hd, -hw, h, 0, hw, h, 0], sl = Math.hypot(hd, h) * u, wu = w * u; g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, wu, 0, wu, sl, 0, 0, wu, sl, 0, sl, 0, 0, wu, 0, wu, sl, 0, 0, wu, sl, 0, sl], 2)); g.computeVertexNormals(); return g; };   // (the two slopes of a gable roof, ridge along x)
  const gable = (w, d, h) => { const hd = d / 2, g = new THREE.BufferGeometry(), hw = w / 2, v = [hw, 0, hd, hw, 0, -hd, hw, h, 0, -hw, 0, -hd, -hw, 0, hd, -hw, h, 0, -hw, 0, hd, hw, 0, hd, hw, h, 0, -hw, 0, hd, hw, h, 0, -hw, h, 0, hw, 0, -hd, -hw, 0, -hd, -hw, h, 0, hw, 0, -hd, -hw, h, 0, hw, h, 0]; g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(v.map((q, i) => q * .4).filter((q, i) => i % 3 !== 1), 2)); g.computeVertexNormals(); return g; };   // (the wall under them, closing the gable ends)
  const barrel = (g, x, y, z, sc = 1) => { const b = part(new THREE.CylinderGeometry(.34 * sc, .34 * sc, .95 * sc, 12), wood, g, x, y + .48 * sc, z); const mid = part(new THREE.CylinderGeometry(.41 * sc, .41 * sc, .5 * sc, 12), wood, g, x, y + .48 * sc, z); for (const h of [.14, .82]) part(new THREE.CylinderGeometry(.37 * sc, .37 * sc, .05 * sc, 12), hoopM, g, x, y + h * sc, z); return [b, mid]; };
  const mug = (g, x, y, z) => { part(new THREE.CylinderGeometry(.06, .06, .15, 7), lam(0x8a6a3a), g, x, y + .075, z); part(new THREE.CylinderGeometry(.062, .062, .035, 7), clothM, g, x, y + .16, z); };
  const benchTable = (g, x, z, len, cloth) => {   // a trestle table with benches along it, and what's on it
    part(GEO_BOX, wood, g, x, .76, z, len, .08, 1.05); for (const sx of [-1, 1]) for (const sz of [-1, 1]) part(GEO_BOX, dark, g, x + sx * (len / 2 - .4), .37, z + sz * .36, .1, .74, .1);
    if (cloth) { part(GEO_BOX, clothM, g, x, .79, z, len + .08, .03, 1.2); for (const sz of [-1, 1]) part(GEO_BOX, clothM, g, x, .66, z + sz * .6, len + .08, .28, .03); }
    for (const sz of [-1, 1]) { part(GEO_BOX, wood, g, x, .44, z + sz * .92, len - .2, .07, .32); for (const sx of [-1, 0, 1]) part(GEO_BOX, dark, g, x + sx * (len / 2 - .6), .21, z + sz * .92, .08, .42, .26); }
    const n = Math.floor(len / .9); for (let k = 0; k < n; k++) { const px = x - len / 2 + (k + .5) * len / n; mug(g, px, .8, z + (k % 2 ? .3 : -.3)); if (k % 3 === 0) part(new THREE.CylinderGeometry(.2, .22, .08, 12), lam(0xc89040), g, px + .2, .85, z); if (k % 3 === 1) part(new THREE.SphereGeometry(.14, 8, 6), lam(0xa8682a), g, px, .92, z); if (k % 3 === 2) part(new THREE.SphereGeometry(.16, 8, 5), lam(0xe08a20), g, px, .94, z - .05); } };
  const worldAt = (g, lx, lz) => { const p = g.localToWorld(new V3(lx, 0, lz)); p.y = T_at(p); return p; };
  const garden = (g, lx, lz, rx, rz, n, cols, tall) => { for (let k = 0; k < n; k++) { const a = rand(0, TAU), r = Math.sqrt(Math.random()), p = worldAt(g, lx + Math.cos(a) * r * rx, lz + Math.sin(a) * r * rz); bloom(p.x, p.y + rand(.3, tall ? 1.1 : .7), p.z, cols[k % cols.length], rand(.07, .12)); if (k % 3 === 0) bushes.push([p.x, p.y + .2, p.z, rand(.3, .55), rand(.28, .5), rand(.3, .55)]); if (k % 5 === 0) spikes.push([p.x, p.y + .45, p.z, .05, rand(.8, 1.5), .05, rand(0, 3)]); } };
  const spikes = [];
  const lamp = (g, x, y, z, h = 2.4) => { part(GEO.cyl, dark, g, x, y + h / 2, z, .06, h, .06); part(GEO_BOX, ironM, g, x, y + h + .1, z, .26, .32, .26); const gl = glowSprite(0xffc870, 1, .5); gl.position.set(x, y + h + .1, z); g.add(gl); };
  // --- the Green Dragon, in the same hand as the hobbit holes: stone below, cream plaster and dark timber above, a deep thatch, a round green door in a brick arch,
  //     a painted sign on a post, and tables out in front by the pond ---
  { const I = Y.inn, g = new THREE.Group(); place(g, I.s, I.x, I.y, Math.PI); scene.add(g); g.updateMatrixWorld(true);
    // (with Overlord's models here: its own inn, the Spree's, stands where the built one would)
    const ovInn = null;
    if (ovInn) {   // the built inn's walls, porch and brewhouse give way to one wall round Overlord's inn, as it stands
      for (let k = Y.blocks.length - 1; k >= 0; k--) if (Y.blocks[k][7] === 'inn') Y.blocks.splice(k, 1);
      const b = new THREE.Box3().setFromObject(ovInn.g), p = toTrack(b.min), q = toTrack(b.max); Y.blocks.push([Math.min(p.s, q.s) + 1, Math.max(p.s, q.s) - 1, Math.min(p.x, q.x) + 1, Math.max(p.x, q.x) - 1, I.y + 9, 'wall', -10]); }
    if (!ovInn) {
    part(GEO_BOX, stoneM, g, 0, 1.15, -4, 15, 2.3, 8); part(GEO_BOX, plasterM, g, 0, 3.2, -4, 15, 1.9, 8);
    part(gable(15, 8, 3.5), plasterM, g, 0, 4.15, -4); part(slopes(16.8, 10.2, 4.3), thatchM, g, 0, 3.75, -4);
    part(GEO_BOX, thatchM, g, 0, 8.08, -4, 17, .35, .9);   // (the ridge roll)
    for (const zz of [.04, -8.04]) { for (const y of [2.3, 4.12]) part(GEO_BOX, dark, g, 0, y, zz, 15.1, .2, .12); for (let k = -3; k <= 3; k++) part(GEO_BOX, dark, g, k * 2.4, 3.2, zz, .2, 1.9, .12); for (let k = -3; k < 3; k++) { const d = part(GEO_BOX, dark, g, (k + .5) * 2.4, 3.2, zz, .13, 2.5, .08); d.rotation.z = (k % 2 ? 1 : -1) * .78; } }
    for (const sx of [-1, 1]) { const zt = 7.54 * sx; part(GEO_BOX, dark, g, zt, 3.2, -.05, .14, 1.9, .2); part(GEO_BOX, dark, g, zt, 3.2, -7.95, .14, 1.9, .2); part(GEO_BOX, dark, g, zt, 3.2, -4, .14, 1.9, .2); }
    // the porch, gabled, its thatch running back into the roof
    part(GEO_BOX, stoneM, g, 0, 1.55, 1.5, 5.6, 3.1, 3); part(GEO_BOX, plasterM, g, 0, 3.55, 1.5, 5.6, .9, 3);
    { const inner = part(gable(3, 5.6, 2.4), plasterM, g, 0, 4, 1.5); inner.rotation.y = Math.PI / 2; const r = part(slopes(4.6, 6.8, 2.9), thatchM, g, 0, 3.72, 1.6); r.rotation.y = Math.PI / 2; part(GEO_BOX, dark, g, 0, 4, 3.02, 5.7, .2, .1); }
    { const dy = 1.15, dr = 1.05, dz = 3.02; part(new THREE.CircleGeometry(dr, 26), lam(0x1e6a44), g, 0, dy, dz); for (let k = -2; k <= 2; k++) { const px = k * dr * .38; part(GEO_BOX, lam(0x14482e), g, px, dy, dz + .01, .03, Math.sqrt(dr * dr - px * px) * 1.92, .015); } part(GEO.sph, knobM, g, 0, dy, dz + .08, .09, .09, .07); bricks(g, 0, dy, dz, dr + .17, 20, .3, .24); for (let k = 0; k < 2; k++) part(new THREE.CylinderGeometry(dr * 1.25 - k * .22, dr * 1.25 - k * .22, .16, 18, 1, false, -Math.PI / 2, Math.PI), stoneM, g, 0, .14 - k * .13, 3.1 + k * .3); }
    // its name over the door, and the windows, round and warm
    { const nm = canvasM(320, 64, c => { c.fillStyle = '#16402a'; c.fillRect(0, 0, 320, 64); c.strokeStyle = '#d8b050'; c.lineWidth = 4; c.strokeRect(5, 5, 310, 54); c.fillStyle = '#f0d880'; c.font = "bold 34px Georgia, serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('The Green Dragon', 160, 34); }); part(new THREE.PlaneGeometry(4.2, .8), nm, g, 0, 3.32, 3.07); }
    for (const x of [-6, -3.7, 3.7, 6]) { part(new THREE.CircleGeometry(.56, 18), winM, g, x, 1.3, .03); part(GEO_BOX, dark, g, x, 1.3, .05, .05, 1.1, .03); part(GEO_BOX, dark, g, x, 1.3, .05, 1.1, .05, .03); bricks(g, x, 1.3, .02, .68, 15, .2, .2); part(GEO_BOX, dark, g, x, .58, .16, 1.2, .13, .3); for (let k = 0; k < 8; k++) { const b = g.localToWorld(new V3(x - .49 + k * .14, .7, .2)); bloom(b.x, b.y, b.z, cs[(k + (x > 0 ? 1 : 3)) % 6], .08); } }
    for (const x of [-5.4, 5.4]) { const dm = part(gable(1.5, 1.7, .9), plasterM, g, x, 5.3, -.2); dm.rotation.y = Math.PI / 2; const rr = part(slopes(2.5, 2.1, 1.05), thatchM, g, x, 5.22, -.1); rr.rotation.y = Math.PI / 2; part(new THREE.CircleGeometry(.34, 14), winM, g, x, 5.65, .55); }
    // the great chimney, and the brewhouse on the side with its own roof
    { const c = g.localToWorld(new V3(-5.5, 0, -6)); part(GEO_BOX, stoneM, scene, c.x, I.y + 5.6, c.z, 1.5, 11, 1.5); part(GEO_BOX, brickM, scene, c.x, I.y + 11.4, c.z, 1.1, .9, 1.1); Y.chimneys.push(new V3(c.x, I.y + 12, c.z)); }
    part(GEO_BOX, stoneM, g, 10.5, 1.5, -4, 6, 3, 6); part(gable(6, 6, 2), plasterM, g, 10.5, 3, -4); part(slopes(7, 7.4, 2.45), thatchM, g, 10.6, 2.72, -4);
    for (const [x, z, y] of [[9, -.5, 0], [10, -.5, 0], [11, -.5, 0], [9.5, -.5, .95], [10.5, -.5, .95], [12.2, -.6, 0]]) barrel(g, x, y, z, .95);
    }
    // the sign on its post, the green dragon on it
    { part(GEO.cyl, dark, g, -6.6, 2.1, 5.2, .1, 4.2, .1); part(GEO_BOX, dark, g, -5.9, 4, 5.2, 1.5, .1, .1); const sg = canvasM(128, 160, c => { c.fillStyle = '#d8c490'; c.fillRect(0, 0, 128, 160); c.strokeStyle = '#3a2410'; c.lineWidth = 6; c.strokeRect(4, 4, 120, 152); c.fillStyle = '#1f7a3e'; c.beginPath(); c.moveTo(24, 110); c.bezierCurveTo(30, 66, 52, 88, 58, 60); c.bezierCurveTo(60, 40, 76, 28, 96, 34); c.lineTo(108, 42); c.lineTo(92, 48); c.lineTo(100, 56); c.lineTo(84, 54); c.bezierCurveTo(74, 74, 96, 92, 84, 112); c.lineTo(92, 122); c.lineTo(74, 118); c.lineTo(68, 126); c.lineTo(58, 114); c.bezierCurveTo(50, 118, 44, 128, 26, 124); c.lineTo(14, 132); c.closePath(); c.fill(); c.fillStyle = '#2a9a50'; c.beginPath(); c.moveTo(58, 74); c.lineTo(30, 44); c.lineTo(38, 72); c.lineTo(22, 66); c.lineTo(46, 92); c.closePath(); c.fill(); c.fillStyle = '#ffd040'; c.fillRect(88, 38, 4, 4); c.fillStyle = '#3a2410'; c.font = 'bold 15px Georgia, serif'; c.textAlign = 'center'; c.fillText('GREEN DRAGON', 64, 150); }); part(new THREE.PlaneGeometry(1.15, 1.45), sg, g, -5.5, 3.1, 5.2); }
    // flagstones, the tables, a low wall along the pond
    const flags = [], walls = [], cap = []; for (let k = 0; k < 170; k++) { const lx = rand(-8.5, 8.5), lz = rand(3.6, 10.5), p = worldAt(g, lx, lz), r = rand(.28, .5); flags.push([p.x, p.y + .05, p.z, r, .06, r * rand(.8, 1)]); } instanced(new THREE.CylinderGeometry(1, 1.04, 1, 8), stoneM, flags);
    for (const [s, x] of I.ale) { const q = tw(s, x, I.y), t = new THREE.Group(); t.position.copy(q); scene.add(t); benchTable(t, 0, 0, 2.8, false); t.updateMatrixWorld(true); const lm = glowSprite(0xffc070, 1.6, .25); lm.position.set(0, 1.5, 0); t.add(lm); }
    for (const x of [-9, 8]) lamp(g, x, 0, 5.5);
    for (let k = -4; k <= 4; k++) { if (k === 0) continue; const p = worldAt(g, k * 2.3, 11.6); walls.push([p.x, p.y + .25, p.z, 2.34, .8, .6]); cap.push([p.x, p.y + .69, p.z, 2.4, .1, .72]); } instanced(GEO_BOX, stoneM, walls); instanced(GEO_BOX, stoneM, cap);
    for (const [lx, lz] of [[-10, 2], [9, 3]]) garden(g, lx, lz, 1.8, 1.8, 26, [0xffd040, 0xff6a9a, 0xffffff]);
    { const gl = glowSprite(0xffc070, 8, .22); gl.position.set(0, 2.2, 5); g.add(gl); } }
  // the mill on the Water
  // (stone and slate like the rest of the village's walls, a water-wheel on the side over the Water)
  { const [s, x] = Y.mill, y = at(s + 4, x), MK = stoneKit(sky, [0xb8a890, 0xa89880, 0x94866e], Y.blocks); MK.house(s + .7, x, 8, 6, 5, 0, y - .2, 0x9a5a34); MK.flush(); const w = new THREE.Group(); place(w, s - 3.5, x, .7, Math.PI); scene.add(w); TH.mill = w; w.userData.keep = true; for (const o of [-.6, .6]) { const r = part(new THREE.TorusGeometry(2.2, .12, 6, 22), dark, w, 0, 0, o); } for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, b = part(GEO_BOX, wood, w, Math.cos(a) * 2.25, Math.sin(a) * 2.25, 0, .1, .7, 1.3); b.rotation.z = a; if (k < 6) { const p = part(GEO_BOX, dark, w, 0, 0, .6, 4.3, .12, .1); p.rotation.z = a; } } part(GEO_BOX, dark, scene, ...tw(s - 2.8, x, .7).toArray(), .3, .3, 2.6); }
  // big leafy oaks: a thick trunk, boughs, and clumps of leaves, lighter on top
  const leafA = [], leafB = [], leafC = [], barkM = surf(TX.rock, { sky, color: 0x6a5238, rough: .95, bump: 3 });
  const oak = (s, x, sz, clumps = 34) => { const y = at(s, x), q = tw(s, x, y), h = (clumps > 100 ? 3.7 : 5.4) * sz; part(new THREE.CylinderGeometry(.42 * sz, .78 * sz, h, 9), barkM, scene, q.x, q.y + h / 2 - .1, q.z);
    const nb = Math.max(5, clumps / 12 | 0); for (let k = 0; k < nb; k++) { const a = rand(0, TAU), b = part(new THREE.CylinderGeometry(.14 * sz, .32 * sz, 3.2 * sz, 6), barkM, scene, q.x + Math.cos(a) * 1.1 * sz, q.y + h + .5 * sz, q.z + Math.sin(a) * 1.1 * sz); b.rotation.set(Math.sin(a) * .9, 0, -Math.cos(a) * .9); }
    const big = clumps > 34; for (let k = 0; k < clumps; k++) { const a = rand(0, TAU), r = Math.sqrt(Math.random()) * 3.9 * sz, ly = h + rand(.4, 4.4) * sz - r * .24, sc = rand(.8, 1.45) * sz * (big ? .62 : 1); (ly > h + 3 * sz ? leafA : k % 2 ? leafB : leafC).push([q.x + Math.cos(a) * r, q.y + ly, q.z + Math.sin(a) * r, sc, sc * .8, sc]); } };
  // --- Bilbo's Party Field: the Party Tree in the middle with lanterns hung from it, bunting from pole to pole all round, a great striped marquee and a smaller one,
  //     long tables under cloths with benches and the food out, a bandstand with a dance floor, Gandalf's firework cart, and a banner across the lane at the way in ---
  { const F = Y.party, g = new THREE.Group(); place(g, F.s, F.x, F.y); scene.add(g); g.updateMatrixWorld(true);
    const polar = (a, r) => [F.s + Math.cos(a) * r, F.x + Math.sin(a) * r];
    propOne('ov_partytree_new', F.s, F.x, F.y - .1, 0, 17, 'h') || oak(F.s, F.x, 2, 110);
    { const c = tw(F.s, F.x, F.y); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, sb = part(GEO_BOX, wood, scene, c.x + Math.cos(a) * 2.25, c.y + .46, c.z + Math.sin(a) * 2.25, .95, .08, .42); sb.rotation.y = -a; } }   // (a bench all round the trunk)
    // bunting and lanterns
    const flagCols = [0xd8362a, 0xf0c020, 0x2a7ad8, 0x30a050, 0xf08a20, 0xf4efe0], tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, 0, -1, 0], 3)); tri.computeVertexNormals();
    const fl = flagCols.map(() => []), cord = [], globes = [], paper = [0xffc860, 0xff9a50, 0xfff0a0, 0xff7a70];
    const stringUp = (A, B, sag, lanterns) => { const dx = B.x - A.x, dz = B.z - A.z, L_ = Math.hypot(dx, dz), n = Math.max(4, Math.round(L_ / .62)), ry = Math.atan2(-dz, dx); for (let k = 0; k <= n; k++) { const t = k / n, y = lerp(A.y, B.y, t) - Math.sin(t * Math.PI) * sag, px = A.x + dx * t, pz = A.z + dz * t; if (k < n) { const t2 = (k + 1) / n, y2 = lerp(A.y, B.y, t2) - Math.sin(t2 * Math.PI) * sag; cord.push([px + dx / n / 2, (y + y2) / 2, pz + dz / n / 2, L_ / n + .03, .025, .025, ry]); } if (lanterns) { if (k % 3 === 1) { globes.push([px, y - .2, pz, .16, .19, .16, k]); } } else fl[k % 6].push([px, y, pz, .34, .44, .34, ry]); } };
    const poles = []; for (let a = 2.05; a < TAU + .6; a += .62) { const [s, x] = polar(a, 12.8); poles.push(tw(s, x, F.y + 4.3)); part(GEO.cyl, dark, scene, ...tw(s, x, F.y + 2.15).toArray(), .08, 4.3, .08); part(GEO.sph, lam(0xd8b050), scene, ...tw(s, x, F.y + 4.4).toArray(), .12, .12, .12); }
    for (let k = 0; k < poles.length - 1; k++) stringUp(poles[k], poles[k + 1], .8, false);
    const hub = tw(F.s, F.x, F.y + 6.8); for (let k = 0; k < poles.length; k += 2) stringUp(hub, poles[k], 1.5, true);
    for (const [a, r, h] of [[0, 3.6, 6.3], [1, 4, 6.6], [2.1, 3.2, 6.2], [3.2, 3.8, 6.5], [4.3, 4.2, 6.6], [5.4, 3.4, 6.3]]) { const [s, x] = polar(a, r), p = tw(s, x, F.y + h); globes.push([p.x, p.y, p.z, .18, .22, .18, 0]); }
    flagCols.forEach((c, i) => instanced(tri, lam(c, { side: THREE.DoubleSide }), fl[i])); instanced(GEO_BOX, lam(0x4a3a28), cord);
    paper.forEach((c, i) => { const list = globes.filter((_, k) => k % paper.length === i); if (list.length) instanced(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: c }), list); });
    globes.forEach((p, k) => { if (k % 4 === 0) { const gl = glowSprite(0xffc070, 1.5, .35); gl.position.set(p[0], p[1], p[2]); scene.add(gl); } });
    // the marquees: striped canvas on poles, open all round so you walk straight in
    const stripes = (a, b) => { const t = mkTex(256, 64, c => { for (let k = 0; k < 16; k++) { c.fillStyle = k % 2 ? a : b; c.fillRect(k * 16, 0, 16, 64); } }); t.magFilter = THREE.LinearFilter; return t; };
    const tent = (s, x, Rr, a, b, pen) => { const t = new THREE.Group(); place(t, s, x, F.y); scene.add(t); const m = ps1(new THREE.MeshLambertMaterial({ map: stripes(a, b), side: THREE.DoubleSide })), wall = Rr > 5 ? 3.3 : 2.8, rise = Rr * .55; part(new THREE.ConeGeometry(Rr, rise, 32, 1, true), m, t, 0, wall + rise / 2, 0); part(new THREE.CylinderGeometry(Rr, Rr, .6, 32, 1, true), m, t, 0, wall - .3, 0); for (let k = 0; k < 16; k++) { const q = k / 16 * TAU; part(GEO_BOX, k % 2 ? lam(new THREE.Color(a).getHex()) : lam(new THREE.Color(b).getHex()), t, Math.cos(q) * Rr, wall - .68, Math.sin(q) * Rr, .55, .18, .55); } for (let k = 0; k < 10; k++) { const q = k / 10 * TAU; part(GEO.cyl, lam(0xe8e0c8), t, Math.cos(q) * (Rr - .1), wall / 2, Math.sin(q) * (Rr - .1), .06, wall, .06); } part(GEO.cyl, lam(0xe8e0c8), t, 0, (wall + rise + .9) / 2, 0, .1, wall + rise + .9, .1); const pf = part(new THREE.ConeGeometry(.3, 1.3, 3), lam(new THREE.Color(pen).getHex(), { side: THREE.DoubleSide }), t, .6, wall + rise + .6, 0); pf.rotation.z = -Math.PI / 2; pf.scale.z = .08; const gl = glowSprite(0xffd890, Rr * 1.5, .16); gl.position.y = wall - 1; t.add(gl); return t; };
    tent(25, -45, 6.6, '#c83a2a', '#f4efe0', '#f0c020'); tent(4, -26, 4.2, '#2a7a50', '#f4efe0', '#d8362a');
    { const inTent = new THREE.Group(); place(inTent, 25, -45, F.y); scene.add(inTent); for (const [x, z] of [[-3.8, 3.2], [3.8, 3.2], [-3.8, -3.2], [3.8, -3.2]]) barrel(inTent, x, 0, z, 1); }
    // the long tables
    F.tables.forEach(([s, x]) => { const t = new THREE.Group(); place(t, s, x, F.y, Math.PI / 2); scene.add(t); t.rotation.y = 0; t.position.copy(tw(s, x, F.y)); benchTable(t, 0, 0, 9, true); });
    // the bandstand and the dance floor before it
    { const [s, x] = F.stage, b = new THREE.Group(); place(b, s, x, F.y, Math.atan2(F.x - x, F.s - s)); scene.add(b); part(new THREE.CylinderGeometry(3.2, 3.4, .34, 14), planks, b, 0, .17, 0); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; part(GEO.cyl, dark, b, Math.cos(a) * 3, 1.9, Math.sin(a) * 3, .08, 3.2, .08); } const r = part(new THREE.ConeGeometry(4, 1.8, 16, 1, true), ps1(new THREE.MeshLambertMaterial({ map: stripes('#2a60b0', '#f0c020'), side: THREE.DoubleSide })), b, 0, 4.2, 0); r.rotation.y = .2; for (const [lx, lz] of [[-1.2, -1.2], [1.2, -1.2], [0, -1.8]]) barrel(b, lx, .34, lz, .7);
      const dq = tw(s + Math.cos(Math.atan2(F.x - x, F.s - s)) * 6.8, x + Math.sin(Math.atan2(F.x - x, F.s - s)) * 6.8, F.y + .05); part(new THREE.CylinderGeometry(3.7, 3.7, .08, 22), planks, scene, dq.x, dq.y, dq.z); }
    // Gandalf's firework cart, its rockets standing ready, with kegs and hay about the field
    { const c = new THREE.Group(); const [s, x] = polar(.15, 15.5); place(c, s, x, F.y, Math.PI + .3); scene.add(c); part(GEO_BOX, wood, c, 0, .95, 0, 2, .6, 3.4); part(GEO_BOX, dark, c, 0, .62, 0, 2.2, .12, 3.6); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = part(new THREE.CylinderGeometry(.5, .5, .1, 14), dark, c, sx * 1.15, .5, sz * 1.1); w.rotation.z = Math.PI / 2; } const sh = part(GEO_BOX, dark, c, 0, .85, 2.7, .12, .1, 2); sh.rotation.x = .25; const rc = [0xd8362a, 0x2a7ad8, 0xf0c020, 0x30a050]; for (let k = 0; k < 14; k++) { const lx = rand(-.75, .75), lz = rand(-1.4, 1.4), h = rand(.8, 1.5); part(GEO.cyl, lam(rc[k % 4]), c, lx, 1.25 + h / 2, lz, .07, h, .07); part(GEO.cone, lam(0xe8e0c8), c, lx, 1.3 + h, lz, .08, .2, .08); }
      const sg = canvasM(200, 80, q => { q.fillStyle = '#2a2a50'; q.fillRect(0, 0, 200, 80); q.fillStyle = '#ffe080'; q.font = 'bold 26px Georgia, serif'; q.textAlign = 'center'; q.fillText('G', 100, 32); q.font = 'bold 19px Georgia, serif'; q.fillText('FIREWORKS', 100, 62); }); part(new THREE.PlaneGeometry(1.9, .76), sg, c, 0, 1.0, -1.72); }
    for (const [a, r] of [[2.95, 11.5], [3.25, 11.5], [-1.1, 11.3], [-.25, 11.2]]) { const [s, x] = polar(a, r); const q = new THREE.Group(); place(q, s, x, F.y); scene.add(q); barrel(q, 0, 0, 0, 1); barrel(q, .75, 0, .1, 1); barrel(q, .35, .95, .05, 1); }
    { const hay = []; for (const [a, r] of [[1.9, 15], [2.35, 19], [-1.55, 18.5], [-2.3, 18]]) { const [s, x] = polar(a, r), p = tw(s, x, F.y + .4); hay.push([p.x, p.y, p.z, 1.3, .8, .8, a], [p.x + .3, p.y + .8, p.z + .1, 1.3, .8, .8, a + .4]); } instanced(GEO_BOX, surf(rep(TX.sThatch, 1, 1), { sky, rough: 1, bump: 3 }), hay); }
    garden(g, -12, 16, 2.5, 2.5, 26, [0xffffff, 0xff6a9a, 0xffd040]); garden(g, 16, 8, 3, 2, 26, [0x9a5ae0, 0xffd040, 0xffffff]);
    // the banner across the lane at the way in
    { const q = Y.path[F.gate], pv = Y.path[Math.max(0, F.gate - 8)], a = Math.atan2(pv[1] - q[1], pv[0] - q[0]), b = new THREE.Group(); place(b, q[0], q[1], at(q[0], q[1]), a); scene.add(b); for (const sx of [-1, 1]) { part(GEO.cyl, dark, b, sx * 3.9, 2.8, 0, .14, 5.6, .14); part(GEO.sph, lam(0xd8b050), b, sx * 3.9, 5.7, 0, .2, .2, .2); }
      const bn = canvasM(512, 64, c => { c.fillStyle = '#7a1e20'; c.fillRect(0, 0, 512, 64); c.strokeStyle = '#e8c050'; c.lineWidth = 4; c.strokeRect(5, 5, 502, 54); c.fillStyle = '#f8e090'; c.font = 'bold 32px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Happy Birthday Bilbo  ·  111', 256, 34); }); part(new THREE.PlaneGeometry(7.6, .95), bn, b, 0, 4.9, 0); } }
  // --- Bag End, at the end of the lane, as it's meant to be: dug into the front of the long Hill under the great tree. A wide cream face under a brow of turf, its big round
  //     green door standing open on the panelled hall, a brick arch and timber frame round it, round brick-edged windows with boxes of flowers, a lantern over the door and pots
  //     beside it; stepping stones down through a thick flower garden to the steps in the curved stone wall, with the lamp, the bench and the famous notice on the way ---
  { const B = Y.bag, g = new THREE.Group(), W = B.W, H = 5.3, dr = 1.6, dy = dr + .2, wx = 3.5, wy = 1.95, wr = .85; place(g, B.s, B.x, B.y, Math.PI); scene.add(g); g.updateMatrixWorld(true);
    const face = new THREE.Shape(); face.moveTo(-W / 2, -.5); face.lineTo(W / 2, -.5); face.lineTo(W / 2, H * .5); face.bezierCurveTo(W / 2, H + .75, -W / 2, H + .75, -W / 2, H * .5); face.closePath();
    const hole_ = (cx, cy, r) => { const q = new THREE.Path(); q.absarc(cx, cy, r, 0, TAU, false); face.holes.push(q); }; hole_(0, dy, dr); hole_(-wx, wy, wr); hole_(wx, wy, wr);
    const faceG = new THREE.ExtrudeGeometry(face, { depth: .4, bevelEnabled: false, curveSegments: 28 }); part(faceG, surf(rep(TX.plaster, .35, .35), { sky, color: 0xfff4dc, rough: .95, bump: .8, env: .05 }), g, 0, 0, -.4);
    // the turf: a brow over the face and the Hill's flesh behind it
    const turfBig = surf(rep(TX.lush, 7, 4), { sky, color: 0xb4dc80, rough: 1, bump: 1, env: .05 }); part(new THREE.SphereGeometry(1, 24, 16), turfBig, g, 0, H + .15, -2.5, W * .54, 1.25, 2.72);
    // the hall inside the open door: round, panelled, lit, a farther round door at its end
    { const hall = lam(0xa87040, { emissive: 0x4a2a10, side: THREE.BackSide }), t = part(new THREE.CylinderGeometry(dr, dr, 2.8, 28, 1, true), hall, g, 0, dy, -1.6); t.rotation.x = Math.PI / 2; part(new THREE.CircleGeometry(dr, 28), lam(0x5a3518, { emissive: 0x2a1408 }), g, 0, dy, -2.98); part(new THREE.CircleGeometry(dr * .55, 22), lam(0x7a4a22, { emissive: 0x3a2008 }), g, 0, dy - .55, -2.96); part(GEO.sph, knobM, g, 0, dy - .55, -2.92, .07, .07, .05); for (const z of [-.9, -1.7, -2.6]) { const rib = part(new THREE.TorusGeometry(dr - .04, .07, 6, 28), dark, g, 0, dy, z); } part(GEO_BOX, planks, g, 0, dy - dr * .9, -1.6, dr * 1.7, .06, 2.8); const gl = glowSprite(0xffc070, 2.6, .28); gl.position.set(0, dy, -2.2); g.add(gl); }
    // the door itself, swung out on its hinge: green planks, a brass knob in the very middle, iron straps
    { const hinge = new THREE.Group(); hinge.position.set(dr - .04, dy, .03); hinge.rotation.y = .92; g.add(hinge); const d = part(new THREE.CylinderGeometry(dr - .05, dr - .05, .11, 30), lam(0x1f7a54), hinge, -dr + .05, 0, 0); d.rotation.x = Math.PI / 2; for (let k = -3; k <= 3; k++) { const px = k * dr * .28; for (const zz of [.065, -.065]) part(GEO_BOX, lam(0x14583a), hinge, -dr + .05 + px, 0, zz, .03, Math.sqrt(Math.max(.02, (dr - .08) * (dr - .08) - px * px)) * 1.96, .012); } part(GEO.sph, knobM, hinge, -dr + .05, 0, .13, .13, .13, .09); for (const y of [-.7, .7]) part(GEO_BOX, ironM, hinge, -.5, y, .07, 1, .08, .02); }
    bricks(g, 0, dy, .01, dr + .24, 34, .46, .3); part(new THREE.TorusGeometry(dr + .03, .05, 6, 30), lam(0x6a4020), g, 0, dy, .03);
    for (let k = 0; k < 3; k++) part(new THREE.CylinderGeometry((dr * 1.3) - k * .24, (dr * 1.3) - k * .24, .15, 24, 1, false, -Math.PI / 2, Math.PI), stoneM, g, 0, .1 - k * .13, .12 + k * .36);   // (the curved doorstep)
    // the timber frame: posts up either side, a great curved beam over the arch and a higher one under the turf, a king-post and braces between them
    for (const sx of [-1, 1]) { part(GEO_BOX, dark, g, sx * (dr + .72), 2.1, .06, .26, 4.3, .2); const br = part(GEO_BOX, dark, g, sx * (dr + .72 + .55), 3.75, .06, .14, 1.6, .15); br.rotation.z = sx * -.7; part(GEO_BOX, stoneM, g, sx * (dr + .72), .12, .08, .46, .42, .34); }
    { const b1 = part(new THREE.TorusGeometry(dr + .75, .13, 7, 26, Math.PI), dark, g, 0, dy, .08); const b2 = part(new THREE.TorusGeometry(4.98, .15, 7, 34, 2.007), dark, g, 0, -.08, .1); b2.rotation.z = .567; part(GEO_BOX, dark, g, 0, dy + dr + 1.1, .08, .2, .9, .16); for (const sx of [-1, 1]) { const st = part(GEO_BOX, dark, g, sx * .78, dy + dr + 1.02, .08, .12, 1.1, .12); st.rotation.z = sx * -.75; } }
    // the lantern over the door, on its iron bracket, and a bell-pull
    { part(GEO_BOX, ironM, g, 0, dy + dr + .68, .3, .05, .05, .55); part(GEO_BOX, ironM, g, 0, dy + dr + .42, .55, .3, .42, .3); part(new THREE.ConeGeometry(.26, .2, 4), ironM, g, 0, dy + dr + .72, .55); const gl = glowSprite(0xffc870, 1.5, .8); gl.position.set(0, dy + dr + .42, .55); g.add(gl); }
    // the round windows: a brick ring, a painted frame, glazing bars, the lamp lit within, a box of flowers below, climbing roses round
    for (const sx of [-1, 1]) { const x = sx * wx; part(new THREE.CircleGeometry(wr, 24), winM, g, x, wy, -.25); bricks(g, x, wy, .01, wr + .14, 22, .28, .22); part(new THREE.TorusGeometry(wr + .01, .07, 6, 24), lam(0x6aa078), g, x, wy, -.02); for (const rz of [0, .785, 1.57, 2.356]) { const bar = part(GEO_BOX, lam(0x6aa078), g, x, wy, -.1, .04, wr * 2, .03); bar.rotation.z = rz; } part(new THREE.TorusGeometry(wr * .42, .025, 5, 16), lam(0x6aa078), g, x, wy, -.1); part(GEO_BOX, dark, g, x, wy - wr - .2, .18, wr * 2.3, .18, .38); for (let k = 0; k < 11; k++) { const b = g.localToWorld(new V3(x - wr + k * wr * .2, wy - wr - .04 + rand(0, .12), .24 + rand(-.08, .08))); bloom(b.x, b.y, b.z, [0xff6a9a, 0xffffff, 0xffd040, 0xc83a4a][k % 4], .085); } for (let k = 0; k < 26; k++) { const a = rand(0, TAU), r = rand(wr + .42, wr + .85), c = g.localToWorld(new V3(x + Math.cos(a) * r, Math.max(.3, wy + Math.sin(a) * r), .08)); bushes.push([c.x, c.y, c.z, .12, .12, .08]); if (k % 2) bloom(c.x, c.y, c.z + rand(-.05, .05), k % 4 === 1 ? 0xff6a9a : 0xffffff, .05); } }
    for (const sx of [-1, 1]) for (let k = 0; k < 44; k++) { const c = g.localToWorld(new V3(sx * rand(W / 2 - 1, W / 2 + .2), rand(.1, H * .72), rand(.02, .2))); bushes.push([c.x, c.y, c.z, rand(.14, .3), rand(.14, .3), rand(.08, .16)]); if (k % 3 === 0) bloom(c.x, c.y, c.z + .1, cs[k % 6], .05); }   // (ivy and creeper up its sides)
    // pots of yellow flowers either side of the door
    for (const sx of [-1, 1]) { const px = sx * (dr + 1.25), pz = .75; part(new THREE.CylinderGeometry(.34, .24, .48, 12), lam(0xb0603a), g, px, .24, pz); part(new THREE.CylinderGeometry(.37, .37, .08, 12), lam(0xc0704a), g, px, .5, pz); const c = g.localToWorld(new V3(px, .68, pz)); bushes.push([c.x, c.y, c.z, .34, .24, .34]); for (let k = 0; k < 16; k++) { const q = g.localToWorld(new V3(px + rand(-.38, .38), .7 + rand(0, .36), pz + rand(-.38, .38))); bloom(q.x, q.y, q.z, k % 5 ? 0xffd030 : 0xff9a20, .085); } }
    // the stepping stones down to the steps, each one large and uneven, and the garden thick either side
    { const n = 7, z0 = 1.1, z1 = B.s - 48.9; for (let k = 0; k < n; k++) { const t = k / (n - 1), lx = Math.sin(t * 5) * .22, lz = lerp(z0, z1, t), p = worldAt(g, lx, lz), r = rand(.5, .68); stones.push([p.x - .2, p.y + .07, p.z, r, .16, r * .7], [p.x + .4, p.y + .07, p.z + .06, r * .7, .14, r * .6]); } }
    const FL = [0xffffff, 0xff9a20, 0xffd030, 0xe84a30, 0xc06ae0, 0xff6a9a, 0xfff0a0]; garden(g, -3, 1.9, 1.6, .9, 56, FL, true); garden(g, 3, 1.9, 1.6, .9, 56, FL, true); garden(g, -4.8, .9, .9, .7, 22, [0xffd030, 0xffffff, 0xff9a20], true); garden(g, 4.8, .9, .9, .7, 22, [0xffd030, 0xffffff, 0xff9a20], true);
    garden(g, -7.6, 2.4, 2.3, 1.1, 46, [0x7a5ae0, 0xc06ae0, 0xffffff, 0x4a6af0], true); garden(g, 7.6, 2.4, 2.3, 1.1, 46, [0xffd030, 0xe84a30, 0xffffff, 0xff9a20], true);
    // the lamp and the bench on the way up, and the notice on the gatepost
    lamp(g, -6.1, worldAt(g, -6.1, 3).y - B.y, 3, 2.9); { const by0 = worldAt(g, -5, 3.1).y - B.y; part(GEO_BOX, wood, g, -4.9, by0 + .46, 3.1, 1.7, .08, .5); part(GEO_BOX, wood, g, -4.9, by0 + .78, 2.88, 1.7, .36, .07); for (const sx of [-.7, .7]) part(GEO_BOX, dark, g, -4.9 + sx, by0 + .23, 3.1, .1, .46, .42); }
    { const nb = canvasM(256, 128, c => { c.fillStyle = '#c8a878'; c.fillRect(0, 0, 256, 128); c.strokeStyle = '#3a2410'; c.lineWidth = 6; c.strokeRect(5, 5, 246, 118); c.fillStyle = '#2a1808'; c.textAlign = 'center'; c.font = 'bold 24px Georgia, serif'; c.fillText('NO ADMITTANCE', 128, 44); c.font = '20px Georgia, serif'; c.fillText('except on', 128, 72); c.font = 'bold 24px Georgia, serif'; c.fillText('PARTY BUSINESS', 128, 102); }); const yy = worldAt(g, 2.5, B.s - 48.1).y - B.y; part(GEO.cyl, dark, g, 2.5, yy + .5, B.s - 48.1, .07, 1, .07); part(new THREE.PlaneGeometry(1.5, .75), nb, g, 2.5, yy + .9, B.s - 48.02); }
    // the curved garden wall round the court, broken by the steps, with a low hedge and roses along its top
    const wl = [], cp = [], hd_ = [], y0 = B.y0, Hw = B.y + .35 - (y0 - .4); for (const sg of [-1, 1]) for (let a = .17; a < 1.2; a += .1) { const s = 36 + Math.cos(a + .05) * 12, x = sg * Math.sin(a + .05) * 12, p = tw(s, x, y0 - .4 + Hw / 2), ry = Math.atan2(sg * Math.sin(a + .05), -Math.cos(a + .05)); wl.push([p.x, p.y, p.z, 1.3, Hw, 1.15, ry]); cp.push([p.x, p.y + Hw / 2 + .07, p.z, 1.36, .14, 1.3, ry]); const hs = 36 + Math.cos(a + .05) * 12.75, hx = sg * Math.sin(a + .05) * 12.75, h = tw(hs, hx, B.y + .4); hd_.push([h.x, h.y, h.z, .85, .55, .6]); for (let k = 0; k < 3; k++) bloom(h.x + rand(-.5, .5), h.y + rand(.2, .5), h.z + rand(-.4, .4), k ? 0xff6a9a : 0xffffff, .07); } stoneBox(wl, stoneM); stoneBox(cp, stoneM); bushes.push(...hd_);
    for (let k = 0; k < 4; k++) { const sz = 48.9 - (46.2 + k * .6), c = tw(46.2 + k * .6 + sz / 2, 0, y0 + (k + 1) * .325 - .4); part(GEO_BOX, stoneM, scene, c.x, c.y, c.z, 3.6, .8, sz); }
    for (const sx of [-1, 1]) { const c = tw(46.5, sx * 2, y0 + .6); part(GEO_BOX, stoneM, scene, c.x, c.y, c.z, .5, 1.4, .5); part(new THREE.SphereGeometry(.26, 8, 6), stoneM, scene, c.x, c.y + .9, c.z); }
    // the chimneys along the ridge, each smoking
    for (const [s, x] of [[57.5, -21], [58, -8], [58.5, 7], [58, 20]]) { const y = at(s, x), q = tw(s, x, y); part(GEO_BOX, brickM, scene, q.x, q.y + .9, q.z, 1.05, 2.6, 1.05); part(GEO_BOX, stoneM, scene, q.x, q.y + 2.25, q.z, 1.32, .18, 1.32); part(new THREE.CylinderGeometry(.2, .24, .55, 8), lam(0xa8583a), scene, q.x, q.y + 2.6, q.z); Y.chimneys.push(new V3(q.x, q.y + 2.9, q.z)); }
    ovOak(65, 0, 24) || oak(65, 0, 3, 170); }
  let n = 0; for (let k = 0; k < 220 && n < 36; k++) { const s = rand(-68, 66), x = rand(-68, 68); if (Math.abs(s - shireRiv(x)) < Y.riverW(x) + 3 || Y.path.some(q => Math.hypot(q[0] - s, q[1] - x) < q[3] + 8) || Y.plazas.some(p => Math.hypot(s - p.s, x - p.x) < p.r + 7) || Y.homes.some(h => Math.hypot(h.cs + Math.cos(h.f) * 2 - s, h.cx + Math.sin(h.f) * 2 - x) < 11.5) || (s > 36 && Math.abs(x) < 34) || Math.hypot(s - Y.party.s, x - Y.party.x) < 26 || Math.hypot(s - Y.inn.s - 3, x - Y.inn.x - 2) < 18 || Y.spur.some(q => Math.hypot(q[0] - s, q[1] - x) < 6)) continue; n++; const z = rand(.95, 1.5); ovOak(s, x, 10 * z) || oak(s, x, z); }
  const leaf = new THREE.IcosahedronGeometry(1, 1); const leafTx = surf(rep(TX.leaf, 1, 1), { sky, rough: 1, bump: 3, env: .05 }), lf = c => { const m = leafTx.clone(); m.color.setHex(c); m.onBeforeCompile = leafTx.onBeforeCompile; return m; }; instanced(leaf, lf(0xd0e898), leafA); instanced(leaf, lf(0xa8cc78), leafB); instanced(leaf, lf(0x84ac60), leafC);
  instanced(new THREE.IcosahedronGeometry(1, 1), lf(0x6a9a4c), bushes);
  // long grass and wildflowers scattered over everything but the lane
  { const tufts = []; for (let k = 0; k < 2400; k++) { const s = rand(-70, 68), x = rand(-70, 70); if (Math.abs(s - shireRiv(x)) < Y.riverW(x) + .6) continue; if (Y.path.some((q, i) => i % 6 === 0 && Math.hypot(q[0] - s, q[1] - x) < q[3] + .6) || Y.spur.some(q => Math.hypot(q[0] - s, q[1] - x) < q[3] + .6) || Math.hypot(s - Y.party.stage[0], x - Y.party.stage[1]) < 3.5 || (s > 8 && s < 25 && x > 18 && x < 44) || Y.homes.some(h => Math.hypot(h.cs - s, h.cx - x) < 7.6) || (s > 49 && Math.abs(x) < 6)) continue; const q = tw(s, x, at(s, x)); if (k % 4 === 0) bloom(q.x, q.y + .22, q.z, cs[k % 6], .07); else tufts.push([q.x, q.y + .12, q.z, rand(.03, .06), rand(.2, .38), rand(.03, .06), rand(0, 3)]); } if (PROPS.ov_grass_low_green) propScatter('ov_grass_low_green', tufts.map(t => [t[0], t[1] - .12, t[2], rand(.45, .85), t[6]]), 'h', true); else instanced(new THREE.ConeGeometry(1, 1, 3), lam(0x5a9030), tufts); }   /* (Overlord's tufts of grass, where it has them) */
  // --- with Overlord's models here: the Shire filled in. Reeds and cattails along the Water; bushes, ferns, boulders and buttercups over the
  //     fields; a garden of pumpkins, sunflowers or wheat by each hobbit hole; hay, a cart and sacks at the mill; a well, barrels and a flower stall by the inn;
  //     signposts where the lane forks for the Green Dragon; a windmill on the far hill. All clear of the lane, the squares, the doors and the Water ---
  if (Object.keys(PROPS).some(n => /^ov_/.test(n))) {
    const clearAt = (s, x, r) => !(Math.abs(s - shireRiv(x)) < Y.riverW(x) + 1.2 || Math.abs(s) > 70 || Math.abs(x) > 70 || Y.path.some((q, i) => i % 3 === 0 && Math.hypot(q[0] - s, q[1] - x) < q[3] + r) || Y.spur.some(q => Math.hypot(q[0] - s, q[1] - x) < q[3] + r)
      || Y.plazas.some(p => Math.hypot(s - p.s, x - p.x) < p.r + r) || Y.homes.some(h => Math.hypot(h.cs - s, h.cx - x) < 9 + r) || (s > 44 && Math.abs(x) < 16) || Math.hypot(s - Y.inn.s - 3, x - Y.inn.x - 2) < 14 + r || Math.hypot(s - Y.party.s, x - Y.party.x) < 21 + r);
    const L_ = {}, put = (n, s, x, h, by = 'h', solid = 0, y) => { if (!PROPS[n] || !/reeds|cattail|bush_halfling|fern|boterbloem|pumpkin|sunflower|ov_wheat$/.test(n)) return; const q = tw(s, x, y ?? at(s, x) - .05);   /* (its growing things only: its built things don't sit with the rest) */ (L_[n] = L_[n] || []).push([q.x, q.y, q.z, h, rand(0, TAU)]); if (solid) Y.blocks.push([s - solid, s + solid, x - solid, x + solid, (y ?? at(s, x)) + h * .8, 'wall', -10]); };
    const pick = a => a[Math.random() * a.length | 0];
    // along the Water: reeds and cattails at the edge (not under the bridge)
    for (let x = -70; x <= 70; x += rand(1.4, 2.6)) { if (Math.abs(x) < 7) continue; const w = Y.riverW(x), m = shireRiv(x);
      for (const sd of [-1, 1]) if (Math.random() < .7) { const s = m + sd * (w + rand(.1, .9)); put(Math.random() < .55 ? 'ov_reeds' : 'ov_cattails', s, x, rand(1.3, 2.1)); }
    }
    // over the fields
    for (let k = 0, n = 0; k < 900 && n < 170; k++) { const s = rand(-68, 66), x = rand(-68, 68), r = Math.random(); if (!clearAt(s, x, 2.2)) continue; n++;
      if (r < .3) put(pick(['ov_bush_halfling', 'ov_bush_halfling', 'ov_bush_halfling']), s, x, rand(1.6, 2.6));
      else if (r < .55) put(pick(['ov_fern_a', 'ov_fern_b', 'ov_fern_c']), s, x, rand(.7, 1.2));
      else if (r < .7) put(pick(['ov_dwarfboulder_small', 'ov_dwarfboulder_medium', 'ov_dwarfboulder_big']), s, x, rand(.8, 2.2), 'h', .6);
      else if (r < .78) put('ov_toadstool_patch', s, x, rand(.5, .8));
      else put(pick(['ov_boterbloem_big', 'ov_boterbloem_small1']), s, x, rand(.6, .9)); }
    // a garden by each hobbit hole, to one side of its door
    Y.homes.forEach((h, i) => { const cf = Math.cos(h.f), sf = Math.sin(h.f), sd = i % 2 ? -1 : 1, kind = ['ov_pumpkin_a_field', 'ov_sunflower', 'ov_wheat', 'ov_pumpkin_d_field'][i % 4];
      for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) { const lu = sd * (5.2 + a * 1.4), lv = 1.5 + b * 1.4, s = h.s + cf * lv - sf * lu, x = h.x + sf * lv + cf * lu;
        if (Y.path.some(q => Math.hypot(q[0] - s, q[1] - x) < q[3] + 1) || Math.abs(s - shireRiv(x)) < Y.riverW(x) + 1) continue; put(kind, s, x, kind === 'ov_sunflower' ? rand(1.7, 2.1) : kind === 'ov_wheat' ? rand(1.2, 1.5) : rand(.6, .9)); } });
    // the mill's yard
    { const [s, x] = Y.mill; put('ov_haystack', s + 3, x - 6.5, 3, 'h', 1.6); put('ov_wheat_stack', s + 5.5, x - 4, 1.6); put('ov_cart_large_wheat', s - 1, x - 7, 2, 'h', 1.2); put('ov_sacks_stack', s + 1.5, x - 4.5, .7); put('ov_barrel', s + 2.6, x - 4.2, 1.1, 'h', .5); }
    // by the Green Dragon: the well, barrels, a cart of sacks and a flower stall
    { const I = Y.inn; put('ov_waterwell', I.s - 9.5, I.x - 9, 3.4, 'h', 1.2); put('ov_cart_medium_sacks', I.s + 2, I.x - 11.5, 1.4, 'h', 1); for (const [ds, dx] of [[-1, 10.5], [-1.9, 11.2], [-.8, 11.8]]) put('ov_barrel', I.s + ds, I.x + dx, 1.1, 'h', .5); put('ov_market_stand_small', I.s - 9, I.x + 9, 3.2, 'h', 1.4); put('ov_flowerbasket', I.s - 7.5, I.x + 7, 1.4); }
    // where the lane forks for the Green Dragon
    { const s = Y.spur[0][0] - 2.6, x = Y.spur[0][1] - 3.4; put('ov_roadsign_right', s, x, 1.6); }
    // the windmill on the far hill
    for (const n in L_) propScatter(n, L_[n], 'h');
  }
  instanced(new THREE.CylinderGeometry(1, 1.05, 1, 9), stoneM, stones); instanced(new THREE.ConeGeometry(1, 1, 4), lam(0x5a9a38), spikes);
  for (let k = 0; k < 46; k++) { const s0 = rand(-70, 66), x0 = rand(-70, 70); if (Math.abs(s0 - shireRiv(x0)) < Y.riverW(x0) + 4) continue; const c0 = [0xff3a3a, 0xffd21a, 0x3a7aff, 0xffffff, 0xff7ad0][k % 5]; for (let q = 0; q < 34; q++) { const a = rand(0, TAU), r = Math.sqrt(Math.random()) * 4, s = s0 + Math.cos(a) * r, x = x0 + Math.sin(a) * r; if (Math.abs(s) > 78 || Math.abs(x) > 78 || Y.path.some(q => Math.hypot(q[0] - s, q[1] - x) < q[3] + .6) || Y.spur.some(q => Math.hypot(q[0] - s, q[1] - x) < q[3] + .6) || Y.homes.some(h => Math.hypot(h.cs - s, h.cx - x) < 7.6) || Y.plazas.some(p => p !== Y.plazas[2] && Math.hypot(p.s - s, p.x - x) < p.r - 2)) continue; const p = tw(s, x, at(s, x)); bloom(p.x, p.y + rand(.14, .3), p.z, c0, rand(.08, .14)); } }   // (drifts of red, yellow, blue and white in the grass)
  // (each bloom five petals round a heart, facing up)
  { const pg = new THREE.BufferGeometry(), pos = [], idx = []; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU, b = pos.length / 3; for (const [r, o, y] of [[.12, 0, 0], [.75, -.55, .5], [1.2, 0, .8], [.75, .55, .5]]) pos.push(Math.cos(a + o) * r, y, Math.sin(a + o) * r); idx.push(b, b + 1, b + 2, b, b + 2, b + 3, b, b + 2, b + 1, b, b + 3, b + 2); } pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); pg.setIndex(idx); pg.computeVertexNormals(); { const n = pg.attributes.normal; for (let k = 0; k < n.count; k++) n.setXYZ(k, 0, 1, 0); }
    const hearts = []; for (const c in blooms) { for (const b of blooms[c]) hearts.push([b[0], b[1] + b[3] * .3, b[2], b[3] * .42, b[3] * .3, b[3] * .42]); instanced(pg, lam(+c), blooms[c].map(b => [b[0], b[1], b[2], b[3] * 1.25, b[3] * 1.25, b[3] * 1.25, b[0] * 9 % 6])); } instanced(new THREE.SphereGeometry(1, 5, 4), lam(0xffc820), hearts); }
  if (utG.every(Boolean)) shireUT(L, at);   // (UT2004's growing things, over the hills and along the Water)
  bakeScenery(scene.children.slice(first));
}
TX.lush = smoothTex(mkTex(128, 128, g => { g.fillStyle = '#4e9a2c'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 2600; i++) { const v = Math.random(); g.fillStyle = v < .35 ? '#438c26' : v < .7 ? '#5aa834' : v < .92 ? '#68b63e' : '#7cc44a'; const x = Math.random() * 128, y = Math.random() * 128; g.fillRect(x, y, 1, 2 + Math.random() * 4); } }));
TX.lush.wrapS = TX.lush.wrapT = THREE.RepeatWrapping;
TX.leaf = mkTex(64, 64, g => { g.fillStyle = '#5a8a3a'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 420; i++) { const v = Math.random(); g.fillStyle = v < .35 ? '#3e6e2a' : v < .7 ? '#6a9a44' : v < .9 ? '#86b254' : '#2e5420'; g.beginPath(); g.ellipse(Math.random() * 64, Math.random() * 64, 1 + Math.random() * 2.4, 1 + Math.random(), Math.random() * 3, 0, 7); g.fill(); } });
TX.leaf.wrapS = TX.leaf.wrapT = THREE.RepeatWrapping;
TX.sThatch = mkTex(128, 128, g => { g.fillStyle = '#9a8048'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 1500; i++) { const v = Math.random(); g.fillStyle = v < .3 ? '#7a6234' : v < .65 ? '#a88c50' : v < .9 ? '#bea264' : '#5e4a28'; g.fillRect(Math.random() * 128, Math.random() * 128, 1 + Math.random(), 5 + Math.random() * 14); } }); TX.sThatch.magFilter = THREE.LinearFilter;
TX.sPlank = mkTex(128, 64, g => { g.fillStyle = '#7a5a34'; g.fillRect(0, 0, 128, 64); for (let j = 0; j < 4; j++) { g.fillStyle = ['#8a683c', '#7a5a34', '#94703f', '#6e5230'][j]; g.fillRect(0, j * 16 + 1, 128, 14); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(50,30,10,.25)'; g.fillRect(Math.random() * 128, j * 16 + 1 + Math.random() * 13, 6 + Math.random() * 18, 1); } } }); TX.sPlank.magFilter = THREE.LinearFilter;
TX.cobble = mkTex(128, 128, g => { g.fillStyle = '#4a4032'; g.fillRect(0, 0, 128, 128); for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) { const x = (i + (j % 2) * .5) * 19 + Math.random() * 3, y = j * 19 + Math.random() * 3, v = Math.random(), r = 7.5 + Math.random() * 1.6; g.fillStyle = v < .3 ? '#b8a888' : v < .6 ? '#a89878' : v < .85 ? '#9a8a6c' : '#c8b898'; for (const [ox, oy] of [[0, 0], [128, 0], [-128, 0], [0, 128], [0, -128]]) { g.beginPath(); g.ellipse(x + ox, y + oy, r, r * .85, Math.random(), 0, 7); g.fill(); } } });
TX.cobble.wrapS = TX.cobble.wrapT = THREE.RepeatWrapping;
TX.brick = mkTex(64, 64, g => { g.fillStyle = '#7a5a48'; g.fillRect(0, 0, 64, 64); for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { const v = Math.random(); g.fillStyle = v < .4 ? '#a8583a' : v < .75 ? '#b86a44' : '#8e4a30'; g.fillRect(i * 16 + (j % 2) * 8 + 1, j * 8 + 1, 14, 6); } });
TX.brick.wrapS = TX.brick.wrapT = THREE.RepeatWrapping;
TX.plaster = mkTex(64, 64, g => { g.fillStyle = '#e8d8a8'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 500; i++) { g.fillStyle = Math.random() < .5 ? '#ecdeb2' : '#dccb98'; g.fillRect(Math.random() * 64, Math.random() * 64, 2, 2); } });
TX.plaster.wrapS = TX.plaster.wrapT = THREE.RepeatWrapping;
// each frame in the Shire: the Water flows (the chimneys, butterflies and fireworks are Hobbiton's own, in updateHobbiton)
function updateShire(dt) { if (!LV || LV.theme !== 'shirekh') return; const w = THEMES.shirekh.waterTex; if (w) w.offset.x -= dt * .05; if (THEMES.shirekh.mill) THEMES.shirekh.mill.rotation.z += dt * .5; if (state !== 'play') return;
  if (Math.random() < dt * 14) fx.spawn(...tw(P.s + rand(-16, 16), P.x + rand(-16, 16), P.y + rand(.4, 4)).toArray(), rand(-.3, .3), rand(0, .2), rand(-.3, .3), rand(3, 6), .08, .03, [1, .95, .6], [1, .9, .4], 0, 0);   // (pollen in the late sun)
  if (Math.random() < dt * 5) fx.spawn(...tw(P.s + rand(-16, 16), P.x + rand(-16, 16), P.y + rand(4, 8)).toArray(), rand(.2, .9), -.5, rand(-.5, .5), rand(5, 8), .13, .1, Math.random() < .5 ? [1, .72, .82] : [.95, .85, .4], [.9, .7, .6], 0, 0);   // (blossom and leaves on the wind)
  if (Math.random() < dt * 6) { const x = clamp(P.x + rand(-24, 24), -70, 70), s = shireRiv(x) + rand(-2.5, 2.5); if (Math.abs(s - P.s) < 30) fx.spawn(...tw(s, x, -.35).toArray(), 0, .05, 0, rand(.5, 1.1), .16, .02, [1, 1, 1], [.7, .9, 1], 0, 0); }   // (glints on the Water)
}
THEMES.shirekh = natTheme({
  wallTex: TX.rock, floorTex: TX.meadow, tint: [1, .97, .9], door: 0x3a8a3a,
  env: { sky: [0x1f6ae0, 0x5ab4ff, 0xd8f0ff, 0xfff0c0], fog: [130, 560], fogC: 0xcfe8f4, amb: [0x98a488, .5], hemi: [0xe4f2ff, 0x5a8a30, .5], sun: [0xfff0c8, 1.06], east: [0xffc890, .12], cloud: 0xffffff, bloom: .18, sunDir: [-70, 42, -60] },   // (the late sun, gold on green)
  orc: MT_ORC,
scenery(L) { buildShire(L, this); },
});
// --- Mordor: the plain of Gorgoroth, a Kingdom Hearts level you cross on foot. A rust-red wasteland of cracked earth and dust, split rock and dead wood, with bones, stakes and
//     war camps along a trodden way between the crags. All Mordor's kinds wait in the camps, and the Eye of Sauron searches the ground for you as it does in Battle for Middle-earth:
//     a burning red pool sliding across the land under a beam from Barad-dûr. Stay in it and it finds you: fire, and hunters sent to the spot. Reach the far gate to win.
function mordorLayout() {
  const N = 161, C = 80, hs = new Float32Array(N * N), g = new Array(N * N).fill('g');
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const WAY = [[-70, 0], [-56, -18], [-38, -32], [-20, -16], [-8, 14], [8, 36], [26, 28], [38, 0], [48, -24], [62, -32], [60, -14], [63, 2], [73, 8]], P_ = (i, k) => WAY[clamp(i, 0, WAY.length - 1)][k], cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), path = [];
  for (let i = 0; i < WAY.length - 1; i++) { const n = Math.ceil(Math.hypot(WAY[i + 1][0] - WAY[i][0], WAY[i + 1][1] - WAY[i][1]) / .5); for (let k = 0; k < n; k++) { const t = k / n; path.push([cr(P_(i - 1, 0), P_(i, 0), P_(i + 1, 0), P_(i + 2, 0), t), cr(P_(i - 1, 1), P_(i, 1), P_(i + 1, 1), P_(i + 2, 1), t), 0, 2.8]); } }
  path.push([...WAY[WAY.length - 1], 0, 3.2]);
  const coarse = path.filter((_, i) => i % 6 === 0), wayD = (s, x) => { let b = 1e9; for (const q of coarse) { const d = (s - q[0]) * (s - q[0]) + (x - q[1]) * (x - q[1]); if (d < b) b = d; } return Math.sqrt(b); };
  const ridged = (s, x) => { const a = Math.abs(Math.sin(s * .071 + Math.sin(x * .043) * 1.7)), b = Math.abs(Math.sin(x * .083 + Math.sin(s * .057) * 1.9)); return 1 - Math.min(a, b); };   // (knife-edged crags)
  const lie = (s, x) => .9 + Math.sin(s * .05) * Math.cos(x * .04) * .8 + Math.sin(s * .19 + x * .13) * .22 + Math.sin(s * .43 - x * .37) * .08;
  const plazas = [
    { s: -56, x: -18, r: 9, waves: [['o', 'o', 'o'], ['M', 'o', 'o', 'o']], names: ['', 'ORC ARCHERS! CLOSE WITH THEM'], title: 'THE FIRST WAR CAMP' },
    { s: -20, x: -16, r: 11, waves: [['w', 'w', 'o'], ['n', 'w', 'o', 'o'], ['j', 'j', 'M']], names: ['', 'A BLACK RIDER!', 'THEY THROW THEMSELVES AT YOU!'], title: 'THE WARG PENS' },
    { s: 8, x: 36, r: 11, waves: [['E', 'E', 'M'], ['H', 'H', 'E'], ['Q', 'Q', 'M', 'M']], names: ['', 'THE HARADRIM! SIDESTEP THE LANCES', 'PIKES AND BOWS!'], title: 'THE EASTERLING LINES' },
    { s: 38, x: 0, r: 12, waves: [['R', 'o', 'o', 'o'], ['n', 'n', 'j', 'M'], ['R', 'H', 'E', 'b']], names: ['', 'THE RIDERS AGAIN!', 'ANOTHER BRUTE!'], title: 'THE BONE FIELD' },
    { s: 62, x: -32, r: 13, waves: [['o', 'o', 'M', 'M', 'E'], ['A']], names: ['', 'THE GATE TROLL!'], title: 'BEFORE THE LAST GATE', bossHp: 760 },
  ];
  const wB = new Float32Array(N * N), yR = new Float32Array(N * N);
  const carve = (s, x, y, half, fall, kind) => { const j0 = Math.round(C - s), i0 = Math.round(C - x), R_ = Math.ceil(half + fall); for (let j = j0 - R_; j <= j0 + R_; j++) for (let i = i0 - R_; i <= i0 + R_; i++) { if (i < 0 || j < 0 || i >= N || j >= N) continue; const d = Math.hypot(C - j - s, C - i - x), e = clamp((d - half) / fall, 0, 1), w = 1 - e * e * (3 - 2 * e), k = j * N + i; if (w > wB[k]) { wB[k] = w; yR[k] = y; } if (kind && d < half - .2) g[k] = kind; } };
  for (const p of plazas) p.y = lie(p.s, p.x);
  for (const q of path) { q[2] = lie(q[0], q[1]); for (const p of plazas) if (Math.hypot(q[0] - p.s, q[1] - p.x) < p.r) q[2] = p.y; }
  for (let i = 0; i < path.length; i += 2) { const [s, x, y, h] = path[i]; carve(s, x, y, h, 3.5, 'p'); }
  for (const p of plazas) carve(p.s, p.x, p.y, p.r + .5, 6, 's');
  const gate = [72, 8], yG = lie(72, 6); carve(gate[0] - 3, gate[1] - 2, yG, 6, 3);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, s = C - j, x = C - i, d = wayD(s, x), w = ss(13, 34, d), y = lie(s, x) + w * (2 + ridged(s, x) * ridged(s, x) * 22) + 22 * Math.max(ss(68, 82, Math.abs(s)), ss(68, 82, Math.abs(x))) * (s > 60 && x > -40 && x < 20 ? .35 : 1); hs[k] = lerp(y, yR[k], wB[k]); if (g[k] === 'g' && ridged(s, x) > .93 && w < .1 && Math.sin(s * .9 + x * .7) > .2) g[k] = 'c'; }
  // stakes, rocks and towers on the way are solid; so are the gate's piers
  const blocks = [], boulders = [], camps = [];
  for (let k = 0; k < 230 && boulders.length < 44; k++) { const s = rand(-72, 72), x = rand(-72, 72), d = wayD(s, x); if (d < 6.5 || d > 20 || plazas.some(p => Math.hypot(s - p.s, x - p.x) < p.r + 2.5)) continue; const r = rand(1.2, 3.2); boulders.push([s, x, r, rand(1.4, 3)]); blocks.push([s - r * .72, s + r * .72, x - r * .72, x + r * .72, lie(s, x) + r * 1.7, 'wall', -10]); }
  for (const p of plazas) for (let a = .4; a < TAU; a += 1.25) { const ps = p.s + Math.cos(a) * (p.r + 3.5), px = p.x + Math.sin(a) * (p.r + 3.5); if (wayD(ps, px) < 4.5) continue; camps.push([ps, px, a]); blocks.push([ps - .3, ps + .3, px - .3, px + .3, p.y + 6, 'wall', -10]); }
  for (const sd of [-1, 1]) blocks.push([gate[0] - 2.2, gate[0] + 2.2, gate[1] + sd * 5.6 - 1.7, gate[1] + sd * 5.6 + 1.7, yG + 16, 'wall', -10]);
  return { field: [-76, 76, -76, 76], start: [-68, 0], terrain: { w: N, h: N, hs, cx: C, cy: C, sea: -999, g }, layout: { blocks, path, plazas, boulders, camps, gate: [gate[0], gate[1], yG], wayD } };
}
function mordorContent(L) {
  const Y = L.layout;
  for (let i = 12; i < Y.path.length - 8; i += 16) { const [s, x, y] = Y.path[i]; if (Y.plazas.some(p => Math.hypot(s - p.s, x - p.x) < p.r + 1)) continue; addApple(s, x, y + .8); }
  Y.plazas.forEach((p, n) => { for (const [a, k] of [[.9, 'b'], [2.9, n % 2 ? 'su' : 'q'], [4.9, 'b']]) addCrate(k, p.s + Math.cos(a) * (p.r - 1.6), p.x + Math.sin(a) * (p.r - 1.6), 0, p.y + 3); });
}
TX.rustGround = hdTex(256, 256, g => { g.fillStyle = '#a06a40'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2400; i++) { const v = sr(); g.fillStyle = v < .4 ? 'rgba(90,50,26,.32)' : v < .75 ? 'rgba(170,112,66,.3)' : 'rgba(214,160,104,.24)'; g.fillRect(sr() * 256, sr() * 256, 1 + sr() * 5, 1 + sr() * 3); }
  g.strokeStyle = 'rgba(40,20,10,.7)'; for (let i = 0; i < 40; i++) { let x = sr() * 256, y = sr() * 256, a = sr() * 6.3; g.lineWidth = .8 + sr() * 1.6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { a += (sr() - .5) * 1.5; x += Math.cos(a) * 11; y += Math.sin(a) * 11; g.lineTo(x, y); } g.stroke(); } });
TX.rustRock = hdTex(256, 256, g => { g.fillStyle = '#5a3a2a'; g.fillRect(0, 0, 256, 256); for (let j = 0; j < 26; j++) { const y = j * 10 + sr() * 6, v = sr(); g.fillStyle = v < .35 ? 'rgba(120,62,30,.55)' : v < .7 ? 'rgba(40,24,18,.5)' : 'rgba(150,92,54,.4)'; g.fillRect(0, y, 256, 2 + sr() * 7); } for (let i = 0; i < 900; i++) { g.fillStyle = sr() < .5 ? 'rgba(20,10,6,.3)' : 'rgba(180,110,70,.16)'; g.fillRect(sr() * 256, sr() * 256, 1 + sr() * 3, 3 + sr() * 12); } });
TX.eyeSpot = mkTex(128, 128, g => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 64); r.addColorStop(0, 'rgba(255,190,70,1)'); r.addColorStop(.38, 'rgba(255,70,16,.95)'); r.addColorStop(.72, 'rgba(210,20,6,.6)'); r.addColorStop(.93, 'rgba(255,50,10,.8)'); r.addColorStop(1, 'rgba(120,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(10,0,0,.92)'; g.beginPath(); g.ellipse(64, 64, 6, 34, 0, 0, TAU); g.fill(); }, false); TX.eyeSpot.magFilter = THREE.LinearFilter;
function buildMordorKH(L, TH) {
  const Y = L.layout, T_ = L.terrain, first = scene.children.length, at = (s, x) => terrainAt(s, x, true), sky = TH.env;
  const grd = surf(TX.hdRock || TX.rustGround, { sky, vc: true, rough: 1, bump: 3, env: .03 });   // (ash-grey stone and grit, as Battle for Middle-earth's Mordor)
  groundMesh(T_, TX.hdRock || TX.rustGround, (k, sl, y) => { const g = .62 - clamp(y / 26, 0, 1) * .3 - (sl > .9 ? .14 : 0); return k === 'p' ? [.5, .48, .46] : k === 's' ? [.56, .54, .52] : k === 'c' ? [.2, .17, .15] : [g, g * .97, g * .94]; }, 9, () => grd);
  wideFloor(TX.hdRock || TX.rustGround, 0x3a3836, 80, 12, 900);
  const rock = surf(TX.hdStone || TX.rock, { sky, color: 0x7a7672, rough: .95, bump: 4, tri: 5 }), rockD = surf(TX.hdStone || TX.rock, { sky, color: 0x4a4644, rough: .95, bump: 4, tri: 4 }), wood = lam(0x3a2a1c), bone = lam(0xc8bda0), hide = lam(0x5a4028), dark = lam(0x1e1612);
  const crag = new THREE.IcosahedronGeometry(1, 1); { const p = crag.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + Math.sin(p.getX(i) * 7.3 + p.getZ(i) * 5.1) * .22 + Math.cos(p.getY(i) * 9.1) * .12; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } crag.computeVertexNormals(); }
  // boulders on the way (solid) and spires and split crags beyond it
  const bl = [], sp = [], flat = []; for (const [s, x, r, h] of Y.boulders) { const q = tw(s, x, at(s, x)); bl.push([q.x, q.y + r * h * .32, q.z, r, r * h * .6, r * .9, rand(0, 3)]); }
  for (let k = 0; k < 340; k++) { const s = rand(-74, 74), x = rand(-74, 74), d = Y.wayD(s, x); if (d < 9) continue; const q = tw(s, x, at(s, x)), big = k % 3 === 0, r = big ? rand(2.5, 6) : rand(.7, 2.2); (k % 5 === 0 ? sp : bl).push(k % 5 === 0 ? [q.x, q.y + r * 2, q.z, r * .55, r * 4, r * .55, rand(0, 3)] : [q.x, q.y + r * .2, q.z, r, r * rand(.5, 1.2), r, rand(0, 3)]); }
  for (let k = 0; k < 180; k++) { const s = rand(-74, 74), x = rand(-74, 74), q = tw(s, x, at(s, x) + .05), r = rand(.2, .75); flat.push([q.x, q.y + r * .15, q.z, r, r * .35, r * rand(.7, 1.3), rand(0, 3)]); }
  instanced(crag, rock, bl); instanced(new THREE.ConeGeometry(1, 1, 6, 3), rockD, sp); instanced(crag, rockD, flat);
  // ash pits with embers still in them, smoking
  TH.plumes = []; for (let k = 0; k < 70 && TH.plumes.length < 12; k++) { const s = rand(-70, 70), x = rand(-70, 70), d = Y.wayD(s, x); if (d < 7 || d > 22) continue; const q = tw(s, x, at(s, x) + .08), m = part(new THREE.CircleGeometry(rand(1.5, 2.6), 14), lam(0x1a100c, { emissive: 0x2a0a02 }), scene, q.x, q.y, q.z); m.rotation.x = -Math.PI / 2; TH.plumes.push([s, x, at(s, x)]); const gl = glowSprite(0xff4a10, 2.6, .35); gl.position.set(q.x, q.y + .3, q.z); scene.add(gl); }
  // dead trees, black and split
  const limb = (p, dir, len, th, d) => { const e = p.clone().addScaledVector(dir, len), m = part(new THREE.CylinderGeometry(th * .6, th, len, 5), dark, scene, (p.x + e.x) / 2, (p.y + e.y) / 2, (p.z + e.z) / 2); m.quaternion.setFromUnitVectors(UPV, dir); if (d <= 0) return; for (let k = 0; k < 2; k++) limb(e, dir.clone().add(new V3(rand(-.9, .9), rand(-.05, .5), rand(-.9, .9))).normalize(), len * rand(.55, .78), th * .6, d - 1); };
  for (let n = 0, k = 0; k < 90 && n < 22; k++) { const s = rand(-72, 72), x = rand(-72, 72), d = Y.wayD(s, x); if (d < 5 || d > 24) continue; n++; limb(tw(s, x, at(s, x) - .1), new V3(rand(-.2, .2), 1, rand(-.2, .2)).normalize(), rand(1.4, 2.6), rand(.14, .28), 3); }
  // the bones of great beasts lying along the way: curved ribs and a long skull
  const skeleton = (s, x, f, sc) => { const g = new THREE.Group(); place(g, s, x, at(s, x) - .3, f); scene.add(g); for (let k = 0; k < 8; k++) { const z = (k - 3.5) * 1.1 * sc, h = (3.3 - Math.abs(k - 3.5) * .28) * sc; for (const sd of [-1, 1]) { const r = part(new THREE.TorusGeometry(h, .14 * sc, 5, 12, Math.PI * .72), bone, g, 0, .1, z); r.rotation.y = sd > 0 ? 0 : Math.PI; } } part(GEO.cyl, bone, g, 0, h0(sc), 0, .2 * sc, 9.6 * sc, .2 * sc).rotation.x = Math.PI / 2; const sk = part(GEO.sph, bone, g, 0, .9 * sc, 6.6 * sc, .95 * sc, .72 * sc, 1.6 * sc); for (const sd of [-1, 1]) { const horn = part(GEO.cone, bone, g, sd * .6 * sc, 1.5 * sc, 6 * sc, .16 * sc, 1.6 * sc, .16 * sc); horn.rotation.x = -.6; } }, h0 = sc => 3.2 * sc;
  for (const [s, x, f, sc] of [[46, -8, .7, 1], [-34, -22, 2.1, .8], [18, 42, 4, .9], [58, -18, 1.2, .9], [-4, 26, 3.2, .7]]) skeleton(s, x, f, sc);
  const skulls = []; for (let k = 0; k < 60; k++) { const q = Y.path[Math.random() * Y.path.length | 0], s = q[0] + rand(-6, 6), x = q[1] + rand(-6, 6), p = tw(s, x, at(s, x) + .1), r = rand(.09, .17); skulls.push([p.x, p.y, p.z, r, r * .9, r * 1.1, rand(0, 3)]); } instanced(GEO.sph, bone, skulls);
  // the war camps: stakes with the Eye on red banners, hide tents, a bonfire (wood and hide, nothing forged)
  const flagM = (() => { const t = mkTex(64, 96, c => { c.fillStyle = '#5a0e08'; c.fillRect(0, 0, 64, 96); c.strokeStyle = '#1a0402'; c.lineWidth = 3; c.strokeRect(3, 3, 58, 90); c.fillStyle = '#e8501a'; c.beginPath(); c.ellipse(32, 42, 22, 12, 0, 0, TAU); c.fill(); c.fillStyle = '#ffd040'; c.beginPath(); c.ellipse(32, 42, 12, 7, 0, 0, TAU); c.fill(); c.fillStyle = '#100'; c.beginPath(); c.ellipse(32, 42, 2.2, 9, 0, 0, TAU); c.fill(); }, false); return ps1(new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide })); })();
  for (const [s, x, a] of Y.camps) { const y = at(s, x), q = tw(s, x, y); part(GEO.cyl, wood, scene, q.x, q.y + 2.8, q.z, .13, 5.8, .13); part(GEO.cone, wood, scene, q.x, q.y + 5.9, q.z, .14, .5, .14); const f = part(new THREE.PlaneGeometry(1.2, 2), flagM, scene, q.x + .62, q.y + 4.5, q.z); f.rotation.y = a + 1; const sk = part(GEO.sph, bone, scene, q.x, q.y + 3.2, q.z, .24, .22, .26); }
  for (const p of Y.plazas) { for (let a = .9, n = 0; n < 3; a += 2.1, n++) { const s = p.s + Math.cos(a) * (p.r + 6), x = p.x + Math.sin(a) * (p.r + 6); if (Y.wayD(s, x) < 5) continue; const q = tw(s, x, at(s, x)), t = part(new THREE.ConeGeometry(2.5, 3, 6), hide, scene, q.x, q.y + 1.5, q.z); t.rotation.y = a; part(GEO.cyl, wood, scene, q.x, q.y + 2.9, q.z, .06, 1.2, .06); }
    { const fs = p.s, fx_ = p.x + p.r + 1, q = tw(fs, fx_, at(fs, fx_)); for (let k = 0; k < 7; k++) { const l = part(GEO.cyl, wood, scene, q.x, q.y + .25, q.z, .1, 1.4, .1); l.rotation.set(Math.cos(k) * 1.1, 0, Math.sin(k) * 1.1); } TH.fires = TH.fires || []; TH.fires.push([fs, fx_, at(fs, fx_)]); const gl = glowSprite(0xff7a20, 4, .6); gl.position.set(q.x, q.y + 1, q.z); scene.add(gl); } }
  // torches on poles along the trodden way, so you can see it through the dust
  for (let i = 30; i < Y.path.length - 10; i += 44) { const [s, x, , h] = Y.path[i], a = Math.atan2(Y.path[i + 1][1] - Y.path[i - 1][1], Y.path[i + 1][0] - Y.path[i - 1][0]), sd = i % 88 ? 1 : -1, ps = s - Math.sin(a) * sd * (h + 1.2), px = x + Math.cos(a) * sd * (h + 1.2), q = tw(ps, px, at(ps, px)); part(GEO.cyl, wood, scene, q.x, q.y + 1.5, q.z, .07, 3, .07); TH.fires = TH.fires || []; TH.fires.push([ps, px, at(ps, px) + 3]); const gl = glowSprite(0xffa040, 1.6, .55); gl.position.set(q.x, q.y + 3.1, q.z); scene.add(gl); }
  // the last gate: two great piers of black rock and a lintel, fire on either side
  { const [gs_, gx, gy] = Y.gate; for (const sd of [-1, 1]) { const q = tw(gs_, gx + sd * 5.6, gy); part(new THREE.CylinderGeometry(1.9, 2.8, 16, 7), rockD, scene, q.x, q.y + 8, q.z); part(GEO.cone, dark, scene, q.x, q.y + 18.5, q.z, 1.8, 5, 1.8); TH.fires.push([gs_ - 2.6, gx + sd * 5.6, gy + 4.5]); const gl = glowSprite(0xff7a20, 7, .6); gl.position.copy(tw(gs_ - 2.6, gx + sd * 5.6, gy + 4.5)); scene.add(gl); } const lq = tw(gs_, gx, gy + 13); part(GEO_BOX, rockD, scene, lq.x, lq.y, lq.z, 13.5, 2.4, 3.4); const lit = glowSprite(0xffa060, 11, .35); lit.position.copy(tw(gs_ + 1.5, gx, gy + 4)); scene.add(lit); TH.exitGlow = lit; }
  // on the skyline: Barad-dûr with the Eye on top, and the Mountain burning away to the north
  const far = lam(0x1c1412), bd = tw(150, 150, 0); TH.eyeAt = new V3(bd.x, 158, bd.z);
  for (const [rt, rb, h, y] of [[19, 34, 44, 22], [14, 22, 44, 66], [10, 15, 34, 105], [5, 9, 18, 131]]) part(new THREE.CylinderGeometry(rt, rb, h, 8), far, scene, bd.x, y, bd.z);
  for (const sd of [-1, 1]) { const h = part(GEO.cone, far, scene, bd.x + sd * 7, 152, bd.z, 3, 24, 3); h.rotation.z = -sd * .22; }
  { const e = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.eye, transparent: true, depthWrite: false, fog: false })); e.scale.set(24, 16, 1); e.position.copy(TH.eyeAt); e.userData.keep = true; scene.add(e); const eg = glowSprite(0xff3a08, 80, .75); eg.material.fog = false; eg.position.copy(TH.eyeAt); scene.add(eg); }
  { const dm = gradCone(120, 170, 9, 0x3a3432, 0x24201e), dp = tw(230, -60, 0); dm.position.set(dp.x, 70, dp.z); scene.add(dm); const dg = glowSprite(0xff5010, 130, .85); dg.material.fog = false; dg.position.set(dp.x, 160, dp.z); scene.add(dg); }
  bakeScenery(scene.children.slice(first));
  // the Eye's pool on the ground (a grid laid over the land each frame) and the beam down to it, kept apart from the baked scenery
  const n = 16, pos = new Float32Array((n + 1) * (n + 1) * 3), uv = [], idx = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { uv.push(i / n, j / n); if (i < n && j < n) { const a = j * (n + 1) + i; idx.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } }
  const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); eg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); eg.setIndex(idx);
  const pool = new THREE.Mesh(eg, new THREE.MeshBasicMaterial({ map: TX.eyeSpot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); pool.frustumCulled = false; pool.userData.keep = true; pool.visible = false; scene.add(pool); TH.pool = pool; TH.poolN = n;
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.5, 1, 1, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xff3a10, transparent: true, opacity: .13, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); beam.frustumCulled = false; beam.userData.keep = true; beam.visible = false; scene.add(beam); TH.beam = beam;
}
const EYE = { s: 0, x: 0, ts: 0, tx: 0, m: 0, cool: 0, stick: 0, t: 0, warned: false, R: 6.4 };
function resetEye() { Object.assign(EYE, { s: P.s + 34, x: P.x + 26, ts: P.s + 20, tx: P.x, m: 0, cool: 0, stick: 0, t: 0, warned: false }); }
function updateMordorKH(dt) {
  const TH = THEMES.mordorkh, on = !!LV && LV.theme === 'mordorkh' && state !== 'map' && state !== 'title'; if (TH.pool) { TH.pool.visible = TH.beam.visible = on; } if (!on) return;
  const Y = LV.layout, play = state === 'play';
  // the dust on the wind, the fires, the ash pits
  if (Math.random() < dt * 14) smoke.spawn(...tw(P.s + rand(-22, 22), P.x + rand(-22, 22), P.y + rand(.3, 3)).toArray(), rand(1, 3), rand(-.1, .3), rand(1, 3), rand(3, 5), 1, 4, [.26, .25, .24], [.36, .34, .32], 0, .12);
  for (const [s, x, y] of TH.fires || []) if (Math.hypot(s - P.s, x - P.x) < 45 && Math.random() < dt * 16) bfire(tw(s + rand(-.3, .3), x + rand(-.3, .3), y + .4), .9, 1.8);
  for (const [s, x, y] of TH.plumes || []) if (Math.hypot(s - P.s, x - P.x) < 60 && Math.random() < dt * 2) smoke.spawn(...tw(s, x, y + .5).toArray(), rand(-.3, .3), rand(1.5, 3), rand(-.3, .3), rand(4, 7), 1.4, 6, [.1, .08, .07], [.22, .18, .16], -.1, .25);
  if (TH.exitGlow) TH.exitGlow.material.opacity = .32 + Math.sin(T * 3) * .1;
  // the Eye: it wanders the land ahead of you, sometimes turning your way, and it's a little slower than you can run
  EYE.t += dt; EYE.cool -= dt; EYE.stick -= dt;
  if (EYE.stick > 0) { EYE.ts = P.s; EYE.tx = P.x; }
  else if (Math.hypot(EYE.ts - EYE.s, EYE.tx - EYE.x) < 2) {
    let bi = 0, bd = 1e9; for (let i = 0; i < Y.path.length; i += 6) { const d = Math.hypot(Y.path[i][0] - P.s, Y.path[i][1] - P.x); if (d < bd) { bd = d; bi = i; } }
    const hunt = Math.random() < .42, q = Y.path[Math.min(Y.path.length - 1, bi + (rand(14, 70) | 0))];
    EYE.ts = clamp(hunt ? P.s + rand(-5, 5) : q[0] + rand(-14, 14), -72, 72); EYE.tx = clamp(hunt ? P.x + rand(-5, 5) : q[1] + rand(-14, 14), -72, 72);
  }
  const ed = Math.hypot(EYE.ts - EYE.s, EYE.tx - EYE.x) || 1, ev = (EYE.stick > 0 ? 8 : EYE.cool > 0 ? 3 : 5.6) * dt; if (play) { EYE.s += (EYE.ts - EYE.s) / ed * Math.min(ed, ev); EYE.x += (EYE.tx - EYE.x) / ed * Math.min(ed, ev); }
  const n = TH.poolN, pa = TH.pool.geometry.attributes.position, Rr = EYE.R * (1 + Math.sin(T * 3.2) * .03) * 1.15, co = Math.cos(T * .25), si = Math.sin(T * .25); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = (i / n * 2 - 1) * Rr, v = (j / n * 2 - 1) * Rr, s = EYE.s + u * co - v * si, x = EYE.x + u * si + v * co, q = tw(s, x, terrainAt(s, x, true) + .22, _a); pa.setXYZ(j * (n + 1) + i, q.x, q.y, q.z); } pa.needsUpdate = true;
  { const A = TH.eyeAt, B_ = tw(EYE.s, EYE.x, terrainAt(EYE.s, EYE.x, true)), m = TH.beam, dir = B_.clone().sub(A), L_ = dir.length(); m.position.copy(A).addScaledVector(dir, .5); m.quaternion.setFromUnitVectors(UPV, dir.normalize().negate()); m.scale.set(EYE.R, L_, EYE.R); m.material.opacity = .1 + EYE.m * .22; }
  if (!play) return;
  const inside = Math.hypot(P.s - EYE.s, P.x - EYE.x) < EYE.R && EYE.cool <= 0 && !KH.reacting;
  EYE.m = clamp(EYE.m + (inside ? dt / 1.1 : -dt / 1.6), 0, 1);
  if (inside && !EYE.warned) { EYE.warned = true; banner('THE EYE IS UPON YOU! GET OUT OF THE LIGHT!', 1.6); S.screech(); }
  if (!inside && EYE.m <= 0) EYE.warned = false;
  if (inside) cam.shake = Math.max(cam.shake, EYE.m * .22);
  if (EYE.m >= 1) {   // found: fire on the spot, and hunters sent there. Then it looks away for a while
    EYE.m = 0; EYE.cool = 9; EYE.stick = 2.2; EYE.warned = false; S.roar(); flashV = Math.max(flashV, .55); cam.shake = .8; banner('THE EYE HAS FOUND YOU!', 2);
    const p = tw(P.s, P.x, P.y + .4); for (let k = 0; k < 26; k++) bfire(tw(P.s + rand(-2.6, 2.6), P.x + rand(-2.6, 2.6), P.y + rand(0, 2)), 1.8, 3.4); sparks(p, 40, 11, [1, .9, .5], [1, .3, .1], .3);
    khHurt(20, { s: P.s, x: P.x }, { unblock: true, kb: 5 });
    if (!Y.plazas.some(q => q.eye && !q.done)) { const a = LV.layout.plazas.filter(q => q.done).length, pk = [['o', 'o', 'M'], ['w', 'w', 'o', 'M'], ['n', 'o', 'M', 'j'], ['n', 'E', 'H', 'w'], ['R', 'n', 'H', 'M']][Math.min(4, a)]; Y.plazas.push({ s: P.s, x: P.x, y: P.y, r: 8, waves: [pk], title: '', eye: true, done: false, wave: 0, near: true, waveT: .5 }); }
  }
  // the far gate
  const G = Y.gate; if (Math.hypot(P.s - G[0], P.x - G[1]) < 3.6 && Math.abs(P.y - G[2]) < 5) { banner('THROUGH THE GATE OF GORGOROTH!', 2.2); roamWin('YOU HAVE CROSSED GORGOROTH!'); }
}
THEMES.mordorkh = natTheme({
  wallTex: TX.rock, floorTex: TX.dark, tint: [.8, .7, .68], door: 0x8a5a4a,
  env: { sky: [0x101012, 0x1e1e22, 0x34322f, 0x5a4a3c], fog: [45, 260], fogC: 0x3a3836, amb: [0x8a8684, .8], hemi: [0xc8c4c0, 0x2a2624, .55], sun: [0xd8ccc0, .8], east: [0xff7a40, .12], cloud: 0x2e2c2a, bloom: .3, sunDir: [70, 34, 60] },   // (ash-dark sky over grey rock, only the Mountain's glow red)
  orc: MT_ORC,
  scenery(L) { buildMordorKH(L, this); },
});
// --- Mount Doom: run the broken stone way up the Mountain, into the screen, with the camera on your back. A river of fire pours down the slope under the path between walls of burning
//     rock, lava falls from the crags on either side, and sheets of flame blow across it. Stairs and gaps, slabs that slide and rise, stones that crumble under you, vents that
//     blow fire in turn so you time your run, burning rocks thrown from the summit, orcs on the wider landings, crates along the way. Fall and the fire has you. The Crack is at the top.

// the way winds left and right as it climbs (straight at the foot, and at the last gate)
function doomCurve(s) { const E = TAU * DOOM_R, k = clamp((s - 10) / 25, 0, 1) * clamp((E - 14 - s) / 25, 0, 1); return k * (.38 * Math.sin(s * .026 + .5) + .2 * Math.sin(s * .058 + 1.3)); }
function doomCourse() {
  const c = { pillars: [], plats: [], jets: [], crates: [], orcs: [], apples: [], bombs: [] }; let s = 6.5, y = 0;
  const land = (len, x0 = -3.5, x1 = 3.5) => { c.pillars.push([s, s + len, x0, x1, +y.toFixed(2)]); const a = s; s += len; return a; };
  const stairs = (n, x0, x1, rs = .34, l = .85) => { for (let k = 0; k < n; k++) { y += rs; land(l, x0, x1); } };
  const dip = (n, x0 = -1.8, x1 = 1.8, deep = .42) => { for (let k = 0; k < n; k++) { y -= deep; land(.9, x0, x1); } land(4, x0 - .4, x1 + .4); for (let k = 0; k < n; k++) { y += deep; land(.9, x0, x1); } };   // (down into a hollow in the rock and up out of it again)
  const gap = g => { s += g; };
  const row = (a, n, x, gapS = 1.05, k = 'b') => { for (let i = 0; i < n; i++) c.crates.push([k, a + i * gapS, x]); };
  const line = (a, b, x, n) => c.apples.push([a, b, x, y + .8, n]);
  // the foot of the path: open, a first few crates and a flight of steps
  y = 1; let a = land(9); row(a + 2, 3, -2); c.crates.push(['q', a + 6, 2]); line(a + 1, a + 8, 0, 6);
  stairs(6, -2, 2); y += 0; a = land(7, -2.2, 2.2); line(a + 1, a + 6, 0, 5); c.orcs.push(['grunt', a + 4.5, 0, y]);
  // stepping stones over the fire, left, right, left
  for (const [x0, x1] of [[-2.6, -.1], [.1, 2.6], [-2.6, -.1], [.1, 2.6]]) { gap(2.2); y += .55; a = land(3.6, x0, x1); c.apples.push([a + 1.8, a + 1.8, (x0 + x1) / 2, y + .8, 1]); }
  // a landing and the first vents, one after another: go when the way ahead has died down
  gap(2); y += .4; a = land(5); c.crates.push(['c', a + 2.5, 2.6]); stairs(4, -1.8, 1.8);
  a = land(17, -1.9, 1.9); for (const [d, x, ph] of [[3, 0, 0], [7, 0, 1], [11, 0, 2], [15, 0, 3]]) c.jets.push({ s: a + d, x, y, per: 4, ph }); line(a + 1, a + 16, 0, 9);
  // slabs sliding from side to side
  for (const [ax, ph] of [[2.2, 0], [2.4, 1.6], [2.2, 3.1]]) { gap(1.8); y += .45; c.plats.push({ s: s + 1.8, x: 0, y, w: 3, l: 3.6, ax, sp: 1.1, ph }); s += 3.6; }
  gap(1.4); y += .3; dip(4); a = land(9); row(a + 1, 2, 2.4); c.crates.push(['r', a + 4, -2.4], ['l', a + 7.5, 2.4]); c.orcs.push(['archer', a + 7.5, -2, y], ['grunt', a + 4.5, 1, y]); line(a + 1, a + 8, 0, 6);
  stairs(8, -1.7, 1.7);
  // two lanes of vents, out of step: cross from one to the other to get by
  a = land(22); for (let k = 0; k < 5; k++) c.jets.push({ s: a + 3 + k * 4, x: -1.8, y, per: 3.2, ph: k % 2 ? 0 : 1.6 }, { s: a + 3 + k * 4, x: 1.8, y, per: 3.2, ph: k % 2 ? 1.6 : 0 }); line(a + 1, a + 21, 0, 12); c.crates.push(['c', a + 20.5, -3]);
  // slabs that rise and fall, climbing: wait for yours
  for (const [ph, x] of [[0, 0], [1.3, -1.2], [2.6, 1.2], [3.9, 0]]) { gap(1.8); y += .7; c.plats.push({ s: s + 1.8, x, y, w: 3, l: 3.6, ay: .6, sp: 1.1, ph }); s += 3.6; }
  gap(1.5); y += .8; a = land(10); row(a + 2, 3, -2.2); c.crates.push(['q', a + 3, 2.2], ['su', a + 8, -2.4]); c.orcs.push(['grunt', a + 5, 1.5, y], ['grunt', a + 7.5, -1, y], ['archer', a + 9, 2.4, y]);
  stairs(6, -1.6, 1.6);
  // stones that give way the moment you stand on them: don't stop
  for (const x of [0, 1.1, -.4, -1.3, .3, 1.2]) { gap(1.8); y += .35; c.plats.push({ s: s + 1.7, x, y, w: 2.6, l: 3.4, crumble: true }); s += 3.4; }
  gap(1.5); y += .3; a = land(6); c.crates.push(['c', a + 3, 2.6]); dip(5, -1.6, 1.6, .5);
  // the long ledge under the rain of burning rock, narrow, with orcs on it
  stairs(7, -1.6, 1.6); a = land(26, -1.8, 1.8); c.bombs.push([a, a + 26]); c.orcs.push(["grunt", a + 8, 0, y], ["archer", a + 15, 0, y], ["grunt", a + 22, 0, y]); line(a + 1, a + 25, 0, 14); c.jets.push({ s: a + 11, x: 0, y, per: 3.6, ph: 0 }, { s: a + 19, x: 0, y, per: 3.6, ph: 1.2 });
  // the last slabs, one more flight, and the ledge up to the Crack
  for (const [ax, ay, ph] of [[1.8, 0, 0], [0, .9, 1.2], [1.8, 0, 2.2]]) { gap(1.8); y += .6; c.plats.push({ s: s + 1.8, x: 0, y, w: 3, l: 3.6, ax, ay: ay * .7, sp: 1.1, ph }); s += 3.6; }
  gap(1.5); y += .9; stairs(5, -2, 2);
  c.pillars.push([s, TAU * DOOM_R + 2, -3.5, 3.5, +y.toFixed(2)]); c.end = s; c.R = DOOM_R; return c;
}
function runC(id) { return runC[id] || (runC[id] = id === 'ungol' ? ungolCourse() : doomCourse()); }   // (the run's course: Mount Doom's, or the Stairs of Cirith Ungol's)
function doomC() { return runC('doom'); }
const curC = () => runC(LV && LV.run || 'doom');

function doomYAt(s) {   // (the river of fire's height under the way: the way's own height, smoothed, a good drop below it)
  const C = curC(); if (!C.prof) { const N = Math.ceil(TAU * C.R) + 120, a = new Float32Array(N); let last = 0; const list = [...C.pillars.map(p => [p[0], p[1], p[4]]), ...C.plats.map(p => [p.s - p.l / 2, p.s + p.l / 2, p.y])].sort((u, v) => u[0] - v[0]); for (let k = 0, i = 0; k < N; k++) { const s_ = k - 24; while (i < list.length && list[i][0] <= s_) last = list[i++][2]; a[k] = last; } const b = a.slice(); for (let k = 0; k < N; k++) { let t = 0, n = 0; for (let q = -9; q <= 9; q++) { const j = k + q; if (j >= 0 && j < N) { t += a[j]; n++; } } b[k] = t / n; } C.prof = b; }
  const q = clamp(s + 24, 0, C.prof.length - 1.01), k = q | 0; return lerp(C.prof[k], C.prof[k + 1], q - k) - 5;
}
TX.doomRock = hdTex(256, 256, g => { g.fillStyle = '#1e1412'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1500; i++) { g.fillStyle = sr() < .55 ? 'rgba(0,0,0,.4)' : 'rgba(92,62,50,.28)'; g.fillRect(sr() * 256, sr() * 256, 1 + sr() * 7, 1 + sr() * 7); } for (let i = 0; i < 34; i++) { let x = sr() * 256, y = sr() * 256, a = sr() * 6.3; const hot = sr() < .45; g.strokeStyle = hot ? 'rgba(255,110,24,.95)' : 'rgba(12,6,4,.9)'; g.lineWidth = hot ? 1 + sr() * 1.8 : 1.5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { a += (sr() - .5) * 1.6; x += Math.cos(a) * 12; y += Math.sin(a) * 12; g.lineTo(x, y); } g.stroke(); } });
TX.lavaFlow = hdTex(256, 256, g => { const gr = g.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0, '#ff7a14'); gr.addColorStop(.5, '#ffb030'); gr.addColorStop(1, '#ff6a10'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 90; i++) { const x = sr() * 256, y = sr() * 256, r = 6 + sr() * 24; for (const [ox, oy] of [[0, 0], [256, 0], [-256, 0], [0, 256], [0, -256]]) { g.fillStyle = sr() < .55 ? 'rgba(60,14,4,.9)' : 'rgba(150,36,6,.82)'; g.beginPath(); g.ellipse(x + ox, y + oy, r, r * (.35 + sr() * .5), sr() * 3, 0, 7); g.fill(); } } for (let i = 0; i < 70; i++) { g.strokeStyle = sr() < .5 ? 'rgba(255,230,120,.9)' : 'rgba(255,170,50,.8)'; g.lineWidth = 1 + sr() * 2.5; let x = sr() * 256, y = sr() * 256; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (sr() - .5) * 26; y += 6 + sr() * 12; g.lineTo(x, y); } g.stroke(); } });
function buildDoom(L, TH) {
  const first = scene.children.length, sky = TH.env, E = TAU * DOOM_R, Ya = doomYAt;
  // the river of fire pouring down the Mountain, and the slope's walls of burning rock either side of it
  const flow = TX.lavaFlow.clone(); flow.needsUpdate = true; flow.wrapS = flow.wrapT = THREE.RepeatWrapping; TH.flow = flow;
  const strip = (x0, x1, nx, yAtX, mat, uvs = 1) => { const ns = 72, pos = [], uv = [], idx = []; for (let j = 0; j <= ns; j++) { const s = -24 + j / ns * (E + 90); for (let i = 0; i <= nx; i++) { const x = lerp(x0, x1, i / nx), q = tw(s, x, Ya(s) + yAtX(x, s)); pos.push(q.x, q.y, q.z); uv.push(x / 9 * uvs, s / 9 * uvs); if (j < ns && i < nx) { const a = j * (nx + 1) + i; idx.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.userData.keep = true; m.frustumCulled = false; scene.add(m); return m; };
  strip(-13, 13, 6, () => 0, new THREE.MeshBasicMaterial({ map: flow, color: 0xd8c8b8, side: THREE.DoubleSide, fog: false }));
  const rockM = surf(TX.doomRock, { sky, color: 0xa08a7a, rough: .9, bump: 4, glow: .55, side: THREE.DoubleSide }), bank = (x, s) => { const d = Math.abs(x) - 11, v = Math.sin(s * .13 + x * .3) * 1.6 + Math.sin(s * .37 - x * .21) * .8; return Math.max(-.4, d) * (.9 + .35 * Math.sin(s * .05 + x * .08)) + Math.max(0, d) * Math.max(0, d) * .05 + (d > 0 ? v : 0) - .15; };
  for (const [a, b] of [[-11, -58], [11, 58]]) strip(a, b, 16, bank, rockM);
  // jagged black crags standing up out of the slope, the hot rock showing through
  const crag = new THREE.IcosahedronGeometry(1, 1), cr = [], sp = []; for (let k = 0; k < 170; k++) { const sd = k % 2 ? 1 : -1, s = rand(-20, E + 60), x = sd * rand(11.5, 50), big = k % 3 === 0, r = big ? rand(3, 8) : rand(.8, 2.6), q = tw(s, x, Ya(s) + bank(x, s)); (k % 4 === 0 ? sp : cr).push(k % 4 === 0 ? [q.x, q.y + r * 1.6, q.z, r * .6, r * 3.6, r * .6, rand(0, 3)] : [q.x, q.y + r * .3, q.z, r, r * rand(.6, 1.3), r, rand(0, 3)]); } instanced(crag, rockM, cr); instanced(new THREE.ConeGeometry(1, 1, 6, 2), rockM, sp);
  // rocks standing in the fire itself
  const isl = []; for (let k = 0; k < 44; k++) { const s = rand(-10, E), x = (k % 2 ? 1 : -1) * rand(4.6, 10.6), r = rand(.5, 1.6), q = tw(s, x, Ya(s)); isl.push([q.x, q.y + r * .1, q.z, r, r * .7, r, rand(0, 3)]); } instanced(crag, rockM, isl);
  // the lava falls: bright ropes of it pouring off the crags into the river
  TH.falls = []; const fallT = flow.clone(); fallT.needsUpdate = true; fallT.wrapS = fallT.wrapT = THREE.RepeatWrapping; fallT.repeat.set(1, 3); TH.fallT = fallT; const fallM = new THREE.MeshBasicMaterial({ map: fallT, side: THREE.DoubleSide, fog: false });
  for (let s = 12, k = 0; s < E; s += rand(20, 32), k++) { const sd = k % 2 ? 1 : -1, x = sd * rand(11.5, 14), w = rand(3, 6), h = rand(14, 26), y0 = Ya(s) - .4, q = tw(s, x, y0 + h / 2), m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 1, 1), fallM); m.position.copy(q); m.rotation.y = Math.PI / 2 * sd + Math.PI / 2 * 0; m.rotation.y = Math.PI / 2; m.userData.keep = true; scene.add(m); const top = tw(s, x + sd * 1.4, y0 + h + 1); part(GEO.ico, rockM, scene, top.x, top.y, top.z, w * .9, 3, w * .9); const gl = glowSprite(0xff7a20, w * 3.2, .55); gl.position.copy(q); gl.material.fog = false; scene.add(gl); TH.falls.push([s, x, y0]); }
  // the Mountain's cone filling the sky ahead, its top alight, the Crack's glare over the last gate; Barad-dûr far off, with the Eye
  { const c = gradCone(190, 240, 10, 0x4a1e12, 0x140807), q = tw(E + 210, 0, 0); c.position.set(q.x, Ya(E) + 80, q.z); scene.add(c); const g1 = glowSprite(0xff5010, 170, .85); g1.material.fog = false; g1.position.set(q.x, Ya(E) + 190, q.z); scene.add(g1); const g2 = glowSprite(0xffa040, 34, .8); g2.material.fog = false; g2.position.copy(tw(E - 4, 0, Ya(E) + 9)); scene.add(g2); }
  { const bd = tw(E * .35, -280, 0); let y = -20; for (const [rt, rb, h] of [[14, 20, 40], [10, 14, 60], [7, 10, 50], [4, 7, 28]]) { const m = part(new THREE.CylinderGeometry(rt, rb, h, 8), lam(0x120c0c), scene, bd.x, y + h / 2, bd.z); y += h; } const eye = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.eye, transparent: true, depthWrite: false, fog: false })); eye.scale.set(30, 20, 1); eye.position.set(bd.x, y + 10, bd.z); eye.userData.keep = true; scene.add(eye); const eg = glowSprite(0xff3a08, 70, .7); eg.material.fog = false; eg.position.copy(eye.position); scene.add(eg); }
  // the vents in the path
  for (const j of doomC().jets) { const q = tw(j.s, j.x, j.y + .02); const v = part(new THREE.CylinderGeometry(.66, .78, .14, 10), lam(0x140c0a), scene, q.x, q.y + .05, q.z); const h = part(new THREE.CircleGeometry(.46, 10), new THREE.MeshBasicMaterial({ color: 0xff6a20 }), scene, q.x, q.y + .13, q.z); h.rotation.x = -Math.PI / 2; j.gl = glowSprite(0xff7a20, 2, .3); j.gl.position.set(q.x, q.y + .5, q.z); scene.add(j.gl); }
  // the way built up in great courses of stone out of the fire, as CTF-Magma's causeways are and Mordor's forts: faced along both sides of every long landing, arches between towers over
  // the greater ones, red banners, spikes of iron along the towers' heads
  { const M = stoneKit(sky, [0x7a5a4c, 0x684a3e, 0x563c32], null), iron = lam(0x1e1816, { emissive: 0x100402 }); let n = 0;
    for (const [s0, s1, x0, x1, top] of doomC().pillars) { const len = s1 - s0; if (len < 4 || s0 < 2) continue; const sm = (s0 + s1) / 2, y0 = Math.max(Ya(sm) - .6, top - 4.5), h = top - y0 - .12; for (const [x, sd] of [[x0, -1], [x1, 1]]) M.line(s0 + .1, x + sd * .22, s1 - .1, x + sd * .22, y0, h, .5, { cap: false });
      if (len < 5 || x1 - x0 < 4 || s1 > E - 8) continue; if (n++ % 2) continue; const s = s0 + len * .5, w = Math.max(x1, -x0) + 1.9;
      for (const sd of [-1, 1]) { const yt = M.tower(s, sd * w, Ya(s) - 1.5, [[1.5, top - Ya(s) + 6.5], [1.25, 2.4]], { win: false }), q = tw(s, sd * w, yt); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU, sp = part(GEO.cone, iron, scene, q.x + Math.cos(a) * 1, q.y + 1, q.z + Math.sin(a) * 1, .16, 2.4, .16); sp.rotation.set(Math.sin(a) * .25, 0, -Math.cos(a) * .25); } const gl = glowSprite(0xff8a30, 4, .6); gl.position.set(q.x, q.y + .6, q.z); scene.add(gl);
        const b = new THREE.Group(); place(b, s - 1.55, sd * w, top + 4.6); scene.add(b); part(GEO_BOX, lam(0x7a140c, { emissive: 0x200402 }), b, 0, 0, 0, 1.3, 3.2, .06); part(GEO.sph, lam(0xf09a20, { emissive: 0x7a3004 }), b, 0, .5, -.06, .42, .24, .05); }
      for (const o of [-.3, .3]) M.arch(s + o, 0, top, Math.PI, w - .8, 7.4, 0); }
    M.flush(); }
  // braziers on the landings  TH.braz = []; for (const [s0, s1, x0, x1, top] of doomC().pillars) { if (s1 - s0 < 5 || x1 - x0 < 5) continue; for (const x of [x0 + .45, x1 - .45]) { const q = tw(s0 + .6, x, top); part(GEO.cyl, lam(0x1a1210), scene, q.x, q.y + .55, q.z, .12, 1.1, .12); part(new THREE.CylinderGeometry(.34, .18, .28, 8), lam(0x2a1a14), scene, q.x, q.y + 1.18, q.z); TH.braz.push([s0 + .6, x, top + 1.3]); const gl = glowSprite(0xff8a30, 2.4, .6); gl.position.set(q.x, q.y + 1.4, q.z); scene.add(gl); } }
  bakeScenery(scene.children.slice(first));
}
// --- The Escape: the Ring has gone into the fire and the Mountain is coming down. On Thorondor's back Gandalf flies out through the burning passages, always forward: steer round falling
//     rock, pillars and spouts of lava, through the holes in the walls that have come down, then out into the open over the ruin of Mordor, between spires, past fell beasts and burning
//     rocks, to the clean air. W A S D fly him, Space rolls clear of a blow, K strikes with his talons (rocks and fell beasts, not the Mountain). Gandalf keeps his HP; each gate is a checkpoint.

function eagSS(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
function eagleC(s) { const hall = 1 - eagSS(50, 130, s), out = eagSS(EAG_S1 - 20, EAG_S1 + 40, s); return [Math.sin(s * .012) * 14 + Math.sin(s * .031) * 5, 30 + Math.sin(s * .018) * 7 + s * .035, lerp(12 + 14 * hall, 30, out), lerp(8 + 9 * hall, 15, out)]; }
function eagleCourse() {
  if (eagleCourse.c) return eagleCourse.c;
  const C = eagleCourse.c = { rocks: [], cols: [], jets: [], gates: [], spires: [], rings: [], beasts: [] }; let n = 0;
  for (let s = 120; s < EAG_S1 - 34; s += rand(19, 27), n++) { const [, , rx, ry] = eagleC(s), ox = rand(-.72, .72) * rx, oy = rand(-.6, .6) * ry;
    if (n % 7 === 6) { C.gates.push({ s, hx: rand(-.45, .45) * rx, hy: rand(-.3, .3) * ry, hr: 5.4 }); s += 14; }
    else if (n % 3 === 0) C.rocks.push({ s, ox, oy, r: rand(1.9, 2.8), fall: 1 });
    else if (n % 3 === 1) C.cols.push({ s, ox, r: rand(1.2, 1.9) });
    else C.jets.push({ s, ox, per: rand(2.4, 3.2), ph: rand(0, 3) });
    if (n % 2 === 0) C.rings.push([s + 10, rand(-.5, .5) * rx, rand(-.4, .4) * ry]);
  }
  for (let s = EAG_S1 + 60; s < EAG_END - 70; s += rand(18, 28), n++) { const [, , rx] = eagleC(s); if (n % 4 === 0) C.rocks.push({ s, ox: rand(-.75, .75) * rx, oy: rand(-.6, .6) * 15, r: rand(2.2, 3.4), fall: .5 }); else C.spires.push({ s, ox: rand(-.85, .85) * rx, r: rand(2.2, 3.6), top: rand(-3, 11) }); if (n % 3 === 0) C.rings.push([s + 9, rand(-.5, .5) * rx, rand(-.4, .4) * 15]); }
  for (const s of [EAG_S1 + 190, EAG_S1 + 400, EAG_S1 + 560, EAG_S1 + 690]) C.beasts.push({ s, ox: rand(-10, 10), oy: rand(-5, 5), r: 3.4 });
  return C;
}
function eagleLayout() { const c = eagleC(-16); return { field: [-40, EAG_END + 200, -90, 90], start: [-16, c[0]], startY: c[1], noFloor: true, flight: true, layout: { blocks: [], plazas: [] } }; }
function eagleContent() { for (const [s, ox, oy] of eagleCourse().rings) { const c = eagleC(s); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; addApple(s, c[0] + ox + Math.cos(a) * 1.5, c[1] + oy + Math.sin(a) * 1.5); } } }
function makeEagle() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); const BR = lam(0x6a4422), GD = lam(0xb88a3a), DK = lam(0x3a2412), BK = lam(0xe0b040);
  part(GEO.sph, BR, body, 0, 0, 0, .95, .8, 2.4); part(GEO.sph, GD, body, 0, .42, 1.9, .62, .58, .85); const bk = part(new THREE.ConeGeometry(.2, .75, 6), BK, body, 0, .3, 2.95); bk.rotation.x = Math.PI / 2 + .35; for (const sx of [-1, 1]) part(GEO.sph, bas(0xfff0a0), body, sx * .34, .58, 2.42, .07, .07, .07);
  for (let k = 0; k < 5; k++) { const f = part(GEO_BOX, k % 2 ? BR : DK, body, (k - 2) * .34, -.05, -2.9 - Math.abs(k - 2) * -.12, .34, .08, 1.9); f.rotation.y = (k - 2) * .12; }
  const wing = sx => { const g = new THREE.Group(); g.position.set(sx * .75, .3, .3); body.add(g); for (let k = 0; k < 7; k++) { const L_ = 4.6 - k * .22, w = part(GEO_BOX, k % 2 ? BR : DK, g, sx * (k + .6) * .92, 0, -.55 - k * .14, 1.05, .08, L_ * .55); w.rotation.y = -sx * k * .05; } const t = new THREE.Group(); t.position.set(sx * 6.6, 0, 0); g.add(t); for (let k = 0; k < 4; k++) part(GEO_BOX, GD, t, sx * k * .5, 0, -1 - k * .15, .5, .06, 1.4); return g; };
  const wings = [wing(1), wing(-1)], shadow = new THREE.Group(); const M = { root, body, wings, shadow }; addSkin(M, 'eagle', body, root); scene.add(root); root.visible = false; return M;
}
function buildEagleLv(L, TH) {
  const first = scene.children.length, sky = TH.env, Co = eagleCourse(), rockM = surf(TX.doomRock, { sky, color: 0xa89080, rough: .9, bump: 4, glow: .6, side: THREE.DoubleSide });
  const flow = TX.lavaFlow.clone(); flow.needsUpdate = true; flow.wrapS = flow.wrapT = THREE.RepeatWrapping; TH.flow = flow;
  // the passages: one long rough tube of burning rock, a river of fire along its floor
  { const NS = 110, NA = 22, pos = [], uv = [], idx = []; for (let j = 0; j <= NS; j++) { const s = -50 + j / NS * (EAG_S1 + 40), [cx, cy, rx, ry] = eagleC(s); for (let i = 0; i <= NA; i++) { const a = i / NA * TAU, n = 1.12 + Math.sin(a * 5 + s * .11) * .07 + Math.sin(a * 3 - s * .07) * .09 + Math.sin(a * 11 + s * .3) * .03, q = tw(s, cx + Math.cos(a) * rx * n, cy + Math.sin(a) * ry * n); pos.push(q.x, q.y, q.z); uv.push(i / NA * 6, s / 16); if (j < NS && i < NA) { const k = j * (NA + 1) + i; idx.push(k, k + 1, k + NA + 1, k + 1, k + NA + 2, k + NA + 1); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, rockM); m.userData.keep = true; m.frustumCulled = false; scene.add(m);
    const lp = [], lu = [], li = []; for (let j = 0; j <= NS; j++) { const s = -50 + j / NS * (EAG_S1 + 40), [cx, cy, rx, ry] = eagleC(s); for (let i = 0; i <= 4; i++) { const u = i / 4 * 2 - 1, q = tw(s, cx + u * rx * 1.05, cy - ry * .86); lp.push(q.x, q.y, q.z); lu.push(u * 2.6, s / 11); if (j < NS && i < 4) { const k = j * 5 + i; li.push(k, k + 1, k + 5, k + 1, k + 6, k + 5); } } }
    const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); g2.setAttribute('uv', new THREE.Float32BufferAttribute(lu, 2)); g2.setIndex(li); const r = new THREE.Mesh(g2, new THREE.MeshBasicMaterial({ map: flow, color: 0xe0d0c0, side: THREE.DoubleSide, fog: false })); r.userData.keep = true; r.frustumCulled = false; scene.add(r); }
  // the walls that have come down: a slab of rock across the way with a hole in it, burning round the rim
  for (const G of Co.gates) { const [cx, cy, rx, ry] = eagleC(G.s), big = Math.max(rx, ry) * 1.6, sh = new THREE.Shape(); sh.absarc(0, 0, big, 0, TAU, false); const h = new THREE.Path(); h.absarc(-G.hx, G.hy, G.hr, 0, TAU, true); sh.holes.push(h); const gm = part(new THREE.ExtrudeGeometry(sh, { depth: 2.4, bevelEnabled: false, curveSegments: 24 }), rockM, scene, 0, 0, 0); gm.position.copy(tw(G.s, cx, cy)); const rim = new THREE.Mesh(new THREE.TorusGeometry(G.hr, .35, 8, 28), new THREE.MeshBasicMaterial({ color: 0xffa030 })); rim.position.copy(tw(G.s + 1.2, cx + G.hx, cy + G.hy)); rim.userData.keep = true; scene.add(rim); const gl = glowSprite(0xff7a20, G.hr * 3.2, .5); gl.position.copy(rim.position); gl.material.fog = false; scene.add(gl); }
  // pillars of rock floor to roof, spires standing up from the plain, the rocks that fall
  for (const c of Co.cols) { const [cx, cy, , ry] = eagleC(c.s), q = tw(c.s, cx + c.ox, cy); part(new THREE.CylinderGeometry(c.r * .85, c.r * 1.2, ry * 2.4, 8), rockM, scene, q.x, q.y, q.z); }
  const GROUND = -26; for (const c of Co.spires) { const [cx, cy] = eagleC(c.s), top = cy + c.top, q = tw(c.s, cx + c.ox, (top + GROUND) / 2); c.y1 = top; part(new THREE.ConeGeometry(c.r, top - GROUND, 7), rockM, scene, q.x, q.y, q.z); }
  for (const j of Co.jets) { const [cx, cy, , ry] = eagleC(j.s); j.y0 = cy - ry * .86; j.x = cx + j.ox; const gl = glowSprite(0xff7a20, 5, .5); gl.position.copy(tw(j.s, j.x, j.y0 + .5)); gl.material.fog = false; scene.add(gl); j.gl = gl; }
  TH.rockMeshes = Co.rocks.map(r => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r.r, 1), rockM); m.userData.keep = true; const gl = glowSprite(0xff8a30, r.r * 3.4, .55); m.add(gl); scene.add(m); r.m = m; return m; });
  // the ruin of Mordor below once you're out, the tower coming down, dawn ahead
  const land = new THREE.Mesh(new THREE.PlaneGeometry(1800, 2600), new THREE.MeshBasicMaterial({ map: (() => { const t = TX.lavaFlow.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(26, 36); TH.landT = t; return t; })(), color: 0xc8a890, fog: false })); land.rotation.x = -Math.PI / 2; land.position.copy(tw(EAG_S1 + 900, 0, GROUND)); land.userData.keep = true; scene.add(land);
  { const cr = []; for (let k = 0; k < 220; k++) { const s = rand(EAG_S1 - 20, EAG_END + 200), x = rand(-200, 200), r = rand(5, 22), q = tw(s, x, GROUND); cr.push([q.x, q.y + r * .3, q.z, r, r * rand(.6, 1.6), r, rand(0, 3)]); } instanced(new THREE.IcosahedronGeometry(1, 1), rockM, cr); }
  { const bd = tw(EAG_S1 + 520, -170, GROUND), T_ = new THREE.Group(); T_.position.copy(bd); T_.userData.keep = true; scene.add(T_); let y = 0; const m = lam(0x120c0c); for (const [rt, rb, h] of [[16, 26, 60], [11, 16, 70], [7, 11, 52], [3, 7, 26]]) { part(new THREE.CylinderGeometry(rt, rb, h, 8), m, T_, 0, y + h / 2, 0); y += h; } TH.tower = T_; }
  { const sun = glowSprite(0xffe0a0, 520, .95); sun.material.fog = false; sun.position.copy(tw(EAG_END + 260, 0, 120)); sun.userData.keep = true; scene.add(sun); TH.sun = sun; const d = new THREE.Mesh(new THREE.CircleGeometry(38, 28), new THREE.MeshBasicMaterial({ color: 0xfff4d8, fog: false })); d.position.copy(tw(EAG_END + 280, 0, 120)); d.rotation.y = Math.PI; d.userData.keep = true; scene.add(d); }
  bakeScenery(scene.children.slice(first));
  TH.eagle = makeEagle(); TH.eagle.root.userData.home = [CX, CZ];   // (made at the world's middle and flown to Gandalf: it belongs to this level, wherever it was first put; see sceneryFor)
  TH.beastM = Co.beasts.map(b => { const D = makeDragon(); b.m = D; D.root.visible = false; D.root.userData.home = [CX, CZ]; return D; });
}
const EAG = { vx: 0, vy: 0, rollT: 0, rollCD: 0, slow: 0, swipe: 0, t: 0, dir: 0 };
function resetEagle() { Object.assign(EAG, { vx: 0, vy: 0, rollT: 0, rollCD: 0, slow: 0, swipe: 0, t: 0, dir: 0 }); for (const r of eagleCourse().rocks) r.gone = false; for (const b of eagleCourse().beasts) b.gone = false; }
function eagleHit(s, x, dmg = 18) { if (EAG.rollT > 0 || KH.invT > 0) return; const hurtIt = !cheats.god; if (hurtIt) khHurt(dmg, { s: s + 1, x }, { unblock: true, kb: 0 }); else KH.invT = 1; P.vy = 0; P.ground = true; EAG.slow = .9; cam.shake = Math.max(cam.shake, .7); flashV = Math.max(flashV, .3); sparks(tw(P.s + 1, P.x, P.y), 24, 8, [1, .8, .5], [1, .3, .1]); }
function eagleMove(dt) {   // (instead of walking: always forward, steering in the plane across the way)
  const Co = eagleCourse(), v = EAG_V * (EAG.slow > 0 ? .62 : 1) * eagSS(-20, -14, P.s) + (P.s < -14 ? 12 : 0); EAG.slow -= dt; EAG.rollT -= dt; EAG.rollCD -= dt; EAG.swipe -= dt; KH.invT = Math.max(0, KH.invT - dt); P.invT = Math.max(0, P.invT - dt); P.s += v * dt; EAG.t += dt;
  if ((hit.Space || inp.jumpP) && EAG.rollCD <= 0) { EAG.rollT = .55; EAG.rollCD = 1.2; EAG.dir = inp.x < 0 ? -1 : 1; S.whoosh(); }
  if ((hit.KeyK || hit.Mouse0 || inp.spinP) && EAG.swipe < -.25) { EAG.swipe = .32; S.saberSwing(); const m = THEMES.eaglelv.eagle; if (m.skin && m.skin.obj) skinClip(m, 'attack_b', .5); for (const r of Co.rocks) if (!r.gone && r.s > P.s - 1 && r.s < P.s + 13) { const c = eagleC(r.s), y = c[1] + r.oy + Math.max(0, r.s - P.s) * .55 * r.fall; if (Math.hypot(c[0] + r.ox - P.x, y - P.y) < 7) { r.gone = true; r.m.visible = false; sparks(tw(r.s, c[0] + r.ox, y), 26, 8, [1, .8, .5], [1, .3, .1]); S.smash(); } } for (const b of Co.beasts) if (!b.gone && b.live && Math.hypot(b.ps - P.s, b.px - P.x, b.py - P.y) < 9) { b.gone = true; b.m.root.visible = false; S.screech(); sparks(tw(b.ps, b.px, b.py), 40, 10, [.8, .8, .9], [.2, .2, .3]); banner('A FELL BEAST DOWN!', 1.2); gs.kills++; } }
  const ax = inp.x + (EAG.rollT > 0 ? EAG.dir * 2.6 : 0), ay = inp.z; EAG.vx = damp(EAG.vx, ax * 17, 7, dt); EAG.vy = damp(EAG.vy, ay * 13, 7, dt); P.x += EAG.vx * dt; P.y += EAG.vy * dt;
  const [cx, cy, rx, ry] = eagleC(P.s); let ox = P.x - cx, oy = P.y - cy; const e = Math.hypot(ox / (rx * .94), oy / (ry * .84)); if (e > 1) { ox /= e; oy /= e; P.x = cx + ox; P.y = cy + oy; }
  P.vs = P.vx = 0; P.vy = 0; P.ground = true; P.heading = 0; P.standOn = null;
  // what can hit him
  const me = [P.s, P.x, P.y];
  for (const r of Co.rocks) { if (r.gone || Math.abs(r.s - P.s) > 2.5 + r.r) continue; const c = eagleC(r.s), y = c[1] + r.oy + (r.s - P.s) * .55 * r.fall; if (Math.hypot(r.s - me[0], c[0] + r.ox - me[1], y - me[2]) < r.r + 1.3) { eagleHit(r.s, c[0] + r.ox); r.gone = true; r.m.visible = false; S.smash(); } }
  for (const c of Co.cols) if (Math.abs(c.s - P.s) < c.r + .9) { const q = eagleC(c.s); if (Math.abs(q[0] + c.ox - P.x) < c.r + 1) { eagleHit(c.s, P.x); S.smash(); } }
  for (const c of Co.spires) if (Math.abs(c.s - P.s) < c.r + .7 && P.y < c.y1 + .5) { const q = eagleC(c.s), rr = c.r * clamp((c.y1 - P.y) / (c.y1 + 26), .08, 1); if (Math.abs(q[0] + c.ox - P.x) < rr + 1) { eagleHit(c.s, P.x); S.smash(); } }
  for (const j of Co.jets) { const on = (gs.time + j.ph) % j.per < 1.1; if (on && Math.abs(j.s - P.s) < 1.6 && Math.abs(j.x - P.x) < 2.2) { eagleHit(j.s, j.x, 14); } }
  for (const G of Co.gates) if (Math.abs(G.s + 1.2 - P.s) < 1.5) { const q = eagleC(G.s), d = Math.hypot(q[0] + G.hx - P.x, q[1] + G.hy - P.y); if (d > G.hr - 1) { eagleHit(G.s, P.x, 22); S.smash(); const k = (G.hr - 1.4) / (d || 1); P.x = q[0] + G.hx + (P.x - q[0] - G.hx) * k; P.y = q[1] + G.hy + (P.y - q[1] - G.hy) * k; } } else if (P.s > G.s + 4 && P.s < G.s + 6 && gs.cp.s < G.s) { const q = eagleC(G.s + 4); gs.cp = { s: G.s + 4, x: q[0], y: q[1], t: gs.time, deaths: 0 }; S.check(); }
  for (const b of Co.beasts) if (!b.gone && b.live && Math.hypot(b.ps - P.s, b.px - P.x, b.py - P.y) < b.r + 1) { eagleHit(b.ps, b.px); }
  for (const a of apples) if (a.alive && Math.abs(a.s - P.s) < 2 && Math.hypot(a.x - P.x, a.y - P.y - 1) < 2.2) { a.alive = false; collectApple(tw(a.s, a.x, a.y)); KH.hp = Math.min(KH.max, KH.hp + 2); }
  if (P.s > EAG_END && state === 'play') { banner('THE AIR IS CLEAN', 2); roamWin('OUT OF THE FIRE!'); }
}
function updateEagleLv(dt) {
  const TH = THEMES.eaglelv, on = !!LV && LV.flight && state !== 'map' && state !== 'title'; if (TH.eagle) TH.eagle.root.visible = on; if (!on) return;
  const Co = eagleCourse(), M = TH.eagle, b = M.body; place(M.root, P.s, P.x, P.y - (M.skin && M.skin.obj ? 4.5 : 1.15)); const bank = EAG.rollT > 0 ? (1 - EAG.rollT / .55) * TAU * EAG.dir : -EAG.vx * .035; M.root.rotation.z = bank; b.rotation.x = -EAG.vy * .025; const fl = T * (EAG.vy > 2 ? 9 : 5); M.wings.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * Math.sin(fl) * .32); skinPlay(M, 'fly');
  hob.root.rotation.z = bank * .9;
  if (TH.flow) TH.flow.offset.y -= dt * .16; if (TH.landT) TH.landT.offset.y -= dt * .02;
  if (state === 'play') { if (EAG.t < dt * 2 && P.s < 0) { banner('THE RING GOES INTO THE FIRE!', 3); cam.shake = 1; S.roar(); setTimeout(() => { if (LV && LV.flight && state === 'play') banner('W A S D: FLY · SPACE: ROLL · K: TALONS', 3.4); }, 3200); }
    if (P.s > EAG_S1 - 6 && !EAG.out) { EAG.out = true; flashV = Math.max(flashV, .6); banner('OUT! THE MOUNTAIN BURSTS BEHIND YOU!', 2.2); S.roar(); }
    if (P.s < EAG_S1) cam.shake = Math.max(cam.shake, .1); }
  // fire on every side, embers streaming past
  const [cx, cy, rx, ry] = eagleC(P.s + 16); for (let k = 0; k < 6; k++) if (Math.random() < dt * 22 && P.s < EAG_S1) { const a = rand(0, TAU), n = rand(.7, 1); bfire(tw(P.s + rand(8, 44), cx + Math.cos(a) * rx * n, cy + Math.sin(a) * ry * n), rand(1.2, 2.6), rand(1.5, 3)); }
  for (let k = 0; k < 8; k++) if (Math.random() < dt * 30) fx.spawn(...tw(P.s + rand(4, 40), P.x + rand(-14, 14), P.y + rand(-8, 8)).toArray(), rand(-1, 1), rand(0, 2), -rand(20, 34), rand(.3, .7), .1, .02, [1, .85, .4], [1, .25, .05], 0, 1);
  // the falling rocks, placed so they come down across your way as you reach them; the spouts; the fell beasts swooping across
  for (const r of Co.rocks) { if (!r.m || r.gone) continue; const d = r.s - P.s; r.m.visible = d > -10 && d < 150; if (!r.m.visible) continue; const c = eagleC(r.s); r.m.position.copy(tw(r.s, c[0] + r.ox, c[1] + r.oy + d * .55 * r.fall)); r.m.rotation.x += dt * 1.4; r.m.rotation.z += dt; if (Math.random() < dt * 6) bfire(r.m.position, 1.2, 1); }
  for (const j of Co.jets) { const on_ = (gs.time + j.ph) % j.per < 1.1, near = Math.abs(j.s - P.s) < 80; j.gl.material.opacity = on_ ? 1 : .35; if (on_ && near) for (let k = 0; k < 5; k++) bfire(tw(j.s + rand(-.5, .5), j.x + rand(-.5, .5), j.y0 + rand(0, 19)), rand(1.3, 2.2), 6); }
  for (const b of Co.beasts) { const d = b.s - P.s; b.live = !b.gone && d < 130 && d > -30; b.m.root.visible = b.live; if (!b.live) continue; const k = clamp(d / 110, 0, 1), c = eagleC(P.s); b.ps = P.s + Math.max(-12, d * .6); b.px = c[0] + b.ox + Math.sin(T * 1.1 + b.s) * 14 * k; b.py = c[1] + b.oy + 7 * k; place(b.m.root, b.ps, b.px, b.py - 1, Math.PI); skinPlay(b.m, 'fly'); }
  if (P.s > EAG_S1 && state === 'play') { TH.bombT = (TH.bombT ?? 1) - dt; if (TH.bombT <= 0) { TH.bombT = rand(.8, 1.4); const s = P.s + 38, x = P.x + rand(-7, 7), y = P.y + rand(-4, 4), fb = glowSprite(0xffa040, 4, 1); scene.add(fb); const p0 = tw(s, x + rand(-14, 14), y + 34), p1 = tw(s, x, y); khFx(fb, f => { const q = f.t / 1.5; fb.position.lerpVectors(p0, p1, q); fb.position.y -= (q > 1 ? (q - 1) * 30 : 0); bfire(fb.position, 1.6, .5); if (Math.abs(q - 1) < .05 && Math.hypot(P.x - x, P.y - y) < 3 && Math.abs(P.s - s) < 4) eagleHit(s, x); return q < 1.5; }); } }
  if (TH.tower && P.s > EAG_S1 + 300) { const k = clamp((P.s - EAG_S1 - 300) / 420, 0, 1); TH.tower.rotation.z = k * k * .7; TH.tower.position.y = -26 - k * k * 40; }
}
THEMES.eaglelv = natTheme({
  wallTex: TX.rock, floorTex: TX.dark, tint: [.8, .7, .68], door: 0x8a5a4a,
  env: { sky: [0x180603, 0x4a1206, 0xa82a0a, 0xffa040], fog: [60, 520], fogC: 0x7a2a0e, amb: [0xa86a50, .9], hemi: [0xffb080, 0x4a1206, .7], sun: [0xffa868, .8], east: [0xff6a30, .4], cloud: 0x4a1c0c, bloom: .45, embers: true },
  orc: MT_ORC,
  scenery(L) { buildEagleLv(L, this); },
});
