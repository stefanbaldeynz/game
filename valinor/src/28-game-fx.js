'use strict';
// =====================================================================
//  FIRE AND LIGHTNING from the games (only on your computer): Battle for Middle-earth's own flames, fireballs and blast
//  for the Balrog (fx/, made by Prep-Fx.ps1), and Jedi Outcast's Force lightning for Gandalf's magic (sabers/, made by
//  Prep-Sabers.ps1). Without them, the built-in flames and bolts.
// =====================================================================
const FX_NAMES = ['isengard_banner_enabled', 'exhpflamemedseq', 'exfirescroll', 'exnewflames', 'exfireballc', 'exblast', 'ex_firenew02', 'exlavaparticle01', 'mubalroglightning'], FX_TEX = {};
// flames that play through a sheet of frames as they rise and fade (Battle for Middle-earth's are 4 x 4)
const FVS = `attribute vec3 pcol; attribute float psize; attribute float palpha; attribute float pframe; uniform float uScale, uMax; varying vec3 vC; varying float vA; varying float vF;
void main(){ vC=pcol; vF=pframe; vec4 mv=modelViewMatrix*vec4(position,1.0); float z=max(.1,-mv.z); vA=palpha*smoothstep(.3,2.0,z); gl_PointSize=min(psize*uScale/z, uMax*4.0); gl_Position=projectionMatrix*mv; }`;
const FFS = `uniform sampler2D uTex; uniform float uGrid; varying vec3 vC; varying float vA; varying float vF;
void main(){ vec2 cell=vec2(mod(vF,uGrid), floor(vF/uGrid)); vec2 uv=vec2((cell.x+gl_PointCoord.x)/uGrid, 1.-(cell.y+gl_PointCoord.y)/uGrid); vec4 t=texture2D(uTex,uv); gl_FragColor=vec4(t.rgb*vC*vA, 1.); }`;
class FlipSys extends PSys {
  constructor(max, tex, grid) {
    super(max, true); this.frames = grid * grid; this.frm = new Float32Array(max); this.g.setAttribute('pframe', new THREE.BufferAttribute(this.frm, 1));
    this.pts.material = new THREE.ShaderMaterial({ uniforms: { uScale: PSCALE, uMax: PMAX, uTex: { value: tex }, uGrid: { value: grid } }, vertexShader: FVS, fragmentShader: FFS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  }
  update(dt) { super.update(dt); const D = this.d; for (let i = 0; i < this.n; i++) { const o = i * 12; this.frm[i] = Math.min(this.frames - 1, Math.floor((1 - D[o] / D[o + 1]) * this.frames)); } this.g.attributes.pframe.needsUpdate = true; }
}
let FIRE = null;   // (made when the pictures arrive)
function fireReady() { if (FX_TEX.exhpflamemedseq && !FIRE) FIRE = new FlipSys(1800, FX_TEX.exhpflamemedseq, 4); }
// a lick of the Balrog's fire: Battle for Middle-earth's own flames when they're here, the built-in ones otherwise
function bfire(p, sz = 1, up = 2) {
  if (!FIRE) { flame(p, sz, up); return; }
  FIRE.spawn(p.x + rand(-.25, .25) * sz, p.y + rand(-.1, .1) * sz, p.z + rand(-.25, .25) * sz, rand(-.3, .3), rand(.5, .9) * up * sz, rand(-.3, .3), rand(.45, .8), 1.7 * sz, 1.2 * sz, [1, .95, .85], [1, .6, .4]);
}
// a burst of fire (Battle for Middle-earth's fireball), swelling and fading; sparks without it
function bblast(p, size = 4) {
  sparks(p, 24, 9, [1, .9, .6], [1, .4, .1], .3);
  if (!FX_TEX.exfireballc) return;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: FX_TEX.exfireballc, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, rotation: rand(0, TAU) })); sp.position.copy(p);
  khFx(sp, f => { const k = f.t / .65; sp.scale.setScalar(size * (.35 + k)); sp.material.opacity = 1 - k * k; return k < 1; });
}
// a flash where lightning strikes (Jedi Outcast's when it's here)
function zapFlash(p, size = 2.6) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: SABER_TEX.lightningflash || TX.glow, color: SABER_TEX.lightningflash ? 0xffffff : 0xb8dcff, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, rotation: rand(0, TAU) })); sp.position.copy(p);
  khFx(sp, f => { const k = f.t / .35; sp.scale.setScalar(size * (.7 + k * .6)); sp.material.opacity = 1 - k; return k < 1; });
}
// Jedi Outcast's Force lightning: forks of light from Gandalf's hand to a foe, a few bolts end to end, each turned and
// flipped at random and redrawn every frame so it crackles. from and to are functions (both ends move)
function khArc(from, to, life) {
  const N = 4, pos = new Float32Array(N * 12), uv = new Float32Array(N * 8), idx = [], geo = new THREE.BufferGeometry(), J = Array.from({ length: N + 1 }, () => new V3());
  for (let q = 0; q < N; q++) { const k = q * 4; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const tex = SABER_TEX.lightning3, m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex || TX.glow, color: tex ? 0xffffff : 0xa8d0ff, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  m.frustumCulled = false;
  return khFx(m, f => {
    const a = from(), b = to(), d = b.clone().sub(a), L = d.length() || 1, side = new V3().crossVectors(d, _w.subVectors(camera.position, a)).normalize(), w = L / N * .75;
    for (let q = 0; q <= N; q++) { J[q].copy(a).addScaledVector(d, q / N); if (q && q < N) J[q].addScaledVector(side, rand(-1, 1) * L * .07).add(_c.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(L * .04)); }
    for (let q = 0; q < N; q++) {
      const p0 = J[q], p1 = J[q + 1], fl = Math.random() < .5 ? 1 : -1, k = q * 12;
      [[p0, -1], [p0, 1], [p1, -1], [p1, 1]].forEach(([p, c], i) => { pos[k + i * 3] = p.x + side.x * c * w; pos[k + i * 3 + 1] = p.y + side.y * c * w; pos[k + i * 3 + 2] = p.z + side.z * c * w; });
      // the picture's bolt runs corner to corner: lay that diagonal along the line
      [[0, -1], [0, 1], [1, -1], [1, 1]].forEach(([t, c], i) => { uv[q * 8 + i * 2] = .5 + (t - .5) * .62 + c * fl * .3; uv[q * 8 + i * 2 + 1] = .5 - (t - .5) * .62 + c * fl * .3; });
    }
    geo.attributes.position.needsUpdate = geo.attributes.uv.needsUpdate = true; m.material.opacity = 1 - (f.t / life) ** 3;
    return f.t < life;
  });
}
// the Fire spell: a fireball that seeks its foe and bursts on it
function khFireball(u) {
  const p = tw(P.s + Math.cos(P.heading) * .6, P.x + Math.sin(P.heading) * .6, P.y + 1.3), v = new V3(), sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: FX_TEX.exfireballc || TX.glow, color: FX_TEX.exfireballc ? 0xffffff : 0xff8a30, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
  sp.scale.setScalar(1.2); sp.position.copy(p); const fwd = tw(P.s + Math.cos(P.heading), P.x + Math.sin(P.heading), P.y + 1.3).sub(p);
  khFx(sp, (f, dt) => {
    const tgt = u && ukLive(u) ? tw(u.s, u.x, u.y + (u.boss ? u.tall * .5 : 1)) : null;
    v.copy(tgt ? tgt.clone().sub(sp.position) : fwd).normalize(); sp.position.addScaledVector(v, 24 * dt);
    sp.material.rotation += .3; vfxFireTrail(sp.position);
    if (tgt && sp.position.distanceTo(tgt) < (u.boss ? u.r : .8)) { vfxFireBurst(sp.position.clone(), .8); S.stomp(); khHit(u, u.boss ? 3 : 10, true); return false; }
    return f.t < 1.4;
  });
}
// --- the Balrog, the Kingdom Hearts II way: a boss with a gauge of four bars, big blows you see coming (a ground marked
//     in red before each lands), and its moments for reaction commands:
//       Whip lash: a sweep across the front, low: jump it, or guard.        Sword slam: on the red circle, then a shockwave
//       to jump; the sword sticks in the ground: SWORD RUN, up its arm to strike its head.   Fire breath: a sweeping
//       cone; get beside or behind it.   Leap: onto you from afar.   With its gauge half gone it blazes up and calls more:
//       Rain of fire, falling on red circles; and the Charge across the arena: stand in its way and YOU SHALL NOT PASS!
//       stops it dead and knocks it to its knees.   Hit it too much at once and it bursts free in a ring of fire
//       (KH II's revenge value).
function makeKHBalrog() {
  const M_ = balrogMats(), skin = M_.rock, root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.scale.setScalar(.8);
  const legs = [-1, 1].map(sx => { const g = new THREE.Group(); g.position.set(sx * 1.1, 4.4, 0); body.add(g); part(new THREE.CylinderGeometry(.8, .55, 2.4, 10).translate(0, -1.2, 0), skin, g, 0, 0, 0); const kn = new THREE.Group(); kn.position.set(0, -2.3, 0); g.add(kn); part(new THREE.CylinderGeometry(.55, .38, 2.1, 10).translate(0, -1.05, 0), skin, kn, 0, 0, 0); part(GEO_BOX, skin, kn, 0, -2.05, .35, .85, .4, 1.4); for (const x of [-.25, 0, .25]) part(new THREE.ConeGeometry(.08, .4, 6), M_.horn, kn, x, -2.1, 1.1).rotation.x = Math.PI / 2; return { g, kn }; });
  const torso = new THREE.Group(); torso.position.set(0, 4.5, 0); body.add(torso);
  part(new THREE.SphereGeometry(1.2, 14, 10), skin, torso, 0, .5, 0, 1.15, 1, .9);
  part(new THREE.CylinderGeometry(1.55, 1.1, 2, 14), skin, torso, 0, 1.8, 0, 1, 1, .8);
  part(new THREE.SphereGeometry(1.7, 16, 12), skin, torso, 0, 3, 0, 1.15, .9, .85);
  for (const sx of [-1, 1]) part(new THREE.SphereGeometry(.95, 12, 10), skin, torso, sx * 1.95, 3.35, 0);
  for (let i = 0; i < 6; i++) part(new THREE.ConeGeometry(.14, .7 - i * .06, 6), M_.horn, torso, 0, 3.6 - i * .5, -1.3).rotation.x = -.9;
  const head = new THREE.Group(); head.position.set(0, 4.5, .55); torso.add(head);
  part(new THREE.SphereGeometry(.8, 14, 12), skin, head, 0, 0, 0, 1, .95, 1.2); part(GEO_BOX, skin, head, 0, -.15, .8, .9, .55, 1);
  const jaw = new THREE.Group(); jaw.position.set(0, -.45, .3); head.add(jaw); part(GEO_BOX, skin, jaw, 0, -.15, .6, 1.1, .3, 1.3);
  for (const sx of [-1, 1]) { part(new THREE.SphereGeometry(.12, 8, 6), M_.eyes, head, sx * .35, .25, .92); taperedHorn(head, [[sx * .5, .55, -.05], [sx * 1.3, .8, -.05], [sx * 1.9, 1.2, .35], [sx * 2.1, 1.9, .9], [sx * 1.9, 2.4, 1.3]], .3, .04); }
  const mouth = glowSprite(0xff8a20, 2.6, .6); mouth.position.set(0, -.6, 1.5); head.add(mouth);
  const wings = [-1, 1].map(sx => { const wr = new THREE.Group(); wr.position.set(sx * 1.1, 3.5, -.9); torso.add(wr); const w = shadowWing(M_); w.scale.set(sx * 1.5, 1.5, 1.5); wr.add(w); return wr; });
  const arm = sx => { const g = new THREE.Group(); g.position.set(sx * 2.3, 3.5, 0); torso.add(g); part(new THREE.CylinderGeometry(.62, .46, 2.6, 10).translate(0, -1.3, 0), skin, g, 0, 0, 0); const el = new THREE.Group(); el.position.y = -2.5; g.add(el); part(new THREE.CylinderGeometry(.46, .38, 2.4, 10).translate(0, -1.2, 0), skin, el, 0, 0, 0); part(new THREE.SphereGeometry(.58, 10, 8), skin, el, 0, -2.5, 0); return { g, el }; };
  const armR = arm(-1), armL = arm(1);
  const sword = new THREE.Group(); sword.position.y = -2.6; armR.el.add(sword);
  part(GEO_BOX, M_.iron, sword, 0, 0, 0, 1.6, .22, .3); part(GEO_BOX, M_.blade, sword, 0, -3.4, 0, .5, 6.4, .12); part(new THREE.ConeGeometry(.25, .9, 4), M_.blade, sword, 0, -7, 0, 1, 1, .25).rotation.x = Math.PI;
  for (let k = 0; k < 3; k++) { const g = glowSprite(0xff9a30, 2.4, .5); g.position.set(0, -1.6 - k * 2, 0); sword.add(g); }
  const whip = new THREE.Group(); whip.position.y = -2.7; armL.el.add(whip);
  for (let k = 0; k < 10; k++) part(GEO.cyl, k > 6 ? M_.blade : M_.lava, whip, Math.sin(k * .5) * .3 * k / 10, -.45 - k * .9, 0, .14 - k * .01, .95, .14 - k * .01);
  const fires = [], fire = (x, y, z, s, parent) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.fire, color: 0xffc080, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); sp.position.set(x, y + s * .35, z); parent.add(sp); fires.push({ sp, s, ph: rand(0, 6) }); };
  for (const [x, y, z, s] of [[0, 1.2, -.5, 2.6], [.9, 1, -.6, 2], [-.9, 1, -.6, 2]]) fire(x, y, z, s, head);
  for (const [x, y, z, s] of [[2, 3.9, 0, 2.6], [-2, 3.9, 0, 2.6], [0, 3.6, -1.2, 3.2], [1, 1.5, -.9, 2.2], [-1, 1.5, -.9, 2.2]]) fire(x, y, z, s, torso);
  const halo = glowSprite(0xff4a10, 22, .32); halo.position.set(0, 6, -1); root.add(halo);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(3.2, 20), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .5, depthWrite: false })); shadow.rotation.x = -Math.PI / 2;
  scene.add(root); scene.add(shadow);
  const M = { root, body, torso, head, jaw, mouth, legs, wings, armR, armL, sword, whip, fires, halo, shadow };
  addSkin(M, 'balrog', body, root, [halo]); if (M.skin) M.skin.temp = true; return M;
}
function spawnKHBalrog(pl, delay = 0) {
  const b = { m: makeKHBalrog(), boss: true, kind: 'B', name: 'BALROG', hp: pl.bossHp || 800, max: pl.bossHp || 800, bars: 4, r: 2.3, tall: 8, plaza: pl, stag: 0, flash: 0, rev: 0, phase: 1, a: null,
    state: 'intro', t: -delay - .6, from: [pl.breach[0], pl.breach[1]], to: pl.bossTo || [lerp(pl.s, pl.breach[0], .2), lerp(pl.x, pl.breach[1], .2)], h: 0, kneel: 0, cd: 1.5 };
  b.s = b.from[0]; b.x = b.from[1]; b.y0 = landAt(b.s, b.x) - 6; b.y = b.y0; b.h = Math.atan2(P.x - b.x, P.s - b.s); b.m.root.visible = b.m.shadow.visible = false;
  URUKS.push(b); KH.boss = b; Music.mode = 1; return b;
}
// a red mark on the ground (a disc, a ring or a wedge between angles a0 and a1, as headings), where a blow is about to land
function warnMesh(s, x, r0, r1, a0 = 0, a1 = TAU, col = 0xff3a10) {
  const n = Math.max(10, Math.ceil(Math.abs(a1 - a0) * r1 / .7)), pos = [], idx = [];
  for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); for (const r of [r0, r1]) { const ps = s + Math.cos(a) * r, px = x + Math.sin(a) * r, p = tw(ps, px, landAt(ps, px) + .14); pos.push(p.x, p.y, p.z); } if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .4, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
}
// a flat red disc to move about (the arena is level)
function flatMark(r) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ color: 0xff3a10, transparent: true, opacity: .4, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.rotation.x = -Math.PI / 2; return m; }
const warnPulse = (f, k = 1) => { f.mesh.material.opacity = (.25 + .2 * Math.abs(Math.sin(f.t * 9))) * k; };
// a shockwave rolling out from a point: a ring of fire along the ground; jump it
function bossWave(b, s, x, maxR, speed, dmg) {
  const y = landAt(s, x), ring = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 64), new THREE.MeshBasicMaterial({ color: 0xff7a20, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  if (FX_TEX.exblast) { ring.geometry = new THREE.PlaneGeometry(2.2, 2.2); ring.material.map = FX_TEX.exblast; ring.material.color.setHex(0xffb070); }   // (Battle for Middle-earth's blast, when it's here)
  ring.rotation.x = -Math.PI / 2; tw(s, x, y + .25, ring.position); let hit = false;
  khFx(ring, f => {
    const r = .5 + f.t * speed; ring.scale.setScalar(r); ring.material.opacity = .85 * (1 - r / maxR);
    if (Math.random() < .9) { const a = rand(0, TAU); bfire(tw(s + Math.cos(a) * r, x + Math.sin(a) * r, y + .2), .9, 1.2); }
    const d = Math.hypot(P.s - s, P.x - x); if (!hit && Math.abs(d - r) < .7 && P.y - landAt(P.s, P.x) < .6) { hit = true; khHurt(dmg, { s, x }, { unblock: true, kb: 7 }); }
    return r < maxR;
  });
}
function bossMove(b, ds, dx) { const pl = b.plaza, ns = b.s + ds, nx = b.x + dx; if (pl.bound ? pl.bound(ns, nx) : Math.hypot(ns - pl.s, nx - pl.x) < pl.r - 3) { b.s = ns; b.x = nx; } }
function endBossAtk(b) { if (b.a) { for (const f of b.a.fx || []) f.dead = true; b.a = null; } if (b.state === 'atk') { b.state = 'idle'; b.t = 0; } }
function bossPick(b, d) {
  const p2 = b.phase > 1, r = Math.random(); let t;
  if (d > 11) t = p2 && r < .25 ? 'charge' : p2 && r < .45 ? 'meteor' : p2 && r < .65 ? 'wings' : r < .82 ? 'leap' : 'breath';
  else if (d > 6.5) t = r < .4 ? 'slam' : r < .7 ? 'breath' : p2 && r < .85 ? 'charge' : p2 ? 'meteor' : 'leap';
  else t = r < .5 ? 'whip' : r < .82 ? 'slam' : 'breath';
  if (t === b.last && Math.random() < .6) t = d > 6.5 ? 'slam' : 'whip';
  if (BOSS_ATK) t = BOSS_ATK;   // (testing: &bossatk=charge)
  bossStart(b, t);
}
const BOSS_ATK = new URLSearchParams(location.search).get('bossatk');
const BOSS_WIND = { whip: .85, slam: .95, breath: 1.2, leap: .5, meteor: 1, charge: 1.1, burst: .4, wings: .8 };
const BOSS_CLIP = { whip: 'attack_whip_a', slam: 'attack_a', breath: 'attack_fire_a', leap: 'jump_1', meteor: 'roar_b', charge: 'roar_a', burst: 'ignite_tb', wings: 'fly_a' };
function bossStart(b, type) {
  const f = b.phase > 1 ? .78 : 1, A = b.a = { type, t: 0, ph: 'wind', wT: BOSS_WIND[type] * f, fx: [] }, pl = b.plaza;
  b.state = 'atk'; b.t = 0; b.last = type; skinClip(b.m, BOSS_CLIP[type], type === 'breath' ? A.wT + 3 : A.wT + .5);   // (the breath plays out whole: rearing back, the long stream of fire, and the close)
  const mark = m => { const fx = khFx(m, f2 => { warnPulse(f2); return true; }); A.fx.push(fx); return fx; };
  if (type === 'whip') { A.h = b.h; mark(warnMesh(b.s, b.x, 1.5, 10.5, A.h - 1.75, A.h + 1.75)); S.orcGrunt(); }
  if (type === 'slam') { A.tgt = [P.s, P.x]; A.mark = mark(flatMark(3.2)); }
  if (type === 'breath') { S.roar(); A.h = b.h; mark(warnMesh(b.s, b.x, 1.5, 13, A.h - 1.2, A.h + 1.2, 0xff6a10)); }
  if (type === 'leap') { const k = clamp(Math.hypot(P.s - pl.s, P.x - pl.x), 0, pl.r - 3.5) / (Math.hypot(P.s - pl.s, P.x - pl.x) || 1); A.tgt = [pl.s + (P.s - pl.s) * k, pl.x + (P.x - pl.x) * k]; A.from = [b.s, b.x]; mark(warnMesh(A.tgt[0], A.tgt[1], 0, 4.5)); }
  if (type === 'meteor') { S.roar(); banner('RAIN OF FIRE!', 1); A.n = 0; }
  if (type === 'charge') { S.roar(); A.h = b.h; }
  if (type === 'burst') { S.roar(); mark(warnMesh(b.s, b.x, 0, 6.5, 0, TAU, 0xffa020)); flashV = Math.max(flashV, .25); }
}
function balAttack(b, dt, d, toP) {
  const A = b.a; A.t += dt; const src = b, f = b.phase > 1 ? .78 : 1;
  switch (A.type) {
    case 'whip':
      if (A.ph === 'wind') { if (A.t >= A.wT) { A.ph = 'swing'; A.t = 0; A.pa = A.h - 1.75; S.whip(); } break; }
      if (A.ph === 'swing') {
        const u = clamp(A.t / .42, 0, 1), ang = A.h - 1.75 + u * 3.5, pa = Math.atan2(P.x - b.x, P.s - b.s), da = angDiff(ang, A.pa), dp = angDiff(pa, A.pa);
        for (let k = 0; k < 6; k++) { const r = 2 + k * 1.7; bfire(tw(b.s + Math.cos(ang) * r, b.x + Math.sin(ang) * r, landAt(b.s, b.x) + .6), 1.1, 1); }
        if (!A.hit && d < 10.8 && dp >= -.05 && dp <= da + .05 && P.y - landAt(P.s, P.x) < .9) { A.hit = true; khHurt(16, src, { kb: 10 }); }
        A.pa = ang; if (u >= 1) { A.ph = 'back'; A.t = 0; A.fx.forEach(x => x.dead = true); }
      } else if (A.t > .6 * f) endBossAtk(b);
      break;
    case 'slam':
      if (A.ph === 'wind') {   // the circle follows you until just before the blow
        b.h += angDiff(b.h, Math.atan2(A.tgt[1] - b.x, A.tgt[0] - b.s)) * Math.min(1, dt * 4);
        if (A.t < A.wT - .3) { A.tgt[0] = damp(A.tgt[0], P.s, 6, dt); A.tgt[1] = damp(A.tgt[1], P.x, 6, dt); }
        const dd = Math.hypot(A.tgt[0] - b.s, A.tgt[1] - b.x); if (dd > 9) { A.tgt[0] = b.s + (A.tgt[0] - b.s) / dd * 9; A.tgt[1] = b.x + (A.tgt[1] - b.x) / dd * 9; }
        tw(A.tgt[0], A.tgt[1], landAt(A.tgt[0], A.tgt[1]) + .14, A.mark.mesh.position);
        if (A.t >= A.wT) { A.ph = 'strike'; A.t = 0; S.whoosh(); }
      } else if (A.ph === 'strike') {
        if (A.t >= .18) {
          A.ph = 'stuck'; A.t = 0; A.fx.forEach(x => x.dead = true); const [s, x] = A.tgt, y = landAt(s, x), p = tw(s, x, y + .3);
          sparks(p, 50, 11, [1, .95, .6], [1, .4, .1], .3); puff(p, 12, 2); S.smash(); cam.shake = Math.max(cam.shake, .7); flashV = Math.max(flashV, .2);
          if (Math.hypot(P.s - s, P.x - x) < 3.3 && P.y - landAt(P.s, P.x) < 1.5) khHurt(22, { s: b.s, x: b.x }, { kb: 11 });
          bossWave(b, s, x, 15, 12, 10);
        }
      } else if (A.ph === 'stuck') { if (Math.random() < .5) bfire(tw(A.tgt[0] + rand(-.5, .5), A.tgt[1] + rand(-.5, .5), landAt(A.tgt[0], A.tgt[1]) + .3), 1, 1.5); if (A.t > 2.3 * (b.phase > 1 ? .8 : 1)) { A.ph = 'pull'; A.t = 0; } }
      else if (A.t > .5) endBossAtk(b);
      break;
    case 'breath':
      if (A.ph === 'wind') { if (A.t >= A.wT) { A.ph = 'fire'; A.t = 0; S.roar(); } break; }
      if (A.ph === 'fire') {
        const u = clamp(A.t / 2.6, 0, 1), ang = A.h - 1.1 + u * 2.2, hp = skinMouth(b.m, .6) || tw(b.s + Math.cos(b.h) * 2, b.x + Math.sin(b.h) * 2, b.y + 6.2);
        b.h = ang; for (let k = 0; k < 7; k++) { const r = rand(1, 13), a2 = ang + rand(-.22, .22), gp = tw(b.s + Math.cos(a2) * r, b.x + Math.sin(a2) * r, landAt(b.s, b.x) + rand(.2, 1.6)); bfire(_a.copy(hp).lerp(gp, r / 13), .9 + r * .12, 1); }
        const pa = Math.atan2(P.x - b.x, P.s - b.s); if (d < 13.5 && Math.abs(angDiff(pa, ang)) < .3 && P.y - landAt(P.s, P.x) < 3) khHurt(9, src, { unblock: true, kb: 6 });
        if (u >= 1) { A.ph = 'end'; A.t = 0; A.fx.forEach(x => x.dead = true); }
      } else if (A.t > .4) endBossAtk(b);
      break;
    case 'leap':
      if (A.ph === 'wind') { if (A.t >= A.wT) { A.ph = 'air'; A.t = 0; A.y0 = b.y; S.whoosh(); } break; }
      if (A.ph === 'air') {
        const k = clamp(A.t / 1, 0, 1); b.s = lerp(A.from[0], A.tgt[0], k); b.x = lerp(A.from[1], A.tgt[1], k); b.y = lerp(A.y0, landAt(b.s, b.x), k) + Math.sin(k * Math.PI) * 9; A.air = true;
        if (k >= 1) {
          A.ph = 'land'; A.t = 0; A.air = false; A.fx.forEach(x => x.dead = true); skinClip(b.m, 'land_1', .7); const p = tw(b.s, b.x, b.y + .3);
          sparks(p, 40, 10, [1, .9, .6], [1, .4, .1], .3); puff(p, 14, 2.4); S.smash(); cam.shake = Math.max(cam.shake, .8);
          if (Math.hypot(P.s - b.s, P.x - b.x) < 4.5 && P.y - landAt(P.s, P.x) < 1.5) khHurt(20, src, { unblock: true, kb: 12 });
          bossWave(b, b.s, b.x, 10, 10, 8);
        }
      } else if (A.t > .9 * f) endBossAtk(b);
      break;
    case 'meteor':
      if (A.ph === 'wind') { if (A.t >= A.wT) { A.ph = 'rain'; A.t = 0; A.next = 0; } break; }
      A.next -= dt;
      if (A.ph === 'rain' && A.next <= 0 && A.n < 9) {   // each fireball: its circle first, then it falls on it
        A.next = .28; A.n++; const pl = b.plaza, a = rand(0, TAU), r = A.n === 1 ? 0 : rand(.5, 3.8); let s = P.s + Math.cos(a) * r, x = P.x + Math.sin(a) * r; const dd = Math.hypot(s - pl.s, x - pl.x); if (dd > pl.r - 1) { s = pl.s + (s - pl.s) / dd * (pl.r - 1); x = pl.x + (x - pl.x) / dd * (pl.r - 1); }
        bossMeteor(s, x, 28);
      }
      if (A.n >= 9 && A.t > 3.4) endBossAtk(b);
      break;
    case 'charge':
      if (A.ph === 'wind') { b.h += angDiff(b.h, toP) * Math.min(1, dt * 3); A.h = b.h; if (Math.random() < .5) dustAt(b.s + rand(-1, 1), b.x + rand(-1, 1), b.y, 1); if (A.t >= A.wT) { A.ph = 'run'; A.t = 0; S.roar(); } break; }
      if (A.ph === 'run') {
        const pl = b.plaza, s0 = b.s, x0 = b.x; bossMove(b, Math.cos(A.h) * 15 * dt, Math.sin(A.h) * 15 * dt); if (Math.random() < .7) dustAt(b.s, b.x, b.y, 2); cam.shake = Math.max(cam.shake, .15);
        if (!A.hit && d < b.r + .8 && P.y - b.y < 3) { A.hit = true; khHurt(24, src, { unblock: true, kb: 14 }); }
        if (A.t > 2.2 || (Math.hypot(b.s - s0, b.x - x0) < .01 && A.t > .15)) { A.ph = 'skid'; A.t = 0; dustAt(b.s, b.x, b.y, 10); S.stomp(); }
      } else if (A.t > .7) endBossAtk(b);
      break;
    case 'wings':   // up on its wings, fire raining down from it as it circles you, then down on a red circle
      if (A.ph === 'wind') { if (A.t >= A.wT) { A.ph = 'up'; A.t = 0; A.y0 = b.y; A.air = true; S.whoosh(); S.roar(); } break; }
      if (A.ph === 'up') { b.y = A.y0 + easeOut(clamp(A.t / 1, 0, 1)) * 10; if (A.t >= 1) { A.ph = 'hover'; A.t = 0; A.next = .4; A.n = 0; } break; }
      if (A.ph === 'hover') {
        const pl = b.plaza, a = Math.atan2(b.x - P.x, b.s - P.s) + dt * .5, ts = P.s + Math.cos(a) * 7, tx = P.x + Math.sin(a) * 7; bossMove(b, (ts - b.s) * Math.min(1, dt * 2), (tx - b.x) * Math.min(1, dt * 2)); b.h = Math.atan2(P.x - b.x, P.s - b.s);
        b.y = A.y0 + 10 + Math.sin(A.t * 3) * .6; A.next -= dt;
        if (A.next <= 0 && A.n < 4) { A.next = .45; A.n++; let s = P.s + rand(-2.5, 2.5), x = P.x + rand(-2.5, 2.5); const dd = Math.hypot(s - pl.s, x - pl.x); if (dd > pl.r - 1) { s = pl.s + (s - pl.s) / dd * (pl.r - 1); x = pl.x + (x - pl.x) / dd * (pl.r - 1); } bossMeteor(s, x, 0, tw(b.s, b.x, b.y + 5)); }
        if (A.t >= 2.4) { A.ph = 'dive'; A.t = 0; A.from = [b.s, b.x, b.y]; const k = clamp(Math.hypot(P.s - pl.s, P.x - pl.x), 0, pl.r - 3.5) / (Math.hypot(P.s - pl.s, P.x - pl.x) || 1); A.tgt = [pl.s + (P.s - pl.s) * k, pl.x + (P.x - pl.x) * k]; A.fx.push(khFx(warnMesh(A.tgt[0], A.tgt[1], 0, 5), f2 => { warnPulse(f2); return true; })); S.roar(); }
        break;
      }
      if (A.ph === 'dive') {
        const k = clamp(A.t / .75, 0, 1), e = k * k; b.s = lerp(A.from[0], A.tgt[0], e); b.x = lerp(A.from[1], A.tgt[1], e); b.y = lerp(A.from[2], landAt(b.s, b.x), e);
        if (k >= 1) { A.ph = 'land'; A.t = 0; A.air = false; A.fx.forEach(x => x.dead = true); skinClip(b.m, 'land_1', .7); const p = tw(b.s, b.x, b.y + .3); bblast(p, 8); puff(p, 16, 2.6); S.smash(); cam.shake = 1; flashV = Math.max(flashV, .3);
          if (Math.hypot(P.s - b.s, P.x - b.x) < 5 && P.y - landAt(P.s, P.x) < 1.5) khHurt(22, src, { unblock: true, kb: 13 }); bossWave(b, b.s, b.x, 13, 12, 9); }
        break;
      }
      if (A.t > 1) endBossAtk(b);
      break;
    case 'burst':
      if (A.ph === 'wind') { if (A.t >= A.wT) { A.ph = 'nova'; A.t = 0; A.fx.forEach(x => x.dead = true); for (let k = 0; k < 40; k++) { const a = k / 40 * TAU; bfire(tw(b.s + Math.cos(a) * 4, b.x + Math.sin(a) * 4, b.y + .5), 2.2, 1.6); } S.smash(); cam.shake = .5; flashV = Math.max(flashV, .3); if (d < 6.5 && P.y - b.y < 4) khHurt(14, src, { unblock: true, kb: 13 }); } break; }
      if (A.t > .5) endBossAtk(b);
      break;
  }
}
// a fireball out of the sky (or from the Balrog on the wing, from top: how high it falls from): its red circle first
function bossMeteor(s, x, top, from) {
  const y = landAt(s, x), ball = FX_TEX.exfireballc ? new THREE.Sprite(new THREE.SpriteMaterial({ map: FX_TEX.exfireballc, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })) : glowSprite(0xff8a20, 2.6, 1);
  ball.scale.setScalar(2.4); scene.add(ball); const p0 = from ? from.clone() : tw(s, x, y + top), p1 = tw(s, x, y + .3);
  khFx(warnMesh(s, x, 0, 1.9), fm => { warnPulse(fm); const k = fm.t / .95; ball.position.lerpVectors(p0, p1, k); ball.material.rotation += .2; if (Math.random() < .8) bfire(ball.position, 1.2, -.5);
    if (k >= 1) { scene.remove(ball); bblast(p1, 3.2); puff(p1, 6, 1.4); S.stomp(); cam.shake = Math.max(cam.shake, .25); if (Math.hypot(P.s - s, P.x - x) < 1.9 && P.y - y < 2) khHurt(12, { s, x }, { unblock: true, kb: 7 }); return false; } return true; });
}
// the moment for a reaction command, if it's now
function bossReact(b, d) {
  const A = b.a; if (!A || b.state !== 'atk') return null;
  if (A.type === 'slam' && A.ph === 'stuck' && A.t > .15 && (Math.hypot(P.s - A.tgt[0], P.x - A.tgt[1]) < 6 || d < b.r + 4)) return 'sword';
  if (A.type === 'charge' && A.ph === 'run' && d < 9) { const ds = P.s - b.s, dx = P.x - b.x; if ((ds * Math.cos(A.h) + dx * Math.sin(A.h)) / (d || 1) > .75) return 'stand'; }
  return null;
}
// YOU SHALL NOT PASS: Gandalf plants himself in the charge's way; it crashes into his light and goes down
function bossStand(b) {
  endBossAtk(b); b.state = 'stun'; b.t = 0; b.stunT = 4;
  const p = tw(P.s, P.x, P.y + 1.4); sparks(p, 80, 13, [1, 1, 1], [.75, .85, 1], .3); puff(p, 10, 2, [.9, .95, 1]);
  const dome = glowSprite(0xffffff, 1, .95); dome.position.copy(p); khFx(dome, f => { dome.scale.setScalar(2 + f.t * 26); dome.material.opacity = .95 * (1 - f.t / .7); return f.t < .7; });
  S.smash(); S.roar(); cam.shake = 1; flashV = Math.max(flashV, .8); KH.hitstop = .28; banner('YOU SHALL NOT PASS!', 2.2); skinClip(hob, 'attack_e', .8);
  const ds = b.s - P.s, dx = b.x - P.x, d = Math.hypot(ds, dx) || 1; bossMove(b, ds / d * 2.5, dx / d * 2.5);
  balHit(b, 60, true, false, true);
}
function balHit(b, dmg, fin, air, react) {
  if (!ukLive(b)) return;
  const p = tw(lerp(b.s, P.s, .55), lerp(b.x, P.x, .55), P.y + 1.2);
  if (b.state === 'intro' || b.state === 'roar') { S.clash(); sparks(p, 8, 4, [1, .8, .5], [1, .4, .1]); return; }   // (it shrugs off blows while it roars)
  if (KH.form > 0) dmg *= 1.5; if (b.state === 'stun') dmg *= 1.5;
  b.hp -= dmg; b.flash = .1; if (!react) b.rev += fin ? 20 : 8; KH.target = b; KH.targetT = 6; if (KH.form <= 0) KH.drive = Math.min(100, KH.drive + 2);
  KH.hitstop = Math.max(KH.hitstop, react ? .12 : fin ? .07 : .035); cam.shake = Math.max(cam.shake, fin ? .3 : .12);
  sparks(p, fin ? 26 : 12, fin ? 8 : 5, [1, .95, .8], [1, .5, .1]); S.saberHit();
  if (b.hp <= 0) { bossFall(b); return; }
  if (b.phase === 1 && b.hp <= b.max * .5) { if (b.state === 'atk') b.phaseDue = true; else balPhase2(b); }   // (not in the middle of an attack: it finishes that first)
}
function balPhase2(b) {   // half its gauge gone: it blazes up, and calls more to it
  {
    b.phase = 2; b.phaseDue = false; endBossAtk(b); b.state = 'roar'; b.t = 0; b.addsT = 1.1; b.roarT = Math.max(2.4, clipDur(b.m, 'ignite_tb', 2.4) + .3); skinClip(b.m, 'ignite_tb', clipDur(b.m, 'ignite_tb', 2.4)) || skinClip(b.m, 'roar_a', 2);   // (all of it: he blazes up)
    banner('ITS FIRE BLAZES UP!', 1.8); S.roar(); cam.shake = .7; flashV = Math.max(flashV, .3);
    for (let k = 0; k < 40; k++) bfire(tw(b.s + rand(-2.5, 2.5), b.x + rand(-2.5, 2.5), b.y + rand(0, 8)), 2, 2);
  }
}
// how long one of a model's own clips runs (or the fallback)
const clipDur = (M, name, fb) => { const K = M && M.skin, c = K && LOADED[K.slot] && LOADED[K.slot].animations.find(a => a.name === name); return c ? c.duration : fb; };
function bossFall(b) {
  if (LV.bridge) { if (KH.cut) return; b.hp = 0; b.dead = true; KH.bolts = []; endBossAtk(b); b.state = 'cut'; b.t = 0; KH.cut = { t: 0, b }; KH.react = null; KH.atk = null; for (const o of URUKS) if (!o.boss && ukLive(o)) khHit(o, 999, true); Music.mode = 0; return; }   // (on the bridge: the ending)
  b.hp = 0; endBossAtk(b); b.state = 'fall'; b.t = 0; b.dead = true; KH.react = null; skinPlay(b.m, 'die');
  for (const o of URUKS) if (!o.boss && ukLive(o)) khHit(o, 999, true);
  banner('THE BALROG FALLS!', 2.4); S.roar(); cam.shake = 1; KH.hitstop = .35; flashV = Math.max(flashV, .6); Music.mode = 0;
}
function bossUpdate(b, dt) {
  const m = b.m; b.t += dt; b.flash -= dt; b.rev = Math.max(0, b.rev - dt * 12);
  const ds = P.s - b.s, dx = P.x - b.x, d = Math.hypot(ds, dx) || .01, toP = Math.atan2(dx, ds), live = state === 'play', A = b.a, f = b.phase > 1 ? 1.3 : 1;
  let walk = 0;
  switch (b.state) {
    case 'intro': {   // summoned, as in Battle for Middle-earth: a ring of fire opens in the ground and he rises up out of it
      if (b.t < 0) return; m.root.visible = true; m.shadow.visible = false;
      if (!b.sum) { b.sum = true; b.s = b.to[0]; b.x = b.to[1]; b.gy = landAt(b.s, b.x); S.roar(); cam.shake = .6; khFx(warnMesh(b.s, b.x, 0, 4.5, 0, TAU, 0xff6a10), f => { f.mesh.material.opacity = .5 + Math.sin(f.t * 12) * .15; return b.state === 'intro' && f.t < 2.4; }); if (skinClip(m, 'ignite_ta', clipDur(m, 'ignite_ta', 1.8))) { m.skin.curAct.paused = true; m.skin.holdT = 1e9; } }   /* (he rises held in the first of the summoning, and only once he is up does it play: one move, start to end) */
      const k = clamp((b.t - .5) / 2, 0, 1); b.y = b.gy - 11 * (1 - k * k * (3 - 2 * k)); b.h += angDiff(b.h, toP) * Math.min(1, dt * 3);
      for (let q = 0; q < 6; q++) { const a = rand(0, TAU), r = rand(.5, 4.5); bfire(tw(b.s + Math.cos(a) * r, b.x + Math.sin(a) * r, b.gy + .2), 2, 3); }
      if (Math.random() < .5) smoke.spawn(...tw(b.s + rand(-3, 3), b.x + rand(-3, 3), b.gy + 1).toArray(), rand(-.5, .5), rand(3, 5), rand(-.5, .5), rand(4, 6), 2, 6, [.1, .05, .05], [.2, .15, .15], -.2, .3);
      if (k >= 1 && !b.landed) { b.landed = true; b.y = b.gy; const p = tw(b.s, b.x, b.y + .3); sparks(p, 60, 12, [1, .9, .6], [1, .4, .1], .3); puff(p, 16, 3); S.smash(); S.roar(); cam.shake = 1.1; if (m.skin && m.skin.cur === 'clip' && m.skin.curAct) { m.skin.curAct.paused = false; m.skin.holdT = T + clipDur(m, 'ignite_ta', 1.8); } b.seq = ['ignite_tb', 'roar_b']; bossWave(b, b.s, b.x, 12, 11, 6); }
      if (b.landed && b.seq && b.seq.length && m.skin && T >= m.skin.holdT - .05) { const n = b.seq.shift(); if (skinClip(m, n, clipDur(m, n, 2))) { if (n.startsWith('roar')) { S.roar(); cam.shake = Math.max(cam.shake, .7); } } }   // (then his wings spread, and he roars)
      if (b.landed && (!m.skin || !m.skin.obj || ((!b.seq || !b.seq.length) && T >= m.skin.holdT)) && b.t > 2.6) { b.state = 'idle'; b.t = 0; b.cd = .8; }   // (and the whole of it, wings and roar, to its end before he fights)
      break;
    }
    case 'idle': {
      b.h += angDiff(b.h, toP) * Math.min(1, dt * 2.6);
      if (d > 6) { bossMove(b, ds / d * 3.4 * f * dt, dx / d * 3.4 * f * dt); walk = 1; }
      b.cd -= dt; if (live && b.cd <= 0) bossPick(b, d);
      break;
    }
    case 'atk': balAttack(b, dt, d, toP); if (!b.a) { b.cd = rand(.9, 1.8) / f; if (b.phaseDue && b.state === 'idle') balPhase2(b); } break;
    case 'stun': if (b.t > b.stunT) { b.state = 'idle'; b.t = 0; b.cd = .6; } break;
    case 'roar':
      if (b.addsT > 0 && !b.plaza.noAdds) { b.addsT -= dt; if (b.addsT <= 0) ['o', 'o', 'b', 'o'].forEach((k, i) => spawnUruk(k, b.plaza, rand(0, TAU), i * .3)); }
      for (let q = 0; q < 5; q++) bfire(tw(b.s + rand(-2.5, 2.5), b.x + rand(-2.5, 2.5), b.y + rand(0, 8)), 2.2, 2.4);   // (blazing up)
      if (b.t > (b.roarT || 2.4)) { b.state = 'idle'; b.t = 0; b.cd = .5; }
      break;
    case 'fall':   // down to its knees, and down into the fire under the coomb
      if (b.t > 1.2) b.y -= dt * (1 + (b.t - 1.2) * 4);
      for (let k = 0; k < 4; k++) bfire(tw(b.s + rand(-2.5, 2.5), b.x + rand(-2.5, 2.5), landAt(b.s, b.x) + rand(0, 3)), 2.4, 2.4);
      if (b.t > 3.6) { khRemove(b); return; }
      break;
  }
  // too many blows at once and it bursts free (KH II's revenge value)
  if (b.rev >= 100 && (b.state === 'idle' || (b.state === 'atk' && b.a && b.a.ph === 'wind' && b.a.type !== 'burst'))) { b.rev = 0; endBossAtk(b); bossStart(b, 'burst'); }
  // Gandalf can't stand inside it
  if (d < b.r + .45 && b.state !== 'fall' && b.state !== 'intro' && b.state !== 'cut' && b.state !== 'cutfall' && P.y - b.y < b.tall) { P.s = b.s + ds / d * (b.r + .45); P.x = b.x + dx / d * (b.r + .45); }
  if (b.state === 'cutfall') { b.vy += 14 * dt; b.y -= b.vy * dt; for (let k = 0; k < 4; k++) bfire(tw(b.s + rand(-2.5, 2.5), b.x + rand(-2.5, 2.5), b.y + rand(0, 8)), 2.2, 2); }   // (falling from the broken bridge)
  if (b.state !== 'intro' && b.state !== 'fall' && b.state !== 'cut' && b.state !== 'cutfall' && !(b.a && b.a.air)) b.y = landAt(b.s, b.x);
  drawBoss(b, dt, walk);
}
function drawBoss(b, dt, walk) {
  const m = b.m, A = b.a; b.kneel = damp(b.kneel, b.state === 'stun' || b.state === 'fall' ? 1 : 0, 5, dt);
  place(m.root, b.s, b.x, b.y - b.kneel * 1.6, b.h); tw(b.s, b.x, landAt(b.s, b.x) + .05, m.shadow.position);
  if (m.skin && m.skin.obj) m.skin.obj.position.y = 0;
  m.body.rotation.x = b.kneel * .35;
  const ph = T * 5; m.legs.forEach((l, i) => { l.g.rotation.x = Math.sin(ph + i * Math.PI) * .4 * walk - b.kneel * (i ? 1.3 : .2); l.kn.rotation.x = Math.max(0, -Math.sin(ph + i * Math.PI)) * .6 * walk + b.kneel * (i ? 1.5 : .9); });
  let rX = -.3, lX = -.3, lY = 0, lZ = .3, hX = 0, jaw = .15;
  if (A) switch (A.type) {
    case 'slam': rX = A.ph === 'wind' ? -2.9 : A.ph === 'strike' ? lerp(-2.9, -.75, clamp(A.t / .18, 0, 1)) : A.ph === 'stuck' ? -.75 : -.4; break;
    case 'whip': lX = -1.4; lZ = A.ph === 'wind' ? 1.4 : .25; lY = A.ph === 'swing' ? lerp(1.5, -1.5, clamp(A.t / .42, 0, 1)) : A.ph === 'wind' ? 1.5 : 0; break;
    case 'breath': hX = A.ph === 'wind' ? -.5 : .3; jaw = A.ph === 'fire' ? .75 : .45; rX = lX = -.7; break;
    case 'leap': rX = lX = A.ph === 'air' ? -2.5 : -.8; break;
    case 'meteor': case 'burst': rX = lX = -2.6; lZ = 1; jaw = .65; hX = -.4; break;
    case 'charge': rX = lX = A.ph === 'run' ? .7 : -.9; hX = .35; break;
  }
  if (b.state === 'roar' || (b.state === 'intro' && b.landed)) { rX = lX = -2.3; lZ = 1; jaw = .75; hX = -.45; }
  m.armR.g.rotation.x = damp(m.armR.g.rotation.x, rX, 12, dt); m.armL.g.rotation.x = damp(m.armL.g.rotation.x, lX, 12, dt); m.armL.g.rotation.y = damp(m.armL.g.rotation.y, lY, 16, dt); m.armL.g.rotation.z = damp(m.armL.g.rotation.z, lZ, 8, dt);
  m.head.rotation.x = damp(m.head.rotation.x, hX, 6, dt); m.jaw.rotation.x = damp(m.jaw.rotation.x, jaw, 8, dt); m.mouth.material.opacity = .3 + m.jaw.rotation.x;
  m.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (.35 + Math.sin(T * 1.4) * .15 + (b.state === 'roar' ? .45 : 0)); w.rotation.y = (i ? 1 : -1) * .5; });
  const M_ = balrogMats(), hot = b.phase > 1 ? 1.35 : 1; M_.rock.emissiveIntensity = b.flash > 0 ? 2.4 : (.7 + Math.sin(T * 2.6) * .2) * hot;
  m.fires.forEach(fi => { const k = (.8 + .25 * Math.sin(T * 9 + fi.ph) + .1 * Math.sin(T * 23 + fi.ph * 2)) * hot; fi.sp.scale.set(fi.s * .6 * k, fi.s * (.85 + .3 * Math.sin(T * 7 + fi.ph)) * hot, 1); });
  m.halo.material.opacity = (b.phase > 1 ? .48 : .32) + Math.sin(T * 3) * .05;
  if (LV && LV.fall && b.state !== 'die') {   // (the fall: flat on his back, head up the screen; fallBones lays out his limbs and centres him)
    m.root.rotateX(-Math.PI / 2 + Math.sin(T * 1.1) * .03); m.root.rotateY(Math.sin(T * .7) * .05); if (!(m.skin && m.skin.obj)) m.root.translateY(-4);
    if (!m.fglow) { m.fglow = glowSprite(0xff6a18, 24, .4); scene.add(m.fglow); (m.extra = m.extra || []).push(m.fglow); } tw(b.s, b.x, b.y - 5, m.fglow.position); m.fglow.material.opacity = .34 + Math.sin(T * 7) * .06;
  }
  if (m.root.visible && b.state !== 'fall' && !(LV && LV.fall)) { m.root.updateMatrixWorld(true); for (let k = 0; k < (b.phase > 1 ? 4 : 2); k++) bfire(_a.set(rand(-1.4, 1.4), rand(3, 8.5), rand(-1.2, .6)).applyMatrix4(m.root.matrixWorld), 1.5, 1.6); }
  if (b.state === 'cutfall') { m.root.rotateX(-clamp(b.t * .6, 0, 1.3)); m.root.rotateZ(Math.sin(b.t * 2) * .15); }   // (tipping back as he falls, flailing)
  skinPlay(m, b.state === 'cutfall' ? 'jump' : b.state === 'fall' ? 'die' : b.state === 'stun' ? 'hit' : walk ? 'walk' : 'idle');
}

