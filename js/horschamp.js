import { V3, REG } from './core.js?v=e5fe7ca5';
const VIDE = [];
const DELAI = .5, RESTE = 1.7, a = V3(), b = V3(), ARME = new Set(['arme', 'riposte', 'ciel', 'lance', 'vise', 'bond', 'frappe', 'coupe', 'file', 'gifle', 'queue', 'pluie']), ANNONCE = new Set(['arme', 'riposte', 'ciel', 'lance', 'vise']);
export class HorsChamp {
  constructor(j) { this.j = j; j.horsChamp = this; this.m = new WeakMap(); this.s = null; this.l = [null, null, null]; this.c = [0, 0, 0]; this.k = [0, 0, 0]; }
  fiche(f) { let m = this.m.get(f); if (!m) this.m.set(f, m = { v: 0, tv: -1, sg: 0, der: -9, ret: 0 }); return m; }
  etat(f) { const m = this.fiche(f), j = this.j; if (j.tps < m.tv) return m.v; m.tv = j.tps + .07; return m.v = this.hors(f.centre ? f.centre(a) : a.copy(f.x)) ? 1 : f.centre && (j.libAv ? j.masque(f) === 2 : j.masque(f)) ? 2 : 0; }
  hors(p) { const C = this.j.cam, ty = Math.tan(C.fov * Math.PI / 360); b.copy(p).applyMatrix4(C.matrixWorldInverse); return b.z > -.3 || Math.abs(b.x) > -b.z * ty * C.aspect * .94 || Math.abs(b.y) > -b.z * ty * .92; }
  actif(f) { return ARME.has(f.D ? f.etat : f.et); }
  corps() { const B = this.j.boss2; return B && B.et === 'combat' && B.reflets && B.corps || VIDE; }
  reste(f) { const m = this.fiche(f), v = this.etat(f); if (!this.actif(f)) m.fl = 0; else if (v) m.fl = 1; return v || (m.fl ? 3 : 0); }
  tient(f) { return f && !f.mort && (this.j.tps - this.fiche(f).der < RESTE || this.actif(f)); }
  peut(f) {
    const j = this.j; if (!f || !f.centre || f.mort || (f.cib || j.h) !== j.h || !f.D && !j.foes.includes(f)) return true; const cache = this.etat(f); /* à l'acte I, un coup qu'on ne voit pas tombe seul : personne n'arme pendant qu'un caché frappe, et un caché n'arme pas pendant qu'un autre frappe */ if (REG === 1) for (const o of j.foes) if (o !== f && !o.mort && (o.cib || j.h) === j.h && this.actif(o) && (cache || this.etat(o)) && o.pos.distanceTo(j.h.pos) < 30) return false; if (!cache) return true;
    if (this.s && this.s !== f && this.tient(this.s) && this.etat(this.s)) return false; const m = this.fiche(f); this.s = f; m.der = j.tps; return m.sg >= DELAI;
  }
  retient(f, dt) {
    const j = this.j; if (!ANNONCE.has(f.et) || !j.meneur || (f.cib || j.h) !== j.h || j.cine) { if (!ANNONCE.has(f.et)) { const m = this.m.get(f); if (m) m.ret = 0; } return false; }
    const m = this.fiche(f); if (!this.etat(f)) return false; if (this.s !== f && this.s && this.tient(this.s) && this.etat(this.s)) { if (this.actif(this.s) && m.ret < 2) { m.ret += dt; return true; } } this.s = f; m.der = j.tps; if (m.sg >= DELAI || m.ret > 2) return false; m.ret += dt; return true;
  }
  maj(dt) {
    const j = this.j, h = j.h, l = this.l, c = this.c; l[0] = l[1] = l[2] = null; if (j.cine || h.et === 'mort') { this.s = null; return; } if (this.s && !this.tient(this.s)) this.s = null;
    const F = j.foes, K = this.corps(), n = F.length + K.length;
    let d1 = 50; for (let i = 0; i < n; i++) { const f = i < F.length ? F[i] : K[i - F.length]; if (f.mort || (f.cib || h) !== h) continue; const act = this.actif(f); if (!act && f !== this.s) { const m = this.m.get(f); if (m) m.sg = this.etat(f) ? 0 : m.sg; continue; } if (f === this.s) { if (this.reste(f)) l[0] = f; continue; } const d = f.pos.distanceTo(h.pos); if (d < d1 && this.reste(f)) { d1 = d; l[1] = f; } }
    let d2 = 30; for (const p of j.fx.proj) { if (p.ami) continue; b.copy(h.pos); b.y += 1.1; b.sub(p.x); const d = b.length(); if (d < d2 && d > 1.2 && b.dot(p.v) > 0 && this.hors(a.copy(p.x))) { d2 = d; l[2] = p; } }
    if (!j.libAv) { let u = this.u && l.includes(this.u) ? this.u : null; if (u && u === l[0] && !this.actif(u) && (l[1] || l[2])) u = null; if (!u) u = l[0] && this.actif(l[0]) ? l[0] : l[1] || l[2] || l[0]; const p = l[2]; if (p && u !== p && p.x.distanceTo(h.pos) < p.v.length() * .7) u = p; /* un tir qui va toucher passe devant */ this.u = u; for (let i = 0; i < 3; i++) if (l[i] !== u) l[i] = null; }
    for (let i = 0; i < n; i++) { const f = i < F.length ? F[i] : K[i - F.length]; if (!f.mort && (f === l[0] || f === l[1] || this.actif(f) && !this.etat(f))) this.fiche(f).sg += dt; else if (!f.mort && this.actif(f)) this.fiche(f).sg = 0; }
    for (let i = 0; i < 2; i++) if (l[i]) { c[i] = this.actif(l[i]) && l[i].teinte ? 1 : 0; this.k[i] = this.etat(l[i]) === 1 ? 0 : 1; } if (l[2]) { c[2] = l[2].or === false ? 0 : 1; this.k[2] = 0; }
  }
}
