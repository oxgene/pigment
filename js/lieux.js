import * as THREE from 'three'; import { V3, clamp, damp, sst, TAU, U, MAT, Amas, goutte, entre, sol, sentier, teinte, couvert } from './monde.js?v=b70538d5';
// Quatorze lieux de la vallée. Au milieu de chacun, une grande fleur fermée : elle s'ouvre pétale par pétale à mesure qu'on peint autour d'elle.
const PLACES = [[sentier(286), 286, 24], [-58, 258, 26], [62, 246, 26], [2, 206, 25], [-124, 214, 30], [120, 196, 30], [-62, 176, 26], [66, 168, 26], [-168, 118, 30], [168, 108, 30], [-182, 0, 30], [182, -12, 30], [-122, -156, 30], [122, -160, 30]];
const NP = 8, TEINTES = [0xff3d8e, 0x19cbb4, 0xf4efe6, 0x4f7dff, 0xff8a2a];
export class Lieux {
  constructor(sc) {
    this.l = PLACES.map(([x, z, r], i) => ({ i, x, z, y: sol(x, z), r, k: 0, fini: false, o: new Float32Array(NP), v: new Float32Array(NP), vu: -1 })); this.n = 0; this.tour = 0; this.c = null; this.quand = null;
    const A = new Amas(); A.plaque(goutte(0, 0, Math.PI / 2, 7.5, 6), .12, .24, [1, 1, 1], [.7, .7, .75]); this.m = new THREE.InstancedMesh(A.geo(), MAT, this.l.length * NP); this.m.frustumCulled = false; this.m.castShadow = true;
    const T = new Amas(); for (const q of this.l) { T.poutre([q.x, q.y - .5, q.z], [q.x + .3, q.y + 4.2, q.z - .2], .7, .7, [.1, .2, .3], .4, .6); for (let k = 0; k < 3; k++) { const a = k * 2.1 + q.i; T.poutre([q.x, q.y + 1.2 + k * .6, q.z], [q.x + Math.cos(a) * 2.6, q.y + 2.4 + k * .7, q.z + Math.sin(a) * 2.6], .9, .16, [.08, .34, .36], a, .2); } } this.t = new THREE.Mesh(T.geo(), MAT); this.t.castShadow = true; sc.add(this.m, this.t);
    const c = new THREE.Color(); this.l.forEach((q, i) => { for (let k = 0; k < NP; k++) this.m.setColorAt(i * NP + k, c.setHex(TEINTES[(i + (k & 1 ? 2 : 0)) % 5])); });
    // le courant : des pétales qui filent d'un lieu fini vers le suivant
    this.pe = new THREE.InstancedMesh(new THREE.PlaneGeometry(.55, 1.3), new THREE.MeshBasicMaterial({ color: 0xff4f9a, side: THREE.DoubleSide, toneMapped: false }), 70); this.pe.frustumCulled = false; this.pe.visible = false; sc.add(this.pe); this.tps = 0; this.relit(true);
  }
  // part peinte de chaque lieu, relue à tour de rôle ; à l'ouverture de la page, tout d'un coup et sans bruit
  relit(tout) { if (tout) this.n = 0; for (const q of tout ? this.l : [this.l[this.tour = (this.tour + 1) % this.l.length]]) { if (q.fini && !tout) continue; q.k = Math.min(1, couvert(q.x, q.z, q.r) / .8); if (tout) { q.fini = q.k >= 1; q.vu = -1; if (q.fini) this.n++; } else if (q.k >= 1) this.finit(q); } if (tout) this.c = null; }
  finit(q) { q.fini = true; q.vu = -1; this.n++; teinte({ x: q.x, y: 0, z: q.z }, q.r * 1.35, 1, 1.4); let b = null, m = 1e9; for (const o of this.l) if (!o.fini) { const d = Math.hypot(o.x - q.x, o.z - q.z); if (d < m) { m = d; b = o; } } if (b) { const f = V3(q.x, q.y + 9, q.z), g = V3(b.x, b.y + 7, b.z), h = f.clone().lerp(g, .5); h.y = Math.max(f.y, g.y, sol(h.x, h.z) + 6) + 9; this.c = { a: q, b, L: m, u: new THREE.QuadraticBezierCurve3(f, h, g), t: 0 }; } else this.c = null; if (this.quand) this.quand(q, b); }
  maj(dt, p) {
    this.tps += dt; this.relit(false); let pr = null, m = 1e9; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), R = new THREE.Quaternion(), E = V3(1, 1, 1), P = V3(), X = V3(1, 0, 0), Y = V3(0, 1, 0); let ch = false;
    for (const q of this.l) { const d = Math.hypot(q.x - p.x, q.z - p.z); if (!q.fini && d < m) { m = d; pr = q; } let bouge = q.vu < 0; for (let k = 0; k < NP; k++) { const but = q.fini ? 1.12 + .16 * (k & 1) : q.k > (k + .6) / NP ? .72 : .13; q.v[k] += ((but - q.o[k]) * 60 - q.v[k] * 7) * dt; q.o[k] += q.v[k] * dt; if (Math.abs(q.v[k]) > .002 || Math.abs(but - q.o[k]) > .002) bouge = true; }
      if (bouge) { q.vu = 1; ch = true; for (let k = 0; k < NP; k++) { const a = k / NP * TAU; Q.setFromAxisAngle(Y, a); R.setFromAxisAngle(X, q.o[k]); P.set(Math.sin(a) * .5, 0, Math.cos(a) * .5).add(V3(q.x + .3, q.y + 4, q.z - .2)); M.compose(P, Q.multiply(R), E.setScalar(q.fini ? 1.25 : 1)); this.m.setMatrixAt(q.i * NP + k, M); } } }
    if (ch) this.m.instanceMatrix.needsUpdate = true;
    // le lieu le plus proche montre son bord, puis ce qui lui manque
    const w = U.uL.value, pres = pr && m < pr.r + 30 ? sst(pr.r + 30, pr.r + 6, m) : 0; if (pr && pres > 0) { w.x = pr.x; w.y = pr.z; w.z = pr.r; } w.w = damp(w.w, pres * (.3 + .7 * sst(.4, .75, pr ? pr.k : 0)), 3, dt);
    const c = this.c; this.pe.visible = !!c; if (c) { if (c.b.fini) { this.c = null; return; } c.t += dt; for (let i = 0; i < 70; i++) { const u = (i / 70 + this.tps * 24 / c.L) % 1, a = i * 2.4 + this.tps * 1.6; c.u.getPoint(u, P); P.x += Math.cos(a) * 2.4; P.y += Math.sin(a) * 2.4; P.z += Math.sin(a * .7) * 2.4; Q.setFromEuler(new THREE.Euler(a, a * 1.3, a * .6)); M.compose(P, Q, E.setScalar(Math.min(1, c.t) * sst(0, .06, u) * sst(1, .94, u))); this.pe.setMatrixAt(i, M); } this.pe.instanceMatrix.needsUpdate = true; }
  }
  // vitesse donnée à qui vole dans le courant ; 0 si trop loin
  porte(p, out) { const c = this.c; if (!c) return 0; const x = c.b.x - c.a.x, z = c.b.z - c.a.z, u = ((p.x - c.a.x) * x + (p.z - c.a.z) * z) / (x * x + z * z); if (u < 0 || u > .93) return 0; const q = c.u.getPoint(u), d = q.distanceTo(p); if (d > 13) return 0; c.u.getTangent(u, out).multiplyScalar(33); out.addScaledVector(q.sub(p), 1.4); return 1 - d / 13 * .6; }
}
