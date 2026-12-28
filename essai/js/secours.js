import { V3, REG, CT, TAU } from './core.js?v=e5fe7ca5';
import { sol } from './world.js?v=e5fe7ca5';
import * as O from './objets.js?v=e5fe7ca5';
const $ = i => document.getElementById(i), a = V3(), CREUX = 7, ROSE = 0xff2f86, VERT = 0x19dcc9;
export class Secours {
  constructor(j) {
    this.j = j; j.secours = this; this.m = new WeakMap(); this.up = null; this.tB = 0; this.sauf = 0; this.der = false;
    const s = document.createElement('style'); s.textContent = '#but{white-space:pre-line}#vie,#bat,#pw{transition:transform .2s}#vie.der{align-items:center}#vie.der svg{opacity:.4}#vie.der svg:first-child{opacity:1;width:42px;height:58px;margin:-4px 6px -4px 0;filter:drop-shadow(0 0 3px #fff) drop-shadow(0 0 9px #ff2f86);animation:derB .75s infinite}#vie.der~#bat,#vie.der~#pw{transform:translateY(25px)}#derM{display:none;align-self:center;margin-left:8px;padding:2px 11px;border-radius:12px 12px 12px 3px;background:#0d0c24c8;color:#fff;font-weight:800;font-size:.9rem;white-space:nowrap}#derV{position:absolute;inset:0;pointer-events:none;opacity:0;box-shadow:inset 0 0 70px 14px #ff2f86}#derV.on{animation:derV 1.5s infinite}@keyframes derB{0%,60%,100%{transform:scale(1)}20%{transform:scale(1.22)}40%{transform:scale(1.02)}}@keyframes derV{0%,100%{opacity:.18}25%{opacity:.42}}'; document.head.append(s);
    const v = this.v = document.createElement('div'); v.id = 'derV'; $('hud').prepend(v); const t = this.mot = document.createElement('div'); t.id = 'derM'; t.textContent = 'Dernier pétale'; t.style.cssText = 'position:absolute;left:calc(72px + var(--sa-left));top:calc(48px + var(--sa-top));margin:0'; $('hud').append(t);
  }
  perche(f) { const c = f.camp || f; let P = this.m.get(c); if (P !== undefined) return P; const x = c.pos ? c.pos.x : c.x, z = c.pos ? c.pos.z : c.z; P = null; if (isFinite(x) && isFinite(z)) { const y = c.pos ? c.pos.y : sol(x, z); let n = 0, bas = y; for (let i = 0; i < 12; i++) { const s = r => sol(x + Math.sin(i * TAU / 12) * r, z + Math.cos(i * TAU / 12) * r); bas = Math.min(bas, s(50)); for (const r of [16, 24, 32]) if (s(r) < y - CREUX) { n++; break; } } if (n > 3) P = { x, y, z, mi: y - Math.max(CREUX + 4, (y - Math.max(bas, 0)) * .6) }; } this.m.set(c, P); return P; }
  garde() { const p = this.j.h.pos; let m = null, d = 48; for (const f of this.j.foes) if (f.boss && !f.mort && f.camp && f.et !== 'dort') { const P = this.perche(f); if (!P) continue; const e = Math.hypot(P.x - p.x, P.z - p.z); if (e < d) { d = e; m = f; } } if (m || REG !== 1) return m; /* les hautes sources : dès la montée, avant même le premier gardien */ for (const s of this.j.sources) if (s.et !== 'libre' && Math.hypot(s.pos.x - p.x, s.pos.z - p.z) < 75 && this.perche(s)) return s; return null; }
  bord(dt) {
    const j = this.j, h = j.h, p = h.pos, v = h.vel; if (j.art || h.et === 'mort') { this.up = null; this.tB = 0; return; }
    const f = this.up && !this.up.f.mort ? this.up.f : this.garde(); if (!f) { if (this.up) this.pose(); this.tB = 0; return; } const P = this.perche(f), dx = P.x - p.x, dz = P.z - p.z, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L;
    if (this.up) return this.monte(dt, f, P, ux, uz, L);
    if (h.touche > 0 && p.y > P.y - 4) { const s = -(v.x * ux + v.z * uz); if (s > 2 && sol(p.x + v.x * .2, p.z + v.z * .2) < P.y - CREUX && sol(p.x, p.z) > P.y - CREUX) { v.x += ux * (s + 5); v.z += uz * (s + 5); v.y = Math.min(v.y, 7); if (!(this.tR > j.tps)) { this.tR = j.tps + .6; a.set(p.x - ux * 1.5, p.y + 1, p.z - uz * 1.5); j.fx.gerbe(a, [VERT, 0xffffff, ROSE], 34, 9, { s: 1.4, h: 3 }); j.fx.onde(a.x, a.y, a.z, 6, VERT, .5); j.snd.goutte(); j.texte('Retenu', .8); } } }
    const I = j.I, fuit = I.mag > .3 && I.wx * ux + I.wz * uz < -.3 * I.mag; if (fuit && p.y < P.y - CREUX) this.la = null; if (p.y > P.y - CREUX || h.et === 'pique' || h.gr || fuit || f.boss && f.camp.et && f.camp.et !== 'combat') { this.tB = 0; if (p.y > P.y - CREUX && L < 34) this.haut(f, p.y); return; }
    const c = f.camp || f; if ((h.gr || h.et === 'mur' || h.surSol) && !(this.la === c && p.y < this.hi - 8)) { /* descendu à pied : ce n'est pas une chute */ this.tB = 0; if (p.y > P.mi) this.haut(f, p.y); else this.la = null; return; }
    if (this.la !== c || p.y > this.hi - 8 || !f.boss && h.vol > 0 && !h.surSol || (this.tB += dt) < .3) return; this.tB = 0; this.up = { f, t: 0 }; h.fau = h.att = h.esq = 0; h.et = 'air'; h.surSol = false; h.sup = null; p.y += .4; j.snd.goutte(); j.fx.onde(p.x, p.y, p.z, 9, VERT, .6); if (!this.dit) { this.dit = 1; j.texte('Le vent te remonte', 2); }
  }
  haut(f, y) { const c = f.camp || f; this.hi = y; this.la = c; }
  monte(dt, f, P, ux, uz, L) {
    const j = this.j, h = j.h, p = h.pos, v = h.vel, u = this.up, haut = p.y > P.y + 3; u.t += dt; h.inv = Math.max(h.inv, .3); if (u.t > 6) return this.pose();
    h.touche = Math.max(h.touche, .05); h.vol = h.volMax; const s = sol(p.x, p.z), dessous = !haut && s > p.y + 3; v.x = haut ? ux * 17 : dessous ? -ux * 12 : 0; v.z = haut ? uz * 17 : dessous ? -uz * 12 : 0; v.y = p.y > P.y + 6 ? 1 : 30; if ((u.p = (u.p || 0) - dt) <= 0) { u.p = .08; a.set(p.x, p.y - 1, p.z); j.fx.gerbe(a, [VERT, 0xffffff], 4, 4); }
    this.recule(f, P, dt); if (haut && s > P.y - 4) { u.r = u.r === undefined ? L : u.r; if (u.r - L > 4 || L < 6) this.pose(); }
  }
  seul(P) { for (const q of this.j.joueurs()) if (q !== this.j.h && q.et !== 'mort' && Math.hypot(q.pos.x - P.x, q.pos.z - P.z) < 40) return false; return true; }
  recule(f, P, dt) { const j = this.j; if (!j.meneur || !this.seul(P)) return; for (const q of j.foes) if (!q.boss && !q.mort && Math.hypot(q.pos.x - P.x, q.pos.z - P.z) < 45 && j.refuge) j.refuge.calme(q, .6); if (!f.boss || ['vole', 'assomme', 'nait'].includes(f.et)) return; if (j.refuge) j.refuge.calme(f, 1.5); if (f.et === 'garde') { f.et = 'va'; f.te = 1.5; } const x = P.x - f.pos.x, z = P.z - f.pos.z, L = Math.hypot(x, z), k = Math.min(L, 14 * dt); if (L > .5) { f.pos.x += x / L * k; f.pos.z += z / L * k; } }
  pose() { const h = this.j.h, u = this.up; this.up = null; h.vel.x *= .2; h.vel.z *= .2; h.touche = 0; h.inv = Math.max(h.inv, 1.5); this.sauf = u && !u.f.mort ? 1.5 : 0; this.fS = u && u.f; this.acc = 1.5; this.arr = 0; this.hi = -1e9; this.la = null; }
  accroche(dt) {
    const j = this.j, h = j.h, g = (h.gr || h.et === 'mur') && !(j.refuge && j.refuge.porteur()); if (!h.sauveB) { h.sauveB = h.blesse; const me = this; h.blesse = function (d, de, k) { if (de && me.acc > 0 && !(this.garde > 0)) return false; return this.sauveB(d, de, k); }; }
    if (h.surSol) this.y0 = h.pos.y; if (g && (h.pos.y - (this.y0 ?? h.pos.y) > 2 || this.acc > 0)) { this.acc = 1.5; this.arr = 0; if (j.meneur && (this.tC = (this.tC || 0) - dt) <= 0) { this.tC = .25; for (const f of j.foes) if (!f.mort && !f.boss && f.cib === h && j.refuge && f.pos.distanceTo(h.pos) < 30) j.refuge.calme(f, .5); } }
    else if (this.acc > 0) { if (h.surSol && !this.arr) { this.arr = 1; this.acc = 1.5; } if (h.att > 0 || h.fau > 0) this.acc = Math.min(this.acc, .2); /* qui frappe se découvre */ if (h.surSol || (this.air = (this.air || 0) + dt) > 3) this.acc -= dt; if (h.surSol) this.air = 0; }
  }
  vagues() {
    const j = this.j; if (CT || !j.meneur) return; const nl = j.sources.filter(s => s.et === 'libre').length;
    for (const s of j.sources) {
      if (s.et === 'libre') { s.vnc = null; continue; } if (s.et !== 'combat') { if (s.vL) { s.vL = null; if (s.defaites !== s.dV) s.vnc = null; } continue; } if (!s.vg || !s.n) continue;
      if (!s.vL || s.vN !== s.n) { const l = j.foes.filter(f => f.camp === s).slice(-s.vg[s.n - 1].length), V = s.vnc; s.vN = s.n; s.dV = s.defaites; s.vL = l; let k = []; if (V && V.n === s.n - 1 && V.nl === nl && V.k.length) { k = V.k.filter(i => l[i]); for (const i of k) l[i].fini(); j.texte(k.length > 1 ? k.length + ' gardiens déjà vaincus' : 'Un gardien déjà vaincu', 2); } s.vnc = { n: s.n - 1, nl, k }; }
      s.vL.forEach((f, i) => { if (f.mort && f.hp <= 0 && !s.vnc.k.includes(i)) s.vnc.k.push(i); });
    }
  }
  avis() {
    const j = this.j, S = j.survie, G = j.prog, h = j.h, D = this.av || (this.av = {}); if (j.cine || j.ecran || h.et === 'mort') return;
    if (!D.nuit && S && S.actif && S.baisse && S.t > 335 && S.t < 480) { D.nuit = 1; const col = S.abri(h.pos.x, h.pos.z); j.dit(col ? 'La terre en couleur te protège la nuit. Ici, rien ne te sentira.' : 'La terre en couleur te protège la nuit. La grise, non. Peins, ou rentre.', 5.5); j.fx.onde(h.pos.x, h.pos.y + .3, h.pos.z, 14, col ? VERT : 0xffffff, 1.2); if (j.bords) j.bords.pu = 1; }
    if (!D.pig && G) { if (G.chutes || G.perte) D.pig = 1; else if (G.pigment >= 60 && !j.chaud) { D.pig = 1; j.dit('Ton pigment tombe avec toi. Si tu tombes, il reste sur place : dépense-le au refuge avant un danger.', 6); } }
  }
  lame(dt) {
    const j = this.j, h = j.h, G = j.prog, l = this.nl; if (!l || !G) return; if (G.equipe.lame !== (l.e ? l.id : l.av)) { this.nl = null; this.vuL = 1; return; } if (j.chaud || j.cine || j.ecran || j.adieu || h.et === 'mort') return;
    const nom = i => { const n = O.LAMES[i].nom; return n[0].toLowerCase() + n.slice(1); }; if (G.acV && G.acV.id === 'lame' && (l.t -= dt) <= 0) { this.nl = null; this.vuL = 1; return; }
    if (l.e) G.action('lame', `Reprendre ${nom(l.av)}`, () => { G.met('lame', l.av); this.nl = null; }, -1);
    else G.action('lame', `Essayer ${nom(l.id)}`, () => { G.met('lame', l.id); this.vuL = 1; l.e = 1; l.t = 25; j.vib(30, .6); j.fx.gerbe(a.copy(h.pos).setY(h.pos.y + 1), [0xffffff, ROSE, VERT], 26, 8); j.crie(O.LAMES[l.id].l, 4); }, -1);
  }
  evt(n, x) { if (n === 'objet' && x.genre === 'lame' && !this.vuL && !this.nl && O.LAMES[x.id]) { const av = this.j.prog.equipe.lame; if (av && av !== x.id) this.nl = { id: x.id, av, t: 40 }; } }
  maj(dt) { this.accroche(dt); this.bord(dt); this.vagues(); this.avis(); if (this.sauf > 0 && this.fS && !this.fS.mort) { this.sauf -= dt; const P = this.perche(this.fS); if (P) this.recule(this.fS, P, dt); } this.lame(dt); }
  hud() { const j = this.j, h = j.h, d = h.et !== 'mort' && h.hp > 0 && h.hp <= 1.05 && h.max > 2 && !j.cine; if (d === this.der) return; this.der = d; $('vie').classList.toggle('der', d); this.v.classList.toggle('on', d); this.mot.style.display = d ? 'block' : 'none'; if (d) j.vib(60, .9); }
  sauve(S) { if (this.vuL) S.lameVue = 1; S.avis = this.av; if (!CT) S['vag' + REG] = this.j.sources.map(s => s.et === 'libre' ? 0 : { n: s.et === 'combat' ? Math.max(0, s.n - 1) : s.n, v: s.vnc || null }); }
  charge(S) { if (S.lameVue) this.vuL = 1; this.av = { ...S.avis }; const V = !CT && S['vag' + REG]; if (Array.isArray(V)) this.j.sources.forEach((s, i) => { const q = V[i]; if (!q || s.et === 'libre') return; s.n = q.n | 0; if (q.v && Array.isArray(q.v.k)) s.vnc = q.v; }); }
}
