import { THREE, REG, V3, clamp, merge, petale, M4, TAU } from './core.js?v=e61c0875';
import { sol } from './world.js?v=e61c0875';
import * as O from './objets.js?v=e61c0875';
const a = V3(), b = V3(), ROUGE = 0xff1f4b;
export class NouvelleNuit {
  constructor(j) {
    this.j = j; this.n = j.S.ng || 0; this.on = []; if (!this.n) return; const P = j.prog, f0 = P.force.bind(P), r0 = P.recoit.bind(P), g0 = P.gagne.bind(P), v = Math.max(1, O.VIE[5] * (1 + .22 * this.n) / O.VIE[REG]), d = Math.max(1, O.DEG[5] * (.92 + .10 * this.n) / O.DEG[REG]);
    P.force = () => { const o = f0(); o.pv *= v; return o; }; P.recoit = (x, de, qui) => { const y = r0(x, de, qui); return y ? Math.round(y * d * 10) / 10 : y; }; P.gagne = n => g0(n * Math.max(1, O.PIG[5] * .8 / O.PIG[REG]));
  }
  evt(n, x) { const j = this.j; if (n === 'mort') { j.S.morts = (j.S.morts || 0) + 1; } if (!this.n || !x) return; if (n === 'tue' && !x.leger && x.pos && (x.cid || (this.c = (this.c || 0) + 1)) % 2 === 0) this.anneau(x.pos, 7, .75, 0); }
  charge(S) { if (!this.n) return; const j = this.j; if (!(S.jeu && S.lib)) { for (const k of S.tal || []) j.h.tal[k] = 1; j.lvl = S.lvl || 1; j.prog.calcule(); j.h.hp = j.h.max; } this.dit = S.ngd; }
  sauve(S) { if (this.dit) S.ngd = 1; }
  anneau(p, R, T, col) { if (this.on.length < 6 && p.y - sol(p.x, p.z) < 6) { this.on.push({ x: p.x, z: p.z, y: sol(p.x, p.z), R, t: -T, tou: false }); this.j.fx.onde(p.x, sol(p.x, p.z) + .2, p.z, 1.8, ROUGE, T); } }
  maj(dt) {
    if (!this.n) return; const j = this.j, h = j.h; if (!this.dit && REG === 1 && j.tps > 40) { this.dit = 1; j.crie('Encore toi. Eux aussi, ils se souviennent.', 4); }
    for (const f of j.foes) { if (f.mort) continue; const e = f.et; if (e !== f.nnE) { if (f.nnE === 'frappe' && f.lourd && !f.boss) this.anneau(f.pos, 9, .5); if (e === 'arme' && !f.lourd && !f.leger && (f.nnC = (f.nnC || 0) + 1) % 3 === 0) f.nnP = .3; f.nnE = e; } if (f.nnP > 0 && (f.nnP -= dt) <= 0 && f.vel) { b.subVectors(h.pos, f.pos).setY(0); const d = b.length(); if (d > 3 && d < 14) f.vel.addScaledVector(b.normalize(), 11); } } // 3 : un pas de plus vers toi avant de frapper
    for (const o of this.on) { const t0 = o.t; o.t += dt; if (o.t < 0) continue; if (t0 < 0) { j.fx.onde(o.x, o.y + .25, o.z, o.R, ROUGE, .55); if (Math.hypot(h.pos.x - o.x, h.pos.z - o.z) < 40) j.snd.impact(); } const r = o.R * clamp(o.t / .5, 0, 1); if (!o.tou && Math.abs(Math.hypot(h.pos.x - o.x, h.pos.z - o.z) - r) < 1.1 && Math.abs(h.pos.y - o.y) < 1.3 && !j.cine) { o.tou = true; h.blesse(.5, a.set(o.x, o.y, o.z), { rouge: true }); } } this.on = this.on.filter(o => o.t < .5);
  }
}
