'use strict';
// =====================================================================
//  SORA'S MOVES ON GANDALF (only on your computer): Kingdom Hearts II's own animations for Sora, exported by
//  Export-Sora.ps1 into models/sora/, fitted onto Battle for Middle-earth's Gandalf when the game loads, so in the
//  Kingdom Hearts levels Gandalf swings, guards and rolls the way Sora does. Their skeletons differ (Sora stands in a
//  T-pose facing +z, Gandalf with his arms down facing +x, at a seventh of the size), so the fit goes by direction: each
//  of Gandalf's limbs points the way Sora's matching bone points, his hips, chest and head turn as Sora's do, and the
//  sword stays in his right hand. The fitted moves are added to his model as clips named 'kh<entry>' (kh604...).
// =====================================================================
const SORA = { list: null, clips: {}, busy: false };
// Gandalf's bone <- Sora's: 'rot' turns it as Sora's bone turns; 'dir' points it the way Sora's bone points from the first to the
// second, taking Gandalf's own bone at rest to point from the third name to the fourth
const SORA_MAP = {
  ROOT_DUMMY: ['rot', 2], BAT_RIBS: ['rot', 68], BAT_HEAD: ['rot', 141],   // (the hips by his pelvis: his root bone's rest pose isn't upright)
  BAT_UARMR: ['dir', 170, 171, 'BAT_UARMR', 'BAT_FARMR'], BAT_FARMR: ['dir', 171, 172, 'BAT_FARMR', 'B_HANDR'], B_HANDR: ['dir', 172, 178, 'BAT_FARMR', 'B_HANDR'],
  BAT_UARML: ['dir', 78, 79, 'BAT_UARML', 'BAT_FARML'], BAT_FARML: ['dir', 79, 80, 'BAT_FARML', 'B_HANDL'], B_HANDL: ['dir', 80, 86, 'BAT_FARML', 'B_HANDL'],
  BAT_THIGHR: ['dir', 39, 41, 'BAT_THIGHR', 'BAT_CALFR'], BAT_CALFR: ['dir', 41, 42, 'BAT_CALFR', 'B_TOER'], BAT_THIGHL: ['dir', 10, 12, 'BAT_THIGHL', 'BAT_CALFL'], BAT_CALFL: ['dir', 12, 13, 'BAT_CALFL', 'B_TOEL'],
};
const SORA_C = new THREE.Matrix4().makeRotationY(Math.PI / 2), SORA_CI = SORA_C.clone().invert();   // (Sora's +z forward to Gandalf's +x)
// Sora's rest pose, bone by bone (each bone: parent, scale, rotation in X Y Z, translation)
function soraBind() {
  const B = SORA.list.bones, W = [];
  for (let i = 0; i < B.length; i++) {
    const b = B[i], l = new THREE.Matrix4().makeTranslation(b[7], b[8], b[9]).multiply(new THREE.Matrix4().makeRotationZ(b[6])).multiply(new THREE.Matrix4().makeRotationY(b[5])).multiply(new THREE.Matrix4().makeRotationX(b[4])).multiply(new THREE.Matrix4().makeScale(b[1] || 1, b[2] || 1, b[3] || 1));
    W[i] = b[0] >= 0 ? W[b[0]].clone().multiply(l) : l;
  }
  return W;
}
// one exported frame: Sora's bones' world matrices (stored as rows: x, y and z axes, then the position)
const soraMat = (a, i, out) => { const o = i * 12; return out.set(a[o], a[o + 3], a[o + 6], a[o + 9], a[o + 1], a[o + 4], a[o + 7], a[o + 10], a[o + 2], a[o + 5], a[o + 8], a[o + 11], 0, 0, 0, 1); };
// fit one of Sora's moves onto a model with Gandalf's skeleton: a clip of his bones' turns (and the hips' rise and fall)
function soraClip(gl, mot, name) {
  const root = gl.scene; root.updateMatrixWorld(true);
  const byName = n => root.getObjectByName(n);
  const SB = SORA.bind || (SORA.bind = soraBind());
  // Gandalf at rest: every bone's world matrix, and for the pointed bones the way they point (to their child)
  const rest = new Map(); root.traverse(o => rest.set(o, o.matrixWorld.clone()));
  const at = n => { const o = byName(n); return o ? new V3().setFromMatrixPosition(rest.get(o)) : null; }, restDir = {};
  for (const n in SORA_MAP) { const m = SORA_MAP[n]; if (m[0] !== 'dir') continue; const a = at(m[3]), b = at(m[4]); if (a && b) restDir[n] = b.sub(a).normalize(); }
  const order = []; root.traverse(o => order.push(o));   // (parents before children)
  const hipK = (byName('ROOT_DUMMY') ? new V3().setFromMatrixPosition(rest.get(byName('ROOT_DUMMY'))).y : 11.6) / Math.max(1, new V3().setFromMatrixPosition(SB[0]).y);
  const tracks = {}, times = [], t0 = mot.t[0], M = new THREE.Matrix4(), Ms = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), pos = new V3(), scl = new V3(), d = new V3(), A = new V3(), Bv = new V3();
  const restQ = o => { const m = rest.get(o), r = new THREE.Quaternion(); m.decompose(new V3(), r, new V3()); return r; };
  // the sword and the staff hang off the skeleton's root, not the hands: they're carried along by the hands afterwards
  const held = [['B_SWORDBONE', 'B_HANDR'], ['B_BOWBONE', 'B_HANDL']].map(([a, b]) => [byName(a), byName(b)]).filter(([a, b]) => a && b).map(([a, b]) => ({ o: a, hand: b, off: rest.get(b).clone().invert().multiply(rest.get(a)) }));
  for (let f = 0; f < mot.t.length; f++) {
    times.push((mot.t[f] - t0) / mot.fps); const fm = mot.m[f], neo = new Map();
    for (const o of order) {
      const par = o.parent && neo.has(o.parent) ? neo.get(o.parent) : o.parent ? rest.get(o.parent) : new THREE.Matrix4();
      const local = new THREE.Matrix4().compose(o.position, o.quaternion, o.scale), W = par.clone().multiply(local);   // (as at rest, under its parent's new place)
      const map = SORA_MAP[o.name];
      if (map) {
        W.decompose(pos, q, scl);
        if (map[0] === 'rot') {   // turn it as Sora's bone has turned from its rest, seen from Gandalf's side
          soraMat(fm, map[1], Ms); Ms.extractRotation(Ms); const Rb = new THREE.Matrix4().extractRotation(SB[map[1]]);
          const delta = SORA_C.clone().multiply(Ms).multiply(Rb.invert()).multiply(SORA_CI);
          q.setFromRotationMatrix(delta).multiply(restQ(o));
          if (o.name === 'ROOT_DUMMY') { soraMat(fm, 0, Ms); pos.y += (Ms.elements[13] - SB[0].elements[13]) * hipK; }   // (and the hips rise and fall as his do)
        } else if (restDir[o.name]) {   // point it the way Sora's bone points
          soraMat(fm, map[1], Ms); A.setFromMatrixPosition(Ms); soraMat(fm, map[2], Ms); Bv.setFromMatrixPosition(Ms);
          d.subVectors(Bv, A).applyMatrix4(SORA_C); if (d.lengthSq() > 1e-8) { d.normalize(); q2.setFromUnitVectors(restDir[o.name], d); q.copy(q2.multiply(restQ(o))); }
        }
        W.compose(pos, q, scl);
      }
      neo.set(o, W);
      if (map) {
        const L = par.clone().invert().multiply(W), lp = new V3(), lq = new THREE.Quaternion(), ls = new V3(); L.decompose(lp, lq, ls);
        const tr = tracks[o.name] || (tracks[o.name] = { q: [], p: [] }); tr.q.push(lq.x, lq.y, lq.z, lq.w); tr.p.push(lp.x, lp.y, lp.z);
      }
    }
    for (const h of held) {   // (in the hand, wherever the hand has gone)
      const W = neo.get(h.hand).clone().multiply(h.off), par = h.o.parent && neo.has(h.o.parent) ? neo.get(h.o.parent) : rest.get(h.o.parent), L = par.clone().invert().multiply(W), lp = new V3(), lq = new THREE.Quaternion(), ls = new V3(); L.decompose(lp, lq, ls);
      const tr = tracks[h.o.name] || (tracks[h.o.name] = { q: [], p: [] }); tr.q.push(lq.x, lq.y, lq.z, lq.w); tr.p.push(lp.x, lp.y, lp.z);
    }
  }
  const kf = []; for (const n in tracks) { kf.push(new THREE.QuaternionKeyframeTrack(n + '.quaternion', times, tracks[n].q)); if (n === 'ROOT_DUMMY' || n === 'B_SWORDBONE' || n === 'B_BOWBONE') kf.push(new THREE.VectorKeyframeTrack(n + '.position', times, tracks[n].p)); }
  return new THREE.AnimationClip(name, times[times.length - 1] || .5, kf);
}
// which of Sora's moves Gandalf uses for what (entries in his KH II move set): ground combo and finisher, air combo,
// guard, dodge roll, the spells, and standing, running, jumping and being hit
const KH_SORA = { ground: [604, 608, 612, 616, 620], air: [644, 648, 652, 656, 656], guard: 164, roll: 724, thunder: 248, fire: 224, cure: 260, idle: 0, walk: 8, jump: 14, hit: 42 };
const KH_SORA_IDS = [...new Set(Object.values(KH_SORA).flat())];
// the clip for one of Sora's moves, if it's been fitted onto Gandalf (or the fallback)
const khc = (id, fb) => HERO === 'sora' ? soraOwn(id) || fb : SORA.clips[id] ? 'kh' + id : fb;
// (playing Sora: his own clip for that move, named by its number in his move set)
const soraOwn = id => { id = { 656: 652 }[id] || id; const a = LOADED.sora && LOADED.sora.animations.find(c => c.name.startsWith(id + '_')); return a && a.name; };   // (656, his air finisher, comes out of the export empty: the blow before it again)
// in the Kingdom Hearts levels Gandalf stands, runs, jumps and flinches as Sora does
function soraActs() {
  for (const K of [hob.skinG || hob.skin, hob.skinW]) {
    if (!K || !K.mixer || K.khActs) continue; const gl = LOADED[K.slot], acts = {};
    for (const k of ['idle', 'walk', 'jump', 'hit']) { const c = gl.animations.find(a => a.name === 'kh' + KH_SORA[k]); if (c) acts[k] = K.mixer.clipAction(c); }
    K.khActs = acts;
  }
}
// load Sora's rest pose and the moves asked for, fit them onto Gandalf (Grey and White), once
async function loadSora(ids) {
  if (!LOCAL_ASSETS || !LOADED.gandalf) return false;
  if (!SORA.list) { try { SORA.list = await (await fetch('models/sora/sora_list.json')).json(); } catch (e) { return false; } }
  for (const i of ids) {
    if (SORA.clips[i]) continue;
    try { const mot = await (await fetch(`models/sora/m${i}.json`)).json(); for (const s of ['gandalf', 'gandalfw']) if (LOADED[s]) { const c = soraClip(LOADED[s], mot, 'kh' + i); LOADED[s].animations.push(c); } SORA.clips[i] = true; } catch (e) { console.log('sora move ' + i + ': ' + e.message); }
  }
  return true;
}
