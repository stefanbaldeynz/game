'use strict';
// =====================================================================
//  WEATHERTOP: a lightsaber duel with the Witch-king
//  Gandalf: SPIN = swing (a three-hit combo, the third an overhead), FIRE = Force push, blocks by himself when not attacking.
//  The Witch-king: sword combos, lunges, Force push, and later a thrown saber, lightning and grip.
// =====================================================================
const ARENA_R = 13.4;
// A lightsaber, drawn the way Jedi Outcast draws them: the blade is a strip that always faces the camera, a coloured glow
// with a white-hot core down the middle, and a swing leaves a fading smear of light behind it. The pictures are Jedi Outcast's
// own when they've been copied into sabers/ (see its README), and painted here otherwise.
const SABERS = [], SABER_TEX = {};
const saberTex = (key, fallback) => SABER_TEX[key] || SABER_TEX[fallback] || (SABER_TEX[fallback] = mkTex(16, 64, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, 0), core = fallback === 'core';
  for (const [u, a] of core ? [[0, 0], [.3, .6], [.5, 1], [.7, .6], [1, 0]] : [[0, 0], [.25, .25], [.5, 1], [.75, .25], [1, 0]]) gr.addColorStop(u, `rgba(255,255,255,${a})`);
  g.fillStyle = gr; g.fillRect(0, 0, w, h); const fade = g.createLinearGradient(0, 0, 0, h); fade.addColorStop(0, 'rgba(0,0,0,1)'); fade.addColorStop(.12, 'rgba(0,0,0,0)'); fade.addColorStop(.88, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = fade; g.fillRect(0, 0, w, h);
}, false), SABER_TEX[fallback].magFilter = SABER_TEX[fallback].minFilter = THREE.LinearFilter, SABER_TEX[fallback]);
function makeSaber(col, red) {
  const g = new THREE.Group();
  part(GEO.cyl, lam(0x2a2a30, { emissive: 0x0a0a0c }), g, 0, 0, 0, .04, .3, .04); part(GEO.cyl, lam(0xb8bcc8), g, 0, .16, 0, .05, .05, .05);
  const blade = new THREE.Group(); blade.position.y = .18; g.add(blade);
  const tip = glowSprite(col, .5, .7); tip.position.y = 1.3; blade.add(tip);
  const quad = n => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3)); return geo; };
  const mat = (c, vc) => new THREE.MeshBasicMaterial({ color: c, vertexColors: !!vc, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const strip = (geo, m) => { const s = new THREE.Mesh(geo, m); s.frustumCulled = false; s.visible = false; s.renderOrder = 5; scene.add(s); return s; };
  const TRAIL = 12, tg = quad(TRAIL * 2), ti = []; for (let i = 0; i < TRAIL - 1; i++) { const a = i * 2; ti.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } tg.setIndex(ti);
  const qi = [0, 1, 2, 1, 3, 2];
  const S = { g, blade, col, red, len: 1.3, on: 1, hist: [], base: new V3(), tip: new V3(), speed: 0,
    glow: strip(quad(4).setIndex(qi), mat(col)), core: strip(quad(4).setIndex(qi), mat(0xffffff)), trail: strip(tg, mat(col, true)), TRAIL };
  SABERS.push(S); return S;
}
const worldVisible = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
// every frame, after the camera has moved: lay the blade strips along each blade, facing the camera, and the trail behind
function updateSabers(dt) {
  for (const S of SABERS) {
    const on = worldVisible(S.g) && S.blade.scale.y > .02;
    S.glow.visible = S.core.visible = S.trail.visible = on; if (!on) { S.hist.length = 0; continue; }
    const pb = S.base.clone(), pt = S.tip.clone();
    S.blade.localToWorld(S.base.set(0, 0, 0)); S.blade.localToWorld(S.tip.set(0, S.len, 0));
    S.speed = dt > 0 ? pt.distanceTo(S.tip) / dt : 0;
    if (pt.distanceTo(S.tip) > 1.5 || pb.distanceTo(S.base) > 1.5) { S.hist.length = 0; S.speed = 0; }   // it jumped (put in a hand, a respawn): no smear across the sky
    const ax = _a.subVectors(S.tip, S.base), L = ax.length(); ax.divideScalar(L || 1);
    const side = _b.subVectors(camera.position, S.base).cross(ax).normalize();
    const lay = (mesh, w, ext, map) => {
      const p = mesh.geometry.attributes.position, uv = mesh.geometry.attributes.uv;
      const b0 = _c.copy(S.base).addScaledVector(ax, -ext), t0 = _d.copy(S.tip).addScaledVector(ax, ext);
      p.setXYZ(0, b0.x - side.x * w, b0.y - side.y * w, b0.z - side.z * w); p.setXYZ(1, b0.x + side.x * w, b0.y + side.y * w, b0.z + side.z * w);
      p.setXYZ(2, t0.x - side.x * w, t0.y - side.y * w, t0.z - side.z * w); p.setXYZ(3, t0.x + side.x * w, t0.y + side.y * w, t0.z + side.z * w);
      uv.setXY(0, 0, 0); uv.setXY(1, 1, 0); uv.setXY(2, 0, 1); uv.setXY(3, 1, 1); p.needsUpdate = uv.needsUpdate = true;
      if (mesh.material.map !== map) { mesh.material.map = map; mesh.material.needsUpdate = true; }
    };
    // Jedi Outcast's pictures are already coloured (and dim), so they're drawn white and boosted; the painted ones take the blade's colour
    const k = S.red ? 'red' : 'blue', jo = !!SABER_TEX[k + '_line'], flick = 1 + Math.sin(T * 60 + S.col) * .04;
    if (jo !== S.jo) { S.jo = jo; if (jo) { S.glow.material.color.setRGB(2.2, 2.2, 2.2); S.core.material.color.setRGB(1.4, 1.4, 1.4); } else S.glow.material.color.setHex(S.col); }
    lay(S.glow, (jo ? .45 : .2) * flick, jo ? .3 : .14, saberTex(k + '_glow2', 'glow')); lay(S.core, jo ? .085 : .05, jo ? .06 : .03, saberTex(k + '_line', 'core'));
    // the trail: where the blade has been over the last few frames, fading out
    S.hist.unshift({ b: S.base.clone(), t: S.tip.clone() }); if (S.hist.length > S.TRAIL) S.hist.pop();
    const tp = S.trail.geometry.attributes.position, tc = S.trail.geometry.attributes.color, tu = S.trail.geometry.attributes.uv, n = S.hist.length;
    const swing = clamp((S.speed - 4) / 10, 0, 1);
    for (let i = 0; i < S.TRAIL; i++) {
      const h = S.hist[Math.min(i, n - 1)], f = swing * (1 - i / (S.TRAIL - 1)) * .7;
      tp.setXYZ(i * 2, h.b.x, h.b.y, h.b.z); tp.setXYZ(i * 2 + 1, h.t.x, h.t.y, h.t.z);
      tc.setXYZ(i * 2, f, f, f); tc.setXYZ(i * 2 + 1, f, f, f); tu.setXY(i * 2, i / (S.TRAIL - 1), 0); tu.setXY(i * 2 + 1, i / (S.TRAIL - 1), 1);
    }
    tp.needsUpdate = tc.needsUpdate = tu.needsUpdate = true;
    if (S.trail.material.map !== (SABER_TEX.blurglow || null)) { S.trail.material.map = SABER_TEX.blurglow || null; S.trail.material.needsUpdate = true; }
    S.trail.visible = swing > 0;
  }
  updateSaberHum();
}
// the hum: Jedi Outcast's loop, louder and higher as the blade swings, one for each saber that's lit
function updateSaberHum() {
  if (!AC || AC.state !== 'running' || !SAMPLES.saberhum1) return;
  for (const S of SABERS) {
    const on = worldVisible(S.g) && S.blade.scale.y > .5 && state !== 'paused';
    if (on && !S.hum) { S.hum = playSample('saberhum1', 0); if (S.hum) S.hum.s.loop = true; }
    if (!S.hum) continue;
    const d = S.base.distanceTo(camera.position), v = on ? clamp(1.6 / Math.max(1, d * .35), 0, .5) * (1 + clamp(S.speed / 20, 0, 1)) : 0;
    S.hum.g.gain.setTargetAtTime(v, AC.currentTime, .05); S.hum.s.playbackRate.setTargetAtTime(1 + clamp(S.speed / 40, 0, .25), AC.currentTime, .05);
    if (!on && S.hum.g.gain.value < .01) { S.hum.s.stop(); S.hum = null; }
  }
}
function makeWitchKing(slot = 'witchking') {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const CL = lam(0x121014, { emissive: 0x050407 }), CL2 = lam(0x1a181e, { side: THREE.DoubleSide }), MET = lam(0x3a3a42, { emissive: 0x0c0c10 });
  part(new THREE.ConeGeometry(.8, 2.4, 12, 1, true), CL2, body, 0, 1.2, 0);
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, t = part(GEO.cone, CL2, body, Math.cos(a) * .74, .14, Math.sin(a) * .74, .14, .5, .07); t.rotation.set(Math.PI, -a, 0); }
  part(GEO.sph, MET, body, 0, 2.12, 0, .48, .34, .36);                                                   // armoured shoulders
  for (const sx of [-1, 1]) part(GEO.sph, MET, body, sx * .46, 2.16, 0, .2, .16, .2);
  const head = new THREE.Group(); head.position.set(0, 2.55, .02); body.add(head);
  part(new THREE.CylinderGeometry(.25, .28, .5, 10), MET, head, 0, 0, 0);
  part(GEO.sph, bas(0x000000), head, 0, -.05, .13, .2, .24, .14);
  for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, sp = part(GEO.cone, MET, head, Math.cos(a) * .24, .42, Math.sin(a) * .24, .05, .5, .05); sp.rotation.set(Math.sin(a) * .25, 0, -Math.cos(a) * .25); }   // the crown of spikes
  const eyes = [-.08, .08].map(x => part(GEO.sph, bas(0xff5a1a), head, x, 0, .26, .035, .02, .02));
  const cape = part(new THREE.PlaneGeometry(1.2, 2.2), CL2, body, 0, 1.1, -.4); cape.rotation.x = .12;
  const mkArm = sx => { const g = new THREE.Group(); g.position.set(sx * .5, 2.08, 0); body.add(g); part(new THREE.CylinderGeometry(.1, .2, .85, 7), CL, g, 0, -.4, 0); part(GEO.sph, MET, g, 0, -.84, 0, .1, .1, .1); return g; };
  const armL = mkArm(-1), armR = mkArm(1);
  const saber = makeSaber(0xff2a1a, true); saber.g.position.set(0, -.86, .05); armR.add(saber.g);
  const handGlow = glowSprite(0x9ab8ff, 1, 0); handGlow.position.set(0, -.9, .1); armL.add(handGlow);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(.8, 14), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .5, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
  root.scale.setScalar(1.05); root.visible = shadow.visible = false; scene.add(root);
  const M = { root, body, head, armL, armR, saber, handGlow, eyes, shadow, cape }; addSkin(M, slot, body, root, [saber.g, handGlow]); return M;
}
// the Witch-king's lightning: a few jagged lines redrawn every frame
function makeBolts() {
  const list = [];
  for (let k = 0; k < 3; k++) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(16 * 3), 3)); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: k ? 0x9ab8ff : 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); l.frustumCulled = false; l.visible = false; scene.add(l); list.push(l); }
  return list;
}
function drawBolts(list, a, b, on) {
  for (const l of list) {
    l.visible = on; if (!on) continue;
    const pa = l.geometry.attributes.position;
    for (let i = 0; i < 16; i++) { const u = i / 15, j = Math.sin(u * Math.PI) * .55; pa.setXYZ(i, lerp(a.x, b.x, u) + rand(-j, j), lerp(a.y, b.y, u) + rand(-j, j), lerp(a.z, b.z, u) + rand(-j, j)); }
    pa.needsUpdate = true;
  }
}
const duel = { g: null, wk: null, bolts: null, gSaber: null, stance: 1 };
// poses for a sword arm: [arm x, arm z, body twist, saber tilt]
const SP = {
  guard: [-1.05, -.35, .15, .9], A0: [-1.35, -1.7, -.7, 1.2], A1: [-1.25, .7, .8, 1.3], B0: [-1.3, .8, .8, 1.25], B1: [-1.2, -1.6, -.7, 1.2],
  C0: [-3.0, -.25, .1, .6], C1: [-.55, -.1, .1, 1.5], lock: [-1.5, -.2, 0, 1.15], cast: [-1.6, .1, 0, .9], block: [-1.2, .15, .25, .5],
  U0: [-.35, -.4, .35, 1.7], U1: [-2.7, .25, -.25, .6],
};
// Jedi Outcast-style swings: which way you're moving when you swing picks the cut, each with its own pose and model animation
const DIR_POSE = { T: 'C', L: 'A', R: 'B', B: 'U' };
const CLIPS = { gandalf: { T: 'attack_c', L: 'attack_a', R: 'attack_b', B: 'attack_e' }, witchking: { T: 'attack_c', L: 'attack_a', R: 'attack_b', B: 'attack_d' } };
// and three stances, as in Jedi Outcast: fast swings chain but are easily parried, strong ones are slow and smash through a guard
const STANCES = [
  { name: 'FAST', col: '#6ac8ff', dur: .3, dmg: 3, chain: 3, parry: .7, guard: 1, knock: 1.5 },
  { name: 'MEDIUM', col: '#ffd84a', dur: .42, dmg: 5, chain: 2, parry: .45, guard: 1, knock: 2.5 },
  { name: 'STRONG', col: '#ff6a4a', dur: .62, dmg: 10, chain: 1, parry: .15, guard: 2.5, knock: 5 },
];
function swingPose(atk) { const u = atk.t / atk.dur, k = DIR_POSE[atk.dir] || 'A', a = SP[k + '0'], b = SP[k + '1'], g = SP.guard; if (u < .3) return lerpPose(g, a, smooth(u / .3)); if (u < .55) return lerpPose(a, b, smooth((u - .3) / .25)); return lerpPose(b, g, smooth((u - .55) / .45)); }
// with your own models: the saber goes in the model's sword hand (the bone named in MODEL_SLOTS), so it swings with its animations
function saberToBone(sab, M) {
  const K = M.skin, cfg = K && MODEL_SLOTS[K.slot]; if (!K || !K.obj || !cfg || !cfg.saberBone || sab.boned === K.obj) return;
  let bone = null; K.obj.traverse(o => { if (!bone && o.name === cfg.saberBone) bone = o; }); if (!bone) return;
  bone.add(sab.g); sab.boned = K.obj; K.obj.updateMatrixWorld(true);
  const ws = bone.getWorldScale(new V3()), rs = M.root ? M.root.getWorldScale(new V3()).x : 1;
  sab.g.position.set(0, 0, 0); sab.g.rotation.set(...(cfg.saberRot || [0, 0, 0])); sab.g.scale.setScalar(rs / ws.x);
}
// play one of the model's own clips once, fitted to how long the move takes; ordinary animations wait until it's done
function skinClip(M, name, dur) {
  const K = M && M.skin; if (!K || !K.mixer || !name) return false;
  const clip = LOADED[K.slot].animations.find(a => a.name === name); if (!clip) return false;
  const a = K.mixer.clipAction(clip); a.loop = THREE.LoopOnce; a.clampWhenFinished = true; a.timeScale = clip.duration / Math.max(.05, dur);
  const prev = K.curAct; a.reset().fadeIn(.06).play(); if (prev && prev !== a) prev.fadeOut(.06);
  K.curAct = a; K.cur = 'clip'; K.holdT = T + dur; return true;
}
const lerpPose = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
function applyPose(arm, body, saberG, p, dt, k = 30, own) { arm.rotation.x = damp(arm.rotation.x, p[0], k, dt); arm.rotation.z = damp(arm.rotation.z, p[1], k, dt); body.rotation.y = own ? 0 : damp(body.rotation.y, p[2], k, dt); saberG.rotation.x = damp(saberG.rotation.x, p[3], k, dt); }
function setupDuel() {
  if (!duel.wk) { duel.wk = { m: makeWitchKing() }; duel.bolts = makeBolts(); duel.gSaber = makeSaber(0x3a8aff); duel.gSaber.g.position.set(0, -.42, .04); hob.armR.add(duel.gSaber.g); }
  const on = !!(LV && LV.duel);
  hob.staff.visible = !on; duel.gSaber.g.visible = on; duel.wk.m.root.visible = duel.wk.m.shadow.visible = false; drawBolts(duel.bolts, null, null, false);
  document.getElementById('tSpin').firstChild.textContent = on ? 'SWING' : 'SPIN'; document.getElementById('tFire').firstChild.textContent = on ? 'PUSH' : 'FIRE'; document.getElementById('tRk').style.display = on ? 'none' : '';
  if (!on) return;
  duel.phaseHP = 100; duel.started = false; resetDuel();
}
function resetDuel() {
  const W = duel.wk;
  Object.assign(W, { s: 7, x: 0, h: Math.PI, hp: duel.phaseHP, state: duel.started ? 'circle' : 'intro', t: 0, cd: 1.6, atk: null, guard: 0, kvs: 0, kvx: 0, combo: 0, flash: 0, circleDir: 1, thrown: null, saberOn: duel.started ? 1 : 0 });
  Object.assign(duel, { gHP: 100, gF: 100, atk: null, comboT: 0, gkvs: 0, gkvx: 0, held: 0, grip: 0, lock: null, lightT: 0, hurtFlash: 0, mash: false, recoil: 0 });
  duel.gSaber.blade.scale.y = 1;
}
const duelOn = () => LV && LV.duel && duel.wk;
function phaseOf(hp) { return hp > 66 ? 1 : hp > 33 ? 2 : 3; }
function gBusy() { return duel.held > 0 || duel.grip > 0 || duel.lock; }
function gBlocking() { const W = duel.wk; return !duel.atk && !gBusy() && W && angDiff(P.heading, Math.atan2(W.x - P.x, W.s - P.s)) < 1.3 && Math.abs(angDiff(P.heading, Math.atan2(W.x - P.x, W.s - P.s))) < 1.3; }
function hurtG(dmg, knock, kind) {
  if (state !== 'play' || cheats.god) { if (cheats.god) { duel.hurtFlash = .2; } return; }
  duel.gHP -= dmg; duel.hurtFlash = .3; cam.shake = Math.max(cam.shake, .3 + dmg * .02); S.hurt();
  sparks(tw(P.s, P.x, P.y + 1.1), 14, 4, [1, .6, .4], [1, .2, .1]);
  const W = duel.wk, ds = P.s - W.s, dx = P.x - W.x, d = Math.hypot(ds, dx) || 1;
  if (knock) { duel.gkvs = ds / d * knock; duel.gkvx = dx / d * knock; }
  if (kind === 'down') duel.held = .8;
  duel.atk = null;
  if (duel.gHP <= 0) { duel.gHP = 0; P.invT = 0; gs.phial = 0; gs.superT = 0; die('hit'); }
}
function hurtW(dmg, stun) {
  const W = duel.wk; if (W.state === 'defeat' || W.state === 'intro') return;
  W.hp = Math.max(0, W.hp - dmg); W.flash = .2; S.screech(); cam.shake = Math.max(cam.shake, .2);
  sparks(tw(W.s, W.x, 1.6), 16, 5, [1, .5, .3], [1, .1, .05]);
  if (W.hp <= 0) { W.state = 'defeat'; W.t = 0; W.atk = null; banner('THE WITCH-KING FALLS!', 2.4); S.roar(); return; }
  const ph = phaseOf(W.hp); if (ph > phaseOf(W.hp + dmg)) { duel.phaseHP = W.hp; W.special = ph === 2 ? 'light' : 'grip'; banner(ph === 2 ? 'HE CALLS ON DARKER POWERS!' : 'THE WITCH-KING IS ENRAGED!', 1.8); if (stun) stun = Math.min(stun, .4); }
  if (stun) { W.state = 'stagger'; W.t = 0; W.stunT = stun; W.atk = null; }
}
// where the blades meet: the closest points of the two blades (or between the two of them, if a blade isn't out)
function clashAt() {
  const W = duel.wk, a = duel.gSaber, b = W.m.saber;
  if (!a.base.lengthSq() || !b.base.lengthSq() || !worldVisible(b.g)) return tw((P.s + W.s) / 2, (P.x + W.x) / 2, 1.5);
  const d1 = _a.subVectors(a.tip, a.base), d2 = _b.subVectors(b.tip, b.base), r = _c.subVectors(a.base, b.base);
  const A = d1.dot(d1), E = d2.dot(d2), F = d2.dot(r), C = d1.dot(r), B = d1.dot(d2), den = A * E - B * B;
  let s = den > 1e-6 ? clamp((B * F - C * E) / den, 0, 1) : 0, u = (B * s + F) / E; if (u < 0 || u > 1) { u = clamp(u, 0, 1); s = clamp((B * u - C) / A, 0, 1); }
  return a.base.clone().addScaledVector(d1, s).lerp(b.base.clone().addScaledVector(d2, u), .5);
}
// Gandalf's side: called from updatePlayer when the buttons are pressed
// which cut: moving towards him (or standing) is an overhead, sideways a slash from that side, backing off an upward cut
function swingDir() { return Math.abs(inp.x) > .4 ? (inp.x > 0 ? 'R' : 'L') : inp.z < -.4 ? 'B' : 'T'; }
function newSwing(n) {
  const st = STANCES[duel.stance], dir = n && duel.atk ? ({ T: 'L', L: 'R', R: 'T', B: 'T' })[duel.atk.dir] : swingDir();   // a chain goes round the cuts
  const a = { n, dir, t: 0, dur: st.dur * (dir === 'T' ? 1.15 : 1), hit: false, next: false, st };
  if (skinClip(hob, CLIPS.gandalf[dir], a.dur)) a.clip = true;
  S.saberSwing(); return a;
}
function duelSwing() {
  if (gBusy() || state !== 'play' || duel.recoil > 0) return;
  if (duel.atk) { if (duel.atk.t > duel.atk.dur * .45 && duel.atk.n < duel.atk.st.chain - 1 && !duel.atk.next) duel.atk.next = true; return; }
  duel.atk = newSwing(0);
}
function duelStance() {
  if (!duelOn()) return;
  duel.stance = (duel.stance + 1) % STANCES.length; S.saberOff(.35);
  banner(STANCES[duel.stance].name + ' STANCE', .8);
}
function duelPush() {
  if (gBusy() || state !== 'play') return;
  if (duel.gF < 35) { S.click(); banner('NOT ENOUGH FORCE', .8); return; }
  duel.gF -= 35; S.forcePush(); P.fireAnim = .35;
  const W = duel.wk, ds = W.s - P.s, dx = W.x - P.x, d = Math.hypot(ds, dx) || 1;
  for (let k = 0; k < 24; k++) { const u = rand(0, 1), a = P.heading + rand(-.5, .5); fx.spawn(...tw(P.s + Math.cos(a) * u * 6, P.x + Math.sin(a) * u * 6, 1.2).toArray(), Math.cos(a) * 3, 0, Math.sin(a) * 3, .4, .4, .2, [.7, .85, 1], [.4, .6, 1]); }
  if (d > 9 || Math.abs(angDiff(P.heading, Math.atan2(dx, ds))) > 1) return;
  const casting = W.atk && ['light', 'grip', 'throw', 'lunge'].includes(W.atk.type);
  W.kvs = ds / d * 10; W.kvx = dx / d * 10;
  if (casting || phaseOf(W.hp) < 3) { W.state = 'stagger'; W.t = 0; W.stunT = casting ? 1.1 : .6; if (W.atk && W.atk.type === 'throw' && W.thrown) W.thrown.back = true; W.atk = null; banner(casting ? 'INTERRUPTED!' : 'PUSHED BACK!', .9); }
}
function startLock() {
  const W = duel.wk; duel.lock = { m: .5, t: 0 }; W.state = 'lock'; W.atk = null; duel.atk = null;
  banner('SABER LOCK! MASH SWING!', 1.6); S.clash();
}
function updateDuel(dt) {
  if (!duelOn()) return;
  const W = duel.wk, m = W.m, live = state === 'play';
  m.root.visible = m.shadow.visible = true;
  W.t += dt; W.cd -= dt; W.flash -= dt; duel.comboT -= dt; duel.hurtFlash -= dt; W.guard = Math.max(0, W.guard - dt * .35);
  const ph = phaseOf(W.hp), fast = ph === 3 ? .75 : ph === 2 ? .88 : 1;
  const ds = P.s - W.s, dx = P.x - W.x, d = Math.hypot(ds, dx) || .01, toG = Math.atan2(dx, ds);
  if (live) duel.gF = Math.min(100, duel.gF + 12 * dt);
  // --- Gandalf: knockback, being held down or lifted by the grip, and the arena edge
  if (live) {
    P.s += duel.gkvs * dt; P.x += duel.gkvx * dt; duel.gkvs *= Math.exp(-5 * dt); duel.gkvx *= Math.exp(-5 * dt);
    duel.held -= dt;
    const r = Math.hypot(P.s, P.x); if (r > ARENA_R) { P.s *= ARENA_R / r; P.x *= ARENA_R / r; }
    P.heading = Math.atan2(W.x - P.x, W.s - P.s);   // always facing him, like a locked-on duel
    if (duel.grip > 0) {
      duel.grip -= dt; P.y = 1.3 + Math.sin(T * 9) * .05; P.vy = 0; P.ground = false;
      if (duel.mash) { duel.grip -= .14; sparks(tw(P.s, P.x, P.y + 1), 4, 3, [.7, .85, 1], [.4, .6, 1]); }
      if (W.state === 'grip') hurtG(10 * dt, 0);
      if (duel.grip <= 0) { duel.grip = 0; if (W.state === 'grip') { W.state = 'circle'; W.cd = 1; } banner('BROKE FREE!', .8); }
    }
  }
  // --- Gandalf's swings
  duel.recoil -= dt;
  saberToBone(duel.gSaber, hob); saberToBone(m.saber, m);
  const A = duel.atk;
  if (A && live) {
    A.t += dt;
    if (!A.hit && A.t > A.dur * .42) {
      A.hit = true;
      if (d < 2.9 && W.state !== 'defeat' && W.state !== 'intro') {
        const K = W.atk, st = A.st, wFacing = Math.abs(angDiff(W.h, Math.atan2(P.x - W.x, P.s - W.s))) < 1.3;
        const wStrikeNow = K && K.type === 'combo' && K.t > K.wind - .12 && K.t < K.wind + .12;
        // he's only open while recovering from a swing, staggered, casting, or caught from the side
        const open = !wFacing || W.state === 'stagger' || W.state === 'grip' || (K && (K.type === 'light' || K.type === 'grip' || K.type === 'throw' || (K.type === 'push' && K.t < K.wind) || (K.type === 'combo' && K.done) || (K.type === 'lunge' && K.t > K.wind + .4)));
        const dmg = st.dmg * (A.dir === 'T' ? 1.3 : 1);
        if (wStrikeNow && Math.random() < .5) startLock();
        else if (K && K.type === 'combo' && !K.done) {
          // you swung into his swing: the blades bounce off each other
          S.clash(); sparks(clashAt(), 26, 7, [1, 1, 1], [1, .5, .5]); W.kvs = -ds / d * 2.5; W.kvx = -dx / d * 2.5; duel.gkvs = ds / d * 2.5; duel.gkvx = dx / d * 2.5; K.t = Math.max(0, K.t - .2); A.t = A.dur; A.next = false;
        } else if (open) { hurtW(dmg, st.knock > 3 ? .7 : .3); S.saberHit(); W.guard = 0; W.kvs = -ds / d * st.knock; W.kvx = -dx / d * st.knock; }
        else if (Math.random() < st.parry + (ph - 1) * .08) {
          // he parries: your blade is knocked back and you can't swing again for a moment (a strong swing shakes his guard more)
          W.guard += st.guard; W.parryT = .3; W.parryDir = A.dir; S.clash(); sparks(clashAt(), 22, 6, [1, 1, 1], [1, .5, .4]); W.kvs = -ds / d * 2; W.kvx = -dx / d * 2;
          A.t = A.dur; A.next = false; duel.recoil = .25 + (2 - duel.stance) * .05; duel.gkvs = ds / d * 2; duel.gkvx = dx / d * 2;
          if (W.guard >= 5) { W.guard = 0; W.state = 'stagger'; W.t = 0; W.stunT = 1.3; banner('GUARD BROKEN!', 1); }
          else if (W.guard >= 2 && Math.random() < .6 + ph * .1) W.cd = Math.min(W.cd, .15);   // block a couple and he strikes straight back
        } else { hurtW(dmg * .6, 0); S.saberHit(); W.guard += st.guard * .5; }   // he only half-turns it: a glancing cut
      }
    }
    if (A.t >= A.dur) { duel.lastN = A.n; duel.comboT = .45; duel.atk = A.next && A.n < A.st.chain - 1 ? newSwing(A.n + 1) : null; }
  }
  // --- the saber lock: mash to push his blade back
  if (duel.lock && live) {
    const L = duel.lock; L.t += dt; L.m -= (.3 + ph * .08) * dt; if (duel.mash) L.m += .085;
    if (Math.random() < .5) sparks(clashAt(), 3, 4, [1, 1, 1], [1, .5, .5]);
    W.s = P.s + Math.cos(P.heading) * 1.9; W.x = P.x + Math.sin(P.heading) * 1.9; W.h = P.heading + Math.PI;
    if (L.m >= 1) { duel.lock = null; S.clash(); hurtW(6, 1.5); W.kvs = Math.cos(P.heading) * 9; W.kvx = Math.sin(P.heading) * 9; banner('YOU WIN THE LOCK!', 1); }
    else if (L.m <= 0) { duel.lock = null; W.state = 'circle'; W.cd = .8; hurtG(14, 8, 'down'); banner('OVERPOWERED!', 1); }
  }
  duel.mash = false;
  // --- the Witch-king
  W.s += W.kvs * dt; W.x += W.kvx * dt; W.kvs *= Math.exp(-5 * dt); W.kvx *= Math.exp(-5 * dt);
  { const r = Math.hypot(W.s, W.x); if (r > ARENA_R) { W.s *= ARENA_R / r; W.x *= ARENA_R / r; } }
  const turnTo = (a, k) => { W.h += angDiff(W.h, a) * Math.min(1, dt * k); };
  const mv = (sp, ang) => { W.s += Math.cos(ang) * sp * dt; W.x += Math.sin(ang) * sp * dt; };
  if (W.state === 'intro') {
    turnTo(toG, 3);
    if ((d < 10 || W.t > 3) && live) { W.state = 'ignite'; W.t = 0; S.saberOnEnemy(); S.screech(); banner(b.title || 'THE WITCH-KING OF ANGMAR!', 2.2); }
  } else if (W.state === 'ignite') {
    W.saberOn = Math.min(1, W.t / .5); turnTo(toG, 4);
    if (W.t > 1.4) { W.state = 'circle'; W.cd = .8; duel.started = true; banner('SWING: SPIN · PUSH: FIRE · STANCE: C', 2.6); }
  } else if (W.state === 'stagger') {
    turnTo(toG, 2); if (W.t > W.stunT) { W.state = 'circle'; W.cd = .4 * fast; }
  } else if (W.state === 'defeat') {
    W.saberOn = Math.max(0, 1 - W.t / .8); m.body.rotation.x = Math.min(.6, W.t * .6); m.body.position.y = -Math.min(.9, W.t * .5);
    if (Math.random() < .5) puff(tw(W.s + rand(-.5, .5), W.x + rand(-.5, .5), rand(.3, 2)), 1, .9, CSM);
    if (W.t > 2.6 && live) { m.root.visible = m.shadow.visible = false; roamWin('THE WITCH-KING IS DEFEATED!'); }
  } else if (W.state === 'lock') {
    // held in the saber lock above
  } else if (W.state === 'grip') {
    turnTo(toG, 6); if (duel.grip <= 0) { W.state = 'circle'; W.cd = 1; }
  } else if (W.state === 'circle' || W.state === 'approach') {
    // circling, closing in, waiting for an opening
    turnTo(toG, 6);
    const want = 3.2;
    if (d > want + .6) mv(d > 8 ? 5 : 3.2, toG);
    else if (d < want - 1) mv(-2.5, toG);
    mv(1.6 * W.circleDir, toG + Math.PI / 2); if (Math.random() < dt * .4) W.circleDir *= -1;
    if (live && W.cd <= 0 && duel.started) {
      const opts = [];
      if (d < 4.2) opts.push('combo', 'combo', 'combo', d < 2.5 ? 'push' : 'combo');
      if (d > 3.5 && d < 10) opts.push('lunge');
      if (ph >= 2) opts.push('light', d > 3 ? 'throw' : 'push');
      if (ph >= 3) opts.push('grip');
      if (!opts.length) opts.push(d > 4 ? 'lunge' : 'combo');
      const type = W.special || opts[Math.random() * opts.length | 0]; W.special = null;   // a new phase opens with its new power
      W.atk = { type, t: 0, n: 0, wind: (type === 'combo' ? .42 : type === 'lunge' ? .55 : type === 'push' ? .35 : type === 'light' ? .55 : type === 'grip' ? .6 : .45) * fast, hits: type === 'combo' ? 2 + (Math.random() < .5 ? 1 : 0) : 1, done: false };
      W.state = 'attack'; W.t = 0;
      if (type === 'lunge') { W.atk.dir = toG; W.atk.dist = Math.min(d + 1.5, 10); skinClip(m, 'charge_a', W.atk.wind + .9 * fast); }
      if (type === 'combo') { W.atk.dirs = Array.from({ length: W.atk.hits }, (_, i) => i === W.atk.hits - 1 ? 'T' : ['L', 'R', 'B'][Math.random() * 3 | 0]); skinClip(m, CLIPS.witchking[W.atk.dirs[0]], W.atk.wind + .32 * fast); }   // his cuts, the last an overhead
    }
  } else if (W.state === 'attack') {
    const K = W.atk; K.t += dt;
    if (K.type !== 'lunge' || K.t < K.wind) turnTo(toG, K.t < K.wind ? 8 : 2);
    if (K.type === 'combo') {
      if (d > 2.2) mv(3.5, toG);
      if (!K.done && K.t >= K.wind) {
        K.done = true; S.saberSwing();
        const heavy = K.n === K.hits - 1, inFront = Math.abs(angDiff(W.h, toG)) < 1.2;
        if (live && d < 2.8 && inFront && !duel.lock && duel.grip <= 0) {
          // blocked: a strong stance holds firm, a fast one can't stop a heavy blow and the guard breaks
          if (gBlocking() && heavy && duel.stance === 0) { S.saberBounce(); sparks(clashAt(), 20, 6, [1, 1, 1], [.5, .7, 1]); hurtG(6, 8, 'down'); banner('GUARD BROKEN!', .9); }
          else if (gBlocking()) { const firm = duel.stance === 2 ? .5 : 1; S.clash(); sparks(clashAt(), 20, 6, [1, 1, 1], [.5, .7, 1]); duel.gkvs = ds / d * (heavy ? 7 : 3) * firm; duel.gkvx = dx / d * (heavy ? 7 : 3) * firm; if (heavy && duel.stance !== 2) { duel.held = .5; hurtG(3, 0); } }
          else { hurtG(heavy ? 14 : 10, heavy ? 8 : 4); S.saberHit(); }
        }
      }
      if (K.t >= K.wind + .32 * fast) { K.n++; if (K.n >= K.hits) { W.state = 'circle'; W.cd = rand(.9, 1.6) * fast; W.atk = null; } else { K.t = 0; K.done = false; K.wind = .3 * fast; skinClip(m, CLIPS.witchking[K.dirs[K.n]], K.wind + .32 * fast); } }
    } else if (K.type === 'lunge') {
      if (K.t >= K.wind && K.t < K.wind + .4) {
        // a flying spin-slash straight at you: jump it or get out of the line
        mv(K.dist / .4, K.dir); if (Math.random() < .7) sparks(tw(W.s, W.x, 1.4), 2, 3, [1, .5, .4], [1, .1, .1]);
        if (!K.done && live && d < 1.6 && P.y < 1.1) { K.done = true; if (gBlocking() && Math.abs(angDiff(P.heading, K.dir + Math.PI)) < .7) { S.clash(); hurtG(5, 9); } else { hurtG(15, 10, 'down'); S.saberHit(); } }
      }
      if (K.t >= K.wind + .9 * fast) { W.state = 'circle'; W.cd = rand(.8, 1.4) * fast; W.atk = null; }
    } else if (K.type === 'push') {
      if (!K.done && K.t >= K.wind) { K.done = true; S.forcePush(); for (let k = 0; k < 20; k++) { const a = W.h + rand(-.5, .5), u = rand(0, 1); fx.spawn(...tw(W.s + Math.cos(a) * u * 5, W.x + Math.sin(a) * u * 5, 1.4).toArray(), Math.cos(a) * 3, 0, Math.sin(a) * 3, .4, .4, .2, [1, .6, .5], [.8, .2, .2]); } if (live && d < 6 && Math.abs(angDiff(W.h, toG)) < 1) hurtG(6, 13, 'down'); }
      if (K.t > K.wind + .5) { W.state = 'circle'; W.cd = rand(.7, 1.2) * fast; W.atk = null; }
    } else if (K.type === 'light') {
      // Force lightning from his left hand: hold your ground and your blade soaks most of it, or push him off it
      const chan = K.t >= K.wind && K.t < K.wind + 1.8;
      if (chan && live) {
        const blk = gBlocking(); hurtG((blk ? 4 : 20) * dt, 0);
        if (Math.random() < dt * 10) S.zap();
        const hand = m.armL.localToWorld(_a.set(0, -.9, .2)), tgt = blk ? duel.gSaber.blade.localToWorld(_b.set(0, .7, 0)) : tw(P.s, P.x, P.y + 1.1, _b);
        drawBolts(duel.bolts, hand, tgt, true); if (blk && Math.random() < .5) sparks(tgt, 2, 2, [.8, .9, 1], [.5, .6, 1]);
      } else drawBolts(duel.bolts, null, null, false);
      if (K.t >= K.wind + 1.9) { drawBolts(duel.bolts, null, null, false); W.state = 'circle'; W.cd = rand(1, 1.6) * fast; W.atk = null; }
    } else if (K.type === 'grip') {
      if (!K.done && K.t >= K.wind) { K.done = true; if (live && d < 12) { duel.grip = 1.8; W.state = 'grip'; W.atk = null; banner('GRIPPED! MASH SWING OR JUMP!', 1.4); S.screech(); return; } }
      if (K.t > K.wind + .3) { W.state = 'circle'; W.cd = 1; W.atk = null; }
    } else if (K.type === 'throw') {
      if (!K.done && K.t >= K.wind) { K.done = true; W.thrown = { p: m.saber.g.getWorldPosition(new V3()), from: tw(W.s, W.x, 1.6), dir: tw(P.s, P.x, 1.2).sub(tw(W.s, W.x, 1.6)).normalize(), t: 0, back: false, hit: false }; S.saberSwing(); }
      if (W.thrown) {
        const th = W.thrown; th.t += dt;
        if (!th.back) { th.p.addScaledVector(th.dir, 15 * dt); if (th.t > .9) th.back = true; }
        else { const hb = tw(W.s, W.x, 1.6); th.p.lerp(hb, 1 - Math.exp(-7 * dt)); if (th.p.distanceTo(hb) < .5) { W.thrown = null; W.state = 'circle'; W.cd = rand(.8, 1.3) * fast; W.atk = null; } }
        if (W.thrown && !th.hit && live && th.p.distanceTo(tw(P.s, P.x, P.y + 1.1)) < 1.2) {
          th.hit = true;
          if (gBlocking()) { S.clash(); sparks(th.p, 22, 6, [1, 1, 1], [1, .4, .3]); th.back = true; } else { hurtG(10, 6); th.back = true; }
        }
      }
    }
  }
  // --- drawing him: robe, sword arm, the casting hand glowing for lightning and grip
  place(m.root, W.s, W.x, 0, W.h); tw(W.s, W.x, .03, m.shadow.position);
  let pose = SP.guard;
  if (W.state === 'attack' && W.atk) {
    const K = W.atk;
    if (K.type === 'combo') { const u = Math.min(1, K.t / (K.wind + .32 * fast)), k = DIR_POSE[K.dirs[K.n]], a = SP[k + '0'], b = SP[k + '1']; const wu = K.wind / (K.wind + .32 * fast); pose = u < wu ? lerpPose(SP.guard, a, smooth(u / wu)) : lerpPose(a, b, smooth(Math.min(1, (u - wu) / .35))); }
    else if (K.type === 'lunge') pose = K.t < K.wind ? SP.C0 : SP.A1;
    else if (K.type === 'throw') pose = K.t < K.wind ? SP.A0 : SP.A1;
  } else if (W.state === 'lock') pose = SP.lock;
  else if (W.state === 'stagger' || W.parryT > 0) pose = SP.block;
  W.parryT -= dt;
  applyPose(m.armR, m.body, m.saber.g, pose, dt, W.state === 'attack' ? 26 : 12, !!(m.skin && m.skin.obj));
  const casting = (W.state === 'attack' && W.atk && (W.atk.type === 'light' || W.atk.type === 'grip' || W.atk.type === 'push')) || W.state === 'grip';
  m.armL.rotation.x = damp(m.armL.rotation.x, casting ? -1.5 : -.2, 12, dt); m.armL.rotation.z = damp(m.armL.rotation.z, casting ? -.2 : .15, 12, dt);
  m.handGlow.material.opacity = casting ? .6 + Math.sin(T * 30) * .3 : 0;
  if (W.state !== 'defeat') { m.body.rotation.x = W.state === 'stagger' ? -.25 : W.state === 'attack' && W.atk && W.atk.type === 'lunge' && W.atk.t > W.atk.wind ? .4 : 0; m.body.position.y = 0; }
  m.saber.blade.scale.y = Math.max(.001, W.saberOn); m.saber.g.visible = !W.thrown;
  if (W.thrown) { if (!duel.thrownMesh) { duel.thrownMesh = makeSaber(0xff2a1a, true); scene.add(duel.thrownMesh.g); } duel.thrownMesh.g.visible = true; duel.thrownMesh.g.position.copy(W.thrown.p); duel.thrownMesh.g.rotation.set(Math.PI / 2, 0, T * 20); }
  else if (duel.thrownMesh) duel.thrownMesh.g.visible = false;
  m.eyes.forEach(e => e.material.color.setHex(W.flash > 0 ? 0xffffff : 0xff5a1a));
  skinPlay(m, W.state === 'defeat' ? 'die' : W.state === 'attack' || W.state === 'lock' ? 'attack' : W.state === 'stagger' ? 'hit' : W.state === 'circle' ? 'walk' : 'idle');
  if (!(W.state === 'attack' && W.atk && W.atk.type === 'light')) drawBolts(duel.bolts, null, null, false);
}
// Gandalf's sword arm, drawn after his normal animation
function poseDuelGandalf(dt) {
  if (!duelOn() || state === 'title' || state === 'map') return;
  const H = hob; let p = SP.guard;
  if (duel.lock) p = SP.lock; else if (duel.atk) p = swingPose(duel.atk); else if (duel.grip > 0) p = SP.cast;
  else if (state === 'play' && duel.wk.atk && duel.wk.atk.type === 'light' && gBlocking()) p = SP.block;
  if (state === 'dying') return;
  applyPose(H.armR, H.body, duel.gSaber.g, p, dt, 1e9, !!(H.skin && H.skin.obj));   // set outright: his normal animation resets the arms every frame
  if (P.fireAnim > 0) { H.armL.rotation.x = -1.5; H.armL.rotation.z = .2; }
  if (duel.grip > 0) { H.legL.rotation.x = Math.sin(T * 20) * .3; H.legR.rotation.x = -Math.sin(T * 20) * .3; H.armL.rotation.z = 1.2 + Math.sin(T * 25) * .2; }
  if (duel.held > 0) H.body.rotation.x = -.5;
}

// --- the Nazgûl: nine black riders hunting through Hobbiton. Spin into them or hit them with fireworks, three times each ---
const NAZ = { list: [], left: 0, winT: -1, met: false, pools: {}, kind: null };
function makeNazgul(slot = 'nazgul') {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const CL = lam(0x141216, { emissive: 0x050407 }), CL2 = lam(0x1e1c22, { side: THREE.DoubleSide });
  part(new THREE.ConeGeometry(.66, 1.95, 10, 1, true), CL2, body, 0, .98, 0);                     // the robe
  for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, t = part(GEO.cone, CL2, body, Math.cos(a) * .6, .12, Math.sin(a) * .6, .12, .4, .06); t.rotation.set(Math.PI, -a, 0); }   // a ragged hem
  part(GEO.sph, CL, body, 0, 1.72, 0, .36, .34, .3);                                               // shoulders
  part(new THREE.ConeGeometry(.32, .7, 9), CL, body, 0, 2.18, -.06);                               // the hood
  part(GEO.sph, bas(0x000000), body, 0, 1.98, .16, .21, .24, .1);                                  // nothing inside it...
  const eyes = [-.07, .07].map(x => part(GEO.sph, bas(0xc8d0ff), body, x, 2.02, .24, .028, .02, .02));   // ...but a glint
  const mkArm = sx => { const g = new THREE.Group(); g.position.set(sx * .36, 1.72, 0); body.add(g); part(new THREE.CylinderGeometry(.09, .17, .75, 7), CL, g, 0, -.36, 0); return g; };
  const armL = mkArm(-1), armR = mkArm(1);
  const sword = new THREE.Group(); sword.position.set(0, -.72, .05); armR.add(sword);
  part(GEO_BOX, lam(0xd8dce8, { emissive: 0x30343c }), sword, 0, 0, .7, .06, .03, 1.3); part(GEO_BOX, lam(0x2a2a30), sword, 0, 0, 0, .34, .06, .06);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(.6, 12), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .45, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; scene.add(shadow); root.visible = shadow.visible = false; scene.add(root);
  const mats = []; root.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); if (!eyes.includes(o)) mats.push(o); } });
  const M = { root, body, armL, armR, sword, eyes, shadow, mats }; addSkin(M, slot, body, root); return M;
}
// a spider of Mirkwood: a bloated black body with pale marks, eight jointed legs, a cluster of green eyes and fangs.
// With your own models it's Battle for Middle-earth's Shelob, smaller (the 'spider' slot).
function makeSpider() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const HIDE = lam(0x1c1814, { emissive: 0x050403 }), HAIR = lam(0x2c241c), MARK = lam(0x9a8a62), LEG = lam(0x221c16);
  part(GEO.sph, HIDE, body, 0, 1.05, -.95, .85, .72, 1.08);                                               // the abdomen
  for (const [x, z, s] of [[0, -.45, .16], [.28, -.95, .12], [-.28, -.95, .12], [0, -1.45, .14]]) part(GEO.sph, MARK, body, x, 1.7, z, s, .05, s * 1.4);   // marks on its back
  part(GEO.sph, HAIR, body, 0, .9, .35, .5, .42, .58);                                                    // the head and body
  const eyes = [[-.12, 1.06], [.12, 1.06], [-.24, .98], [.24, .98], [-.06, 1.15], [.06, 1.15]].map(([x, y]) => part(GEO.sph, bas(0x9aff6a), body, x, y, .88, .055, .055, .04));
  const fang = sx => { const g = new THREE.Group(); g.position.set(sx * .13, .72, .86); body.add(g); part(GEO.cone, lam(0xd8d0b8), g, 0, -.16, 0, .05, .32, .05).rotation.x = Math.PI; return g; };
  const armL = fang(-1), armR = fang(1), legs = [];
  // each leg: up and out from the hip to the knee, then down and out to the foot; front legs reach forward, back legs back
  for (let k = 0; k < 8; k++) {
    const sx = k < 4 ? 1 : -1, i = k % 4, fw = .85 - i * .5, hip = new THREE.Group();
    hip.position.set(sx * .38, .92, .55 - i * .3); hip.rotation.y = sx > 0 ? -fw : Math.PI + fw; body.add(hip);
    part(GEO.cylT, LEG, hip, 0, 0, 0, .07, 1, .07).rotation.z = 50 / 180 * Math.PI + Math.PI / 2;
    const knee = new THREE.Group(); knee.position.set(.64, .77, 0); hip.add(knee);
    part(GEO.sph, LEG, knee, 0, 0, 0, .09, .09, .09); part(GEO.cylT, LEG, knee, 0, 0, 0, .05, 1.75, .05).rotation.z = -70 / 180 * Math.PI + Math.PI / 2;
    hip.userData.z = 0; legs.push(hip);
  }
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.3, 12), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .45, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; scene.add(shadow); root.visible = shadow.visible = false; scene.add(root);
  const mats = []; root.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); if (!eyes.includes(o)) mats.push(o); } });
  const M = { root, body, armL, armR, eyes, shadow, mats, legs }; addSkin(M, 'spider', body, root); return M;
}
const nazLive = n => n.active && n.state !== 'fade' && n.state !== 'dead';
function setupNazgul() {
  const defs = (LV && LV.nazgul) || [];
  // the same hunt serves Mirkwood's spiders (LV.hunt), each kind keeping its own: the other kind's are put away
  const kind = (LV && LV.hunt) || 'nazgul', pool = NAZ.pools[kind] || (NAZ.pools[kind] = []);
  for (const k in NAZ.pools) if (k !== kind) for (const n of NAZ.pools[k]) { n.active = false; n.m.root.visible = n.m.shadow.visible = false; }
  NAZ.list = pool; NAZ.kind = HUNTS[kind];
  while (pool.length < defs.length) pool.push({ m: NAZ.kind.make() });
  pool.forEach((n, i) => { const d = defs[i]; n.active = !!d; n.m.root.visible = n.m.shadow.visible = false; if (d) Object.assign(n, { home: { s: d[0], x: d[1], y: d[2] || 0 }, s: d[0], x: d[1], y: d[2] || 0, h: rand(0, TAU), hp: NAZ.kind.hp, state: 'idle', t: rand(0, 9), cd: 0, wt: 0, kvs: 0, kvx: 0, spinHit: -1, flash: 0 }); });
  NAZ.left = defs.length; NAZ.winT = -1; NAZ.met = false;
}
// what's hunted where: how it's made, how tough, how fast, whether it climbs, and what the banners say
const HUNTS = {
  nazgul: { make: () => makeNazgul(), eye: 0xc8d0ff, hp: 3, speed: 4.4, met: 'A NAZGÛL! SPIN OR FIRE AT IT', one: 'NAZGÛL DEFEATED!', all: 'THE NINE ARE GONE!', win: 'THE SHIRE IS SAFE!' },
  spider: { make: () => makeSpider(), eye: 0x9aff6a, hp: 2, speed: 5.2, climbs: true, met: 'A SPIDER! SPIN OR FIRE AT IT', one: 'SPIDER SLAIN!', all: 'THE SPIDERS ARE SLAIN!', win: 'MIRKWOOD IS FREE!' },
};
function resetNazgul() { for (const n of NAZ.list) if (nazLive(n)) { n.s = n.home.s; n.x = n.home.x; n.y = n.home.y; n.state = 'idle'; n.cd = 1; n.kvs = n.kvx = 0; } }
function nazMove(n, ds, dx) {
  const [S0, S1, X0, X1] = LV.field;
  const ns = clamp(n.s + ds, S0 + 1, S1 - 1), nx = clamp(n.x + dx, X0 + 1, X1 - 1);
  // a spider goes anywhere a wall lets it (it climbs); a rider keeps off cliffs
  const g0 = NAZ.kind.climbs ? n.y : landAt(n.s, n.x), ok = (s, x) => !inSolid({ s, x, y: g0 + .6 }) && (NAZ.kind.climbs || landAt(s, x) - g0 < .5);
  if (ok(ns, n.x)) n.s = ns;
  if (ok(n.s, nx)) n.x = nx;
}
function nazHit(n) {
  if (!nazLive(n)) return;
  n.hp--; n.flash = .25; S.screech(); cam.shake = Math.max(cam.shake, .25);
  sparks(tw(n.s, n.x, n.y + 1.1), 18, 5, [1, 1, 1], [.6, .6, .8]);
  const ds = n.s - P.s, dx = n.x - P.x, d = Math.hypot(ds, dx) || 1; n.kvs = ds / d * 9; n.kvx = dx / d * 9;
  if (n.hp > 0) { n.state = 'stun'; n.wt = 0; return; }
  n.state = 'fade'; n.wt = 0; NAZ.left--; gs.kills++;
  banner(NAZ.left > 0 ? `${NAZ.kind.one} ${NAZ.left} LEFT` : NAZ.kind.all, 1.8);
  if (NAZ.left === 0) NAZ.winT = 2.2;
}
function updateNazgul(dt) {
  if (!LV || !LV.nazgul) return;
  const live = state === 'play';
  for (const n of NAZ.list) {
    const m = n.m;
    if (!n.active || n.state === 'dead') { m.root.visible = m.shadow.visible = false; continue; }
    m.root.visible = m.shadow.visible = true; n.t += dt; n.cd -= dt; n.flash -= dt;
    const ds = P.s - n.s, dx = P.x - n.x, d = Math.hypot(ds, dx) || .01, toP = Math.atan2(dx, ds);
    let walk = 0;
    if (n.state === 'fade') {
      // the robe collapses and the rider is gone in a breath of black smoke
      n.wt += dt; m.body.scale.set(1 + n.wt * .3, Math.max(.05, 1 - n.wt * .75), 1 + n.wt * .3);
      if (Math.random() < .6) puff(tw(n.s + rand(-.4, .4), n.x + rand(-.4, .4), n.y + .4 + rand(0, 1)), 1, .8, CSM);
      if (n.wt > 1.4) { n.state = 'dead'; m.body.scale.set(1, 1, 1); }
    } else if (n.state === 'stun') {
      n.wt += dt; nazMove(n, n.kvs * dt, n.kvx * dt); n.kvs *= Math.exp(-6 * dt); n.kvx *= Math.exp(-6 * dt);
      if (n.wt > .7) { n.state = 'chase'; n.cd = .6; }
    } else if (n.state === 'idle') {
      // drifting about near home, sniffing the air
      const tg = { s: n.home.s + Math.cos(n.t * .35) * 4, x: n.home.x + Math.sin(n.t * .35) * 4 };
      const a = Math.atan2(tg.x - n.x, tg.s - n.s); n.h += angDiff(n.h, a) * Math.min(1, dt * 3); nazMove(n, Math.cos(a) * 1.4 * dt, Math.sin(a) * 1.4 * dt); walk = .4;
      if (live && d < 13) { n.state = 'chase'; S.screech(); if (!NAZ.met) { NAZ.met = true; banner(NAZ.kind.met, 2.2); } }
    } else if (n.state === 'chase') {
      n.h += angDiff(n.h, toP) * Math.min(1, dt * 5);
      if (d > 1.5) { nazMove(n, ds / d * NAZ.kind.speed * dt, dx / d * NAZ.kind.speed * dt); walk = 1; }
      if (live && d < 2 && n.cd <= 0) { n.state = 'wind'; n.wt = 0; }
      if (d > 24 || !live) n.state = 'idle';
    } else if (n.state === 'wind') {
      // the sword goes up... (that's your moment to spin or get out of the way)
      n.wt += dt; n.h += angDiff(n.h, toP) * Math.min(1, dt * 4);
      if (n.wt > .55) {
        sparks(tw(n.s + Math.cos(n.h) * 1.2, n.x + Math.sin(n.h) * 1.2, 1), 10, 4, [.9, .9, 1], [.5, .5, .7]); S.whoosh();
        if (live && d < 2.2 && Math.abs(P.y - n.y) < 1.5 && P.spinT <= 0) hurt('hit');
        n.state = 'recover'; n.wt = 0;
      }
    } else if (n.state === 'recover') { n.wt += dt; if (n.wt > .6) { n.state = 'chase'; n.cd = 1; } }
    // Gandalf's spin hurts it and knocks it back, once per spin
    if (live && nazLive(n) && P.spinT > 0 && d < 2 && Math.abs(P.y - n.y) < 1.6 && n.spinHit !== P.spinId) { n.spinHit = P.spinId; nazHit(n); }
    // drawing: it glides rather than walks, robe swaying, sword arm raised for the strike
    let gy;
    if (NAZ.kind.climbs) {
      // a spider scuttles up to whatever Gandalf stands on (a walkway up in the trees, too) and drops off edges
      gy = groundBelow(n.s, n.x, (n.state === 'idle' || n.state === 'fade' ? n.home.y : Math.max(n.y, P.y)) + .6); if (gy < -50) gy = landAt(n.s, n.x);
      n.y += clamp(gy - n.y, -30 * dt, 9 * dt);
      if (m.legs) m.legs.forEach((l, i) => { l.rotation.x = Math.sin(n.t * 14 + i * 1.7) * .35 * walk; l.rotation.z = l.userData.z + Math.cos(n.t * 14 + i * 1.7) * .15 * walk; });
    } else { gy = landAt(n.s, n.x); n.y = gy + .15 + Math.sin(n.t * 2.2) * .08; }
    place(m.root, n.s, n.x, n.y, n.h); tw(n.s, n.x, Math.max(gy, n.y - 30) + .03, m.shadow.position);
    m.body.rotation.x = .12 * walk + (n.state === 'stun' ? -.4 : 0); m.body.rotation.z = Math.sin(n.t * 1.7) * .05;
    const up = n.state === 'wind' ? -2.6 * Math.min(1, n.wt / .3) : n.state === 'recover' ? .9 : -.5 + Math.sin(n.t * 3) * .1 * walk;
    m.armR.rotation.x = damp(m.armR.rotation.x, up, n.state === 'recover' ? 30 : 10, dt); m.armL.rotation.x = -.3 + Math.sin(n.t * 2) * .1;
    m.eyes.forEach(e => e.material.color.setHex(n.state === 'wind' ? 0xff4040 : NAZ.kind.eye));
    skinPlay(m, n.state === 'fade' ? 'die' : n.state === 'wind' || n.state === 'recover' ? 'attack' : n.state === 'stun' ? 'hit' : walk > .5 ? 'walk' : 'idle');
    const fl = n.flash > 0; m.mats.forEach(o => o.material.emissive && o.material.emissive.setHex(fl ? 0x8888aa : 0x050407));
  }
  if (NAZ.winT > 0 && state === 'play') { NAZ.winT -= dt; if (NAZ.winT <= 0) roamWin(NAZ.kind.win); }
}
function updateHobbiton(dt) {
  updateShire(dt); if (!LV || (LV.theme !== 'hobbiton' && LV.theme !== 'oakvale' && LV.theme !== 'shirekh')) return;
  const ch = LV.layout.chimneys;
  if (ch.length && Math.random() < dt * 8) { const c = ch[Math.random() * ch.length | 0]; smoke.spawn(c.x, c.y, c.z, rand(-.2, .2), rand(.8, 1.4), rand(-.2, .2), rand(2.5, 4), .5, 1.6, [.8, .8, .82], [.95, .95, .95], -.05, .35); }
  if (state === 'play' && (LV.theme === 'hobbiton' || LV.theme === 'shirekh') && Math.random() < dt * .5) fireworkBurst(tw(rand(-6, 18), rand(-40, -18), rand(14, 22)));
  const H = THEMES.hobbiton; if (H.wheel) H.wheel.rotation.x += dt * .9;
  if (THEMES.oakvale.seaTex) THEMES.oakvale.seaTex.offset.y += dt * .02;
  for (const f of H.flies || []) {   // butterflies wander, flutter and bob over the flowers
    f.a += Math.sin(T * .7 + f.ph) * dt * 1.6; f.s += Math.cos(f.a) * dt * 1.4; f.x += Math.sin(f.a) * dt * 1.4;
    const [S0, S1, X0, X1] = LV.field; if (f.s < S0 + 3 || f.s > S1 - 3 || f.x < X0 + 3 || f.x > X1 - 3) f.a += Math.PI * dt * 2;
    place(f.b, f.s, f.x, .8 + Math.sin(T * 2.3 + f.ph) * .35, -f.a); f.wings.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * (.2 + Math.abs(Math.sin(T * 18 + f.ph)) * 1.1));
  }
}
// an open level is finished when its goal is done (no door to run through): fanfare, then the tally
// --- the Fellowship (Rivendell): the other eight are about the valley under a beam of light; each one Gandalf reaches joins
//     him and walks in his footsteps, and when all eight are with him the Fellowship is formed ---
const FEL = { list: [], found: 0, total: 0, trail: [], winT: -1 };
// how each looks when built in (your own models from models/ replace them): height, hair, coat, trousers, cloak, and what they carry
const HEROES = {
  frodo: { h: 1.15, hair: 0x3a2414, coat: 0x8a6a3a, legs: 0x6a5a3a, cloak: 0x4a6a3a, hobbit: true, sting: true },
  sam: { h: 1.15, hair: 0x8a6a3a, coat: 0xc8a870, legs: 0x5a4a30, cloak: 0x5a6a3a, hobbit: true, pack: true },
  merry: { h: 1.2, hair: 0xb0884a, coat: 0x3a6a4a, legs: 0x6a5a40, cloak: 0x4a6a3a, hobbit: true },
  pippin: { h: 1.2, hair: 0xc89a5a, coat: 0x8a3a2a, legs: 0x5a5040, cloak: 0x4a6a3a, hobbit: true },
  aragorn: { h: 1.95, hair: 0x2a1a10, coat: 0x3a3028, legs: 0x2a2420, cloak: 0x3a4030, beard: 0x2a1a10, sword: true },
  legolas: { h: 1.9, hair: 0xf0e0a0, coat: 0x5a7a3a, legs: 0x4a5a30, cloak: 0x6a7a4a, bow: true },
  gimli: { h: 1.35, hair: 0xa83a1a, coat: 0x6a5a5a, legs: 0x4a3a2a, cloak: 0x7a2a1a, beard: 0xb8481e, axe: true, helm: true, wide: 1.35 },
  boromir: { h: 1.95, hair: 0x6a4a2a, coat: 0x7a2420, legs: 0x3a2a20, cloak: 0x4a2a1a, beard: 0x6a4a2a, sword: true, shield: true },
};
function makeHero(slot) {
  const D = HEROES[slot], k = D.h / 1.8, w = D.wide || 1, root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.scale.set(k * w, k, k * w);
  const SKIN = lam(0xe8c0a0), COAT = lam(D.coat), LEGS = lam(D.legs), HAIR = lam(D.hair), STEEL = lam(0xd0d4dc, { emissive: 0x202428 }), LEATHER = lam(0x5a3a1e);
  // built 1.8 tall; hobbits have short legs, big heads and big bare feet
  const hob = D.hobbit, legH = hob ? .62 : .86, hip = legH + .04, tH = hob ? .6 : .72, hr = hob ? .21 : .15;
  const legs = [-1, 1].map(sx => { const g = new THREE.Group(); g.position.set(sx * .12, hip, 0); body.add(g); part(GEO.cyl, LEGS, g, 0, -legH / 2, 0, .1, legH, .1); part(GEO_BOX, hob ? SKIN : LEATHER, g, 0, -legH + .04, .06, .17, .09, hob ? .34 : .26); return g; });
  part(new THREE.CylinderGeometry(.19, .23, tH, 10), COAT, body, 0, hip + tH / 2, 0);
  part(GEO_BOX, LEATHER, body, 0, hip + .06, 0, .46, .07, .4);   // belt
  const arms = [-1, 1].map(sx => { const g = new THREE.Group(); g.position.set(sx * .26, hip + tH - .06, 0); body.add(g); part(GEO.cyl, COAT, g, 0, -.3, 0, .07, .6, .07); part(GEO.sph, SKIN, g, 0, -.62, 0, .06, .07, .06); return g; });
  const head = new THREE.Group(); head.position.y = hip + tH + hr * 1.05; body.add(head);
  part(GEO.sph, SKIN, head, 0, 0, 0, hr, hr * 1.12, hr);
  part(GEO.sph, HAIR, head, 0, hr * .28, -hr * .22, hr * 1.1, hr * .98, hr * 1.06);
  for (const sx of [-1, 1]) part(GEO.sph, bas(0x1a1410), head, sx * hr * .35, hr * .1, hr * .9, hr * .1, hr * .12, hr * .06);
  if (D.beard) { const b = part(GEO.cone, lam(D.beard), head, 0, -hr * (D.axe ? 1.6 : 1.05), hr * .55, hr * .85, hr * (D.axe ? 2.4 : .9), hr * .55); b.rotation.x = Math.PI; }
  if (D.helm) part(new THREE.SphereGeometry(1, 10, 6, 0, TAU, 0, Math.PI / 2), lam(0x8a8a90), head, 0, hr * .3, 0, hr * 1.18, hr * 1.1, hr * 1.18);
  // a cloak hanging down the back
  const ch = tH + legH * .75; part(new THREE.CylinderGeometry(.26, .4, ch, 10, 1, true, Math.PI / 2, Math.PI), lam(D.cloak, { side: THREE.DoubleSide }), body, 0, hip + tH - ch / 2, -.03);
  if (D.sword) { const s = part(GEO_BOX, STEEL, body, -.27, hip - .2, .08, .05, .9, .08); s.rotation.x = -.25; part(GEO_BOX, LEATHER, body, -.27, hip + .28, .2, .2, .05, .07).rotation.x = -.25; }
  if (D.sting) { const s = part(GEO_BOX, lam(0xc8e0ff, { emissive: 0x3a5a8a }), body, -.26, hip - .12, .05, .04, .5, .07); s.rotation.x = -.2; }
  if (D.bow) { const bw = part(new THREE.TorusGeometry(.55, .02, 4, 14, Math.PI), lam(0xc8a060), body, .05, hip + .25, -.24); bw.rotation.set(0, 0, Math.PI / 2 + .25); part(GEO.cyl, LEATHER, body, -.12, hip + .5, -.22, .08, .6, .08).rotation.z = -.35; }
  if (D.axe) { const g = new THREE.Group(); g.position.set(0, -.6, 0); arms[1].add(g); part(GEO.cyl, LEATHER, g, 0, .1, .2, .03, .9, .03).rotation.x = Math.PI / 2; part(GEO_BOX, STEEL, g, 0, .1, .62, .05, .34, .22); }
  if (D.shield) { const sh = part(new THREE.CylinderGeometry(.34, .34, .05, 16), lam(0x8a2a1a), body, 0, hip + tH * .55, -.26); sh.rotation.x = Math.PI / 2; part(new THREE.TorusGeometry(.34, .03, 4, 16), lam(0xc8a040), body, 0, hip + tH * .55, -.29); }
  if (D.pack) { part(GEO_BOX, LEATHER, body, 0, hip + tH * .6, -.3, .4, .45, .22); part(new THREE.CylinderGeometry(.14, .14, .04, 10), lam(0x6a6a70), body, 0, hip + tH * .9, -.43).rotation.x = Math.PI / 2; }
  // until found: a soft beam of light over them, to be seen across the valley
  const beacon = new THREE.Group(); root.add(beacon);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.3, .5, 14, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.y = 7; beacon.add(beam); const star = glowSprite(0xfff0b0, 1.6, .9); star.position.y = D.h + .9; beacon.add(star);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(.4 * w, 12), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .4, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; scene.add(shadow); root.visible = shadow.visible = false; scene.add(root);
  const M = { root, body, legs, arms, head, beacon, star, shadow }; addSkin(M, slot, root, root, [beacon]); return M;
}
function setupFellowship() {
  const defs = (LV && LV.layout && LV.layout.fellowship) || [];
  for (const d of defs) if (!FEL.list.some(f => f.slot === d[0])) FEL.list.push({ slot: d[0], m: makeHero(d[0]) });
  for (const f of FEL.list) {
    const d = defs.find(e => e[0] === f.slot); f.active = !!d; f.m.root.visible = f.m.shadow.visible = !!d;
    if (d) Object.assign(f, { name: d[1], s: d[2], x: d[3], y: d[4], h: rand(0, TAU), found: false, order: 0, mv: 0, ph: rand(0, 6) });
  }
  FEL.found = 0; FEL.total = defs.length; FEL.trail = []; FEL.winT = -1;
}
// after a fall, the ones following start again at Gandalf's side
function resetFellowship() { FEL.trail = []; for (const f of FEL.list) if (f.active && f.found) { f.s = P.s; f.x = P.x; f.y = P.y; } }
function updateFellowship(dt) {
  if (!LV || !LV.layout || !LV.layout.fellowship) return;
  const RV = THEMES.rivendell; if (RV.flow) RV.flow.offset.x -= dt * .12;   // the Bruinen runs east
  // Gandalf's footsteps, for the others to walk in (on the ground under him while he's in the air)
  const tr = FEL.trail, last = tr[tr.length - 1];
  if (state === 'play' && (!last || Math.hypot(P.s - last.s, P.x - last.x) > .3)) { tr.push({ s: P.s, x: P.x, y: P.ground ? P.y : Math.max(-.6, groundBelow(P.s, P.x, P.y + .1)) }); if (tr.length > 160) tr.shift(); }
  for (const f of FEL.list) {
    if (!f.active) continue;
    const m = f.m;
    if (!f.found) {
      const d = Math.hypot(P.s - f.s, P.x - f.x);
      if (state === 'play' && d < 1.9 && Math.abs(P.y - f.y) < 1.8) {
        f.found = true; f.order = ++FEL.found; S.oneUp(); sparks(tw(f.s, f.x, f.y + 1.2), 24, 5);
        const left = FEL.total - FEL.found;
        banner(left ? `${f.name} JOINS YOU! ${left} TO FIND` : 'THE FELLOWSHIP IS COMPLETE!', 2);
        if (!left) FEL.winT = 2.4;
      }
      if (d < 12) f.h += angDiff(f.h, Math.atan2(P.x - f.x, P.s - f.s)) * (1 - Math.exp(-3 * dt));   // they turn to watch him come
      f.mv = damp(f.mv, 0, 6, dt);
    } else {
      // each a few steps further back along his footsteps than the one before
      const tp = tr[Math.max(0, tr.length - 1 - f.order * 4)];
      if (tp) {
        const ds = tp.s - f.s, dx = tp.x - f.x, d = Math.hypot(ds, dx);
        if (d > 14) { f.s = tp.s; f.x = tp.x; f.y = tp.y; }
        else if (d > .05) { const step = Math.min(d, RUN * (d > 2.5 ? 1.5 : 1) * dt); f.s += ds / d * step; f.x += dx / d * step; f.h += angDiff(f.h, Math.atan2(dx, ds)) * (1 - Math.exp(-10 * dt)); }
        f.y = damp(f.y, tp.y, 10, dt); f.mv = damp(f.mv, d > .3 ? 1 : 0, 6, dt);
      }
    }
    f.ph += dt * (1.5 + f.mv * 10);
    place(m.root, f.s, f.x, f.y + Math.abs(Math.sin(f.ph)) * .05 * f.mv, f.h);
    m.legs.forEach((l, i) => l.rotation.x = Math.sin(f.ph + i * Math.PI) * .7 * f.mv);
    m.arms.forEach((a, i) => a.rotation.x = -Math.sin(f.ph + i * Math.PI) * .5 * f.mv);
    m.head.rotation.y = f.found ? 0 : Math.sin(T * .7 + f.ph) * .3;
    m.beacon.visible = !f.found; m.star.position.y = HEROES[f.slot].h + .9 + Math.sin(T * 2 + f.ph) * .15;
    tw(f.s, f.x, Math.max(f.y, groundBelow(f.s, f.x, f.y + .2)) + .03, m.shadow.position);
    skinPlay(m, f.mv > .3 ? 'walk' : 'idle');
  }
  if (FEL.winT > 0 && state === 'play') { FEL.winT -= dt; if (FEL.winT <= 0) roamWin('THE FELLOWSHIP IS FORMED!'); }
}
function roamWin(title) {
  state = 'win'; winT = 0; S.win(); Music.mode = 0; LV.winTitle = title; P.vs = P.vx = 0;
  for (let k = 0; k < 6; k++) fireworkBurst(tw(P.s + rand(-6, 6), P.x + rand(-6, 6), rand(6, 12)));
}

// --- Mount Doom's lava: it rises steadily, so keep climbing ---
let lavaY = -99, lavaT = 0;
function resetLava() { if (!LV || !LV.lava || LV.lava.fixed) return; lavaY = gs.cp.y - 5; lavaT = 0; }
function updateLava(dt) {
  const L = LV && LV.lava, TH = THEMES.doom;
  if (!L || L.fixed) return;   // (L.fixed: the river of fire on the way up the Mountain, see updateDoom)
  if (state === 'play') { lavaT += dt; if (lavaT > L.delay) lavaY += L.rate * dt; if (lavaT - dt <= L.delay && lavaT > L.delay) banner('THE LAVA IS RISING!', 1.6); }
  if (TH.lavaMesh) { TH.lavaMesh.position.y = Y0 + lavaY; TH.lavaTex.offset.x += dt * .015; TH.lavaTex.offset.y += dt * .01; }
  if (state === 'play' && Math.random() < dt * 14) flame(tw(P.s + rand(-8, 14), rand(-10, 3), lavaY + .1, _a), 1.2, 2);
  if (state === 'play' && P.y < lavaY + .15) hurt('burn');
}

function updateChase(b, dt) {
  const d = b.def;
  if (b.state === 'hidden') {
    if (state === 'play' && !chase.done && P.s > d.r0 && P.s < d.r1) {
      chase.active = true; chase.s = P.s - 12; b.s = chase.s - 2.5; b.state = 'rise'; b.t = 0; b.ct = 1.2; showBalrog(b);
      cam.mode = 1; Music.mode = 1; S.roar(); cam.shake = .8; banner('RUN!!!', 1.6);
    } else return;
  }
  b.t += dt;
  if (b.state === 'rise' || b.state === 'chase') {
    if (b.state === 'rise') { b.y = lerp(-30, 0, easeOut(b.t / .9)); if (b.t >= .9) b.state = 'chase'; }
    if (state === 'play') {
      const gap = P.s - chase.s; chase.s += (7.2 + Math.max(0, gap - 9) * .6) * dt;
      if (P.s < chase.s + 1.4) hurt('squash');
      if (P.s > d.r1) { chase.done = true; chase.active = false; b.state = 'fall'; b.t = 0; b.vy = 0; if (b.atk) endAttack(b); boltAt(b.m.head.getWorldPosition(new V3())); S.roar(); cam.mode = 0; Music.mode = gs.superT > 0 ? 2 : 0; banner('PHEW!'); }
    }
    b.s = chase.s - 2.5;
    if (b.state === 'chase' && state === 'play') {
      if (b.atk) updateAttack(b, dt);
      else { b.ct -= dt; if (b.ct <= 0) { b.ct = .55; const hi = b.hand = 1 - b.hand; const a = b.atk = { type: 'smash', ph: 'wind', t: 0, hi, wT: .4, ts: chase.s + 4 + rand(0, 2.5), tx: clamp(P.x + rand(-1.4, 1.4), -3, 3) }; a.ty = Math.max(0, groundBelow(a.ts, a.tx, 3)); a.start = b.m.arms[hi].pos.clone(); a.warn = makeWarn(0xff3010); place(a.warn, a.ts, a.tx, a.ty + .05); a.warn.scale.setScalar(1.8); } }
    }
  } else if (b.state === 'fall') {
    b.vy += 25 * dt; b.y -= b.vy * dt; b.m.root.rotation.x -= dt * .5;
    if (b.y < -45) { b.state = 'hidden'; hideBalrog(b); return; }
  }
  poseBalrog(b, dt);
}

