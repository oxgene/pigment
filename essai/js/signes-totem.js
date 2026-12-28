import { THREE, REG, clamp } from './core.js?v=e5fe7ca5';
import { sol } from './world.js?v=e5fe7ca5';
import { mZ } from './gardiens.js?v=e5fe7ca5';
const OR = 0xffb52e, ROUGE = 0xff1f3d;
export class SignesTotem {
  constructor(j) { this.j = j; this.z = null; this.nV = []; }
  vagues() { const j = this.j, S = j.sources; if (j.meneur || !S) { this.nV.length = 0; return; } S.forEach((s, i) => { const n = s.n || 0; if (this.nV[i] !== undefined && n > this.nV[i] && s.et === 'combat') { const v = S[Math.min(S.filter(q => q.et === 'libre').length, S.length - 1)].vagues; if (v && v[n - 1] && v[n - 1][0] !== 'neko') j.texte(n === v.length ? 'Dernière vague' : 'Vague ' + n + ' sur ' + v.length, 1.7); } this.nV[i] = n; }); }
  hud() {
    /* une arme plus rare ou renforcée se voit dans la main, à toutes les contrées : volante.js lit rangA */ const G = this.j.prog, l = G && G.inv.lame[G.equipe.lame]; if (l) this.j.h.rangA = Math.min(3, l[0] + (l[1] > 0 ? 1 : 0));
    if (REG !== 1) return; this.vagues(); const f = this.j.foes.find(q => !q.mort && q.lieuC), s = f && !this.j.cine ? f.lieuC() : null; if (!s) { if (this.z) this.z.visible = false; return; }
    if (!this.z) { const z = this.z = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), mZ()); z.renderOrder = 8; z.frustumCulled = false; this.j.scene.add(z); }
    const z = this.z, u = z.material.uniforms; z.visible = true; u.uK.value = clamp(s.k, 0, 1); u.uC.value.set(s.or ? OR : ROUGE); z.position.set(s.x, Math.max(sol(s.x, s.z), f.pose ? f.pos.y : -9) + .25, s.z); z.scale.set(s.R, 1, s.R);
  }
}
