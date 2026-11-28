'use strict';
// =====================================================================
//  RENDERER — two looks, switched in the pause menu (G):
//  HD (the default): full screen resolution, anti-aliasing, sun shadows and a glow (bloom) on everything bright.
//  RETRO: the PS1 look — a low-res picture, vertices snapped to its pixel grid, dithered 15-bit colour.
// =====================================================================
const canvas = document.getElementById('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
let RETRO = (() => { try { return localStorage.getItem('siegeRunLook') === 'retro'; } catch (e) { return false; } })();
const COARSE = matchMedia('(pointer: coarse)').matches;
let RW = 320, RH = 240;
const rtOpts = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
const rtHD = renderer.capabilities.isWebGL2 && THREE.WebGLMultisampleRenderTarget ? new THREE.WebGLMultisampleRenderTarget(RW, RH, rtOpts) : new THREE.WebGLRenderTarget(RW, RH, rtOpts);
if (rtHD.samples !== undefined) rtHD.samples = 4;
const rtLo = new THREE.WebGLRenderTarget(RW, RH, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
let rt = RETRO ? rtLo : rtHD;
const SNAP = { value: new THREE.Vector2(160, 120) };
const PSCALE = { value: 200 }, PMAX = { value: 64 };
// the glow: the bright parts of the picture, shrunk to a quarter and blurred, then added back on top
const bloomA = new THREE.WebGLRenderTarget(8, 8, rtOpts), bloomB = new THREE.WebGLRenderTarget(8, 8, rtOpts);
const QUAD_VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const brightMat = new THREE.ShaderMaterial({
  uniforms: { tDiffuse: { value: null }, uCut: { value: .62 } }, vertexShader: QUAD_VS, depthTest: false, depthWrite: false,
  // what's brightly coloured shines: fire, lava, lanterns, sabers. White and grey things (robes, marble, pale stone) don't,
  // however bright they are, and neither do mid colours like grass
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uCut; varying vec2 vUv;
    void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb; float hi=max(c.r,max(c.g,c.b)), lo=min(c.r,min(c.g,c.b)); float b=hi-lo*.45; gl_FragColor=vec4(c*smoothstep(uCut,.95,b),1.); }`,
});
const blurMat = new THREE.ShaderMaterial({
  uniforms: { tDiffuse: { value: null }, uDir: { value: new THREE.Vector2() } }, vertexShader: QUAD_VS, depthTest: false, depthWrite: false,
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uDir; varying vec2 vUv;
    void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb*.227;
      c+=(texture2D(tDiffuse,vUv+uDir*1.385).rgb+texture2D(tDiffuse,vUv-uDir*1.385).rgb)*.316;
      c+=(texture2D(tDiffuse,vUv+uDir*3.231).rgb+texture2D(tDiffuse,vUv-uDir*3.231).rgb)*.07;
      gl_FragColor=vec4(c,1.); }`,
});
const scene = new THREE.Scene();
const FOG = new THREE.Color(0x2c1a48);
scene.fog = new THREE.Fog(FOG.getHex(), 40, 290);
const camera = new THREE.PerspectiveCamera(64, 4 / 3, 0.2, 1700);

const post = new THREE.ShaderMaterial({
  uniforms: { tDiffuse: { value: rt.texture }, tBloom: { value: bloomA.texture }, uBloomK: { value: 1 }, uHD: { value: RETRO ? 0 : 1 }, uRes: { value: new THREE.Vector2(RW, RH) }, uFlash: { value: 0 }, uIris: { value: 1e4 }, uIrisC: { value: new THREE.Vector2(160, 120) }, uFade: { value: 0 } },
  vertexShader: QUAD_VS,
  fragmentShader: `uniform sampler2D tDiffuse, tBloom; uniform vec2 uRes, uIrisC; uniform float uFlash, uIris, uFade, uHD, uBloomK; varying vec2 vUv;
    float b2(vec2 a){ a=floor(a); return fract(a.x*.5+a.y*a.y*.75); }
    float bayer4(vec2 a){ return b2(.5*a)*.25+b2(a); }
    void main(){
      vec3 c=texture2D(tDiffuse,vUv).rgb;
      if(uHD>.5) c+=texture2D(tBloom,vUv).rgb*uBloomK;
      c+=uFlash*vec3(.7,.75,1.);
      float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,uHD>.5?1.12:1.2);
      vec2 px=floor(vUv*uRes);
      if(length(px-uIrisC)>uIris) c=vec3(0.);
      c*=1.-uFade;
      vec2 q=vUv-.5; c*=1.-(uHD>.5?.42:.55)*dot(q,q);
      if(uHD>.5){ c=c/(1.+max(vec3(0.),c-.85)*.6); }   // ease the brightest bits instead of clipping them flat
      else { c+=(bayer4(px)-.5)/31.; c=floor(clamp(c,0.,1.)*31.+.5)/31.; }
      gl_FragColor=vec4(c,1.);
    }`,
  depthTest: false, depthWrite: false
});
const postScene = new THREE.Scene(), postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const postQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post); postScene.add(postQuad);
// draw one full-screen pass with a material into a target (null = the screen)
function quadPass(mat, target) { postQuad.material = mat; renderer.setRenderTarget(target); renderer.render(postScene, postCam); postQuad.material = post; }

function resize() {
  const a = innerWidth / innerHeight;
  if (RETRO) {
    if (a >= 1) { RH = 360; RW = Math.round(clamp(360 * a, 360, 840) / 2) * 2; }
    else { RW = 360; RH = Math.round(clamp(360 / a, 360, 840) / 2) * 2; } // upright phone: a tall picture
  } else {
    // the screen's own resolution, but no more than about 1440p worth of pixels (and less on phones, to keep them smooth)
    let pr = Math.min(devicePixelRatio || 1, COARSE ? 1.5 : 2);
    const cap = COARSE ? 1.6e6 : 3.7e6;
    if (innerWidth * innerHeight * pr * pr > cap) pr = Math.sqrt(cap / (innerWidth * innerHeight));
    RW = Math.round(innerWidth * pr); RH = Math.round(innerHeight * pr);
  }
  renderer.setSize(RW, RH, false); rt.setSize(RW, RH);
  bloomA.setSize(Math.max(8, RW >> 2), Math.max(8, RH >> 2)); bloomB.setSize(Math.max(8, RW >> 2), Math.max(8, RH >> 2));
  SNAP.value.set(RETRO ? RW / 2 : 1e5, RETRO ? RH / 2 : 1e5);   // HD: snap so finely that nothing moves
  PMAX.value = RETRO ? 64 : 64 * RH / 360;
  post.uniforms.uRes.value.set(RW, RH);
  // Upright, widen the view upwards and downwards so the sides don't get too narrow.
  const tallFov = (fov) => a >= 1 ? fov : 2 * Math.atan(Math.tan(fov * Math.PI / 360) / Math.sqrt(a)) * 180 / Math.PI;
  camera.fov = window.BASE_FOV = tallFov(64); mapCam.fov = tallFov(50);
  camera.aspect = RW / RH; camera.updateProjectionMatrix();
  mapCam.aspect = RW / RH; mapCam.updateProjectionMatrix();
  PSCALE.value = RH / (2 * Math.tan(camera.fov * Math.PI / 360));
  const sc = Math.min(innerWidth / RW, innerHeight / RH);
  canvas.style.width = Math.round(RW * sc) + 'px'; canvas.style.height = Math.round(RH * sc) + 'px';
  canvas.style.imageRendering = RETRO ? '' : 'auto';
}
addEventListener('resize', resize);

// PS1 look on any built-in material: snap vertices to the pixel grid (textures stay perspective-correct so stonework reads cleanly)
function ps1Compile(sh) {
  sh.uniforms.uSnap = SNAP;
  sh.vertexShader = 'uniform vec2 uSnap;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
    { vec4 sp=gl_Position; sp.xy=floor(sp.xy/sp.w*uSnap+.5)/uSnap*sp.w; gl_Position=sp; }`);
}
function ps1(m) { m.onBeforeCompile = ps1Compile; return m; }
const MATS = {};
function lam(color, o = {}) {
  const k = 'l' + color + '|' + (o.emissive || 0) + '|' + (o.side || 0) + '|' + (o.vc ? 1 : 0);
  return MATS[k] || (MATS[k] = ps1(new THREE.MeshLambertMaterial({ color, emissive: o.emissive || 0, side: o.side || THREE.FrontSide, vertexColors: !!o.vc })));
}
function bas(color, o = {}) {
  const k = 'b' + color + '|' + (o.add ? 1 : 0) + '|' + (o.op || 1) + '|' + (o.side || 0);
  return MATS[k] || (MATS[k] = ps1(new THREE.MeshBasicMaterial({ color, transparent: !!o.add || o.op < 1, opacity: o.op || 1, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: !o.add, side: o.side || THREE.FrontSide, fog: !o.add })));
}

