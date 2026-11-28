'use strict';
// =====================================================================
//  THE WHITE TREE and SAURON (final boss)
// =====================================================================
function makeWhiteTree() {
  const g = new THREE.Group(), bark = lam(0xe4e6f0, { emissive: 0x24242e }), tips = [];
  const branch = (p, dir, len, r, depth) => {
    const end = p.clone().addScaledVector(dir, len), m = new THREE.Mesh(GEO_TAPER, bark); setLimb(m, p, end, r); g.add(m);
    if (!depth) { tips.push(end); return; }
    const n = depth > 2 ? 2 : 3;
    for (let i = 0; i < n; i++) { const d = dir.clone().add(new V3(rand(-.85, .85), rand(.15, .55), rand(-.85, .85))).normalize(); branch(end, d, len * rand(.62, .78), r * .66, depth - 1); }
  };
  // Battle for Middle-earth's own White Tree when models/props has it (blossoms come out high in its crown); built branches otherwise
  const own = PROPS.gbslvrtree;
  if (own) {
    const k = 7.5 / own.size.y; for (const p of own.parts) { const m = new THREE.Mesh(p.g, p.m); m.scale.setScalar(k); m.userData.cast = true; g.add(m); }
    const pos = own.parts[0].g.attributes.position;
    for (let n = 0; n < 600 && tips.length < 40; n++) { const j = Math.random() * pos.count | 0, y = pos.getY(j); if (y > own.size.y * .55) tips.push(new V3(pos.getX(j) * k, y * k, pos.getZ(j) * k)); }
  } else {
    branch(new V3(0, 0, 0), new V3(0, 1, 0), 3.8, .7, 4);
    part(rockGeo(.2, 77), bark, g, 0, 0, 0, .9, .35, .9);
  }
  const halo = glowSprite(0xdde8ff, 9, .25); halo.position.y = 5; g.add(halo);
  // blossoms appear when Sauron is defeated
  const bloom = new THREE.Group(), petal = bas(0xffffff), leaf = lam(0xd8f0e0, { emissive: 0x2a3a30 });
  for (const t of tips) {
    for (let k = 0; k < 3; k++) part(GEO.ico, k ? leaf : petal, bloom, t.x + rand(-.4, .4), t.y + rand(-.3, .3), t.z + rand(-.4, .4), .28, .22, .28);
    if (Math.random() < .35) { const s = glowSprite(0xffffff, 1.2, .7); s.position.copy(t); bloom.add(s); }
  }
  bloom.visible = false; g.add(bloom);
  g.userData = { bloom, tips, bloomT: -1 };
  return g;
}
function updateTree(dt) {
  const tr = LV && LV.tree; if (!tr || tr.userData.bloomT < 0) return;
  const u = tr.userData; u.bloomT += dt; u.bloom.visible = true; u.bloom.scale.setScalar(Math.min(1, u.bloomT / 1.5));
  if (Math.random() < .6) { const t = u.tips[Math.random() * u.tips.length | 0]; tr.localToWorld(_a.copy(t)); fx.spawn(_a.x, _a.y, _a.z, rand(-.5, .5), rand(-.2, .6), rand(-.5, .5), rand(1, 2), .22, .05, [1, 1, 1], [.7, .85, 1], .5, .5); }
}

// =====================================================================
//  SAURON: the Dark Lord stalks the courtyard with his mace. Beaten down to his last third, he becomes the Eye.
// =====================================================================
let SAURON = null;
const SKL = .28, DOWN = new V3(0, -1, 0);
function makeSauron() {
  const M = { armor: ps1(new THREE.MeshLambertMaterial({ map: TX.armor })), dark: lam(0x121016), spike: lam(0x1e1c24), cloth: lam(0x18101c, { side: THREE.DoubleSide }), ember: bas(0xff5a10), gold: lam(0xffc840, { emissive: 0x905010 }) };
  const root = new THREE.Group(); root.scale.setScalar(SKL);
  const hips = new THREE.Group(); hips.position.y = 10.95; root.add(hips);
  // a skirt of plates over armoured legs
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, p = part(GEO.box, M.armor, hips, Math.sin(a) * 1.75, -1.5, Math.cos(a) * 1.45, 1.35, 3.0, .22); p.rotation.set(-.22, a, 0, 'YXZ'); }
  const legs = [1, -1].map(sx => {
    const th = new THREE.Group(); th.position.set(sx * 1.3, -.5, 0); hips.add(th);
    part(limbGeo(.95, .75, .06, 70 + sx), M.armor, th, 0, -2.6, 0, 1, 5.2, 1);
    const kn = new THREE.Group(); kn.position.y = -5.2; th.add(kn);
    part(rockGeo(.05, 72 + sx), M.dark, kn, 0, 0, .2, .8, .8, .8);
    part(GEO.cone, M.spike, kn, 0, .1, .9, .2, 1.0, .2).rotation.x = Math.PI / 2;
    part(limbGeo(.8, .62, .05, 74 + sx), M.armor, kn, 0, -2.5, 0, 1, 5, 1);
    part(GEO.box, M.dark, kn, 0, -5.0, .5, 1.2, .55, 2.3);
    part(GEO.cone, M.spike, kn, 0, -5.0, 1.95, .28, .9, .2).rotation.x = Math.PI / 2;
    return { th, kn };
  });
  // armoured torso, layered spiked pauldrons
  const torso = new THREE.Group(); hips.add(torso);
  part(GEO.cyl, M.armor, torso, 0, .7, 0, 2.3, 1.0, 1.9);
  for (let i = 0; i < 2; i++) part(rockGeo(.05, 30 + i), M.armor, torso, 0, 1.7 + i * .8, .1, 2.3 - i * .1, .7, 1.7);
  part(rockGeo(.05, 33), M.armor, torso, 0, 4.5, .1, 3.0, 2.9, 2.1);
  part(GEO.box, M.dark, torso, 0, 4.7, 2.0, .35, 3.0, .3);
  for (const sx of [1, -1]) {
    part(rockGeo(.05, 40 + sx), M.armor, torso, sx * 3.4, 7.0, 0, 1.9, 1.05, 1.75);
    part(rockGeo(.05, 42 + sx), M.armor, torso, sx * 3.75, 6.2, .05, 2.0, .85, 1.85);
    part(rockGeo(.05, 44 + sx), M.armor, torso, sx * 4.0, 5.4, .1, 1.9, .7, 1.8);
    for (let k = 0; k < 4; k++) { const sp = new THREE.Mesh(GEO.cone, M.spike), dir = new V3(sx * (.25 + k * .18), 1, -.25 + k * .05).normalize(), len = 2.2 - k * .3; sp.quaternion.setFromUnitVectors(UPV, dir); sp.position.set(sx * (2.7 + k * .5), 7.7, -.3 + k * .1).addScaledVector(dir, len / 2); sp.scale.set(.22, len, .22); torso.add(sp); }
  }
  part(GEO.cyl, M.armor, torso, 0, 8.1, 0, 1.25, 1.2, 1.15);
  // the helm: crown of spikes and a burning eye slit
  const head = new THREE.Group(); head.position.set(0, 9.9, .3); torso.add(head);
  part(rockGeo(.04, 50), M.dark, head, 0, .2, 0, 1.35, 1.6, 1.45);
  part(GEO.box, M.armor, head, 0, -.25, 1.15, 1.7, 2.2, .5);
  part(GEO.box, M.ember, head, 0, .35, 1.42, 1.2, .14, .1);
  part(GEO.box, M.ember, head, 0, -.25, 1.42, .14, 1.0, .1);
  for (const sx of [1, -1]) { const gl = glowSprite(0xff7020, 1.8); gl.position.set(sx * .35, .35, 1.6); head.add(gl); }
  for (let i = 0; i < 11; i++) {
    const a = (i / 10 - .5) * 2.6, dir = new V3(Math.sin(a) * .75, 1, -.35 - Math.abs(a) * .1).normalize(), len = 4.2 - Math.abs(a) * 1.1;
    const sp = new THREE.Mesh(GEO.cone, M.spike); sp.quaternion.setFromUnitVectors(UPV, dir);
    sp.position.set(Math.sin(a) * 1.05, 1.3 - Math.abs(a) * .3, -.15 - Math.abs(a) * .2).addScaledVector(dir, len / 2); sp.scale.set(.2, len, .2); head.add(sp);
  }
  const cape = [];
  for (let i = 0; i < 5; i++) { const pg = new THREE.Group(); pg.position.set((i - 2) * 1.3, 7.5, -2.1); torso.add(pg); part(new THREE.PlaneGeometry(1.7, 17.5).translate(0, -8.75, 0), M.cloth, pg, 0, 0, 0); cape.push(pg); }
  const halo = glowSprite(0xa01808, 30, .3); halo.position.set(0, 4, -3); torso.add(halo);
  // arms: shoulder, elbow and spiked gauntlet, each joint its own group so poses are just a few angles
  const arms = [1, -1].map((sx, i) => {
    const sh = new THREE.Group(); sh.position.set(sx * 3.9, 6.5, .3); torso.add(sh);
    part(limbGeo(1.0, .85, .06, 60 + i), M.armor, sh, 0, -2.1, 0, 1, 4.2, 1);
    const el = new THREE.Group(); el.position.y = -4.2; sh.add(el);
    part(rockGeo(.05, 64 + i), M.dark, el, 0, 0, 0, 1.05, 1.05, 1.05);
    part(GEO.cone, M.spike, el, 0, 0, -1.2, .25, 1.5, .25).rotation.x = -Math.PI / 2;
    part(limbGeo(.8, 1.0, .06, 62 + i), M.armor, el, 0, -2.0, 0, 1, 4.0, 1);
    const fist = new THREE.Group(); fist.position.y = -4.4; el.add(fist);
    part(rockGeo(.05, 66 + i), M.armor, fist, 0, -.2, 0, 1.0, 1.05, .95);
    for (let k = 0; k < 4; k++) part(GEO.cone, M.spike, fist, -.55 + k * .37, -.5, .75, .1, .55, .1).rotation.x = Math.PI / 2;
    return { sh, el, fist };
  });
  // the One Ring on his left hand, the great mace in his right
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.3, .1, 6, 12), M.gold); ring.position.set(.2, -.75, .5); ring.rotation.x = Math.PI / 2; arms[0].fist.add(ring);
  const ringGlow = glowSprite(0xffc040, 2.2); ringGlow.position.set(.2, -.8, .7); arms[0].fist.add(ringGlow);
  const mace = new THREE.Group(); mace.position.y = -.35; arms[1].fist.add(mace);
  part(GEO.cyl, M.dark, mace, 0, -4.2, 0, .3, 10, .3);
  part(GEO.cone, M.spike, mace, 0, 1.2, 0, .25, .9, .25);
  const mh = new THREE.Group(); mh.position.y = -9.6; mace.add(mh);
  part(rockGeo(.08, 70), M.dark, mh, 0, 0, 0, 1.2, 1.5, 1.2);
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, fl = part(GEO.box, M.spike, mh, Math.cos(a) * 1.1, .2, Math.sin(a) * 1.1, .18, 2.4, .9); fl.rotation.y = Math.PI / 2 - a; }
  part(GEO.cone, M.spike, mh, 0, -1.7, 0, .4, 1.6, .4).rotation.x = Math.PI;
  mh.add(glowSprite(0xff4010, 4, .5));
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(2.1, 16), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
  scene.add(root);
  const Sm = { root, hips, torso, head, cape, legs, arms, mace, mh, ring, ringGlow, shadow }; addSkin(Sm, 'sauron', root, root, [ringGlow]); return Sm;   // with your own model, BFME's Sauron
}
function showSauron(v) { SAURON.root.visible = SAURON.shadow.visible = v; }

// --- poses: hip height, torso lean and twist, legs, and each arm as a direction in torso space plus an elbow bend ---
const POSE_KEYS = ['hipY', 'lean', 'twist', 'thL', 'thR', 'knL', 'knR', 'bL', 'bR', 'grip', 'look'];
function mkPose() { return { hipY: 10.95, lean: 0, twist: 0, thL: 0, thR: 0, knL: 0, knR: 0, aL: new V3(.2, -1, .15).normalize(), bL: -.6, aR: new V3(-.2, -1, .25).normalize(), bR: -1.3, grip: -1.1, look: .2 }; }
function applySauronPose(p) {
  const Sm = SAURON;
  Sm.hips.position.y = p.hipY; Sm.torso.rotation.set(p.lean, p.twist, 0, 'YXZ'); Sm.head.rotation.x = p.look;
  Sm.legs[0].th.rotation.x = p.thL; Sm.legs[1].th.rotation.x = p.thR; Sm.legs[0].kn.rotation.x = p.knL; Sm.legs[1].kn.rotation.x = p.knR;
  Sm.arms[0].sh.quaternion.setFromUnitVectors(DOWN, p.aL); Sm.arms[0].el.rotation.x = p.bL;
  Sm.arms[1].sh.quaternion.setFromUnitVectors(DOWN, p.aR); Sm.arms[1].el.rotation.x = p.bR;
  Sm.mace.rotation.x = p.grip;
}
function blendPose(cur, tgt, k) {
  for (const key of POSE_KEYS) cur[key] = lerp(cur[key], tgt[key], k);
  cur.aL.lerp(tgt.aL, k).normalize(); cur.aR.lerp(tgt.aR, k).normalize();
}
function poseWalk(ph, m) {
  const p = mkPose(), s = Math.sin(ph);
  Object.assign(p, { hipY: 10.95 - Math.abs(Math.cos(ph)) * .35 * m, lean: .12 * m, thL: -s * .42 * m, thR: s * .42 * m, knL: Math.max(0, Math.sin(ph + 1.6)) * .8 * m, knR: Math.max(0, Math.sin(ph + 1.6 + Math.PI)) * .8 * m });
  p.aL.set(.2, -1, .15 + s * .3 * m).normalize(); p.aR.set(-.2, -1, .25 - s * .2 * m).normalize(); return p;
}
function poseSlamWind() { const p = mkPose(); Object.assign(p, { lean: -.22, bR: -1.2, grip: -1.9, bL: -.9 }); p.aR.set(-.15, .8, -.55).normalize(); p.aL.set(.6, -.4, .7).normalize(); return p; }
function poseStuck(a) { const p = mkPose(); Object.assign(p, { hipY: 7.4, lean: 1.0, thL: -.9, thR: -.9, knL: 1.6, knR: 1.6, bR: 0, grip: -.25, bL: -.4, look: -.35 }); p.aR.set(0, -Math.sin(a), Math.cos(a)); p.aL.set(.5, -.6, .6).normalize(); return p; }
function poseSwipe(twist, a) { const p = mkPose(); Object.assign(p, { hipY: 9.9, lean: .3, twist, thL: -.35, thR: -.35, knL: .7, knR: .7, bR: 0, grip: -.15, bL: -.8 }); p.aR.set(-Math.cos(a), -Math.sin(a), 0); p.aL.set(.7, -.3, .6).normalize(); return p; }
function poseQuake(down) { const p = mkPose(); if (down) { Object.assign(p, { hipY: 9.4, lean: .35, thL: -.45, thR: -.45, knL: .9, knR: .9, bL: -.2, bR: -.2 }); p.aL.set(.5, -.8, .5).normalize(); p.aR.set(-.5, -.8, .5).normalize(); } else { Object.assign(p, { lean: -.15, bL: -.5, bR: -.5, grip: -1.6, look: -.2 }); p.aL.set(.5, .85, .1).normalize(); p.aR.set(-.5, .85, .1).normalize(); } return p; }
function poseRain() { const p = mkPose(); Object.assign(p, { lean: -.1, bL: -.3, look: -.15 }); p.aL.set(.25, .95, .2).normalize(); return p; }
function poseHurt() { const p = mkPose(); Object.assign(p, { lean: -.32, bL: -.3, bR: -.3, look: -.4, hipY: 10.6 }); p.aL.set(.9, -.3, .2).normalize(); p.aR.set(-.9, -.3, .2).normalize(); return p; }
function poseRage() { const p = mkPose(); Object.assign(p, { lean: -.4, bL: -.4, bR: -.4, look: -.6, grip: -1.5 }); p.aL.set(.8, .5, .1).normalize(); p.aR.set(-.8, .5, .1).normalize(); return p; }

// work out, from the rig itself, where the mace lands when he slams and how wide it reaches when he swings
const SLAM = { ang: 0, x: 0, z: 4 }, SWIPE = { ang: .4, r: 4, a0: -1.57 };
function calibrateSauron() {
  const Sm = SAURON, r = Sm.root; r.position.set(0, 0, 0); r.rotation.set(0, 0, 0);
  const tip = () => { r.updateMatrixWorld(true); return Sm.mh.getWorldPosition(_a); };
  let lo = -1.4, hi = .55;
  for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; applySauronPose(poseStuck(m)); if (tip().y > .35) lo = m; else hi = m; }
  applySauronPose(poseStuck(SLAM.ang = lo)); tip(); SLAM.x = _a.x; SLAM.z = _a.z;
  lo = -.6; hi = 1.5;
  for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; applySauronPose(poseSwipe(0, m)); if (tip().y > .8) lo = m; else hi = m; }
  applySauronPose(poseSwipe(0, SWIPE.ang = lo)); tip(); SWIPE.r = Math.hypot(_a.x, _a.z); SWIPE.a0 = Math.atan2(_a.x, _a.z);
}
const slamR = () => Math.hypot(SLAM.x, SLAM.z), slamOff = () => Math.atan2(SLAM.x, SLAM.z);

// --- the Eye ---
function makeEye() {
  const g = new THREE.Group(); scene.add(g);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ map: TX.eye, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  disc.renderOrder = 2; g.add(disc);
  const halo = glowSprite(0xff5010, 14, .55); g.add(halo);
  const core = glowSprite(0xffd060, 5, .5); g.add(core);
  const M = lam(0x0e0a0c, { emissive: 0x1a0604 });
  for (const sx of [1, -1]) chain(g, [[3.3, -6, -.6], [3.9, -3, -.4], [3.8, 0, -.2], [3.1, 2.7, 0], [2.2, 4.7, .1]].map(([x, y, z]) => new V3(sx * x, y, z)), [.8, .62, .46, .3], M, M);
  part(GEO.cone, M, g, 0, -8.2, -.8, 2.8, 7.2, 2.4);
  return { g, disc, halo, core, baseY: 0 };
}
function poseEye(dt) {
  const e = LV.eye, hurtE = boss.hurtT > 0 && boss.state === 'eye', dying = boss.state === 'dying';
  e.g.position.y = e.baseY + Math.sin(T * 1.3) * .3;
  if (dying) e.g.position.x = CX + rand(-.3, .3);
  e.disc.lookAt(tw(P.s, P.x, P.y + 1, _a));
  const s = 1 + Math.sin(T * 5) * .04;
  e.disc.scale.set(3.6 * s * (hurtE ? 1.2 : 1), 2.3 * s * (hurtE ? .3 : 1), 1);
  e.halo.material.opacity = .5 + Math.sin(T * 7) * .1 + (hurtE ? .35 : 0);
  e.core.material.color.setHex(hurtE ? 0xffffff : 0xffd060);
  for (let k = 0; k < 4; k++) {
    const a = rand(0, TAU); e.disc.localToWorld(_a.set(Math.cos(a), Math.sin(a), 0));
    e.disc.getWorldPosition(_b); _c.subVectors(_a, _b).multiplyScalar(1.2);
    fx.spawn(_a.x, _a.y, _a.z, _c.x, _c.y + 1.5, _c.z, rand(.4, .8), 1.1, .2, CF1, CF2, 0, -1);
  }
}

// --- the fight ---
const boss = { state: 'off', t: 0, hp: 9, phase: 1, x: 0, z: -8, y: 0, face: 0, atk: null, atkT: 2, chipCD: 0, crateT: 8, hurtT: 0, walkPh: 0, moving: false, pose: null, cut: null, ckpt: false, orb: null, beam: null, eyeT: 2, eyeSeq: 0, flashed: false, landed: false, burst: false, hint: false, jumpHint: false, quakeHint: false, orbHint: false, rowHint: false };
const B_SPEED = [0, 1.8, 2.35], B_STUCK = [0, 2.4, 1.9], B_WIND = [0, 1.15, .9], B_REST = [0, 1.3, .85];
const EYE_SEQS = [null, ['volley', 'rows', 'ring', 'orb'], ['ring', 'volley', 'rows', 'orb'], ['volley', 'rows', 'orb']];
const lawnR = () => R - LV.lawnX;
const relW = (x, z, out) => out.set(CX + x, Y0, CZ + z);
function playerRel() { tw(P.s, P.x, 0, _g); return [_g.x - CX, _g.z - CZ]; }
function relTrack(x, z) { const t = toTrack(_g.set(CX + x, Y0, CZ + z)); t.s += Math.round((P.s - t.s) / CIRC) * CIRC; return t; }
function setPlayerRel(x, z) { const t = relTrack(x, z); P.s = t.s; P.x = t.x; }
function placeRel(o, x, z) { o.position.set(CX + x, Y0 + .06, CZ + z); }
function dustRing(p, n, sp) { for (let i = 0; i < n; i++) { const an = i / n * TAU; smoke.spawn(p.x, p.y + .1, p.z, Math.cos(an) * sp, .5, Math.sin(an) * sp, .8, .7, 2, CDUST, CSM2, 0, 3); } }
// a cutscene camera on Sauron, from Gandalf's side unless the tree would block the view, then from the courtyard's edge
function camAround(px, pz, dist, up) {
  let ux = px - boss.x, uz = pz - boss.z, l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l;
  const cx = boss.x + ux * dist, cz = boss.z + uz * dist, L2 = (cx - boss.x) ** 2 + (cz - boss.z) ** 2, u = clamp(-(boss.x * (cx - boss.x) + boss.z * (cz - boss.z)) / L2, 0, 1);
  if (Math.hypot(boss.x + (cx - boss.x) * u, boss.z + (cz - boss.z) * u) < lawnR() + 1.2 || Math.hypot(cx, cz) > R - .5) {
    // swing round to look across the courtyard at him from beside the tree
    const rb = Math.hypot(boss.x, boss.z) || 1; ux = -boss.z / rb; uz = boss.x / rb;
    if (Math.hypot(boss.x + ux * dist, boss.z + uz * dist) > R + 2) { ux = -ux; uz = -uz; }
  }
  const b = relW(boss.x, boss.z, new V3());
  return { p: b.clone().add(new V3(ux * dist, up, uz * dist)), l: b.clone().add(new V3(0, 3.5, 0)) };
}
function setLetterbox(on) { document.getElementById('lbox').classList.toggle('on', on); }
function bossLive() { return boss.state === 'fight' || boss.state === 'eye'; }
function bossAim() { return boss.state === 'eye' || boss.state === 'dying' ? LV.eye.disc.getWorldPosition(new V3()) : SAURON.torso.localToWorld(new V3(0, 4.5, 0)); }
function bossEndAttack() { if (boss.atk) killWarn(boss.atk.warn); boss.atk = null; boss.atkT = B_REST[boss.phase] + rand(0, .4); }
function clearBossHazards() {
  for (const w of waves) { scene.remove(w.mesh); w.mesh.geometry.dispose(); } waves.length = 0;
  if (boss.orb) { scene.remove(boss.orb.g); boss.orb = null; }
  boss.beam = null; BEAM.a.visible = BEAM.b.visible = false;
}
function resetBoss() {
  if (boss.atk) bossEndAttack();
  clearBossHazards();
  const eyeCk = !!(boss.ckpt && LV && LV.boss);
  Object.assign(boss, { state: LV && LV.boss ? (eyeCk ? 'eye' : 'wait') : 'off', t: 0, hp: eyeCk ? 3 : 9, phase: 1, x: 0, z: -7.5, y: 0, face: 0, atkT: 2, chipCD: 0, crateT: 8, hurtT: 0, walkPh: 0, moving: false, pose: null, cut: null, eyeT: 2, eyeSeq: 0, flashed: false, landed: false, burst: false });
  if (SAURON) showSauron(false);
  if (LV && LV.eye) { LV.eye.g.visible = eyeCk; LV.eye.g.scale.setScalar(1); }
  setLetterbox(false);
}
function bossHit(dmg, chip) {
  if (!bossLive() || (boss.hurtT > 0 && !chip)) return;
  if (chip) { if (boss.chipCD > 0) return; boss.chipCD = .3; }
  boss.hp = Math.max(0, boss.hp - dmg);
  sparks(bossAim(), chip ? 14 : 40, chip ? 6 : 10, [1, .9, .5], [1, .3, .1]);
  if (boss.state === 'eye') {
    if (boss.hp <= 0) { clearBossHazards(); for (const f of fireballs) killWarn(f.warn), scene.remove(f.mesh); fireballs = []; boss.state = 'dying'; boss.t = 0; Music.mode = 0; S.screech(); S.boom(); cam.shake = 1.2; flashV = .8; banner('THE EYE IS BLINDED!', 2.2); }
    else if (!chip) { boss.hurtT = 1.6; boss.eyeSeq = 0; boss.eyeT = 1; S.screech(); flashV = .5; cam.shake = .7; banner('IT BURNS!', 1); }
    else S.orcHit();
    return;
  }
  if (boss.hp <= 3) { startTransform(); return; }
  const ph = boss.hp > 6 ? 1 : 2, up = ph !== boss.phase; boss.phase = ph;
  if (chip) { S.orcHit(); if (up) banner('HE GROWS ANGRY!', 1.6); return; }
  bossEndAttack(); boss.hurtT = 1.3; S.roar(); S.boom(); cam.shake = .9; flashV = .4; P.invT = Math.max(P.invT, 1);
  banner(up ? 'HE GROWS ANGRY!' : 'HIT!', up ? 1.6 : .8);
}
function bossStartAttack(d) {
  const ph = boss.phase; let type;
  if (d < 3.4) type = ph > 1 && Math.random() < .45 ? 'quake' : 'swipe';
  else if (d < slamR() + 2.6) type = 'slam';
  else if (ph > 1 && d > 6.5 && Math.random() < .6) type = 'rain';
  else { boss.atkT = .25; return; }
  const a = boss.atk = { type, ph: 'wind', t: 0, tw: 0, wT: type === 'slam' ? B_WIND[ph] : type === 'swipe' ? (ph > 1 ? .62 : .82) : type === 'quake' ? .8 : .7 };
  if (type === 'slam') { a.warn = makeWarn(0xff3010); a.warn.scale.setScalar(1.9); S.roar(); }
  else if (type === 'swipe') { a.warn = makeWarn(0xffc020); a.warn.scale.setScalar(SWIPE.r + .9); S.whipWarn(); if (!boss.jumpHint) { boss.jumpHint = true; banner('JUMP THE MACE!', 1.2); } }
  else if (type === 'quake') S.roar();
  else { a.n = 4; a.fired = 0; S.roar(); }
}
function bossFireball(from, px, pz, spread, T0) {
  const a = rand(0, TAU), r = spread ? rand(.8, spread) : 0; let tx = px + Math.cos(a) * r, tz = pz + Math.sin(a) * r;
  const rr = Math.hypot(tx, tz), lo = lawnR() + .8, hi = R - .8, k = clamp(rr, lo, hi) / (rr || 1); tx *= k; tz *= k;
  const t = relTrack(tx, tz); launchFireball(from, t.s, t.x, T0);
}
function bossAttack(dt, a, px, pz, d, aim) {
  a.t += dt;
  if (a.warn && a.ph === 'wind') pulseWarn(a.warn, a.t / a.wT);
  if (a.type === 'slam') {
    if (a.ph === 'wind') {
      // tracks you for most of the wind-up, then commits; the red circle shows exactly where the mace will land
      if (a.t < a.wT * .7 || a.aim === undefined) { a.aim = aim; a.reach = clamp(d, slamR() - .6, slamR() + 2.2); }
      boss.face += clamp(angDiff(boss.face, a.aim - slamOff()), -4 * dt, 4 * dt);
      a.ix = boss.x + Math.sin(a.aim) * a.reach; a.iz = boss.z + Math.cos(a.aim) * a.reach; placeRel(a.warn, a.ix, a.iz);
      if (a.t >= a.wT) { a.ph = 'strike'; a.t = 0; a.fx = boss.x; a.fz = boss.z; a.tx = a.ix - Math.sin(a.aim) * slamR(); a.tz = a.iz - Math.cos(a.aim) * slamR(); boss.face = a.aim - slamOff(); }
    } else if (a.ph === 'strike') {
      const u = Math.min(1, a.t / .16); boss.x = lerp(a.fx, a.tx, u); boss.z = lerp(a.fz, a.tz, u);
      if (u >= 1) {
        a.ph = 'stuck'; a.t = 0; S.smash(); cam.shake = 1.1; killWarn(a.warn); a.warn = null;
        const p = relW(a.ix, a.iz, new V3()); dustRing(p, 26, 8); sparks(p, 24, 8);
        if (state === 'play' && Math.hypot(px - a.ix, pz - a.iz) < 1.9 && P.y < 1.6) hurt('squash');
        for (const c of crates) if (c.alive && crateCenter(c).setY(Y0).distanceTo(p) < 2) spinCrate(c);
        if (!boss.hint) { boss.hint = true; banner('HIT HIM NOW!', 1.8); }
      }
    } else if (a.ph === 'stuck') {
      if (Math.random() < .4) flame(SAURON.mh.getWorldPosition(_a), 1, 1);
      // bent double over his mace: jump on his helm or spin into him
      const hp = SAURON.head.getWorldPosition(_b), hx = hp.x - CX, hz = hp.z - CZ, hy = hp.y - Y0, dh = Math.hypot(px - hx, pz - hz);
      if (state === 'play' && ((P.vy < 0 && dh < 1.8 && P.y > hy - 1.9 && P.y < hy + 1.2) || (P.spinT > 0 && (d < 2.6 || dh < 2.2) && P.y < hy + 1))) { if (P.spinT <= 0) bounce(13); bossHit(1); return; }
      if (a.t > B_STUCK[boss.phase]) { a.ph = 'back'; a.t = 0; }
    } else if (a.t > .7) bossEndAttack();
  } else if (a.type === 'swipe') {
    if (a.warn) placeRel(a.warn, boss.x, boss.z);
    if (a.ph === 'wind') {
      boss.face += clamp(angDiff(boss.face, aim), -2.5 * dt, 2.5 * dt); a.tw = -1.1 * smooth(a.t / a.wT);
      if (a.t >= a.wT) { a.ph = 'sweep'; a.t = 0; S.whip(); a.prev = boss.face + a.tw + SWIPE.a0; }
    } else if (a.ph === 'sweep') {
      const u = Math.min(1, a.t / .42); a.tw = lerp(-1.1, 2.5, u);
      const ang = boss.face + a.tw + SWIPE.a0, pa = Math.atan2(px - boss.x, pz - boss.z), rel = angDiff(a.prev, pa), span = angDiff(a.prev, ang);
      // the mace passed over your bearing this frame: jump it or get swatted
      if (state === 'play' && d > .4 && d < SWIPE.r + 1 && P.y < 1.1 && rel >= -.05 && rel <= span + .05) hurt('hit');
      flame(SAURON.mh.getWorldPosition(_a), 1.2, .8);
      a.prev = ang;
      if (u >= 1) { a.ph = 'back'; a.t = 0; killWarn(a.warn); a.warn = null; }
    } else { a.tw = lerp(2.5, 0, smooth(a.t / .55)); if (a.t >= .55) bossEndAttack(); }
  } else if (a.type === 'quake') {
    if (a.ph === 'wind') { if (a.t >= a.wT) { a.ph = 'stomp'; a.t = 0; } }
    else {
      if (a.t >= .14 && !a.done) { a.done = true; S.smash(); cam.shake = 1; addWave('ring', boss.x, boss.z, 8.5, 1.4); dustRing(relW(boss.x, boss.z, _a), 24, 7); if (!boss.quakeHint) { boss.quakeHint = true; banner('JUMP THE SHOCKWAVE!', 1.4); } }
      if (a.t > .7) bossEndAttack();
    }
  } else {
    if (a.ph === 'wind') { boss.face += clamp(angDiff(boss.face, aim), -2 * dt, 2 * dt); if (a.t >= a.wT) { a.ph = 'cast'; a.t = 0; } }
    else {
      if (a.t > a.fired * .25 && a.fired < a.n) { bossFireball(SAURON.ringGlow.getWorldPosition(new V3()), px, pz, a.fired ? 2.6 : 0, 1.3); a.fired++; S.whoosh(); }
      if (a.fired >= a.n && a.t > a.n * .25 + .4) bossEndAttack();
    }
  }
}
function keepBossIn() { const r = Math.hypot(boss.x, boss.z), k = clamp(r, lawnR() + 1.3, R - 1.4) / (r || 1); boss.x *= k; boss.z *= k; }
function bossFight(dt, px, pz) {
  const dx = px - boss.x, dz = pz - boss.z, d = Math.hypot(dx, dz), aim = Math.atan2(dx, dz);
  boss.moving = false;
  if (boss.hurtT > 0) { boss.hurtT -= dt; boss.x -= Math.sin(boss.face) * dt * 1.4; boss.z -= Math.cos(boss.face) * dt * 1.4; }
  else if (boss.atk) bossAttack(dt, boss.atk, px, pz, d, aim);
  else {
    // he trudges after you and turns slowly, so you can run rings round him; if the tree is in the way he walks round it
    let head = aim;
    const L2 = dx * dx + dz * dz, u = clamp(-(boss.x * dx + boss.z * dz) / (L2 || 1), 0, 1);
    if (u > 0 && u < 1 && Math.hypot(boss.x + dx * u, boss.z + dz * u) < lawnR() + 1.8) {
      const side = Math.sign(boss.x * pz - boss.z * px) || 1, rb = Math.hypot(boss.x, boss.z) || 1;
      head = Math.atan2(-boss.z / rb * side + boss.x / rb * .35, boss.x / rb * side + boss.z / rb * .35);
    }
    boss.face += clamp(angDiff(boss.face, head), -1.7 * dt, 1.7 * dt);
    const mv = d > 3 ? B_SPEED[boss.phase] : 0;
    boss.x += Math.sin(boss.face) * mv * dt; boss.z += Math.cos(boss.face) * mv * dt; boss.walkPh += dt * mv * 1.5; boss.moving = mv > 0;
    if (state === 'play') { boss.atkT -= dt; if (boss.atkT <= 0) bossStartAttack(d); }
  }
  keepBossIn();
  // he is solid: shove Gandalf aside rather than walk through him
  if (state === 'play' && P.y < 5) { const [qx, qz] = playerRel(), ex = qx - boss.x, ez = qz - boss.z, e = Math.hypot(ex, ez); if (e < 1.5 && e > 1e-3) setPlayerRel(boss.x + ex / e * 1.5, boss.z + ez / e * 1.5); }
}
function startTransform() {
  bossEndAttack(); clearBossHazards();
  for (const f of fireballs) killWarn(f.warn), scene.remove(f.mesh); fireballs = []; patches = [];
  boss.state = 'transform'; boss.t = 0; boss.hp = Math.min(boss.hp, 3); boss.hurtT = 0; boss.burst = false;
  setLetterbox(true); Music.mode = 0; S.roar(); cam.shake = .8; banner('THE DARK LORD RAGES!', 1.6);
}
function bossTransform(dt) {
  const t = boss.t, bw = relW(boss.x, boss.z, new V3()), eyeP = LV.eye.g.position;
  P.invT = Math.max(P.invT, .5);
  const [px, pz] = playerRel(), near = camAround(px, pz, 9.5, 4.5);
  if (t < 1.6) {
    for (let k = 0; k < 4; k++) flame(_a.set(bw.x + rand(-1.5, 1.5), bw.y + rand(0, 6), bw.z + rand(-1.5, 1.5)), 1.6, 3);
    boss.cut = near;
  } else {
    if (!boss.burst) {
      boss.burst = true; showSauron(false); flashV = 1.2; S.boom(); S.thunder(); cam.shake = 1.4;
      for (let k = 0; k < 6; k++) explosion(new V3(bw.x + rand(-1.5, 1.5), bw.y + rand(.5, 5), bw.z + rand(-1.5, 1.5)), 1.4);
    }
    // a column of fire climbs to where the Eye will open
    if (t < 3.3) for (let k = 0; k < 6; k++) { const u = Math.random(); fx.spawn(lerp(bw.x, eyeP.x, u) + rand(-.6, .6), lerp(bw.y + 1, eyeP.y, u) + rand(-.6, .6), lerp(bw.z, eyeP.z, u) + rand(-.6, .6), 0, 2, 0, .6, 1.4, .3, CF1, CF2); }
    if (t > 2.3) { if (!LV.eye.g.visible) { LV.eye.g.visible = true; S.roar(); S.thunder(); banner('THE EYE OF SAURON!', 2.4); } LV.eye.g.scale.setScalar(Math.max(.01, easeOut((t - 2.3) / 1.1))); }
    const u = smooth((t - 1.6) / 1.4);
    boss.cut = { p: near.p.lerp(relW(13, -3, new V3()).setY(Y0 + 6), u), l: near.l.lerp(eyeP, u) };
  }
  if (t > 5) { boss.state = 'eye'; boss.t = 0; boss.ckpt = true; boss.eyeT = 1.5; boss.eyeSeq = 0; setLetterbox(false); Music.mode = 1; banner('JUMP THE FIRE · GRAB THE LIGHT!', 2.6); }
}
function bossEye(dt, px, pz) {
  if (state === 'play') Music.mode = 1;
  if (boss.hurtT > 0) { boss.hurtT -= dt; return; }
  const hpI = clamp(Math.ceil(boss.hp), 1, 3), harder = 3 - hpI, from = () => LV.eye.disc.getWorldPosition(new V3());
  boss.eyeT -= dt;
  if (boss.orb || boss.beam) { if (boss.eyeT <= 0 && !boss.beam && state === 'play') { boss.eyeT = 2.4 - harder * .4; bossFireball(from(), px, pz, 0, 1.4); } return; }
  if (boss.eyeT > 0 || state !== 'play') return;
  const seq = EYE_SEQS[hpI], type = seq[boss.eyeSeq++ % seq.length];
  if (type === 'volley') { for (let i = 0; i < 4 + harder; i++) bossFireball(from(), px, pz, i ? 3.2 : 0, 1.25 + i * .22); S.roar(); boss.eyeT = 2.4; }
  else if (type === 'rows') { const n = 2 + harder; for (let i = 0; i < n; i++) addWave('row', 0, 0, 6.2 + harder, -R - i * 7); S.whoosh(); if (!boss.rowHint) { boss.rowHint = true; banner('JUMP THE FIRE!', 1.4); } boss.eyeT = 1.8 + n * .5; }
  else if (type === 'ring') { addWave('ring', 0, 0, 7, lawnR() + .2); S.smash(); cam.shake = .6; boss.eyeT = 2.0; }
  else { spawnOrb(px, pz); boss.eyeT = 1.6; }
}
// rows of fire that sweep the courtyard, and rings that spread from a point: both low enough to jump
const waves = [], CFW1 = [1, .5, .08], CFW2 = [.55, .08, .02];
// a lick of flame with a solid orange body, so the fire still reads against the pale paving
function wallFlame(x, z) { _a.set(CX + x, Y0 + .1, CZ + z); flame(_a, 1, 1.6); if (Math.random() < .5) smoke.spawn(_a.x + rand(-.2, .2), _a.y, _a.z + rand(-.2, .2), 0, rand(1.2, 2.2), 0, rand(.3, .5), .7, .2, CFW1, CFW2, 0, 0); }
function addWave(kind, x, z, v, r0) {
  const geo = kind === 'ring' ? new THREE.RingGeometry(.92, 1, 64).rotateX(-Math.PI / 2) : new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xe03a00, transparent: true, opacity: .9, depthWrite: false, side: THREE.DoubleSide }));
  scene.add(mesh); waves.push({ kind, x, z, v, r: r0, pr: r0, mesh });
}
function updateWaves(dt) {
  const [px, pz] = playerRel(), LR = lawnR();
  for (let i = waves.length - 1; i >= 0; i--) {
    const w = waves[i]; w.pr = w.r; w.r += w.v * dt;
    let hit = false, gone;
    if (w.kind === 'ring') {
      w.mesh.position.set(CX + w.x, Y0 + .07, CZ + w.z); w.mesh.scale.set(w.r, 1, w.r);
      for (let k = 0; k < 10; k++) { const a = rand(0, TAU), fx_ = w.x + Math.cos(a) * w.r, fz = w.z + Math.sin(a) * w.r, rr = Math.hypot(fx_, fz); if (rr < R - .3 && rr > LR) wallFlame(fx_, fz); }
      const d = Math.hypot(px - w.x, pz - w.z); hit = d > w.pr - .45 && d < w.r + .45; gone = w.r > 2 * R + 4;
    } else {
      const z = w.r, ch = Math.sqrt(Math.max(0, R * R - z * z));
      w.mesh.visible = ch > .1; w.mesh.position.set(CX, Y0 + .07, CZ + z); w.mesh.scale.set(Math.max(.01, 2 * ch), 1, .9);
      for (let k = 0; k < 10 && ch > .1; k++) { const fx_ = rand(-ch, ch); if (Math.hypot(fx_, z) > LR) wallFlame(fx_, z); }
      hit = pz > w.pr - .45 && pz < w.r + .45 && Math.abs(px) < ch; gone = z > R + .5;
    }
    if (hit && state === 'play' && P.y < 1.0) hurt('burn');
    if (gone) { scene.remove(w.mesh); w.mesh.geometry.dispose(); waves.splice(i, 1); }
  }
}
// the light of the West: grab it and Gandalf's staff hurls it at the Eye
function spawnOrb(px, pz) {
  let x = 0, z = 0;
  for (let k = 0; k < 24; k++) { const a = rand(0, TAU), r = rand(lawnR() + 2, R - 2); x = Math.sin(a) * r; z = Math.cos(a) * r; if (Math.hypot(x - px, z - pz) > 5) break; }
  const g = new THREE.Group(); part(GEO.ico, bas(0xffffff), g, 0, 0, 0, .32, .32, .32); g.add(glowSprite(0xbfe4ff, 2.8)); g.add(glowSprite(0xffffff, 1.2)); scene.add(g);
  // a shaft of light marks it from anywhere in the courtyard
  part(GEO.cyl, new THREE.MeshBasicMaterial({ color: 0xa8d8ff, transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false }), g, 0, 4, 0, .45, 9, .45);
  boss.orb = { x, z, g }; S.phial();
  if (!boss.orbHint) { boss.orbHint = true; banner('GRAB THE LIGHT!', 1.6); }
}
function updateOrb(dt) {
  const o = boss.orb; if (!o) return;
  o.g.position.set(CX + o.x, Y0 + 1 + Math.sin(T * 3) * .2, CZ + o.z); o.g.rotation.y += dt * 2;
  if (Math.random() < .6) fx.spawn(o.g.position.x + rand(-.4, .4), o.g.position.y + rand(-.4, .4), o.g.position.z + rand(-.4, .4), 0, rand(.5, 1.5), 0, .6, .25, .03, [1, 1, 1], [.5, .75, 1]);
  const [px, pz] = playerRel();
  if (state === 'play' && Math.hypot(px - o.x, pz - o.z) < 1.25 && P.y < 2.4) { scene.remove(o.g); boss.orb = null; boss.beam = { t: 0, hit: false }; P.fireAnim = .9; S.phial(); S.rocket(); }
}
const BEAM = { a: new THREE.Mesh(GEO.cyl, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })), b: new THREE.Mesh(GEO.cyl, new THREE.MeshBasicMaterial({ color: 0x8ac8ff, transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false })) };
BEAM.a.visible = BEAM.b.visible = false; BEAM.a.frustumCulled = BEAM.b.frustumCulled = false; scene.add(BEAM.a, BEAM.b);
function updateBeam(dt) {
  const bm = boss.beam; BEAM.a.visible = BEAM.b.visible = !!bm; if (!bm) return;
  bm.t += dt; P.fireAnim = Math.max(P.fireAnim, .1);
  const from = hob.tip.getWorldPosition(new V3()), to = LV.eye.disc.getWorldPosition(new V3()), w = Math.sin(Math.min(1, bm.t / .7) * Math.PI);
  setLimb(BEAM.a, from, to, .1 + w * .18); setLimb(BEAM.b, from, to, .3 + w * .5);
  for (let k = 0; k < 6; k++) { _a.lerpVectors(from, to, Math.random()); fx.spawn(_a.x, _a.y, _a.z, rand(-1, 1), rand(-1, 1), rand(-1, 1), .4, .35, .05, [1, 1, 1], [.5, .75, 1]); }
  if (bm.t > .25 && !bm.hit) { bm.hit = true; sparks(to, 40, 10, [1, 1, 1], [.6, .8, 1]); bossHit(1); }
  if (bm.t > .7) boss.beam = null;
}
function updateBoss(dt) {
  if (!LV || !LV.boss || boss.state === 'off') return;
  boss.t += dt; boss.chipCD -= dt; boss.cut = null;
  const [px, pz] = playerRel();
  updateWaves(dt); updateOrb(dt); updateBeam(dt);
  if (boss.state === 'wait') {
    if (state === 'play' && boss.t > 1) { boss.state = 'intro'; boss.t = 0; boss.landed = false; setLetterbox(true); showSauron(true); boss.x = 7; boss.z = -3; boss.y = 30; boss.face = Math.atan2(px - 7, pz + 3); S.whoosh(); }
  } else if (boss.state === 'intro') {
    // he drops out of the storm and lands in the courtyard
    const u = Math.min(1, boss.t / .75); boss.y = 30 * (1 - u * u); P.invT = Math.max(P.invT, .5);
    if (u >= 1 && !boss.landed) { boss.landed = true; boss.y = 0; S.smash(); S.roar(); cam.shake = 1.3; dustRing(relW(boss.x, boss.z, _a), 30, 9); banner('SAURON!', 2.2); }
    boss.cut = camAround(px, pz, 9, 4.5); boss.cut.l.y += Math.min(boss.y, 8) * .5;
    if (boss.t > 3) { boss.state = 'fight'; boss.t = 0; boss.atkT = 1.2; setLetterbox(false); Music.mode = 1; }
  } else if (boss.state === 'fight') bossFight(dt, px, pz);
  else if (boss.state === 'transform') bossTransform(dt);
  else if (boss.state === 'eye') bossEye(dt, px, pz);
  else if (boss.state === 'dying') {
    const e = LV.eye, ep = e.g.position; P.invT = 2;
    if (boss.t < 2.4) {
      e.g.scale.setScalar(Math.max(.05, 1 - boss.t / 2.4 * .7));
      if (Math.random() < .3) explosion(new V3(ep.x + rand(-3, 3), ep.y + rand(-3, 3), ep.z + rand(-1, 1)), .9);
      if (Math.random() < .04) boltAt(ep.clone());
    } else if (!boss.flashed) {
      boss.flashed = true; flashV = 1.4; S.boom(); S.thunder(); e.g.visible = false;
      for (let k = 0; k < 6; k++) explosion(new V3(ep.x + rand(-2, 2), ep.y + rand(-2, 2), ep.z), 1.5);
      if (LV.tree) LV.tree.userData.bloomT = 0; banner('VICTORY!', 2.6); S.win();
    }
    if (boss.t > 2.4) boss.cut = { p: new V3(CX, Y0 + 8, CZ + 14), l: new V3(CX, Y0 + 7, CZ) };
    if (boss.t > 5.5) { boss.state = 'dead'; boss.t = 0; }
  } else if (boss.state === 'dead') {
    P.invT = 2; boss.cut = { p: new V3(CX, Y0 + 8, CZ + 14), l: new V3(CX, Y0 + 7, CZ) };
    if (boss.t > 2 && iris.mode !== 'close' && state === 'play') { iris.mode = 'close'; iris.t = 0; }
    if (iris.mode === 'close' && iris.t >= .5 && state === 'play') { state = 'complete'; iris.mode = 'shut'; showTally('SAURON DEFEATED!', 'THE WHITE TREE BLOOMS AGAIN · PRESS START'); }
  }
  // rocket crates keep turning up so you can always fight back
  if (bossLive() && state === 'play') {
    boss.crateT -= dt;
    if (boss.crateT <= 0) { boss.crateT = 9; if (crates.filter(c => c.alive && c.type === 'r').length < 2) { const a = rand(0, TAU), r = rand(lawnR() + 2, R - 2); addCrate('r', a * R, R - r); gs.crateTotal++; } }
  }
  if (SAURON.root.visible) poseSauron(dt, px, pz);
  if (LV.eye && LV.eye.g.visible) poseEye(dt);
}
function poseSauron(dt, px, pz) {
  const Sm = SAURON, a = boss.atk, st = boss.state;
  skinPlay(Sm, st === 'dying' || st === 'dead' ? 'die' : st === 'transform' || boss.hurtT > 0 ? 'hit' : a ? 'attack' : boss.moving || st === 'intro' ? 'walk' : 'idle');
  let tgt, k = 8;
  if (st === 'transform') { tgt = poseRage(); k = 5; }
  else if (st === 'intro') tgt = boss.landed && boss.t < 1.2 ? poseQuake(true) : poseWalk(0, 0);
  else if (boss.hurtT > 0) tgt = poseHurt();
  else if (a && a.type === 'slam') { if (a.ph === 'wind') tgt = poseSlamWind(); else if (a.ph === 'back') { tgt = poseWalk(boss.walkPh, 0); k = 4; } else { tgt = poseStuck(SLAM.ang); k = 30; if (a.ph === 'stuck') tgt.lean += Math.sin(T * 26) * .03; } }
  else if (a && a.type === 'swipe') { if (a.ph === 'back') tgt = poseWalk(boss.walkPh, 0); else { tgt = poseSwipe(a.tw, SWIPE.ang); k = 14; } }
  else if (a && a.type === 'quake') { tgt = poseQuake(a.ph !== 'wind'); k = a.ph === 'wind' ? 6 : 25; }
  else if (a && a.type === 'rain') tgt = poseRain();
  else tgt = poseWalk(boss.walkPh, boss.moving ? 1 : 0);
  if (!boss.pose) boss.pose = poseWalk(0, 0);
  blendPose(boss.pose, tgt, 1 - Math.exp(-k * dt));
  if (a && a.type === 'swipe') boss.pose.twist = a.tw;   // the swing follows the hit test exactly
  applySauronPose(boss.pose);
  Sm.root.position.set(CX + boss.x, Y0 + boss.y, CZ + boss.z); Sm.root.rotation.set(0, boss.face, 0);
  if (st === 'transform') Sm.root.position.add(_a.set(rand(-.1, .1), 0, rand(-.1, .1)));
  Sm.root.updateMatrixWorld(true);
  Sm.shadow.position.set(CX + boss.x, Y0 + .04, CZ + boss.z); Sm.shadow.scale.setScalar(clamp(1 - boss.y * .03, .3, 1));
  Sm.cape.forEach((c, i) => { c.rotation.x = .15 - boss.pose.lean * .85 + Math.sin(T * 1.3 + i) * .08 + (boss.moving ? .12 : 0); c.rotation.z = Math.sin(T * .9 + i * 1.7) * .05; });
  Sm.ringGlow.scale.setScalar(a && a.type === 'rain' ? 6 : 2.2 + Math.sin(T * 4) * .3);
  for (let k2 = 0; k2 < 2; k2++) { Sm.torso.localToWorld(_a.set(rand(-3.8, 3.8), rand(7, 8.5), rand(-1, .5))); flame(_a, .7, 1.1); }
  if (Math.random() < .4) { Sm.torso.localToWorld(_a.set(rand(-3, 3), rand(2, 7), -2.6)); smoke.spawn(_a.x, _a.y, _a.z, rand(-.3, .3), rand(.6, 1.4), rand(-.3, .3), rand(1.2, 2), .5, 1.8, [.08, .03, .05], [.16, .08, .12], -.3, .5); }
  if (a && a.type === 'rain') { const p = Sm.ringGlow.getWorldPosition(_a); fx.spawn(p.x, p.y, p.z, rand(-1.5, 1.5), rand(0, 2), rand(-1.5, 1.5), .5, .35, .05, [1, .95, .5], [1, .4, .1], 2, 1); }
}
