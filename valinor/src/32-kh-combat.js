'use strict';
// =====================================================================
//  KH: fighting the way Sora does in Kingdom Hearts II (Edoras and Helm's Deep, LV.kh)
//   - Attack: a combo of three cuts and a finisher; each closes in on the nearest enemy; the finisher knocks it flying.
//     In the air, an air combo: Gandalf hangs in the air while he strikes, and the last blow slams him down.
//   - Guard (E / GUARD): blocks a blow from the front and knocks the attacker back; with the stick held it's a Dodge Roll.
//   - Magic (fire button): Thunder, bolts on up to three enemies near you, for a quarter of the MP.
//   - Reaction commands (R, or the green prompt), each when its moment comes:
//     REPEL swats a berserker's charge back into its friends; and the Balrog's own (see below).
//   - Drive (Q / DRIVE): every blow fills the drive gauge; full, Gandalf becomes the White Wizard for a while: a combo of
//     five, harder blows, and thunder on five foes.
//   - HP, MP and drive bars, and KH II's command menu; beaten enemies drop green HP orbs, blue MP orbs and apples.
//     Every hit freezes the moment a blink.
// =====================================================================
const KH = { hp: 100, max: 100, mp: 100, maxMp: 100, combo: 0, airN: 0, comboT: 0, atk: null, buf: false, hover: 0, guardT: 0, guardCD: 0, rollT: 0, rollV: [0, 0], invT: 0, hitstop: 0,
  target: null, targetT: 0, react: null, reacting: null, magicCD: 0, bolts: [], sword: null, plaza: null, waveT: 0, theoden: null, ring: null, drive: 0, form: 0, boss: null, winT: 0, cmdT: {} };
// the Deeping Wall's horde: once the wall's down they keep coming through the breach, three armoured trolls at the head of them, then five hundred more a few at a time, while the rest of the army
// waits its turn out in the coomb (the crowd there thins as you cut it down). Then the armoured troll
const HORDE_KINDS = ['h', 'h', 'h', 'h', 'h', 'h', 'h', 'o', 'o', 'u', 'a', 's', 'b', 'j', 'p'];
function updateHorde(p, dt) {
  if (p.hLeft === undefined) { p.hLeft = p.horde; p.hT = 1.2; banner('THREE TROLLS AND FIVE HUNDRED MORE! HOLD!', 2.6); S.roar(); for (let k = 0; k < 3; k++) { const b = spawnTroll(p, k * .7, true), x = (k - 1) * 6; Object.assign(b, { fr: [p.s - 15, x], to: [p.s - 7, x * .8], s: p.s - 15, x, hp: 600, max: 600, noWipe: true }); } }   // (the first rush through the breach: three armoured trolls at the head of it)
  const alive = URUKS.filter(u => u.plaza === p && ukLive(u)).length; LV.hordeLeft = p.hLeft + alive;
  { const C_ = THEMES.deeping.crowd; if (C_) C_.count = Math.round(THEMES.deeping.crowdN * Math.min(1, p.hLeft / p.hordeOf)); }
  if (p.hLeft <= 0) { if (!alive) { p.horde = 0; p.waveT = 1.6; banner('THEY BREAK! ...BUT SOMETHING HUGE IS COMING', 2.4); S.roar(); } return; }
  p.hT -= dt; const cap = p.hLeft > 600 ? 12 : p.hLeft > 250 ? 15 : 18;
  if (p.near && p.hT <= 0 && alive < cap) { const n = Math.min(p.hLeft, 2 + (Math.random() * 3 | 0)), a0 = rand(0, TAU); for (let i = 0; i < n; i++) { const k = p.hLeft < 120 && Math.random() < .2 ? 'c' : HORDE_KINDS[Math.random() * HORDE_KINDS.length | 0]; spawnUruk(k, p, a0 + i * .7, i * .18); } p.hLeft -= n; p.hT = rand(.35, .8); }
  if (p.hLeft % 100 === 0 && p.hSaid !== p.hLeft && p.hLeft < p.horde) { p.hSaid = p.hLeft; banner(`${p.hLeft + alive} LEFT!`, 1.2); }
}
const KH_CHASE = 14;   // (how far beyond its square a foe will chase you before it gives up)
const URUKS = [], ORBS = [], KHFX = [];
const ukLive = u => !u.dead && !u.gone;
// the ground under an enemy: the walkway it's on (Isengard's stair winds round over itself), or the land
const khLand = (s, x, y) => { let g = landAt(s, x); if (DECK) { const d = deckAt(s, x, y + 1.2); if (d > g) g = d; } return g; };
const pl_y = u => u.plaza ? u.plaza.y : u.y;
// how each kind fights: Uruk-hai soldiers, Lurtz, the quick little orcs that come in swarms, and berserkers with torches
const UK_KINDS = {
  u: { hp: 22, r: .55, name: 'URUK-HAI', speed: 3.6, dmg: 9, slot: 'uruk' },
  L: { hp: 80, r: .7, name: 'LURTZ', speed: 3, dmg: 14, armor: true, slot: 'lurtz' },
  o: { hp: 11, r: .45, name: 'ORC', speed: 4.6, dmg: 6, slot: 'orc' },
  h: { hp: 5, r: .45, name: 'ORC OF THE HORDE', speed: 4.8, dmg: 5, slot: 'orc' },
  w: { hp: 15, r: .6, name: 'WARG', speed: 6.2, dmg: 9, slot: 'warg' },
  b: { hp: 16, r: .55, name: 'BERSERKER', speed: 3.8, dmg: 18, slot: 'berserker' },
  n: { hp: 26, r: .55, name: 'BLACK RIDER', speed: 3.6, dmg: 11, slot: 'nazgul' },
  s: { hp: 26, r: .6, name: 'SHIELD URUK', speed: 2.9, dmg: 10, slot: 'uruk', shield: true },
  p: { hp: 18, r: .55, name: 'PIKEMAN', speed: 3.2, dmg: 14, slot: 'urukp', style: 'pike', want: 5.6 },
  a: { hp: 11, r: .5, name: 'CROSSBOWMAN', speed: 3.8, dmg: 9, slot: 'urukx', style: 'shoot', want: 10 },
  j: { hp: 12, r: .5, name: 'FANATIC', speed: 5, dmg: 13, slot: 'fanatic', style: 'pounce', want: 6.5 },
  c: { hp: 95, r: .85, name: 'URUK CAPTAIN', speed: 2.8, dmg: 15, armor: true, slot: 'overseer', style: 'whirl', want: 3.4 },
  M: { hp: 11, r: .45, name: 'ORC ARCHER', speed: 4, dmg: 8, slot: 'orcarch', style: 'shoot', want: 10 },
  Q: { hp: 16, r: .5, name: 'ORC PIKEMAN', speed: 3.4, dmg: 12, slot: 'orcpike', style: 'pike', want: 5.2 },
  R: { hp: 70, r: .8, name: 'ORC BRUTE', speed: 3, dmg: 14, armor: true, slot: 'orcbrute', style: 'whirl', want: 3.4 },
  E: { hp: 24, r: .55, name: 'EASTERLING', speed: 3.8, dmg: 10, slot: 'easterling' },
  H: { hp: 20, r: .55, name: 'HARAD LANCER', speed: 3.6, dmg: 13, slot: 'haradrim', style: 'pike', want: 5.6 },
  // the shadows of the Barrow-downs (the Colosseum's Barrow Trial): see makeShadeFoe
  z: { hp: 9, r: .45, name: 'SHADE', speed: 4.6, dmg: 7, style: 'sink', want: 4, shade: true, lite: true, tok: 3 },
  k: { hp: 18, r: .5, name: 'EMPTY HELM', speed: 4.2, dmg: 10, style: 'cart', want: 4.6, shade: true, tok: 2 },
  g: { hp: 55, r: 1.05, name: 'BARROW-GUT', speed: 2.4, dmg: 14, style: 'gut', want: 3, shade: true, armor: true, front: true },
  f: { hp: 10, r: .5, name: 'CORPSE-CANDLE', speed: 3.4, dmg: 8, style: 'cast', want: 8.5, shade: true, lite: true, hover: 1.1, spell: 'fire', tok: 2 },
  i: { hp: 10, r: .5, name: 'MARSH-LIGHT', speed: 3.4, dmg: 8, style: 'cast', want: 8.5, shade: true, lite: true, hover: 1.1, spell: 'ice', tok: 2 },
  ...Object.fromEntries(Object.entries(CUP_FOES).map(([n, f]) => [n, { name: n.toUpperCase(), shade: true, want: 4.5, ...f }])),
};
const khOn = () => !!(LV && (LV.kh || LV.khl));   // (the full Kingdom Hearts levels, or the old ones with its fighting)
function setupKH() {
  if (LV) LV.khl = !LV.kh && !LV.duel && !LV.ride;
  const on = khOn(); document.body.classList.toggle('kh', on); khWhite(false);
  if (KH.spirit) { scene.remove(KH.spirit.sp); KH.spirit = null; } if (KH.ghost) KH.ghost.visible = false; if (KH.shieldFx) KH.shieldFx.material.opacity = 0;
  if (!KH.sword) { KH.sword = makeSaber(0xcfe6ff); KH.sword.g.position.set(0, -.42, .04); hob.armR.add(KH.sword.g); KH.ring = glowSprite(0x9ad8ff, 3, 0); hob.root.add(KH.ring); KH.ring.position.y = 1; }
  KH.sword.g.visible = on && HERO !== 'sora';   // (Sora has his Keyblade)
  for (const u of URUKS.slice()) khRemove(u); for (const o of ORBS) scene.remove(o.sp); ORBS.length = 0; khClearFx();
  if (KH.theoden) KH.theoden.m.root.visible = KH.theoden.m.shadow.visible = false;
  if (!on) return;
  hob.staff.visible = false;
  document.getElementById('tSpin').firstChild.textContent = 'ATTACK'; document.getElementById('tFire').firstChild.textContent = 'MAGIC'; document.getElementById('tRk').style.display = 'none';
  if (!KH.theoden) KH.theoden = { m: makeHero('theoden') };
  for (const p of (LV.layout && LV.layout.plazas) || []) { p.done = false; p.wave = -1; p.waveT = 0; p.near = false; if (p.hordeOf) { p.horde = p.hordeOf; p.hLeft = undefined; } }
  if (HERO !== 'sora' && (!SORA.list || KH_SORA_IDS.some(i => !SORA.clips[i]))) loadSora(KH_SORA_IDS).then(ok => { if (ok) { soraActs(); if (hob.skin) hob.skin.cur = ''; } });   // (Sora's moves for Gandalf, when they're here)
  KH.plaza = null; KH.drive = 0; KH.items = { potion: 4, ether: 2 }; KH.cur = 0; KH.sub = null; KH.spell = 'thunder'; resetKH(true);
}
function resetKH(fresh) {
  const hadBoss = !!KH.boss;
  KH.cut = null;
  Object.assign(KH, { slowT: 0, sightT: 0, multiT: 0, berserkT: 0, shield: 0, reflectT: 0 });
  Object.assign(KH, { hp: KH.max, mp: KH.maxMp, combo: 0, airN: 0, atk: null, buf: false, hover: 0, guardT: 0, rollT: 0, invT: 1, react: null, reacting: null, bolts: [], target: null, form: 0, winT: 0 });
  for (const u of URUKS.slice()) khRemove(u); KH.plaza = null;
  if (LV && LV.layout && LV.layout.plazas) { const pl = LV.layout.plazas; for (let i = pl.length - 1; i >= 0; i--) if (pl[i].eye) pl.splice(i, 1); }   // (the hunters the Eye sent are gone too)
  if (LV && LV.theme === 'mordorkh') resetEye();
  if (LV && LV.flight) resetEagle();
  if (LV && LV.wrath) { resetWrath(); ancReset(); }
  if (LV && LV.theme === 'bree') resetBree();
  for (const p of (LV && LV.layout && LV.layout.plazas) || []) if (!p.done) { p.wave = -1; p.waveT = 0; p.near = false; if (p.hordeOf) { p.horde = p.hordeOf; p.hLeft = undefined; } }   // any square you hadn't finished starts again
  for (const o of ORBS) scene.remove(o.sp); ORBS.length = 0; khClearFx();
  if (hadBoss) Music.mode = 0;
  khWhite(false);
}
// --- the fighting's effects: layered light, all drawn as glowing cards from a pool (none made or thrown away in the middle of a fight): flares, stars,
//     streaks, shock rings, sparks, ice crystals and leaves, each growing, turning, falling and changing colour as it fades
const VFX_TEX = {};
function vfxTex(k) {
  if (VFX_TEX[k]) return VFX_TEX[k]; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), m = 64;
  const rad = (r0, stops) => { const gr = g.createRadialGradient(m, m, 0, m, m, r0); stops.forEach(([o, s]) => gr.addColorStop(o, s)); return gr; };
  if (k === 'flare') { g.fillStyle = rad(64, [[0, 'rgba(255,255,255,1)'], [.12, 'rgba(255,255,255,.95)'], [.35, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, 0, 128, 128); }
  else if (k === 'star') { g.fillStyle = rad(26, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, 0, 128, 128); g.globalCompositeOperation = 'lighter';
    for (const [a, l, w] of [[0, 62, 5], [Math.PI / 2, 62, 5], [Math.PI / 4, 34, 3], [-Math.PI / 4, 34, 3]]) { g.save(); g.translate(m, m); g.rotate(a); const gr = g.createLinearGradient(-l, 0, l, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -w, l, 0); g.quadraticCurveTo(0, w, -l, 0); g.fill(); g.restore(); } }
  else if (k === 'ring') { g.fillStyle = rad(64, [[0, 'rgba(255,255,255,0)'], [.72, 'rgba(255,255,255,0)'], [.86, 'rgba(255,255,255,1)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, 0, 128, 128); }
  else if (k === 'streak') { const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(m, 0); g.quadraticCurveTo(m + 9, m, m, 128); g.quadraticCurveTo(m - 9, m, m, 0); g.fill(); }
  else if (k === 'crystal') { g.translate(m, m); g.strokeStyle = 'rgba(255,255,255,1)'; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -54); g.stroke(); g.lineWidth = 4; for (const y of [-22, -38]) { g.beginPath(); g.moveTo(0, y); g.lineTo(-12, y - 12); g.moveTo(0, y); g.lineTo(12, y - 12); g.stroke(); } } g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(30, [[0, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, 0, 128, 128); }
  else if (k === 'leaf') { g.translate(m, m); g.fillStyle = rad(60, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(255,255,255,.2)']]); g.beginPath(); g.moveTo(0, -56); g.quadraticCurveTo(36, -10, 0, 56); g.quadraticCurveTo(-36, -10, 0, -56); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return VFX_TEX[k] = t;
}
const VFXP = [], VFXL = [], _vc = new THREE.Color();
// one card: tex, p (where), v (moving), life, s0 to s1 (size), c0 to c1 (colour), a (opacity), rot and spin, sx (stretched across: a streak), grav, drag
function vfx(o) {
  let sp = VFXP.pop(); if (!sp) { sp = new THREE.Sprite(new THREE.SpriteMaterial({ blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); sp.frustumCulled = false; }
  sp.material.map = vfxTex(o.tex || 'flare'); sp.material.needsUpdate = true; sp.material.rotation = o.rot || 0; sp.position.copy(o.p); sp.visible = true; scene.add(sp);
  VFXL.push({ sp, t: 0, life: o.life || .3, v: o.v ? o.v.clone() : null, s0: o.s0 ?? 1, s1: o.s1 ?? o.s0 ?? 1, c0: new THREE.Color(o.c0 ?? 0xffffff), c1: new THREE.Color(o.c1 ?? o.c0 ?? 0xffffff), a: o.a ?? 1, spin: o.spin || 0, sx: o.sx || 1, grav: o.grav || 0, drag: o.drag || 0, ease: o.ease || 0 });
}
function updateVFX(dt) {
  for (let i = VFXL.length - 1; i >= 0; i--) {
    const f = VFXL[i]; f.t += dt; const k = f.t / f.life;
    if (k >= 1) { scene.remove(f.sp); f.sp.visible = false; VFXP.push(f.sp); VFXL.splice(i, 1); continue; }
    if (f.v) { f.v.y -= f.grav * dt; if (f.drag) f.v.multiplyScalar(Math.exp(-f.drag * dt)); f.sp.position.addScaledVector(f.v, dt); }
    const e = f.ease ? 1 - (1 - k) ** 3 : k, s = f.s0 + (f.s1 - f.s0) * e; f.sp.scale.set(s * f.sx, s, 1);
    f.sp.material.rotation += f.spin * dt; f.sp.material.color.copy(_vc.copy(f.c0).lerp(f.c1, k)); f.sp.material.opacity = f.a * (k < .15 ? 1 : 1 - (k - .15) / .85);
  }
}
const vRand = (sp, up = 0) => new V3(rand(-1, 1), rand(-.6, 1) + up, rand(-1, 1)).normalize().multiplyScalar(sp * rand(.5, 1));
// a blow landing: a white flash, a star, streaks flying out, a shock ring and sparks (a finisher bigger, and gold)
function vfxImpact(p, fin, col = 0x9ad8ff) {
  gfxFlash(p, fin ? GFX_LC.fin : GFX_LC.hit, fin ? 2.4 : 1.3); if (fin) gfxSparks(p, 12);   // (the blow lights what's round it: src/60-graphics.js)
  const c = fin ? 0xffd060 : col, k = fin ? 1.5 : 1;
  vfx({ tex: 'flare', p, life: .14, s0: .5 * k, s1: 2.4 * k, c0: 0xffffff, c1: c, ease: 1 });
  vfx({ tex: 'star', p, life: .2, s0: .8 * k, s1: 2 * k, c0: 0xffffff, c1: c, rot: rand(0, TAU), spin: rand(-6, 6) });
  vfx({ tex: 'ring', p, life: .26, s0: .3, s1: 2.6 * k, c0: c, c1: c, a: .9, ease: 1 });
  for (let i = 0; i < (fin ? 12 : 7); i++) { const a = rand(0, TAU); vfx({ tex: 'streak', p, v: vRand(rand(5, 9) * k), life: rand(.14, .24), s0: rand(.7, 1.3) * k, s1: .1, sx: .14, rot: a, c0: 0xffffff, c1: c, drag: 4 }); }
  for (let i = 0; i < (fin ? 14 : 6); i++) vfx({ tex: 'flare', p, v: vRand(rand(4, 8), .5), life: rand(.25, .5), s0: .22, s1: .05, c0: 0xffffff, c1: c, grav: 9, drag: 2 });
}
// fire bursting: a ball of flame, a shock ring along the ground, embers thrown up and falling
function vfxFireBurst(p, sc = 1) {
  gfxFlash(p, GFX_LC.fire, 3 * sc);
  vfx({ tex: 'flare', p, life: .3, s0: 1 * sc, s1: 5 * sc, c0: 0xfff4c0, c1: 0xff4a08, ease: 1 });
  vfx({ tex: 'flare', p, life: .5, s0: 2 * sc, s1: 3.6 * sc, c0: 0xff8a20, c1: 0x601000, a: .8 });
  vfx({ tex: 'ring', p, life: .35, s0: .5, s1: 5 * sc, c0: 0xffc060, c1: 0xff3000, ease: 1 });
  for (let i = 0; i < 26 * sc; i++) vfx({ tex: 'flare', p, v: vRand(rand(4, 10) * sc, .8), life: rand(.4, .9), s0: rand(.3, .6), s1: .05, c0: 0xffe8a0, c1: 0xff2000, grav: 12, drag: 1.5 });
  for (let i = 0; i < 10; i++) vfx({ tex: 'flare', p: p.clone().add(vRand(.6 * sc)), v: new V3(0, rand(1, 3), 0), life: rand(.5, .9), s0: .8 * sc, s1: 2 * sc, c0: 0xff7020, c1: 0x200800, a: .6 });
  tempLights.push({ p: p.clone(), c: 0xff8a30, i: 2.4 * sc, life: .4, max: .4 });
}
function vfxFireTrail(p) {
  vfx({ tex: 'flare', p, v: vRand(1), life: .32, s0: .9, s1: .2, c0: 0xffe0a0, c1: 0xff3000 });
  if (Math.random() < .4) vfx({ tex: 'flare', p, v: vRand(3, .4), life: .5, s0: .18, s1: .04, c0: 0xffe0a0, c1: 0xff2000, grav: 6 });
}
// ice: a crystal spinning, frost trailing; shattering into crystals
function vfxIceTrail(p) { vfx({ tex: 'star', p, v: vRand(1.2), life: .4, s0: .35, s1: .05, c0: 0xffffff, c1: 0x6ab8ff, rot: rand(0, TAU), spin: 4 }); }
function vfxIceBurst(p) {
  gfxFlash(p, GFX_LC.ice, 2.2);
  vfx({ tex: 'flare', p, life: .22, s0: .6, s1: 3.2, c0: 0xffffff, c1: 0x8ad0ff, ease: 1 });
  vfx({ tex: 'ring', p, life: .3, s0: .4, s1: 3.4, c0: 0xdff4ff, c1: 0x4a9aff, ease: 1 });
  for (let i = 0; i < 9; i++) vfx({ tex: 'crystal', p, v: vRand(rand(3, 6), .3), life: rand(.45, .7), s0: rand(.5, .9), s1: .1, c0: 0xffffff, c1: 0x6ab8ff, rot: rand(0, TAU), spin: rand(-8, 8), grav: 6, drag: 2 });
  for (let i = 0; i < 16; i++) vfx({ tex: 'star', p, v: vRand(rand(2, 6)), life: rand(.3, .6), s0: .25, s1: .05, c0: 0xffffff, c1: 0x8ad0ff, rot: rand(0, TAU), grav: 3 });
}
// thunder landing: a column of light, a flash and a ring on the ground, sparks
function vfxThunder(p, sc = 1) {
  gfxFlash(p.clone().setY(p.y + 2), GFX_LC.bolt, 3.4 * sc);
  vfx({ tex: 'streak', p: p.clone().setY(p.y + 4 * sc), life: .22, s0: 9 * sc, s1: 7 * sc, sx: .1, c0: 0xeef4ff, c1: 0x5a80ff, a: .8 });
  vfx({ tex: 'flare', p, life: .2, s0: .8, s1: 2.6 * sc, c0: 0xdfe8ff, c1: 0x6a90ff, a: .7, ease: 1 });
  vfx({ tex: 'star', p, life: .25, s0: 1.5 * sc, s1: 3 * sc, c0: 0xffffff, c1: 0xa8c8ff, rot: rand(0, TAU), spin: 3 });
  vfx({ tex: 'ring', p: p.clone().setY(p.y - .8), life: .3, s0: .4, s1: 3.6 * sc, c0: 0xdfe8ff, c1: 0x4a6aff, ease: 1 });
  for (let i = 0; i < 14; i++) vfx({ tex: 'streak', p, v: vRand(rand(5, 10), .4), life: rand(.15, .3), s0: .8, s1: .1, sx: .12, rot: rand(0, TAU), c0: 0xffffff, c1: 0x6a8aff, drag: 3 });
}
// cure: a green-gold bloom, a ring at the feet, leaves and sparkles spiralling up
function vfxCure(p) {
  gfxFlash(p.clone().setY(p.y + 1.5), GFX_LC.holy, 2.2);
  vfx({ tex: 'flare', p: p.clone().setY(p.y + 1), life: .5, s0: 1, s1: 5, c0: 0xf0ffd0, c1: 0x30c040, a: .8, ease: 1 });
  vfx({ tex: 'ring', p: p.clone().setY(p.y + .1), life: .6, s0: .5, s1: 4, c0: 0xc8ffb0, c1: 0x20a030, ease: 1 });
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r = rand(.5, 1.2); vfx({ tex: i % 3 ? 'leaf' : 'star', p: p.clone().add(new V3(Math.cos(a) * r, rand(0, .5), Math.sin(a) * r)), v: new V3(-Math.sin(a) * 1.6, rand(2, 4), Math.cos(a) * 1.6), life: rand(.7, 1.1), s0: rand(.25, .4), s1: .08, c0: 0xffffd0, c1: 0x40d050, rot: rand(0, TAU), spin: rand(-5, 5), drag: .8 }); }
}
// passing flashes: telegraph marks on the ground, shockwaves, meteors; each runs until its upd says it's done
function khFx(mesh, upd) { if (mesh) scene.add(mesh); const f = { mesh, upd, t: 0 }; KHFX.push(f); return f; }
function khClearFx() { for (const f of VFXL) { scene.remove(f.sp); VFXP.push(f.sp); } VFXL.length = 0; for (const f of KHFX) if (f.mesh) { scene.remove(f.mesh); if (!f.mesh.isSprite && f.mesh.geometry) f.mesh.geometry.dispose(); } KHFX.length = 0; }   // (sprites share one geometry: never dispose it)
function updateKHFx(dt) { updateVFX(dt); for (let i = KHFX.length - 1; i >= 0; i--) { const f = KHFX[i]; f.t += dt; if (f.upd(f, dt) === false || f.dead) { if (f.mesh) { scene.remove(f.mesh); if (!f.mesh.isSprite && f.mesh.geometry) f.mesh.geometry.dispose(); } KHFX.splice(i, 1); } } }
// is Gandalf level with it (a tall foe like the Balrog is reached anywhere up its legs and body)
const khLevel = (u, tol) => u.tall ? P.y > u.y - 1.2 && P.y < u.y + u.tall : Math.abs(u.y - P.y) <= tol;
// the enemy to swing at: the nearest in reach, those in front first
function khTarget(range) {
  let best = null, bs = 1e9; const ch = Math.cos(P.heading), sh = Math.sin(P.heading);
  for (const u of URUKS) { if (!ukLive(u) || u.state === 'spawn' || u.state === 'intro') continue; const ds = u.s - P.s, dx = u.x - P.x, d = Math.hypot(ds, dx) - (u.boss ? u.r : 0); if (d > range || !khLevel(u, 3)) continue; const sc = d - (ds * ch + dx * sh) / (Math.hypot(ds, dx) || 1) * 1.5; if (sc < bs) { bs = sc; best = u; } }
  return best;
}
function khInput() {
  if (KH.cut) return;
  if (inp.upP) khMenuMove(-1); if (inp.downP) khMenuMove(1); if (inp.backP) { KH.sub = null; S.click(); }
  if (KH.reacting) return;
  if (KH.react && inp.reactP) { khReaction(); return; }
  if (inp.driveP) khDrive();
  if (inp.guardP) khGuard();
  if (inp.spinP) khAttack();
  if (inp.cmdP) khCommand();
  if (inp.fireP) khMagic();
  if (inp.thunderP) khCast(KH_POWER_SET.f); if (inp.firaP) khCast(KH_POWER_SET.h);   // (the shortcuts, chosen in the powers menu)
  if (inp.dodgeP) khGuard(true);
  if (inp.chargeP) khBattleCharge(); if (inp.fjumpP) khForceJump();
}
const khFlash = c => KH.cmdT[c] = .25;   // the command menu lights the command just used
const KH_CLIPS = ['attack_a', 'attack_b', 'attack_c', 'attack_a', 'attack_e'];
function khAttack() {
  if (LV && LV.wrath && !ancGround()) { if (ancOn()) ancAttack(); else wrathShoot(); return; }   // (on Vingilot: the Silmaril's light)
  if (LV && (LV.bow && !LV.bowU || BOW.aim && bowAny())) { bowShoot(); return; }   // (the bow instead of the blade: at Erebor only with the sight up)
  if (KH.rollT > 0) return;
  if (KH.atk) { if (KH.atk.t > KH.atk.dur * .35) KH.buf = true; return; }   // pressed during a cut: the next comes when this one's done
  const form = KH.form > 0, air = !P.ground, last = (form ? 4 : 3) + (KH.comboPlus && !air ? 1 : 0), n = air ? KH.airN : KH.combo, fin = n >= last, tgt = khTarget(air ? 5 : 7.5);
  const A = KH.atk = { t: 0, dur: (fin ? (air ? .5 : .55) : .3) * (form ? .8 : 1), n, fin, air, hit: new Set(), tgt, dash: null };
  if (tgt && !air && khTechOn('rush')) { const ds = tgt.s - P.s, dx = tgt.x - P.x, d = Math.hypot(ds, dx) || 1, k = Math.max(0, d - (tgt.boss ? tgt.r : 0) - 1.4) / d; if (d - (tgt.boss ? tgt.r : 0) > 4 && khTechPay('rush')) { for (let q = 0; q < 10; q++) puff(tw(P.s + ds * k * q / 10, P.x + dx * k * q / 10, P.y + 1), 1, .6); P.s += ds * k; P.x += dx * k; KH.invT = Math.max(KH.invT, .25); } }   // (Assassin Rush: darts to a far foe)
  if (tgt) { const ds = tgt.s - P.s, dx = tgt.x - P.x, d = Math.hypot(ds, dx) || 1, reach = d - (tgt.boss ? tgt.r : 0); P.heading = Math.atan2(dx, ds); if (reach > 1.8) { const sp = Math.min(16, (reach - 1.3) / (A.dur * .45)); A.dash = [ds / d * sp, dx / d * sp]; } }
  if (air) { KH.airN = fin ? last + 1 : n + 1; if (fin) { P.vy = -22; KH.hover = 0; } else { P.vy = Math.max(P.vy, tgt && tgt.boss ? 3 : 1.5); KH.hover = .4; } }
  else KH.combo = fin ? 0 : n + 1;
  KH.comboT = 1; khFlash('A');
  if (LV.khl) { P.spinT = A.dur + .05; P.spinId = (P.spinId || 0) + 1; }
  skinClip(hob, khc(KH_SORA[air ? 'air' : 'ground'][Math.min(n, 4)], KH_CLIPS[Math.min(n, 4)]), A.dur * (HERO === 'sora' || SORA.clips[KH_SORA.ground[0]] ? 2.2 : 1.15)); S.saberSwing();   // (Sora's own swing, the follow-through too)
}
function khGuard(dodge) {
  if (LV && LV.wrath && !ancGround()) { if (ancOn()) ancDash(); else wrathRoll(); return; }   // (dodge: Space always rolls, the way you're pushing or else straight back)
  if (KH.atk || KH.rollT > 0 || KH.guardCD > 0) return;
  const len = Math.hypot(inp.x, inp.z); KH.guardCD = .5; khFlash('G');
  if (dodge && len <= .4 && P.ground) { const b = P.heading + Math.PI; KH.rollV = [Math.cos(b) * 11, Math.sin(b) * 11]; KH.rollT = .36; KH.invT = .4; S.whoosh(); dustAt(P.s, P.x, P.y, 6); skinClip(hob, khc(KH_SORA.roll), .5); return; }
  if (len > .4 && P.ground) {
    // a dodge roll: quick, low, and nothing touches you while you're in it
    const c = Math.cos(cam.yaw), sn = Math.sin(cam.yaw), ds = inp.z * c - inp.x * sn, dx = inp.z * sn + inp.x * c, l = Math.hypot(ds, dx) || 1;
    KH.rollV = [ds / l * 11, dx / l * 11]; KH.rollT = .36; KH.invT = .4; P.heading = Math.atan2(dx, ds); S.whoosh(); dustAt(P.s, P.x, P.y, 6); skinClip(hob, khc(KH_SORA.roll), .5);
  } else { KH.guardT = .5; skinClip(hob, khc(KH_SORA.guard), .6); }
}
// the powers: the spells and powers of Kingdom Hearts II, Jedi Outcast and Fable, for Gandalf, one of each kind (KH II's own
// Thunder and Cure stand for the others' lightning and healing). Magic: two on the F and H shortcuts, five in the MAGIC
// list of the command menu. Techniques: switched on or off, and they cost MP while they're working. Tab opens the menu for both.
// The White Wizard's cost less and hit harder.
const KH_ITEMS = [{ id: 'potion', name: 'POTION' }, { id: 'ether', name: 'ETHER' }];
const khHand = () => tw(P.s + Math.cos(P.heading) * .55, P.x + Math.sin(P.heading) * .55, P.y + 1.35);
const khFoes = (range, n) => URUKS.filter(u => ukLive(u) && u.state !== 'spawn' && u.state !== 'intro').map(u => ({ u, d: Math.hypot(u.s - P.s, u.x - P.x) - (u.boss ? u.r : 0) })).filter(o => o.d < range).sort((a, b) => a.d - b.d).slice(0, n);
// foes within range in front of Gandalf (cos: how wide)
const khAhead = (range, cos = .3) => khFoes(range, 99).filter(o => { const ds = o.u.s - P.s, dx = o.u.x - P.x, d = Math.hypot(ds, dx) || 1; return (ds * Math.cos(P.heading) + dx * Math.sin(P.heading)) / d > cos; });
const khFace = u => { if (u) P.heading = Math.atan2(u.x - P.x, u.s - P.s); };
const khUp = u => tw(u.s, u.x, u.y + (u.boss ? u.tall * .55 : 1.1));
// a power that lasts: up(f, dt) each frame until it says it's done (or t passes)
const khLast = (t, up) => khFx(null, (f, dt) => up(f, dt) !== false && f.t < t);
// knock a foe away from (or towards) Gandalf
function khShove(u, sp, up, dmg) {
  if (!ukLive(u)) return; if (u.boss) { khHit(u, dmg, true); return; }
  const ds = u.s - P.s, dx = u.x - P.x, d = Math.hypot(ds, dx) || 1; khHit(u, dmg, false);
  if (ukLive(u)) Object.assign(u, { state: 'launch', t: 0, vs: ds / d * sp, vx: dx / d * sp, vy: up });
}
const khRing = (col, n = 40, r = .9) => { const p = tw(P.s, P.x, P.y + .2); for (let k = 0; k < n; k++) { const a = rand(0, TAU); fx.spawn(p.x + Math.cos(a) * r, p.y + rand(0, .4), p.z + Math.sin(a) * r, 0, rand(1.5, 3), 0, rand(.5, .9), .35, .05, [1, 1, 1], col, 0, 1); } };
const KH_POWERS = [
  // --- Kingdom Hearts II: Sora's magic
  { id: 'fire', game: 'KH', name: 'FIRE', mp: 12, anim: 'fire', desc: 'A fireball that seeks its foe', cast(w) { const n = khFoes(16, w ? 3 : 1); khFace(n[0] && n[0].u); if (n.length) n.forEach(o => khFireball(o.u)); else khFireball(null); S.whoosh(); } },
  { id: 'blizzard', game: 'KH', name: 'BLIZZARD', mp: 12, anim: 'fire', desc: 'Shards of ice that freeze', cast(w) { const n = khFoes(15, w ? 4 : 2); khFace(n[0] && n[0].u); S.whoosh();
      n.forEach((o, k) => { const u = o.u, sp = glowSprite(0xbfe8ff, 1, 1); sp.material.map = vfxTex('crystal'); sp.position.copy(khHand()); khFx(sp, (f, dt) => { const t = khUp(u); sp.position.lerp(t, Math.min(1, dt * 9)); sp.material.rotation += .25; vfxIceTrail(sp.position); if (sp.position.distanceTo(t) < .6 || f.t > 1.2) { vfxIceBurst(t); if (ukLive(u)) { khHit(u, 7, false); if (ukLive(u) && !u.boss) Object.assign(u, { state: 'dizzy', t: 0, dizzy: 1.6 }); } return false; } return true; }); }); } },
  { id: 'thunder', game: 'KH', name: 'THUNDER', mp: 25, anim: 'thunder', desc: 'Bolts on up to three foes', cast(w) { const n = khFoes(13, w ? 5 : 3); khFace(n[0] && n[0].u); S.zap();
      n.forEach((o, k) => { const u = o.u; for (let q = 0; q < 2; q++) khArc(khHand, () => khUp(u), .6); KH.bolts.push({ t: .12 + k * .06, u }); });
      if (!n.length) for (let k = 0; k < 3; k++) { const a = P.heading + rand(-.6, .6), r = rand(4, 8), s = P.s + Math.cos(a) * r, x = P.x + Math.sin(a) * r, p = tw(s, x, landAt(s, x) + .2); khArc(khHand, () => p, .45); KH.bolts.push({ t: .12, p }); } } },
  { id: 'cure', game: 'KH', name: 'CURE', mp: 50, anim: 'cure', desc: 'Heals a lot', cast(w) { KH.hp = Math.min(KH.max, KH.hp + (w ? 70 : 45)); S.apple(); khCureFx(); } },
  { id: 'magnet', game: 'KH', name: 'MAGNET', mp: 20, anim: 'thunder', desc: 'Draws foes in and holds them up', cast(w) {
      const c = tw(P.s + Math.cos(P.heading) * 4.5, P.x + Math.sin(P.heading) * 4.5, P.y + 2.4), cs = P.s + Math.cos(P.heading) * 4.5, cx = P.x + Math.sin(P.heading) * 4.5, orb = glowSprite(0xc8a0ff, 3, .9); orb.position.copy(c); S.zap(); let tick = 0;
      khFx(orb, (f, dt) => { orb.scale.setScalar(3 + Math.sin(f.t * 12) * .4); tick -= dt; for (const u of URUKS) { if (!ukLive(u) || u.boss || u.state === 'spawn') continue; const ds = cs - u.s, dx = cx - u.x, d = Math.hypot(ds, dx); if (d > 7) continue; u.s += ds * Math.min(1, dt * 3); u.x += dx * Math.min(1, dt * 3); u.y = damp(u.y, c.y - 1, 4, dt); u.state = 'flinch'; u.t = 0; if (tick <= 0) khHit(u, 2, false); } if (tick <= 0) tick = .35; if (Math.random() < .5) fx.spawn(c.x + rand(-2, 2), c.y + rand(-1, 1), c.z + rand(-2, 2), 0, 0, 0, .4, .3, .05, [1, 1, 1], [.7, .5, 1]); return f.t < (w ? 3 : 2.2); }); } },
  { id: 'reflect', game: 'KH', name: 'REFLECT', mp: 15, anim: 'cure', desc: 'A barrier that throws blows back', cast(w) { KH.reflectT = w ? 1.6 : 1.1; const b = glowSprite(0xffffff, 3.4, .5); hob.root.add(b); b.position.y = 1; khFx(b, f => { b.material.opacity = .5 * (1 - f.t / KH.reflectT); return KH.reflectT > 0; }); S.clash(); } },
  // --- Jedi Outcast: the Force
  { id: 'push', game: 'JO', name: 'FORCE PUSH', mp: 10, anim: 'fire', desc: 'Throws back all in front', cast(w) { S.forcePush(); khAhead(w ? 11 : 9, .2).forEach(o => khShove(o.u, w ? 15 : 12, 7, 5)); const p = khHand(); for (let k = 0; k < 24; k++) { const a = P.heading + rand(-.6, .6); fx.spawn(p.x, p.y, p.z, Math.sin(-a) * 0 + rand(-1, 1), rand(-.5, .5), rand(-1, 1), .4, .5, 1.5, [.7, .8, 1], [.3, .4, .8]); } } },
  { id: 'pull', game: 'JO', name: 'FORCE PULL', mp: 10, anim: 'fire', desc: 'Drags foes to you, off their feet', cast(w) { S.forcePush(); khAhead(14, .2).forEach(o => { const u = o.u; if (u.boss) return; const ds = P.s - u.s, dx = P.x - u.x, d = Math.hypot(ds, dx) || 1; khHit(u, 3, false); if (ukLive(u)) Object.assign(u, { state: 'launch', t: 0, vs: ds / d * Math.min(14, d * 2), vx: dx / d * Math.min(14, d * 2), vy: 4 }); }); } },
  { id: 'grip', game: 'JO', name: 'FORCE GRIP', mp: 15, anim: 'thunder', desc: 'Lifts a foe and chokes it', cast(w) { const o = khAhead(11, .3)[0]; if (!o) return; const u = o.u, y0 = u.y; let tick = 0; S.grip && S.grip(); khFace(u);
      khLast(w ? 2.6 : 2, (f, dt) => { if (!ukLive(u)) return false; tick -= dt; if (!u.boss) { u.y = y0 + Math.min(2, f.t * 3); u.state = 'flinch'; u.t = 0; } if (tick <= 0) { tick = .4; khHit(u, w ? 6 : 4, false); } if (f.t > (w ? 2.5 : 1.9) && !u.boss && ukLive(u)) Object.assign(u, { state: 'launch', t: 0, vs: 0, vx: 0, vy: -6 }); }); } },
  { id: 'trick', game: 'JO', name: 'MIND TRICK', mp: 15, anim: 'cure', desc: 'Leaves foes near you dazed', cast(w) { for (const o of khFoes(w ? 12 : 9, 99)) if (!o.u.boss) Object.assign(o.u, { state: 'dizzy', t: 0, dizzy: w ? 5 : 3.5 }); khRing([.6, .7, 1], 30, 2); } },
  { id: 'speed', game: 'JO', name: 'FORCE SPEED', mp: 15, anim: 'cure', desc: 'The world slows round you', cast(w) { KH.slowT = Math.max(KH.slowT || 0, w ? 6 : 4); S.whoosh(); khRing([.8, .9, 1], 30, 1.4); } },
  { id: 'throw', game: 'JO', name: 'SABER THROW', mp: 12, anim: 'fire', desc: 'The blade flies out and back', cast(w) { const sp = glowSprite(0x9ad8ff, 1.6, 1), hit = new Set(), a = P.heading, R = w ? 13 : 10; sp.position.copy(khHand()); S.saberSwing();
      khFx(sp, f => { const k = f.t / .9, r = Math.sin(Math.min(1, k) * Math.PI) * R, s = P.s + Math.cos(a) * r, x = P.x + Math.sin(a) * r; tw(s, x, P.y + 1.2, sp.position); sp.material.rotation += .6; for (const o of khFoes(30, 99)) { if (hit.has(o.u) || Math.hypot(o.u.s - s, o.u.x - x) > 1.6 + (o.u.boss ? o.u.r : 0)) continue; hit.add(o.u); khHit(o.u, w ? 12 : 9, true); } if (k > .5 && hit.size) hit.clear(); return k < 1; }); } },
  // --- Fable: the Will
  { id: 'fireball', game: 'Fable', name: 'FIREBALL', mp: 15, anim: 'fire', desc: 'A ball of fire that bursts', cast(w) { const o = khFoes(18, 1)[0]; khFace(o && o.u); const u = o && o.u, sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: FX_TEX.exfireballc || TX.glow, color: FX_TEX.exfireballc ? 0xffffff : 0xff7020, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); sp.scale.setScalar(2); sp.position.copy(khHand()); const fw = tw(P.s + Math.cos(P.heading) * 14, P.x + Math.sin(P.heading) * 14, P.y + 1.2); S.whoosh();
      khFx(sp, (f, dt) => { const t = u && ukLive(u) ? khUp(u) : fw; sp.position.add(t.clone().sub(sp.position).normalize().multiplyScalar(20 * dt)); vfxFireTrail(sp.position); if (sp.position.distanceTo(t) < 1 || f.t > 1.4) { vfxFireBurst(sp.position.clone(), 1.3); S.smash(); for (const q of URUKS) if (ukLive(q) && q.state !== 'spawn' && sp.position.distanceTo(khUp(q)) < 3.5 + (q.boss ? q.r : 0)) khHit(q, w ? 18 : 14, true); return false; } return true; }); } },
  { id: 'enflame', game: 'Fable', name: 'ENFLAME', mp: 25, anim: 'cure', desc: 'A ring of fire bursts round you', cast(w) { S.smash(); const R = w ? 6 : 5; for (let k = 0; k < 50; k++) { const a = k / 50 * TAU; bfire(tw(P.s + Math.cos(a) * R * .7, P.x + Math.sin(a) * R * .7, P.y + .3), 1.6, 1.4); } for (const o of khFoes(R, 99)) khHit(o.u, w ? 16 : 12, true); cam.shake = .3; } },
  { id: 'fpush', game: 'Fable', name: 'FORCE PUSH', mp: 12, anim: 'fire', desc: 'A blast that throws back all round you', cast(w) { S.forcePush(); khFoes(w ? 8 : 6.5, 99).forEach(o => khShove(o.u, 13, 8, 5)); khRing([.9, .9, 1], 40, 2); } },
  { id: 'slow', game: 'Fable', name: 'SLOW TIME', mp: 20, anim: 'cure', desc: 'Time crawls for everyone but you', cast(w) { KH.slowT = Math.max(KH.slowT || 0, w ? 9 : 7); khRing([.7, .6, 1], 40, 2); } },
  { id: 'turncoat', game: 'Fable', name: 'TURNCOAT', mp: 20, anim: 'cure', desc: 'A foe fights for you', cast(w) { const o = khAhead(12, .2).find(o => !o.u.boss) || khFoes(12, 9).find(o => !o.u.boss); if (!o) return; const u = o.u; u.charmT = w ? 12 : 8; let tick = 0; S.zap();
      khLast(u.charmT, (f, dt) => { if (!ukLive(u)) return false; u.charmT -= dt; tick -= dt; fx.spawn(...khUp(u).toArray(), 0, 1, 0, .4, .25, .05, [.8, 1, .8], [.2, .9, .3]); const e = URUKS.filter(q => q !== u && ukLive(q) && !q.boss && q.state !== 'spawn').sort((a, b) => Math.hypot(a.s - u.s, a.x - u.x) - Math.hypot(b.s - u.s, b.x - u.x))[0]; if (!e) return;
        const ds = e.s - u.s, dx = e.x - u.x, d = Math.hypot(ds, dx) || 1; if (d > 1.6) ukMove(u, ds / d * 6 * dt, dx / d * 6 * dt); else if (tick <= 0) { tick = .7; u.h = Math.atan2(dx, ds); khHit(e, 8, false); } }); } },
  { id: 'drain', game: 'Fable', name: 'DRAIN LIFE', mp: 15, anim: 'thunder', desc: 'Steals life from a foe', cast(w) { const o = khFoes(10, 1)[0]; if (!o) return; const u = o.u; let tick = 0;
      khLast(1.5, (f, dt) => { if (!ukLive(u)) return false; tick -= dt; if (tick <= 0) { tick = .15; khArc(() => khUp(u), khHand, .16); khHit(u, 2, false); KH.hp = Math.min(KH.max, KH.hp + 2.5); } }); } },
  // (The Lost Chapters' two ultimate spells)
  { id: 'divine', game: 'Fable', name: 'DIVINE FURY', mp: 45, anim: 'thunder', desc: 'Pillars of holy light strike every foe near', cast(w) { flashV = Math.max(flashV, .5); S.zap(); cam.shake = .5;
      khFoes(w ? 18 : 15, w ? 10 : 7).forEach((o, k) => { const u = o.u, s = u.s, x = u.x, y = u.y, pil = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 30, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff6d0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
        tw(s, x, y + 15, pil.position); khFx(pil, f => { const t = f.t - k * .12; pil.material.opacity = t < 0 ? 0 : Math.max(0, .85 * (1 - t / .7)); pil.scale.set(1 + t, 1, 1 + t); if (t >= 0 && !f.hit) { f.hit = true; sparks(tw(s, x, y + 1), 30, 8, [1, 1, .9], [1, .9, .5]); if (ukLive(u)) khHit(u, w ? 26 : 20, true); } return t < .8; }); }); } },
  { id: 'wrath', game: 'Fable', name: 'INFERNAL WRATH', mp: 45, anim: 'cure', desc: 'Hell bursts up round you', cast(w) { const R = w ? 9 : 7.5, p = tw(P.s, P.x, P.y + .3); S.smash(); S.roar && S.roar(); cam.shake = .8; flashV = Math.max(flashV, .3); bblast(p, R * 1.6);
      for (let k = 0; k < 70; k++) { const a = rand(0, TAU), r = rand(1, R); bfire(tw(P.s + Math.cos(a) * r, P.x + Math.sin(a) * r, P.y + .2), 1.8, 2); } puff(p, 20, 3, [.15, .05, .05]);
      khFoes(R, 99).forEach(o => khShove(o.u, 12, 9, w ? 30 : 24)); } },
];
const POWER = Object.fromEntries(KH_POWERS.map(p => [p.id, p]));
// Cure, the Kingdom Hearts way: a burst of green light, leaves of it whirling up round him
function khCureFx() { vfxCure(tw(P.s, P.x, P.y));
  const p = tw(P.s, P.x, P.y + .2), g = glowSprite(0x4aff6a, 1, .9); g.position.set(0, 1, 0); hob.root.add(g);
  khFx(g, f => { g.scale.setScalar(1.5 + f.t * 7); g.material.opacity = .9 * (1 - f.t / .7); return f.t < .7; });
  for (let k = 0; k < 90; k++) { const a = rand(0, TAU), r = rand(.4, 1.3), up = rand(1.5, 4.5); fx.spawn(p.x + Math.cos(a) * r, p.y + rand(0, .6), p.z + Math.sin(a) * r, -Math.sin(a) * 1.5, up, Math.cos(a) * 1.5, rand(.6, 1.1), rand(.25, .5), .05, [.75, 1, .7], [.1, .9, .25], -.4, .5); }
  flashV = Math.max(flashV, .15);
}
// the techniques: switched on in the menu, they work for as long as there's MP for them. Battle Charge and Force Jump are
// moves you make (double-tap W, double-tap L in the air), paying each time; the rest drain MP a little every second
const KH_TECHS = [
  { id: 'combo', game: 'KH', name: 'COMBO PLUS', mps: 1, desc: 'One more blow in the ground combo' },
  { id: 'second', game: 'KH', name: 'SECOND CHANCE', mps: 1, desc: 'A blow that would finish you leaves 1 HP' },
  { id: 'charge', game: 'Fable', name: 'BATTLE CHARGE', mp: 12, how: 'Double-tap W', desc: 'Charge forward through foes' },
  { id: 'fjump', game: 'JO', name: 'FORCE JUMP', mp: 6, how: 'Double-tap L', desc: 'A great second leap in the air' },
  { id: 'rush', game: 'Fable', name: 'ASSASSIN RUSH', mp: 6, how: 'Attack a far foe', desc: 'Darts to a far foe as you attack' },
  { id: 'multi', game: 'Fable', name: 'MULTI-STRIKE', mps: 1.5, desc: 'Every blow strikes twice' },
  { id: 'berserk', game: 'Fable', name: 'BERSERK', mps: 2, desc: 'Harder blows' },
  { id: 'sight', game: 'JO', name: 'FORCE SIGHT', mps: 1, desc: 'Sees their weak points: more harm' },
  { id: 'shield', game: 'Fable', name: 'PHYSICAL SHIELD', mps: 2, desc: 'Soaks up blows, building back up' },
  { id: 'ghost', game: 'Fable', name: 'GHOST SWORD', mps: 2, desc: 'A blade of light circles you' },
];
const TECH = Object.fromEntries(KH_TECHS.map(p => [p.id, p]));
const KH_POWER_SET = (() => { const d = { f: 'thunder', h: 'fire', slots: ['thunder', 'fire', 'blizzard', 'cure', 'push'], tech: ['charge', 'fjump'] };
  try { const v = JSON.parse(localStorage.getItem('valinorPowers')); if (v && POWER[v.f] && POWER[v.h] && v.slots.length === 5 && v.slots.every(i => POWER[i])) return { ...v, tech: (v.tech || d.tech).filter(i => TECH[i]) }; } catch (e) { } return d; })();
const khSavePowers = () => { try { localStorage.setItem('valinorPowers', JSON.stringify(KH_POWER_SET)); } catch (e) { } };
const khTechOn = id => KH_POWER_SET.tech.includes(id);
// pay for a technique move, if it's on and there's MP for it
function khTechPay(id) { const t = TECH[id]; if (!khTechOn(id)) return false; const c = Math.round(t.mp * (KH.form > 0 ? .6 : 1)); if (KH.mp < c) { S.click(); return false; } KH.mp -= c; return true; }
function khBattleCharge() {
  if (KH.atk || KH.rollT > 0 || KH.reacting || !P.ground || !khTechPay('charge')) return;
  const hit = new Set(), w = KH.form > 0; KH.invT = Math.max(KH.invT, .5); S.whoosh(); skinClip(hob, khc(KH_SORA.ground[3], 'attack_b'), .5);
  khLast(.45, () => { P.vs = Math.cos(P.heading) * 20; P.vx = Math.sin(P.heading) * 20; dustAt(P.s, P.x, P.y, 1); vfx({ tex: 'flare', p: atP(1), life: .3, s0: 1.2, s1: .2, c0: 0xfff0c0, c1: 0xff8020, a: .7 }); if (Math.random() < .5) vfx({ tex: 'streak', p: atP(rand(.4, 1.6)), life: .2, s0: 1, s1: .2, sx: .12, rot: P.heading, c0: 0xffffff, c1: 0xffa040 }); for (const o of khFoes(1.8, 99)) if (!hit.has(o.u)) { hit.add(o.u); khShove(o.u, 10, 6, w ? 12 : 9); } });
}
function khForceJump() { if (P.ground || !khTechPay('fjump')) return; P.vy = KH.form > 0 ? 18 : 15; KH.hover = 0; puff(tw(P.s, P.x, P.y), 6, 1, [.8, .85, 1]); S.whoosh(); }
// the techniques that last: each frame they're on and paid for
function khTechs(dt) {
  const on = id => khTechOn(id) && KH.mp > .5, pay = id => { KH.mp = Math.max(0, KH.mp - TECH[id].mps * (KH.form > 0 ? .6 : 1) * dt); };
  KH.comboPlus = on('combo') ? (pay('combo'), 1) : 0; KH.second = on('second') ? (pay('second'), 1) : 0;
  KH.multiT = on('multi') ? (pay('multi'), 1) : 0; KH.berserkT = on('berserk') ? (pay('berserk'), 1) : 0; KH.sightT = on('sight') ? (pay('sight'), 1) : 0;
  if (on('shield')) { pay('shield'); KH.shield = Math.min(40, (KH.shield || 0) + dt * 6); if (!KH.shieldFx) { const b = glowSprite(0x90c0ff, 3, .3); hob.root.add(b); b.position.y = 1; KH.shieldFx = b; } KH.shieldFx.material.opacity = .08 + .25 * KH.shield / 40; }
  else { KH.shield = 0; if (KH.shieldFx) KH.shieldFx.material.opacity = 0; }
  if (on('ghost')) {
    pay('ghost'); if (!KH.ghost) { KH.ghost = glowSprite(0xa0e0ff, 1.8, 1); scene.add(KH.ghost); KH.ghostCd = new Map(); }
    KH.ghost.visible = true; const a = T * 6, s = P.s + Math.cos(a) * 2.2, x = P.x + Math.sin(a) * 2.2; tw(s, x, P.y + 1.1, KH.ghost.position); if (Math.random() < .7) vfx({ tex: 'flare', p: KH.ghost.position, life: .25, s0: .8, s1: .1, c0: 0xffffff, c1: 0x60c0ff });
    for (const o of khFoes(4, 99)) { if (Math.hypot(o.u.s - s, o.u.x - x) > 1.3 + (o.u.boss ? o.u.r : 0) || (KH.ghostCd.get(o.u) || 0) > T) continue; KH.ghostCd.set(o.u, T + .5); khHit(o.u, 5, false); }
  } else if (KH.ghost) KH.ghost.visible = false;
}const khCost = p => Math.round(p.mp * (KH.form > 0 ? .6 : 1));
function khMagic() { khCast(KH.spell || KH_POWER_SET.f); }   // (the quick cast: the last spell again)
// each power's own look, played as it's cast (Fire, Blizzard, Thunder and Cure have theirs in their own code): see vfx
const atP = (dy = 1) => tw(P.s, P.x, P.y + dy), fwdP = (d, dy = 1.2) => tw(P.s + Math.cos(P.heading) * d, P.x + Math.sin(P.heading) * d, P.y + dy);
const toward = (a, b, t) => b.clone().sub(a).multiplyScalar(1 / t);
const POWER_FX = {
  magnet(w) {   // a purple well in the air, everything spiralling into it
    const c = fwdP(4.5, 2.4); vfx({ tex: 'ring', p: c, life: .5, s0: 6, s1: .5, c0: 0xe0b0ff, c1: 0x6020c0, ease: 1 }); vfx({ tex: 'flare', p: c, life: .4, s0: 1, s1: 3.5, c0: 0xffffff, c1: 0xa060ff });
    khLast(w ? 3 : 2.2, () => { for (let i = 0; i < 3; i++) { const a = rand(0, TAU), r = rand(2, 4.5), p = c.clone().add(new V3(Math.cos(a) * r, rand(-1.2, 1.2), Math.sin(a) * r)), v = toward(p, c, .5).add(new V3(-Math.sin(a) * 3, 0, Math.cos(a) * 3)); vfx({ tex: Math.random() < .3 ? 'star' : 'flare', p, v, life: .5, s0: .45, s1: .08, c0: 0xf0d0ff, c1: 0x8040ff, rot: rand(0, TAU) }); }
      if (Math.random() < .2) vfx({ tex: 'star', p: c, life: .3, s0: 1.5, s1: 2.5, c0: 0xffffff, c1: 0xa060ff, rot: rand(0, TAU), spin: 4 }); });
  },
  reflect() {   // a bright shell round him, glinting while it lasts
    const p = atP(); vfx({ tex: 'flare', p, life: .3, s0: 1, s1: 4, c0: 0xffffff, c1: 0x9ad8ff, ease: 1 }); for (let k = 0; k < 3; k++) vfx({ tex: 'ring', p, life: .3 + k * .1, s0: .5, s1: 3.6, c0: 0xffffff, c1: 0x6ab8ff, ease: 1 });
    khLast(KH.reflectT, () => { if (Math.random() < .7) { const d = vRand(1); d.y = rand(-.6, 1); d.normalize(); vfx({ tex: 'star', p: atP().add(d.clone().multiplyScalar(1.6)), v: d.multiplyScalar(.5), life: .3, s0: .35, s1: .05, c0: 0xffffff, c1: 0x9ad8ff, rot: rand(0, TAU) }); } });
  },
  push() {   // a wave of force thrown out ahead
    const p = khHand(), f = fwdP(1).sub(atP()).setY(0).normalize(); vfx({ tex: 'flare', p, life: .2, s0: .6, s1: 2.6, c0: 0xffffff, c1: 0x8aa8ff, ease: 1 });
    for (let k = 0; k < 3; k++) vfx({ tex: 'ring', p: p.clone().addScaledVector(f, k * 1.2), v: f.clone().multiplyScalar(12), life: .35, s0: .6 + k * .4, s1: 3, c0: 0xdfe8ff, c1: 0x5a70ff, a: .8, ease: 1 });
    for (let i = 0; i < 18; i++) vfx({ tex: 'flare', p, v: f.clone().multiplyScalar(rand(10, 16)).add(vRand(3)), life: rand(.3, .5), s0: .5, s1: .1, c0: 0xdfe8ff, c1: 0x4a60e0, drag: 2 });
  },
  pull() {   // force streaming back from each foe to his hand
    const h = khHand(); vfx({ tex: 'flare', p: h, life: .4, s0: 2, s1: .4, c0: 0xffffff, c1: 0x8aa8ff });
    for (const o of khAhead(14, .2)) { const q = khUp(o.u); for (let i = 0; i < 10; i++) vfx({ tex: 'flare', p: q.clone().add(vRand(.5)), v: toward(q, h, .4), life: .4, s0: .4, s1: .1, c0: 0xdfe8ff, c1: 0x4a60e0 }); }
  },
  grip(w) {   // a choking hold of dark light round the foe held up
    const o = khAhead(11, .3)[0]; if (!o) return; const u = o.u;
    khLast(w ? 2.6 : 2, () => { if (!ukLive(u)) return false; const q = khUp(u); if (Math.random() < .6) vfx({ tex: 'flare', p: q.clone().add(vRand(.5)), v: vRand(.6), life: .35, s0: .5, s1: .1, c0: 0xd0c0ff, c1: 0x4020a0 });
      if (Math.random() < .35) vfx({ tex: 'flare', p: khHand(), v: toward(khHand(), q, .25), life: .25, s0: .25, s1: .1, c0: 0xffffff, c1: 0x6040ff }); if (Math.random() < .15) vfx({ tex: 'star', p: q, life: .25, s0: .8, s1: 1.4, c0: 0xffffff, c1: 0x8060ff, rot: rand(0, TAU) }); });
  },
  trick(w) {   // stars circling each dazed head
    vfx({ tex: 'ring', p: atP(.3), life: .5, s0: .5, s1: (w ? 12 : 9) * .8, c0: 0xc0d0ff, c1: 0x4a60c0, a: .7, ease: 1 });
    for (const o of khFoes(w ? 12 : 9, 99)) { if (o.u.boss) continue; const q = khUp(o.u).add(new V3(0, .8, 0)); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; vfx({ tex: 'star', p: q.clone().add(new V3(Math.cos(a) * .6, 0, Math.sin(a) * .6)), v: new V3(-Math.sin(a) * 2, .3, Math.cos(a) * 2), life: 1, s0: .35, s1: .1, c0: 0xffffd0, c1: 0x8aa8ff, rot: rand(0, TAU), spin: 6 }); } }
  },
  speed() { POWER_FX.timeRing(0x9ae0ff, 0x2a80c0); for (let i = 0; i < 16; i++) vfx({ tex: 'streak', p: atP(rand(0, 1.6)).add(new V3(rand(-.8, .8), 0, rand(-.8, .8))), v: new V3(0, rand(4, 7), 0), life: .4, s0: 1, s1: .2, sx: .12, c0: 0xffffff, c1: 0x6ab8ff }); },
  slow() { POWER_FX.timeRing(0xd0b0ff, 0x5020a0); for (let i = 0; i < 20; i++) { const a = rand(0, TAU), r = rand(1, 6); vfx({ tex: 'star', p: atP(rand(.2, 2.5)).add(new V3(Math.cos(a) * r, 0, Math.sin(a) * r)), v: new V3(0, .3, 0), life: rand(1, 1.6), s0: .3, s1: .1, c0: 0xffffff, c1: 0x8060ff, rot: rand(0, TAU), spin: .5 }); } },
  timeRing(c0, c1) { const p = atP(.2); vfx({ tex: 'flare', p: atP(), life: .4, s0: 1, s1: 4, c0: 0xffffff, c1, ease: 1 }); for (let k = 0; k < 3; k++) vfx({ tex: 'ring', p, life: .5 + k * .15, s0: 1, s1: 7 + k * 2, c0, c1, a: .7, ease: 1 }); },
  throw(w) {   // the blade's path, a bright streak behind it out and back
    const a = P.heading, R = w ? 13 : 10;
    khLast(.9, f => { const r = Math.sin(Math.min(1, f.t / .9) * Math.PI) * R, p = tw(P.s + Math.cos(a) * r, P.x + Math.sin(a) * r, P.y + 1.2); vfx({ tex: 'flare', p, life: .25, s0: 1.1, s1: .2, c0: 0xffffff, c1: 0x4a9aff }); if (Math.random() < .4) vfx({ tex: 'star', p, life: .2, s0: .6, s1: .1, c0: 0xffffff, c1: 0x9ad8ff, rot: rand(0, TAU) }); });
  },
  enflame(w) {   // a ring of fire bursting up round him
    const R = (w ? 6 : 5) * .7; vfxFireBurst(atP(.6), .7); vfx({ tex: 'ring', p: atP(.2), life: .5, s0: 1, s1: R * 2.4, c0: 0xffd080, c1: 0xff2000, ease: 1 });
    for (let i = 0; i < 32; i++) { const a = i / 32 * TAU; vfx({ tex: 'flare', p: tw(P.s + Math.cos(a) * R, P.x + Math.sin(a) * R, P.y + .3), v: new V3(0, rand(3, 6), 0), life: rand(.4, .7), s0: .9, s1: .2, c0: 0xffe0a0, c1: 0xff2000 }); }
  },
  fpush(w) {   // a blast of force out all round him
    const p = atP(.8); vfx({ tex: 'flare', p, life: .25, s0: 1, s1: 4, c0: 0xffffff, c1: 0xc0c8ff, ease: 1 }); for (let k = 0; k < 2; k++) vfx({ tex: 'ring', p: atP(.3 + k * .8), life: .35 + k * .1, s0: 1, s1: (w ? 8 : 6.5) * 2, c0: 0xffffff, c1: 0x8090ff, a: .8, ease: 1 });
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; vfx({ tex: 'flare', p, v: tw(P.s + Math.cos(a), P.x + Math.sin(a), P.y + .8).sub(p).multiplyScalar(14), life: .35, s0: .5, s1: .1, c0: 0xffffff, c1: 0x6070ff, drag: 2 }); }
  },
  turncoat() {   // green light taking hold of the foe that turns
    const u = URUKS.find(q => q.charmT > 0 && ukLive(q)); if (!u) return; vfx({ tex: 'ring', p: khUp(u), life: .5, s0: .5, s1: 3, c0: 0xc0ffc0, c1: 0x20a040, ease: 1 }); vfx({ tex: 'flare', p: khUp(u), life: .4, s0: 1, s1: 3, c0: 0xffffff, c1: 0x40d060 });
    khLast(u.charmT, () => { if (!ukLive(u) || !(u.charmT > 0)) return false; if (Math.random() < .25) vfx({ tex: 'star', p: khUp(u).add(new V3(rand(-.5, .5), 1, rand(-.5, .5))), v: new V3(0, .8, 0), life: .5, s0: .3, s1: .05, c0: 0xe0ffd0, c1: 0x30c050, rot: rand(0, TAU) }); });
  },
  drain() {   // life drawn out of the foe in red, into his hand
    const o = khFoes(10, 1)[0]; if (!o) return; const u = o.u;
    khLast(1.5, () => { if (!ukLive(u)) return false; const q = khUp(u), h = khHand(); for (let i = 0; i < 2; i++) vfx({ tex: 'flare', p: q.clone().add(vRand(.4)), v: toward(q, h, .35), life: .35, s0: .45, s1: .15, c0: 0xff8080, c1: 0x900010 }); if (Math.random() < .2) vfx({ tex: 'flare', p: atP(), life: .3, s0: .5, s1: 2, c0: 0xffd0d0, c1: 0x40c060, a: .6 }); });
  },
  divine(w) {   // a pillar of gold light on each foe, one after another
    khFoes(w ? 18 : 15, w ? 10 : 7).forEach((o, k) => { const u = o.u; khFx(null, f => { if (f.t < k * .12) return true; const q = tw(u.s, u.x, u.y + .2);
      vfx({ tex: 'streak', p: q.clone().setY(q.y + 6), life: .5, s0: 13, s1: 11, sx: .2, c0: 0xffffff, c1: 0xffc040, a: .9 }); vfx({ tex: 'flare', p: q.clone().setY(q.y + 1), life: .4, s0: 1, s1: 4, c0: 0xffffff, c1: 0xffd060, ease: 1 });
      vfx({ tex: 'ring', p: q, life: .45, s0: .5, s1: 4, c0: 0xfff0c0, c1: 0xffa020, ease: 1 }); for (let i = 0; i < 10; i++) vfx({ tex: 'star', p: q.clone().setY(q.y + rand(.5, 3)), v: vRand(3, .5), life: .6, s0: .4, s1: .05, c0: 0xffffff, c1: 0xffc040, rot: rand(0, TAU) }); return false; }); });
  },
  wrath(w) {   // hell bursting up all round him
    vfxFireBurst(atP(.6), 1.6); vfx({ tex: 'ring', p: atP(.2), life: .6, s0: 1, s1: (w ? 9 : 7.5) * 2.2, c0: 0xffc060, c1: 0x800000, ease: 1 });
    for (let i = 0; i < 40; i++) { const a = rand(0, TAU), r = rand(1, w ? 9 : 7.5); vfx({ tex: 'flare', p: tw(P.s + Math.cos(a) * r, P.x + Math.sin(a) * r, P.y + .2), v: new V3(0, rand(4, 9), 0), life: rand(.5, .9), s0: rand(.8, 1.5), s1: .2, c0: 0xffe0a0, c1: 0xa01000 }); }
  },
};
function khCast(id) {
  if (LV && LV.wrath && ancOn() && !ancGround()) return ancCast(id);   // (flying free: a bolt at the weak point you're locked on)
  if (LV && LV.wrath && !ancGround()) { if (KH.mp < 20 && !cheats.ammo) { S.click(); return false; } if (!cheats.ammo) KH.mp -= 20; WR.shotCD = 0; wrathShoot(true); return true; }   // (on Vingilot: any magic is the Silmaril's great beam)
  const p = POWER[id]; if (!p || KH.magicCD > 0 || KH.atk) return false;
  const cost = khCost(p); if (KH.mp < cost) { S.click(); return false; }
  KH.mp -= cost; KH.magicCD = .6; P.fireAnim = .5; KH.spell = id; khFlash('M');
  if (p.anim) skinClip(hob, khc(KH_SORA[p.anim], 'attack_c'), .9);
  if (LV.khl && p.anim !== 'cure') { const n = id === 'thunder' ? 3 : id === 'divine' || id === 'wrath' ? 6 : 1, am = cheats.ammo; cheats.ammo = true; for (let k = 0; k < n; k++) setTimeout(() => { if (state === 'play') { P.fireCD = 0; fireRocket(); } }, k * 140); cheats.ammo = am; S.zap(); return true; }   // (the old levels: homing bolts at their enemies)
  p.cast(KH.form > 0); if (POWER_FX[id]) POWER_FX[id](KH.form > 0); return true;
}
function khItem(id) {
  if (!(KH.items[id] > 0)) { S.click(); return false; }
  KH.items[id]--; S.apple(); khFlash('I');
  if (id === 'potion') KH.hp = Math.min(KH.max, KH.hp + 40); else KH.mp = Math.min(KH.maxMp, KH.mp + 60);
  const p = tw(P.s, P.x, P.y + 1); sparks(p, 16, 3, id === 'potion' ? [.7, 1, .7] : [.7, .85, 1], [.2, .8, .3]);
  return true;
}
// the powers menu (Tab): two pages, MAGIC and TECHNIQUES (Q and E turn between them), each in three columns, one for each
// game (A and D move between them, W and S up and down). On MAGIC, F or H puts the chosen spell on that shortcut and 1 to 5
// in that place in the MAGIC list; on TECHNIQUES, K (or Space or Enter) switches the chosen one on or off
const KH_PMENU = { open: false, page: 'magic', col: 0, row: 0 }, KH_GAMES = [['KH', 'KINGDOM HEARTS II'], ['JO', 'JEDI OUTCAST'], ['Fable', 'FABLE']];
const khPage = () => KH_PMENU.page === 'magic' ? KH_POWERS : KH_TECHS;
const khCol = c => khPage().filter(p => p.game === KH_GAMES[c][0]);
const KH_KEYS = [['MOVING', [['W A S D', 'Move'], ['W W', 'Battle Charge (a technique)'], ['L', 'Jump'], ['L L', 'Force Jump, in the air (a technique)'], ['J', 'Dodge roll'], ['Left Shift', 'Turn the camera left'], ['/', 'Turn the camera right']]],
  ['FLYING (ANCALAGON)', [['W A S D', 'Fly'], ['L', 'Fly up'], ['C', 'Fly down'], ['J', 'Air dash'], ['G', 'Lock on to him, or let go']]],
  ['FIGHTING', [['K', 'Attack, or use what the menu is on'], ['Space', 'Guard'], ['I', 'Reaction command (the green prompt)'], ['F', 'First shortcut power'], ['H', 'Second shortcut power'], ['U', 'The bow: take aim (W A S D the sight, K looses), U again to put it away'], ['K', 'Loose an arrow, where you have a bow']]],
  ['MENUS', [['Q / E', 'Up and down the command menu'], ['L', 'Back out of a list'], ['Tab', 'This menu'], ['Esc', 'Pause'], ['M', 'Sound on or off (music and effects)']]]];
function khKeysHtml() { return `<div class="cols">${KH_KEYS.map(([g, list]) => `<div><div class="g">${g}</div>${list.map(([k, d]) => `<div class="p kb"><span><kbd>${k}</kbd></span><small>${d}</small></div>`).join('')}</div>`).join('')}</div>`; }
function khPowersMenu(on) {
  KH_PMENU.open = on; const el = document.getElementById('khpow'); el.style.display = on ? 'block' : 'none';
  if (on) { pausedFrom = state; state = 'paused'; khPowersFix(); khPowersDraw(); } else if (state === 'paused') state = pausedFrom;
}
function khPowersFix() { const M = KH_PMENU; for (let k = 0; k < 3 && !khCol(M.col).length; k++) M.col = (M.col + 1) % 3; M.row = Math.min(M.row, Math.max(0, khCol(M.col).length - 1)); }
function khPowersDraw() {
  const P_ = KH_POWER_SET, M = KH_PMENU, mag = M.page === 'magic';
  if (M.page === 'keys') { document.getElementById('khpow').innerHTML = '<div class="tabs"><span>MAGIC</span><span>TECHNIQUES</span><span class="sel">KEYBOARD</span><small>Q / E: page</small></div>' + khKeysHtml(); return; }
  const tag = id => mag ? [P_.f === id ? '<b>F</b>' : '', P_.h === id ? '<b>H</b>' : '', ...P_.slots.map((s, i) => s === id ? `<b>${i + 1}</b>` : '')].join('') : khTechOn(id) ? '<b class="on">ON</b>' : '<b class="off">OFF</b>';
  const cost = p => p.mps ? `${p.mps} MP/s` : `${p.mp} MP`;
  document.getElementById('khpow').innerHTML = `<div class="tabs"><span class="${mag ? 'sel' : ''}">MAGIC</span><span class="${mag ? '' : 'sel'}">TECHNIQUES</span><span>KEYBOARD</span><small>Q / E: page · W A S D: choose · ${mag ? 'F or H: shortcut · 1–5: MAGIC menu' : 'K: on / off'} · Tab: close</small></div>
    ${mag ? `<div class="slots">F <i>${POWER[P_.f].name}</i> · H <i>${POWER[P_.h].name}</i> · MAGIC ${P_.slots.map((s, i) => `<i>${i + 1} ${POWER[s].name}</i>`).join(' ')}</div>` : `<div class="slots">On: ${P_.tech.map(i => `<i>${TECH[i].name}</i>`).join(' ') || 'none'}</div>`}
    <div class="cols">${KH_GAMES.map(([g, gn], c) => `<div><div class="g">${gn}</div>${khCol(c).map((p, r) => `<div class="p${c === M.col && r === M.row ? ' sel' : ''}" data-c="${c}" data-r="${r}"><span>${p.name}</span><small>${cost(p)}</small><em>${tag(p.id)}</em><div class="d">${p.desc}${p.how ? ' · <u>' + p.how + '</u>' : ''}</div></div>`).join('') || '<div class="d">—</div>'}</div>`).join('')}</div>`;
}
function khPowersKey(code) {
  const M = KH_PMENU, P_ = KH_POWER_SET, fix = khPowersFix;
  if (code === 'Tab' || code === 'Escape') { khPowersMenu(false); return; }
  const col = khCol(M.col), p = col[M.row];
  if (code === 'KeyQ' || code === 'KeyE') { const pg = ['magic', 'tech', 'keys'], n = pg.indexOf(M.page); M.page = pg[(n + (code === 'KeyE' ? 1 : 2)) % 3]; fix(); }
  else if (M.page === 'keys') return;
  else if (code === 'KeyW' || code === 'ArrowUp') M.row = (M.row + col.length - 1) % col.length;
  else if (code === 'KeyS' || code === 'ArrowDown') M.row = (M.row + 1) % col.length;
  else if (code === 'KeyA' || code === 'ArrowLeft' || code === 'KeyD' || code === 'ArrowRight') { const d = code === 'KeyA' || code === 'ArrowLeft' ? 2 : 1; do M.col = (M.col + d) % 3; while (!khCol(M.col).length); M.row = Math.min(M.row, khCol(M.col).length - 1); }
  else if (M.page === 'magic' && p && code === 'KeyF') P_.f = p.id; else if (M.page === 'magic' && p && code === 'KeyH') P_.h = p.id;
  else if (M.page === 'magic' && p && /^Digit[1-5]$/.test(code)) P_.slots[+code.slice(-1) - 1] = p.id;
  else if (M.page !== 'magic' && p && (code === 'KeyK' || code === 'Space' || code === 'Enter')) P_.tech = khTechOn(p.id) ? P_.tech.filter(i => i !== p.id) : [...P_.tech, p.id];
  else return;
  S.click(); khSavePowers(); khPowersDraw();
}
document.getElementById('khpow').addEventListener('pointerdown', e => { const d = e.target.closest('[data-c]'); if (!d) return; const c = +d.dataset.c, r = +d.dataset.r; if (KH_PMENU.page !== 'magic' && c === KH_PMENU.col && r === KH_PMENU.row) khPowersKey('KeyK'); KH_PMENU.col = c; KH_PMENU.row = r; khPowersDraw(); });// Kingdom Hearts II's command menu: Q and E move up and down it, K does what's chosen (ATTACK attacks; MAGIC, ITEMS and
// DRIVE open their lists, and K again uses what's chosen there); L backs out of a list
const KH_MENU = [{ id: 'A', name: 'ATTACK' }, { id: 'M', name: 'MAGIC', sub: 'magic' }, { id: 'I', name: 'ITEMS', sub: 'items' }, { id: 'D', name: 'DRIVE', sub: 'drive' }];
const khSubList = sub => sub === 'magic' ? KH_POWER_SET.slots.map(i => POWER[i]) : sub === 'items' ? KH_ITEMS : [{ id: 'white', name: 'WHITE WIZARD' }];
function khMenuMove(d) {
  if (KH.sub) { const n = khSubList(KH.sub).length; KH.subCur = (KH.subCur + d + n) % n; } else KH.cur = (KH.cur + d + KH_MENU.length) % KH_MENU.length;
  S.click();
}
function khCommand() {
  if (!KH.sub) {
    const c = KH_MENU[KH.cur];
    if (c.id === 'A') { khAttack(); return; }
    if (c.id === 'D' && (KH.drive < 100 || KH.form > 0)) { S.click(); return; }
    KH.sub = c.sub; KH.subCur = c.sub === 'magic' ? Math.max(0, KH_POWER_SET.slots.indexOf(KH.spell)) : 0; S.click(); return;
  }
  const it = khSubList(KH.sub)[KH.subCur];
  const done = KH.sub === 'magic' ? khCast(it.id) : KH.sub === 'items' ? khItem(it.id) : (khDrive(), true);
  if (done) { KH.sub = null; KH.cur = 0; }   // (and back to ATTACK)
}
// the Summon crate: a guardian spirit that floats beside Gandalf, strikes at foes near him, and gives its own life for his
// once (a spare life)
function khSpirit() {
  if (KH.spirit) { KH.mp = KH.maxMp; return; }   // (one at a time: another crate fills MP)
  const sp = glowSprite(0xffd890, 1.6, .95); scene.add(sp); KH.spirit = { sp, tick: 0 }; S.oneUp(); khRing([1, .85, .45], 40, 1.2);
}
function khSpiritUpdate(dt) {
  const K = KH.spirit; if (!K) return; K.tick -= dt;
  const o = K.tick < .4 && state === 'play' ? khFoes(7, 1)[0] : null, home = tw(P.s - Math.cos(P.heading + .9) * 1.1, P.x - Math.sin(P.heading + .9) * 1.1, P.y + 2 + Math.sin(T * 2.5) * .2), t = o ? khUp(o.u) : home;
  K.sp.position.lerp(t, Math.min(1, dt * (o ? 6 : 4))); K.sp.material.opacity = .75 + Math.sin(T * 5) * .2;
  if (Math.random() < .5) fx.spawn(K.sp.position.x, K.sp.position.y, K.sp.position.z, 0, .4, 0, .5, .3, .05, [1, 1, .9], [1, .7, .3]);
  if (o && K.tick <= 0 && K.sp.position.distanceTo(t) < 1.2) { K.tick = 1.2; khHit(o.u, 6, false); }
}
function khSpiritSave() {
  const K = KH.spirit; KH.spirit = null; KH.invT = 1.2; S.clash();
  const p = K.sp.position.clone(); sparks(p, 50, 8, [1, 1, .9], [1, .8, .4]); khRing([1, .9, .5], 40, 1.4); flashV = Math.max(flashV, .25); khFx(K.sp, f => { K.sp.scale.setScalar(1.6 + f.t * 6); K.sp.material.opacity = .95 * (1 - f.t / .5); return f.t < .5; });
}
// the White Wizard: Gandalf's drive form, while the gauge runs down
function khDrive() {
  if (KH.drive < 100 || KH.form > 0 || KH.reacting) return;
  KH.atk = null; KH.buf = false;   // (it cuts a combo short)
  KH.form = 22; KH.drive = 100; KH.hp = Math.min(KH.max, KH.hp + 25); KH.invT = 1; khFlash('D'); KH.sub = null; khWhite(true);
  banner('WHITE WIZARD!', 1.4); S.smash(); cam.shake = .4; KH.hitstop = .12;
  const p = tw(P.s, P.x, P.y + 1); sparks(p, 50, 9, [1, 1, 1], [.8, .9, 1]); puff(p, 10, 1.4, [.9, .95, 1]);
  KH.sword.g.traverse(o => { if (o.material && o.material.color) o.userData.c0 = o.userData.c0 ?? o.material.color.getHex(); });
}
// after the animations each frame: in the Kingdom Hearts levels Gandalf's staff is folded away to nothing (just the
// lightsaber), and the White Wizard glows softly
// Sora's Kingdom Key, in his right hand (bone 178 of his skeleton, the one with the fingers): the Keyblade comes out of Kingdom Hearts II placed below that hand
// as he stands at rest, so it hangs from the hand with the hand's rest pose taken out, its grip at the hand
function soraBlade() {
  const K = hob.skin; if (HERO !== 'sora' || !K || !K.obj || K.blade || !LOADED.keyblade || !LOADED.sora || !THREE.SkeletonUtils) return;
  const handOf = r => { let h = null; r.traverse(o => { if (o.isBone && o.name === 'Bone0178' && (!h || o.children.length > h.children.length)) h = o; }); return h; };
  const rest = LOADED.sora.scene; rest.updateMatrixWorld(true); const h0 = handOf(rest), hand = handOf(K.obj); K.blade = true; if (!h0 || !hand) return;
  const Hb = h0.matrixWorld.clone(), kb = THREE.SkeletonUtils.clone(LOADED.keyblade.scene); let root = null;
  kb.traverse(o => { if (!root && o.isBone) root = o; if (o.isMesh) { o.frustumCulled = false; o.userData.cast = true; } }); kb.updateMatrixWorld(true);
  const grip = root ? new V3().setFromMatrixPosition(root.matrixWorld) : new V3(), hp = new V3().setFromMatrixPosition(Hb);
  Hb.clone().invert().multiply(new THREE.Matrix4().makeTranslation(hp.x - grip.x, hp.y - grip.y, hp.z - grip.z)).decompose(kb.position, kb.quaternion, kb.scale); hand.add(kb); K.blade = kb;
}
// change who you play there and then: the one model comes off, the other goes on (Sora's fetched the first time: a moment)
function setHero(h) {
  if (h === HERO || !LOCAL_ASSETS) return; try { localStorage.setItem('valinorHero', h); } catch (e) { }
  if (h === 'sora' && !(LOADED.sora && LOADED.keyblade)) { banner('SORA IS ON HIS WAY...', 3); khNeed(['sora', 'keyblade']); Promise.all([KH_WANT.sora, KH_WANT.keyblade]).then(() => { if (LOADED.sora) setHero('sora'); else banner('SORA ISN\'T IN MODELS/KH', 2); }); return; }
  khWhite(false);
  for (const K of [hob.skinG || hob.skin, hob.skinW]) { if (!K) continue; if (K.obj && K.obj.parent) K.obj.parent.remove(K.obj); for (const o of K.hid || []) o.visible = true; const i = SKINS.indexOf(K); if (i >= 0) SKINS.splice(i, 1); }
  hob.skin = hob.skinG = hob.skinW = null; HERO = h;
  addSkin(hob, h, hob.body, hob.body, h === 'sora' ? [] : [hob.staff]);
  if (KH.sword) KH.sword.g.visible = khOn() && h !== 'sora';
  if (h === 'gandalf') { if (SORA.list && KH_SORA_IDS.every(i => SORA.clips[i])) soraActs(); else if (khOn()) loadSora(KH_SORA_IDS).then(ok => { if (ok) { soraActs(); if (hob.skin) hob.skin.cur = ''; } }); }
  syncPauseBtns(); banner(h === 'sora' ? 'SORA' : 'GANDALF', 1.2); S.click();
}
// Valinor's own Gandalf (no model of yours, as on a phone): each blow of the combo is a real cut of the blade, with the duel's sword poses:
// right to left, back left to right, down from overhead, up from below; the finisher a whole turn with the blade out
const KH_CUTS = ['A', 'B', 'C', 'U'];
function khPoseBuiltIn(dt) {
  const H = hob; if (!khOn() || !KH.sword || HERO === 'sora' || (H.skin && H.skin.obj) || state === 'title' || state === 'map' || state === 'dying') return;
  const A = KH.atk;
  if (!A) { KH.sword.g.rotation.x = damp(KH.sword.g.rotation.x, 0, 14, dt); return; }
  const u = clamp(A.t / A.dur, 0, 1), k = A.fin ? (A.air ? 'C' : 'A') : KH_CUTS[(A.air ? A.n % 2 : A.n) % 4], a = SP[k + '0'], b = SP[k + '1'], g = SP.guard;
  const p = u < .25 ? lerpPose(g, a, smooth(u / .25)) : u < .65 ? lerpPose(a, b, smooth((u - .25) / .4)) : lerpPose(b, g, smooth((u - .65) / .35));
  applyPose(H.armR, H.body, KH.sword.g, p, dt, 1e9);
  if (A.fin && !A.air) H.body.rotation.y = p[2] - smooth(clamp((u - .2) / .55, 0, 1)) * TAU;   // (the finisher: round he goes, the blade sweeping all about him)
  H.armL.rotation.z = .5 + (u > .25 && u < .65 ? .5 : 0); H.legL.rotation.x = -.35; H.legR.rotation.x = .25;   // (the other arm out for balance, a lunging stance)
}
function khAfterSkins() {
  soraBlade();
  const kh = khOn();
  for (const K of [hob.skinG || hob.skin, hob.skinW]) {
    if (!K || !K.obj) continue;
    if (!K.staff) { K.staff = []; K.obj.traverse(o => { if (/^(B_BOWBONE|STAFF|STAFF_LIGHT)$/.test(o.name)) K.staff.push(o); }); }
    for (const o of K.staff) { if (o.isMesh) o.visible = !kh; else o.scale.setScalar(kh ? 1e-3 : 1); }
    if (!K.swordBone) K.obj.traverse(o => { if (o.name === 'B_SWORDBONE') K.swordBone = o; });   // (and its own sword, Glamdring: the lightsaber takes its place)
    if (K.swordBone) K.swordBone.scale.setScalar(kh ? 1e-3 : 1);
  }
  // the lightsaber hangs on that same bone: keep it its own size however small the bone is
  const sg = KH.sword && KH.sword.g, b = sg && sg.parent; if (kh && b && b.name === 'B_SWORDBONE') { b.updateWorldMatrix(true, false); sg.scale.setScalar(hob.root.getWorldScale(_a).x / b.getWorldScale(_b).x); }
  if (!KH.wl) { KH.wl = new THREE.PointLight(0xe8eeff, 0, 7, 2); hob.root.add(KH.wl); KH.wl.position.y = 1.4; }
  KH.wl.intensity = damp(KH.wl.intensity, kh && KH.form > 0 ? 2.2 + Math.sin(T * 3) * .3 : 0, 4, 1 / 60);
}
// Gandalf the White: Battle for Middle-earth's own (models/gandalfw.glb) takes the Grey's place while the drive form lasts
function khWhite(on) {
  if (HERO === 'sora' || !LOADED.gandalfw || !hob.skin) return;
  if (!hob.skinW) { hob.skinG = hob.skin; const M2 = { root: hob.root }; addSkin(M2, 'gandalfw', hob.body, [], [], hob.root); hob.skinW = M2.skin; if (SORA.list) soraActs(); }
  if (hob.skinG.obj) hob.skinG.obj.visible = !on; if (hob.skinW.obj) hob.skinW.obj.visible = on;   // (only ever one of them: the White is made hidden)
  if (hob.skin === (on ? hob.skinW : hob.skinG)) return;
  hob.skin = on ? hob.skinW : hob.skinG; hob.skin.cur = ''; hob.skin.holdT = 0; skinPlay(hob, 'idle');
}
// the reaction commands: what the green prompt does depends on whose moment it is
const KH_REACT = { repel: 'REPEL', sword: 'SWORD RUN', stand: 'YOU SHALL NOT PASS!', duel: "WIZARDS' DUEL", staff: 'BREAK HIS STAFF', deflect: 'DEFLECT', anor: 'FLAME OF ANOR', narsil: 'CUT THE RING', black: 'THE BLACK ARROW', climb: 'UP HIS BACK', eye: 'STRIKE THE EYE', shatter: 'SHATTER THE ARMOUR' };
function khReaction() {
  const R_ = KH.react; if (!R_) return;
  const u = R_.u; KH.react = null; KH.atk = null; KH.rx = KH.rx || {}; KH.rx[R_.cmd] = (KH.rx[R_.cmd] || 0) + 1;   // (KH.rx: a tally, for testing)
  if (R_.cmd === 'silmaril' || R_.cmd === 'ret' || R_.cmd === 'morning' || R_.cmd === 'thefall') { ancReact(R_.cmd); return; }   // (Ancalagon's: 46-ancalagon-fight.js)
  if (R_.cmd === 'repel') {   // a backhand that sends the berserker flying back the way it came, to blow up among its friends
    const ds = u.s - P.s, dx = u.x - P.x, d = Math.hypot(ds, dx) || 1; P.heading = Math.atan2(dx, ds);
    Object.assign(u, { state: 'launch', t: 0, vs: ds / d * 13, vx: dx / d * 13, vy: 8, armed: true });
    KH.reacting = { u, t: 0, cmd: 'repel', hit: true }; KH.invT = .6; skinClip(hob, 'attack_b', .35); S.saberHit(); S.clash(); KH.hitstop = .1; cam.shake = .3;
    sparks(tw(P.s + ds / d, P.x + dx / d, P.y + 1.2), 24, 7, [1, 1, 1], [.7, .85, 1]); return;
  }
  if (R_.cmd === 'sword') { KH.reacting = { u, t: 0, cmd: 'sword', hits: 0, from: [P.s, P.x, P.y] }; KH.invT = 2.4; P.ground = false; skinClip(hob, 'attack_a', .5); S.whoosh(); return; }
  if (R_.cmd === 'stand') { KH.reacting = { u, t: 0, cmd: 'stand' }; KH.invT = 2.5; bossStand(u); return; }
  if (R_.cmd === 'duel' || R_.cmd === 'staff' || R_.cmd === 'deflect' || R_.cmd === 'anor' || R_.cmd === 'narsil' || R_.cmd === 'black' || R_.cmd === 'climb' || R_.cmd === 'eye' || R_.cmd === 'shatter') { KH.reacting = { u, t: 0, cmd: R_.cmd }; KH.invT = 2.5; u.reaction(R_.cmd); return; }   // (Saruman's)
}
// Gandalf's movement while he fights: a roll carries him, a cut closes in and then roots him
function khMove(dt) {
  KH.hover -= dt; KH.guardT -= dt; KH.guardCD -= dt; KH.invT -= dt; KH.comboT -= dt; KH.magicCD -= dt;
  if (KH.comboT <= 0) KH.combo = 0; if (P.ground && !(KH.atk && KH.atk.air)) KH.airN = 0;
  if (KH.rollT > 0) { KH.rollT -= dt; P.vs = KH.rollV[0]; P.vx = KH.rollV[1]; return; }
  const R_ = KH.reacting;
  if (R_ && R_.cmd === 'sword') {   // up the Balrog's arm to its head, three blows there, and off
    const u = R_.u, hs = u.s - Math.cos(u.h) * .3, hx = u.x - Math.sin(u.h) * .3, hy = u.y + u.tall * (u.state === 'stun' ? .55 : .78), k = clamp(R_.t / .6, 0, 1);
    const ts = lerp(R_.from[0], hs + Math.cos(u.h) * 1.6, k), tx = lerp(R_.from[1], hx + Math.sin(u.h) * 1.6, k), ty = lerp(R_.from[2], hy, k) + Math.sin(k * Math.PI) * 1.5;
    P.vs = (ts - P.s) / Math.max(dt, .001); P.vx = (tx - P.x) / Math.max(dt, .001); P.vy = (ty - P.y) / Math.max(dt, .001); KH.hover = .2; P.heading = Math.atan2(u.x - P.x, u.s - P.s);
    if (R_.t > 1.25) { P.vs *= .1; P.vx *= .1; P.vy = 3; } return;
  }
  if (R_ && (R_.cmd === 'stand' || R_.cmd === 'duel' || R_.cmd === 'staff' || R_.cmd === 'deflect' || R_.cmd === 'anor')) { P.vs = P.vx = 0; P.heading = Math.atan2(R_.u.x - P.x, R_.u.s - P.s); return; }
  if (R_ && R_.cmd === 'repel') { P.vs *= .5; P.vx *= .5; return; }
  if (R_) { const ds = R_.u.s - P.s, dx = R_.u.x - P.x, d = Math.hypot(ds, dx) || 1; P.heading = Math.atan2(dx, ds); const sp = d > 1.2 ? Math.min(12, d / .3) : 0; P.vs = ds / d * sp; P.vx = dx / d * sp; return; }
  const A = KH.atk; if (!A) return;
  if (A.tgt && ukLive(A.tgt)) P.heading += angDiff(P.heading, Math.atan2(A.tgt.x - P.x, A.tgt.s - P.s)) * Math.min(1, dt * 20);
  if (A.dash && A.t < A.dur * .45) { P.vs = A.dash[0]; P.vx = A.dash[1]; } else { P.vs *= .3; P.vx *= .3; }
}
function khHit(u, dmg, fin, air, again) {
  if (!ukLive(u)) return;
  dmg *= (KH.berserkT > 0 ? 1.6 : 1) * (KH.sightT > 0 ? 1.25 : 1);
  if (KH.multiT > 0 && !again) khFx(null, f => { if (f.t < .09) return true; khHit(u, dmg * .6, false, air, true); return false; });   // (Multi-Strike: each blow strikes twice)
  if (u.boss) { (u.hitFn || balHit)(u, dmg, fin, air); return; }
  if (u.sunk) return;   // (a shade gone down into its pool of dark: nothing to strike)
  if (u.m.shade && !UK_KINDS[u.kind].front) shadeReset(u);
  if (UK_KINDS[u.kind].front && KH.melee && u.state !== 'dizzy' && u.state !== 'launch' && u.state !== 'down' && u.state !== 'recover') {   // (only the blade: magic gets past it, and it's open as it gets its breath back)   // (a barrow-gut's iron belly-plate turns any blow from in front: get round behind it, or catch it winded)
    const fs = P.s - u.s, fx_ = P.x - u.x, fd = Math.hypot(fs, fx_) || 1;
    if ((fs * Math.cos(u.h) + fx_ * Math.sin(u.h)) / fd > .2) { S.clash(); sparks(tw(u.s + Math.cos(u.h) * .9, u.x + Math.sin(u.h) * .9, u.y + 1.2), 12, 5, [1, .9, .7], [.7, .5, .2]); KH.hitstop = .05; KH.atk = null; P.vs = fs / fd * 7; P.vx = fx_ / fd * 7; return; }
  }
  if (UK_KINDS[u.kind].shield && !u.noShield) {   // (the shield stops what comes from in front; a finishing blow breaks it)
    const c_ = ((P.s - u.s) * Math.cos(u.h) + (P.x - u.x) * Math.sin(u.h)) / (Math.hypot(P.s - u.s, P.x - u.x) || 1);
    if (c_ > .15) { if (fin) { u.noShield = true; if (u.m.shieldM) u.m.shieldM.visible = false; S.smash(); sparks(tw(u.s, u.x, u.y + 1.2), 26, 8, [1, 1, 1], [.7, .7, .8]); } else { S.clash(); sparks(tw(u.s + Math.cos(u.h) * .6, u.x + Math.sin(u.h) * .6, u.y + 1.2), 8, 4, [1, .9, .7], [.7, .5, .2]); KH.hitstop = .03; return; } }
  }
  if (KH.form > 0) dmg *= 1.5;
  const KK = UK_KINDS[u.kind];
  if (KK.mv) { if (T - (u.rvLast ?? -9) > 2.5) u.rvN = 0; u.rvLast = T; u.rvN = (u.rvN || 0) + 1; }   // (its revenge value: see below)
  u.hp -= dmg; u.flash = .15; u.stag += KK.mv ? (fin ? 18 : 6) : fin ? 30 : 12; KH.target = u; KH.targetT = 4; KH.drive = Math.min(100, KH.drive + (KH.form > 0 ? 0 : 3));
  KH.hitstop = fin ? .09 : .045; cam.shake = Math.max(cam.shake, fin ? .35 : .15);
  sparks(tw(u.s, u.x, u.y + 1.2), fin ? 10 : 4, fin ? 7 : 4, [1, 1, 1], [.7, .85, 1]); vfxImpact(tw(u.s, u.x, u.y + 1.2), fin); S.saberHit();
  const ds = u.s - P.s, dx = u.x - P.x, d = Math.hypot(ds, dx) || 1, ns = ds / d, nx = dx / d;
  const hv = UK_KINDS[u.kind].heavy;   // (a giant isn't thrown about: it staggers, and when it dies it topples where it stands)
  if (u.hp <= 0) { Object.assign(u, hv ? { state: 'launch', t: 0, vs: ns, vx: nx, vy: 2, dead: true } : { state: 'launch', t: 0, vs: ns * 9, vx: nx * 9, vy: 9, dead: true }); gs.kills++; KH.drive = Math.min(100, KH.drive + (KH.form > 0 ? 0 : 6)); return; }
  // the Colosseum's foes fight as Kingdom Hearts II's do: once a blow of theirs has begun it isn't stopped (only a little one can be knocked out of it, and only
  // by a finisher), and its revenge value: so many blows in quick succession and it shrugs off the rest and hits back at once
  if (KK.mv) {
    if (u.rvN >= (KK.rv ?? (u.lite ? 4 : 3)) && u.state !== 'atk' && u.state !== 'launch' && u.state !== 'down' && state === 'play') {
      u.rvN = 0; u.rvT = T + 1.4; S.clash(); sparks(tw(u.s, u.x, u.y + 1.2), 20, 7, [1, 1, .7], [1, .5, .1]); const c = foeC(u);
      const ok = KK.mv.filter(m => c.d <= m.at[1]), mv = (ok.length ? ok : KK.mv).reduce((a, b) => (b.at[1] < a.at[1] ? b : a)); foeStart(u, KK, mv, c, true); return;
    }
    if (u.rvT > T || (u.state === 'atk' && !(u.lite && fin)) || (u.armor && u.state === 'wind')) { if (u.stag >= 100) u.stag = 99; return; }   // (it takes the blow, and keeps on)
    if (u.m.skin) u.m.skin.holdT = 0; u.q = null; if (u.state === 'atk' || u.state === 'wind') { u.lockH = undefined; u.dip = 0; u.air = false; u.m.root.visible = u.m.shadow.visible = true; }
  }
  if ((u.state === 'down' || u.state === 'getup') && !fin) { u.t = Math.min(u.t, .2); return; }   // (lying there: struck again, it stays down a moment longer)
  if (fin || air || !(u.armor && (u.state === 'atk' || u.state === 'wind'))) {
    if (hv) Object.assign(u, { state: 'flinch', t: 0, vs: ns * (fin ? 2 : 1), vx: nx * (fin ? 2 : 1) });
    else if (fin || air) Object.assign(u, { state: 'launch', t: 0, vs: ns * (fin ? 6 : 1.5), vx: nx * (fin ? 6 : 1.5), vy: fin ? 7.5 : 6 });
    else Object.assign(u, { state: 'flinch', t: 0, vs: ns * 4, vx: nx * 4 });
  }
  if (u.stag >= 100) { u.stag = 0; u.dizzy = u.kind === 'L' ? 2.5 : KK.mv ? 2 : 3.5; }   // dizzy once it's back on its feet
}
// a blow on Gandalf: blocked if he's guarding and it comes from in front (unless it can't be: fire, a shockwave, a blast),
// otherwise it costs HP and throws him back. src is the attacker, or where the blow comes from ({ s, x }).
function khHurt(dmg, u, o = {}) {
  if (state !== 'play' || KH.invT > 0 || KH.rollT > 0 || KH.reacting) return false;
  if (cheats.god) { KH.godHits = (KH.godHits || 0) + 1; KH.invT = .5; return false; }   // (counted, for testing)
  if (KH.reflectT > 0) { if (u.state && ukLive(u)) khHit(u, 12, true); S.clash(); sparks(tw(P.s, P.x, P.y + 1.2), 24, 7, [1, 1, 1], [.7, .9, 1]); KH.invT = .2; return false; }   // (Reflect throws it back)
  if (KH.shield > 0) { KH.shield -= dmg; S.clash(); vfx({ tex: 'ring', p: atP(), life: .3, s0: .8, s1: 3.2, c0: 0xd0e8ff, c1: 0x4a80ff, ease: 1 }); sparks(tw(P.s, P.x, P.y + 1.2), 12, 4, [.8, .9, 1], [.4, .6, 1]); KH.invT = .4; return false; }   // (the Physical Shield soaks it)
  const ds = u.s - P.s, dx = u.x - P.x, d = Math.hypot(ds, dx) || 1;
  if (!o.unblock && KH.guardT > 0 && (ds * Math.cos(P.heading) + dx * Math.sin(P.heading)) / d > -.25) {
    if (!u.boss && u.state) { Object.assign(u, { state: 'recoil', t: 0, vs: ds / d * 7, vx: dx / d * 7 }); u.stag += 25; }
    KH.invT = .25; KH.guardT = 0; KH.guardCD = 0;
    S.clash(); sparks(tw(P.s + ds / d * .8, P.x + dx / d * .8, P.y + 1.2), 20, 6, [1, 1, 1], [.7, .9, 1]); return false;
  }
  if (KH.spirit) { khSpiritSave(); return false; }   // (the summoned spirit takes the blow, and goes)
  KH.hp -= dmg; KH.invT = 1; KH.atk = null; KH.combo = 0; S.hurt(); cam.shake = Math.max(cam.shake, .35); vfxImpact(tw(P.s, P.x, P.y + 1.2), false, 0xff6040);
  const kb = o.kb ?? 8; P.vs = -ds / d * kb; P.vx = -dx / d * kb; P.vy = 6; P.ground = false; P.launchT = .35;
  if (KH.hp <= 0 && KH.second && KH.hp + dmg > 1) KH.hp = 1;   // (Second Chance)
  if (KH.hp <= 0) { KH.hp = 0; P.invT = 0; gs.phial = 0; die('hit'); }
  return true;
}

// --- the Uruk-hai: they fight like Kingdom Hearts II's Soldier Heartless. They circle you, hopping and strafing, and
//     take turns: no more than two come at you at once. Each sets itself before it strikes: a two-cut combo up close,
//     a leaping spin-slash from further off, a charge behind the shield from further still. Lurtz shrugs off light blows.
//     Orcs are the Shadows: small, quick and many, three may come at you at once, a single cut or a pounce.
//     Berserkers carry a torch and the blasting fire of Orthanc: one roars, then runs at you and blows up, taking
//     anything near with it (its own side too). Knock one flying and it goes off where it lands.
function makeUruk(kind) {
  if (!UK_KINDS[kind]) { console.warn('Valinor: no such foe: ' + kind); kind = 'o'; }   // (a wave naming a foe there isn't: an orc, not a crash)
  if (UK_KINDS[kind].shade) return makeShadeFoe(kind);
  const lurtz = kind === 'L', orc = kind === 'o', bers = kind === 'b', capt = kind === 'c';
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.scale.setScalar(capt ? 1.3 : lurtz ? 1.12 : orc ? .8 : bers ? 1.05 : 1);
  const SK = lam(lurtz ? 0x3a2c24 : orc ? 0x4a4a2c : 0x2e2826), ARM = lam(0x1c1c20, { emissive: 0x050506 }), LEA = lam(0x2a2018), MET = lam(0x7a7a82, { emissive: 0x101014 }), WH = lam(0xe8e4dc);
  const leg = sx => { const g = new THREE.Group(); g.position.set(sx * .17, .95, 0); body.add(g); part(GEO.cylT, LEA, g, 0, 0, 0, .14, .9, .14); part(GEO_BOX, ARM, g, 0, -.92, .06, .2, .14, .32); return g; };
  const legs = [leg(1), leg(-1)];
  part(GEO_BOX, bers ? SK : ARM, body, 0, 1.35, 0, .72, .78, .42); part(GEO_BOX, LEA, body, 0, .98, 0, .7, .14, .44);
  if (!bers) for (const sx of [-1, 1]) part(GEO.sph, MET, body, sx * .44, 1.72, 0, .2, .14, .22);
  const head = new THREE.Group(); head.position.set(0, 1.95, .02); body.add(head);
  part(GEO.sph, SK, head, 0, 0, 0, .2, .23, .21);
  if (lurtz) for (let k = 0; k < 6; k++) part(GEO_BOX, SK, head, rand(-.12, .12), .14, -.06, .04, .06, .2);
  else if (!bers) part(new THREE.CylinderGeometry(.19, .24, .26, 8), MET, head, 0, .13, 0);
  part(GEO_BOX, WH, head, 0, -.02, .19, .16, .14, .03);                                                    // the White Hand of Saruman
  const eyes = [-.07, .07].map(x => part(GEO.sph, bas(0xffa040), head, x, .03, .2, .03, .02, .02));
  const arm = sx => { const g = new THREE.Group(); g.position.set(sx * .45, 1.66, 0); body.add(g); part(GEO.cylT, SK, g, 0, 0, 0, .1, .72, .1); return g; };
  const armR = arm(1), armL = arm(-1);
  const sword = new THREE.Group(); sword.position.set(0, -.72, .06); armR.add(sword); part(GEO_BOX, MET, sword, 0, 0, .55, .07, .03, orc ? .7 : 1); part(GEO_BOX, ARM, sword, 0, 0, 0, .28, .06, .06);
  const keep = [];
  if (kind === 'u') { part(GEO_BOX, ARM, armL, .08, -.5, .18, .06, .9, .62); part(GEO_BOX, WH, armL, .12, -.5, .18, .02, .18, .14); }
  else if (kind === 's') { const sh = new THREE.Group(); armL.add(sh); part(GEO_BOX, ARM, sh, .12, -.55, .28, .08, 1.5, .95); part(GEO_BOX, WH, sh, .17, -.55, .28, .02, .3, .22); keep.push(sh); var shieldM = sh; }
  else if (kind === 'p') { part(GEO.cyl, LEA, armR, 0, -.72, .9, .035, 3.4, .035).rotation.x = Math.PI / 2; part(GEO.cone, MET, armR, 0, -.72, 2.7, .07, .4, .07).rotation.x = Math.PI / 2; sword.visible = false; }
  else if (kind === 'a') { part(GEO_BOX, LEA, armR, 0, -.72, .35, .07, .07, .8); part(GEO_BOX, MET, armR, 0, -.72, .65, .8, .04, .05); sword.visible = false; }
  else if (lurtz) { const bow = part(new THREE.TorusGeometry(.6, .025, 4, 12, Math.PI), LEA, body, 0, 1.4, -.3); bow.rotation.set(0, Math.PI / 2, Math.PI / 2); }
  else if (bers) {   // the torch, held high in the off hand
    const t = new THREE.Group(); t.position.set(0, -.7, .1); armL.add(t); part(GEO.cyl, lam(0x3a2414), t, 0, .2, 0, .05, .9, .05);
    const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.fire, color: 0xffd090, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); fl.position.y = .85; fl.scale.set(.5, .8, 1); t.add(fl);
    const gl = glowSprite(0xff8a30, 1.6, .7); gl.position.y = .8; t.add(gl); keep.push(t);
  }
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(.65, 12), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .45, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; scene.add(shadow); scene.add(root);
  const mats = []; root.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); if (!eyes.includes(o)) mats.push(o); } });
  const dizzy = glowSprite(0xffe060, 1, 0); dizzy.position.y = 2.6; root.add(dizzy);
  const M = { root, body, legs, armR, armL, head, eyes, shadow, mats, dizzy, shieldM: kind === 's' ? shieldM : null }; addSkin(M, UK_KINDS[kind].slot, body, root, [dizzy, ...keep]); if (M.skin) M.skin.temp = true; return M;
}
function spawnUruk(kind, pl, a, delay) {
  if (kind.length > 1 && !UK_KINDS[kind]) { console.warn('Valinor: no such foe: ' + kind); kind = 'o'; }
  if (kind === 'B') return spawnKHBalrog(pl, delay);
  if (kind === 'S') return spawnSaruman(pl, delay);
  if (kind === 'W') return spawnWitchKing(pl, delay);
  if (kind === 'K') return Object.assign(spawnWitchKing(pl, delay, 'nazgul'), { name: 'KHAMÛL', title: 'KHAMÛL, THE BLACK RIDER!', endTitle: 'KHAMÛL FLEES THE SHIRE!' });
  if (kind === 'X') return spawnSauronKH(pl, delay);
  if (kind === 'T') return spawnTroll(pl, delay);
  if (kind === 'A') return spawnTroll(pl, delay, true);
  if (kind === 'V') return spawnWatcher(pl, delay);
  if (kind === 'D') return spawnDragonRamparts(pl, delay);
  if (kind === 'G') return spawnDragonHoard(pl, delay);
  if (kind === 'F') return spawnFallBalrog(pl, delay);
  if (kind === 'Y') return spawnBarrowKing(pl, delay);
  const K = UK_KINDS[kind], R2 = pl.r * rand(.35, .7);
  if (pl.ladders) a = pl.ladders[Math.random() * pl.ladders.length | 0] + rand(-.15, .15);   // up the ladders, over the parapet
  if (pl.inside) {   // (inside Orthanc: down off the stair above onto the platform)
    const aa = rand(0, TAU), rr = rand(1.5, ISEN.DISK - 1.2), K_ = UK_KINDS[kind];
    const um = makeUruk(kind), u = { m: um, kind, lite: kind === 'o' || kind === 'w' || !!UK_KINDS[kind].lite, lurtz: kind === 'L', armor: !!K_.armor, hp: K_.hp, max: K_.hp, name: K_.name, r: K_.r, plaza: pl, stag: 0, dizzy: 0, flash: 0, h: aa + Math.PI, t: -delay, cd: rand(.6, 1.8), vs: 0, vx: 0, vy: 0, seed: rand(0, 6), state: 'spawn',
      from: [Math.cos(aa) * (ISEN.IN1 + .3), Math.sin(aa) * (ISEN.IN1 + .3)], to: [Math.cos(aa) * rr, Math.sin(aa) * rr] };
    u.s = u.from[0]; u.x = u.from[1]; u.y0 = pl.y + 4; u.y = u.y0; u.m.root.visible = u.m.shadow.visible = false; URUKS.push(u); return u;
  }
  const R1 = pl.spawnR || pl.r + (pl.ladders ? 1.2 : 5);   // (spawnR: further out, as down the Pits' wings)
  const um = makeUruk(kind), u = { m: um, kind, lite: kind === 'o' || kind === 'w' || !!K.lite, lurtz: kind === 'L', armor: !!K.armor, hp: K.hp, max: K.hp, name: um.kh || K.name, r: K.r, plaza: pl, stag: 0, dizzy: 0, flash: 0,
    h: a + Math.PI, t: -delay, cd: rand(.6, 1.8), vs: 0, vx: 0, vy: 0, seed: rand(0, 6), state: 'spawn',
    from: [pl.s + Math.cos(a) * R1, pl.x + Math.sin(a) * R1], to: [pl.s + Math.cos(a) * R2, pl.x + Math.sin(a) * R2] };
  u.s = u.from[0]; u.x = u.from[1]; u.y0 = pl.fromY ?? landAt(u.s, u.x); u.y = u.y0; u.m.root.visible = u.m.shadow.visible = false; URUKS.push(u); return u;
}
function khRemove(u) {
  scene.remove(u.m.root); scene.remove(u.m.shadow); u.gone = true; const i = URUKS.indexOf(u); if (i >= 0) URUKS.splice(i, 1);
  if (u.boss) { (u.m.extra || []).forEach(o => scene.remove(o)); if (KH.boss === u) KH.boss = null; }
}
function ukMove(u, ds, dx) {
  const [S0, S1, X0, X1] = LV.field, ns = clamp(u.s + ds, S0 + 1, S1 - 1), nx = clamp(u.x + dx, X0 + 1, X1 - 1), ok = (s, x) => !inSolid({ s, x, y: u.y + .8 }) && Math.abs(khLand(s, x, u.y) - u.y) < 1.4 && !(LV.layout && LV.layout.noFoe && LV.layout.noFoe(s, x));   // (noFoe: ground a place keeps them off, as the Pits' lava channels)
  if (ok(ns, u.x)) u.s = ns; if (ok(u.s, nx)) u.x = nx;
}
const khTokens = () => URUKS.filter(u => !u.boss && (u.state === 'wind' || u.state === 'atk')).length;
// a berserker's blast: everything near it is thrown (and hurt), Gandalf included unless he's well clear or rolling
function khBoom(u) {
  const p = tw(u.s, u.x, u.y + .8); bblast(p, 5); sparks(p, 40, 12, [1, .95, .6], [1, .4, .1], .3); puff(p, 14, 2.2); for (let k = 0; k < 14; k++) bfire(tw(u.s + rand(-1.5, 1.5), u.x + rand(-1.5, 1.5), u.y + rand(0, 1.5)), 1.8, 2.2);
  S.smash(); cam.shake = Math.max(cam.shake, .6); flashV = Math.max(flashV, .35);
  if (Math.hypot(P.s - u.s, P.x - u.x) < 3.6 && Math.abs(P.y - u.y) < 2.5) khHurt(UK_KINDS.b.dmg, u, { kb: 12 });
  for (const o of URUKS) if (o !== u && ukLive(o) && !o.boss && o.state !== 'spawn' && Math.hypot(o.s - u.s, o.x - u.x) < 3.6) khHit(o, 30, true);
  if (!u.dead) gs.kills++;
  Object.assign(u, { hp: 0, dead: true, state: 'die', t: .6, armed: false }); u.m.root.visible = false;
}
function ukUpdate(u, dt) {
  if (u.boss) {   // (each boss its own way: the Balrog's, Saruman's)
    const up = u.upd || bossUpdate, away = u.plaza.near === false && !u.dead;
    if (!u.home && u.state !== 'intro' && u.state !== 'below') u.home = [u.s, u.x];
    if (away) u.cd = Math.max(u.cd || 0, .5);   // you've got away: he starts nothing new, finishes what he's at...
    if (away && u.home && u.state === 'idle') { const ps = P.s, px = P.x; P.s = u.home[0]; P.x = u.home[1]; up(u, dt); P.s = ps; P.x = px; return; }   // ...and walks back to his place as he'd walk at you
    up(u, dt); return;
  }
  const m = u.m, K = UK_KINDS[u.kind]; u.t += dt; u.cd -= dt; u.flash -= dt;
  const ds = P.s - u.s, dx = P.x - u.x, d = Math.hypot(ds, dx) || .01, toP = Math.atan2(dx, ds), live = state === 'play', facing = (ds * Math.cos(u.h) + dx * Math.sin(u.h)) / d > .3, dy = Math.abs(P.y - u.y);
  let walk = 0, onGround = true, armX = -.4; const ownKO = !!(m.skin && m.skin.obj && m.skin.acts.blow);   // (a model with its own knockdown moves isn't tipped over by hand)
  switch (u.state) {
    case 'spawn': {   // leaping in (or up a ladder and over the parapet)
      if (u.t < 0) return; m.root.visible = m.shadow.visible = true;
      const k = clamp(u.t / .8, 0, 1); u.s = lerp(u.from[0], u.to[0], k); u.x = lerp(u.from[1], u.to[1], k); u.y = lerp(u.y0, khLand(u.s, u.x, pl_y(u)), k) + Math.sin(k * Math.PI) * 5; onGround = false;
      if (k >= 1) { u.state = 'stalk'; u.t = 0; u.home = [u.s, u.x, u.y]; dustAt(u.s, u.x, u.y, 6); S.stomp(); } break;
    }
    case 'stalk': {   // keep a few steps off, strafing round, now and then a hop
      if (u.plaza.near === false && u.home) { u.state = 'home'; u.t = 0; break; }   // (you've got away: back to where it landed)
      u.h += angDiff(u.h, toP) * Math.min(1, dt * 6);
      const want = K.want ?? (u.kind === 'b' ? 5 : 3.2), k = clamp(d - want, -1, 1), side = Math.sin(u.t * 1.1 + u.seed) > 0 ? 1 : -1, sp = K.speed;
      if (!K.root) { ukMove(u, (ds / d * k * sp - dx / d * side * 1.7 * Math.min(1, sp / 3)) * dt, (dx / d * k * sp + ds / d * side * 1.7 * Math.min(1, sp / 3)) * dt); walk = 1; }   // (a creeper plant stays rooted)
      if (live && u.cd <= 0 && dy < 2 && !(u.charmT > 0)) {   // (a turncoat fights for you instead)
        if (K.mv) { foeChoose(u, K, { ds, dx, d, toP, dy }); break; }   // (the Colosseum's foes: their own attacks)
        if (u.kind === 'b') { if (d < 14) { u.state = 'wind'; u.atk = 'rush'; u.t = 0; u.windT = .9; S.roar(); } else u.cd = .4; break; }
        if (K.style) { ukStyleStart(u, K, d, ds, dx); break; }   // (the pikemen, crossbowmen, fanatics and captains, each its own way)
        if (khTokens() >= (u.lite ? 3 : 2)) { u.cd = .3; break; }
        const kind = u.lite ? (d < 2.4 ? 'combo' : d < (u.kind === 'w' ? 9 : 6) ? 'leap' : null) : d < 2.8 ? 'combo' : d < 9 && Math.random() < .55 ? 'leap' : d < 12 ? 'charge' : null;
        if (kind) { u.state = 'wind'; u.atk = kind; u.t = 0; u.windT = (kind === 'combo' ? .42 : .55) * (u.kind === 'L' ? .8 : u.lite ? .7 : 1); S.orcGrunt(); }
        else u.cd = .5;
      }
      break;
    }
    case 'wind': {   // setting itself: the sword goes up, the eyes flare
      if (u.lockH === undefined) u.h += angDiff(u.h, toP) * Math.min(1, dt * 8); armX = -2.8;
      if (u.t >= u.windT) {
        u.state = 'atk'; u.t = 0; u.hits = 0; S.whoosh();
        if (u.mv && FOE_MOVES[u.mv.k].go) FOE_MOVES[u.mv.k].go(u, u.mv);
        if (u.atk === 'leap') { u.from = [u.s, u.x]; u.to = [P.s - ds / d * 1.1, P.x - dx / d * 1.1]; u.y0 = u.y; }
        if (u.atk === 'charge') u.cv = [ds / d * 12, dx / d * 12];
      }
      break;
    }
    case 'atk': {
      if (K.mv && u.mv) { if (FOE_MOVES[u.mv.k].run(u, K, u.mv, { ds, dx, d, toP, dy }, dt) && u.state === 'atk') foeEnd(u, K); onGround = !u.air; walk = u.mv.k === 'dash' || u.mv.k === 'whirl' ? 1.6 : 0; armX = -2.2; break; }
      if (K.style) { const r_ = ukStyleAtk(u, K, dt, d, ds, dx, dy); walk = r_.walk || 0; if (r_.arm !== undefined) armX = r_.arm; onGround = !r_.air; break; }
      if (u.atk === 'rush') {   // the berserker's run: it steers after you, and goes off when it reaches you (or runs out of fuse)
        u.h += angDiff(u.h, toP) * Math.min(1, dt * 2.4); ukMove(u, Math.cos(u.h) * 9.5 * dt, Math.sin(u.h) * 9.5 * dt); walk = 2; armX = -2.4;
        if (Math.random() < .5) flame(tw(u.s, u.x, u.y + 2.2), .6, 1);
        if ((d < 1.2 + u.r && dy < 1.6) || u.t > 3) khBoom(u);
      } else if (u.atk === 'combo') {
        if (u.t < .3) ukMove(u, Math.cos(u.h) * 2.6 * dt, Math.sin(u.h) * 2.6 * dt);
        armX = u.t < .2 ? .8 : u.t < .45 ? -2.6 : .8;
        for (const [at, n] of u.lite ? [[.15, 1]] : [[.15, 1], [.55, 2]]) if (u.t >= at && u.hits < n) { u.hits = n; S.saberSwing(); if (d < 2.4 + u.r && dy < 1.6 && facing) khHurt(K.dmg, u); }
        if (u.t > (u.lite ? .5 : .9)) { u.state = 'recover'; u.t = 0; }
      } else if (u.atk === 'leap') {   // up, round, and down with the sword spinning out
        const k = clamp(u.t / .7, 0, 1); u.s = lerp(u.from[0], u.to[0], k); u.x = lerp(u.from[1], u.to[1], k); u.y = lerp(u.y0, khLand(u.s, u.x, u.y0 + .5), k) + Math.sin(k * Math.PI) * (u.lite ? 2.5 : 4.5); onGround = false;
        m.body.rotation.y = k * TAU * 2; armX = -1.6;
        if (k >= 1 && !u.hits) { u.hits = 1; m.body.rotation.y = 0; dustAt(u.s, u.x, u.y, 10); S.stomp(); cam.shake = Math.max(cam.shake, .2); if (d < 2.7 && dy < 1.6) khHurt(u.kind === 'L' ? 16 : u.lite ? 8 : 12, u); }
        if (u.t > 1.1) { u.state = 'recover'; u.t = 0; }
      } else {   // the charge, shield first
        const s0 = u.s, x0 = u.x; ukMove(u, u.cv[0] * dt, u.cv[1] * dt); walk = 1.6;
        if (!u.hits && d < 1.4 + u.r && dy < 1.6) { u.hits = 1; khHurt(10, u); }
        if (u.t > .8 || (Math.hypot(u.s - s0, u.x - x0) < .01 && u.t > .1)) { u.state = 'recover'; u.t = 0; }
      }
      break;
    }
    case 'home': {   // walking back to where it landed, unless you come back first
      if (u.plaza.near) { u.state = 'stalk'; u.t = 0; u.cd = Math.min(u.cd, .4); break; }
      const hs = u.home[0] - u.s, hx = u.home[1] - u.x, hd = Math.hypot(hs, hx);
      if (hd < .5) { u.state = 'guard'; u.t = 0; break; }
      if (u.t > 8) { puff(tw(u.s, u.x, u.y + 1), 6, 1, CSM); u.s = u.home[0]; u.x = u.home[1]; u.y = u.home[2]; u.state = 'guard'; u.t = 0; break; }   // (something in its way: it slips off round the back)
      u.h += angDiff(u.h, Math.atan2(hx, hs)) * Math.min(1, dt * 6); ukMove(u, hs / hd * K.speed * dt, hx / hd * K.speed * dt); walk = 1; break;
    }
    case 'guard':   // waiting at its post for you to come back
      if (u.plaza.near) { u.state = 'stalk'; u.t = 0; u.cd = Math.min(u.cd, .4); break; }
      u.h += angDiff(u.h, toP) * Math.min(1, dt * 2); break;
    case 'recover': if (u.t > (K.mv ? .3 : .55)) { u.state = 'stalk'; u.t = 0; if (!K.mv) u.cd = rand(1.2, 2.6) * (u.kind === 'L' ? .6 : u.lite ? .5 : 1); } break;   // (the Colosseum's foes come again sooner: foeEnd sets theirs)
    case 'recoil': case 'flinch': {
      ukMove(u, u.vs * dt, u.vx * dt); u.vs *= Math.exp(-7 * dt); u.vx *= Math.exp(-7 * dt);
      if (u.t > (u.state === 'recoil' ? .7 : .35)) { u.state = u.dizzy > 0 ? 'dizzy' : 'stalk'; u.t = 0; u.cd = Math.min(u.cd, .6); } break;
    }
    case 'launch': {   // knocked flying
      u.vy -= 22 * dt; u.y += u.vy * dt; ukMove(u, u.vs * dt, u.vx * dt); u.vs *= Math.exp(-1.8 * dt); u.vx *= Math.exp(-1.8 * dt); onGround = false; if (!ownKO) m.body.rotation.x = damp(m.body.rotation.x, -1.35, 7, dt);
      const g = khLand(u.s, u.x, u.y); if (u.y <= g && u.vy < 0) { u.y = g; dustAt(u.s, u.x, u.y, 6); if (u.kind === 'b') { khBoom(u); return; } if (!u.dead && !u.bounced && u.vy < -7) { u.bounced = true; u.vy = -u.vy * .28; u.vs *= .5; u.vx *= .5; break; } u.bounced = false; u.state = u.dead ? 'die' : 'down'; u.t = 0; } break;   // (a little bounce first, if it came down hard)
    }
    case 'down': ukMove(u, u.vs * dt, u.vx * dt); u.vs *= Math.exp(-9 * dt); u.vx *= Math.exp(-9 * dt); if (!ownKO) m.body.rotation.x = damp(m.body.rotation.x, -1.4, 10, dt); if (u.t > (ownKO ? .6 : .7)) { u.state = 'getup'; u.t = 0; } break;   // (sliding to a stop)
    case 'getup': if (!ownKO) m.body.rotation.x = -1.4 * (1 - smooth(clamp(u.t / .5, 0, 1))); if (u.t > (ownKO ? .35 : .5)) { m.body.rotation.x = 0; u.state = u.dizzy > 0 ? 'dizzy' : 'stalk'; u.t = 0; } break;
    case 'dizzy': if (u.t > u.dizzy) { u.dizzy = 0; u.state = 'stalk'; u.t = 0; } break;
    case 'die': {   // gone in a breath of black smoke, leaving orbs and apples behind
      if (!ownKO) m.body.rotation.x = -1.4; m.body.position.y = -u.t * (ownKO ? .35 : .6);
      if (!u.dropped) { u.dropped = true; const p = tw(u.s, u.x, u.y + 1); for (let k = 0; k < 3; k++) collectApple(p, k * .08); if (Math.random() < .6) khOrb(u, 'hp'); if (Math.random() < .6) khOrb(u, 'mp'); }
      if (Math.random() < .5) puff(tw(u.s + rand(-.5, .5), u.x + rand(-.5, .5), u.y + rand(0, .8)), 1, .8, CSM);
      if (u.t > .9) khRemove(u); return;
    }
  }
  if (onGround) { const g = khLand(u.s, u.x, u.y); u.y += clamp(g - u.y, -20 * dt, 12 * dt); }
  if (ownKO || (u.state !== 'launch' && u.state !== 'down' && u.state !== 'getup' && u.state !== 'die')) m.body.rotation.x = 0;
  // shoulder to shoulder, not inside each other (or Gandalf); and out of the Balrog's way
  for (const o of URUKS) if (o !== u && ukLive(o) && o.state !== 'spawn') { const es = u.s - o.s, ex = u.x - o.x, e = Math.hypot(es, ex); if (e > 0 && e < u.r + o.r + .2) ukMove(u, es / e * (o.boss ? .2 : .04), ex / e * (o.boss ? .2 : .04)); }
  if (d < u.r + .5 && u.state !== 'spawn') ukMove(u, -ds / d * .05, -dx / d * .05);
  // drawing
  place(m.root, u.s, u.x, u.y + (m.hover ? m.hover * (u.state === 'die' || u.state === 'down' ? 0 : 1) * (1 - (u.dip || 0) * .85) + Math.sin(T * 2.4 + u.seed) * .22 : 0), u.h); tw(u.s, u.x, khLand(u.s, u.x, u.y) + .03, m.shadow.position);   // (dip: a flier swooping down)
  if (m.flameS) m.flameS.scale.setScalar((m.flameS.userData.s || 1) * (.85 + Math.sin(T * 17 + u.seed) * .15));
  const ph = u.t * (walk > 1.5 ? 14 : 9); m.legs.forEach((l, i) => l.rotation.x = Math.sin(ph + i * Math.PI) * .6 * Math.min(walk, 1.3));
  m.armR.rotation.x = damp(m.armR.rotation.x, armX * (u.kind === 'w' ? .25 : 1), 18, dt); m.armL.rotation.x = u.kind === 'b' ? -2.6 : -.5 + Math.sin(ph) * .2 * walk;   // (a warg's head only dips)
  if (u.state === 'dizzy') { m.body.rotation.z = Math.sin(u.t * 6) * .15; m.dizzy.material.opacity = .8; m.dizzy.position.set(Math.cos(u.t * 6) * .4, 2.6, Math.sin(u.t * 6) * .4); } else { m.body.rotation.z = 0; m.dizzy.material.opacity = 0; }
  m.eyes.forEach(e => e.material.color.setHex(u.state === 'wind' || (u.state === 'atk' && u.atk === 'rush') ? (m.eyeCol ? m.eyeCol[1] : 0xff2a1a) : m.eyeCol ? m.eyeCol[0] : 0xffa040));
  m.mats.forEach(o => o.material.emissive && o.material.emissive.setHex(u.flash > 0 ? 0x8a8a8a : u.kind === 'b' && u.state === 'atk' ? 0x3a1004 : 0x050506));
  if (DBGF && m.skin && m.skin.obj && MODEL_SLOTS[m.skin.slot].fbx && (u.dbgT = (u.dbgT || 0) - dt) < 0) { u.dbgT = .25; m.root.updateMatrixWorld(true); const b = new THREE.Box3(), v = new V3(); m.skin.obj.traverse(o => { if (o.isBone) b.expandByPoint(v.setFromMatrixPosition(o.matrixWorld)); }); const rp = m.root.position, c = b.getCenter(new V3()), dr = Math.hypot(c.x - rp.x, c.z - rp.z), hg = b.max.y - b.min.y, bt = b.min.y - rp.y, cl = (m.skin.curAct && m.skin.curAct.getClip().name) || '-', R = DBGF[u.kind] || (DBGF[u.kind] = { dr: 0, hmin: 99, hmax: 0, bmin: 99, bmax: -99, n: 0, H: MODEL_SLOTS[m.skin.slot].height, drc: '', st: {} }); R.n++; if (dr > R.dr) { R.dr = dr; R.drc = cl + '/' + u.state; } R.hmin = Math.min(R.hmin, hg); R.hmax = Math.max(R.hmax, hg); if (bt < R.bmin) { R.bmin = bt; R.bminc = cl + '/' + u.state; } if (bt > R.bmax) { R.bmax = bt; R.bmaxc = cl + '/' + u.state; } }
  if (u.q) { if (u.state !== 'wind' && u.state !== 'atk') u.q = null; else if (u.q.length && m.skin && T >= m.skin.holdT) foeAnimNext(u); }   // (a move's own animations, one after another)
  const busy = u.state === 'wind' || u.state === 'atk';
  if (!(busy && u.atk === 'mv' && m.skin && m.skin.curAct && m.skin.cur === 'clip')) skinPlay(m, u.state === 'die' ? 'die' : u.state === 'launch' ? 'blow' : u.state === 'down' ? 'land' : u.state === 'flinch' || u.state === 'recoil' || u.state === 'dizzy' ? 'hit' : busy && u.atk === 'mv' ? (walk > .5 ? 'walk' : 'idle') : busy && u.atk !== 'rush' ? 'attack' : u.state === 'spawn' ? 'jump' : walk > .5 ? 'walk' : 'idle');
}
// green HP orbs and blue MP orbs: they pop out, and fly to Gandalf when he's near
function khOrb(u, kind) { const sp = glowSprite(kind === 'hp' ? 0x6aff6a : 0x6ab8ff, .7, .95); scene.add(sp); ORBS.push({ s: u.s + rand(-.5, .5), x: u.x + rand(-.5, .5), y: u.y + 1, vy: rand(4, 6), vs: rand(-2, 2), vx: rand(-2, 2), kind, sp, t: 0 }); }
function updateOrbs(dt) {
  for (let i = ORBS.length - 1; i >= 0; i--) {
    const o = ORBS[i]; o.t += dt; const ds = P.s - o.s, dx = P.x - o.x, dy = P.y + 1 - o.y, d = Math.hypot(ds, dx, dy) || .01;
    if (d < 5 && o.t > .4) { const k = Math.min(1, dt * 12); o.s += ds * k; o.x += dx * k; o.y += dy * k; }
    else { o.vy -= 18 * dt; o.y += o.vy * dt; o.s += o.vs * dt; o.x += o.vx * dt; const g = landAt(o.s, o.x) + .4; if (o.y < g) { o.y = g; o.vy = Math.abs(o.vy) * .4; o.vs *= .5; o.vx *= .5; } }
    tw(o.s, o.x, o.y, o.sp.position); o.sp.scale.setScalar(.7 + Math.sin(T * 10 + i) * .08);
    if (d < .9 || o.t > 20) { if (d < .9) { if (o.kind === 'hp') KH.hp = Math.min(KH.max, KH.hp + 12); else KH.mp = Math.min(KH.maxMp, KH.mp + 20); S.apple(); } scene.remove(o.sp); ORBS.splice(i, 1); }
  }
}
function updateKH(dt) {
  if (LV && LV.flight) { updateKHFx(dt); return; }   // (The Escape: on the wing, nothing to swing at)
  if (!khOn()) return;
  khWhite(KH.form > 0);   // (Grey or White, whichever the drive form says, once both models are in)
  saberToBone(KH.sword, hob);
  if (KH.cut && state === 'play') bridgeCut(dt);
  const play = state === 'play', A = KH.atk, form = KH.form > 0;
  KH.mp = Math.min(KH.maxMp, KH.mp + dt * (form ? 6 : 2.5));
  if (cheats.ammo) KH.mp = KH.maxMp;   // (unlimited magic: MP too, rockets being magic of a kind)
  for (const c in KH.cmdT) KH.cmdT[c] -= dt;
  for (const k of ['slowT', 'sightT', 'multiT', 'berserkT', 'reflectT']) KH[k] = Math.max(0, (KH[k] || 0) - dt);
  if (play) khTechs(dt); khSpiritUpdate(dt);   // (the techniques switched on, and the summoned spirit)
  if (form) { KH.form -= dt; KH.drive = KH.form / 22 * 100; if (KH.form <= 0) { KH.form = 0; KH.drive = 0; khWhite(false); } }
  // the cut: it lands in the middle part of the swing, on everything in reach in front (the finisher all round); crates break
  if (A) {
    A.t += dt;
    if (A.t >= A.dur * .28 && A.t <= A.dur * .72) {
      const reach = (A.fin ? 3.3 : 2.6) + (form ? .5 : 0), ch = Math.cos(P.heading), sh = Math.sin(P.heading);
      for (const u of URUKS) {
        if (!ukLive(u) || u.state === 'spawn' || A.hit.has(u)) continue; const ds = u.s - P.s, dx = u.x - P.x, d = Math.hypot(ds, dx);
        if (d > reach + u.r || !khLevel(u, A.air ? 2.6 : 1.8)) continue; if (!A.fin && d > 1 + (u.boss ? u.r : 0) && (ds * ch + dx * sh) / d < .1) continue;
        A.hit.add(u); KH.melee = true; khHit(u, A.fin ? 9 : 5, A.fin, A.air); KH.melee = false;
      }
      for (const c of crates) if (c.alive && Math.hypot(c.s - P.s, c.x - P.x) < 2.2 && Math.abs(c.y - P.y) < 1.6) spinCrate(c);
    }
    if (A.air && A.fin && P.ground && !A.slam) { A.slam = true; dustAt(P.s, P.x, P.y, 12); S.stomp(); cam.shake = .3; for (const u of URUKS) if (ukLive(u) && !A.hit.has(u) && Math.hypot(u.s - P.s, u.x - P.x) < 3.6 + (u.boss ? u.r : 0)) khHit(u, 7, true); }
    if (A.t >= A.dur) { KH.atk = null; if (KH.buf) { KH.buf = false; khAttack(); } }
  }
  // the reaction commands at work
  const R_ = KH.reacting;
  if (R_) {
    R_.t += dt;
    if (R_.cmd === 'sword') {   // three blows on the Balrog's head
      for (const [at, n] of [[.7, 1], [.88, 2], [1.08, 3]]) if (R_.t >= at && R_.hits < n) { R_.hits = n; skinClip(hob, KH_CLIPS[n - 1], .2); S.saberSwing(); if (ukLive(R_.u)) balHit(R_.u, n === 3 ? 32 : 18, n === 3, true, true); }
      if (R_.t > 1.5) KH.reacting = null;
    } else if (R_.t > (R_.cmd === 'stand' || R_.cmd === 'duel' || R_.cmd === 'staff' || R_.cmd === 'deflect' || R_.cmd === 'anor' ? 1.6 : .4)) KH.reacting = null;
  }
  // thunder: each bolt falls where its foe is, a beat after the last
  for (let i = KH.bolts.length - 1; i >= 0; i--) {
    const b = KH.bolts[i]; b.t -= dt; if (b.t > 0) continue; KH.bolts.splice(i, 1);
    const tp = b.u ? tw(b.u.s, b.u.x, b.u.y + (b.u.boss ? b.u.tall * .55 : 1.1)) : b.p || tw(b.s, b.x, landAt(b.s, b.x)); zapFlash(tp, b.u && b.u.boss ? 4 : 2.6); vfxThunder(tp, b.u && b.u.boss ? 1.4 : 1);   // (where the lightning strikes)
    if (b.u && ukLive(b.u)) khHit(b.u, b.u.boss ? 12 : 9, true);
  }
  for (const u of URUKS.slice()) ukUpdate(u, dt * (KH.slowT > 0 ? .3 : 1));   // (Force Speed and Slow Time)
  updateOrbs(dt); updateKHFx(dt);
  // the reaction command: a berserker charging at you, or a boss's moment
  KH.react = null;
  if (play && !KH.reacting) {
    let bd = 4.5;
    for (const u of URUKS) {
      if (!ukLive(u) || Math.abs(u.y - P.y) > 2.5 && !u.anyY) continue; const d = Math.hypot(u.s - P.s, u.x - P.x);   /* (anyY: a boss whose moments come at any height, as Ancalagon's) */
      if (u.boss) { const c = (u.reactFn || bossReact)(u, d); if (c) { KH.react = { u, cmd: c }; break; } continue; }
      if (d < bd && u.state === 'atk' && u.atk === 'rush') { bd = d; KH.react = { u, cmd: 'repel' }; }   // (no takedown: it finished any dizzy foe in one blow)
    }
  }
  KH.targetT -= dt; if (KH.target && (!ukLive(KH.target) || KH.targetT <= 0)) KH.target = null;
  if (KH.boss && ukLive(KH.boss) && KH.boss.state !== 'intro' && KH.boss.plaza.near !== false) { KH.target = KH.boss; KH.targetT = 1; }   // a boss's gauge stays up
  // the squares: walk into one and its enemies come, in waves. Nothing locks: run, and they chase you as far as KH_CHASE beyond the square, then give up and
  // go back to where they landed, and there they wait for you to come back. A further wave only comes while you're there to fight it
  const Y = LV.layout && LV.layout.plazas ? LV.layout : { plazas: [] };
  for (const p of Y.plazas) {
    if (p.done) continue;
    const pd = Math.hypot(P.s - p.s, P.x - p.x), py = Math.abs(P.y - p.y);
    if (p.wave < 0) { if (play && pd < p.r - 1.5 && py < 4) { p.wave = 0; p.near = true; p.waveT = p.horde ? 0 : p.boss ? .2 : .7; banner(p.title, 1.6); S.orcGrunt(); } continue; }
    const was = p.near; p.near = p.near ? pd <= p.r + KH_CHASE && py <= 9 : pd < p.r + 5 && py < 4;
    if (was !== p.near && URUKS.some(u => u.plaza === p && ukLive(u))) {
      if (play) { banner(p.near ? 'THEY HAVE SEEN YOU!' : 'YOU HAVE GIVEN THEM THE SLIP', 1.4); if (p.near) S.orcGrunt(); }
      if (KH.boss && KH.boss.plaza === p) Music.mode = p.near ? 1 : 0;
    }
    if (p.horde) { updateHorde(p, dt); continue; }   // (the Deeping Wall's endless horde comes first)
    if (p.waveT > 0) { if (p.near) { p.waveT -= dt; if (p.waveT <= 0) { const w = p.waves[p.wave], a0 = rand(0, TAU); if (!khRoundReady(p, w)) p.waveT = .05; else w.forEach((k, i) => spawnUruk(k, p, a0 + i / w.length * TAU + rand(-.3, .3), i * .25)); } } }
    else if (p.eye && !URUKS.some(u => u.plaza === p)) { p.done = true; p.near = false; }   // (the hunters the Eye sent are beaten)
    else if (!URUKS.some(u => u.plaza === p)) {
      if (SIMMING && p.names && p.near) { console.log(`round ${p.names[p.wave]}: ${(gs.time - (p.roundT || 0)).toFixed(1)}s, ${(KH.godHits || 0) - (p.roundH || 0)} hits on Gandalf`); p.roundT = gs.time; p.roundH = KH.godHits || 0; }   // (testing: how each round went)
      if (p.wave + 1 < p.waves.length) { if (p.near) { p.wave++; p.waveT = 1.2; banner((p.names && p.names[p.wave]) || 'MORE ARE COMING!', p.names ? 2.2 : 1.2); } }
      else {
        p.done = true; p.near = false; S.check(); gs.cp = { s: p.s, x: p.x, y: p.y, t: gs.time, deaths: 0 };
        banner(p.boss ? (LV.winTitle || "HELM'S DEEP HOLDS!") : p.last ? 'MEDUSELD IS FREE! GO TO THE KING' : 'THEY ARE BEATEN!', 2.2); KH.hp = Math.min(KH.max, KH.hp + 30);
        if (p.boss) KH.winT = 2.4;
      }
    }
  }
  KH.plaza = Y.plazas.find(p => !p.done && p.wave >= 0 && p.near) || null;   // (the fight you're in, if any)
  if (KH.winT > 0 && play) { KH.winT -= dt; if (KH.winT <= 0) roamWin(LV.winTitle || "HELM'S DEEP HOLDS!"); }
  // Théoden, out on the steps of Meduseld once the last square is won: go to him to finish
  const th = KH.theoden, won = !!Y.hall && !!Y.plazas.length && Y.plazas[Y.plazas.length - 1].done;
  if (th) {
    th.m.root.visible = th.m.shadow.visible = won;
    if (won) {
      const dr = Y.hall.door, h = Math.atan2(P.x - dr.x, P.s - dr.s); place(th.m.root, dr.s, dr.x, landAt(dr.s, dr.x), h); tw(dr.s, dr.x, landAt(dr.s, dr.x) + .03, th.m.shadow.position);
      th.m.beacon.visible = true; th.m.star.position.y = HEROES.theoden.h + .9 + Math.sin(T * 2) * .15; skinPlay(th.m, 'idle');
      if (play && Math.hypot(P.s - dr.s, P.x - dr.x) < 2.4) { banner('THÉODEN KING', 2); roamWin('EDORAS IS SAVED!'); }
    }
  }
  // Gandalf's sword arm (built-in Gandalf; your own model swings with its own animations), his guard's glow, the White Wizard's light
  const own = !!(hob.skin && hob.skin.obj), pose = R_ ? SP.C1 : A ? (A.t / A.dur < .3 ? SP[['A0', 'B0', 'C0', 'A0', 'U0'][Math.min(A.n, 4)]] : SP[['A1', 'B1', 'C1', 'A1', 'U1'][Math.min(A.n, 4)]]) : KH.guardT > 0 ? SP.block : SP.guard;
  if (state === 'play' || state === 'win') applyPose(hob.armR, hob.body, KH.sword.g, pose, dt, 26, own);
  KH.ring.material.opacity = KH.guardT > 0 ? .55 : KH.rollT > 0 ? .25 : form ? .3 + Math.sin(T * 8) * .1 : 0;
  KH.ring.material.color.setHex(form ? 0xffffff : 0x9ad8ff); KH.ring.scale.setScalar(form ? 3.6 : 3);
  if (form && Math.random() < .5) fx.spawn(...tw(P.s + rand(-.4, .4), P.x + rand(-.4, .4), P.y + rand(.2, 1.8)).toArray(), 0, rand(.5, 1.5), 0, rand(.4, .8), .25, .05, [1, 1, 1], [.7, .85, 1], 0, 1);
}
const BOSS_COLS = ['#e02a2a', '#ff8a20', '#e8d030', '#40c840'];   // a boss's gauge: the bar on top green, then yellow, orange and red
function khHud() {
  const on = khOn() && state !== 'title' && state !== 'map' && state !== 'complete';
  const hud = document.getElementById('khhud'); hud.style.display = on ? 'flex' : 'none'; document.getElementById('khcmd').style.display = on ? 'block' : 'none';
  if (!on) { document.getElementById('khtarget').style.display = document.getElementById('khreact').style.display = 'none'; return; }
  document.getElementById('khHP').style.width = (KH.hp / KH.max * 100) + '%'; document.getElementById('khMP').style.width = (KH.mp / KH.maxMp * 100) + '%';
  const dv = document.getElementById('khDV'); dv.style.width = KH.drive + '%'; dv.parentNode.classList.toggle('full', KH.drive >= 100 && KH.form <= 0); dv.parentNode.classList.toggle('form', KH.form > 0);
  const tg = KH.target, te = document.getElementById('khtarget'); te.style.display = tg ? 'flex' : 'none'; te.classList.toggle('boss', !!(tg && tg.boss));
  if (tg) {
    document.getElementById('khTName').textContent = tg.name; const f = document.getElementById('khTHP'), pips = document.getElementById('khTPips');
    if (tg.boss) {
      const per = tg.max / tg.bars, idx = Math.max(0, Math.ceil(Math.max(0, tg.hp) / per) - 1), fill = Math.max(0, tg.hp - idx * per) / per;
      f.style.width = fill * 100 + '%'; f.style.background = BOSS_COLS[Math.min(idx, 3)]; f.parentNode.style.background = idx > 0 ? BOSS_COLS[Math.min(idx - 1, 3)] : '#200808'; pips.textContent = '◆'.repeat(idx);
    } else { f.style.width = Math.max(0, tg.hp / tg.max * 100) + '%'; f.style.background = ''; f.parentNode.style.background = ''; pips.textContent = ''; }
  }
  const rc = KH.react && state === 'play'; document.getElementById('khreact').style.display = rc ? 'block' : 'none';
  if (rc) document.getElementById('khRName').textContent = KH_REACT[KH.react.cmd];
  // the command menu, Kingdom Hearts II's: the cursor on the command K will do, and the list it opens beside it
  const form = KH.form > 0, list = KH.sub ? khSubList(KH.sub) : null;
  const dim = c => c.id === 'M' ? KH.mp < 8 : c.id === 'I' ? !(KH.items.potion + KH.items.ether) : c.id === 'D' ? KH.drive < 100 || form : false;
  const subRow = (o, i) => { const sp = KH.sub === 'magic', cost = sp ? khCost(o) : 0, n = KH.sub === 'items' ? KH.items[o.id] : null, off = sp ? KH.mp < cost : n === 0;
    return `<div class="r${i === KH.subCur ? ' sel' : ''}${off ? ' dim' : ''}">${o.name}<small>${sp ? cost + ' MP' : n !== null ? '×' + n : ''}</small></div>`; };
  const sig = [KH.cur, KH.sub, KH.subCur, Math.floor(KH.mp / 4), KH.items.potion, KH.items.ether, KH.drive >= 100, form, ...KH_MENU.map(c => (KH.cmdT[c.id] || 0) > 0)].join();
  if (sig !== khHud.sig) {
    khHud.sig = sig;
    document.getElementById('khcmd').innerHTML = `<div class="t">COMMAND<small class="kOnly">Q ▲ E ▼ · K</small></div>` +
      KH_MENU.map((c, i) => `<div class="r${i === KH.cur && !KH.sub ? ' sel' : i === KH.cur ? ' open' : ''}${dim(c) ? ' dim' : ''}${(KH.cmdT[c.id] || 0) > 0 ? ' on' : ''}">${c.name}${c.sub ? '<small>▸</small>' : ''}</div>`).join('') +
      (list ? `<div class="khsub"><div class="t">${KH_MENU[KH.cur].name}<small class="kOnly">⌫ ◂</small></div>${list.map(subRow).join('')}</div>` : '');
  }}
document.getElementById('khreact').addEventListener('pointerdown', e => { e.preventDefault(); hit.TReact = true; });
addEventListener('wheel', e => { if (LV && LV.kh && state === 'play') hit[e.deltaY < 0 ? 'WheelUp' : 'WheelDown'] = true; }, { passive: true });   // (the mouse wheel moves round the command menu)
THEMES.rivfable = natTheme({
  wallTex: TX.rock, floorTex: TX.moss, tint: [.9, .95, .85], door: 0xd8c890,
  env: { sky: [0x2a5a8a, 0x6a9ab8, 0xf0dcb0, 0xffd090], fog: [70, 320], fogC: 0xb8c8b8, amb: [0x7a7a68, .55], hemi: [0xfff4e0, 0x2a4a22, .72], sun: [0xffe0b0, 1], east: [0xffc070, .3], cloud: 0xffffff, sunDir: [-70, 60, 80] },
  orc: MT_ORC,
  scenery(L) { buildRivFable(L, this); },
});
// a level looked over (testing: &qa=1): walls with nothing to see, ground under things it's meant to hold up, the way from square to square, and every bridge walked both ways
function qaScan() {
  scene.updateMatrixWorld(true); const rc = new THREE.Raycaster(), Y = LV.layout || {}, vis = []; scene.traverse(o => { if (o.isMesh && !o.isSprite) { let p = o, v = true; while (p) { if (!p.visible) v = false; p = p.parent; } if (v) vis.push(o); } });
  const boxes = vis.map(o => { if (o.isInstancedMesh) return null; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); return o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); });
  const ground = (s, x) => Math.max(TERR ? terrainAt(s, x, true) : -99, groundBelow(s, x, 60) > -50 ? 0 : -99), inst = []; const M = new THREE.Matrix4();
  vis.forEach((o, i) => { if (!o.isInstancedMesh) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); for (let k = 0; k < o.count; k++) { o.getMatrixAt(k, M); M.premultiply(o.matrixWorld); inst.push(o.geometry.boundingBox.clone().applyMatrix4(M)); } });
  // invisible walls: a wall whose box no mesh's vertex is anywhere near
  const cell = new Map(), key = (a, b) => Math.floor(a / 2) * 70001 + Math.floor(b / 2), v = new V3(), m4 = new THREE.Matrix4();
  const add = p => { const k = key(p.x, p.z); let c = cell.get(k); if (!c) cell.set(k, c = [p.y, p.y, 0]); if (p.y < c[0]) c[0] = p.y; if (p.y > c[1]) c[1] = p.y; c[2]++; (c.a = c.a || []).push(p.y); };
  for (const o of vis) { const n = o.name || ''; const pa = o.geometry.attributes.position; if (!pa) continue; if (TERR && pa.count === TERR.w * TERR.h) continue; const ix = o.geometry.index, tn = (ix ? ix.count : pa.count) / 3; const reps = o.isInstancedMesh ? o.count : 1; if (tn * reps > 1.6e6) continue;
    for (let r = 0; r < reps; r++) { if (o.isInstancedMesh) { o.getMatrixAt(r, m4); m4.premultiply(o.matrixWorld); } else m4.copy(o.matrixWorld); for (let t = 0; t < tn; t++) { const P3 = [0, 1, 2].map(q => new V3().fromBufferAttribute(pa, ix ? ix.getX(t * 3 + q) : t * 3 + q).applyMatrix4(m4)); const e = Math.max(P3[0].distanceTo(P3[1]), P3[1].distanceTo(P3[2]), P3[2].distanceTo(P3[0])); if (e > 260) continue; const nn = Math.min(14, Math.max(1, Math.ceil(e / 1.5))); for (let a = 0; a <= nn; a++) for (let b = 0; a + b <= nn; b++) add(v.copy(P3[0]).multiplyScalar(1 - (a + b) / nn).addScaledVector(P3[1], a / nn).addScaledVector(P3[2], b / nn)); } } }
  const bad = []; let nW = 0; for (const b of solids) { if (!b.on || b.kind !== 'wall') continue; const gs0 = (b.s0 + b.s1) / 2, gx = (b.x0 + b.x1) / 2, gy = TERR ? terrainAt(gs0, gx, true) : 0; if (b.y1 < gy + .5) continue; nW++; const lo = Math.max(b.y0, gy) + .15, hi = Math.min(b.y1, Math.max(b.y0, gy) + 2.4); let hit_ = 0, tot = 0; for (let a = 0; a <= 2; a++) for (let c = 0; c <= 2; c++) { tot++; const q = tw(lerp(b.s0, b.s1, a / 2), lerp(b.x0, b.x1, c / 2), 0); let ok = false; for (let i = -1; i <= 1 && !ok; i++) for (let j = -1; j <= 1 && !ok; j++) { const e = cell.get(key(q.x + i * 1.2, q.z + j * 1.2)); if (e && e.a.some(y => y > lo - .1 && y < hi + .5)) ok = true; } if (ok) hit_++; } if (hit_ / tot < .4) bad.push(`${gs0.toFixed(0)},${gx.toFixed(0)} ${(b.s1 - b.s0).toFixed(1)}x${(b.x1 - b.x0).toFixed(1)} y${(b.y0).toFixed(0)}..${b.y1.toFixed(0)} g${gy.toFixed(0)}`); }
  console.log(`QA ${LV.name}: ${nW} walls, ${bad.length} with nothing to see: ${bad.slice(0, 14).join(' | ')}`);
  // things standing in the air: an instanced or single mesh's foot well over the ground with nothing under it
  if (TERR) { const fl = []; const see = (bx, n) => { const w = bx.max.x - bx.min.x, h = bx.max.y - bx.min.y, d = bx.max.z - bx.min.z; if (Math.max(w, h, d) > 26 || Math.max(w, h, d) < .9) return; const c = bx.getCenter(v), q = toTrack(c); if (Math.abs(q.s) > 78 || Math.abs(q.x) > 78) return; const g0 = Math.max(terrainAt(q.s, q.x, true), groundBelow(q.s, q.x, bx.min.y + .6)); if (bx.min.y - g0 < 1.2) return; let under = false; for (let i = -1; i <= 1 && !under; i++) for (let j = -1; j <= 1 && !under; j++) { const e = cell.get(key(c.x + i * 1.6, c.z + j * 1.6)); if (e && e.a.some(y => y < bx.min.y - .02 && y > bx.min.y - 1.2)) under = true; } if (!under) fl.push(`${n} ${q.s.toFixed(0)},${q.x.toFixed(0)} foot ${bx.min.y.toFixed(1)} over ${g0.toFixed(1)} size ${w.toFixed(1)}x${h.toFixed(1)}x${d.toFixed(1)}`); };
    inst.forEach(b => see(b, 'i')); vis.forEach((o, i) => { if (boxes[i]) see(boxes[i], o.name || o.geometry.type); }); console.log(`QA ${LV.name}: ${fl.length} things in the air: ${fl.slice(0, 10).join(' | ')}`); }
  // the way between squares: how steep, and what's across it
  const stops = [LV.start && [LV.start[0], LV.start[1]], ...(Y.plazas || []).map(p => [p.s, p.x])].filter(Boolean), W_ = Y.path && Y.path.length > 4 ? Y.path.map(p => [p[0], p[1]]) : null, way = W_ || []; if (!W_) for (let i = 0; i + 1 < stops.length; i++) for (let t = 0; t < 1; t += .5 / Math.hypot(stops[i + 1][0] - stops[i][0], stops[i + 1][1] - stops[i][1])) way.push([lerp(stops[i][0], stops[i + 1][0], t), lerp(stops[i][1], stops[i + 1][1], t)]);
  const top = (s, x) => Math.max(terrainAt(s, x), SPANS ? spanAt(s, x, 1e9) : -1e9) + 3;   // (from over a bridge's deck where there is one, not the riverbed under it)
  const pr = []; if (TERR) way.forEach(([s, x], i) => { if (!i) return; const a = groundBelow(way[i - 1][0], way[i - 1][1], top(way[i - 1][0], way[i - 1][1])), g = groundBelow(s, x, top(s, x)); if (Math.abs(g - a) > .9) pr.push(`step ${(g - a).toFixed(1)} at ${s.toFixed(0)},${x.toFixed(0)}`); for (const b of solidsNear(s, x)) if (b.on && b.kind === 'wall' && s + .2 > b.s0 && s - .2 < b.s1 && x + .2 > b.x0 && x - .2 < b.x1 && b.y0 < g + 1.2 && b.y1 > g + .5) pr.push(`wall across at ${s.toFixed(0)},${x.toFixed(0)}`); });
  console.log(`QA ${LV.name}: the way has ${pr.length} problems: ${[...new Set(pr)].slice(0, 12).join(' | ')}`);
  // every bridge, walked over both ways at three places across it
  if (SPANS) { const keep = [P.s, P.x, P.y], out = []; cheats.god = true; for (const b of SPANS.filter(b => !b.end)) for (const dir of [0, 1]) for (const off of [-1.4, 0, 1.4]) { const A = dir ? [b.s1, b.x1] : [b.s0, b.x0], B = dir ? [b.s0, b.x0] : [b.s1, b.x1], ux = (B[0] - A[0]) / b.L, uy = (B[1] - A[1]) / b.L, st = [A[0] - ux * 3 - uy * off, A[1] - uy * 3 + ux * off], en = [B[0] + ux * 2.5 - uy * off, B[1] + uy * 2.5 + ux * off]; P.s = st[0]; P.x = st[1]; P.y = terrainAt(st[0], st[1]) + .1; P.vs = P.vx = P.vy = 0; gs.falls = 0; let low = 99, t = 0, done = false; for (; t < 60 * 14 && !done; t++) { WALKTO = en; step(1 / 60, true); const g = deckAt(P.s, P.x, P.y + 2); if (g > NO_DECK) low = Math.min(low, P.y - g); if (Math.hypot(P.s - en[0], P.x - en[1]) < 1.2) done = true; } if (!done || gs.falls || low < -.3) out.push(`bridge ${b.ia}-${b.ib}${dir ? ' back' : ''} off ${off}: ${done ? 'crossed' : 'STUCK at ' + P.s.toFixed(1) + ',' + P.x.toFixed(1) + ',' + P.y.toFixed(1)} falls ${gs.falls} lowest ${low.toFixed(2)}`); } WALKTO = null; [P.s, P.x, P.y] = keep; console.log(`QA ${LV.name}: ${SPANS.length} bridges walked 6 ways each, ${out.length} problems: ${out.slice(0, 12).join(' | ')}`); }
}
