import { REG, V3, clamp } from './core.js?v=d24e7203';
import { sol } from './world.js?v=d24e7203';
import * as O from './objets.js?v=d24e7203';
const $ = i => document.getElementById(i), v = V3(), w = V3();
const GOUTTE = '<svg viewBox="0 0 14 20" style="display:block;margin:auto;width:18px;height:25px;filter:drop-shadow(0 1px 3px #000a)"><path d="M7 1C3 7 1 10 1 13a6 6 0 0 0 12 0C13 10 11 7 7 1z" fill="#ffb52e" stroke="#fff" stroke-width="1.6"/></svg>';
const signe = () => { const e = document.createElement('div'); e.style.cssText = 'position:absolute;left:0;top:0;display:none;text-align:center;font-weight:700;font-size:.86rem;white-space:nowrap;pointer-events:none;text-shadow:0 1px 5px #000c'; e.innerHTML = GOUTTE + '<span></span>'; $('hud').append(e); return e; };
export class Reperes {
  constructor(j) { this.j = j; this.t = 0; this.tR = 25; this.s = null; this.n = 0; }
  payes() { const P = this.j.prog; let n = 0, r = P.pigment; for (let l = P.niveau; n < 9 && r >= O.cout(l); l++) { r -= O.cout(l); n++; } return n; }
  pose(e, p, texte, bord) { // e suit un point du monde ; bord : il reste visible au bord de l'image
    const W = this.j.vu.W, C = this.j.cam; w.copy(p).project(C); let x = w.x, y = w.y; const der = w.z > 1, hors = der || Math.abs(x) > .88 || Math.abs(y) > .74; if (hors && !bord) { this.cache(e); return; }
    if (hors) { if (der) { x = -x; y = -.2; } const d = Math.max(Math.abs(x), .01); if (der || Math.abs(x) > .88) x = x / d * .84; y = clamp(y, -.35, .5); }
    if (!e._on) { e._on = 1; e.style.display = 'block'; } if (e._t !== texte) { e._t = texte; e.lastChild.textContent = texte; } const X = Math.round((x * .5 + .5) * W.w), Y = Math.round((-y * .5 + .5) * W.h); if (e._x !== X || e._y !== Y) { e._x = X; e._y = Y; e.style.transform = `translate(${X}px,${Y}px) translate(-50%,-100%)`; }
  }
  cache(e) { if (e && e._on) { e._on = 0; e.style.display = 'none'; } }
  hud(dt) { this.grandir(dt); this.choix(dt); }
  grandir(dt) {
    const j = this.j, h = j.h, P = j.prog; this.tR -= dt; if ((this.t -= dt) <= 0) {
      this.t = .5; this.n = P.pigment >= P.cout ? this.payes() : 0; this.s = null; const ok = this.n > 0 && P.calme() && !j.sources.some(s => s.et === 'combat');
      if (ok) { let m = 170; for (const s of j.sources) if (s.et === 'libre') { const d = s.pos.distanceTo(h.pos); if (d < m) { m = d; this.s = s; } } }
      this.tD = this.s ? Math.round(this.s.pos.distanceTo(h.pos)) : 0; if (this.tD !== this.vG) { this.vG = this.tD; this.tG = `Grandir, ${this.tD} m`; } const ret = Math.round(P.attendu()) - P.niveau;
      if (ok && this.tR <= 0 && !j.occupe) {
        const p = j.vu.porte && j.vu.porte(); if (p && !this.dP && ret > 1 && p.distanceTo(h.pos) < 45) { this.dP = 1; this.tR = 90; j.dit('Attends. Avant de passer, repose-toi près d’une fleur ouverte. De l’autre côté, le Blanc est plus fort.', 5); }
        else if (this.s && ret > 1 && this.tD > 20) { this.tR = 150; /* la phrase attend parfois : dépensé entre-temps, ou déjà devant la fleur, Dogu se tait */ j.dit(this.n > 1 ? `Tu portes de quoi grandir ${this.n} fois. La fleur est à ${this.tD} pas.` : `Tu portes de quoi grandir. La fleur est à ${this.tD} pas.`, 4, 'Dogu', () => P.pigment >= P.cout && !!this.s && this.tD > 9); }
      }
      if (!this.dA && REG > 1 && ret > 3 && !j.sources.some(s => s.et === 'libre') && P.calme()) { this.dA = 1; j.dit('Ici, tout frappe plus fort que toi. Rends une première source, puis dépense ton pigment près d’elle.', 5.5); }
      const a = $('act'), or = !!(this.n && P.acV && P.acV.id === 'repos'); if (or !== this.or) { this.or = or; a.style.background = or ? '#ffd98a' : ''; }
    }
    if (this.s && this.tD > 9 && !j.cine && !j.ecran && h.et !== 'mort') { const e = this.eG = this.eG || signe(); v.copy(this.s.pos); v.y += 7; this.pose(e, v, this.tG, this.tD < 60); } else this.cache(this.eG);
  }
  choix(dt) {
    const j = this.j, B = j.boss2; if (!B || B.et !== 'choix' || j.cine || j.ecran || B.fin > 0 || B.nT >= 3 || !(B.te > 2) || j.h.et === 'mort') { this.cache(this.e1); this.cache(this.e2); return; }
    const p = B.lieu || B.pos, h = j.h, e1 = this.e1 = this.e1 || signe(), e2 = this.e2 = this.e2 || signe(); let x = h.pos.x - p.x, z = h.pos.z - p.z, L = Math.hypot(x, z); const n = Math.min(3, B.nT | 0), D = Math.max(0, Math.ceil(40 - L)); if (n !== this.vN) { this.vN = n; this.tF = 'Frappe le blanc, ' + n + ' sur 3'; } if (D !== this.vD) { this.vD = D; this.tE = D ? 'Éloigne-toi, ' + D + ' m' : 'Éloigne-toi'; }
    if (L < 5) { x = -p.x; z = -128 - p.z; } L = Math.hypot(x, z) || 1; v.copy(p); v.y += 3.4; this.pose(e1, v, this.tF, true); v.set(p.x + x / L * 41, 0, p.z + z / L * 41); v.y = Math.max(sol(v.x, v.z), p.y) + 5; this.pose(e2, v, this.tE, true);
    if ((this.tO = (this.tO || 0) - dt) <= 0) { this.tO = 3; j.fx.onde(p.x, p.y + .5, p.z, 40, 0xffd98a, 2.4); }
  }
}
