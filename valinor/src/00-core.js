'use strict';
// =====================================================================
//  CORE
// =====================================================================
const TAU = Math.PI * 2;
let R = 50, Y0 = 0, CIRC = TAU * R, CX = 0, CZ = 0;   // current ring: radius, walkway height and centre (set per level)
let STRAIGHT = false;   // straight levels unroll the ring into a straight road heading north (+z); only Minas Tirith's ramparts curve
const V3 = THREE.Vector3, UPV = new V3(0, 1, 0);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const approach = (a, b, d) => a < b ? Math.min(a + d, b) : Math.max(a - d, b);
const easeOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const easeIn = t => Math.pow(clamp(t, 0, 1), 2);
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hsh = (a, b, c) => { const h = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return h - Math.floor(h); };
const C = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

// track space: s = arc distance along the rampart, x = lateral (+ = inward, towards the city), y = height
// on a straight level the same (s, x) frame is laid out flat: s runs along +z, and x (inward) along -x, so the road
// looks exactly like the ring at its starting point, just without the bend
function tw(s, x, y, out) { out = out || new V3(); if (CURVE) { const c = curveAt(s); return out.set(CX + R + c[0] - x * Math.cos(c[2]), y + Y0, CZ + c[1] - x * Math.sin(c[2])); } if (STRAIGHT) return out.set(CX + R - x, y + Y0, CZ + s); const th = s / R, r = R - x; return out.set(CX + Math.cos(th) * r, y + Y0, CZ + Math.sin(th) * r); }
function toTrack(v) { if (CURVE) return curveFind(v); if (STRAIGHT) return { s: v.z - CZ, x: R - (v.x - CX), y: v.y - Y0 }; const dx = v.x - CX, dz = v.z - CZ; let s = Math.atan2(dz, dx) * R; if (s < -25) s += CIRC; return { s, x: R - Math.hypot(dx, dz), y: v.y - Y0 }; }
const trackAng = s => CURVE ? curveAt(s)[2] : STRAIGHT ? 0 : s / R;   // which way the road faces at s
// a winding road (L.curve: which way it heads at each s, 0 being straight on): its centre line worked out a metre at a time. tw, place and toTrack follow it,
// so a level built along s and x in the usual way bends and winds without knowing it (the Ford race: the road through the woods)
let CURVE = null; const CV = [0, 0, 0];
function buildCurve(fn, s0 = -200, s1 = 1600) {
  const n = s1 - s0 + 1, X = new Float64Array(n), Z = new Float64Array(n), A = new Float64Array(n); for (let i = 0; i < n; i++) A[i] = fn(s0 + i);
  for (let i = 1; i < n; i++) { const a = (A[i - 1] + A[i]) / 2; X[i] = X[i - 1] - Math.sin(a); Z[i] = Z[i - 1] + Math.cos(a); }
  const ox = X[-s0], oz = Z[-s0]; for (let i = 0; i < n; i++) { X[i] -= ox; Z[i] -= oz; } return { s0, n, X, Z, A };
}
function curveAt(s) {
  const C = CURVE, f = clamp(s - C.s0, 0, C.n - 1.0001), i = f | 0, u = f - i, e = s - C.s0 - f, a = C.A[i] + (C.A[i + 1] - C.A[i]) * u;
  CV[0] = C.X[i] + (C.X[i + 1] - C.X[i]) * u - Math.sin(a) * e; CV[1] = C.Z[i] + (C.Z[i + 1] - C.Z[i]) * u + Math.cos(a) * e; CV[2] = a; return CV;
}
function curveFind(v) {   // (the nearest point of the centre line, then how far along and across from it)
  const C = CURVE, lx = v.x - CX - R, lz = v.z - CZ; let best = 1e18, bi = 0;
  for (let i = 0; i < C.n; i += 4) { const d = (C.X[i] - lx) ** 2 + (C.Z[i] - lz) ** 2; if (d < best) { best = d; bi = i; } }
  for (let i = Math.max(0, bi - 4), e = Math.min(C.n - 1, bi + 4); i <= e; i++) { const d = (C.X[i] - lx) ** 2 + (C.Z[i] - lz) ** 2; if (d < best) { best = d; bi = i; } }
  const a = C.A[bi], dx = lx - C.X[bi], dz = lz - C.Z[bi]; return { s: C.s0 + bi - dx * Math.sin(a) + dz * Math.cos(a), x: -(dx * Math.cos(a) + dz * Math.sin(a)), y: v.y - Y0 };
}
function place(o, s, x, y, h = 0) { tw(s, x, y, o.position); o.rotation.set(0, -(trackAng(s) + h), 0); }
const _a = new V3(), _b = new V3(), _c = new V3(), _d = new V3(), _g = new V3();

