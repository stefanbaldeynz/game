'use strict';
// =====================================================================
//  PLAYER
// =====================================================================
let cratesDirty = 0;
function bounce(v) { P.vy = inp.jump ? v * 1.22 : v; P.ground = false; P.jumpHeld = inp.jump; P.coyote = 0; P.dbl = false; }
function updatePlayer(dt) {
  if (LV.flight) { eagleMove(dt); return; }
  if (LV.wrath && !ancGround()) { if (ancOn()) ancFly(dt); else wrathMove(dt); P.invT -= dt; KH.invT -= dt; KH.guardT -= dt; KH.guardCD -= dt; KH.magicCD -= dt; KH.comboT -= dt; KH.rollT = 0;   /* (khMove, which runs these down on foot, isn't run aboard) */ if (KH.hp < (WR.hp0 ?? KH.hp)) WR.hurts = (WR.hurts || 0) + 1; WR.hp0 = KH.hp; WR.low = Math.min(WR.low ?? 999, KH.hp); if (khOn()) khInput(dt); return; }   // (Vingilot, round Ancalagon: attack, magic and guard still go through the Kingdom Hearts commands, which turn them into the Silmaril and the roll)
  if (LV.deeping && !DEEP.blown) { inp.x = inp.z = 0; inp.spinP = false; }   // (the Deeping Wall's scene: hands off until it goes up)
  if (BOW.aim && bowAny()) { const sp_ = bowU() ? .95 : 1.4; BOW.cx = clamp(BOW.cx + inp.x * sp_ * dt, -.97, .97); BOW.cy = clamp(BOW.cy + inp.z * sp_ * dt, -.7, .94); inp.x = inp.z = 0; }   // (taking aim: W A S D move the sight, and Gandalf stands)
  let ix = inp.x, iz = inp.z;
  if (cam.m > .5) ix = -ix;
  if (LV.arena) {
    // free movement under the overhead camera: up is towards the Tower, so turn the stick into along-the-ring / across-the-ring
    const th = P.s / R, wx = ix, wz = -iz;
    const vt = -wx * Math.sin(th) + wz * Math.cos(th), vn = wx * Math.cos(th) + wz * Math.sin(th);
    ix = -vn; iz = vt;
  }
  if (LV.duel && gBusy()) { duel.mash = inp.spinP || inp.jumpP; inp.x = inp.z = 0; inp.jumpP = inp.spinP = inp.fireP = false; }
  if (LV.duel && duel.wk) cam.yaw = Math.atan2(duel.wk.x - P.x, duel.wk.s - P.s);   // move relative to him: forward closes in, sideways circles
  if (LV.roam) {
    // open country: the stick moves you relative to the camera, which swings round behind you as you go
    const c = Math.cos(cam.yaw), sn = Math.sin(cam.yaw), ds = iz * c - ix * sn, dx = iz * sn + ix * c; ix = dx; iz = ds;
  }
  const len = Math.hypot(ix, iz); if (len > 1) { ix /= len; iz /= len; }
  const acc = P.ground ? ACC : AIR;
  if (LV.ride) {
    // Shadowfax gallops on by himself: steer, push on to go faster, pull back to steady him
    if (LV.race && RACE.cut) { inp.x = inp.z = 0; ix = 0; inp.jumpP = inp.spinP = inp.fireP = false; }   // (the Ford's scene: he reins in)
    P.vs = approach(P.vs, LV.race && RACE.cut ? 0 : RIDE_V + inp.z * 3.4, (P.ground ? 16 : 6) * dt);
    P.vx = approach(P.vx, ix * 6.8, (P.ground ? 46 : 24) * dt);
    if (!(LV.race && RACE.cut)) P.heading = damp(P.heading, Math.atan2(P.vx, Math.max(4, P.vs)) * .8, 10, dt);
  } else {
    if (P.launchT > 0 && !P.ground) P.launchT -= dt;   // thrown by a web spring: the throw carries him, whatever the stick says
    else { P.launchT = 0; const run = RUN * (HERO === 'sora' ? (P.glide ? SORA_RUN * SORA_GLIDE.speed : SORA_RUN) : 1); P.vs = approach(P.vs, iz * run, acc * dt); P.vx = approach(P.vx, ix * run, acc * dt); }
    if (len > .1) { const th = Math.atan2(ix, iz); P.heading += angDiff(P.heading, th) * (1 - Math.exp(-16 * dt)); }
  }
  if (inp.jumpP) P.jumpBuf = .14; else P.jumpBuf -= dt;
  P.coyote = P.ground && !P.slideV ? .1 : P.coyote - dt;   // (no jumping off rock too steep to stand on: it would hop you up a cliff)
  if (P.jumpBuf > 0 && P.coyote > 0) { P.vy = JUMP_V * (HERO === 'sora' ? SORA_JUMP : 1); P.ground = false; P.coyote = 0; P.jumpBuf = 0; P.jumpHeld = true; S.jump(); dustAt(P.s, P.x, P.y, 5); }
  else if (inp.jumpP && !P.ground && !P.dbl && P.airT > .06) {
    // double jump: a second boost in mid-air with a twirl and a puff of dust
    P.vy = JUMP_V * .9 * (HERO === 'sora' ? SORA_JUMP : 1); P.dbl = true; P.jumpHeld = true; P.jumpBuf = 0; P.flip = .4; S.dbl();
    dustAt(P.s, P.x, P.y, 8); sparks(tw(P.s, P.x, P.y + .3), 10, 3, [1, 1, 1], [.8, .9, 1], .12);
  }
  P.flip -= dt;
  if (P.jumpHeld && !inp.jump && P.vy > 0) { P.vy *= .45; P.jumpHeld = false; }
  if (P.vy <= 0) P.jumpHeld = false;
  P.spinCD -= dt; P.fireCD -= dt; P.fireAnim -= dt; P.invT -= dt;
  if (P.spinT > 0) { P.spinT -= dt; if (P.spinT <= 0) P.spinCD = .18; }
  if (BOW.aim && bowAny() && !khOn()) { if (inp.fireP || inp.spinP || hit.KeyK) bowShoot(); inp.fireP = inp.spinP = false; }   // (with the bow up on the first levels: any attack looses an arrow)
  if (LV.duel) { if (inp.spinP) duelSwing(); if (inp.fireP) duelPush(); }
  else if (khOn()) khInput(dt);
  else if (inp.spinP && P.spinT <= 0 && P.spinCD <= 0) { P.spinT = .5; P.spinId = (P.spinId || 0) + 1; S.spin(); }
  if (!LV.duel && !khOn() && inp.fireP && P.fireCD <= 0) fireRocket();
  if (khOn()) khMove(dt);
  P.vy = Math.max(P.vy - GRAV * dt * (khOn() && KH.hover > 0 ? .12 : 1), -32);
  P.glide = HERO === 'sora' && !P.ground && P.dbl && inp.jump && P.vy < 0 && !(khOn() && KH.atk) && !LV.ride;   // (Sora's Glide: after the Aerial Dodge, hold jump as he falls)
  if (P.glide) P.vy = Math.max(P.vy, -SORA_GLIDE.fall);
  // in the courtyard the ring is small, so a step along it has to be scaled to its radius here
  moveH('s', P.vs * dt * (LV.arena ? R / Math.max(2, R - P.x) : 1)); moveH('x', P.vx * dt);
  const wasGround = P.ground, fallV = P.vy;
  const lands = [], bonks = [];
  moveV(P.vy * dt, lands, bonks);
  if (P.ground && !wasGround && fallV < -9) { S.land(); dustAt(P.s, P.x, P.y, 6); }
  for (const c of lands) crateLand(c);
  for (const c of bonks) crateBonk(c);
  if (P.ground) { P.airT = 0; P.dbl = false; } else P.airT += dt;
  terrSlide(dt);
  // spin attacks
  if (P.spinT > 0) for (const c of crates) if (c.alive && (LV.arena ? hd(c.s, c.x, P.s, P.x) < 1.4 : Math.abs(c.s - P.s) < 1.25 && Math.abs(c.x - P.x) < 1.25) && P.y + PH > c.y && P.y < c.y + 1.1) spinCrate(c);
  // apples
  const ay = LV.ride ? 1.3 : .7, ar = LV.ride ? 1.1 : .8;
  for (const a of apples) if (a.alive && (LV.arena ? hd(a.s, a.x, P.s, P.x) < ar : Math.abs(a.s - P.s) < ar && Math.abs(a.x - P.x) < ar) && Math.abs(a.y - (P.y + ay)) < 1.1) { a.alive = false; collectApple(tw(a.s, a.x, a.y)); }
  // barricades of stakes
  for (const k of spikes) if (Math.abs(P.s - k.s) < .3 + PR && P.x + PR > k.x0 && P.x - PR < k.x1 && P.y < 1.05) { hurt('hit'); break; }
  if (P.y < -7 && !KH.cut) die('fall');   // (not while the bridge breaks under you)
  if (LV.door && P.s > END_S - 1.7 && state === 'play') startWin();
  if (P.ground && P.standOn && P.standOn.kind === 'floor') P.safe = { s: P.s, x: P.x, y: P.y };
}
function moveH(ax, d) {
  if (!d) return;
  if (TERR) { const was = terrainAt(P.s, P.x); P[ax] += d; const now = terrainAt(P.s, P.x), up = now - Math.max(P.y, was);
    if (up > .55 || up > .02 && now - was > Math.abs(d) * terrSteep(P.s, P.x)) { P[ax] -= d; if (ax === 's') P.vs = 0; else P.vx = 0; return; } P[ax] -= d; }   // (a step, or ground no steeper than you can walk up, however fast the frames come)
  P[ax] += d;
  if (DECK && P.ground) { const dk = deckAt(P.s, P.x, P.y + .9); if (dk > P.y) P.y = dk; }   // (the seams between walkway pieces can be a step up)   // up a walkway's ramp, or onto its edge
  for (const b of solidsNear(P.s, P.x)) {
    if (!b.on || P.s + PR <= b.s0 || P.s - PR >= b.s1 || P.x + PR <= b.x0 || P.x - PR >= b.x1 || P.y + PH <= b.y0 || P.y >= b.y1 - 1e-4) continue;
    if (b.kind === 'crate' && b.ref.type === 'n') { crateExplode(b.ref); continue; }
    // Shadowfax charges straight through crates (TNT included, so mind those)
    if (LV.ride && b.kind === 'crate' && b.ref.type !== 'i' && b.ref.type !== 'ib') { if (b.ref.type === 't') crateExplode(b.ref); else breakCrate(b.ref); continue; }
    if ((P.ground || (LV.stepUp && P.vy <= .1)) && b.y1 - P.y <= .36 && b.kind !== 'crate') { P.y = b.y1; continue; }   // (LV.stepUp: bridges and stairs of many small steps, so the moment between two of them isn't a wall)
    if (ax === 's') { P.s = d > 0 ? b.s0 - PR - 1e-4 : b.s1 + PR + 1e-4; P.vs = 0; }
    else { P.x = d > 0 ? b.x0 - PR - 1e-4 : b.x1 + PR + 1e-4; P.vx = 0; }
  }
}
// how steep ground you can walk up (rise over run): rock ('c', the cliffs) no steeper than 45 degrees; anything else as steep as a step taken at 60 frames a second always let you
const TERR_STEEP = { rock: 1, other: 3.5 };
function terrSteep(s, x) { const T_ = TERR, g = T_.g; if (!g) return TERR_STEEP.other; const q = T_.sc || 1, i = clamp(Math.round(T_.cx - x / q), 0, T_.w - 1), j = clamp(Math.round(T_.cy - s / q), 0, T_.h - 1); return g[j * T_.w + i] === 'c' ? TERR_STEEP.rock : TERR_STEEP.other; }
// standing on ground too steep for it, you slide down it, faster and faster, and can't jump off it until you're down
function terrSlide(dt) {
  if (!TERR || !P.ground || P.standOn !== TERR_FLOOR || LV.ride || LV.flight || P.y > terrainAt(P.s, P.x) + .08) { P.slideV = 0; return; }   /* (on a walkway or a bridge over it, the ground's slope doesn't matter) */
  const e = .45, gs_ = terrainAt(P.s + e, P.x) - terrainAt(P.s - e, P.x), gx = terrainAt(P.s, P.x + e) - terrainAt(P.s, P.x - e), sl = Math.hypot(gs_, gx) / (2 * e);
  if (sl < terrSteep(P.s, P.x) + .25) { P.slideV = 0; return; }
  P.slideV = Math.min((P.slideV || 0) + 26 * dt, 13); const k = P.slideV * dt / (sl * 2 * e); moveH('s', -gs_ * k); moveH('x', -gx * k);
}
function moveV(d, lands, bonks) {
  const prevY = P.y; P.y += d; P.ground = false; P.standOn = null;
  for (const b of solidsNear(P.s, P.x)) {
    if (!b.on || P.s + PR <= b.s0 || P.s - PR >= b.s1 || P.x + PR <= b.x0 || P.x - PR >= b.x1 || P.y + PH <= b.y0 || P.y >= b.y1) continue;
    if (b.kind === 'crate' && b.ref.type === 'n') { crateExplode(b.ref); continue; }
    if (d <= 0 && prevY >= b.y1 - .35) { P.y = b.y1; P.vy = 0; P.ground = true; P.standOn = b; if (b.kind === 'crate') lands.push(b.ref); }
    else if (d > 0 && prevY + PH <= b.y0 + .05) { P.y = b.y0 - PH; P.vy = 0; if (b.kind === 'crate') bonks.push(b.ref); }
  }
  // a walkway: land on it, and keep to it walking down its ramps
  if (DECK && !P.ground) { const dk = deckAt(P.s, P.x, prevY + .45); if (dk > NO_DECK && d <= 0 && (P.y <= dk || (P.airT < .12 && P.y - dk < .45))) { P.y = dk; P.vy = 0; P.ground = true; P.standOn = TERR_FLOOR; } }
  if (TERR && P.ground && P.standOn === TERR_FLOOR && DECK) { const tg = terrainAt(P.s, P.x); if (P.y < tg) P.y = tg; }   // (a walkway never takes you under the ground)
  if (TERR && !P.ground) { const tg = terrainAt(P.s, P.x); if (P.y <= tg || (d <= 0 && P.airT < .12 && P.y - tg < .45)) { P.y = tg; if (P.vy <= 0) { P.vy = 0; P.ground = true; P.standOn = TERR_FLOOR; } } }
}
const TERR_FLOOR = { kind: 'floor' };
function dustAt(s, x, y, n) { if (gfxOn("hitLights")) return gfxDust(s, x, y, n);   /* (dust the colour of the ground: src/60-graphics.js) */ tw(s, x, y + .1, _a); for (let i = 0; i < n; i++) smoke.spawn(_a.x + rand(-.3, .3), _a.y, _a.z + rand(-.3, .3), rand(-1.2, 1.2), rand(.3, 1), rand(-1.2, 1.2), rand(.4, .7), .35, .9, CDUST, CDUST, 0, 3); }
function hurt(kind) { if (LV && LV.khl && kind !== 'squash' && state === 'play') { if (P.invT > 0 || KH.invT > 0) return; khHurt(kind === 'burn' ? 22 : 18, { s: P.s + Math.cos(P.heading), x: P.x + Math.sin(P.heading) }, { unblock: kind === 'burn', kb: 5 }); return; } die(kind); }   // (with Kingdom Hearts' fighting, a blow costs HP)
function die(kind) {
  if (state !== 'play') return;
  if (cheats.god) {
    // QA invincibility: nothing hurts, and falling just puts you back on the last solid ground
    if (kind === 'fall') { gs.falls = (gs.falls || 0) + 1; if (AUTORUN && gs.falls < 12) console.log('autorun fall at', P.s.toFixed(1), P.x.toFixed(1), P.y.toFixed(1));
      let sf = P.safe || gs.cp;
      // on horseback you can't stop, so put the rider across the gap rather than back on the brink of it
      if (LV.ride) { const nx = solids.filter(b => b.kind === 'floor' && b.s0 > sf.s + .5).sort((a, b) => a.s0 - b.s0)[0]; if (nx) sf = { s: nx.s0 + 1, x: clamp(P.x, nx.x0 + .5, 3), y: nx.y1 }; }
      P.s = sf.s; P.x = sf.x; P.y = sf.y + .05; P.vs = P.vx = P.vy = 0; P.invT = 1; cam.snap = true; }
    return;
  }
  if (kind !== 'fall') {
    if (P.invT > 0 || gs.superT > 0) return;
    if (gs.phial > 0) { gs.phial--; P.invT = 1.8; S.hurt(); sparks(tw(P.s, P.x, P.y + 1), 20, 5, [.7, .9, 1], [1, 1, 1]); cam.shake = .3; return; }
  }
  state = 'dying'; dieT = 0; dieKind = kind; P.vs = P.vx = 0; P.spinT = 0;
  if (kind === 'fall') S.fall(); else S.die();
  if (kind === 'burn') { hob.meshes.forEach(m => m.material = CHAR); puff(tw(P.s, P.x, P.y + .8), 10, 1); }
  if (kind === 'squash') cam.shake = .7;
}
function updateDying(dt) {
  dieT += dt;
  if (dieKind === 'fall') { P.vy -= GRAV * dt; P.y += P.vy * dt * .6; }
  if (dieKind === 'burn' && dieT > .9 && dieT < 1.4) puff(tw(P.s, P.x, P.y + .3), 1, .6);
  if (dieKind === 'hit' && Math.random() < .5) { tw(P.s, P.x, P.y + .5, _a); const a = T * 6; fx.spawn(_a.x + Math.cos(a) * .4, _a.y + .3, _a.z + Math.sin(a) * .4, 0, 0, 0, .2, .2, .1, CSPK, CSPK); }
  if (dieT > 1.7 && iris.mode !== 'close') { iris.mode = 'close'; iris.t = 0; }
  if (iris.mode === 'close' && iris.t >= .5) {
    gs.lives--;
    if (gs.lives < 0) { state = 'gameover'; showScreen('sOver'); iris.mode = 'shut'; Music.mode = 0; return; }
    respawn(false);
  }
}
function startGame(li = 0) {
  initAudio(); showScreen(null);
  for (const k in hit) hit[k] = false;
  newGame(li); hudT = 4;
}

// =====================================================================
//  CRATES
// =====================================================================
function crateCenter(c) { return tw(c.s, c.x, c.y + .5); }
function crateLand(c) {
  if (!c.alive) return;
  switch (c.type) {
    case 'bo': c.bounces++; c.squash = .6; collectApple(crateCenter(c)); bounce(14.5); S.bounce(); if (c.bounces >= 5) breakCrate(c); break;
    case 'ib': c.squash = .6; bounce(15.5); S.bounce(); break;
    case 'i': break;
    case 't': if (!c.fuse) { c.fuse = 3.01; S.beep(); } bounce(10.5); break;
    case 'n': crateExplode(c); break;
    default: breakCrate(c); bounce(10); S.stomp();
  }
}
function crateBonk(c) {
  if (!c.alive) return;
  if (c.type === 'i' || c.type === 'ib') return;
  if (c.type === 't') { if (!c.fuse) { c.fuse = 3.01; S.beep(); } return; }
  if (c.type === 'n') { crateExplode(c); return; }
  if (c.type === 'bo') { c.squash = .5; c.bounces++; collectApple(crateCenter(c)); if (c.bounces >= 5) breakCrate(c); return; }
  breakCrate(c);
}
function spinCrate(c) {
  if (c.type === 'i' || c.type === 'ib') return;
  if (c.type === 't' || c.type === 'n') { crateExplode(c); return; }
  breakCrate(c);
}
function breakCrate(c, quiet) {
  if (!c.alive) return;
  c.alive = false; c.brokenT = gs.time; c.box.on = false; c.mesh.visible = false; cratesDirty = 2;
  const p = crateCenter(c);
  if (c.type !== 'i' && c.type !== 'ib') { gs.crates++; hudT = 3; }
  if (!quiet) S.crate();
  for (let i = 0; i < 9 && debris.length < DEB_MAX; i++) debris.push({ p: p.clone().add(new V3(rand(-.4, .4), rand(-.3, .4), rand(-.4, .4))), v: new V3(rand(-4, 4), rand(3, 8), rand(-4, 4)), r: new V3(rand(0, 6), rand(0, 6), rand(0, 6)), rv: new V3(rand(-12, 12), rand(-12, 12), rand(-12, 12)), life: rand(.8, 1.3) });
  puff(p, 4, .8, CDUST);
  switch (c.type) {
    case 'b': collectApple(p); break;
    case 'q': case 'bo': for (let i = 0; i < 5 - (c.type === 'bo' ? c.bounces : 0); i++) collectApple(p, i * .07); break;
    case 'l': gs.lives++; hudT = 3; S.oneUp(); banner('1 UP!'); break;
    case 'su': khSpirit(); break;   // (the Summon crate: a guardian spirit, a spare life)
    case 'p': gainPhial(); break;
    case 'r': gs.rockets += 5; hudT = 3; S.check(); break;
    case 'c': gs.cp = { s: c.s, x: c.x, y: groundBelow(c.s, c.x, c.y + .1), t: gs.time, deaths: 0 }; S.check(); banner('CHECKPOINT!'); sparks(p, 30, 6, [1, 1, 1], [.6, .8, 1]); break;
  }
}
function crateExplode(c) {
  if (!c.alive) return;
  breakCrate(c, true);
  const p = crateCenter(c);
  if (c.type === 'n') { for (let i = 0; i < 30; i++) fx.spawn(p.x, p.y, p.z, rand(-6, 6), rand(0, 8), rand(-6, 6), rand(.4, .8), 1, .2, [.7, 1, .4], [.1, .5, .05], 3, 3); }
  explosion(p, 1.1); S.boom();
  blastAt(c.s, c.x, c.y + .5, 2.4, c);
}
function blastAt(s, x, y, r, src) {
  if (state === 'play' && Math.hypot(P.s - s, P.x - x) < r && Math.abs(P.y + .6 - y) < r) die('burn');
  for (const o of crates) if (o.alive && o !== src && Math.hypot(o.s - s, o.x - x) < r - .2 && Math.abs(o.y + .5 - y) < r) {
    if (o.type === 't' || o.type === 'n') { o.fuse = Math.min(o.fuse || 9, .15); if (o.type === 'n') o.chain = .15; }
    else if (o.type !== 'i' && o.type !== 'ib') breakCrate(o);
  }
  for (const o of orcs) if (isOrcLive(o) && Math.hypot(o.s - s, o.x - x) < r + .3) killOrc(o, 'blast');
}
function updateCrates(dt) {
  for (const c of crates) {
    if (!c.alive) continue;
    if (LV.loop) { const k = Math.round((P.s - c.s) / CIRC); if (k) { c.s += k * CIRC; c.box.s0 += k * CIRC; c.box.s1 += k * CIRC; c.y0 = c.y; } }
    if (c.squash > 0) c.squash = Math.max(0, c.squash - dt * 4);
    if (c.type === 'n') { c.jig -= dt; if (c.jig < -rand(.6, 2)) c.jig = .12; if (c.chain !== undefined && c.chain > 0) { c.chain -= dt; if (c.chain <= 0) { c.chain = undefined; crateExplode(c); continue; } } }
    if (c.type === 't' && c.fuse > 0) {
      const before = Math.ceil(c.fuse); c.fuse -= dt; const after = Math.ceil(c.fuse);
      if (after !== before && after > 0) S.beep();
      c.mesh.material = CRATE_MATS.t[clamp(after, 0, 3)];
      if (c.fuse <= 0) { crateExplode(c); continue; }
    }
    if (cratesDirty > 0 && !c.float) {
      const sup = groundBelow(c.s, c.x, c.y + .01, c.box);
      if (sup < c.y - .001) { c.vy -= 30 * dt; c.y = Math.max(sup, c.y + c.vy * dt); if (c.y === sup) c.vy = 0; } else c.vy = 0;
    }
    if (Math.abs(c.s - P.s) < 80) syncCrate(c);
  }
  cratesDirty = Math.max(0, cratesDirty - dt);
  // debris
  const M4 = _m4;
  for (let i = debris.length - 1; i >= 0; i--) { const d = debris[i]; d.life -= dt; if (d.life <= 0) { debris.splice(i, 1); continue; } d.v.y -= 20 * dt; d.p.addScaledVector(d.v, dt); d.r.addScaledVector(d.rv, dt); }
  for (let i = 0; i < DEB_MAX; i++) {
    const d = debris[i];
    if (d) M4.compose(d.p, _q.setFromEuler(_e.set(d.r.x, d.r.y, d.r.z)), _sc.setScalar(Math.min(1, d.life * 3))); else M4.makeScale(0, 0, 0);
    debMesh.setMatrixAt(i, M4);
  }
  debMesh.instanceMatrix.needsUpdate = true;
}
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _sc = new V3();
function updateApples() {
  let n = 0;
  for (const a of apples) {
    if (LV.loop) a.s += Math.round((P.s - a.s) / CIRC) * CIRC;
    if (!a.alive || Math.abs(a.s - P.s) > 70 || n >= APPLE_MAX) continue;
    tw(a.s, a.x, a.y + Math.sin(T * 3 + a.s) * .08, _a);
    _m4.compose(_a, _q.setFromEuler(_e.set(0, T * 3.5 + a.s, 0)), _sc.set(1, 1.1, 1));
    appleMesh.setMatrixAt(n, _m4); leafMesh.setMatrixAt(n, _m4); n++;
  }
  appleMesh.count = leafMesh.count = n;
  appleMesh.instanceMatrix.needsUpdate = leafMesh.instanceMatrix.needsUpdate = true;
}
function gainPhial() {
  gs.phial = Math.min(3, gs.phial + 1); S.phial();
  if (gs.phial === 3) { gs.superT = 12; Music.mode = Math.max(Music.mode, 2); banner('INVINCIBLE!'); }
}

// --- flying apples to the HUD ---
const flies = [];
function collectApple(wp, delay = 0) {
  S.apple(); hudT = 3.2;
  const v = wp.clone().project(camera), r = canvas.getBoundingClientRect();
  const el = document.createElement('img'); el.src = APPLE_URL; el.className = 'fly'; el.style.display = 'none'; document.body.appendChild(el);
  flies.push({ el, x0: r.left + (v.x * .5 + .5) * r.width, y0: r.top + (-v.y * .5 + .5) * r.height, t: -delay });
}
function updateFlies(dt) {
  const tr = document.getElementById('iApple').getBoundingClientRect();
  for (let i = flies.length - 1; i >= 0; i--) {
    const f = flies[i]; f.t += dt * 2.3;
    if (f.t < 0) continue;
    f.el.style.display = 'block';
    const u = easeIn(f.t), x = lerp(f.x0, tr.left + tr.width / 2, u), y = lerp(f.y0, tr.top + tr.height / 2, u) - Math.sin(u * Math.PI) * 60;
    f.el.style.transform = `translate(${x - 16}px,${y - 16}px) scale(${1 - u * .3})`;
    if (f.t >= 1) {
      f.el.remove(); flies.splice(i, 1);
      gs.apples++; gs.appleTotal++; bumpHud('nApple');
      if (gs.apples >= 100) { gs.apples -= 100; gs.lives++; S.oneUp(); banner('1 UP!'); }
    }
  }
}

