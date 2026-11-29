'use strict';
// =====================================================================
//  THE LOADING SCREEN, "Awakening the Trees" (ui/loading.jpg, after ui/loading-concept.jpg): from the moment Valinor opens until the map is really
//  there. Loaded at the top of <body> (not deferred, unlike the game's scripts), so it paints and moves before 1.8 MB of script runs.
//  The game tells it where loading has got to: LOAD.set(stage, fraction), LOAD.end(stage), LOAD.skip(...stages), LOAD.all(stage, promises), LOAD.hide().
//  Its bar fills by each stage's weight (measured on Stefan's laptop, see LOAD_W), eases towards where loading really is and never goes back.
//  No loading screen with ?smoke=1, ?mapshot=, ?cam= or ?noload=1 (screenshots and the smoke test see the game as before); ?play= hides it when the
//  level starts; ?loadtest=1 holds it on screen, stepping through the stages every 2 s, to look at; &prof=1 logs how long each stage took
// =====================================================================
const LOAD_STAGES = [   // [stage, what the status line says while it's the one under way]
  ['scripts', 'SINGING THE WORLD INTO BEING...'], ['files', 'RAISING THE MOUNTAINS...'], ['build', 'BUILDING THE HALLS OF THE ELDAR...'],
  ['assets', 'KINDLING THE LAMPS...'], ['board', 'UNROLLING THE MAP OF THE WEST...'], ['models', 'GATHERING THE FELLOWSHIP...']];
const LOAD_W = { scripts: 3.5, files: 11.1, build: 5.5, assets: 1.5, board: 5.7, models: 3.7 };   // (how long each stage took, in seconds, on Stefan's laptop with its graphics card (const LOAD_W = { scripts: 1, files: 1, build: 1, assets: 1, board: 1, models: 1 };   // (how long each stage takes, in seconds on Stefan's laptop: the bar's share of each)prof=1 logs them): the bar's share of each)
const LOAD = (() => {   // (times from when the page began to load)
  const q = new URLSearchParams(location.search), el = document.getElementById('loader'), t0 = 0, TEST = !!q.get('loadtest');
  const off = !el || ['smoke', 'mapshot', 'cam', 'noload'].some(k => q.get(k));
  const f = {}, took = {}, skipped = new Set(); let shown = 0, last = t0, active = !off, doneAt = 0, lastStage = '';
  for (const [s] of LOAD_STAGES) f[s] = 0;
  if (off) { if (el) el.remove(); }
  const stat = el && el.querySelector('#ldStat'), fill = el && el.querySelector('#ldFill'), pct = el && el.querySelector('#ldPct');
  const stages = () => LOAD_STAGES.filter(([s]) => !skipped.has(s));
  const target = () => { let w = 0, d = 0; for (const [s] of stages()) { w += LOAD_W[s]; d += LOAD_W[s] * f[s]; } return w ? d / w : 1; };
  const now = () => stages().find(([s]) => f[s] < 1);
  // keys and clicks do nothing to the game while it shows (and nothing can reach the game before it has loaded)
  const block = e => { if (active) e.stopImmediatePropagation(); };
  for (const ev of ['keydown', 'keyup', 'keypress', 'mousedown', 'mouseup', 'click', 'pointerdown', 'pointerup', 'wheel', 'touchstart', 'touchend', 'contextmenu']) addEventListener(ev, block, true);
  function hide() {
    if (!active) return; active = false;
    if (q.get('prof')) { let prev = 0; console.log('Valinor loading took ' + Math.round(performance.now() - t0) + ' ms: ' + LOAD_STAGES.map(([s]) => { if (skipped.has(s)) return s + ' skipped'; if (took[s] == null) return s + ' unfinished'; const d = Math.max(0, took[s] - prev); prev = Math.max(prev, took[s]); return s + ' ' + Math.round(d) + ' ms (done at ' + Math.round(took[s]) + ')'; }).join(', ')); }
    el.classList.add('gone'); setTimeout(() => el.remove(), 700);
    if (q.get('prof')) { const sec = (performance.now() / 1000).toFixed(1); setTimeout(() => { try { banner('LOADED IN ' + sec + ' S', 4); } catch (e) { } }, 800); }   // (&prof=1: how long it took, on the screen too, for timing Valinor.exe)
  }
  // the stars and the leaves (a few dozen, CSS only)
  if (!off) { const fx = el.querySelector('#ldFx'), R = Math.random;
    for (let i = 0; i < 26; i++) { const s = document.createElement('i'); s.className = 'ldSpk'; s.style.cssText = `left:${R() * 100}%;top:${R() * 62}%;width:${2 + R() * 3}px;height:${2 + R() * 3}px;animation-delay:${-R() * 5}s;animation-duration:${3 + R() * 4}s`; fx.appendChild(s); }
    for (let i = 0; i < 9; i++) { const l = document.createElement('i'), left = i % 2 === 0; l.className = 'ldLeaf ' + (left ? 'sv' : 'gd'); l.style.cssText = `left:${left ? 4 + R() * 34 : 62 + R() * 34}%;animation-delay:${-R() * 14}s;animation-duration:${10 + R() * 7}s`; fx.appendChild(l); } }
  // the bar: eases towards where loading is (at most 8% a second), never back; at 100% it holds half a second, then fades
  function tick(t) {
    if (!active) return; requestAnimationFrame(tick); const dt = Math.min(.1, (t - last) / 1000); last = t;
    let goal = target(), st = now();
    if (TEST) { const k = Math.floor((t - t0) / 2000) % (LOAD_STAGES.length + 1); st = LOAD_STAGES[k]; goal = (k + ((t - t0) % 2000) / 2000) / (LOAD_STAGES.length + 1); if (goal < shown - .5) shown = 0; }
    shown = Math.min(goal, shown + (goal >= 1 && !TEST ? .6 : .08 * (goal - shown > .25 ? 2 : 1)) * dt);   /* (all in: it runs on up, rather than keep you waiting for it) */ if (goal > shown && goal - shown < .002) shown = goal;
    const words = st ? st[1] : 'AWAKENING THE TREES...'; if (words !== lastStage) { stat.textContent = words; lastStage = words; }
    fill.style.width = (shown * 100).toFixed(1) + '%'; pct.textContent = Math.floor(shown * 100) + '%';
    if (!TEST && shown >= 1) { if (!doneAt) doneAt = t; else if (t - doneAt > 500) hide(); }
  }
  if (!off) { requestAnimationFrame(tick); setTimeout(() => { if (active && !TEST) { const st = now(); console.warn('Valinor: still loading after 120 s (stuck at ' + (st ? st[0] : 'the end') + '), so the game is shown anyway'); hide(); } }, 120000); }
  return {
    on: !off && !TEST,
    set(s, v) { if (v > f[s]) f[s] = Math.min(1, v); },
    end(s) { if (took[s] == null && !skipped.has(s)) { f[s] = 1; took[s] = performance.now() - t0; if (q.get('prof')) console.log('Valinor loading: ' + s + ' done at ' + Math.round(took[s]) + ' ms'); } },   // (took: when it ended, from the start)
    skip(...ss) { for (const s of ss) if (f[s] < 1) skipped.add(s); },
    endAll() { for (const [s] of LOAD_STAGES) if (f[s] < 1 && !skipped.has(s)) this.end(s); },
    // the stage's promises, each counted as it finishes (resolved or not); they settle as they would have without it
    all(s, ps) { let n = 0; return Promise.all(ps.map(p => Promise.resolve(p).finally(() => this.set(s, ++n / ps.length)))); },
    // a frame drawn before going on (so the status line shows before a long piece of work that holds everything up)
    frame() { return off || !active ? Promise.resolve() : new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))); },
    hide() { if (!TEST) hide(); },
    get active() { return active; },
  };
})();
