'use strict';
// =====================================================================
//  PLATFORMS, PHIAL, LIGHTNING, AMBIENT
// =====================================================================
function updatePlatforms(dt) {
  for (const pl of plats) {
    const ox = pl.cx, oy = pl.cy, os = pl.cs;
    if (pl.crumble) {
      if (pl.gone > 0) { pl.gone -= dt; if (pl.gone <= 0) { pl.cy = pl.by; pl.fv = 0; pl.cr = 0; pl.box.on = true; pl.mesh.visible = true; puff(tw(pl.cs, pl.cx, pl.cy), 4, .8, CDUST); } }
      else if (pl.fv > 0 || (pl.cr > 0 && (pl.cr -= dt) <= 0)) { pl.fv += 22 * dt; pl.cy -= pl.fv * dt; pl.box.on = false; if (pl.cy < -30) { pl.gone = 2.5; pl.mesh.visible = false; } }
      else if (P.standOn === pl.box && pl.cr <= 0) { pl.cr = .55; dustAt(pl.cs, pl.cx, pl.cy, 4); }
    } else {
      const t = gs.time * pl.sp + pl.ph;
      pl.cx = pl.bx + Math.sin(t) * pl.ax; pl.cy = pl.by + Math.sin(t) * pl.ay;
    }
    const b = pl.box; b.s0 = pl.cs - pl.l / 2; b.s1 = pl.cs + pl.l / 2; b.x0 = pl.cx - pl.w / 2; b.x1 = pl.cx + pl.w / 2; b.y1 = pl.cy; b.y0 = pl.cy - .5;
    if (P.standOn === b && P.ground && state === 'play') { P.x += pl.cx - ox; P.y += pl.cy - oy; P.s += pl.cs - os; }
    const shake = pl.cr > 0 ? (Math.random() - .5) * .12 : 0;
    place(pl.mesh, pl.cs + shake, pl.cx, pl.cy - .25);
    if (pl.ropes) pl.ropes.forEach(r => { tw(pl.cs + r.userData.off, pl.cx, pl.cy + 20, r.position); });
  }
}
function updatePhial(dt) {
  const g = phial.g;
  if (gs.superT > 0) { gs.superT -= dt; if (gs.superT <= 0) { gs.phial = 2; Music.mode = chase.active ? 1 : 0; } }
  g.visible = gs.phial > 0 && state !== 'title' && state !== 'dying';
  if (!g.visible) return;
  const sup = gs.superT > 0;
  const lift = LV.ride ? 1.3 : 0;
  const tgt = sup ? tw(P.s + Math.cos(P.heading) * .7, P.x + Math.sin(P.heading) * .7, P.y + 1.1 + lift) : tw(P.s - .6, P.x - .7, P.y + 1.5 + lift + Math.sin(T * 3) * .15);
  g.position.lerp(tgt, 1 - Math.exp(-(sup ? 18 : 7) * dt));
  g.rotation.y += dt * 3;
  g.userData.glow.material.color.setHex(gs.phial >= 2 ? 0xffe080 : 0x9ad8ff);
  g.userData.glow.scale.setScalar((gs.phial >= 2 ? 1.8 : 1.2) * (1 + .15 * Math.sin(T * 8)) * (sup ? 1.8 : 1));
  if (P.invT > 0 && !sup) g.visible = (T * 16 | 0) % 2 === 0;
  if (Math.random() < (sup ? 1 : .3)) fx.spawn(g.position.x + rand(-.2, .2), g.position.y + rand(-.2, .2), g.position.z + rand(-.2, .2), 0, rand(-.5, .5), 0, .5, .2, .02, [.8, .95, 1], [.4, .6, 1]);
}
const boltMat = new THREE.LineBasicMaterial({ color: 0xeef4ff, fog: false, transparent: true });
function boltAt(target) {
  const origin = target.clone().add(new V3(rand(-30, 30), 150, rand(-30, 30))), pts = [], seg = [];
  const N = 14; let prev = origin.clone();
  for (let i = 1; i <= N; i++) {
    const p = origin.clone().lerp(target, i / N); if (i < N) p.add(new V3(rand(-6, 6), rand(-2, 2), rand(-6, 6)));
    seg.push(prev, p.clone());
    if (i > 3 && i < N - 2 && Math.random() < .35) { let q = p.clone(); for (let k = 0; k < 4; k++) { const n = q.clone().add(new V3(rand(-8, 8), -rand(5, 10), rand(-8, 8))); seg.push(q, n); q = n; } }
    prev = p;
  }
  const off = Math.max(.15, camera.position.distanceTo(target) * .004), g = new THREE.Group();
  for (const o of [[0, 0, 0], [off, 0, 0], [0, 0, off]]) { const geo = new THREE.BufferGeometry().setFromPoints(seg.map(v => v.clone().add(new V3(...o)))); g.add(new THREE.LineSegments(geo, boltMat)); }
  scene.add(g); bolts.push({ g, t: .32 }); flashV = Math.max(flashV, .55);
  const dist = camera.position.distanceTo(target);
  setTimeout(() => S.thunder(), Math.min(2200, dist * 5));
}
function updateLightning(dt) {
  nextBolt -= dt;
  if (nextBolt <= 0 && ENV.bolts && state !== 'map' && state !== 'title') {   // (no storm over the map)
    nextBolt = LV && LV.boss ? rand(1.2, 3.5) : rand(2.5, 7); const a = rand(0, TAU), r = rand(70, 260); boltAt(new V3(camera.position.x + Math.cos(a) * r, rand(-60, -20), camera.position.z + Math.sin(a) * r)); }
  for (let i = bolts.length - 1; i >= 0; i--) { const b = bolts[i]; b.t -= dt; b.g.visible = (b.t * 30 | 0) % 3 !== 1; if (b.t <= 0) { scene.remove(b.g); b.g.children.forEach(c => c.geometry.dispose()); bolts.splice(i, 1); } }
  flashV = Math.max(0, flashV - dt * 2.2);
  post.uniforms.uFlash.value = flashV * .2;
  hemi.intensity = ENV.hemi[2] + flashV * .9; cloudMat.color.setHex(ENV.cloud || 0).multiplyScalar(1 + flashV * 2.5);
}
let fireFrame = 0;
function updateAmbient(dt) {
  fireFrame += dt * 10; TX.fire.offset.x = (fireFrame | 0) % 4 * .25;
  if (THEMES.riv.water) THEMES.riv.water.offset.y += dt * .06;
  for (const t of THEMES_FALLS) t.offset.y += dt * 1.2;
  if (THEMES.riv.bigFall) THEMES.riv.bigFall.offset.y += dt * .6;
  torchSprites.forEach((s, i) => s.scale.set(.7 + Math.sin(T * 13 + i) * .06, 1.15 + Math.sin(T * 11 + i * 2) * .1, 1));
  clouds.rotation.y += dt * .004; updateHelms(dt); updateIsen(dt); updateEnt(dt); updateKhazad(dt); updateFall(dt); updateWeathertop(dt); updateCitadel(dt); updateRivKH(dt); updateErebor(dt); updateBow(dt); updateDeep(dt); updateBalin(dt); updateUstair(dt); updateMine(dt); updateMineUT(dt);
  doomGlow.material.opacity = .8 + Math.sin(T * 1.7) * .2;
  // embers rising from the burning city below
  if (ENV.embers) for (let k = 0; k < 2; k++) { tw(P.s + rand(-6, 26), rand(-14, -4), rand(-8, 0), _a); fx.spawn(_a.x, _a.y, _a.z, rand(-.5, .5), rand(1.5, 3), rand(-.5, .5), rand(2, 3.5), .12, .05, [1, .7, .3], [1, .2, .05]); }
  for (const p of cityFires) { if (camera.position.distanceTo(p) > 140 || Math.random() > .6) continue; flame(p, 3, 1.4); if (Math.random() < .15) smoke.spawn(p.x, p.y + 2, p.z, rand(-.5, .5), rand(2, 3), rand(-.5, .5), 3, 2, 6, CSM, CSM2, -.3, .3); }
}
function updateLights() {
  const cands = [];
  for (const t of torches) {
    let d = t.s - P.s; if (LV.loop) d = ((d % CIRC) + CIRC * 1.5) % CIRC - CIRC / 2;
    if (LV.arena) d = t.p.distanceTo(tw(P.s, P.x, 0, _g)) + 4;
    if (t.d3) { d = t.p.distanceTo(tw(P.s, P.x, P.y, _g)); if (d > 14) continue; }   // (candles inside Orthanc: by how near they really are)
    if (d > -12 && d < 30) cands.push({ p: t.p, c: 0xff9a40, i: 1.5 * (.85 + .15 * Math.sin(T * 17 + t.s)), sc: Math.abs(d - 4) });
  }
  if (LV.boss) {
    if (SAURON.root.visible) cands.push({ p: SAURON.torso.localToWorld(_c.set(0, 7, 9)).clone(), c: 0xff9a60, i: 1.4, sc: -.5 });
    if (LV.eye.g.visible) cands.push({ p: LV.eye.g.position.clone().lerp(_c.set(CX, Y0 + 4, CZ), .55), c: 0xff6a18, i: 3.5, sc: -.5 });
    if (boss.orb) cands.push({ p: boss.orb.g.position, c: 0xcfe8ff, i: 2.5, sc: -.4 });
  }
  for (const b of balrogs) if (b.m.root.visible) cands.push({ p: _c.set(0, 4, 2.5).applyMatrix4(b.m.root.matrixWorld).clone(), c: 0xff6a1a, i: 3, sc: 0 });
  for (const p of patches) cands.push({ p: p.p.clone().setY(p.y + 1), c: 0xff7a20, i: 2, sc: 1 });
  for (let i = tempLights.length - 1; i >= 0; i--) { const l = tempLights[i]; l.life -= 1 / 60; if (l.life <= 0) { tempLights.splice(i, 1); continue; } cands.push({ p: l.p, c: l.c, i: l.i * l.life / l.max, sc: -1 }); }
  if (gs.phial > 0) cands.push({ p: phial.g.position, c: 0x9ad8ff, i: gs.superT > 0 ? 2.5 : 1, sc: 2 });
  if (LV.glows) { tw(P.s, P.x, P.y, _g); for (const g of LV.glows) { const dd = g.p.distanceTo(_g); if (dd < 34 || g.pri !== undefined) cands.push({ p: g.p, c: g.c, i: g.i * (.94 + .06 * Math.sin(T * 3 + g.p.x)), sc: g.pri ?? dd * .3 }); } }
  if (LV.fall && KH.boss && KH.boss.m.root.visible) cands.push({ p: tw(KH.boss.s, KH.boss.x, KH.boss.y + 7), c: 0xffa060, i: 11, sc: -3 });
  cands.sort((a, b) => a.sc - b.sc);
  if (gfxOn("hitLights")) { gfxLights(cands, 1 / 60); return; }   // (src/60-graphics.js: 6 lights that fade between things)
  plights.forEach((l, i) => { const c = i < 4 && cands[i]; if (c) { l.position.copy(c.p); l.color.setHex(c.c); l.intensity = c.i; } else l.intensity = 0; });
}

// =====================================================================
//  HOBBIT ANIMATION, CAMERA, HUD, WIN
// =====================================================================
function animHorse(dt) {
  const hz = horse, spd = Math.hypot(P.vs, P.vx), air = !P.ground && P.airT > .05, g = clamp(spd / 8, 0, 1);
  hz.ph += dt * (2 + spd * .62);
  hz.body.position.y = air ? 0 : Math.abs(Math.sin(hz.ph)) * .12 * g;
  hz.body.rotation.x = air ? clamp(-P.vy * .025, -.3, .3) : Math.sin(hz.ph) * .07 * g;
  hz.neck.rotation.x = .62 + Math.sin(hz.ph + 1) * .12 * g;
  hz.tail.rotation.x = -.4 - g * .7 + Math.sin(T * 9) * .1;
  hz.legs.forEach((l, i) => {
    const off = [0, .55, Math.PI, Math.PI + .55][i], a = Math.sin(hz.ph + off);
    if (air) { l.up.rotation.x = l.front > 0 ? -.9 : .9; l.lo.rotation.x = l.front > 0 ? 1.8 : -.6; }
    else { l.up.rotation.x = -a * .75 * g; l.lo.rotation.x = (l.front > 0 ? 1 : -1) * Math.max(0, Math.cos(hz.ph + off)) * 1.3 * g; }
  });
  skinPlay(hz, air ? 'jump' : spd > 1 ? 'walk' : 'idle'); if (hz.skin.acts.walk) hz.skin.acts.walk.timeScale = .7 + g * .6;   // your own model gallops faster the faster he goes
  if (P.ground && spd > 6 && Math.random() < .35) dustAt(P.s - .9, P.x + rand(-.3, .3), P.y, 1);
}
function animHobbit(dt) {
  const H = hob, r = H.root, riding = LV && LV.ride;
  if (state === 'title' || state === 'map') { P.s = START_S + 1; P.x = 0; P.y = 0; P.heading = 0; P.ground = true; P.vs = P.vx = 0; }
  const rotY = -(trackAng(P.s) + P.heading);
  horse.root.visible = riding; horse.shadow.visible = false;
  if (riding) {
    // Gandalf sits on Shadowfax's back and rides with him
    tw(P.s, P.x, P.y, horse.root.position); horse.root.rotation.set(0, rotY, 0);
    if (state === 'dying') { if (dieKind === 'hit') horse.body.rotation.x = damp(horse.body.rotation.x, -.7, 6, dt); else if (dieKind === 'squash') horse.root.scale.set(1.5, .1, 1.5); }
    else { horse.root.scale.set(1, 1, 1); animHorse(dt); }
    horse.root.updateMatrixWorld(true);
    horse.body.localToWorld(r.position.set(0, 1.42, -.12));
    r.rotation.set(horse.body.rotation.x, rotY, 0, 'YXZ');
  } else { tw(P.s, P.x, P.y, r.position); r.rotation.set(0, rotY, 0, 'YXZ'); }
  const spd = Math.min(1, Math.hypot(P.vs, P.vx) / RUN);
  for (const l of [H.legL, H.legR, H.armL, H.armR]) l.rotation.set(0, 0, 0);
  H.body.position.set(0, 0, 0); H.body.rotation.x = 0; H.head.rotation.set(0, 0, 0);
  H.swirl.visible = false; r.visible = true;
  H.tipGlow.scale.setScalar(.55 + Math.sin(T * 6) * .08 + (P.fireAnim > 0 ? .6 : 0));
  if (state === 'dying') {
    if (dieKind === 'squash') r.scale.set(1.7, .08, 1.7);
    else if (dieKind === 'burn') { const u = clamp((dieT - .9) / .5, 0, 1); r.scale.set(1 + u * .4, 1 - u * .9, 1 + u * .4); H.pupils.forEach(p => p.scale.y = (dieT * 3 | 0) % 2 ? .05 : .05 * 1); }
    else if (dieKind === 'hit') { H.body.rotation.x = -Math.min(1.5, dieT * 4); H.body.position.y = Math.min(.3, dieT); H.armL.rotation.z = 1.2; H.armR.rotation.z = -1.2; }
    else { H.armL.rotation.z = 2.6 + Math.sin(T * 25) * .4; H.armR.rotation.z = -2.6 - Math.sin(T * 25) * .4; H.legL.rotation.x = .5; H.legR.rotation.x = -.5; }
    H.shadow.visible = false; return;
  }
  if (P.spinT > 0 && !khOn()) {   // (in the Kingdom Hearts fighting he cuts with the blade instead: khPoseBuiltIn)
    H.body.rotation.y += dt * 32; H.armL.rotation.z = 1.4; H.armR.rotation.z = -1.4;
    H.swirl.visible = !khOn(); H.swirl.rotation.y += dt * 40; H.swirl.material.opacity = Math.min(1, P.spinT * 4);
  } else H.body.rotation.y = 0;
  if (riding) {
    // astride: legs either side of the horse, one hand in the mane, the staff held high
    H.legL.rotation.set(-1.25, 0, .5); H.legR.rotation.set(-1.25, 0, -.5);
    H.body.rotation.x = .15 + spd * .15; H.body.position.y = -.05;
    if (P.spinT <= 0) { H.armL.rotation.set(-1.0, 0, .2); H.armR.rotation.set(-.35 - (P.ground ? 0 : .5), 0, -.25); }
  } else if (!P.ground && P.airT > .05) {
    H.legL.rotation.x = -.7; H.legR.rotation.x = .3;
    if (P.vy > 0) { H.armL.rotation.z = 2.2; H.armR.rotation.z = -2.2; }
    else if (P.spinT <= 0) { H.armL.rotation.z = 2.3 + Math.sin(T * 24) * .35; H.armR.rotation.z = -2.3 - Math.sin(T * 24) * .35; }
  } else if (spd > .08) {
    H.ph += dt * (8 + spd * 8);
    H.legL.rotation.x = Math.sin(H.ph) * 1.0 * spd; H.legR.rotation.x = -Math.sin(H.ph) * 1.0 * spd;
    if (P.spinT <= 0) { H.armL.rotation.x = -Math.sin(H.ph) * .9 * spd; H.armR.rotation.x = Math.sin(H.ph) * .5 * spd - .2; }
    H.body.position.y = Math.abs(Math.sin(H.ph)) * .08 * spd; H.body.rotation.x = .18 * spd;
  } else {
    H.body.position.y = Math.sin(T * 2.5) * .015; H.head.rotation.y = Math.sin(T * .7) * .35; H.head.rotation.x = Math.sin(T * 1.1) * .05;
    H.armL.rotation.z = .12; H.armR.rotation.set(-.25, 0, -.12);
  }
  if (P.flip > 0 && P.spinT <= 0) { H.body.rotation.y = (1 - P.flip / .4) * TAU; if (!riding) { H.legL.rotation.x = H.legR.rotation.x = -1.1; } H.armL.rotation.z = 1.6; H.armR.rotation.z = -1.6; }
  if (P.fireAnim > 0) { H.armR.rotation.x = -1.5; H.armR.rotation.z = 0; }
  H.cloak.rotation.x = .15 + spd * .9 + Math.sin(T * 14) * .08 * spd + (P.vy < 0 && !P.ground ? .6 : 0);
  H.blink -= dt; const bl = H.blink < .12; if (H.blink < 0) H.blink = rand(1.5, 4);
  H.pupils.forEach(p => p.scale.y = bl ? .01 : .04); H.eyes.forEach(e => e.scale.y = bl ? .02 : .075);
  if ((P.invT > 0 && state === 'play') && (T * 20 | 0) % 2) r.visible = false;
  if (gs.superT > 0 && Math.random() < .6) { tw(P.s, P.x, P.y + rand(.2, 1.4), _a); fx.spawn(_a.x + rand(-.4, .4), _a.y, _a.z + rand(-.4, .4), 0, 1, 0, .4, .25, .05, [1, .95, .6], [.5, .7, 1]); }
  const gy = groundBelow(P.s, P.x, P.y + .1), sh = riding ? horse.shadow : H.shadow;
  H.shadow.visible = false;
  if (gy > -50) { sh.visible = true; tw(P.s, P.x, gy + .03, sh.position); sh.scale.setScalar(clamp(1 - (P.y - gy) * .12, .4, 1) * (riding ? .95 : 1)); }
}
// high in the air (Force Jump after Force Jump, with unlimited magic): 0 near the ground, up to 1 fifty metres over it. The camera pulls back and up, to show the land
function camSky(dt) { const h = P.ground || state !== 'play' ? 0 : P.y - Math.max(groundBelow(P.s, P.x, P.y), -20); cam.sky = damp(cam.sky || 0, clamp((h - 7) / 45, 0, 1), h > 7 ? 1.6 : 3, dt); return cam.sky; }
// taking aim with the bow (Erebor, the Ents, Osgiliath; and U on any other level): from over the shoulder, out the way the sight looks. Shift and / turn it,
// and the sight turns it from the edge of the screen. At Erebor it looks up at the sky; elsewhere level, and down too
function bowCam(dt) {
  const eX = BOW.aim && Math.abs(BOW.cx) > .7 ? Math.sign(BOW.cx) * (Math.abs(BOW.cx) - .7) * 4 : 0, eY = BOW.aim ? (BOW.cy > .7 ? (BOW.cy - .7) * 3 : BOW.cy < -.4 ? (BOW.cy + .4) * 3 : 0) : -(cam.bp || 0) * .8;
  cam.by = (cam.by || 0) + ((inp.camT || 0) * 1.5 + eX) * dt; if (LV.bow && !LV.bow360) cam.by = clamp(cam.by, -1.3, 1.3); cam.bp = clamp((cam.bp || 0) + eY * dt, LV.ent || !LV.bow ? -.55 : 0, 1); cam.yaw = (!LV.bow ? BOW.yaw0 || 0 : LV.bow360 ? 0 : Math.PI) + cam.by;
  const fs = Math.cos(cam.yaw), fx_ = Math.sin(cam.yaw), bk_ = bowU() ? 4 : 6.5; _a.copy(tw(P.s - fs * bk_, P.x - fx_ * bk_, P.y + (LV.bow ? 3.2 : 2.4) + Math.max(0, -cam.bp) * 9)); _b.copy(tw(P.s + fs * 30, P.x + fx_ * 30, P.y + (LV.ent ? -2 : LV.bow ? 7 : 1.4) + cam.bp * 32));
  if (cam.snap) { cam.wp.copy(_a); cam.wl.copy(_b); cam.snap = false; } const k = 1 - Math.exp(-8 * dt); cam.wp.lerp(_a, k); cam.wl.lerp(_b, k); camera.position.copy(cam.wp);
  const sh = cam.shake; cam.shake = Math.max(0, cam.shake - dt * 2.2); camera.position.add(_a.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(sh * .35)); camera.lookAt(cam.wl);
}
function updateCamera(dt) {
  if (state === 'title' || state === 'map') {
    const s = START_S + 1;
    camera.position.copy(tw(s + 7.5 + Math.sin(T * .2) * 1.5, -1.2 + Math.sin(T * .13) * 1.6, 2.4 + Math.sin(T * .17) * .5));
    camera.lookAt(tw(s, 0, LV.ride ? 1.9 : 1.6)); return;
  }
  if (LV.arena) {
    // high and angled over the courtyard, like a Crash boss arena; cutscenes take the camera over
    tw(P.s, P.x, 0, _g); const ox = _g.x - CX, oz = _g.z - CZ, eyeOn = LV.eye.g.visible;
    _a.set(CX + ox * .75, Y0 + 8.5 + (eyeOn ? 2.5 : 0), CZ + 11 + oz * .7 + (eyeOn ? 2.5 : 0));
    _b.set(CX + ox * .85, Y0 + .8 + P.y * .3, CZ + oz * .8 - 1.2);
    if (eyeOn) _b.lerp(LV.eye.g.position, .2);
    if (boss.cut) { _a.copy(boss.cut.p); _b.copy(boss.cut.l); }
    const k = 1 - Math.exp(-(boss.cut ? 3 : 4) * dt);
    if (cam.snap) { cam.wp.copy(_a); cam.wl.copy(_b); cam.snap = false; }
    cam.wp.lerp(_a, k); cam.wl.lerp(_b, k);
    camera.position.copy(cam.wp);
    const sh = cam.shake; cam.shake = Math.max(0, cam.shake - dt * 2.2);
    camera.position.add(_a.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(sh * .35));
    camera.lookAt(cam.wl); return;
  }
  if (LV.duel && duel.wk) {
    const W = duel.wk, a = Math.atan2(W.x - P.x, W.s - P.s), c = Math.cos(a), sn = Math.sin(a), d = Math.hypot(W.s - P.s, W.x - P.x);
    const back = clamp(4.5 + d * .35, 5, 8.5), side = 1.3;
    let cs = P.s - c * back - sn * side, cx = P.x - sn * back + c * side; const cr = Math.hypot(cs, cx); if (cr > 14.8) { cs *= 14.8 / cr; cx *= 14.8 / cr; }   // stay inside the ring of stones
    _a.copy(tw(cs, cx, P.y * .5 + 3.2)); _b.copy(tw(lerp(P.s, W.s, .45), lerp(P.x, W.x, .45), 1.5 + P.y * .3));
    if (cam.snap) { cam.wp.copy(_a); cam.wl.copy(_b); cam.snap = false; }
    const k = 1 - Math.exp(-6 * dt); cam.wp.lerp(_a, k); cam.wl.lerp(_b, k);
    camera.position.copy(cam.wp);
    const sh = cam.shake; cam.shake = Math.max(0, cam.shake - dt * 2.2);
    camera.position.add(_a.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(sh * .35));
    camera.lookAt(cam.wl); return;
  }
  if (LV.roam && !LV.duel) {
    if (LV.wrath && ancOn()) { if (ancGround()) ancgCam(dt); else ancCam(dt); return; }   // (on foot on the crater's rim: 48-ancalagon-ground.js)   // (flying free round him: see 45-ancalagon.js)
    if (LV.wrath) {   // (behind Vingilot and out a little from the ring it flies, Ancalagon in view across it)
      const [s, x] = wrPos(), ts = -Math.sin(WR.ang), tx = Math.cos(WR.ang), os = Math.cos(WR.ang), ox = Math.sin(WR.ang), b = WR.boss && !WR.boss.gone ? WR.boss : null;
      _a.copy(tw(s + os * 44, x + ox * 44, WR.y + 21)); _b.copy(tw(s, x, WR.y + 3)).lerp(b ? tw(b.s, b.x, b.y + 62) : tw(0, 0, WR_C.Y), .62);   /* (out behind the ship, looking in at him across it, the Genie Jafar way: A and D are left and right on the screen; he's as big as a mountain, his chest and head in view) */ void ts; void tx;
      if (cam.snap) { cam.wp.copy(_a); cam.wl.copy(_b); cam.snap = false; } const k = 1 - Math.exp(-6 * dt); cam.wp.lerp(_a, k); cam.wl.lerp(_b, k); camera.position.copy(cam.wp);
      const sh = cam.shake; cam.shake = Math.max(0, cam.shake - dt * 2.2); camera.position.add(_a.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(sh * .5)); camera.lookAt(cam.wl); return;
    }
    if (LV.flight) {   // (on Thorondor: behind and above him, leaning into his turns)
      const c = eagleC(P.s + 8); cam.yaw = 0; _a.copy(tw(P.s - 13, lerp(P.x, c[0], .25), P.y + 3.8)); _b.copy(tw(P.s + 16, lerp(P.x, c[0], .35), P.y + .4)); if (cam.snap) { cam.wp.copy(_a); cam.wl.copy(_b); cam.snap = false; } const k = 1 - Math.exp(-9 * dt); cam.wp.lerp(_a, k); cam.wl.lerp(_b, k); camera.position.copy(cam.wp);
      const sh = cam.shake; cam.shake = Math.max(0, cam.shake - dt * 2.2); camera.position.add(_a.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(sh * .35)); camera.lookAt(cam.wl); return;
    }
    if (LV.sideview) {   // (the Stairs of Cirith Ungol: from the side)
      cam.yaw = 0; _a.copy(tw(-13, P.x * .92, P.y + 3.6)); _b.copy(tw(1, P.x, P.y + 1.8)); if (cam.snap) { cam.wp.copy(_a); cam.wl.copy(_b); cam.snap = false; } const k = 1 - Math.exp(-6 * dt); cam.wp.lerp(_a, k); cam.wl.lerp(_b, k); camera.position.copy(cam.wp); const sh = cam.shake; cam.shake = Math.max(0, cam.shake - dt * 2.2); camera.position.add(_a.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(sh * .35)); camera.lookAt(cam.wl); return;
    }
    if (LV.deeping && !DEEP.blown) {   // (the Deeping Wall's scene: over Gandalf's shoulder, down at the coomb and the torch running in)
      _a.copy(tw(6, -3.5, LV.layout.WH + 4.5)); _b.copy(tw(-22, 0, 1)); cam.wp.copy(_a); cam.wl.copy(_b); camera.position.copy(_a); camera.lookAt(_b); cam.snap = true; return;
    }
    if (LV.race && RACE.cut) {   // (the Ford's scene: from the far bank, looking back over the water, the wave coming across)
      _a.copy(tw(RACE_FORD + 23, 9, 7.5)); _b.copy(tw(RACE_FORD - 2, -2, 1.5)); if (cam.snap) { cam.wp.copy(_a); cam.wl.copy(_b); cam.snap = false; } camera.position.copy(cam.wp);
      const sh = cam.shake; cam.shake = Math.max(0, cam.shake - dt * 2.2); camera.position.add(_a.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(sh * .35)); camera.lookAt(cam.wl); return;
    }
    if (LV.bow && !LV.bowU || BOW.aim && bowAny()) { bowCam(dt); return; }   // (with a bow: from over Gandalf's shoulder, out at the sky; Shift and / turn it, and the sight turns it from the edge of the screen)
    if (LV.fall) {   // (the fall: from above, looking down the shaft past Gandalf to the Balrog)
      cam.yaw = 0; _a.copy(tw(-1.2, 0, 23)); _b.copy(tw(0, 0, -5));   // (fixed on the middle of the shaft, the Balrog in the middle of the screen, Gandalf gliding over him)
     
      if (cam.snap) { cam.wp.copy(_a); cam.wl.copy(_b); cam.snap = false; } const k = 1 - Math.exp(-5 * dt); cam.wp.lerp(_a, k); cam.wl.lerp(_b, k); camera.position.copy(cam.wp);
      const sh = cam.shake; cam.shake = Math.max(0, cam.shake - dt * 2.2); camera.position.add(_a.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(sh * .35)); camera.lookAt(cam.wl); return;
    }
    if (LV.bridge && KH.cut && KH.cut.s2) {   // (the bridge's ending: held by the bridge, looking down after the Balrog, then after Gandalf)
      const C = KH.cut, b = C.b; if (!C.camP) C.camP = tw(P.s - 5, P.x + 5, P.y + 4); const look = C.s4 ? tw(P.s, P.x, P.y + .5) : tw(b.s, b.x, b.y + 4);
      cam.wp.lerp(C.camP, 1 - Math.exp(-3 * dt)); cam.wl.lerp(look, 1 - Math.exp(-5 * dt)); camera.position.copy(cam.wp);
      const sh = cam.shake; cam.shake = Math.max(0, cam.shake - dt * 2.2); camera.position.add(_a.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(sh * .35)); camera.lookAt(cam.wl); return;
    }
    // open country: a chase camera behind Gandalf that slowly swings round to follow where he's heading
    // (in a Kingdom Hearts boss fight it pulls back and turns to keep the boss in view beyond Gandalf)
    if (DBGF && !cam.said2 && URUKS[0] && URUKS[0].state !== 'spawn' && URUKS[0].m.skin && URUKS[0].m.skin.obj) { cam.said2 = 1; const u = URUKS[0]; { scene.updateMatrixWorld(true); const b = new THREE.Box3(); u.m.root.traverse(o => { if (o.isMesh && o.visible) b.union(new THREE.Box3().setFromObject(o)); }); console.log('CBOX ' + b.min.toArray().map(v => v.toFixed(1)) + '..' + b.max.toArray().map(v => v.toFixed(1)) + ' cam ' + camera.position.toArray().map(v => v.toFixed(1)) + ' near ' + camera.near + ' root ' + u.m.root.position.toArray().map(v => v.toFixed(1))); } }
    const bo = LV.kh && !LV.bowU && KH.boss && KH.boss.m.root.visible && KH.boss.state !== 'fall' && KH.boss.plaza.near !== false ? KH.boss : LV.cup !== undefined ? URUKS.find(u => ukLive(u) && u.state !== 'spawn' && UK_KINDS[u.kind] && UK_KINDS[u.kind].heavy && u.r >= 1.5) || null : null;   /* (only the big ones: a man-sized champion is fought close, as any foe) */ cam.bk = damp(cam.bk || 0, bo ? 1 : 0, 2, dt);   // (in the Colosseum, its champions and giants are kept in view too)
    // (Left Shift and / turn it by hand in the Kingdom Hearts levels; it leaves you be for a moment after)
    if (state === 'play' && inp.camT) { cam.yaw += inp.camT * 2.4 * dt; cam.man = 1.4; } cam.man = (cam.man || 0) - dt;
    // (inside Orthanc it rides behind Gandalf round the stair, looking forward and up it, as on Kingdom Hearts II's Wayward Stairs)
    const onDisk = LV.theme === 'isen' && Math.hypot(P.s, P.x) < ISEN.DISK + .3 && LV.layout.plazas.some(q => q.inside && Math.abs(P.y - q.y) < 1.5);
    if (LV.theme === 'isen' && !bo && !onDisk && Math.hypot(P.s, P.x) < ISEN.INW && P.y > ISEN.Y0 - 1 && P.y < ISEN.YIN + 4) {
      const th = Math.atan2(P.x, P.s), rc = 7.6, ca = th - .8, la = th + .5, gy = P.ground ? P.y : Math.min(cam.gy, P.y + 1.2); cam.gy = damp(cam.gy, gy, 4, dt);
      _a.copy(tw(Math.cos(ca) * rc, Math.sin(ca) * rc, cam.gy + 2.6)); _b.copy(tw(Math.cos(la) * 7, Math.sin(la) * 7, cam.gy + 1.9));
      cam.yaw = Math.atan2(Math.sin(la) * 7 - Math.sin(ca) * rc, Math.cos(la) * 7 - Math.cos(ca) * rc);   // (W goes the way it looks: on up the stair)
      if (cam.snap) { cam.wp.copy(_a); cam.wl.copy(_b); cam.snap = false; }
      const k = 1 - Math.exp(-6 * dt); cam.wp.lerp(_a, k); cam.wl.lerp(_b, k); camera.position.copy(cam.wp);
      const sh = cam.shake; cam.shake = Math.max(0, cam.shake - dt * 2.2); camera.position.add(_a.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(sh * .35));
      camera.lookAt(cam.wl); return;
    }
    if (state === 'play' && cam.man <= 0) { if (bo)cam.yaw += angDiff(cam.yaw, Math.atan2(bo.x - P.x, bo.s - P.s)) * (1 - Math.exp(-2.4 * dt)); else { const mv = Math.hypot(P.vs, P.vx); if (mv > 1) cam.yaw += angDiff(cam.yaw, P.heading) * (1 - Math.exp(-1.7 * dt * Math.min(1, mv / RUN))); } }
    const sky = camSky(dt); let tgy = P.ground ? P.y : Math.min(cam.gy, P.y + 1.2); const up_ = !P.ground && P.y - 2.5 > tgy; if (up_) tgy = P.y - 2.5;   // (a jump up high: it goes up after you)
    cam.gy = cam.snap ? P.y : damp(cam.gy, tgy, P.ground ? 4 : up_ ? 6 : 2, dt);
    const hi = LV.theme === 'isen' || LV.fall ? 1 : 0;   // (on Orthanc's top it looks down over the horns instead of from among them)
    let D = 7.4 + cam.bk * (hi ? 3 : 4.4) + sky * 24; const c = Math.cos(cam.yaw), sn = Math.sin(cam.yaw);
    if (onDisk) { D = 5.5; for (let k = 0; k < 12 && Math.hypot(P.s - c * D, P.x - sn * D) > ISEN.IN1 - .2; k++) D *= .85; }   // (on a round platform inside: kept within the tower's wall)
    if (LV.bowU) for (let k = 0; k < 14 && P.s - c * D > 5.2; k++) D *= .88;   // (at Erebor it stays in front of the carved kings)
    if (LV.camBlocks) { const cy_ = P.y + 3; let dd = .8; while (dd < D) { if (inSolid({ s: P.s - c * dd, x: P.x - sn * dd, y: cy_ })) { D = Math.max(LV.camGap ? .5 : 1.8, dd - (LV.camGap || .6)); break; } dd += .4; } }   // (in the halls of Moria it comes in rather than go into the walls and pillars)
    if (LV.camGrid) { let dd = .8; while (dd < D) { if (!LV.layout.free(P.s - c * dd, P.x - sn * dd)) { D = Math.max(1.8, dd - .5); break; } dd += .3; } }   // (in the lanes of Bree it comes in rather than go into the houses)
    if (LV.camRing && (Math.hypot(P.s, P.x) < LV.camRing || LV.cup !== undefined)) { const RR = LV.cup !== undefined && Math.hypot(P.s, P.x) >= LV.camRing ? 20 : LV.camRing;   /* (clear of the gates, which stand in from the wall) */ for (let k = 0; k < 16 && D > 2 && Math.hypot(P.s - c * D, P.x - sn * D) > RR; k++) D *= .88; }   // (in the Colosseum: never out behind its wall, wherever you are)   // (on Weathertop it stays inside the ring, not behind the walls)
    if (LV.camWalls && TERR) { const cy = cam.gy + 3.9 + cam.bk * 2.2 - .9; let dd = 1.5; while (dd < D) { const y_ = terrainAt(P.s - c * dd, P.x - sn * dd, true); if (y_ > cy) { D = Math.max(2.4, dd - 1); break; } dd += .5; } }   // (between hills and tunnel walls it comes in closer rather than into the rock)
    if (LV.layout && LV.layout.roofAt) { const cy = cam.gy + 4.5; let dd = .6; while (dd < D) { const s_ = P.s - c * dd, x_ = P.x - sn * dd, rf = LV.layout.roofAt(s_, x_); if (rf < 1e8 && (rf < cy || terrainAt(s_, x_, true) > cam.gy + 3.2)) { D = Math.max(.5, dd - .9); break; } dd += .4; } }   // (in Gondolin's caves: never up through their roof or into their walls)
    _a.copy(tw(P.s - c * D, P.x - sn * D, cam.gy + (onDisk ? 4.6 : 3.9) + cam.bk * (hi ? 5.5 : 2.2) + sky * 13)); _b.copy(tw(P.s + c * 3, P.x + sn * 3, cam.gy + 1.1 + cam.bk * 2.6));
    if (cam.snap) { cam.wp.copy(_a); cam.wl.copy(_b); cam.snap = false; }
    const k = 1 - Math.exp(-7 * dt); cam.wp.lerp(_a, k); cam.wl.lerp(_b, k);
    camera.position.copy(cam.wp);
    if (DBGF && !cam.nanSaid && !Number.isFinite(camera.position.x)) { cam.nanSaid = true; console.log('CAMNAN yaw ' + cam.yaw + ' D ' + D + ' bk ' + cam.bk + ' gy ' + cam.gy + ' bo ' + (bo && [bo.kind, bo.s, bo.x, bo.state]) + ' wp ' + cam.wp.toArray() + ' a ' + _a.toArray() + ' P ' + [P.s, P.x, P.y, P.heading] + ' shake ' + cam.shake); }
    const sh = cam.shake; cam.shake = Math.max(0, cam.shake - dt * 2.2);
    camera.position.add(_a.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(sh * .35));
    camera.lookAt(cam.wl); return;
  }
  if (BOW.aim && bowAny() && state === 'play') { bowCam(dt); cam.snapBack = true; return; }   // (the bow up on the first levels: the same view over the shoulder)
  if (cam.snapBack) { cam.snapBack = false; cam.snap = true; }
  cam.m = damp(cam.m, cam.mode, 1.8, dt);
  if (state === 'play' || state === 'win') {
    let tgy = P.ground ? P.y : Math.min(cam.gy, P.y + 1.2); const up_ = !P.ground && P.y - 2.5 > tgy; if (up_) tgy = P.y - 2.5;   // (a jump up high: it goes up after you)
    if (P.y < -3) tgy = cam.gy;
    cam.gy = cam.snap ? P.y : damp(cam.gy, Math.max(tgy, -2), P.ground ? 4 : up_ ? 6 : 2, dt);
  }
  // a giant Balrog in the abyss: stand back, over the far rail, and look up at him
  const giant = balrogs.some(b => b.def.big && (b.state === 'active' || b.state === 'rise')); cam.bf = damp(cam.bf || 0, giant ? 1 : 0, 1.5, dt);
  const rd = LV.ride, phi = cam.m * Math.PI, D = (rd ? 7.6 : 6.8) - Math.sin(phi) * .6 + cam.bf * 3;
  const cs = P.s - Math.cos(phi) * D, cx = clamp(P.x * .55 - Math.sin(phi) * D * .95 + cam.bf * 1.5, -14, 3 - cam.bf * .8), cy = Math.max(cam.gy + (rd ? 4.2 : 3.4) + Math.sin(phi) * .4 + cam.bf * 1.5, rd && TERR ? terrainAt(P.s - Math.cos(phi) * D, 0, true) + 2.6 : -1e9);   // (riding over a hilltop: never down inside the hill behind)
  const ls = P.s + Math.cos(phi) * (rd ? 9 : 5), lx = P.x * .7 - cam.bf * 3, ly = state === 'dying' && dieKind === 'fall' ? P.y + .5 : cam.gy + 1.3 + cam.bf * 3.5;
  if (cam.snap) { cam.s = cs; cam.x = cx; cam.y = cy; cam.ls = ls; cam.lx = lx; cam.ly = ly; cam.snap = false; }
  if (state !== 'dying' || dieKind !== 'fall') { cam.s = damp(cam.s, cs, 9, dt); cam.x = damp(cam.x, cx, 5, dt); cam.y = damp(cam.y, cy, 5, dt); cam.ls = damp(cam.ls, ls, 9, dt); cam.lx = damp(cam.lx, lx, 5, dt); }
  cam.ly = damp(cam.ly, ly, 5, dt);
  tw(cam.s, cam.x, cam.y, camera.position);
  const sh = cam.shake; cam.shake = Math.max(0, cam.shake - dt * 2.2);
  camera.position.add(_a.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(sh * .35));
  camera.lookAt(tw(cam.ls, cam.lx, cam.ly));
}
function bumpHud(id) { const e = document.getElementById(id); e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); }
const hudEls = ['hApple', 'hRocket', 'hCrate', 'hLives'].map(id => document.getElementById(id));
let hudShown = false;
function updateHUD(dt) {
  hudT -= dt;
  const on = (hudT > 0 && state !== 'title' && state !== 'map') || state === 'paused';
  if (on !== hudShown) { hudShown = on; hudEls.forEach(e => e.classList.toggle('on', on)); }
  document.getElementById('nApple').textContent = gs.apples;
  document.getElementById('nRocket').textContent = cheats.ammo ? '∞' : gs.rockets;
  const qa = (cheats.god ? 'INVINCIBLE' : '') + (cheats.god && cheats.ammo ? ' · ' : '') + (cheats.ammo ? 'UNLIMITED MAGIC' : '');
  const qe = document.getElementById('qa'); qe.textContent = qa ? 'QA: ' + qa : ''; qe.style.display = qa && state !== 'title' && state !== 'map' ? 'block' : 'none';
  const bal = balrogs.find(b => b.def.boss && !b.won && (b.state === 'active' || b.state === 'rise'));
  const bb = document.getElementById('bossbar'), showB = LV && ((LV.boss && (bossLive() || boss.state === 'intro' || boss.state === 'transform' || boss.state === 'dying')) || bal) && state !== 'title' && state !== 'map';
  bb.style.display = showB ? 'flex' : 'none';
  if (showB) {
    document.getElementById('bossfill').style.width = (bal ? bal.hp / bal.def.hp * 100 : boss.hp / 9 * 100) + '%';
    const nm = bal ? "DURIN'S BANE" : boss.state === 'eye' || boss.state === 'dying' ? 'THE EYE' : 'SAURON', ne = document.getElementById('bossName'); if (ne.textContent !== nm) ne.textContent = nm;
  }
  document.getElementById('nCrate').textContent = gs.crates + '/' + gs.crateTotal;
  khHud();
  const dh = document.getElementById('duelhud'), showD = !!(LV && LV.duel && duel.wk) && state !== 'title' && state !== 'map' && state !== 'complete';
  dh.style.display = showD ? 'flex' : 'none';
  if (showD) {
    document.getElementById('gHPfill').style.width = Math.max(0, duel.gHP) + '%'; document.getElementById('gFfill').style.width = duel.gF + '%';
    { const st = STANCES[duel.stance], e = document.getElementById('gStanceName'); if (e.textContent !== st.name) { e.textContent = st.name; e.style.color = st.col; } }
    bb.style.display = duel.wk.state === 'intro' ? 'none' : 'flex'; document.getElementById('bossfill').style.width = duel.wk.hp + '%';
    const ne = document.getElementById('bossName'); if (ne.textContent !== 'THE WITCH-KING') ne.textContent = 'THE WITCH-KING';
  }
  const nz = document.getElementById('hNaz'), showN = !!(LV && (LV.nazgul || LV.race || LV.flyers || LV.ent || (LV.horde && LV.hordeLeft !== undefined))) && state !== 'title' && state !== 'map'; nz.style.display = showN ? '' : 'none'; if (showN) { document.getElementById('nNaz').textContent = LV.ent ? `${LV.entLeft ?? ENT.total} · TREEBEARD ${Math.max(0, Math.round(ENT.hp))}%` : LV.horde ? LV.hordeLeft : LV.flyers ? FLY.left : LV.race ? RACE.left : NAZ.left; document.getElementById('lNaz').textContent = LV.ent ? 'ORCS' : LV.horde ? 'THE HORDE' : LV.hunt === 'spider' ? 'SPIDERS' : 'NAZGÛL'; }
  const fe = document.getElementById('hFel'), showF = !!(LV && LV.layout && LV.layout.fellowship) && state !== 'title' && state !== 'map'; fe.style.display = showF ? '' : 'none'; if (showF) document.getElementById('nFel').textContent = FEL.found + '/' + FEL.total;
  document.getElementById('nLives').textContent = Math.max(0, gs.lives);
}
let bannerTO = 0;
// no pop-ups in the middle of play (waves, bosses arriving, getting away, checkpoints...): only the level's name as it starts, prompts for the keys, and the Z / X / G switches
const BANNER_KEEP = /: |MASH|^INVINCIBLE |^UNLIMITED MAGIC|^MAGIC NORMAL|^RETRO LOOK|^HD LOOK/;
function banner(txt, dur = 1.3, force) { if (txt && !force && !BANNER_KEEP.test(txt)) return; const b = document.getElementById('banner'); b.textContent = txt; b.classList.add('on'); clearTimeout(bannerTO); bannerTO = setTimeout(() => b.classList.remove('on'), dur * 1000); }
function showScreen(id) {
  document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === id));
  document.getElementById('ov').classList.toggle('dim', !!id);
}
function startWin() {
  const D = LV.door; state = 'win'; winT = 0; S.win(); D.endBlock.on = false; D.light.visible = D.glow.visible = true; Music.mode = 0;
  for (const f of fireballs) killWarn(f.warn), scene.remove(f.mesh); fireballs = [];
}
function updateWin(dt) {
  winT += dt;
  if (!LV.door) {
    if (Math.random() < dt * 3) fireworkBurst(tw(P.s + rand(-8, 8), P.x + rand(-8, 8), rand(6, 12)));
    if (winT > 3 && iris.mode !== 'close') { iris.mode = 'close'; iris.t = 0; }
    if (iris.mode === 'close' && iris.t >= .5) { state = 'complete'; iris.mode = 'shut'; showTally(LV.winTitle || LV.name, 'PRESS START TO ' + LV.next); }
    return;
  }
  const u = smooth(winT / 1.2);
  const D = LV.door; D.L.rotation.y = -u * 1.6; D.Rr.rotation.y = u * 1.6;
  D.glow.scale.set(8 + u * 4, 6 + u * 3, 1);
  if (winT > .6) { P.vs = LV.ride ? 6 : 3; P.s += P.vs * dt; P.heading = damp(P.heading, 0, 6, dt); P.x = damp(P.x, 0, 2, dt); }
  if (Math.random() < .5) sparks(tw(END_S + .5, rand(-3, 3), rand(.5, 5)), 1, 2, [1, 1, .8], [1, .8, .4]);
  if (winT > 2.6 && iris.mode !== 'close') { iris.mode = 'close'; iris.t = 0; }
  if (iris.mode === 'close' && iris.t >= .5) {
    state = 'complete'; iris.mode = 'shut';
    showTally(LV.name.replace('THE ', '') + ' CLEARED!', 'PRESS START TO ' + LV.next);
  }
}
function showTally(title, foot) {
  {
    document.getElementById('winTitle').innerHTML = title; document.getElementById('winFoot').textContent = IS_TOUCH ? foot.replace('PRESS START', 'TAP') : foot;
    const all = gs.crates >= gs.crateTotal;
    const m = Math.floor(gs.time / 60), s = Math.floor(gs.time % 60);
    document.getElementById('tally').innerHTML =
      `<span>Apples</span><span class="v">${gs.appleTotal}</span><span>Crates</span><span class="v">${gs.crates} / ${gs.crateTotal}</span>` +
      `<span>Orcs</span><span class="v">${gs.kills}</span><span>Time</span><span class="v">${m}:${String(s).padStart(2, '0')}</span>` +
      (all ? `<span class="gem">WHITE GEM!</span><span class="v gem">◆</span>` : `<span>Gem</span><span class="v">smash every crate</span>`);
    showScreen('sWin');
  }
}
function updateIris(dt) {
  if (DEBUG_CAM && iris.mode === 'open') iris.mode = 'none';   // (a fixed test camera (&cam=) needn't wait for the iris: Gandalf may be off its picture)
  iris.t += dt;
  const big = Math.hypot(RW, RH);
  let r = 1e4;
  if (iris.mode === 'open') { r = Math.pow(Math.min(1, iris.t / .55), 2) * big; if (iris.t > .55) iris.mode = 'none'; }
  else if (iris.mode === 'close') r = Math.pow(Math.max(0, 1 - iris.t / .5), 2) * big;
  else if (iris.mode === 'shut') r = 0;
  if (iris.mode === 'shut' && (state === 'gameover' || (state === 'complete' && LV.boss))) r = big * 2; // show the scene behind the menus
  post.uniforms.uIris.value = r;
  _a.copy(tw(P.s, P.x, P.y + .8)).project(camera);
  post.uniforms.uIrisC.value.set((_a.x * .5 + .5) * RW, (_a.y * .5 + .5) * RH);
}

