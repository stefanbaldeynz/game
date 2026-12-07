'use strict';
// =====================================================================
//  ANCALAGON THE BLACK: the fight (phase B of the brief ancalagon-redo.md; the flying and the arena are 45-ancalagon.js). Only his weak points take
//  harm: his head always (twice while he gathers fire), his molten heart when his chest splits open (from his second bar, after each breath), each
//  wing's joint (a wing has its own small bar; broken, it stops his gust and staggers him). Lock on with G (it steps through what's open); attack
//  near one for the air combo, three cuts and a finisher closing in on it; magic flies at it (Thunder and light strong, fire weak). Three bars:
//  on the peak; enraged (his chest opens after breaths, storms, the gulf, bats); then he tears free and flies loops round the arena before coming
//  back to the peak. Every attack is warned first. The reaction commands: SILMARIL, RETURN, MORNING STAR, and THE FALL to finish him.
// =====================================================================
// the numbers to tune: his HP; harm multipliers on each weak point; WING_HP each wing's bar, WING_DOWN seconds it stays broken, STAGGER seconds he
// reels when one breaks; HEART_OPEN seconds his chest stays open after a breath; COMBO the four blows of the air combo, REACH how near you must be;
// SHIP_REACH how near Vingilot must be for her reaction commands; MAGIC by spell; DMG what each attack does to you; GAP seconds between his attacks in
// each phase; REACT what each reaction command does to him;
// CHASE_T how long his flight lasts; BATS how many come; SHIP Eärendil's bolt
const ANCB = { HP: 6000, HEAD: 1, GATHER: 2, HEART: 2.5, WING: 1, WING_HP: 220, WING_DOWN: 20, STAGGER: 4, HEART_OPEN: 6, COMBO: [6, 6, 7, 15], REACH: 9, SHIP_REACH: 95,
  MAGIC: { thunder: 64, light: 64, holy: 64, fire: 18 }, MAGIC_ELSE: 36, DMG: { breath: 9, rock: 12, gust: 14, claw: 20, tail: 16, storm: 14, bite: 30, bat: 6, chase: 10 },
  GAP: [2.6, 1.8, 1.3], REACT: { silmaril: 110, ret: 120, morning: 100, fall: 9999 }, CHASE_T: 20, BATS: 7, SHIP: 10 };
Object.assign(KH_REACT, { silmaril: 'SILMARIL', ret: 'RETURN', morning: 'MORNING STAR', thefall: 'THE FALL' });
const ANC_FORCE = new URLSearchParams(location.search).get('ancatk');   // (testing: &ancatk=breath makes every attack that one)
const AFT = { tgt: 'head', combo: 0, comboT: 0, pend: null, rocks: [], bats: [], pull: null, cine: null, label: null };
function ancFightReset() { Object.assign(AFT, { tgt: 'head', combo: 0, comboT: 0, pend: null, pull: null, cine: null }); for (const r of AFT.rocks) r.dead = true; AFT.rocks = []; for (const b of AFT.bats) { b.dead = true; scene.remove(b.g); } AFT.bats = []; }
// --- his weak points, where they are now: [id, name, world position, open, harm multiplier]
function ancPoints(b) {
  const m = b.m; m.root.updateMatrixWorld(true); const out = [], gather = !!b.charging;
  out.push({ id: 'head', name: 'HEAD', p: m.head.localToWorld(new V3(0, 0, .5)), open: true, k: gather ? ANCB.GATHER : ANCB.HEAD });
  out.push({ id: 'heart', name: 'HEART', p: m.body.localToWorld(new V3(0, 2.3, 2.5)), open: b.heartT > 0, k: ANCB.HEART });
  m.wings.forEach((w, i) => { const sx = i ? 1 : -1, W = b.wings[i]; out.push({ id: i ? 'wingR' : 'wingL', name: i ? 'RIGHT WING' : 'LEFT WING', p: w.localToWorld(new V3(sx * 3.2, .3, -.6)), open: W.hp > 0, k: ANCB.WING, wing: W }); });
  if (b.state === 'chase') out.push({ id: 'back', name: 'HIS BACK', p: m.body.localToWorld(new V3(0, 3.4, -.6)), open: true, k: 1 });
  return out;
}
const ancMe = () => tw(P.s, P.x, P.y + 1.2);
const ancShipNear = () => { const sh = THEMES.wrath.ship; return !!sh && sh.root.visible && sh.root.position.distanceTo(ancMe()) < ANCB.SHIP_REACH; };   // (Vingilot within reach: her reaction commands)
const ancLockPt = b => { const pts = ancPoints(b), t = pts.find(q => q.id === AFT.tgt && q.open) || pts[0]; return t; };
function ancCycleLock(b) { const pts = ancPoints(b).filter(q => q.open), ids = pts.map(q => q.id), i = ids.indexOf(AFT.tgt); if (!AFL.lock) { AFL.lock = true; AFT.tgt = ids[0]; } else if (i >= ids.length - 1) { AFL.lock = false; } else AFT.tgt = ids[i + 1]; S.click(); }
// --- harm to him: only at an open weak point; a wing has its own bar; the phases as his bars go; at none, his last breath
function ancHarm(b, pt, dmg, quiet) {
  if (!b || b.dead || b.state === 'fall' || b.state === 'intro' || b.state === 'last') return;
  if (!pt.open) { S.clash(); vfxImpact(pt.p.clone(), false, 0x9a9a9a); if (!quiet) banner('NO HARM THERE!', .6, true); return; }
  const d = dmg * pt.k; b.hp -= d; b.flash = .1; vfxImpact(pt.p.clone(), dmg > 30, pt.id === 'heart' ? 0xffb040 : 0xffffff);
  if (pt.wing) { const W = pt.wing; W.hp -= dmg; if (Math.random() < .3) khOrb({ s: P.s, x: P.x, y: P.y }, 'hp');
    if (W.hp <= 0) { W.hp = 0; W.down = ANCB.WING_DOWN; b.stagT = ANCB.STAGGER; b.heartT = Math.max(b.heartT, ANCB.STAGGER); b.a = null; b.state = 'stag'; b.t = 0; S.roar(); cam.shake = 1.2; banner('HIS WING IS BROKEN! STRIKE!', 2, true); for (let q = 0; q < 3; q++) khOrb({ s: P.s, x: P.x, y: P.y }, 'hp'); } }
  const ph = b.hp > b.max * 2 / 3 ? 1 : b.hp > b.max / 3 ? 2 : 3;
  if (ph > b.phase) { b.phase = ph; b.a = null; if (ph === 3) { b.state = 'chase'; b.t = 0; b.chaseA = Math.atan2(b.x - 0, b.s - 0); S.roar(); cam.shake = 1.5; banner('HE TEARS FREE OF THE MOUNTAIN!', 2.4, true); }
    else { b.state = 'roar'; b.t = 0; S.roar(); cam.shake = 1; banner('HE BURNS WITH RAGE!', 2, true); } }
  if (b.hp <= 0) { b.hp = 1; b.state = 'last'; b.t = 0; b.a = null; S.roar(); banner('HE DRAWS HIS LAST BREATH!', 2.4, true); }
}
// --- your blows: the air combo, closing in on the weak point you're locked on (or the nearest open one), four blows, the last a finisher; the
//     bats are struck first when they're nearer
function ancAttack() {
  const b = WR.boss; if (!b || state !== 'play' || AFT.cine) return; if (AFT.atkT > 0) { AFT.buf = true; return; }
  if (AFT.comboT <= 0) AFT.combo = 0; const n = AFT.combo, fin = n >= 3, me = ancMe();
  const bat = AFT.bats.filter(q => !q.dead).sort((p, q) => p.g.position.distanceTo(me) - q.g.position.distanceTo(me))[0];
  const pts = ancPoints(b), lockP = AFL.lock ? pts.find(q => q.id === AFT.tgt) : null, near = pts.sort((p, q) => p.p.distanceTo(me) - q.p.distanceTo(me)), tgt = lockP && lockP.p.distanceTo(me) < ANCB.REACH * 2.2 ? lockP : near.find(q => q.open && q.p.distanceTo(me) < ANCB.REACH * 2.2) || near[0];
  AFT.atkT = fin ? .5 : .3; AFT.combo = fin ? 0 : n + 1; AFT.comboT = 1; khFlash('A');
  skinClip(hob, khc(KH_SORA.air[Math.min(n, 4)], KH_CLIPS[Math.min(n, 4)]), AFT.atkT * 1.15); S.saberSwing();
  if (bat && bat.g.position.distanceTo(me) < 6 && (!tgt || bat.g.position.distanceTo(me) < tgt.p.distanceTo(me))) { bat.hp -= fin ? 3 : 1; vfxImpact(bat.g.position.clone(), fin, 0xffffff); S.hit(); if (bat.hp <= 0) ancBatDie(bat); return; }
  if (!tgt) return; const d = tgt.p.distanceTo(me);
  if (d > ANCB.REACH * 2.2) return;   // (nothing near enough: a swing at the air)
  AFT.pend = { id: tgt.id, dmg: ANCB.COMBO[Math.min(n, 3)], t: .45 };
  if (d > 3.2) { const q = toTrack(tgt.p), dd = Math.hypot(q.s - P.s, q.x - P.x, q.y - AFL.y) || 1, sp = Math.min(42, (d - 2.6) / .16);
    AFL.dashV = new V3((q.s - P.s) / dd * sp, (q.y - 1.2 - AFL.y) / dd * sp, (q.x - P.x) / dd * sp); AFL.dashT = .16; }   /* (closing in on it) */
}
function ancFightStep(dt) {   // (from ancFly, each frame: the combo's timing and the blow landing when you've closed in)
  const b = WR.boss; AFT.atkT = (AFT.atkT || 0) - dt; AFT.comboT -= dt; if (AFT.atkT <= 0 && AFT.buf) { AFT.buf = false; ancAttack(); }
  if (AFT.pend && b) { AFT.pend.t -= dt; const pt = ancPoints(b).find(q => q.id === AFT.pend.id); if (pt && pt.p.distanceTo(ancMe()) < ANCB.REACH) { ancHarm(b, pt, AFT.pend.dmg); S.hit(); KH.hitstop = .05; AFT.pend = null; } else if (AFT.pend.t <= 0) AFT.pend = null; }
}
// --- magic: a bolt to the weak point you're locked on (or his head); Thunder and light strong, fire weak
function ancCast(id) {
  const b = WR.boss, p = POWER[id]; if (!b || !p || KH.magicCD > 0) return false; const cost = khCost(p); if (KH.mp < cost && !cheats.ammo) { S.click(); return false; }
  if (!cheats.ammo) KH.mp -= cost; KH.magicCD = .6; KH.spell = id; khFlash('M'); P.fireAnim = .5;
  const dmg = ANCB.MAGIC[id] ?? (/thund|light|holy|star/i.test(id) ? 64 : /fir/i.test(id) ? 18 : ANCB.MAGIC_ELSE), tid = (AFL.lock && AFT.tgt) || 'head', from = ancMe(), col = /fir/i.test(id) ? 0xff8030 : /thund/i.test(id) ? 0xfff080 : 0xbfe0ff;
  const g = glowSprite(col, 3.2, 1); g.position.copy(from); g.material.map = vfxTex('star'); S.zap();
  khFx(g, (f, dt) => { const pt = ancPoints(b).find(q => q.id === tid) || ancPoints(b)[0], d = pt.p.clone().sub(g.position), L = d.length(); g.position.addScaledVector(d.normalize(), Math.min(L, 120 * dt)); vfx({ tex: 'flare', p: g.position, life: .25, s0: 2.2, s1: .2, c0: 0xffffff, c1: col });
    if (L < 3) { ancHarm(b, pt, dmg, true); return false; } return f.t < 3; });
  return true;
}
// --- his attacks: each warned, then done. b.a holds the one under way
function ancStart(b) {
  const ph = b.phase, dh = Math.hypot(P.s - b.s, P.x - b.x), front = Math.abs(angDiff(b.h, Math.atan2(P.x - b.x, P.s - b.s))) < .9, low = P.y < ANC.Y + 55, wingsUp = b.wings.every(W => W.hp > 0);
  const opts = ['breath', 'breath', 'lava'].concat(wingsUp ? ['gust'] : []).concat(dh < 60 && front ? ['claw', 'claw'] : []).concat(low ? ['tail', 'tail'] : []).concat(ph >= 2 ? ['storm', 'storm', 'gulf'].concat(AFT.bats.filter(q => !q.dead).length < 3 ? ['bats'] : []) : []);
  const k = ANC_FORCE || opts[Math.random() * opts.length | 0]; b.a = { k, t: 0, hit: false }; b.state = 'atk'; b.t = 0;
  if (k === 'breath') { b.a.dir = ancMe().sub(drMouth(b)).normalize(); banner('HE DRAWS BREATH! FLY CLEAR, OR STRIKE HIS HEAD!', 1.5, true); }
  if (k === 'lava') banner('THE MOUNTAIN RUMBLES! LAVA!', 1.4, true);
  if (k === 'gust') banner('HIS WINGS! GO OVER OR UNDER!', 1.4, true);
  if (k === 'claw') { b.a.yy = P.y; b.a.dir = Math.atan2(P.x - b.x, P.s - b.s); banner('HIS CLAW! CLIMB, DIVE OR DASH!', 1.2, true); }
  if (k === 'tail') banner('HIS TAIL! FLY HIGH!', 1.2, true);
  if (k === 'storm') { b.a.cols = [[P.s, P.x]]; for (let q = 0; q < 3 + ph; q++) b.a.cols.push([P.s + rand(-16, 16), P.x + rand(-16, 16)]); banner('HE CALLS THE STORM! OUT OF THE LIGHT!', 1.2, true);
    for (const [s, x] of b.a.cols) { const H = ANC.Y1 - ANC.Y0, col = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, H, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xdff0ff, transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); col.position.copy(tw(s, x, (ANC.Y0 + ANC.Y1) / 2)); khFx(col, f => { col.material.opacity = f.t < 1 ? .12 + .12 * Math.sin(f.t * 24) : Math.max(0, .9 - (f.t - 1) * 3); return f.t < 1.35; }); } }   /* (white columns where the lightning will fall) */
  if (k === 'gulf') banner('THE GULF! FLY AWAY FROM HIS JAWS!', 1.6, true);
  if (k === 'bats') banner('A SHRIEK: HIS BATS!', 1.4, true);
}
const ancHurt = (dmg, b) => { if (KH.invT > 0 || AFT.cine) return false; khHurt(dmg, { s: b.s, x: b.x }, { unblock: true, kb: 0 }); return true; };
function ancFight(b, dt) {
  const m = b.m, me = ancMe(), mouth = drMouth(b); b.heartT = (b.heartT || 0) - dt; b.react = null;
  for (const W of b.wings) if (W.down > 0) { W.down -= dt; if (W.down <= 0) { W.hp = ANCB.WING_HP; banner('HIS WING HEALS!', 1, true); } }
  let open = false, fly = false;
  switch (b.state) {
    case 'intro': { const k = Math.min(1, b.t / 3); b.y = ANC.Y - 50 * (1 - k * k * (3 - 2 * k)); if (b.t > .4 && !b.said) { b.said = 1; S.roar(); cam.shake = 1.2; banner('ANCALAGON THE BLACK!', 3, true); } if (b.t > 3.5) { b.state = 'idle'; b.t = 0; b.cd = 2; } break; }
    case 'idle': b.cd -= dt; b.h += angDiff(b.h, Math.atan2(P.x - b.x, P.s - b.s)) * Math.min(1, dt * .8); b.y = damp(b.y, ANC.Y + Math.sin(T * .5) * 1.2, 1, dt); if (b.cd <= 0 && state === 'play' && !AFT.cine) ancStart(b); break;
    case 'roar': open = true; if (b.t > 2.4) { b.state = 'idle'; b.t = 0; b.cd = 1; } break;
    case 'stag': open = true; b.pitch = ANC.PITCH + .25 * Math.sin(b.t * 6) * Math.max(0, 1 - b.t / 4); if (b.t > (b.stagT || ANCB.STAGGER)) { b.state = 'idle'; b.t = 0; b.cd = 1.2; } break;
    case 'stun': open = true; b.charging = false; if (b.t > (b.stunT || 3)) { b.state = 'idle'; b.t = 0; b.cd = 1.5; } if (Math.random() < .5) vfx({ tex: 'star', p: mouth.clone().add(vRand(6)), life: .5, s0: 2, s1: .2, c0: 0xffffff, c1: 0x9ac8ff }); break;
    case 'atk': {
      const A = b.a; A.t += dt;
      if (A.k === 'breath') {   // gathering fire (his head takes double: strike it; or SILMARIL with Vingilot), then a stream sweeping after you
        if (A.t < 1.6) { b.charging = true; open = A.t > .8; b.h += angDiff(b.h, Math.atan2(P.x - b.x, P.s - b.s)) * Math.min(1, dt * 2); if (Math.random() < .8) vfx({ tex: 'flare', p: mouth, v: vRand(3), life: .3, s0: 6, s1: 1, c0: 0xffffff, c1: 0xff6020 }); AFL.call = .4; if (ancShipNear()) b.react = 'silmaril'; }
        else if (A.t < 4) { b.charging = false; open = true; const want = me.clone().sub(mouth).normalize(); A.dir.lerp(want, Math.min(1, dt * .9)).normalize();
          for (let q = 0; q < 6; q++) vfx({ tex: 'flare', p: mouth, v: A.dir.clone().multiplyScalar(rand(110, 150)).add(vRand(8)), life: rand(.8, 1.1), s0: 12, s1: 46, c0: 0xfff0c0, c1: 0xa01000, a: .85 });
          const to = me.clone().sub(mouth), L = to.length(); if (L < 160 && to.normalize().dot(A.dir) > Math.cos(.13 + 8 / Math.max(20, L)) && (A.tick = (A.tick || 0) - dt) <= 0) { A.tick = .3; ancHurt(ANCB.DMG.breath, b); }
          cam.shake = Math.max(cam.shake, .2); }
        else { b.charging = false; if (b.phase >= 2) { b.heartT = ANCB.HEART_OPEN; banner('HIS HEART BURNS OPEN! STRIKE IT!', 1.6, true); } b.a = null; b.state = 'idle'; b.cd = ANCB.GAP[b.phase - 1]; }
      } else if (A.k === 'lava') {   // the peaks glow and rumble, then burning rocks arc through the sky at you, red marks along where they'll pass; RETURN one into his face
        if (A.t < 1.2) { cam.shake = Math.max(cam.shake, .25); if (Math.random() < .6) bfire(tw(rand(-20, 20), rand(-20, 20), ANC.PEAK[0] + rand(-4, 4)), 2, 4); }
        else { const n = 5 + b.phase * 2; while ((A.n || 0) < n && A.t > 1.2 + (A.n || 0) * .3) { A.n = (A.n || 0) + 1; ancRock(b); } if (A.t > 1.4 + n * .3) { b.a = null; b.state = 'idle'; b.cd = ANCB.GAP[b.phase - 1]; } }
      } else if (A.k === 'gust') {   // both wings lift high, then a ring of storm rolls out at his height: over it or under it
        m.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (-.45 - Math.min(1, A.t / .9) * .5); });
        if (A.t > .9 && !A.hit) { A.hit = true; S.roar(); cam.shake = .8; const yy = ancPoints(b)[1].p.y, ring = new THREE.Mesh(new THREE.RingGeometry(.96, 1, 96), new THREE.MeshBasicMaterial({ color: 0xffc080, transparent: true, opacity: .9, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
          ring.rotation.x = -Math.PI / 2; ring.position.copy(tw(b.s, b.x, 0)); ring.position.y = yy; let got = false;
          khFx(ring, f => { const r = 25 + f.t * 70; ring.scale.set(r, r, 1); ring.material.opacity = .9 * (1 - r / 200); const dh = Math.hypot(P.s - b.s, P.x - b.x);
            if (!got && Math.abs(r - dh) < 9 && Math.abs(me.y - yy) < 12) { got = true; if (ancHurt(ANCB.DMG.gust, b)) AFL.v.add(new V3((P.s - b.s) / dh * 30, 4, (P.x - b.x) / dh * 30)); } return r < 200; }); }
        if (A.t > 2) { b.a = null; b.state = 'idle'; b.cd = ANCB.GAP[b.phase - 1]; }
      } else if (A.k === 'claw') {   // a red arc through the sky where his claw will pass, then the blow
        const arc = u => tw(b.s + Math.cos(A.dir + u) * 40, b.x + Math.sin(A.dir + u) * 40, A.yy);
        if (A.t < 1.2) { b.h += angDiff(b.h, A.dir) * Math.min(1, dt * 2); if (Math.random() < .9) vfx({ tex: 'flare', p: arc(rand(-.6, .6)).add(vRand(3)), life: .35, s0: 8, s1: 2, c0: 0xff4020, c1: 0x800000, a: .7 }); }
        else if (A.t < 1.7) { open = true; const u = -.6 + 1.2 * (A.t - 1.2) / .5; for (let q = 0; q < 4; q++) vfx({ tex: 'streak', p: arc(u).add(vRand(8)), life: .3, s0: 16, s1: 4, c0: 0xffe0c0, c1: 0x602010, a: .8 });
          const pa = Math.atan2(P.x - b.x, P.s - b.s), dh = Math.hypot(P.s - b.s, P.x - b.x); if (!A.hit && Math.abs(angDiff(pa, A.dir + u)) < .2 && dh < 62 && Math.abs(P.y - A.yy) < 16) { A.hit = true; if (ancHurt(ANCB.DMG.claw, b)) cam.shake = 1.2; } }
        else { b.a = null; b.state = 'idle'; b.cd = ANCB.GAP[b.phase - 1]; }
      } else if (A.k === 'tail') {   // the tail rises from under the peak, then a sweep under him for anyone low
        const yy = ANC.Y + 30; if (A.t < 1.1) { if (Math.random() < .9) { const a = rand(0, TAU), r = rand(20, 75); vfx({ tex: 'flare', p: tw(Math.cos(a) * r, Math.sin(a) * r, yy + rand(-6, 6)), life: .4, s0: 7, s1: 2, c0: 0xff4020, c1: 0x800000, a: .6 }); } }
        else if (A.t < 1.6) { const a = (A.t - 1.1) * 12; for (let q = 0; q < 5; q++) { const r = rand(20, 80); vfx({ tex: 'streak', p: tw(Math.cos(a) * r, Math.sin(a) * r, yy), life: .3, s0: 14, s1: 3, c0: 0xffd0a0, c1: 0x401008, a: .8 }); }
          if (!A.hit && P.y < ANC.Y + 46 && Math.hypot(P.s, P.x) < 82) { A.hit = true; ancHurt(ANCB.DMG.tail, b); } }
        else { b.a = null; b.state = 'idle'; b.cd = ANCB.GAP[b.phase - 1]; }
      } else if (A.k === 'storm') {   // white columns mark the air, then lightning strikes down them
        if (A.t < 1) { for (const [s, x] of A.cols) if (Math.random() < .6) vfx({ tex: 'flare', p: tw(s, x, rand(ANC.Y0, ANC.Y1)), life: .3, s0: 4, s1: 1, c0: 0xffffff, c1: 0x9ac8ff, a: .5 }); }
        else if (!A.hit) { A.hit = true; flashV = Math.max(flashV, .7); S.zap(); for (const [s, x] of A.cols) { for (let y = ANC.Y0; y < ANC.Y1; y += 8) vfx({ tex: 'streak', p: tw(s + rand(-1, 1), x + rand(-1, 1), y), life: .35, s0: 10, s1: 3, c0: 0xffffff, c1: 0x8ac8ff });
            if (Math.hypot(P.s - s, P.x - x) < 5.5) ancHurt(ANCB.DMG.storm, b); } }
        else if (A.t > 1.6) { b.a = null; b.state = 'idle'; b.cd = ANCB.GAP[b.phase - 1]; }
      } else if (A.k === 'gulf') {   // his jaws wide, the air streaming in: it drags you towards them for 4 s, then the bite; MORNING STAR if it's caught you
        open = true; b.charging = false; const to = mouth.clone().sub(me), L = to.length();
        if (A.t < 4) { AFT.pull = to.normalize().multiplyScalar(9 * Math.min(1, A.t / .6)); for (let q = 0; q < 3; q++) { const p = me.clone().lerp(mouth, Math.random()).add(vRand(5)); vfx({ tex: 'streak', p, v: mouth.clone().sub(p).normalize().multiplyScalar(30), life: .4, s0: 4, s1: 1, c0: 0xd0c0b0, c1: 0x402010, a: .5 }); } AFL.call = .4; if (L < 36 && ancShipNear()) b.react = 'morning'; }
        else { AFT.pull = null; if (!A.hit) { A.hit = true; S.smash(); cam.shake = 1; if (L < 16) ancHurt(ANCB.DMG.bite, b); } if (A.t > 4.6) { b.a = null; b.state = 'idle'; b.cd = ANCB.GAP[b.phase - 1]; } }
      } else if (A.k === 'bats') {   // a shriek, and a swarm out of the clouds
        if (!A.hit) { A.hit = true; S.roar(); for (let q = 0; q < ANCB.BATS; q++) ancBat(); } if (A.t > 1.5) { b.a = null; b.state = 'idle'; b.cd = ANCB.GAP[b.phase - 1]; }
      }
      break;
    }
    case 'chase': {   // he tears free and flies great loops round the arena, breathing fire ahead and lashing his tail; then back to the peak
      fly = true; b.pitch = damp(b.pitch, 0, 2, dt); const k = Math.min(1, b.t / 2.5), ret = b.t > ANCB.CHASE_T;
      if (!ret) { b.chaseA += dt * .28 * k; const R = 88, y = 120 + 25 * Math.sin(b.chaseA * 2); b.s = damp(b.s, Math.cos(b.chaseA) * R, 2, dt); b.x = damp(b.x, Math.sin(b.chaseA) * R, 2, dt); b.y = damp(b.y, y - 60, 1.5, dt); b.h = b.chaseA + Math.PI / 2;
        if ((b.fireT = (b.fireT || 2) - dt) <= 0) { b.fireT = 3; banner('FIRE AHEAD OF HIM!', .8, true); } if (b.fireT < .9) { open = true; const dir = tw(b.s + Math.cos(b.h), b.x + Math.sin(b.h), 0).sub(tw(b.s, b.x, 0)).normalize(); for (let q = 0; q < 4; q++) vfx({ tex: 'flare', p: mouth, v: dir.clone().multiplyScalar(rand(80, 110)).add(vRand(6)), life: .8, s0: 10, s1: 30, c0: 0xfff0c0, c1: 0xa01000, a: .8 });
          const to = me.clone().sub(mouth), L = to.length(); if (L < 70 && to.normalize().dot(dir) > .9 && (b.ct = (b.ct || 0) - dt) <= 0) { b.ct = .4; ancHurt(ANCB.DMG.chase, b); } }
        if (b.t > 3 && !b.saidC) { b.saidC = 1; banner('CHASE HIM! STRIKE HIS BACK AND HEAD!', 2, true); } }
      else { const u = Math.min(1, (b.t - ANCB.CHASE_T) / 3); b.s = lerp(b.s, 0, u * .2); b.x = lerp(b.x, 0, u * .2); b.y = lerp(b.y, ANC.Y, u * .2); b.h += angDiff(b.h, Math.atan2(P.x - b.x, P.s - b.s)) * dt; b.pitch = lerp(b.pitch, ANC.PITCH, u); fly = u < .9;
        if (u >= 1) { b.s = b.x = 0; b.y = ANC.Y; b.state = 'idle'; b.t = 0; b.cd = 1.5; S.roar(); cam.shake = 1.2; banner('HE CRASHES BACK ONTO THE PEAK!', 1.6, true); } }
      break;
    }
    case 'last': {   // his last breath gathering: THE FALL
      b.charging = true; open = true; b.h += angDiff(b.h, Math.atan2(P.x - b.x, P.s - b.s)) * Math.min(1, dt * 2); if (Math.random() < .9) vfx({ tex: 'flare', p: mouth, v: vRand(4), life: .4, s0: 9, s1: 1, c0: 0xffffff, c1: 0xff6020 });
      if (!AFT.cine) b.react = 'thefall'; if (b.t > 8 && !AFT.cine) { b.t = 0; ancHurt(ANCB.DMG.breath * 2, b); flashV = .5; banner('AGAIN HE GATHERS FIRE! THE FALL!', 1.6, true); } break;
    }
    case 'fall': {   // down onto Thangorodrim, the towers breaking under him
      b.charging = false; b.y -= dt * (4 + b.t * 7); b.h += dt * .15; m.body.rotation.z = Math.min(1.3, b.t * .32); if (Math.random() < .8) vfxFireBurst(tw(b.s + rand(-30, 30), b.x + rand(-30, 30), b.y + rand(0, 40)), 1);
      if (b.y < ANC.Y - 40 && !b.crashed) { b.crashed = true; cam.shake = 2.4; flashV = .9; S.smash(); S.roar(); for (let q = 0; q < 10; q++) vfxFireBurst(tw(rand(-50, 50), rand(-50, 50), rand(20, 90)), 3.4); }
      if (b.t > 5 && !WR.won) { WR.won = true; b.dead = true; b.gone = true; m.root.visible = false; roamWin('ANCALAGON IS FALLEN!'); }
      break;
    }
  }
  if (b.state !== 'chase' && b.state !== 'fall' && b.state !== 'stag') b.pitch = damp(b.pitch, ANC.PITCH, 2, dt);
  if (!(b.state === 'atk' && b.a && b.a.k === 'gust')) m.wings.forEach((w, i) => { const W = b.wings[i]; w.rotation.z = fly ? (i ? -1 : 1) * Math.sin(T * 4) * .6 : (i ? -1 : 1) * (W.down > 0 ? -.45 : -.45 + Math.sin(T * .7) * .08); });   /* (raised high and spread, as in the painting; a broken one hangs) */
  if (!(b.state === 'atk' && b.a && b.a.k === 'gulf')) AFT.pull = null;
  m.jaw.rotation.x = damp(m.jaw.rotation.x, open || b.charging ? .75 : .05, 10, dt); m.mouth.material.opacity = open || b.charging ? 1 : .2;
  return fly;
}
// --- the lava rocks: burning, flung from the peaks along an arc at you, a red mark on their way; RETURN strikes one back into his face
function ancRock(b) {
  const pk = [[0, 0, ANC.PEAK[0]], ...ANC.SIDE.map(([s, x, , h]) => [s, x, h])][Math.random() * 3 | 0], from = tw(pk[0], pk[1], pk[2] + 2), TT = 2.4;
  const lead = tw(P.s + AFL.v.x * TT * .6, P.x + AFL.v.z * TT * .6, P.y + 1 + AFL.v.y * TT * .4), g0 = -18;
  const v = lead.clone().sub(from).divideScalar(TT); v.y -= g0 * TT / 2;
  for (let q = 1; q < 10; q++) { const t = q / 10 * TT, p = from.clone().addScaledVector(v, t); p.y += g0 * t * t / 2; vfx({ tex: 'flare', p, life: 1.4, s0: 2.6, s1: .6, c0: 0xff3010, c1: 0x600000, a: .55 }); }
  const g = glowSprite(0xff6a20, 5, 1); g.position.copy(from); const core = part(GEO.sph, lam(0x2a1a14, { emissive: 0x501008 }), scene, from.x, from.y, from.z, 1.2, 1.2, 1.2); core.userData.keep = true;
  const R = { g, core, v, dead: false, back: false, b }; AFT.rocks.push(R); S.whoosh();
  khFx(g, (f, dt) => {
    if (R.dead) { scene.remove(core); vfxFireBurst(g.position.clone(), 1.2); return false; }
    if (R.back) { const pt = ancPoints(b)[0], d = pt.p.clone().sub(g.position), L = d.length(); g.position.addScaledVector(d.normalize(), Math.min(L, 120 * dt)); if (L < 4) { ancHarm(b, { ...pt, open: true, k: 1 }, ANCB.REACT.ret); banner('RETURNED TO SENDER!', 1, true); R.dead = true; } }
    else { R.v.y += g0 * dt; g.position.addScaledVector(R.v, dt); if (g.position.distanceTo(ancMe()) < 3.4) { if (ancHurt(ANCB.DMG.rock, b)) { R.dead = true; } } if (g.position.y < tw(0, 0, 0).y) R.dead = true; }
    core.position.copy(g.position); vfxFireTrail(g.position); if (!R.back && g.position.distanceTo(ancMe()) < 10 && !R.dead) b.reactRock = R;
    return f.t < 6 || R.back;
  });
}
// --- the bats: a swarm out of the clouds, flying at you; two blows each (a finisher kills); the eagles take some
function ancBat() {
  const g = new THREE.Group(), M = lam(0x1a1418, { emissive: 0x100404 }); for (const sx of [-1, 1]) { const w = part(GEO_BOX, M, g, sx * 1.1, 0, 0, 2, .08, .9); w.userData.sx = sx; } part(GEO.sph, M, g, 0, 0, 0, .45, .4, .8); for (const sx of [-1, 1]) part(GEO.sph, bas(0xff4020), g, sx * .18, .12, .6, .08, .08, .08);
  g.userData.keep = true; const a = rand(0, TAU); g.position.copy(tw(Math.cos(a) * 110, Math.sin(a) * 110, ANC.Y1 + rand(-10, 10))); scene.add(g);
  AFT.bats.push({ g, hp: 2, dead: false, cd: rand(.5, 1.5), ph: rand(0, TAU), v: new V3() });
}
function ancBatDie(bt) { bt.dead = true; vfxImpact(bt.g.position.clone(), true, 0x9a6a8a); scene.remove(bt.g); if (Math.random() < .4) khOrb({ s: P.s, x: P.x, y: P.y }, Math.random() < .5 ? 'hp' : 'mp'); }
function ancBats(dt) {
  const me = ancMe(); for (const bt of AFT.bats) { if (bt.dead) continue; const g = bt.g, to = me.clone().add(new V3(Math.sin(T * 2 + bt.ph) * 3, Math.cos(T * 1.7 + bt.ph) * 2, Math.cos(T * 2 + bt.ph) * 3)).sub(g.position), L = to.length();
    bt.v.lerp(to.normalize().multiplyScalar(11), Math.min(1, dt * 2)); g.position.addScaledVector(bt.v, dt); g.lookAt(g.position.clone().add(bt.v)); g.children.forEach(c => { if (c.userData.sx) c.rotation.z = c.userData.sx * Math.sin(T * 18 + bt.ph) * .7; });
    bt.cd -= dt; if (L < 2.4 && bt.cd <= 0) { bt.cd = 1.5; ancHurt(ANCB.DMG.bat, WR.boss || { s: 0, x: 0 }); } }
  if ((AFT.eagleT = (AFT.eagleT || 3) - dt) <= 0) { AFT.eagleT = rand(3, 5); const bt = AFT.bats.find(q => !q.dead); if (bt) { for (let q = 0; q < 8; q++) vfx({ tex: 'streak', p: bt.g.position.clone().add(vRand(3)), life: .4, s0: 3, s1: .5, c0: 0xffe0a0, c1: 0x6a4422 }); banner('AN EAGLE TAKES ONE!', .8, true); ancBatDie(bt); } }
  AFT.bats = AFT.bats.filter(q => !q.dead);
}
// --- the reaction commands
function ancReact(cmd) {
  const b = WR.boss; if (!b) return; KH.invT = Math.max(KH.invT, 1.2);
  if (cmd === 'silmaril') { b.a = null; b.charging = false; b.state = 'stun'; b.t = 0; b.stunT = 4; b.heartT = Math.max(b.heartT, 4); AFL.sweep = 1.6; flashV = .9; S.zap(); ancHarm(b, { ...ancPoints(b)[0], open: true, k: 1 }, ANCB.REACT.silmaril); banner('THE SILMARIL BLAZES! HE IS BLINDED!', 2, true); }
  if (cmd === 'ret') { const R = b.reactRock; if (R && !R.dead) { R.back = true; S.smash(); skinClip(hob, khc(KH_SORA.air[3], 'attack_e'), .5); banner('RETURN!', .8, true); } b.reactRock = null; }
  if (cmd === 'morning') { AFT.pull = null; b.a = null; b.state = 'stun'; b.t = 0; b.stunT = 3; b.heartT = 5; AFL.sweep = 1.4; const away = ancMe().sub(drMouth(b)).normalize().multiplyScalar(40); AFL.v.set(0, 0, 0); const q = toTrack(ancMe().add(away)); AFL.dashV = new V3((q.s - P.s) / .4, (q.y - AFL.y) / .4, (q.x - P.x) / .4); AFL.dashT = .4; flashV = .8; S.zap(); ancHarm(b, { ...ancPoints(b)[0], open: true, k: 1 }, ANCB.REACT.morning); banner('MORNING STAR! HE CHOKES ON THE LIGHT!', 2, true); }
  if (cmd === 'thefall') { AFT.cine = { t: 0, from: ancMe() }; KH.invT = 99; banner('THE FALL!', 2.4, true); S.roar(); }
}
// the finish: you and Vingilot together down his throat line in a blaze of light; he breaks and falls
function ancCine(dt) {
  const C = AFT.cine, b = WR.boss; if (!C || !b) return false; C.t += dt; const mouth = drMouth(b), k = Math.min(1, C.t / 1.4), p = C.from.clone().lerp(mouth, k * k), q = toTrack(p);
  P.s = q.s; P.x = q.x; AFL.y = q.y - 1.2; AFL.v.set(0, 0, 0); AFL.sweep = 2; for (let n = 0; n < 6; n++) vfx({ tex: 'star', p: p.clone().add(vRand(2)), v: vRand(6), life: .8, s0: 2.6, s1: .1, c0: 0xffffff, c1: 0x9ac8ff });
  if (C.t > 1.4 && !C.hit) { C.hit = true; flashV = 1; cam.shake = 2; S.smash(); b.hp = 0; b.charging = false; b.state = 'fall'; b.t = 0; b.react = null; }
  if (C.t > 2.2) { AFT.cine = null; KH.invT = 1; AFL.y = Math.max(AFL.y, 120); }
  return true;
}
// the weak point you're locked on, named under the lock ring; a wing's own bar
function ancLabel() {
  if (!AFT.label) { const d = document.createElement('div'); d.id = 'ancTgt'; d.style.cssText = 'position:fixed;left:50%;top:58%;transform:translateX(-50%);font:700 15px "Luckiest Guy",sans-serif;color:#ffe9a8;text-shadow:2px 2px 0 #000;letter-spacing:1px;pointer-events:none;z-index:6;text-align:center;display:none'; document.body.appendChild(d); AFT.label = d; }
  const b = WR.boss, on = ancOn() && state === 'play' && b && AFL.lock && !b.dead; AFT.label.style.display = on ? 'block' : 'none'; if (!on) return;
  const pt = ancPoints(b).find(q => q.id === AFT.tgt) || ancPoints(b)[0], W = pt.wing, bar = W ? ' ' + '█'.repeat(Math.ceil(W.hp / ANCB.WING_HP * 8)) + '░'.repeat(8 - Math.ceil(W.hp / ANCB.WING_HP * 8)) : '';
  const txt = '◎ ' + pt.name + (pt.open ? '' : ' (CLOSED)') + bar; if (AFT.label.textContent !== txt) AFT.label.textContent = txt;
}
// testing: &autofight=1 flies at an open weak point (his heart when it's open, a wing when his head is far), strikes, takes every reaction
function ancAuto(b) {
  if (!AUTOFIGHT || !b || state !== 'play') return null; if (KH.react) { khReaction(); return null; }
  const pts = ancPoints(b).filter(q => q.open), me = ancMe(), heart = pts.find(q => q.id === 'heart'), tgt = heart || pts.find(q => q.id === (b.state === 'chase' ? 'back' : 'head')) || pts[0]; AFT.tgt = tgt.id; AFL.lock = true;
  const to = tgt.p.clone().sub(me), L = to.length(); if ((AFT.autoT = (AFT.autoT || 0) - 1 / 60) <= 0 && L < ANCB.REACH * 2) { AFT.autoT = .32; ancAttack(); }
  if (b.a && b.a.k === 'gulf') return ancShipNear() ? new V3(0, 0, 0) : new V3(-to.z, 0, to.x).normalize();   // (Vingilot near: let it drag you in, for MORNING STAR; else away from his jaws)
  const q = toTrack(tgt.p), dd = Math.hypot(q.s - P.s, q.x - P.x) || 1; return L > 5 ? new V3((q.s - P.s) / dd, clamp((q.y - 2 - AFL.y) / 6, -1, 1), (q.x - P.x) / dd) : new V3(0, 0, 0);
}
