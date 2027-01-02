'use strict';
// =====================================================================
//  YOUR OWN MODELS AND TEXTURES (optional, and only on your own computer)
//  Put a .glb in valinor/models/ (balrog.glb, witchking.glb, ...) or a .png/.jpg in valinor/textures/
//  (grass.png, rock.png, ...) and, when the game runs through serve.cmd, it uses them instead of the built-in ones.
//  Both folders are ignored by git, so nothing in them is ever pushed to GitHub or the public site.
//  The README in each folder lists the slots.
// =====================================================================
const LOCAL_ASSETS = /^(localhost|127\.0\.0\.1|\[::1\]|valinor\.local)$/.test(location.hostname) && !/[?&]public=1/.test(location.search);   // (valinor.local: the Valinor app, see app/; ?public=1: as if none of your own files were here, for testing)
// height: how tall the model is made, in the game's units (Gandalf is about 1.75). turn: spin it round if it faces the wrong way
// (models from Battle for Middle-earth face along x, so they need -Math.PI / 2). glow: 0-1, how much it lights itself in the dark.
// sink: how much of it stays below where it stands (the Balrog climbs up out of the abyss, so its legs are down in the dark).
// fx: the colour its glow cards (fire, smoke, flares) shine in, where the picture alone is grey.
// hide: parts of the model to leave out, by name (the Balrog's sword fire fills the screen at his size; Shadowfax comes with a Gandalf on him).
// anims: which clip to use for an action, where the usual names below would pick the wrong one.
// saberBone: the bone the lightsaber goes on in the Weathertop duel (its sword hand), and saberRot to turn the blade along it.
const TROLL_ANIMS = { idle: /^idle_a/i, walk: /^(walk_a|run_a)/i, attack: /^attack_a/i, hit: /^hurt_a/i, die: /^die_/i };   // (their files also hold dismounting clips whose names would pass for attacks)
const KH_ANIMS = { idle: /_IDLE$/, walk: /_RUN$|_WALK$/, attack: /_EX05\d$|_EX1\d\d$|_ATTACK/, hit: /_DAMAGE_S_FRONT_HIGH$/, die: /_DAMAGE_BLOW_FRONT$/, blow: /_DAMAGE_BLOW_FRONT$/, land: /_DAMAGE_BLOW_FRONT_LAND$/, jump: /_IDLE$/ };   // (jump: not APPEAR, which drops them from high up on top of the game's own leap)   // (blow, land: knocked flying and down, KH II's own)
const MODEL_SLOTS = {
  eagle: { height: 5.2, turn: -Math.PI / 2, anims: { fly: /^fly_a/i, idle: /^hvra/i, attack: /^attack_b/i, hit: /^hit/i } }, tentacle: { height: 15, fitMax: true, turn: -Math.PI / 2, hide: /BOX/i, anims: { idle: /^idle_a/i, attack: /^attack_a/i, hit: /^spna/i, die: /^dwna/i } },
  watcher: { height: 5, turn: -Math.PI / 2, hide: /SUPRTNTCL/i, anims: { idle: /^idle_a|^idla/i, attack: /eat/i, hit: /^idle_b|^idlb/i, die: /^dwn|^die/i, jump: /^sp/i } }, caldera: { height: 15, fitMax: true, turn: 0, cut: true, hide: /_\d$/, anims: { idle: /^idle_a|^idla/i, die: /^die/i, jump: /^sp/i } },   // (the Watcher's head in its pool, and the crater it bursts up into)
  // (The Escape: Battle for Middle-earth's great eagle; the Watcher: its tentacle)
  gandalf: { height: 1.75, turn: -Math.PI / 2, saberBone: 'B_SWORDBONE' }, balrog: { height: 11, turn: -Math.PI / 2, glow: .35, sink: .45, fx: 0xff7a30, hide: /swordfire/i }, witchking: { height: 2.9, turn: -Math.PI / 2, saberBone: 'B_SWORD', hide: /^mace/i },
  shelob: { height: 3.2, turn: -Math.PI / 2 }, nazgul: { height: 2.3, turn: -Math.PI / 2 }, orc: { height: 1.45, turn: -Math.PI / 2, hide: /^orc[a-f](?![a-z])/i },   // (its six corpses, all on at once, and their picture never came)
  ent: { height: 12.5, turn: -Math.PI / 2, cut: true, anims: { walk: /^walk|^wlk/i, idle: /^idle_a|^idla/i, attack: /^attack_a|^atka/i, hit: /^hit|^hurt/i, die: /^die|^diea/i } },   // (the March of the Ents: Battle for Middle-earth's Treebeard)
  frodo: { height: 1.15, turn: -Math.PI / 2 }, sam: { height: 1.15, turn: -Math.PI / 2 }, merry: { height: 1.2, turn: -Math.PI / 2 }, pippin: { height: 1.2, turn: -Math.PI / 2 },
  aragorn: { height: 1.95, turn: -Math.PI / 2 }, legolas: { height: 1.9, turn: -Math.PI / 2, hide: /^(MESH01|LINE02|ARROW)/i }, gimli: { height: 1.35, turn: -Math.PI / 2 }, boromir: { height: 1.95, turn: -Math.PI / 2 },
  fellbeast: { height: 7.5, turn: -Math.PI / 2, hide: /^(FELL_BEAST|WINGS)\d/i }, horse: { height: 2.5, turn: -Math.PI / 2, hide: /gandalf/i, anims: { walk: /^run_a/i, jump: /^fly/i } },
  sauron: { height: 20, turn: -Math.PI / 2 },   // in his own units: the game builds Sauron at .28 scale (about 5.6 tall)
  spider: { height: 1.6, turn: -Math.PI / 2, src: 'shelob' },
  troll: { height: 5.8, turn: -Math.PI / 2, hide: /^BOX|FORGED_BLADE/i },   // (Balin's Chamber: Rise of the Witch-king's hill troll)
  cavetroll: { height: 5.8, turn: -Math.PI / 2, hide: /^(BOX|ROCK|SKELETON|SK_RIBS|TRUNK01\d|TROLL_MESH01)|FORGED_BLADE/i, fb: 'troll', anims: TROLL_ANIMS }, armtroll: { height: 6.4, turn: -Math.PI / 2, hide: /^(BOX|ROCK|SKELETON|MNTTROLL|TRUNK01\d|ATTACK_TROLL_ME\d|TROLL|ARMOR|BRESTPLT|OBJECT0)|FORGED_BLADE/i, fb: 'troll', anims: TROLL_ANIMS },   // (Balin's Chamber: the unarmoured cave troll; the Deeping Wall and Mordor: the armoured attack troll)
  orcarch: { height: 1.6, turn: -Math.PI / 2, hide: /ARROWFIRE|FIREAROWTIP/i, fb: 'urukx' }, orcpike: { height: 2.6, turn: -Math.PI / 2, hide: /Banner|FORGED_BLADE/i, fb: 'urukp' }, orcbrute: { height: 2.3, turn: -Math.PI / 2, hide: /^ORC[A-F]$|FORGED_BLADE/i, fb: 'overseer' }, easterling: { height: 2.05, turn: -Math.PI / 2, hide: /FORGED_BLADE/i, fb: 'uruk' }, haradrim: { height: 2.05, turn: -Math.PI / 2, hide: /FORGED_BLADE/i, fb: 'urukp' },   // (Mordor's own: orc archers, orc pikes, brutes, Easterlings, Haradrim)
  urukp: { height: 3, turn: -Math.PI / 2, hide: /FORGED_BLADE/i }, urukx: { height: 2.1, turn: -Math.PI / 2, hide: /FIREAROWTIP/i }, fanatic: { height: 2.1, turn: -Math.PI / 2 }, overseer: { height: 2.8, turn: -Math.PI / 2, hide: /^BOX/i },   // (the Uruk-hai's pikemen, crossbowmen, fanatics and their overseer)
  dragon: { height: 7, turn: -Math.PI / 2, anims: { fly: /^fly_a/i, idle: /^idle_a/i, attack: /^attack_a/i, hit: /^hurt_a/i, die: /^die_k/i } },   // (Erebor: Smaug, in the shape of Rise of the Witch-king's dragon)
  floodhorse: { height: 4, turn: -Math.PI / 2, anims: { walk: /^run/i }, glow: .5 },   // (the Ford: the water horses of Battle for Middle-earth's flood)
  // the Barrow Trial's foes, with Kingdom Hearts II here: the Heartless themselves, their own models and moves (APPEAR as they rise out of the dark)
  khshadow: { fbx: 'M_EX020', height: 1.05, turn: 0, cut: true, kh: 'SHADOW', anims: KH_ANIMS }, khsoldier: { fbx: 'M_EX010', height: 1.75, turn: 0, cut: true, kh: 'SOLDIER', anims: KH_ANIMS },
  khlargebody: { fbx: 'M_EX050', height: 2.9, turn: 0, cut: true, kh: 'LARGE BODY', anims: KH_ANIMS }, khrednoc: { fbx: 'M_EX130', height: 1.3, turn: 0, cut: true, kh: 'RED NOCTURNE', anims: KH_ANIMS },
  khbluerhap: { fbx: 'M_EX110', height: 1.3, turn: 0, cut: true, kh: 'BLUE RHAPSODY', anims: KH_ANIMS },
  // (and the Colosseum cups' KH2 foes)
  khfatbandit: { fbx: 'M_EX060', height: 2.9, turn: 0, cut: true, kh: 'FAT BANDIT', anims: KH_ANIMS }, khgreenreq: { fbx: 'M_EX120', height: 1.3, turn: 0, cut: true, kh: 'GREEN REQUIEM', anims: KH_ANIMS },
  khdarkball: { fbx: 'M_EX510', height: 1.7, turn: 0, cut: true, kh: 'DARKBALL', anims: KH_ANIMS }, khwight: { fbx: 'M_EX200', height: 2.2, turn: 0, cut: true, kh: 'WIGHT KNIGHT', anims: KH_ANIMS },
  khairpirate: { fbx: 'M_EX780', height: 2, turn: 0, cut: true, kh: 'AIR PIRATE', anims: KH_ANIMS }, khwyvern: { fbx: 'M_EX320_NPC', height: 3.2, turn: 0, cut: true, kh: 'WYVERN', anims: KH_ANIMS },
  khbehemoth: { fbx: 'M_EX310_NPC', height: 7, turn: 0, cut: true, kh: 'BEHEMOTH', anims: KH_ANIMS }, khcerberus: { fbx: 'B_HE020', height: 6, turn: 0, cut: true, kh: 'CERBERUS', anims: { ...KH_ANIMS, walk: /_EX053$/, hit: /_EX057$/, blow: /_EX059$/, land: /_EX041$/, die: /_EX041$/ } },   // (Cerberus has no walk or flinch of the usual names: its prowl, flinch and collapse)
  khhades: { fbx: 'B_HE030', height: 2.8, turn: 0, cut: true, kh: 'HADES', anims: KH_ANIMS }, khhercules: { fbx: 'N_HE010_BTL', height: 2.2, turn: 0, cut: true, kh: 'HERCULES', anims: KH_ANIMS },
  khcloud: { fbx: 'N_HB550_BTL', height: 1.8, turn: 0, cut: true, kh: 'CLOUD', anims: KH_ANIMS }, khleon: { fbx: 'N_HB530_BTL', height: 1.85, turn: 0, cut: true, kh: 'LEON', anims: KH_ANIMS },
  khyuffie: { fbx: 'N_HB580_BTL', height: 1.6, turn: 0, cut: true, kh: 'YUFFIE', anims: KH_ANIMS },
  // Sora, when you play him (P_EX100: his own model and every move of his; his moves are numbered as KH_SORA has them), and his Kingdom Key
  sora: { fbx: 'P_EX100', height: 1.5, turn: 0, cut: true, anims: { idle: /^000_IDLE_0$/, walk: /^008_RUN_0$/, jump: /^014_JUMP_2$/, fly: /^018_FALL_2$/, hit: /^042_DAMAGE_S_FRONT_HIGH_2$/, die: /^066_DAMAGE_BLOW_FRONT_2$/, attack: /^604_EX000_0$/ } },
  keyblade: { fbx: 'W_EX010_10', height: 1, turn: 0, cut: true },
  ...Object.fromEntries([['khluna', 'M_EX570', 2.2, 'LUNA BANDIT'], ['khhookbat', 'M_EX520', 1.5, 'HOOK BAT'], ['khbook', 'M_EX530', 2.2, 'BOOKMASTER'], ['khbomb', 'M_EX660', 1.2, 'MINUTE BOMB'], ['khplant', 'M_EX750', 2.4, 'CREEPER PLANT'],
    ['khlance', 'M_EX760', 2.4, 'LANCE SOLDIER'], ['khvendor', 'M_EX590', 1.8, 'BULKY VENDOR'], ['khdusk', 'M_EX880', 1.9, 'DUSK'], ['khsamurai', 'M_EX890', 2.2, 'SAMURAI'], ['khsniper', 'M_EX920', 2.2, 'SNIPER'],
    ['khdancer', 'M_EX930', 2, 'DANCER'], ['khberserker', 'M_EX940', 2.7, 'BERSERKER'], ['khgambler', 'M_EX950', 2, 'GAMBLER'], ['khsorcerer', 'M_EX960', 2.6, 'SORCERER']].map(([s, fbx, height, kh]) => [s, { fbx, height, turn: 0, cut: true, kh, anims: KH_ANIMS }])),
  // (and the Overlord cup's foes: Overlord's own models and moves, brightened like its scenery)
  ...Object.fromEntries(Object.entries(OV_FOES).map(([n, f]) => [f.slot, { ov: f.file, scale: 1.05 * FOE_GROW * (f.sc || 1), turn: 0, cut: true, tone: true, kh: n.toUpperCase(), anims: f.anims }])),
  blackrider: { height: 3.1, turn: -Math.PI / 2, hide: /CINEMA|_NEW/i, anims: { walk: /^run_a/i } },   // (its cinematic duplicates hidden: it has one horse and one rider)   // (the race to the Ford: Rise of the Witch-king's Black Rider, on his horse)   // Mirkwood's spiders: Shelob again (src: whose model it is), smaller
};
for (const f of Object.values(KH2_FOES)) { const c = MODEL_SLOTS[f.slot]; if (c && c.fbx) c.height *= FOE_GROW; }   // (KH II's foes a tenth bigger too)
const BFME_GROW = 1.1; for (const c of Object.values(MODEL_SLOTS)) if (!c.fbx && !c.ov && c.height) c.height *= BFME_GROW;   // (every Battle for Middle-earth character a tenth bigger)
// which animation plays for each action: the first clip whose name matches (case doesn't matter)
const ANIM_NAMES = { idle: /idle|stand|breath|ready/i, fly: /fly|glid|hover/i, walk: /walk|wala|run|move|gallop/i, attack: /attack|atk|smash|swing|slash|strike|hit_?a/i, hit: /hurt|damage|stun|flinch|react/i, die: /die|death|dead|dtha/i, jump: /jump|fall|air/i };
const TEXTURE_SLOTS = ['meadow', 'grass', 'rock', 'path', 'turf', 'moss', 'marble', 'floor', 'dark', 'lavaRock', 'wood', 'roof', 'plains', 'metal', 'mosaic', 'rrRock', 'rrWood', 'rrFern', 'rrGrass', 'rrWeb', 'rrBarrel', 'rrCrate', 'rrPlate', 'arMoss', 'arRoots', 'arTwig', 'arGrass', 'arBark', 'arLeaves', 'arBranch', 'arVines', 'arFern', 'arRope', 'lush', 'cobble'];
const LOADED = {}, SKINS = [];
// game models keep their flames, glows and eyes as flat cards: drawn as plain added light, never lit or shadowed
const FX_MAT = /fire|flame|cloud|flar|glow|light|eyes?\b|spark|smoke/i, SKIN_MATS = new Map();
const isFx = o => FX_MAT.test(o.name + ' ' + o.material.name);
function skinMat(m, cfg, fx) {
  const key = m.uuid + (cfg.glow || 0) + (cfg.fx || 0); if (SKIN_MATS.has(key)) return SKIN_MATS.get(key);
  if (m.map) m.map.encoding = THREE.sRGBEncoding;
  let out = m;
  if (fx) out = new THREE.MeshBasicMaterial({ map: m.map, color: cfg.fx ?? 0xffffff, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, skinning: true });
  else {
    // Battle for Middle-earth keeps its team-colour mask in the alpha, so a body is solid whatever the alpha says
    out = m.clone(); out.transparent = false; out.alphaTest = cfg.cut ? .5 : 0; out.depthWrite = true;   // (cut: its alpha really is see-through, as the Watcher's crater rim)
    if (cfg.glow && m.map) { out.emissive = new THREE.Color(0xffffff).multiplyScalar(cfg.glow); out.emissiveMap = m.map; }   // glow: it lights itself, by its own picture
  }
  SKIN_MATS.set(key, out); return out;
}
// a built-in character can be swapped for a loaded model: its own meshes and sprites are hidden (hideRoot can be one group or a list;
// anything in keep stays) and the model takes their place
function addSkin(M, slot, attachTo, hideRoot, keep = [], top) { M.skin = { slot, attachTo, hideRoot, keep, top: top || M.root || hideRoot, obj: null, mixer: null, acts: {}, cur: '' }; SKINS.push(M.skin); if (LOADED[slot]) attachSkin(M.skin); }
function attachSkin(K) {
  const gl = LOADED[K.slot], cfg = MODEL_SLOTS[K.slot]; if (!gl || K.obj) return;
  const kept = new Set(); for (const k of K.keep) if (k) k.traverse(o => kept.add(o));
  K.hid = []; for (const r of [].concat(K.hideRoot)) r.traverse(o => { if ((o.isMesh || o.isSprite) && !kept.has(o) && o.visible) { o.visible = false; K.hid.push(o); } });   // (hid: put back if the model comes off again)
  const obj = THREE.SkeletonUtils ? THREE.SkeletonUtils.clone(gl.scene) : gl.scene.clone(true);
  // measured by its body alone: a big glow card round a staff mustn't shrink the wizard
  const box = new THREE.Box3(); obj.updateMatrixWorld(true); obj.traverse(o => { if (o.isMesh && !isFx(o) && !(cfg.hide && cfg.hide.test(o.name))) box.union(new THREE.Box3().setFromObject(o)); });
  if (box.isEmpty()) box.setFromObject(obj);
  const size = box.getSize(new V3()), sc = cfg.scale || cfg.height / Math.max(.01, cfg.fitMax ? Math.max(size.x, size.y, size.z) : size.y);   // (scale: a game's own units, kept, as Overlord's: each beside the others as big as the game made it)
  const pivot = new THREE.Group(); pivot.add(obj); obj.scale.setScalar(sc);
  const c = box.getCenter(new V3()); if (cfg.fitMax || cfg.scale) obj.position.set(0, 0, 0); else obj.position.set(-c.x * sc, -box.min.y * sc, -c.z * sc); pivot.rotation.y = cfg.turn || 0; pivot.position.y = -(cfg.sink || 0) * (cfg.height || 0);
  obj.traverse(o => {
    if (!o.isMesh) return; if (cfg.hide && cfg.hide.test(o.name)) { o.visible = false; return; }
    o.frustumCulled = false; o.userData.cast = true;   // its size is in the model's own units, so don't judge it by that
    o.material = skinMat(o.material, cfg, isFx(o));
  });
  K.attachTo.add(pivot); K.obj = pivot; shadowFlags(pivot); K.pin = !!cfg.fbx && K.slot !== 'sora';   // (KH II's foes: see skinPin)
  if (gl.animations.length) {
    K.mixer = new THREE.AnimationMixer(obj);
    const names = { ...ANIM_NAMES, ...cfg.anims };
    for (const k in names) { const clip = gl.animations.find(a => names[k].test(a.name)); if (clip) K.acts[k] = K.mixer.clipAction(clip); }
    if (!K.acts.idle) K.acts.idle = K.mixer.clipAction(gl.animations[0]);
    for (const k of ['die', 'blow', 'land']) if (K.acts[k]) { K.acts[k].loop = THREE.LoopOnce; K.acts[k].clampWhenFinished = true; }
    skinPlay({ skin: K }, 'idle');
  }
}
// a model frozen in its first pose of standing, as plain geometry: for crowds of thousands, drawn instanced (skinning each would cost far too much)
const BAKED = {}, MODEL_WAIT = []; let MODELS_DONE = false;
const whenModels = fn => MODELS_DONE ? fn() : MODEL_WAIT.push(fn);
function bakeModel(slot, height) {
  if (BAKED[slot] !== undefined) return BAKED[slot]; const gl = LOADED[slot]; if (!gl || !THREE.SkeletonUtils) return null; const cfg = MODEL_SLOTS[slot] || {};
  const obj = THREE.SkeletonUtils.clone(gl.scene), clip = gl.animations.find(a => /^idle/i.test(a.name)) || gl.animations[0];
  if (clip) { const mx = new THREE.AnimationMixer(obj); mx.clipAction(clip).play(); mx.update(.01); }
  obj.updateMatrixWorld(true); const parts = [], box = new THREE.Box3(), v = new V3();
  obj.traverse(o => {
    if (!o.isMesh || (cfg.hide && cfg.hide.test(o.name)) || isFx(o)) return;
    const src = o.geometry, pos = src.attributes.position, out = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); if (o.isSkinnedMesh) o.boneTransform(i, v); v.applyMatrix4(o.matrixWorld); out[i * 3] = v.x; out[i * 3 + 1] = v.y; out[i * 3 + 2] = v.z; box.expandByPoint(v); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(out, 3)); if (src.attributes.uv) g.setAttribute('uv', src.attributes.uv); if (src.index) g.setIndex(src.index); g.computeVertexNormals();
    const m = o.material; if (m.map) m.map.encoding = THREE.sRGBEncoding; parts.push({ g, mat: ps1(new THREE.MeshLambertMaterial({ map: m.map || null, color: m.map ? 0xffffff : m.color ? m.color.getHex() : 0x808080 })) });
  });
  if (!parts.length || box.isEmpty()) return BAKED[slot] = null;
  const c = box.getCenter(new V3()), sc = height / Math.max(.01, box.max.y - box.min.y), M = new THREE.Matrix4().makeRotationY(cfg.turn || 0).multiply(new THREE.Matrix4().makeScale(sc, sc, sc)).multiply(new THREE.Matrix4().makeTranslation(-c.x, -box.min.y, -c.z));
  for (const p of parts) p.g.applyMatrix4(M);
  return BAKED[slot] = parts;
}
// a crowd of one baked model: list of [x, y, z, rotY, scale] in the world; null if the model isn't here
function bakedCrowd(slot, height, list) {
  const parts = bakeModel(slot, height); if (!parts || !list.length) return null; const Q = new THREE.Quaternion(), S3 = new V3(), P3 = new V3(), out = [];
  for (const { g, mat } of parts) { const im = new THREE.InstancedMesh(g, mat, list.length); list.forEach((d, i) => { Q.setFromAxisAngle(UPV, d[3] || 0); _m4.compose(P3.set(d[0], d[1], d[2]), Q, S3.setScalar(d[4] || 1)); im.setMatrixAt(i, _m4); }); im.frustumCulled = false; im.userData.noCast = true; scene.add(im); out.push(im); }
  return out;
}
// Saruman's army as Battle for Middle-earth's own pikemen (urukp.glb) when it's here: every one becomes a real pikeman
function armyModels(bodies, imB, imH, imP, near) {
  whenModels(() => {
    const idx = bodies.map((b, i) => [near(b), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]);   // (every one of them: drawn as copies of one baked pikeman, they're cheap)
    if (!bakedCrowd('urukp', 2.6, idx.map(i => { const b = bodies[i]; return [b[0], b[1] - .75, b[2], b[6], rand(.92, 1.08)]; }))) return;
    const zero = new THREE.Matrix4().makeScale(0, 0, 0); for (const i of idx) { imB.setMatrixAt(i, zero); imH.setMatrixAt(i, zero); if (i % 2 === 0 && imP && i / 2 < imP.count) imP.setMatrixAt(i / 2, zero); }
    imB.instanceMatrix.needsUpdate = imH.instanceMatrix.needsUpdate = true; if (imP) imP.instanceMatrix.needsUpdate = true;
  });
}function skinPlay(M, key) {
  const K = M && M.skin; if (!K || !K.mixer || K.cur === key || (K.holdT > T && key !== 'die')) return;   // a one-off clip (skinClip) plays to the end
  const A_ = khOn() && K.khActs && K.khActs[key] ? K.khActs : K.acts;   // (Sora's own, in the Kingdom Hearts levels)
  const next = A_[key] || (key === 'blow' || key === 'land' ? A_.hit || K.acts.idle : key === 'jump' || key === 'hit' ? K.acts.idle : key === 'attack' ? K.acts.walk || K.acts.idle : K.acts.idle);
  const prev = K.curAct || K.acts[K.cur] || null; if (next === prev) { K.cur = key; return; }
  next.reset().fadeIn(.18).play(); if (prev) prev.fadeOut(.18); K.cur = key; K.curAct = next;
}
// a Kingdom Hearts II model's moves carry it about the floor themselves (a lunge, a swoop, a leap), but the game moves its foes: so its hips are kept over where
// the game has it, every frame, and kept from rising or sinking too far (a knockdown still lies down; a drop from the sky doesn't happen)
function skinPin(K) {
  const P_ = K.obj; if (!K.hips) { let best = null, bn = -1; K.obj.traverse(o => { if (!o.isBone) return; let n = 0; o.traverse(c => { if (c.isBone) n++; }); if (n > bn || (n === bn && o.parent && o.parent.isBone)) { bn = n; best = o; } }); K.hips = best; if (!best) { K.pin = false; return; } P_.updateMatrixWorld(true); K.hipY = K.attachTo.worldToLocal(new V3().setFromMatrixPosition(best.matrixWorld)).y - P_.position.y; K.hipP = new V3(); }
  P_.updateMatrixWorld(true); const v = K.attachTo.worldToLocal(K.hipP.setFromMatrixPosition(K.hips.matrixWorld)), H = (MODEL_SLOTS[K.slot].height || 2);
  P_.position.x -= v.x; P_.position.z -= v.z;
  const dy = v.y - P_.position.y - K.hipY, down = Math.min(0, dy + K.hipY * .8); P_.position.y = -down;   // (only kept from sinking: a beast rearing up must rise, not be pushed down through the floor)
}
function updateSkins(dt) {
  for (let i = SKINS.length - 1; i >= 0; i--) { const K = SKINS[i]; if (!K.top.parent) { if (K.slot === 'orc' || K.temp) SKINS.splice(i, 1); continue; } if (K.mixer) { K.mixer.update(dt); if (K.pin) skinPin(K); } }
}
// a texture slot: draw the picture into the built-in texture's canvas, so everything already using it updates
function replaceTex(key, img) {
  const t = TX[key]; if (!t || !t.image || !t.image.getContext) return;
  const c = t.image; c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0);
  if (TONE_TEX[key]) toneCanvas(c, ...TONE_TEX[key]);
  // a real picture is drawn smooth (and mipmapped), not as blocky pixels; the same goes for every copy of the texture
  const smooth = m => { m.magFilter = THREE.LinearFilter; m.minFilter = THREE.LinearMipmapLinearFilter; m.generateMipmaps = true; m.anisotropy = Math.min(8, MAX_ANI); m.needsUpdate = true; };
  for (const sc of [scene, mapScene]) sc.traverse(o => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) if (m.map && m.map.image === c) { smooth(m.map); if (TEX_COMP[key] && m.color && m.vertexColors) m.color.setRGB(...TEX_COMP[key]); } });
  smooth(t);
}
// a real picture in place of a built texture that the level tints by its corners (Hobbiton's golden-green): the material undoes the average tint,
// so the picture keeps its own colour and only the light and dark of the hollows and tops stays
const TEX_COMP = { lush: [1.5, 1.22, 2.5] };
// Overlord's pictures are a 2007 game's: dull and dark beside Valinor's bright storybook colours. Each is redrawn brighter and more saturated
// as it loads (saturation, then a lift of the darks), so the ground, houses and trees share Valinor's look
const TONE_TEX = { lush: [1.45, .78], cobble: [1.35, .78] }, OV_TONE = [1.5, .74], TONED = new WeakSet();
function toneCanvas(c, sat, gam) {
  const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height), p = d.data, lut = new Uint8ClampedArray(256);
  for (let i = 0; i < 256; i++) lut[i] = 255 * Math.pow(i / 255, gam);
  for (let i = 0; i < p.length; i += 4) { const l = .3 * p[i] + .59 * p[i + 1] + .11 * p[i + 2]; for (let k = 0; k < 3; k++) p[i + k] = lut[Math.max(0, Math.min(255, Math.round(l + (p[i + k] - l) * sat)))]; }
  x.putImageData(d, 0, 0); return c;
}
function toneTex(tex, sat = OV_TONE[0], gam = OV_TONE[1]) {
  if (!tex || TONED.has(tex) || !tex.image || !tex.image.width) return; TONED.add(tex);
  try { const c = document.createElement('canvas'); c.width = tex.image.width; c.height = tex.image.height; c.getContext('2d').drawImage(tex.image, 0, 0); tex.image = toneCanvas(c, sat, gam); tex.needsUpdate = true; } catch (e) { }
}
const loadScript = src => new Promise((ok, no) => { const e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = no; document.head.appendChild(e); });
// one of UT2004's pictures, no bigger than 512 across (there are hundreds, for every level, in memory at once); naturalWidth and naturalHeight stay its own, for laying it on
const loadUTImage = src => loadImage(src).then(i => { const k = 512 / Math.max(i.naturalWidth, i.naturalHeight); if (k >= 1) return i; const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(i.naturalWidth * k)); c.height = Math.max(1, Math.round(i.naturalHeight * k)); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); c.naturalWidth = i.naturalWidth; c.naturalHeight = i.naturalHeight; i.src = ''; return c; });
// your own models' files fetched early, while the levels are still being read and built, so start-up waits less: their bytes, by address
// (preloadLocal starts them from 99-boot; loadLocalAssets takes them with glbLoad). A missing file is fine, as it is when loaded the usual way
const GLB_EARLY = {};
function fetchEarly(url, stage) {
  return GLB_EARLY[url] = fetch(url).then(async r => {
    if (!r.ok) throw { missing: url };   // (not an Error: nothing to warn about)
    const total = +r.headers.get('content-length') || 0, rd = r.body.getReader(), parts = []; let n = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; if (stage && total) LOAD.set(stage, n / total * .9); }   // (the loading screen follows the board's bytes)
    const b = new Uint8Array(n); let o = 0; for (const p of parts) { b.set(p, o); o += p.length; } return b.buffer;
  });
}
function preloadLocal() {
  if (!LOCAL_ASSETS || new URLSearchParams(location.search).get('models')) return;
  (async () => { for (const ext of ['png', 'jpg']) if ((await fetch(`models/worldmap.${ext}`, { method: 'HEAD' }).catch(() => ({ ok: false }))).ok) return; fetchEarly('models/livingmap.glb', 'board').catch(() => {}); })();   // (not the board if your own painted map replaces it)
  for (const s of Object.keys(MODEL_SLOTS)) { const m = MODEL_SLOTS[s]; if (!m.src && !m.fbx && !m.ov) fetchEarly(`models/${s}.glb`).catch(() => {}); }
}
// a glTF from its early bytes if they were fetched, otherwise loaded the usual way
async function glbLoad(loader, url, onProgress) {
  const early = GLB_EARLY[url]; if (!early) return loader.loadAsync(url, onProgress);
  const buf = await early; delete GLB_EARLY[url]; return new Promise((ok, no) => loader.parse(buf, url.replace(/[^/]*$/, ''), ok, no));
}
const loadImage = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function loadLocalAssets() {
  if (!LOCAL_ASSETS) return;   // the public site never asks for them
  LOAD.set('assets', .05);   // (the loading screen: see src/loader.js)
  if (HERO === 'sora') khNeed(['sora', 'keyblade']);   // (playing Sora: his model and Keyblade first)
  if (!WORLDPIC) for (const ext of ['jpg', 'png']) { try { BEL_IMG = await loadImage(`models/beleriand.${ext}`); buildBeleriand(); got.push(`models/beleriand.${ext} (Beleriand)`); break; } catch (e) { } }   // (your own picture of Beleriand)
  const got = [], only = new URLSearchParams(location.search).get('models');
  // your own painted map of the whole west of Middle-earth, if it's there, instead of the board (see useWorldPic)
  let worldImg = null; if (!only || only.split(',').includes('worldmap')) for (const ext of ['png', 'jpg']) { try { worldImg = await loadImage(`models/worldmap.${ext}`); break; } catch (e) { } }
  if (worldImg) { let info = null; try { info = await (await fetch('models/worldmap.json')).json(); } catch (e) { } useWorldPic(worldImg, info); got.push('models/worldmap (your own map)'); }
  // the War of the Ring board goes first: while it loads the little diorama stays hidden, so the map doesn't change under you
  const boardOn = !worldImg && (!only || only.split(',').includes('livingmap')) && (await fetch('models/livingmap.glb', { method: 'HEAD' }).catch(() => ({ ok: false }))).ok;
  if (boardOn) { hideDiorama(true, true); MAP_LOADING = true; } else LOAD.skip('board');
  for (const key of TEXTURE_SLOTS) for (const ext of ['png', 'jpg', 'jpeg', 'webp']) { try { replaceTex(key, await loadImage(`textures/${key}.${ext}`)); got.push(`textures/${key}.${ext}`); break; } catch (e) { } }
  // Jedi Outcast's lightsaber sounds and blade pictures, for the duel (only if sabers/ has them: saberon.mp3 is the sign)
  if ((await fetch('sabers/saberon.mp3', { method: 'HEAD' }).catch(() => ({ ok: false }))).ok) {
    const names = new Set([...Object.values(SAMPLE_FOR).flat(), 'saberhum1']);
    await Promise.all([...names].map(async n => { for (const ext of ['mp3', 'wav']) { const r = await fetch(`sabers/${n}.${ext}`).catch(() => null); if (r && r.ok) { SAMPLE_RAW[n] = await r.arrayBuffer(); decodeSample(n); return; } } }));
    for (const n of ['red_glow2', 'red_line', 'blue_glow2', 'blue_line', 'blurglow', 'lightning3', 'lightningflash']) try { const t = new THREE.Texture(await loadImage(`sabers/${n}.jpg`)); t.encoding = THREE.sRGBEncoding; t.needsUpdate = true; SABER_TEX[n] = t; } catch (e) { }
    got.push(`sabers/ (${Object.keys(SAMPLE_RAW).length + Object.keys(SAMPLES).length} sounds, ${Object.keys(SABER_TEX).filter(k => /_|blur/.test(k)).length} blade pictures)`);
  }
  // Battle for Middle-earth's fire pictures, for the Balrog (only if fx/ has them: see its README)
  for (const n of FX_NAMES) try { const t = new THREE.Texture(await loadImage(`fx/${n}.png`)); t.encoding = THREE.sRGBEncoding; t.needsUpdate = true; FX_TEX[n] = t; } catch (e) { }
  if (FX_TEX.isengard_banner_enabled) isenBanners(FX_TEX.isengard_banner_enabled.image);   // (Battle for Middle-earth's own White Hand)
  if (Object.keys(FX_TEX).length) { fireReady(); got.push(`fx/ (${Object.keys(FX_TEX).length} fire pictures)`); }
  let loader;
  LOAD.set('assets', .7);
  try { loader = await gltfLoader(); LOAD.end('assets'); }
  catch (e) { console.warn('Valinor: could not load the glTF loader, so your own models are off.'); if (boardOn) { hideDiorama(false); MAP_LOADING = false; } LOAD.endAll(); return; }
  const boardP = boardOn ? Promise.all([glbLoad(loader, 'models/livingmap.glb', e => { if (e.total) LOAD.set('board', e.loaded / e.total * .97); }), fetch('models/livingmap.json').then(r => r.json())])   /* (the board is the biggest wait: the loading screen follows its bytes) */
    .then(([gl, info]) => { useBoard(gl, info.regions); got.push('models/livingmap.glb (the War of the Ring board)'); })
    .catch(e => { hideDiorama(false); console.warn('Valinor: the War of the Ring board would not load:', e.message); })
    .finally(() => { MAP_LOADING = false; signShown = null; LOAD.end('board'); }) : null;
  // all at once; a missing file is fine (the built-in one stays), a file that's there but won't load is worth saying
  // ?models=balrog,gandalf loads just those, for testing
  const slots = Object.keys(MODEL_SLOTS).filter(s => !MODEL_SLOTS[s].src && (!only || only.split(',').includes(s))), nAll = slots.filter(s => !(MODEL_SLOTS[s].fbx || MODEL_SLOTS[s].ov)).length || 1; let nIn = 0;   // (nAll, nIn: for the loading screen)
  await Promise.all(slots.map(async slot => {
    if (MODEL_SLOTS[slot].fbx || MODEL_SLOTS[slot].ov) return;   // (Kingdom Hearts II's and Overlord's, big: loaded only when a level wants them, see khNeed)
    try { LOADED[slot] = await glbLoad(loader, `models/${slot}.glb`); got.push(`models/${slot}.glb (${LOADED[slot].animations.map(a => a.name).join(', ') || 'no animations'})`); }
    catch (e) { if (e instanceof Error) console.warn(`Valinor: models/${slot}.glb is there but would not load:`, e.message); }
    LOAD.set('models', ++nIn / nAll * .97);
  }));
  for (const s in MODEL_SLOTS) if (MODEL_SLOTS[s].src && LOADED[MODEL_SLOTS[s].src]) LOADED[s] = LOADED[MODEL_SLOTS[s].src];   // the same model in another part
  for (const s in MODEL_SLOTS) if (!LOADED[s] && MODEL_SLOTS[s].fb && LOADED[MODEL_SLOTS[s].fb]) LOADED[s] = LOADED[MODEL_SLOTS[s].fb];   // (not converted yet: the nearest one you have)
  for (const K of SKINS) attachSkin(K);
  MODELS_DONE = true; for (const fn of MODEL_WAIT.splice(0)) fn(); if (LV) sceneryFor(CX, CZ);   // (the crowds made from the models just now: theirs only, too)   // (crowds built before the models were in)
  if (LOADED.gandalf) mapGandalf();   // your own Gandalf walks the map too
  LOAD.end('models');
  await boardP;
  if (got.length) console.log('Valinor is using your own files:\n  ' + got.join('\n  '));
}

// =====================================================================
//  SCENERY MODELS (only on your own computer): Battle for Middle-earth's own trees, hobbit holes, Rivendell's halls and
//  Mirkwood's webs, from models/props/ (Prep-Props.ps1 then Convert-Props.ps1 make them, and index.json lists them).
//  The levels ask for them by name, and build their own shapes for any that aren't there.
// =====================================================================
const PROPS = {}, PROP_MATS = new Map();
// leaves, grass and webs are cut out at the edges of their pictures; everything else is solid (BFME keeps a building's
// team-colour mask in its alpha, which mustn't punch holes in the walls). Waterfalls are see-through.
const PROP_CUT = /tree|bush|grass|flower|fern|hedge|shrub|web|wood0|lothlorien|pipeweed|fence|mirk/i, PROP_FLOW = /falls/i;
// some come out too dark under Valinor's light (BFME lights its own scenery brightly): lit a little by their own picture too
const PROP_LIFT = [[/^riv/, .4, 0xfff2dc], [/^pt(elvn|lothl)/, .3, 0xfff0d0], [/slvrtree/, .45, 0xf4f6ff], [/^rb/, .35, 0xfff0d8], [/^predoras/, .25, 0xf0ece4], [/^nbhd|^eb_/, .35, 0xf0f2f6], [/^ov_(dwarfboulder|rock_)/, .35, 0xf2efe8], [/^sk_(rock|cliff|ridge)/, .42, 0xfff0e0]];   // (Edoras's timber and rocks are dark in their own light too)
// which way each model faces, where it isn't the way the levels expect (doors towards +s)
const PROP_TURN = {};
// parts of a model left out: Overlord's well hangs its rope down a shaft deep below the ground, and would stand on the bucket
const PROP_HIDE = { ov_waterwell: /rope/i, ov_halfling_house01_mesh: /_grass$|floor_tiles/i, ov_halfling_house02: /_grass$|floor_tiles/i, ov_halfling_house03: /_grass$|floor_tiles/i, ov_windmillchapel: /_grass$/i };   // (and the hobbit holes' turf caps, made to melt into Overlord's own hills: here they'd float as great green slabs)
let GLTF = null;
function gltfLoader() {
  return GLTF || (GLTF = (async () => { await loadScript('lib/GLTFLoader.js'); await loadScript('lib/SkeletonUtils.js'); return new THREE.GLTFLoader(); })());
}
// Kingdom Hearts II's Heartless, as OpenKH writes them (bfme\tools\Export-Heartless.ps1): an .fbx with its pictures beside it and every move
// in it. Their run and attack moves carry the Heartless across the floor themselves; Valinor moves its foes, so that drift is taken out
let FBXL = null;
// the Kingdom Hearts models a level's foes wear, fetched as it starts (they're large); each foe already made puts its model on as it arrives
const KH_WANT = {}, KH_DONE = {}; let SIMMING = false; const DBGF = new URLSearchParams(location.search).get('dbgfoe') ? {} : null;
// a Colosseum round waits for its foes' models (fetched between rounds, not in the middle of a fight, where reading one would make the game stutter); the
// rounds before's are let go, as there are dozens of them and each is big
function khRoundReady(p, w) {
  if (!LV || LV.cup === undefined || !LOCAL_ASSETS || (SIMMING && !DBGF)) return true;   // (a test run can't wait: its foes fight in their built bodies)
  const sl = [...new Set(w.map(k => UK_KINDS[k] && UK_KINDS[k].slot).filter(Boolean))];
  if (p.loadFor !== p.wave) { p.loadFor = p.wave; p.loadT = 0; const cup = new Set(Object.values(CUP_FOES).map(f => f.slot));
    for (const s of Object.keys(LOADED)) if (!DBGF && cup.has(s) && !sl.includes(s) && !URUKS.some(u => u.m.skin && u.m.skin.slot === s)) { delete LOADED[s]; delete KH_WANT[s]; delete KH_DONE[s]; }
    khNeed(sl); }
  p.loadT += 1 / 60; return sl.every(s => !KH_WANT[s] || KH_DONE[s]) || p.loadT > 25;
}
function khNeed(slots) {
  if (!LOCAL_ASSETS) return;
  for (const s of new Set(slots)) { const cfg = MODEL_SLOTS[s]; if (!cfg || !(cfg.fbx || cfg.ov) || LOADED[s] || KH_WANT[s]) continue;
    if (cfg.ov) { KH_WANT[s] = ovModel(cfg.ov).then(gl => { KH_DONE[s] = true; if (!gl) return; LOADED[s] = gl; for (const K of SKINS) if (K.slot === s && !K.obj) attachSkin(K); }); continue; }
    KH_WANT[s] = khModel(cfg.fbx).then(gl => { KH_DONE[s] = true; if (!gl) return; LOADED[s] = gl; console.log(`Valinor: models/kh/${cfg.fbx}.fbx (${gl.animations.length} moves)`); for (const K of SKINS) if (K.slot === s && !K.obj) attachSkin(K); }); }
}
// an Overlord character (models/ov/<file>.glb): its pictures brightened to Valinor's colours, and the root's own drift taken out of its moves
async function ovModel(file) {
  try {
    const gl = await (await gltfLoader()).loadAsync(`models/ov/${file}.glb`);
    gl.scene.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m.map) toneTex(m.map); });
    const roots = new Set(); gl.scene.traverse(o => { if (o.isBone && !(o.parent && o.parent.isBone)) roots.add(o.name); });
    for (const a of gl.animations) { a.name = a.name.replace(/ \[[^\]]*\]$/, ''); for (const tr of a.tracks) { const m = tr.name.match(/^(.*)\.position$/); if (m && roots.has(m[1])) { const v = tr.values; for (let i = 3; i < v.length; i += 3) { v[i] = v[0]; v[i + 2] = v[2]; } } } }
    console.log(`Valinor: models/ov/${file}.glb (${gl.animations.length} moves)`); return gl;
  } catch (e) { if (e instanceof Error) console.warn(`Valinor: models/ov/${file}.glb would not load:`, e.message); return null; }
}
const KH_BASE_SLOT = { z: 'khshadow', k: 'khsoldier', g: 'khlargebody', f: 'khrednoc', i: 'khbluerhap' };
const khSlotsOf = L => ((L.layout && L.layout.plazas) || []).flatMap(p => (p.waves || []).slice(0, L.cup !== undefined ? 1 : 99).flat()).map(k => UK_KINDS[k] && UK_KINDS[k].slot || KH_BASE_SLOT[k]).filter(Boolean);async function khModel(code) {
  try {
    if (!FBXL) FBXL = (async () => { await loadScript('lib/fflate.js'); await loadScript('lib/FBXLoader.js'); return new THREE.FBXLoader(); })();
    const g = await (await FBXL).loadAsync(`models/kh/${code}.fbx`); let root = null; g.traverse(o => { if (!root && o.isBone) root = o; });
    // (some moves come out of the export broken: a bone with no real turn, or flung miles away. Played, they tear the model apart for a moment, so they're left out)
    { const box = new THREE.Box3().setFromObject(g), lim = Math.max(50, box.getSize(new V3()).length() * 4), n0 = g.animations.length;
      g.animations = g.animations.filter(c => c.tracks.every(tr => { const v = tr.values; if (tr.name.endsWith('.quaternion')) { for (let i = 0; i < v.length; i += 4) { const l = Math.hypot(v[i], v[i + 1], v[i + 2], v[i + 3]); if (!(l > .5 && l < 1.5)) return false; } return true; } if (tr.name.endsWith('.scale')) { for (let i = 0; i < v.length; i++) if (!(v[i] >= 0 && v[i] < 4)) return false; return true; } for (let i = 0; i < v.length; i++) if (!Number.isFinite(v[i]) || Math.abs(v[i]) > lim) return false; return true; }));   // (a bone blown up: broken too; shrunk to nothing is how KH II hides a weapon, so that's fine)
      if (g.animations.length < n0) console.log(`Valinor: ${code} had ${n0 - g.animations.length} broken moves, left out; kept ${g.animations.map(c => c.name.replace(/^\d+_/, '')).join(' ')}`); }
    for (const c of g.animations) for (const tr of c.tracks) if (root && tr.name === root.name + '.position') { const v = tr.values; for (let i = 0; i < v.length; i += 3) { v[i] = v[0]; v[i + 2] = v[2]; } }
    // (the materials come through black: each is made again from its own picture, lit as Valinor's characters are)
    g.traverse(o => { if (o.isMesh) { const N = o.geometry.attributes.normal; if (!N || !N.array.some(v => v !== 0)) o.geometry.computeVertexNormals(); const ms = [].concat(o.material).map(m => { if (m.map) m.map.encoding = THREE.sRGBEncoding; return new THREE.MeshLambertMaterial({ map: m.map || null, color: m.map ? 0xffffff : 0x888888, name: m.name, skinning: !!o.isSkinnedMesh }); }); o.material = Array.isArray(o.material) ? ms : ms[0]; } });
    return { scene: g, animations: g.animations };
  } catch (e) { return null; }
}
// the Skyrim pieces Valinor uses (Convert-Skyrim.ps1 makes more): Helm's Deep's trees, rock and cliffs
const SK_WANT = /^sk_(aspen\d|rockl\d|rockm\d|rockcliff\d|wrwall)$/;
async function loadProps() {
  if (!LOCAL_ASSETS || new URLSearchParams(location.search).get('props') === 'none') return;   // ?props=none: the built shapes, for comparing
  const r = await fetch('models/props/index.json').catch(() => null); if (!r || !r.ok) return;
  let names, loader; try { names = (await r.json()).filter(n => !/^sk_/.test(n) || SK_WANT.test(n)); loader = await gltfLoader(); } catch (e) { return; }   // (of Skyrim's, only the pieces a level uses: SK_WANT)
  await Promise.all(names.map(async n => { try { PROPS[n] = propParts(n, await loader.loadAsync(`models/props/${n}.glb`)); } catch (e) { console.warn(`Valinor: models/props/${n}.glb would not load:`, e.message); } }));
  console.log(`Valinor: ${Object.keys(PROPS).length} scenery models from models/props/`);
  if (new URLSearchParams(location.search).get('propinfo')) for (const n in PROPS) console.log('prop ' + n + ' ' + PROPS[n].size.toArray().map(v => v.toFixed(1)).join('x') + ' mirrored ' + PROPS[n].mirrored);
}
// a model's meshes, each moved into the model's own frame, stood on the ground (its lowest point at 0) and centred
function propParts(name, gl) {
  const box = new THREE.Box3(), parts = [], geos = [], wood = []; let leafM = null, leafG = null; gl.scene.updateMatrixWorld(true);
  gl.scene.traverse(o => {
    if (!o.isMesh || !o.visible) return;
    let g = o.geometry.clone(); if (o.isSkinnedMesh) skinBake(o, g); else g.applyMatrix4(o.matrixWorld); if (g.attributes.color) g.deleteAttribute('color');
    if (/^ov_/.test(name) && /lambert\d*$|_black$/i.test(o.name) && ![].concat(o.material)[0].map) return;
    if (PROP_HIDE[name] && PROP_HIDE[name].test(o.name)) return;   // Overlord's untextured filler, sunk in the hill there
    const m0 = [].concat(o.material)[0], seeThru = /^ov_/.test(name) && (m0.transparent || m0.alphaTest > 0 || /fern|reed|cattail|grass|bush|boterbloem|sunflower|wheat|toadstool/.test(name));
    if (/^sk_/.test(name) && !m0.map) return;   // (Skyrim's far-off billboards and the like, with no picture: not wanted)
    if (!g.attributes.normal) g.computeVertexNormals();   // (some come without, and would be unlit, black)
    if (seeThru && g.attributes.normal) { const N = g.attributes.normal; for (let i = 0; i < N.count; i++) { const v = new V3(N.getX(i) * .3, N.getY(i) * .3 + 1, N.getZ(i) * .3).normalize(); N.setXYZ(i, v.x, v.y, v.z); } }   // a plant's cards lit from the sky, not dark edge-on
    if (/^ov_/.test(name) && /particle|partytree_leaf/i.test(o.name)) { if (!leafM) { leafM = m0; leafG = g; } return; }   // where Overlord sprays the leaves from: its leaf picture, hung on the branches below
    if (seeThru && [].concat(o.material).length < 2) { bothWays(g); geos.push(g); wood.push(g); g.computeBoundingBox(); box.union(g.boundingBox); parts.push({ g, m: propMat(name, m0, 'plant') }); return; }
    if (o.matrixWorld.determinant() < 0) { parts.mirrored = true; const ix = g.index; if (ix) for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i + 1); ix.setX(i + 1, ix.getX(i + 2)); ix.setX(i + 2, a); } }   // a mirrored part would be inside out
    g.computeBoundingBox(); box.union(g.boundingBox); geos.push(g); wood.push(g);
    const ms = [].concat(o.material);
    if (ms.length > 1 && g.groups.length) for (const gr of g.groups) { const sub = g.clone(); sub.clearGroups(); sub.setDrawRange(gr.start, gr.count); geos.push(sub); parts.push({ g: sub, m: propMat(name, ms[gr.materialIndex]) }); }
    else parts.push({ g, m: propMat(name, ms[0]) });
  });
  if (leafM && wood.length) {   // a tree's or bush's leaves: cards over its branches (the upper ones, on a tree)
    const pos = [], idx = []; for (const w of wood) { const P = w.attributes.position, o = pos.length / 3; for (let i = 0; i < P.count; i++) pos.push(P.getX(i), P.getY(i), P.getZ(i)); if (w.index) for (let i = 0; i < w.index.count; i++) idx.push(o + w.index.getX(i)); else for (let i = 0; i < P.count; i++) idx.push(o + i); }
    const src = new THREE.BufferGeometry(); src.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); src.setIndex(idx);
    const g = leafCards(src, name, leafG); bothWays(g); geos.push(g); g.computeBoundingBox(); box.union(g.boundingBox); parts.push({ g, m: propMat(name, leafM, 'cards'), leaf: true });
  }
  const c = box.getCenter(new V3()); for (const g of geos) g.translate(-c.x, -box.min.y, -c.z);
  return { parts, size: box.getSize(new V3()), mirrored: !!parts.mirrored };
}
// every face of a plant twice, once each way round, so whichever side is seen is lit as its front
function bothWays(g) { const n = g.attributes.position.count, I = g.index ? Array.from(g.index.array) : [...Array(n).keys()], J = I.slice(); for (let i = 0; i < I.length; i += 3) J.push(I[i], I[i + 2], I[i + 1]); g.clearGroups(); g.setIndex(J); }
// Overlord draws a tree's leaves as sprites sprayed over a hidden PARTICLE mesh: hang crossed leaf cards over that mesh's
// surface instead, each showing the part of the picture the mesh points at (the leaves, where bark shares the picture)
function leafCards(src, name, uvFrom) {
  const P = src.attributes.position, UV = (uvFrom || src).attributes.uv, ix = src.index, tri = [], A = [];
  let seed = 7; for (const ch of name) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  src.computeBoundingBox(); const bb = src.boundingBox, sz = bb.getSize(new V3()), mid = bb.getCenter(new V3()), D = Math.max(sz.x, sz.y, sz.z, .3);
  const tall = sz.y > 4, low = bb.min.y + sz.y * .42;   // a tree's leaves hang from its upper branches, not its thick foot
  const vtx = i => new V3().fromBufferAttribute(P, i), nT = ix ? ix.count / 3 : Math.floor(P.count / 3); let area = 0;
  for (let t = 0; t < nT; t++) { const a = ix ? ix.getX(3 * t) : 3 * t, b = ix ? ix.getX(3 * t + 1) : 3 * t + 1, c = ix ? ix.getX(3 * t + 2) : 3 * t + 2;
    const ar = new V3().subVectors(vtx(b), vtx(a)).cross(new V3().subVectors(vtx(c), vtx(a))).length() / 2, cy = (vtx(a).y + vtx(b).y + vtx(c).y) / 3;
    if (ar > 1e-6 && (!tall || cy > low)) { tri.push([a, b, c]); area += ar; A.push(area); } }
  let u0 = 0, v0 = 0, u1 = 1, v1 = 1;
  if (UV) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < UV.count; i++) { a = Math.min(a, UV.getX(i)); b = Math.min(b, UV.getY(i)); c = Math.max(c, UV.getX(i)); d = Math.max(d, UV.getY(i)); }
    if (c - a > .08 && d - b > .08 && a > -.01 && b > -.01 && c < 1.01 && d < 1.01) { u0 = a; v0 = b; u1 = c; v1 = d; } }
  const s = Math.min(4, Math.max(.5, D * .3)), n = Math.min(400, Math.max(tall ? 60 : 12, Math.round((tri.length ? area : D * D) / (s * s) * 5)));
  const pos = [], nor = [], uv = [], idx = [];
  for (let k = 0; k < n; k++) {
    let p;
    if (tri.length) { const r = rnd() * area; let j = A.findIndex(x => x >= r); if (j < 0) j = tri.length - 1; let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; }
      const [i0, i1, i2] = tri[j], q0 = vtx(i0); p = q0.clone().addScaledVector(vtx(i1).sub(q0), a).addScaledVector(vtx(i2).sub(q0), b); }
    else p = vtx(Math.floor(rnd() * P.count));
    const out = p.clone().sub(mid).normalize().multiplyScalar(.35); out.y += 1; out.normalize(); /* lit mostly from above, as a canopy is */ const yaw = rnd() * Math.PI, w = s * (.75 + rnd() * .5);
    for (let pl = 0; pl < 3; pl++) {   // two upright cards crossed, and one lying flat
      const ang = yaw + pl * Math.PI / 2, rt = pl < 2 ? new V3(Math.cos(ang), 0, Math.sin(ang)) : new V3(Math.cos(yaw), 0, Math.sin(yaw)), up = pl < 2 ? new V3(0, 1, 0) : new V3(-Math.sin(yaw), 0, Math.cos(yaw));
      const o = pos.length / 3; for (const [x, y] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) {
        pos.push(p.x + rt.x * x * w / 2 + up.x * y * w / 2, p.y + rt.y * x * w / 2 + up.y * y * w / 2, p.z + rt.z * x * w / 2 + up.z * y * w / 2);
        nor.push(out.x, out.y, out.z); uv.push(x < 0 ? u0 : u1, y > 0 ? v0 : v1); }
      idx.push(o, o + 2, o + 1, o, o + 3, o + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
// BFME builds its scenery from parts hung on bones (the converter keeps them as a skinned mesh): put every corner where its
// bones hold it, as the skinned mesh would draw it, so the model is one still shape in the world
function skinBake(o, g) {
  o.skeleton.update();
  const P_ = g.attributes.position, N_ = g.attributes.normal, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, bm = o.skeleton.boneMatrices;
  const acc = new THREE.Matrix4(), bone = new THREE.Matrix4(), full = new THREE.Matrix4(), nm = new THREE.Matrix3(), v = new V3();
  for (let i = 0; i < P_.count; i++) {
    acc.elements.fill(0);
    for (let q = 0; q < 4; q++) { const get = ['getX', 'getY', 'getZ', 'getW'][q], w = SW[get](i); if (!w) continue; bone.fromArray(bm, SI[get](i) * 16); for (let e = 0; e < 16; e++) acc.elements[e] += bone.elements[e] * w; }
    full.copy(o.matrixWorld).multiply(o.bindMatrixInverse).multiply(acc).multiply(o.bindMatrix);
    v.fromBufferAttribute(P_, i).applyMatrix4(full); P_.setXYZ(i, v.x, v.y, v.z);
    if (N_) { nm.getNormalMatrix(full); v.fromBufferAttribute(N_, i).applyMatrix3(nm).normalize(); N_.setXYZ(i, v.x, v.y, v.z); }
  }
  g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight');
}
// a placed model's faces as level corners [s, x, y] (straight levels), for walking on it
function propTris(g) {
  g.updateMatrixWorld(true); const out = [], v = new V3(), lv = p => [p.z - CZ, CX + R - p.x, p.y - Y0];
  g.traverse(o => { if (!o.isMesh) return; const P_ = o.geometry.attributes.position, I = o.geometry.index, n = I ? I.count : P_.count, c = [];
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(P_, I ? I.getX(i) : i).applyMatrix4(o.matrixWorld); c.push(lv(v)); if (c.length === 3) { out.push(c.slice()); c.length = 0; } } });
  return out;
}
// how much of a picture is see-through (0 to 1), from a small copy
function skSeeThru(tex) { const im = tex.image; if (!im || !im.width) return 0; const c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d"); g.drawImage(im, 0, 0, 32, 32); const d = g.getImageData(0, 0, 32, 32).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 128) n++; return n / 1024; }
function propMat(name, m, plant) {   // plant: 'cards' (leaf cards) or 'plant', each face already there both ways
  const key = m.uuid + (plant || ''); if (PROP_MATS.has(key)) return PROP_MATS.get(key);
  if (/^(ov|sk)_/.test(name) && m.map) toneTex(m.map);   // (Overlord's and Skyrim's pictures brightened to Valinor's colours)
  if (/^sk_aspen/.test(name) && m.map && skSeeThru(m.map) > .3) m.map = tintTex(m.map, new THREE.Color(0x7ab848));   // (Skyrim's aspens are in autumn: the Coomb's are green; only the leaves, the pictures mostly see-through)
  const cut = !!plant || PROP_CUT.test(name) || (/^ov_/.test(name) || /^sk_(aspen|grass|flowers)/.test(name)) && (m.transparent || m.alphaTest > 0), flow = PROP_FLOW.test(name); if (m.map) m.map.encoding = THREE.sRGBEncoding;   /* (Overlord's: the converter marks the see-through ones) */
  const out = ps1(new THREE.MeshLambertMaterial({ map: m.map || null, color: m.map ? 0xffffff : m.color ? m.color.getHex() : 0xc8c8c8, side: plant ? THREE.FrontSide : cut || flow ? THREE.DoubleSide : THREE.FrontSide,
    alphaTest: cut ? .45 : 0, transparent: flow, opacity: flow ? .8 : 1, depthWrite: !flow }));
  if (cut && /^(ov|sk)_/.test(name) && m.map) { m.map.generateMipmaps = false; m.map.minFilter = THREE.LinearFilter; m.map.needsUpdate = true; }
  if (plant === 'cards' && m.map) { out.color.setRGB(1.7, 1.9, 1.45); out.emissive.setScalar(.45); out.emissiveMap = m.map; }   // (Overlord's oak leaves are dark under Valinor's light: lit a little by their own picture)   // (Overlord's plant pictures are black where see-through: shrunk, that black runs into the leaves)
  const lift = PROP_LIFT.find(l => l[0].test(name)); if (lift && m.map) { out.color.setHex(lift[2]); out.emissive.setScalar(lift[1]); out.emissiveMap = m.map; }
  if (/^sk_rock/.test(name) && m.map) out.color.setRGB(2.3, 2.15, 1.95);   // (Skyrim's rock is charcoal: lifted to a pale warm grey)
  PROP_MATS.set(key, out); return out;
}
const propsOf = list => list.filter(n => PROPS[n]);
// a built tree's leafy clumps ([centre, radius] in the world) as clusters of crossed leaf cards in an Overlord tree's own leaf picture;
// null without Overlord's models, and the clumps stay as they are
function ovLeafClumps(list, tree = 'ov_d0_oak_a_green') {
  const lp = PROPS[tree] && PROPS[tree].parts.find(p => p.leaf); if (!lp || !list.length) return null;
  const pos = [], nor = [], uv = [], idx = [];
  for (const [c, r] of list) for (let k = 0; k < 9; k++) {
    const a = rand(0, TAU), d = Math.sqrt(Math.random()) * r * .8, p = new V3(c.x + Math.cos(a) * d, c.y + rand(-.45, .5) * r, c.z + Math.sin(a) * d), w = r * rand(.8, 1.15), yaw = rand(0, Math.PI);
    for (let pl = 0; pl < 3; pl++) { const ang = yaw + pl * Math.PI / 2, rt = pl < 2 ? new V3(Math.cos(ang), 0, Math.sin(ang)) : new V3(Math.cos(yaw), 0, Math.sin(yaw)), up = pl < 2 ? UPV : new V3(-Math.sin(yaw), 0, Math.cos(yaw)), o = pos.length / 3;
      for (const [x, y] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) { pos.push(p.x + (rt.x * x + up.x * y) * w / 2, p.y + (rt.y * x + up.y * y) * w / 2, p.z + (rt.z * x + up.z * y) * w / 2); nor.push(0, 1, 0); uv.push(x < 0 ? 0 : 1, y > 0 ? 0 : 1); }
      idx.push(o, o + 2, o + 1, o, o + 3, o + 2, o, o + 1, o + 2, o, o + 2, o + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, lp.m); m.castShadow = true; scene.add(m); return m;
}// a copy of a tree whose leaves are another colour (Rivendell's blossom, gold and sea-green): the leaf picture redrawn in that colour, light and shade kept
function tintTex(tex, c) {
  const im = tex.image, cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const x = cv.getContext('2d'); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, cv.width, cv.height), p = d.data; for (let i = 0; i < p.length; i += 4) { const l = Math.min(1, (.3 * p[i] + .59 * p[i + 1] + .11 * p[i + 2]) / 255 * 1.9); p[i] = 255 * c.r * l; p[i + 1] = 255 * c.g * l; p[i + 2] = 255 * c.b * l; }
  x.putImageData(d, 0, 0); const t = tex.clone(); t.image = cv; t.needsUpdate = true; return t;
}
function propTint(src, dst, hex) {
  if (PROPS[dst]) return dst; const P_ = PROPS[src]; if (!P_) return null; const c = new THREE.Color(hex);
  PROPS[dst] = { ...P_, parts: P_.parts.map(p => { if (!p.leaf || !p.m.map) return p; const m = p.m.clone(); m.map = m.emissiveMap = tintTex(p.m.map, c); m.color.setScalar(1.25); m.emissive.setScalar(.4); return { ...p, m }; }) };
  return dst;
}
// how big a model is: its height, or (by 'w') the wider of its two sides
const propNat = (P_, by) => by === 'h' ? P_.size.y : Math.max(P_.size.x, P_.size.z);
// many copies of one model, at [x, y, z, size, turn] in the world (size in metres: its height, or by 'w' its width)
function propScatter(name, list, by = 'h', noCast) {
  const P_ = PROPS[name]; if (!P_ || !list.length) return;
  const nat = propNat(P_, by); for (const { g, m } of P_.parts) scatter(g, m, list.map(d => [d[0], d[1], d[2], d[3] / nat, d[4]]), noCast);
}
// one model at a place on the level, facing h, size metres high (or by 'w' across); returns its group and how big it came out
function propOne(name, s, x, y, h, size, by = 'w') {
  const P_ = PROPS[name]; if (!P_) return null;
  const k = size / propNat(P_, by), g = new THREE.Group(); place(g, s, x, y, h + (PROP_TURN[name] || 0)); g.scale.setScalar(k);
  for (const p of P_.parts) g.add(new THREE.Mesh(p.g, p.m)); scene.add(g);
  return { g, k, size: P_.size.clone().multiplyScalar(k) };
}
// one model inside a group of a level's own (in the group's frame): its front (+z) toward the group's +z, its own front edge at lz unless
// atFront is false (then centred there); size metres by 'w' across or 'h' high. Returns how big it came out, or null if it isn't here
function propIn(parent, name, lx, ly, lz, ry, size, by = 'w', atFront = true) {
  const P_ = PROPS[name]; if (!P_) return null;
  const k = size / propNat(P_, by), g = new THREE.Group(), r = ry + (PROP_TURN[name] || 0); g.scale.setScalar(k); g.rotation.y = r;
  const d = atFront ? (Math.abs(Math.sin(PROP_TURN[name] || 0)) > .5 ? P_.size.x : P_.size.z) * k / 2 : 0; g.position.set(lx - Math.sin(ry) * d, ly, lz - Math.cos(ry) * d);
  for (const p of P_.parts) g.add(new THREE.Mesh(p.g, p.m)); parent.add(g); parent.updateMatrixWorld(true);
  return { g, k, size: P_.size.clone().multiplyScalar(k) };
}

