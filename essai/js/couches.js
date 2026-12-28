import { THREE, V3, clamp, lerp, sst } from './core.js?v=dace168b';
const has = i => { const x = Math.sin(i * 78.233 + 4.1) * 43758.5453; return x - Math.floor(x); }; let seul = 0;
export const tirage = f => { const n = f.cid || ++seul; return { v: n % 3, s: Math.floor(n / 3) & 1 ? -1 : 1, tour: (n & 1 ? 1 : -1) * (.25 + .55 * has(n % 997)), n }; };
const POSES = [
  { /* le bassin a tourné : le genou du dessus est tombé par-dessus l'autre jambe */ b: [.04, .92, .10], d: [-.04, -.50, -.20], t: [.06, .80, -.20], pG: [.06, -.95, .10], gG: [.9, .2, .5], pD: [.34, -.60, .10], gD: [1, .55, .12], mG: [.78, -.42, .05], cG: [.3, -.6, -.6], mD: [.50, -.62, .26], cD: [-.8, -.4, .1] },
  { /* sur le côté, replié comme on dort */ b: [.22, 1.18, 0], d: [.26, .02, -.12], t: [.34, .18, -.24], pG: [.30, -.66, .08], gG: [1, .5, 0], pD: [.52, -.52, .09], gD: [1, .4, -.1], mG: [.30, .40, .06], cG: [1, .1, -.1], mD: [.74, -.42, .06], cD: [.2, -.8, .4] },
  { /* sur le dos, un genou ouvert, un bras jeté plus haut que la tête, l'autre main sur le ventre */ b: [0, .34, .16], d: [-.08, -.12, -.34], t: [-.10, -.98, .10], pG: [.30, -.58, .08], gG: [1, .12, .18], pD: [-.16, -.96, .09], gD: [-.6, .2, .8], mG: [-.12, -.56, .36], cG: [.9, -.4, -.3], mD: [-.34, .52, .06], cD: [-1, .1, -.1] }
];
const AUTRE = { D: 'G', G: 'D' }, COT = ['D', 'G'], tour3 = (r, s) => [r[0], r[1] * s, r[2] * s];
const eu = new THREE.Euler(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qd = new THREE.Quaternion(), q2 = new THREE.Quaternion(), pb = V3(), pd = V3(), ph = V3(), po = V3(), e = V3(), I4 = new THREE.Matrix4(), M = new THREE.Matrix4(), MS = {};
function finale(C, z) {
  const { v, s } = C.ti, P = POSES[v], K = C.lit, X = { b: C.b0.clone(), R: [P.b, P.d, P.t].map(r => new THREE.Quaternion().setFromEuler(eu.set(...tour3(r, s), 'YXZ'))) }; X.b.z = 0; const o = C.os;
  qb.copy(X.R[0]); qd.copy(qb).multiply(X.R[1]); pb.copy(X.b); pd.copy(o.dos.position).applyQuaternion(qb).add(pb);
  for (const c of COT) { const n = s > 0 ? c : AUTRE[c], m = P['m' + n], p = P['p' + n], g = P['g' + n], k = P['c' + n]; ph.copy(o['bras' + c].position).applyQuaternion(qd).add(pd); X['m' + c] = V3(ph.x + m[0] * s * K.bras, ph.y + m[1] * K.bras, z + m[2] * K.gros); X['c' + c] = V3(k[0] * s, k[1], k[2]); ph.copy(o['cuisse' + c].position).applyQuaternion(qb).add(pb); X['p' + c] = V3(ph.x + p[0] * s * K.jambe, ph.y + p[1] * K.jambe, z + p[2] * K.gros); X['g' + c] = V3(g[0] * s, g[1], g[2]); }
  if (K.metier) K.metier(X, v, s, z, C); return X;
}
function depart(C) {
  const o = C.os, g = C.g; C.f.g.updateWorldMatrix(true, true); const X = { b: o.bassin.position.clone(), R: ['bassin', 'dos', 'tete'].map(n => o[n].quaternion.clone()) };
  for (const c of COT) { X['m' + c] = g.worldToLocal(o['main' + c].getWorldPosition(V3())); const [r, l] = C.UN['t' + c]; X['p' + c] = g.worldToLocal(o['tibia' + c].localToWorld(r.clone().multiplyScalar(l))); const s = c === 'D' ? -1 : 1; X['c' + c] = V3(s * .8, -.6, -.4); X['g' + c] = V3(s * .35, .1, 1); X['h' + c] = o['main' + c].quaternion.clone(); } return X;
}
function applique(C, A, B, k, m) {
  const o = C.os, q = sst(0, 1, k), cede = Math.sin(Math.PI * clamp(k * 1.15, 0, 1)) * (1 - q * .5), tard = sst(.25, 1, k), L = C.lit; // les genoux lâchent d'abord, puis le bassin tourne ; la tête et les mains arrivent en dernier
  o.bassin.position.lerpVectors(A.b, B.b, q); o.bassin.position.y -= .20 * L.jambe * cede; ['bassin', 'dos', 'tete'].forEach((n, i) => o[n].quaternion.slerpQuaternions(A.R[i], B.R[i], i === 2 ? tard * lerp(.75, 1, m) : q)); qb.copy(o.bassin.quaternion); qd.copy(qb).multiply(o.dos.quaternion); pb.copy(o.bassin.position); pd.copy(o.dos.position).applyQuaternion(qb).add(pb);
  for (const c of COT) { ph.copy(o['bras' + c].position).applyQuaternion(qd).add(pd); e.lerpVectors(A['m' + c], B['m' + c], tard); e.z += .10 * L.gros * Math.sin(Math.PI * m); po.lerpVectors(A['c' + c], B['c' + c], q); C.plie('b' + c, 'a' + c, o['bras' + c], o['avant' + c], ph, qd, e, po, q2); if (!(L.garde && L.garde[c])) o['main' + c].quaternion.copy(A['h' + c]).slerp(qa.identity(), q);
    ph.copy(o['cuisse' + c].position).applyQuaternion(qb).add(pb); e.lerpVectors(A['p' + c], B['p' + c], q); po.lerpVectors(A['g' + c], B['g' + c], q); C.plie('c' + c, 't' + c, o['cuisse' + c], o['tibia' + c], ph, qb, e, po, q2); }
}
function place(C, me, f) {
  const G = me.geometry.attributes, P = G.position, S = G.skinIndex, W = G.skinWeight, B = C.m.skeleton, inv = I4.copy(C.g.matrixWorld).invert(), T = B.bones.map((b, i) => new THREE.Matrix4().multiplyMatrices(inv, b.matrixWorld).multiply(B.boneInverses[i])); for (let i = 0; i < P.count; i++) { const E = M.elements; E.fill(0); for (let k = 0; k < 4; k++) { const w = W.getComponent(i, k); if (w) { const t = T[S.getComponent(i, k)].elements; for (let j = 0; j < 16; j++) E[j] += t[j] * w; } } f(i, e.fromBufferAttribute(P, i).applyMatrix4(M), M, S.getX(i)); }
}
function affaisse(C, me, z) {
  const K = C.lit, o = C.os, g = C.g, pt = n => g.worldToLocal(o[n].getWorldPosition(V3())), bout = c => { const [r, l] = C.UN['t' + c]; return g.worldToLocal(o['tibia' + c].localToWorld(r.clone().multiplyScalar(l))); }, S = [[pt('bassin'), pt('dos'), K.R[0]], [pt('dos'), pt('tete'), K.R[0]]]; for (const c of COT) S.push([pt('cuisse' + c), pt('tibia' + c), K.R[1]], [pt('tibia' + c), bout(c), K.R[2]]);
  const haut = (x, y) => { let h = z, dx = 0; for (const [a, b, r] of S) { const ux = b.x - a.x, uy = b.y - a.y, t = clamp(((x - a.x) * ux + (y - a.y) * uy) / (ux * ux + uy * uy || 1), 0, 1), d = Math.hypot(x - a.x - ux * t, y - a.y - uy * t); if (d < r) { const q = lerp(a.z, b.z, t) + Math.sqrt(r * r - d * d); if (q > h) { h = q; dx = x - a.x - ux * t; } } } return [h, dx]; };
  const P = me.geometry.attributes.position, R = P.array.slice(), Q = V3(); place(C, me, (i, p, T, os) => { const tissu = K.tissu(P.getX(i), P.getY(i), P.getZ(i), os); let t = false; if (tissu) { const [h] = haut(p.x, p.y), bas = Math.max(h, z) + .012 + .02 * has(i % 13), d = p.z - bas; if (d > 0) { const f = d * tissu; p.z -= f; p.x += Math.sign(p.x - S[0][0].x) * f * .30; const h2 = haut(p.x, p.y)[0] + .014; if (p.z < h2) p.z = h2; t = true; } } if (p.z < z + .004) { p.z = z + .004 + (tissu ? .008 * has(i % 7) : 0); t = true; } if (t) { Q.copy(p).applyMatrix4(q4.copy(T).invert()); R[i * 3] = Q.x; R[i * 3 + 1] = Q.y; R[i * 3 + 2] = Q.z; } }); return R;
}
const q4 = new THREE.Matrix4();
export function cede(C, k, m, L) {
  if (!C.fin0) {
    C.lit = L; C.ti = C.f.ti || tirage(C.f); if (L.choix) C.ti = L.choix(C.ti); C.dep = depart(C); C.b0 = V3(0, C.rep0 || 0, 0); const cle = L.nom + C.ti.v + C.ti.s; let F = MS[cle]; const pose = z => { C.fin0 = finale(C, z); applique(C, C.dep, C.fin0, 1, 1); C.g.updateMatrixWorld(true); };
    if (!F) { let z = -L.R[0]; for (let i = 0; i < 2; i++) { pose(z); z = 9; const T = []; place(C, C.m, (n, p, t, os) => { if (os < 2 && !L.tissu(C.m.geometry.attributes.position.getX(n), C.m.geometry.attributes.position.getY(n), C.m.geometry.attributes.position.getZ(n), os)) T.push(p.z); }); T.sort((a, b) => a - b); z = Math.min(T[Math.floor(T.length * .06)], -L.R[0] * .95); } pose(z); F = MS[cle] = { z, m: affaisse(C, C.m, z), e: affaisse(C, C.e, z) }; } else pose(F.z);
    C.lF = F; C.f.lit = -F.z; for (const x of [C.m, C.e]) { const g = x.geometry, h = new THREE.BufferGeometry(); for (const n in g.attributes) h.setAttribute(n, n === 'position' ? g.attributes.position.clone() : g.attributes[n]); h.setIndex(g.index); x.geometry = h; x.sec = g.attributes.position.array; } const fini = C.f.fini; C.f.fini = () => { C.m.geometry.dispose(); C.e.geometry.dispose(); return fini.call(C.f); };
  }
  applique(C, C.dep, C.fin0, k, m); const w = sst(.35, 1, k); if (w !== C.lw) { C.lw = w; for (const [x, R] of [[C.m, C.lF.m], [C.e, C.lF.e]]) { const p = x.geometry.attributes.position, A = p.array, B = x.sec; for (let i = 0; i < A.length; i++) A[i] = B[i] + (R[i] - B[i]) * w; p.needsUpdate = true; } } return sst(0, 1, k);
}
