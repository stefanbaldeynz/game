'use strict';
// =====================================================================
//  GAME STATE
// =====================================================================
let state = 'title', T = 0;
const gs = { apples: 0, lives: 10, rockets: 8, crates: 0, crateTotal: 0, phial: 0, superT: 0, kills: 0, time: 0, appleTotal: 0, cp: { s: 1.2, x: 0, y: 0, t: 0, deaths: 0 } };
const RUN = 7.6, ACC = 60, AIR = 34, GRAV = 36, JUMP_V = 12.6, PR = .36, PH = 1.35, RIDE_V = 9.6;
// who you play: Gandalf, or Sora from Kingdom Hearts II (his own model, Keyblade and moves, from models/kh: only on your own computer). Chosen with H on the
// map or in the pause menu (straight away, wherever you are), or ?hero=sora. Sora runs faster and jumps higher than Gandalf, his second jump is KH II's
// Aerial Dodge, and holding jump as he falls after it, he glides (KH II's Glide)
let HERO = (() => { const local = /^(localhost|127\.0\.0\.1|\[::1\]|valinor\.local)$/.test(location.hostname); let h = new URLSearchParams(location.search).get('hero'); if (!h) try { h = localStorage.getItem('valinorHero'); } catch (e) { } return local && h === 'sora' ? 'sora' : 'gandalf'; })();
const SORA_RUN = 1.22, SORA_JUMP = 1.12, SORA_GLIDE = { fall: 2.4, speed: 1.55 };
const P = { s: 1.2, x: 0, y: 0, vs: 0, vx: 0, vy: 0, ground: true, heading: 0, spinT: 0, spinCD: 0, coyote: 0, jumpBuf: 0, jumpHeld: false, standOn: null, invT: 0, fireCD: 0, fireAnim: 0, airT: 0, dbl: false, flip: 0, safe: null };
const cam = { yaw: 0, mode: 0, m: 0, gy: 0, shake: 0, s: 0, x: 0, y: 3, ls: 0, lx: 0, ly: 1, snap: true, wp: new V3(), wl: new V3() };
let hob, horse, dragons = [], balrogs = [], fireballs = [], patches = [], arrows = [], rockets = [], bolts = [];
const chase = { active: false, done: false, s: 0 };
let dieT = 0, dieKind = '', winT = 0, hudT = 0, flashV = 0, nextBolt = 3, dzTimer = 2;
const iris = { mode: 'none', t: 0, r: 1e4 };
const phial = { g: null, p: new V3() };
const cheats = { god: false, ammo: false };   // QA switches: Z = invincible, X = unlimited magic (MP and rockets)
let BALROG_POOL = [];

function setupEntities() {
  hob = makeGandalf(); horse = makeHorse();
  for (let i = 0; i < 3; i++) dragons.push({ m: makeDragon(), s: rand(0, 300), x: -60, y: 45, ph: rand(0, 6), hits: 0, away: 0, spitT: 0, multi: false, pos: new V3(), prev: new V3(), active: i < 2 });
  BALROG_POOL = [0, 1, 2].map(() => makeBalrog());
  BALROG_POOL.forEach(m => hideBalrog({ m }));
  SAURON = makeSauron(); calibrateSauron(); showSauron(false);
  shelob.m = makeShelob();
  const pg = new THREE.Group();
  part(new THREE.OctahedronGeometry(1, 0), bas(0xeaf8ff), pg, 0, 0, 0, .14, .24, .14);
  const gl = glowSprite(0x9ad8ff, 1.3); pg.add(gl);
  pg.userData.glow = gl; pg.visible = false; scene.add(pg); phial.g = pg;
}
function hideBalrog(b) { b.m.root.visible = false; b.m.arms.forEach(a => { a.upper.visible = a.fore.visible = a.elbow.visible = a.fist.visible = false; }); b.m.whip.visible = false; }
function showBalrog(b) { b.m.root.visible = true; const own = !(b.m.skin && b.m.skin.obj); b.m.arms.forEach(a => { a.upper.visible = a.fore.visible = a.elbow.visible = a.fist.visible = own; }); b.m.whip.visible = own; }

// --- level flow ---
function clearLevel() {
  for (const c of crates) scene.remove(c.mesh); crates.length = 0;
  for (const o of orcs) scene.remove(o.m.root, o.m.shadow); orcs.length = 0;
  for (const g of ladders) scene.remove(g); ladders.length = 0;
  for (const pl of plats) { scene.remove(pl.mesh); (pl.ropes || []).forEach(r => scene.remove(r)); } plats.length = 0;
  apples.length = 0; solids.length = 0; spikes.length = 0;
  for (const b of balrogs) { if (b.atk) endAttack(b); hideBalrog(b); } balrogs = [];
  resetShelob(); lavaY = -99;
}
// every level's scenery is built at the start, each level in its own place in the one world. What's drawn in great batches (crowds, armies, grass,
// rubble) can't be left out by the camera on its own, so it's drawn wherever you are: each level shows only what's its own (the rest is put on
// another layer, which the camera and the shadows don't see)
const AWAY = new THREE.Group();   // (other levels' scenery, taken out of the world while you're elsewhere: the renderer doesn't go through it at all)
function sceneryFor(cx, cz) {
  const c = new V3();
  for (const o of [...scene.children, ...AWAY.children]) {
    if (!o.userData.home) { if (!o.userData.stat && !(o.isInstancedMesh && o.count)) continue; if (o.isInstancedMesh && o.count) { o.getMatrixAt(0, _m4); o.updateMatrixWorld(); c.setFromMatrixPosition(_m4.premultiply(o.matrixWorld)); }   /* (where its first one stands in the world, the batch itself moved or not) */ else { const b = new THREE.Box3().setFromObject(o); if (b.isEmpty()) { o.userData.stat = false; continue; } b.getCenter(c); } o.userData.home = [c.x, c.z]; }
    const near = Math.hypot(o.userData.home[0] - cx, o.userData.home[1] - cz) < 4000;
    if (near && o.parent !== scene) scene.add(o); else if (!near && o.parent !== AWAY) AWAY.add(o);
  }
}
function loadLevel(li) {
  clearLevel();
  LI = li; LV = LEVELS[li]; setFrame(LV); sceneryFor(CX, CZ);
  START_S = LV.roam ? LV.start[0] : LV.loop ? 0 : 1.2; END_S = LV.loop || LV.roam ? 1e9 : CIRC - 16;
  ORC_PAL = THEMES[LV.theme || 'mt'].orc; applyEnv(THEMES[LV.theme || 'mt'].env);
  buildRing(LV, false);
  khNeed(khSlotsOf(LV));   // (the Kingdom Hearts foes' own models, if this level has any)
  LV.content();
  torches = LV.torches;
  balrogs = LV.balrogs.map((d, i) => ({ def: d, m: BALROG_POOL[i], s: d.r0, y: -40, state: 'hidden', t: 0, atk: null, atkT: 2, seqI: 0, hits: 0, stun: 0, done: false, ct: 0, hand: 0, hp: d.hp || 0, won: false }));
  Object.assign(gs, { crates: 0, time: 0, kills: 0, appleTotal: 0 });
  gs.crateTotal = crates.filter(c => c.type !== 'i' && c.type !== 'ib').length;
  // in the courtyard you start on the south side, facing the tree
  gs.cp = LV.arena ? { s: R * Math.PI / 2, x: R - 9.5, y: 0, t: -1, deaths: 0 } : { s: START_S, x: LV.roam ? LV.start[1] : 0, y: LV.startY ?? (TERR ? terrainAt(START_S, LV.start[1]) : 0), t: -1, deaths: 0 };
  setupNazgul(); setupRace(); setupDuel(); setupFellowship(); setupKH(); setupDeep(); setupBalin(); setupUstair(); setupFly(); setupEnt();
  chase.active = chase.done = false;
  if (LV.door) { LV.door.endBlock.on = true; LV.door.L.rotation.y = LV.door.Rr.rotation.y = 0; LV.door.light.visible = LV.door.glow.visible = false; }
  dragons.forEach((d, i) => { d.active = i < 2 && LV.dz.length > 0; d.away = 0; d.hits = 0; d.spitT = 0; d.s = START_S + rand(30, 60); d.x = -70; d.y = 45; });
  dzTimer = 2;
  scene.fog.color.setHex(LV.fog ?? ENV.fogC);
  if (LV.tree) { LV.tree.userData.bloom.visible = false; LV.tree.userData.bloomT = -1; }
  boss.ckpt = false; resetBoss();
  shadowFlags(scene); softTex();
}
function newGame(li) {
  Object.assign(gs, { apples: 0, lives: 10, rockets: 8, phial: 0, superT: 0 });
  if (utLazyFirst(li, () => newGame(li))) return;   // (a place on a whole UT2004 map: built first, then begun)
  loadLevel(li); respawn(true); levelCard();
}
function nextLevel() {
  if (!LEVELS[LI + 1] || LEVELS[LI + 1].loc !== LV.loc) { backToMap(LV.loc); return; }
  showScreen(null); if (utLazyFirst(LI + 1, () => { loadLevel(LI + 1); respawn(true); levelCard(); hudT = 4; })) return; loadLevel(LI + 1); respawn(true); levelCard(); hudT = 4;
}
function levelCard() { banner(LV.name, 2.4, true); }
function restoreCrate(c) { c.alive = true; c.y = c.y0; c.bounces = 0; c.fuse = 0; c.brokenT = -1; c.vy = 0; c.squash = 0; c.box.on = true; c.mesh.visible = true; if (c.type === 't') c.mesh.material = CRATE_MATS.t[0]; syncCrate(c); }
function resetOrc(o) {
  o.s = o.s0; o.x = o.x0; o.y = o.y0; o.deathT = -1; o.t = rand(0, 6); o.h = Math.PI; o.shootT = rand(1, 2);
  o.state = o.ladder ? 'hidden' : 'walk'; o.pat = o.patrol; o.ps = o.s0; o.px = o.x0; o.chaser = false;
  o.m.root.scale.set(1, 1, 1); o.m.root.rotation.set(0, 0, 0); o.m.root.visible = !o.ladder; o.m.shadow.visible = !o.ladder;
}
function respawn(fresh) {
  const cp = gs.cp;
  if (!fresh) {
    cp.deaths++;
    for (const c of crates) { if (!c.alive && c.brokenT > cp.t) { restoreCrate(c); if (c.type !== 'i' && c.type !== 'ib') gs.crates--; } else if (c.alive) { c.y = c.y0; c.fuse = 0; if (c.type === 't') c.mesh.material = CRATE_MATS.t[0]; syncCrate(c); } }
    for (const o of orcs) if (o.s0 > cp.s - 1 || o.deathT > cp.t) resetOrc(o);
    gs.phial = 0; gs.superT = 0;
    if (cp.deaths >= 3) gs.phial = 1;
  } else for (const c of crates) restoreCrate(c);
  if (fresh) for (const o of orcs) resetOrc(o);
  cratesDirty = 2;
  P.s = cp.s; P.x = cp.x; P.y = cp.y + .05; P.vs = P.vx = P.vy = 0; P.heading = LV.arena ? Math.PI / 2 : LV.startH || 0; P.spinT = 0; P.invT = 1; P.ground = false; P.standOn = null; P.fireAnim = 0; P.safe = null;
  if (cp.s > 1.5 && !LV.arena && !LV.roam) P.s = cp.s - 1.2;
  cam.yaw = LV.startH || 0; resetNazgul(); resetFellowship(); if (LV.duel && duel.wk) resetDuel(); if (khOn()) resetKH(fresh);
  for (const f of fireballs) killWarn(f.warn), scene.remove(f.mesh); fireballs = [];
  for (const a of arrows) scene.remove(a.mesh); arrows = [];
  for (const r of rockets) scene.remove(r.mesh); rockets = [];
  patches = [];
  for (const b of balrogs) { if (b.atk) endAttack(b); b.state = 'hidden'; b.y = -40; b.stun = 0; b.hits = 0; b.hp = b.def.hp || 0; hideBalrog(b); if (cp.s < b.def.r1 && !b.won) b.done = false; }
  if (LV.gate) { const won = balrogs.some(b => b.won); LV.gate.on = !won; (LV.fireGate || []).forEach(sp => sp.visible = !won); }
  const ch = balrogs.find(b => b.def.chase);
  if (!ch || cp.s < ch.def.r1) { chase.active = false; chase.done = false; }
  if (LV.boss) resetBoss();
  if (LV.race && !fresh) resetRace();
  if (LV.ent && !fresh) setupEnt();
  resetShelob(); resetLava();
  cam.mode = 0; cam.m = 0; Music.mode = 0;
  for (const pl of plats) { pl.gone = 0; pl.cr = 0; pl.fv = 0; pl.cy = pl.by; pl.box.on = true; pl.mesh.visible = true; }
  hob.meshes.forEach(m => m.material = m.userData.mat); hob.root.scale.set(1, 1, 1); hob.body.rotation.set(0, 0, 0);
  cam.snap = true; cam.gy = P.y;
  state = 'play'; iris.mode = 'open'; iris.t = 0;
}

// =====================================================================
//  INPUT
// =====================================================================
const keys = {}, hit = {};
addEventListener('keydown', e => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (e.code === 'Tab') e.preventDefault();
  if (!keys[e.code]) hit[e.code] = true; keys[e.code] = true; initAudio(); onKey(e.code);
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('mousedown', e => {
  initAudio();
  if (e.button === 0) {
    const mi = e.target.closest && e.target.closest('.mi'), dk = e.target.closest && e.target.closest('[data-key]');
    if (state === 'play') hit.Mouse0 = true;
    else if (CHAP && state === 'map' && mi && mi.dataset.c !== undefined) { chapSel(+mi.dataset.c); onKey('Enter'); }
    else if (dk) onKey(dk.dataset.key);
    else if (state === 'map') mapClick(e.clientX, e.clientY);
    else if (state === 'title' && !mi && !e.target.closest('.logo')) return;   // only the level buttons start a game
    else { if (mi) setMenu(+mi.dataset.l); onKey('Enter'); }
  }
  if (e.button === 2) hit.Mouse2 = true;
});
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('pointermove', e => { if (state === 'map' && (e.buttons & 1) && !(e.target.closest && e.target.closest('[data-key]'))) mapClick(e.clientX, e.clientY, true); });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; touchReset(); if (state === 'play' && !location.search.includes('sim=')) pause(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play' && !location.search.includes('sim=')) pause(true); });
// F8: a frame-rate meter in the corner (frames a second, and the slowest frame of the last second), to find which levels are slow
const FPSM = { on: false, n: 0, t: 0, worst: 0, el: null }, FPSLOG = new URLSearchParams(location.search).get('fpslog');   // (?fpslog=1: the meter in the window's title, for testing)
function fpsTick(dt) {
  if (!FPSM.on && !FPSLOG) return; if (!FPSM.el) { FPSM.el = document.createElement('div'); FPSM.el.style.display = 'none'; document.body.appendChild(FPSM.el); } FPSM.n++; FPSM.t += dt; FPSM.worst = Math.max(FPSM.worst, dt);
  if (FPSM.gpu === undefined) { try { const gl = renderer.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); FPSM.gpu = x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL).replace(/^ANGLE \(|\)$/g, '').replace(/Direct3D.*$/, '').slice(0, 60) : ''; } catch (e) { FPSM.gpu = ''; } }
  if (FPSM.t >= 1) { FPSM.el.textContent = `${Math.round(FPSM.n / FPSM.t)} FPS · slowest frame ${Math.round(FPSM.worst * 1000)} ms · game ${(FPSM.logic / FPSM.n).toFixed(1)} ms, drawing ${(FPSM.rend / FPSM.n).toFixed(1)} ms a frame · ${FPSM.calls} draws · ${Math.round(FPSM.tris / 1000)}k triangles · ${URUKS.length} foes · ${(() => { let n = 0; scene.traverse(() => n++); return n; })()} objects in the world · ${FPSM.gpu}`; if (FPSLOG) document.title = 'FPS ' + FPSM.el.textContent; FPSM.n = FPSM.t = FPSM.worst = FPSM.logic = FPSM.rend = 0; }
}
addEventListener('keydown', e => { if (e.key !== 'F8') return; e.preventDefault(); FPSM.on = !FPSM.on;
  if (!FPSM.el) { FPSM.el = document.createElement('div'); FPSM.el.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:999;font:bold 13px monospace;color:#fff;background:rgba(0,0,0,.6);padding:4px 8px;border-radius:4px;pointer-events:none'; document.body.appendChild(FPSM.el); }
  FPSM.el.style.display = FPSM.on ? '' : 'none'; FPSM.el.textContent = '…'; });
function onKey(code) {
  if (KH_PMENU.open) { khPowersKey(code); return; }   // (the powers menu has the keys while it's open)
  if (code === 'KeyH' && state !== 'play' && LOCAL_ASSETS) { setHero(HERO === 'sora' ? 'gandalf' : 'sora'); return; }   // (Gandalf or Sora, there and then)
  if (SEEDS && state === 'map') { if (!/^Key[MGZX]$/.test(code)) { seedKey(code); return; } }   // (a Kingdom Hearts cup's seeds)
  if (CHAP && state === 'map') { if (!/^Key[MGZX]$/.test(code)) { chapKey(code); return; } }   // (and a level menu)
  if (code === 'Tab' && state === 'play' && khOn()) { khPowersMenu(true); return; }
  if (code === 'KeyU' && state === 'play' && bowAny()) { BOW.aim = !BOW.aim; BOW.cx = 0; BOW.cy = .3; if (!LV.bow && BOW.aim) { BOW.yaw0 = LV.roam ? cam.yaw : 0; cam.by = cam.bp = 0; if (!LV.roam) cam.snap = true; } S.click(); return; }   // (U: the bow and its sight, on any level; see bowAny)
  if (code === 'KeyM') { setSound(!musicOn); syncPauseBtns(); return; }   // (M: all sound, music and effects, on or off)
  if (code === 'KeyG') { setLook(!RETRO); if (state !== 'paused') banner(RETRO ? 'RETRO LOOK' : 'HD LOOK', 1); syncPauseBtns(); return; }
  if (code === 'KeyZ') { cheats.god = !cheats.god; if (state !== 'paused') banner(cheats.god ? 'INVINCIBLE ON' : 'INVINCIBLE OFF', 1); syncPauseBtns(); return; }
  if (code === 'KeyC' && state === 'play') { duelStance(); return; }
  if (code === 'KeyX') { cheats.ammo = !cheats.ammo; if (state !== 'paused') banner(cheats.ammo ? 'UNLIMITED MAGIC' : 'MAGIC NORMAL', 1); syncPauseBtns(); return; }
  if (state === 'map') {
    if (code === 'Enter' || code === 'Space') mapSelect();   // walking is read every frame from the held keys
    else if (/^(Digit|Numpad)[123]$/.test(code)) startGame(+code.slice(-1) - 1);
    return;
  }
  if (state === 'title') {
    if (code === 'Escape' || code === 'Backspace' || code === 'KeyB') { toMap(); return; }
    if (code === 'Enter' || code === 'Space') startGame(menuSel);
    else if (/^(Digit|Numpad)[123]$/.test(code)) startGame(+code.slice(-1) - 1);
    else if (code === 'ArrowUp' || code === 'KeyW') setMenu(menuSel + 2);
    else if (code === 'ArrowDown' || code === 'KeyS') setMenu(menuSel + 1);
    return;
  }
  if (state === 'gameover') { if (code === 'Enter' || code === 'Space') startGame(LI); return; }
  if (state === 'complete') { if (code === 'Enter' || code === 'Space') { initAudio(); for (const k in hit) hit[k] = false; nextLevel(); } return; }
  if (state === 'play' && (code === 'Escape' || code === 'KeyP' || code === 'Enter')) { pause(true); return; }
  if (state === 'paused') {
    if (code === 'Escape' || code === 'KeyP' || code === 'Enter') pause(false);
    else if (code === 'KeyR') startGame(LI);
    else if (code === 'KeyQ') { if (LV.loc === 'mt') { newGame(0); enterCity(true); } else backToMap(LV.loc); }
  }
}
function syncPauseBtns() {
  const set = (id, txt, on) => { const e = document.getElementById(id); e.textContent = txt; e.classList.toggle('on', on); };
  set('tMute', musicOn ? 'SOUND ON' : 'SOUND OFF', false);
  set('tLook', 'LOOK: ' + (RETRO ? 'RETRO' : 'HD'), false);
  set('tGod', 'INVINCIBLE: ' + (cheats.god ? 'ON' : 'OFF'), cheats.god);
  set('tAmmo', 'UNLIMITED MAGIC: ' + (cheats.ammo ? 'ON' : 'OFF'), cheats.ammo);
  set('tHero', HERO === 'sora' ? 'PLAY AS GANDALF' : 'PLAY AS SORA', false); document.getElementById('tHero').style.display = LOCAL_ASSETS ? '' : 'none';   // (Sora is only on your own computer)
  document.getElementById('heroKey').textContent = LOCAL_ASSETS ? '\u00a0 · \u00a0H: PLAY AS ' + (HERO === 'sora' ? 'GANDALF' : 'SORA') : '';
}
// level select on the title screen
let menuSel = 0;
const menuItems = [...document.querySelectorAll('#menu .mi')];
function setMenu(i) { menuSel = (i + menuItems.length) % menuItems.length; menuItems.forEach((m, k) => m.classList.toggle('on', k === menuSel)); }
menuItems.forEach((m, k) => m.addEventListener('mouseenter', () => setMenu(k)));
let pausedFrom = 'play';
function pause(on) { if (on) { if (state !== 'play') return; pausedFrom = state; state = 'paused'; showScreen('sPause'); } else { state = pausedFrom; showScreen(null); } }
const pad = { prev: [], sx: 0, x: 0, z: 0, jump: false, jumpP: false, spinP: false, fireP: false };
function pollPad() {
  pad.x = pad.z = 0; pad.jump = pad.jumpP = pad.spinP = pad.fireP = false; pad.b = pad.p = null;
  const gps = navigator.getGamepads ? navigator.getGamepads() : []; let gp = null;
  for (const g of gps) if (g && g.connected) { gp = g; break; }
  if (!gp) return;
  const b = i => !!(gp.buttons[i] && gp.buttons[i].pressed), pr = i => b(i) && !pad.prev[i];
  const dz = v => Math.abs(v) < .2 ? 0 : v;
  const dp = !(khOn() && state === 'play');   // (in the Kingdom Hearts levels the d-pad moves round the command menu instead)
  pad.x = clamp(dz(gp.axes[0] || 0) + (dp ? (b(15) ? 1 : 0) - (b(14) ? 1 : 0) : 0), -1, 1);
  pad.z = clamp(-dz(gp.axes[1] || 0) + (dp ? (b(12) ? 1 : 0) - (b(13) ? 1 : 0) : 0), -1, 1);
  pad.jump = b(0); pad.jumpP = pr(0); pad.spinP = pr(2) || pr(4); pad.fireP = pr(1) || pr(5) || pr(7);
  pad.guardP = pad.reactP = pr(3); pad.driveP = pr(6);   // (Y: guard, or the reaction command when there is one; LT: drive)
  if (state === 'title') { if (pr(12)) onKey('ArrowUp'); if (pr(13)) onKey('ArrowDown'); if (pr(1)) onKey('Escape'); }
  if (pr(9)) onKey(state === 'paused' ? 'Escape' : 'Enter');
  else if (pr(0) && (state === 'title' || state === 'map' || state === 'gameover' || state === 'complete')) onKey('Enter');
  pad.b = gp.buttons.map((_, i) => b(i)); pad.p = gp.buttons.map((_, i) => pr(i));   // (every button, held and just pressed)
  for (let i = 0; i < gp.buttons.length; i++) pad.prev[i] = b(i);
}
const inp = { x: 0, z: 0, jump: false, jumpP: false, spinP: false, fireP: false };
function readInput() {
  let x = 0, z = 0;
  if (keys.KeyA || keys.ArrowLeft) x -= 1; if (keys.KeyD || keys.ArrowRight) x += 1;
  if (keys.KeyW || keys.ArrowUp) z += 1; if (keys.KeyS || keys.ArrowDown) z -= 1;
  inp.x = clamp(x + pad.x, -1, 1); inp.z = clamp(z + pad.z, -1, 1);
  inp.x = clamp(inp.x + stick.x, -1, 1); inp.z = clamp(inp.z + stick.z, -1, 1);
  inp.jump = !!(keys.Space || keys.KeyK || keys.TJump || pad.jump);
  inp.jumpP = !!(hit.Space || hit.KeyK || hit.TJump || pad.jumpP);
  inp.spinP = !!(hit.KeyJ || hit.ShiftLeft || hit.ShiftRight || hit.Mouse2 || hit.TSpin || pad.spinP);
  inp.fireP = !!(hit.KeyL || hit.KeyF || hit.Mouse0 || hit.TFire || pad.fireP);
  inp.guardP = !!(hit.KeyE || hit.TGuard || pad.guardP); inp.reactP = !!(hit.KeyR || hit.TReact || pad.reactP);   // Edoras: guard (or roll), and the reaction command
  inp.driveP = !!(hit.KeyQ || hit.TDrive || pad.driveP);   // (and the drive form)
  if (LV && LV.wrath && typeof AG !== 'undefined' && AG.press) { Object.assign(hit, AG.press); AG.press = null; }   // (Ancalagon on foot,   if (AUTOFIGHT && LV && LV.kh) { const u = URUKS.findautofight=1: its jumps and blows)
  if (AUTOFIGHT && LV && LV.kh && !LV.wrath) { const u = URUKS.find(o => ukLive(o) && o.state !== 'spawn'); WALKTO = u && !((LV.layout.nargo || LV.layout.bk) && Math.abs(u.y - P.y) > 3) ? [u.s, u.x] : AUTOFIGHT.next();   /* (at Nargothrond, a foe on another tier: take the way round to it) */ if (LV.theme === 'minekh' && P.s < -6 && WALKTO[0] > -6) WALKTO = P.s < -20 && Math.abs(P.x) > 1 ? [-22, 0] : [-5, 0]; if (u && Math.hypot(u.s - P.s, u.x - P.x) < 4 + (u.boss ? u.r : 0) && T % .3 < .02 && !KH.sub && KH.cur === 0) hit.KeyK = true; if (u && KH.mp >= 25 && T % 3 < .02) hit.KeyF = true; if (KH.react) hit.KeyR = true; if (KH.drive >= 100) hit.TDrive = true; }   // testing: &autofight=1
  if (AUTOK && LV && (LV.khl || LV.kh || LV.bow || LV.wrath) && T % .35 < .02) hit.KeyK = true;   // (testing: &autok=1 attacks every moment; on the ramparts it looses arrows, aimed for it)
  inp.spinP = inp.spinP || !!hit.KeyJ; inp.fireP = inp.fireP || !!hit.KeyF; inp.reactP = inp.reactP || !!hit.KeyR; inp.driveP = inp.driveP || !!hit.KeyQ;
  if (khOn()) {   // the Kingdom Hearts levels: W A S D move; K does the command chosen on the menu (attack); L jumps; J dodges; Space guards;
    // I is the reaction command; F casts Thunder and H Fire; Q and E (or the arrows, or the mouse wheel) move up and down the menu, and
    // Backspace or the left arrow backs out of a list; Left Shift and / turn the camera
    const pb = pad.b || [], pp = pad.p || []; let mx = 0, mz = 0;
    if (keys.KeyA) mx -= 1; if (keys.KeyD) mx += 1; if (keys.KeyW) mz += 1; if (keys.KeyS) mz -= 1;   // (the arrows are the menu's here)
    inp.x = clamp(mx + pad.x + stick.x, -1, 1); inp.z = clamp(mz + pad.z + stick.z, -1, 1);
    inp.cmdP = !!(hit.KeyK || pp[0]); inp.guardP = !!(hit.Space || hit.TGuard || pp[2]); inp.reactP = !!(hit.KeyI || hit.KeyR || hit.TReact || pp[3]);
    inp.upP = !!(hit.KeyQ || hit.ArrowUp || hit.WheelUp || pp[12]); inp.downP = !!(hit.KeyE || hit.ArrowDown || hit.WheelDown || pp[13]); inp.backP = !!(hit.KeyL || hit.Backspace || pp[1] || hit.ArrowLeft) && !!KH.sub;
    inp.jump = !!(keys.KeyL || keys.TJump || pb[1]); inp.jumpP = !!(((hit.KeyL || pp[1]) && !KH.sub) || hit.TJump); inp.dodgeP = !!(hit.KeyJ || pp[7]);   // (L backs out of an open list instead)
    inp.spinP = !!(hit.TSpin || hit.Mouse0); inp.fireP = !!hit.TFire; inp.thunderP = !!hit.KeyF; inp.firaP = !!hit.KeyH; inp.driveP = !!(hit.TDrive || pp[6]);
    inp.camT = (keys.Slash || pb[5] ? 1 : 0) - (keys.ShiftLeft || pb[4] ? 1 : 0);
    inp.chargeP = inp.fjumpP = false;   // (double-tap W: Battle Charge; double-tap L, in the air: Force Jump)
    if (hit.KeyW) { if (T - (KH.lastW ?? -9) < .3) inp.chargeP = true; KH.lastW = T; }
    if (hit.KeyL && !KH.sub) { if (!P.ground && T - (KH.lastL ?? -9) < .45) inp.fjumpP = true; KH.lastL = T; }
  } else { inp.camT = 0; inp.chargeP = inp.fjumpP = false; }
  if (AUTORUN && LV && !LV.kh && state === 'play') {   // testing: &autorun=1 runs and jumps up a run-forward level, steering for a landing place in the air
    const here = P.standOn, nx = solids.filter(b => b.on && (b.kind === 'floor' || b.kind === 'plat') && b.s0 > P.s + .05 && b.y1 < P.y + 2).sort((u, v) => u.s0 - v.s0)[0], cx = b => (b.x0 + b.x1) / 2;
    if (P.ground) { AUTOT = null; WALKTO = [P.s + 4, nx && nx.s0 - P.s < 6 ? clamp(cx(nx), (here && here.x0 || -3) + .5, (here && here.x1 || 3) - .5) : here && here.x0 !== undefined ? cx(here) : P.x]; const stepUp = nx && nx.y1 - P.y <= .36 && nx.s0 - (here && here.s1 !== undefined ? here.s1 : P.s) < .05; inp.jump = false; const e1 = here && here.s1 !== undefined ? here.s1 : P.s + 9, gap = nx && nx.s0 - e1 > .05; if (nx && !stepUp && (gap ? P.s > e1 - .75 : nx.s0 - P.s < .9)) { inp.jump = true; inp.jumpP = true; AUTOT = nx; AUTOJ = T; } else if (Math.abs(P.vs) < 1 && T > 1) { hit.KeyK = true; if ((AUTOS += 1 / 60) > 1.5) { AUTOS = 0; inp.jump = true; inp.jumpP = true; AUTOJ = T; } } else AUTOS = 0; }
    else { if (AUTOT) WALKTO = [AUTOT.s0 + Math.min(1.6, (AUTOT.s1 - AUTOT.s0) / 2), cx(AUTOT)]; inp.jump = P.vy > 0; }
  }
  if (WALKTO) { const ds = WALKTO[0] - P.s, dx = WALKTO[1] - P.x, d = Math.hypot(ds, dx); if (d > .5) { const c = Math.cos(cam.yaw), sn = Math.sin(cam.yaw), us = ds / d, ux = dx / d; inp.z = us * c + ux * sn; inp.x = -us * sn + ux * c; } else inp.x = inp.z = 0; }   // testing: &walkto=s,x
}
let WALKTO = null, AUTOFIGHT = null, AUTOK = new URLSearchParams(location.search).get('autok'), AUTORUN = new URLSearchParams(location.search).get('autorun'), AUTOT = null, AUTOJ = -9, AUTOS = 0;

// ---- touch: a floating stick under the left thumb, JUMP / SPIN / FIRE under the right ----
// the buttons press the same keys/hit slots as the keyboard (TJump, TSpin, TFire), so the game reads them like any other key
let IS_TOUCH = false;
const stick = { id: null, ox: 0, oy: 0, x: 0, z: 0 };
const touchEl = document.getElementById('touch'), stickEl = document.getElementById('stick'), knobEl = stickEl.firstElementChild;
const btnTouch = {};   // touch id -> button element
function setTouch(on) {
  if (IS_TOUCH === on) return;
  IS_TOUCH = on; document.body.classList.toggle('touch', on);
}
function stickHome() { stickEl.style.left = 'calc(max(4vw, env(safe-area-inset-left)) + var(--sd) / 2 + 8px)'; stickEl.style.top = 'calc(100% - max(6vh, env(safe-area-inset-bottom)) - var(--sd) / 2)'; }
function stickMove(cx, cy) {
  const rad = stickEl.offsetWidth * .5 || 60;
  let dx = cx - stick.ox, dy = cy - stick.oy; const d = Math.hypot(dx, dy);
  if (d > rad) { dx *= rad / d; dy *= rad / d; }
  knobEl.style.transform = `translate(${dx}px,${dy}px)`;
  const dz = v => { const a = Math.abs(v); return a < .18 ? 0 : Math.sign(v) * Math.min(1, (a - .18) / .62); };
  stick.x = dz(dx / rad); stick.z = dz(-dy / rad);
}
function touchReset() {
  stick.id = null; stick.x = stick.z = 0; stickEl.classList.remove('on'); knobEl.style.transform = ''; stickHome();
  for (const id in btnTouch) { const b = btnTouch[id]; keys[b.dataset.k] = false; b.classList.remove('on'); delete btnTouch[id]; }
}
function goFullscreen() {
  const d = document.documentElement, rq = d.requestFullscreen || d.webkitRequestFullscreen;
  if (!rq || document.fullscreenElement || document.webkitFullscreenElement) return;
  try { const p = rq.call(d, { navigationUI: 'hide' }); if (p && p.catch) p.catch(() => {}); } catch (e) { } // either way up
}
touchEl.addEventListener('touchstart', e => {
  e.preventDefault(); initAudio();
  for (const t of e.changedTouches) {
    const b = t.target.closest && t.target.closest('.tb');
    if (b) { btnTouch[t.identifier] = b; b.classList.add('on'); keys[b.dataset.k] = true; hit[b.dataset.k] = true; continue; }
    if (t.target.closest && t.target.closest('#tPause')) { pause(true); touchReset(); return; }
    if (stick.id === null && t.clientX < innerWidth * .55) {
      stick.id = t.identifier; stick.ox = t.clientX; stick.oy = t.clientY;
      stickEl.style.left = t.clientX + 'px'; stickEl.style.top = t.clientY + 'px'; stickEl.classList.add('on'); stickMove(t.clientX, t.clientY);
    }
  }
}, { passive: false });
touchEl.addEventListener('touchmove', e => {
  e.preventDefault();
  for (const t of e.changedTouches) if (t.identifier === stick.id) stickMove(t.clientX, t.clientY);
}, { passive: false });
function touchEnd(e) {
  e.preventDefault();
  for (const t of e.changedTouches) {
    if (t.identifier === stick.id) { stick.id = null; stick.x = stick.z = 0; stickEl.classList.remove('on'); knobEl.style.transform = ''; stickHome(); }
    const b = btnTouch[t.identifier];
    if (b) { delete btnTouch[t.identifier]; if (!Object.values(btnTouch).includes(b)) { keys[b.dataset.k] = false; b.classList.remove('on'); } }
  }
}
touchEl.addEventListener('touchend', touchEnd, { passive: false });
touchEl.addEventListener('touchcancel', touchEnd, { passive: false });
// any touch switches the game to touch mode; a real key press switches it back
addEventListener('touchstart', () => setTouch(true), { passive: true, capture: true });
addEventListener('touchend', () => { initAudio(); if (IS_TOUCH) goFullscreen(); }, { passive: true });
addEventListener('keydown', e => { if (!e.code.startsWith('Audio') && !e.code.startsWith('Media')) setTouch(false); }, true);
setTouch(matchMedia('(pointer: coarse)').matches);
stickHome();
let touchUIOn = false;
function updateTouchUI() {
  const on = IS_TOUCH && (state === 'play' || state === 'dying' || state === 'win');
  if (on !== touchUIOn) { touchUIOn = on; touchEl.classList.toggle('on', on); if (!on) touchReset(); }
  if (!on) return;
  const rk = cheats.ammo ? '∞' : String(gs.rockets), re = document.getElementById('tRk'); if (re.textContent !== rk) re.textContent = rk;
}

