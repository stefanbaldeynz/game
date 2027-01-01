'use strict';
// =====================================================================
//  EREBOR: the dragon. Level 1, on the ramparts before the Gate: Gandalf with a bow on the wall-walk, the dragon wheeling
//  over the valley (K looses an arrow: it flies at the dragon only if he's in front of you, and he's quick: loose when he
//  hangs or comes at you). Level 2, in the treasure hall under the Mountain, the Kingdom Hearts way, among hills of gold.
//  With your own models Smaug wears Battle for Middle-earth's dragon (Rise of the Witch-king's Drogoth), else a built one.
// =====================================================================
function makeDrogoth() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const SC = lam(0x6a2a1a, { emissive: 0x1a0604 }), BEL = lam(0xb8884a, { emissive: 0x201004 }), WG = lam(0x4a1a12, { side: THREE.DoubleSide, emissive: 0x100402 }), HN = lam(0xd8c8a0);
  part(GEO.sph, SC, body, 0, 2.6, 0, 1.6, 1.4, 3.4); part(GEO.sph, BEL, body, 0, 2.2, .4, 1.3, 1, 2.6);
  const neck = new THREE.Group(); neck.position.set(0, 3.2, 2.8); body.add(neck); part(GEO.sph, SC, neck, 0, .8, 1.2, .6, .6, 1.8); neck.rotation.x = -.5;
  const head = new THREE.Group(); head.position.set(0, 1.4, 2.8); neck.add(head); part(GEO.sph, SC, head, 0, 0, .4, .7, .55, 1.3);
  for (const sx of [-1, 1]) { part(GEO.cone, HN, head, sx * .35, .5, -.3, .1, .9, .1).rotation.x = -1; part(GEO.sph, bas(0xffb020), head, sx * .32, .2, .9, .1, .08, .08); }
  const jaw = new THREE.Group(); jaw.position.set(0, -.2, .2); head.add(jaw); part(GEO_BOX, SC, jaw, 0, -.15, .8, .8, .25, 1.4);
  const mouth = glowSprite(0xff8a20, 2, 0); mouth.position.set(0, -.2, 1.6); head.add(mouth);
  const wings = [-1, 1].map(sx => { const w = new THREE.Group(); w.position.set(sx * 1.2, 3.4, .6); body.add(w); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, sx * 7, .6, -1, sx * 5, 0, -4, 0, 0, -2.6, sx * 7, .6, -1, sx * 5, 0, -4], 3)); g.computeVertexNormals(); w.add(new THREE.Mesh(g, WG)); part(GEO.cyl, SC, w, sx * 3.5, .3, -.5, .15, 7.2, .15).rotation.z = Math.PI / 2; return w; });
  const tail = new THREE.Group(); tail.position.set(0, 2.5, -3.2); body.add(tail); for (let k = 0; k < 5; k++) part(GEO.sph, SC, tail, 0, -k * .1, -k * 1.3, .9 - k * .15, .8 - k * .14, 1.1);
  const legs = [[-1, 1.6], [1, 1.6], [-1, -1.4], [1, -1.4]].map(([sx, z]) => { const l = new THREE.Group(); l.position.set(sx * 1.1, 2, z); body.add(l); part(GEO.cyl, SC, l, 0, -.9, 0, .35, 1.8, .35); return l; });
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(3, 16), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .4, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
  root.visible = shadow.visible = false; scene.add(root);
  const M = { root, body, neck, head, jaw, mouth, wings, tail, legs, shadow }; addSkin(M, 'dragon', body, root, [mouth]); if (M.skin) M.skin.temp = true; return M;
}
// each frame: wings beat (built dragon), the jaw opens to breathe, the mouth glows
function drDraw(b, dt, fly, open) {
  const m = b.m; place(m.root, b.s, b.x, b.y, b.h); m.root.rotation.z = b.bank || 0; m.body.rotation.x = b.pitch || 0;
  b.flap = (b.flap || 0) + dt * (fly ? 5 : 1.2); m.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (fly ? Math.sin(b.flap) * .6 : .9); });
  m.jaw.rotation.x = damp(m.jaw.rotation.x, open ? .7 : .05, 10, dt); m.mouth.material.opacity = open ? .9 : .15; { const mp = skinMouth(m); if (mp) { m.root.updateMatrixWorld(true); m.mouth.position.copy(m.head.worldToLocal(mp)); } }
  const gy = b.ground ?? 0; tw(b.s, b.x, gy + .05, m.shadow.position); m.shadow.scale.setScalar(Math.max(.3, 1.4 - (b.y - gy) * .03)); m.shadow.material.opacity = clamp(.5 - (b.y - gy) * .012, .08, .5);
  if (b.flash > 0) m.root.traverse(o => { if (o.isMesh && o.material.emissive) o.material.emissive.setHex(0x803020); }); else if (b.flashWas) m.root.traverse(o => { if (o.isMesh && o.material.emissive) o.material.emissive.setHex(0x1a0604); }); b.flashWas = b.flash > 0;
}
// the mouth: with your own model, out along its head from the jaw bone (BAT_HEAD to BAT_JAW), not the hidden built head's place
function skinMouth(M, k = .9) {
  const K = M && M.skin; if (!K || !K.obj) return null;
  if (K.mb === undefined) { K.mb = null; let h = null, j = null; K.obj.traverse(o => { if (/^BAT_HEAD$/i.test(o.name)) h = o; if (/^BAT_JAW$/i.test(o.name)) j = o; }); if (h && j) K.mb = [h, j]; }
  if (!K.mb) return null; const h = K.mb[0].getWorldPosition(new V3()), j = K.mb[1].getWorldPosition(new V3()); return j.clone().add(j.sub(h).multiplyScalar(k));
}
const drMouth = b => skinMouth(b.m) || b.m.head.localToWorld(new V3(0, -.2, 1.8));
// his fire: a stream from the mouth onto the marked ground (drawn as many small flames)
function drBreathFx(b, to) { const from = drMouth(b); for (let k = 0; k < 4; k++) { const t = Math.random(), p = from.clone().lerp(to, t); bfire(p.add(_a.set(rand(-.6, .6), rand(-.6, .6), rand(-.6, .6))), 1 + t * 1.6, .4); } }

// ---------- level 1: the ramparts ----------

function ereborLayout() {
  const N = 121, C = 60, hs = new Float32Array(N * N), g = new Array(N * N).fill('g');
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, s = C - j, x = C - i; let y = Math.sin(s * .13) * Math.cos(x * .1) * .4 + (Math.sin(s * .08) * Math.cos(x * .06) * 2.5 + 2.5) * ss(-12, -30, s);   // (the valley rolls away south to Dale)
    if (s > 7) y += Math.min(80, (s - 7) * 3.2) * (1 - ss(10, 4, Math.abs(x)) * ss(16, 9, s)) + Math.sin(x * .3 + s * .2) * 1.5 * ss(8, 14, s);   // (the Mountain's face, the Gate cut into it)
    hs[k] = y; g[k] = s > 9 ? 'c' : 'g';
  }
  const { WALK } = ER, blocks = [];
  blocks.push([-2.5, 2.5, ER.X0, ER.X1, WALK, 'floor', -30]);
  blocks.push([-3.3, -2.5, ER.X0, ER.X1, WALK + 3.5, 'wall', -30], [2.5, 3.3, ER.X0, ER.X1, WALK + 3.5, 'wall', -30]);
  blocks.push([-3.3, 3.3, ER.X0 - 1, ER.X0, WALK + 8, 'wall', -30], [-3.3, 3.3, ER.X1, ER.X1 + 1, WALK + 8, 'wall', -30]);
  const deck = newDeck(-3, ER.X0, Math.ceil(ER.X1 - ER.X0) + 1, 7); for (let j = 0; j < 7; j++) for (let i = 0; i < deck.w; i++) deckPut(deck, j * deck.w + i, WALK);   // (so the orcs can stand on the wall too)
  return { field: [-60, 30, -58, 58], start: [0, 10], deck, terrain: { w: N, h: N, hs, cx: C, cy: C, sea: -999, g },
    layout: { blocks, plazas: [{ s: 0, x: 0, y: WALK, r: 58, waves: [['D']], title: 'THE RAMPARTS OF EREBOR', boss: true, last: true, breach: [0, 0], bossHp: 900, noAdds: true }] } };
}
function ereborContent(L) {

  for (const [k, x] of [['q', -34], ['b', -14], ['su', 15], ['q', 34], ['b', 40]]) addCrate(k, 0, x, 0, ER.WALK + 2);
}
function buildErebor(L, TH) {
  const T_ = L.terrain, first = scene.children.length, sky = TH.env, W = ER.WALK;
  const rockM = surf(TX.rock, { sky, vc: true, color: 0x9a948a, rough: .85, bump: 3, tri: 4 });
  groundMesh(T_, TX.rock, (k, sl, y) => k === 'c' || sl > 1.5 ? [.62, .6, .58] : [.5, .56, .36], 6, () => rockM);
  wideFloor(TX.rock, 0x4a4842, 90, -3, 900);   // (well under the valley floor: no flicker where they meet)
  const st = surf(TX.hdStone || TX.rock, { sky, color: 0xb0a898, rough: .8, bump: 3, tri: 3 }), dark = lam(0x14100c);
  // the wall: its face, the walk, merlons along both sides; towers astride the walk with a passage through
  stoneBox([[...tw(0, 0, W / 2).toArray(), ER.X1 - ER.X0, W, 7.6]].map(([x, y, z, a, b, c]) => [x, y, z, a, b, c, 0]), st);
  const merl = []; for (let x = ER.X0 + .8; x < ER.X1; x += 1.6) for (const s of [-2.9, 2.9]) { const q = tw(s, x, W + .6); merl.push([q.x, q.y, q.z, .9, 1.2, .5, 0]); }
  stoneBox(merl, st);
  for (const tx of ER.TOWERS) {
    { const f = tw(-3.7, tx, (ER.TOP + 1) / 2); part(GEO_BOX, st, scene, f.x, f.y, f.z, 7, ER.TOP + 1, .8); for (const sx of [-1, 1]) { const p = tw(3.7, tx + sx * 3, (ER.TOP + 1) / 2); part(GEO_BOX, st, scene, p.x, p.y, p.z, .9, ER.TOP + 1, .9); } }   // (a gatehouse astride the walk: its wall on the valley side, two posts on the Mountain side, the walk running through)
    const lid = tw(0, tx, W + 3.4 + (ER.TOP - W - 3.4) / 2); part(GEO_BOX, st, scene, lid.x, lid.y, lid.z, 6.8, ER.TOP - W - 3.4, 7);
    for (let k = 0; k < 4; k++) for (const [ds, dx] of [[-3.2, -3 + k * 2], [3.2, -3 + k * 2]]) { const p = tw(ds, tx + dx, ER.TOP + .6); part(GEO_BOX, st, scene, p.x, p.y, p.z, .8, 1.2, .5); }
    if (PROPS.dbtower && tx === 0) propOne('dbtower', 6, 0, 0, 0, 30, 'h');
  }
  // the Gate in the Mountain, the two great kings carved either side of it
  if (!(PROPS.dbwallgate && propOne('dbwallgate', 10, 0, 0, Math.PI, 18))) { const q = tw(10, 0, 6); part(GEO_BOX, dark, scene, q.x, q.y, q.z, 8, 12, .5); const f = tw(10.3, 0, 13); part(GEO_BOX, st, scene, f.x, f.y, f.z, 11, 2, 1.4); }
  for (const sx of [-1, 1]) { if (PROPS.dbstatue && propOne('dbstatue', 11, sx * 15, 0, Math.PI, 34, 'h')) continue; const q = tw(11, sx * 15, 0); part(GEO_BOX, st, scene, q.x, q.y + 15, q.z, 6, 30, 4); part(GEO.sph, st, scene, q.x, q.y + 32, q.z, 2.6, 3, 2.6); }
  // Dale in ruins down the valley
  for (let k = 0; k < 26; k++) { const s = rand(-58, -30), x = rand(-50, 50), h = rand(2, 7), q = tw(s, x, h / 2); part(GEO_BOX, st, scene, q.x, q.y, q.z, rand(3, 6), h, rand(3, 6)).rotation.y = rand(0, 1); }
  { const hm = ps1(new THREE.MeshLambertMaterial({ color: 0x5a6a48 })), hl = []; for (let k = 0; k < 46; k++) { const s = -rand(80, 240), x = rand(-260, 260), r = rand(28, 70), p = tw(s, x, -r * .55); hl.push([p.x, p.y, p.z, r, r * rand(.45, .75), r]); } instanced(new THREE.SphereGeometry(1, 18, 12), hm, hl); }   // (hills far off beyond Dale, to the horizon)
  bakeScenery(scene.children.slice(first));
}
function spawnDragonRamparts(pl, delay = 0) {
  const b = { m: makeDrogoth(), boss: true, kind: 'D', name: 'SMAUG', hp: pl.bossHp, max: pl.bossHp, bars: 3, r: 3, tall: 5, plaza: pl, stag: 0, flash: 0, rev: 0, phase: 1,
    state: 'intro', t: -delay, s: 60, x: 30, y: 60, h: Math.PI, ang: 0, cd: 2, n: 0, upd: drRampUpdate, hitFn: drHit, reactFn: () => null };
  URUKS.push(b); KH.boss = b; Music.mode = 1; return b;
}
function drHit(b, dmg, fin) {
  if (!ukLive(b) || b.state === 'intro' || b.state === 'flee') return;
  if (b.state === 'stun') dmg *= 2; if (KH.form > 0) dmg *= 1.4;
  b.hp -= dmg; b.flash = .12; KH.target = b; KH.targetT = 6; sparks(tw(b.s, b.x, b.y + 2.5), 16, 6, [1, .8, .5], [.8, .3, .1]); S.screech && Math.random() < .3 && S.screech();
  if (b.phase === 1 && b.hp <= b.max * .5) { b.phase = 2; banner('SMAUG IS ENRAGED!', 1.6); S.roar(); }
  if (b.hp <= 0) { b.hp = 0; b.dead = true; KH.react = null; b.state = b.kind === 'D' ? 'flee' : 'die'; b.t = 0; for (const o of URUKS) if (!o.boss && ukLive(o)) khHit(o, 999, true); banner(b.kind === 'D' ? 'SMAUG FLEES INTO THE MOUNTAIN!' : 'SMAUG IS SLAIN!', 2.6); S.roar(); Music.mode = 0; flashV = Math.max(flashV, .4); }
}
// a fireball from his mouth onto a red circle (where Gandalf stands)
function drFireball(b, s, x, y, warn = 1.3, r = 2.2, dmg = 12) {
  const fb = fallFire(); fb.scale.setScalar(2); scene.add(fb); const p0 = drMouth(b), p1 = tw(s, x, y + .3);
  khFx(warnMesh(s, x, y, r), f => { warnPulse(f); const k = Math.min(1, f.t / warn); fb.position.lerpVectors(p0, p1, k); fb.position.y += Math.sin(k * Math.PI) * 3; bfire(fb.position, .9, .3);
    if (k < 1) return true; scene.remove(fb); sparks(p1, 26, 8, [1, .9, .6], [1, .4, .1], .25); bblast(p1, 2.4); if (Math.hypot(P.s - s, P.x - x) < r && Math.abs(P.y - y) < 2) khHurt(dmg, { s, x }, { unblock: true, kb: 8 }); return false; });
}
function rampOrcs(b) {   // a few up the ladders from the valley, for the sword: they come up near Gandalf, while Smaug flies
  const pl = b.plaza, list = b.phase > 1 ? ['o', 'u', 'o', 'a'] : ['o', 'o', 'u']; banner('ORCS UP THE LADDERS!', 1.3); S.orcGrunt();
  list.forEach((k, i) => { const x = clamp(P.x + rand(-14, 14), ER.X0 + 2, ER.X1 - 2), u = spawnUruk(k, pl, 0, i * .35); u.from = [-3.6, x]; u.to = [rand(-1.6, 1.6), x]; u.s = -3.6; u.x = x; u.y0 = ER.WALK - 5; u.y = u.y0; });
}
function drRampUpdate(b, dt) {
  b.t += dt; b.flash -= dt; if (b.t < 0) return; const m = b.m; m.root.visible = true; m.shadow.visible = true; b.ground = 0;
  const p2 = b.phase > 1, live = state === 'play', W = ER.WALK; let fly = true, open = false;
  if (live && b.state !== 'intro' && b.state !== 'flee' && (b.orcT = (b.orcT ?? 11) - dt) <= 0) { b.orcT = rand(15, 21); if (URUKS.filter(u => !u.boss && ukLive(u)).length < 5) rampOrcs(b); }
  const toward = (s, x, y, sp) => { const ds = s - b.s, dx = x - b.x, dy = y - b.y, d = Math.hypot(ds, dx, dy) || .01, k = Math.min(1, sp * dt / d); b.s += ds * k; b.x += dx * k; b.y += dy * k; if (Math.hypot(ds, dx) > .3) { const h = Math.atan2(dx, ds); b.bank = clamp(angDiff(b.h, h) * 1.5, -.6, .6); b.h += angDiff(b.h, h) * Math.min(1, dt * 3); } return d; };
  switch (b.state) {
    case 'intro':   // down off the Mountain, over the wall with a roar
      if (!b.said) { b.said = true; S.roar(); } toward(-30, -10, 26, 26); if (b.t > 1 && !b.named) { b.named = true; banner('SMAUG THE GOLDEN!', 2.4); cam.shake = .6; }
      if (b.t > 3.2) { b.state = 'circle'; b.t = 0; b.ang = Math.atan2(b.x, b.s + 30); } break;
    case 'circle': {   // far out over the valley on the wing, in waves: a volley of fireballs at the wall, a low pass along it, a pass right over it. The time to shoot him
      b.ang += dt * (p2 ? .4 : .3); const ts = -46 + Math.cos(b.ang) * 26, tx = Math.sin(b.ang) * 52; toward(ts, tx, 30 + Math.sin(b.t * .7) * 7, 24); b.pitch = 0;
      b.cd -= dt; if (!live || b.cd > 0) break; b.n++; const nx = b.n % 3;
      if (nx === 0) { b.state = 'strafe'; b.t = 0; b.dir = P.x > 0 ? -1 : 1; b.cx = clamp(P.x, ER.X0 + 10, ER.X1 - 10); const half = 11; b.seg = [b.cx - half, b.cx + half];
        b.marks = []; for (let x = b.seg[0]; x <= b.seg[1]; x += 2.4) b.marks.push(khFx(warnMesh(0, x, W + .05, 2.4), f => { warnPulse(f); return b.state === 'strafe'; })); S.roar(); banner('A FLYING PASS! GET CLEAR, OR INTO A TOWER!', 1.4); }
      else if (nx === 2) { b.state = 'over'; b.t = 0; b.run = false; b.ox = clamp(P.x + rand(-6, 6), ER.X0 + 6, ER.X1 - 6); b.bombed = 0; S.roar(); }
      else { const k = (p2 ? 7 : 5) + (b.wave = (b.wave || 0) + 1) % 2; banner('FIRE ON THE RAMPARTS!', 1); for (let i = 0; i < k; i++) setTimeout(() => { if (state === 'play' && ukLive(b)) drFireball(b, clamp(P.s + rand(-1, 1), -2, 2), clamp(P.x + rand(-4, 4) + P.vx * .7, ER.X0 + 1, ER.X1 - 1), W); }, i * 380); open = true; b.openT = k * .38; }
      b.cd = rand(3.2, 4.6) / (p2 ? 1.25 : 1); break;
    }
    case 'over': {   // up from the valley, right over the wall and on to the Mountain, dropping fire as he crosses, and round again
      if (!b.run) { if (toward(-42, b.ox, W + 13, 28) < 3) { b.run = true; b.rt = 0; } break; }
      b.rt += dt; const k = Math.min(1, b.rt / 3); b.s = lerp(-42, 32, k); b.x = b.ox; b.y = W + 13 + Math.sin(k * Math.PI) * 3; b.h = 0; b.bank = 0;
      if (b.bombed === 0 && b.s > -22) { b.bombed = 1; for (const q of [-5, 0, 5]) drFireball(b, 0, clamp(b.ox + q, ER.X0 + 1, ER.X1 - 1), W, 1.05, 2.5, 13); open = true; b.openT = 1; }
      if (k >= 1) { b.state = 'circle'; b.t = 0; b.cd = 1.2; b.ang = Math.atan2(b.x, b.s + 46); } break;
    }
    case 'strafe': {   // round to the end of the marked stretch, then low along the front of the wall breathing fire on it
      const sx0 = b.dir > 0 ? b.seg[0] - 14 : b.seg[1] + 14, sx1 = b.dir > 0 ? b.seg[1] + 14 : b.seg[0] - 14;
      if (!b.run) { if (toward(-9, sx0, W + 6, 26) < 2) { b.run = true; b.rt = 0; } break; }
      b.rt += dt; const x = lerp(sx0, sx1, Math.min(1, b.rt / 2.2)); b.s = -7; b.x = x; b.y = W + 5; b.h = b.dir > 0 ? Math.PI / 2 : -Math.PI / 2; b.bank = 0;
      if (x > b.seg[0] && x < b.seg[1]) { open = true; drBreathFx(b, tw(0, x + b.dir * 2, W + .3)); if (live && Math.abs(P.x - x) < 3 && Math.abs(P.s) < 3 && P.y > W - 1 && !ER.TOWERS.some(tx => Math.abs(P.x - tx) < 2.2)) khHurt(p2 ? 20 : 15, { s: -6, x }, { unblock: true, kb: 4 }); }
      if (b.rt > 2.4) { b.state = 'circle'; b.t = 0; b.run = false; b.cd = 1.5; b.ang = Math.atan2(b.x, b.s + 46); } break;
    }
    case 'flee':   // away up the Mountain to the Gate, smoking
      toward(40, 0, 50, 18); if (Math.random() < .6) smoke.spawn(...tw(b.s, b.x, b.y + 2).toArray(), 0, 1, 0, 1.6, 1.4, 3, [.1, .08, .06], [.2, .18, .16], 0, .3);
      if (b.t > 3.5) { khRemove(b); return; } break;
  }
  if ((b.openT -= dt) > 0) open = true;
  drDraw(b, dt, fly, open);
  skinPlay(m, b.state === 'flee' ? 'fly' : !fly ? (open ? 'attack' : 'idle') : 'fly');
}
const BOW = { arrows: [], cd: 0, mesh: null, aim: false, cx: 0, cy: .25 };
// the bow. Press U to take aim: a sight comes up and W A S D move it (Gandalf stands still; push it to the edge of the screen and the view turns
// after it). K looses: with the sight on him, the arrow flies at him and hits. Press U again to walk. Without the sight, an arrow flies straight
// at him if he's roughly in front of the camera, but he's quick, and it may miss.
// On every other level the bow is there too, as at Erebor: U takes it up with its sight, K (or attack) looses, U again puts it away. It shoots whatever
// foes the level has: Kingdom Hearts' foes and bosses, the orcs, the Nazgul, the Balrogs and Sauron of the first levels. Not aboard, riding or flying.
const bowAny = () => !!(LV && (LV.bow || !(LV.flight || LV.wrath || LV.ride || LV.duel || LV.sideview || LV.fall || LV.arena)));
const bowU = () => !!(LV && (LV.bowU || !LV.bow));   // (taken up with U: the blade, or the hands, otherwise)
const bowFoes = () => LV.ent ? ENT.foes.filter(f => !f.dead) : LV.flyers ? FLY.list.filter(flyLive) : LV.bow ? (KH.boss && ukLive(KH.boss) && KH.boss.hitFn === drHit ? [KH.boss] : []) : bowAll();
function bowAll() {
  const L_ = URUKS.filter(u => ukLive(u) && u.state !== 'spawn' && !u.sunk && u.m.root.visible); if (KH.boss && ukLive(KH.boss) && KH.boss.m.root.visible && !L_.includes(KH.boss)) L_.push(KH.boss);
  for (const o of orcs) if (isOrcLive(o)) L_.push(o); for (const n of NAZ.list) if (nazLive(n)) L_.push(n); for (const b of balrogs) if (b.state === 'active' || b.state === 'chase') L_.push(b); if (LV.boss && bossLive()) L_.push(boss); return L_;
}
// where to aim at one, how near an arrow must come, and what it does to it
function bowAt(f) { if (LV.bow) return tw(f.s, f.x, f.y + (f.aimY ?? 2.5)); if (f === boss) return bossAim(); if (balrogs.includes(f)) return f.m.head.getWorldPosition(new V3()); if (orcs.includes(f)) return tw(f.s, f.x, f.y + .8); if (NAZ.list.includes(f)) return tw(f.s, f.x, f.y + 1.2); return tw(f.s, f.x, f.y + (f.tall || 1.9) * .55); }
const bowR = f => LV.bow ? f.hitR ?? 3.4 : f === boss ? 2.3 : balrogs.includes(f) ? 2.4 : orcs.includes(f) ? 1 : NAZ.list.includes(f) ? 1.25 : (f.r || .6) + .7;
function bowHit(f) { if (LV.bow) f.hitFn(f, 8, false); else if (f === boss) bossHit(.5, true); else if (balrogs.includes(f)) stunBalrog(f); else if (orcs.includes(f)) killOrc(f, 'blast'); else if (NAZ.list.includes(f)) nazHit(f); else khHit(f, 9, false, false); }
function bowRay() { return BOW.aim ? new V3(BOW.cx, BOW.cy, .5).unproject(camera).sub(camera.position).normalize() : camera.getWorldDirection(new V3()); }
function bowPick(cone) { const dir = bowRay(); let best = null, bd = Math.cos(cone); for (const f of bowFoes()) { const d = bowAt(f).sub(camera.position).normalize().dot(dir); if (d > bd) { bd = d; best = f; } } return best; }
function bowShoot() {
  if (BOW.cd > 0) return; BOW.cd = BOW.aim ? .28 : .36; S.whoosh();
  const from = tw(P.s, P.x, P.y + 1.5), tgt = AUTOK ? bowFoes()[0] : bowPick(BOW.aim ? .1 : .5), dir = bowRay();
  const to = tgt ? bowAt(tgt) : from.clone().addScaledVector(dir, 70), v = to.sub(from).normalize().multiplyScalar(58);
  const m = new THREE.Group(); part(GEO.cyl, lam(0x8a6a3a), m, 0, 0, 0, .04, 1.2, .04).rotation.x = Math.PI / 2; part(GEO.cone, lam(0xc8c8d0), m, 0, 0, .65, .06, .18, .06).rotation.x = Math.PI / 2; scene.add(m);
  BOW.arrows.push({ p: from, v, m, life: 2.2, tgt: BOW.aim || AUTOK ? tgt : null }); P.heading = Math.atan2(-v.x, v.z);   // (Gandalf turns to loose it)
  skinClip(hob, khc(KH_SORA.ground[0], 'attack_a'), .3);
}
function updateBow(dt) {
  BOW.cd -= dt; const on = bowAny() && state !== 'map' && state !== 'title'; if (!on) BOW.aim = false;
  if (!BOW.mesh) { const g = new THREE.Group(), w = lam(0x5a3a1e); const arc = new THREE.Mesh(new THREE.TorusGeometry(.62, .035, 5, 16, Math.PI * .9), w); arc.rotation.z = Math.PI / 2 + Math.PI * .05; g.add(arc); part(GEO.cyl, lam(0xe8e8e8), g, -.02, 0, 0, .008, 1.2, .008); BOW.mesh = g; scene.add(g);
    const el = document.createElement('div'); el.id = 'bowX'; el.innerHTML = '<i></i><b></b>'; document.getElementById('khpow').parentNode.appendChild(el); BOW.el = el; }
  if (on && bowU()) { if (KH.sword && !!BOW.swHid !== BOW.aim) { KH.sword.g.visible = !BOW.aim; BOW.swHid = BOW.aim; } const base = window.BASE_FOV, want = BOW.aim && state === 'play' ? base * .5 : base; if (Math.abs(camera.fov - want) > .05) { camera.fov = damp(camera.fov, want, 9, dt); camera.updateProjectionMatrix(); } } else if (Math.abs(camera.fov - window.BASE_FOV) > .05) { camera.fov = window.BASE_FOV; camera.updateProjectionMatrix(); }   // (the sight zooms, like a sniper's)
  if (!on && BOW.swHid && KH.sword) { KH.sword.g.visible = true; BOW.swHid = false; }   // (the blade back in hand when you leave)
  BOW.mesh.visible = on && (!bowU() || BOW.aim); if (on) { tw(P.s + Math.cos(P.heading) * .35, P.x + Math.sin(P.heading) * .35 + Math.cos(P.heading) * -.25, P.y + 1.25, BOW.mesh.position); BOW.mesh.rotation.set(0, -(trackAng(P.s) + P.heading) + Math.PI / 2, 0); }
  const show = on && BOW.aim && state === 'play'; BOW.el.style.display = show ? 'block' : 'none';
  if (show) { BOW.el.style.left = (BOW.cx + 1) * 50 + '%'; BOW.el.style.top = (1 - BOW.cy) * 50 + '%'; BOW.el.classList.toggle('on', !!bowPick(.1)); }
  if (on && BOW.hintAt && T > BOW.hintAt && state === 'play') { BOW.hintAt = 0; banner(LV.ent ? 'U: TAKE AIM · W A S D: THE SIGHT · K: LOOSE' : LV.bowU ? 'K: THE SWORD · U: THE BOW AND ITS SIGHT · SHOOT SMAUG ON THE WING' : 'U: TAKE AIM · W A S D: THE SIGHT · K: LOOSE', 3.8); }
  if (!on && BOW.arrows.length) { for (const a of BOW.arrows) scene.remove(a.m); BOW.arrows = []; }
  for (let i = BOW.arrows.length - 1; i >= 0; i--) {
    const a = BOW.arrows[i]; a.life -= dt; const p0 = a.p.clone();
    if (a.tgt && bowFoes().includes(a.tgt)) a.v.lerp(bowAt(a.tgt).sub(a.p).normalize().multiplyScalar(62), Math.min(1, dt * 9));
    else { a.tgt = null; a.v.y -= 6 * dt; }
    a.p.addScaledVector(a.v, dt); a.m.position.copy(a.p); a.m.lookAt(_a.copy(a.p).add(a.v));
    let hit = a.life <= 0;
    if (!hit) for (const f of bowFoes()) { const c = bowAt(f), r = bowR(f); for (let k = 0; k <= 4 && !hit; k++) if (p0.clone().lerp(a.p, k / 4).distanceTo(c) < r) { hit = true; bowHit(f); } if (hit) break; }
    if (!hit && !LV.bow) { const q = toTrack(a.p); if (inSolid(q) || TERR && q.y < terrainAt(q.s, q.x, true)) hit = true; }   /* (elsewhere it stops in the ground and the walls) */
    if (hit) { scene.remove(a.m); BOW.arrows.splice(i, 1); }
  }
}

// ---------- level 2: the treasure hall ----------
TX.gold = mkTex(64, 64, g => { g.fillStyle = '#b88a20'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 160; i++) { const x = Math.random() * 64, y = Math.random() * 64, r = 1.5 + Math.random() * 2.5, v = Math.random(); g.fillStyle = v < .3 ? '#ffd860' : v < .7 ? '#e8b030' : '#8a6014'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = 'rgba(255,250,200,.6)'; g.fillRect(x - r * .4, y - r * .5, r * .5, r * .3); } });
TX.gold.wrapS = TX.gold.wrapT = THREE.RepeatWrapping;
function hoardLayout() {
  const N = 101, C = 50, hs = new Float32Array(N * N), g = new Array(N * N).fill('g');
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const mounds = []; for (let k = 0; k < 16; k++) { const a = k / 16 * TAU + rand(-.2, .2), r = rand(24, 32); mounds.push([Math.cos(a) * r, Math.sin(a) * r, rand(5, 9), rand(2.5, 5)]); }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, s = C - j, x = C - i, d = Math.hypot(s, x); let y = Math.sin(s * .4) * Math.cos(x * .35) * .2 + Math.sin(s * .9 + x * .7) * .08;   // (coins underfoot)
    for (const [ms, mx, r, h] of mounds) { const q = Math.hypot(s - ms, x - mx) / r; if (q < 1) y = Math.max(y, h * (1 - q * q)); }
    y += 46 * ss(34, 46, d); hs[k] = y; g[k] = d > 36 ? 'c' : 'g';
  }
  const pillars = []; for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + .3; pillars.push([Math.cos(a) * 21, Math.sin(a) * 21]); }
  const blocks = pillars.map(([s, x]) => [s - 1.6, s + 1.6, x - 1.6, x + 1.6, 60, 'wall', -10]);
  return { field: [-40, 40, -40, 40], start: [-17, 0], terrain: { w: N, h: N, hs, cx: C, cy: C, sea: -999, g },
    layout: { blocks, pillars, mounds, plazas: [{ s: 0, x: 0, y: 0, r: 19, waves: [['G']], title: 'THE TREASURE OF THRÓR', boss: true, last: true, breach: [8, 0], bossHp: 900, noAdds: true }] } };
}
function hoardContent(L) { for (const [k, s, x] of [['q', -15, 6], ['su', -15, -6], ['b', 14, 10], ['q', 12, -12]]) addCrate(k, s, x, 0, terrainAt(s, x, true) + 2); }
function buildHoard(L, TH) {
  const Y = L.layout, T_ = L.terrain, first = scene.children.length, sky = TH.env, at = (s, x) => terrainAt(s, x, true);
  const goldM = surf(TX.gold, { sky, vc: true, rough: .35, metal: .75, bump: 2.2, env: 1.2, glow: .12 }), rockM = surf(TX.rock, { sky, color: 0x5a5048, rough: .9, bump: 3 });
  groundMesh(T_, TX.gold, (k) => k === 'c' ? [.35, .3, .25] : [1, .95, .8], 4, () => goldM);
  const st = surf(TX.hdStone || TX.rock, { sky, color: 0x8a7a68, rough: .75, bump: 3, tri: 3 });
  // the great columns of the hall, carved, with braziers
  for (const [s, x] of Y.pillars) { const q = tw(s, x, 0); part(new THREE.CylinderGeometry(1.6, 1.9, 44, 12), st, scene, q.x, q.y + 20, q.z); for (const y of [2, 12, 24]) part(new THREE.CylinderGeometry(2.1, 2.1, .9, 12), st, scene, q.x, q.y + y, q.z); addTorch(s * .93, x * .93, 3.2); }
  // the vault overhead, lost in the dark, and hanging chains
  const roof = new THREE.Mesh(new THREE.SphereGeometry(48, 24, 10, 0, TAU, 0, Math.PI / 2), surf(TX.rock, { sky, color: 0x2a2420, side: THREE.BackSide })); tw(0, 0, 6, roof.position); roof.scale.y = .8; scene.add(roof);
  // treasure scattered over the gold: goblets, chests, shields, gems
  const gem = [0xff3040, 0x30c0ff, 0x40ff80, 0xffffff, 0xc060ff], chest = lam(0x6a3a1a), goldB = lam(0xffd040, { emissive: 0x6a4a08 });
  for (let k = 0; k < 90; k++) { const a = rand(0, TAU), r = rand(4, 34), s = Math.cos(a) * r, x = Math.sin(a) * r, y = at(s, x), q = tw(s, x, y); const t = k % 4;
    if (t === 0) { part(GEO_BOX, chest, scene, q.x, q.y + .35, q.z, 1.2, .7, .8).rotation.y = rand(0, 3); part(GEO_BOX, goldB, scene, q.x, q.y + .78, q.z, 1, .2, .6); }
    else if (t === 1) part(new THREE.CylinderGeometry(.3, .18, .6, 8), goldB, scene, q.x, q.y + .3, q.z);
    else if (t === 2) part(new THREE.CircleGeometry(.8, 14), goldB, scene, q.x, q.y + .6, q.z).rotation.set(rand(-1, -.3), rand(0, 3), 0);
    else part(new THREE.OctahedronGeometry(.25), lam(gem[k % 5], { emissive: gem[k % 5] }), scene, q.x, q.y + .3, q.z); }
  // the Arkenstone, high on the far mound, shining
  { const [s, x, , h] = Y.mounds[4], q = tw(s, x, h + .6); const ark = glowSprite(0xe8f0ff, 4, .9); ark.position.copy(q); scene.add(ark); part(new THREE.OctahedronGeometry(.4), lam(0xffffff, { emissive: 0xc0d0ff }), scene, q.x, q.y, q.z); }
  bakeScenery(scene.children.slice(first));
}
function spawnDragonHoard(pl, delay = 0) {
  const b = { m: makeDrogoth(), boss: true, kind: 'G', name: 'SMAUG', hp: pl.bossHp, max: pl.bossHp, bars: 4, r: 3.2, tall: 6, plaza: pl, stag: 0, flash: 0, rev: 0, phase: 1, a: null,
    state: 'intro', t: -delay, s: 8, x: 0, y: -8, h: Math.PI, cd: 1.5, n: 0, upd: drHoardUpdate, hitFn: drHit, reactFn: drHoardReact, reaction: drHoardReaction };
  URUKS.push(b); KH.boss = b; Music.mode = 1; return b;
}
function drHoardReact(b, d) { return b.state === 'stun' && b.hp <= b.max * .3 && d < 9 ? 'black' : null; }
function drHoardReaction() {   // the Black Arrow: Gandalf calls it out of the air into the bare patch under his wing
  const b = KH.boss; if (!b) return; S.smash(); KH.hitstop = .4; cam.shake = 1.1; flashV = Math.max(flashV, .8); banner('THE BLACK ARROW!', 2.2);
  const p = tw(b.s, b.x, b.y + 3); khArc(() => tw(P.s, P.x, P.y + 1.6), () => p.clone(), .4); sparks(p, 70, 12, [1, 1, 1], [.4, .4, .5], .35);
  drHit(b, 9999, true);
}
function drHoardUpdate(b, dt) {
  b.t += dt; b.flash -= dt; b.rev = Math.max(0, b.rev - dt * 10); if (b.t < 0) return; const m = b.m; m.root.visible = m.shadow.visible = true;
  const p2 = b.phase > 1, live = state === 'play', pl = b.plaza, ds = P.s - b.s, dx = P.x - b.x, d = Math.hypot(ds, dx) || .01, toP = Math.atan2(dx, ds), A = b.a, gl = (s, x) => terrainAt(s, x, true);
  let fly = false, open = false; b.ground = gl(b.s, b.x); const keep = (s, x) => { const r = Math.hypot(s, x), R_ = pl.r - 2.5; return r > R_ ? [s / r * R_, x / r * R_] : [s, x]; };
  const end = () => { if (b.a) for (const f of b.a.fx || []) f.dead = true; b.a = null; b.state = 'idle'; b.t = 0; b.cd = rand(.8, 1.5) / (p2 ? 1.3 : 1); };
  switch (b.state) {
    case 'intro':   // up out of the gold, coins pouring off him
      b.y = lerp(-8, b.ground, Math.min(1, b.t / 2.4)); for (let k = 0; k < 3; k++) fx.spawn(...tw(b.s + rand(-3, 3), b.x + rand(-3, 3), b.y + rand(1, 5)).toArray(), rand(-2, 2), rand(1, 4), rand(-2, 2), rand(.6, 1.2), .25, .1, [1, .9, .4], [.8, .6, .1], 1.2, 0);
      if (b.t > .2 && !b.said) { b.said = true; S.roar(); cam.shake = .7; } if (b.t > 2.4 && !b.named) { b.named = true; banner('SMAUG WAKES!', 2.2); bossWave(b, b.s, b.x, 10, 9, 0); }
      b.h += angDiff(b.h, toP) * Math.min(1, dt * 2); if (b.t > 3.4) end(); break;
    case 'idle': {
      b.h += angDiff(b.h, toP) * Math.min(1, dt * 2.5); if (d > 7) { [b.s, b.x] = keep(b.s + ds / d * 3.4 * dt, b.x + dx / d * 3.4 * dt); }
      b.y = b.ground; b.cd -= dt; if (!live || b.cd > 0) break;
      const r = Math.random(); let t = d < 7 ? (r < .4 ? 'bite' : r < .75 ? 'tail' : 'breath') : (r < .45 ? 'breath' : r < .8 ? 'dive' : 'coins');
      if (p2 && b.n % 4 === 3) t = 'dive'; if (b.rev >= 100) { b.rev = 0; t = 'coins'; } b.n++;
      const fw = (h, r_) => [b.s + Math.cos(h) * r_, b.x + Math.sin(h) * r_], a = b.a = { type: t, t: 0, ph: 'wind', fx: [] }, mark = mm => a.fx.push(khFx(mm, f => { warnPulse(f); return true; }));
      b.state = 'atk';
      if (t === 'bite') { a.h = b.h; a.from = [b.s, b.x]; a.to = keep(...fw(b.h, 8)); mark(warnMesh(b.s, b.x, 1, 9, b.h - .25, b.h + .25)); a.w = .7; }
      if (t === 'tail') { a.w = .8; mark(warnMesh(b.s, b.x, 1.5, 8, b.h + Math.PI - 1.6, b.h + Math.PI + 1.6)); }
      if (t === 'breath') { a.h = b.h; a.w = .9; mark(warnMesh(b.s, b.x, 2, 14, b.h - .45, b.h + .45)); S.roar(); }
      if (t === 'dive') { a.w = .5; a.from = [b.s, b.x]; a.tgt = [P.s, P.x]; }
      if (t === 'coins') { a.w = .6; banner('A FLOOD OF GOLD! JUMP IT!', 1); }
      break;
    }
    case 'atk': {
      a_: { A.t += dt; if (A.ph === 'wind') { if (A.type !== 'bite' && A.type !== 'breath') b.h += angDiff(b.h, toP) * Math.min(1, dt * 2); if (A.t >= A.w) { A.ph = 'go'; A.t = 0; } break a_; }
        switch (A.type) {
          case 'bite': { const k = Math.min(1, A.t / .3); [b.s, b.x] = [lerp(A.from[0], A.to[0], k), lerp(A.from[1], A.to[1], k)]; open = true; if (!A.hit && d < 4 && Math.abs(angDiff(toP, b.h)) < .7) { A.hit = true; khHurt(18, b, { kb: 12 }); S.smash(); } if (A.t > .3 && !A.sp) { A.sp = true; A.fx.forEach(f => f.dead = true); } if (A.t > 1.5) end(); break; }   // (after the bite, he's open for a moment)
          case 'tail': if (!A.hit) { A.hit = true; A.fx.forEach(f => f.dead = true); S.whoosh(); cam.shake = .4; const pa = Math.atan2(P.x - b.x, P.s - b.s); if (d < 8 && Math.abs(angDiff(pa, b.h + Math.PI)) < 1.7 && P.y - gl(P.s, P.x) < 1) khHurt(16, b, { kb: 14 }); } if (A.t > .8) end(); break;
          case 'breath': { open = true; const tip = tw(b.s + Math.cos(A.h) * 12, b.x + Math.sin(A.h) * 12, gl(b.s + Math.cos(A.h) * 12, b.x + Math.sin(A.h) * 12) + .5); drBreathFx(b, tip); const pa = Math.atan2(P.x - b.x, P.s - b.s); if (d < 14 && Math.abs(angDiff(pa, A.h)) < .45 && A.t % .25 < dt) khHurt(7, b, { unblock: true, kb: 3 }); if (A.t > 2) { A.fx.forEach(f => f.dead = true); end(); } break; }
          case 'dive': {   // up into the dark, then down onto the red circle; he lands hard and his head sticks in the gold
            if (A.t < 1.1) { fly = true; b.y = lerp(b.y, b.ground + 14, Math.min(1, dt * 3)); if (!A.mk && A.t > .5) { A.mk = true; A.tgt = keep(P.s, P.x); A.fx.push(khFx(warnMesh(A.tgt[0], A.tgt[1], 0, 4.5), f => { warnPulse(f); return true; })); } break; }
            fly = true; const k = Math.min(1, (A.t - 1.1) / .45); b.s = lerp(b.s, A.tgt[0], k); b.x = lerp(b.x, A.tgt[1], k); b.y = lerp(b.ground + 14, gl(b.s, b.x), k * k);
            if (k >= 1 && !A.hit) { A.hit = true; A.fx.forEach(f => f.dead = true); S.smash(); cam.shake = 1; bblast(tw(b.s, b.x, b.y + .5), 4); if (Math.hypot(P.s - b.s, P.x - b.x) < 4.5) khHurt(22, b, { unblock: true, kb: 14 }); bossWave(b, b.s, b.x, 12, 9, p2 ? 12 : 0); b.state = 'stun'; b.t = 0; b.a = null; b.stunT = 3; banner('HIS HEAD IS STUCK IN THE GOLD!', 1.2); }
            break;
          }
          case 'coins': if (!A.hit) { A.hit = true; S.whoosh(); bossWave(b, b.s, b.x, 18, 8, 12); if (p2) setTimeout(() => { if (ukLive(b)) bossWave(b, b.s, b.x, 18, 8, 12); }, 700); } if (A.t > 1.4) end(); break;
        } }
      break;
    }
    case 'stun': b.y = b.ground - .4; b.pitch = .2; if (Math.random() < .3) sparks(tw(b.s, b.x, b.y + 4), 2, 2, [1, 1, .8], [1, .8, .2]); if (b.t > b.stunT) { b.pitch = 0; end(); } break;
    case 'die': b.pitch = .4; b.y = lerp(b.y, b.ground - 2, dt); if (Math.random() < .8) fx.spawn(...tw(b.s + rand(-3, 3), b.x + rand(-3, 3), b.y + 3).toArray(), rand(-3, 3), rand(2, 5), rand(-3, 3), 1, .3, .1, [1, .9, .4], [.8, .6, .1], 1.2, 0); if (b.t > 3) { khRemove(b); return; } break;
  }
  if (d < b.r + .6 && b.state !== 'die' && !fly) { P.s = b.s + ds / d * (b.r + .6); P.x = b.x + dx / d * (b.r + .6); }
  if (!fly && b.state !== 'stun' && b.state !== 'die' && b.state !== 'intro') b.y = b.ground;
  b.bank = 0; drDraw(b, dt, fly, open);
  skinPlay(m, b.state === 'die' ? 'die' : b.state === 'stun' ? 'hit' : fly ? 'fly' : b.state === 'atk' ? 'attack' : d > 7 && b.state === 'idle' ? 'walk' : 'idle');
}
// each frame under the Mountain: glints over the gold
function updateErebor(dt) {
  if (!LV || (LV.theme !== 'erebor' && LV.theme !== 'hoard') || state === 'map' || state === 'title') return;
  if (LV.theme === 'hoard' && Math.random() < dt * 30) { const a = rand(0, TAU), r = rand(2, 34), s = Math.cos(a) * r, x = Math.sin(a) * r; fx.spawn(...tw(s, x, terrainAt(s, x, true) + .2).toArray(), 0, .4, 0, .5, .25, .02, [1, 1, .8], [1, .8, .3], 0, 0); }
  if (LV.theme === 'erebor' && Math.random() < dt * 4) smoke.spawn(...tw(rand(-50, -20), rand(-50, 50), rand(0, 6)).toArray(), rand(-.3, .3), rand(.3, .8), rand(-.3, .3), rand(4, 7), 3, 6, [.2, .18, .16], [.35, .32, .3], 0, .2);
}
THEMES.erebor = natTheme({
  wallTex: TX.rock, floorTex: TX.rock, tint: [1, .96, .9], door: 0x5a4a3a,
  env: { sky: [0x24345e, 0x5a6a9a, 0xe8a070, 0xffc888], fog: [90, 420], fogC: 0xc8987a, amb: [0x7a6a62, .55], hemi: [0xd8c8b0, 0x4a3a22, .6], sun: [0xffd0a0, 1], east: [0xff8a40, .3], sunDir: [-70, 40, -60] },
  orc: MT_ORC,
  scenery(L) { buildErebor(L, this); },
});
THEMES.hoard = natTheme({
  wallTex: TX.rock, floorTex: TX.rock, tint: [1, .92, .7], door: 0x5a4a3a,
  env: { sky: [0x0a0806, 0x14100a, 0x2a1e10, 0x4a3414], fog: [20, 90], fogC: 0x2a1e0e, amb: [0xb08a40, .7], hemi: [0xffd890, 0x4a3010, .6], sun: [0xffd080, .7], east: [0xff9a30, .3], bloom: 1.1, sunDir: [20, 80, 30] },
  orc: MT_ORC,
  scenery(L) { buildHoard(L, this); },
});
// --- enemies that each want fighting differently, as in Kingdom Hearts: the pikeman thrusts a long way along a red line (sidestep, then he's open);
//     the crossbowman keeps away and shoots (guard at the right moment and the bolt goes back at him); the fanatic leaps onto a red circle (roll off it);
//     the captain whirls with a red ring round him (keep clear, then he's dizzy). The shield Uruk's shield stops blows from in front (see khHit).
// --- the shadows of the Barrow-downs: the Colosseum's own foes, things of dark and cold light that fight in their own ways
//     SHADE: small, quick, many; it sinks into a pool of its own dark (nothing can touch it then), slides across the sand under you, and comes up on a red circle
//     EMPTY HELM: a dead man's armour with no one in it; it rolls at you along a red line like a wheel of iron, blade out
//     BARROW-GUT: a great swollen wight with an iron plate over its belly that turns every blow from in front: get behind it, or make it belly-flop
//                 onto its red circle and strike while it's winded
//     CORPSE-CANDLE and MARSH-LIGHT: hooded spirits drifting off the ground, a dead flame overhead; fire that follows you, or a fan of ice shards.
//                 Guard as one reaches you and it flies back at its caster
function makeShadeFoe(kind) {
  const K = UK_KINDS[kind], own = kind; kind = K.base || kind; const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const head = new THREE.Group(), armR = new THREE.Group(), armL = new THREE.Group(), legs = [], M = { root, body, head, armR, armL, legs, shade: true };
  let eyes = [];
  const leg = (par, sx, y, w, h, mat, foot) => { const g = new THREE.Group(); g.position.set(sx, y, 0); par.add(g); part(GEO.cylT, mat, g, 0, 0, 0, w, h, w); if (foot) part(GEO_BOX, foot, g, 0, -h, .06, w * 1.6, .14, w * 2.4); legs.push(g); return g; };
  if (kind === 'z') {
    const ink = lam(0x0a0a12), smk = lam(0x1c1c2c);
    part(GEO.sph, ink, body, 0, .62, -.04, .36, .4, .42); part(GEO.sph, ink, body, 0, .36, -.16, .28, .2, .3);
    head.position.set(0, 1, .14); body.add(head); part(GEO.sph, ink, head, 0, 0, 0, .3, .27, .3);
    for (const [x, r, l] of [[-.13, .35, .6], [.13, -.35, .6], [0, 0, .75]]) { const w = part(GEO.cone, smk, head, x, .18, -.26, .06, l, .06); w.rotation.set(-1.25, 0, r); }   // (the dark streaming off it like smoke off a snuffed wick)
    eyes = [-.11, .11].map(x => part(GEO.sph, bas(0xffe040), head, x, .02, .25, .08, .065, .04));
    armR.position.set(.3, .78, .06); armL.position.set(-.3, .78, .06); body.add(armR, armL);
    for (const a of [armR, armL]) { part(GEO.cylT, ink, a, 0, 0, 0, .055, .62, .055); for (const q of [-.045, 0, .045]) part(GEO.cone, smk, a, q, -.7, .04, .025, .18, .025).rotation.x = Math.PI; }
    leg(body, .15, .42, .08, .4, ink); leg(body, -.15, .42, .08, .4, ink);
    M.pud = new THREE.Mesh(new THREE.CircleGeometry(.8, 18), new THREE.MeshBasicMaterial({ color: 0x04040a, transparent: true, opacity: 0, depthWrite: false })); M.pud.rotation.x = -Math.PI / 2; M.pud.position.y = .04; root.add(M.pud);
    M.eyeCol = [0xffe040, 0xff5020];
  } else if (kind === 'k') {
    const iron = lam(0x4a4e5a), ironD = lam(0x262830), gold = lam(0x8a7034), cloth = lam(0x1a1a24, { side: THREE.DoubleSide });
    const spin = new THREE.Group(); spin.position.y = 1.05; body.add(spin); M.spin = spin; const fr = new THREE.Group(); fr.position.y = -1.05; spin.add(fr);
    leg(fr, .17, .95, .13, .9, ironD, iron); leg(fr, -.17, .95, .13, .9, ironD, iron);
    part(GEO_BOX, iron, fr, 0, 1.38, 0, .66, .72, .4); part(GEO_BOX, gold, fr, 0, 1, 0, .68, .1, .42); part(GEO_BOX, ironD, fr, 0, 1.38, .21, .12, .6, .02);
    for (const sx of [-1, 1]) part(GEO.sph, iron, fr, sx * .42, 1.72, 0, .22, .16, .24);
    part(new THREE.PlaneGeometry(.7, 1.3), cloth, fr, 0, 1.15, -.24).rotation.x = .12;
    head.position.set(0, 2.12, .02); fr.add(head); part(new THREE.CylinderGeometry(.2, .23, .36, 8), iron, head, 0, 0, 0); part(GEO.sph, iron, head, 0, .18, 0, .2, .14, .22); part(GEO_BOX, gold, head, 0, .3, 0, .04, .14, .3);   // (a gap of nothing between the collar and the helm)
    part(GEO_BOX, bas(0x000000), head, 0, .02, .21, .26, .07, .02); eyes = [-.07, .07].map(x => part(GEO.sph, bas(0x9ae0ff), head, x, .02, .22, .05, .025, .02));
    const hg = glowSprite(0x7ac8ff, .9, .5); hg.position.set(0, .02, .25); head.add(hg);
    armR.position.set(.44, 1.66, 0); armL.position.set(-.44, 1.66, 0); fr.add(armR, armL);
    for (const a of [armR, armL]) { part(GEO.cylT, ironD, a, 0, 0, 0, .1, .66, .1); part(GEO_BOX, iron, a, 0, -.7, .02, .17, .17, .2); }
    const bl = new THREE.Group(); bl.position.set(0, -.72, .06); armR.add(bl); part(GEO_BOX, lam(0x8a8e98), bl, 0, 0, .5, .07, .03, .95); part(GEO_BOX, gold, bl, 0, 0, 0, .3, .06, .06);
    M.eyeCol = [0x9ae0ff, 0xff4a3a];
  } else if (kind === 'g') {
    const sk = lam(0x6a7464), skD = lam(0x4a5448), riv = lam(0x8a7a5a);
    part(GEO.sph, sk, body, 0, 1.3, 0, 1.05, 1.1, 1); part(GEO.sph, skD, body, 0, .5, 0, .8, .4, .75);
    part(new THREE.SphereGeometry(1, 10, 8, Math.PI / 2 - 1.05, 2.1, .55, 1.6), lam(0x5a3e2a, { side: THREE.DoubleSide }), body, 0, 1.28, 0, 1.12, 1.14, 1.1);   // (the iron plate, curved over its front)
    for (const [a, y] of [[-.7, 1.6], [.7, 1.6], [-.75, 1.0], [.75, 1.0], [0, 1.95], [0, .72]]) { const rr = Math.sqrt(Math.max(.1, 1 - ((y - 1.28) / 1.14) ** 2)) * 1.12; part(GEO.sph, riv, body, Math.sin(a) * rr, y, Math.cos(a) * rr, .07, .07, .07); }
    head.position.set(0, 2.45, .25); body.add(head); part(GEO.sph, sk, head, 0, 0, 0, .34, .3, .32); part(GEO_BOX, skD, head, 0, -.18, .2, .28, .1, .16);
    eyes = [-.12, .12].map(x => part(GEO.sph, bas(0xb8ff80), head, x, .05, .28, .06, .05, .03));
    armR.position.set(1, 1.75, .1); armL.position.set(-1, 1.75, .1); body.add(armR, armL);
    for (const a of [armR, armL]) { part(GEO.cylT, sk, a, 0, 0, 0, .2, 1.1, .2); part(GEO.sph, skD, a, 0, -1.15, .05, .26, .22, .28); }
    leg(body, .45, .5, .24, .5, skD, skD); leg(body, -.45, .5, .24, .5, skD, skD);
    M.eyeCol = [0xb8ff80, 0xff5020];
  } else {
    const fire = kind === 'f', robe = lam(fire ? 0x3a1612 : 0x14223a, { side: THREE.DoubleSide }), trim = lam(fire ? 0x6a2a14 : 0x2a4a6a), hot = fire ? 0xff8a30 : 0x8ad0ff;
    part(GEO.cone, robe, body, 0, .7, 0, .46, 1.3, .46).rotation.x = Math.PI; part(GEO.sph, robe, body, 0, 1.32, 0, .36, .26, .32); part(new THREE.TorusGeometry(.3, .05, 5, 12), trim, body, 0, 1.2, 0).rotation.x = Math.PI / 2;
    head.position.set(0, 1.62, .03); body.add(head); part(GEO.sph, robe, head, 0, .02, -.03, .27, .31, .28); part(GEO.sph, bas(0x000000), head, 0, -.02, .12, .18, .2, .16);
    eyes = [-.07, .07].map(x => part(GEO.sph, bas(hot), head, x, 0, .27, .045, .045, .02));
    armR.position.set(.32, 1.32, 0); armL.position.set(-.32, 1.32, 0); body.add(armR, armL);
    for (const a of [armR, armL]) part(GEO.cone, robe, a, 0, -.3, 0, .14, .6, .14).rotation.x = Math.PI;
    const core = part(GEO.sph, bas(fire ? 0xffd090 : 0xe0f4ff), armR, 0, -.66, .12, .1, .12, .1), cg = glowSprite(hot, 1.1, .85); cg.position.copy(core.position); armR.add(cg);
    const fl = glowSprite(hot, 1.3, .9); fl.position.set(0, 2.15, 0); fl.userData.s = 1.3; body.add(fl); M.flameS = fl; part(GEO.sph, bas(fire ? 0xffe0a0 : 0xffffff), body, 0, 2.12, 0, .08, .13, .08);
    M.hover = K.hover; M.eyeCol = [hot, 0xffffff];
  }
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(kind === 'g' ? 1.3 : .65, 12), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .45, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; scene.add(shadow); scene.add(root);
  const mats = []; root.traverse(o => { if (o.isMesh && o !== M.pud) { o.material = o.material.clone(); if (!eyes.includes(o)) mats.push(o); } });
  const dizzy = glowSprite(0xffe060, 1, 0); dizzy.position.y = kind === 'g' ? 3.2 : 2.4; root.add(dizzy);
  if (K.hover) M.hover = K.hover;
  const ks = K.slot || { z: 'khshadow', k: 'khsoldier', g: 'khlargebody', f: 'khrednoc', i: 'khbluerhap' }[own]; if (ks && (LOADED[ks] || KH_WANT[ks])) { addSkin(M, ks, body, body); M.skin.temp = true; M.kh = MODEL_SLOTS[ks].kh; }   // (Kingdom Hearts II's own Heartless, where it's here)
  return Object.assign(M, { eyes, shadow, mats, dizzy, shieldM: null });
}
function shadeReset(u) { const m = u.m; m.body.visible = true; m.body.position.y = 0; m.body.scale.y = 1; if (m.pud) m.pud.material.opacity = 0; if (m.spin) m.spin.rotation.x = 0; u.sunk = false; u.warn = u.up = false; }
// a corpse-candle's fire (it follows you, slowly) or a marsh-light's ice (a fan of three shards, fast and straight); guard as one reaches you and it flies back
function shadeSpell(u, K, i) {
  const fire = K.spell === 'fire', p = tw(u.s, u.x, u.y + (u.m.hover || 0) + 1.3), v = tw(P.s, P.x, P.y + 1).sub(p).normalize();
  if (!fire) v.applyAxisAngle(UPV, (i - 1) * .22); v.multiplyScalar(fire ? 7.5 : 15);
  const g = new THREE.Group(); g.position.copy(p); g.add(glowSprite(fire ? 0xff8a30 : 0x9ad8ff, fire ? 1.6 : 1.1, .95));
  if (!fire) part(GEO.cone, bas(0xdff4ff), g, 0, 0, 0, .1, .8, .1).rotation.x = Math.PI / 2;
  let back = false; S.whoosh();
  khFx(g, (f, dt) => {
    if (f.t > 3.2) return false;
    if (fire && !back) { const want = tw(P.s, P.x, P.y + 1).sub(g.position).normalize().multiplyScalar(7.5); v.lerp(want, Math.min(1, dt * 1.3)); }
    g.position.addScaledVector(v, dt); g.lookAt(_a.copy(g.position).add(v));
    if (fire) { if (Math.random() < .6) flame(g.position, .4, .6); } else if (Math.random() < .4) fx.spawn(g.position.x, g.position.y, g.position.z, 0, 0, 0, .3, .2, .02, [.8, .95, 1], [.4, .7, 1]);
    if (back) { if (ukLive(u) && g.position.distanceTo(tw(u.s, u.x, u.y + 1.6)) < 1.3) { khHit(u, 99, true); return false; } return true; }
    if (g.position.distanceTo(tw(P.s, P.x, P.y + 1)) < .9) {
      if (KH.guardT > 0) { back = true; v.copy(tw(u.s, u.x, u.y + 1.6).sub(g.position)).normalize().multiplyScalar(22); S.clash(); sparks(g.position, 16, 6, [1, 1, 1], [.7, .85, 1]); return true; }
      khHurt(K.dmg, u, { kb: 4 }); sparks(g.position, 14, 5, fire ? [1, .9, .5] : [.9, 1, 1], fire ? [1, .3, .1] : [.4, .7, 1]); return false;
    }
    return g.position.y > -.5;
  });
}
const SHADE_ATKS = new Set(['sink', 'cart', 'belly', 'flop', 'cast']);
function shadeAtk(u, K, dt, d, ds, dx, dy, end) {
  const m = u.m, toP = Math.atan2(dx, ds);
  switch (u.atk) {
    case 'sink': {   // down into its own dark, across under everything, and up at you on a red circle
      const b = m.body, pud = m.pud;
      if (u.t < .35) { const k = u.t / .35; b.position.y = -k * 1.1; b.scale.y = 1 - k * .7; pud.material.opacity = k * .85; if (u.t > .2) u.sunk = true; return { arm: -1 }; }
      if (u.t < 1.5) { b.visible = false; pud.material.opacity = .85; u.sunk = true;
        if (u.t < 1.05 && d > .5) { const sp = Math.max(7, d / .7); ukMove(u, ds / d * Math.min(d, sp * dt), dx / d * Math.min(d, sp * dt)); if (Math.random() < .5) smoke.spawn(...tw(u.s, u.x, .15).toArray(), 0, .4, 0, .5, .4, .9, [.05, .05, .1], [.1, .1, .16], 0, .3); }
        if (u.t >= 1.05 && !u.warn) { u.warn = true; khFx(warnMesh(u.s, u.x, 0, 1.8), f => { warnPulse(f); return f.t < .45; }); }
        return {}; }
      if (!u.up) { u.up = true; u.sunk = false; b.visible = true; b.position.y = 0; b.scale.y = 1; S.whoosh(); puff(tw(u.s, u.x, .2), 6, .8, [.05, .05, .1]); if (d < 1.9 && dy < 1.6) khHurt(K.dmg, u, { kb: 8 }); }
      pud.material.opacity = Math.max(0, pud.material.opacity - dt * 3); if (u.t > 1.9) end(.8); return { arm: -2.6 };
    }
    case 'cart': {   // a wheel of iron rolling along the red line, blade out
      const s0 = u.s, x0 = u.x; ukMove(u, u.cv[0] * dt, u.cv[1] * dt); if (m.spin) m.spin.rotation.x += dt * 15;   // (the empty helm's wheel; an Overlord charger keeps its own run)
      if (!u.hits && d < 1.4 + u.r && dy < 1.6) { u.hits = 1; khHurt(K.dmg, u, { kb: 10 }); }
      if (Math.random() < .4) sparks(tw(u.s, u.x, .2), 2, 3, [.8, .9, 1], [.4, .6, 1]);
      if (u.t > .8 || (u.t > .1 && Math.hypot(u.s - s0, u.x - x0) < .005)) end(); return { arm: 1.4 };
    }
    case 'belly': {   // a shove of the great belly
      if (u.t < .25) ukMove(u, Math.cos(u.h) * 9 * dt, Math.sin(u.h) * 9 * dt);
      if (!u.hits && u.t > .15) { u.hits = 1; S.stomp(); cam.shake = Math.max(cam.shake, .2); if (d < 3.6 && dy < 1.6 && Math.abs(angDiff(u.h, toP)) < 1) khHurt(K.dmg, u, { kb: 14 }); }
      if (u.t > .8) end(); return { walk: 1.5, arm: -.5 };
    }
    case 'flop': {   // up, over, and down on its belly onto the red circle; then it lies there winded and can be struck anywhere
      const k = Math.min(1, u.t / .9); u.s = lerp(u.from[0], u.to[0], k); u.x = lerp(u.from[1], u.to[1], k); u.y = lerp(u.y0, khLand(u.s, u.x, u.y0 + .5), k) + Math.sin(k * Math.PI) * 4.5;
      if (k >= 1 && !u.hits) { u.hits = 1; dustAt(u.s, u.x, u.y, 18); S.smash(); cam.shake = Math.max(cam.shake, .5); if (Math.hypot(P.s - u.s, P.x - u.x) < 3 && P.y - u.y < 1.4) khHurt(K.dmg, u, { unblock: true, kb: 11 }); }
      if (u.t > 1.1) { end(); u.state = 'dizzy'; u.dizzy = 2.6; u.t = 0; } return { air: k < 1, arm: -2.6 };
    }
    case 'cast': {   // fire, or ice
      u.n = u.n || 0; while (u.n < 3 && u.t > u.n * (K.spell === 'fire' ? .3 : .1)) { shadeSpell(u, K, u.n); u.n++; }
      if (u.t > 1) { u.n = 0; end(1.3); } return { arm: -2.2 };
    }
  }
  end(); return {};
}

// --- the Barrow-King's armour (the Barrow Trial's champion): a dead king's war-gear walking with no king in it, its pieces held together by nothing but a cold
//     blue light. Its gauntlets and greaves fly apart to fight: the greaves stamp down on red circles, a gauntlet punches along a red line (and sticks in the sand:
//     strike it), both gauntlets whirl round it on a red ring, and the whole of it charges along a line until it hits the wall and falls apart, dazed. Break the
//     pieces one by one and it has fewer ways to fight; every blow on a piece hurts the armour too. Dazed and nearly done: SHATTER THE ARMOUR.
const BK_PARTS = [['gR', 'RIGHT GAUNTLET', 1, 2.5, .6, 2.4], ['gL', 'LEFT GAUNTLET', -1, 2.5, .6, 2.4], ['fR', 'RIGHT GREAVE', 1, .95, 0, .1], ['fL', 'LEFT GREAVE', -1, .95, 0, .1]];   // id, name, side, out, forward, height
function makeBKPiece(id) {
  const g = new THREE.Group(), iron = lam(0x4a4e5a), ironD = lam(0x2a2c34), gold = lam(0xa8883a);
  if (id[0] === 'g') { part(GEO_BOX, iron, g, 0, 0, 0, .9, .8, 1); for (let k = 0; k < 4; k++) part(GEO_BOX, ironD, g, -.33 + k * .22, -.1, .62, .16, .5, .3); part(GEO_BOX, ironD, g, (id === 'gR' ? -1 : 1) * .5, .05, .25, .2, .3, .5); part(new THREE.CylinderGeometry(.5, .42, .7, 10), iron, g, 0, 0, -.75).rotation.x = Math.PI / 2; part(new THREE.TorusGeometry(.5, .07, 5, 12), gold, g, 0, 0, -1.1); }
  else { part(new THREE.CylinderGeometry(.42, .34, 1.4, 10), iron, g, 0, 1.05, 0); part(GEO_BOX, iron, g, 0, .2, .2, .7, .4, 1.15); part(GEO.sph, ironD, g, 0, 1.75, .12, .36, .3, .3); part(new THREE.TorusGeometry(.42, .06, 5, 12), gold, g, 0, 1.75, 0).rotation.x = Math.PI / 2; }
  const gl = glowSprite(0x7ac8ff, 1.6, .55); gl.position.set(0, id[0] === 'g' ? 0 : 1.8, id[0] === 'g' ? -1.1 : 0); g.add(gl);
  scene.add(g); g.visible = false; return g;
}
function spawnBarrowKing(pl, delay = 0) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); const iron = lam(0x4a4e5a), ironD = lam(0x2a2c34), gold = lam(0xa8883a), cloth = lam(0x2a1a3a, { side: THREE.DoubleSide });
  part(GEO_BOX, iron, body, 0, 0, 0, 2.2, 1.9, 1.2); part(GEO_BOX, gold, body, 0, -.85, 0, 2.25, .2, 1.25); part(GEO_BOX, ironD, body, 0, .1, .62, .3, 1.5, .05);
  for (const sx of [-1, 1]) { part(GEO.sph, iron, body, sx * 1.3, .7, 0, .62, .45, .66); part(new THREE.TorusGeometry(.6, .06, 5, 12), gold, body, sx * 1.3, .55, 0).rotation.x = Math.PI / 2; }
  part(new THREE.PlaneGeometry(2.4, 3.4), cloth, body, 0, -.6, -.66).rotation.x = .1;
  const head = new THREE.Group(); head.position.set(0, 1.55, .1); body.add(head); part(new THREE.CylinderGeometry(.5, .56, .9, 10), iron, head, 0, 0, 0); part(GEO.sph, iron, head, 0, .45, 0, .5, .32, .55);
  part(GEO_BOX, bas(0x000000), head, 0, .05, .54, .62, .14, .04); const eyes = [-.17, .17].map(x => { const e = part(GEO.sph, bas(0x9ae0ff), head, x, .05, .56, .1, .05, .03); e.material = e.material.clone(); return e; });
  for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; part(GEO.cone, gold, head, Math.cos(a) * .48, .82, Math.sin(a) * .48, .09, .38, .09); } part(new THREE.TorusGeometry(.5, .07, 5, 14), gold, head, 0, .66, 0).rotation.x = Math.PI / 2;   // (his crown, still on the empty helm)
  const core = glowSprite(0x7ac8ff, 3.4, .5); core.position.set(0, -.2, 0); body.add(core); const hg = glowSprite(0x9ae0ff, 2, .7); hg.position.set(0, .05, .7); head.add(hg);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(2.4, 16), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .4, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; scene.add(shadow); scene.add(root); root.visible = shadow.visible = false;
  const to = pl.bossTo || [pl.s + 6, pl.x], hp = Math.max(pl.bossHp || 0, 900);
  const b = { m: { root, body, head, shadow, extra: [] }, boss: true, kind: 'Y', name: 'THE BARROW-KING', title: "THE BARROW-KING'S ARMOUR!", hp, max: hp, bars: 3, r: 1.5, tall: 5.5, plaza: pl, stag: 0, flash: 0, phase: 1, a: null, state: 'intro', t: -delay - .3, s: to[0], x: to[1], y: 0, hy: 12, h: Math.PI, cd: 1.6, eyes, parts: [], upd: bkUpdate, hitFn: bkHit,
    reactFn: (u, d) => u.state === 'stun' && u.hp <= u.max * .35 && d < 7 ? 'shatter' : null,
    reaction: () => { S.smash(); KH.hitstop = .4; cam.shake = 1.1; flashV = Math.max(flashV, .7); banner('THE ARMOUR SHATTERS!', 1.8); skinClip(hob, khc(KH_SORA.ground[4], 'attack_e'), .8); sparks(tw(b.s, b.x, 2.4), 90, 14, [1, 1, 1], [.6, .85, 1], .35); bkHit(b, 99999, true, false, true); } };
  for (const [id, name, side, out, fw, hy] of BK_PARTS) {
    const g = makeBKPiece(id), sh = new THREE.Mesh(new THREE.CircleGeometry(id[0] === 'g' ? .9 : .7, 12), shadow.material); sh.rotation.x = -Math.PI / 2; scene.add(sh); sh.visible = false;
    const q = { m: { root: g, shadow: sh }, boss: true, kind: 'Y', name, id, parent: b, side, out, fw, hy0: hy, hp: 140, max: 140, r: id[0] === 'g' ? .9 : .75, tall: 4, plaza: pl, flash: 0, state: 'on', t: 0, s: b.s + rand(-14, 14), x: b.x + rand(-14, 14), y: 0, hy: hy + 9, h: b.h, upd: () => { }, hitFn: bkPartHit, reactFn: () => null };
    b.parts.push(q); b.m.extra.push(g, sh); URUKS.push(q);
  }
  URUKS.push(b); KH.boss = b; Music.mode = 1; return b;
}
function bkPartHit(q, dmg, fin) {
  const b = q.parent; if (!ukLive(q) || !ukLive(b) || b.state === 'intro') return; if (q.state === 'stuck' || q.state === 'drop') dmg *= 1.6; if (KH.form > 0) dmg *= 1.4;
  q.hp -= dmg; q.flash = .12; KH.target = q; KH.targetT = 3; KH.drive = Math.min(100, KH.drive + 2); KH.hitstop = Math.max(KH.hitstop, fin ? .07 : .035); cam.shake = Math.max(cam.shake, fin ? .25 : .1);
  sparks(tw(q.s, q.x, q.hy + .3), fin ? 18 : 9, 5, [1, 1, 1], [.6, .85, 1]); S.saberHit();
  bkHit(b, dmg * .45, false, false, true, true); if (!ukLive(b)) return;
  if (q.hp <= 0) { q.hp = 0; q.dead = true; q.state = 'broken'; q.t = 0; gs.kills++; banner('THE ' + q.name + ' SHATTERS!', 1.4); S.smash(); cam.shake = .5; sparks(tw(q.s, q.x, q.hy + .3), 50, 10, [1, 1, 1], [.5, .8, 1], .3); bkHit(b, b.max * .07, true, false, true, true); }
}
function bkHit(b, dmg, fin, air, react, piece) {
  if (!ukLive(b) || b.state === 'intro') return;
  if (!piece) { if (b.state === 'stun') dmg *= 1.5; if (KH.form > 0) dmg *= 1.4; b.flash = .1; KH.target = b; KH.targetT = 4; KH.drive = Math.min(100, KH.drive + 2); KH.hitstop = Math.max(KH.hitstop, fin ? .07 : .035); cam.shake = Math.max(cam.shake, fin ? .3 : .12); sparks(tw(lerp(b.s, P.s, .4), lerp(b.x, P.x, .4), P.y + 1.4), fin ? 22 : 10, 6, [1, 1, 1], [.6, .85, 1]); S.saberHit(); }
  b.hp -= dmg;
  if (b.hp <= 0) { b.hp = 0; b.dead = true; if (b.a) for (const f of b.a.fx) f.dead = true; b.a = null; b.state = 'fall'; b.t = 0; KH.react = null; banner('THE BARROW-KING FALLS!', 2.4); S.roar(); cam.shake = 1; flashV = Math.max(flashV, .5); Music.mode = 0; for (const q of b.parts) if (!q.gone) { q.dead = true; q.state = 'broken'; q.t = 0; } return; }
  if (b.phase === 1 && b.hp < b.max * .5) { b.phase = 2; banner('THE COLD LIGHT BURNS BRIGHTER!', 1.6); S.roar(); }
}
function bkEnd(b) { if (b.a) for (const f of b.a.fx) f.dead = true; b.a = null; b.state = 'idle'; b.t = 0; b.cd = rand(.9, 1.6) / (b.phase > 1 ? 1.35 : 1); for (const q of b.parts) if (ukLive(q)) q.state = 'on'; }
function bkUpdate(b, dt) {
  const m = b.m; b.t += dt; b.flash -= dt; if (b.t < 0) return;
  const ds = P.s - b.s, dx = P.x - b.x, d = Math.hypot(ds, dx) || .01, toP = Math.atan2(dx, ds), live = state === 'play', pl = b.plaza, A = b.a, p2 = b.phase > 1;
  const keep = (s, x, r = pl.r - 1.5) => { const es = s - pl.s, ex = x - pl.x, dd = Math.hypot(es, ex) || .01; return dd <= r ? [s, x] : [pl.s + es / dd * r, pl.x + ex / dd * r]; };
  const alive = b.parts.filter(q => ukLive(q)), G = alive.filter(q => q.id[0] === 'g'), F = alive.filter(q => q.id[0] === 'f');
  const mark = mm => { const f = khFx(mm, g => { warnPulse(g); return true; }); b.a.fx.push(f); return f; };
  let hyB = 3.2 + Math.sin(T * 1.8) * .2;
  switch (b.state) {
    case 'intro': {   // the pieces fly in out of the stands and come together in the air
      if (!b.shown) { b.shown = true; m.root.visible = m.shadow.visible = true; for (const q of b.parts) q.m.root.visible = q.m.shadow.visible = true; S.roar(); cam.shake = .8; flashV = Math.max(flashV, .3); banner(b.title, 2.2); }
      hyB = lerp(12, 3.2, easeOut(b.t / 1.8)); b.h += angDiff(b.h, toP) * Math.min(1, dt * 2); if (b.t > 2.4) bkEnd(b); break;
    }
    case 'idle': {
      b.h += angDiff(b.h, toP) * Math.min(1, dt * 2.5); if (d > 5.5) [b.s, b.x] = keep(b.s + ds / d * (p2 ? 2.8 : 2.1) * dt, b.x + dx / d * (p2 ? 2.8 : 2.1) * dt);
      b.cd -= dt; if (!live || b.cd > 0) break;
      const opts = []; if (F.length) opts.push('stomp', 'stomp'); if (G.length) opts.push('punch', 'punch'); if (G.length && d < 7) opts.push('spin', 'spin'); if (d > 6 || !alive.length) opts.push('charge'); if (p2 && alive.length >= 2) opts.push('rain'); if (!opts.length) opts.push('charge');
      let t = opts[Math.random() * opts.length | 0]; if (t === b.last && Math.random() < .6) t = opts[Math.random() * opts.length | 0]; b.last = t;
      const a = b.a = { type: t, t: 0, ph: 0, fx: [] }; b.state = 'atk'; S.orcGrunt();
      if (t === 'stomp') a.seq = F.map((q, i) => ({ q, t0: i * .7 }));
      if (t === 'punch') { const q = a.q = G[Math.random() * G.length | 0]; q.state = 'act'; a.from = [q.s, q.x]; a.dir = Math.atan2(P.x - q.x, P.s - q.s); a.to = keep(q.s + Math.cos(a.dir) * 15, q.x + Math.sin(a.dir) * 15, pl.r - .5); mark(warnMesh(q.s, q.x, .3, Math.hypot(a.to[0] - q.s, a.to[1] - q.x), a.dir - .09, a.dir + .09)); }
      if (t === 'spin') { for (const q of G) q.state = 'act'; mark(warnMesh(b.s, b.x, 1.4, 4.7)); }
      if (t === 'charge') { a.v = [Math.cos(toP) * 14, Math.sin(toP) * 14]; mark(warnMesh(b.s, b.x, 1, 18, toP - .16, toP + .16)); S.roar(); }
      if (t === 'rain') { a.list = alive.map((q, i) => { q.state = 'act'; return { q, at: keep(P.s + (i ? rand(-3.5, 3.5) : 0), P.x + (i ? rand(-3.5, 3.5) : 0)), t0: .6 + i * .35 }; }); banner('IT RAINS DOWN!', 1); }
      break;
    }
    case 'atk': {
      A.t += dt;
      if (A.type === 'stomp') {   // each greave in turn: up, over you, and down on its red circle
        for (const o of A.seq) { const q = o.q, lt = A.t - o.t0; if (lt < 0 || !ukLive(q)) continue; q.state = 'act';
          if (!o.at) { o.at = keep(P.s + P.vs * .3, P.x + P.vx * .3); o.from = [q.s, q.x]; o.f = mark(warnMesh(o.at[0], o.at[1], 0, 2.2)); }
          if (lt < .6) { const k = lt / .6; q.s = lerp(o.from[0], o.at[0], k); q.x = lerp(o.from[1], o.at[1], k); q.hy = lerp(q.hy, 4.5, Math.min(1, dt * 8)); }
          else if (!o.hit) { q.hy = Math.max(0, q.hy - dt * 30); if (q.hy <= .05) { o.hit = true; o.f.dead = true; dustAt(q.s, q.x, 0, 12); S.smash(); cam.shake = Math.max(cam.shake, .5); if (Math.hypot(P.s - q.s, P.x - q.x) < 2.2 && P.y < 1.4) khHurt(15, { s: q.s, x: q.x }, { unblock: true, kb: 10 }); if (p2) bossWave(b, q.s, q.x, 6, 6, 8); } } }
        if (A.t > A.seq.length * .7 + 1.3) bkEnd(b);
      } else if (A.type === 'punch') {   // drawn back, then hurled along the red line; it sticks in the sand a moment
        const q = A.q; if (!ukLive(q)) { bkEnd(b); break; } q.h = A.dir;
        if (A.t < .7) { const k = A.t / .7; q.s = A.from[0] - Math.cos(A.dir) * k * 1.2; q.x = A.from[1] - Math.sin(A.dir) * k * 1.2; q.hy = lerp(q.hy, 2, Math.min(1, dt * 6)); }
        else if (A.ph === 0) { const k = Math.min(1, (A.t - .7) / .45); q.s = lerp(A.from[0], A.to[0], k); q.x = lerp(A.from[1], A.to[1], k); q.hy = lerp(2, .6, k); if (!A.hit && Math.hypot(P.s - q.s, P.x - q.x) < 1.7 && P.y < 2) { A.hit = true; khHurt(16, q, { kb: 12 }); } if (k >= 1) { A.ph = 1; A.t2 = 0; A.fx.forEach(f => f.dead = true); q.state = 'stuck'; dustAt(q.s, q.x, 0, 12); S.smash(); cam.shake = .5; } }
        else { A.t2 += dt; q.hy = .5; if (A.t2 > 1.9) bkEnd(b); }
      } else if (A.type === 'spin') {   // both gauntlets whirling round it on the red ring
        A.ang = (A.ang ?? 0) + dt * (p2 ? 6 : 4.8); G.forEach((q, i) => { const a = A.ang + i * Math.PI, k = Math.min(1, A.t / .5); q.s = lerp(q.s, b.s + Math.cos(a) * 3.7, k); q.x = lerp(q.x, b.x + Math.sin(a) * 3.7, k); q.hy = 1.5; q.h = a + Math.PI / 2; });
        if (A.t > .6) { A.tick = (A.tick || 0) - dt; if (A.tick <= 0) { A.tick = .3; S.whoosh(); if (d < 4.7 && d > 1 && P.y < 2.2) khHurt(12, b, { kb: 10 }); } }
        if (A.t > 2.6 || !G.length) bkEnd(b);
      } else if (A.type === 'charge') {   // down low and straight along the line, until it meets the wall: then it falls apart, dazed
        if (A.t < .7) { hyB = 1.8; break; } hyB = 1.8; const ns = b.s + A.v[0] * dt, nx = b.x + A.v[1] * dt, [ks, kx] = keep(ns, nx);
        if (!A.hit && d < 2.5 && P.y < 3) { A.hit = true; khHurt(18, b, { unblock: true, kb: 15 }); }
        if (ks !== ns || kx !== nx || A.t > 2.2) { A.fx.forEach(f => f.dead = true); b.a = null; b.state = 'stun'; b.t = 0; S.smash(); cam.shake = 1; dustAt(b.s, b.x, 0, 20); banner('IT FALLS APART, DAZED!', 1.2); for (const q of alive) q.state = 'drop'; break; }
        b.s = ks; b.x = kx;
      } else if (A.type === 'rain') {   // every piece up high, then down one after another round you
        for (const o of A.list) { const q = o.q, lt = A.t - o.t0; if (!ukLive(q)) continue; if (lt < 0) { q.hy = lerp(q.hy, 9, Math.min(1, dt * 4)); continue; }
          if (!o.from) { o.from = [q.s, q.x]; o.f = mark(warnMesh(o.at[0], o.at[1], 0, 2.4)); }
          if (lt < .5) { const k = lt / .5; q.s = lerp(o.from[0], o.at[0], k); q.x = lerp(o.from[1], o.at[1], k); q.hy = 9; }
          else if (!o.hit) { q.hy = Math.max(0, q.hy - dt * 36); if (q.hy <= .05) { o.hit = true; o.f.dead = true; dustAt(q.s, q.x, 0, 12); S.smash(); cam.shake = Math.max(cam.shake, .5); if (Math.hypot(P.s - q.s, P.x - q.x) < 2.4 && P.y < 1.4) khHurt(14, { s: q.s, x: q.x }, { unblock: true, kb: 9 }); } } }
        if (A.t > .6 + A.list.length * .35 + 1.4) bkEnd(b);
      }
      break;
    }
    case 'stun': hyB = .9; if (Math.random() < .3) sparks(tw(b.s, b.x, 2.4), 2, 2, [1, 1, .8], [.6, .8, 1]); if (b.t > 3.2) bkEnd(b); break;
    case 'fall': hyB = Math.max(.6, 3.2 - b.t * 3); if (b.t > 2.6) { for (const q of b.parts) if (!q.gone) khRemove(q); khRemove(b); return; } break;
  }
  // the pieces at rest round the breastplate; dropped while it's dazed; broken ones falling and gone
  const ch = Math.cos(b.h), sh = Math.sin(b.h);
  for (const q of b.parts) { if (q.gone) continue; q.t += dt; q.flash -= dt;
    if (q.state === 'on') { const rs = b.s + ch * q.fw + sh * q.side * q.out, rx = b.x + sh * q.fw - ch * q.side * q.out, k = Math.min(1, dt * (b.state === 'intro' ? 2.4 : 7)); q.s = lerp(q.s, rs, k); q.x = lerp(q.x, rx, k); q.hy = lerp(q.hy, q.hy0 + (q.id[0] === 'g' ? Math.sin(T * 2 + q.side) * .15 + (b.hy - 3.2) * .6 : 0), k); q.h += angDiff(q.h, b.h) * k; }
    else if (q.state === 'drop') q.hy = Math.max(0, q.hy - dt * 9);
    else if (q.state === 'broken') { q.hy = Math.max(0, q.hy - dt * 7); q.m.root.rotation.z += dt * 2; if (q.t > 1.4) { sparks(tw(q.s, q.x, .5), 20, 5, [.8, .9, 1], [.4, .6, 1]); khRemove(q); continue; } }
    place(q.m.root, q.s, q.x, q.hy, q.h); if (q.state === 'broken') q.m.root.rotation.z = q.t * 2; tw(q.s, q.x, .04, q.m.shadow.position);
  }
  b.hy = damp(b.hy, hyB, 6, dt);
  if (d < b.r + .4 && b.state !== 'fall' && m.root.visible) { P.s = b.s + ds / d * (b.r + .4); P.x = b.x + dx / d * (b.r + .4); }
  place(m.root, b.s, b.x, b.hy, b.h); tw(b.s, b.x, .04, m.shadow.position); m.body.rotation.x = b.state === 'stun' ? .35 : b.state === 'fall' ? Math.min(1.3, b.t) : 0;
  for (const e of b.eyes) e.material.color.setHex(b.state === 'atk' && b.a && b.a.t < .7 ? 0xff5a3a : 0x9ae0ff);
}
function ukStyleStart(u, K, d, ds, dx) {
  const toP = Math.atan2(dx, ds), go = (atk, wT) => { u.state = 'wind'; u.atk = atk; u.t = 0; u.windT = wT; u.lockH = toP; u.h = toP; S.orcGrunt(); };
  const mark = mm => khFx(mm, f => { warnPulse(f); return ukLive(u) && u.state === 'wind'; });
  if (K.style === 'pike' && d < 8) { go('thrust', .8); u.from = [u.s, u.x]; u.to = [u.s + Math.cos(toP) * 7, u.x + Math.sin(toP) * 7]; mark(warnMesh(u.s, u.x, .5, 7, toP - .17, toP + .17)); }
  else if (K.style === 'shoot' && d < 18) { go('shoot', .7); }
  else if (K.style === 'pounce' && d < 11) { go('pounce', .5); u.from = [u.s, u.x]; u.to = [P.s, P.x]; u.y0 = u.y; mark(warnMesh(P.s, P.x, 0, 2.5)); }
  else if (K.style === 'whirl' && d < 6) { go('whirl', .75); mark(warnMesh(u.s, u.x, 0, 3.7)); }
  else if (K.tok && khTokens() >= K.tok) u.cd = .3;   // (the shades take turns too)
  else if (K.style === 'sink' && d < 12) { go('sink', .3); u.lockH = undefined; }
  else if (K.style === 'cart' && d < 9) { go('cart', .55); u.cv = [Math.cos(toP) * 12, Math.sin(toP) * 12]; mark(warnMesh(u.s, u.x, .4, 9.5, toP - .14, toP + .14)); }
  else if (K.style === 'gut' && d < 4) { go('belly', .6); mark(warnMesh(u.s, u.x, .6, 3.8, toP - .9, toP + .9)); }
  else if (K.style === 'gut' && d < 11) { go('flop', .8); u.from = [u.s, u.x]; u.to = [P.s, P.x]; u.y0 = u.y; mark(warnMesh(P.s, P.x, 0, 3)); }
  else if (K.style === 'cast' && d < 17) { go('cast', .8); }
  else u.cd = .4;
}
function ukBolt(u, K) {   // a crossbow bolt: it flies where Gandalf stood; guarding as it lands throws it back
  const m = new THREE.Group(); part(GEO.cyl, lam(0x3a2a1a), m, 0, 0, 0, .04, .9, .04).rotation.x = Math.PI / 2; part(GEO.cone, lam(0xc8c8d0), m, 0, 0, .5, .06, .16, .06).rotation.x = Math.PI / 2;
  const p = tw(u.s, u.x, u.y + 1.5), v = tw(P.s, P.x, P.y + 1.1).sub(p).normalize().multiplyScalar(19); m.position.copy(p); let back = false; S.whoosh();
  khFx(m, (f, dt) => {
    m.position.addScaledVector(v, dt); m.lookAt(_a.copy(m.position).add(v)); if (f.t > 1.6) return false;
    if (back) { if (ukLive(u) && m.position.distanceTo(tw(u.s, u.x, u.y + 1.2)) < 1.2) { khHit(u, 99, true); return false; } return true; }
    if (m.position.distanceTo(tw(P.s, P.x, P.y + 1)) < .95) {
      if (KH.guardT > 0) { back = true; v.copy(tw(u.s, u.x, u.y + 1.2).sub(m.position)).normalize().multiplyScalar(26); S.clash(); sparks(m.position, 16, 6, [1, 1, 1], [.7, .85, 1]); return true; }
      khHurt(K.dmg, u, { kb: 5 }); return false;
    }
    return true;
  });
}
function ukStyleAtk(u, K, dt, d, ds, dx, dy) {
  const toP = Math.atan2(dx, ds), m = u.m, end = (cdk = 1) => { u.lockH = undefined; u.state = 'recover'; u.t = 0; u.cd = rand(1.2, 2.6) * cdk; m.body.rotation.y = 0; if (m.shade) shadeReset(u); };
  if (K.shade && SHADE_ATKS.has(u.atk)) return shadeAtk(u, K, dt, d, ds, dx, dy, end);   // (a Heartless may pounce or whirl as the Uruk-hai do: see KH2_FOES)
  switch (u.atk) {
    case 'thrust': { const k = Math.min(1, u.t / .28); const ns = lerp(u.from[0], u.to[0], k) - u.s, nx = lerp(u.from[1], u.to[1], k) - u.x; ukMove(u, ns, nx); if (!u.hits && d < 2.6 && dy < 1.6 && Math.abs(angDiff(toP, u.h)) < .6) { u.hits = 1; khHurt(K.dmg, u, { kb: 10 }); } if (u.t > .9) end(); return { walk: 2, arm: .9 }; }
    case 'shoot': if (!u.hits) { u.hits = 1; ukBolt(u, K); } if (u.t > .25) end(); return { arm: -1.4 };
    case 'pounce': { const k = Math.min(1, u.t / .7); u.s = lerp(u.from[0], u.to[0], k); u.x = lerp(u.from[1], u.to[1], k); u.y = lerp(u.y0, khLand(u.s, u.x, u.y0 + .5), k) + Math.sin(k * Math.PI) * 6; m.body.rotation.x = k * TAU; if (k >= 1 && !u.hits) { u.hits = 1; m.body.rotation.x = 0; dustAt(u.s, u.x, u.y, 12); S.stomp(); cam.shake = Math.max(cam.shake, .3); if (Math.hypot(P.s - u.s, P.x - u.x) < 2.5 && P.y - u.y < 1.4) khHurt(K.dmg, u, { unblock: true, kb: 9 }); } if (u.t > 1) end(.7); return { air: k < 1, arm: -2.6 }; }
    case 'whirl': { m.body.rotation.y += dt * 17; ukMove(u, ds / d * 2.6 * dt, dx / d * 2.6 * dt); u.tick = (u.tick || 0) - dt; if (u.tick <= 0) { u.tick = .32; S.saberSwing(); sparks(tw(u.s, u.x, u.y + 1.3), 6, 5, [1, .9, .6], [.8, .4, .1]); if (d < 3.5 && dy < 1.6) khHurt(K.dmg * .7, u, { kb: 8 }); } if (u.t > 1.6) { end(); u.state = 'dizzy'; u.dizzy = 1.8; u.t = 0; } return { walk: 1, arm: 1.2 }; }
  }
  end(); return {};
}
// --- the Colosseum foes' own attacks (each kind's mv in KH2_FOES and OV_FOES). A foe in reach of one of its attacks sets itself for it (its wind-up: the
//     ground it will strike is marked in red, so watch and get out of it, or guard what can be guarded), then strikes, then recovers a moment and comes again.
//     Once it's attacking, a blow won't stop it: hit it before, or roll clear. Each kind: dur (how long the blow lasts), mark (the red warning), aim (where
//     it's going, as it sets itself), go (as it strikes), run (each moment of the blow: true when it's done); track: it keeps turning after you as it sets itself
const FOE_EL = { fire: [[1, .9, .5], [1, .3, .1], 0xff8a30], ice: [[.9, 1, 1], [.4, .7, 1], 0x9ad8ff], poison: [[.8, 1, .5], [.3, .8, .1], 0x8aff40], light: [[1, 1, .9], [1, .9, .5], 0xfff0b0],
  thunder: [[.85, .9, 1], [.4, .5, 1], 0xbfd0ff], dark: [[.75, .5, 1], [.3, .05, .5], 0xa050ff], star: [[1, 1, .9], [1, .8, .3], 0xffe080] };
const foeHurt = (u, K, mv, o = {}, k = 1) => khHurt(K.dmg * (mv.dmg || 1) * k, u, o);
const foeOwn = u => !!(u.m.skin && u.m.skin.obj);   // (wearing its own model: its animations show the move, so the built body isn't spun about)
const foeAt = (s, x) => { const [S0, S1, X0, X1] = LV.field; return [clamp(s, S0 + 2, S1 - 2), clamp(x, X0 + 2, X1 - 2)]; };
// the foes' attacks' effects (see vfx): a glint as one sets itself, a slash's arc, dust and stones thrown up, an element bursting
const elC = el => (FOE_EL[el] || FOE_EL.fire)[2];
function vfxCharge(p, col = 0xff4020, sc = 1) { vfx({ tex: 'star', p, life: .4, s0: .2 * sc, s1: 1.6 * sc, c0: 0xffffff, c1: col, rot: rand(0, TAU), spin: 5, ease: 1 }); vfx({ tex: 'flare', p, life: .35, s0: .3 * sc, s1: 1.2 * sc, c0: col, c1: col, a: .8 }); }
function vfxSlash(u, R, arc, col = 0xfff0e0) {
  const w = Math.acos(clamp(arc ?? .3, -1, 1)), g = new THREE.Group(), m = new THREE.Mesh(new THREE.RingGeometry(R * .45, R, 28, 1, Math.PI / 2 - w, 2 * w), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  m.rotation.x = Math.PI / 2; m.rotation.y = rand(-.25, .25); g.add(m); place(g, u.s, u.x, u.y + (u.m.hover || 0) + Math.min(1.8, .6 + u.r * .5), u.h);
  khFx(g, f => { const k = f.t / .22; m.material.opacity = .85 * (1 - k); g.scale.setScalar(1 + k * .4); if (k >= 1) { m.geometry.dispose(); m.material.dispose(); return false; } return true; });
}
function vfxDust(s, x, y, sc = 1) {
  const p = tw(s, x, y + .15);
  vfx({ tex: 'ring', p, life: .45, s0: .5, s1: 4 * sc, c0: 0xf0e4c0, c1: 0x806040, a: .7, ease: 1 });
  for (let i = 0; i < 8; i++) vfx({ tex: 'flare', p: p.clone().add(vRand(.6 * sc)), v: vRand(1.5 * sc, .3), life: rand(.6, 1), s0: .8 * sc, s1: 2.2 * sc, c0: 0xd8c8a0, c1: 0x6a5a40, a: .35 });
  for (let i = 0; i < 12 * sc; i++) vfx({ tex: 'flare', p, v: vRand(rand(4, 8) * sc, .9), life: rand(.5, .8), s0: .2, s1: .1, c0: 0xc0a880, c1: 0x504030, a: .8, grav: 18 });
}
function vfxDark(p, sc = 1) { gfxFlash(p, GFX_LC.dark, 2 * sc);
  vfx({ tex: 'flare', p, life: .35, s0: .6 * sc, s1: 3 * sc, c0: 0xd0a0ff, c1: 0x300050, ease: 1 });
  vfx({ tex: 'ring', p, life: .4, s0: .4, s1: 3 * sc, c0: 0xa060ff, c1: 0x200040, ease: 1 });
  for (let i = 0; i < 14; i++) vfx({ tex: 'flare', p, v: vRand(rand(2, 5) * sc, 1), life: rand(.4, .8), s0: .4, s1: .1, c0: 0xc080ff, c1: 0x200030, drag: 1.5 });
}
function vfxElem(p, el, sc = 1) {
  if (el === 'fire') return vfxFireBurst(p, .6 * sc); if (el === 'ice') return vfxIceBurst(p); if (el === 'thunder') return vfxThunder(p, .8 * sc); if (el === 'dark') return vfxDark(p, sc);
  const c = elC(el); vfx({ tex: 'flare', p, life: .25, s0: .6, s1: 3 * sc, c0: 0xffffff, c1: c, ease: 1 }); vfx({ tex: 'ring', p, life: .3, s0: .4, s1: 3 * sc, c0: c, c1: c, ease: 1 });
  for (let i = 0; i < 14; i++) vfx({ tex: el === 'star' || el === 'light' ? 'star' : 'flare', p, v: vRand(rand(3, 7) * sc, .4), life: rand(.3, .6), s0: .3, s1: .05, c0: 0xffffff, c1: c, rot: rand(0, TAU), grav: el === 'poison' ? -1 : 5, drag: 2 });
}const FOE_MOVES = {
  swipe: {   // a cut, a bite, a punch, a kick: a step in, and whatever's in front of it is struck (hits: when each blow of a combo lands)
    dur: mv => (mv.hits || [.2]).slice(-1)[0] + .4,
    mark(u, mv) { const w = Math.acos(clamp(mv.arc ?? .3, -1, 1)); return warnMesh(u.s, u.x, .3, mv.reach || u.r + 1.8, u.h - w, u.h + w); },
    run(u, K, mv, c, dt) {
      const R = mv.reach || u.r + 1.8, hs = mv.hits || [.2];
      if (u.t < .25 && c.d > R * .5) ukMove(u, Math.cos(u.h) * (mv.step ?? 3) * dt, Math.sin(u.h) * (mv.step ?? 3) * dt);
      for (let i = 0; i < hs.length; i++) if (u.t >= hs[i] && u.hits <= i) { u.hits = i + 1; S.saberSwing(); vfxSlash(u, R, mv.arc, mv.el ? elC(mv.el) : 0xfff0e0); if (c.d < R + .4 && c.dy < 1.8 && (c.ds * Math.cos(u.h) + c.dx * Math.sin(u.h)) / c.d > (mv.arc ?? .3) - .15) foeHurt(u, K, mv, { kb: 7 }); }
      return u.t > hs[hs.length - 1] + .4;
    } },
  dash: {   // a charge along the red line (steer: it bends after you as it goes, and a wall it runs into leaves it dazed)
    dur: mv => (mv.len || 9) / (mv.sp || 13) + .2,
    mark: (u, mv) => warnMesh(u.s, u.x, .3, (mv.len || 9) + 1, u.h - .14, u.h + .14),
    go(u, mv) { u.cv = [Math.cos(u.h) * (mv.sp || 13), Math.sin(u.h) * (mv.sp || 13)]; },
    run(u, K, mv, c, dt) {
      const sp = mv.sp || 13, T_ = (mv.len || 9) / sp;
      if (mv.steer) { const a = Math.atan2(u.cv[1], u.cv[0]), na = a + clamp(angDiff(a, c.toP), -mv.steer * dt, mv.steer * dt); u.cv = [Math.cos(na) * sp, Math.sin(na) * sp]; u.h = na; }
      const s0 = u.s, x0 = u.x; ukMove(u, u.cv[0] * dt, u.cv[1] * dt);
      if (mv.spin && !foeOwn(u)) u.m.body.rotation.y += dt * 15;
      const E = mv.el && FOE_EL[mv.el]; if (Math.random() < .6) vfx({ tex: 'flare', p: tw(u.s, u.x, u.y + .9), v: vRand(1), life: .3, s0: .9 * Math.max(1, u.r), s1: .2, c0: E ? E[2] : 0xffffff, c1: E ? E[2] : 0x8090a0, a: .5 }); if (E && Math.random() < .7) fx.spawn(...tw(u.s, u.x, u.y + 1).toArray(), rand(-1, 1), rand(1, 2), rand(-1, 1), .4, .6, .1, E[0], E[1]); else if (Math.random() < .25) puff(tw(u.s, u.x, u.y + .1), 1, .5);
      if (!u.hits && c.d < 1.2 + u.r && c.dy < 1.8) { u.hits = 1; foeHurt(u, K, mv, { kb: 10 }); }
      if (u.t > .12 && Math.hypot(u.s - s0, u.x - x0) < sp * dt * .3) { if (mv.steer) { u.dz = 2; S.smash(); cam.shake = Math.max(cam.shake, .3); dustAt(u.s, u.x, u.y, 10); vfxDust(u.s, u.x, u.y, 1.2); } return true; }   // (into the wall)
      return u.t > T_;
    } },
  leap: {   // up and down onto the red circle where you stood
    dur: () => 1.05, keep: true,
    aim(u) { u.from = [u.s, u.x]; u.to = [P.s, P.x]; u.y0 = u.y; },
    mark: (u, mv) => warnMesh(u.to[0], u.to[1], 0, mv.rad || 2.5),
    run(u, K, mv, c, dt) {
      const k = Math.min(1, u.t / .7); u.s = lerp(u.from[0], u.to[0], k); u.x = lerp(u.from[1], u.to[1], k); u.y = lerp(u.y0, khLand(u.s, u.x, u.y0 + .5), k) + Math.sin(k * Math.PI) * (mv.h || 5); u.air = k < 1;
      if (!foeOwn(u)) u.m.body.rotation.x = k < 1 ? k * TAU : 0;
      if (k >= 1 && !u.hits) { u.hits = 1; dustAt(u.s, u.x, u.y, 12); vfxDust(u.s, u.x, u.y, (mv.rad || 2.5) / 2.5); S.stomp(); cam.shake = Math.max(cam.shake, .3); if (Math.hypot(P.s - u.s, P.x - u.x) < (mv.rad || 2.5) && P.y - u.y < 1.4) foeHurt(u, K, mv, { unblock: true, kb: 9 }); if (mv.dizzy) u.dz = mv.dizzy; }
      return u.t > 1.05;
    } },
  whirl: {   // a spin of blades, claws or fists, edging after you
    dur: mv => mv.dur || 1.2,
    mark: (u, mv) => warnMesh(u.s, u.x, 0, mv.rad || 2.6),
    run(u, K, mv, c, dt) {
      if (!foeOwn(u)) u.m.body.rotation.y += dt * 17;
      if (c.d > .5) ukMove(u, c.ds / c.d * (mv.sp || 2.6) * dt, c.dx / c.d * (mv.sp || 2.6) * dt);
      u.tick = (u.tick || 0) - dt; if (u.tick <= 0) { u.tick = .3; S.saberSwing(); vfxSlash(u, mv.rad || 2.6, -.2, mv.el ? elC(mv.el) : 0xfff0e0); if (c.d < (mv.rad || 2.6) + .3 && c.dy < 1.8) foeHurt(u, K, mv, { kb: 8 }, .6); }
      return u.t > (mv.dur || 1.2);
    } },
  sink: {   // down into the ground, across under everything, and up under you
    dur: () => 1.9, noAnim: true, track: true,
    run(u, K, mv, c, dt) {
      const b = u.m.body, pud = u.m.pud;
      if (u.t < .35) { const k = u.t / .35; b.position.y = -k * 1.2 * Math.max(1, u.r); if (pud) pud.material.opacity = k * .85; if (u.t > .2) u.sunk = true; return false; }
      if (u.t < 1.5) {
        b.visible = false; u.sunk = true; if (pud) pud.material.opacity = .85;
        if (u.t < 1.05 && c.d > .5) { const sp = Math.max(7, c.d / .7); ukMove(u, c.ds / c.d * Math.min(c.d, sp * dt), c.dx / c.d * Math.min(c.d, sp * dt)); if (Math.random() < .6) smoke.spawn(...tw(u.s, u.x, u.y + .15).toArray(), 0, .4, 0, .5, .4 * Math.max(1, u.r), .9, [.05, .05, .1], [.1, .1, .16], 0, .3); }
        if (u.t >= 1.05 && !u.warn) { u.warn = true; khFx(warnMesh(u.s, u.x, 0, mv.rad || 1.9), f => { warnPulse(f); return f.t < .45; }); }
        return false;
      }
      if (!u.up) { u.up = true; u.sunk = false; b.visible = true; b.position.y = 0; S.whoosh(); puff(tw(u.s, u.x, u.y + .2), 6, .8 * Math.max(1, u.r), [.05, .05, .1]); vfxDark(tw(u.s, u.x, u.y + .5), Math.max(1, u.r)); foeAnim(u, mv.clip, .7); if (c.d < (mv.rad || 1.9) && c.dy < 1.8) foeHurt(u, K, mv, { kb: 8, unblock: true }); }
      if (pud) pud.material.opacity = Math.max(0, pud.material.opacity - dt * 3);
      return u.t > 1.9;
    } },
  shoot: {   // fire that follows you, ice in a fan, bolts, cards, stars, seeds, dark orbs; or a bomb or a rock thrown onto a red circle. Guard as one reaches you
    //          and it flies back at its thrower (not a bomb)
    dur: mv => .4 + ((mv.n || 1) - 1) * (mv.gap || .15) + .3, track: true,
    run(u, K, mv, c, dt) {
      const n = mv.n || 1, gap = mv.gap || .15; u.h += angDiff(u.h, c.toP) * Math.min(1, dt * 8);
      while (u.hits < n && u.t >= .1 + u.hits * gap) { foeShot(u, K, mv, u.hits); u.hits++; }
      return u.t > .4 + (n - 1) * gap + .3;
    } },
  slam: {   // a blow on the ground: all round it (rad), or a shockwave rolling out that you have to jump (wave)
    dur: () => .8, track: true,
    mark: (u, mv) => warnMesh(u.s, u.x, 0, mv.wave ? Math.max(2, u.r + 1) : mv.rad || 4),
    run(u, K, mv, c) {
      if (!u.hits && u.t > .12) { u.hits = 1; S.stomp(); cam.shake = Math.max(cam.shake, .35); dustAt(u.s, u.x, u.y, 16); vfxDust(u.s, u.x, u.y, 1.6); if (mv.el) vfxElem(tw(u.s, u.x, u.y + .5), mv.el, 1.2);
        if (mv.wave) bossWave(u, u.s, u.x, mv.rad || 8, 9, K.dmg * (mv.dmg || 1)); else if (c.d < (mv.rad || 4) && P.y - u.y < 1.2) foeHurt(u, K, mv, { unblock: true, kb: 10 }); }
      return u.t > .8;
    } },
  breath: {   // fire, ice or poison breathed out over the red fan in front, sweeping slowly after you
    dur: mv => mv.dur || 1.4,
    mark: (u, mv) => warnMesh(u.s, u.x, .4, mv.reach || 5, u.h - .45, u.h + .45),
    run(u, K, mv, c, dt) {
      const R = mv.reach || 5, E = FOE_EL[mv.el || 'fire'], y = u.y + (u.m.hover || 0) + Math.min(2, .7 + u.r * .6); u.h += clamp(angDiff(u.h, c.toP), -.5 * dt, .5 * dt);
      const p0 = tw(u.s + Math.cos(u.h) * u.r, u.x + Math.sin(u.h) * u.r, y);
      for (let k = 0; k < 4; k++) { const a = u.h + rand(-.4, .4), q = tw(u.s + Math.cos(a) * R, u.x + Math.sin(a) * R, y - .6).sub(p0).multiplyScalar(1 / .5); fx.spawn(p0.x, p0.y, p0.z, q.x, q.y, q.z, .5, .3, 1.4, E[0], E[1]); }
      for (let k = 0; k < 2; k++) { const a = u.h + rand(-.35, .35), q = tw(u.s + Math.cos(a) * R, u.x + Math.sin(a) * R, y - .6).sub(p0).multiplyScalar(1 / .45); vfx({ tex: 'flare', p: p0, v: q, life: .45, s0: .5, s1: 1.9, c0: 0xffffff, c1: E[2], a: .7 }); }
      u.tick = (u.tick || 0) - dt;
      if (u.tick <= 0) { u.tick = .25; if (c.d < R + .3 && c.dy < 2 && (c.ds * Math.cos(u.h) + c.dx * Math.sin(u.h)) / c.d > .85) foeHurt(u, K, mv, { kb: 6 }, .5); }
      return u.t > (mv.dur || 1.4);
    } },
  rain: {   // meteors, lightning, holy or dark light or stars, down on red circles round you, one after another
    dur: () => .9, track: true,
    run(u, K, mv) { if (!u.hits) { u.hits = 1; const n = mv.n || 5; for (let i = 0; i < n; i++) { const a = rand(0, TAU), r = i ? rand(1.6, 5.5) : 0; foeStrike(u, K, mv, P.s + Math.cos(a) * r, P.x + Math.sin(a) * r, .75 + i * .16); } } return u.t > .9; } },
  dive: {   // a flier swoops down along the red line and up again
    dur: mv => (mv.len || 10) / (mv.sp || 14) + .2,
    mark: (u, mv) => warnMesh(u.s, u.x, .3, (mv.len || 10) + 1, u.h - .14, u.h + .14),
    go(u, mv) { u.cv = [Math.cos(u.h) * (mv.sp || 14), Math.sin(u.h) * (mv.sp || 14)]; },
    run(u, K, mv, c, dt) {
      const T_ = (mv.len || 10) / (mv.sp || 14), k = Math.min(1, u.t / T_); u.dip = Math.sin(k * Math.PI); ukMove(u, u.cv[0] * dt, u.cv[1] * dt);
      if (!u.hits && c.d < 1.2 + u.r && c.dy < 2.2 && u.dip > .4) { u.hits = 1; foeHurt(u, K, mv, { kb: 9 }); }
      if (u.t > T_) { u.dip = 0; return true; } return false;
    } },
  blink: {   // gone in a puff, and there again behind you, striking; or (away) off out of reach
    dur: () => .95, noAnim: true,
    run(u, K, mv, c) {
      if (u.t < .2) { if (!u.gone2) { u.gone2 = true; puff(tw(u.s, u.x, u.y + 1), 8, 1, [.2, .1, .3]); vfxDark(tw(u.s, u.x, u.y + 1), 1); S.whoosh(); u.m.root.visible = u.m.shadow.visible = false; } return false; }
      if (!u.there) {
        u.there = true; const a = mv.away ? Math.atan2(-c.dx, -c.ds) + rand(-.7, .7) : P.heading + Math.PI + rand(-.5, .5), r = mv.away ? rand(8, 11) : 1.4 + u.r;
        [u.s, u.x] = foeAt(P.s + Math.cos(a) * r, P.x + Math.sin(a) * r); u.y = khLand(u.s, u.x, u.y);
        u.h = Math.atan2(P.x - u.x, P.s - u.s); u.m.root.visible = u.m.shadow.visible = true; puff(tw(u.s, u.x, u.y + 1), 8, 1, [.2, .1, .3]); vfxDark(tw(u.s, u.x, u.y + 1), 1);
        if (mv.away) return true; foeAnim(u, mv.hitClip || mv.clip, .7); khFx(warnMesh(u.s, u.x, .3, mv.reach || u.r + 2, u.h - 1, u.h + 1), f => { warnPulse(f); return f.t < .3; });
      }
      const ds = P.s - u.s, dx = P.x - u.x, d = Math.hypot(ds, dx) || .01;
      if (u.t > .5 && !u.hits) { u.hits = 1; S.saberSwing(); if (d < (mv.reach || u.r + 2) + .4 && c.dy < 1.8 && (ds * Math.cos(u.h) + dx * Math.sin(u.h)) / d > -.2) foeHurt(u, K, mv, { kb: 8 }); }
      return u.t > .95;
    } },
  blast: {   // it swells, flashes, and goes off: everything near is caught, itself too
    dur: () => .1, track: true,
    mark: (u, mv) => warnMesh(u.s, u.x, 0, mv.rad || 3),
    run(u, K, mv) {
      const p = tw(u.s, u.x, u.y + .8), R = mv.rad || 3; bblast(p, R * 1.5); vfxFireBurst(p, R / 2); sparks(p, 40, 12, [1, .95, .6], [1, .4, .1], .3); puff(p, 12, 2); S.smash(); cam.shake = Math.max(cam.shake, .5); flashV = Math.max(flashV, .3);
      if (Math.hypot(P.s - u.s, P.x - u.x) < R && Math.abs(P.y - u.y) < 2.5) foeHurt(u, K, mv, { kb: 12, unblock: true });
      for (const o of URUKS) if (o !== u && ukLive(o) && !o.boss && o.state !== 'spawn' && Math.hypot(o.s - u.s, o.x - u.x) < R) khHit(o, 12, true);
      gs.kills++; Object.assign(u, { hp: 0, dead: true, state: 'die', t: .6 }); u.m.root.visible = false; return false;
    } },
};
// one shot: fire seeks you out; ice comes three in a fan; bolts, cards, stars and seeds fly straight and fast; a dark orb slow and big; a bomb or rock is thrown
// onto a red circle where you stood and bursts there. Guarding as a shot (not a bomb) reaches you sends it back at whoever threw it
function foeShot(u, K, mv, i) {
  const t = mv.shot || 'fire', EL = mv.el || { ice: 'ice', orb: 'dark', star: 'star', card: 'light', seed: 'poison', bolt: 'light' }[t] || 'fire', E = FOE_EL[mv.el || { ice: 'ice', orb: 'dark', star: 'star', card: 'light', seed: 'poison', bolt: 'light' }[t] || 'fire'];
  const p = tw(u.s + Math.cos(u.h) * u.r * .6, u.x + Math.sin(u.h) * u.r * .6, u.y + (u.m.hover || 0) + Math.min(2.4, .9 + u.r * .7));
  if (t === 'bomb' || t === 'rock') {
    const rock = t === 'rock', R = mv.rad || (rock ? 3 : 2.2), T0 = rock ? 1.1 : .9, ts = P.s, tx = P.x, ty = landAt(ts, tx), end = tw(ts, tx, ty + .3);
    const ball = rock ? new THREE.Mesh(new THREE.IcosahedronGeometry(.9, 0), lam(0x8a8078)) : glowSprite(E[2], 1.1, 1); ball.position.copy(p); S.whoosh();
    khFx(warnMesh(ts, tx, 0, R), f => { warnPulse(f); return f.t < T0; });
    khFx(ball, f => {
      const k = Math.min(1, f.t / T0); ball.position.lerpVectors(p, end, k); ball.position.y += Math.sin(k * Math.PI) * (rock ? 5 : 3.5); if (Math.random() < .5) vfx({ tex: 'flare', p: ball.position, v: vRand(1), life: .35, s0: rock ? .7 : .6, s1: .1, c0: rock ? 0xd0c0a0 : 0xffffff, c1: rock ? 0x605040 : E[2], a: rock ? .5 : .9 }); if (rock) ball.rotation.x += .2; else if (Math.random() < .6) fx.spawn(ball.position.x, ball.position.y, ball.position.z, 0, 0, 0, .3, .3, .05, E[0], E[1]);
      if (k < 1) return true;
      if (mv.el === 'poison') { for (let q = 0; q < 30; q++) fx.spawn(end.x + rand(-R, R) * .6, end.y + rand(0, .5), end.z + rand(-R, R) * .6, 0, rand(.5, 1.5), 0, rand(.6, 1.2), .5, 1.2, E[0], E[1]); S.whoosh(); } else { bblast(end, R * 1.3); S.smash(); }
      puff(end, rock ? 10 : 5, rock ? 2 : 1.2); if (rock) vfxDust(ts, tx, ty, 1.4); else vfxElem(end, mv.el || 'fire', .9); cam.shake = Math.max(cam.shake, rock ? .4 : .2);
      if (Math.hypot(P.s - ts, P.x - tx) < R && P.y - ty < 2) foeHurt(u, K, mv, { unblock: true, kb: 9 }); return false;
    });
    return;
  }
  const n = mv.n || 1, v = tw(P.s, P.x, P.y + 1).sub(p).normalize();
  if (t === 'ice' || t === 'card' || t === 'seed') v.applyAxisAngle(UPV, (i - (n - 1) / 2) * (t === 'ice' ? .22 : .14));
  const sp = { fire: 7.5, orb: 7, ice: 15, bolt: 21, card: 16, star: 16, seed: 13 }[t] || 12; v.multiplyScalar(sp);
  const g = new THREE.Group(); g.position.copy(p); g.add(glowSprite(E[2], t === 'orb' ? 2.4 : t === 'fire' ? 1.6 : 1, .95));
  if (t === 'bolt') part(GEO.cyl, lam(0x3a2a1a), g, 0, 0, 0, .04, .9, .04).rotation.x = Math.PI / 2; else if (t !== 'fire' && t !== 'orb') part(GEO.cone, bas(t === 'ice' ? 0xdff4ff : t === 'seed' ? 0x6a9a2a : 0xfff4d0), g, 0, 0, 0, .1, .7, .1).rotation.x = Math.PI / 2;
  let back = false; S.whoosh();
  khFx(g, (f, dt) => {
    if (f.t > 3.4) return false;
    if (t === 'fire' && !back) { const want = tw(P.s, P.x, P.y + 1).sub(g.position).normalize().multiplyScalar(sp); v.lerp(want, Math.min(1, dt * 1.3)); }
    g.position.addScaledVector(v, dt); g.lookAt(_a.copy(g.position).add(v)); if (t === 'star') g.rotation.z += dt * 20;
    if (Math.random() < .5) fx.spawn(g.position.x, g.position.y, g.position.z, 0, 0, 0, .3, t === 'orb' ? .5 : .25, .03, E[0], E[1]); if (Math.random() < .7) vfx({ tex: t === 'ice' || t === 'star' ? 'star' : 'flare', p: g.position, v: vRand(.8), life: .3, s0: t === 'orb' ? 1.1 : .55, s1: .1, c0: 0xffffff, c1: E[2], rot: rand(0, TAU) });
    if (back) { if (ukLive(u) && g.position.distanceTo(tw(u.s, u.x, u.y + 1.2 + (u.m.hover || 0))) < 1 + u.r * .6) { khHit(u, Math.max(10, K.dmg * 1.5), true); return false; } return true; }
    if (g.position.distanceTo(tw(P.s, P.x, P.y + 1)) < (t === 'orb' ? 1.2 : .9)) {
      if (KH.guardT > 0) { back = true; v.copy(tw(u.s, u.x, u.y + 1.2 + (u.m.hover || 0)).sub(g.position)).normalize().multiplyScalar(24); S.clash(); sparks(g.position, 16, 6, [1, 1, 1], [.7, .85, 1]); return true; }
      foeHurt(u, K, mv, { kb: 5 }); vfxElem(g.position.clone(), EL, .7); return false;
    }
    return g.position.y > -1;
  });
}
// one strike from above onto a red circle, after a beat: a meteor, lightning, a pillar of light or dark, falling stars
function foeStrike(u, K, mv, s, x, delay) {
  [s, x] = foeAt(s, x); const y = landAt(s, x), E = FOE_EL[mv.el || 'fire'], R = mv.rad || 1.7, top = tw(s, x, y + 14), bot = tw(s, x, y + .3);
  const ball = mv.el === 'fire' ? glowSprite(0xff8a20, 2.2, 1) : null; if (ball) { ball.position.copy(top); scene.add(ball); }
  khFx(warnMesh(s, x, 0, R), f => {
    warnPulse(f); const k = f.t / delay; if (ball && k > .55) { ball.position.lerpVectors(top, bot, (k - .55) / .45); if (Math.random() < .8) bfire(ball.position, 1, -.5); }
    if (k < 1) return true;
    if (ball) { scene.remove(ball); bblast(bot, R * 1.8); } else if (mv.el === 'thunder') { zapFlash(bot, 2.6); khArc(() => top, () => bot, .3); } else { const pil = new THREE.Mesh(new THREE.CylinderGeometry(R * .6, R * .6, 16, 12, 1, true), new THREE.MeshBasicMaterial({ color: E[2], transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); pil.position.copy(tw(s, x, y + 8)); khFx(pil, g => { pil.material.opacity = .8 * (1 - g.t / .5); return g.t < .5; }); }
    sparks(bot, 8, 7, E[0], E[1]); vfxElem(bot, mv.el || 'fire', 1.1); S.stomp(); cam.shake = Math.max(cam.shake, .2);
    if (Math.hypot(P.s - s, P.x - x) < R && P.y - y < 2.5) foeHurt(u, K, mv, { unblock: true, kb: 7 }); return false;
  });
}
// a foe's own animation for a move: 'EX050+EX051' plays those in turn, 'A|B' one or the other; fitted into dur seconds
function foeAnim(u, spec, dur) {
  const K = u.m.skin, all = K && K.mixer && LOADED[K.slot] && LOADED[K.slot].animations; if (!all || !spec) return;
  const alts = spec.split('|'), pick = alts[Math.random() * alts.length | 0].split('+');
  const find = n => all.find(a => a.name === n) || all.find(a => a.name.endsWith('_' + n)) || all.find(a => a.name.toLowerCase() === n.toLowerCase());
  const cl = pick.map(find).filter(Boolean); if (!cl.length) return;
  const k = dur ? dur / cl.reduce((s, c) => s + c.duration, 0) : 1; u.q = cl.map(c => [c.name, Math.max(.05, c.duration * k)]); foeAnimNext(u);
}
function foeAnimNext(u) { const n = u.q && u.q.shift(); if (n) skinClip(u.m, n[0], n[1]); }
// where Gandalf is from a foe
const foeC = u => { const ds = P.s - u.s, dx = P.x - u.x, d = Math.hypot(ds, dx) || .01; return { ds, dx, d, toP: Math.atan2(dx, ds), dy: Math.abs(P.y - u.y) }; };
// choose an attack it's in reach of (and a turn to use it: no more than three come at you at once, four of the little ones; a champion any time)
function foeChoose(u, K, c) {
  const ok = K.mv.filter(m => c.d >= m.at[0] && c.d <= m.at[1]); if (!ok.length) { u.cd = .15; return; }
  if (!K.boss && khTokens() >= (u.lite ? 4 : 3) + (K.agg ? 1 : 0)) { u.cd = .25; return; }
  foeStart(u, K, ok[Math.random() * ok.length | 0], c);
}
function foeStart(u, K, mv, c, fast) {
  const F = FOE_MOVES[mv.k]; Object.assign(u, { state: 'wind', atk: 'mv', mv, t: 0, windT: mv.w * (fast ? .3 : 1) * (K.boss ? .85 : 1), h: c.toP, lockH: F.track ? undefined : c.toP, hits: 0, there: false, gone2: false, up: false, warn: false, air: false, dip: 0, tick: 0, dz: 0 });
  if (F.aim) F.aim(u, mv, c);
  const mm = F.mark && F.mark(u, mv, c); if (mm) khFx(mm, f => { warnPulse(f); return ukLive(u) && u.mv === mv && (u.state === 'wind' || (F.keep && u.state === 'atk')); });
  if (!F.noAnim) foeAnim(u, mv.clip, u.windT + F.dur(mv)); else foeAnim(u, mv.clip, u.windT);
  vfxCharge(tw(u.s, u.x, u.y + (u.m.hover || 0) + Math.min(2.2, .8 + u.r * .6)), mv.el ? elC(mv.el) : 0xff4020, Math.max(1, u.r * .8)); S.orcGrunt();
}
function foeEnd(u, K) {
  const mv = u.mv; Object.assign(u, { lockH: undefined, state: u.dz ? 'dizzy' : 'recover', t: 0, dizzy: u.dz || 0, cd: rand(.35, 1.1) * (mv.cd || 1) * (K.boss ? .7 : 1) * (K.agg ? .6 : 1), air: false, dip: 0, sunk: false, q: null });
  u.m.body.rotation.y = 0; u.m.body.rotation.x = 0; u.m.root.visible = u.m.shadow.visible = true; if (u.m.shade) shadeReset(u);
}
// --- Helm's Deep's second level: on the Deeping Wall in the rain, the Uruk-hai massed below. A berserker runs in with a torch: the wall goes up, Gandalf comes
//     down in the rubble, and then it's wave after wave through the breach, each kind wanting something different.
const DEEP = { t: 0, T: 6.2, blown: false };
function deepLayout() {
  const N = 121, C = 60, hs = new Float32Array(N * N), g = new Array(N * N).fill('g');
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, s = C - j, x = C - i, d = Math.hypot(s, x); let y = (Math.sin(s * .13) * Math.cos(x * .11) * .35) * ss(14, 22, d) + 30 * ss(30, 58, Math.abs(x)) + 26 * ss(20, 56, s); hs[k] = y; g[k] = d < 16 ? 'a' : 'g'; }
  const WH = 10, blocks = [[-2.5, 2.5, -62, -11, WH, 'floor', -30], [-2.5, 2.5, 11, 62, WH, 'floor', -30], [-3.2, -2.5, -62, -11, WH + 3, 'wall', -30], [2.5, 3.2, -62, -11, WH + 3, 'wall', -30], [-3.2, -2.5, 11, 62, WH + 3, 'wall', -30], [2.5, 3.2, 11, 62, WH + 3, 'wall', -30]];
  const W_ = [['o', 'o', 'u', 'u'], ['u', 'u', 's'], ['a', 'a', 'u', 'u'], ['p', 'p', 's', 'o'], ['j', 'j', 'j', 'u'], ['b', 'a', 'a', 'u'], ['c', 'u', 'u'], ['s', 's', 'p', 'j'], ['c', 'a', 'a', 'b'], ['c', 'c', 'p', 'j', 'a'], ['A']];
  const names = ['', 'SHIELDS! GET ROUND THEM, OR A FINISHER BREAKS THEM', 'CROSSBOWS! GUARD AS THE BOLT LANDS AND IT GOES BACK', 'PIKES! SIDESTEP THE RED LINE, THEN STRIKE', 'FANATICS! ROLL OFF THE RED CIRCLES', 'BERSERKERS AND BOLTS!', 'A CAPTAIN! KEEP OUT OF HIS WHIRL, THEN STRIKE', 'THEY KEEP COMING!', 'ANOTHER CAPTAIN!', 'THE LAST OF THEM!', 'A TROLL IN ARMOUR THROUGH THE BREACH!'];
  return { field: [-30, 30, -56, 56], start: [0, 0], startY: WH, startH: Math.PI, terrain: { w: N, h: N, hs, cx: C, cy: C, sea: -999, g },
    layout: { blocks, WH, plazas: [{ s: -3, x: 0, y: 0, r: 15, waves: [['A']], names: ['A TROLL IN ARMOUR THROUGH THE BREACH!'], horde: 500, hordeOf: 500, title: 'THE WALL IS BREACHED!', boss: true, last: true, breach: [-16, 0], from: [-17, 0], to: [-9.5, 0], ladders: [Math.PI - .9, Math.PI - .45, Math.PI, Math.PI + .45, Math.PI + .9], noAdds: true }] } };
}
function deepContent(L) { for (const [k, s, x] of [['q', 9, 7], ['b', 9, -7], ['su', 10, 0], ['b', -14, -9], ['q', -14, 9]]) addCrate(k, s, x, 0, terrainAt(s, x, true) + 2); }
function buildDeep(L, TH) {
  const T_ = L.terrain, first = scene.children.length, sky = TH.env, WH = L.layout.WH;
  const grd = surf(TX.hdRock, { sky, vc: true, rough: .92, bump: 2.6, wet: .55, env: .35 }), st = surf(TX.hdStone, { sky, rough: .82, bump: 3.2, wet: .75, env: .5, tri: 3.2 });
  groundMesh(T_, TX.hdRock, (k, sl, y) => k === 'a' ? [.42, .38, .32] : sl > 1.2 ? [.58, .58, .62] : [.42, .4, .3], 7, () => grd);
  wideFloor(TX.hdMud, 0x2a2820, 120, -2, 600);
  const boxes = []; for (const [x0, x1] of [[-62, -11], [11, 62]]) { const q = tw(0, (x0 + x1) / 2, WH / 2); boxes.push([q.x, q.y, q.z, x1 - x0, WH, 5, 0]); for (let x = x0 + .7; x < x1; x += 1.5) for (const s of [-2.85, 2.85]) { const m = tw(s, x, WH + .6); boxes.push([m.x, m.y, m.z, .85, 1.2, .5, 0]); } }
  stoneBox(boxes, st);
  { const cr = []; for (let k = 0; k < 520; k++) { const s = rand(-26, -120), x = rand(-90, 90), q = tw(s, x, terrainAt(s, x, true)), h = rand(1.7, 2.3); cr.push([q.x, q.y + h / 2, q.z, .38, h, .38, rand(0, 3)]); } TH.crowd = instanced(new THREE.CylinderGeometry(.7, 1, 1, 5), lam(0x16120f), cr); TH.crowdN = cr.length; }   // (the army waiting its turn: it thins as the horde is cut down)
  // torches of the army out in the coomb
  const tg = new THREE.Group(); for (let k = 0; k < 170; k++) { const s = rand(-30, -150), x = rand(-110, 110), sp = glowSprite(0xff9a40, rand(.7, 1.4), .85); tw(s, x, rand(1.5, 3), sp.position); tg.add(sp); } scene.add(tg); tg.userData.keep = true;
  bakeScenery(scene.children.slice(first));
  // the middle of the wall, over its culvert (it goes up), and the rubble left when it has
  const mid = new THREE.Group(); { const q = tw(0, 0, WH / 2); part(GEO_BOX, st, mid, q.x, q.y, q.z, 22, WH, 5); for (let x = -10.3; x < 11; x += 1.5) for (const s of [-2.85, 2.85]) { const m = tw(s, x, WH + .6); part(GEO_BOX, st, mid, m.x, m.y, m.z, .85, 1.2, .5); } const a = tw(-2.6, 0, 1.6); part(GEO_BOX, bas(0x060606), mid, a.x, a.y, a.z, 5, 3.2, .3); }
  scene.add(mid); TH.mid = mid;
  const rub = new THREE.Group(); for (let k = 0; k < 44; k++) { const x = (k % 2 ? 1 : -1) * rand(9.5, 13), s = rand(-5, 5), r = rand(.5, 1.7), q = tw(s, x, r * .3); const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), st); m.position.copy(q); m.scale.set(r, r * .7, r); m.rotation.set(rand(0, 3), rand(0, 3), 0); rub.add(m); }
  for (const sx of [-1, 1]) { const q = tw(0, sx * 11.2, WH * .4); const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), st); m.position.copy(q); m.scale.set(1.6, WH * .55, 3.2); rub.add(m); }
  rub.visible = false; scene.add(rub); TH.rub = rub;
}
function setupDeep() {
  if (!LV || !LV.deeping) return; const TH = THEMES.deeping; DEEP.t = 0; DEEP.blown = false; TH.mid.visible = true;  LV.hordeLeft = undefined; if (TH.crowd) TH.crowd.count = TH.crowdN; TH.rub.visible = false;
  if (!DEEP.floor) DEEP.floor = [solid(-2.5, 2.5, -11, 11, -30, LV.layout.WH, 'floor'), solid(-3.2, -2.5, -11, 11, -30, LV.layout.WH + 3, 'wall'), solid(2.5, 3.2, -11, 11, -30, LV.layout.WH + 3, 'wall')];
  for (const b of DEEP.floor) { if (!solids.includes(b)) solids.push(b); b.on = true; }
  if (!DEEP.run) DEEP.run = makeUruk('b'); DEEP.run.root.visible = DEEP.run.shadow.visible = false; setLetterbox(true);
}
function updateDeep(dt) {
  if (!LV || !LV.deeping || DEEP.blown || state !== 'play') return; DEEP.t += dt; const R_ = DEEP.run, TH = THEMES.deeping;
  if (DEEP.t < .1) banner('THE DEEPING WALL', 2.2);
  if (inp.jumpP && DEEP.t > 1) DEEP.t = Math.max(DEEP.t, DEEP.T);   // (L skips it)
  if (DEEP.t > 1.6 && DEEP.t < DEEP.T) { const k = Math.min(1, (DEEP.t - 1.6) / (DEEP.T - 1.8)), s = lerp(-44, -3, k); R_.root.visible = R_.shadow.visible = true; place(R_.root, s, 0, terrainAt(s, 0, true), 0); tw(s, 0, terrainAt(s, 0, true) + .03, R_.shadow.position); R_.body.rotation.x = .25; R_.armL.rotation.x = -2.6; skinPlay(R_, 'walk'); flame(tw(s, 0, terrainAt(s, 0, true) + 2.4), .7, 1); if (Math.random() < dt * 2) S.orcGrunt(); }
  if (DEEP.t > 3.2 && !DEEP.said) { DEEP.said = true; banner('A TORCH! HE IS RUNNING FOR THE CULVERT!', 2.4); }
  if (DEEP.t >= DEEP.T) {   // the wall goes up
    DEEP.blown = true; DEEP.said = false; cam.yaw = Math.PI; P.heading = Math.PI; cam.snap = true; R_.root.visible = R_.shadow.visible = false; TH.mid.visible = false; TH.rub.visible = true; for (const b of DEEP.floor) b.on = false; setLetterbox(false);
    flashV = 1.3; cam.shake = 1.8; S.boom && S.boom(); S.thunder && S.thunder(); P.vy = 7; P.ground = false; P.vs = rand(-1, 1); KH.invT = 2; Object.assign(gs.cp, { s: 6, x: 0, y: terrainAt(6, 0, true) });
    const c = tw(-2, 0, 3); bblast(c, 12); sparks(c, 160, 22, [1, .95, .7], [1, .5, .1], .5); for (let k = 0; k < 60; k++) bfire(tw(rand(-3, 3), rand(-10, 10), rand(0, 12)), rand(1.6, 3.4), 3);
    const st = TH.mid.children[0].material; for (let k = 0; k < 26; k++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(rand(.4, 1.2), 0), st), v = new V3(rand(-14, 14), rand(6, 22), rand(-14, 14)); m.position.copy(tw(rand(-2, 2), rand(-9, 9), rand(2, 10))); khFx(m, (f, d) => { v.y -= 26 * d; m.position.addScaledVector(v, d); m.rotation.x += d * 3; m.rotation.y += d * 2; return f.t < 2.6; }); }
  }
}
THEMES.deeping = natTheme({
  wallTex: TX.hdStone, floorTex: TX.hdFlag, tint: [.8, .82, .86], door: 0x6a6a7a,
  env: { sky: [0x020308, 0x0a1018, 0x1a2230, 0x3a2a20], fog: [35, 240], fogC: 0x0c1118, amb: [0x4a5870, .75], hemi: [0x8a9ab8, 0x1a1410, .55], sun: [0xa8b8e8, .55], east: [0xff8a40, .3], bolts: true, cloud: 0x3a4250, bloom: 1, sunDir: [40, 90, 60] },
  orc: MT_ORC,
  scenery(L) { buildDeep(L, this); },
});
// --- Balin's Chamber, Moria's second level: the hall with the tomb in a shaft of daylight, drums in the deep, goblins through the door in waves, and then
//     the door comes in and a cave troll with it, the Kingdom Hearts way: he smashes his club onto a red circle (and it sticks: strike), sweeps it round
//     (jump, or guard), charges along a red line until he hits something (and reels: strike), and hurls lumps of the wall. UP HIS BACK finishes him.
function balinLayout() {
  const tomb = [[-2, 2, -1.35, 1.35, 1.7, 'wall']], pil = []; for (const sx of [-1, 1]) for (const s of [-15, -7, 1, 9, 17]) { pil.push([s, sx * 13.4]); tomb.push([s - 1, s + 1, sx * 13.4 - 1, sx * 13.4 + 1, 16, 'wall']); }
  return { field: [-22, 22, -16, 16], start: [12, 0], startH: Math.PI, layout: { blocks: tomb, pil, plazas: [{ s: 0, x: 0, y: 0, r: 12.8, waves: [['o', 'o', 'o'], ['o', 'o', 'o', 'a'], ['o', 'o', 's', 'a'], ['T']], names: ['', 'DRUMS IN THE DEEP! THEY ARE COMING!', 'MORE THROUGH THE DOOR!', 'THE DOOR! A CAVE TROLL!'], title: 'THEY HAVE A CAVE TROLL', boss: true, last: true, breach: [-20, 0], ladders: [Math.PI - .25, Math.PI, Math.PI + .25], noAdds: true }] } };
}
function balinContent(L) { for (const [k, s, x] of [['q', 8, 8], ['b', 8, -8], ['su', -8, 8], ['b', -8, -8]]) addCrate(k, s, x, 0, 4); }
function buildBalin(L, TH) {
  const Y = L.layout, first = scene.children.length, sky = TH.env, H_ = 15;
  const ftx = TX.hdFlag.clone(); ftx.needsUpdate = true; ftx.wrapS = ftx.wrapT = THREE.RepeatWrapping; ftx.repeat.set(9, 12);
  const flag = surf(ftx, { sky, color: 0x6a6670, rough: .55, bump: 3, env: .4 }), st = surf(TX.hdStone, { sky, color: 0x5a5660, rough: .75, bump: 3.2, env: .3, tri: 3 });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(36, 48), flag); fl.rotation.x = -Math.PI / 2; tw(0, 0, 0, fl.position); fl.receiveShadow = true; scene.add(fl);
  const roof = new THREE.Mesh(GEO_BOX, st); tw(0, 0, H_ + .5, roof.position); roof.scale.set(38, 1, 50); scene.add(roof);
  const boxes = []; const add = (s, x, y, w, h, d) => { const q = tw(s, x, y); boxes.push([q.x, q.y, q.z, w, h, d, 0]); };
  add(23, 0, H_ / 2, 38, H_, 2); add(0, 17, H_ / 2, 2, H_, 48); add(0, -17, H_ / 2, 2, H_, 48);
  for (const sx of [-1, 1]) add(-23, sx * 11, H_ / 2, 16, H_, 2); add(-23, 0, 11.5, 6, 7, 2);
  for (const [s, x] of Y.pil) { const q = tw(s, x, 0); part(new THREE.CylinderGeometry(.85, 1, H_, 10), st, scene, q.x, q.y + H_ / 2, q.z); part(new THREE.CylinderGeometry(1.25, 1.25, .6, 10), st, scene, q.x, q.y + .3, q.z); part(new THREE.CylinderGeometry(1.25, .85, 1, 10), st, scene, q.x, q.y + H_ - .5, q.z); }
  stoneBox(boxes, st);
  // the tomb in the very middle of the hall, pale stone, and the shaft of daylight falling on it from the opening high in the roof
  { const q = tw(0, 0, 0), pale = surf(TX.marble, { sky, color: 0xe8e0d0, rough: .55, bump: 1.6, env: .35 }), step = surf(TX.marble, { sky, color: 0xb8b0a4, rough: .7, bump: 1.6, env: .2 });
    part(GEO_BOX, step, scene, q.x, q.y + .16, q.z, 3.6, .32, 5); part(GEO_BOX, pale, scene, q.x, q.y + .85, q.z, 2.3, 1.1, 3.9); part(GEO_BOX, pale, scene, q.x, q.y + 1.52, q.z, 2.65, .26, 4.25);
    for (let k = 0; k < 7; k++) part(GEO_BOX, lam(0x5a5650), scene, q.x + 1.16, q.y + .85, q.z - 1.35 + k * .45, .02, .46, .24);   // (his runes)
    const A = tw(9, -5, 15.2), B_ = tw(0, 0, 1.2), dir = A.clone().sub(B_), len = dir.length(), mid = A.clone().add(B_).multiplyScalar(.5); dir.normalize();
    for (const [r0, r1, op] of [[1.4, 3.1, .1], [1, 2.2, .13], [.6, 1.4, .16]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, len, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); c.position.copy(mid); c.quaternion.setFromUnitVectors(UPV, dir); c.userData.keep = true; scene.add(c); }
    const hole = new THREE.Mesh(new THREE.CircleGeometry(1.7, 20), bas(0xfff8e0)); hole.position.copy(A); hole.rotation.x = Math.PI / 2; scene.add(hole); const hg = glowSprite(0xfff0c8, 8, .8); hg.position.copy(A); scene.add(hg);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(4.6, 32), new THREE.MeshBasicMaterial({ map: TX.glow, color: 0xfff0c8, transparent: true, opacity: .4, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); pool.rotation.x = -Math.PI / 2; tw(0, 0, .04, pool.position); pool.userData.keep = true; scene.add(pool);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(2.65, 4.25), new THREE.MeshBasicMaterial({ map: TX.glow, color: 0xfff0c8, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); top.rotation.x = -Math.PI / 2; tw(0, 0, 1.67, top.position); top.userData.keep = true; scene.add(top);
    L.glows = [{ p: tw(.6, -.3, 5.5), c: 0xfff0d0, i: 5.5, pri: -5 }]; TH.beam = [A, B_]; }
  // bones of Balin's folk, a well in the corner, torches on the columns
  const bone = lam(0x8a8474), list = []; for (let k = 0; k < 22; k++) { const q = tw(rand(-20, 20), (k % 2 ? 1 : -1) * rand(5, 15), .03); list.push([q.x, q.y, q.z, .05, .05, rand(.3, .55), rand(0, 3)]); } instanced(GEO_BOX, bone, list);
  for (let k = 0; k < 4; k++) { const q = tw(rand(-20, 20), (k % 2 ? 1 : -1) * rand(6, 15), .16); part(GEO.sph, bone, scene, q.x, q.y, q.z, .16, .18, .18); }
  { const q = tw(17, 12.5, 0); part(new THREE.CylinderGeometry(1.3, 1.4, 1, 14, 1, true), st, scene, q.x, q.y + .5, q.z); part(new THREE.CircleGeometry(1.3, 14), bas(0x020202), scene, q.x, q.y + .3, q.z).rotation.x = -Math.PI / 2; L.layout.blocks.push([15.6, 18.4, 11, 14, 1, 'wall']); }
  for (const [s, x] of Y.pil) addTorch(s, x * .92, 3.4);
  bakeScenery(scene.children.slice(first));
  // the door (it comes in with the troll)
  const dr = new THREE.Group(), wd = lam(0x4a3420); for (const sx of [-1, 1]) { const q = tw(-22.6, sx * 1.5, 4); part(GEO_BOX, wd, dr, q.x, q.y, q.z, 2.9, 8, .4); } scene.add(dr); TH.door = dr;
}
function makeTroll(slot = 'cavetroll') {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); const SK = lam(0x6a6a58, { emissive: 0x0c0c08 }), DK = lam(0x3a3a30), WD = lam(0x4a3420);
  part(GEO.sph, SK, body, 0, 3.1, 0, 1.25, 1.35, 1); part(GEO.sph, SK, body, 0, 4.3, .15, 1, .8, .85); const head = new THREE.Group(); head.position.set(0, 5, .55); body.add(head); part(GEO.sph, SK, head, 0, 0, 0, .46, .4, .52); for (const sx of [-1, 1]) { part(GEO.sph, bas(0xffb030), head, sx * .2, .08, .42, .06, .05, .05); part(GEO.cone, DK, head, sx * .18, -.28, .36, .04, .2, .04); }
  const legs = [-1, 1].map(sx => { const g = new THREE.Group(); g.position.set(sx * .62, 2, 0); body.add(g); part(GEO.cylT, SK, g, 0, 0, 0, .42, 2, .42); part(GEO_BOX, DK, g, 0, -2, .2, .6, .24, .9); return g; });
  const arm = sx => { const g = new THREE.Group(); g.position.set(sx * 1.2, 4.3, 0); body.add(g); part(GEO.cylT, SK, g, 0, 0, 0, .32, 2.6, .32); return g; };
  const armR = arm(1), armL = arm(-1), club = new THREE.Group(); club.position.set(0, -2.6, .1); armR.add(club); part(GEO.cyl, WD, club, 0, 0, 1, .16, 2.4, .16).rotation.x = Math.PI / 2; part(GEO.sph, WD, club, 0, 0, 2.3, .42, .42, .7);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.8, 14), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .45, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; scene.add(shadow); scene.add(root); root.visible = shadow.visible = false;
  const M = { root, body, head, legs, armR, armL, club, shadow }; addSkin(M, slot, body, root); if (M.skin) M.skin.temp = true; return M;
}
function spawnTroll(pl, delay = 0, arm = false) {
  const fr = LV.balin ? [-21, 0] : pl.from || [pl.s + (P.s > pl.s ? -1 : 1) * (pl.r + 3), pl.x], to = LV.balin ? [-10.5, 0] : pl.to || [lerp(fr[0], pl.s, .55), lerp(fr[1], pl.x, .55)];
  const b = { m: makeTroll(arm ? 'armtroll' : 'cavetroll'), fr, to, boss: true, kind: 'T', name: arm ? 'ARMOURED TROLL' : 'CAVE TROLL', hp: pl.bossHp || (arm ? 1000 : 850), max: pl.bossHp || (arm ? 1000 : 850), bars: 3, r: 1.5, tall: 5.4, plaza: pl, stag: 0, flash: 0, rev: 0, phase: 1, a: null, state: 'intro', t: -delay - .5, s: fr[0], x: fr[1], y: 0, h: 0, cd: 1.2, n: 0, upd: trUpdate, hitFn: trHit, reactFn: (u, d) => u.state === 'stun' && u.hp <= u.max * .3 && d < 6 ? 'climb' : null, reaction: trReaction };
  URUKS.push(b); KH.boss = b; Music.mode = 1; return b;
}
function trEnd(b) { if (b.a) for (const f of b.a.fx) f.dead = true; b.a = null; b.state = 'idle'; b.t = 0; b.cd = rand(.8, 1.5) / (b.phase > 1 ? 1.3 : 1); }
function trHit(b, dmg, fin, air, react) {
  if (!ukLive(b) || b.state === 'intro') return; const p = tw(lerp(b.s, P.s, .4), lerp(b.x, P.x, .4), P.y + 1.3);
  if (b.state === 'stun' || (b.a && b.a.ph === 'stuck')) dmg *= 1.6; if (KH.form > 0) dmg *= 1.5;
  b.hp -= dmg; b.flash = .1; if (!react) b.rev += fin ? 18 : 7; KH.target = b; KH.targetT = 6; if (KH.form <= 0) KH.drive = Math.min(100, KH.drive + 2); KH.hitstop = Math.max(KH.hitstop, fin ? .07 : .035); cam.shake = Math.max(cam.shake, fin ? .3 : .12); sparks(p, fin ? 24 : 12, fin ? 8 : 5, [1, .9, .7], [.5, .4, .2]); S.saberHit();
  if (b.hp <= 0) { b.hp = 0; trEnd(b); b.state = 'fall'; b.t = 0; b.dead = true; KH.react = null; skinPlay(b.m, 'die'); banner('THE TROLL IS SLAIN!', 2.2); S.roar(); cam.shake = .7; KH.hitstop = .3; Music.mode = 0; if (!b.noWipe) for (const o of URUKS) if (!o.boss && ukLive(o)) khHit(o, 999, true); return; }
  if (b.phase === 1 && b.hp <= b.max * .5) { b.phase = 2; trEnd(b); b.state = 'roar'; b.t = 0; banner('HE RAGES!', 1.4); S.roar(); }
}
function trReaction() { const b = KH.boss; if (!b) return; S.smash(); KH.hitstop = .4; cam.shake = 1; flashV = Math.max(flashV, .6); banner('UP HIS BACK!', 1.8); skinClip(hob, khc(KH_SORA.ground[4], 'attack_e'), .8); P.y = 4.8; P.ground = false; P.vy = 3; sparks(tw(b.s, b.x, 5), 60, 11, [1, 1, 1], [.7, .85, 1], .3); trHit(b, 9999, true, false, true); }
function trUpdate(b, dt) {
  const m = b.m; b.t += dt; b.flash -= dt; b.rev = Math.max(0, b.rev - dt * 10); if (b.t < 0) return;
  const ds = P.s - b.s, dx = P.x - b.x, d = Math.hypot(ds, dx) || .01, toP = Math.atan2(dx, ds), live = state === 'play', pl = b.plaza, A = b.a, p2 = b.phase > 1;
  const keep = (s, x) => { const es = s - pl.s, ex = x - pl.x, dd = Math.hypot(es, ex) || .01, r = clamp(dd, LV.balin ? 3.6 : 0, pl.r - 1); return dd === r ? [s, x] : [pl.s + es / dd * r, pl.x + ex / dd * r]; }, gy = landAt(b.s, b.x); let walk = 0, arm = -.25;
  const fxm = (mm) => { const f = khFx(mm, g => { warnPulse(g); return true; }); b.a.fx.push(f); };
  switch (b.state) {
    case 'intro':
      if (!b.shown) { b.shown = true; m.root.visible = m.shadow.visible = true; S.smash(); S.roar(); cam.shake = 1; flashV = Math.max(flashV, .25); const D = THEMES.balin.door; if (LV.balin) D.visible = false; const c = tw(b.fr[0] - (LV.balin ? 1 : 0), b.fr[1], 3 + gy); sparks(c, 60, 12, [.8, .6, .4], [.4, .3, .2], .35); for (let k = 0; k < 14; k++) { const q = new THREE.Mesh(GEO_BOX, lam(0x4a3420)), v = new V3(rand(-5, 5), rand(3, 8), rand(5, 14)); q.scale.set(rand(.3, 1.2), rand(.3, 1.6), .15); q.position.copy(tw(-22, rand(-3, 3), rand(.5, 7))); khFx(q, (f, dd) => { v.y -= 20 * dd; q.position.addScaledVector(v, dd); q.rotation.x += dd * 5; if (q.position.y < .1) { q.position.y = .1; v.set(0, 0, 0); } return f.t < 3; }); } skinClip(m, 'attack_a', 1); }
      b.s = lerp(b.fr[0], b.to[0], Math.min(1, b.t / 1.6)); b.x = lerp(b.fr[1], b.to[1], Math.min(1, b.t / 1.6)); b.h = toP; walk = 1; if (b.t > 1.9) trEnd(b); break;
    case 'idle': {
      b.h += angDiff(b.h, toP) * Math.min(1, dt * 3); if (d > 3.4) { [b.s, b.x] = keep(b.s + ds / d * (p2 ? 3 : 2.4) * dt, b.x + dx / d * (p2 ? 3 : 2.4) * dt); walk = 1; }
      b.cd -= dt; if (!live || b.cd > 0) break; b.n++;
      const r = Math.random(); let t = d < 5 ? (r < .5 ? 'smash' : 'sweep') : d < 11 ? (r < .4 ? 'charge' : r < .7 ? 'throw' : 'smash') : r < .6 ? 'charge' : 'throw'; if (b.rev >= 100) { b.rev = 0; t = 'sweep'; } if (b.last === t && Math.random() < .5) t = d < 5 ? 'sweep' : 'throw'; b.last = t;
      const a = b.a = { type: t, t: 0, ph: 'wind', fx: [], w: { smash: .95, sweep: .8, charge: .9, throw: .8 }[t] * (p2 ? .85 : 1) }; b.state = 'atk'; a.h = toP; b.h = toP; S.orcGrunt();
      if (t === 'smash') { a.at = keep(b.s + Math.cos(toP) * 3.4, b.x + Math.sin(toP) * 3.4); fxm(warnMesh(a.at[0], a.at[1], 0, 2.9)); skinClip(m, 'attack_a', a.w + .5); }
      if (t === 'sweep') { fxm(warnMesh(b.s, b.x, 1, 5.8, toP - 1.45, toP + 1.45)); skinClip(m, 'attack_b', a.w + .5); }
      if (t === 'charge') { fxm(warnMesh(b.s, b.x, 1, 16, toP - .2, toP + .2)); S.roar(); a.v = [Math.cos(toP) * 15, Math.sin(toP) * 15]; }
      if (t === 'throw') { a.at = [P.s + P.vs * .7, P.x + P.vx * .7]; a.at = keep(a.at[0], a.at[1]); fxm(warnMesh(a.at[0], a.at[1], 0, 2.4)); skinClip(m, 'attack_c', a.w + .5); }
      break;
    }
    case 'atk': {
      A.t += dt; if (A.ph === 'wind') { arm = -2.6; if (A.t >= A.w) { A.ph = 'go'; A.t = 0; } break; }
      arm = .7;
      switch (A.type) {
        case 'smash': if (!A.hit) { A.hit = true; A.fx.forEach(f => f.dead = true); const p = tw(A.at[0], A.at[1], gy + .2); sparks(p, 40, 9, [.9, .8, .6], [.5, .4, .2], .3); dustAt(A.at[0], A.at[1], gy, 16); S.smash(); cam.shake = .9; if (Math.hypot(P.s - A.at[0], P.x - A.at[1]) < 2.9 && P.y < gy + 1) khHurt(20, b, { kb: 13 }); if (p2) bossWave(b, A.at[0], A.at[1], 9, 8, 10); } A.ph = 'stuck'; if (A.t > 1.5) trEnd(b); break;   // (the club sticks: strike him)
        case 'sweep': if (!A.hit && A.t > .1) { A.hit = true; A.fx.forEach(f => f.dead = true); S.whoosh(); cam.shake = .4; if (d < 5.8 && Math.abs(angDiff(toP, A.h)) < 1.5 && P.y < gy + 1.1) khHurt(16, b, { kb: 13 }); } b.h = A.h + lerp(1.2, -1.2, Math.min(1, A.t / .35)); if (A.t > .8) { b.h = A.h; trEnd(b); } break;
        case 'charge': { const ns = b.s + A.v[0] * dt, nx = b.x + A.v[1] * dt, [ks, kx] = keep(ns, nx), hitPil = LV.balin && LV.layout.pil.some(q => Math.hypot(q[0] - ns, q[1] - nx) < 2.4); walk = 2; if (ks !== ns || kx !== nx || hitPil || A.t > 1.5) { A.fx.forEach(f => f.dead = true); S.smash(); cam.shake = .9; dustAt(b.s, b.x, 0, 14); b.a = null; b.state = 'stun'; b.t = 0; b.stunT = 2.4; banner('HE REELS!', .9); break; } b.s = ks; b.x = kx; if (!A.hit && d < 2.5) { A.hit = true; khHurt(18, b, { unblock: true, kb: 15 }); } break; }
        case 'throw': if (!A.thrown) { A.thrown = true; const rock = fallRock(), p0 = tw(b.s, b.x, gy + 5.4), p1 = tw(A.at[0], A.at[1], gy + .4), at = A.at; scene.add(rock); S.whoosh(); khFx(rock, f => { const k = Math.min(1, f.t / .85); rock.position.lerpVectors(p0, p1, k); rock.position.y += Math.sin(k * Math.PI) * 4; rock.rotation.x += .1; if (k < 1) return true; sparks(p1, 24, 7, [.8, .7, .6], [.4, .3, .2], .25); S.stomp(); if (Math.hypot(P.s - at[0], P.x - at[1]) < 2.4 && P.y < 1.2) khHurt(14, { s: at[0], x: at[1] }, { unblock: true, kb: 8 }); A.fx.forEach(q => q.dead = true); return false; }); } if (A.t > 1) { b.a = null; b.state = 'idle'; b.t = 0; b.cd = rand(.5, 1); } break;
      }
      break;
    }
    case 'stun': arm = .4; if (Math.random() < .3) sparks(tw(b.s, b.x, 5.6), 2, 2, [1, 1, .8], [1, .8, .2]); if (b.t > b.stunT) trEnd(b); break;
    case 'roar': arm = -2.6; if (!b.called && b.t > .6) { b.called = true; for (let k = 0; k < 3; k++) spawnUruk('o', pl, Math.PI + (k - 1) * .25, k * .3); } if (b.t > 1.5) trEnd(b); break;
    case 'fall': m.body.rotation.x = damp(m.body.rotation.x, -1.45, 2, dt); if (b.t > 1.4 && !b.thud) { b.thud = true; S.smash(); cam.shake = 1; dustAt(b.s, b.x, gy, 22); } if (b.t > 3) { khRemove(b); return; } break;
  }
  if (d < b.r + .5 && b.state !== 'fall' && m.root.visible) { P.s = b.s + ds / d * (b.r + .5); P.x = b.x + dx / d * (b.r + .5); }
  b.y = gy; place(m.root, b.s, b.x, gy, b.h); tw(b.s, b.x, gy + .03, m.shadow.position); const ph = T * 5; m.legs.forEach((l, i) => l.rotation.x = Math.sin(ph + i * Math.PI) * .45 * Math.min(1, walk)); m.armR.rotation.x = damp(m.armR.rotation.x, arm, 12, dt); m.armL.rotation.x = -.3 + Math.sin(ph) * .25 * Math.min(1, walk); if (b.state !== 'fall') m.body.rotation.x = b.state === 'stun' ? .3 : 0;
  skinPlay(m, b.state === 'fall' ? 'die' : b.state === 'stun' ? 'hit' : b.state === 'roar' ? 'attack' : walk ? 'walk' : 'idle');
}
function setupBalin() { if (LV && LV.balin) THEMES.balin.door.visible = true; }
function updateBalin(dt) {   // the drums in the deep, until the troll is in; dust shaken down from the roof
  if (!LV || !LV.balin || state === 'map' || state === 'title') return; if (Math.random() < dt * 22) { const [A, B_] = THEMES.balin.beam, k = Math.random(); fx.spawn(lerp(A.x, B_.x, k) + rand(-1.8, 1.8) * (1.4 - k), lerp(A.y, B_.y, k), lerp(A.z, B_.z, k) + rand(-1.8, 1.8) * (1.4 - k), rand(-.1, .1), rand(-.15, .05), rand(-.1, .1), rand(1.5, 3), .07, .05, [1, .95, .8], [1, .9, .6], 0, 0); } if (state !== 'play') return; const b = KH.boss; if (b && b.kind === 'T') return; BALIN_T -= dt;
  if (BALIN_T < 0) { BALIN_T = 1.05; S.stomp(); cam.shake = Math.max(cam.shake, .1); for (let k = 0; k < 3; k++) smoke.spawn(...tw(rand(-20, 20), rand(-15, 15), rand(11, 14.5)).toArray(), 0, -1.6, 0, 1.4, 1, 2.4, [.5, .48, .45], [.6, .58, .55], .5, .2); }
}
let BALIN_T = 3;
THEMES.balin = natTheme({
  wallTex: TX.hdStone, floorTex: TX.hdFlag, tint: [.7, .7, .74], door: 0x6a6a7a,
  env: { sky: [0x020203, 0x040406, 0x08080c, 0x0c0c10], fog: [24, 90], fogC: 0x0c0e12, amb: [0x4a5868, .55], hemi: [0x8a98a8, 0x2a2018, .36], sun: [0xfff0c8, .08], east: [0xffa060, .12], bloom: .9, sunDir: [10, 80, 60] },
  orc: { sk: 0x8a907a, ska: 0xa0a488, ar: 0x2a2630, le: 0x3a2a1a, met: 0x1e1c22, sc: .85 },
  scenery(L) { buildBalin(L, this); },
});
// --- the Stairs of Cirith Ungol, a level of its own: seen from the side, climbing a cliff in flights that double back, one lane in front and one behind,
//     landings between them. Steps grind back into the rock in a wave (they flush red first), boulders bound down the flights (jump them), orcs hold the
//     landings. Each landing is a checkpoint. At the top, the tunnel.
function ustairLayout() {
  const { FLIGHTS, STEPS, RISE, X, LAND } = USTAIR, steps = [], blocks = [], lands = [];
  for (let i = 0; i <= FLIGHTS; i++) { const left = i % 2 === 0, y = i * RISE, x0 = left ? -LAND : X, x1 = left ? -X : LAND; lands.push({ x0, x1, y, mid: (x0 + x1) / 2 }); blocks.push([-3.4, 3.4, x0, x1, y, 'floor', y - 1]); }
  for (let i = 0; i < FLIGHTS; i++) {
    const dir = i % 2 === 0 ? 1 : -1, front = i % 2 === 0, s0 = front ? -3.4 : .2, s1 = front ? -.2 : 3.4, w = 2 * X / STEPS, slide = i % 2 === 1 || i === 4, per = i < 3 ? 3.6 : 3;
    for (let k = 0; k < STEPS; k++) { const xa = dir * (-X + k * w), xb = dir * (-X + (k + 1) * w), y = i * RISE + (k + 1) * RISE / STEPS, g = slide && k > 2 && k < STEPS - 2 && (k % 8 < 3) ? (k / 8 | 0) : -1; steps.push({ i, k, s0, s1, x0: Math.min(xa, xb), x1: Math.max(xa, xb), y, g, per }); }
  }
  return { field: [-3.4, 3.4, -LAND, LAND], start: [0, lands[0].mid], noFloor: true, sideview: true, layout: { blocks, steps, lands, plazas: [] } };
}
function ustairContent(L) {
  const Y = L.layout, { RISE } = USTAIR;
  for (const q of Y.steps) if (q.k % 5 === 2 && q.g < 0) addApple((q.s0 + q.s1) / 2, (q.x0 + q.x1) / 2, q.y + 1);
  for (let i = 1; i < Y.lands.length - 1; i++) { const l = Y.lands[i], at = (s, x) => addCrate(s, x, l.mid + (l.mid > 0 ? 1.4 : -1.4)); addCrate(i % 2 ? 'q' : 'b', 2.4, l.mid + (l.mid > 0 ? 1.6 : -1.6), 0, l.y + 2); if (i % 2 === 0) addCrate('su', -2.4, l.mid + (l.mid > 0 ? 1.6 : -1.6), 0, l.y + 2); }
  for (const [i, kind] of [[1, 'grunt'], [2, 'grunt'], [3, 'archer'], [4, 'grunt'], [5, 'archer']]) { const l = Y.lands[i]; addOrc(kind, 0, l.mid, { y: l.y, patrol: kind === 'grunt' ? { ax: 's', amp: 2, sp: 1.6 } : null }); }
}
function buildUstair(L, TH) {
  const Y = L.layout, first = scene.children.length, sky = TH.env;
  const st = surf(TX.hdStone || TX.rock, { sky, color: 0xf0ead8, rough: .8, bump: 3, tri: 2.4 }), rk = surf(TX.rock, { sky, color: 0x38342e, rough: .9, bump: 3.4, tri: 6 });
  { const q = tw(6, 0, 28); part(GEO_BOX, rk, scene, q.x, q.y, q.z, 150, 110, 5); }
  for (let k = 0; k < 40; k++) { const q = tw(rand(3.2, 4), rand(-28, 28), rand(0, 50)), r = rand(1, 3); part(new THREE.DodecahedronGeometry(1, 0), rk, scene, q.x, q.y, q.z, r, r * .8, r * .5).rotation.set(rand(0, 3), rand(0, 3), 0); }
  wideFloor(TX.rock, 0x1a1c14, 90, -12, 900);
  const boxes = []; for (const l of Y.lands) { const q = tw(0, (l.x0 + l.x1) / 2, l.y - .4); boxes.push([q.x, q.y, q.z, l.x1 - l.x0, .8, 6.8, 0]); const c = tw(2.4, (l.x0 + l.x1) / 2, l.y - 2); boxes.push([c.x, c.y, c.z, 3.6, 3.2, 2, 0]); }
  const fixed = Y.steps.filter(q => q.g < 0); for (const q of fixed) { const c = tw((q.s0 + q.s1) / 2, (q.x0 + q.x1) / 2, q.y - .3); boxes.push([c.x, c.y, c.z, q.x1 - q.x0 + .02, .6, q.s1 - q.s0, 0]); }
  stoneBox(boxes, st);
  for (const l of Y.lands) addTorch(3.1, l.mid, l.y + 2.6);
  // the tunnel mouth at the top of the last flight: Shelob's lair and the way into Mordor
  { const l = Y.lands[Y.lands.length - 1], q = tw(3.2, l.mid, l.y + 2.4); part(GEO_BOX, bas(0x020302), scene, q.x, q.y, q.z, 3.6, 4.8, .2); const gl = glowSprite(0x9aff6a, 7, .35); gl.position.copy(tw(2.6, l.mid, l.y + 2.4)); scene.add(gl); TH.door = { s: 2.2, x: l.mid, y: l.y }; }
  bakeScenery(scene.children.slice(first));
  // the steps that move, each its own
  TH.warnM = surf(TX.hdStone || TX.rock, { sky, color: 0xff5a30, rough: .7, bump: 2, glow: .35 }); TH.stM = st; TH.moving = [];
  for (const q of Y.steps) if (q.g >= 0) { const m = new THREE.Mesh(GEO_BOX, st), c = tw((q.s0 + q.s1) / 2, (q.x0 + q.x1) / 2, q.y - .3); m.position.copy(c); m.scale.set(q.x1 - q.x0 + .02, .6, q.s1 - q.s0); scene.add(m); q.mesh = m; q.home = c.clone(); TH.moving.push(q); }
  TH.rocks = [];
}
function setupUstair() {
  if (!LV || !LV.sideview) return; const Y = LV.layout; USTAIR.t = 0; USTAIR.land = 0; USTAIR.bt = 2; for (const r of THEMES.ustair.rocks) scene.remove(r.m); THEMES.ustair.rocks = [];
  for (const q of Y.steps) q.b = solid(q.s0, q.s1, q.x0, q.x1, q.y - .6, q.y, 'floor');
}
function updateUstair(dt) {
  if (!LV || !LV.sideview || state === 'map' || state === 'title') return; const TH = THEMES.ustair, Y = LV.layout; USTAIR.t += dt; const t = USTAIR.t;
  for (const q of TH.moving) {   // red for a moment, then back into the rock, and out again
    const ph = (t + q.g * .75 + q.i) % q.per, warn = ph > q.per - 2.2 && ph <= q.per - 1.3, gone = ph > q.per - 1.3; q.mesh.material = warn ? TH.warnM : TH.stM; q.b.on = !gone;
    const ty = gone ? q.home.y - 2.2 : q.home.y, sh = warn ? Math.sin(t * 40) * .03 : 0; q.mesh.position.y = damp(q.mesh.position.y, ty, 12, dt) + sh; q.mesh.visible = !gone || q.mesh.position.y > q.home.y - 2;
  }
  if (state !== 'play') return;
  // the landing he last stood on is where he comes back
  Y.lands.forEach((l, i) => { if (i > USTAIR.land && P.ground && P.x > l.x0 && P.x < l.x1 && Math.abs(P.y - l.y) < .3) { USTAIR.land = i; Object.assign(gs.cp, { s: 0, x: l.mid, y: l.y, t: gs.time }); S.check && S.check(); if (i < Y.lands.length - 1) banner(`LANDING ${i} OF ${Y.lands.length - 1}`, 1); } });
  // boulders down the flight he's on, on the flights that have them
  const flight = Math.floor(clamp(P.y, 0, USTAIR.RISE * USTAIR.FLIGHTS - .01) / USTAIR.RISE); USTAIR.bt -= dt;
  if ((flight === 2 || flight === 3 || flight === 5) && USTAIR.bt <= 0) {
    USTAIR.bt = flight === 5 ? 2.2 : 2.9; const front = flight % 2 === 0, dir = front ? -1 : 1, m = fallRock(); m.scale.setScalar(1.2); scene.add(m);
    TH.rocks.push({ m, x: -dir * USTAIR.X, dir, s: front ? -1.8 : 1.8, flight, ph: 0 }); S.stomp();
  }
  for (let i = TH.rocks.length - 1; i >= 0; i--) {
    const r = TH.rocks[i]; r.x += r.dir * 9.5 * dt; r.ph += dt * 6; const u = (r.flight % 2 === 0 ? r.x + USTAIR.X : USTAIR.X - r.x) / (2 * USTAIR.X), gy = r.flight * USTAIR.RISE + u * USTAIR.RISE, y = gy + 1.1 + Math.abs(Math.sin(r.ph)) * .7; tw(r.s, r.x, y, r.m.position); r.m.rotation.z += r.dir * dt * 7;
    if (Math.abs(P.x - r.x) < 1.3 && Math.abs(P.s - r.s) < 1.7 && Math.abs(P.y + .6 - y) < 1.4 && P.invT <= 0) { hurt('hit'); P.invT = 1; }
    if (u < -.02 || u > 1.02) { sparks(r.m.position, 14, 6, [.7, .7, .6], [.3, .3, .2], .25); scene.remove(r.m); TH.rocks.splice(i, 1); }
  }
  const D = TH.door; if (Math.hypot(P.s - D.s, P.x - D.x) < 2.2 && Math.abs(P.y - D.y) < 2) roamWin('THE TOP OF THE STAIRS!');
}
THEMES.ustair = natTheme({
  wallTex: TX.rock, floorTex: TX.rock, tint: [.8, .84, .74], door: 0x4a5a3a,
  env: { sky: [0x06060a, 0x141420, 0x2a2438, 0x5a3a48], fog: [34, 180], fogC: 0x1a1824, amb: [0x7a7a80, .95], hemi: [0xc8c8d8, 0x2a2420, .7], sun: [0xe0d8c8, .85], east: [0x90ff70, .18], sunDir: [-30, 60, -70], embers: true },
  orc: MT_ORC,
  scenery(L) { buildUstair(L, this); },
});

// --- Osgiliath: on the top of a round tower in the ruins, with a bow, the Nine wheeling round it on their fell beasts, three at a time. Each circles, then
//     spits fire onto a red circle or swoops across the tower along a red line. U takes aim; three arrows each.
const FLY = { list: [], left: 9, wave: 0, t: 0 };
const flyLive = f => f.on && (f.state === 'in' || f.state === 'circle' || f.state === 'swoop');
function osgLayout() {
  const SC = 3, N = 161, C = 80, hs = new Float32Array(N * N), g = new Array(N * N).fill('g'), riv = x => -38 + Math.sin(x * .012) * 16;
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, s = (C - j) * SC, x = (C - i) * SC, rd = Math.abs(s - riv(x)); hs[k] = lerp(-3, Math.sin(s * .05) * Math.cos(x * .04) * .7, ss(14, 24, rd)) + 10 * ss(170, 240, Math.hypot(s, x)); g[k] = rd < 16 ? 'r' : 'g'; }
  const blocks = [[-9.5, 9.5, -9.5, 9.5, OSG.TOP, 'floor', -30]]; for (let k = 0; k < 44; k++) { const a = k / 44 * TAU, s = Math.cos(a) * (OSG.R + .9), x = Math.sin(a) * (OSG.R + .9); blocks.push([s - .9, s + .9, x - .9, x + .9, OSG.TOP + 5, 'wall', -30]); }
  return { field: [-12, 12, -12, 12], start: [-3, 0], startY: OSG.TOP, terrain: { w: N, h: N, hs, cx: C, cy: C, sc: SC, sea: -999, g }, layout: { blocks, riv, plazas: [] } };
}
function osgContent(L) { for (const [k, s, x] of [['q', 4, 5], ['b', 4, -5], ['su', -5, 4], ['q', -5, -4]]) addCrate(k, s, x, 0, OSG.TOP + 2); }
function buildOsg(L, TH) {
  const T_ = L.terrain, Y = L.layout, first = scene.children.length, sky = TH.env, at = (s, x) => terrainAt(s, x, true), TOP = OSG.TOP;
  const grd = surf(TX.rock, { sky, vc: true, color: 0xb0a890, rough: .9, bump: 2.4 }), st = surf(TX.hdStone || TX.marble, { sky, color: 0xc8c0b0, rough: .75, bump: 3, tri: 3 });
  groundMesh(T_, TX.rock, (k, sl, y) => k === 'r' ? [.3, .3, .28] : [.72, .7, .55], 7, () => grd);
  wideFloor(TX.rock, 0x6a6650, 90, 8, 1200);
  const wt = TX.sea.clone(); wt.needsUpdate = true; wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(30, 3); TH.waterTex = wt;
  const wg = new THREE.PlaneGeometry(1, 1, 80, 1), wp = wg.attributes.position; for (let i = 0; i < wp.count; i++) { const u = wp.getX(i), v = wp.getY(i), x = u * 560, s = Y.riv(x) + v * 44, q = tw(s, x, -1); wp.setXYZ(i, q.x, q.y, q.z); } wg.computeVertexNormals();
  const water = new THREE.Mesh(wg, new THREE.MeshPhongMaterial({ map: wt, color: 0x3a6a80, specular: 0xffe0b0, shininess: 70, transparent: true, opacity: .88, side: THREE.DoubleSide })); water.userData.keep = true; scene.add(water);
  // the tower: a great drum of stone, its top ringed with broken merlons, a mosaic underfoot, and a stump of the old dome
  const q0 = tw(0, 0, 0); part(new THREE.CylinderGeometry(OSG.R + .6, OSG.R + 2, TOP + 6, 28), st, scene, q0.x, q0.y + TOP / 2 - 3.05, q0.z);
  { const m = new THREE.Mesh(new THREE.CircleGeometry(OSG.R + .6, 40), surf(TX.mosaic, { sky, color: 0xc8c0b0, rough: .7, bump: 1.4 })); m.rotation.x = -Math.PI / 2; tw(0, 0, TOP + .02, m.position); scene.add(m); }
  for (let k = 0; k < 30; k++) { if (k % 7 === 3) continue; const a = k / 30 * TAU, q = tw(Math.cos(a) * (OSG.R + .35), Math.sin(a) * (OSG.R + .35), TOP + .7); const h = k % 2 ? 1.4 : 1 + (k % 3) * .3; part(GEO_BOX, st, scene, q.x, q.y + (h - 1.4) / 2, q.z, 1.1, h, .6).rotation.y = -a + Math.PI / 2; }
  for (let k = 0; k < 6; k++) addTorch(Math.cos(k / 6 * TAU + .3) * (OSG.R - .3), Math.sin(k / 6 * TAU + .3) * (OSG.R - .3), TOP + 1.8);
  // the ruined city on both banks, Battle for Middle-earth's where it's here, and broken arches of the bridge
  const ruins = propsOf(['osbruin01', 'osbruin02', 'osbruin03', 'osbruin04', 'osbruin05', 'osbruin06', 'osbruin07', 'osbruin08', 'osbruin09', 'osbruin10', 'ruintwr']);
  for (let k = 0; k < 150; k++) { const a = rand(0, TAU), r = rand(20, 210), s = Math.cos(a) * r, x = Math.sin(a) * r; if (Math.abs(s - Y.riv(x)) < 26) continue; const y = at(s, x); if (ruins.length && k % 3) { propOne(ruins[k % ruins.length], s, x, y - .4, rand(0, TAU), rand(10, 22), 'w'); continue; } const h = rand(3, 16), q = tw(s, x, y + h / 2); part(GEO_BOX, st, scene, q.x, q.y, q.z, rand(4, 11), h, rand(4, 11)).rotation.y = rand(0, 2); if (k % 4 === 0) { const c = tw(s + 3, x, y + h + 1); part(GEO_BOX, st, scene, c.x, c.y, c.z, 1.2, 2.5, 1.2); } }
  for (let k = 0; k < 7; k++) { if (k === 3) continue; const s = Y.riv(0) - 18 + k * 6, q = tw(s, 0, -1); part(GEO_BOX, st, scene, q.x, q.y + 4, q.z, 8, 8, 3); if (k % 2) { const d = tw(s + 3, 0, 8); part(GEO_BOX, st, scene, d.x, d.y, d.z, 8, 1, 6.5); } }
  bakeScenery(scene.children.slice(first));
}
function setupFly() {
  const on = !!(LV && LV.flyers); for (const f of FLY.list) { f.on = false; f.m.root.visible = false; } if (!on) return;
  while (FLY.list.length < 9) { const f = { m: makeDragon(), hitFn: flyHit, aimY: 0, hitR: 5.4 }; f.m.root.scale.setScalar(1.5); FLY.list.push(f); }   // (Osgiliath's fell beasts, half as big again)
  FLY.left = 9; FLY.wave = 0; FLY.t = 0; FLY.list.forEach((f, i) => Object.assign(f, { on: true, state: 'wait', hp: 24, wave: i / 3 | 0, s: 200, x: rand(-200, 200), y: 70, ang: i * 2.1, R: rand(30, 48), alt: rand(42, 56), cd: rand(2, 5), t: 0, ph: rand(0, 6), flash: 0, h: 0 }));
}
function flyHit(f, dmg) {
  if (!flyLive(f)) return; f.hp -= dmg; f.flash = .15; sparks(tw(f.s, f.x, f.y), 20, 7, [1, .9, .7], [.5, .5, .7]); S.screech(); KH.drive = Math.min(100, KH.drive + 3);
  if (f.hp <= 0) { f.state = 'fall'; f.t = 0; FLY.left--; gs.kills++; if (f.wm) f.wm.dead = true; banner(FLY.left ? `A NAZGÛL FALLS! ${FLY.left} LEFT` : 'THE NINE ARE DRIVEN OFF!', 2); if (!FLY.left) FLY.winT = 3; }
}
function updateFly(dt) {
  if (!LV || !LV.flyers) return; const live = state === 'play', TOP = OSG.TOP, th = THEMES.osg; if (th.waterTex) th.waterTex.offset.x -= dt * .02;
  if (FLY.winT > 0 && live) { FLY.winT -= dt; if (FLY.winT <= 0) roamWin('THE NINE ARE DRIVEN OFF!'); }
  if (live && !FLY.list.some(f => f.wave === FLY.wave && flyLive(f)) && FLY.wave < 3) { FLY.t += dt; if (FLY.t > (FLY.wave ? 1.5 : 2.5)) { const w = FLY.wave + (FLY.list.some(f => f.state === 'wait' && f.wave === FLY.wave) ? 0 : 1); FLY.t = 0; FLY.wave = w; if (w < 3) { for (const f of FLY.list) if (f.wave === w && f.state === 'wait') { f.state = 'in'; f.t = 0; } S.screech(); banner(w ? 'MORE OF THE NINE!' : 'THE NINE ARE COMING!', 1.8); } } }
  for (const f of FLY.list) {
    if (!f.on || f.state === 'wait' || f.state === 'gone') { f.m.root.visible = false; continue; } f.m.root.visible = true; f.t += dt; f.flash -= dt; const px = f.s, pz = f.x, py = f.y;
    if (f.state === 'in' || f.state === 'circle') {
      f.ang += dt * .36 * (1 + f.wave * .15); const ts = Math.cos(f.ang) * f.R, tx = Math.sin(f.ang) * f.R, ty = f.alt + Math.sin(f.t * .8 + f.ph) * 3; f.s = damp(f.s, ts, 1.1, dt); f.x = damp(f.x, tx, 1.1, dt); f.y = damp(f.y, ty, 1.1, dt);
      if (f.state === 'in' && Math.hypot(f.s - ts, f.x - tx) < 6) f.state = 'circle';
      f.cd -= dt; if (f.state === 'circle' && live && f.cd <= 0) {
        if (Math.random() < .6) { f.cd = rand(3.5, 6.5); const s = P.s + P.vs * .5, x = P.x + P.vx * .5, n = Math.min(OSG.R - 1, Math.hypot(s, x)), a = Math.atan2(x, s), ss = Math.cos(a) * n, xx = Math.sin(a) * n; const fb = fallFire(); scene.add(fb); const p0 = tw(f.s, f.x, f.y); khFx(warnMesh(ss, xx, TOP, 2.6), g => { warnPulse(g); const k = Math.min(1, g.t / 1.5); fb.position.lerpVectors(p0, tw(ss, xx, TOP + .3), k); bfire(fb.position, .9, .3); if (k < 1) return true; scene.remove(fb); const q = tw(ss, xx, TOP + .3); sparks(q, 26, 8, [1, .9, .6], [1, .4, .1], .25); bblast(q, 2.4); S.boom && S.boom(); if (Math.hypot(P.s - ss, P.x - xx) < 2.6) khHurt(14, { s: ss, x: xx }, { unblock: true, kb: 8 }); return false; }); }
        else { f.state = 'swoop'; f.t = 0; const a = Math.atan2(P.x - f.x, P.s - f.s); f.dirA = a; f.from = [f.s, f.x, f.y]; f.line = Math.atan2(P.x, P.s); S.screech(); f.at = [P.s, P.x]; f.wm = khFx(warnMesh(P.s, P.x, TOP, 3.4), g => { warnPulse(g); return f.state === 'swoop' && f.t < 1.6; }); }
      }
    } else if (f.state === 'swoop') {   // down across the tower, through the red circle, and out the far side
      const k = f.t / 2.6, e = f.at, a = f.dirA, d0 = Math.hypot(f.from[0] - e[0], f.from[1] - e[1]); f.s = lerp(f.from[0], e[0] + Math.cos(a) * d0, k); f.x = lerp(f.from[1], e[1] + Math.sin(a) * d0, k); f.y = lerp(f.from[2], TOP + 3.2, 1 - Math.abs(k * 2 - 1)) ;
      if (!f.hitP && Math.hypot(f.s - e[0], f.x - e[1]) < 2.2 && Math.abs(k - .5) < .1) { f.hitP = true; cam.shake = .6; S.smash(); if (Math.hypot(P.s - e[0], P.x - e[1]) < 3.4) khHurt(18, { s: f.s, x: f.x }, { unblock: true, kb: 12 }); }
      if (k >= 1) { f.state = 'circle'; f.hitP = false; f.t = 0; f.cd = rand(3, 6); f.ang = Math.atan2(f.x, f.s); }
    } else if (f.state === 'fall') { f.y -= dt * (4 + f.t * 12); f.ang += dt * 3; f.s += Math.cos(f.ang) * dt * 8; f.x += Math.sin(f.ang) * dt * 8; if (Math.random() < .7) smoke.spawn(...tw(f.s, f.x, f.y).toArray(), 0, 1, 0, 1.4, 1.6, 4, [.08, .08, .08], [.2, .2, .2], 0, .3); if (f.y < terrainAt(f.s, f.x, true) + 1) { sparks(tw(f.s, f.x, f.y + 1), 40, 12, [1, .9, .7], [.5, .4, .3], .35); f.state = 'gone'; continue; } }
    const pos = tw(f.s, f.x, f.y), prev = tw(px, pz, py); f.m.root.position.copy(pos); _a.subVectors(pos, prev); if (_a.lengthSq() > 1e-6) { _a.y *= .5; f.m.root.lookAt(_b.copy(pos).add(_a)); }
    if (f.state === 'fall') f.m.root.rotateZ(f.t * 4);
    f.m.wings.forEach(w => w.update(Math.sin(T * 6 + f.ph * 3), 0)); f.m.tail.forEach((t, i) => t.position.x = Math.sin(T * 3 - i * .5) * .1 * i); const tip = f.m.tail[12].position; f.m.spade.position.set(tip.x, tip.y, tip.z - .45); skinPlay(f.m, f.state === 'swoop' ? 'attack' : 'fly');
  }
}
THEMES.osg = natTheme({
  wallTex: TX.rock, floorTex: TX.rock, tint: [1, .96, .9], door: 0x5a4a3a,
  env: { sky: [0x1a1c34, 0x4a4a6a, 0xc08a68, 0xffb070], fog: [120, 520], fogC: 0xa88878, amb: [0x7a7270, .55], hemi: [0xd0c8c0, 0x4a4030, .55], sun: [0xffd0a0, .95], east: [0xff8a50, .3], sunDir: [-80, 30, 40] },
  orc: MT_ORC,
  scenery(L) { buildOsg(L, this); },
});
// --- the Mines of Moria, a Kingdom Hearts level, in the spirit of Unreal Tournament 2004's Rrajigar mines: raw rock caverns joined by winding tunnels shored up with
//     timber, blue-white crystals burning in the walls, low warm lamps, ferns hanging down the rock, a waterfall, plank bridges, rails, carts and old mining gear.
//     (On your own computer the rock, wood, ferns and webs are Rrajigar's textures: textures/rr*.png; online, built ones.)
TX.rrRock = smoothTex(mkTex(256, 256, g => { g.fillStyle = '#5a5248'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1500; i++) { const v = Math.random(); g.fillStyle = v < .35 ? '#4a4238' : v < .7 ? '#6a6052' : v < .9 ? '#7a7058' : '#3a3a2a'; g.beginPath(); g.ellipse(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 12, 1 + Math.random() * 6, Math.random() * 3, 0, 7); g.fill(); } }));
TX.rrWood = smoothTex(mkTex(128, 128, g => { g.fillStyle = '#5a4028'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#4e3722' : '#62462c'; g.fillRect(i * 32 + 1, 0, 30, 128); } for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(30,18,8,.45)'; g.fillRect(Math.random() * 128, Math.random() * 128, 1, 8 + Math.random() * 30); } }));
TX.rrFern = mkTex(128, 128, g => { g.clearRect(0, 0, 128, 128); g.strokeStyle = '#4a7a2a'; g.lineWidth = 3; for (let k = 0; k < 2; k++) { const x0 = 40 + k * 50; g.beginPath(); g.moveTo(x0, 4); g.quadraticCurveTo(x0 + 6, 60, x0, 124); g.stroke(); for (let y = 10; y < 118; y += 7) { const l = 24 * Math.sin((y / 124) * Math.PI) + 3; g.fillStyle = y % 2 ? '#5e8e34' : '#6a9a3a'; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(x0 + sx * l * .55, y + 4, l * .55, 2.6, sx * .35, 0, 7); g.fill(); } } } });
// Mirkwood's, from Unreal Tournament 2004's Arborea (Tokara Forest's own: Prep-Arborea.ps1 puts them in textures/ar*.png); these built ones stand in without them
TX.arMoss = smoothTex(mkTex(128, 128, g => { g.fillStyle = '#3e5a26'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 900; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(20,34,12,.4)' : 'rgba(110,140,60,.3)'; g.fillRect(Math.random() * 128, Math.random() * 128, 2 + Math.random() * 5, 2 + Math.random() * 5); } }));
TX.arRoots = smoothTex(mkTex(64, 64, g => { g.fillStyle = '#4a4228'; g.fillRect(0, 0, 64, 64); }));
TX.arTwig = smoothTex(mkTex(64, 64, g => { g.fillStyle = '#4a3a24'; g.fillRect(0, 0, 64, 64); }));
TX.arGrass = mkTex(64, 64, g => { g.clearRect(0, 0, 64, 64); for (let k = 0; k < 26; k++) { const x = 4 + Math.random() * 56; g.strokeStyle = Math.random() < .5 ? '#4a7a2a' : '#6a9a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 64); g.quadraticCurveTo(x + rand(-6, 6), 40, x + rand(-10, 10), 6 + Math.random() * 30); g.stroke(); } }, false);
TX.arBark = smoothTex(mkTex(128, 256, g => { g.fillStyle = '#3a2c20'; g.fillRect(0, 0, 128, 256); for (let i = 0; i < 700; i++) { const v = Math.random(); g.fillStyle = v < .45 ? 'rgba(14,10,6,.5)' : v < .8 ? 'rgba(92,72,50,.35)' : 'rgba(60,90,40,.28)'; g.fillRect(Math.random() * 128, Math.random() * 256, 1 + Math.random() * 3, 12 + Math.random() * 48); } }));
TX.arLeaves = mkTex(64, 64, g => { g.clearRect(0, 0, 64, 64); for (let k = 0; k < 40; k++) { g.fillStyle = Math.random() < .5 ? '#3e6e2e' : '#5a8a3a'; g.beginPath(); g.ellipse(8 + Math.random() * 48, 8 + Math.random() * 48, 6, 3, Math.random() * 3, 0, TAU); g.fill(); } }, false);
TX.arBranch = mkTex(64, 64, g => { g.clearRect(0, 0, 64, 64); g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(32, 64); g.lineTo(30, 20); g.lineTo(14, 6); g.moveTo(30, 34); g.lineTo(50, 10); g.stroke(); }, false);
TX.arVines = mkTex(64, 128, g => { g.clearRect(0, 0, 64, 128); for (let k = 0; k < 7; k++) { const x = 4 + k * 9; g.strokeStyle = '#2e4a22'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + rand(-5, 5), 64, x + rand(-4, 4), 60 + Math.random() * 68); g.stroke(); } }, false);
TX.arFern = mkTex(64, 64, g => { g.clearRect(0, 0, 64, 64); g.strokeStyle = '#4a7a2a'; g.lineWidth = 2; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(32, 64); g.quadraticCurveTo(10 + k * 11, 30, 4 + k * 14, 2); g.stroke(); } }, false);
TX.arRope = smoothTex(mkTex(32, 32, g => { g.fillStyle = '#8a7a5a'; g.fillRect(0, 0, 32, 32); for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(60,44,24,.5)'; g.fillRect(0, i * 4, 32, 1); } }));TX.rrGrass = mkTex(64, 64, g => { g.clearRect(0, 0, 64, 64); g.strokeStyle = '#6a9a3a'; g.lineWidth = 1.6; for (let k = 0; k < 26; k++) { const x = 18 + Math.random() * 28; g.beginPath(); g.moveTo(x, 64); g.quadraticCurveTo(x + rand(-8, 8), 34, x + rand(-22, 22), 4 + Math.random() * 30); g.stroke(); } });
TX.rrWeb = mkTex(128, 128, g => { g.clearRect(0, 0, 128, 128); g.strokeStyle = 'rgba(235,235,235,.75)'; for (let k = 0; k < 9; k++) { const a = k / 9 * 1.57; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 128, Math.sin(a) * 128); g.stroke(); } for (let r = 20; r < 128; r += 18) { g.beginPath(); g.arc(0, 0, r, 0, 1.57); g.stroke(); } });
TX.rrBarrel = smoothTex(mkTex(64, 64, g => { g.fillStyle = '#5a3a20'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#2a2622'; for (const y of [8, 28, 50]) g.fillRect(0, y, 64, 5); }));
TX.rrCrate = smoothTex(mkTex(64, 64, g => { g.fillStyle = '#4a3a30'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#6a5a4a'; g.lineWidth = 6; g.strokeRect(3, 3, 58, 58); }));
TX.rrPlate = smoothTex(mkTex(64, 64, g => { g.fillStyle = '#4a4238'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#5e5446'; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) if ((i + j) % 2) g.fillRect(i * 8 + 2, j * 8 + 2, 4, 4); }));
function mineLayout() {
  const N = 201, C = 100, hs = new Float32Array(N * N), g = new Array(N * N).fill('w');
  const WAY = [[-70, 0, 0, 5.5], [-60, -3, 0, 5.5], [-50, -8, 0, 5], [-38, -7, .5, 4.5], [-27, -1, 1, 4.5], [-23, 0, 1, 4], [-21, 0, 1, 2], [-7, 0, 1, 2], [-5, 0, 1, 4], [2, 6, 1, 5], [10, 12, 1, 5], [22, 25, 2, 4.5], [30, 17, 4, 4.5], [36, 3, 6, 5], [40, -10, 6, 5], [44, -29, 6, 4.5], [56, -36, 7, 4.5], [64, -29, 7, 5], [68, -14, 7, 5]];
  const P_ = (i, k) => WAY[clamp(i, 0, WAY.length - 1)][k], cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), path = [];
  for (let i = 0; i < WAY.length - 1; i++) { const n = Math.ceil(Math.hypot(WAY[i + 1][0] - WAY[i][0], WAY[i + 1][1] - WAY[i][1]) / .5); for (let k = 0; k < n; k++) { const t = k / n, st = i === 6; path.push([st ? lerp(WAY[i][0], WAY[i + 1][0], t) : cr(P_(i - 1, 0), P_(i, 0), P_(i + 1, 0), P_(i + 2, 0), t), st ? 0 : cr(P_(i - 1, 1), P_(i, 1), P_(i + 1, 1), P_(i + 2, 1), t), lerp(WAY[i][2], WAY[i + 1][2], t), lerp(WAY[i][3], WAY[i + 1][3], t)]); } }
  path.push(WAY[WAY.length - 1].slice());
  const plazas = [
    { s: -50, x: -8, y: 0, r: 10, waves: [['o', 'o', 'o'], ['o', 'o', 'a', 'o']], title: 'GOBLINS IN THE WORKINGS!' },
    { s: 10, x: 12, y: 1, r: 12, waves: [['o', 'o', 'o', 'o'], ['s', 'o', 'o', 'a'], ['j', 'j', 'o', 'o']], title: 'THE CRYSTAL CAVERN!' },
    { s: 40, x: -10, y: 6, r: 11, waves: [['o', 'o', 'p', 'o'], ['a', 'a', 'o', 'o', 'o'], ['s', 's', 'j', 'o']], title: 'THE CART SHAFT!' },
    { s: 68, x: -14, y: 7, r: 13, waves: [['o', 'o', 'o', 'o', 'o'], ['p', 'a', 's', 'o', 'o'], ['c', 'o', 'o', 'o', 'j']], names: ['', 'THEY ARE COMING FROM THE DEEP!', 'THEIR CHIEFTAIN!'], title: 'THE DOORS TO THE BRIDGE', boss: true, last: true, breach: [80, -14] },
  ];
  for (const q of path) for (const p of plazas) if (Math.hypot(q[0] - p.s, q[1] - p.x) < p.r) q[2] = p.y;
  const nz = (s, x) => Math.sin(s * .21 + 1) * Math.cos(x * .17) * 1.6 + Math.sin(s * .53 + x * .41) * .7 + Math.sin(x * .9 - s * .7) * .3;
  const wall = (s, x) => 26 + nz(s, x) * 2.4 + (s > 26 ? 7 : 0);
  const wB = new Float32Array(N * N), yR = new Float32Array(N * N), cell = (s, x) => [Math.round(C - s), Math.round(C - x)];
  const carve = (s, x, y, half, fall, kind) => {
    const [j0, i0] = cell(s, x), R_ = Math.ceil(half + fall);
    for (let j = j0 - R_; j <= j0 + R_; j++) for (let i = i0 - R_; i <= i0 + R_; i++) {
      if (i < 0 || j < 0 || i >= N || j >= N) continue; const d = Math.hypot(C - j - s, C - i - x), e = clamp((d - half) / fall, 0, 1), w = 1 - e * e * (3 - 2 * e), k = j * N + i;
      if (w > wB[k]) { wB[k] = w; yR[k] = y; } if (kind && d < half - .2) g[k] = kind;
    }
  };
  // the chasm the first plank bridge crosses, first, so nothing fills it in
  for (let x = -15; x <= 15; x += 2) carve(-14, x, -15, 5.2, 1.1, 'c');
  for (let i = 0; i < path.length; i += 2) { const [s, x, y, h] = path[i]; if (s > -21 && s < -7) continue; carve(s, x, y, h + .3, 4.5, 'p'); }
  for (const p of plazas) carve(p.s, p.x, p.y, p.r + 1.2, 5, 's');
  carve(8, 25.5, 1, 4.6, 3.5, 's');   // (the waterfall's alcove)
  carve(80, -14, 7, 5, 2.5, 'p');     // (and the doors')
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, s = C - j, x = C - i, flat = wB[k] > .97, cr_ = (Math.sin(s * 1.7 + x * .6) * Math.cos(x * 1.9 - s * .4) + Math.sin(s * 3.1 - x * 2.3) * .5) * 1.5; hs[k] = lerp(wall(s, x), yR[k], wB[k]) + (flat ? (g[k] !== 'c' ? cr_ * .03 : cr_) : cr_ * (1 - wB[k]) * 1.4); }
  const blocks = [[-21, -7, -1.9, 1.9, 1, 'floor', -4], [-21, -7, -2.3, -1.9, 2.5, 'wall', -4], [-21, -7, 1.9, 2.3, 2.5, 'wall', -4]];
  const gear = [['cart', 34, 8, 2.2], ['cart', 44, -24, 1.57], ['cart', 58, -34, .6], ['barrel', -57, 5.5, 0], ['barrel', -56, 7, 0], ['crate', -59, 7, 0], ['crate', 2, 18, 0], ['barrel', 20, 4, 0], ['crate', 47, 3, 0], ['barrel', 48, 4.6, 0], ['crate', 30, -18, 0], ['barrel', 60, -4, 0], ['crate', 62, -2, 0]];
  for (const [k, s, x] of gear) { const r = k === 'cart' ? 0 : .7; if (r) blocks.push([s - r, s + r, x - r, x + r, 3, 'wall', -5]); }
  return { field: [-98, 98, -98, 98], start: [-66, -1], terrain: { w: N, h: N, hs, cx: C, cy: C, sea: -999, g }, layout: { blocks, path, plazas, gear, wall } };
}
function mineContent(L) {
  const Y = L.layout; const at = (s, x) => terrainAt(s, x, true);
  for (let i = 12; i < Y.path.length - 12; i += 16) { const [s, x, y] = Y.path[i]; if (Y.plazas.some(p => Math.hypot(s - p.s, x - p.x) < p.r + 1)) continue; addApple(s, x, (s > -21 && s < -7 ? 1 : at(s, x)) + .9); }
  for (const p of Y.plazas) for (const [a, k] of [[.8, 'b'], [2.7, Y.plazas.indexOf(p) % 2 ? 'su' : 'q'], [4.7, 'b']]) { const s = p.s + Math.cos(a) * (p.r - 2), x = p.x + Math.sin(a) * (p.r - 2); addCrate(k, s, x, 0, at(s, x) + 2); }
}
function rockMat(o = {}) {
  const S_ = (o.size ?? 7).toFixed(2), m = new THREE.MeshStandardMaterial({ map: TX.rrRock, color: o.color ?? 0xffffff, vertexColors: !!o.vc, roughness: .95, metalness: 0, flatShading: true, side: o.side || THREE.FrontSide });
  m.onBeforeCompile = sh => {
    ps1Compile(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRW;\nvarying vec3 vRN;').replace('#include <project_vertex>', `{ vec4 wp = vec4(transformed, 1.0); vec3 wn = objectNormal;
        #ifdef USE_INSTANCING
          wp = instanceMatrix * wp; wn = mat3(instanceMatrix) * wn;
        #endif
        wp = modelMatrix * wp; vRW = wp.xyz; vRN = mat3(modelMatrix) * wn; }
      #include <project_vertex>`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRW;\nvarying vec3 vRN;').replace('#include <map_fragment>', `vec3 bl = pow(abs(normalize(vRN)), vec3(4.0)); bl /= bl.x + bl.y + bl.z;
      vec4 tx = texture2D(map, vRW.zy / ${S_}) * bl.x + texture2D(map, vRW.xz / ${S_}) * bl.y + texture2D(map, vRW.xy / ${S_}) * bl.z; diffuseColor *= mapTexelToLinear(tx);`);
  };
  m.customProgramCacheKey = () => 'rockMat' + S_; return m;
}
function buildMine(L, TH) {
  const Y = L.layout, T_ = L.terrain, first = scene.children.length, at = (s, x) => terrainAt(s, x, true), sky = TH.env;
  const rock = rockMat({ vc: true, size: 8 }), rock2 = rockMat({ color: 0x8a8278, size: 6 });
  groundMesh(T_, TX.rrRock, (k, sl, y) => k === 'p' || k === 's' ? [.8, .74, .62] : k === 'c' ? [.4, .42, .48] : y > 12 ? [.42, .42, .42] : [.62, .6, .56], 8, () => rock);
  L.glows = [];
  // the roof of the caverns: rock over the whole level, lumps and stalactites hanging from it
  { const rg = new THREE.PlaneGeometry(200, 200, 70, 70), rp = rg.attributes.position; for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), s = rp.getY(i), q = tw(s, x, 17 + (s > 26 ? 7 : 0) + Math.sin(s * .19) * Math.cos(x * .23) * 2 + Math.sin(s * .5 + x * .4) * .8); rp.setXYZ(i, q.x, q.y, q.z); } rg.computeVertexNormals(); const m = new THREE.Mesh(rg, rock2); rock2.side = THREE.DoubleSide; m.userData.keep = true; scene.add(m); }
  const inPlaza = (s, x, pad = 0) => Y.plazas.some(p => Math.hypot(s - p.s, x - p.x) < p.r + pad), nearPath = (s, x, pad) => { for (let i = 0; i < Y.path.length; i += 3) if (Math.hypot(s - Y.path[i][0], x - Y.path[i][1]) < Y.path[i][3] + pad) return true; return false; };
  const stal = [], mites = []; for (let k = 0; k < 420; k++) { const s = rand(-78, 90), x = rand(-52, 42), y = at(s, x); if (y > 14) continue; const open = nearPath(s, x, 2); if (!open && !inPlaza(s, x, 3)) continue; const roof = 17 + (s > 26 ? 7 : 0), q = tw(s, x, roof), l = rand(1.2, 4); stal.push([q.x, q.y - l / 2 + .6, q.z, rand(.25, .7), l, rand(.25, .7)]); }
  instanced(new THREE.ConeGeometry(1, 1, 6).rotateX(Math.PI), rock2, stal);
  // the waterfall in its alcove, and the pale stream it feeds, running out over the cavern floor
  { const ft = TX.falls.clone(); ft.needsUpdate = true; ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.magFilter = THREE.LinearFilter; ft.repeat.set(1, 2); THEMES_FALLS.push(ft); const fm = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 18), new THREE.MeshBasicMaterial({ map: ft, color: 0xfff4dc, transparent: true, opacity: .62, side: THREE.DoubleSide, depthWrite: false })); place(fm, 8, 29.5, 10, -Math.PI / 2); fm.userData.keep = true; scene.add(fm);
    const wt = TX.sea.clone(); wt.needsUpdate = true; wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(2, 5); TH.waterTex = wt; const pts = [[8, 28], [7, 24], [9, 19], [13, 13], [18, 8]], pos = [], uv = [], idx = []; const n = 46; for (let i = 0; i <= n; i++) { const t = i / n * (pts.length - 1), a = Math.min(pts.length - 2, t | 0), f = t - a, s = lerp(pts[a][0], pts[a + 1][0], f), x = lerp(pts[a][1], pts[a + 1][1], f), w = 1.6 + Math.sin(i * .5) * .4, dir = Math.atan2(pts[a + 1][1] - pts[a][1], pts[a + 1][0] - pts[a][0]); for (const sg of [-1, 1]) { const ps = s - Math.sin(dir) * sg * w, px = x + Math.cos(dir) * sg * w, q = tw(ps, px, at(ps, px) + .09); pos.push(q.x, q.y, q.z); uv.push((sg + 1) / 2, i / 6); } if (i) { const b = (i - 1) * 2; idx.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); } }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); sg.setIndex(idx); sg.computeVertexNormals(); const sm = new THREE.Mesh(sg, new THREE.MeshPhongMaterial({ map: wt, color: 0xd8d8a8, emissive: 0x101410, specular: 0xc0c8c0, shininess: 60, transparent: true, opacity: .62, side: THREE.DoubleSide })); sm.userData.keep = true; scene.add(sm); TH.fallAt = [8, 29, 1]; }
  // the chasm under the plank bridge: blue light far down
  for (let k = 0; k < 5; k++) { const q = tw(-14 + rand(-3, 3), -12 + k * 6, -13); const gl = glowSprite(0x40c0ff, 9, .55); gl.position.copy(q); scene.add(gl); }
  L.glows.push({ p: tw(-14, 0, -6), c: 0x50c8ff, i: 2.4 });
  const wood = surf(TX.rrWood, { sky, rough: .85, bump: 2.6, env: .1 }), iron = lam(0x3a3634), barkD = lam(0x3a2a1a);
  { const planks = [], beams = []; for (let s = -21; s < -7; s += .62) { const q = tw(s, rand(-.06, .06), .92); planks.push([q.x, q.y, q.z, 3.8, .14, .56, rand(-.03, .03)]); } for (const sx of [-1, 1]) { const a = tw(-14, sx * 1.65, .72); beams.push([a.x, a.y, a.z, .3, .3, 15]); const r = tw(-14, sx * 2.05, 2.25); beams.push([r.x, r.y, r.z, .14, .14, 14]); for (let s = -21; s <= -7; s += 2.8) { const p = tw(s, sx * 2.05, 1.65); beams.push([p.x, p.y, p.z, .18, 1.4, .18]); } } instanced(GEO_BOX, wood, planks); instanced(GEO_BOX, wood, beams);
    for (const [s0, y0] of [[-21, -8], [-7, -8]]) for (const sx of [-1, 1]) { const q = tw(s0, sx * 2.4, (y0 + 1) / 2); part(GEO_BOX, wood, scene, q.x, q.y, q.z, .4, 1 - y0, .4); } }
  // the timber shoring down the tunnels; a lamp hung from every other set
  const posts = [], lintels = [], braces = []; let lastA = -99, nA = 0;
  for (let i = 8; i < Y.path.length - 6; i++) { const [s, x, , hw] = Y.path[i]; if (inPlaza(s, x, 2) || (s > -24 && s < -4) || Math.hypot(s - lastA, x - (Y._ax || 0)) < 8) continue; lastA = s; Y._ax = x; nA++;
    const a = Math.atan2(Y.path[i + 1][1] - Y.path[i - 1][1], Y.path[i + 1][0] - Y.path[i - 1][0]), ns = -Math.sin(a), nx = Math.cos(a), y = at(s, x), w = Math.min(hw + .15, 4.6), ry = Math.atan2(-ns, -nx);
    for (const sg of [-1, 1]) { const q = tw(s + ns * sg * w, x + nx * sg * w, y + 2.6); posts.push([q.x, q.y, q.z, .42, 5.8, .42, ry]); const b = tw(s + ns * sg * (w - .9), x + nx * sg * (w - .9), y + 4.6); braces.push([b.x, b.y, b.z, .22, 1.8, .22, ry]); }
    const l = tw(s, x, y + 5.4); lintels.push([l.x, l.y, l.z, w * 2 + 1, .44, .46, ry]);
    if (nA % 2 === 0) { const c = tw(s, x, y + 4.5); part(GEO.cyl, iron, scene, c.x, c.y + .4, c.z, .02, .8, .02); part(new THREE.CylinderGeometry(.14, .22, .34, 8), lam(0x3a2a18), scene, c.x, c.y, c.z); const lg = new THREE.Mesh(new THREE.SphereGeometry(.13, 8, 6), bas(0xffd080)); lg.position.copy(c); lg.position.y -= .12; scene.add(lg); const gl = glowSprite(0xffb060, 3.4, .75); gl.position.copy(lg.position); scene.add(gl); L.glows.push({ p: lg.position.clone(), c: 0xffa858, i: 1.7 }); } }
  instanced(GEO_BOX, wood, posts); instanced(GEO_BOX, wood, lintels); instanced(GEO_BOX, wood, braces);
  // rails from the crystal cavern up to the doors, carts standing on them
  { const sl = [], rl = []; for (let i = 8; i < Y.path.length - 4; i += 2) { const [s, x] = Y.path[i]; if (s < 16) continue; const a = Math.atan2(Y.path[i + 2 < Y.path.length ? i + 2 : i][1] - Y.path[i - 2][1], Y.path[i + 2 < Y.path.length ? i + 2 : i][0] - Y.path[i - 2][0]), ns = -Math.sin(a), nx = Math.cos(a), y = at(s, x), ry = Math.atan2(-ns, -nx); for (const sg of [-1, 1]) { const q = tw(s + ns * sg * .62, x + nx * sg * .62, y + .1); rl.push([q.x, q.y, q.z, .07, .08, 1.08, ry]); } if (i % 4 === 0) { const q = tw(s, x, y + .04); sl.push([q.x, q.y, q.z, 1.8, .06, .24, ry]); } } instanced(GEO_BOX, iron, rl); instanced(GEO_BOX, wood, sl); }
  const barrelM = surf(TX.rrBarrel, { sky, rough: .7, bump: 2 }), crateM = surf(TX.rrCrate, { sky, rough: .8, bump: 2.2 }), plate = surf(TX.rrPlate, { sky, color: 0x9a8a78, rough: .6, metal: .3, bump: 2 });
  for (const [k, s, x, h] of Y.gear) { const y = at(s, x), q = tw(s, x, y);
    if (k === 'barrel') part(new THREE.CylinderGeometry(.55, .55, 1.3, 12), barrelM, scene, q.x, q.y + .65, q.z);
    else if (k === 'crate') part(GEO_BOX, crateM, scene, q.x, q.y + .7, q.z, 1.4, 1.4, 1.4).rotation.y = rand(0, 1);
    else { const g = new THREE.Group(); place(g, s, x, y + .1, h); scene.add(g); part(GEO_BOX, plate, g, 0, .85, 0, 1.3, .9, 2.2); part(GEO_BOX, bas(0x14100c), g, 0, 1.28, 0, 1.08, .04, 1.9); for (const a of [-.8, .8]) for (const b of [-.62, .62]) { const w = part(new THREE.CylinderGeometry(.24, .24, .1, 12), iron, g, b, .24, a); w.rotation.z = Math.PI / 2; } for (let n = 0; n < 7; n++) part(GEO.sph, lam(0x5a5a58), g, rand(-.4, .4), 1.36, rand(-.8, .8), .22, .16, .22); } }
  // crystals: blue-white clusters burning in the walls round the caverns and along the tunnels
  const cryM = new THREE.MeshPhongMaterial({ color: 0x7ae4ff, emissive: 0x2a98d0, emissiveIntensity: .7, specular: 0xffffff, shininess: 120, transparent: true, opacity: .92 }), cry = new THREE.OctahedronGeometry(1, 0);
  const crystal = (s, x, y, big, light) => { const q = tw(s, x, y), n = big ? 8 : 4; for (let k = 0; k < n; k++) { const m = new THREE.Mesh(cry, cryM), l = (big ? rand(.8, 1.9) : rand(.4, 1)); m.position.set(q.x + rand(-.8, .8), q.y + rand(-.9, .9), q.z + rand(-.8, .8)); m.scale.set(l * .3, l, l * .3); m.rotation.set(rand(-.6, .6), rand(0, 3), rand(-.6, .6)); scene.add(m); } const gl = glowSprite(0x50c8ff, big ? 5 : 3, .38); gl.position.copy(q); scene.add(gl); if (light) L.glows.push({ p: q.clone(), c: 0x48c0ff, i: big ? 2.2 : 1.4 }); };
  for (const p of Y.plazas) for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + rand(-.25, .25); let r = p.r + 1; while (r < p.r + 12 && at(p.s + Math.cos(a) * r, p.x + Math.sin(a) * r) < p.y + 6) r += .5; const s = p.s + Math.cos(a) * r, x = p.x + Math.sin(a) * r; if (nearPath(s, x, 1)) continue; crystal(s, x, p.y + rand(4.5, 8), k % 2 === 0, k % 3 === 0); }
  for (let i = 30; i < Y.path.length; i += 42) { const [s, x, y, hw] = Y.path[i]; if (inPlaza(s, x, 1) || (s > -22 && s < -6)) continue; const a = Math.atan2(Y.path[i + 1 < Y.path.length ? i + 1 : i][1] - Y.path[i - 1][1], Y.path[i + 1 < Y.path.length ? i + 1 : i][0] - Y.path[i - 1][0]), sg = i % 84 ? 1 : -1; crystal(s - Math.sin(a) * sg * (hw + 1.8), x + Math.cos(a) * sg * (hw + 1.8), y + rand(3, 5), false, true); }
  // ferns hanging down the rock (none on the ground in the way), grass only where the walls meet the floor, webs in the tops of the shoring, stalagmites against the walls
  const fernM = new THREE.MeshLambertMaterial({ map: TX.rrFern, alphaTest: .4, side: THREE.DoubleSide, color: 0xc8d8b0 }), grassM = new THREE.MeshLambertMaterial({ map: TX.rrGrass, alphaTest: .35, side: THREE.DoubleSide, color: 0xc8d8b0 }), webM = new THREE.MeshBasicMaterial({ map: TX.rrWeb, transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false });
  for (let k = 0, n = 0; k < 500 && n < 80; k++) { const s = rand(-74, 86), x = rand(-52, 42), y = at(s, x); if (y < 3 || y > 16 || (!nearPath(s, x, 5) && !inPlaza(s, x, 7))) continue; n++; const q = tw(s, x, y + rand(-.5, 1)), sz = rand(2.6, 5); for (let e = 0; e < 2; e++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz * 1.3).translate(0, -sz * .5, 0), fernM); m.position.copy(q); m.rotation.set(rand(-.2, .2), e * 1.57 + rand(0, 3), rand(-.15, .15)); scene.add(m); } }
  for (let k = 0, n = 0; k < 500 && n < 40; k++) { const i = Math.random() * Y.path.length | 0, [s0, x0, , hw] = Y.path[i], a = rand(0, TAU), r = hw + rand(.8, 2), s = s0 + Math.cos(a) * r, x = x0 + Math.sin(a) * r; if (nearPath(s, x, .4) || inPlaza(s, x, .5)) continue; const y = at(s, x); if (y > 6 + Y.path[i][2]) continue; n++; const q = tw(s, x, y); for (let e = 0; e < 2; e++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.3).translate(0, .6, 0), grassM); m.position.copy(q); m.rotation.y = e * 1.57 + rand(0, 3); scene.add(m); } if (n % 3 === 0) mites.push([q.x + rand(-.5, .5), q.y + 1.4, q.z + rand(-.5, .5), rand(.4, .8), rand(2.4, 4.6), rand(.4, .8)]); }
  instanced(new THREE.ConeGeometry(1, 1, 6), rock2, mites);
  for (let k = 0; k < 18; k++) { const i = 20 + Math.random() * (Y.path.length - 30) | 0, [s, x, , hw] = Y.path[i]; if (inPlaza(s, x, 1) || (s > -23 && s < -5)) continue; const y = at(s, x), q = tw(s + rand(-1, 1), x + (k % 2 ? 1 : -1) * (hw - .5), y + 4.4), m = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), webM); m.position.copy(q); m.rotation.y = rand(0, 3); m.userData.keep = true; scene.add(m); }
  // a timber gallery high across the crystal cavern, and pipes along the shaft
  { const q = tw(9, 12, 9); part(GEO_BOX, wood, scene, q.x, q.y, q.z, 28, .4, 2.4); for (const sx of [-1, 1]) { const r = tw(9 + sx * 1.15, 12, 10); part(GEO_BOX, wood, scene, r.x, r.y, r.z, 28, .14, .14); } for (const x of [-1, 25]) { const p = tw(9, x, 4.5); part(GEO_BOX, wood, scene, p.x, p.y, p.z, .5, 9, .5); } for (let x = 0; x <= 24; x += 3) { const p = tw(9.6, x, 9.7); part(GEO_BOX, wood, scene, p.x, p.y, p.z, .12, 1.1, .12); }
    const ps = []; for (let i = 0; i < Y.path.length; i += 3) { const [s, x, , hw] = Y.path[i]; if (s < 28 || inPlaza(s, x, .5)) continue; const q2 = tw(s, x + hw + .4, at(s, x) + 3.2); ps.push([q2.x, q2.y, q2.z, .22, .22, 2.2]); } instanced(GEO_BOX, lam(0x6a4a30), ps); }
  // the doors to the bridge, at the end of the last hall
  { const y = 7, st = surf(TX.hdStone, { sky, color: 0x8a8680, rough: .7, bump: 3, tri: 2.4 }), q = tw(84, -14, y + 5); part(GEO_BOX, bas(0x05060a), scene, q.x, q.y, q.z, 8, 10, .3); for (const sx of [-1, 1]) { const p = tw(83.4, -14 + sx * 4.6, y + 5.6); part(GEO_BOX, st, scene, p.x, p.y, p.z, 1.3, 11.4, 1.6); } const l = tw(83.4, -14, y + 11); part(GEO_BOX, st, scene, l.x, l.y, l.z, 10.6, 1.4, 1.8); const gl = glowSprite(0xff6a20, 9, .4); gl.position.copy(tw(83.5, -14, y + 2)); scene.add(gl); L.glows.push({ p: tw(82, -14, y + 3), c: 0xff7a30, i: 2 }); }
  bakeScenery(scene.children.slice(first));
}
// each frame in the mines: the water runs, mist where the fall lands, dust in the air, the crystals' glow breathing
function updateMine(dt) {
  if (!LV || LV.theme !== 'minekh' || state === 'map' || state === 'title') return; const TH = THEMES.minekh; if (TH.waterTex) TH.waterTex.offset.y -= dt * .22;
  if (Math.random() < dt * 8) { const [s, x, y] = TH.fallAt; smoke.spawn(...tw(s + rand(-2, 2), x - rand(0, 1), y + .4).toArray(), rand(-.5, .5), rand(.5, 1.4), rand(-.5, .5), rand(1.5, 2.6), 1.4, 3.6, [.7, .85, .85], [.85, .95, .95], 0, .25); }
  if (Math.random() < dt * 10) fx.spawn(...tw(P.s + rand(-12, 12), P.x + rand(-12, 12), P.y + rand(.5, 7)).toArray(), rand(-.15, .15), rand(-.1, .1), rand(-.15, .15), rand(2, 4), .05, .05, [.9, .85, .7], [.5, .45, .35], 0, 0);
}
THEMES.minekh = natTheme({
  wallTex: TX.hdRock, floorTex: TX.hdRock, tint: [.75, .75, .72], door: 0x6a6a7a,
  env: { sky: [0x020404, 0x040808, 0x081010, 0x0c1414], fog: [12, 78], fogC: 0x060c0e, amb: [0x5a6870, .5], hemi: [0x8aa0a8, 0x3a2c1e, .38], sun: [0xa0b8c0, .1], east: [0xffa060, .08], bloom: .7, sunDir: [10, 90, 20] },
  orc: { sk: 0x8a907a, ska: 0xa0a488, ar: 0x2a2630, le: 0x3a2a1a, met: 0x1e1c22, sc: .85 },
  scenery(L) { buildMine(L, this); },
});
