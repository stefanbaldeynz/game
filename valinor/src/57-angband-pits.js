'use strict';
// =====================================================================
//  THE PITS OF ANGBAND, inside, after Stefan's painting and floor plan (concept/angband-pits.jpeg, angband-pitsplan.jpeg): in from the keep door along a short
//  passage, under the raised portcullis into the vestibule, up the nave to the crossing where the wings open out east and west; a cross of a hall of square
//  piers bound in riveted iron and spiked collars, carrying pointed arches, heavy chains hung in swags between them and dropping long from the vault; lava
//  running in channels down the wings and the nave's sides, sunk in the floor (step over them: standing in one burns), up from the two falls of fire either
//  side of the throne; the broad stair up to the dais in its five-sided apse, and the Iron Throne on it, its back a crown of long jagged spikes, fire
//  bowls burning either side. Ribbed vaults of dark stone over it all, smoke gathering under them, barred grilles high in the walls with the fire glowing
//  through. Dark but always readable: lit from below by the lava, by the grilles and the bowls; the crossing and the throne brightest.
//  The three fights are on the crossing (the plan's 10 m widened to 20 m for them), one after another, the waves coming in along the wings' floors from
//  their far ends, never over a channel. Built with the white city kit's still stonework in Angband's black (AN_PAL, TX.anStone) and the fire kit (58);
//  ?layout=anfauglith keeps the generic interior (belInBuild). (s: north, x: east)
//   S: the passage's mouth, the vestibule's, the nave's, the crossing's south edge and north edge (the stair's foot), the stair's head; NW: the nave's half
//   width (and the crossing's); WX, WS: the wings' far ends and their south and north walls; PX, PS: the wings' piers [x] and their rows [s]; CH: the channels'
//   half width and depth; DH: the dais's height; AP: the apse's middle and radius; SPR, APEX: the crossing vault's spring and crown; WSPR, WAPEX: the wings'
// =====================================================================
const APT = { S: [-24, -18, -12, -4, 12, 15.3], NW: 10.6, WX: 25, WS: [-5.5, 13.5], PX: [13.5, 17.5, 21.5], PS: [-2, 10], CH: [.6, .4], DH: 2, AP: [21, 7], SPR: 10, APEX: 17, WSPR: 7.5, WAPEX: 11.5 };
// the lava channels, each a run of points [s, x] (and its twin mirrored east): down the wing, then down the nave's side to the vestibule; along the wing's
// north side, then up to the basin under the fall
const APT_CH = [[[4 - 3.8, -23.6], [.2, -9.6], [-17, -9.6]], [[7.8, -23.6], [7.8, -9.6], [14.6, -9.6]]].flatMap(r => [r, r.map(([s, x]) => [s, -x])]);
const apIn = c => c.loc === 'angband' && bkOwn('angband');
// how far (s, x) is from the nearest channel's middle
function apChan(s, x) { let m = 1e9; for (const R of APT_CH) m = Math.min(m, anAlong(R.map(p => [...p, 0]), s, x)[0]); return m; }
// the floor: flat, the channels sunk in it, the stair up to the dais in the apse
function apFloor(s, x) { const [, , , S3, S4, S5] = APT.S; if (s > S4 - .05 && Math.abs(x) < 7.5) return s >= S5 ? APT.DH : APT.DH * Math.min(1, Math.floor((s - S4) / ((S5 - S4) / 6) + 1) / 6); const d = apChan(s, x); return d < APT.CH[0] ? -APT.CH[1] : d < APT.CH[0] + .15 ? -APT.CH[1] * (APT.CH[0] + .15 - d) / .15 : 0; }
function apLayout(c) {
  const Q = .5, N = 161, C = 80, hs = new Float32Array(N * N), g = new Array(N * N).fill('p'), I = BELIN[c.loc], path = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const s = (C - j) * Q, x = (C - i) * Q; hs[j * N + i] = apFloor(s, x); if (hs[j * N + i] < -.1) g[j * N + i] = 'w'; }
  for (let s = APT.S[0] + 4.5; s <= APT.S[4] - .4; s += .5) path.push([s, 0, apFloor(s, 0), 3]);   // (up the nave to the stair's foot)
  // the three fights on the crossing, one after another (each waits for the one before: updateAngbandPits); the last with Morgoth's Balrog, up from the stair
  const W_ = c.waves, wv = [W_[1] || W_[0], W_[2] || W_[0], W_[0]], mid = (APT.S[3] + APT.S[4]) / 2, P = (i, a, o = {}) => ({ s: mid, x: 0, y: 0, r: 9, waves: wv[i], title: I.name + ': THEY COME!', names: null, boss: false, last: false, breach: [mid, a[0] * 18], bossTo: [mid, 0], bossHp: 900, noAdds: true, ladders: a, spawnR: 19, home: mid, ...o });
  const plazas = [P(0, [-Math.PI / 2]), P(1, [Math.PI / 2]), P(2, [-Math.PI / 2, Math.PI / 2], { waves: [...wv[2], I.boss || c.boss], title: I.bossT, names: [...wv[2].map(() => 'MORE ARE COMING!'), I.bossT], boss: true, last: true, breach: [APT.S[4] + 1.6, 0], bossTo: [mid + 3, 0] })];
  for (const p of plazas) p.pi = path.reduce((b, q, i) => Math.abs(q[0] - p.s) < Math.abs(path[b][0] - p.s) ? i : b, 0);
  return { field: [-40, 40, -40, 40], camWalls: true, camBlocks: true, camGap: .9, start: [APT.S[0] + 4.6, 0], terrain: { w: N, h: N, hs, cx: C, cy: C, sc: Q, sea: -999, g }, layout: { blocks: [], plazas, path, belin: c, angbandIn: true, noFoe: (s, x) => apChan(s, x) < APT.CH[0] + .35 } };
}
// the light in it: a dull red haze, lit from below
if (bkOwn('angband')) Object.assign(BELIN.angband.env, envIn(0x24100e, 0x7a6866, [0xe0b0a0, 0x2a1410], 0xffc8a0, .5, { amb: [0x847474, .55], hemi: [0xe0b8a8, 0x2a1410, .55], sun: [0xffd0b0, .32], east: [0xff6a20, .3], fog: [26, 140], sunDir: [10, 80, 30], embers: true }));
function buildAngbandPits(L, TH) {
  const first = scene.children.length, sky = TH.env, B = L.layout.blocks, PI = Math.PI, { S: [S0, S1, S2, S3, S4, S5], NW, WX, WS, PX, PS, CH, DH, AP, SPR, APEX, WSPR, WAPEX } = APT; anTextures();
  const C = wcCity({ sky }, { cell: 400, pal: { ...AN_PAL, mar: [0x3a3436, 0], hi: [0x4c4446, 0], lo: [0x2c2628, 0], throne: [0x4a4648, 1], throneL: [0x6a6466, 1] }, tex: TX.anStone }), F = TH.apF = fireKit(), M = C.st(1, 1), G = anG(), P3 = (s, x, y) => [-x, y, s], Z = TH.ap = { chains: [] };
  const at = (g, L_, s, x, y, sx, sy, sz, a = 0, rx, rz) => M.at(g, L_, -x, y, s, sx, sy, sz, -a, rx, rz), solid = (s, x, ds, dx, h = 14, y0 = -1) => B.push([s - ds, s + ds, x - dx, x + dx, h, 'wall', y0]);
  const piece = (fn, s, x, y, a = 0) => C.piece(fn, s, x, y, a), rib = (pts, r = .2) => M.at(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new V3(...p))), pts.length * 2, r, 6), 'hi', 0, 0, 0);
  // --- the floor: great cracked flags, the lava glowing in the widest cracks over the crossing; the channels' kerbs of dressed stone
  { const m = surf(TX.anFlags, { sky, color: 0x77706e, rough: .8, bump: 1.4, env: .05, side: THREE.DoubleSide }), pos = [], uv = [], idx = [], ni = 106, nj = 106; for (let j = 0; j <= nj; j++) for (let i = 0; i <= ni; i++) { const s = lerp(S0 - 1, AP[0] + AP[1] + 1, j / nj), x = lerp(-WX - 1, WX + 1, i / ni), q = tw(s, x, apFloor(s, x)); pos.push(q.x, q.y, q.z); uv.push(x / 7, s / 7); if (i && j) { const a = (j - 1) * (ni + 1) + i - 1, b = a + ni + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const f = new THREE.Mesh(g, m); f.receiveShadow = true; f.userData.keep = f.userData.noCast = true; scene.add(f); }
  for (const R of APT_CH) { F.lava(R.map(([s, x]) => [s, x, -CH[1] + .14]), CH[0] + .05, .06, { sc: 3, step: .5, tint: 1.2 }); for (let i = 0; i + 1 < R.length; i++) { const [s0, x0] = R[i], [s1, x1] = R[i + 1], l = Math.hypot(s1 - s0, x1 - x0), a = Math.atan2(x1 - x0, s1 - s0); for (const sd of [-1, 1]) { const o = sd * (CH[0] + .16), cs = (s0 + s1) / 2 + Math.cos(a + PI / 2) * o, cx = (x0 + x1) / 2 + Math.sin(a + PI / 2) * o; at(G.b, 'hi', cs, cx, -.1, .28, .2, l + .3, a); } for (let u = 0; u < l; u += 3) F.glow(lerp(s0, s1, u / l), lerp(x0, x1, u / l), .4, FIRE_LOOK.edge, 3.4, .32); } }
  for (let k = 0; k < 22; k++) { let s = rand(S3 + .5, S4 - .5), x = rand(-NW + 1.5, NW - 1.5), a = rand(0, TAU); const p = []; for (let j = 0; j < 7; j++) { if (apChan(s, x) < 1.2 || Math.abs(x) > NW - 1 || s < S2 || s > S4 - .3) break; p.push([s, x, .06]); a += rand(-.9, .9); s += Math.cos(a) * 1; x += Math.sin(a) * 1; } if (p.length > 2) F.lava(p, p.map((_, i) => .05 * Math.sin((i + .5) / p.length * PI) + .015), .01, { step: .4, sc: 2, tint: .9 }); }
  // --- a pier: a square core, its corners chamfered, on a stepped base; riveted iron bands round it, a collar of spikes, a moulded cap the arches spring from
  const pier = (s, x, h, k = 1) => { const sec = anSec(0, .3); anLoft(M, sec, [[-.2, 1.25 * k], [.3, 1.25 * k], [.3, 1.05 * k], [.7, 1.05 * k], [.7, .82 * k], [h - .9, .82 * k], [h - .6, 1.02 * k], [h, 1.1 * k], [h + .2, 1.1 * k]], ['mar', 'hi', 'lo'], -x, s);
    for (const v of [h * .22, h * .5, h * .78]) { anLoft(M, sec, [[v, .9 * k], [v + .45, .9 * k]], 'iron', -x, s); for (let j = 0; j < 8; j++) { const [a, b] = sec[j]; M.at('lump', 'ironL', -x + a * .91 * k, v + .22, s + b * .91 * k, .06, .06, .06); } }
    for (let j = 0; j < 8; j++) { const [a, b] = sec[j]; anHorn(M, -x + a * .92 * k, h * .5 + .2, s + b * .92 * k, a, b, .55 * k, .07 * k, .05, 'ironL'); } solid(s, x, .9 * k, .9 * k, h + 2); };
  // a pointed arch of stone from pier to pier (a, b: [s, x] at the piers' caps), a wall over it up to y1
  const arcade = (a, b, y0, oh, y1, th = .9) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + PI / 2; at(wcPlate(+l.toFixed(2), y1 - y0, l / 2 - .9, oh, th), 'mar', m[0] - Math.cos(ang) * th / 2, m[1] - Math.sin(ang) * th / 2, y0, 1, 1, 1, ang); at('ring', 'hi', m[0], m[1], y0, (l - 1.8) * 1.03, oh / 1.6 * 1.02, th * 1.2, ang); };
  // a ribbed pointed vault over a bay (s0 to s1, x0 to x1) springing at spr and rising to its crown at spr + rise (wcVault); smoke gathering under it
  const vault = (s0, s1, x0, x1, spr, rise, rr = .16) => wcVault(M, P3, s0, s1, x0, x1, spr, rise, { L: 'lo', rib: 'hi', r: rr });
  // --- the way in: the passage from the keep door, the vestibule behind its raised portcullis
  { const pw = 3.8, vw = 5.4; for (const sd of [-1, 1]) { at(G.b, 'mar', (S0 + S1) / 2, sd * (pw + .6), 0, S1 - S0, 8.8, 1.2); solid((S0 + S1) / 2, sd * (pw + .6), (S1 - S0) / 2, .6); at(G.b, 'mar', (S1 + S2) / 2, sd * (vw + .6), 0, S2 - S1, 9, 1.2); solid((S1 + S2) / 2, sd * (vw + .6), (S2 - S1) / 2, .6); for (const s of [S1 + 1.5, S2 - 1.5]) { const x = sd * vw, sx = s; F.flame(sx, x - sd * .45, 2.6, .35, .8, .5); at(G.b, 'iron', sx, x - sd * .2, 2, .12, .5, .5); } }
    at(G.b, 'lo', (S0 + S1) / 2, 0, 8, S1 - S0, .8, 2 * pw + 2.4); solid(S0 - .6, 0, .6, pw + 2, 9); at(wcPlate(2 * pw + 2.4, 8.8, pw - .3, 7, 1), 'mar', S0 + .4, 0, 0, 1, 1, 1, 0); for (const sd of [-1, 1]) at(G.b, 'iron', S0 - .1, sd * (pw - .3) / 2, 0, pw - .3, 5, .3);   /* (the keep door you came in by, shut behind you) */
    at(wcPlate(2 * vw + 2.4, 10, pw, 7.6, 1.2), 'mar', S1, 0, 0, 1, 1, 1, 0); vault(S1, S2, -vw, vw, 6.5, 2.6, .12);
    piece(M2 => { for (let x = -pw + .3; x <= pw - .3; x += .5) { M2.at(G.b, 'iron', x, 4.6, 0, .12, 1.6, .12); M2.at('spike', 'ironL', x, 4.65, 0, .08, -.5, .08); } M2.at(G.b, 'iron', 0, 5.6, 0, 2 * pw, .14, .14); }, S1 + .2, 0, 0, 0);   /* (the portcullis, raised: its teeth showing) */
    at(wcPlate(2 * NW + 2, SPR + 4, vw, 9, 1.2), 'mar', S2, 0, 0, 1, 1, 1, 0); at('ring', 'hi', S2 + .05, 0, 0, 2 * vw * 1.04, 9.2 / 1.6, 1.4, 0); for (const sd of [-1, 1]) solid(S2, sd * (vw + (NW - vw) / 2 + .5), .6, (NW - vw) / 2 + .5); }
  // --- the nave: its walls along the channels, the crossing's piers at its four corners, the vaults over both
  for (const sd of [-1, 1]) { const x = sd * (NW + .6); at(G.b, 'mar', (S2 + S3) / 2, x, 0, S3 - S2, SPR + 1, 1.2); solid((S2 + S3) / 2, x, (S3 - S2) / 2, .6);
    for (const s of [S2 + 2.6, S3 - 2.6]) { at('arch', 'gap', s, x - sd * .62, 2.5, 1.4, 3.6 / 1.6, 1, -sd * PI / 2); at('ring', 'hi', s, x - sd * .64, 2.5, 1.5, 3.7 / 1.6, 1.2, -sd * PI / 2); } }
  vault(S2, S3, -NW, NW, SPR, APEX - SPR - 1.2, .2);
  for (const [s, sd] of [[S3, -1], [S3, 1], [S4, -1], [S4, 1]]) pier(s, sd * NW, SPR - .2, 1.35);
  vault(S3, S4, -NW, NW, SPR, APEX - SPR, .24); rib([P3(S3 + 1, 0, APEX - .15), P3(S4 - 1, 0, APEX - .15)], .14);
  for (const [a, b] of [[[S3, -NW], [S3, NW]], [[S4, -NW], [S4, NW]]]) { const l = 2 * NW, m = (a[0] + b[0]) / 2; at('ring', 'hi', m, 0, SPR - .2, (l - 2) * 1.02, (APEX - SPR) / 1.6 + 1, 1.4, 0); }
  // --- the wings: each a nave of its own across, two rows of three piers carrying arcades, aisles behind them, ribbed vaults over; the far end's wall
  //     cut back at its corners; barred grilles high up with the fire behind them, smoke venting from them
  for (const sd of [-1, 1]) { const xs = [NW, ...PX, WX - 1].map(v => sd * v);
    for (const s of PS) for (const px of PX) pier(s, sd * px, WSPR - .5, 1);
    for (const s of PS) for (let i = 0; i + 1 < xs.length; i++) { if (i === 0 || i === xs.length - 2) continue; arcade([s, xs[i]], [s, xs[i + 1]], 0, WSPR - 1.6, WSPR + .6); }
    for (let i = 0; i + 1 < xs.length; i++) { const x0 = Math.min(xs[i], xs[i + 1]), x1 = Math.max(xs[i], xs[i + 1]); vault(PS[0], PS[1], x0, x1, WSPR + .5, WAPEX - WSPR - .5); vault(WS[0], PS[0], x0, x1, WSPR - 1, 2.2, .1); vault(PS[1], WS[1], x0, x1, WSPR - 1, 2.2, .1); }
    for (const s of WS) { at(G.b, 'mar', s, sd * (NW + WX) / 2, 0, 1.2, WSPR + 3.4, WX - NW); solid(s, sd * (NW + WX) / 2, .6, (WX - NW) / 2); }
    { const x = sd * WX, c = 3; at(G.b, 'mar', (WS[0] + WS[1]) / 2, x, 0, WS[1] - WS[0] - 2 * c, WSPR + 4.4, 1.2); solid((WS[0] + WS[1]) / 2, x, (WS[1] - WS[0]) / 2, .6); for (const [s, d] of [[WS[0] + c / 2, 1], [WS[1] - c / 2, -1]]) { at(G.b, 'mar', s, x - sd * c / 2, 0, 1.2, WSPR + 4.4, c * 1.5, d * sd * PI / 4); }
      at(G.b, 'lo', (WS[0] + WS[1]) / 2, x - sd * .3, WAPEX, WS[1] - WS[0], 2, 1.2); }
    for (const [s, x, a] of [[WS[0] + .62, sd * 15.5, 0], [WS[0] + .62, sd * 19.5, 0], [WS[1] - .62, sd * 15.5, PI], [WS[1] - .62, sd * 19.5, PI], [4, sd * (WX - .62), -sd * PI / 2]]) { piece(M2 => { M2.at(G.b, 'ember', 0, 0, -.25, 1.6, 1.4, .1); for (let k = -3; k <= 3; k++) M2.at(G.b, 'iron', k * .22, 0, -.1, .07, 1.4, .1); for (const y of [.05, .7, 1.35]) M2.at(G.b, 'iron', 0, y, -.1, 1.7, .08, .12); M2.at(G.b, 'hi', 0, -.15, 0, 2, .2, .3); M2.at(G.b, 'hi', 0, 1.42, 0, 2, .2, .3); }, s, x, WSPR + .4, a + PI); F.glow(s + Math.cos(a) * .6, x + Math.sin(a) * .6, WSPR + 1.1, FIRE_LOOK.edge, 4, .55); F.smoke(s + Math.cos(a) * .6, x + Math.sin(a) * .6, WSPR + 1.6, .7, 5, 1, 6); } }
  // --- the crossing's north side: the wall either side of the stair, the falls of lava pouring from it into their basins; the stair up to the dais
  for (const sd of [-1, 1]) { at(G.b, 'mar', S4 + 1.5, sd * (NW + 7.5) / 2 + sd * 1.5, 0, 3, SPR + 2, (NW - 7.5) / 2 + 9.2); solid(S4 + 2.6, sd * 14, 1.4, 6.5); const x = sd * 9.6, top = 7.2; at('arch', 'gap', S4 + .05, x, top - 1.8, 1.3, 1.5, 1, PI); at('ring', 'hi', S4 - .02, x, top - 1.9, 1.5, 1.65, 1.6, PI); F.fall(S4 - .1, x, top - 1.6, -.2, [-1, 0], 1.6, { bow: .25, tint: 1.25, v: .5 });
    at('basin', 'hi', APT_CH[2][2][0] - .4, x, -.5, 1.3, .55, 1.3); F.lava([[S4 - 2.6, x, .02], [S4 - .1, x, .02]], 1.1, .05, { sc: 3, tint: 1.2 }); F.glow(S4 - 1.6, x, 2, FIRE_LOOK.core, 7, .6); F.glow(S4 - 1, x, 5, FIRE_LOOK.edge, 12, .4); }
  for (let k = 0; k < 6; k++) { const d = (S5 - S4) / 6, s = S4 + k * d; at(G.b, 'hi', s + (S5 - s) / 2, 0, -.3, 15, (k + 1) * DH / 6 + .3 - .005, S5 - s); }
  for (const sd of [-1, 1]) { at(G.b, 'lo', (S4 + S5) / 2, sd * 7.9, 0, S5 - S4, DH + .8, .8); solid((S4 + S5) / 2, sd * 7.9, (S5 - S4) / 2, .4, DH + 1.2); }
  // --- the apse: five-sided, tall pointed blind arches in its walls, its vault gathered to a boss; the wall over its arch
  { const [AS, AR] = AP, n = 5, O = [AS, 0]; at(G.b, 'hi', (S5 + AS + AR) / 2, 0, -.2, 2 * AR + 2, DH + .2, AS + AR - S5 + 1);
    at(wcPlate(2 * NW + 4, SPR + 6, AR - .4, SPR - 1.5, 1.2), 'mar', S5 - .1, 0, DH - .2, 1, 1, 1, PI); at('ring', 'hi', S5 - .15, 0, DH - .2, (AR - .4) * 2.06, (SPR - 1.5) / 1.6, 1.4, PI);
    for (let k = 0; k < n; k++) { const a0 = k / n * PI, a1 = (k + 1) / n * PI, am = (a0 + a1) / 2, w = 2 * AR * Math.sin(PI / n / 2) + .14, r = AR * Math.cos(PI / n / 2), s = AS + Math.sin(am) * r, x = Math.cos(am) * r, ry = Math.atan2(Math.cos(am), Math.sin(am)) + PI;
      at(wcPlate(+w.toFixed(2), SPR + 1, .01, .01, 1), 'mar', s, x, DH, 1, 1, 1, ry); at('arch', 'gap', s - Math.sin(am) * .55, x - Math.cos(am) * .55, DH + 1, w * .5, (SPR - 3) / 1.6, 1, ry + PI); at('ring', 'hi', s - Math.sin(am) * .57, x - Math.cos(am) * .57, DH + 1, w * .56, (SPR - 2.8) / 1.6, 1.2, ry + PI);
      if (k) { const e = [AS + Math.sin(a0) * AR, Math.cos(a0) * AR]; rib(Array.from({ length: 13 }, (_, i) => { const t = i / 12; return P3(lerp(O[0], e[0], t), lerp(O[1], e[1], t), SPR + DH + 3 * ghF(t) - .14); }), .16); }
      for (let u = -1; u <= 1; u += .25) solid(AS + Math.sin(lerp(a0, a1, (u + 1) / 2)) * (AR + .4), Math.cos(lerp(a0, a1, (u + 1) / 2)) * (AR + .4), .5, .5, 14); }
    M.loft(Array.from({ length: 9 }, (_, j) => { const t = j / 8; return Array.from({ length: 21 }, (_, i) => { const a = i / 20 * PI, e = [AS + Math.sin(a) * AR, Math.cos(a) * AR]; return P3(lerp(O[0], e[0], t), lerp(O[1], e[1], t), SPR + DH + 3 * ghF(t)); }); }), Array(20).fill('lo')); at('lump', 'hi', AS, 0, SPR + DH + 2.8, .6, .3, .6); }
  // --- the Iron Throne: black iron on a stepped plinth, its back a crown of long jagged spikes fanning up; fire bowls on iron stands either side
  { const ts = AP[0] + 1.8, y = DH; at(G.b, 'iron', ts, 0, y, 4.2, .35, 3.2); at(G.b, 'iron', ts, 0, y + .35, 3.4, .35, 2.6); at(G.b, 'iron', ts + .2, 0, y + .7, 1.8, .75, 1.4); at(G.b, 'iron', ts + .95, 0, y + .7, 1.9, 2.6, .4);
    for (const sd of [-1, 1]) { at(G.b, 'iron', ts + .2, sd * 1.05, y + .7, .36, 1.3, 1.5); anHorn(M, -sd * 1.05, y + 2, ts - .4, 0, -1, .6, .1, .1, 'ironL'); }
    for (let k = 0; k < 19; k++) { const t = k / 18 * 2 - 1, a = t * 1.25, l = 2.2 + 3.6 * (1 - Math.abs(t)) * (k % 2 ? .7 : 1), b = [-Math.sin(a) * .7, y + 3, ts + 1.1], e = [b[0] - Math.sin(a) * l, b[1] + Math.cos(a) * l, b[2] + .3 + .4 * Math.abs(t)]; anLimb(M, b, e, .13, .015, k % 3 ? 'throne' : 'throneL', 4); }
    for (let k = 0; k < 9; k++) { const a = (k / 8 - .5) * 2.4, l = 1.4 + 1.2 * (1 - Math.abs(k / 8 - .5) * 2); anLimb(M, [-Math.sin(a) * .5, y + 1.5, ts + 1.2], [-Math.sin(a) * (.5 + l * .9), y + 1.6 + Math.cos(a) * l, ts + 1.5], .09, .012, 'throneL', 4); }
    solid(ts + .3, 0, 1.8, 2.3, y + 6); F.glow(ts + 2.2, 0, y + 4, FIRE_LOOK.edge, 10, .22);   /* (behind it, so it stands dark against the fire) */
    for (const sd of [-1, 1]) { const s = ts - 1.4, x = sd * 3.8; piece(M2 => anBrazierM(M2, 1.25), s, x, y, PI); F.flame(s, x, y + 2.2, 1.3, 2.9, .45); solid(s, x, .7, .7, y + 2.6); } }
  // --- the chains: heavy iron chains in swags from pier to pier and across the aisles, long ones hanging from the crossing's vault (swaying a little)
  { const lk = new THREE.TorusGeometry(.13, .04, 4, 8).scale(1, 1.55, 1), lk2 = lk.clone().rotateY(PI / 2), put = (M2, p, q, i) => { const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], ry = Math.atan2(d[0], d[2]), rx = Math.atan2(Math.hypot(d[0], d[2]), d[1]); M2.at(i % 2 ? lk2 : lk, 'iron', (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, 1, 1, 1, ry, rx, 0); };
    const swag = (a, b, y, sag) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / .3), pts = Array.from({ length: n + 1 }, (_, k) => { const t = k / n; return P3(lerp(a[0], b[0], t), lerp(a[1], b[1], t), y - sag * 4 * t * (1 - t)); }); for (let k = 0; k < n; k++) put(M, pts[k], pts[k + 1], k); };
    for (const sd of [-1, 1]) { for (const s of PS) for (let i = 0; i + 1 < PX.length; i++) swag([s, sd * PX[i]], [s, sd * PX[i + 1]], WSPR - 1.6, 1.2); for (const px of PX) { swag([PS[0], sd * px], [WS[0] + .7, sd * px], WSPR - 1.8, .8); swag([PS[1], sd * px], [WS[1] - .7, sd * px], WSPR - 1.8, .8); } swag([S3, sd * NW], [S4, sd * NW], SPR - 1.3, 2.4); }
    swag([S3, -NW], [S3, NW], SPR - 1.6, 1.8);
    for (const [s, x, top, len] of [[S3 + 4, -4.6, APEX - 1.6, 7], [S3 + 4, 4.6, APEX - 1.6, 7.6], [S4 - 4, -4.6, APEX - 1.6, 8], [S4 - 4, 4.6, APEX - 1.6, 6.6], [(S3 + S4) / 2, -8, SPR + 3, 5], [(S3 + S4) / 2, 8, SPR + 3, 5.4], [(S2 + S3) / 2, -5, APEX - 2.4, 5], [(S2 + S3) / 2, 5, APEX - 2.4, 4.4]]) {
      const M2 = wcMesh(false, AN_PAL), n = Math.ceil(len / .3); for (let k = 0; k < n; k++) put(M2, [0, -k * .3, 0], [0, -(k + 1) * .3, 0], k); M2.at('lump', 'iron', 0, -len - .2, 0, .25, .3, .25); const m = new THREE.Mesh(M2.done(), C.mat); tw(s, x, top, m.position); m.userData.keep = true; m.castShadow = false; scene.add(m); Z.chains.push([m, rand(0, TAU)]); } }
  // --- the light: the lava's glow along every channel and the falls, the grilles', the bowls'; a red haze under the vaults; embers drifting up
  for (const [s, x, sz, op] of [[(S3 + S4) / 2, 0, 26, .22], [S4 + 4, 0, 16, .28], [AP[0] - 2, 0, 12, .18]]) F.glow(s, x, 4, FIRE_LOOK.edge, sz, op);
  for (const sd of [-1, 1]) for (const s of [-1.5, 9.5]) F.smoke(s, sd * 17.5, WAPEX - 2.5, 3, 4, .6, 5);
  F.leap = (s, x) => Math.abs(s) < 40 && Math.abs(x) < 40 && apChan(s, x) < CH[0] * .8 ? -CH[1] + .14 : null;
  F.flush({ smokeA: .45, embers: [520, () => { const R = APT_CH[Math.random() * APT_CH.length | 0], i = Math.random() * (R.length - 1) | 0, t = Math.random(); return [lerp(R[i][0], R[i + 1][0], t), lerp(R[i][1], R[i + 1][1], t), -.2]; }, 12] });
  C.flush(); for (const o of scene.children.slice(first)) if (o.userData.cast) { o.userData.cast = false; o.userData.noCast = true; o.castShadow = false; }   /* (the vaults mustn't shade their own hall) */
  bakeScenery(scene.children.slice(first)); recentreLevel(first);
}
// each frame: the fire's running, the chains swaying; the fights waiting their turn (each starts on the crossing once the one before is won); standing in a
// channel burns
function updateAngbandPits(dt, TH) {
  const F = TH.apF; if (F) F.update(dt); for (const [m, ph] of (TH.ap || {}).chains || []) { m.rotation.x = Math.sin(T * .7 + ph) * .025; m.rotation.z = Math.cos(T * .55 + ph * 1.3) * .025; }
  const pl = LV.layout.plazas; for (let i = 1; i < pl.length; i++) pl[i].s = pl[i - 1].done ? pl[i].home : 999;
  if (state === 'play' && P.ground && apChan(P.s, P.x) < APT.CH[0] - .05 && P.y < -.15) { if (Math.random() < dt * 20) bfire(tw(P.s + rand(-.4, .4), P.x + rand(-.4, .4), P.y + .1), 1.1, 2.4); hurt('burn'); }
  if (Math.random() < dt * 3) { const R = APT_CH[Math.random() * APT_CH.length | 0], i = Math.random() * (R.length - 1) | 0, t = Math.random(), s = lerp(R[i][0], R[i + 1][0], t), x = lerp(R[i][1], R[i + 1][1], t); if (Math.hypot(s - P.s, x - P.x) < 26) sparks(tw(s, x, -.1), 2, 3, [1, .9, .5], [1, .4, .1], .12); }
}
