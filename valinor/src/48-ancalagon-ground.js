'use strict';
// =====================================================================
//  ANCALAGON THE BLACK, ON FOOT: the fight on the crown of Thangorodrim. You stand on the black rim round the crater at the middle peak's top, a
//  horseshoe of rock open towards him, with stone ledges to jump up and pillars to hide behind; he rises out of the crater from the waist, rooted,
//  and fights from there: he bows from the waist to bring his head down on the rim (strike it then), breathes fire sweeping across it, hurls lava,
//  lashes his tail round it, beats his wings, calls the storm and draws you towards his jaws. Kingdom Hearts II's way with a giant boss on foot:
//  your own combos, jumps, glide and roll; his weak points are targets you lock on to (his head, his heart when it opens, his two claws gripping
//  the rim; break a claw and he slumps, head down); his moments are the reaction commands (SILMARIL, RETURN, MORNING STAR, THE FALL).
//  This is the default; ?layout=fly is the fight in the air (45/46-ancalagon*.js), ?layout=ring the old fight from Vingilot.
// =====================================================================
// the numbers to tune: SC his size (the air fight's is 16); PITCH how far he rears at rest, BOW how far forward he bows to bring his head down;
// SINK how far his hips sit down in the crater; TOP the rim's height; CR the crater's radius, RIM the rim's outer edge, OPEN the arc of rim open
// to him (radians either side of straight in front), BACK how high the rock walls rise round the rest; LEDGES [angle off straight ahead, radius,
// height over the rim, half size]; PILLARS [angle, radius, height]; HP his; CLAW_HP each claw's bar, CLAW_DOWN seconds a broken claw stays
// broken, SLUMP seconds he slumps when one breaks; HEART_OPEN seconds his chest stays open; DOWN seconds his head stays on the rim after a slam;
// GAP seconds between attacks in each third of his life; DMG what each attack does to you; REACT what each reaction command does to him
const ANCG = { SC: 4.5, PITCH: -.42, BOW: .3, SINK: -2.5, TOP: 78, CR: 9, RIM: 40, OPEN: 1.55, BACK: 26,
  LEDGES: [[-1, 33, 2.4, 2.6], [-.75, 27, 4.6, 2.4], [-.52, 20, 6.4, 2.2], [1, 33, 2.4, 2.6], [.75, 27, 4.6, 2.4], [.52, 20, 6.4, 2.2]], PILLARS: [[-1.3, 30, 6], [1.3, 30, 6], [-.3, 33, 4.5], [.3, 33, 4.5]], CLAWS: [-.55, .55],
  HP: 6500, CLAW_HP: 260, CLAW_DOWN: 18, SLUMP: 5, HEART_OPEN: 6, DOWN: 3.2, SLAM: 33, GAP: [2.4, 1.8, 1.3],
  DMG: { breath: 8, rock: 11, slam: 22, tail: 14, gust: 12, storm: 14, bite: 26 }, REACT: { silmaril: 140, ret: 50, morning: 130 } };
const ancGroundOn = () => BK_LAYOUT !== 'fly' && BK_LAYOUT !== 'ring', ancGround = () => ancOn() && ancGroundOn();   // (ancGroundOn: the ground fight's arena is the one built)
const AG = { parts: [], safe: null, marks: null, cine: null, autoT: 0 };
// --- the crown of the peak: the crater, the rim round it (open towards him, walls of rock round the rest), its edge falling away down the mountain
function ancgLand(s, x) {
  const r = Math.hypot(s, x), a = Math.atan2(x, s), da = Math.abs(angDiff(ANC.FACE, a)), n = Math.sin(s * .21) * Math.cos(x * .17) * .5 + Math.sin(s * .07 + x * .11) * .4, T = ANCG.TOP;
  if (r < ANCG.CR) return [T - 26 + n, 'w'];   // (the crater, its fire far down)
  if (r < ANCG.CR + 2.2) return [lerp(T - 26, T + n * .2, ngSS(ANCG.CR, ANCG.CR + 2.2, r)), 'c'];   // (its lip)
  const back = ngSS(ANCG.OPEN - .1, ANCG.OPEN + .35, da), out = ngSS(ANCG.RIM - 2, ANCG.RIM + 10, r);
  let y = T + n * .3 + back * (ANCG.BACK * (.7 + .5 * Math.abs(Math.sin(a * 5 + r * .2))) * ngSS(ANCG.CR + 3, ANCG.CR + 12, r));   // (the rock walls round the back, jagged)
  y = lerp(y, Math.max(0, ANC.PEAK[0] * (1 - (r - 30) / (ANC.PEAK[1] - 30)) - 8), out);   // (off the rim's edge, down the mountain)
  return [y, back > .3 || out > .2 ? 'c' : 'g'];
}
function ancgLayout() {
  const C = 100, N = C * 2 + 1, hs = new Float32Array(N * N), g = new Array(N * N), B = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const [y, k] = ancgLand(C - j, C - i); hs[j * N + i] = y; g[j * N + i] = k; }
  for (const [a, r, h, w] of ANCG.LEDGES) { const s = Math.cos(ANC.FACE + a) * r, x = Math.sin(ANC.FACE + a) * r; B.push([s - w, s + w, x - w, x + w, ANCG.TOP + h, 'wall', ANCG.TOP - 4]); }
  for (const [a, r, h] of ANCG.PILLARS) { const s = Math.cos(ANC.FACE + a) * r, x = Math.sin(ANC.FACE + a) * r; B.push([s - 1.6, s + 1.6, x - 1.6, x + 1.6, ANCG.TOP + h, 'wall', ANCG.TOP - 4]); }
  return { field: [-C, C, -C, C], start: [-ANCG.RIM + 6, 0], startY: ANCG.TOP, terrain: { w: N, h: N, hs, cx: C, cy: C, sea: -99, g }, layout: { blocks: B, plazas: [] } };
}
// --- the arena dressed: black rock cracked with fire, the crater's glow, the ledges as slabs of rock, the pillars broken; braziers along the rim
function ancgBuild(L, TH) {
  const first = scene.children.length, T = ANCG.TOP, sky = TH.env, rockM = surf(TX.doomRock, { sky, color: 0x4a4044, rough: .9, bump: 4, glow: .5 });
  groundMesh(L.terrain, TX.doomRock || TX.rock, k => k === 'w' ? [1.4, .6, .25] : k === 'c' ? [.42, .36, .38] : [.56, .5, .5], 4);
  { const lava = new THREE.Mesh(new THREE.CircleGeometry(ANCG.CR + 1, 32), new THREE.MeshBasicMaterial({ color: 0xff7a20 })); lava.rotation.x = -Math.PI / 2; lava.position.copy(tw(0, 0, T - 22)); scene.add(lava);
    for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, gl = glowSprite(k % 2 ? 0xff5010 : 0xffa040, 18, .6); tw(Math.cos(a) * ANCG.CR * .8, Math.sin(a) * ANCG.CR * .8, T - 10, gl.position); gl.userData.keep = true; scene.add(gl); } }
  // the cracks in the rim, fire showing through: bright lines across it
  { const vm = new THREE.MeshBasicMaterial({ color: 0xff7020 }); for (let k = 0; k < 26; k++) { let a = ANC.FACE + rand(-ANCG.OPEN, ANCG.OPEN), r = ANCG.CR + 2.5; const pts = []; while (r < ANCG.RIM - 1) { const s = Math.cos(a) * r, x = Math.sin(a) * r; pts.push(tw(s, x, terrainAt(s, x, true) + .04)); r += rand(1.2, 2.4); a += rand(-.06, .06); } if (pts.length > 3) scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 3, .09, 3), vm)); } }
  // the ledges: slabs of black rock, their tops worn flat; the pillars, broken columns of the fortress that stood here
  for (const [a, r, h, w] of ANCG.LEDGES) { const s = Math.cos(ANC.FACE + a) * r, x = Math.sin(ANC.FACE + a) * r, q = tw(s, x, T - 4); part(nkRBox(w * 2, h + 4, w * 2), rockM, scene, q.x, q.y + (h + 4) / 2, q.z).rotation.y = rand(-.15, .15); }
  for (const [a, r, h] of ANCG.PILLARS) { const s = Math.cos(ANC.FACE + a) * r, x = Math.sin(ANC.FACE + a) * r, q = tw(s, x, T - 2); part(new THREE.CylinderGeometry(1.4, 1.7, h + 2, 10), rockM, scene, q.x, q.y + (h + 2) / 2, q.z); part(new THREE.CylinderGeometry(1.8, 1.8, .6, 10), rockM, scene, q.x, q.y + 1, q.z); }
  // his talons gripping the crater's lip either side of him, black, molten veins in them (his claws, to strike: they mend when broken)
  { const vein = ancVeinTex(), tm = lam(0x221e24, { emissive: 0xff5a1a }); tm.emissiveMap = vein; tm.emissiveIntensity = .8; AG.talonM = tm;
    for (const ca of ANCG.CLAWS) { const a = ANC.FACE + ca, cs = Math.cos(a) * (ANCG.CR - .5), cx = Math.sin(a) * (ANCG.CR - .5), q = tw(cs, cx, ANCG.TOP - .4); const kn = part(GEO.sph, tm, scene, q.x, q.y, q.z, 2.2, 1.6, 2.4); kn.userData.keep = true;
      for (const da of [-.16, 0, .16]) { const b0 = a + da, pts = [0, .5, 1].map(u => tw(Math.cos(b0) * (ANCG.CR - .5 + u * 3.4), Math.sin(b0) * (ANCG.CR - .5 + u * 3.4), ANCG.TOP + .6 - u * u * 1.4)), crv = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(crv, 10, .45, 6), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) { const t = Math.min(1, Math.floor(i / 7) / 10), c = crv.getPointAt(t), k = 1.2 - t; p.setXYZ(i, c.x + (p.getX(i) - c.x) * k, c.y + (p.getY(i) - c.y) * k, c.z + (p.getZ(i) - c.z) * k); } g.computeVertexNormals(); const tl = new THREE.Mesh(g, tm); tl.userData.keep = true; scene.add(tl); } } }
  // braziers along the rim's outer edge (none right behind where you start)
  for (let k = 0; k < 9; k++) { if (k === 4) continue; const a = ANC.FACE + (k / 8 * 2 - 1) * ANCG.OPEN * .95, s = Math.cos(a) * (ANCG.RIM - 3), x = Math.sin(a) * (ANCG.RIM - 3), y = terrainAt(s, x, true), q = tw(s, x, y);
    part(new THREE.CylinderGeometry(.8, .4, .9, 8), lam(0x1c181a, { emissive: 0x060203 }), scene, q.x, q.y + 1.2, q.z); part(new THREE.CylinderGeometry(.3, .4, 1, 8), rockM, scene, q.x, q.y + .5, q.z); const gl = glowSprite(0xff8a30, 6, .8); gl.position.set(q.x, q.y + 1.9, q.z); gl.userData.keep = true; scene.add(gl); }
  bakeScenery(scene.children.slice(first));
}
// --- him, smaller here: rooted in the crater from the waist; his weak points are targets of their own (in the foes, for the lock-on and the combo)
function ancgSpawn() {
  const m = makeDrogoth(); m.root.scale.setScalar(ANCG.SC); m.shadow.visible = false; m.dark = false; ancLook(m);
  const b = { m, sc: ANCG.SC, boss: true, kind: 'N', name: 'ANCALAGON THE BLACK', title: 'ANCALAGON THE BLACK!', hp: ANCG.HP, max: ANCG.HP, bars: 3, r: 8, tall: 40, plaza: { near: true }, s: 0, x: 0, y: ANCG.TOP - 30, h: ancFace(ANC.FACE), pitch: ANCG.PITCH, bow: 0, state: 'intro', t: 0, flash: 0, hitT: 0, kick: 0, phase: 1, heartT: 0,
    claws: [{ hp: ANCG.CLAW_HP, down: 0 }, { hp: ANCG.CLAW_HP, down: 0 }], upd: () => {}, hitFn: () => {} };
  KH.boss = b; WR.boss = b;
  AG.parts = [['head', 'HIS HEAD'], ['heart', 'HIS HEART'], ['clawL', 'HIS LEFT CLAW'], ['clawR', 'HIS RIGHT CLAW']].map(([id, name]) => {
    const u = { part: id, b, boss: true, kind: 'N', name, hp: 1, max: 1, r: .9, tall: id === 'heart' ? 5 : 3.4, plaza: { near: true }, s: 0, x: 0, y: 0, h: 0, state: 'idle', t: 0, anyY: id === 'head', m: { root: new THREE.Group() },
      upd: () => {}, hitFn: (u_, dmg, fin) => ancgHarm(b, id, dmg, fin), reactFn: id === 'head' ? () => b.react || (b.reactRock && !b.reactRock.dead && b.reactRock.g.position.distanceTo(ancMe()) < 7 ? 'ret' : null) : () => null };
    URUKS.push(u); return u; });
  return b;
}
// where his weak points are now, each on his skin on your side (or the built dragon's): [id, world position, open, harm multiplier]
function ancgPoints(b) {
  const m = b.m; m.root.updateMatrixWorld(true); const bd = ancBody(b), me = ancMe(), cl = ancCloud(b), mouth = drMouth(b);
  const near = (c, r, dflt) => { if (!cl) return dflt; let best = null, bd2 = 1e9; for (const q of cl) if (q.distanceTo(c) < r) { const d = q.distanceTo(me); if (d < bd2) { bd2 = d; best = q; } } return best ? best.clone() : dflt; };
  const head = near(bd.head.clone().lerp(mouth, .4), bd.rHead * 1.6, bd.head.clone().addScaledVector(me.clone().sub(bd.head).normalize(), bd.rHead * .9));
  const heart = near(bd.chest, bd.rChest * 1.3, bd.chest.clone().addScaledVector(me.clone().sub(bd.chest).setY(0).normalize(), bd.rChest * .95));
  const claw = i => tw(Math.cos(ANC.FACE + ANCG.CLAWS[i]) * (ANCG.CR + 1.4), Math.sin(ANC.FACE + ANCG.CLAWS[i]) * (ANCG.CR + 1.4), ANCG.TOP + 1.4);   // (his talons gripping the crater's lip: see ancgBuild)
  return { head: [head, true, b.bow > .5 ? 2 : 1], heart: [heart, b.heartT > 0, 2.5], clawL: [claw(0), b.claws[0].hp > 0, .6], clawR: [claw(1), b.claws[1].hp > 0, .6] };
}
// --- harm to him, only at an open weak point: the burst his size, his veins white-hot, the numbers; a claw broken: he slumps, his head comes down
function ancgHarm(b, id, dmg, fin) {
  if (!b || b.state === 'fall' || b.state === 'intro' || b.state === 'last') return; const [p, open, k] = ancgPoints(b)[id];
  if (!open) { S.clash(); ancHitFx(p, 0, false, 0x9a9a9a); ancSay(id === 'heart' ? 'HIS HEART IS CLOSED! IT OPENS AFTER HIS BREATH' : 'NO HARM THERE!', 1); return; }
  const d = dmg * k; b.hp -= d; b.hitT = .12; b.kick = Math.max(b.kick - (fin ? .06 : .025), -.12); ancHitFx(p, d, fin, id === 'heart' ? 0xffb040 : k > 1 ? 0xffe070 : 0xffffff);
  if (id === 'clawL' || id === 'clawR') { const C_ = b.claws[id === 'clawL' ? 0 : 1]; C_.hp -= dmg; if (Math.random() < .25) khOrb({ s: P.s, x: P.x, y: P.y }, 'hp');
    if (C_.hp <= 0) { C_.hp = 0; C_.down = ANCG.CLAW_DOWN; b.a = null; b.charging = false; b.state = 'slump'; b.t = 0; b.heartT = Math.max(b.heartT, ANCG.SLUMP); S.roar(); cam.shake = 1.2; banner('HIS CLAW IS SHATTERED! HE SLUMPS!', 2, true); for (let q = 0; q < 3; q++) khOrb({ s: P.s, x: P.x, y: P.y }, 'hp'); } }
  const ph = b.hp > b.max * 2 / 3 ? 1 : b.hp > b.max / 3 ? 2 : 3;
  if (ph > b.phase) { b.phase = ph; b.a = null; b.charging = false; b.state = 'roar'; b.t = 0; S.roar(); cam.shake = 1; banner(ph === 3 ? 'HIS FURY SHAKES THE SKY!' : 'HE BURNS WITH RAGE!', 2, true); }
  if (b.hp <= 0) { b.hp = 1; b.state = 'last'; b.t = 0; b.a = null; S.roar(); banner('HE DRAWS HIS LAST BREATH!', 2.4, true); }
}
// --- each frame: him (his hips pinned in the crater, turning from the waist to follow you, bowing to bring his head down), his weak points
function ancgBossUpd(b, dt) {
  const m = b.m; b.t += dt; b.hitT -= dt; b.kick = damp(b.kick, 0, 6, dt); m.root.visible = true;
  ancgFight(b, dt); const wz = m.wings.map(w => w.rotation.z), jx = m.jaw.rotation.x, mo = m.mouth.material.opacity, p0 = b.pitch;
  b.pitch = lerp(ANCG.PITCH, ANCG.BOW, b.bow) + b.kick; b.flash = -1; b.flashWas = false;
  drDraw(b, dt, false, false); b.pitch = p0; m.wings.forEach((w, i) => { w.rotation.z = wz[i]; }); m.jaw.rotation.x = jx; m.mouth.material.opacity = mo;

  { const q = toTrack(ancBody(b).hips); b.s -= q.s; b.x -= q.x; b.y += ANCG.TOP - ANCG.SINK - (b.sunk || 0) - q.y; tw(b.s, b.x, b.y, m.root.position); m.root.updateMatrixWorld(true); }   /* (his hips held in the middle of the crater at the rim's height, however he bows and turns; lower as he rises and as he falls: sunk) */
  skinPlay(m, b.state === 'fall' ? 'die' : b.bow > .4 ? 'idle' : b.charging || b.state === 'atk' || b.state === 'roar' ? 'attack' : 'idle'); ancGlow(b);   // (his head down: held still, so it lies where it's shown)
  if (m.skin && m.skin.obj && !m.dark) { m.dark = true; const vein = ancVeinTex(); m.skin.obj.traverse(o => { if (!o.isMesh) return; const cl = q => { const c = q.clone(); if (c.color) c.color.setHex(0x2a262e); if (c.emissive) { c.emissive.setHex(0xff5a1a); c.emissiveMap = vein; c.emissiveIntensity = .8; (m.veins = m.veins || []).push(c); } return c; }; o.material = Array.isArray(o.material) ? o.material.map(cl) : cl(o.material); }); }
  const pts = ancgPoints(b); for (const u of AG.parts) { const [p, open] = pts[u.part], q = toTrack(p); u.s = q.s; u.x = q.x; u.y = q.y - u.tall / 2; u.dead = !open || b.state === 'fall' || b.state === 'intro'; }
}
// --- his attacks, each warned first in the line under his bar. b.a holds the one under way
function ancgStart(b) {
  const ph = b.phase, opts = ['breath', 'breath', 'slam', 'slam', 'rocks', 'tail'].concat(ph >= 2 ? ['gust', 'storm', 'storm', 'gulf', 'slam'] : []).concat(ph >= 3 ? ['breath', 'rocks'] : []);
  const k = ANC_FORCE || opts[Math.random() * opts.length | 0]; b.a = { k, t: 0, hit: false }; b.state = 'atk'; b.t = 0;
  if (k === 'breath') { b.a.a0 = Math.atan2(P.x, P.s); ancSay('HE GATHERS FIRE! STRIKE HIS HEAD, OR GET BEHIND A PILLAR!', 1.8); }
  if (k === 'slam') { const a = b.h; b.a.at = [Math.cos(a) * ANCG.SLAM, Math.sin(a) * ANCG.SLAM]; ancSay('HE RISES TO STRIKE! GET OUT FROM UNDER HIM!', 1.4); }
  if (k === 'rocks') ancSay('THE MOUNTAIN RUMBLES! LAVA!', 1.4);
  if (k === 'tail') ancSay('HIS TAIL! JUMP!', 1.3);
  if (k === 'gust') ancSay('HIS WINGS! JUMP OR GUARD!', 1.3);
  if (k === 'storm') { b.a.cols = [[P.s, P.x]]; for (let q = 0; q < 2 + ph; q++) { const a = ANC.FACE + rand(-ANCG.OPEN, ANCG.OPEN), r = rand(ANCG.CR + 4, ANCG.RIM - 3); b.a.cols.push([Math.cos(a) * r, Math.sin(a) * r]); } ancSay('HE CALLS THE STORM! OUT OF THE LIGHT!', 1.3); }
  if (k === 'gulf') ancSay('THE GULF! RUN FROM HIS JAWS!', 1.6);
}
const ancgRing = (s, x, r, col, life, op = .8) => { const m = new THREE.Mesh(new THREE.RingGeometry(r * .9, r, 40), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); m.rotation.x = -Math.PI / 2; m.position.copy(tw(s, x, terrainAt(s, x, true) + .12)); khFx(m, f => { m.material.opacity = op * (.6 + .4 * Math.sin(f.t * 18)); return f.t < life; }); return m; };
function ancgFight(b, dt) {
  const m = b.m, me = ancMe(), mouth = drMouth(b), done = () => { b.a = null; b.state = 'idle'; b.cd = ANCG.GAP[b.phase - 1]; }; b.heartT -= dt; b.react = null; let open = false, bow = 0;
  for (const C_ of b.claws) if (C_.down > 0) { C_.down -= dt; if (C_.down <= 0) { C_.hp = ANCG.CLAW_HP; ancSay('HIS CLAW MENDS!', 1.2); } }
  switch (b.state) {
    case 'intro': { const k = Math.min(1, b.t / 3); b.sunk = 30 * (1 - k * k * (3 - 2 * k)); ancTurn(b, 1); if (b.t > .4 && !b.said) { b.said = 1; S.roar(); cam.shake = 1.2; banner('ANCALAGON THE BLACK!', 3, true); } if (b.t > 3.4) { b.state = 'idle'; b.t = 0; b.cd = 2; } break; }
    case 'idle': b.cd -= dt; ancTurn(b, Math.min(1, dt * .9)); b.sunk = -Math.sin(T * .5) * .4; if (b.cd <= 0 && state === 'play' && !AG.cine) ancgStart(b); break;
    case 'roar': open = true; if (b.t > 2.2) { b.state = 'idle'; b.t = 0; b.cd = 1; } break;
    case 'slump': bow = 1; open = true; if (b.t > ANCG.SLUMP) { b.state = 'idle'; b.t = 0; b.cd = 1.4; } break;
    case 'stun': bow = .8; open = true; b.charging = false; if (Math.random() < .5) vfx({ tex: 'star', p: mouth.clone().add(vRand(3)), life: .5, s0: 1.4, s1: .2, c0: 0xffffff, c1: 0x9ac8ff }); if (b.t > (b.stunT || 3)) { b.state = 'idle'; b.t = 0; b.cd = 1.4; } break;
    case 'atk': {
      const A = b.a; A.t += dt;
      if (A.k === 'breath') {   // his head down over the rim gathering fire (double harm: strike it; SILMARIL with Vingilot near), then a stream sweeping across the rim
        if (A.t < 1.8) { b.charging = true; bow = .75; open = A.t > .6; ancTurn(b, Math.min(1, dt * 2)); AFL.call = .4; if (ancShipNear()) b.react = 'silmaril'; if (Math.random() < .8) vfx({ tex: 'flare', p: mouth, v: vRand(2), life: .3, s0: 3, s1: .6, c0: 0xffffff, c1: 0xff6020 }); }
        else if (A.t < 4.2) { b.charging = false; bow = .45; open = true; const u = (A.t - 1.8) / 2.4, a = A.a0 + (u * 2 - 1) * 1.3, tgt = tw(Math.cos(a) * 34, Math.sin(a) * 34, ANCG.TOP + .5), dir = tgt.sub(mouth).normalize();
          for (let q = 0; q < 5; q++) vfx({ tex: 'flare', p: mouth, v: dir.clone().multiplyScalar(rand(50, 70)).add(vRand(4)), life: rand(.6, .8), s0: 4, s1: 18, c0: 0xfff0c0, c1: 0xa01000, a: .7 });
          const pa = Math.atan2(P.x, P.s), cover = ANCG.PILLARS.some(([pa_, r]) => Math.abs(angDiff(ANC.FACE + pa_, pa)) < .07 && Math.hypot(P.s, P.x) > r);
          if (Math.abs(angDiff(a, pa)) < .12 && P.y < ANCG.TOP + 4 && !cover && (A.tick = (A.tick || 0) - dt) <= 0) { A.tick = .3; ancHurt(ANCG.DMG.breath, b); } cam.shake = Math.max(cam.shake, .15); }
        else { b.charging = false; if (b.phase >= 2 || Math.random() < .5) { b.heartT = ANCG.HEART_OPEN; ancSay('HIS HEART BURNS OPEN! JUMP UP AND STRIKE IT!', 2); } done(); }
      } else if (A.k === 'slam') {   // he rears up, a red ring where his head will fall, then down onto the rim: there it stays, open, for a few seconds
        const [s0, x0] = A.at; if (A.t < 1.3) { bow = -.3 * Math.min(1, A.t / .6); if (!A.ring) { A.ring = ancgRing(s0, x0, 6, 0xff3010, 1.3); } }
        else if (A.t < 1.6) { bow = 1; if (!A.hit) { A.hit = true; S.smash(); cam.shake = 1.4; vfxFireBurst(tw(s0, x0, terrainAt(s0, x0, true) + .5), 2.2); const hp = toTrack(ancgPoints(b).head[0]); if (Math.hypot(P.s - hp.s, P.x - hp.x) < 6 && P.y < hp.y + 3) ancHurt(ANCG.DMG.slam, b); ancSay('HIS HEAD IS DOWN! STRIKE IT!', 1.6); } }
        else if (A.t < 1.6 + ANCG.DOWN) { bow = 1; open = true; } else done();
      } else if (A.k === 'rocks') {   // the peaks glow, then burning rocks arc down at you, a red ring where each will land; RETURN one into his face
        if (A.t < 1.1) cam.shake = Math.max(cam.shake, .2);
        else { const n = 4 + b.phase * 2; while ((A.n || 0) < n && A.t > 1.1 + (A.n || 0) * .35) { A.n = (A.n || 0) + 1; ancgRock(b); } if (A.t > 1.5 + n * .35) done(); }
      } else if (A.k === 'tail') {   // his tail lashes round the rim at knee height: jump it
        if (A.t < 1.1) { if (Math.random() < .9) { const a = ANC.FACE + rand(-ANCG.OPEN, ANCG.OPEN), r = rand(ANCG.CR + 3, ANCG.RIM - 2); vfx({ tex: 'flare', p: tw(Math.cos(a) * r, Math.sin(a) * r, ANCG.TOP + .6), life: .4, s0: 3, s1: 1, c0: 0xff4020, c1: 0x800000, a: .6 }); } }
        else if (A.t < 1.8) { const a = ANC.FACE + ANCG.OPEN - (A.t - 1.1) / .7 * ANCG.OPEN * 2; for (let q = 0; q < 6; q++) { const r = rand(ANCG.CR + 2, ANCG.RIM); vfx({ tex: 'streak', p: tw(Math.cos(a) * r, Math.sin(a) * r, ANCG.TOP + 1), life: .3, s0: 6, s1: 1.4, c0: 0xffd0a0, c1: 0x401008, a: .8 }); }
          if (!A.hit && Math.abs(angDiff(a, Math.atan2(P.x, P.s))) < .12 && P.y < terrainAt(P.s, P.x, true) + 1.2) { A.hit = true; ancHurt(ANCG.DMG.tail, b); } }
        else done();
      } else if (A.k === 'gust') {   // his wings beat: a ring of storm rolls out over the rim at knee height; jump it, or guard
        m.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (-.45 - Math.min(1, A.t / .9) * .5); });
        if (A.t > .9 && !A.hit) { A.hit = true; S.roar(); cam.shake = .8; const ring = new THREE.Mesh(new THREE.RingGeometry(.96, 1, 96), new THREE.MeshBasicMaterial({ color: 0xffc080, transparent: true, opacity: .9, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); ring.rotation.x = -Math.PI / 2; ring.position.copy(tw(0, 0, ANCG.TOP + .8)); let got = false;
          khFx(ring, f => { const r = ANCG.CR + f.t * 26; ring.scale.set(r, r, 1); ring.material.opacity = .9 * (1 - r / 70); const d = Math.hypot(P.s, P.x); if (!got && Math.abs(r - d) < 1.6 && P.y < terrainAt(P.s, P.x, true) + 1.3) { got = true; if (KH.guardT > 0) S.clash(); else if (ancHurt(ANCG.DMG.gust, b)) { P.vs += P.s / d * 14; P.vx += P.x / d * 14; } } return r < 66; }); }
        if (A.t > 2.2) done();
      } else if (A.k === 'storm') {   // white rings on the rim, then lightning down them
        if (A.t < 1.1) { if (!A.rings) { A.rings = true; for (const [s, x] of A.cols) ancgRing(s, x, 4.5, 0xdff0ff, 1.1); } }
        else if (!A.hit) { A.hit = true; flashV = Math.max(flashV, .6); S.zap(); for (const [s, x] of A.cols) { for (let y = ANCG.TOP; y < ANCG.TOP + 60; y += 5) vfx({ tex: 'streak', p: tw(s + rand(-.6, .6), x + rand(-.6, .6), y), life: .35, s0: 8, s1: 2, c0: 0xffffff, c1: 0x8ac8ff }); if (Math.hypot(P.s - s, P.x - x) < 4.5) ancHurt(ANCG.DMG.storm, b); } }
        else if (A.t > 1.7) done();
      } else if (A.k === 'gulf') {   // his jaws wide over the crater, the air streaming in: it drags you towards the lip for 4 s; then the bite. MORNING STAR if it has you near
        open = true; bow = .5; const d = Math.hypot(P.s, P.x) || 1;
        if (A.t < 4) { const k = 6 * Math.min(1, A.t / .6); P.s -= P.s / d * k * dt; P.x -= P.x / d * k * dt; for (let q = 0; q < 3; q++) { const p = me.clone().lerp(mouth, Math.random()).add(vRand(3)); vfx({ tex: 'streak', p, v: mouth.clone().sub(p).normalize().multiplyScalar(20), life: .4, s0: 2.4, s1: .6, c0: 0xd0c0b0, c1: 0x402010, a: .5 }); } AFL.call = .4; if (d < ANCG.CR + 9 && ancShipNear()) b.react = 'morning'; }
        else { if (!A.hit) { A.hit = true; S.smash(); cam.shake = 1; if (d < ANCG.CR + 6) ancHurt(ANCG.DMG.bite, b); } if (A.t > 4.6) done(); }
      }
      break;
    }
    case 'last': { b.charging = true; open = true; bow = .7; if (Math.random() < .9) vfx({ tex: 'flare', p: mouth, v: vRand(2), life: .4, s0: 4, s1: .5, c0: 0xffffff, c1: 0xff6020 }); if (!AG.cine) b.react = 'thefall'; if (b.t > 8 && !AG.cine) { b.t = 0; ancHurt(ANCG.DMG.breath * 2, b); flashV = .5; banner('AGAIN HE GATHERS FIRE! THE FALL!', 1.6, true); } break; }
    case 'fall': { b.charging = false; bow = -.2; b.sunk = (b.sunk > 0 ? b.sunk : 0) + dt * (2 + b.t * 4); b.h += dt * .15; m.body.rotation.z = Math.min(1.2, b.t * .3); if (Math.random() < .8) vfxFireBurst(tw(b.s + rand(-12, 12), b.x + rand(-12, 12), b.y + rand(0, 20)), 1);
      if (b.t > 2.5 && !b.crashed) { b.crashed = true; cam.shake = 2.2; flashV = .9; S.smash(); S.roar(); for (let q = 0; q < 10; q++) vfxFireBurst(tw(rand(-18, 18), rand(-18, 18), ANCG.TOP - rand(5, 20)), 2.6); }
      if (b.t > 5 && !WR.won) { WR.won = true; b.dead = true; b.gone = true; m.root.visible = false; for (const u of AG.parts) u.gone = true; roamWin('ANCALAGON IS FALLEN!'); } break; }
  }
  b.bow = damp(b.bow, bow, b.state === 'atk' && b.a && b.a.k === 'slam' && b.a.t > 1.25 && b.a.t < 1.6 ? 14 : 3.5, dt);
  if (!(b.state === 'atk' && b.a && b.a.k === 'gust')) m.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (-.45 + Math.sin(T * .7) * .08); });
  m.jaw.rotation.x = damp(m.jaw.rotation.x, open || b.charging ? .75 : .05, 10, dt); m.mouth.material.opacity = open || b.charging ? 1 : .2;
}
// the lava rocks: flung high from the crater and falling at you, a red ring where each lands; RETURN strikes one back into his face
function ancgRock(b) {
  const from = tw(rand(-6, 6), rand(-6, 6), ANCG.TOP - 4), TT = 2, ls = P.s + rand(-3, 3), lx = P.x + rand(-3, 3), ly = terrainAt(ls, lx, true), to = tw(ls, lx, ly + .5), g0 = -22, v = to.clone().sub(from).divideScalar(TT); v.y -= g0 * TT / 2;
  ancgRing(ls, lx, 2.6, 0xff3010, TT); const g = glowSprite(0xff6a20, 3, 1); g.position.copy(from); const core = part(GEO.sph, lam(0x2a1a14, { emissive: 0x501008 }), scene, from.x, from.y, from.z, .8, .8, .8); core.userData.keep = true;
  const R = { g, core, v, dead: false, back: false }; AFT.rocks.push(R); S.whoosh();
  khFx(g, (f, dt) => {
    if (R.dead) { scene.remove(core); vfxFireBurst(g.position.clone(), 1); return false; }
    if (R.back) { const p = ancgPoints(b).head[0], d = p.clone().sub(g.position), L = d.length(); g.position.addScaledVector(d.normalize(), Math.min(L, 80 * dt)); if (L < 2.5) { b.hp -= ANCG.REACT.ret; b.hitT = .15; ancHitFx(p, ANCG.REACT.ret, true, 0xffe070); ancSay('RETURNED TO SENDER!', 1.2); if (b.hp <= 0) { b.hp = 1; b.state = 'last'; b.t = 0; } R.dead = true; } }
    else { R.v.y += g0 * dt; g.position.addScaledVector(R.v, dt); if (g.position.distanceTo(ancMe()) < 2.2) { if (ancHurt(ANCG.DMG.rock, b)) R.dead = true; } if (f.t > TT + .05) { const q = toTrack(g.position); if (Math.hypot(P.s - q.s, P.x - q.x) < 2.6 && Math.abs(P.y - q.y) < 2.5) ancHurt(ANCG.DMG.rock, b); R.dead = true; } }
    core.position.copy(g.position); vfxFireTrail(g.position); if (!R.back && !R.dead && g.position.distanceTo(ancMe()) < 7) b.reactRock = R; return f.t < 6 || R.back;
  });
}
// --- the reaction commands, on foot
function ancgReact(cmd) {
  const b = WR.boss; if (!b) return; KH.invT = Math.max(KH.invT, 1.2); const hit = n => { b.hp -= n; b.hitT = .15; ancHitFx(ancgPoints(b).head[0], n, true, 0xbfe0ff); if (b.hp <= 0) { b.hp = 1; b.state = 'last'; b.t = 0; } };
  if (cmd === 'silmaril') { b.a = null; b.charging = false; b.state = 'stun'; b.t = 0; b.stunT = 4; b.heartT = Math.max(b.heartT, 4); AFL.sweep = 1.6; flashV = .9; S.zap(); hit(ANCG.REACT.silmaril); banner('THE SILMARIL BLAZES! HE IS BLINDED!', 2, true); }
  if (cmd === 'ret') { const R = b.reactRock; if (R && !R.dead) { R.back = true; S.smash(); banner('RETURN!', .8, true); } b.reactRock = null; }
  if (cmd === 'morning') { b.a = null; b.state = 'stun'; b.t = 0; b.stunT = 3.2; b.heartT = 5; AFL.sweep = 1.4; flashV = .8; S.zap(); hit(ANCG.REACT.morning); const d = Math.hypot(P.s, P.x) || 1; P.vs = P.s / d * 16; P.vx = P.x / d * 16; P.vy = 8; banner('MORNING STAR! HE CHOKES ON THE LIGHT!', 2, true); }
  if (cmd === 'thefall') { AG.cine = { t: 0, from: [P.s, P.x, P.y] }; KH.invT = 99; banner('THE FALL!', 2.4, true); S.roar(); }
}
// the finish: up his throat line in a blaze of light with Vingilot, and back down onto the rim as he falls
function ancgCine(dt) {
  const C = AG.cine, b = WR.boss; if (!C || !b) return false; C.t += dt; const mouth = toTrack(drMouth(b)), [s0, x0, y0] = C.from, k = Math.min(1, C.t / 1.2);
  if (C.t < 1.2) { P.s = lerp(s0, mouth.s, k); P.x = lerp(x0, mouth.x, k); P.y = lerp(y0, mouth.y, k) + Math.sin(k * Math.PI) * 6; } else if (C.t < 2.6) { const u = (C.t - 1.2) / 1.4; P.s = lerp(mouth.s, s0, u); P.x = lerp(mouth.x, x0, u); P.y = lerp(mouth.y, y0, u * u); }
  P.vs = P.vx = P.vy = 0; AFL.sweep = 2; for (let n = 0; n < 5; n++) vfx({ tex: 'star', p: tw(P.s, P.x, P.y + 1).add(vRand(1.5)), v: vRand(4), life: .7, s0: 1.6, s1: .1, c0: 0xffffff, c1: 0x9ac8ff });
  if (C.t > 1.2 && !C.hit) { C.hit = true; flashV = 1; cam.shake = 2; S.smash(); b.hp = 0; b.charging = false; b.state = 'fall'; b.t = 0; b.react = null; }
  if (C.t > 2.6) { AG.cine = null; KH.invT = 1; } return true;
}
// --- each frame on foot (from ancUpdate): him, the cinematic, falling off the rim or into the crater (burned, back to where you last stood),
//     the rings on his weak points, and &autofight=1
function ancgUpdate(dt) {
  if (!WR.boss || WR.boss.gone && !WR.won) { WR.boss = null; for (const u of AG.parts) u.gone = true; AG.parts = []; ancgSpawn(); }
  const b = WR.boss; if (state !== 'play') return; ancgBossUpd(b, dt); ancgCine(dt);
  if (P.ground && P.y > ANCG.TOP - 1 && Math.hypot(P.s, P.x) > ANCG.CR + 2.5) AG.safe = [P.s, P.x, P.y];
  if (P.y < ANCG.TOP - 9 && !AG.cine) { for (let k = 0; k < 12; k++) bfire(tw(P.s + rand(-.6, .6), P.x + rand(-.6, .6), P.y + rand(0, 1)), 1.4, 3); KH.invT = 0; khHurt(10, { s: 0, x: 0 }, { unblock: true, kb: 0 }); const q = AG.safe || [-ANCG.RIM + 6, 0, ANCG.TOP]; P.s = q[0]; P.x = q[1]; P.y = q[2] + .2; P.vs = P.vx = P.vy = 0; cam.snap = true; ancSay('THE FIRE BELOW! BACK ON THE RIM', 1.2); }
  ancgMarks(b); if (state === 'play' && !AG.said) { AG.said = 1; setTimeout(() => { if (ancGround() && state === 'play') ancSay('STRIKE WHERE IT GLOWS: HIS CLAWS ON THE RIM, HIS HEAD WHEN IT COMES DOWN, HIS HEART WHEN IT OPENS', 6); }, 3000); }
  if (AUTOFIGHT) ancgAuto(b);
}
function ancgMarks(b) {
  if (!AG.marks) { AG.marks = {}; for (const id of ['head', 'heart', 'clawL', 'clawR']) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: vfxTex('ring'), color: 0xffd060, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); sp.renderOrder = 998; sp.userData.keep = true; scene.add(sp); AG.marks[id] = sp; } }
  const on = state === 'play' && b && !b.gone && b.state !== 'intro' && b.state !== 'fall' && !AG.cine, pts = on ? ancgPoints(b) : null;
  for (const id in AG.marks) { const sp = AG.marks[id]; sp.visible = !!pts; if (!pts) continue; const [p, open, k] = pts[id], s = camera.position.distanceTo(p) * .045 * (1 + .1 * Math.sin(T * 6)); sp.position.copy(p); sp.scale.set(s, s, 1); sp.material.color.setHex(open ? (k > 1 ? 0xffe070 : 0xffc040) : 0x6a6a74); sp.material.opacity = open ? .9 : .35; }
}
const ancgOff = () => { if (AG.marks) for (const id in AG.marks) AG.marks[id].visible = false; };
// the camera on foot: behind you on the line from his middle through you, a little above, looking in at him past you, so he always fills the sky
// ahead and you're framed with whatever you're striking; drawn back when you're near the crater so you see his head and chest
function ancgCam(dt) {
  const b = WR.boss, me = tw(P.s, P.x, P.y + 1.4), r = Math.hypot(P.s, P.x) || 1;
  cam.yaw += angDiff(cam.yaw, Math.atan2(-P.x, -P.s)) * (1 - Math.exp(-4 * dt));
  const c = Math.cos(cam.yaw), sn = Math.sin(cam.yaw), near = clamp((30 - r) / 20, 0, 1), D = 10 + near * 3, up = 5.5 + near * 2;   /* (further back and higher the nearer the crater, so his chest and head stay in view) */
  _a.copy(tw(P.s - c * D, P.x - sn * D, P.y + up)); { const g = terrainAt(P.s - c * D, P.x - sn * D, true); if (_a.y < g + Y0 + 2) _a.y = g + Y0 + 2; }
  const tgt = (() => { if (!b || b.gone) return tw(0, 0, ANCG.TOP + 20); const pts = ancgPoints(b); let best = pts.head[0], bd = 1e9; for (const id in pts) if (pts[id][1]) { const d = pts[id][0].distanceTo(me); if (d < bd) { bd = d; best = pts[id][0]; } } return best; })(), ty = clamp(toTrack(tgt).y - P.y, 0, 14);   // (the nearest open weak point)   /* (how high the weak point he's showing is above you: the view tips up a little for it, never so far you drop out of the picture) */
  _b.copy(tw(P.s + c * 14, P.x + sn * 14, P.y + 3.4 + ty * .35));
  if (cam.snap) { cam.wp.copy(_a); cam.wl.copy(_b); cam.snap = false; } const k = 1 - Math.exp(-7 * dt); cam.wp.lerp(_a, k); cam.wl.lerp(_b, k); camera.position.copy(cam.wp);
  const sh = cam.shake; cam.shake = Math.max(0, cam.shake - dt * 2.2); camera.position.add(_a.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(sh * .3)); camera.lookAt(cam.wl);
}
// testing: &autofight=1 goes for what's open (his head when it's down, his heart from the lip with a jump, else a claw), takes every reaction, jumps the tail
function ancgAuto(b) {
  if (KH.react) { khReaction(); return; }
  const pts = ancgPoints(b), A = b.a; let id = b.bow > .6 && pts.head[1] ? 'head' : pts.heart[1] && b.heartT > 1 ? 'heart' : pts.clawL[1] ? 'clawL' : pts.clawR[1] ? 'clawR' : 'head';
  if (A && A.k === 'gulf') { WALKTO = [P.s * 3, P.x * 3]; return; }
  if (A && A.k === 'slam' && A.t < 1.4) { const [s0, x0] = A.at; WALKTO = [P.s + (P.s - s0) * 4, P.x + (P.x - x0) * 4 + 1]; return; }
  if (A && (A.k === 'tail' || A.k === 'gust') && A.t > .9 && A.t < 1.9 && P.ground) (AG.press = AG.press || {}).KeyL = true;
  const [p] = pts[id], q = toTrack(p); let ws = q.s, wx = q.x;
  // (his heart at the crater's lip: from the rim's edge, a jump and the air combo)
  const rq = Math.hypot(ws, wx); if (rq < ANCG.CR + 3) { ws *= (ANCG.CR + 3) / rq; wx *= (ANCG.CR + 3) / rq; }
  WALKTO = [ws, wx]; const d = Math.hypot(q.s - P.s, q.x - P.x);
  if (P.ground && q.y > P.y + 1.8 && d < 5 && Math.random() < .25) (AG.press = AG.press || {}).KeyL = true;
  if ((AG.autoT -= 1 / 60) <= 0 && d < 7) { AG.autoT = .3; (AG.press = AG.press || {}).TSpin = true; }
}
