'use strict';
// =====================================================================
//  ATMOSPHERE: each place's air, round you as you go. Pollen drifting gold in the sunlight of the meadows and gardens, leaves falling under the trees,
//  fireflies over Mirkwood and the Watcher's lake, low mist, ash and embers over the burning lands, dust in the halls and mines and drips from their
//  roofs, gulls over the havens and sea haze, wind through the grass on the hills, birds wheeling far off. Light and cheap: the shared particle
//  pools (fx, smoke), spawned only near you, and two small flocks of birds.
// =====================================================================
// ATMOS: by theme (LV.theme); ATMOS_BEL: Beleriand's places, by place (their themes are bel_<loc> outside, belin_<loc> inside). The moods: pollen,
// dust, gold (glinting motes), leaves, leavesDark, fireflies, mist, seaHaze, ash, embers, drips, snow, wind, birds, birdsDark, gulls
const ATMOS = {
  mt: ['dust', 'birds'], citadel: ['dust', 'birds'], shirekh: ['pollen', 'leaves', 'birds'], rivkh: ['pollen', 'leaves', 'birds', 'mist'], ford: ['pollen', 'birds', 'mist'],
  watcher: ['fireflies', 'mist'], minekh: ['dust', 'drips'], balin: ['dust', 'drips'], khazad: ['dust', 'embers'], hoard: ['gold', 'dust'], erebor: ['dust', 'birds'],
  mordorkh: ['ash', 'embers'], doom: ['ash', 'embers'], ungol: ['ash', 'mist'], ungolrun: ['ash'], weathertop: ['wind', 'mist'], bree: ['leaves', 'mist', 'birds'],
  mirkwood: ['fireflies', 'mist', 'leavesDark'], helms: ['mist'], helmsday: ['pollen', 'birds'], deeping: ['mist'], isen: ['ash', 'embers'], osg: ['ash', 'mist', 'birdsDark'], arena: ['dust'], eaglelv: ['birds'],
};
const ATMOS_BEL = {
  tolsirion: ['pollen', 'birds', 'mist'], vinyamar: ['gulls', 'pollen', 'seaHaze'], hithlum: ['snow', 'birds'], angband: ['ash', 'embers'], himring: ['wind', 'birds'],
  sirion: ['pollen', 'gulls', 'seaHaze'], falas: ['gulls', 'seaHaze'], balar: ['gulls', 'pollen'], belegost: ['dust', 'drips'], nogrod: ['embers', 'ash', 'drips'],
  nargo: ['pollen', 'leaves', 'birds', 'mist'], menegroth: ['fireflies', 'dust'], gondolin: ['pollen', 'birds'],
};
const ATMOS_IN = { angband: ['dust', 'embers'], nogrod: ['dust', 'embers'] };   // (the inside levels: dust in the air everywhere; embers in the forges)
const AT = { flocks: {}, key: '' };
function atmosMoods() {
  if (!LV || LV.wrath || state === 'map' || state === 'title') return null;
  const th = LV.theme || 'mt'; if (th.startsWith('belin_')) return ATMOS_IN[LV.loc] || ['dust'];
  if (th.startsWith('bel_')) { const m = ATMOS_BEL[LV.loc] || ['pollen', 'birds'], c = (typeof BELV !== 'undefined') && BELV.find(q => q.loc === LV.loc); return c && c.snow ? m.filter(k => k !== 'snow') : m; }   // (a place that snows already: not twice)
  return ATMOS[th] || null;
}
// a flock: a few birds (a V each, flapping), wheeling round a point high over you, drifting with you; dark birds, or white gulls lower over the water
function atmosFlock(kind) {
  if (AT.flocks[kind]) return AT.flocks[kind]; const g = new THREE.Group(), col = kind === 'gulls' ? 0xf4f4f0 : kind === 'birdsDark' ? 0x1a1414 : 0x3a3430, M = bas(col), birds = [];
  const vg = new THREE.BufferGeometry(); vg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .3, -1, .35, -.2, 0, 0, -.25, 0, 0, .3, 0, 0, -.25, 1, .35, -.2], 3)); vg.computeVertexNormals();
  const n = kind === 'gulls' ? 6 : 8; for (let k = 0; k < n; k++) { const b = new THREE.Mesh(vg, M); b.material.side = THREE.DoubleSide; b.scale.setScalar(kind === 'gulls' ? 1.1 : .9); b.userData = { a: rand(0, TAU), r: rand(10, 26), h: rand(-3, 3), sp: rand(.25, .45) * (k % 3 ? 1 : -1), ph: rand(0, TAU) }; g.add(b); birds.push(b); }
  g.userData.keep = true; g.visible = false; scene.add(g); return (AT.flocks[kind] = { g, birds, c: null });
}
function updateAtmos(dt) {
  const moods = state === 'play' ? atmosMoods() : null; for (const k in AT.flocks) AT.flocks[k].g.visible = !!(moods && moods.includes(k));
  if (!moods) return; const p = tw(P.s, P.x, P.y), R = (a, b) => rand(a, b), grd = (s, x) => TERR ? terrainAt(s, x, true) : P.y, on = k => moods.includes(k);
  const at = (ds, dx, dy, gr) => { const s = P.s + ds, x = P.x + dx; return tw(s, x, (gr ? grd(s, x) : P.y) + dy); };
  if (on('pollen') && Math.random() < dt * 14) { const q = at(R(-18, 18), R(-18, 18), R(-1, 6)); fx.spawn(q.x, q.y, q.z, R(-.3, .3), R(-.05, .2), R(-.3, .3), R(4, 6), .14, .07, [1, .94, .62], [1, .86, .5], -.01, .2); }
  if (on('dust') && Math.random() < dt * 10) { const q = at(R(-14, 14), R(-14, 14), R(-1, 5)); fx.spawn(q.x, q.y, q.z, R(-.15, .15), R(-.08, .08), R(-.15, .15), R(5, 7), .07, .05, [.9, .86, .76], [.8, .76, .68], 0, .3); }
  if (on('gold') && Math.random() < dt * 9) { const q = at(R(-12, 12), R(-12, 12), R(-1, 4)); fx.spawn(q.x, q.y, q.z, R(-.1, .1), R(.05, .2), R(-.1, .1), R(2, 3.5), .1, .02, [1, .9, .4], [1, .7, .2], 0, .2); }
  if ((on('leaves') || on('leavesDark')) && Math.random() < dt * 3) { const q = at(R(-20, 20), R(-20, 20), R(6, 12)), dk = on('leavesDark'), c = dk ? [[.3, .22, .12], [.22, .18, .1]] : [[[.5, .62, .2], [.8, .6, .2], [.62, .5, .16]][Math.random() * 3 | 0], [.45, .4, .14]];
    smoke.spawn(q.x, q.y, q.z, R(-1, 1), -.5, R(-1, 1), R(6, 8), .1, .08, c[0], c[1], .12, .4); }
  if (on('fireflies') && Math.random() < dt * 8) { const q = at(R(-14, 14), R(-14, 14), R(.3, 3), true); fx.spawn(q.x, q.y, q.z, R(-.4, .4), R(-.15, .25), R(-.4, .4), R(3, 5), .16, .1, [.86, 1, .45], [.6, 1, .3], 0, .1); }
  if (on('mist') && Math.random() < dt * 1.2) { const a = R(0, TAU), r = R(12, 30), q = at(Math.cos(a) * r, Math.sin(a) * r, R(-.2, .5), true); smoke.spawn(q.x, q.y, q.z, R(-.3, .3), R(0, .05), R(-.3, .3), R(8, 11), 4, 9, [.86, .88, .9], [.8, .84, .88], 0, .1); }   // (low, and never right by you, where its puffs would show)
  if (on('seaHaze') && Math.random() < dt * .8) { const a = R(0, TAU), r = R(14, 34), q = at(Math.cos(a) * r, Math.sin(a) * r, R(0, 2), true); smoke.spawn(q.x, q.y, q.z, R(.2, .6), R(.02, .1), R(-.2, .2), R(9, 12), 8, 18, [.94, .96, .96], [.9, .94, .96], 0, .1); }
  if (on('ash') && Math.random() < dt * 20) { const q = at(R(-20, 20), R(-20, 20), R(6, 14)); smoke.spawn(q.x, q.y, q.z, R(-.6, .6), -1, R(-.6, .6), R(5, 7), .06, .05, [.24, .22, .22], [.16, .15, .15], .1, .3); }
  if (on('embers') && Math.random() < dt * 8) { const q = at(R(-18, 18), R(-18, 18), R(-2, 1), true); fx.spawn(q.x, q.y, q.z, R(-.5, .5), R(1.5, 3), R(-.5, .5), R(2, 3), .12, .04, [1, .7, .3], [1, .3, .08], -.3, .1); }
  if (on('drips') && Math.random() < dt * 3) { const q = at(R(-12, 12), R(-12, 12), R(6, 10)); fx.spawn(q.x, q.y, q.z, 0, -6, 0, .9, .07, .05, [.7, .85, 1], [.6, .8, 1], 9, 0); }
  if (on('snow') && Math.random() < dt * 30) { const q = at(R(-22, 22), R(-22, 22), R(8, 16)); smoke.spawn(q.x, q.y, q.z, R(-.4, .4), -1.3, R(-.4, .4), R(6, 9), .08, .07, [.96, .97, 1], [.92, .94, 1], 0, .2); }
  if (on('wind') && Math.random() < dt * 6) { const q = at(R(-16, 16), R(-16, 16), R(.3, 2), true); smoke.spawn(q.x, q.y, q.z, R(4, 7), R(-.2, .6), R(-1, 1), R(2.5, 3.5), .07, .05, [.78, .76, .5], [.6, .62, .4], .05, .2); }
  for (const kind of ['birds', 'birdsDark', 'gulls']) { if (!on(kind)) continue; const F = atmosFlock(kind), want = tw(P.s + 30, P.x + 18, P.y + (kind === 'gulls' ? 18 : 42)); F.c = F.c ? F.c.lerp(want, Math.min(1, dt * .2)) : want.clone();
    for (const b of F.birds) { const u = b.userData; u.a += u.sp * dt; b.position.set(F.c.x + Math.cos(u.a) * u.r, F.c.y + u.h + Math.sin(T * .7 + u.ph) * 1.5, F.c.z + Math.sin(u.a) * u.r); b.rotation.y = -u.a + (u.sp > 0 ? Math.PI : 0); b.scale.y = .9 * (.4 + .6 * Math.abs(Math.sin(T * 5 + u.ph))); } }
}
