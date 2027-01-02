'use strict';
// =====================================================================
//  MAIN LOOP
// =====================================================================
function step(dt, noRender) {
  const tq0 = performance.now(); pollPad(); readInput();
  if (LV && LV.boss && (boss.state === 'intro' || boss.state === 'transform')) { inp.x = inp.z = 0; inp.jump = inp.jumpP = inp.spinP = inp.fireP = false; }   // hands off during cutscenes
  T += dt;
  const gdt = khOn() && KH.hitstop > 0 ? dt * .08 : dt; KH.hitstop -= dt;   // (a hit in Edoras freezes the moment for a blink)
  if (state === 'play') { gs.time += dt; updatePlatforms(dt); updatePlayer(gdt); }
  else if (state === 'dying') updateDying(dt);
  else if (state === 'win') updateWin(dt);
  if (state !== 'paused') {
    if (state !== 'title' && state !== 'map' && state !== 'gameover' && state !== 'complete') {
      updateCrates(dt); updateOrcs(dt); updateArrows(dt); updateRockets(dt); updateFireballs(dt); updateBalrogs(dt); updateBoss(dt); updateShelob(dt); updateLava(dt); updateNazgul(dt); updateRace(dt); updateFly(dt); updateFellowship(dt); updateHobbiton(dt); updateMordorKH(dt); updateDoom(dt); updateEagleLv(dt); updateWrath(dt); updateBel(dt); updateBelIn(dt); updateHelmsHall(dt); updateBree(dt); updateWatcher(dt); updateRivKH(dt); updatePrimeval(dt); updateArena(dt); updateDuel(dt); updateSprings(dt); updateKH(gdt);
    }
    updateDragons(dt); updateApples(); updatePhial(dt); updateLightning(dt); updateAmbient(dt); updateAtmos(dt); updateTree(dt);
    fx.update(dt); smoke.update(dt); updateFlies(dt); animHobbit(dt); poseDuelGandalf(dt); khPoseBuiltIn(dt);
    skinPlay(hob, state === 'dying' ? 'die' : LV && LV.fall && state === 'play' ? 'jump' : !P.ground && P.glide ? 'fly' : !P.ground && P.airT > .1 ? 'jump' : P.spinT > 0 || (LV && LV.duel && duel.atk) ? 'attack' : Math.hypot(P.vs, P.vx) > 1 ? 'walk' : 'idle');
    updateSkins(dt); khAfterSkins(); if (LV && LV.fall && KH.boss && KH.boss.state !== 'die') fallBones(KH.boss);
  }
  updateCamera(state === 'paused' ? 0 : dt); if (DEBUG_CAM) { camera.position.copy(DEBUG_CAM.p); camera.lookAt(DEBUG_CAM.l); }
  updateSabers(state === 'paused' ? 0 : dt);
  updateLights(); updateHUD(dt); updateTouchUI();
  const onMap = state === 'map' || state === 'title'; if (onMap) updateMap(dt); else if (mapUIOn) { mapUIOn = false; mapUI.classList.remove('on'); } updateIris(dt); musicTick();
  for (const k in hit) hit[k] = false; const tq1 = performance.now(); FPSM.logic = (FPSM.logic || 0) + tq1 - tq0;
  if (!noRender) {
    skyMesh.position.copy(camera.position); clouds.position.copy(camera.position); starPts.position.copy(camera.position);
    if (!RETRO && !onMap) updateSun(LV && LV.arena ? _sunP.set(CX, Y0, CZ).lerp(tw(P.s, P.x, P.y), .5) : tw(P.s, P.x, P.y, _sunP));
    if (AOFF.includes('sh')) renderer.shadowMap.enabled = false;
    gfxFrame(dt, onMap);   // (src/60-graphics.js)
    renderer.setRenderTarget(rt); renderer.render(onMap ? mapScene : scene, onMap ? mapCam : camera);
    if (!RETRO) gfxRays(onMap);   // (the sunbeams, onto the picture before its glow: src/60-graphics.js)
    if (!RETRO && !AOFF.includes('bloom')) {
      post.uniforms.uBloomK.value = onMap ? .3 : ENV_BLOOM;
      brightMat.uniforms.tDiffuse.value = rt.texture; quadPass(brightMat, bloomA);
      const d = blurMat.uniforms.uDir.value, bw = bloomA.width, bh = bloomA.height;
      for (const k of [1, 2]) {
        blurMat.uniforms.tDiffuse.value = bloomA.texture; d.set(k / bw, 0); quadPass(blurMat, bloomB);
        blurMat.uniforms.tDiffuse.value = bloomB.texture; d.set(0, k / bh); quadPass(blurMat, bloomA);
      }
    }
    renderer.setRenderTarget(null); renderer.render(postScene, postCam); FPSM.rend = (FPSM.rend || 0) + performance.now() - tq1;
  }
}
let last = performance.now(), DEBUG_CAM = null;   // DEBUG_CAM { p, l }: a fixed camera, for testing
let OBJN = 0; function frame(now) {
  requestAnimationFrame(frame);
  fpsTick((now - last) / 1000); renderer.info.autoReset = false; FPSM.calls = renderer.info.render.calls; FPSM.tris = renderer.info.render.triangles; renderer.info.reset(); const dt = clamp((now - last) / 1000, 0, .05); last = now;
  step(dt);
}

resize();
