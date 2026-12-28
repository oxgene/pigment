import { THREE, V3, M4, TAU, clamp, damp, wrap, merge, petale } from './core.js?v=d24e7203';
import { sol } from './world.js?v=d24e7203';
const N = 5, PAS = 27, a = V3(), b = V3(), m = new THREE.Matrix4(), Z = V3(0, 0, 1), UN = V3();
export class Risees {
  constructor(j) { this.j = j; this.l = Array.from({ length: N }, () => ({ x: V3(0, -99, 0), q: new THREE.Quaternion(), k: 0, v: 0, p: 0 })); this.on = false; this.tV = 0; this.n = this.lignes = this.pleines = this.paye = 0; this.sens = 1;
    const g = merge(Array.from({ length: 10 }, (_, i) => { const t = i * TAU / 10; return { g: petale(2.2, .72, .12, 5), m: M4(-Math.sin(t) * 3.3, Math.cos(t) * 3.3, 0, 0, 0, t), c: [0xffb52e, 0xff2f86][i % 2] }; })); this.im = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), N); this.im.frustumCulled = false; this.im.visible = false; j.scene.add(this.im); }
  cap() { const j = this.j, h = j.h, o = j.obj && j.obj(); if (!o || !o.p) return null; b.copy(o.p).sub(h.pos); const D = Math.hypot(b.x, b.z); if (D < 150) return null; const y = Math.atan2(b.x, b.z); return Math.abs(wrap(y - Math.atan2(h.vel.x, h.vel.z))) < .7 ? { y, D, h: o.p.y } : null; }
  pose(c) {
    const h = this.j.h, s = Math.sin(c.y), k = Math.cos(c.y), w = this.sens = -this.sens, n = Math.min(N, Math.floor((c.D - 60) / PAS)); let y = h.pos.y - 1.5 + clamp(h.vel.y * .8, -7, 3); const but = clamp((c.h + 26 - y) / Math.max(1, c.D / PAS), -1.6, .8);
    for (let i = 0; i < N; i++) { const e = this.l[i]; e.k = 0; e.p = i < n ? 0 : 2; e.v = 0; if (e.p) continue; const d = 36 + i * PAS, l = Math.sin(i * 1.15) * 7 * w; y += but; e.x.set(h.pos.x + s * d + k * l, 0, h.pos.z + k * d - s * l); e.x.y = Math.max(y, sol(e.x.x, e.x.z) + 8, 12); }
    for (let i = 0; i < n; i++) { const p = i ? this.l[i - 1].x : h.pos, q = i < n - 1 ? this.l[i + 1].x : this.l[i].x; a.subVectors(q, p).normalize(); this.l[i].q.setFromUnitVectors(Z, a); }
    this.tot = n; this.n = 0; this.on = true; this.lignes++; this.im.visible = true; this.j.snd.rase();
  }
  maj(dt) {
    const j = this.j, h = j.h, p = h.pos, vole = h.et === 'plane' && !h.dansC && !h.surSol && !j.chaud && !j.cine && !j.adieu;
    if (!this.on) { this.im.visible = false; this.tV = vole ? this.tV + dt : 0; if (this.tV < 1.2) return; this.tV = .6; const c = this.cap(); if (c) this.pose(c); return; }
    let reste = false, vu = false; const s = h.vel; a.copy(p).y += .7;
    for (let i = 0; i < N; i++) { const e = this.l[i]; if (e.p === 0) { reste = true; const d = e.x.distanceTo(a);
        if (d < 6.4 && !h.surSol) { e.p = 1; this.n++; h.vel.y = Math.max(h.vel.y, 4.5); /* chaque anneau soulève vers le suivant */ h.vit = Math.min(44, Math.max(h.vit, 24) + 6); h.vol = Math.min(h.volMax, h.vol + 1); h.jauge = Math.min(100, h.jauge + 3); j.snd.anneau(this.n + 1); j.vib(12, .35); j.kick(3); j.fx.gerbe(e.x, [0xffffff, 0x19dcc9, 0xffb52e], 12, 9, { d: b.copy(s).multiplyScalar(.5) }); if (this.paye < 40) { this.paye++; j.gagne(1); }
          if (this.n === this.tot && this.tot > 2) { this.pleines++; h.eclat = Math.max(h.eclat || 0, 2.5); h.vit = 52; h.elan = Math.min(3, h.elan + 1); j.kick(8); j.vib(35, .8); j.snd.aile(); j.texte('Porté par le vent !', 1.4); } }
        else if ((e.x.x - p.x) * s.x + (e.x.z - p.z) * s.z < 0 && d > 9 || d > 230) e.p = 2; }
      const but = e.p === 0 && !j.chaud ? 1 : 0; e.k = damp(e.k, but, but ? 5 - i * .6 : 12, dt); if (e.k > .02) vu = true; m.compose(e.x, e.q, UN.setScalar(Math.max(.001, e.k))); this.im.setMatrixAt(i, m); }
    this.im.instanceMatrix.needsUpdate = true; if (!vole) this.sort = (this.sort || 0) + dt; else this.sort = 0; if (this.sort > 3) for (const e of this.l) if (!e.p) e.p = 2; if (!reste && !vu) { this.on = false; this.tV = 0; }
  }
}
