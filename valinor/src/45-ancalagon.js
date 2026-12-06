'use strict';
// =====================================================================
//  ANCALAGON THE BLACK, redone as a Kingdom Hearts giant-boss battle in the sky (the brief: ancalagon-redo.md). He rears up out of the middle peak of
//  Thangorodrim from the waist, wings across the sky; you fly freely all round him, borne up by the Silmaril's light, and Vingilot sails the storm
//  beside you, Eärendil loosing the Silmaril's light at him and healing you once a phase. ?layout=ring: the old fight, steering Vingilot on a ring
//  (23-war-of-wrath.js).
//  Phase A of the brief: the flying and the arena (he stands in place and doesn't fight yet).
// =====================================================================
// the numbers to tune: flying (SPEED m/s, EASE how quickly you reach it, CLIMB m/s, DASH metres in DASH_T seconds, DASH_CD between dashes); the
// arena (its bubble: R across from his middle, Y0 to Y1 up; LAVA: below this the fires reach you, HEAT their harm a second); Thangorodrim
// (PEAK: the middle peak's height and radius; SIDE: the two lesser peaks [s, x, radius, height]); him (SC his size, Y where he stands, PITCH how
// far he rears); Vingilot (her loops: SHIP_R from him, SHIP_Y their height, SHIP_SP how fast; SHOT seconds between Eärendil's bolts)
const ANC = { SPEED: 14, EASE: 3.2, CLIMB: 10, DASH: 12, DASH_T: .24, DASH_CD: .7, R: 130, Y0: 30, Y1: 220, LAVA: 42, HEAT: 6,
  PEAK: [62, 58], SIDE: [[46, -105, 40, 46], [46, 105, 40, 44]], SC: 16, Y: 38, PITCH: -.78, SHIP_R: 152, SHIP_Y: 118, SHIP_SP: .075, SHOT: 4 };
const ancOn = () => !!LV && LV.wrath && BK_LAYOUT !== 'ring';
const AFL = { v: new V3(), y: 0, dashT: 0, dashCD: 0, dashV: null, lock: true, said: 0, warn: 0, healed: 0, ship: null, shipT: 0, shotT: 2, spires: [], lift: 0 };
function ancReset() { Object.assign(AFL, { v: new V3(), y: ANC.Y + 70, dashT: 0, dashCD: 0, dashV: null, lock: true, said: 0, warn: 0, healed: 0, shipT: 0, shotT: 2, lift: 0 }); }
// --- the arena, in plain shapes (phase A): the plain of Anfauglith in a mesh of lava cracks, Thangorodrim's three black peaks, black spires
//     rising from the plain to fly round, the storm's cloud over it all
function ancBuild(L, TH) {
  const first = scene.children.length, sky = TH.env, rockM = surf(TX.doomRock, { sky, color: 0x3a3236, rough: .9, bump: 4, glow: .5, side: THREE.DoubleSide });
  const crack = TX.ancCrack || (TX.ancCrack = mkTex(256, 256, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.lineCap = 'round';
    for (let k = 0; k < 26; k++) { let x = sr() * 256, y = sr() * 256, a = sr() * TAU; g.strokeStyle = sr() < .5 ? '#ff6a1a' : '#ffa040'; g.lineWidth = 1 + sr() * 2.5; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < 9; i++) { a += (sr() - .5) * 1.4; x += Math.cos(a) * 14; y += Math.sin(a) * 14; g.lineTo(x, y); } g.stroke(); } }));
  crack.wrapS = crack.wrapT = THREE.RepeatWrapping; crack.repeat.set(30, 30);
  const plain = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), ps1(new THREE.MeshLambertMaterial({ color: 0x241c1c, emissive: 0xffffff, emissiveMap: crack }))); plain.rotation.x = -Math.PI / 2; plain.position.copy(tw(0, 0, 0)); scene.add(plain);
  // Thangorodrim: the middle peak, broad and tallest, where he stands; the two lesser behind him either side, smoking; fire running down them
  const peak = (s, x, r, h) => { const g = new THREE.ConeGeometry(r, h, 14, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .12 * Math.sin(a * 5 + y * .1) + .06 * Math.sin(a * 11); if (y < h / 2 - .1) { p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } } g.computeVertexNormals();
    const q = tw(s, x, h / 2); part(g, rockM, scene, q.x, q.y, q.z); for (let k = 0; k < 4; k++) { const a = rand(0, TAU), gl = glowSprite(0xff5a10, r * .5, .55); tw(s + Math.cos(a) * r * .45, x + Math.sin(a) * r * .45, h * .45, gl.position); gl.userData.keep = true; scene.add(gl); } };
  peak(0, 0, ANC.PEAK[1], ANC.PEAK[0]); for (const [s, x, r, h] of ANC.SIDE) peak(s, x, r, h);
  // the spires: black, sharp, some tall enough to fly round; solid (see ancFly)
  AFL.spires = []; for (let k = 0, n = 0; k < 400 && n < 26; k++) { const a = rand(0, TAU), r = rand(70, 128), s = Math.cos(a) * r, x = Math.sin(a) * r, rr = rand(3, 6.5), h = rand(22, 78);
    if (AFL.spires.some(([s2, x2, r2]) => Math.hypot(s - s2, x - x2) < r2 + rr + 10) || ANC.SIDE.some(([s2, x2, r2]) => Math.hypot(s - s2, x - x2) < r2 + rr + 6)) continue; n++; AFL.spires.push([s, x, rr, h]);
    const q = tw(s, x, h / 2); part(new THREE.ConeGeometry(rr, h, 7, 1), rockM, scene, q.x, q.y, q.z); }
  // the storm's cloud: a low dark ceiling over the arena, red where the fires light it from below
  const cloud = TX.ancCloud || (TX.ancCloud = mkTex(256, 256, g => { g.fillStyle = '#3a3030'; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 140; k++) { const x = sr() * 256, y = sr() * 256, r = 10 + sr() * 40, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, sr() < .3 ? 'rgba(140,60,40,.5)' : 'rgba(90,80,80,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); } }));
  cloud.wrapS = cloud.wrapT = THREE.RepeatWrapping; cloud.repeat.set(5, 5);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshBasicMaterial({ map: cloud, color: 0xb0a0a0, side: THREE.DoubleSide, fog: true })); ceil.rotation.x = Math.PI / 2; ceil.position.copy(tw(0, 0, ANC.Y1 + 28)); scene.add(ceil);
  bakeScenery(scene.children.slice(first));
}
// --- him, standing on the middle peak from the waist up (phase A: he breathes and watches you; nothing hurts him yet)
function ancSpawn() {
  const m = makeDrogoth(); m.root.scale.setScalar(ANC.SC); m.shadow.visible = false; m.dark = false;
  m.body.traverse(o => { if (o.isMesh && o.material && o.material.color && o !== m.mouth) { o.material = o.material.clone(); o.material.color.setHex(0x2e2a30); if (o.material.emissive) o.material.emissive.setHex(0x1a0604); } });   // (the built dragon black too)
  const b = { m, boss: true, kind: 'N', name: 'ANCALAGON THE BLACK', title: 'ANCALAGON THE BLACK!', hp: 3000, max: 3000, bars: 3, r: 26, tall: 120, plaza: { near: true, s: 0, x: 0, y: ANC.Y + 80 }, s: 0, x: 0, y: ANC.Y, h: Math.PI, pitch: ANC.PITCH, state: 'idle', t: 0, flash: 0,
    upd: ancBossUpd, hitFn: (b, dmg) => { vfxImpact(tw(P.s, P.x, P.y + 1), false, 0xffd890); S.clash(); }, reactFn: () => null };   /* (phase A: blows spark off him) */
  URUKS.push(b); KH.boss = b; WR.boss = b; return b;
}
function ancBossUpd(b, dt) {
  const m = b.m; b.t += dt; b.flash -= dt; m.root.visible = true;
  b.h += angDiff(b.h, Math.atan2(P.x - b.x, P.s - b.s)) * Math.min(1, dt * .5); b.y = ANC.Y + Math.sin(T * .5) * 1.2; b.pitch = ANC.PITCH + Math.sin(T * .5) * .02;   // (he turns slowly to keep you in front of him, breathing)
  drDraw(b, dt, false, false); m.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (.25 + Math.sin(T * .7) * .08); }); skinPlay(m, 'idle');   // (wings spread wide across the sky)
  if (m.skin && m.skin.obj && !m.dark) { m.dark = true; m.skin.obj.traverse(o => { if (!o.isMesh) return; const cl = q => { const c = q.clone(); if (c.color) c.color.setHex(0x34303c); if (c.emissive) c.emissive.setHex(0x140404); return c; }; o.material = Array.isArray(o.material) ? o.material.map(cl) : cl(o.material); }); }   // (black)
}
const ancHead = () => { if (!WR.boss || !WR.boss.m) return tw(0, 0, ANC.Y + 120); WR.boss.m.root.updateMatrixWorld(true); return drMouth(WR.boss); };   // (his matrices brought up to date first: the sim steps without drawing)
// --- flying: W A S D across the camera's view, L up and C down, J a dash; let go and you hover, bobbing; the arena's bubble pushes you back gently,
//     the fires below burn you and lift you; the spires and peaks are solid
function ancFly(dt) {
  if (!WR.boss || WR.boss.gone) { WR.boss = null; ancSpawn(); if (!AFL.y) ancReset(); }
  AFL.dashT -= dt; AFL.dashCD -= dt;
  const c = Math.cos(cam.yaw), sn = Math.sin(cam.yaw), ds = inp.z * c - inp.x * sn, dx = inp.z * sn + inp.x * c, up = (inp.jump ? 1 : 0) - (keys.KeyC || keys.TDown ? 1 : 0);
  const want = new V3(ds * ANC.SPEED, up * ANC.CLIMB, dx * ANC.SPEED); if (want.x * want.x + want.z * want.z > ANC.SPEED * ANC.SPEED) { const k = ANC.SPEED / Math.hypot(want.x, want.z); want.x *= k; want.z *= k; }
  if (AFL.dashT > 0) AFL.v.copy(AFL.dashV); else AFL.v.lerp(want, 1 - Math.exp(-ANC.EASE * dt));
  let s = P.s + AFL.v.x * dt, x = P.x + AFL.v.z * dt; AFL.y += AFL.v.y * dt;
  // the bubble: past its edge, pushed back in softly, with a shimmer where you touch it
  const r = Math.hypot(s, x); if (r > ANC.R) { const k = (r - ANC.R); s -= s / r * k * Math.min(1, dt * 4); x -= x / r * k * Math.min(1, dt * 4); AFL.v.x -= s / r * k * dt * 6; AFL.v.z -= x / r * k * dt * 6; if (Math.random() < .5) vfx({ tex: 'flare', p: tw(s * 1.02, x * 1.02, AFL.y + rand(-3, 3)), life: .5, s0: 4, s1: 1, c0: 0xbfe0ff, c1: 0x4a6a9a, a: .5 }); }
  if (AFL.y > ANC.Y1) { AFL.y -= (AFL.y - ANC.Y1) * Math.min(1, dt * 4); AFL.v.y = Math.min(AFL.v.y, 0); }
  // the fires below: a warning, then heat and a push up
  if (AFL.y < ANC.LAVA + 10) { AFL.warn -= dt; if (AFL.warn <= 0) { AFL.warn = 4; banner('THE FIRES BELOW! FLY UP!', 1.4, true); } }
  if (AFL.y < ANC.LAVA) { AFL.v.y = Math.max(AFL.v.y, 8); if ((AFL.heatT = (AFL.heatT || 0) - dt) <= 0) { AFL.heatT = .5; khHurt(ANC.HEAT / 2, { s: P.s, x: P.x }, { unblock: true, kb: 0 }); } if (Math.random() < .5) bfire(tw(s, x, AFL.y - 1), 1, 2); }
  AFL.y = Math.max(AFL.y, ANC.Y0);
  // the solid things: the spires (cones), the peaks, his body (a column up the middle)
  const push = (cs, cx, rr) => { const d = Math.hypot(s - cs, x - cx); if (d < rr && d > .01) { s = cs + (s - cs) / d * rr; x = cx + (x - cx) / d * rr; } };
  for (const [cs, cx, rr, h] of AFL.spires) if (AFL.y < h) push(cs, cx, rr * (1 - AFL.y / h) + 1.2);
  if (AFL.y < ANC.PEAK[0]) push(0, 0, ANC.PEAK[1] * (1 - AFL.y / ANC.PEAK[0]) + 2); for (const [cs, cx, rr, h] of ANC.SIDE) if (AFL.y < h) push(cs, cx, rr * (1 - AFL.y / h) + 2);
  if (AFL.y < ANC.Y + 105) push(0, 0, 16);
  // hovering: a gentle bob when still; the trail of pale light as you go
  const sp = Math.hypot(AFL.v.x, AFL.v.z); AFL.lift = damp(AFL.lift, sp < 2 && Math.abs(AFL.v.y) < 1 ? 1 : 0, 2, dt);
  P.s = s; P.x = x; P.y = AFL.y + Math.sin(T * 1.8) * .35 * AFL.lift; P.vs = P.vx = P.vy = 0; P.ground = false; P.glide = true; P.airT = 1; P.standOn = null;
  if (sp > 1) P.heading = damp(P.heading, P.heading + angDiff(P.heading, Math.atan2(AFL.v.z, AFL.v.x)), 8, dt); else if (AFL.lock) P.heading = damp(P.heading, P.heading + angDiff(P.heading, Math.atan2(-P.x, -P.s)), 4, dt);
  if (sp > 3 || AFL.dashT > 0) vfx({ tex: 'flare', p: tw(P.s, P.x, P.y + 1), v: vRand(.4), life: .7, s0: AFL.dashT > 0 ? 1.6 : .9, s1: .1, c0: 0xfffbe8, c1: 0x9ac8ff, a: .6 });
  if (hit.KeyG) { AFL.lock = !AFL.lock; S.click(); }
  if (state === 'play' && !AFL.said) { AFL.said = 1; setTimeout(() => { if (ancOn() && state === 'play') banner('W A S D: FLY · L: UP · C: DOWN · J: AIR DASH · G: LOCK ON', 5, true); }, 3000); }
}
function ancDash() {   // a quick burst the way you're going (or straight ahead), nothing touching you while you're in it
  if (AFL.dashCD > 0) return; const c = Math.cos(cam.yaw), sn = Math.sin(cam.yaw); let ds = inp.z * c - inp.x * sn, dx = inp.z * sn + inp.x * c; const up = (inp.jump ? 1 : 0) - (keys.KeyC || keys.TDown ? 1 : 0);
  if (Math.hypot(ds, dx) < .3 && !up) { ds = c; dx = sn; } const v = new V3(ds, up * .7, dx).normalize().multiplyScalar(ANC.DASH / ANC.DASH_T);
  AFL.dashV = v; AFL.dashT = ANC.DASH_T; AFL.dashCD = ANC.DASH_CD; KH.invT = Math.max(KH.invT, ANC.DASH_T + .15); S.whoosh();
}
// --- the camera: behind you and a little below, so he looms; locked on, it turns to keep him (his head) in view and frames you both
function ancCam(dt) {
  const head = ancHead(), me = tw(P.s, P.x, P.y + 1.2);
  if (AFL.lock && WR.boss) { const hs = 0 - P.s, hx = 0 - P.x; cam.yaw += angDiff(cam.yaw, Math.atan2(hx, hs)) * (1 - Math.exp(-3 * dt)); }
  else { if (state === 'play' && inp.camT) cam.yaw += inp.camT * 1.8 * dt; else { const sp = Math.hypot(AFL.v.x, AFL.v.z); if (sp > 4 && inp.z > .2) cam.yaw += angDiff(cam.yaw, Math.atan2(AFL.v.z, AFL.v.x)) * (1 - Math.exp(-1.2 * dt)); } }
  const dh = Math.hypot(head.x - me.x, head.z - me.z) || 1, steep = AFL.lock && WR.boss ? clamp((head.y - me.y) / dh, 0, 2.5) : 0;   // (his head high above you: back off and drop lower, so you and it both stay in the picture)
  const c = Math.cos(cam.yaw), sn = Math.sin(cam.yaw), D = 10.5 + steep * 4;
  _a.copy(tw(P.s - c * D, P.x - sn * D, P.y - 1.4 - steep * 3));
  if (AFL.lock && WR.boss) _b.copy(me).lerp(head, Math.min(.32, 10 / (me.distanceTo(head) || 1))); else _b.copy(tw(P.s + c * 20, P.x + sn * 20, P.y + 4));
  if (cam.snap) { cam.wp.copy(_a); cam.wl.copy(_b); cam.snap = false; } const k = 1 - Math.exp(-7 * dt); cam.wp.lerp(_a, k); cam.wl.lerp(_b, k); camera.position.copy(cam.wp);
  const sh = cam.shake; cam.shake = Math.max(0, cam.shake - dt * 2.2); camera.position.add(_a.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(sh * .5)); camera.lookAt(cam.wl);
}
// --- Vingilot, your ally: wide weaving loops round him at changing heights, Eärendil loosing the Silmaril's light at him every few seconds; once a phase,
//     when you're low, a wash of light that heals you. She can't be hurt, and she rises out of the way when she'd come between you and his head
function ancUpdate(dt, TH) {
  const sh = TH.ship; AFL.shipT += dt * ANC.SHIP_SP; const t = AFL.shipT, r = ANC.SHIP_R + 28 * Math.sin(t * 2);
  let s = Math.cos(t) * r, x = Math.sin(t) * r, y = ANC.SHIP_Y + 40 * Math.sin(t * 2 + 1);
  { const cp = camera.position, hd = ancHead(), sp = tw(s, x, y), a = sp.clone().sub(cp), bb = hd.clone().sub(cp); if (a.length() < bb.length() && a.normalize().dot(bb.normalize()) > .97) AFL.lift2 = Math.min(1, (AFL.lift2 || 0) + dt * 1.5); else AFL.lift2 = Math.max(0, (AFL.lift2 || 0) - dt * .5); y += AFL.lift2 * 45; }   // (out of the line from the camera to his head)
  sh.root.visible = true; sh.root.rotation.set(0, 0, 0); sh.root.position.copy(tw(s, x, y)); sh.root.scale.setScalar(2.2);
  const t2 = t + .02, r2 = ANC.SHIP_R + 28 * Math.sin(t2 * 2); sh.root.lookAt(tw(Math.cos(t2) * r2, Math.sin(t2) * r2, ANC.SHIP_Y + 40 * Math.sin(t2 * 2 + 1) + AFL.lift2 * 45)); sh.root.rotateZ(-.25);
  sh.sail.scale.z = 1 + Math.sin(T * 3) * .08; sh.pen.rotation.x = Math.sin(T * 6) * .3; sh.star.scale.setScalar(5 + Math.sin(T * 7) * .6); sh.halo.material.opacity = .55 + Math.sin(T * 2) * .1;
  if (Math.random() < .8) vfx({ tex: 'star', p: sh.star.getWorldPosition(new V3()), v: vRand(3), life: .7, s0: 1.2, s1: .05, c0: 0xffffff, c1: 0x8ac8ff });
  // Eärendil's bolts at him: small harm (none yet, in phase A: they spark off)
  if (state === 'play' && (AFL.shotT -= dt) <= 0 && WR.boss) { AFL.shotT = ANC.SHOT; const from = sh.star.getWorldPosition(new V3()), g = glowSprite(0xe0f0ff, 5, 1); g.position.copy(from); g.material.map = vfxTex('star'); S.zap();
    khFx(g, (f, dt) => { const tgt = ancHead(), d = tgt.clone().sub(g.position), L = d.length(); g.position.addScaledVector(d.normalize(), Math.min(L, 140 * dt)); vfx({ tex: 'flare', p: g.position, life: .3, s0: 3, s1: .2, c0: 0xffffff, c1: 0x8ac8ff });
      if (L < 5) { vfxImpact(g.position.clone(), true, 0xbfe0ff); return false; } return f.t < 3; }); }
  // the heal: once a phase, when you're below a third
  const ph = WR.boss ? (WR.boss.hp > WR.boss.max * 2 / 3 ? 1 : WR.boss.hp > WR.boss.max / 3 ? 2 : 3) : 1;
  if (state === 'play' && KH.hp < KH.max / 3 && AFL.healed < ph) { AFL.healed = ph; KH.hp = Math.min(KH.max, KH.hp + KH.max * .6); flashV = Math.max(flashV, .4); banner("EÄRENDIL'S LIGHT!", 1.6, true); for (let q = 0; q < 30; q++) vfx({ tex: 'star', p: tw(P.s, P.x, P.y + 1).add(vRand(3)), v: vRand(4), life: 1, s0: 1.4, s1: .1, c0: 0xffffff, c1: 0x9ac8ff }); }
  // the eagles far off, the storm's lightning, embers
  for (const e of TH.eagles) { const u = e.userData; u.a += u.sp * dt; e.position.copy(tw(Math.cos(u.a) * u.r, Math.sin(u.a) * u.r, u.y + Math.sin(T + u.r) * 4)); e.rotation.y = -u.a + (u.sp > 0 ? 0 : Math.PI); e.children.forEach((c, i) => { if (i < 2) c.rotation.z = (i ? -1 : 1) * (.15 + Math.sin(T * 4 + u.r) * .35); }); }
  if (Math.random() < dt * .35) { flashV = Math.max(flashV, .35); S.zap(); }
  // the phone's buttons: JUMP climbs here, and DOWN appears beside it
  document.body.classList.toggle('flying', state === 'play'); const tj = document.getElementById('tJump'); if (tj && tj.textContent !== 'UP') tj.textContent = 'UP';
}
function ancOff() { if (document.body.classList.contains('flying')) { document.body.classList.remove('flying'); const tj = document.getElementById('tJump'); if (tj) tj.textContent = 'JUMP'; } }
