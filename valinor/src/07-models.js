'use strict';
// =====================================================================
//  MODELS
// =====================================================================
// Gandalf the White: robes, a mane of white hair, a long beard and his staff (fireworks come out of the top of it)
function makeGandalf() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const ROBE = lam(0xf2f2f8, { emissive: 0x1c1c26 }), ROBE2 = lam(0xd6d8e6, { emissive: 0x141420, side: THREE.DoubleSide }), SKIN = lam(0xf0c8a0), HAIR = lam(0xf6f6fc, { emissive: 0x2c2c36 });
  const SILV = lam(0xc8ccd8, { emissive: 0x202030 }), BOOT = lam(0x5a5462), STAFF = lam(0xf0ead8, { emissive: 0x201c14 });
  const mkLeg = sx => { const g = new THREE.Group(); g.position.set(sx * .13, .52, 0); body.add(g); part(GEO.cylT, ROBE2, g, 0, 0, 0, .11, .36, .11); part(GEO.sph, BOOT, g, 0, -.42, .07, .13, .09, .22); return g; };
  const legL = mkLeg(1), legR = mkLeg(-1);
  part(new THREE.CylinderGeometry(.24, .4, .62, 9), ROBE, body, 0, .6, 0);
  part(GEO.sph, ROBE, body, 0, 1.0, 0, .29, .33, .24);
  part(GEO.cyl, SILV, body, 0, .82, 0, .27, .06, .23);
  part(GEO.box, SILV, body, 0, .82, .22, .09, .09, .03);
  const cloak = new THREE.Group(); cloak.position.set(0, 1.24, -.15); body.add(cloak);
  part(GEO.box, ROBE2, cloak, 0, -.46, -.03, .58, .92, .04);
  const mkArm = sx => {
    const g = new THREE.Group(); g.position.set(sx * .33, 1.17, 0); body.add(g);
    part(GEO.cylT, ROBE, g, 0, 0, 0, .085, .3, .085);
    part(new THREE.CylinderGeometry(.09, .16, .18, 7), ROBE, g, 0, -.33, 0);
    part(GEO.sph, SKIN, g, 0, -.42, 0, .075, .075, .075); return g;
  };
  const armL = mkArm(1), armR = mkArm(-1);
  // the staff: gnarled white wood with a crystal at the head
  const staff = new THREE.Group(); staff.position.set(0, -.42, .04); armR.add(staff);
  part(GEO.cyl, STAFF, staff, 0, .25, 0, .04, 1.9, .04);
  part(GEO.ico, STAFF, staff, 0, 1.22, 0, .1, .14, .1);
  for (let k = 0; k < 3; k++) { const p = part(GEO.cone, STAFF, staff, Math.cos(k * 2.1) * .07, 1.32, Math.sin(k * 2.1) * .07, .025, .16, .025); p.rotation.set(Math.sin(k * 2.1) * .5, 0, -Math.cos(k * 2.1) * .5); }
  const tip = part(GEO.ico, bas(0xeaf6ff), staff, 0, 1.33, 0, .07, .09, .07);
  const tipGlow = glowSprite(0xcfe8ff, .55, .8); tipGlow.position.y = 1.33; staff.add(tipGlow);
  const head = new THREE.Group(); head.position.set(0, 1.52, 0); body.add(head);
  part(GEO.sph, SKIN, head, 0, 0, 0, .24, .26, .24);
  part(GEO.sph, HAIR, head, 0, .1, -.04, .27, .22, .27);
  const locks = [[.2, -.05, -.1], [-.2, -.05, -.1], [.15, -.2, -.14], [-.15, -.2, -.14], [0, -.12, -.22], [.1, -.32, -.18], [-.1, -.32, -.18], [0, -.3, -.24], [.23, .08, -.02], [-.23, .08, -.02]];
  locks.forEach(([x, y, z]) => part(GEO.ico, HAIR, head, x, y, z, .12, .14, .11));
  const beard = part(GEO.cone, HAIR, head, 0, -.36, .14, .19, .52, .13); beard.rotation.x = Math.PI - .25;
  for (const sx of [1, -1]) part(GEO.ico, HAIR, head, sx * .1, -.15, .2, .09, .07, .06);
  const eyes = [], pupils = [];
  for (const sx of [1, -1]) {
    eyes.push(part(GEO.sph, bas(0xffffff), head, sx * .085, .04, .2, .065, .075, .05));
    pupils.push(part(GEO.sph, bas(0x16285a), head, sx * .082, .035, .24, .032, .04, .02));
    part(GEO.box, HAIR, head, sx * .09, .13, .21, .11, .035, .04).rotation.z = sx * -.2;
  }
  part(GEO.sph, SKIN, head, 0, -.03, .24, .045, .07, .05);
  const swirl = new THREE.Mesh(new THREE.CylinderGeometry(.85, .6, 1.5, 10, 1, true), new THREE.MeshBasicMaterial({ map: TX.swirl, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, color: 0xd8ecff }));
  swirl.position.y = .8; swirl.visible = false; root.add(swirl);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(.45, 10), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
  scene.add(root);
  const meshes = []; root.traverse(o => { if (o.isMesh && o !== swirl && !eyes.includes(o) && !pupils.includes(o)) { o.userData.mat = o.material; meshes.push(o); } });
  const M = { root, body, legL, legR, armL, armR, head, cloak, eyes, pupils, swirl, shadow, meshes, staff, tip, tipGlow, ph: 0, blink: 2 };
  addSkin(M, HERO, body, body, HERO === 'sora' ? [] : [staff]); return M;   // (Sora: his own model in Gandalf's place, staff and all)
}
// Shadowfax, lord of all horses: no saddle, no bridle
function makeHorse() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const COAT = lam(0xeeeef4, { emissive: 0x14141c }), SHADE = lam(0xc8cad6, { emissive: 0x101018 }), MANE = lam(0xdcdeea, { emissive: 0x24242e, side: THREE.DoubleSide }), HOOF = lam(0x4a4248), DARK = bas(0x101014);
  part(GEO.sph, COAT, body, 0, 1.5, 0, .38, .44, 1.0);
  part(GEO.sph, COAT, body, 0, 1.56, .68, .39, .5, .46);
  part(GEO.sph, COAT, body, 0, 1.58, -.68, .42, .48, .5);
  const neck = new THREE.Group(); neck.position.set(0, 1.76, .92); neck.rotation.x = .5; body.add(neck);
  part(new THREE.CylinderGeometry(.14, .25, 1, 8), COAT, neck, 0, .5, .02, 1, 1.05, 1.35);
  for (let i = 0; i < 7; i++) part(GEO.box, MANE, neck, 0, .05 + i * .15, -.26 + i * .02, .05, .2, .26).rotation.x = -.45;
  const head = new THREE.Group(); head.position.set(0, 1.02, .04); head.rotation.x = 1.75; neck.add(head);
  part(GEO.sph, COAT, head, 0, .02, 0, .16, .2, .19);
  part(new THREE.CylinderGeometry(.1, .15, 1, 8), COAT, head, 0, .33, .03, 1, .52, 1.05);
  part(GEO.sph, SHADE, head, 0, .6, .05, .11, .1, .13);
  for (const sx of [1, -1]) {
    part(GEO.cone, COAT, head, sx * .08, -.1, -.15, .045, .2, .035).rotation.x = -.5;
    part(GEO.sph, DARK, head, sx * .14, .1, .06, .035, .045, .035);
    part(GEO.sph, DARK, head, sx * .05, .66, .12, .022, .02, .02);
  }
  part(GEO.ico, MANE, head, 0, -.08, -.17, .08, .12, .07);
  const tail = new THREE.Group(); tail.position.set(0, 1.78, -1.12); body.add(tail);
  for (let i = 0; i < 5; i++) part(GEO.box, MANE, tail, 0, -.12 - i * .17, -.08 - i * .07, .07, .26, .2 - i * .015).rotation.x = .3;
  // legs: upper and lower segments with a joint each, so they can fold in a gallop
  const legs = [[.22, 1.3, .7, 1], [-.22, 1.3, .7, 1], [.23, 1.36, -.72, -1], [-.23, 1.36, -.72, -1]].map(([x, y, z, front]) => {
    const up = new THREE.Group(); up.position.set(x, y, z); body.add(up);
    const ul = front > 0 ? .64 : .7;
    part(GEO.cylT, COAT, up, 0, 0, 0, front > 0 ? .1 : .14, ul, front > 0 ? .11 : .15);
    const lo = new THREE.Group(); lo.position.y = -ul; up.add(lo);
    part(GEO.sph, SHADE, lo, 0, 0, 0, .065, .07, .065);
    part(GEO.cylT, SHADE, lo, 0, 0, 0, .05, .6, .05);
    part(GEO.cyl, HOOF, lo, 0, -.63, .02, .07, .1, .08);
    return { up, lo, front };
  });
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 14), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
  root.visible = false; shadow.visible = false; scene.add(root);
  const H = { root, body, neck, head, tail, legs, shadow, ph: 0 }; addSkin(H, 'horse', body, root); return H;   // with your own model, Battle for Middle-earth's Shadowfax
}
const CHAR = lam(0x1a1414);

function makeOrc(type) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const pal = ORC_PAL, SK = lam(type === 'archer' ? pal.ska : pal.sk), AR = lam(pal.ar), LE = lam(pal.le), MET = lam(pal.met);
  body.scale.setScalar(pal.sc);
  const mkLeg = sx => { const g = new THREE.Group(); g.position.set(sx * .17, .5, 0); body.add(g); part(GEO.cylT, LE, g, 0, 0, 0, .12, .44, .12); part(GEO.box, MET, g, 0, -.47, .06, .16, .1, .28); return g; };
  const legL = mkLeg(1), legR = mkLeg(-1);
  part(GEO.sph, AR, body, 0, .86, -.02, .38, .36, .3);
  part(GEO.box, LE, body, 0, .58, 0, .5, .14, .34);
  for (const sx of [1, -1]) part(GEO.sph, MET, body, sx * .38, 1.08, 0, .17, .13, .17);
  const head = new THREE.Group(); head.position.set(0, 1.2, .12); body.add(head);
  part(GEO.sph, SK, head, 0, 0, 0, .25, .23, .25);
  part(GEO.box, SK, head, 0, -.13, .09, .3, .13, .22);
  for (const sx of [1, -1]) {
    part(GEO.cone, bas(0xf0e8c8), head, sx * .09, -.06, .21, .03, .09, .03);
    const e = part(GEO.cone, SK, head, sx * .27, .05, -.02, .06, .24, .06); e.rotation.z = -sx * 1.2;
    part(GEO.sph, bas(0xffdd22), head, sx * .09, .05, .21, .05, .035, .03);
    const eg = glowSprite(0xffc020, .4, .8); eg.position.set(sx * .09, .05, .25); head.add(eg);
  }
  part(GEO.sph, MET, head, 0, .1, -.03, .28, .17, .28);
  part(GEO.cone, MET, head, 0, .32, -.03, .06, .2, .06);
  const mkArm = sx => { const g = new THREE.Group(); g.position.set(sx * .44, 1.0, 0); body.add(g); part(GEO.cylT, SK, g, 0, 0, 0, .09, .52, .09); part(GEO.sph, SK, g, 0, -.56, 0, .1, .1, .1); return g; };
  const armL = mkArm(1), armR = mkArm(-1);
  if (type === 'archer') { const bow = part(new THREE.TorusGeometry(.45, .03, 4, 10, Math.PI), LE, armL, 0, -.56, .1); bow.rotation.set(0, Math.PI / 2, Math.PI / 2); }
  else { part(GEO.box, lam(0xb8bcc8), armR, 0, -.58, .38, .05, .1, .72); part(GEO.box, LE, armR, 0, -.58, .02, .08, .08, .14); }
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(.5, 8), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
  scene.add(root);
  const M = { root, body, legL, legR, armL, armR, head, shadow }; addSkin(M, 'orc', body, root); return M;
}

// --- shared model helpers: faceted rocks, rough limbs, tapered chains, bat wings ---
function rockGeo(jit = .16, seed = 0, detail = 1) {
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + (hsh(x * 3.1 + seed, y * 2.7, z * 3.3) - .5) * 2 * jit; p.setXYZ(i, x * k, y * k, z * k); }
  g.computeVertexNormals(); return g;
}
function limbGeo(rTop, rBot, jit, seed = 0) {
  const g = new THREE.CylinderGeometry(rTop, rBot, 1, 7, 4).toNonIndexed(), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + (hsh(x * 4 + seed, y * 5, z * 4) - .5) * 2 * jit; p.setX(i, x * k); p.setZ(i, z * k); }
  g.computeVertexNormals(); return g;
}
const GEO_TAPER = new THREE.CylinderGeometry(.72, 1, 1, 7);
const GEO_CYLZ = new THREE.CylinderGeometry(1, 1, 1, 6).rotateX(Math.PI / 2).translate(0, 0, .5);
const GEO_CONEZ = new THREE.ConeGeometry(1, 1, 6).rotateX(Math.PI / 2).translate(0, 0, .5);
const _w = new V3(), _d2 = new V3();
function chain(parent, pts, radii, mat, tipMat) {
  for (let i = 0; i < pts.length - 1; i++) { const m = new THREE.Mesh(GEO_TAPER, mat); setLimb(m, pts[i], pts[i + 1], radii[i]); parent.add(m); }
  if (tipMat) {
    const a = pts[pts.length - 2], b = pts[pts.length - 1], dir = b.clone().sub(a).normalize(), r = radii[radii.length - 1] * .72;
    const c = new THREE.Mesh(GEO.cone, tipMat); c.position.copy(b).addScaledVector(dir, r * 2); c.quaternion.setFromUnitVectors(UPV, dir); c.scale.set(r, r * 4, r); parent.add(c);
  }
}
function glowSprite(col, s, op = 1) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, color: col, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: op })); sp.scale.setScalar(s); return sp; }
// membrane wing rebuilt every frame from an arm, a wrist and finger bones, with scalloped edges between the fingers
class BatWing {
  constructor(parent, o) {
    this.o = o; this.g = new THREE.Group(); parent.add(this.g);
    const n = o.fingers.length;
    this.pos = new Float32Array((2 * n + 2) * 9);
    this.geo = new THREE.BufferGeometry(); this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    this.mem = new THREE.Mesh(this.geo, o.mat); this.mem.frustumCulled = false; this.g.add(this.mem);
    this.bones = []; for (let i = 0; i < n + 2; i++) { const m = new THREE.Mesh(GEO_TAPER, o.boneMat); this.g.add(m); this.bones.push(m); }
    this.claw = new THREE.Mesh(GEO.cone, o.boneMat); this.g.add(this.claw);
    this.P = Array.from({ length: n + 4 }, () => new V3());
    this.update(0, 0);
  }
  update(flap, fold) {
    const o = this.o, n = o.fingers.length, a = flap * o.amp, a2 = flap * o.amp * 1.35, a3 = flap * o.amp * 1.7, fl = 1 - fold * .6;
    const S = this.P[0].set(0, 0, 0);
    const E = this.P[1].set(Math.cos(a) * o.L1, Math.sin(a) * o.L1, o.L1 * .3);
    const W = this.P[2].set(E.x + Math.cos(a2) * o.L2 * fl, E.y + Math.sin(a2) * o.L2 * fl, E.z - o.L2 * (.05 + fold * .4));
    const F = [];
    for (let i = 0; i < n; i++) { const [len0, th] = o.fingers[i], len = len0 * fl; F.push(this.P[3 + i].set(W.x + Math.cos(th) * Math.cos(a3) * len, W.y + Math.sin(a3) * Math.cos(th) * len * .9, W.z + Math.sin(th) * len)); }
    const B = this.P[3 + n].set(0, -o.back * .1, -o.back);
    const tri = [S, E, W], mid = (p, q, k) => new V3().addVectors(p, q).multiplyScalar(.5).lerp(W, k);
    for (let i = 0; i < n - 1; i++) { const m = mid(F[i], F[i + 1], .28); tri.push(W, F[i], m, W, m, F[i + 1]); }
    const mb = mid(F[n - 1], B, .22); tri.push(W, F[n - 1], mb, W, mb, B, W, B, S);
    for (let i = 0; i < tri.length; i++) { this.pos[i * 3] = tri[i].x; this.pos[i * 3 + 1] = tri[i].y; this.pos[i * 3 + 2] = tri[i].z; }
    this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals();
    const r = o.boneR;
    setLimb(this.bones[0], S, E, r); setLimb(this.bones[1], E, W, r * .8);
    for (let i = 0; i < n; i++) setLimb(this.bones[2 + i], W, F[i], r * .4);
    _w.subVectors(W, E).normalize().add(_d2.set(0, .8, .4)).normalize();
    this.claw.position.copy(W).addScaledVector(_w, r * 1.5); this.claw.quaternion.setFromUnitVectors(UPV, _w); this.claw.scale.set(r * .7, r * 3.5, r * .7);
  }
}

let DRM = null;
function dragonMats() {
  return DRM || (DRM = {
    sc: ps1(new THREE.MeshLambertMaterial({ map: TX.scales })), be: ps1(new THREE.MeshLambertMaterial({ map: TX.belly })),
    horn: lam(0x1c1412), bone: lam(0xe8dcc0), eye: bas(0xffe040), throat: bas(0xff7a20),
    mem: ps1(new THREE.MeshLambertMaterial({ color: 0x3a0e0c, emissive: 0x1a0404, side: THREE.DoubleSide })),
  });
}
function makeDragon() {
  const M = dragonMats(), root = new THREE.Group();
  // body: scaled chest, armoured belly, haunches and a ridge of spines
  part(rockGeo(.08, 1), M.sc, root, 0, .05, .5, 1.15, 1.0, 1.7);
  part(GEO.sph, M.be, root, 0, -.4, .5, .9, .65, 1.55);
  part(rockGeo(.08, 2), M.sc, root, 0, 0, -1.3, .9, .85, 1.2);
  for (let i = 0; i < 7; i++) { const sp = part(GEO.cone, M.horn, root, 0, .95 - i * .06, 1.6 - i * .55, .12, .45 - i * .03, .12); sp.rotation.x = -.6; }
  // neck rising to the head
  const neck = [];
  for (let i = 0; i < 8; i++) {
    const u = i / 7, n = part(GEO.sph, M.sc, root, 0, .35 + Math.pow(u, 1.4) * 1.5, 1.9 + u * 2.6, .6 - u * .26, .56 - u * .24, .6 - u * .22); neck.push(n);
    if (i % 2 === 0) { const s = part(GEO.cone, M.horn, n, 0, .95, 0, .25, .8, .25); s.rotation.x = -.5; }
  }
  // head: skull, long snout, brow ridges, swept-back horns, teeth and a hinged jaw
  const head = new THREE.Group(); head.position.set(0, 1.95, 4.75); root.add(head);
  part(rockGeo(.1, 3), M.sc, head, 0, 0, 0, .5, .44, .55);
  part(new THREE.CylinderGeometry(.2, .36, 1, 7), M.sc, head, 0, .02, .75, 1, 1.1, .7).rotation.x = Math.PI / 2;
  for (const sx of [1, -1]) {
    part(GEO.box, M.horn, head, sx * .2, .3, .22, .14, .08, .38).rotation.y = sx * .2;
    part(GEO.sph, M.eye, head, sx * .24, .16, .32, .08, .055, .07);
    const gl = glowSprite(0xffb020, .6); gl.position.set(sx * .27, .16, .36); head.add(gl);
    chain(head, [new V3(sx * .22, .3, -.15), new V3(sx * .35, .45, -.6), new V3(sx * .42, .52, -1.05), new V3(sx * .45, .64, -1.4)], [.11, .08, .055], M.horn, M.horn);
    chain(head, [new V3(sx * .35, .05, -.1), new V3(sx * .55, 0, -.45), new V3(sx * .62, .06, -.75)], [.07, .05], M.horn, M.horn);
    for (let k = 0; k < 4; k++) part(GEO.cone, M.bone, head, sx * (.12 + k * .025), -.14, 1.15 - k * .2, .035, .14, .035).rotation.x = Math.PI;
  }
  const jaw = new THREE.Group(); jaw.position.set(0, -.18, .2); head.add(jaw);
  part(new THREE.CylinderGeometry(.14, .28, 1, 7), M.sc, jaw, 0, -.06, .55, 1, 1, .45).rotation.x = Math.PI / 2;
  for (const sx of [1, -1]) for (let k = 0; k < 3; k++) part(GEO.cone, M.bone, jaw, sx * (.1 + k * .025), .06, .9 - k * .2, .03, .12, .03);
  const throat = part(GEO.box, M.throat, head, 0, -.14, .6, .26, .06, .7);
  // tail with a spade tip
  const tail = [];
  for (let i = 0; i < 13; i++) { const u = i / 12; tail.push(part(GEO.sph, M.sc, root, 0, -.05 - u * .3, -2.2 - i * .55, .55 - u * .44, .5 - u * .4, .45)); }
  const spade = part(new THREE.ConeGeometry(.42, .9, 4), M.horn, root, 0, 0, 0, 1, 1, .25); spade.rotation.x = -Math.PI / 2;
  // tucked legs and claws
  for (const sx of [1, -1]) {
    part(rockGeo(.1, 4 + sx), M.sc, root, sx * .75, -.55, -1.3, .32, .55, .45);
    part(GEO.cyl, M.sc, root, sx * .8, -1.05, -1.75, .14, .6, .14).rotation.x = 1.0;
    for (let k = -1; k <= 1; k++) part(GEO.cone, M.horn, root, sx * .8 + k * .1, -1.28, -2.05, .05, .25, .05).rotation.x = -2.2;
    part(rockGeo(.1, 6 + sx), M.sc, root, sx * .6, -.6, 1.1, .22, .4, .25);
    for (let k = -1; k <= 1; k++) part(GEO.cone, M.horn, root, sx * .6 + k * .07, -1.0, 1.2, .04, .2, .04).rotation.x = Math.PI;
  }
  const wings = [1, -1].map(sx => { const w = new BatWing(root, { L1: 2.2, L2: 3.0, fingers: [[4.6, .25], [5.0, -.3], [4.6, -.8], [3.6, -1.3]], back: 3.0, amp: .85, boneR: .13, mat: M.mem, boneMat: M.horn }); w.g.position.set(sx * .8, .55, 1.0); w.g.scale.x = sx; return w; });
  scene.add(root);
  const D = { root, head, jaw, tail, neck, spade, wings, throat }; addSkin(D, 'fellbeast', root, root); return D;   // with your own model, a Nazgûl on his fell beast
}

// The Balrog, built like Hellkeep's: nearly black skin split by glowing cracks of fire, legs bent like a beast's,
// a hunched body with a ridge of spines, a long horned skull with burning eyes and a maw full of fire, ragged wings
// of shadow, a sword of flame in one hand and the whip in the other. It climbs out of the abyss beside the bridge.
const CRACK_GLSL = `
varying vec3 vHellPos;
vec3 hellHash(vec3 p) {
  p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)));
  return fract(sin(p) * 43758.5453);
}
float hellCracks(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  float d1 = 8.0, d2 = 8.0;
  for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec3 g = vec3(float(x), float(y), float(z));
    vec3 r = g + hellHash(i + g) - f;
    float d = dot(r, r);
    if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) { d2 = d; }
  }
  return 1.0 - smoothstep(0.02, 0.09, sqrt(d2) - sqrt(d1));
}`;
// dark skin that glows along a web of cracks (measured in world-sized units, so stretched limbs crack evenly)
function hellSkin(color, scale, glow) {
  const m = new THREE.MeshLambertMaterial({ color, emissive: glow, emissiveIntensity: .8 });
  m.onBeforeCompile = sh => {
    ps1Compile(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vHellPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvHellPos = position * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + CRACK_GLSL)
      .replace('vec3 totalEmissiveRadiance = emissive;', `vec3 totalEmissiveRadiance = emissive * hellCracks(vHellPos * ${scale.toFixed(2)});`);
  };
  m.customProgramCacheKey = () => 'hellskin' + scale;
  return m;
}
let BRM = null;
function balrogMats() {
  return BRM || (BRM = {
    rock: hellSkin(0x161010, 1.45, 0xff4a08),   // the skin (called rock: poseBalrog makes its cracks throb)
    horn: lam(0x1a1210), bone: lam(0x0c0806), dark: lam(0x140c0a), glow: bas(0xfff4b0), lava: bas(0xff6a10), blade: bas(0xffc070),
    eyes: bas(0xffd060), maw: bas(0xff7a20), iron: lam(0x2a2224, { emissive: 0x100404 }),
    mem: ps1(new THREE.MeshLambertMaterial({ color: 0x050303, emissive: 0x1c0402, side: THREE.DoubleSide, transparent: true, opacity: .88, depthWrite: false })),
    whip: ps1(new THREE.MeshBasicMaterial({ color: 0xffffff })),
  });
}
// a horn along a smooth curve: pale bone at the root darkening to the tip, with ridged rings
function taperedHorn(parent, pts, r0, r1) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new V3(...p))), n = 10, bone = new THREE.Color(0xc8b090), tip = new THREE.Color(0x2a1a10);
  for (let i = 0; i < n; i++) {
    const a = curve.getPoint(i / n), b = curve.getPoint((i + 1) / n), k = i / n, r = lerp(r0, r1, k), m = lam(bone.clone().lerp(tip, k * k).getHex());
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(r * .92, r, a.distanceTo(b) * 1.05, 10), m);
    seg.position.copy(a).add(b).multiplyScalar(.5); seg.quaternion.setFromUnitVectors(UPV, b.clone().sub(a).normalize()); parent.add(seg);
    if (i % 2 === 0 && i < n - 2) { const ring = new THREE.Mesh(new THREE.TorusGeometry(r * .95, r * .18, 6, 14), m); ring.position.copy(a); ring.quaternion.setFromUnitVectors(new V3(0, 0, 1), b.clone().sub(a).normalize()); parent.add(ring); }
  }
}
// a wing of shadow: bones fanning out from the shoulder with a ragged membrane between them
function shadowWing(M) {
  const wing = new THREE.Group();
  const joints = [[0, 0], [1.8, 2.6], [5.2, 3.9], [5.8, 1.2], [4.6, -1.0]];
  const outline = [[0, 0], [1.8, 2.6], [5.2, 3.9], [4.3, 2.4], [5.8, 1.2], [4.4, .4], [4.6, -1.0], [3.0, -.6], [2.1, -1.9], [.8, -1.0]];
  const shape = new THREE.Shape(); outline.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  wing.add(new THREE.Mesh(new THREE.ShapeGeometry(shape), M.mem));
  const bone = (a, b, r) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * .6, r, Math.hypot(b[0] - a[0], b[1] - a[1]), 6), M.horn); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0); m.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2; wing.add(m); };
  bone(joints[0], joints[1], .16); for (const t of joints.slice(2)) bone(joints[1], t, .09);
  part(new THREE.ConeGeometry(.1, .5, 6), M.horn, wing, joints[1][0], joints[1][1] + .3, 0).rotation.z = -.3;
  return wing;
}
const WHIP_N = 48, BAL_S = 1.6;   // the body is Hellkeep's, made 1.6 times bigger
function makeBalrog() {
  const M = balrogMats(), skin = M.rock, root = new THREE.Group();   // root: +z faces the bridge, y = 0 at the bridge's deck
  // legs, body and wings, built facing -z as in Hellkeep and turned round; the legs reach down into the abyss
  const body = new THREE.Group(); body.rotation.y = Math.PI; body.scale.setScalar(BAL_S); body.position.y = -2.6; root.add(body);
  for (const side of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(side * .75, 2.7, .15); hip.rotation.x = -.35; body.add(hip);
    part(new THREE.CylinderGeometry(.5, .36, 1.5, 10).translate(0, -.7, 0), skin, hip, 0, 0, 0).rotation.x = -.25;
    const knee = new THREE.Group(); knee.position.set(0, -1.35, -.35); knee.rotation.x = .55; hip.add(knee);
    part(new THREE.CylinderGeometry(.34, .24, 1.4, 10).translate(0, -.65, 0), skin, knee, 0, 0, 0).rotation.x = .3;
    part(new THREE.SphereGeometry(.3, 10, 8), skin, knee, 0, 0, 0);
    part(GEO_BOX, skin, knee, 0, -1.25, -.2, .55, .3, .9);
    for (const x of [-.18, 0, .18]) part(new THREE.ConeGeometry(.07, .35, 6), M.horn, knee, x, -1.32, -.72).rotation.x = -Math.PI / 2;
  }
  part(new THREE.CylinderGeometry(.9, .2, 9, 10), skin, body, 0, -2.4, .3);   // the rest of it, lost in the dark below
  const torso = new THREE.Group(); torso.position.set(0, 2.7, .1); torso.rotation.x = -.22; body.add(torso);
  part(new THREE.SphereGeometry(.85, 14, 10), skin, torso, 0, .2, 0, 1.2, .8, .9);
  part(new THREE.CylinderGeometry(1.05, .8, 1.4, 14), skin, torso, 0, .95, 0, 1, 1, .8);
  part(new THREE.SphereGeometry(1.15, 18, 14), skin, torso, 0, 1.9, -.1, 1.2, 1, .85);
  for (const side of [-1, 1]) part(new THREE.SphereGeometry(.62, 12, 10), skin, torso, side * 1.3, 2.3, .05);
  for (let i = 0; i < 7; i++) part(new THREE.ConeGeometry(.12, .6 - i * .04, 6), M.horn, torso, 0, 2.6 - i * .35, .75 + Math.sin(i * .4) * .15).rotation.x = .9;
  const wings = [-1, 1].map(side => {
    const wr = new THREE.Group(); wr.position.set(side * .7, 2.4, .75); torso.add(wr);
    const w = shadowWing(M); w.scale.x = side; wr.add(w);
    return { update(beat) { wr.rotation.set(.15, side * .3, side * (.4 + beat * .22)); } };
  });
  // the head, facing the bridge: a long horned skull, burning eyes and a jaw that drops open on a mouthful of fire
  const head = new THREE.Group(); head.position.set(0, 5.9, 2.0); root.add(head);
  const hs = new THREE.Group(); hs.scale.setScalar(BAL_S); head.add(hs);
  part(new THREE.CylinderGeometry(.45, .6, .8, 10), skin, hs, 0, -.35, -.35).rotation.x = -.6;
  part(new THREE.SphereGeometry(.55, 14, 12), skin, hs, 0, .1, 0, 1, .95, 1.15);
  part(GEO_BOX, skin, hs, 0, -.05, .55, .62, .38, .7);
  part(GEO_BOX, M.maw, hs, 0, -.24, .6, .5, .06, .55);
  for (const side of [-1, 1]) {
    part(new THREE.SphereGeometry(.08, 8, 6), M.eyes, hs, side * .24, .18, .52);
    part(GEO_BOX, skin, hs, side * .24, .3, .5, .3, .1, .25).rotation.z = side * .4;
    for (let i = 0; i < 3; i++) part(new THREE.ConeGeometry(.035, .18, 5), M.horn, hs, side * (.08 + i * .08), -.28, .82 - i * .1).rotation.x = Math.PI;
    taperedHorn(hs, [[side * .35, .4, -.05], [side * .9, .55, -.05], [side * 1.35, .85, .25], [side * 1.5, 1.3, .65], [side * 1.35, 1.7, .9]], .2, .03);
    const g = glowSprite(0xffb040, 1.4); g.position.set(side * .38, .3, .95); head.add(g);
  }
  const jaw = new THREE.Group(); jaw.position.set(0, -.32, .16); head.add(jaw);
  part(GEO_BOX, skin, jaw, 0, -.16, .72, .88, .26, 1.28);
  const mouth = glowSprite(0xff8a20, 2.4, .9); mouth.position.set(0, -.5, 1.2); head.add(mouth);
  // a crown of fire on the head and a mane of it over the shoulders and down the back
  const fires = [];
  const fire = (x, y, z, s, parent) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.fire, color: 0xffc080, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); sp.position.set(x, y + s * .35, z); parent.add(sp); fires.push({ sp, s, ph: rand(0, 6) }); };
  for (const [x, y, z, s] of [[0, 1.2, -.7, 2.4], [.9, 1.0, -.8, 1.8], [-.9, 1.0, -.8, 1.8], [0, .9, -1.3, 2.4]]) fire(x, y, z, s, head);
  for (const [x, y, z, s] of [[2.4, 5.9, .3, 2.4], [-2.4, 5.9, .3, 2.4], [1.3, 6.4, -.9, 2.2], [-1.3, 6.4, -.9, 2.2], [0, 6.5, -1.2, 3.2], [0, 5, -1.6, 2.6], [1.5, 1.9, .3, 1.8], [-1.5, 1.9, .3, 1.8], [1.2, -2.6, .4, 2.6], [-1.2, -2.6, .4, 2.6]]) fire(x, y, z, s, root);
  const halo = glowSprite(0xff4a10, 19, .38); halo.position.set(0, 5, -1.5); root.add(halo);
  scene.add(root);
  // arms (posed in world space by IK): the same cracked skin, a spiked elbow, clawed hands with curling fingers
  const arms = [0, 1].map(i => {
    const upper = new THREE.Mesh(limbGeo(.9, 1.05, .05, i * 3), skin), fore = new THREE.Mesh(limbGeo(.72, 1.0, .05, i * 3 + 1), skin);
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), skin); elbow.scale.setScalar(.95);
    part(new THREE.ConeGeometry(1, 1, 6), M.horn, elbow, 0, 0, 1.2, .26, 1.4, .26).rotation.x = Math.PI / 2;
    const fist = new THREE.Group();
    part(new THREE.SphereGeometry(1, 12, 10), skin, fist, 0, 0, .25, .95, .6, 1.05);
    const fingers = [];
    for (let k = 0; k < 4; k++) {
      const f = new THREE.Group(); f.position.set(-.6 + k * .4, -.05, 1.0); fist.add(f);
      part(GEO_CYLZ, skin, f, 0, 0, 0, .2, .2, .75);
      const f2 = new THREE.Group(); f2.position.z = .72; f.add(f2);
      part(GEO_CYLZ, skin, f2, 0, 0, 0, .17, .17, .55);
      part(GEO_CONEZ, M.horn, f2, 0, 0, .5, .12, .12, .6);
      fingers.push({ f, f2 });
    }
    const th = new THREE.Group(); th.position.set(.85, -.1, .35); th.rotation.y = .8; fist.add(th);
    part(GEO_CYLZ, skin, th, 0, 0, 0, .2, .2, .6); part(GEO_CONEZ, M.horn, th, 0, 0, .55, .13, .13, .5);
    scene.add(upper, fore, elbow, fist);
    return { upper, fore, elbow, fist, fingers, pos: new V3(), rest: new V3(), curl: .6 };
  });
  // the sword of flame, held up out of the first fist: white-hot, so it glows
  const sword = new THREE.Group(); arms[0].fist.add(sword); sword.position.set(0, .2, .55);
  part(GEO_BOX, M.iron, sword, 0, .55, 0, 1.5, .2, .26);
  part(GEO.cyl, M.iron, sword, 0, .1, 0, .12, .8, .12);
  const blade = part(GEO_BOX, M.blade, sword, 0, 3.4, 0, .42, 5.4, .1);
  part(new THREE.ConeGeometry(.21, .8, 4), M.blade, sword, 0, 6.5, 0, 1, 1, .25);
  for (let k = 0; k < 3; k++) { const g = glowSprite(0xff9a30, 2.2, .55); g.position.set(0, 1.8 + k * 1.8, 0); sword.add(g); }
  // whip: a tapering chain of segments, dark at the handle and white-hot at the tip
  const whip = new THREE.InstancedMesh(GEO.cyl, M.whip, WHIP_N - 1); whip.frustumCulled = false;
  const c = new THREE.Color(), c1 = new THREE.Color(0xff5a10), c2 = new THREE.Color(0xffe890);
  for (let k = 0; k < WHIP_N - 1; k++) { const u = k / (WHIP_N - 2); c.setHex(0x5a1406).lerp(c1, Math.min(1, u * 2)).lerp(c2, Math.max(0, u * 2 - 1)); whip.setColorAt(k, c); }
  scene.add(whip);
  const emit = [new V3(0, 8.4, 1.6), new V3(1.2, 7.6, 1.4), new V3(-1.2, 7.6, 1.4), new V3(2.4, 5.9, .4), new V3(-2.4, 5.9, .4), new V3(0, 6.4, -1.0), new V3(1.4, 6.6, -.8), new V3(-1.4, 6.6, -.8)];
  const sh = [new V3(2.3, 5.3, .65), new V3(-2.3, 5.3, .65)];   // where the arms join the shoulders
  const BAL = { root, head, jaw, mouth, wings, arms, whip, emit, fires, sh, blade }; addSkin(BAL, 'balrog', root, [root, whip, ...arms.flatMap(a => [a.upper, a.fore, a.elbow, a.fist])]); return BAL;   // the arms and whip hang off the scene, not the root
}
function setLimb(m, a, b, r) { _d.subVectors(b, a); const len = _d.length(); m.position.addVectors(a, b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(UPV, _d.divideScalar(Math.max(len, 1e-4))); m.scale.set(r, len, r); }

function makeWarn(col) {
  const g = new THREE.Group(), inner = new THREE.Group(); inner.rotation.x = -Math.PI / 2; g.add(inner);
  const ring = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 24), new THREE.MeshBasicMaterial({ color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  inner.add(ring, disc); g.userData = { ring, disc }; scene.add(g); return g;
}
function makeStrip(col) {
  const g = new THREE.Group(), inner = new THREE.Group(); inner.rotation.x = -Math.PI / 2; g.add(inner);
  const a = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .4, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  const b = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  inner.add(a, b); g.userData = { ring: a, disc: b, strip: true }; scene.add(g); return g;
}
function pulseWarn(w, u) { const d = w.userData, p = .5 + .5 * Math.sin(T * 22); d.ring.material.opacity = .35 + .5 * p; if (d.strip) d.disc.scale.set(1, u, 1); else { d.disc.scale.setScalar(Math.max(.01, u)); d.ring.scale.setScalar(1 + .08 * p); } }
function killWarn(w) { if (!w) return; scene.remove(w); w.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); }

