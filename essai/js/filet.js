import { V3 } from './core.js?v=0917f407';
import { sol } from './world.js?v=0917f407';
const a = V3(), b = V3(), PAS = .5;
export class Filet {
  constructor(j) { this.j = j; j.filet = this; this.t = 0; this.rappels = this.forces = 0; this.coups = 0; }
  maj(dt) {
    const j = this.j, h = j.h; if (h.att > 0 || h.fau > 0 || h.et === 'pique') this.f = 1; if ((this.t -= dt) > 0) return; this.t = PAS; const f = this.f; this.f = 0; if (!j.meneur || !j.vu) return;
    for (const s of j.sources) if (s.et === 'combat') this.veille(s, s.pos, f); else if (s.fil) s.fil = null;
    for (const k of j.vu.CAMPS) if (k.l && !k.ok) { const p = k.fp || (k.fp = V3(k.x, sol(k.x, k.z), k.z)); this.veille(k, p, f); } else if (k.fil) k.fil = null;
  }
  veille(s, p, frappe) {
    const j = this.j, w = s.fil || (s.fil = { hp: 0, n: 0, t: 0, c: 0, r: 0 }); let hp = 0, n = 0, ou = 0, pres = 0; for (const f of j.foes) if (f.camp === s && !f.mort) { hp += f.hp; n++; if (f.pos.distanceTo(j.h.pos) < 18) pres = 1; if (f.ouv > 0 || f.ou > 0) ou = 1; const y = f.pos.y; if (!isFinite(f.pos.x + y + f.pos.z)) { f.pos.copy(p); this.rappelle(f, p); continue; } const perdu = Math.hypot(f.pos.x - p.x, f.pos.z - p.z) > 52 || y < p.y - 45 || y > p.y + 42 || y < -4; f.fiT = perdu ? (f.fiT || 0) + PAS : 0; if (f.fiT > 5) { f.fiT = 0; this.rappelle(f, p); } }
    if (!n) return; if (hp < w.hp - .4 || n !== w.n || ou) { w.t = w.c = w.r = 0; } else { w.t += PAS; if (frappe && pres) w.c++; } w.hp = hp; w.n = n; if (w.t < 20 * (w.r + 1)) return; w.r++;
    for (const f of [...j.foes]) if (f.camp === s && !f.mort && !f.dort) { const q = j.proche(f.pos).pos, loin = Math.hypot(f.pos.x - p.x, f.pos.z - p.z) > 26 || f.toit > 0 || Math.abs(f.pos.y - q.y) > 12 || w.r > 1 && this.mur(f, q); if (loin) this.rappelle(f, p); if (w.c < 24) continue; if (w.r > 4) { this.forces++; f.hp = 0; f.meurt(); } else if (w.r > 3) { this.forces++; if (f.nuee) f.nuee({ force: 1 }); else if (f.chute) f.chute(); } }
  }
  mur(f, q) { const V = this.j.ct && this.j.ct.V, M = V && V.m; if (!M || !M.voit) return false; a.copy(f.pos).y += 1.2; b.copy(q).y += 1.2; return a.distanceTo(b) < 40 && !M.voit(a, b); }
  rappelle(f, p) { const j = this.j; this.rappels++; if (f.rappel) f.rappel(p); else { const an = Math.random() * 6.28; for (let i = 0; i < 8; i++) { const x = p.x + Math.sin(an + i) * 9, z = p.z + Math.cos(an + i) * 9, y = sol(x, z); if (Math.abs(y - p.y) > 6 && i < 7) continue; f.pos.set(x, Math.max(y, p.y - 6) + (f.o ? 5 : .5), z); break; } } if (f.vel) f.vel.set(0, 0, 0); if (f.et !== 'dort') { f.et = 'va'; f.te = 1; } f.centre(a); j.fx.gerbe(a, [0xffffff, 0xffb52e], 24, 9); j.fx.onde(f.pos.x, f.pos.y, f.pos.z, 7, 0xffffff, .6); }
}
