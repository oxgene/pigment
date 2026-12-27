import { REG } from './core.js?v=a78f4111';
const $ = i => document.getElementById(i);
const TX = {
  or: [() => 'Éclat doré : <b>Parade</b>, sans bouger, juste avant le coup', () => 'Éclat doré : <b>Maj</b>, sans bouger, juste avant le coup'],
  ro: [() => 'Éclat rouge : <b>Esquive</b>, en poussant de côté', () => 'Éclat rouge : <b>Maj</b>, en allant de côté']
};
const une = L => { let n = 0; for (const s of L) if (s.et === 'libre') n++; return n === 1; }, pres = L => { for (const f of L) if (!f.mort && f.dh < 40) return true; return false; }, voit = i => +$(i).style.opacity > .1;
export class Premiers {
  constructor(j) { this.j = j; this.l = {}; this.act = null; this.t = 0; this.rp = 0; j.premiers = this; }
  sauve(S) { S.lec = this.l; }
  charge(S) { if (S.lec) this.l = { ...S.lec }; else if (S.lib && S.lib[1] || S.reg > 1) this.l = { or: 9, ro: 9, pe: 1 }; }
  evt(n) { if (n === 'pare') { this.l.or = 9; if (this.act === 'or') this.fin(); } }
  menace() { const j = this.j; let m = null, d = 11; for (const f of j.foes) if (!f.mort && f.et === 'arme' && f.dh < d && f.cib === j.h) { d = f.dh; m = f; } return m; }
  maj(dt) {
    const j = this.j, h = j.h; if (REG !== 1) return; this.rp = Math.max(0, this.rp - dt);
    if (h.et === 'pique') this.pq = 1; else if (this.pq) { this.pq = 0; if (h.surSol && h.raide > 0 && !this.l.pe && h.nDore + (this.np = (this.np || 0) + 1) > 1) { this.l.pe = 1; j.dit('Chaque plongeon rend sa couleur au sol. Ce que tu peins te gardera, la nuit.', 5); } }
    if (j.duo && !this.l.dos && j.foes.some(f => !f.mort && f.lourd && f.dh < 16)) { this.l.dos = 1; j.crie('L’un l’occupe, l’autre frappe dans son dos.', 4); }
    if (!this.l.he && !j.cine && !j.nuit && une(j.sources) && !pres(j.foes) && (this.tH = (this.tH || 0) + dt) > 22) { this.l.he = 1; if ((j.val['l.heron'] || 0) < 3) j.dit('À l’est de la plaine, un héron de paille monte la garde. Il est assis sur quelque chose.', 5); }
    if (this.act || this.rp > 0 || j.doux || !h.surSol || h.et === 'mort' || this.l.or > 2 && this.l.ro > 2) return;
    const f = this.menace(); if (!f) return; const k = f.teinte ? 'or' : 'ro'; if ((this.l[k] || 0) > 2) return;
    this.l[k] = (this.l[k] || 0) + 1; this.act = k; this.f = f; this.t = 2.4; if (this.l[k] === 1) j.ralenti = Math.max(j.ralenti, .8);
  }
  fin() { this.act = null; this.rp = 6; $('tE').classList.remove('pulse'); const e = $('aide'); if (e._i === -7) { e._i = -1; e.style.opacity = 0; } }
  place() { const b = $('but'), W = this.j.vu ? this.j.vu.W : null; if (b._x === undefined || !W) return; const x = b._x, y = b._y, mi = Math.abs(x - W.w / 2) < W.w * .42, k = mi && (y < 190 && voit('aide') || y < 215 && voit('info')) || $('ob').classList.contains('on') && (document.body.classList.contains('tact') ? mi && y < 190 : x < 440 && y < 300 && y > 85); const f = k && this.j.boss2 && this.j.boss2.et === 'combat', m = f && y < 225 ? Math.round(225 - y) : 0; /* face à un Porteur du ciel, la pointe descend sous le texte au lieu de disparaître */ if (m !== this.vm) { this.vm = m; b.style.marginTop = m ? m + 'px' : ''; } const c = k && !f; if (c !== this.vk) { this.vk = c; b.style.opacity = c ? 0 : 1; } }
  hud(dt) {
    this.place(); if (!this.act) return; const j = this.j, e = $('aide'), h = j.h; if (h.esq > 0 && this.act === 'ro') this.l.ro = (this.l.ro || 0) + 1; if ((this.t -= dt) <= 0 || j.cine || j.rap > 0 || h.et === 'mort') return this.fin();
    if (e._i !== -7) { e._i = -7; e.innerHTML = TX[this.act][document.body.classList.contains('tact') ? 0 : 1](); document.querySelectorAll('.pulse').forEach(b => b.classList.remove('pulse')); $('tE').classList.add('pulse'); } e.style.opacity = 1;
  }
}
