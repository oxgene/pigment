import { REG, V3, TAU, clamp, rnd } from './core.js?v=a78f4111';
import { sol } from './world.js?v=a78f4111';
import { DANGER } from './objets.js?v=a78f4111';
const a = V3(), BLANCS = [0xffffff, 0xdfe6ff], VIFS = [0xff2f86, 0x19dcc9, 0xffa416];
export const REGLE = { arme: 1.2, faible: 1.12, get abri() { return DANGER.abri[REG]; }, coups: 8, soin: .5 };
const PORTE = REG === 3 ? 15 : 4.5, POSE = REG === 3 ? 15 : 7;
export class Peinture {
  constructor(j) {
    this.j = j; j.peinture = this; this.sur = false; this.n = 0; this.tC = 0; this.sig = 0; this.tE = 5; this.ef = null; this.tN = 6; this.dit = {}; this.st = { sur: 0, t: 0, soin: 0, efface: 0, sauve: 0, coups: 0 };
    const P = j.prog, r0 = P.recoit, g0 = P.avant, me = this;
    P.recoit = function (d, de, qui) { const y = r0.call(this, d, de, qui); me.recu(y, de); if (y && me.sur) me.retenu(); return y && me.sur ? Math.max(.2, Math.round(y * REGLE.abri * 10) / 10) : y; };
    P.avant = function (f, d, g) { let k = 1; if (me.sur && me.tC > 0) k = REGLE.arme; if (f.pos && !f.vole && !f.sceaux && j.monde.vivant(f.pos.x, f.pos.z) && f.pos.y - sol(f.pos.x, f.pos.z) < 4) k *= REGLE.faible; return g0.call(this, f, d, g) * k; };
  }
  fort() { return this.sur && this.tC > 0; }
  trait(h, r, a0, a1, t, d) { this.iT = ((this.iT || 0) + 1) % 3; this.j.fx.arc(h.g, r * 1.28, a0, a1, t + .06, VIFS[this.iT], 1.05, d * 1.25); }
  eclat(f) { const j = this.j; if (!f.centre) return; f.centre(a); j.fx.gerbe(a, VIFS, 12, 11, { s: 2, l: .55 }); j.fx.onde(a.x, a.y - .4, a.z, 3 + (f.r || 1), VIFS[this.iT || 0], .28); }
  retenu() { const h = this.j.h; this.j.fx.gerbe(a.copy(h.pos).setY(h.pos.y + 1), VIFS, 20, 9, { s: 1.6 }); this.j.fx.onde(h.pos.x, h.pos.y + .4, h.pos.z, 4, VIFS[1], .4); }
  charge(S) { this.dit = S.pei || {}; } sauve(S) { S.pei = this.dit; }
  une(k, t, d = 4) { if (this.dit[k]) return; this.dit[k] = 1; this.j.crie(t, d); }
  combat() { const j = this.j; if (j.boss && !['erre', 'paix'].includes(j.boss.et) || j.boss2 && j.boss2.et === 'combat') return 2; for (const f of j.foes) if (!f.mort && f.pos.distanceToSquared(j.h.pos) < 1600) return 1; return 0; }
  efface(x, z, r, ami = true) { const j = this.j; if (!j.monde.vivant(x, z)) return 0; const n = j.monde.efface(x, z, r); if (n) { this.st.efface += n; a.set(x, sol(x, z) + .4, z); j.fx.gerbe(a, BLANCS, 10, 6, { h: 2 }); const c = j.coop; if (ami && j.duo && c && c.peint) c.peint.push([Math.round(x), Math.round(z), -Math.round(r), 1]); } return n; }
  recu(d, de) { if (!d || !this.sur) return; const j = this.j, h = j.h; this.st.sauve += d * (1 - REGLE.abri); let x = h.pos.x, z = h.pos.z; if (j.nuit > .5) { const an = de && de.x !== undefined ? Math.atan2(de.x - x, de.z - z) : rnd(TAU); x += Math.sin(an) * 8; z += Math.cos(an) * 8; } this.plus = [x, z]; }
  evt(n, f) {
    const j = this.j, h = j.h; if (n === 'touche' && f && !this.enC) { if (this.fort()) this.eclat(f);
      const y = h.pos.y - sol(h.pos.x, h.pos.z); this.st.coups++; this.tC = Math.max(this.tC, 1); if (y < POSE && (REG === 3 || f.boss || !f.pos || f.pos.y - sol(f.pos.x, f.pos.z) >= 6) || y < 3) this.pose(h.pos.x, h.pos.z, 3.4);
      if (this.sur && h.hp < h.max && ++this.n >= REGLE.coups) { this.n = 0; const v = h.hp; h.soigne(REGLE.soin); this.st.soin += h.hp - v; j.fx.gerbe(a.copy(h.pos).setY(h.pos.y + 1), VIFS, 12, 5, { g: -4 }); j.snd.goutte(); this.une('s', 'Sur ta couleur, chaque coup te rend un peu de vie.', 4); }
    }
    if (n === 'mort' || n === 'renait') { this.ef = null; this.n = 0; }
  }
  pose(x, z, r) { const j = this.j; const n = j.monde.fleurit(x, z, r, .5, false), c = j.coop; if (n && j.duo && c && c.lie && c.peint && c.peint.length < 20) c.peint.push([Math.round(x), Math.round(z), Math.round(r), .5]); }
  maj(dt) {
    const j = this.j, h = j.h, M = j.monde, p = h.pos; if (j.cine || j.ecran) return; const c = this.combat(), y = p.y - sol(p.x, p.z); this.tC = c ? 1.5 : Math.max(0, this.tC - dt);
    this.sur = h.et !== 'mort' && y < PORTE && M.vivant(p.x, p.z); if (this.plus) { const q = this.plus; this.plus = null; this.efface(q[0], q[1], 5); if (c) this.une('e', 'Leurs coups effacent ta couleur. Repeins en frappant.', 4); }
    if (!c || h.et === 'mort') { this.ef = null; this.tE = Math.max(this.tE, 3); return this.nuit(dt); }
    this.st.t += dt; if (this.sur) { this.st.sur += dt; if ((this.sig -= dt) <= 0) { this.sig = .22; a.set(p.x + rnd(-.8, .8), p.y + .15, p.z + rnd(-.8, .8)); j.fx.gerbe(a, VIFS, 1, 1.5, { g: -3, s: .7, l: .6 }); } }
    for (const f of j.foes) { if (f.mort) continue; const e = f.et; if (e !== f.peE) { if (f.peE === 'frappe' && (f.lourd || f.chasseur) && f.pos.y - sol(f.pos.x, f.pos.z) < 5) this.efface(f.pos.x, f.pos.z, f.boss ? 6.5 : 5); f.peE = e; } }
    if (c === 2) { if (this.ef) { const q = this.ef; q.t -= dt; if (this.st.coups - q.c >= 3) { this.ef = null; this.tE = rnd(6, 8); a.set(q.x, sol(q.x, q.z) + .5, q.z); j.fx.onde(q.x, a.y, q.z, 8, 0xff2f86, .5); j.fx.gerbe(a, VIFS, 20, 9, { h: 4 }); this.pose(q.x, q.z, 6); j.texte('Ta couleur tient', 1); } else if (q.t <= 0) { this.efface(q.x, q.z, 7.5); j.fx.onde(q.x, sol(q.x, q.z) + .3, q.z, 9, 0xffffff, .5); j.snd.tari && j.snd.tari(); this.ef = null; this.tE = rnd(6, 9); } } else if (this.sur && !(j.boss2 && j.boss2.solNu) && (this.tE -= dt) <= 0) { this.ef = { x: p.x, z: p.z, t: 1.8, c: this.st.coups }; j.fx.onde(p.x, sol(p.x, p.z) + .25, p.z, 7.5, 0xffffff, 1.7); this.une('b', 'Il veut effacer la place. Frappe trois fois pour la tenir, ou change de couleur.', 4.5); } }
    this.nuit(dt);
  }
  nuit(dt) {
    const j = this.j, S = j.survie, p = j.h.pos; if (!S || !S.actif || !(j.nuit > .8) || !j.meneur || !S.sauf || (this.tN -= dt) > 0) return; this.tN = 5; const an = rnd(TAU), s = Math.sin(an), k = Math.cos(an); let d = 4; while (d < 60 && j.monde.vivant(p.x + s * d, p.z + k * d)) d += 4; if (d >= 60) return; d = Math.max(4, d - 4); const x = p.x + s * d, z = p.z + k * d; j.fx.onde(x, sol(x, z) + .3, z, 6, 0xffffff, .7); this.efface(x, z, 5);
    this.une('n', 'Le Blanc ronge ton abri par les bords. Frappe pour repeindre.', 4);
  }
  large(x, z, R = 32) { const M = this.j.monde; let n = 0, t = 0; for (let i = -R; i <= R; i += 4) for (let k = -R; k <= R; k += 4) if (i * i + k * k <= R * R) { t++; if (M.vivant(x + i, z + k)) n++; } return clamp(n / t, 0, 1); }
}
