'use strict';
// =====================================================================
//  ANCALAGON THE BLACK, redone as a Kingdom Hearts giant-boss battle in the sky (the brief: ancalagon-redo.md), laid out like KH II's Genie Jafar:
//  he rears up out of the crater of Thangorodrim's middle peak from the waist, wings across the sky, and never leaves it; you fly in the air in
//  front of him, borne up by the Silmaril's light: in at him and back out, up and down, side to side round the front of him, never behind him and
//  never into his body. Vingilot sails the storm before him, Eärendil loosing the Silmaril's light at him and healing you once a phase.
//  ?layout=ring: the old fight, steering Vingilot on a ring (23-war-of-wrath.js).
//  The flying, the arena, Vingilot and his look are here; his fight is 46-ancalagon-fight.js.
// =====================================================================
// the numbers to tune: flying (SPEED m/s, EASE how quickly you reach it, CLIMB m/s, DASH metres in DASH_T seconds, DASH_CD between dashes); where
// you may fly (ARC radians either side of straight in front of him; RMIN to RMAX metres out from his middle; Y0 to Y1 up; CAM_R: the camera
// never nearer him than this; LAVA: below this the fires reach you, HEAT their harm a second); Thangorodrim (PEAK: the middle peak's height, its radius at the foot and round the crater he rises
// from; SIDE: the two lesser peaks [s, x, radius, height]); him (SC his size, SINK how far his waist sits down in the crater, PITCH how far he
// rears, TURN how far he turns from the waist to follow you, FACE which way he faces); Vingilot (her sweeps before him: SHIP_R from him, SHIP_Y
// their height, SHIP_SP how fast; SHOT seconds between Eärendil's bolts)
const ANC = { SPEED: 14, EASE: 3.2, CLIMB: 10, DASH: 12, DASH_T: .24, DASH_CD: .7, ARC: 1.05, RMIN: 34, RMAX: 175, CAM_R: 72, Y0: 30, Y1: 210, LAVA: 42, HEAT: 6,
  PEAK: [78, 84, 30], SIDE: [[46, -105, 40, 46], [46, 105, 40, 44]], SC: 16, SINK: 7, PITCH: -.78, TURN: .45, FACE: Math.PI, SHIP_R: 118, SHIP_Y: 118, SHIP_SP: .11, SHOT: 4 };
const ancOn = () => !!LV && LV.wrath && BK_LAYOUT !== 'ring';
const AFL = { v: new V3(), y: 0, dashT: 0, dashCD: 0, dashV: null, lock: true, said: 0, warn: 0, healed: 0, ship: null, shipT: 0, shotT: 2, spires: [], lift: 0 };
function ancReset() { Object.assign(AG, { parts: [], cine: null, safe: null, said: 0 }); Object.assign(AFL, { v: new V3(), y: 128, dashT: 0, dashCD: 0, dashV: null, lock: true, said: 0, warn: 0, healed: 0, shipT: 0, shotT: 2, lift: 0, sweep: 0 }); ancFightReset(); }
// --- the arena, in plain shapes (phase A): the plain of Anfauglith in a mesh of lava cracks, Thangorodrim's three black peaks, black spires
//     rising from the plain to fly round, the storm's cloud over it all
function ancBuild(L, TH) {
  const first = scene.children.length, sky = TH.env, rockM = surf(TX.doomRock, { sky, color: 0x3a3236, rough: .9, bump: 4, glow: .5, side: THREE.DoubleSide });
  const crack = TX.ancCrack || (TX.ancCrack = mkTex(256, 256, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.lineCap = 'round';
    for (let k = 0; k < 26; k++) { let x = sr() * 256, y = sr() * 256, a = sr() * TAU; g.strokeStyle = sr() < .5 ? '#ff6a1a' : '#ffa040'; g.lineWidth = 1 + sr() * 2.5; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < 9; i++) { a += (sr() - .5) * 1.4; x += Math.cos(a) * 14; y += Math.sin(a) * 14; g.lineTo(x, y); } g.stroke(); } }));
  crack.wrapS = crack.wrapT = THREE.RepeatWrapping; crack.repeat.set(30, 30);
  const plain = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), ps1(new THREE.MeshLambertMaterial({ color: 0x241c1c, emissive: 0xffffff, emissiveMap: crack }))); plain.rotation.x = -Math.PI / 2; plain.position.copy(tw(0, 0, 0)); scene.add(plain);
  // Thangorodrim: the middle peak, broad and tallest, where he stands; the two lesser behind him either side, smoking; fire running down them
  const peak = (s, x, r, h, top = 0) => { const g = top ? new THREE.CylinderGeometry(top, r, h, 22, 8, true) : new THREE.ConeGeometry(r, h, 14, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .12 * Math.sin(a * 5 + y * .1) + .06 * Math.sin(a * 11); if (top || y < h / 2 - .1) { p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } } g.computeVertexNormals();
    const q = tw(s, x, h / 2); part(g, rockM, scene, q.x, q.y, q.z); for (let k = 0; k < 4; k++) { const a = rand(0, TAU), gl = glowSprite(0xff5a10, r * .5, .55); tw(s + Math.cos(a) * r * .45, x + Math.sin(a) * r * .45, h * .45, gl.position); gl.userData.keep = true; scene.add(gl); } };
  // the middle peak: broad, its top a crater of fire he rises from to the waist (so nothing of him below it shows); lava pouring down its face
  if (ancGroundOn()) ancgBuild(L, TH); else {   // (on foot: the peak's crown is the arena, 48-ancalagon-ground.js)
  peak(0, 0, ANC.PEAK[1], ANC.PEAK[0], ANC.PEAK[2]);
  { const lava = new THREE.Mesh(new THREE.CircleGeometry(ANC.PEAK[2] * 1.08, 24), new THREE.MeshBasicMaterial({ color: 0xff7a20 })); lava.rotation.x = -Math.PI / 2; lava.position.copy(tw(0, 0, ANC.PEAK[0] - 3)); scene.add(lava);
    for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, gl = glowSprite(k % 2 ? 0xff5010 : 0xffa040, 26, .7); tw(Math.cos(a) * ANC.PEAK[2], Math.sin(a) * ANC.PEAK[2], ANC.PEAK[0] + 2, gl.position); gl.userData.keep = true; scene.add(gl); }
    const runM = new THREE.MeshBasicMaterial({ color: 0xff6a18 }); for (let k = 0; k < 7; k++) { const a = ANC.FACE + (k - 3) * .38 + rand(-.1, .1), pts = []; for (let t = 0; t <= 1.001; t += .1) { const r = ANC.PEAK[2] + (ANC.PEAK[1] - ANC.PEAK[2]) * t + 1.2, w = a + Math.sin(t * 7 + k) * .05; pts.push(tw(Math.cos(w) * r, Math.sin(w) * r, ANC.PEAK[0] * (1 - t))); }
      scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 1.4 - k % 3 * .3, 5), runM)); } } }   /* (the lava runs, down the face you see) */
  for (const [s, x, r, h] of ANC.SIDE) peak(s, x, r, h);
  // the spires: black, sharp, lava running down their faces in thin bright lines; some tall enough to fly round; solid (see ancFly)
  const runs = TX.ancRun || (TX.ancRun = mkTex(64, 128, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 64, 128); for (let k = 0; k < 7; k++) { let x = sr() * 64; g.strokeStyle = sr() < .5 ? '#ff6a1a' : '#ffa040'; g.lineWidth = 1 + sr() * 1.5; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 128; y += 8) { x += (sr() - .5) * 6; g.lineTo(x, y); } g.stroke(); } }));
  runs.wrapS = runs.wrapT = THREE.RepeatWrapping; const spireM = ps1(new THREE.MeshLambertMaterial({ color: 0x2a2226, emissive: 0xffffff, emissiveMap: runs }));
  AFL.spires = []; for (let k = 0, n = 0; k < 400 && n < 30; k++) { const a = rand(0, TAU), r = rand(96, 190), s = Math.cos(a) * r, x = Math.sin(a) * r, rr = rand(3, 6.5), front = Math.abs(angDiff(ANC.FACE, a)) < ANC.ARC + .3, h = front ? rand(16, 46) : rand(22, 78);   /* (low in front of him, where you fly: the plain's spikes, as in the painting) */
    if (AFL.spires.some(([s2, x2, r2]) => Math.hypot(s - s2, x - x2) < r2 + rr + 10) || ANC.SIDE.some(([s2, x2, r2]) => Math.hypot(s - s2, x - x2) < r2 + rr + 6)) continue; n++; AFL.spires.push([s, x, rr, h]);
    const q = tw(s, x, h / 2); part(new THREE.ConeGeometry(rr, h, 7, 1), spireM, scene, q.x, q.y, q.z); }
  // the storm's cloud: a low dark ceiling over the arena, red where the fires light it from below
  const cloud = TX.ancCloud || (TX.ancCloud = mkTex(256, 256, g => { g.fillStyle = '#3a3030'; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 140; k++) { const x = sr() * 256, y = sr() * 256, r = 10 + sr() * 40, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, sr() < .3 ? 'rgba(140,60,40,.5)' : 'rgba(90,80,80,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); } }));
  cloud.wrapS = cloud.wrapT = THREE.RepeatWrapping; cloud.repeat.set(5, 5);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshBasicMaterial({ map: cloud, color: 0xb0a0a0, side: THREE.DoubleSide, fog: true })); ceil.rotation.x = Math.PI / 2; ceil.position.copy(tw(0, 0, ANC.Y1 + 28)); scene.add(ceil);
  bakeScenery(scene.children.slice(first));
}
// --- his look (concept/ancalagon.jpg): black scales split by molten veins glowing red-orange in the cracks, pulsing, brighter as his rage grows;
//     burning chevrons down his chest (bright when his heart is open); long horns sweeping back, a crest of spines down his neck and back; eyes of fire
function ancVeinTex() {
  return TX.ancVein || (TX.ancVein = mkTex(256, 256, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.lineCap = 'round'; g.lineJoin = 'round';
    const cells = []; for (let k = 0; k < 34; k++) cells.push([sr() * 256, sr() * 256]);
    for (let y = 0; y < 256; y += 2) for (let x = 0; x < 256; x += 2) { let a = 1e9, b = 1e9; for (const [cx, cy] of cells) for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { const d = Math.hypot(x - cx - ox, y - cy - oy); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
      const e = b - a; if (e < 2.6) { const k = 1 - e / 2.6; g.fillStyle = `rgba(${255},${Math.round(90 + 80 * k)},${Math.round(26 + 30 * k)},${k})`; g.fillRect(x, y, 2, 2); } } }));
}
function ancLook(m) {
  const vein = ancVeinTex(), mats = [];
  const darken = mt => { const c = mt.clone(); if (c.color) c.color.setHex(0x221e24); if (c.emissive !== undefined) { c.emissive = new THREE.Color(0xff5a1a); c.emissiveMap = vein; c.emissiveIntensity = .8; } mats.push(c); return c; };
  m.body.traverse(o => { if (o.isMesh && o.material && o.material.color && o !== m.mouth && !o.userData.eye) o.material = Array.isArray(o.material) ? o.material.map(darken) : darken(o.material); });
  m.veins = mats; m.head.scale.setScalar(1.5); m.wings.forEach(w => w.scale.setScalar(1.8));   // (a great head, and wings across the sky)
  // the chevrons down his chest, the molten heart showing through
  const chev = new THREE.Shape(); chev.moveTo(-.55, 0); chev.lineTo(0, -.32); chev.lineTo(.55, 0); chev.lineTo(.55, .12); chev.lineTo(0, -.2); chev.lineTo(-.55, .12); chev.lineTo(-.55, 0);
  const chevM = new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: .9, side: THREE.DoubleSide }); m.chevM = chevM;
  for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(new THREE.ShapeGeometry(chev), chevM); const sc = 1 - k * .12; c.position.set(0, 3 - k * .38, 2.18 + k * .14); c.scale.set(sc, sc, sc); c.rotation.x = -.35; m.body.add(c); }
  // horns sweeping back from his head, a crest of spines down his neck and back
  const hornM = lam(0x2a2428, { emissive: 0x200604 });
  for (const sx of [-1, 1]) { const crv = new THREE.CatmullRomCurve3([new V3(sx * .3, .4, 0), new V3(sx * .45, .9, -.6), new V3(sx * .5, 1.2, -1.4), new V3(sx * .42, 1.5, -2.3)]); const g = new THREE.TubeGeometry(crv, 12, .1, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = Math.floor(i / 7) / 12, c = crv.getPointAt(t), k = 1.4 - 1.25 * t; p.setXYZ(i, c.x + (p.getX(i) - c.x) * k, c.y + (p.getY(i) - c.y) * k, c.z + (p.getZ(i) - c.z) * k); } g.computeVertexNormals(); m.head.add(new THREE.Mesh(g, hornM)); }
  for (let k = 0; k < 6; k++) { const sp = part(GEO.cone, hornM, m.head, 0, .55 - k * .02, -.4 - k * .35, .12, .5 - k * .05, .12); sp.rotation.x = -.6; }
  for (let k = 0; k < 9; k++) { const sp = part(GEO.cone, hornM, m.body, 0, 4 - k * .2, 1.6 - k * .7, .22, .8 - k * .04, .22); sp.rotation.x = -.5; }
  // eyes of fire
  m.head.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHex() === 0xffb020) { o.material = bas(0xffd060); o.userData.eye = true; const gl = glowSprite(0xff7020, 1.2, .9); gl.position.copy(o.position); m.head.add(gl); } });
}
// each frame: the veins pulse, brighter as his rage grows; the chevrons blaze when his heart is open
function ancGlow(b) {
  const m = b.m; if (!m.veins) return; const rage = b.phase || 1, hit = b.hitT > 0, k = hit ? 2.6 : .55 + .25 * rage + .25 * Math.sin(T * 2.2) + (b.charging ? .5 : 0);
  if (hit !== !!m.hitWas) { m.hitWas = hit; for (const mt of m.veins) if (mt.emissive) mt.emissive.setHex(hit ? 0xfff0d0 : 0xff5a1a); }   // (a blow landing: his veins flash white-hot)
  for (const mt of m.veins) mt.emissiveIntensity = k; if (m.chevM) { m.chevM.opacity = b.heartT > 0 ? .95 + .05 * Math.sin(T * 9) : .55 + .1 * Math.sin(T * 2); m.chevM.color.setHex(b.heartT > 0 ? 0xffe070 : 0xff8a30); }
}
// --- him, standing on the middle peak from the waist up; his fight is 46-ancalagon-fight.js
function ancSpawn() {
  const m = makeDrogoth(); m.root.scale.setScalar(ANC.SC); m.shadow.visible = false; m.dark = false;
  ancLook(m);
  const b = { m, boss: true, kind: 'N', name: 'ANCALAGON THE BLACK', title: 'ANCALAGON THE BLACK!', hp: ANCB.HP, max: ANCB.HP, bars: 3, r: 26, tall: 120, plaza: { near: true, s: 0, x: 0, y: ANC.PEAK[0] + 40 }, s: 0, x: 0, y: -20, h: ancFace(ANC.FACE), pitch: ANC.PITCH, state: 'intro', t: 0, flash: 0, hitT: 0, kick: 0, phase: 1, heartT: 0, anyY: true,
    wings: [{ hp: ANCB.WING_HP, down: 0 }, { hp: ANCB.WING_HP, down: 0 }], upd: ancBossUpd, hitFn: () => {}, reactFn: b => b.react || (b.reactRock && !b.reactRock.dead && !b.reactRock.back && b.reactRock.g.position.distanceTo(ancMe()) < 10 ? 'ret' : null) };   /* (the reaction commands: see ancFight and ancReact) */
  URUKS.push(b); KH.boss = b; WR.boss = b; return b;
}
// which way he faces: his heading for a direction round the peak (atan2(x, s), as the arena's angles are)
const ancFace = a => a;
// where his middle stands: his waist down in the crater (measured off his hips, once his model is on)
const ancY = () => (WR.boss && WR.boss.anchor) ?? ANC.PEAK[0] - 40;
function ancBossUpd(b, dt) {
  const m = b.m; b.t += dt; b.hitT -= dt; b.kick = damp(b.kick, 0, 6, dt); m.root.visible = true;
  const fly = ancFight(b, dt), wz = m.wings.map(w => w.rotation.z), jx = m.jaw.rotation.x, mo = m.mouth.material.opacity, p0 = b.pitch;   // (his fight sets his wings and jaw; the drawing keeps them)
  b.flash = -1; b.flashWas = false; b.pitch = p0 + b.kick;   /* (a blow rocks him back; drDraw's own red flash would put out his veins: ancGlow flashes him instead) */
  drDraw(b, dt, fly, false); b.pitch = p0; m.wings.forEach((w, i) => { w.rotation.z = wz[i]; }); m.jaw.rotation.x = jx; m.mouth.material.opacity = mo;
  { const sk = !!(m.skin && m.skin.obj); if (b.anchorFor !== sk) { b.anchorFor = sk; m.root.updateMatrixWorld(true); const hp = ancBody(b).hips; b.anchor = ANC.PEAK[0] - ANC.SINK - (hp.y - m.root.position.y); } }
  if (b.state !== 'fall') { const q = toTrack(ancBody(b).hips); b.s -= q.s; b.x -= q.x; tw(b.s, b.x, b.y, m.root.position); m.root.updateMatrixWorld(true); }   /* (he leans back as he rears: his hips kept in the middle of the crater, whichever way he turns) */
  skinPlay(m, b.state === 'fall' ? 'die' : b.charging || b.state === 'atk' || b.state === 'roar' ? 'attack' : 'idle'); ancGlow(b);
  if (m.skin && m.skin.obj && !m.dark) { m.dark = true; const vein = ancVeinTex(); m.skin.obj.traverse(o => { if (!o.isMesh) return; const cl = q => { const c = q.clone(); if (c.color) c.color.setHex(0x2a262e); if (c.emissive) { c.emissive.setHex(0xff5a1a); c.emissiveMap = vein; c.emissiveIntensity = .8; (m.veins = m.veins || []).push(c); } return c; }; o.material = Array.isArray(o.material) ? o.material.map(cl) : cl(o.material); }); }   // (your own model: black, with the molten veins too)
}
const ancHead = () => { if (!WR.boss || !WR.boss.m) return tw(0, 0, ANC.PEAK[0] + 80); WR.boss.m.root.updateMatrixWorld(true); return drMouth(WR.boss); };   // (his matrices brought up to date first: the sim steps without drawing)
// his body where it is now: from your own model's bones (Rise of the Witch-king's dragon: BAT_HEAD, the neck, B_CHEST, B_HIPS, a joint midway out
// each wing), or the built dragon's parts. The round masses you can't fly into (ancFly) and the places his weak points sit on (ancPoints)
function ancBody(b) {
  const m = b.m, K = m.skin && m.skin.obj, W = o => o.getWorldPosition(new V3());
  if (K && !m.bones) { const f = n => { let r = null; K.traverse(o => { if (o.name === n) r = o; }); return r; }, ws = [];
    m.bones = { head: f('BAT_HEAD'), neck: ['BAT_NECK01', 'BAT_NECK02', 'BAT_NECK03'].map(f).filter(Boolean), chest: f('B_CHEST'), hips: f('B_HIPS'), claws: ['BAT_FLFOOT', 'BAT_FRFOOT'].map(f), wings: [] };
    K.traverse(o => { if (/^BAT_WING\d+$/.test(o.name)) ws.push(o); }); m.root.updateMatrixWorld(true); const lx = o => m.root.worldToLocal(W(o)).x;
    for (const side of [ws.filter(o => lx(o) < 0), ws.filter(o => lx(o) > 0)]) { const mx = Math.max(0, ...side.map(o => Math.abs(lx(o)))); side.sort((p, q) => Math.abs(Math.abs(lx(p)) - mx * .5) - Math.abs(Math.abs(lx(q)) - mx * .5)); m.bones.wings.push(side[0] || null); }
    if (!m.bones.head || !m.bones.chest || !m.bones.hips) m.bones = { none: true }; }
  const B = K && m.bones && !m.bones.none ? m.bones : null, sc = b.sc || ANC.SC, H = (B ? MODEL_SLOTS.dragon.height : 7) * sc, k_ = sc / 16;   // (b.sc: his size, smaller on the ground (48-ancalagon-ground.js))
  if (B) return { head: W(B.head), neck: B.neck.map(W), chest: W(B.chest), hips: W(B.hips), wings: B.wings.map((o, i) => o ? W(o) : m.wings[i].localToWorld(new V3((i ? 1 : -1) * 3.2, .3, -.6))), claws: B.claws.map((o, i) => o ? W(o) : m.legs[i].localToWorld(new V3(0, -1.8, 0))), rHead: H * .075, rNeck: H * .055, rChest: H * .12, rHips: H * .11 };
  return { head: m.head.localToWorld(new V3(0, 0, .4)), neck: [m.neck.localToWorld(new V3(0, .8, 1.2))], chest: m.body.localToWorld(new V3(0, 2.7, 1.4)), hips: m.body.localToWorld(new V3(0, 2.5, -1.4)), wings: m.wings.map((w, i) => w.localToWorld(new V3((i ? 1 : -1) * 3.2, .3, -.6))), claws: [0, 1].map(i => m.legs[i].localToWorld(new V3(0, -1.8, 0))), rHead: 13 * k_, rNeck: 10 * k_, rChest: 21 * k_, rHips: 20 * k_ };
}
// your own model's skin as it moves: some 700 points taken off its surface (posed by its bones) a few times a second, so his snout, claws and wings
// are solid too, not just the round masses along his spine
function ancCloud(b) {
  const m = b.m, K = m.skin && m.skin.obj; if (!K) return null; const C = m.cloud || (m.cloud = { t: -1, pts: [], meshes: null });
  if (!C.meshes) { C.meshes = []; K.traverse(o => { if (o.isSkinnedMesh && o.visible) C.meshes.push(o); }); const n = C.meshes.reduce((a, o) => a + o.geometry.attributes.position.count, 0); C.stride = Math.max(1, Math.ceil(n / 700)); }
  if (T - C.t < .25 && C.pts.length) return C.pts; C.t = T; let i = 0; const v = new V3(); for (const o of C.meshes) o.skeleton.update();
  for (const o of C.meshes) { const n = o.geometry.attributes.position.count; for (let k = 0; k < n; k += C.stride) { o.boneTransform(k, v); v.applyMatrix4(o.matrixWorld); (C.pts[i] || (C.pts[i] = new V3())).copy(v); i++; } }
  C.pts.length = i; return C.pts;
}
// a point kept out of him by `pad` metres: out of the round masses, then away from every point of his skin; true if he was in the way
function ancSolid(b, p, pad) {
  const bd = ancBody(b); let hit = false;
  for (const [c, r] of [[bd.hips, bd.rHips], [bd.chest, bd.rChest], ...bd.neck.map(q => [q, bd.rNeck]), [bd.head, bd.rHead]]) { const d = p.distanceTo(c), R_ = r + pad; if (d < R_ && d > .01) { p.sub(c).multiplyScalar(R_ / d).add(c); hit = true; } }
  const pts = ancCloud(b); if (pts) for (const q of pts) { const d = p.distanceTo(q); if (d < pad + 2 && d > .01) { p.sub(q).multiplyScalar((pad + 2) / d).add(q); hit = true; } }
  return hit;
}
// --- flying: the camera always looks in at him, so W is in at him and S back out, A and D round the front of him, L up and C down, J a dash; let
//     go and you hover, bobbing; past the edges of the air before him you are held, the fires below burn you and lift you; the spires, the peaks
//     and his body (ancSolid) are solid
function ancFly(dt) {
  if (!WR.boss || WR.boss.gone) { WR.boss = null; ancSpawn(); if (!AFL.y) ancReset(); }
  AFL.dashT -= dt; AFL.dashCD -= dt; const B_ = WR.boss;
  if (ancCine(dt)) { P.y = AFL.y; P.ground = false; P.glide = true; return; }   // (THE FALL: carried down his throat line)
  const c = Math.cos(cam.yaw), sn = Math.sin(cam.yaw), ds = inp.z * c - inp.x * sn, dx = inp.z * sn + inp.x * c, up = (inp.jump ? 1 : 0) - (keys.KeyC || keys.TDown ? 1 : 0);
  const want = new V3(ds * ANC.SPEED, up * ANC.CLIMB, dx * ANC.SPEED); if (want.x * want.x + want.z * want.z > ANC.SPEED * ANC.SPEED) { const k = ANC.SPEED / Math.hypot(want.x, want.z); want.x *= k; want.z *= k; }
  { const au = ancAuto(B_); if (au) want.set(au.x * ANC.SPEED, au.y * ANC.CLIMB, au.z * ANC.SPEED); }   // (testing: &autofight=1 flies itself)
  if (AFL.dashT > 0) AFL.v.copy(AFL.dashV); else AFL.v.lerp(want, 1 - Math.exp(-ANC.EASE * dt));
  let s = P.s + AFL.v.x * dt, x = P.x + AFL.v.z * dt; AFL.y += AFL.v.y * dt;
  if (AFT.pull) { s += AFT.pull.z * dt; x -= AFT.pull.x * dt; AFL.y += AFT.pull.y * dt; }   // (the gulf: dragged towards his jaws)
  // where you may fly: the air in front of him (an arc ARC either side of straight ahead, RMIN to RMAX out); past its edges you're held, with a
  // shimmer of light where you touch them
  { const shim = () => { if (Math.random() < .4) vfx({ tex: 'flare', p: tw(s, x, AFL.y + rand(-2, 3)).add(vRand(2)), life: .5, s0: 3, s1: .6, c0: 0xbfe0ff, c1: 0x4a6a9a, a: .5 }); };
    let r = Math.hypot(s, x), a = Math.atan2(x, s); const da = angDiff(ANC.FACE, a);
    if (Math.abs(da) > ANC.ARC) { a = ANC.FACE + Math.sign(da) * ANC.ARC; s = Math.cos(a) * r; x = Math.sin(a) * r; shim(); }
    if (r > ANC.RMAX || r < ANC.RMIN) { const r2 = clamp(r, ANC.RMIN, ANC.RMAX); s *= r2 / (r || 1); x *= r2 / (r || 1); shim(); } }
  if (AFL.y > ANC.Y1) { AFL.y -= (AFL.y - ANC.Y1) * Math.min(1, dt * 4); AFL.v.y = Math.min(AFL.v.y, 0); }
  // the fires below: a warning, then heat and a push up
  if (AFL.y < ANC.LAVA + 10) { AFL.warn -= dt; if (AFL.warn <= 0) { AFL.warn = 4; banner('THE FIRES BELOW! FLY UP!', 1.4, true); } }
  if (AFL.y < ANC.LAVA) { AFL.v.y = Math.max(AFL.v.y, 8); if ((AFL.heatT = (AFL.heatT || 0) - dt) <= 0) { AFL.heatT = .5; khHurt(ANC.HEAT / 2, { s: P.s, x: P.x }, { unblock: true, kb: 0 }); } if (Math.random() < .5) bfire(tw(s, x, AFL.y - 1), 1, 2); }
  AFL.y = Math.max(AFL.y, ANC.Y0);
  // the solid things: the spires (cones), the peaks, and his body: round masses at his hips, chest, neck and head you're pushed out of
  const push = (cs, cx, rr) => { const d = Math.hypot(s - cs, x - cx); if (d < rr && d > .01) { s = cs + (s - cs) / d * rr; x = cx + (x - cx) / d * rr; } };
  for (const [cs, cx, rr, h] of AFL.spires) if (AFL.y < h) push(cs, cx, rr * (1 - AFL.y / h) + 1.2);
  if (AFL.y < ANC.PEAK[0] + 4) push(0, 0, ANC.PEAK[2] + (ANC.PEAK[1] - ANC.PEAK[2]) * Math.max(0, 1 - AFL.y / ANC.PEAK[0]) + 3); for (const [cs, cx, rr, h] of ANC.SIDE) if (AFL.y < h) push(cs, cx, rr * (1 - AFL.y / h) + 2);
  if (B_ && B_.m && !B_.gone && !AFT.cine) { const me = tw(s, x, AFL.y + 1.2);
    if (ancSolid(B_, me, 2.5)) AFL.v.multiplyScalar(.6);
    const q = toTrack(me); s = q.s; x = q.x; AFL.y = q.y - 1.2; }
  // hovering: a gentle bob when still; the trail of pale light as you go
  const sp = Math.hypot(AFL.v.x, AFL.v.z); AFL.lift = damp(AFL.lift, sp < 2 && Math.abs(AFL.v.y) < 1 ? 1 : 0, 2, dt);
  P.s = s; P.x = x; P.y = AFL.y + Math.sin(T * 1.8) * .35 * AFL.lift; P.vs = P.vx = P.vy = 0; P.ground = false; P.glide = true; P.airT = 1; P.standOn = null;
  if (sp > 1) P.heading = damp(P.heading, P.heading + angDiff(P.heading, Math.atan2(AFL.v.z, AFL.v.x)), 8, dt); else if (AFL.lock) P.heading = damp(P.heading, P.heading + angDiff(P.heading, Math.atan2(-P.x, -P.s)), 4, dt);
  if (sp > 3 || AFL.dashT > 0) vfx({ tex: 'flare', p: tw(P.s, P.x, P.y + 1), v: vRand(.4), life: .7, s0: AFL.dashT > 0 ? 1.6 : .9, s1: .1, c0: 0xfffbe8, c1: 0x9ac8ff, a: .6 });
  if (hit.KeyG && B_) ancCycleLock(B_);   // (G steps through his open weak points, then lets go)
  ancFightStep(dt); ancBats(dt); ancLabel();
  ancMarks();
  if (state === 'play' && !AFL.said) { AFL.said = 1; setTimeout(() => { if (ancOn() && state === 'play') ancSay('W S: IN AND OUT · A D: ROUND HIM · L C: UP AND DOWN · J: DASH · G: LOCK ON · K: STRIKE WHERE IT GLOWS', 6); }, 3000); }
}
function ancDash() {   // a quick burst the way you're going (or straight ahead), nothing touching you while you're in it
  if (AFL.dashCD > 0) return; const c = Math.cos(cam.yaw), sn = Math.sin(cam.yaw); let ds = inp.z * c - inp.x * sn, dx = inp.z * sn + inp.x * c; const up = (inp.jump ? 1 : 0) - (keys.KeyC || keys.TDown ? 1 : 0);
  if (Math.hypot(ds, dx) < .3 && !up) { ds = c; dx = sn; } const v = new V3(ds, up * .7, dx).normalize().multiplyScalar(ANC.DASH / ANC.DASH_T);
  AFL.dashV = v; AFL.dashT = ANC.DASH_T; AFL.dashCD = ANC.DASH_CD; KH.invT = Math.max(KH.invT, ANC.DASH_T + .15); S.whoosh();
}
// --- the camera: always behind you, out on the line from his middle through you, looking in at him (as KH II's Genie Jafar): he fills the sky
//     ahead, and the weak point you're locked on (or his head) is framed with you; further back the higher above you it is
function ancCam(dt) {
  const B_ = WR.boss, head = B_ && !B_.gone ? (AFL.lock ? ancLockPt(B_).p : ancHead()) : tw(0, 0, ANC.PEAK[0] + 80), me = tw(P.s, P.x, P.y + 1.2);
  cam.yaw += angDiff(cam.yaw, Math.atan2(-P.x, -P.s)) * (1 - Math.exp(-4 * dt));   // (facing him: W is in at him, A and D round him)
  const dh = Math.hypot(head.x - me.x, head.z - me.z) || 1, steep = clamp((head.y - me.y) / dh, -.6, 2.5);
  const c = Math.cos(cam.yaw), sn = Math.sin(cam.yaw), D = 19 + Math.abs(steep) * 7;
  { const Rp = Math.hypot(P.s, P.x) || 1, us = P.s / Rp, ux = P.x / Rp, cl = B_ && B_.m && !B_.gone ? ancCloud(B_) : null, v1 = new V3(), v2 = new V3(); let best = 1e9;
    for (const [dd, dy] of [[0, 0], [0, 9], [0, -7], [14, 5], [0, 18], [26, 12]]) {   // (a few places behind you: the one with the clearest view of you past his wings and claws)
      const Rc = Math.max(Rp + D, ANC.CAM_R) + dd, p = tw(us * Rc, ux * Rc, P.y + 3 - Math.max(0, steep) * 4 + (Rc - Rp - D) * .12 + dy); let sc = dd * .02 + Math.abs(dy) * .03;
      if (cl) { const seg = me.clone().sub(p), L2 = seg.lengthSq(); for (const q of cl) { const t = clamp(v1.copy(q).sub(p).dot(seg) / L2, 0, 1), d = q.distanceTo(v2.copy(p).addScaledVector(seg, t)); if (d < 6) sc += 1; } }
      if (sc < best) { best = sc; _a.copy(p); } } }
  if (B_ && B_.m && !B_.gone) ancSolid(B_, _a, 6);   // (never inside him)
  _b.copy(me).lerp(head, Math.min(.45, 22 / (me.distanceTo(head) || 1)));
  if (cam.snap) { cam.wp.copy(_a); cam.wl.copy(_b); cam.snap = false; } const k = 1 - Math.exp(-7 * dt); cam.wp.lerp(_a, k); cam.wl.lerp(_b, k); camera.position.copy(cam.wp);
  const sh = cam.shake; cam.shake = Math.max(0, cam.shake - dt * 2.2); camera.position.add(_a.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(sh * .5)); camera.lookAt(cam.wl);
}
// --- Vingilot, your ally: wide weaving loops round him at changing heights, Eärendil loosing the Silmaril's light at him every few seconds; once a phase,
//     when you're low, a wash of light that heals you. She can't be hurt, and she rises out of the way when she'd come between you and his head
function ancUpdate(dt, TH) {
  if (ancGround()) ancgUpdate(dt);   // (on foot: him, his weak points, the rim: 48-ancalagon-ground.js)
  if (state !== 'play') { if (AFT.label) AFT.label.style.display = 'none'; if (AFT.marks) for (const id in AFT.marks) AFT.marks[id].ring.visible = AFT.marks[id].star.visible = false; }   // (the win screen, the pause menu: no lock label or marks)
  const sh = TH.ship; AFL.shipT += dt * ANC.SHIP_SP; const t = AFL.shipT, shipAt = t => { const a = ANC.FACE + (ANC.ARC + .2) * Math.sin(t), r = ANC.SHIP_R + 24 * Math.sin(t * 1.7); return [Math.cos(a) * r, Math.sin(a) * r, ANC.SHIP_Y + 35 * Math.sin(t * 2 + 1)]; };   // (sweeping to and fro across the sky before him)
  let [s, x, y] = shipAt(t);
  { const cp = camera.position, hd = ancHead(), sp = tw(s, x, y), a = sp.clone().sub(cp), bb = hd.clone().sub(cp); if (a.length() < bb.length() && a.normalize().dot(bb.normalize()) > .97) AFL.lift2 = Math.min(1, (AFL.lift2 || 0) + dt * 1.5); else AFL.lift2 = Math.max(0, (AFL.lift2 || 0) - dt * .5); y += AFL.lift2 * 45; }   // (out of the line from the camera to his head)
  AFL.call = (AFL.call || 0) - dt; AFL.callK = damp(AFL.callK || 0, AFL.call > 0 ? 1 : 0, 2.2, dt);   // (his breath or the gulf: she comes to you, for SILMARIL or MORNING STAR)
  if (AFL.callK > .01) { const c = Math.cos(cam.yaw), sn = Math.sin(cam.yaw); s = lerp(s, P.s - sn * 32 - c * 8, AFL.callK); x = lerp(x, P.x + c * 32 - sn * 8, AFL.callK); y = lerp(y, P.y + 12, AFL.callK); }
  if (AFL.sweep > 0 && WR.boss) { AFL.sweep -= dt; const mp = toTrack(drMouth(WR.boss)), k = Math.min(1, Math.sin(Math.min(1, AFL.sweep / 1.6) * Math.PI) * 1.2); s = lerp(s, mp.s - Math.cos(t) * 14, k); x = lerp(x, mp.x - Math.sin(t) * 14, k); y = lerp(y, mp.y, k); }   // (the reaction commands: she sweeps across his face)
  sh.root.visible = true; sh.root.rotation.set(0, 0, 0); sh.root.position.copy(tw(s, x, y)); sh.root.scale.setScalar(2.2);
  { const [s2, x2, y2] = shipAt(t + .02); sh.root.lookAt(tw(s2, x2, y2 + AFL.lift2 * 45)); sh.root.rotateZ(-.25); }
  sh.sail.scale.z = 1 + Math.sin(T * 3) * .08; sh.pen.rotation.x = Math.sin(T * 6) * .3; sh.star.scale.setScalar(5 + Math.sin(T * 7) * .6); sh.halo.material.opacity = .55 + Math.sin(T * 2) * .1;
  if (Math.random() < .8) vfx({ tex: 'star', p: sh.star.getWorldPosition(new V3()), v: vRand(3), life: .7, s0: 1.2, s1: .05, c0: 0xffffff, c1: 0x8ac8ff });
  // Eärendil's bolts at his head: small harm
  if (state === 'play' && (AFL.shotT -= dt) <= 0 && WR.boss && !WR.boss.gone) { AFL.shotT = ANC.SHOT; const from = sh.star.getWorldPosition(new V3()), g = glowSprite(0xe0f0ff, 5, 1), b = WR.boss; g.position.copy(from); g.material.map = vfxTex('star'); S.zap();
    khFx(g, (f, dt) => { const tgt = ancHead(), d = tgt.clone().sub(g.position), L = d.length(); g.position.addScaledVector(d.normalize(), Math.min(L, 140 * dt)); vfx({ tex: 'flare', p: g.position, life: .3, s0: 3, s1: .2, c0: 0xffffff, c1: 0x8ac8ff });
      if (L < 5) { if (ancGround()) ancgHarm(b, 'head', ANCB.SHIP, false); else ancHarm(b, ancPoints(b)[0], ANCB.SHIP, true); return false; } return f.t < 3; }); }
  // the heal: once a phase, when you're below a third
  const ph = WR.boss ? (WR.boss.hp > WR.boss.max * 2 / 3 ? 1 : WR.boss.hp > WR.boss.max / 3 ? 2 : 3) : 1;
  if (state === 'play' && KH.hp < KH.max / 3 && AFL.healed < ph) { AFL.healed = ph; KH.hp = Math.min(KH.max, KH.hp + KH.max * .6); flashV = Math.max(flashV, .4); banner("EÄRENDIL'S LIGHT!", 1.6, true); for (let q = 0; q < 30; q++) vfx({ tex: 'star', p: tw(P.s, P.x, P.y + 1).add(vRand(3)), v: vRand(4), life: 1, s0: 1.4, s1: .1, c0: 0xffffff, c1: 0x9ac8ff }); }
  // the eagles far off, the storm's lightning, embers
  for (const e of TH.eagles) { const u = e.userData; u.a += u.sp * dt; e.position.copy(tw(Math.cos(u.a) * u.r, Math.sin(u.a) * u.r, u.y + Math.sin(T + u.r) * 4)); e.rotation.y = -u.a + (u.sp > 0 ? 0 : Math.PI); e.children.forEach((c, i) => { if (i < 2) c.rotation.z = (i ? -1 : 1) * (.15 + Math.sin(T * 4 + u.r) * .35); }); }
  // the storm: lightning that flashes the whole sky, a bolt down to the plain you can see; the peaks smoking; embers drifting up round you
  if (Math.random() < dt * .35) { flashV = Math.max(flashV, .35); S.zap(); const a = rand(0, TAU), r = rand(90, 200); let ps = Math.cos(a) * r, px = Math.sin(a) * r; for (let yy = ANC.Y1 + 20; yy > 0; yy -= 6) { ps += rand(-3, 3); px += rand(-3, 3); vfx({ tex: 'streak', p: tw(ps, px, yy), life: .25, s0: 9, s1: 3, c0: 0xffffff, c1: 0xffb0a0 }); } }
  if (Math.random() < dt * 5) { const [s0, x0, , h] = Math.random() < .4 ? [0, 0, 0, ANC.PEAK[0]] : ANC.SIDE[Math.random() * 2 | 0]; smoke.spawn(...tw(s0 + rand(-5, 5), x0 + rand(-5, 5), h + 2).toArray(), rand(-.4, .4), rand(3, 5), rand(-.4, .4), 10, 8, 26, [.22, .18, .18], [.36, .3, .3], -.05, .2); }
  if (Math.random() < dt * 22) { const p = tw(P.s + rand(-30, 30), P.x + rand(-30, 30), P.y + rand(-20, 8)); fx.spawn(p.x, p.y, p.z, rand(-.5, .5), rand(1.5, 3.5), rand(-.5, .5), rand(2, 3.5), .16, .04, [1, .7, .3], [1, .3, .08], -.3, .1); }
  // a cool rim of the Silmaril's light on you, so you always read against the fire
  if (!AFL.rim) { AFL.rim = new THREE.PointLight(0xcfe4ff, 1.4, 16, 2); AFL.rim.userData.keep = true; scene.add(AFL.rim); } AFL.rim.visible = true; AFL.rim.position.copy(camera.position).lerp(tw(P.s, P.x, P.y + 1.5), .7);
  // the phone's buttons: JUMP climbs here, and DOWN appears beside it
  if (!ancGround()) { document.body.classList.toggle('flying', state === 'play'); const tj = document.getElementById('tJump'); if (tj && tj.textContent !== 'UP') tj.textContent = 'UP'; }
}
function ancOff() { if (AFL.rim) AFL.rim.visible = false; ancgOff(); if (AFT.label) AFT.label.style.display = 'none'; if (AFT.marks) for (const id in AFT.marks) AFT.marks[id].ring.visible = AFT.marks[id].star.visible = false; if (document.body.classList.contains('flying')) { document.body.classList.remove('flying'); const tj = document.getElementById('tJump'); if (tj) tj.textContent = 'JUMP'; } }
