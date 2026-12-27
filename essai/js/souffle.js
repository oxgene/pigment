import { V3 } from './core.js?v=a78f4111';
import { ART } from './world.js?v=a78f4111';
const a = V3(), REPOS = 3.2;
export class Souffle {
  constructor(j) { this.j = j; j.souffle = this; this.a = false; this.cd = 0; this.n = 0; }
  sauve(S) { if (this.a) S.souf = 1; }
  charge(S) { this.a = !!(S.souf || S.a2 && S.a2.rieur || S.reg > 2 && S.vic2); }
  evt(nom, x) { if (nom === 'boss' && x === 'rieur' && !this.a) { this.a = true; this.j.att0 = 0; this.neuf = 6; } }
  menace(h) { const j = this.j; for (const f of j.foes) if (!f.mort && (f.et === 'arme' && f.te < .8 || ['frappe', 'bond', 'riposte', 'coupe'].includes(f.et)) && f.pos.distanceTo(h.pos) < 15) return f.pos; for (const p of j.fx.proj) if (!p.ami && p.x.distanceTo(h.pos) < 13) return p.x; const B = j.boss2; if (B && B.et === 'combat' && (B.an || B.ac)) return B.pos; if (j.boss && j.boss.an) return j.boss.pos; if (ART && j.art && j.art.ic && Math.abs(ART.phase(j.art.ic.s)) < 9) return h.pos; return null; }
  part(h) { if (!this.a || this.cd > 0) return; const m = this.menace(h); if (!m) return; const j = this.j; this.cd = REPOS; this.n++; h.souf = .36; h.esq = Math.max(h.esq, .4); h.inv = Math.max(h.inv, .46); this.vu = new Set(); j.snd.ressource(.9); j.snd.pasGeant(.4); j.kick(7); j.vib(30, .7); a.copy(h.pos).setY(h.pos.y + .9); j.fx.gerbe(a, [0xff1f3c, 0xffb52e, 0xffffff], 18, 8); j.fx.onde(h.pos.x, h.pos.y + .4, h.pos.z, 6, 0xff2a44, .4); if (this.n < 4) j.texte('Souffle du pouls', 1); }
  maj(dt) {
    const j = this.j, h = j.h; this.cd = Math.max(0, this.cd - dt); if (this.neuf > 0 && (this.neuf -= dt) <= 0) j.dit('Son souffle est à toi. Esquive vers un coup annoncé : tu passes au travers.', 5);
    if (!(h.souf > 0)) return; h.souf -= dt; if ((this.g = (this.g || 0) - dt) <= 0) { this.g = .03; a.copy(h.pos).setY(h.pos.y + .9); j.fx.gerbe(a, [0xff1f3c, 0xffb52e], 2, 2, { g: 0, l: .5 }); } for (const f of j.foes) if (!f.mort && !this.vu.has(f) && f.pos.distanceTo(h.pos) < f.r + 1.8) { this.vu.add(f); f.nu = Math.max(f.nu || 0, 1.6); h.charge(6); j.snd.anneau(5); }
  }
}
