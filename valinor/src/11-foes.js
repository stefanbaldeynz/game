'use strict';
// =====================================================================
//  ORCS & ARROWS
// =====================================================================
const isOrcLive = o => o.state === 'walk' || o.state === 'hop' || o.state === 'climb';
function killOrc(o, how, ds = 0, dx = 0) {
  if (!isOrcLive(o)) return;
  gs.kills++; o.deathT = gs.time; o.ft = 0;
  if (how === 'stomp') { o.state = 'squash'; S.stomp(); }
  else {
    o.state = 'flying'; S.orcHit();
    o.wp = tw(o.s, o.x, o.y); const away = tw(o.s + (ds || Math.cos(o.h)) * 1, o.x + dx, o.y).sub(o.wp); away.y = 0;
    if (how === 'spin') { away.copy(tw(o.s, o.x, 0)).sub(tw(P.s, P.x, 0)); away.y = 0; }
    away.normalize().multiplyScalar(how === 'spin' ? 13 : 6); o.wv = away.setY(how === 'spin' ? 8 : 11);
    sparks(tw(o.s, o.x, o.y + .9), 12, 5);
  }
  o.m.shadow.visible = false;
}
function updateOrcs(dt) {
  for (const o of orcs) {
    const m = o.m, near = Math.abs(o.s - P.s) < 75;
    if (o.state === 'dead') { m.root.visible = false; m.shadow.visible = false; continue; }
    if (o.state === 'flying') { o.ft += dt; o.wv.y -= 18 * dt; o.wp.addScaledVector(o.wv, dt); m.root.position.copy(o.wp); m.root.rotation.x += dt * 14; m.root.rotation.z += dt * 9; if (o.ft > 1.6) o.state = 'dead'; continue; }
    if (o.state === 'squash') { o.ft += dt; m.root.scale.set(1 + Math.min(.6, o.ft * 6), Math.max(.12, 1 - o.ft * 14), 1 + Math.min(.6, o.ft * 6)); if (o.ft > .55) { puff(tw(o.s, o.x, o.y + .2), 6, .8, CDUST); o.state = 'dead'; } continue; }
    m.root.visible = near && o.state !== 'hidden'; m.shadow.visible = m.root.visible;
    if (!near) continue;
    o.t += dt;
    const live = state === 'play';
    if (o.state === 'hidden') { if (live && P.s > o.s0 - 17 && P.s < o.s0 + 4) { o.state = 'climb'; o.ct = 0; S.orcGrunt(); } continue; }
    let moving = 0;
    if (o.state === 'climb') {
      o.ct += dt; const u = Math.min(1, o.ct / 1.1); o.x = -4.75; o.y = lerp(-3.2, 1.2, u); o.h = Math.PI / 2;
      m.armL.rotation.x = -2.6 + Math.sin(o.t * 12) * .5; m.armR.rotation.x = -2.6 - Math.sin(o.t * 12) * .5;
      if (u >= 1) { o.state = 'hop'; o.ct = 0; }
    } else if (o.state === 'hop') {
      o.ct += dt; const u = Math.min(1, o.ct / .45); o.x = lerp(-4.75, -2.6, u); o.y = lerp(1.2, 0, u) + Math.sin(u * Math.PI) * 1.1;
      if (u >= 1) { o.state = 'walk'; o.y = 0; o.ps = o.s; o.px = o.x; o.pat = null; o.chaser = true; }
    } else {
      if (o.pat) {
        const ph = o.t * o.pat.sp, v = Math.cos(ph);
        if (o.pat.ax === 'x') { o.x = o.px + Math.sin(ph) * o.pat.amp; o.h = v > 0 ? Math.PI / 2 : -Math.PI / 2; }
        else { o.s = o.ps + Math.sin(ph) * o.pat.amp; o.h = v > 0 ? 0 : Math.PI; }
        moving = 1;
      } else {
        const ds = P.s - o.s, dx = P.x - o.x, d = Math.hypot(ds, dx);
        o.h += angDiff(o.h, Math.atan2(dx, ds)) * Math.min(1, dt * 6);
        if (o.chaser && live && d < 9 && d > .6) {
          const ns = o.s + ds / d * 1.7 * dt, nx = clamp(o.x + dx / d * 1.7 * dt, -3, 3);
          if (groundBelow(ns, nx, o.y + .2) > o.y - .3) { o.s = ns; o.x = nx; moving = 1; }
        }
        if (o.type === 'archer' && live) {
          const ahead = P.s < o.s ? o.s - P.s : P.s - o.s;
          if (ahead < 24 && ahead > 2.2) { o.shootT -= dt; if (o.shootT <= 0) { fireArrow(o); o.shootT = rand(2, 2.8); } }
        }
      }
    }
    place(m.root, o.s, o.x, o.y, o.h); skinPlay(m, o.state === 'squash' || o.state === 'flying' ? 'die' : moving ? 'walk' : 'idle');
    if (o.state === 'walk') {
      const ph = o.t * 9;
      m.legL.rotation.x = moving ? Math.sin(ph) * .7 : 0; m.legR.rotation.x = moving ? -Math.sin(ph) * .7 : 0;
      m.body.position.y = moving ? Math.abs(Math.sin(ph)) * .06 : Math.sin(o.t * 2) * .02;
      if (o.type === 'archer') { const draw = o.shootT < .6 ? 1 : 0; m.armL.rotation.x = lerp(.2, -1.5, draw); m.armR.rotation.x = lerp(.2, -1.4, draw); m.armR.rotation.z = draw * .3; }
      else {
        const near2 = Math.hypot(P.s - o.s, P.x - o.x) < 3;
        m.armR.rotation.x = near2 ? -2.4 + Math.sin(o.t * 14) * .6 : -Math.sin(ph) * .5 * moving - .2;
        m.armL.rotation.x = Math.sin(ph) * .5 * moving;
      }
    }
    const gy = groundBelow(o.s, o.x, o.y + .2);
    if (gy > -50) { tw(o.s, o.x, gy + .03, m.shadow.position); m.shadow.visible = true; } else m.shadow.visible = false;
    if (live) orcVsPlayer(o);
  }
}
function orcVsPlayer(o) {
  if (!isOrcLive(o)) return;
  const ds = o.s - P.s, dx = o.x - P.x, dy = P.y - o.y, d = Math.hypot(ds, dx);
  if ((P.spinT > 0 || gs.superT > 0) && d < 1.35 && dy > -1.2 && dy < 1.6) { killOrc(o, 'spin'); return; }
  if (d < (LV.ride ? 1.05 : .78) && dy > -1 && dy < 1.45) {
    if (P.vy < -1 && dy > .5) { killOrc(o, 'stomp'); bounce(10.5); }
    else hurt('hit');
  }
}
const ARROW_GEO = new THREE.BoxGeometry(.05, .05, .8);
function fireArrow(o) {
  const from = tw(o.s + Math.cos(o.h) * .5, o.x + Math.sin(o.h) * .5, o.y + 1.05), to = tw(P.s + P.vs * .3, P.x, P.y + .7);
  const v = to.sub(from).normalize().multiplyScalar(13);
  const mesh = new THREE.Group(); part(ARROW_GEO, lam(0x6a4a2a), mesh, 0, 0, 0); part(GEO.ico, bas(0xffa030), mesh, 0, 0, .42, .09, .09, .12); scene.add(mesh);
  arrows.push({ p: from, v, life: 3, ref: false, mesh }); S.whoosh();
}
function updateArrows(dt) {
  const pc = tw(P.s, P.x, P.y + .7);
  for (let i = arrows.length - 1; i >= 0; i--) {
    const a = arrows[i]; a.life -= dt; a.p.addScaledVector(a.v, dt);
    a.mesh.position.copy(a.p); a.mesh.lookAt(_a.copy(a.p).add(a.v));
    if (Math.random() < .6) flame(_b.copy(a.p).addScaledVector(a.v, -.03), .35, 1);
    let dead = a.life <= 0;
    if (!dead && !a.ref && state === 'play' && a.p.distanceTo(pc) < (P.spinT > 0 ? 1.3 : .55)) {
      if (P.spinT > 0) { a.v.negate().multiplyScalar(1.4); a.ref = true; S.stomp(); sparks(a.p, 10, 4); }
      else { hurt('burn'); dead = true; }
    }
    if (!dead && a.ref) for (const o of orcs) if (isOrcLive(o) && a.p.distanceTo(tw(o.s, o.x, o.y + .8)) < 1) { killOrc(o, 'blast'); dead = true; break; }
    if (!dead && inSolid(toTrack(a.p))) { sparks(a.p, 6, 3); dead = true; }
    if (dead) { scene.remove(a.mesh); arrows.splice(i, 1); }
  }
}

// =====================================================================
//  FIREWORKS (player rockets, homing)
// =====================================================================
function fireRocket() {
  P.fireCD = cheats.ammo ? .16 : .32;
  if (!cheats.ammo) { if (gs.rockets <= 0) { S.click(); hudT = 2; return; } gs.rockets--; bumpHud('nRocket'); }
  hudT = 3; P.fireAnim = .3;
  // fireworks leap from the crystal on Gandalf's staff
  const h = P.heading, up = LV.ride ? 2.3 : 1.0, p = hob.tip.getWorldPosition(new V3());
  const dir = tw(P.s + Math.cos(h) * 3, P.x + Math.sin(h) * 3, P.y + up + .2).sub(tw(P.s, P.x, P.y + up)).normalize();
  const mesh = new THREE.Group(); part(GEO.cyl, lam(0xd8302a), mesh, 0, 0, 0, .08, .4, .08).rotation.x = Math.PI / 2; part(GEO.cone, lam(0x3a6ad8), mesh, 0, 0, .28, .08, .18, .08).rotation.x = Math.PI / 2; scene.add(mesh);
  rockets.push({ p, v: dir.clone().multiplyScalar(20), life: 1.8, tgt: pickTarget(p, dir), mesh }); S.rocket();
}
function pickTarget(p, dir) {
  let best = null, bs = 1e9;
  const consider = (pos, kind, ref, maxD, minDot) => { _a.subVectors(pos, p); const d = _a.length(); if (d > maxD || d < .5) return; const dot = _a.dot(dir) / d; if (dot < minDot) return; const sc = d * (2 - dot); if (sc < bs) { bs = sc; best = { kind, ref }; } };
  for (const o of orcs) if (isOrcLive(o)) consider(tw(o.s, o.x, o.y + .8), 'orc', o, 24, .7);
  for (const n of NAZ.list) if (nazLive(n)) consider(tw(n.s, n.x, n.y + 1.2), 'naz', n, 26, .55);
  if (LV.race) for (const n of RACE.list) if (n.on && raceLive(n)) consider(tw(n.s, n.x, n.y + 2), 'race', n, 30, .2);
  for (const d of dragons) if (d.active && d.away <= 0 && d.m.root.visible) consider(d.pos, 'dragon', d, 55, .25);
  for (const b of balrogs) if (b.state === 'active' || b.state === 'chase') consider(b.m.head.getWorldPosition(new V3()), 'balrog', b, 36, .3);
  if (LV.boss && bossLive()) consider(bossAim(), 'boss', boss, 60, -.2);
  return best;
}
function tgtPos(t) { if (t.kind === 'race') return tw(t.ref.s, t.ref.x, t.ref.y + 2); if (t.kind === 'naz') return tw(t.ref.s, t.ref.x, t.ref.y + 1.2); if (t.kind === 'orc') return tw(t.ref.s, t.ref.x, t.ref.y + .8); if (t.kind === 'dragon') return t.ref.pos.clone(); if (t.kind === 'boss') return bossAim(); return t.ref.m.head.getWorldPosition(new V3()); }
function updateRockets(dt) {
  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i]; r.life -= dt;
    if (r.tgt) { const k = r.tgt.kind, alive = k === 'race' ? raceLive(r.tgt.ref) : k === 'naz' ? nazLive(r.tgt.ref) : k === 'orc' ? isOrcLive(r.tgt.ref) : k === 'dragon' ? r.tgt.ref.away <= 0 : k === 'boss' ? bossLive() : (r.tgt.ref.state === 'active' || r.tgt.ref.state === 'chase'); if (!alive) r.tgt = null; }
    if (r.tgt) { const want = tgtPos(r.tgt).sub(r.p).normalize().multiplyScalar(24); r.v.lerp(want, 1 - Math.exp(-6 * dt)); }
    r.p.addScaledVector(r.v, dt); r.mesh.position.copy(r.p); r.mesh.lookAt(_a.copy(r.p).add(r.v));
    fx.spawn(r.p.x, r.p.y, r.p.z, rand(-.5, .5), rand(-.5, .5), rand(-.5, .5), .35, .25, .05, FW_COLS[Math.random() * 6 | 0], CF2);
    let hitSomething = r.life <= 0;
    if (!hitSomething) for (const o of orcs) if (isOrcLive(o) && r.p.distanceTo(tw(o.s, o.x, o.y + .8)) < 1) { killOrc(o, 'blast'); hitSomething = true; break; }
    if (!hitSomething) for (const n of NAZ.list) if (nazLive(n) && r.p.distanceTo(tw(n.s, n.x, n.y + 1.2)) < 1.25) { nazHit(n); hitSomething = true; break; }
    if (!hitSomething && LV.race) for (const n of RACE.list) if (n.on && raceLive(n) && r.p.distanceTo(tw(n.s, n.x, n.y + 2)) < 1.8) { raceHit(n); hitSomething = true; break; }
    if (!hitSomething) for (const c of crates) if (c.alive && r.p.distanceTo(crateCenter(c)) < .85) { spinCrate(c); hitSomething = true; break; }
    if (!hitSomething) for (const d of dragons) if (d.away <= 0 && d.m.root.visible && r.p.distanceTo(d.pos) < 2.8) { d.hits++; S.screech(); if (d.hits >= 3) { d.away = 14; d.hits = 0; banner(d.m.skin.obj ? 'FELL BEAST DRIVEN OFF!' : 'DRAGON DRIVEN OFF!'); } hitSomething = true; break; }
    if (!hitSomething) for (const b of balrogs) if ((b.state === 'active' || b.state === 'chase') && (r.p.distanceTo(b.m.head.getWorldPosition(_b)) < 2.4 || r.p.distanceTo(_c.set(0, 3.2, 0).applyMatrix4(b.m.root.matrixWorld)) < 3.4)) { stunBalrog(b); hitSomething = true; break; }
    if (!hitSomething && LV.boss && bossLive() && r.p.distanceTo(bossAim()) < (boss.state === 'eye' ? 3 : 2.3)) { bossHit(.5, true); hitSomething = true; }
    if (!hitSomething && !LV.arena && inSolid(toTrack(r.p))) hitSomething = true;
    if (hitSomething) { fireworkBurst(r.p); S.burst(); scene.remove(r.mesh); rockets.splice(i, 1); }
  }
}

// =====================================================================
//  DRAGONS & FIREBALLS
// =====================================================================
function zoneAt(s) { return LV.dz.find(z => s >= z.s0 && s < z.s1); }
function updateDragons(dt) {
  const zone = state === 'play' ? zoneAt(P.s) : null, title = state === 'title';
  if (LV.d3 && P.s > LV.d3 && state === 'play') dragons[2].active = true;
  for (const d of dragons) {
    if (!d.active) { d.m.root.visible = false; continue; }
    d.away -= dt;
    let ts, tx, ty;
    if ((zone || title) && d.away <= 0) {
      const t = T * .22 + d.ph;
      ts = P.s + (title ? 8 : 15) + Math.sin(t) * 7 + d.ph * 1.5; tx = -6.5 + Math.sin(t * 1.4 + d.ph) * 6; ty = 7 + Math.sin(t * 2.1) * 1.8 + d.ph * .3;   // close in, just off the wall
    } else { ts = P.s + 40 + d.ph * 10; tx = -90; ty = 50; }
    const k = d.spitT > 0 ? .4 : 1.1;
    d.s = damp(d.s, ts, k, dt); d.x = damp(d.x, tx, k * .8, dt); d.y = damp(d.y, ty, k, dt);
    d.prev.copy(d.pos); tw(d.s, d.x, d.y, d.pos);
    d.m.root.visible = d.x > -85 || d.y < 48;
    d.m.root.position.copy(d.pos);
    _a.subVectors(d.pos, d.prev); if (_a.lengthSq() > 1e-6) { _a.y *= .5; d.m.root.lookAt(_b.copy(d.pos).add(_a)); }
    const fl = T * (d.spitT > 0 ? 4 : 6) + d.ph * 3;
    d.m.wings.forEach(w => w.update(Math.sin(fl), 0));
    d.m.tail.forEach((t, i) => t.position.x = Math.sin(T * 3 - i * .5) * .1 * i);
    const tip = d.m.tail[12].position; d.m.spade.position.set(tip.x, tip.y, tip.z - .45);
    d.m.neck.forEach((n, i) => n.position.x = Math.sin(T * 1.7 - i * .4) * .05 * i);
    d.m.head.position.x = d.m.neck[7].position.x;
    d.m.jaw.rotation.x = damp(d.m.jaw.rotation.x, d.spitT > 0 ? .75 : .08, 10, dt);
    skinPlay(d.m, d.spitT > 0 ? 'attack' : 'fly');
    if (d.spitT > 0 && d.spitT < .25) dragonBreath(d);
    if (d.spitT > 0) { d.spitT -= dt; if (d.spitT <= 0) dragonSpit(d); }
  }
  if (zone && state === 'play') {
    const busy = balrogs.some(b => b.atk);
    dzTimer -= dt * (busy ? .55 : 1);
    if (dzTimer <= 0) {
      dzTimer = zone.int * rand(.8, 1.2);
      const cands = dragons.filter(d => d.active && d.away <= 0 && d.spitT <= 0 && d.pos.distanceTo(tw(P.s, P.x, P.y)) < 50);
      if (cands.length) { const d = cands[Math.random() * cands.length | 0]; d.spitT = .45; d.multi = zone.multi && P.s > zone.multi && Math.random() < .55; S.screech(); }
    }
  }
}
function dragonBreath(d) {
  const p = d.m.head.localToWorld(_w.set(0, -.1, 1.4)), dir = d.m.head.localToWorld(_d2.set(0, -.3, 3)).sub(p).normalize();
  for (let k = 0; k < 3; k++) fx.spawn(p.x, p.y, p.z, dir.x * 9 + rand(-1, 1), dir.y * 9 + rand(-1, 1), dir.z * 9 + rand(-1, 1), rand(.25, .45), .5, 1.4, CF1, CF2, 0, 1);
}
function dragonSpit(d) {
  const from = d.m.head.getWorldPosition(new V3());
  const T0 = 1.55, ts = P.s + P.vs * T0 * .8 + rand(-.6, .6), tx = clamp(P.x + P.vx * T0 * .5 + rand(-.8, .8), -3, 3);
  const offs = d.multi ? [[0, 0], [2.8, rand(-1.5, 1.5)], [-2.8, rand(-1.5, 1.5)]] : [[0, 0]];
  for (const [os, ox] of offs) launchFireball(from, ts + os, clamp(tx + ox, -3.1, 3.1), T0);
}
function launchFireball(from, s, x, T0) {
  let gy = groundBelow(s, x, 6); if (gy < -5) gy = -26;
  const warn = makeWarn(0xff2a10); place(warn, s, x, gy + .05); warn.scale.setScalar(1.6); if (gy < -5) warn.visible = false;
  const mesh = new THREE.Group(); part(GEO.ico, bas(0xffe070), mesh, 0, 0, 0, .5, .5, .5);
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, color: 0xff7a20, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); gl.scale.setScalar(2.6); mesh.add(gl);
  mesh.position.copy(from); scene.add(mesh);
  fireballs.push({ from: from.clone(), s, x, y: gy, to: tw(s, x, gy), t: 0, T: T0, warn, mesh }); S.warn();
}
function updateFireballs(dt) {
  for (let i = fireballs.length - 1; i >= 0; i--) {
    const f = fireballs[i]; f.t += dt; const u = Math.min(1, f.t / f.T), e = Math.pow(u, 1.25);
    f.mesh.position.lerpVectors(f.from, f.to, e); f.mesh.position.y += Math.sin(u * Math.PI) * 4;
    f.mesh.rotation.x += dt * 8; f.mesh.rotation.y += dt * 6;
    flame(f.mesh.position, 1.1, .6); if (Math.random() < .3) puff(f.mesh.position, 1, .5);
    pulseWarn(f.warn, u);
    if (u >= 1) {
      explosion(f.to, .9); S.boom();
      if (state === 'play' && hd(P.s, P.x, f.s, f.x) < 1.65 && P.y < f.y + 1.8) hurt('burn');
      for (const c of crates) if (c.alive && (c.type === 't' || c.type === 'n') && hd(c.s, c.x, f.s, f.x) < 1.4) crateExplode(c);
      for (const o of orcs) if (isOrcLive(o) && Math.hypot(o.s - f.s, o.x - f.x) < 1.6) killOrc(o, 'blast');
      if (f.y > -5) patches.push({ s: f.s, x: f.x, y: f.y, t: 1.3, p: f.to.clone() });
      killWarn(f.warn); scene.remove(f.mesh); fireballs.splice(i, 1);
    }
  }
  for (let i = patches.length - 1; i >= 0; i--) {
    const p = patches[i]; p.t -= dt;
    for (let k = 0; k < 2; k++) flame(_a.copy(p.p).add(_b.set(rand(-.9, .9), 0, rand(-.9, .9))), 1, 1.2);
    if (state === 'play' && hd(P.s, P.x, p.s, p.x) < 1.1 && P.y < p.y + .5) hurt('burn');
    if (p.t <= 0) patches.splice(i, 1);
  }
}

// =====================================================================
//  BALROGS
// =====================================================================
// how far out from the path it stands, and how big it is (Moria's is far bigger, and stands further out in the abyss)
const BX = -10.5, balX = b => b.def.bx ?? BX, balK = b => b.def.big || 1;
function stunBalrog(b) {
  if (b.def.boss) {
    // the boss Balrog: every hit hurts, every third leaves it reeling (and drops more fireworks), the ninth sends it into the abyss
    if (b.state !== 'active' || b.hp <= 0) return;
    sparks(b.m.head.getWorldPosition(_a), 22, 7); b.hp--; S.orcHit(); cam.shake = Math.max(cam.shake, .4);
    if (b.hp <= 0) { defeatBalrog(b); return; }
    if (b.hp % 3 === 0) { b.stun = 3.5; if (b.atk) endAttack(b); S.roar(); banner('STUNNED!'); gs.rockets += 3; hudT = 3; bumpHud('nRocket'); }
    return;
  }
  b.hits++; sparks(b.m.head.getWorldPosition(_a), 16, 6);
  if (b.hits >= 3 && b.state === 'active') { b.hits = 0; b.stun = 3.5; if (b.atk) endAttack(b); S.roar(); banner('STUNNED!'); }
}
function defeatBalrog(b) {
  if (b.atk) endAttack(b);
  b.state = 'fall'; b.t = 0; b.vy = 0; b.done = b.won = true; b.stun = 0;
  boltAt(b.m.head.getWorldPosition(new V3())); S.roar(); S.thunder(); cam.shake = 1.4; Music.mode = 0;
  banner('YOU SHALL NOT PASS!', 2.8);
  if (LV.gate) LV.gate.on = false; (LV.fireGate || []).forEach(sp => sp.visible = false);
}
function endAttack(b) { if (b.atk) { killWarn(b.atk.warn); b.atk = null; } b.atkT = rand(1.6, 2.4); b.whipMode = 'idle'; }
function startAttack(b) {
  const type = b.def.seq[b.seqI % b.def.seq.length];
  if (Math.abs(P.s - b.s) > 12 || !P.ground && P.y > 3) { b.atkT = .4; return; }
  b.seqI++;
  const a = b.atk = { type, ph: 'wind', t: 0, hi: type === 'smash' ? (b.hand = 1 - b.hand) : 1 };
  // on horseback the strike has to land where the rider will be, not where they are
  const lead = w => LV.ride ? P.vs * (w + .12) : null;
  if (type === 'smash') {
    a.ts = P.s + (lead(1.05) ?? P.vs * .35); a.tx = clamp(P.x + P.vx * .2, -3.1, 3.1); a.ty = Math.max(0, groundBelow(a.ts, a.tx, 3)); a.wT = 1.05;
    a.warn = makeWarn(0xff3010); place(a.warn, a.ts, a.tx, a.ty + .05); a.warn.scale.setScalar(1.8);
    a.start = b.m.arms[a.hi].pos.clone(); S.roar();
  } else if (type === 'crack') {
    a.ts = P.s + (lead(1.25) ?? P.vs * .5 + rand(-.2, .5)); a.wT = 1.15;
    a.warn = makeStrip(0xff3010); place(a.warn, a.ts, 0, .06); a.warn.userData.ring.scale.set(7.4, 1.5, 1); a.warn.userData.disc.scale.set(7.4, 0, 1); a.warn.children[0].children.forEach(m => m.scale.x = 7.4);
    a.start = b.m.arms[1].pos.clone(); S.whipWarn();
  } else {
    a.ts = P.s + (lead(1.4) ?? P.vs * .3); a.wT = 1.15; a.wx = -4.8; a.pwx = -4.8;
    a.warn = makeStrip(0xffc020); place(a.warn, a.ts, 0, .06); a.warn.children[0].children.forEach(m => { m.scale.x = 7.4; }); a.warn.userData.ring.scale.y = 9;
    a.start = b.m.arms[1].pos.clone(); S.whipWarn(); banner('JUMP!', .9);
  }
}
function updateAttack(b, dt) {
  const a = b.atk; a.t += dt; const arm = b.m.arms[a.hi];
  if (a.warn) { if (a.warn.userData.strip) { const u = clamp(a.t / a.wT, 0, 1); const d = a.warn.userData; d.ring.material.opacity = .3 + .4 * (.5 + .5 * Math.sin(T * 22)); d.disc.scale.y = (a.type === 'sweep' ? 9 : 1.5) * u; } else pulseWarn(a.warn, a.t / a.wT); }
  if (a.type === 'smash') {
    const up = tw(a.ts, a.tx - 1, 8.5);
    if (a.ph === 'wind') { arm.pos.lerpVectors(a.start, up, easeOut(a.t / a.wT)); if (a.t >= a.wT) { a.ph = 'slam'; a.t = 0; } }
    else if (a.ph === 'slam') {
      const u = Math.min(1, a.t / .12); arm.pos.lerpVectors(up, tw(a.ts, a.tx, a.ty + 1), u * u);
      if (u >= 1) {
        a.ph = 'hold'; a.t = 0; S.smash(); cam.shake = Math.max(cam.shake, b.def.chase ? .6 : 1);
        tw(a.ts, a.tx, a.ty + .1, _a); for (let i = 0; i < 24; i++) { const an = i / 24 * TAU; smoke.spawn(_a.x, _a.y, _a.z, Math.cos(an) * 6, .5, Math.sin(an) * 6, .7, .6, 1.6, CDUST, CSM2, 0, 3); } sparks(_a, 16, 7);
        if (state === 'play' && Math.hypot(P.s - a.ts, P.x - a.tx) < 1.8 && P.y < a.ty + 2) hurt('squash');
        for (const c of crates) if (c.alive && Math.hypot(c.s - a.ts, c.x - a.tx) < 1.6) spinCrate(c);
        for (const o of orcs) if (isOrcLive(o) && Math.hypot(o.s - a.ts, o.x - a.tx) < 1.9) killOrc(o, 'blast');
        killWarn(a.warn); a.warn = null;
      }
    } else if (a.ph === 'hold') {
      if (Math.random() < .5) flame(arm.pos, 1.4);
      const fd = Math.hypot(P.s - a.ts, P.x - a.tx), spinning = b.def.boss && P.spinT > 0;
      // the boss leaves its fist on the bridge for a moment: spin into it to hurt it
      if (spinning && fd < 2.4 && !a.spun && state === 'play') { a.spun = true; sparks(arm.pos, 24, 8); stunBalrog(b); if (b.atk !== a) return; a.t = 99; }
      else if (state === 'play' && fd < 1.3 && P.y < a.ty + 1.6 && !spinning) hurt('burn');
      if (b.def.boss && !b.hint && state === 'play') { b.hint = true; banner('SPIN THE FIST!', 1.4); }
      if (a.t > (b.def.chase ? .2 : b.def.boss ? 1.1 : .5)) { a.ph = 'back'; a.t = 0; a.from = arm.pos.clone(); }
    } else { arm.pos.lerpVectors(a.from, arm.rest, smooth(a.t / (b.def.chase ? .3 : .6))); if (a.t >= (b.def.chase ? .3 : .6)) endAttack(b); }
  } else if (a.type === 'crack') {
    const raise = tw(b.s, balX(b) + 3, 13 * balK(b));
    if (a.ph === 'wind') { arm.pos.lerpVectors(a.start, raise, easeOut(a.t / a.wT)); b.whipMode = 'raise'; if (a.t >= a.wT) { a.ph = 'strike'; a.t = 0; } }
    else if (a.ph === 'strike') {
      arm.pos.lerpVectors(raise, tw(b.s, -5.5, 4), Math.min(1, a.t / .1)); b.whipMode = 'strike'; b.whipU = Math.min(1, a.t / .1);
      if (a.t >= .1) {
        a.ph = 'hold'; a.t = 0; S.whip(); cam.shake = Math.max(cam.shake, .4);
        for (let x = -3.5; x <= 3.5; x += .5) sparks(tw(a.ts, x, .2), 2, 5);
        if (state === 'play' && Math.abs(P.s - a.ts) < .75 + PR && P.y < 1.2) hurt('burn');
        for (const o of orcs) if (isOrcLive(o) && Math.abs(o.s - a.ts) < 1) killOrc(o, 'blast');
        killWarn(a.warn); a.warn = null;
      }
    } else if (a.ph === 'hold') {
      for (let k = 0; k < 2; k++) flame(tw(a.ts, rand(-3.5, 3.5), .2), .8, 1);
      if (state === 'play' && Math.abs(P.s - a.ts) < .45 + PR && P.y < .5) hurt('burn');
      if (a.t > .4) { a.ph = 'back'; a.t = 0; a.from = arm.pos.clone(); }
    } else { arm.pos.lerpVectors(a.from, arm.rest, smooth(a.t / .5)); b.whipMode = 'idle'; if (a.t >= .5) endAttack(b); }
  } else {
    const hold = tw(a.ts, -6.5, 2.5);
    if (a.ph === 'wind') { arm.pos.lerpVectors(a.start, hold, easeOut(a.t / a.wT)); b.whipMode = 'sweep'; a.wx = -4.9; if (a.t >= a.wT) { a.ph = 'sweep'; a.t = 0; S.whip(); } }
    else if (a.ph === 'sweep') {
      const u = Math.min(1, a.t / .5); a.pwx = a.wx; a.wx = lerp(-4.9, 3.6, u);
      arm.pos.copy(hold).lerp(tw(a.ts, -3.8, 2), u);
      if (Math.random() < .8) flame(tw(a.ts + rand(-4.5, 4.5), a.wx, .4), .8, 1);
      if (state === 'play' && Math.abs(P.s - a.ts) < 4.6 && P.y < .85 && a.pwx <= P.x + PR && a.wx >= P.x - PR) hurt('burn');
      if (u >= 1) { a.ph = 'back'; a.t = 0; a.from = arm.pos.clone(); killWarn(a.warn); a.warn = null; }
    } else { arm.pos.lerpVectors(a.from, arm.rest, smooth(a.t / .5)); b.whipMode = 'idle'; if (a.t >= .5) endAttack(b); }
  }
}
function bez(a, c, b, u, out) { const i = 1 - u; return out.set(i * i * a.x + 2 * i * u * c.x + u * u * b.x, i * i * a.y + 2 * i * u * c.y + u * u * b.y, i * i * a.z + 2 * i * u * c.z + u * u * b.z); }
const whipPts = Array.from({ length: WHIP_N }, () => new V3());
function updateWhip(b) {
  const h = b.m.arms[1].pos, a = b.atk, out = tw(b.s, -1, 0).sub(tw(b.s, 0, 0)).normalize();
  const mode = b.whipMode || 'idle';
  for (let i = 0; i < WHIP_N; i++) {
    const u = i / (WHIP_N - 1), p = whipPts[i];
    if (mode === 'raise') p.copy(h).addScaledVector(UPV, Math.sin(u * 2.4) * 6).addScaledVector(out, u * 4);
    else if ((mode === 'strike' || (a && a.type === 'crack' && a.ph === 'hold')) && a) {
      const A = tw(a.ts, -4.6, .25), B = tw(a.ts, 3.4, .15);
      if (u < .3) bez(h, _a.addVectors(h, A).multiplyScalar(.5).add(_b.set(0, 3, 0)), A, u / .3, p); else p.lerpVectors(A, B, (u - .3) / .7);
      if (mode === 'strike' && b.whipU < 1) { _c.copy(h).addScaledVector(UPV, Math.sin(u * 2.4) * 6).addScaledVector(out, u * 4); p.lerp(_c, 1 - b.whipU); }
    } else if (mode === 'sweep' && a) {
      const A = tw(a.ts - 4.5, a.wx, .45), B = tw(a.ts + 4.5, a.wx, .45);
      if (u < .25) bez(h, _a.addVectors(h, A).multiplyScalar(.5).add(_b.set(0, 1, 0)), A, u / .25, p); else p.lerpVectors(A, B, (u - .25) / .75);
    } else p.copy(h).addScaledVector(out, u * 1.6).addScaledVector(UPV, -u * 6.5).add(_a.set(Math.sin(T * 2 + u * 4) * u, 0, Math.cos(T * 2.3 + u * 3) * u));
    if (i % 8 === 4 && Math.random() < .35) flame(p, .6, .8);
  }
  for (let i = 0; i < WHIP_N - 1; i++) {
    const p = whipPts[i], q = whipPts[i + 1]; _d2.subVectors(q, p); const len = _d2.length();
    _q.setFromUnitVectors(UPV, _d2.divideScalar(len || 1)); const r = lerp(.2, .06, i / (WHIP_N - 2));
    _m4.compose(_w.addVectors(p, q).multiplyScalar(.5), _q, _sc.set(r, len + .06, r)); b.m.whip.setMatrixAt(i, _m4);
  }
  b.m.whip.instanceMatrix.needsUpdate = true;
}
function updateBalrogs(dt) {
  for (const b of balrogs) {
    const d = b.def;
    if (d.chase) { updateChase(b, dt); continue; }
    b.t += dt;
    if (b.state === 'hidden') {
      if (state === 'play' && !b.done && P.s > d.r0 && P.s < d.r1 - 10) {
        b.state = 'rise'; b.t = 0; b.s = clamp(P.s + 10, d.r0 + 4, d.r1 - 4); showBalrog(b); S.roar(); cam.shake = .6; b.atkT = 1.4;
        if (d.boss) { b.hp = d.hp; Music.mode = 1; banner("DURIN'S BANE!", 2.2); b.atkT = 2.6; }
      }
      else continue;
    }
    if (b.state === 'fall') {
      b.vy += 22 * dt; b.y -= b.vy * dt;
      if (b.y < -60) { b.state = 'hidden'; hideBalrog(b); continue; }
      poseBalrog(b, dt); b.m.root.rotation.x = -Math.min(1.2, b.t * .6); continue;
    }
    if (b.state === 'rise') { b.y = lerp(-36, 0, easeOut(b.t / 2.6)); if (b.t >= 2.6) b.state = 'active'; }
    else if (b.state === 'active') {
      if (!b.atk) b.s = approach(b.s, clamp(P.s + 9, d.r0 + 3, d.r1 - 3), (LV.ride ? 15 : 5.5) * dt);
      else if (LV.ride) b.s = approach(b.s, clamp(P.s + 6, d.r0 + 3, d.r1 - 3), 9 * dt);
      if (state === 'play' && (P.s > d.r1 || P.s < d.r0 - 12)) { if (b.atk) endAttack(b); b.state = 'sink'; b.t = 0; b.done = P.s > d.r1; }
      if (b.stun > 0) b.stun -= dt;
      else if (b.atk) updateAttack(b, dt);
      else if (state === 'play') { b.atkT -= dt; if (b.atkT <= 0) startAttack(b); }
    } else if (b.state === 'sink') { b.y -= dt * (6 + b.t * 20); if (b.y < -40) { b.state = 'hidden'; hideBalrog(b); continue; } }
    poseBalrog(b, dt);
  }
}
function edgeX(s) { for (const f of LV.floors) if (s >= f[0] && s <= f[1]) return f[2]; return -3.5; }
function poseBalrog(b, dt) {
  skinPlay(b.m, b.state === 'fall' ? 'die' : b.atk ? 'attack' : b.state === 'chase' ? 'walk' : 'idle');
  const r = b.m.root, M = balrogMats();
  const k = balK(b); r.scale.setScalar(k);
  place(r, b.s, balX(b), b.y + Math.sin(T * 1.3) * .25, Math.PI / 2);
  { const K = b.m.skin, cfg = MODEL_SLOTS.balrog; if (K && K.obj) K.obj.position.y = -(b.def.sink ?? cfg.sink) * cfg.height; }   // Moria's stands deeper in the abyss
  r.rotation.z = b.stun > 0 ? Math.sin(T * 9) * .08 : Math.sin(T * .9) * .03;
  r.updateMatrixWorld(true);
  const pp = tw(P.s, P.x, P.y + 1); const lp = r.worldToLocal(pp.clone()).sub(b.m.head.position);
  b.m.head.rotation.y = damp(b.m.head.rotation.y, clamp(Math.atan2(lp.x, lp.z), -.9, .9), 4, dt);
  b.m.head.rotation.x = damp(b.m.head.rotation.x, clamp(-Math.atan2(lp.y, Math.hypot(lp.x, lp.z)), -.5, .6), 4, dt);
  const roar = (b.atk && b.atk.ph === 'wind') || b.state === 'rise' || b.stun > 0;
  b.m.jaw.rotation.x = damp(b.m.jaw.rotation.x, (roar ? .55 : .12) + Math.sin(T * 2.3) * .04, 6, dt);
  b.m.mouth.material.opacity = .5 + b.m.jaw.rotation.x * .9 + Math.sin(T * 17) * .08;
  b.m.wings.forEach(w => w.update(Math.sin(T * 1.2) * .8 + .15, 0));
  M.rock.emissiveIntensity = .6 + Math.sin(T * 2.6) * .2;
  b.m.fires.forEach(f => { const k = .8 + .25 * Math.sin(T * 9 + f.ph) + .1 * Math.sin(T * 23 + f.ph * 2); f.sp.scale.set(f.s * .6 * k, f.s * (.85 + .3 * Math.sin(T * 7 + f.ph)), 1); });
  b.m.arms.forEach((arm, i) => {
    const side = i ? -1 : 1, busy = b.atk && b.atk.hi === i;
    arm.rest.copy(tw(b.s + side * 3.2 * Math.min(k, 1.5), edgeX(b.s + side * 3.2 * Math.min(k, 1.5)) - .9, Math.min(1.5, b.y + 2 + Math.sin(T * 6 + i * Math.PI) * (b.state === 'rise' ? 1.5 : .1))));
    if (!busy) arm.pos.lerp(arm.rest, 1 - Math.exp(-8 * dt));
    const sh = _a.copy(b.m.sh[i]).applyMatrix4(r.matrixWorld);
    const L = 6.8 * k; _b.subVectors(arm.pos, sh); const dd = _b.length(), dir = _b.clone().divideScalar(dd || 1);
    // elbows splay outwards and away from the body, like something hauling itself over a ledge
    const bend = tw(b.s, -1, 0).sub(tw(b.s, 0, 0)).add(tw(b.s + side, 0, 0).sub(tw(b.s, 0, 0)).multiplyScalar(.7)).add(_c.set(0, .35, 0));
    bend.addScaledVector(dir, -bend.dot(dir)).normalize();
    const hh = Math.sqrt(Math.max(0, L * L - dd * dd / 4));
    const elbow = sh.clone().add(arm.pos).multiplyScalar(.5).addScaledVector(bend, hh);
    setLimb(arm.upper, sh, elbow, .78 * k); setLimb(arm.fore, elbow, arm.pos, .66 * k); arm.elbow.scale.setScalar(.95 * k); arm.fist.scale.setScalar(k);
    arm.elbow.position.copy(elbow); arm.elbow.lookAt(_w.copy(elbow).add(bend));
    arm.fist.position.copy(arm.pos); arm.fist.lookAt(_d.copy(arm.pos).add(arm.pos.clone().sub(elbow)));
    // claws open while gripping the wall, close into a fist to smash, grip the whip handle
    const tc = busy ? (b.atk.type === 'smash' && b.atk.ph !== 'wind' ? 1.5 : 1.2) : (i === 1 ? 1.2 : .55);
    arm.curl = damp(arm.curl, tc, 8, dt);
    arm.fingers.forEach(f => { f.f.rotation.x = arm.curl * .7; f.f2.rotation.x = arm.curl * .9; });
  });
  updateWhip(b);
  if (Math.abs(b.s - P.s) < 60) {
    for (let k = 0; k < 3; k++) { const e = b.m.emit[Math.random() * b.m.emit.length | 0]; flame(_a.copy(e).applyMatrix4(r.matrixWorld), 1.5, 1.6); }
    if (b.m.blade && b.m.blade.parent.parent.visible !== false && Math.random() < .6) flame(b.m.blade.localToWorld(_a.set(0, rand(-.45, .45), 0)), 1, 1.4);   // the sword burns
    if (Math.random() < .4) { _a.set(rand(-2, 2), rand(5, 7), rand(-2.4, -1.4)).applyMatrix4(r.matrixWorld); smoke.spawn(_a.x, _a.y, _a.z, rand(-.5, .5), rand(1.5, 3), rand(-.5, .5), rand(1.2, 2), .8, 2.6, [.1, .05, .05], [.2, .12, .12], -.3, .5); }
  }
}
// --- Shelob: the great spider of Cirith Ungol drops out of the webs and chases you down the pass ---
const shelob = { m: null, s: 0, x: 0, y: 0, state: 'hidden', t: 0, gait: 0 };
function makeShelob() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const hide = lam(0x17130f, { emissive: 0x060403 }), sheen = lam(0x2c2620), pale = lam(0x8a8270), SPH = new THREE.SphereGeometry(1, 14, 10);
  part(SPH, hide, body, 0, 2.7, -2.7, 2.3, 1.9, 2.9);                                        // the great swollen body
  for (const [x, z] of [[0, -1.2], [-.7, -2.2], [.7, -2.2], [0, -3.2], [-.5, -4], [.5, -4]]) part(SPH, pale, body, x, 4.4 - Math.abs(z + 2.6) * .3, z, .28, .1, .34);
  part(SPH, sheen, body, 0, 1.95, .45, 1.25, 1, 1.4);                                       // head
  const EYE = lam(0xd8ffb0, { emissive: 0x7ac050 }), eyes = [];
  for (const [x, y, z, r] of [[-.42, 2.5, 1.55, .17], [.42, 2.5, 1.55, .17], [-.2, 2.68, 1.62, .12], [.2, 2.68, 1.62, .12], [-.7, 2.25, 1.3, .12], [.7, 2.25, 1.3, .12], [-.16, 2.25, 1.8, .1], [.16, 2.25, 1.8, .1]]) eyes.push(part(SPH, EYE, body, x, y, z, r, r, r));
  const glow = glowSprite(0xb0ff80, 2.2, .75); glow.position.set(0, 2.45, 1.8); body.add(glow);
  for (const x of [-.32, .32]) { const f = part(GEO.cone, lam(0x0c0a08), body, x, 1.35, 1.65, .14, .8, .14); f.rotation.x = Math.PI * .85; }   // fangs
  const legs = [];
  [1.0, .45, -.15, -.75].forEach((z0, k) => { for (const side of [-1, 1]) legs.push({ side, z0, ph: (k % 2 ? Math.PI : 0) + (side > 0 ? Math.PI : 0), upper: part(GEO.cyl, hide, root, 0, 0, 0), lower: part(GEO.cyl, hide, root, 0, 0, 0) }); });
  root.scale.setScalar(1.45); root.visible = false; scene.add(root);
  const M = { root, body, legs, glow }; addSkin(M, 'shelob', body, root, [glow]); return M;
}
function poseShelob(dt, speed) {
  const sh = shelob, m = sh.m; sh.gait += dt * (1.2 + Math.abs(speed) * 1.5) * Math.sign(speed || 1);
  const hip = _a, knee = _b, foot = _c;
  for (const L of m.legs) {
    const ph = sh.gait + L.ph, sw = Math.sin(ph), lift = Math.max(0, Math.cos(ph));
    hip.set(L.side * .75, 2, L.z0);
    foot.set(L.side * (3.3 + Math.abs(L.z0) * .4), lift * .8 - sh.y / 1.45 * 0, L.z0 * 2 + sw * 1.1);
    knee.copy(hip).add(foot).multiplyScalar(.5); knee.x += L.side * .7; knee.y += 2.3;
    setLimb(L.upper, hip, knee, .17); setLimb(L.lower, knee, foot, .11);
  }
  m.body.position.y = Math.sin(sh.gait * 2) * .12; m.glow.material.opacity = .55 + Math.sin(T * 7) * .2;
}
function resetShelob() { shelob.state = 'hidden'; shelob.y = 0; if (shelob.m) shelob.m.root.visible = false; }
function updateShelob(dt) {
  const d = LV && LV.shelob, sh = shelob;
  if (!d || !sh.m) return;
  if (sh.state === 'hidden') {
    if (state === 'play' && !chase.done && P.s > d.r0 && P.s < d.r1) {
      chase.active = true; chase.s = P.s - 13; sh.state = 'drop'; sh.t = 0; sh.x = 0; sh.m.root.visible = true;
      cam.mode = 1; Music.mode = 1; S.roar(); cam.shake = .6; banner('SHELOB! RUN!!!', 1.8);
    } else return;
  }
  sh.t += dt;
  let spd = 0;
  if (sh.state === 'drop' || sh.state === 'chase') {
    if (sh.state === 'drop') { sh.y = lerp(16, 0, easeOut(sh.t / .9)); if (sh.t >= .9) { sh.state = 'chase'; cam.shake = Math.max(cam.shake, .7); S.smash(); } }
    if (state === 'play') {
      const gap = P.s - chase.s; spd = 7.2 + Math.max(0, gap - 9) * .6; chase.s += spd * dt;
      if (P.s < chase.s + 1.4) hurt('squash');
      if (P.s > d.r1) { chase.done = true; chase.active = false; sh.state = 'flee'; sh.t = 0; cam.mode = 0; Music.mode = gs.superT > 0 ? 2 : 0; S.roar(); banner('PHEW!'); }
    }
    sh.s = chase.s - 3.2; sh.x = damp(sh.x, clamp(P.x, -1.5, 1.5) * .6, 2, dt);
  } else if (sh.state === 'flee') {   // the light of the phial is too much for her: she backs away into the dark
    spd = -4; sh.s -= 4 * dt; sh.y = -Math.max(0, sh.t - 1.2) * 3;
    if (sh.t > 3) { resetShelob(); return; }
  }
  place(sh.m.root, sh.s, sh.x, sh.y);
  poseShelob(dt, state === 'play' || sh.state === 'flee' ? spd : 0);
  skinPlay(sh.m, Math.abs(spd) > .5 ? 'walk' : 'idle');
}

