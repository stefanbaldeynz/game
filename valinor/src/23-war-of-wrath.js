'use strict';
// =====================================================================
//  THE WAR OF WRATH: Ancalagon the Black, greatest of the winged dragons, over Thangorodrim, and you aboard Vingilot with Eärendil, the Silmaril on his brow.
//  A and D fly the ship round the dragon, left and right as you see it; W and S climb and dive; guard rolls the ship sideways out of harm's way.
//  Attack looses bolts of the Silmaril's light at him (his head, while he gathers fire to breathe, takes three times the harm); magic, a great beam.
//  He breathes fire sweeping round after you (climb or dive out of it), hurls burning bolts that home on you (shoot them down), beats his wings in a
//  shockwave rolling out at his own height (go over or under it), and at the last he dives through the ring you fly. Three bars of him; then he falls.
// =====================================================================
const WR = { ang: 0, rad: 170, y: 125, vr: 0, vy: 0, rollT: 0, rollCD: 0, shotCD: 0, said: 0, won: false, boss: null, bolts: [] };
const WR_C = { Y: 125, R0: 125, R1: 225, Y0: 60, Y1: 215, FOOT: 70, SC: 9.5 };   // (the ship's ring round him: how near and far, low and high it may go; where his feet stand on Thangorodrim, and his size)
function wrathLayout() {   // (called as the levels are listed, before WR_C is: so its height is written out)
  if (ancGroundOn()) return ancgLayout();   // (on foot on Thangorodrim's crown: 48-ancalagon-ground.js)
  return { field: [-300, 300, -300, 300], start: BK_LAYOUT === 'ring' ? [170, 0] : [-140, 0], startY: BK_LAYOUT === 'ring' ? 125 : 128, noFloor: true, layout: { blocks: [], plazas: [] } }; }
function makeVingilot() {
  const root = new THREE.Group(), hullM = lam(0xf2f0ea, { emissive: 0x2a2a30 }), trimM = lam(0xd8b050, { emissive: 0x3a2a08 }), sailM = lam(0xfafaff, { side: THREE.DoubleSide, emissive: 0x30343c });
  // the hull, white and gold, its prow a swan's neck curving up
  const hull = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, TAU, Math.PI / 2, Math.PI / 2), hullM); hull.scale.set(1.6, 1.1, 5.2); root.add(hull);
  part(new THREE.TorusGeometry(1, .07, 6, 30), trimM, root, 0, 0, 0).scale.set(1.62, 5.25, 1); root.children[root.children.length - 1].rotation.x = Math.PI / 2;
  part(GEO_BOX, lam(0xc8b89a), root, 0, -.02, 0, 3, .08, 9.6);   // (the deck)
  const neck = new THREE.CatmullRomCurve3([new V3(0, 0, 4.8), new V3(0, 1.2, 6), new V3(0, 3, 6.3), new V3(0, 3.8, 5.6)]); root.add(new THREE.Mesh(new THREE.TubeGeometry(neck, 16, .28, 8), hullM));
  part(GEO.sph, hullM, root, 0, 3.9, 5.75, .42, .38, .7); part(GEO.cone, trimM, root, 0, 3.85, 6.45, .14, .5, .14).rotation.x = Math.PI / 2;
  // the mast and its sail, and a long pennant streaming back
  part(GEO.cyl, trimM, root, 0, 4.5, .6, .14, 9, .14); const sail = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 6, 6, 6), sailM); sail.position.set(0, 5.2, .9); root.add(sail);
  { const p = sail.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, (1 - (p.getX(i) / 2.6) ** 2) * .9); sail.geometry.computeVertexNormals(); }
  const pen = new THREE.Mesh(new THREE.PlaneGeometry(4, .5), sailM); pen.position.set(0, 9, -1.4); pen.rotation.y = Math.PI / 2; root.add(pen);
  // Eärendil at the prow, the Silmaril blazing on his brow
  const er = new THREE.Group(); er.position.set(0, 0, 3.8); root.add(er);
  part(GEO.cone, lam(0x2a3a6a, { side: THREE.DoubleSide }), er, 0, .8, 0, .38, 1.6, .38); part(GEO.sph, lam(0xe8c8a8), er, 0, 1.78, 0, .2, .22, .2); part(GEO.sph, lam(0xd8c890), er, 0, 1.88, -.04, .22, .2, .22);
  const star = glowSprite(0xffffff, 3.2, 1); star.position.set(0, 1.9, .22); er.add(star); const halo = glowSprite(0xbfe0ff, 14, .5); halo.position.copy(star.position); er.add(halo);
  const light = new THREE.PointLight(0xdfeeff, 2.2, 40, 2); light.position.set(0, 2, 0); er.add(light);
  root.visible = false; scene.add(root); return { root, sail, pen, star, halo };
}
function buildWrath(L, TH) {
  if (BK_LAYOUT !== 'ring') return ancBuild(L, TH);   // (the free-flying fight's arena: 45-ancalagon.js; ?layout=ring, the old)
  const first = scene.children.length, sky = TH.env, rockM = surf(TX.doomRock, { sky, color: 0x5a4a48, rough: .9, bump: 4, glow: .5, side: THREE.DoubleSide });
  // Thangorodrim: three black towers of slag and rock, fire running down them, the plain of Anfauglith ashen far below
  for (const [s, x, r, h] of [[-8, -10, 26, 98], [14, 6, 20, 84], [-4, 18, 17, 72]]) { const q = tw(s, x, h / 2); part(new THREE.ConeGeometry(r, h, 9, 4), rockM, scene, q.x, q.y, q.z); const g = glowSprite(0xff5a10, r * 1.8, .6); tw(s, x, h * .55, g.position); g.userData.keep = true; scene.add(g); }
  const plain = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), new THREE.MeshLambertMaterial({ color: 0x2a2220 })); plain.rotation.x = -Math.PI / 2; plain.position.copy(tw(0, 0, -.5)); scene.add(plain);
  { const cr = []; for (let k = 0; k < 160; k++) { const a = rand(0, TAU), r = rand(60, 900), q = tw(Math.cos(a) * r, Math.sin(a) * r, 0), h = rand(8, 60); cr.push([q.x, q.y + h * .3, q.z, rand(10, 40), h, rand(10, 40), rand(0, 3)]); } instanced(new THREE.IcosahedronGeometry(1, 1), rockM, cr); }
  bakeScenery(scene.children.slice(first));
}   // (the ship and the eagles are made as the level starts: see updateWrath)
THEMES.wrath = natTheme({
  wallTex: TX.rock, floorTex: TX.dark, tint: [.7, .65, .7], door: 0x4a3a4a,
  env: { sky: [0x0a0610, 0x2a0e14, 0x6a1a10, 0xff7a30], fog: [180, 1100], fogC: 0x3a1410, amb: [0x8a6a80, .9], hemi: [0xc8b0ff, 0x3a1008, .7], sun: [0xffd0a0, .7], east: [0xff6a30, .5], cloud: 0x2a1014, bloom: .55, embers: true },
  orc: MT_ORC,
  scenery(L) { buildWrath(L, this); },
});
const wrPos = () => [Math.cos(WR.ang) * WR.rad, Math.sin(WR.ang) * WR.rad];
function spawnAncalagon() {
  const m = makeDrogoth(); m.root.scale.setScalar(WR_C.SC); m.shadow.visible = false; m.dark = false;   /* (a dragon as great as a mountain: he stands on Thangorodrim and fights from there, as the genie does) */
  const b = { m, boss: true, kind: 'N', name: 'ANCALAGON THE BLACK', title: 'ANCALAGON THE BLACK!', hp: 1500, max: 1500, bars: 3, r: 60, tall: 95, plaza: { near: true, s: 0, x: 0, y: WR_C.Y }, s: 0, x: 0, y: WR_C.FOOT - 60, h: 0, state: 'intro', t: 0, cd: 3, n: 0, phase: 1, flash: 0,
    upd: anUpdate, hitFn: anHit, reactFn: () => null };
  URUKS.push(b); KH.boss = b; WR.boss = b; return b;
}
function anHit(b, dmg, fin, air, head) {
  if (!ukLive(b) || b.state === 'intro' || b.state === 'fall') return;
  b.hp -= dmg * (head ? 3 : 1); b.flash = .1; KH.target = b; KH.targetT = 6;
  if (head) { S.smash(); vfxImpact(drMouth(b), true, 0xffffff); banner('THE SILMARIL STRIKES HIS HEAD!', .8, true); }
  const ph = b.hp > b.max * 2 / 3 ? 1 : b.hp > b.max / 3 ? 2 : 3; if (ph > b.phase) { b.phase = ph; b.a = null; b.state = 'roar'; b.t = 0; S.roar(); cam.shake = 1; banner(ph === 2 ? 'HE BURNS WITH RAGE!' : 'HE TEARS AT THE SKY!', 2, true); }
  if (b.hp <= 0) { b.hp = 0; b.state = 'fall'; b.t = 0; b.a = null; S.roar(); banner('ANCALAGON FALLS!', 3, true); }
}
// his attacks: each one set up with a warning, then done (b.a holds it)
function anStart(b) {
  const P_ = b.phase, opts = ['breath', 'bolts', 'gust'].concat(P_ >= 2 ? ['breath', 'bolts'] : []).concat(['claw']).concat(P_ >= 3 ? ['claw', 'claw'] : []);
  const k = opts[Math.random() * opts.length | 0]; b.a = { k, t: 0, hit: false }; b.state = 'atk'; b.t = 0;
  if (k === 'breath') { b.a.lead = WR.ang + .5 * Math.sign(WR.spin || 1); banner('HE DRAWS BREATH: CLIMB OR DIVE!', 1.4, true); }
  if (k === 'gust') { b.a.y = b.y; banner('HIS WINGS! GO OVER OR UNDER!', 1.4, true); }
  if (k === 'claw') { b.a.dir = WR.ang + (WR.spin || 1) * .35; b.a.yy = WR.y; banner('HIS CLAW! CLIMB, DIVE OR ROLL!', 1.4, true); }
}
function anUpdate(b, dt) {
  const m = b.m; b.t += dt; b.flash -= dt; const [ps, px] = wrPos(), toS = Math.atan2(px - b.x, ps - b.s);
  let open = false;
  switch (b.state) {
    case 'intro': { m.root.visible = true; const k = Math.min(1, b.t / 3); b.y = WR_C.FOOT - 60 * (1 - k * k * (3 - 2 * k));   /* (he rears up out of the smoke of Thangorodrim) */ b.h += angDiff(b.h, toS) * Math.min(1, dt); if (b.t > .4 && !b.said) { b.said = 1; S.roar(); cam.shake = 1.2; banner('ANCALAGON THE BLACK!', 3, true); } if (b.t > 3.5) { b.state = 'idle'; b.t = 0; b.cd = 1.5; } break; }
    case 'idle': b.h += angDiff(b.h, toS) * Math.min(1, dt * 1.2); b.y = damp(b.y, WR_C.FOOT + Math.sin(T * .6) * 1.5, 1, dt); b.cd -= dt; if (b.cd <= 0 && state === 'play') anStart(b); break;   // (standing on the mountain, breathing; then his next attack)
    case 'roar': open = true; if (b.t > 2.4) { b.state = 'idle'; b.t = 0; b.cd = 1; } break;
    case 'atk': {
      const A = b.a; A.t += dt;
      if (A.k === 'breath') {   // a long gather of fire (strike his head now), then the stream, sweeping round after the ship
        if (A.t < 1.6) { b.charging = true; b.h += angDiff(b.h, A.lead) * Math.min(1, dt * 2); open = A.t > 1; const mp = drMouth(b); if (Math.random() < .8) vfx({ tex: 'flare', p: mp, v: vRand(2), life: .3, s0: 3, s1: 1, c0: 0xffffff, c1: 0xff6020 }); }
        else if (A.t < 4) { b.charging = false; open = true; b.h += angDiff(b.h, toS) * Math.min(1, dt * .9); const mp = drMouth(b), dir = new V3(Math.cos(b.h), 0, Math.sin(b.h)), wdir = tw(b.s + Math.cos(b.h), b.x + Math.sin(b.h), 0).sub(tw(b.s, b.x, 0)).normalize();
          for (let q = 0; q < 8; q++) { const v = wdir.clone().multiplyScalar(rand(110, 150)).add(vRand(10)); vfx({ tex: 'flare', p: mp, v, life: rand(.8, 1.1), s0: 10, s1: 40, c0: 0xfff0c0, c1: 0xa01000, a: .85 }); }
          const ang = angDiff(Math.atan2(px - b.x, ps - b.s), b.h), dy = Math.abs(WR.y - drMouth(b).y + tw(0, 0, 0).y);
          if (Math.abs(ang) < .3 && dy < 30 && (A.tick = (A.tick || 0) - dt) <= 0 && WR.rollT <= 0) { A.tick = .3; khHurt(9, { s: b.s, x: b.x }, { unblock: true, kb: 0 }); }
          cam.shake = Math.max(cam.shake, .25); }
        else { b.charging = false; b.a = null; b.state = 'idle'; b.cd = rand(1.2, 2.2) / b.phase; }
      } else if (A.k === 'bolts') {   // burning bolts hurled one after another, homing slowly on the ship: shoot them down
        open = A.t < 1.4; const n = 3 + b.phase * 2; while ((A.n || 0) < n && A.t > .3 + (A.n || 0) * .22) { A.n = (A.n || 0) + 1; anFireball(b); }
        if (A.t > 1.8) { b.a = null; b.state = 'idle'; b.cd = rand(1, 2) / b.phase; }
      } else if (A.k === 'gust') {   // a beat of the great wings: a ring of storm rolling out at his own height
        if (A.t > .9 && !A.hit) { A.hit = true; S.roar(); cam.shake = .8; const y = b.y + 55, ring = new THREE.Mesh(new THREE.RingGeometry(.96, 1, 96), new THREE.MeshBasicMaterial({ color: 0xffc080, transparent: true, opacity: .9, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
          ring.rotation.x = -Math.PI / 2; tw(b.s, b.x, y, ring.position); let got = false;
          khFx(ring, f => { const r = 40 + f.t * 75; ring.scale.set(r, r, 1); ring.material.opacity = .9 * (1 - r / 230); for (let q = 0; q < 3; q++) { const a = rand(0, TAU); vfx({ tex: 'flare', p: tw(b.s + Math.cos(a) * r, b.x + Math.sin(a) * r, y + rand(-3, 3)), life: .5, s0: 6, s1: 12, c0: 0xffe0b0, c1: 0x602010, a: .5 }); }
            if (!got && Math.abs(r - WR.rad) < 9 && Math.abs(WR.y - y) < 14 && WR.rollT <= 0) { got = true; khHurt(14, { s: b.s, x: b.x }, { unblock: true, kb: 0 }); WR.vr += 30; } return r < 230; }); }
        if (A.t > 2) { b.a = null; b.state = 'idle'; b.cd = rand(1.2, 2) / b.phase; }
      } else if (A.k === 'claw') {   // a sweep of his great claw through the sky ahead of the ship: a red arc where it will pass, then the blow
        if (A.t < 1.2) { b.h += angDiff(b.h, A.dir) * Math.min(1, dt * 2); if (Math.random() < .9) { const a = A.dir + rand(-.45, .45); vfx({ tex: 'flare', p: tw(Math.cos(a) * WR.rad, Math.sin(a) * WR.rad, A.yy + rand(-10, 10)), life: .35, s0: 7, s1: 2, c0: 0xff4020, c1: 0x800000, a: .7 }); } }
        else if (A.t < 1.7) { open = true; const k = (A.t - 1.2) / .5, a = A.dir - .45 + .9 * k, cp = tw(Math.cos(a) * WR.rad, Math.sin(a) * WR.rad, A.yy); for (let q = 0; q < 4; q++) vfx({ tex: 'streak', p: cp.clone().add(vRand(10)), life: .3, s0: 14, s1: 4, c0: 0xffe0c0, c1: 0x602010, a: .8 });
          if (!A.hit && Math.abs(angDiff(WR.ang, a)) < .14 && Math.abs(WR.y - A.yy) < 18 && WR.rollT <= 0) { A.hit = true; khHurt(20, { s: b.s, x: b.x }, { unblock: true, kb: 0 }); cam.shake = 1.2; WR.vr += 40; } }
        else { b.a = null; b.state = 'idle'; b.cd = rand(1.2, 2) / b.phase; }
      } else if (A.k === 'dive') {   // (no longer: he doesn't fly)
        const [s0, x0, y0] = A.from, L = 190, k = clamp((A.t - 1.1) / 1.6, 0, 1);
        if (A.t < 1.1) { if (!A.mark) { A.mark = khFx(null, f => { if (Math.random() < .9) { const t = rand(-1, 1); vfx({ tex: 'flare', p: tw(s0 + Math.cos(A.dir) * L * t * .5, x0 + Math.sin(A.dir) * L * t * .5, A.yy), life: .3, s0: 5, s1: 2, c0: 0xff4020, c1: 0x800000, a: .6 }); } return A.t < 1.1; }); } b.h += angDiff(b.h, A.dir) * Math.min(1, dt * 3); }
        else { const d = (k - .5) * L; b.s = Math.cos(A.dir) * d; b.x = Math.sin(A.dir) * d; b.y = lerp(y0, A.yy, Math.sin(k * Math.PI)); b.h = A.dir;
          if (!A.hit && Math.hypot(ps - b.s, px - b.x) < 24 && Math.abs(WR.y - b.y) < 14 && WR.rollT <= 0) { A.hit = true; khHurt(22, { s: b.s, x: b.x }, { unblock: true, kb: 0 }); cam.shake = 1.2; } }
        if (k >= 1) { b.s = damp(b.s, 0, 1.5, dt); b.x = damp(b.x, 0, 1.5, dt); if (Math.hypot(b.s, b.x) < 3) { b.a = null; b.state = 'idle'; b.cd = 1.5; } }
      }
      break;
    }
    case 'fall': {   // down onto Thangorodrim, and the towers break under him
      b.y -= dt * (4 + b.t * 6); b.h += dt * .15; m.body.rotation.z = Math.min(1.2, b.t * .3);   /* (he topples onto Thangorodrim) */ if (Math.random() < .7) vfxFireBurst(tw(b.s + rand(-20, 20), b.x + rand(-20, 20), b.y + rand(0, 20)), .8);
      if (b.y < WR_C.FOOT - 25 && !b.crashed) { b.crashed = true; cam.shake = 2; flashV = .8; S.smash(); S.roar(); for (let q = 0; q < 6; q++) vfxFireBurst(tw(rand(-30, 30), rand(-30, 30), rand(20, 70)), 3); }
      if (b.t > 4.5 && !WR.won) { WR.won = true; b.dead = true; b.gone = true; m.root.visible = false; roamWin('ANCALAGON IS FALLEN!'); }
      break;
    }
  }
  drDraw(b, dt, false, open); m.mouth.material.opacity = open ? 1 : .2; skinPlay(m, b.state === 'fall' ? 'die' : open ? 'attack' : 'idle');   // (standing, never flying)
  if (m.skin && m.skin.obj && !m.dark) { m.dark = true; m.skin.obj.traverse(o => { if (!o.isMesh) return; const cl = q => { const c = q.clone(); if (c.color) c.color.setHex(0x34303c); if (c.emissive) c.emissive.setHex(0x140404); return c; }; o.material = Array.isArray(o.material) ? o.material.map(cl) : cl(o.material); }); }   // (black, not Smaug's red)
}
function anFireball(b) {
  const p = drMouth(b), g = glowSprite(0xff7020, 6, 1); g.position.copy(p); let v = null, gone = false; S.whoosh();
  const fb = { g, dead: false }; WR.bolts.push(fb);
  khFx(g, (f, dt) => {
    if (fb.dead) { vfxFireBurst(g.position.clone(), 1); return false; }
    const [ps, px] = wrPos(), tgt = tw(ps, px, WR.y + 1); const want = tgt.clone().sub(g.position).normalize().multiplyScalar(26); v = v ? v.lerp(want, Math.min(1, dt * 1.1)) : want; g.position.addScaledVector(v, dt); vfxFireTrail(g.position);
    if (g.position.distanceTo(tgt) < 3.5) { if (WR.rollT <= 0) khHurt(10, { s: b.s, x: b.x }, { unblock: true, kb: 0 }); vfxFireBurst(g.position.clone(), 1.2); fb.dead = true; return false; }
    return f.t < 7;
  });
}
// a bolt of the Silmaril's light from Eärendil's brow: it flies at the dragon, and burns his head if it's open and gathering fire
function wrathShoot(big) {
  if (WR.shotCD > 0) return; WR.shotCD = big ? .8 : .16; const b = WR.boss; if (!b || !ukLive(b)) return;
  const sh = THEMES.wrath.ship, from = sh ? sh.star.getWorldPosition(new V3()) : tw(P.s, P.x, P.y + 2); S.zap();   // (the ship's made as it's first drawn)
  // aim: a burning bolt near the ship first, then his head if he's gathering fire, else his body
  const bolt = WR.bolts.filter(q => !q.dead).sort((p, q) => p.g.position.distanceTo(from) - q.g.position.distanceTo(from))[0], head = b.charging, aimAt = () => bolt && !bolt.dead && bolt.g.position.distanceTo(from) < 60 ? bolt.g.position.clone() : head ? drMouth(b) : b.m.root.getWorldPosition(new V3()).add(new V3(0, 14, 0));
  const g = glowSprite(0xe0f0ff, big ? 7 : 2.6, 1); g.position.copy(from); g.material.map = vfxTex('star');
  khFx(g, (f, dt) => {
    const t = aimAt(), d = t.clone().sub(g.position), L = d.length(); g.position.addScaledVector(d.normalize(), Math.min(L, (big ? 120 : 160) * dt)); g.material.rotation += dt * 8; vfx({ tex: 'flare', p: g.position, life: .2, s0: big ? 4 : 1.6, s1: .2, c0: 0xffffff, c1: 0x8ac8ff });
    if (L < 4) { if (bolt && !bolt.dead && bolt.g.position.distanceTo(g.position) < 6) { bolt.dead = true; S.clash(); } else { anHit(b, big ? 40 : 6, false, false, head && drMouth(b).distanceTo(g.position) < 12); vfxImpact(g.position.clone(), big, 0xbfe0ff); } return false; }
    return f.t < 2;
  });
}
function wrathMove(dt) {
  if (!WR.boss || WR.boss.gone && !WR.won) { WR.boss = null; if (!WR.won) spawnAncalagon(); }
  // A and D fly the ship round him, left or right (it holds still when let go); W and S climb and dive; it drifts back to a good distance from him on its own
  WR.va = damp(WR.va || 0, -inp.x * .42 * (130 / WR.rad), 4, dt); if (Math.abs(inp.x) > .1) WR.spin = -Math.sign(inp.x); WR.ang += WR.va * dt; WR.rollT -= dt; WR.rollCD -= dt; WR.shotCD -= dt;
  WR.vr = damp(WR.vr, (165 - WR.rad) * .8, 1.5, dt); WR.vy = damp(WR.vy, inp.z * 26, 5, dt);
  WR.rad = clamp(WR.rad + WR.vr * dt * (WR.rollT > 0 ? 2 : 1), WR_C.R0, WR_C.R1); WR.y = clamp(WR.y + WR.vy * dt, WR_C.Y0, WR_C.Y1);
  const [s, x] = wrPos(); P.s = s; P.x = x; P.y = WR.y; P.vs = P.vx = P.vy = 0; P.ground = true; P.standOn = null; P.heading = WR.ang + Math.PI / 2;
  if (state === 'play' && !WR.said) { WR.said = 1; setTimeout(() => { if (LV && LV.wrath && state === 'play') banner('A D: FLY ROUND HIM · W S: CLIMB, DIVE · ATTACK: THE SILMARIL · GUARD: ROLL', 4, true); }, 3500); }
}
function wrathRoll() { if (WR.rollCD > 0) return; WR.rollT = .6; WR.rollCD = 1.1; WR.va = (inp.x ? -Math.sign(inp.x) : WR.spin || 1) * 1.6 * (130 / WR.rad);   /* (a quick barrel-roll sideways round the ring, the way you push or the way she was going) */ KH.invT = Math.max(KH.invT, .6); S.whoosh(); }
function updateWrath(dt) {
  const TH = THEMES.wrath, on = !!LV && LV.wrath && state !== 'map' && state !== 'title'; if (TH.ship) TH.ship.root.visible = on; if (!on) { ancOff(); return; }
  if (!TH.ship) { TH.ship = makeVingilot();
    // the host of the Valar's eagles wheeling far off, and the storm
  TH.eagles = []; for (let k = 0; k < 14; k++) { const e = new THREE.Group(); for (const sx of [-1, 1]) part(GEO_BOX, lam(0x5a3a1a), e, sx * 2.2, 0, 0, 4.2, .12, 1.4).rotation.z = sx * .15; part(GEO.sph, lam(0x6a4422), e, 0, 0, 0, .6, .5, 1.6); e.userData = { a: rand(0, TAU), r: rand(140, 260), y: rand(90, 190), sp: rand(.08, .16) * (k % 2 ? 1 : -1), keep: true }; scene.add(e); TH.eagles.push(e); }
  }
  if (ancOn()) { ancUpdate(dt, TH); return; }   // (flying free, Vingilot your ally: see 45-ancalagon.js)
  const sh = TH.ship; sh.root.rotation.set(0, 0, 0); sh.root.position.copy(tw(P.s, P.x, P.y - .05));
  const fwd = tw(P.s - Math.cos(WR.ang) - Math.sin(WR.ang) * (WR.va || 0) * 1.5, P.x - Math.sin(WR.ang) + Math.cos(WR.ang) * (WR.va || 0) * 1.5, P.y - .05); sh.root.lookAt(fwd); sh.root.rotateZ(WR.rollT > 0 ? (1 - WR.rollT / .6) * TAU * WR.spin : (WR.va || 0) * 1.2); sh.root.rotateX(-WR.vy * .012);   // (her prow towards him, turning and banking the way she flies)
  sh.sail.scale.z = 1 + Math.sin(T * 3) * .08; sh.pen.rotation.x = Math.sin(T * 6) * .3; sh.star.scale.setScalar(3.2 + Math.sin(T * 7) * .4); sh.halo.material.opacity = .45 + Math.sin(T * 2) * .1;
  if (Math.random() < .7) vfx({ tex: 'star', p: sh.star.getWorldPosition(new V3()), v: vRand(2), life: .5, s0: .6, s1: .05, c0: 0xffffff, c1: 0x8ac8ff });
  for (const e of TH.eagles) { const u = e.userData; u.a += u.sp * dt; e.position.copy(tw(Math.cos(u.a) * u.r, Math.sin(u.a) * u.r, u.y + Math.sin(T + u.r) * 4)); e.rotation.y = -u.a + (u.sp > 0 ? 0 : Math.PI); e.children.forEach((c, i) => { if (i < 2) c.rotation.z = (i ? -1 : 1) * (.15 + Math.sin(T * 4 + u.r) * .35); }); }
  if (Math.random() < dt * .35) { flashV = Math.max(flashV, .35); S.zap(); }   // (the storm)
  for (let i = WR.bolts.length - 1; i >= 0; i--) if (WR.bolts[i].dead && !WR.bolts[i].g.parent) WR.bolts.splice(i, 1);
}
// landmarks: each made of plain shapes, white stone and gold for the Elves, dark iron for Angband, carved grey rock for the Dwarves
// masonry in Weathertop's manner, for Gondolin and Beleriand's places: every wall laid block on block in courses, three shades of stone, arches with their own ring of stones,
// battlements, round towers, houses under slates, flights of steps, cobbled ways with kerbs and lanterns. B: where the solid parts go (a level's blocks). flush() draws it all
function stoneKit(sky, cols, B) {
  const mats = cols.map(c => { const m = surf(TX.hdStone || TX.rock, { sky, color: c, rough: .9, bump: 3, tri: 2.4 }); m.color.multiplyScalar(1.5); return m; }), L = [[], [], []], CH = .9;
  const put = (s, x, y, w, h, th, a) => { const q = tw(s, x, y); L[Math.random() * 3 | 0].push([q.x, q.y, q.z, w, h, th, -a - trackAng(s) + rand(-.012, .012)]); };
  // a wall of length len: P(t) gives [s, x, the way it faces]; y0 its foot (a number, or of s, x); h its height (or of t); ops: openings [how far along, half width, height]
  const wall = (len, P, y0, h, th, { ops = [], cren = false, cap = true, solid = true, bw = 1.3 } = {}) => { const n = Math.max(1, Math.round(len / bw)), w = len / n;
    for (let k = 0; k < n; k++) { const t = (k + .5) / n, [s, x, a] = P(t), y = typeof y0 === 'function' ? y0(s, x) : y0, H = Math.max(CH, typeof h === 'function' ? h(t) : h), inOp = yy => ops.some(([oa, ow, oh]) => { const u = (t * len - oa) / ow; return Math.abs(u) < 1 && yy < oh - ow + ow * Math.sqrt(1 - u * u); });
      let base = -1.2, rows = Math.max(1, Math.round(H / CH)), ch = H / rows; for (let r = -1; r < rows; r++) { const yy = r * ch; if (r >= 0 && inOp(yy + ch * .5)) { base = yy + ch; continue; } const off = (r & 1) ? .3 * w / len : 0, [s1, x1, a1] = P(clamp(t + off, 0, 1)); put(s1, x1, y + yy + ch / 2, w * rand(.93, 1.02), ch - .04, th * rand(.93, 1.06), a1); }
      if (cap && !inOp(H - ch * .5)) put(s, x, y + H + .1, w + .02, .22, th + .28, a); if (cren && k % 2 === 0) put(s, x, y + H + .65, w * .96, .95, th * .8, a);
      if (solid && B && base < H) { const r = Math.max(.34, th * .55), m = Math.max(1, Math.ceil(w / (r * 2.2))); for (let q = 0; q < m; q++) { const o = ((q + .5) / m - .5) * w, ps = s - Math.sin(a) * o, px = x + Math.cos(a) * o; B.push([ps - r, ps + r, px - r, px + r, y + H + (cren ? .9 : .1), 'wall', y + base - .02]); } } } };   /* (its boxes no thicker than the wall) */
  const line = (s0, x0, s1, x1, y0, h, th = 1, o) => { const ds = s1 - s0, dx = x1 - x0, len = Math.hypot(ds, dx), a = Math.atan2(-ds, dx); wall(len, t => [s0 + ds * t, x0 + dx * t, a], y0, h, th, o); };
  const ring = (cs, cx, r, y0, h, th = 1, { a0 = 0, a1 = TAU, ...o } = {}) => wall(Math.abs(a1 - a0) * r, t => { const a = lerp(a0, a1, t); return [cs + Math.cos(a) * r, cx + Math.sin(a) * r, a]; }, y0, h, th, o);
  // the ring of stones round an arched opening (its middle at s, x; facing a; half width w, height h)
  const arch = (s, x, y, a, w, h, out = .6, m = mats[0]) => { const spr = h - w, n = Math.max(7, Math.round(w * 5)); for (let k = 0; k <= n; k++) { const e = k / n * Math.PI, al = Math.cos(e) * (w + .28), b = part(GEO_BOX, m, scene, 0, 0, 0, .5 + w * .03, .72, .4); tw(s + Math.cos(a) * out - Math.sin(a) * al, x + Math.sin(a) * out + Math.cos(a) * al, y + spr + Math.sin(e) * (w + .28), b.position); b.rotation.y = -a - trackAng(s); b.rotateZ(-(Math.PI / 2 - e)); }
    for (const sd of [-1, 1]) for (let yy = .4; yy < spr; yy += .8) put(s + Math.cos(a) * out - Math.sin(a) * sd * (w + .28), x + Math.sin(a) * out + Math.cos(a) * sd * (w + .28), y + yy, .55, .76, .42, a); };
  // a round tower, storey on storey ([radius, height] each), a string course between; slits for windows; its solid core; returns its top
  const tower = (s, x, y, st, { cren = true, win = true } = {}) => { let yy = y; st.forEach(([r, h], i) => { const len = TAU * r, ops = win ? [0, 1, 2, 3].map(k => [(k + .5) / 4 * len, .42, Math.min(h - .8, 2.6 + (h > 6 ? h * .35 : 0))]).filter(o => o[2] > 1.6).map(o => o) : []; wall(len, t => [s + Math.cos(t * TAU) * r, x + Math.sin(t * TAU) * r, t * TAU], yy, h, Math.min(.8, r * .4), { cap: true, cren: cren && i === st.length - 1, solid: false, ops: [], bw: Math.min(1.2, r * .42) });   /* (small enough stones to go round without their corners standing out) */
      for (const [al, ow, oh] of ops) { const a = al / r; for (const dy of h > 6 ? [oh - 1, oh - 3.6].filter(v => v > .6) : [h * .45]) { const p = tw(s + Math.cos(a) * (r + .36), x + Math.sin(a) * (r + .36), yy + dy), w = part(GEO_BOX, lam(0x1c1814, { emissive: 0x3a2408 }), scene, p.x, p.y, p.z, .5, 1.5, .2); w.rotation.y = -a; } }
      yy += h + .1; });
    const [r0] = st[0]; if (B) B.push([s - r0 * .85, s + r0 * .85, x - r0 * .85, x + r0 * .85, yy, 'wall', y - 3]); const [rt] = st[st.length - 1], q = tw(s, x, yy - .3); part(new THREE.CylinderGeometry(rt, rt, .5, 18), mats[1], scene, q.x, q.y, q.z); return yy; };
  // a house of coursed stone: an arched door, windows lit within, a gable roof of slates with stone ends, a chimney
  const slate = c => surf(TX.hdPlate || TX.hdStone || TX.rock, { sky, color: c, rough: .75, bump: 2.4, tri: 1.6 }), SL = {}, house = (s, x, w, d, h, hd, y0, roof = 0x4a6a9a) => { const f = [Math.cos(hd), Math.sin(hd)], r = [-Math.sin(hd), Math.cos(hd)], c = (a, b) => [s + f[0] * a + r[0] * b, x + f[1] * a + r[1] * b], o = { solid: false, cap: false };
    const A = c(d / 2, -w / 2), Bc = c(d / 2, w / 2), C = c(-d / 2, w / 2), D = c(-d / 2, -w / 2); line(...A, ...Bc, y0, h, .5, { ...o, ops: [[w / 2, .8, Math.min(2.6, h - .4)]] }); line(...Bc, ...C, y0, h, .5, o); line(...C, ...D, y0, h, .5, o); line(...D, ...A, y0, h, .5, o);
    const fc = c(d / 2, 0); arch(fc[0], fc[1], y0, hd, .8, Math.min(2.6, h - .4), .3); if (B) B.push([s - Math.max(w, d) * .48, s + Math.max(w, d) * .48, x - Math.max(w, d) * .48, x + Math.max(w, d) * .48, y0 + h + 2, 'wall', y0 - 2]);
    const g = new THREE.Group(); place(g, s, x, y0, hd); scene.add(g); part(GEO_BOX, lam(0x4a2e18), g, 0, 1.15, d / 2 - .1, 1.4, 2.3, .16); const lit = lam(0xffd890, { emissive: 0x8a5a18 }), rise = Math.min(w, d) * .55; for (const sx of [-1, 1]) if (w > 3.4) { part(GEO_BOX, mats[0], g, sx * w * .32, h * .55, d / 2 + .22, .95, 1.25, .16); part(GEO_BOX, lit, g, sx * w * .32, h * .55, d / 2 + .26, .62, .95, .16); }
    for (const sd of [-1, 1]) { part(GEO_BOX, mats[0], g, sd * (w / 2 + .22), h * .55, 0, .16, 1.25, .95); part(GEO_BOX, lit, g, sd * (w / 2 + .26), h * .55, 0, .16, .95, .62); }
    const rm = SL[roof] || (SL[roof] = slate(roof)), sl = Math.hypot(d / 2 + .35, rise), an = Math.atan2(rise, d / 2 + .35); for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { const u = (k + .5) / 4, b = part(GEO_BOX, rm, g, 0, h + rise * (1 - u) + .12, sd * (d / 2 + .35) * u, w + .7, .16, sl / 4 + .12); b.rotation.x = sd * (an + .05); }   // (rows of slates)
    part(GEO_BOX, mats[1], g, 0, h + rise + .16, 0, w + .8, .26, .4); for (const sd of [-1, 1]) for (let y = 0; y < rise - .3; y += .55) part(GEO_BOX, mats[(y * 2 | 0) % 3], g, sd * (w / 2 - .05), h + y + .28, 0, .5, .53, d * (1 - (y + .35) / rise)); part(GEO_BOX, mats[2], g, w * .3, h + rise * .8, -d * .2, .7, rise + .6, .7); };
  // steps from [s0, y0] up to [s1, y1] along s, at x, w wide, with a low wall either side
  const steps = (s0, s1, x, w, y0, y1, n, rail = true) => { for (let i = 0; i < n; i++) { const s = lerp(s0, s1, (i + .5) / n), y = lerp(y0, y1, (i + 1) / n), m = Math.max(1, Math.round(w / 1.6)); for (let k = 0; k < m; k++) put(s, x - w / 2 + (k + .5) / m * w, y - .2, w / m - .03, .4, Math.abs(s1 - s0) / n + .06, 0); if (rail) for (const sd of [-1, 1]) put(s, x + sd * (w / 2 + .3), y + .2, .6, 1.1, Math.abs(s1 - s0) / n + .05, 0); } };
  // a broken wall from some great ruin, round part of a circle, falling away at its ends, an arch in it, fallen blocks about
  const ruin = (s, x, r, a0, a1, h, at) => { const n = [0, 1, 2, 3, 4].map(() => rand(.35, 1)), len = Math.abs(a1 - a0) * r; n[0] = .15; n[4] = .2; n[2] = 1; ring(s, x, r, (a, b) => at(a, b), t => { const q = t * 4, i = Math.min(3, q | 0); return Math.max(.9, h * lerp(n[i], n[i + 1], q - i)); }, .95, { a0, a1, cap: false, ops: h > 4 ? [[len / 2, 1.2, 3.4]] : [] });
    if (h > 4) { const a = (a0 + a1) / 2, ss = s + Math.cos(a) * r, xx = x + Math.sin(a) * r; arch(ss, xx, at(ss, xx), a + Math.PI, 1.2, 3.4, .5); } for (let k = 0; k < 12; k++) { const a = lerp(a0, a1, Math.random()), d = r + rand(-4, 4), ss = s + Math.cos(a) * d, xx = x + Math.sin(a) * d; put(ss, xx, at(ss, xx) + .2, rand(.6, 1.3), rand(.4, .8), rand(.5, 1), rand(0, 3)); } };
  // the way: cobbles over the ground from stop to stop, worn kerbs, a lantern now and then (skip: where not)
  const way = (stops, at, hw, skip = () => false) => { const cob = surf((() => { const t = TX.cobble.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })(), { sky, rough: .8, bump: 3, env: .15 }); cob.side = THREE.DoubleSide; const pts = []; for (let i = 0; i + 1 < stops.length; i++) { const a = stops[i], b = stops[i + 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .8); for (let k = 0; k < n; k++) { const t = k / n; pts.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); } } pts.push(stops[stops.length - 1].slice(0, 2)); for (let q = 0; q < 8; q++) for (let i = 1; i < pts.length - 1; i++) { pts[i] = [(pts[i - 1][0] + pts[i][0] * 2 + pts[i + 1][0]) / 4, (pts[i - 1][1] + pts[i][1] * 2 + pts[i + 1][1]) / 4]; }
    const pos = [], uv = [], idx = []; let vv = 0, prev = false; pts.forEach(([s, x], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], h = Math.atan2(b[1] - a[1], b[0] - a[0]), ok = at(s, x) > -.7 && !skip(s, x); vv += .8; for (let e = 0; e <= 4; e++) { const t = e / 2 - 1, ps = s - Math.sin(h) * t * hw, px = x + Math.cos(h) * t * hw, q = tw(ps, px, Math.max(at(ps, px), (at(ps + .5, px) + at(ps - .5, px)) / 2, (at(ps, px + .5) + at(ps, px - .5)) / 2) + .15); pos.push(q.x, q.y, q.z); uv.push((t + 1) * hw / 1.1, vv / 1.8); } if (i && ok && prev) for (let e = 0; e < 4; e++) { const k = (i - 1) * 5 + e; idx.push(k, k + 1, k + 5, k + 5, k + 1, k + 6); } prev = ok;
      if (ok) for (const sd of [-1, 1]) if (Math.random() < .55) { const ps = s - Math.sin(h) * sd * (hw + .2), px = x + Math.cos(h) * sd * (hw + .2); put(ps, px, at(ps, px) + .1, rand(.5, .75), .26, rand(.4, .5), h + Math.PI / 2); }
      if (ok && i % 22 === 11) { const sd = i % 44 === 11 ? 1 : -1, ps = s - Math.sin(h) * sd * (hw + .7), px = x + Math.cos(h) * sd * (hw + .7), y = at(ps, px), q = tw(ps, px, y); put(ps, px, y + .3, .8, .7, .8, h); part(GEO.cyl, lam(0x2a2420), scene, q.x, q.y + 1.5, q.z, .07, 2.4, .07); part(GEO_BOX, lam(0x2a2420), scene, q.x, q.y + 2.85, q.z, .36, .12, .36); part(GEO_BOX, lam(0xffd890, { emissive: 0xb07020 }), scene, q.x, q.y + 2.6, q.z, .26, .4, .26); const gl = glowSprite(0xffc870, 2, .55); gl.position.set(q.x, q.y + 2.6, q.z); scene.add(gl); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, cob); m.receiveShadow = true; m.userData.keep = true; scene.add(m); };
  const flush = () => L.forEach((l, i) => { if (!l.length) return; const m = instanced(GEO_BOX, mats[i], l); m.castShadow = m.receiveShadow = true; m.userData.cast = true; m.frustumCulled = false; l.length = 0; });
  return { mats, put, wall, line, ring, arch, tower, house, steps, ruin, way, flush };
}
// Beleriand's landmarks in that masonry (each place's own stone), and its paved way with ruins beside it
const BEL_STONE = { angband: [0x5a5054, 0x4a4246, 0x3a3436], tolsirion: [0xd8d8d4, 0xc0c2c0, 0xa4a8a8], himring: [0xa4acb8, 0x8f98a6, 0x7a8494], hithlum: [0xc8ccc8, 0xb0b6b2, 0x949c98], nogrod: [0xb8b0a4, 0xa09888, 0x88806f], belegost: [0xa0a8b6, 0x8a93a2, 0x767f90], nargo: [0xf0dcb4, 0xdcc498, 0xc4aa80], menegroth: [0xd8d4c4, 0xc0bca8, 0xa4a48c], default: [0xf4f0e6, 0xe2deD4, 0xcac8c2] };
function belStone(L, c, at, B, way, trees, sky) {
  const M = stoneKit(sky, BEL_STONE[c.loc] || BEL_STONE.default, B), gold = lam(0xe0b040, { emissive: 0x3a2a04 }), iron = lam(0x2a2628, { emissive: 0x0a0404 }), PI = Math.PI, stops = [L.start, ...L.layout.plazas.map(p => [p.s, p.x])];
  const low = (s, x, r) => Math.min(at(s, x), at(s + r, x), at(s - r, x), at(s, x + r), at(s, x - r)), cone = (s, x, y, r, h, m) => { const q = tw(s, x, y); part(new THREE.ConeGeometry(r, h, 16), m, scene, q.x, q.y + h / 2, q.z); };
  const slateR = col => surf(TX.hdPlate || TX.hdStone || TX.rock, { sky, color: col, rough: .7, bump: 2.2, tri: 1.8 });
  // a great front built against a hill: wall, a tall arched door and lesser ones, pillars between, towers at its ends, steps up to it
  const front = (s, w, h, dw, dh, o = {}) => { const y = at(s - 3, 0), side = w * .3; M.line(s, -w / 2, s, w / 2, y, h, 1.6, { ops: [[w / 2, dw, dh], [w / 2 - side, 1.6, 5], [w / 2 + side, 1.6, 5]], cren: o.cren }); M.line(s, -w / 2 + .5, s, w / 2 - .5, y + h + .3, h * .12, 1.2, { solid: false });
    M.arch(s, 0, y, PI, dw, dh, 1); for (const sx of [-1, 1]) M.arch(s, sx * side, y, PI, 1.6, 5, .95); const q = tw(s + .3, 0, y); part(GEO_BOX, o.door || lam(0x2a1c10), scene, q.x, q.y + dh / 2, q.z, dw * 2.2, dh, .3); for (const sx of [-1, 1]) { const d = tw(s + .3, sx * side, y); part(GEO_BOX, lam(0x1a1410), scene, d.x, d.y + 2.5, d.z, 3.4, 5, .3); }
    for (const sx of [-1, 1]) for (const k of o.pillars || [.17, .45]) { const p = tw(s - 1.5, sx * w * k, y); part(new THREE.CylinderGeometry(.75, .9, h * .82, 12), M.mats[0], scene, p.x, p.y + h * .41, p.z); M.put(s - 1.5, sx * w * k, y + h * .84, 2.4, .8, 2.2, 0); M.put(s - 1.5, sx * w * k, y + .4, 2.3, .8, 2.3, 0); B.push([s - 2.4, s - .6, sx * w * k - .9, sx * w * k + .9, y + h * .8, 'wall', y - 2]); }
    for (const sx of [-1, 1]) { const top = M.tower(s, sx * (w / 2 + 2.6), y - 1, [[3.4, h * .75], [3, h * .5]]); if (o.roof) cone(s, sx * (w / 2 + 2.6), top, 3.5, 5.5, o.roof); const gl = glowSprite(o.glow || 0xffd890, 4, .6); tw(s - 1.6, sx * (dw + 1.6), y + 3.4, gl.position); scene.add(gl); } M.steps(s - 5, s - 1.6, 0, dw * 2 + 5, y - .05, y + .6, 4, false); B.push([s - 4.2, s - 1, -dw - 2.5, dw + 2.5, y + .3, 'floor', y - 2]); };
  M.way(stops, at, 2.1, (s, x) => c.mark === 'tower' && Math.hypot(s, x) < 14);
  switch (c.mark) {
    case 'gates': front(34, 46, 24, 4, 13, { door: lam(0x5a4020, { emissive: 0x140c02 }), roof: slateR(0x8a7a4a) }); trees(70, 'beech', (s, x) => s > 24); break;
    case 'caves': front(49, 30, 17, 3, 10, { door: lam(0x3a4a3a, { emissive: 0x081008 }), glow: 0x9ad8ff, roof: slateR(0x5a7a5a) }); trees(220, 'beech', (s, x) => s > 38 && Math.abs(x) < 24);
      { const x0 = 8.8, sA = -27.5, sB = -8.5, LB = sB - sA, yA = at(sA, x0), yB = at(sB, x0), yb = t => lerp(yA, yB, t) + Math.pow(Math.sin(t * PI), 1.4) * 1.3 + .05; for (let k = 0; k < 24; k++) { const t = (k + .5) / 24, s = lerp(sA, sB, t); for (let j = 0; j < 4; j++) M.put(s, x0 - 1.8 + j * 1.2, yb(t) - .3, 1.18, .6, LB / 24 + .04, 0); for (const sd of [-1, 1]) { M.put(s, x0 + sd * 2.6, yb(t) + .3, .5, 1.3, LB / 24 + .04, 0); B.push([s - .5, s + .5, x0 + sd * 2.6 - .3, x0 + sd * 2.6 + .3, yb(t) + .95, 'wall', yb(t) - .6]); if (k % 6 === 3) M.put(s, x0 + sd * 1.9, yb(t) - 4, 1.2, 7.2, 1.2, 0); } } L.spans = [{ s0: sA, x0, s1: sB, x1: x0, L: LB, hw: 2.5, ia: 'Menegroth', ib: 'Esgalduin', yAt: yb }]; } break;
    case 'iron': front(43, 44, 30, 5.5, 17, { cren: true, door: lam(0x3a1408, { emissive: 0x501400 }), glow: 0xff5010 }); for (const sx of [-1, 1]) for (let k = 0; k < 5; k++) cone(43 + rand(-2, 2), sx * (24.6 + rand(-2, 2)), at(40, 0) + 37, .6, rand(4, 8), iron); { const g = glowSprite(0xff5010, 26, .5); tw(40, 0, at(40, 0) + 9, g.position); scene.add(g); } for (const [s, x] of [[26, -30], [26, 30], [4, -36], [4, 36]]) { const top = M.tower(s, x, low(s, x, 4) - 1, [[3, 9], [2.6, 6]]); cone(s, x, top, 1, 5, iron); } if (!UTK.bel_magma) trees(60, 'dead'); break;
    case 'tower': { const y = low(0, 0, 8); const top = M.tower(0, 0, y, [[5.6, 12], [5, 11], [4.4, 10], [3.6, 8], [2.6, 6]]); cone(0, 0, top + .4, 2.9, 11, slateR(0x4a6a9a)); cone(0, 0, top + 10.6, .25, 3, gold); { const g = glowSprite(0xfff0c0, 7, .7); tw(0, 0, top + 2, g.position); scene.add(g); } M.ring(0, 0, 12, (s, x) => at(s, x) - .2, t => 4 + Math.sin(t * 19) * 1.1 + Math.sin(t * 43) * .7, 1, { a0: PI + .28, a1: PI - .28 + TAU, cap: false }); for (let k = 0; k < 5; k++) { const a = PI + (k + 1) / 6 * TAU; M.tower(Math.cos(a) * 12, Math.sin(a) * 12, low(Math.cos(a) * 12, Math.sin(a) * 12, 2) - .5, [[1.9, 7]]); } for (const sx of [-1, 1]) M.tower(-11.6, sx * 3.9, low(-12, 0, 3) - .5, [[1.5, 6]]); trees(60, 'dead', (s, x) => Math.hypot(s, x) < 16); break; }
    case 'fort': { const y = low(0, 0, 14), H = 8; M.line(14, -14, 14, 14, y, H, 1.4, { cren: true }); M.line(-14, 14, 14, 14, y, H, 1.4, { cren: true }); M.line(14, -14, -14, -14, y, H, 1.4, { cren: true }); M.line(-14, -14, -14, 14, y, H, 1.4, { cren: true, ops: [[14, 2.6, 6]] }); M.arch(-14, 0, y, PI, 2.6, 6, .9); const red = slateR(0x9a3a34);
      for (const [s, x] of [[14, 14], [14, -14], [-14, 14], [-14, -14]]) M.tower(s, x, y - 1, [[2.8, 10], [2.4, 4]]); M.tower(4, 0, y, [[4.4, 11], [3.8, 9]]);   /* (flat tops behind battlements, beacons on them: see himring) */ M.house(8, 8.5, 5, 4, 3.4, -PI / 2, y, 0x8a4a44); M.house(8, -8.5, 5, 4, 3.4, PI / 2, y, 0x8a4a44); trees(30, 'pine', (s, x) => Math.hypot(s, x) < 42); break; }
    case 'camp': for (let k = 0; k < 30; k++) { const s = rand(10, 50), x = rand(-40, 40), y0 = at(s, x); if (y0 < -.5 || way(s, x)) continue; const q = tw(s, x, y0), t = part(GEO.cone, lam(k % 3 ? 0x2a4a8a : 0xe8e0d0, { side: THREE.DoubleSide }), scene, q.x, q.y + 1.6, q.z, 2.2, 3.2, 2.2); t.rotation.y = rand(0, 3); B.push([s - 1.5, s + 1.5, x - 1.5, x + 1.5, y0 + 3, 'wall', y0 - 2]); if (k % 4 === 0) { part(GEO.cyl, lam(0x5a4430), scene, q.x + 2.6, q.y + 3, q.z, .1, 6, .1); part(GEO_BOX, lam(0x2a4a8a, { side: THREE.DoubleSide }), scene, q.x + 3.2, q.y + 5, q.z, 1.2, 1.6, .05); } } { const y = low(46, 0, 5); const t = M.tower(46, 0, y - .5, [[4, 9], [3.4, 6]]); cone(46, 0, t, 3.8, 6, slateR(0x3a5a8a)); } trees(80, 'pine'); break;
    case 'halls': { front(36, 34, 15, 3, 9, { door: lam(0x3a5a7a), roof: slateR(0x5a7aa8) }); for (const sx of [-1, 1]) for (let k = 0; k < 5; k++) { const s = 30 - k * 6, x = sx * 11, y = at(s, x); if (way(s, x)) continue; const q = tw(s, x, y), h = k % 2 ? 7 : 4.2; part(new THREE.CylinderGeometry(.7, .85, h, 12), M.mats[0], scene, q.x, q.y + h / 2, q.z); M.put(s, x, y + h + .3, 2, .6, 2, 0); M.put(s, x, y + .25, 2.1, .6, 2.1, 0); B.push([s - .9, s + .9, x - .9, x + .9, y + h, 'wall', y - 2]); } trees(50, 'pine', (s, x) => s > 8 && Math.abs(x) < 22); break; }
    case 'haven': { const sh = c.land === 'isle' ? -(c.big ? 70 : 48) : -34; for (let k = -2; k <= 2; k++) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) M.put(sh + 1 + i * 1.6, k * 14 - 3.4 + j * 2.2, -1.05, 2.15, 3.2, 1.55, 0);
      for (let k = 0; k < 5; k++) { const sp = new THREE.Group(); tw(sh - 8, (k - 2) * 14, -1, sp.position); scene.add(sp); part(GEO.sph, lam(0xf6f2ea), sp, 0, .4, 0, 1.4, .9, 4.4); part(GEO.cyl, lam(0x7a5a38), sp, 0, 4.5, 0, .1, 8, .1); const sl = part(new THREE.PlaneGeometry(3.6, 5), lam(0xfafaff, { side: THREE.DoubleSide }), sp, 0, 5, .2); sl.rotation.y = PI / 2; const nk = new THREE.CatmullRomCurve3([new V3(0, .6, 4), new V3(0, 1.8, 5), new V3(0, 3.2, 5.1), new V3(0, 3.5, 4.5)]); sp.add(new THREE.Mesh(new THREE.TubeGeometry(nk, 10, .2, 6), lam(0xf6f2ea))); }
      const lx = -26, ly = low(sh + 10, lx, 3), top = M.tower(sh + 10, lx, ly - 1, [[2.8, 9], [2.4, 7], [2, 6]]); cone(sh + 10, lx, top + .3, 2.3, 3.6, gold); const lh = glowSprite(0xfff0c0, 8, .8); tw(sh + 10, lx, top + 1, lh.position); scene.add(lh);
      for (let k = 0, n = 0; k < 300 && n < 14; k++) { const s = rand(sh + 14, sh + 56), x = rand(-44, 44), w = rand(4.4, 6), d = rand(3.8, 4.8); if (at(s, x) < -.2 || Math.hypot(s - (sh + 10), x + 26) < 8 || way(s, x) || stops.some(q => Math.hypot(q[0] - s, q[1] - x) < 19) || L.layout.hv && L.layout.hv.some(q => Math.hypot(q[0] - s, q[1] - x) < 8.5)) continue; const y = low(s, x, 3); if (Math.max(at(s + 3, x), at(s - 3, x), at(s, x + 3), at(s, x - 3)) - y > 2.4) continue; (L.layout.hv = L.layout.hv || []).push([s, x]); n++; const nr = stops.reduce((b, q) => Math.hypot(q[0] - s, q[1] - x) < Math.hypot(b[0] - s, b[1] - x) ? q : b); M.house(s, x, w, d, rand(3.6, 5) + 1, Math.atan2(nr[1] - x, nr[0] - s), y - .3, [0x4a80c0, 0x3a9ab0, 0x5a78b8][n % 3]); }
      trees(50, 'pine', (s, x) => s < sh + 58); break; }
    case 'dwarfgate': if (c.loc === 'belegost') front(32, 66, 40, 7, 22, { door: lam(0x1a1414, { emissive: 0x1a0800 }), glow: 0x9ad8ff, pillars: [.14, .3, .42], cren: true }); else front(32, 52, 30, 5, 16, { door: lam(0x1a1414, { emissive: 0x1a0800 }), glow: 0xff9a40, pillars: [.16, .42] }); { const y = at(29, 0); for (const sx of [-1, 1]) { const g = new THREE.Group(), KS = c.loc === 'belegost' ? 1.6 : 1; place(g, 28.5 - (KS - 1) * 2, sx * 15.5 * (KS > 1 ? 1.32 : 1), y, PI); g.scale.setScalar(KS); scene.add(g); const R_ = M.mats[0], R2 = M.mats[1]; part(GEO_BOX, R2, g, 0, 1, 0, 5, 2, 4); part(new THREE.CylinderGeometry(1.4, 2.1, 8, 8), R_, g, 0, 6, 0); part(GEO_BOX, R_, g, 0, 10.6, 0, 4.6, 2.2, 2.6); part(GEO.sph, R2, g, 0, 12.9, .2, 1.3, 1.45, 1.3); part(GEO.cone, R2, g, 0, 10.8, 1.1, 1.05, 3.2, .45).rotation.x = PI; part(new THREE.CylinderGeometry(1.45, 1.55, .9, 8), gold, g, 0, 13.9, .1); part(GEO.cyl, R_, g, 0, 7, 2.1, .32, 11, .32); part(GEO_BOX, R2, g, 0, 11.8, 2.1, 3, 2.1, .3); B.push([26, 31, sx * 15.5 - 2.6, sx * 15.5 + 2.6, y + 13, 'wall', y - 2]); } const fg = glowSprite(0xff8a30, 14, .6); tw(31, 0, y + 6, fg.position); scene.add(fg); } trees(40, 'pine', (s, x) => s > 20); break;
  }
  // --- each place's own character, after the books: Menegroth's pillared hall of stone beeches, Nargothrond's windows cut in the cliff and its bridge, the fortresses' banners and
  //     crags, Hithlum's turf-roofed halls, the havens' quays, sea walls, slipways and swan-ships, the dwarf-cities' forges ---
  const P_ = L.layout.plazas, last = P_[P_.length - 1], prev = stops[stops.length - 2], segOff = (s, x, m) => { const ds = last.s - prev[0], dx = last.x - prev[1], k = clamp(((s - prev[0]) * ds + (x - prev[1]) * dx) / (ds * ds + dx * dx), 0, 1); return Math.hypot(s - prev[0] - ds * k, x - prev[1] - dx * k) > m; };
  const leafG = lam(0xb8d878, { emissive: 0x2a3a10 }), lampB = (s, x, y, col = 0xcfe8ff, sz = 3) => { const gl = glowSprite(col, sz, .75); tw(s, x, y, gl.position); scene.add(gl); };
  const span = (sA, xA, sB, xB, w = 2.4) => { const LB = Math.hypot(sB - sA, xB - xA), a = Math.atan2(xB - xA, sB - sA), yA = at(sA, xA), yB = at(sB, xB), lift = Math.min(2.6, LB * .12), yb = t => lerp(yA, yB, t) + Math.pow(Math.sin(t * PI), 1.4) * lift + .05, n = Math.ceil(LB / .9), ca = Math.cos(a), sa = Math.sin(a);
    for (let k = 0; k < n; k++) { const t = (k + .5) / n, s = lerp(sA, sB, t), x = lerp(xA, xB, t); for (let j = 0; j < 3; j++) { const o = (j - 1) * w * .66; M.put(s - sa * o, x + ca * o, yb(t) - .3, w * .66, .6, LB / n + .04, -a + PI / 2); } for (const sd of [-1, 1]) { const ps = s - sa * sd * (w + .2), px = x + ca * sd * (w + .2); M.put(ps, px, yb(t) + .3, .45, 1.2, LB / n + .04, -a + PI / 2); B.push([ps - .35, ps + .35, px - .35, px + .35, yb(t) + .95, 'wall', yb(t) - .6]); } }
    for (const t of [.3, .7]) { const s = lerp(sA, sB, t), x = lerp(xA, xB, t); M.put(s, x, yb(t) - 3.4, 1.4, 6, 1.6, -a + PI / 2); } (L.spans = L.spans || []).push({ s0: sA, x0: xA, s1: sB, x1: xB, L: LB, hw: w + .1, ia: c.name, ib: 'bridge', yAt: yb }); };
  const ship = (s, x, h = 0, sc = 1) => { const sp = new THREE.Group(); place(sp, s, x, -1.05, h); sp.scale.setScalar(sc); scene.add(sp); part(GEO.sph, lam(0xf6f2ea), sp, 0, .4, 0, 1.4, .9, 4.4); part(GEO.cyl, lam(0x7a5a38), sp, 0, 4.5, 0, .1, 8, .1); const sl = part(new THREE.PlaneGeometry(3.6, 5), lam(0xfafaff, { side: THREE.DoubleSide }), sp, 0, 5, .2); sl.rotation.y = PI / 2; const nk = new THREE.CatmullRomCurve3([new V3(0, .6, 4), new V3(0, 1.8, 5), new V3(0, 3.2, 5.1), new V3(0, 3.5, 4.5)]); sp.add(new THREE.Mesh(new THREE.TubeGeometry(nk, 10, .2, 6), lam(0xf6f2ea))); part(GEO.sph, gold, sp, 0, 3.5, 4.5, .26, .2, .34); };
  const banner = (s, x, y, col, star) => { const b = new THREE.Group(); place(b, s, x, y); scene.add(b); part(GEO.cyl, iron, b, 0, 1.6, 0, .07, 3.6, .07); part(GEO_BOX, lam(col, { emissive: new THREE.Color(col).multiplyScalar(.15).getHex() }), b, .75, 2.2, 0, 1.4, 2.4, .05); if (star) part(new THREE.CircleGeometry(.4, 8), lam(star, { emissive: 0x403000 }), b, .75, 2.4, .04); };
  switch (c.loc) {
    case 'menegroth': {   // the Thousand Caves: Thingol's great hall, its pillars carved as beeches of stone with boughs of gold and silver, lamps hung among them, the river by it
      const n = 16, R_ = last.r + 1.8, y0 = last.y, H = 11; for (let k = 0; k < n; k++) { const a = (k + .5) / n * TAU, s = last.s + Math.cos(a) * R_, x = last.x + Math.sin(a) * R_; if (!segOff(s, x, 5)) continue; const q = tw(s, x, y0 - .3);
        belBeech(s, x, y0 - .3, H, { bark: M.mats[0], gold, leaf: k % 2 ? lam(0xf8d050, { emissive: 0x6a4a08 }) : lam(0xe8ecff, { emissive: 0x3a4050 }), r: .9, reach: 4.6, rise: 2.6, boughs: 5, lamp: k % 2 ? 0xfff0c0 : 0xcfe8ff });   // (a beech of stone: see belBeech)
        B.push([s - 1, s + 1, x - 1, x + 1, y0 + H, 'wall', y0 - 2]); }
      for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, q = tw(last.s + Math.cos(a) * 6, last.x + Math.sin(a) * 6, y0 + 7 + Math.sin(k) * .8); const gl = glowSprite(0xe8f4ff, 4.5, .6); gl.position.copy(q); scene.add(gl); }
      break; }
    case 'nargo': {   // Nargothrond: the cliff over the doors cut with windows and balconies in rows, lit within; the bridge over the Narog before them
      const y = at(31, 0), wx = k => -30 + (k + .5) * 60 / 11; for (let row = 0; row < 3; row++) { const yy = y + 24.6 + row * 7.5; M.line(34.8, -30, 34.8, 30, yy, 7.5, 1.4, { solid: false, cap: row === 2, cren: row === 2, ops: [...Array(11)].map((_, k) => [(k + .5) / 11 * 60, 1.1, 3.8]) }); for (let k = 0; k < 11; k++) { const x = wx(k); M.arch(34.8, x, yy, PI, 1.1, 3.8, .75); const q = tw(35.3, x, yy); part(GEO_BOX, lam(0x2a1c10, { emissive: row === 1 ? 0x9a6418 : 0x6a4410 }), scene, q.x, q.y + 1.9, q.z, 2.4, 3.8, .2); M.put(33.4, x, yy - .15, 3, .3, 1.6, 0); M.put(32.7, x, yy + .45, 3, .7, .25, 0); } }
      span(18, -5, 18, 13); break; }
    case 'tolsirion': {   // the isle in the river: white walls about it, a gate tower at the bridge, lanterns of watch
      for (const [s, x] of [[-14, 10], [-14, -10], [12, 13], [12, -13]]) { const t = M.tower(s, x, low(s, x, 2) - .5, [[2, 9], [1.7, 3]]); cone(s, x, t, 2.1, 3.4, slateR(0x4a6a9a)); lampB(s, x, t + 1, 0xfff0c0, 3); } break; }
    case 'himring': {   // the ever-cold hill, as in the painting: the star on blue banners from every tower, beacons burning on the towers' tops, crags of bare rock round the hill
      { const yb = low(0, 0, 14); for (const [s, x] of [[14, 14], [14, -14], [-14, 14], [-14, -14], [4, 2.4]]) banner(s, x + (s === 4 ? 0 : (x > 0 ? -1.2 : 1.2)), yb + (s === 4 ? 20.2 : 13.2), 0x2a4a9a, 0xf4f4ff); }
      { const yb = low(0, 0, 14); for (const [s, x, h] of [[14, 14, 13.6], [-14, -14, 13.6], [14, -14, 13.6], [4, 0, 20.6]]) { const q = tw(s, x, yb + h); part(new THREE.CylinderGeometry(1.1, .8, .8, 10), iron, scene, q.x, q.y, q.z); lampB(s, x, yb + h + 1.2, 0xff8a30, 7); (L.layout.forges = L.layout.forges || []).push([s, x, yb + h + 1.4]); (L.layout.beacons = L.layout.beacons || []).push([s, x, yb + h + .6]); } }
      const cr = []; for (let k = 0; k < 160 && cr.length < 40; k++) { const a = rand(0, TAU), r = rand(26, 60), s = Math.cos(a) * r, x = Math.sin(a) * r; if (way(s, x) || Math.max(Math.abs(s), Math.abs(x)) > 74) continue; const q = tw(s, x, at(s, x) - .3), h = rand(2, 7); cr.push([q.x, q.y + h * .4, q.z, rand(1, 2.4), h, rand(1, 2.4), rand(0, 3)]); B.push([s - .8, s + .8, x - .8, x + .8, at(s, x) + h * .8, 'wall', at(s, x) - 2]); } instanced(new THREE.ConeGeometry(1, 1, 5, 2), M.mats[2], cr); break; }
    case 'hithlum': {   // Hithlum: long halls of the Noldor in the cold, stone below and turf roofs, cairns along the shore of Mithrim
      for (let k = 0, n = 0; k < 160 && n < 6; k++) { const s = rand(12, 44), x = rand(-44, 44); if (way(s, x) || at(s, x) < .3 || Math.hypot(s - 46, x) < 10 || (L.layout.hh || []).some(q => Math.hypot(q[0] - s, q[1] - x) < 12)) continue; const y = low(s, x, 4); if (Math.max(at(s + 4, x), at(s - 4, x), at(s, x + 4), at(s, x - 4)) - y > 2) continue; (L.layout.hh = L.layout.hh || []).push([s, x]); n++; M.house(s, x, 9, 5, 3.2, Math.atan2(-x, -s), y - .3, 0x5a7a4a); lampB(s, x, y + 2, 0xffd890, 3); }
      for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, s = -10 + Math.cos(a) * 33, x = Math.sin(a) * 41; if (way(s, x) || at(s, x) < -.5) continue; const y = at(s, x); for (let j = 0; j < 4; j++) M.put(s + rand(-.2, .2), x + rand(-.2, .2), y + j * .5 + .2, 1.3 - j * .25, .5, 1.3 - j * .25, rand(0, 3)); }
      // as in the painting: a grey fortress of the Noldor against the mountains north of the lake, its walls following the slope, towers along them, the keep above
      { const fs = 56, fb = 67, y0 = (s, x) => at(s, x) - .6, blue = 0x2a4a8a;
        M.line(fs, -46, fs, 6, y0, 9, 1.6, { cren: true, ops: [[26, 2.6, 6.5]] }); M.arch(fs, -20, at(fs, -20) - .6, PI, 2.6, 6.5, .9);
        M.line(fs, -46, fb, -40, y0, 10, 1.6, { cren: true }); M.line(fs, 6, fb, 0, y0, 10, 1.6, { cren: true }); M.line(fb, -40, fb, 0, y0, 12, 1.6, { cren: true });
        for (const [s, x] of [[fs, -46], [fs, -33], [fs, -7], [fs, 6], [fb, -40], [fb, 0]]) { const y = low(s, x, 3) - 1, t = M.tower(s, x, y, [[3, 12 + (s === fb ? 3 : 0)], [2.6, 4]]); banner(s, x, t + .4, blue, 0xf4f4ff); lampB(s, x, y + 10, 0xffd890, 3); }
        { const s = 63, x = -20, y = low(s, x, 6) - 1, t = M.tower(s, x, y, [[6.2, 16], [5.2, 10], [3.8, 7]]); banner(s, x, t + .4, blue, 0xf4f4ff); lampB(s, x, t - 4, 0xfff0c0, 6); }
        for (const sd of [-1, 1]) { const q = tw(fs - 2, -20 + sd * 3.6, at(fs - 2, -20) + 2.8); part(GEO_BOX, lam(0xffd890, { emissive: 0xb07020 }), scene, q.x, q.y, q.z, .4, .6, .4); lampB(fs - 2, -20 + sd * 3.6, at(fs - 2, -20) + 2.8, 0xffc870, 3); } }
      break; }
    case 'vinyamar': {   // Vinyamar: Turgon's harbour below the halls, white quays, a lighthouse, swan-ships
      const sh = -34; for (let k = -2; k <= 2; k++) { if (Math.abs(k * 16) < 4) continue; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M.put(sh + 1 + i * 1.6, k * 16 - 2.2 + j * 2.2, -1.05, 2.15, 3.2, 1.55, 0); ship(sh - 7, k * 16, 0, .9); }
      { const t = M.tower(sh + 8, 34, low(sh + 8, 34, 3) - 1, [[2.6, 10], [2.2, 7]]); cone(sh + 8, 34, t, 2.3, 3.6, gold); lampB(sh + 8, 34, t + 1, 0xfff0c0, 8); }
      // as in the painting: tall white towers by the halls, carved round with spirals of gold, slender spires on them
      for (const [s, x, h] of [[42, -23, 22], [42, 23, 18], [30, -30, 15]]) { if (way(s, x)) continue; const y = low(s, x, 2.4) - .5, top = M.tower(s, x, y, [[2.2, h * .6], [1.7, h * .4]], { cren: false }); for (let k = 0; k < 40; k++) { const a = k * .42, q = tw(s + Math.cos(a) * 2.25, x + Math.sin(a) * 2.25, y + .8 + k * (h * .58) / 40), b = part(GEO_BOX, gold, scene, q.x, q.y, q.z, .34, .2, .7); b.rotation.y = -a; } cone(s, x, top, 1.6, 7, M.mats[0]); cone(s, x, top + 6.6, .3, 1.8, gold); lampB(s, x, top + 1.2, 0xc8e8ff, 4); }
      break; }
    case 'falas': {   // Eglarest: a sea wall along the haven with towers on it, a slipway with a ship's ribs on it, more ships in the haven
      const sh = -34; for (let x = -62; x < 62; x += 6) { if ([-28, -14, 0, 14, 28].some(q => Math.abs(q - x) < 5)) continue; const s0 = sh + 4 + 6 * Math.sin(x * .05), s1 = sh + 4 + 6 * Math.sin((x + 6) * .05); M.line(s0, x, s1, x + 6, (s, xx) => Math.min(at(s, xx), .5) - .6, 3.2, 1.1, { cren: true }); }
      for (const x of [-44, -20, 20, 44]) { const s = sh + 4 + 6 * Math.sin(x * .05), t = M.tower(s, x, -.8, [[2.4, 9], [2, 3]]); cone(s, x, t, 2.5, 3.4, slateR(0x4a80c0)); }
      { const x = -58, s = sh + 4 + 6 * Math.sin(x * .05), t = M.tower(s, x, -.8, [[3.2, 10], [2.6, 9], [2.1, 8]]); const q = tw(s, x, t); part(new THREE.CylinderGeometry(1.7, 1.7, 2.4, 12), lam(0xfff4c0, { emissive: 0xc0a040 }), scene, q.x, q.y + 1.2, q.z); cone(s, x, t + 2.4, 2.2, 3.4, gold); lampB(s, x, t + 1.2, 0xfff4c0, 14); }   // (the lighthouse of Eglarest, as in the painting)
      { const s0 = sh + 2, x0 = 52; for (let k = 0; k < 8; k++) M.put(s0 - k * 1.4, x0, .2 - k * .25, 3.6, .4, 1.4, 0); const g = new THREE.Group(); place(g, s0 - 4, x0, .6, 0); scene.add(g); for (let k = 0; k < 7; k++) { const r = part(new THREE.TorusGeometry(1.5, .12, 5, 12, PI), lam(0xa88a5a), g, 0, 1.3, -4 + k * 1.3); r.rotation.y = PI / 2; r.rotation.z = PI; } part(GEO_BOX, lam(0x8a6a48), g, 0, -.1, 0, .3, .3, 9.4); }
      break; }
    case 'balar': {   // Balar: cliffs all round the isle, a sea-arch over the hidden harbour
      const R0 = 70, cr = []; for (let k = 0; k < 80; k++) { const a = k / 80 * TAU, s = Math.cos(a) * (R0 + rand(-3, 1)), x = Math.sin(a) * (R0 + rand(-3, 1)); if (s < -40 && Math.abs(x) < 40) continue; const q = tw(s, x, -2), h = rand(5, 11); cr.push([q.x, q.y + h / 2, q.z, rand(3, 5), h, rand(3, 5), rand(0, 3)]); } instanced(new THREE.ConeGeometry(1, 1, 6, 2), M.mats[2], cr);
      for (const sx of [-1, 1]) M.tower(-74, sx * 9, -3, [[3.6, 10]], { win: false, cren: false }); M.arch(-74, 0, -1, PI, 6, 14, 0, M.mats[1]); ship(-78, 0, 0, 1.1); break; }
    case 'sirion': {   // the Havens of Sirion: bridges over the channels of the river-mouth, more ships moored along them
      for (const s of [-24, 40]) { const cx = 10 * Math.sin(s * .05); if (stops.some(q => Math.hypot(q[0] - s, q[1] - cx) < 18)) continue; span(s, cx - 8, s, cx + 8, 2.2); }
      for (const [s, h] of [[-12, .3], [8, -.3], [30, .2]]) { const cx = 10 * Math.sin(s * .05); if (at(s, cx) < -.8) ship(s, cx, h, .7); }
      // as in the painting: a palisade of pointed logs round the town's landward sides, wooden watchtowers with tall roofs over it
      const logM = surf(TX.wood, { sky, color: 0x9a7048, rough: .9, bump: 2.4, tri: 2 }), logs = [], tips = [], runP = (pts) => { for (let i = 0; i + 1 < pts.length; i++) { const [s0, x0] = pts[i], [s1, x1] = pts[i + 1], n = Math.ceil(Math.hypot(s1 - s0, x1 - x0) / .62); for (let k = 0; k < n; k++) { const s = lerp(s0, s1, k / n), x = lerp(x0, x1, k / n), y = at(s, x); if (y < -.3 || way(s, x) || stops.some(q => Math.hypot(q[0] - s, q[1] - x) < 16)) continue; const h = 3.6 + Math.sin(k * 2.3) * .3, q = tw(s, x, y); logs.push([q.x, q.y + h / 2 - .4, q.z, .3, h, .3, k]); tips.push([q.x, q.y + h - .4 + .35, q.z, .3, .7, .3, k]); if (k % 2 === 0) B.push([s - .5, s + .5, x - .5, x + .5, y + h, 'wall', y - 2]); } } };
      runP([[-30, -60], [10, -64], [50, -60], [60, -30], [62, 0]]); instanced(GEO.cyl, logM, logs); instanced(GEO.cone, logM, tips);
      let nt = 0; for (const [s, x] of [[-20, -56], [30, -58], [56, -40], [44, 30], [-24, 44]]) { if (nt >= 4 || at(s, x) < .2 || way(s, x) || stops.some(q => Math.hypot(q[0] - s, q[1] - x) < 14)) continue; nt++; const y = low(s, x, 2.6);
        for (const [a, b] of [[-1.3, -1.3], [-1.3, 1.3], [1.3, -1.3], [1.3, 1.3]]) { const q = tw(s + a, x + b, y); part(GEO.cyl, logM, scene, q.x, q.y + 4.5, q.z, .22, 9, .22); }
        const q = tw(s, x, y); part(GEO_BOX, logM, scene, q.x, q.y + 8.2, q.z, 3.6, .4, 3.6); for (const sd of [-1, 1]) { part(GEO_BOX, logM, scene, q.x + sd * 1.75, q.y + 8.9, q.z, .15, 1, 3.6); part(GEO_BOX, logM, scene, q.x, q.y + 8.9, q.z + sd * 1.75, 3.6, 1, .15); }
        part(new THREE.ConeGeometry(2.8, 3.6, 8), slateR(0xc89a4a), scene, q.x, q.y + 11.3, q.z); lampB(s, x, y + 9.2, 0xffd890, 3.4); B.push([s - 1.6, s + 1.6, x - 1.6, x + 1.6, y + 9, 'wall', y - 2]); }
      break; }
    case 'nogrod': case 'belegost': {   // the dwarf-cities: forges in the mountain's face either side of the gate, their fire through the arches, smoke from their chimneys
      const y = at(29, 0), W0 = c.loc === 'belegost' ? 38 : 30; for (const sd of [-1, 1]) for (const x of [W0, W0 + 9]) { const xx = sd * x; M.arch(33, xx, y, PI, 2.2, 5.6, .6); const q = tw(33.5, xx, y); part(GEO_BOX, lam(0x3a1408, { emissive: 0xc05010 }), scene, q.x, q.y + 2.6, q.z, 4.6, 5.4, .2); lampB(32.4, xx, y + 2.2, 0xff8a30, 6); const ch = M.tower(30.6, xx + sd * 3.6, y - .5, [[1.05, 19]], { win: false, cren: false }); (L.layout.forges = L.layout.forges || []).push([30.6, xx + sd * 3.6, ch]); M.put(31.6, xx, y + .5, 1.6, 1, .8, 0); } break; }
  }  // ruins of an elder time beside the way, well clear of it
  { let n = 0; const got = []; for (let k = 0; k < 400 && n < 4; k++) { const s = rand(-62, 40), x = rand(-60, 60), d = Math.min(...stops.map(q => Math.hypot(q[0] - s, q[1] - x))); if (d < 25 || d > 46 || way(s, x) || got.some(q => Math.hypot(q[0] - s, q[1] - x) < 34) || at(s, x) < .3 || c.mark === 'haven' && n > 1 || (c.mark === 'tower' || c.mark === 'fort') && Math.hypot(s, x) < 26) continue; const lo = low(s, x, 6), hi = Math.max(at(s + 6, x), at(s - 6, x), at(s, x + 6), at(s, x - 6)); if (hi - lo > 3.5) continue; got.push([s, x]); n++; const a = rand(0, TAU); M.ruin(s, x, rand(6, 8), a, a + rand(1.8, 2.8), rand(5, 8), at); } }
  M.flush();
}
// --- the second level of each place in Beleriand, inside (see BELIN): the hall's ground, its walls rising out of the floor (or the rock of a cave), its three squares down
//     the nave, the last before the far end; CH: where a river or a flow of fire crosses it (bridged twice); sea: the harbour water along its east side, a quay beside it
function belInLayout(c) {
  if (vhIn(c)) return vhLayout(c);   // (the House of Turgon in Vinyamar after its painting: 56-vinyamar-hall.js)
  if (apIn(c)) return apLayout(c);   // (the Pits of Angband after their painting and plan: 57-angband-pits.js)
  if (tpIn(c)) return tpLayout(c);   // (the Dungeons of Tol-in-Gaurhoth after their section, painting and plan: 59-tolsirion-pits.js)
  if (ghIn(c)) return ghLayout(c);   // (Gondolin's hall at peace: 54-gondolin-hall.js)
  if (c.loc === 'menegroth') return menInLayout(c);   // (the Thousand Caves in Stefan's painting: see MENEGROTH)
  const I = BELIN[c.loc], N = 161, C = 80, hs = new Float32Array(N * N), g = new Array(N * N).fill('g'), ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const HW = 22, S1 = 64, SB = 74, cave = I.roof === 'cave', CH = I.feat === 'river' || I.feat === 'lava' ? -6 : null, sea = I.feat === 'sea', top = cave ? 44 : 34, e = cave ? 0 : .8;
  const hw = s => HW + (cave ? 2.4 * Math.sin(s * .13) + 1.4 * Math.sin(s * .31 + 1) : 0);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const s = C - j, x = C - i, k = j * N + i, w = hw(s); let y = 0, kd = 'g';
    const inW = cave || Math.abs(x) < HW - 1.2;   // (a built hall's walls stand on a ledge of floor, never over the water)
    if (inW && CH !== null && Math.abs(s - CH - 1.5 * Math.sin(x * .15)) < 4) { y = -3; kd = 'w'; }
    if (inW && sea && x > 9.5 && Math.abs(s) < 56) { y = -3; kd = 'w'; }
    const out = Math.max(ss(w + e, w + e + 2.5, Math.abs(x)), ss(S1 + e, S1 + e + 2.5, s), ss(SB + e, SB + e + 2.5, -s));
    hs[k] = lerp(y, top, out); g[k] = out > .4 ? 'c' : kd;
  }
  const px = sea ? -5 : 0, W_ = c.waves, wv = [W_[1] || W_[0], W_[2] || W_[0], W_[0]];
  const plazas = [[-40, 13], [16, 13], [44, 15]].map(([s, r], i) => { const last = i === 2, w = wv[i];
    return { s, x: px, y: 0, r: sea ? 11 : r, waves: last ? [...w, I.boss || c.boss] : w, title: last ? I.bossT : I.name + ': THEY COME!', names: last ? [...w.map(() => 'MORE ARE COMING!'), I.bossT] : null, boss: last, last, breach: [s + 10, px], bossTo: [s + 6, px], bossHp: 900, noAdds: true }; });
  return { field: [-80, 80, -80, 80], start: [-58, px], terrain: { w: N, h: N, hs, cx: C, cy: C, sea: -999, g }, layout: { blocks: [], plazas: I.peace ? [] : plazas, belin: c, HW, CH, hw, SB, ...(I.peace ? { peace: { goal: I.peace, checkpoints: [], keep: null } } : {}) } };
}
// a pillar carved as a beech of stone (Menegroth's): strands of trunk twisting up from spreading roots, gold bands, boughs reaching out at its head with leaves of gold
// or silver glowing among them, lanterns hung from the boughs. o: { bark, gold, leaf, r, reach, rise, boughs, lamp }
function belBeech(s, x, y0, H, o) {
  const g = new THREE.Group(); tw(s, x, y0, g.position); g.rotation.y = (Math.abs(s * 7 + x * 3) % 6.28); scene.add(g); const R = o.r || .9, PI = Math.PI, nb = o.boughs || 6, reach = o.reach || 5.5, rise = o.rise || 3;
  const tube = (pts, r, m = o.bark) => g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new V3(...p))), 18, r, 7), m));
  part(new THREE.CylinderGeometry(R * .66, R * .9, H, 12), o.bark, g, 0, H / 2, 0);
  for (let k = 0; k < 5; k++) { const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10, a = k / 5 * TAU + t * 2.6, r = R * (.74 + .1 * Math.sin(t * PI * 3 + k)); pts.push([Math.cos(a) * r, t * H, Math.sin(a) * r]); } tube(pts, R * .32); }   // (the trunk's strands, twisting)
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + .3, sp = R * (2.5 + (k % 2) * .9); tube([[Math.cos(a) * R * .5, 2.4, Math.sin(a) * R * .5], [Math.cos(a) * R * 1.25, 1, Math.sin(a) * R * 1.25], [Math.cos(a) * sp * .8, .25, Math.sin(a) * sp * .8], [Math.cos(a) * sp, .02, Math.sin(a) * sp]], R * .28); }   // (its roots)
  for (const yy of [1.6, H * .78]) { const b = new THREE.Mesh(new THREE.TorusGeometry(R * .98, .13, 6, 24), o.gold); b.rotation.x = PI / 2; b.position.y = yy; g.add(b); }
  const ends = []; for (let k = 0; k < nb; k++) { const a = k / nb * TAU + .5, e = [Math.cos(a) * reach, H + rise, Math.sin(a) * reach]; tube([[Math.cos(a) * R * .3, H * .8, Math.sin(a) * R * .3], [Math.cos(a) * reach * .3, H + rise * .25, Math.sin(a) * reach * .3], [Math.cos(a) * reach * .72, H + rise * .85, Math.sin(a) * reach * .72], e], R * .2); ends.push(e); }
  for (const e of ends) for (let l = 0; l < 16; l++) { const lf = part(GEO.ico, l % 4 ? o.leaf : o.gold, g, e[0] + rand(-1.9, 1.9), e[1] + rand(-.7, 1.4), e[2] + rand(-1.9, 1.9), rand(.3, .55), rand(.12, .2), rand(.4, .7)); lf.rotation.set(rand(-.5, .5), rand(0, TAU), rand(-.5, .5)); }   // (leaves, small and many)
  if (o.lamp) ends.forEach((e, k) => { if (k % 2) return; part(GEO.cyl, o.bark, g, e[0] * .8, e[1] - 1.4, e[2] * .8, .04, 2.2, .04); part(GEO_BOX, lam(0xffe8b0, { emissive: 0xc08020 }), g, e[0] * .8, e[1] - 2.7, e[2] * .8, .34, .5, .34); const gl = glowSprite(o.lamp, 3.2, .8); gl.position.set(e[0] * .8, e[1] - 2.7, e[2] * .8); g.add(gl); });
  { const gl = glowSprite(0xffe090, reach * 2.4, .35); gl.position.set(0, H + rise, 0); g.add(gl); }
  return g;
}
// a swan ship of the Teleri, facing along its own z: a long boat-shaped hull with a gold band along its rim, a tall swan's neck curving up from the
// prow to a gold-beaked head, a stern post curling in, a square white sail bellied on its yard, oars along both sides. o.hull / o.trim: its colours;
// o.mast false: a rowing boat (no mast, no neck: sc about .3); o.oars: how many a side
function belShip(s, x, y, h = 0, sc = 1, o = {}) {
  const PI = Math.PI, sp = new THREE.Group(); place(sp, s, x, y, h); sp.scale.setScalar(sc); scene.add(sp);
  const hullM = lam(o.hull ?? 0xf6f2ea), woodM = lam(o.wood ?? 0x7a5a38), goldM = lam(0xe0b040, { emissive: 0x3a2a04 }), sailM = lam(0xfafaf4, { side: THREE.DoubleSide, emissive: 0x2a2a26 });
  const hg = new THREE.SphereGeometry(1, 22, 8, 0, 2 * PI, PI / 2, PI / 2), hp = hg.attributes.position;
  for (let i = 0; i < hp.count; i++) { const z = hp.getZ(i), e = z * z; hp.setXYZ(i, hp.getX(i) * 1.35 * (1 - .25 * e), hp.getY(i) * 1.15 + .55 * e * e, z * 4.6); }   /* (narrowing and rising to its ends) */
  hg.computeVertexNormals(); const hull = new THREE.Mesh(hg, ps1(new THREE.MeshLambertMaterial({ color: o.hull ?? 0xf6f2ea, side: THREE.DoubleSide }))); hull.position.y = .45; sp.add(hull);
  part(new THREE.CircleGeometry(1, 22).rotateX(-PI / 2), woodM, sp, 0, .3, 0, 1.28, 1, 4.4);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1, .07, 4, 40).rotateX(PI / 2), goldM); rim.scale.set(1.35, 1, 4.6); rim.position.y = .47; sp.add(rim);
  const tube = (pts, r, m) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new V3(...p))), 24, r, 7), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = Math.floor(i / 8) / 24, k = 1.35 - .6 * t; const c = g.parameters.path.getPointAt(t); p.setXYZ(i, c.x + (p.getX(i) - c.x) * k, c.y + (p.getY(i) - c.y) * k, c.z + (p.getZ(i) - c.z) * k); } g.computeVertexNormals(); sp.add(new THREE.Mesh(g, m)); };
  if (o.mast !== false) {
    tube([[0, .4, 4.3], [0, 1.6, 5.05], [0, 3.2, 5.0], [0, 4.4, 4.45], [0, 5.05, 4.75], [0, 5.0, 5.35]], .26, hullM);   /* (the swan's neck, rising from the prow and curving over) */
    part(GEO.sph, hullM, sp, 0, 5.0, 5.4, .28, .27, .42); const bk = part(new THREE.ConeGeometry(.12, .5, 8), goldM, sp, 0, 4.92, 5.9); bk.rotation.x = PI / 2 + .3;
    for (const sd of [-1, 1]) part(GEO.sph, lam(0x101010), sp, sd * .2, 5.08, 5.5, .05, .05, .05);
    tube([[0, .4, -4.3], [0, 1.4, -4.95], [0, 2.5, -4.85], [0, 3.0, -4.35], [0, 2.75, -4.0]], .2, hullM);   /* (the stern post, curling in) */
    part(GEO.cyl, woodM, sp, 0, 4.5, 0, .12, 8.2, .12); const yard = part(GEO.cyl, woodM, sp, 0, 7.7, .25, .08, 4.6, .08); yard.rotation.z = PI / 2;
    const sg = new THREE.PlaneGeometry(4.2, 4.8, 6, 4), q = sg.attributes.position; for (let i = 0; i < q.count; i++) { const u = q.getX(i) / 2.1, v = q.getY(i) / 2.4; q.setZ(i, .7 * Math.cos(u * PI / 2) * (.6 + .4 * Math.cos(v * PI / 2))); } sg.computeVertexNormals();
    part(sg, sailM, sp, 0, 5.2, .35); }
  else { part(GEO.sph, woodM, sp, 0, .9, 4.4, .2, .5, .2); part(GEO.sph, woodM, sp, 0, .9, -4.4, .2, .5, .2); }
  const n = o.oars ?? (o.mast === false ? 2 : 6); for (let k = 0; k < n; k++) for (const sd of [-1, 1]) { const z = n > 1 ? lerp(-2.4, 2.4, k / (n - 1)) : 0, oar = part(GEO.cyl, woodM, sp, sd * 2.2, .1, z, .06, 3.2, .06); oar.rotation.z = sd * (PI / 2 - .35); }
  return sp;
}
function belInBuild(L, TH) {
  if (L.layout.menegrothIn) return buildMenegrothIn(L, TH); if (L.layout.gondolinIn) return buildGondolinHall(L, TH); if (L.layout.vinyamarIn) return buildVinyamarHall(L, TH); if (L.layout.angbandIn) return buildAngbandPits(L, TH); if (L.layout.tolsirionIn) return buildTolSirionPits(L, TH);
  const c = L.layout.belin, I = BELIN[c.loc], T_ = L.terrain, first = scene.children.length, sky = TH.env, at = (s, x) => terrainAt(s, x, true), B = L.layout.blocks, PI = Math.PI, HW = L.layout.HW, CH = L.layout.CH, hw = L.layout.hw;
  const cave = I.roof === 'cave', timber = I.roof === 'timber', sea = I.feat === 'sea', hot = I.feat === 'lava', WH = 13, S1 = 64, SB = L.layout.SB, SM = (S1 - SB) / 2, px = sea ? -5 : 0;
  const M = stoneKit(sky, I.st, B), gold = lam(0xe8b840, { emissive: cave || hot ? 0x2a1c02 : 0x5a3c04 }), iron = lam(0x2a2628, { emissive: 0x0a0404 }), wood = surf(TX.wood, { sky, color: 0xb08858, rough: .85, bump: 2, tri: 3 });
  const glowM = col => lam(col, { emissive: new THREE.Color(col).multiplyScalar(.75).getHex() }), lampB = (s, x, y, col = I.glow, sz = 3.4) => { const gl = glowSprite(col, sz, .8); tw(s, x, y, gl.position); scene.add(gl); return gl; };
  const solid = (s, x, w, d, h, y0 = 0) => B.push([s - d / 2, s + d / 2, x - w / 2, x + w / 2, y0 + h, 'wall', y0 - 2]);
  const box = (s, x, y, w, h, d, m, ry = 0) => { const q = tw(s, x, y), b = part(GEO_BOX, m, scene, q.x, q.y, q.z, w, h, d); b.rotation.y = ry; return b; };
  const quad = (a, b, c_, d, m, us = 1, vs = 1) => { const gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.Float32BufferAttribute([...a.toArray(), ...b.toArray(), ...c_.toArray(), ...d.toArray()], 3)); gm.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, us, 0, us, vs, 0, vs], 2)); gm.setIndex([0, 1, 2, 0, 2, 3]); gm.computeVertexNormals(); const q = new THREE.Mesh(gm, m); q.userData.keep = q.userData.noCast = true; scene.add(q); return q; };   // (a roof: it mustn't throw the whole hall into its shadow)
  // --- the floor (stone, marble or planks), the walls of a cave rising out of it as rock; the water or the fire in its channel
  const ftex = { marble: TX.marble, rock: TX.hdStone || TX.rock, planks: TX.planks || TX.wood }[I.floor] || TX.marble, rockT = hot ? (TX.lavaRock || TX.rock) : (TX.hdRock || TX.rock);
  groundMesh(T_, ftex, (k, sl) => k === 'c' || sl > 1.2 ? (I.rcol || [.6, .58, .56]) : k === 'w' ? [.32, .3, .3] : I.fcol.map(v => v * .84), I.floor === 'planks' ? 2 : 4, t => slopeGround(t, rockT, 1 / 8));
  if (I.feat) { const t = (hot ? (TX.lavaFlow || TX.sea) : TX.sea).clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(24, 24); TH.flow = t;
    const wm = hot ? new THREE.MeshBasicMaterial({ map: t, color: 0xffa050 }) : new THREE.MeshPhongMaterial({ map: t, color: 0x4aa0c8, emissive: 0x0a3040, specular: 0xffffff, shininess: 70, transparent: true, opacity: .88 });
    const w = new THREE.Mesh(new THREE.PlaneGeometry(150, 150), wm); w.rotation.x = -PI / 2; tw(0, 0, -1.4, w.position); w.userData.keep = true; scene.add(w); }
  // --- the walls of a built hall: coursed stone, pilasters, tall windows glowing in them, the doors behind you; a cave keeps its own rock
  if (!cave) {
    for (const sx of [-1, 1]) M.line(-SB, sx * HW, S1, sx * HW, 0, WH, 1.2, {});
    M.line(S1, -HW, S1, HW, 0, WH, 1.2, {}); M.line(-SB, -HW, -SB, HW, 0, WH, 1.2, {});
    const winM = glowM(I.win || I.glow);
    for (const sx of [-1, 1]) for (let s = -71; s <= 58; s += 13) {
      if (s - 6.5 > -SB) M.put(s - 6.5, sx * (HW - .95), WH / 2, .8, WH, 1.2, 0); solid(s - 6.5, sx * (HW - .95), .9, 1.3, WH);
      if (sea && sx > 0) continue; const wx = sx * (HW - .66); box(s, wx, 7.6, .12, 6.4, 2.6, winM); const cq = tw(s, wx, 10.8), cw = part(new THREE.CircleGeometry(1.3, 14, 0, PI), winM, scene, cq.x, cq.y, cq.z); cw.rotation.y = PI / 2; cw.material.side = THREE.DoubleSide;
      for (const d of [-1.45, 1.45]) box(s + d, sx * (HW - .7), 7.6, .3, 6.6, .3, M.mats[1]); M.arch(s, sx * (HW - .55), 4.4, sx > 0 ? PI / 2 : -PI / 2, 1.3, 7.7, 0, M.mats[1]); lampB(s, sx * (HW - 2), 7.8, I.win || I.glow, 6);
    }
    { const q = tw(-SB + .7, 0, 0); part(GEO_BOX, lam(0x3a2414), scene, q.x, q.y + 4.5, q.z, 6.4, 9, .3); M.arch(-SB + .4, 0, 0, 0, 3.4, 9.6, 0, M.mats[1]); }   // (the doors you came in by)
  }
  // --- the roof: a barrel vault with ribs, or the cave's rough dome hung with stone icicles, or rafters and planks
  const domeY = (s, x) => { const r = HW + 6; return 8 + .75 * r * Math.sqrt(Math.max(0, 1 - (x / r) ** 2)) - 1.5; };
  if (!cave && !timber) {
    const vr = HW + .6, vm = surf(TX.hdStone || TX.marble, { sky, color: I.st[0], rough: .8, bump: 2, side: THREE.DoubleSide, tri: 4 }); vm.color.multiplyScalar(1.25);
    const v = new THREE.Mesh(new THREE.CylinderGeometry(vr, vr, S1 + SB + 1.2, 40, 1, true, PI / 2, PI), vm); v.rotation.x = PI / 2; tw(SM, 0, WH, v.position); v.userData.keep = v.userData.noCast = true; scene.add(v);
    for (const ss_ of [-SB - .5, S1 + .5]) { const q = tw(ss_, 0, WH), e = part(new THREE.CircleGeometry(vr, 32, 0, PI), vm, scene, q.x, q.y, q.z); e.userData.keep = e.userData.noCast = true; }
    const ribM = I.rib === 'gold' ? gold : M.mats[1]; for (let s = -71 + 6.5; s <= 58 + 6.5; s += 13) { const q = tw(s, 0, WH), r = part(new THREE.TorusGeometry(vr - .35, .42, 6, 30, PI), ribM, scene, q.x, q.y, q.z); }
    { const q = tw(SM, 0, WH + vr - .5), k = part(GEO_BOX, ribM, scene, q.x, q.y, q.z, .6, .5, S1 + SB); }   // (the ridge rib)
    if (I.rib === 'gold') for (let s = -52; s <= 52; s += 26) { const q = tw(s, 0, WH + vr - 3), ch = part(GEO.cyl, gold, scene, q.x, q.y + 1.2, q.z, .05, 2.4, .05); part(GEO.ico, glowM(I.glow), scene, q.x, q.y - .2, q.z, .7, .9, .7); lampB(s, 0, WH + vr - 3.2, I.glow, 7); }   // (lamps hung from the vault)
  } else if (timber) {
    const ridge = WH + 11, rf = surf(TX.planks || TX.wood, { sky, color: 0xc89a68, rough: .85, bump: 2, side: THREE.DoubleSide });
    for (const sx of [-1, 1]) quad(tw(-SB - 1, sx * (HW + 1), WH), tw(S1 + 1, sx * (HW + 1), WH), tw(S1 + 1, 0, ridge), tw(-SB - 1, 0, ridge), rf, 32, 6);
    for (const ss_ of [-SB - .6, S1 + .6]) quad(tw(ss_, -HW - 1, WH), tw(ss_, HW + 1, WH), tw(ss_, 0, ridge), tw(ss_, 0, ridge), rf, 6, 3);
    for (let s = -71 + 6.5; s <= 58 + 6.5; s += 13) { box(s, 0, WH + .3, 2 * HW, .7, .7, wood); box(s, 0, WH + 5.5, .6, 10.4, .6, wood); for (const sx of [-1, 1]) { const b = box(s, sx * HW / 2, WH + 5.5, .55, Math.hypot(HW, 11), .55, wood); b.rotation.z = -sx * Math.atan2(HW, 11); } }
    box(SM, 0, ridge - .4, .8, .8, S1 + SB + 2, wood); for (let s = -52; s <= 52; s += 26) lampB(s, 0, WH - .8, I.glow, 7);

  } else {
    const rockM = surf(TX.hdRock || TX.rock, { sky, color: new THREE.Color(...(I.rcol || [.6, .58, .56])).multiplyScalar(1.4).getHex(), rough: .95, bump: 4, side: THREE.DoubleSide, tri: 5 }), R0 = HW + 6, n1 = 30, n2 = 70, pos = [], idx = [];
    for (let j = 0; j <= n2; j++) for (let i = 0; i <= n1; i++) { const s = -SB - 6 + j / n2 * (S1 + SB + 12), th = i / n1 * PI, r = R0 * (1 + .14 * Math.sin(th) * Math.sin(th * 5 + s * .21) + .08 * Math.sin(th) * Math.sin(s * .37 + th * 11)), q = tw(s, Math.cos(th) * r, 8 + Math.sin(th) * r * .75); pos.push(q.x, q.y, q.z); if (i < n1 && j < n2) { const k = j * (n1 + 1) + i; idx.push(k, k + 1, k + n1 + 1, k + 1, k + n1 + 2, k + n1 + 1); } }
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); dg.setIndex(idx); dg.computeVertexNormals(); const dm = new THREE.Mesh(dg, rockM); dm.userData.keep = dm.userData.noCast = true; scene.add(dm);
    const st = []; for (let k = 0; k < 100; k++) { const s = rand(-SB, S1), x = rand(-HW, HW), y = domeY(s, x), q = tw(s, x, y), h = rand(1.5, 5) + 6; st.push([q.x, q.y + 5 - h / 2, q.z, rand(.5, 1.1), -h, rand(.5, 1.1), rand(0, 3)]); }   // (rooted well up in the rock, wherever its rough face comes) instanced(new THREE.ConeGeometry(1, 1, 6), rockM, st);
  }
  // --- the river or the fire across the hall: a low wall along both its banks, two bridges over it
  if (CH !== null) {
    const bank = (x, sd) => CH + sd * 4.9 + 1.5 * Math.sin(x * .15), BR = [[-12, 2], [0, 3], [12, 2]];   // (the bridges: where, and half how wide; the middle one on the way down the hall)
    for (const sd of [-1, 1]) for (let x = -HW + .6; x < HW - .6; x += 2) { if (BR.some(([b, bw]) => Math.abs(x + 1 - b) < bw + 1.3)) continue; M.line(bank(x, sd), x, bank(x + 2, sd), x + 2, 0, 1.1, .6, {}); }
    for (const [bx, w] of BR) { const sA = CH - 7.5 + 1.5 * Math.sin(bx * .15), sB = CH + 7.5 + 1.5 * Math.sin(bx * .15), LB = sB - sA, lift = 1.6, yb = t => Math.pow(Math.sin(t * PI), 1.4) * lift + .05, n = Math.ceil(LB / .9);
      for (let k = 0; k < n; k++) { const t = (k + .5) / n, s = lerp(sA, sB, t); for (let j = 0; j < 3; j++) M.put(s, bx + (j - 1) * w * .66, yb(t) - .3, w * .66, .6, LB / n + .04, 0); for (const sd of [-1, 1]) { const ps = s, pxx = bx + sd * (w + .2); M.put(ps, pxx, yb(t) + .3, .45, 1.2, LB / n + .04, 0); B.push([ps - .35, ps + .35, pxx - .35, pxx + .35, yb(t) + .95, 'wall', yb(t) - .6]); } }
      for (const t of [.35, .65]) M.put(lerp(sA, sB, t), bx, yb(t) - 3.6, 1.4, 6.4, 1.6, 0); (L.spans = L.spans || []).push({ s0: sA, x0: bx, s1: sB, x1: bx, L: LB, hw: w + .1, ia: I.name, ib: 'bridge', yAt: yb });
      for (const sd of [-1, 1]) { const q = tw(sd < 0 ? sA - .4 : sB + .4, bx + w + .7, 0); part(GEO.cyl, iron, scene, q.x, q.y + 1.4, q.z, .08, 2.8, .08); part(GEO_BOX, glowM(I.glow), scene, q.x, q.y + 2.9, q.z, .4, .5, .4); lampB(sd < 0 ? sA - .4 : sB + .4, bx + w + .7, 2.9, I.glow, 2.6); B.push([(sd < 0 ? sA - .4 : sB + .4) - .2, (sd < 0 ? sA - .4 : sB + .4) + .2, bx + w + .5, bx + w + .9, 3.2, 'wall', -1]); } }
    if (hot) for (let k = 0; k < 6; k++) lampB(CH, -18 + k * 7.2, 0, 0xff6a20, 9);
  }
  // --- the harbour along the east side: the quay's edge walled low, bollards, ships moored in the water
  if (sea) { M.line(-56, 9.2, 56, 9.2, 0, 1, .6, {}); for (const sd of [-1, 1]) M.line(sd * 56, 9.2, sd * 56, HW - .2, 0, 1, .6, {}); for (let s = -50; s <= 50; s += 10) { const q = tw(s, 8.4, 0); part(GEO.cyl, iron, scene, q.x, q.y + .5, q.z, .3, 1, .3); }
    [-40, -12, 16, 42].forEach((s, k) => belShip(s, 16, -1.9, PI + (k % 2 ? .05 : -.05), 1.15)); }
  // --- the pillars down the nave, two rows, of the place's own making; arches between them in a built hall
  const rows = sea ? [-17, 7.6] : [-15.5, 15.5], pilS = []; for (let s = -52; s <= 52; s += 13) if (CH === null || Math.abs(s - CH) > 8) pilS.push(s);
  const leafG = lam(0xf8d050, { emissive: 0x6a4a08 }), leafS = lam(0xe8ecff, { emissive: 0x3a4050 });
  for (const x of rows) for (const s of pilS) {
    const H = cave ? (I.pil === 'beech' ? Math.min(domeY(s, x) - 4, 16) : domeY(s, x) + 2) : WH;   // (in a cave the pillars hold up the rock)
    switch (I.pil) {
      case 'beech': belBeech(s, x, 0, H, { bark: M.mats[0], gold, leaf: (s / 13 + (x > 0 ? 1 : 0)) % 2 ? leafG : leafS, r: 1, reach: 6, rise: 3.2, lamp: I.glow }); break;
      case 'marble': { const q = tw(s, x, 0); part(new THREE.CylinderGeometry(.95, 1.05, H - 1.6, 18), M.mats[0], scene, q.x, q.y + H / 2, q.z); part(new THREE.CylinderGeometry(1.5, 1.6, .8, 18), M.mats[1], scene, q.x, q.y + .4, q.z); part(new THREE.CylinderGeometry(1.6, 1.05, 1, 18), M.mats[1], scene, q.x, q.y + H - .5, q.z);
        for (const yy of [1.1, H - 1.2]) { const b = part(new THREE.TorusGeometry(1.02, .12, 6, 24), gold, scene, q.x, q.y + yy, q.z); b.rotation.x = PI / 2; }
        if (I.spiral) for (let k = 0; k < 18; k++) { const a = k * .7, b = part(GEO_BOX, gold, scene, q.x + Math.cos(a) * 1, q.y + 1.6 + k * (H - 3.4) / 18, q.z + Math.sin(a) * 1, .3, .14, .5); b.rotation.y = -a; } break; }
      case 'stone': { const q = tw(s, x, 0); part(new THREE.CylinderGeometry(1.25, 1.35, H, 10), M.mats[0], scene, q.x, q.y + H / 2, q.z); M.put(s, x, .4, 3, .8, 3, 0); M.put(s, x, H - .4, 3.1, .8, 3.1, 0); break; }
      case 'dwarf': { M.put(s, x, H / 2, 2.4, H, 2.4, 0); M.put(s, x, .5, 3.4, 1, 3.4, 0); M.put(s, x, H - .9, 3.2, .7, 3.2, 0); M.put(s, x, H - .3, 3.6, .6, 3.6, 0); for (const yy of [H * .33, H * .66]) box(s, x, yy, 2.55, .3, 2.55, gold); for (const sd of [-1, 1]) for (const yy of [H * .2, H * .5, H * .8]) box(s, x + sd * 1.22, yy, .08, 1.6, 1.2, M.mats[2]); break; }   /* (dwarf-carving: square bosses on its faces) */
      case 'iron': { const q = tw(s, x, 0); part(new THREE.CylinderGeometry(1, 1.4, H, 6), iron, scene, q.x, q.y + H / 2, q.z); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, sp = part(new THREE.ConeGeometry(.28, 2.4, 5), iron, scene, q.x + Math.cos(a) * 1.1, q.y + H * .55 + (k % 2) * 2, q.z + Math.sin(a) * 1.1); sp.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); } for (const yy of [2, H * .45, H * .8]) { const b = part(new THREE.TorusGeometry(1.15, .1, 5, 16), glowM(0xff5a10), scene, q.x, q.y + yy, q.z); b.rotation.x = PI / 2; } break; }
      case 'timber': { box(s, x, H / 2, 1, H, 1, wood); for (const sd of [-1, 1]) { const b = box(s + sd * 1.4, x, H - 1.5, .4, 3.6, .4, wood); b.rotation.x = sd * .75; } box(s, x, H - .2, 1.4, .5, 4.6, wood); break; }
    }
    if (I.pil !== 'beech') { lampB(s, x, Math.min(H - 2.5, 7), I.glow, 3.6); const q = tw(s, x + (x > px ? -1.4 : 1.4), Math.min(H - 2.5, 7)); part(GEO_BOX, glowM(I.glow), scene, q.x, q.y, q.z, .35, .5, .35); }
    solid(s, x, I.pil === 'beech' ? 2 : 2.4, I.pil === 'beech' ? 2 : 2.4, H);
  }
  if (!cave && !timber) for (const x of rows) for (let i = 0; i + 1 < pilS.length; i++) if (pilS[i + 1] - pilS[i] === 13) M.arch((pilS[i] + pilS[i + 1]) / 2, x, 0, PI / 2, 5.4, WH - .2, 0, M.mats[1]);
  // --- a runner of cloth down the middle of the floor, its edges gold
  { const runM = lam(I.runner, { emissive: new THREE.Color(I.runner).multiplyScalar(.12).getHex() }), segs = CH === null ? [[-SB + 2, S1 - 8]] : [[-SB + 2, CH - 7.6], [CH + 7.6, S1 - 8]];
    for (const [a, b] of segs) { const q = tw((a + b) / 2, px, .04), r = part(new THREE.PlaneGeometry(3.6, b - a), runM, scene, q.x, q.y, q.z); r.rotation.x = -PI / 2; for (const sd of [-1, 1]) { const e = part(new THREE.PlaneGeometry(.22, b - a), gold, scene, q.x - sd * 1.9, q.y + .01, q.z); e.rotation.x = -PI / 2; } } }
  // --- the far end: what the place is for
  const E = S1 - 2.5, dais = (w, h) => { M.steps(E - 8, E - 4, px, w, 0, h, 3, false); M.put(E - 2, px, h / 2, w, h, 4, 0); solid(E - 4, px, w, 8.2, h); };
  const throne = (h, m, back = 5.5) => { const q = tw(E - 1.6, px, h); part(GEO_BOX, m, scene, q.x, q.y + .7, q.z, 2.4, 1.4, 1.8); part(GEO_BOX, m, scene, q.x, q.y + back / 2 + .7, q.z + .8, 2.6, back, .5); for (const sd of [-1, 1]) part(GEO_BOX, m, scene, q.x + sd * 1.3, q.y + 1.5, q.z, .35, 1.4, 1.8); part(GEO.ico, gold, scene, q.x, q.y + back + 1, q.z + .8, .5, .5, .5); };
  switch (I.end) {
    case 'throne': dais(14, 1.4); if (c.loc === 'gondolin') { throne(1.4, gold, 6); const q = tw(S1 - .7, px, 0); part(GEO_BOX, gold, scene, q.x, q.y + 7.5, q.z, 1.6, 9, .3); const cr = part(new THREE.CircleGeometry(6, 28), glowM(0xffd040), scene, q.x, q.y + 15.5, q.z - .2); cr.rotation.y = PI; cr.material.side = THREE.DoubleSide; for (let k = 0; k < 9; k++) { const a = PI * (k + .5) / 9 - PI / 2, b = part(GEO_BOX, gold, scene, q.x + Math.sin(a) * 3, q.y + 11 + Math.cos(a) * 2.4, q.z, .4, 5, .3); b.rotation.z = -a * .9; } lampB(S1 - 1.5, px, 15, 0xffd040, 18);
        for (const sd of [-1, 1]) { const bq = tw(S1 - .9, sd * 9, 12), bn = part(new THREE.PlaneGeometry(2.6, 10), lam(sd < 0 ? 0x2a5ab8 : 0xfafafa, { side: THREE.DoubleSide, emissive: 0x101010 }), scene, bq.x, bq.y - 4, bq.z); bn.rotation.y = PI; } }
      else { const q = tw(E - 1.6, px, 1.4); throne(1.4, M.mats[0], 4.5); belBeech(E - 1.6, px, 1.4, 6, { bark: M.mats[1], gold, leaf: leafS, r: .7, reach: 4.2, rise: 2.4, boughs: 7 }); lampB(E - 4, px, 6, 0xe8f0ff, 16); } break;
    case 'hoard': { const G = surf(TX.gold, { sky, color: 0xffe080, rough: .35, metal: .7, bump: 2, env: 1.1, glow: .15 }); for (let k = 0, n = 0; k < 80 && n < 16; k++) { const s = E - rand(0, 14), x = rand(-HW + 3, HW - 3), r = rand(2, 4.4); if (Math.hypot(s - 44, x - px) < 15.5 + r * .5) continue; const q = tw(s, x, 0); part(GEO.sph, G, scene, q.x, q.y, q.z, r, r * .55, r); solid(s, x, r * 1.3, r * 1.3, r * .5); n++; } for (let k = 0; k < 30; k++) { const q = tw(E - rand(0, 16), rand(-HW + 2, HW - 2), .3); part(new THREE.OctahedronGeometry(.3), glowM([0xff3040, 0x30c0ff, 0x40ff80, 0xffffff][k % 4]), scene, q.x, q.y - .05, q.z); } lampB(E - 4, px, 3, 0xffd060, 20); break; }
    case 'ironthrone': { dais(12, 2); throne(2, iron, 9); const q = tw(E - 1.6, px, 2); for (let k = 0; k < 3; k++) { const j = part(GEO.ico, lam(0xffffff, { emissive: 0xd8e8ff }), scene, q.x + (k - 1) * 1, q.y + 10.4, q.z + .6, .32, .4, .32); lampB(E - 1.6, px + (k - 1) * 1, 12.4, 0xe8f0ff, 3.6); } for (let k = 0; k < 7; k++) { const sp = part(new THREE.ConeGeometry(.35, 4, 5), iron, scene, q.x + (k - 3) * .9, q.y + 10, q.z + .9); } lampB(E - 3, px, 1, 0xff5010, 18); break; }
    case 'pit': { const q = tw(E - 6, px, .06), d = part(new THREE.CircleGeometry(6, 28), lam(0x0a0808), scene, q.x, q.y, q.z); d.rotation.x = -PI / 2; for (let k = -5; k <= 5; k++) { box(E - 6, px + k * 1.05, .2, .18, .3, Math.sqrt(Math.max(1, 36 - k * k * 1.1)) * 2, iron); } for (let k = 0; k < 6; k++) lampB(E - 6 + rand(-3, 3), px + rand(-3, 3), .2, 0xff3020, .9);   /* (eyes in the dark under the grating) */
      for (const sd of [-1, 1]) for (let k = 0; k < 2; k++) { const s = E - 3 - k * 6, x = sd * 15; for (let b = 0; b < 8; b++) { const a = b / 8 * TAU, bq = tw(s + Math.cos(a) * 1.6, x + Math.sin(a) * 1.6, 0); part(GEO.cyl, iron, scene, bq.x, bq.y + 2, bq.z, .07, 4, .07); } box(s, x, 4.1, 3.4, .25, 3.4, iron); solid(s, x, 3.4, 3.4, 4.2); } break; }
    case 'hearth': { const y0 = 0; M.put(S1 - 1.6, px, 4.4, 12, .9, 2.4, 0); for (const sd of [-1, 1]) M.put(S1 - 1.6, px + sd * 5.4, 2, 1.2, 4, 2.4, 0); M.put(S1 - 1.2, px, 9, 9, 9, 1.4, 0); solid(S1 - 1.6, px, 12, 2.6, 5);
      for (let k = 0; k < 5; k++) lampB(S1 - 2, px + (k - 2) * 1.6, 1.2, 0xff8a30, 4.5); lampB(S1 - 4, px, 2, 0xff9a40, 16); TH.inFire = [S1 - 2.2, px];
      for (const sd of [-1, 1]) for (const xx of [8, 14]) { const bq = tw(S1 - .8, sd * xx, 12), bn = part(new THREE.PlaneGeometry(2.4, 7.5), lam(c.loc === 'himring' ? 0x2a4a9a : 0x1a3a7a, { side: THREE.DoubleSide, emissive: 0x0a1020 }), scene, bq.x, bq.y - 3.75, bq.z); bn.rotation.y = PI; const st_ = part(new THREE.CircleGeometry(.7, 8), lam(0xf0f0ff, { emissive: 0x404050, side: THREE.DoubleSide }), scene, bq.x, bq.y - 2.6, bq.z - .05); st_.rotation.y = PI; } break; }
    case 'armour': { dais(10, 1); const q = tw(E - 2, px, 1); part(GEO.cyl, M.mats[1], scene, q.x, q.y + 3, q.z, .25, 6, .25); const sh = part(new THREE.CylinderGeometry(2, 2, .25, 28), lam(0xd8e4f0, { emissive: 0x203040 }), scene, q.x, q.y + 4.2, q.z - .3); sh.rotation.x = PI / 2; part(new THREE.CylinderGeometry(.9, .9, .3, 20), lam(0x3a8ac8, { emissive: 0x0a2a4a }), scene, q.x, q.y + 4.2, q.z - .5).rotation.x = PI / 2;
      part(GEO.sph, lam(0xe8eef4, { emissive: 0x202830 }), scene, q.x, q.y + 6.9, q.z, .8, .9, .8); part(new THREE.ConeGeometry(.3, 1.6, 6), lam(0x3a8ac8), scene, q.x, q.y + 8.1, q.z); for (const sd of [-1, 1]) { const sw = part(GEO_BOX, lam(0xe8f0ff, { emissive: 0x405060 }), scene, q.x + sd * 3, q.y + 3.4, q.z, .25, 6.4, .6); sw.rotation.z = sd * .15; }
      lampB(E - 3, px, 5, 0x9ad8ff, 16); const wq = tw(S1 - .7, px, 0), rw = part(new THREE.CircleGeometry(4.5, 32), glowM(0x6ac0e8), scene, wq.x, wq.y + 9, wq.z - .1); rw.rotation.y = PI; rw.material.side = THREE.DoubleSide; break; }
    case 'ship': case 'seamouth': { if (I.end === 'ship') { const s0 = E - 4, g = new THREE.Group(); place(g, s0, px, .6, 0); scene.add(g); for (let k = 0; k < 9; k++) { const r = part(new THREE.TorusGeometry(2.4, .16, 5, 14, PI), wood, g, 0, 2.2, -5.6 + k * 1.4); r.rotation.y = PI / 2; r.rotation.z = PI; } part(GEO_BOX, wood, g, 0, -.1, 0, .4, .4, 12.8); const nk = new THREE.CatmullRomCurve3([new V3(0, .2, 6.2), new V3(0, 2.4, 7.2), new V3(0, 4.6, 7.2), new V3(0, 5.2, 6.4)]); g.add(new THREE.Mesh(new THREE.TubeGeometry(nk, 12, .3, 6), lam(0xf6f2ea))); solid(s0, px, 5, 13, 4); lampB(s0, px, 7, 0xffe0a0, 10); }
      else { lampB(S1, 15, 6, 0xfff4e0, 40); lampB(S1 - 4, 14, 2, 0xc8f0ff, 22); belShip(54, 15, -1.9, PI, 1.4); } break; }
    case 'silmaril': { dais(10, 1.2); const q = tw(E - 2, px, 1.2); part(new THREE.CylinderGeometry(.6, .9, 3, 10), M.mats[1], scene, q.x, q.y + 1.5, q.z); part(GEO.ico, lam(0xffffff, { emissive: 0xffffff }), scene, q.x, q.y + 3.6, q.z, .5, .62, .5); lampB(E - 2, px, 4.8, 0xffffff, 14); lampB(E - 2, px, 4.8, 0xd8f0ff, 30);
      for (const sd of [-1, 1]) { const bq = tw(S1 - .9, sd * 8, 12), bn = part(new THREE.PlaneGeometry(2.4, 8), lam(0xf8f8ff, { side: THREE.DoubleSide, emissive: 0x202028 }), scene, bq.x, bq.y - 4, bq.z); bn.rotation.y = PI; } break; }
    case 'forge': { const top = M.tower(E - 2, px, 0, [[4.6, 9], [2.4, 14]], { win: false, cren: false }); const q = tw(E - 6.7, px, 0); part(GEO_BOX, lam(0x3a1408, { emissive: 0xff6a10 }), scene, q.x, q.y + 2.4, q.z, 3.6, 4.2, .3); lampB(E - 7.5, px, 2.4, 0xff8a30, 14); TH.inFire = [E - 7.5, px]; TH.inSmoke = [E - 2, px, top];
      for (const sd of [-1, 1]) for (let k = 0; k < 2; k++) { const s = E - 10 - k * 6, x = px + sd * 8, aq = tw(s, x, 0); part(GEO_BOX, iron, scene, aq.x, aq.y + .6, aq.z, 1.2, 1.2, .9); part(GEO_BOX, iron, scene, aq.x, aq.y + 1.35, aq.z, 1.8, .35, .7); solid(s, x, 1.8, 1, 1.5); } break; }
    case 'kings': { dais(18, 2.4); for (const sd of [-1, 1]) { const g = new THREE.Group(); place(g, E - 3, px + sd * 10.5, 0, PI); scene.add(g); const sm = M.mats[sd > 0 ? 1 : 2]; part(GEO_BOX, sm, g, 0, 1.2, 0, 3.2, 2.4, 3.2); part(GEO_BOX, sm, g, 0, 6, 0, 3.6, 7.2, 2.4); part(GEO.sph, sm, g, 0, 10.6, 0, 1.3, 1.5, 1.3); part(GEO.cone, sm, g, 0, 8.6, -1.1, 1.3, 3.6, .7).rotation.x = PI; part(GEO_BOX, gold, g, 0, 11.9, 0, 2.4, .5, 2.4); const ax = part(GEO_BOX, sm, g, sd * 2.4, 5, -1.2, .4, 10, .4); part(GEO_BOX, gold, g, sd * 2.4, 9.4, -1.6, .3, 1.8, 1.4); solid(E - 3, px + sd * 10.5, 4, 4, 12); }
      throne(2.4, M.mats[0], 5); lampB(E - 4, px, 6, 0xffd090, 16); break; }
  }
  // --- lamps along the walls of a cave, and its own light: Melian's silver, the fire's red
  if (I.green) { const tufts = [], blooms = [], FL = [0xffe070, 0xffffff, 0x9ad0ff, 0xffa0c0]; for (let k = 0; k < 2600; k++) { const s = rand(-SB + 1, S1 - 1), sd = Math.random() < .5 ? -1 : 1, x = sd * (hw(s) - rand(.3, 4.2)); if (at(s, x) < -.2 || at(s, x) > .6) continue; const p = tw(s, x, at(s, x)); if (k % 9 === 0) blooms.push([p.x, p.y + .3, p.z, rand(.1, .18), 0, FL[k % 4]]); else tufts.push([p.x, p.y, p.z, rand(.9, 1.8), rand(0, TAU), 0x7ab85a, rand(.9, 1.2)]); }
    scatter(tuftGeo(), lam(0xffffff, { vc: true, side: THREE.DoubleSide }), tufts, true); scatter(new THREE.IcosahedronGeometry(1, 0), lam(0xffffff, { emissive: 0x303030 }), blooms, true); }   // (ferns and flowers along the cave's walls)
  if (cave) for (let s = -70; s <= 56; s += 14) for (const sd of [-1, 1]) { const x = sd * (hw(s) - 1.2); if (sea && sd > 0) continue; const q = tw(s, x, 0); part(GEO.cyl, iron, scene, q.x, q.y + 1.8, q.z, .09, 3.6, .09); part(GEO_BOX, glowM(I.glow), scene, q.x, q.y + 3.8, q.z, .5, .6, .5); lampB(s, x, 3.9, I.glow, 4.4); solid(s, x, .6, .6, 4); }
  M.flush(); bakeScenery(scene.children.slice(first));
}
function updateBelIn(dt) {
  if (!LV || !LV.layout || !LV.layout.belin || state === 'map' || state === 'title') return; const TH = THEMES[LV.theme], I = BELIN[LV.layout.belin.loc];
  if (LV.layout.peace) peaceUpdate(dt);   /* (Gondolin at peace: the throne's dais is the way out) */
  if (LV.layout.menegrothIn) { updateMenegrothIn(dt, TH); return; } if (LV.layout.gondolinIn) { updateGondolinHall(dt, TH); return; } if (LV.layout.vinyamarIn) { updateVinyamarHall(dt, TH); return; } if (LV.layout.angbandIn) { updateAngbandPits(dt, TH); return; } if (LV.layout.tolsirionIn) { updateTolSirionPits(dt, TH); return; }
  if (TH.flow) { TH.flow.offset.x += dt * (I.feat === 'lava' ? .02 : .03); TH.flow.offset.y += dt * .012; }
  if (TH.inFire && Math.random() < dt * 18) bfire(tw(TH.inFire[0] + rand(-.6, .6), TH.inFire[1] + rand(-1.6, 1.6), .6), rand(.8, 1.6), rand(1.5, 3));
  if (TH.inSmoke && Math.random() < dt * 5) smoke.spawn(...tw(TH.inSmoke[0], TH.inSmoke[1], TH.inSmoke[2]).toArray(), rand(-.3, .3), rand(1, 2), rand(-.3, .3), rand(2, 4), 3, 5, [.2, .18, .16], [.35, .32, .3], 0, .2);
  if (I.feat === 'lava' && LV.layout.CH !== null && Math.random() < dt * 10) bfire(tw(LV.layout.CH + rand(-2.5, 2.5), rand(-20, 20), -1.2), rand(.8, 1.6), rand(1, 2.4));
  if (I.pil === 'beech' && Math.random() < dt * 8) fx.spawn(...tw(rand(-50, 50), rand(-20, 20), rand(10, 18)).toArray(), rand(-.3, .3), -rand(.3, .7), rand(-.3, .3), rand(3, 5), .14, .05, [1, .9, .5], [1, .8, .3], 0, 0);
}
// --- Angband, in full (buildAngband dresses it), after CTF-Magma, its castles and stone ways over a lake of fire under a volcano, in Mordor's and Mount Doom's hand: across the burnt
//     plain of Anfauglith between crags and streams of fire, by a ruined watch-fort, out along a walled causeway over the burning lake to an island in it, up the great stair
//     through the outer wall to the terrace before the iron gate, the three peaks of Thangorodrim smoking over it. Fall in the fire and it burns you and throws you back.
//     LAVA: the fire's height; WAY: the way's points [s, x, half width, height]
function angbandLayout(c) {
  const N = BEL_N, C = BEL_C, hs = new Float32Array(N * N), g = new Array(N * N).fill('g'), ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const W = ANG.WAY, P_ = (i, k) => W[clamp(i, 0, W.length - 1)][k], cr = (a, b, d, e, t) => .5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t), path = [];
  for (let i = 0; i < W.length - 1; i++) { const n = Math.ceil(Math.hypot(W[i + 1][0] - W[i][0], W[i + 1][1] - W[i][1]) / .5); for (let k = 0; k < n; k++) { const t = k / n, q = v => cr(P_(i - 1, v), P_(i, v), P_(i + 1, v), P_(i + 2, v), t); path.push([q(0), q(1), lerp(W[i][3], W[i + 1][3], t), lerp(W[i][2], W[i + 1][2], t)]); } }
  path.push([W[W.length - 1][0], W[W.length - 1][1], ANG.TY, 6]);
  const wayD = (s, x) => { let b = 1e9; for (let i = 0; i < path.length; i += 4) { const d = Math.hypot(s - path[i][0], x - path[i][1]); if (d < b) b = d; } return b; };
  const ridged = (s, x) => { const a = Math.abs(Math.sin(s * .071 + Math.sin(x * .043) * 1.7)), b = Math.abs(Math.sin(x * .083 + Math.sin(s * .057) * 1.9)); return 1 - Math.min(a, b); };
  const plazas = [
    { s: -46, x: -12, y: 3.4, r: 13, waves: c.waves[0], title: 'ANFAUGLITH: THE BURNT PLAIN!', names: null },
    { s: -10, x: 13, y: 3.6, r: 14, waves: c.waves[1], title: 'THE ISLE IN THE FIRE!', names: null },
    { s: 41, x: 0, y: ANG.TY, r: 14, waves: [...c.waves[2], c.boss], title: 'BEFORE THE IRON GATE!', names: [...c.waves[2].map(() => 'MORE ARE COMING!'), c.bossT], boss: true, last: true },
  ].map(p => ({ ...p, boss: !!p.boss, last: !!p.last, breach: [p.s + 10, p.x], bossTo: [p.s + 5, p.x], bossHp: 900, noAdds: true }));
  // the lie of the land: ash plain to the south, the lake of fire across the middle (and two streams of it down the plain), the fortress's terrace and the mountains to the north
  const streamX = (s, sd) => sd * (27 + 6 * Math.sin(s * .08 + sd) + 4 * Math.sin(s * .19)), lakeS = x => -30 + 4 * Math.sin(x * .12) + 2 * Math.sin(x * .31), shoreN = x => 18 + 3 * Math.sin(x * .1 + 1) + 1.5 * Math.sin(x * .27);
  const lie = (s, x) => 3 + Math.sin(s * .09) * Math.cos(x * .08) * .8 + Math.sin(s * .23 + x * .17) * .3;
  const base = (s, x) => {
    const a = Math.abs(x), rim = 24 * Math.pow(Math.max(ss(44, 80, a), ss(-62, -82, s)), 1.2) * (.55 + .7 * ridged(s, x)), r = ridged(s, x), d = wayD(s, x);
    let y = lie(s, x) + ss(9, 24, d) * r * r * 5 + rim, lava = 0;
    for (const sd of [-1, 1]) if (s < lakeS(x) + 4) lava = Math.max(lava, ss(5.4, 2.6, Math.abs(x - streamX(s, sd))) * ss(-74, -66, s));
    lava = Math.max(lava, ss(lakeS(x) - 1.5, lakeS(x) + 2.5, s) * ss(shoreN(x) + .8, shoreN(x) - 2.2, s) * ss(62, 54, a));
    if (s > shoreN(x) - 2) { const t = ss(shoreN(x) - .5, shoreN(x) + 6, s), hall = ANG.TY + (r * r * 3) * ss(20, 32, a), mt = 30 * Math.pow(ss(54, 82, s + ss(24, 60, a) * 22), 1.15) * (.5 + .7 * r); y = lerp(y, Math.max(hall + mt, rim * .9), t); }
    return [lerp(y, -5, lava), lava > .45 ? 'w' : s > 56 || rim > 7 ? 'c' : 'g'];
  };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const [y, k] = base(C - j, C - i); hs[j * N + i] = y; g[j * N + i] = k; }
  const wB = new Float32Array(N * N), yR = new Float32Array(N * N), dB = new Float32Array(N * N).fill(99), carve = (s, x, y, half, fall, kind) => { const j0 = Math.round(C - s), i0 = Math.round(C - x), R_ = Math.ceil(half + fall); for (let j = j0 - R_; j <= j0 + R_; j++) for (let i = i0 - R_; i <= i0 + R_; i++) { if (i < 0 || j < 0 || i >= N || j >= N) continue; const d = Math.hypot(C - j - s, C - i - x), e = clamp((d - half) / fall, 0, 1), w = 1 - e * e * (3 - 2 * e), k = j * N + i; if (w > wB[k] || (w === wB[k] && d < dB[k])) { wB[k] = w; yR[k] = y; dB[k] = d; } if (kind && d < half) g[k] = kind; } };
  for (let i = 0; i < path.length; i += 2) { const [s, x, y, h] = path[i], cause = s > -28 && s < 13; carve(s, x, y, h + (cause ? .6 : .4), cause ? 2.4 : 4.5, 'p'); }
  for (const p of plazas) p.pi = path.reduce((b, q, i) => Math.hypot(q[0] - p.s, q[1] - p.x) < Math.hypot(path[b][0] - p.s, path[b][1] - p.x) ? i : b, 0);
  plazas.forEach((p, n) => carve(p.s, p.x, p.y, p.r + 2, n === 1 ? 4 : 6, 's')); carve(52, 0, ANG.TY, 8, 4, 's');
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i; hs[k] = lerp(hs[k], yR[k], wB[k]); }
  return { field: [-76, 57, -74, 74], start: [-68, 0], terrain: { w: N, h: N, hs, cx: C, cy: C, sea: -999, g }, layout: { blocks: [], plazas, bel: c, angband: true, path, wayD, streamX } };
}
function buildAngband(L, TH) {
  const Y = L.layout, T_ = L.terrain, first = scene.children.length, sky = TH.env, at = (s, x) => terrainAt(s, x, true), B = Y.blocks, K = UTK.bel_magma, PI = Math.PI, rep = (t, a, b) => { const c = t.clone(); c.needsUpdate = true; c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(a, b); return c; };
  // the ground: CTF-Magma's cracked earth, its mountain's rock on the slopes; scorched where the fire laps it, paler on the ash flats
  const gT = K && utTex(K, 'umodel_SC_Dirt1_T', [.8, .8]) || TX.rustGround, rT = K && TX.hdRock || TX.rustRock;
  groundMesh(T_, gT, (k, sl, y) => { const hot = clamp(1 - (y - ANG.LAVA) / 2.2, 0, 1), v = (k === 'p' ? .98 : k === 's' ? .92 : .8) - Math.min(.16, sl * .07) + clamp(y / 60, 0, .1); return [v * (.74 + hot * .6), v * (.62 - hot * .2), v * (.58 - hot * .4)]; }, 5, () => slopeGround(gT, rT, 1 / 8));
  // the fire: one great lake of it, flowing, its edges glowing on the rock
  const flow = TX.lavaFlow.clone(); flow.needsUpdate = true; flow.wrapS = flow.wrapT = THREE.RepeatWrapping; flow.repeat.set(70, 70); TH.flow = flow;
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(640, 640), new THREE.MeshBasicMaterial({ map: flow, color: 0xffe0c8, fog: true })); m.rotation.x = -PI / 2; tw(0, 0, ANG.LAVA, m.position); m.userData.keep = true; scene.add(m); }
  const M = stoneKit(sky, [0x8a7e78, 0x766a64, 0x625650], B), iron = lam(0x33302f, { emissive: 0x0c0605 }), dark = surf(TX.hdStone || TX.rock, { sky, color: 0x54484a, rough: .95, bump: 4, tri: 4 }), hot = surf(TX.doomRock, { sky, color: 0xc0a090, rough: .9, bump: 4, glow: .7, tri: 6 });
  const fireAt = (s, x, y, sz = 3.4) => { (TH.fires = TH.fires || []).push([s, x, y]); const gl = glowSprite(0xff8a30, sz, .6); tw(s, x, y + .4, gl.position); scene.add(gl); };
  TH.fires = []; TH.plumes = [];
  const brazier = (s, x, y0 = at(s, x)) => { const q = tw(s, x, y0); M.put(s, x, y0 + .35, 1.2, .7, 1.2, 0); M.put(s, x, y0 + .95, .85, .6, .85, 0); part(new THREE.CylinderGeometry(.62, .32, .5, 8), iron, scene, q.x, q.y + 1.5, q.z); fireAt(s, x, y0 + 1.8); B.push([s - .6, s + .6, x - .6, x + .6, y0 + 1.6, 'wall', y0 - 2]); };
  // the way's paving, then low walls either side of the causeway over the fire, broken here and there, with posts of fire
  M.way(Y.path.filter((_, i) => i % 8 === 0).map(q => [q[0], q[1]]), at, 2.6, (s, x) => s > 14 && s < 27.5);
  const onSq = (s, x, m) => Y.plazas.some(p => Math.hypot(p.s - s, p.x - x) < p.r + m);
  for (const sd of [-1, 1]) for (let i = 0; i < Y.path.length - 8; i += 7) { const a = Y.path[i], b = Y.path[i + 7]; if (a[0] < -30 || b[0] > 11) continue; const off = q => { const h = Math.atan2(b[1] - a[1], b[0] - a[0]); return [q[0] - Math.sin(h) * sd * (q[3] + .5), q[1] + Math.cos(h) * sd * (q[3] + .5)]; }, A = off(a), E = off(b); if (onSq(...A, 1) || onSq(...E, 1) || Math.sin(i * 1.7 + sd) > .86) continue; M.line(A[0], A[1], E[0], E[1], (s, x) => a[2] - .9, 1.9, .9, { cap: true }); }
  for (let i = 12, n = 0; i < Y.path.length - 40; i += 26, n++) { const q = Y.path[i], b = Y.path[i + 1], h = Math.atan2(b[1] - q[1], b[0] - q[0]), sd = n % 2 ? 1 : -1, s = q[0] - Math.sin(h) * sd * (q[3] + 1.1), x = q[1] + Math.cos(h) * sd * (q[3] + 1.1); if (q[0] > 11 || onSq(s, x, -1) || at(s, x) < q[2] - 1.5) continue; brazier(s, x); }
  // arches over the causeway, black and broken, as CTF-Magma's walkways have them
  for (const [s, x] of [[-27, 2.4], [5.5, 4.6]]) { const i = Y.path.reduce((b, q, k) => Math.hypot(q[0] - s, q[1] - x) < Math.hypot(Y.path[b][0] - s, Y.path[b][1] - x) ? k : b, 0), q = Y.path[i], n = Y.path[i + 2], h = Math.atan2(n[1] - q[1], n[0] - q[0]), sd = [-Math.sin(h), Math.cos(h)]; for (const k of [-1, 1]) { const ps = q[0] + sd[0] * k * 5.6, px = q[1] + sd[1] * k * 5.6; M.tower(ps, px, q[2] - 4, [[1.7, 9.5], [1.4, 3]], { win: false }); } M.arch(q[0], q[1], q[2], h + PI, 3.4, 7.2, 0, M.mats[0]); M.arch(q[0], q[1], q[2], h + PI, 4.1, 8.1, .1, M.mats[2]); fireAt(q[0] + sd[0] * 5.6, q[1] + sd[1] * 5.6, q[2] + 9.4, 5); fireAt(q[0] - sd[0] * 5.6, q[1] - sd[1] * 5.6, q[2] + 9.4, 5); }
  // the ruined watch-fort on the plain, and broken walls on the isle
  { const p = Y.plazas[0]; M.ring(p.s, p.x, 16.6, (s, x) => Math.min(at(s, x), p.y + 1) - .3, t => 3.2 + Math.sin(t * 17) * 1.5 + Math.sin(t * 41) * .8, 1.1, { a0: PI * .42, a1: PI * .7, cap: false }); M.ring(p.s, p.x, 16.6, (s, x) => Math.min(at(s, x), p.y + 1) - .3, t => 3.6 + Math.sin(t * 13 + 2) * 1.6, 1.1, { a0: PI * 1.3, a1: PI * 1.72, cap: false }); M.tower(p.s + 13, p.x - 14, at(p.s + 13, p.x - 14) - 1, [[3, 7], [2.6, 4]], { cren: true }); M.tower(p.s + 2, p.x - 19, at(p.s + 2, p.x - 19) - 1, [[2.6, 5]]); for (const a of [.4, 2.1, 4.1]) brazier(p.s + Math.cos(a) * 12, p.x + Math.sin(a) * 12, p.y); }
  { const p = Y.plazas[1]; for (const [a0, a1, h] of [[.5, 1.5, 4.5], [1.75, 2.5, 3], [4.6, 5.5, 5]]) M.ring(p.s, p.x, 14.4, (s, x) => p.y - 1, t => h * (.5 + .5 * Math.sin(t * PI)) + Math.sin(t * 23) * .5, 1.1, { a0, a1, cap: false }); for (const a of [.1, 1.62, 3.6, 5.8]) brazier(p.s + Math.cos(a) * 12.4, p.x + Math.sin(a) * 12.4, p.y); }
  // the great stair up from the lake, walled, and the outer wall of Angband with its towers either side of it
  M.steps(13, 27, 0, 8.6, at(13, 0) - .05, ANG.TY + .05, 22, false); for (const sd of [-1, 1]) M.line(12, sd * 5, 27, sd * 5, (s, x) => lerp(4, 10.8, clamp((s - 12) / 15, 0, 1)) - 1.4, 3, 1.1);
  for (const sd of [-1, 1]) { M.line(27.5, sd * 6, 27.5, sd * 26, (s, x) => Math.min(at(s, x), ANG.TY) - 2.5, 10, 1.7, { cren: true }); for (const [x, r] of [[8, 3.2], [26, 3]]) M.tower(27.5, sd * x, ANG.TY - 4, [[r, 14], [r - .4, 5]]); for (const x of [8, 26]) { const q = tw(27.5, sd * x, ANG.TY + 15.2); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, sp = part(GEO.cone, iron, scene, q.x + Math.cos(a) * 2.2, q.y + 1.6, q.z + Math.sin(a) * 2.2, .28, 3.6, .28); sp.rotation.set(Math.sin(a) * .25, 0, -Math.cos(a) * .25); } fireAt(27.5, sd * x, ANG.TY + 15.6, 6); } }
  M.arch(27.5, 0, ANG.TY, PI, 5, 10.5, .2); M.line(27.5, -6, 27.5, 6, ANG.TY + 10.6, 3, 1.7, { cren: true, solid: false });
  for (const sd of [-1, 1]) for (const s of [32, 41, 50]) brazier(s, sd * (s === 41 ? 13 : 11.6), ANG.TY);
  // the iron gate in the mountain's face: a wall of black courses, towers horned with iron, the doors red with the fires behind them
  { const s = ANG.G[0], y = ANG.TY, w = 40, h = 26, dw = 5.4, dh = 16; M.line(s, -w / 2, s, w / 2, y - 1, h, 2.2, { ops: [[w / 2, dw, dh + 1]], cren: true }); M.arch(s, 0, y, PI, dw, dh, 1.3); M.arch(s, 0, y, PI, dw + .7, dh + .8, 1.15, M.mats[2]);
    const q = tw(s + .7, 0, y); part(GEO_BOX, lam(0x5a1c08, { emissive: 0x7a2004 }), scene, q.x, q.y + dh / 2, q.z, dw * 2.1, dh, .4); for (let k = -4; k <= 4; k++) { const d = tw(s + .3, k * 1.2, y); part(GEO_BOX, iron, scene, d.x, d.y + dh / 2, d.z, .3, dh, .3); } for (const yy of [2.4, 5.4, 8.4, 11.4]) { const d = tw(s + .2, 0, y + yy); part(GEO_BOX, iron, scene, d.x, d.y, d.z, dw * 2, .4, .3); } B.push([s - .6, s + 3, -dw - 1, dw + 1, y + dh, 'wall', y - 2]);
    for (const sd of [-1, 1]) { M.tower(s - .5, sd * 13, y - 1, [[4.2, 18], [3.6, 12], [3, 7]]); M.tower(s + 1, sd * 24, y - 2, [[4.6, 24], [4, 14]]); for (const [x, r, yt] of [[13, 3, 37], [24, 4, 37.5]]) { const t = tw(s, sd * x, y + yt); part(new THREE.ConeGeometry(r * 1.1, 9, 8), iron, scene, t.x, t.y + 4.4, t.z); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + .3, sp = part(GEO.cone, iron, scene, t.x + Math.cos(a) * r, t.y + 2.4, t.z + Math.sin(a) * r, .36, 6, .36); sp.rotation.set(Math.sin(a) * .3, 0, -Math.cos(a) * .3); } fireAt(s - 4, sd * x, y + (x === 13 ? 8 : 12), 4); }
      for (const x of [4, 10]) { const b = tw(s - 1.6, sd * (x + 4), y + 15); const fl = part(GEO_BOX, lam(0x6a140c), scene, b.x, b.y, b.z, 2.2, 8, .08); part(GEO_BOX, lam(0xe8901c, { emissive: 0x5a2804 }), scene, b.x, b.y + .8, b.z + .07, 1.1, .5, .08); part(GEO_BOX, lam(0xe8901c, { emissive: 0x5a2804 }), scene, b.x, b.y + 1.6, b.z + .07, .5, .5, .08); } }
    const g = glowSprite(0xff5a14, 22, .5); tw(s - 2, 0, y + 9, g.position); scene.add(g); }
  // black towers of Angband standing up along the mountain's knees either side of the gate, chimneys of the pits smoking behind the wall
  for (const sd of [-1, 1]) for (const [s, x, h] of [[46, 34, 26], [54, 46, 34], [40, 52, 20]]) { const t = M.tower(s, sd * x, at(s, sd * x) - 2, [[3.4, h], [2.8, 7]]), q = tw(s, sd * x, t); part(new THREE.ConeGeometry(3.4, 9, 8), iron, scene, q.x, q.y + 4.4, q.z); fireAt(s, sd * x, t - 4, 4); }
  for (const sd of [-1, 1]) for (const x of [14, 22]) { const t = M.tower(34, sd * x, ANG.TY - 1, [[1.6, 14]], { win: false, cren: false }); TH.plumes.push([34, sd * x, t, 6]); const q = tw(34, sd * x, t); const gl = glowSprite(0xff5010, 4, .6); gl.position.copy(q); scene.add(gl); }
  // CTF-Magma's own castle, its walks and volcano, standing up behind on the mountain's knees
  if (K) { const g = new THREE.Group(); place(g, 88, 0, 12, PI); g.scale.setScalar(.62); scene.add(g); for (const n of ['BaseBase', 'Castle1', 'Castle2', 'Castle3', 'Castle4', 'Castle5']) { const p = K.pieces[n]; if (!p) continue; for (const q of p.parts) { const m = new THREE.Mesh(q.geo, utMat(K, q.tex, { tone: [1.25, .7], color: 0xc8b4aa, rough: .9, bump: 2, env: .05 })); m.position.z = 118; g.add(m); } } }
  // Thangorodrim: three peaks of slag and iron, jagged, their tops alight, streams of fire down them
  for (const [s, x, r, h] of [[178, 0, 92, 205], [160, -112, 74, 150], [160, 112, 78, 160]]) { const q = tw(s, x, 0), geo = new THREE.ConeGeometry(r, h, 40, 26, true), p = geo.attributes.position, col = []; for (let i = 0; i < p.count; i++) { const px = p.getX(i), py = p.getY(i), pz = p.getZ(i), a = Math.atan2(pz, px), t = (py + h / 2) / h, k = 1 + (Math.sin(a * 7 + x) * .13 + Math.sin(a * 13 + t * 4) * .09 + Math.sin(a * 23 + t * 9) * .05 + Math.sin(t * 31 + a * 3) * .035) * (1 - t * .6), rr = t > .93 ? .93 / Math.max(.08, 1 - t) * .07 : 1; p.setXYZ(i, px * k * Math.min(rr, 1.6), py, pz * k * Math.min(rr, 1.6)); const v = .5 + Math.sin(a * 13 + t * 4) * .14, heat = Math.pow(clamp((t - .7) / .3, 0, 1), 2); col.push(v * (.82 + heat), v * (.66 + heat * .1), v * .62); } geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, surf(rep(rT, 16, 12), { sky, vc: true, rough: 1, bump: 3, env: .02, side: THREE.DoubleSide })); m.position.set(q.x, h / 2 - 8, q.z); m.userData.keep = true; scene.add(m);
    for (let k = 0; k < 4; k++) { const a0 = -PI / 2 + (k - 1.5) * .5 + Math.sin(x + k) * .2, pos = [], uv = [], idx = [], n = 22; for (let i = 0; i <= n; i++) { const t = .95 - i / n * (.5 + .12 * (k % 3)), a = a0 + Math.sin(i * .6 + k) * .05, rr = r * (1 - t) * (1 + (Math.sin(a * 7 + x) * .13 + Math.sin(a * 13 + t * 4) * .09 + Math.sin(a * 23 + t * 9) * .05 + Math.sin(t * 31 + a * 3) * .035) * (1 - t * .6)) + 1.6, w = (.9 + i * .12) / Math.max(6, rr); for (const sd of [-1, 1]) { pos.push(q.x + Math.cos(a + sd * w) * rr, t * h - 8, q.z + Math.sin(a + sd * w) * rr); uv.push((sd + 1) / 2, i * .5); } if (i) { const e = i * 2; idx.push(e - 2, e - 1, e, e - 1, e + 1, e); } } const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); sg.setIndex(idx); const sm = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ map: rep(TX.lavaFlow, 1, 1), color: 0xffd8b8, side: THREE.DoubleSide, fog: false })); sm.userData.keep = true; scene.add(sm); }
    const gl = glowSprite(0xff5a18, r * 1.5, .8); gl.material.fog = false; gl.position.set(q.x, h - 6, q.z); scene.add(gl); TH.plumes.push([s, x, h - 10, 12]); }
  // crags out of the plain and the lake, the hot rock showing through those that stand in the fire; CTF-Magma's volcanic rocks among them
  const crag = new THREE.IcosahedronGeometry(1, 1); { const p = crag.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + Math.sin(p.getX(i) * 7.3 + p.getZ(i) * 5.1) * .22 + Math.cos(p.getY(i) * 9.1) * .12; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } crag.computeVertexNormals(); }
  const bl = [], sp = [], hb = [], solid_ = (s, x, r, y, h) => B.push([s - r, s + r, x - r, x + r, y + h, 'wall', y - 3]);
  for (let k = 0; k < 420; k++) { const s = rand(-75, 56), x = rand(-74, 74), d = Y.wayD(s, x); if (d < 9 || onSq(s, x, 3.5) || (s > 24 && Math.abs(x) < 30)) continue; if (Math.abs(at(s + 1.5, x) - at(s - 1.5, x)) + Math.abs(at(s, x + 1.5) - at(s, x - 1.5)) > 2.6) continue; const y = at(s, x), q = tw(s, x, Math.max(y, ANG.LAVA - .4)), inF = y < ANG.LAVA, big = k % 4 === 0, r = big ? rand(1.8, 3.8) : rand(.6, 1.6); if (inF) { if (k % 3) hb.push([q.x, q.y + r * .1, q.z, r, r * .8, r, rand(0, 3)]); else sp.push([q.x, q.y + r * 1.4, q.z, r * .6, r * 3.4, r * .6, rand(0, 3)]); } else if (k % 5 === 0) { sp.push([q.x, q.y + r * 1.6, q.z, r * .6, r * 4, r * .6, rand(0, 3)]); solid_(s, x, r * .35, y, r * 2.4); } else { bl.push([q.x, q.y + r * .25, q.z, r, r * rand(.6, 1.1), r, rand(0, 3)]); if (r > 1.2) solid_(s, x, r * .6, y, r); } }
  instanced(crag, dark, bl); instanced(new THREE.ConeGeometry(1, 1, 6, 3), dark, sp); instanced(crag, hot, hb);
  // dead trees, bones, smoking pits, orc stakes with skulls: Mordor's furniture
  const limb = (p, dir, len, th, d) => { const e = p.clone().addScaledVector(dir, len), m = part(new THREE.CylinderGeometry(th * .6, th, len, 5), iron, scene, (p.x + e.x) / 2, (p.y + e.y) / 2, (p.z + e.z) / 2); m.quaternion.setFromUnitVectors(UPV, dir); if (d <= 0) return; for (let k = 0; k < 2; k++) limb(e, dir.clone().add(new V3(rand(-.9, .9), rand(-.05, .5), rand(-.9, .9))).normalize(), len * rand(.55, .78), th * .6, d - 1); };
  for (let n = 0, k = 0; k < 160 && n < 18; k++) { const s = rand(-74, -32), x = rand(-52, 52), d = Y.wayD(s, x); if (d < 6 || onSq(s, x, 2) || at(s, x) < 1) continue; n++; limb(tw(s, x, at(s, x) - .1), new V3(rand(-.2, .2), 1, rand(-.2, .2)).normalize(), rand(1.4, 2.6), rand(.14, .28), 3); }
  for (let k = 0; k < 120 && TH.plumes.length < 13; k++) { const s = rand(-72, -34), x = rand(-50, 50), d = Y.wayD(s, x); if (d < 7 || onSq(s, x, 2) || at(s, x) < 1) continue; const q = tw(s, x, at(s, x) + .1), m = part(crag, hot, scene, q.x, q.y - .1, q.z, rand(.7, 1.2), .4, rand(.7, 1.2)); m.rotation.y = k; TH.plumes.push([s, x, at(s, x), 1.2]); }
  M.flush(); bakeScenery(scene.children.slice(first));
}
function updateAngband(dt, TH) {
  if (state !== 'play') return; const Y = LV.layout;
  for (const [s, x, y] of TH.fires || []) if (Math.hypot(s - P.s, x - P.x) < 46 && Math.random() < dt * 12) bfire(tw(s + rand(-.25, .25), x + rand(-.25, .25), y), .9, 1.6);
  for (const [s, x, y, w] of TH.plumes || []) if ((w > 5 || Math.hypot(s - P.s, x - P.x) < 60) && Math.random() < dt * (w > 5 ? 1.2 : 2)) smoke.spawn(...tw(s + rand(-w, w) * .3, x + rand(-w, w) * .3, y + .5).toArray(), rand(-.6, .6), w > 5 ? rand(4, 7) : rand(1.5, 3), rand(-.6, .6), w > 5 ? 9 : rand(4, 7), w * 1.2, w * 4, [.14, .09, .08], [.26, .2, .18], -.1, .3);
  if (Math.random() < dt * 9) { const s = P.s + rand(-34, 34), x = P.x + rand(-34, 34); if (Math.abs(s) < 78 && Math.abs(x) < 78 && terrainAt(s, x, true) < ANG.LAVA - .5) { const q = tw(s, x, ANG.LAVA + .1); bfire(q, rand(.8, 1.6), 1.2); for (let k = 0; k < 4; k++) fx.spawn(q.x, q.y, q.z, rand(-1.5, 1.5), rand(2, 5), rand(-1.5, 1.5), rand(.6, 1.1), .16, .04, [1, .7, .2], [1, .2, 0], 6, 0); } }   // (the fire bubbles and spits)
  // in the fire: burned, and thrown back to where you last stood on rock
  const inF = P.ground && terrainAt(P.s, P.x, true) < ANG.LAVA - .25 && P.y < ANG.LAVA + .1; if (P.ground && !inF && terrainAt(P.s, P.x, true) > ANG.LAVA + 1.2) TH.safe = [P.s, P.x, P.y];
  if (inF) { for (let k = 0; k < 14; k++) bfire(tw(P.s + rand(-.6, .6), P.x + rand(-.6, .6), P.y + rand(0, 1)), 1.4, 3); hurt('burn'); if (state === 'play') { const q = TH.safe || [LV.start[0], LV.start[1], at0(LV.start)]; P.s = q[0]; P.x = q[1]; P.y = q[2] + .1; P.vs = P.vx = P.vy = 0; cam.snap = true; } }
}
const at0 = p => terrainAt(p[0], p[1]);
function belBuild(L, TH) {
  if (L.layout.bk) return bkBuild(L, TH);
  if (L.layout.angband) return buildAngband(L, TH);
  if (L.layout.ut) { buildDwarrowdelf(L, TH); buildUTTerrain(L, TH); return; }   // (a whole UT2004 map: see UT_PLACES)
  if (L.layout.gondolin) return buildGondolin(L, TH);
  if (L.layout.nargo) return buildNargothrond(L, TH);
  const c = L.layout.bel, T_ = L.terrain, first = scene.children.length, sky = TH.env, at = (s, x) => terrainAt(s, x, true), B = L.layout.blocks, UO = L.layout.utOpen, utLand = !!(UO && UO.TR.length && UO.meshes.length >= 60);   /* (a map that brings few meshes of its own here keeps the place's trees) */   /* (on a UT2004 map's land: see applyUTOpen) */
  const tex = TX[c.ground] || TX.grass, gcol = { meadow: [.7, .82, .55], grass: [.62, .78, .5], lush: [.55, .74, .45], lavaRock: [.42, .34, .32], plains: [.72, .74, .62], moss: [.6, .7, .58], rock: [.66, .66, .64] }[c.ground] || [.7, .8, .6];
  if (UO) buildUTOpen(L, TH); if (!UO || !UO.TR.length && !UO.paint.floor)
  groundMesh(T_, tex, (k, sl, y) => k === 'c' || sl > 1.6 ? (c.land === 'fire' ? [.22, .16, .15] : c.snow && y > 30 ? [.95, .97, 1] : [.56, .56, .58]) : k === 'w' ? [.5, .45, .35] : gcol, 6);
  wideFloor(tex, c.land === 'fire' ? 0x3a2622 : 0x6a7a5a, 120, -5, 900);
  const white = surf(TX.marble, { sky, color: 0xf4f2ee, rough: .6, bump: 1.4, env: .35, tri: 3 }), whiteD = surf(TX.marble, { sky, color: 0xd8d4cc, rough: .7, bump: 1.6, env: .25, tri: 3 }), gold = lam(0xe0b040, { emissive: 0x3a2a04 });
  const rock = surf(TX.rock, { sky, color: c.land === 'fire' ? 0x3a2e2c : 0x8a8a86, rough: .95, bump: 4, env: .05, tri: 3 }), iron = lam(0x2a2628, { emissive: 0x0a0404 }), wood = surf(TX.wood, { sky, color: 0x8a6a4a, rough: .9, bump: 2, env: .05 });
  const solid = (s, x, w, d, h, y0) => B.push([s - d / 2, s + d / 2, x - w / 2, x + w / 2, y0 + h, 'wall', y0 - 2]);
  const tower = (s, x, r, h, mat, roof, y0 = at(s, x)) => { const q = tw(s, x, y0); part(new THREE.CylinderGeometry(r * .9, r, h, 12), mat, scene, q.x, q.y + h / 2, q.z); part(new THREE.ConeGeometry(r * 1.25, r * 2.2, 12), roof || mat, scene, q.x, q.y + h + r * 1.1, q.z); solid(s, x, r * 2, r * 2, h, y0); };
  const house = (s, x, w, d, h, mat, roof, ang = 0, y0 = at(s, x)) => { const g = new THREE.Group(); place(g, s, x, y0, ang); scene.add(g); part(GEO_BOX, mat, g, 0, h / 2, 0, w, h, d); const r = part(new THREE.ConeGeometry(Math.max(w, d) * .75, h * .7, 4), roof, g, 0, h + h * .35, 0); r.rotation.y = Math.PI / 4; r.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d)); solid(s, x, w, d, h, y0); };
  const wallRing = (s0, x0, R, h, mat, gaps = [0]) => { for (let k = 0; k < 40; k++) { const a = k / 40 * TAU; if (gaps.some(g => Math.abs(angDiff(a, g)) < .2)) continue; const s = s0 + Math.cos(a) * R, x = x0 + Math.sin(a) * R, y0 = at(s, x), q = tw(s, x, y0 + h / 2), m = part(GEO_BOX, mat, scene, q.x, q.y, q.z, 1.6, h, TAU * R / 40 + .2); m.rotation.y = -(a) - trackAng(0); solid(s, x, 2, 2, h, y0); } };
  const trees = (n, kind, avoid) => { if (utLand) return; const tr = [], cr = [], ut = belTreeUT(c);   /* (on a map's land, its own trees stand where it put them) */
    if (ut) { for (let k = 0, m = 0; k < n * 4 && m < n; k++) { const s = rand(-76, 76), x = rand(-76, 76); if (T_.g[(BEL_C - Math.round(s)) * BEL_N + BEL_C - Math.round(x)] !== 'g' || at(s, x) < -.5 || (avoid && avoid(s, x)) || way(s, x)) continue; const [kt, nm, sc] = ut[m % ut.length]; belPiece(kt, nm, s, x, -.2, rand(0, TAU), sc * rand(.85, 1.2), at, { tone: [1.45, .72], rough: .9, bump: 1.2, env: .05 }); B.push([s - .5, s + .5, x - .5, x + .5, at(s, x) + 8, 'wall', at(s, x) - 2]); m++; } return; }   /* (the map's own trees: see BEL_UT) */ for (let k = 0; k < n * 4 && tr.length < n; k++) { const s = rand(-76, 76), x = rand(-76, 76); if (T_.g[(BEL_C - Math.round(s)) * BEL_N + BEL_C - Math.round(x)] !== 'g' || at(s, x) < -.5 || (avoid && avoid(s, x)) || way(s, x)) continue; const q = tw(s, x, at(s, x)), h = rand(6, 14); tr.push([q.x, q.y + h * .35, q.z, .35, h * .7, .35]); cr.push(kind === 'beech' ? [q.x, q.y + h * .8, q.z, h * .38, h * .3, h * .38] : [q.x, q.y + h * .7, q.z, h * .25, h * .7, h * .25]); }
    if (kind === 'dead') { instanced(GEO.cyl, lam(0x5a4430), tr); instanced(GEO.cone, lam(0x3a3230), cr); return; }   // (bare dead trees, as they were)
    // round cloud-crowned beeches or tiered pines from the nature kit (35-nature-kit.js), swaying slightly, a bush or two at their feet
    const bush = []; for (const t of tr) if (Math.random() < .3) { const a = rand(0, TAU), d = rand(1.6, 3); bush.push([t[0] + Math.cos(a) * d, t[1] - t[4] / 2, t[2] + Math.sin(a) * d, rand(1, 1.8), 0xffffff]); }
    if (kind === 'beech') nkTrees(tr.map(t => { const h = t[4] / .7; return [t[0], t[1] - t[4] / 2, t[2], h * rand(.45, .6), h, [0xffffff, 0xe8f4d0, 0xfff4d4][(Math.random() * 3) | 0]]; }), { seed: 7 });
    else { const im = instanced(ngPineGeo(4, 9), nkFoliageMat({ vc: true, sway: .015, rim: .12 }), tr.map(t => { const h = t[4] / .7; return [t[0], t[1] - t[4] / 2 - .3, t[2], h * .62, h, h * .62, rand(0, TAU)]; })), C3 = new THREE.Color(); for (let i = 0; i < im.count; i++) im.setColorAt(i, C3.set([0xffffff, 0xd8ecd8, 0xc8dcc0][(Math.random() * 3) | 0])); im.instanceColor.needsUpdate = true; im.castShadow = true; }
    nkBushes(bush, { seed: 9 }); };
  const water = y => { const t = TX.sea.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(40, 40); const m = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshPhongMaterial({ map: t, color: c.land === 'fire' ? 0xff5010 : 0x4a8aa8, emissive: c.land === 'fire' ? 0x802000 : 0x000000, specular: 0xfff0d0, shininess: 60, transparent: true, opacity: .85 })); m.rotation.x = -Math.PI / 2; tw(0, 0, y, m.position); scene.add(m); TH.flow = t; };
  const end = L.layout.plazas[L.layout.plazas.length - 1], stops = [L.start, ...L.layout.plazas.map(p => [p.s, p.x])], way = (s, x) => stops.some((q, i) => { if (Math.hypot(s - q[0], x - q[1]) < (i ? 18 : 10)) return true; const n = stops[i + 1]; if (!n) return false; const ds = n[0] - q[0], dx = n[1] - q[1], L2 = ds * ds + dx * dx, k = clamp(((s - q[0]) * ds + (x - q[1]) * dx) / L2, 0, 1); return Math.hypot(s - q[0] - ds * k, x - q[1] - dx * k) < 6; });   // (the way through, kept clear of trees)
  if (c.land !== 'fire' && c.land !== 'vale' && c.land !== 'hill' && c.land !== 'mount') water(-1.25); else if (c.land === 'fire') water(-1.25);
  if (c.mark !== 'city') belStone(L, c, at, B, way, trees, sky); else switch (c.mark) {   /* (the landmarks in Weathertop's masonry) */
    case 'city': {   // Gondolin on Amon Gwareth: white walls in three rings, white towers and houses, the King's tower with its gold
      const top = at(0, 0); for (const [R, h] of [[30, 6], [21, 8], [12, 10]]) wallRing(0, 0, R, h, white, [Math.PI, Math.PI + .02]);
      for (let k = 0; k < 120; k++) { const a = rand(0, TAU), r = rand(13, 28), s = Math.cos(a) * r, x = Math.sin(a) * r; if (Math.abs(angDiff(a, Math.PI)) < .3 || Math.abs(r - 21) < 2) continue; house(s, x, rand(2.5, 4), rand(2.5, 4), rand(3, 7), k % 3 ? white : whiteD, k % 4 ? gold : lam(0x6a90c8), a); }
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; tower(Math.cos(a) * 30, Math.sin(a) * 30, 2, 14, white, gold); }
      tower(0, 0, 4, 46, white, gold, top); const sg = glowSprite(0xfff0c0, 10, .6); tw(0, 0, top + 52, sg.position); scene.add(sg);
      for (const [x0, h] of [[-6, 6], [6, 6]]) { const q = tw(-34, x0, at(-34, x0)); part(GEO_BOX, white, scene, q.x, q.y + h, q.z, 2, h * 2, 3); }   // (the last gate)
      trees(90, 'pine', (s, x) => Math.hypot(s, x) < 36); break;
    }
    case 'gates': {   // Nargothrond: the great doors in the cliff over the Narog, pillars carved in the rock, a bridge of stone across
      const s0 = 36, y0 = at(30, 0), g = new THREE.Group(); place(g, s0, 0, y0, Math.PI); scene.add(g);
      part(GEO_BOX, rock, g, 0, 16, -1, 54, 32, 6); part(GEO_BOX, iron, g, 0, 7, 2.2, 10, 14, .6); part(GEO_BOX, gold, g, 0, 7, 2.6, .4, 14, .2);
      for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { part(new THREE.CylinderGeometry(1.3, 1.5, 22, 12), whiteD, g, sx * (9 + k * 7), 11, 2.6); part(GEO_BOX, white, g, sx * (9 + k * 7), 22.6, 2.6, 3.6, 1.2, 3.6); }
      part(GEO_BOX, white, g, 0, 23.5, 2.8, 48, 2, 2); const lit = glowSprite(0xffe0a0, 6, .5); lit.position.set(0, 15, 3); g.add(lit);
      { const q = tw(0, 0, 1.6); const br = part(GEO_BOX, whiteD, scene, q.x, q.y, q.z, 4, .8, 22); br.rotation.y = -trackAng(0) + Math.PI / 2; for (const sx of [-1.8, 1.8]) { const r = part(GEO_BOX, white, scene, q.x, q.y + .7, q.z, .3, .6, 22); r.rotation.y = br.rotation.y; r.position.add(tw(0, sx, 0).sub(tw(0, 0, 0))); } B.push([-2, 2, -11, 11, 1.6, 'floor', -10]); }
      trees(70, 'beech', (s, x) => s > 30); break;
    }
    case 'caves': {   // Menegroth: the stone bridge over the Esgalduin to the gates in the hill, beech woods all about
      const s0 = 52, y0 = at(48, 0), g = new THREE.Group(); place(g, s0, 0, y0, Math.PI); scene.add(g);
      part(GEO.sph, rock, g, 0, 4, -10, 34, 20, 18); part(GEO_BOX, white, g, 0, 6, 6, 16, 12, 2); part(GEO_BOX, iron, g, 0, 4.5, 7.2, 6, 9, .5);
      for (const sx of [-1, 1]) { part(new THREE.CylinderGeometry(.9, 1.1, 12, 10), white, g, sx * 6, 6, 7.4); const t = glowSprite(0x9ad8ff, 3, .7); t.position.set(sx * 4, 9, 8); g.add(t); }
      { const q = tw(-18, 0, 1.2); const br = part(GEO_BOX, white, scene, q.x, q.y, q.z, 4.4, .9, 12); br.rotation.y = -trackAng(0); B.push([-24, -12, -2.2, 2.2, 1.2, 'floor', -10]); }
      trees(220, 'beech', (s, x) => s > 40 && Math.abs(x) < 18); break;
    }
    case 'iron': {   // Angband: the iron gates in the black cliff, towers of slag, chains, fire running in channels
      const s0 = 46, y0 = at(40, 0), g = new THREE.Group(); place(g, s0, 0, y0, Math.PI); scene.add(g);
      part(GEO_BOX, iron, g, 0, 14, 0, 26, 28, 3); part(GEO_BOX, lam(0x4a2a1a, { emissive: 0x401000 }), g, 0, 9, 1.7, 12, 18, .4);
      for (const sx of [-1, 1]) { part(new THREE.CylinderGeometry(4, 6, 40, 8), rock, g, sx * 17, 20, 0); for (let k = 0; k < 4; k++) part(GEO.cone, iron, g, sx * 17 + rand(-3, 3), 40 + k, rand(-3, 3), .6, 4, .6); }
      const gl = glowSprite(0xff5010, 26, .5); gl.position.set(0, 10, 4); g.add(gl);
      for (let k = 0; k < 20; k++) { const s = rand(-60, 40), x = rand(-60, 60), q = tw(s, x, at(s, x)), h = rand(3, 9); part(GEO.cone, rock, scene, q.x, q.y + h / 2, q.z, rand(1, 2.5), h, rand(1, 2.5)); }
      if (!UTK.bel_magma) trees(60, 'dead'); break;   // (with CTF-Magma's kit, its volcanic rocks instead: belDress)
    }
    case 'tower': {   // Tol Sirion: Minas Tirith of Finrod, a white watch-tower become the werewolves' den
      const y0 = at(0, 0); tower(0, 0, 4.5, 30, whiteD, iron, y0); wallRing(0, 0, 11, 4, whiteD, [Math.PI]); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; tower(Math.cos(a) * 11, Math.sin(a) * 11, 1.6, 8, whiteD, iron); }
      trees(60, 'dead', (s, x) => Math.hypot(s, x) < 14); break;
    }
    case 'fort': {   // Himring: Maedhros's walls and keep on the bare hill
      const y0 = at(0, 0); for (const [s, x, w, d] of [[14, 0, 28, 2], [-14, 0, 28, 2], [0, 14, 2, 28], [0, -14, 2, 28]]) { if (s === -14) { for (const x2 of [-9, 9]) { const q = tw(s, x2, y0); part(GEO_BOX, whiteD, scene, q.x, q.y + 4, q.z, 10, 8, 2); solid(s, x2, 10, 2, 8, y0); } continue; } const q = tw(s, x, y0); const m = part(GEO_BOX, whiteD, scene, q.x, q.y + 4, q.z, w, 8, d); m.rotation.y = -trackAng(0); solid(s, x, w, d, 8, y0); }
      for (const [s, x] of [[14, 14], [14, -14], [-14, 14], [-14, -14]]) tower(s, x, 2.6, 14, whiteD, lam(0x8a2a2a));
      tower(4, 0, 4, 20, white, lam(0x8a2a2a), y0); trees(30, 'pine', (s, x) => Math.hypot(s, x) < 40); break;
    }
    case 'camp': {   // Hithlum: the Noldor's camp on the shore of Mithrim, tents and banners in the mist
      for (let k = 0; k < 30; k++) { const s = rand(10, 50), x = rand(-40, 40), y0 = at(s, x); if (y0 < -.5 || way(s, x)) continue;   /* (never on the trail) */ const q = tw(s, x, y0), t = part(GEO.cone, lam(k % 3 ? 0x2a4a8a : 0xe8e0d0, { side: THREE.DoubleSide }), scene, q.x, q.y + 1.6, q.z, 2.2, 3.2, 2.2); t.rotation.y = rand(0, 3); solid(s, x, 3, 3, 3, y0); }
      for (let k = 0; k < 8; k++) { const s = rand(10, 50), x = rand(-40, 40), q = tw(s, x, at(s, x)); if (way(s, x) || at(s, x) < -.5) continue; part(GEO.cyl, wood, scene, q.x, q.y + 3, q.z, .1, 6, .1); part(GEO_BOX, lam(0x2a4a8a, { side: THREE.DoubleSide }), scene, q.x + .6, q.y + 5, q.z, 1.2, 1.6, .05); }
      trees(80, 'pine'); break;
    }
    case 'halls': {   // Vinyamar: Turgon's halls of white stone at the foot of Mount Taras, looking out over the sea
      const s0 = 34, y0 = at(30, 0), g = new THREE.Group(); place(g, s0, 0, y0, Math.PI); scene.add(g);
      part(GEO_BOX, white, g, 0, 5, 0, 30, 10, 12); for (let k = -3; k <= 3; k++) part(new THREE.CylinderGeometry(.7, .8, 10, 10), white, g, k * 4, 5, 6.6); part(GEO_BOX, gold, g, 0, 10.5, 6.6, 31, .8, 1.4);
      const rf = part(new THREE.ConeGeometry(18, 7, 4), lam(0x5a7aa8), g, 0, 14, 0); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, .45); solid(s0, 0, 30, 12, 10, y0);
      trees(50, 'pine', (s, x) => s > 20 && Math.abs(x) < 20); break;
    }
    case 'haven': {   // a haven of the Elves: quays of white stone, swan-ships at anchor, a lighthouse tower, white houses with blue roofs
      const sh = c.land === 'isle' ? -(c.big ? 70 : 48) : -34; for (let k = -2; k <= 2; k++) { const q = tw(sh + 4, k * 14, .3); part(GEO_BOX, whiteD, scene, q.x, q.y, q.z, 6, .8, 9); }
      for (let k = 0; k < 5; k++) { const sx = (k - 2) * 14, q = tw(sh - 8, sx, -1); const sp = new THREE.Group(); sp.position.copy(q); sp.rotation.y = -trackAng(0); scene.add(sp); const hl = part(GEO.sph, white, sp, 0, .4, 0, 1.4, .9, 4.4); part(GEO.cyl, wood, sp, 0, 4.5, 0, .1, 8, .1); part(new THREE.PlaneGeometry(3.6, 5), lam(0xfafaff, { side: THREE.DoubleSide }), sp, 0, 5, .2).rotation.y = Math.PI / 2; }
      tower(sh + 10, -26, 2.4, 22, white, gold); const lh = glowSprite(0xfff0c0, 8, .8); tw(sh + 10, -26, at(sh + 10, -26) + 26, lh.position); scene.add(lh);
      for (let k = 0, n = 0; k < 120 && n < (UO ? 16 : 40); k++) { const s = rand(sh + 14, sh + 50), x = rand(-40, 40); if (at(s, x) < -.5 || Math.hypot(s - (sh + 10), x + 26) < 6) continue; if (UO && (way(s, x) || Math.abs(at(s + 2.5, x) - at(s - 2.5, x)) + Math.abs(at(s, x + 2.5) - at(s, x - 2.5)) > 1.6)) continue; n++; house(s, x, rand(3, 5), rand(3, 5), rand(3, 6), k % 3 ? white : whiteD, lam(0x5a80b8), rand(0, 3)); }
      trees(50, 'pine', (s, x) => s < sh + 52); break;
    }
    case 'dwarfgate': {   // Nogrod and Belegost: a gate carved huge in the mountain's wall, with stairs, great kings of stone either side, forge-fire within
      const s0 = 34, y0 = at(28, 0), g = new THREE.Group(); place(g, s0, 0, y0, Math.PI); scene.add(g);
      part(GEO_BOX, rock, g, 0, 20, -2, 60, 40, 6); part(GEO_BOX, lam(0x1a1414), g, 0, 8, 1.2, 12, 16, .5); const fg = glowSprite(0xff8a30, 12, .6); fg.position.set(0, 6, 1.6); g.add(fg);
      for (const sx of [-1, 1]) { const k = new THREE.Group(); k.position.set(sx * 16, 0, 2); g.add(k); part(GEO_BOX, rock, k, 0, 2, 0, 6, 4, 6); part(GEO.cyl, rock, k, 0, 10, 0, 2.2, 12, 2.2); part(GEO.sph, rock, k, 0, 17.5, 0, 1.8, 2, 1.8); part(GEO.cone, rock, k, 0, 13, .8, 1.4, 4, .6).rotation.x = Math.PI; }
      for (let k = 0; k < 6; k++) part(GEO_BOX, rock, g, 0, k * .5, 4 + k * 1.2, 16, .5, 1.2);
      trees(40, 'pine', (s, x) => s > 22); break;
    }
  }
  // --- the land's own rock and green (not on a map's own land, which brings its own): rounded boulders piled on the steep ground, moss over their tops
  //     (none in the fire, little in the snow); grass in tufts over the meadows. From the nature kit (35-nature-kit.js)
  if (!utLand) { const fire = c.land === 'fire', kind = (s, x) => T_.g[(BEL_C - Math.round(s)) * BEL_N + BEL_C - Math.round(x)], slope = (s, x) => Math.abs(at(s + 1, x) - at(s - 1, x)) + Math.abs(at(s, x + 1) - at(s, x - 1));
    const rT = TX['nkRock_' + (fire ? 'fire' : 'grey')] || (TX['nkRock_' + (fire ? 'fire' : 'grey')] = fire ? nkRockTex('#5a5054', '#3e383a', '#262224') : nkRockTex('#c4bcac', '#989082', '#68625a'));
    const rM = nkRockMat(rT, TX.ngMoss || (TX.ngMoss = nkMossTex('#7a9a48', '#5e7a44', '#3e5a34')), { size: 10, moss: fire ? 0 : c.snow ? .3 : 1 }), BG = [0, 1, 2, 3, 4, 5].map(v => nkBoulderGeo(v, 2)), bl = BG.map(() => []), tuft = [];
    for (let k = 0, n = 0; k < 2500 && n < 60; k++) { const s = rand(-76, 76), x = rand(-76, 76), g = kind(s, x); if (g === 'w' || way(s, x) || at(s, x) < -1) continue; if (g !== 'c' && slope(s, x) < 1.4 && Math.random() < .85) continue; n++;
      const r = rand(1.6, 4), h = r * rand(.8, 1.5), y = at(s, x), p = []; nkStack(p, tw(s, x, y - .6), r, h, { shapes: [0, 1, 4, 5] }); if (Math.random() < .6) { const a = rand(0, TAU), r2 = r * rand(.45, .7); nkStack(p, tw(s + Math.cos(a) * r, x + Math.sin(a) * r, at(s + Math.cos(a) * r, x + Math.sin(a) * r) - .4), r2, r2 * rand(.8, 1.3), { shapes: [0, 1, 5] }); } for (const e of p) bl[e[0]].push(e.slice(1));   /* (low clusters, a big boulder and a smaller one leaning on it) */ B.push([s - r * .7, s + r * .7, x - r * .7, x + r * .7, y + h, 'wall', y - 2]); }
    BG.forEach((g, v) => { if (bl[v].length) { const m = nkInst(g, rM, bl[v]); m.castShadow = m.receiveShadow = true; } });
    if (!fire) { for (let k = 0, n = 0; k < 4000 && n < 500; k++) { const s = rand(-76, 76), x = rand(-76, 76); if (kind(s, x) !== 'g' || at(s, x) < -.3 || slope(s, x) > 1.2) continue; n++; const q = tw(s, x, at(s, x)); tuft.push([q.x, q.y, q.z, rand(.5, .9)]); }
      nkTufts(tuft, TX.nkGrass || (TX.nkGrass = nkGrassTex()), { color: c.snow ? 0xc8d4c0 : 0xb8d098 }); } }
  belDress(L, c, at, way, B, utLand);   // (the UT2004 maps' trees, rocks and set pieces: BEL_UT)
  bakeScenery(scene.children.slice(first));
}
// --- Beleriand dressed from Unreal Tournament 2004's maps (only on your own computer: levels/ut/bel_*.json, Prep-UTKitGltf.ps1): each place's trees and rocks from the
//     map that suits it, and some of that map's own set pieces at its landmark. trees and rocks: [kit, piece, scale]; deco: [kit, piece, s, x, up, facing, scale]
const BEL_KITS = ['bel_desertisle', 'bel_lostfaith', 'bel_magma', 'bel_goopgod', 'bel_calandras', 'bel_grassy', 'bel_antalus'];
const BUT_D = 'bel_desertisle', BUT_G = 'bel_goopgod', BUT_A = 'bel_antalus', BUT_C = 'bel_calandras';
const BEL_UT = {
  nargo: { trees: [[BUT_D, 'DaveTreeG', .28], [BUT_D, 'AntTreeb', .9], [BUT_D, 'AntTreeb', 1.1], [BUT_D, 'AntTwoTrees', 1]], rocks: [[BUT_D, 'cRockA', .3], [BUT_D, 'AntRockAHigh', .35], [BUT_D, 'elevRock', .8]],
    deco: [] },
  menegroth: { trees: [[BUT_G, 'AbTreesD', .19], [BUT_G, 'AbTreesE', .19], [BUT_G, 'AbTreeA', 1.2], [BUT_G, 'AbTreesF', .2]], rocks: [['bel_lostfaith', 'littlerock01', .45], ['bel_lostfaith', 'cliffwall03', .4]],
    deco: [['bel_lostfaith', 'cliffwall01', 64, -24, -4, 0, 1], ['bel_lostfaith', 'cliffwall04', 66, 20, -4, 0, 1], ['bel_lostfaith', 'cliffwall07merge', 70, 0, -6, 0, 1.1], ['bel_lostfaith', 'cliffwall05', 60, -44, -4, .5, 1], ['bel_lostfaith', 'cliffwall02', 60, 44, -4, -.5, 1]] },
  angband: { trees: [], rocks: [['bel_magma', 'VolcanoRock1', 2.2], ['bel_magma', 'VolcanoRock2', 2.2]],
    deco: [['bel_magma', 'Volcano', 120, 0, -6, 0, 1.3], 
      ['bel_magma', 'Spire1', 76, -46, -4, 0, .55], ['bel_magma', 'Spire1', 86, 34, -4, 1, .6], ['bel_magma', 'Spire1', 64, 60, -4, 2, .45]] },
  tolsirion: { trees: [[BUT_D, 'AntTreeb', .9], [BUT_D, 'AntTwoTrees', 1], [BUT_D, 'AntTree', 1]], rocks: [[BUT_G, 'Alb_rock1', .16], [BUT_G, 'Alb_rock5', .14]], fire: [BUT_G, 'WallFirePot2AR', 8, 6, 1.4],
    deco: [] },
  himring: { trees: [[BUT_A, 'AntTreeSmall', 1.4], [BUT_A, 'AntTreeb', .8]], rocks: [[BUT_A, 'snowlump02', .7], [BUT_A, 'Icewall16', .35], [BUT_A, 'AntRockALow', .25]], deco: [] },
  hithlum: { trees: [['bel_grassy', 'StaticMesh2', .55]], rocks: [[BUT_G, 'ARockBunchedA', .6]], deco: [] },
  vinyamar: { trees: [[BUT_D, 'AntTreeb', .9], [BUT_D, 'AntTreeSmallGroup', 1], [BUT_D, 'DaveTreesE', .2]], rocks: [[BUT_D, 'cRockA', .4], [BUT_D, 'AntRockAHigh', .45]],
    deco: [[BUT_D, 'cRockA', -52, -30, -4, 0, .35], [BUT_D, 'cRockA', -58, 24, -4, 1, .3]] },
  falas: { trees: [[BUT_D, 'AntTreeb', .9], [BUT_D, 'AntTreeb', 1.1], [BUT_D, 'AntTwoTrees', 1]], rocks: [[BUT_D, 'AntRockAHigh', .3], [BUT_D, 'elevRock', .8]], havens: true },
  sirion: { trees: [[BUT_D, 'AntTreeb', 1.1], [BUT_D, 'AntTreeSmallGroup', 1], [BUT_D, 'DaveTreeG', .22]], rocks: [[BUT_D, 'elevRock', .8], [BUT_D, 'cRockB', .9]], havens: true },
  balar: { trees: [[BUT_D, 'AntTreeb', .9], [BUT_D, 'AntTwoTrees', 1], [BUT_D, 'AntTreeSmall', 1.4]], rocks: [[BUT_D, 'AntRockALow', .3], [BUT_D, 'elevRock', .8]], havens: true },
  nogrod: { trees: [[BUT_A, 'AntTreeb', .9], [BUT_A, 'AntTreeb', 1.1]], rocks: [[BUT_A, 'AntRockAHigh', .5], [BUT_A, 'elevSpine', 1], [BUT_A, 'AntStoneC', .5]], wall: [BUT_A, ['cliffwall01', 'cliffwall02', 'cliffwall04', 'cliffwall05', 'cliffwall06'], .8], deco: [] },
  belegost: { trees: [[BUT_A, 'AntTreeSmall', 1.4], [BUT_A, 'AntTreeSmall', 1.4]], rocks: [[BUT_A, 'snowlump02', .8], [BUT_A, 'Icewall16', .4], [BUT_A, 'IceIsland01', .3]], wall: [BUT_A, ['Icewall10', 'Icewall11', 'Icewall12', 'Icewall14', 'Icewall15'], .8],
    deco: [[BUT_A, 'Icicle01', 33, -5, 13, 0, 2], [BUT_A, 'Icicle02', 33, 0, 14, 0, 2], [BUT_A, 'Icicle03', 33, 5, 13, 0, 2]] },
};
const BEL_LOOK = { tone: [1.3, .74], rough: .85, bump: 1.6, env: .1 };
// a kit's piece standing on the ground at s, x (its own foot at the ground), y up from there
function belPiece(kit, n, s, x, up, h, sc, at, look = BEL_LOOK, B) { const K = UTK[kit], p = K && K.pieces[n]; if (!p) return null; return utPut(K, n, s, x, at(s, x) + up - p.b[2] * sc, h, sc, look, B); }
function belTreeUT(c) { const D = BEL_UT[c.loc]; return D && D.trees.length && D.trees.some(([k, n]) => UTK[k] && UTK[k].pieces[n]) ? D.trees.filter(([k, n]) => UTK[k] && UTK[k].pieces[n]) : null; }
function belDress(L, c, at, way, B, landOnly) {   // (landOnly: on a map's own land, which has its own trees and rocks: only the set pieces)
  const D = BEL_UT[c.loc]; if (!D) return; const T_ = L.terrain, kind = (s, x) => T_.g[(BEL_C - Math.round(s)) * BEL_N + BEL_C - Math.round(x)];
  const ok = ([k, n]) => UTK[k] && UTK[k].pieces[n];
  // rocks, on the cliffs and steep ground, kept off the way through
  const rocks = landOnly ? [] : D.rocks.filter(ok); if (rocks.length) for (let k = 0, n = 0; k < 600 && n < 46; k++) { const s = rand(-76, 76), x = rand(-76, 76), g = kind(s, x); if (g === 'w' || way(s, x)) continue; const sl = Math.abs(at(s + 1, x) - at(s - 1, x)) + Math.abs(at(s, x + 1) - at(s, x - 1)); if (g !== 'c' && sl < 1.2 && Math.random() < .8) continue; const [kt, nm, sc] = rocks[n % rocks.length]; belPiece(kt, nm, s, x, -.8, rand(0, TAU), sc * rand(.8, 1.3), at, BEL_LOOK); n++; }
  // a mountain wall faced with the map's cliffs (Nogrod and Belegost)
  if (D.wall && ok([D.wall[0], D.wall[1][0]])) for (let x = -76, i = 0; x <= 76; x += 13, i++) { if (Math.abs(x) < 34) continue; belPiece(D.wall[0], D.wall[1][i % D.wall[1].length], 33 + rand(0, 3), x, -6, rand(-.2, .2), D.wall[2], at); }   /* (clear of the gate) */
  // a ring of pillars and of fire-pots round the landmark (Tol Sirion)
  if (D.ring && ok(D.ring)) for (let k = 0; k < D.ring[3]; k++) { const a = (k + .5) / D.ring[3] * TAU; belPiece(D.ring[0], D.ring[1], Math.cos(a) * D.ring[2], Math.sin(a) * D.ring[2], 0, a, D.ring[4], at, BEL_LOOK, B); }
  if (D.fire && ok(D.fire)) for (let k = 0; k < D.fire[3]; k++) { const a = k / D.fire[3] * TAU; belPiece(D.fire[0], D.fire[1], Math.cos(a) * D.fire[2], Math.sin(a) * D.fire[2], 0, a, D.fire[4], at); const g = glowSprite(0x6affc0, 4, .7); tw(Math.cos(a) * D.fire[2], Math.sin(a) * D.fire[2], at(Math.cos(a) * D.fire[2], Math.sin(a) * D.fire[2]) + 2.6, g.position); scene.add(g); }
  // the havens: arches along the quays, stacks of rock out in the sea
  if (D.havens && ok([BUT_D, 'smallestArch'])) { const sh = c.land === 'isle' ? -(c.big ? 70 : 48) : -34; for (let k = 0; k < 6; k++) { const s = sh - rand(18, 40), x = rand(-60, 60); if (Math.hypot(s - L.start[0], x - L.start[1]) < 42) continue; belPiece(BUT_D, k % 2 ? 'cRockA' : 'cRockB', s, x, -4, rand(0, TAU), k % 2 ? rand(.25, .4) : rand(.8, 1.2), at); } }
  for (const [k, n, s, x, up, h, sc] of D.deco || []) belPiece(k, n, s, x, up, h, sc, at, BEL_LOOK, /tower|Castle/i.test(n) ? B : null);
}
function updateBel(dt) {
  if (!LV || !LV.layout || !LV.layout.bel || state === 'map' || state === 'title') return; const c = LV.layout.bel, TH = THEMES[LV.theme]; NK.uT.value = T;   /* (the nature kit's trees and grass swaying) */
  if (TH.flow) { TH.flow.offset.x += dt * .01; TH.flow.offset.y += dt * .006; }
  if (LV.layout.gondolin) updateGondolin(dt, TH); if (LV.layout.angband) updateAngband(dt, TH); if (LV.layout.nargo) updateNargothrond(dt, TH); if (LV.layout.bk) belkUpdate(dt, TH);
  if (c.land === 'fire' && Math.random() < dt * 14) bfire(tw(P.s + rand(-30, 30), P.x + rand(-30, 30), landAt(P.s, P.x) + rand(0, 1)), rand(1, 2), 2);
  if (c.snow && Math.random() < dt * 40) fx.spawn(...tw(P.s + rand(-26, 26), P.x + rand(-26, 26), P.y + rand(7, 15)).toArray(), rand(-.4, .4), -1.3, rand(-.4, .4), rand(6, 9), .13, .1, [1, 1, 1], [.9, .95, 1], 0, 0);   // (snow falling)
  else if (c.land !== 'fire' && Math.random() < dt * 9) fx.spawn(...tw(P.s + rand(-18, 18), P.x + rand(-18, 18), landAt(P.s, P.x) + rand(.6, 4)).toArray(), rand(-.25, .25), rand(.05, .2), rand(-.25, .25), rand(3, 5), .11, .02, [1, .96, .6], [.8, 1, .7], 0, 0);   // (motes of light drifting in the air, as the Elves' lands have)
  for (const [s, x, y] of LV.layout.forges || []) if (Math.random() < dt * 2.5) smoke.spawn(...tw(s + rand(-.4, .4), x + rand(-.4, .4), y + .5).toArray(), rand(-.3, .3), rand(2, 3.5), rand(-.3, .3), rand(5, 8), 1.4, 5, [.22, .2, .2], [.4, .38, .36], -.1, .3);   // (the forges' smoke)
  for (const [s, x, y] of LV.layout.beacons || []) if (Math.random() < dt * 9) bfire(tw(s + rand(-.5, .5), x + rand(-.5, .5), y + .4), rand(.9, 1.6), rand(1.5, 2.6));   // (Himring's beacons burning)
  if (c.land === 'lake' && Math.random() < dt * 6) smoke.spawn(...tw(P.s + rand(-30, 30), P.x + rand(-30, 30), landAt(P.s, P.x) + rand(.2, 2)).toArray(), rand(-.2, .2), .05, rand(-.2, .2), rand(6, 10), 5, 12, [.8, .82, .84], [.9, .9, .92], 0, .15);   // (the mist of Hithlum)
}
BELV.forEach(c => { THEMES['bel_' + c.loc] = natTheme({ wallTex: TX.rock, floorTex: TX.grass, tint: [1, 1, 1], door: 0x8a6a4a, env: c.env, orc: MT_ORC, scenery(L) { belBuild(L, this); } }); });
BELV.forEach(c => { THEMES['belin_' + c.loc] = natTheme({ wallTex: TX.rock, floorTex: TX.marble, tint: [1, 1, 1], door: 0x8a6a4a, env: BELIN[c.loc].env, orc: MT_ORC, scenery(L) { belInBuild(L, this); } }); });
