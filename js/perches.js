import { THREE, U, V3, M4, TAU, merge } from './core.js?v=d8b60b34';
import { sol } from './world.js?v=d8b60b34';
import { bx, pet, tube, matDecor, NOIR, IVOIRE, JAUNE, TURQ } from './essaim-outils.js?v=d8b60b34';
export class Perches {
  constructor(j, nids, sources) {
    this.t = 0; const L = this.l = []; for (const s of sources) for (const [x, z] of nids) if (Math.hypot(x - s.pos.x, z - s.pos.z) < 52 && sol(x, z) > 3) L.push({ s, p: V3(x, sol(x, z), z) }); if (!L.length) return;
    const mat = matDecor(), n = L.length, mats = new THREE.InstancedMesh(merge([tube([[0, -.4, 0], [.25, 2.6, 0], [-.15, 5.2, 0], [0, 7.6, 0]], .2, NOIR, 8, 5), bx(1.6, .12, .16, 0, 5.7, 0, NOIR, 0, 0, .08), ...[-1, 1].map(k => pet(1.5, .3, .15, 4, k * .7, 5.6, 0, Math.PI, 0, k * .1, k > 0 ? TURQ : JAUNE))]), mat, n);
    this.co = new THREE.InstancedMesh(merge([{ g: new THREE.TorusGeometry(1.5, .09, 5, 18), m: M4(0, 0, 0, Math.PI / 2, 0, 0), c: NOIR }, ...Array.from({ length: 9 }, (_, i) => { const w = i / 9 * TAU; return pet(2.1, .7, .25, 5, Math.sin(w) * 1.5, 0, Math.cos(w) * 1.5, 1.1, w + .9, 0, [0xff2f86, IVOIRE, TURQ][i % 3]); })]), mat, n);
    L.forEach((l, i) => mats.setMatrixAt(i, M4(l.p.x, l.p.y, l.p.z, 0, i * 1.7, 0, 1.9))); mats.castShadow = true; for (const m of [mats, this.co]) { m.frustumCulled = false; j.scene.add(m); } this.pose();
  }
  pose() { this.l.forEach((l, i) => this.co.setMatrixAt(i, M4(l.p.x, l.p.y + 14.7, l.p.z, .12, this.t * (l.s.et === 'libre' ? .3 : 1.3) + i, 0, 2.6))); this.co.instanceMatrix.needsUpdate = true; }
  maj(dt) { if (!this.co) return; this.t += dt; this.pose(); }
}
