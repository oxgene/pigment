import { REG } from './core.js?v=cad13fd6';
const $ = i => document.getElementById(i);
const TX = {
  or: [() => 'Éclat doré : <b>Parade</b>, sans bouger, juste avant le coup', () => 'Éclat doré : <b>Maj</b>, sans bouger, juste avant le coup'],
  ro: [() => 'Éclat rouge : <b>Esquive</b>, en poussant de côté', () => 'Éclat rouge : <b>Maj</b>, en allant de côté']
};
export class Premiers {
  constructor(j) { this.j = j; this.l = {}; this.act = null; this.t = 0; this.rp = 0; j.premiers = this; }
  sauve(S) { S.lec = this.l; }
  charge(S) { if (S.lec) this.l = { ...S.lec }; else if (S.lib && S.lib[1] || S.reg > 1) this.l = { or: 9, ro: 9, pe: 1 }; }
  evt(n) { if (n === 'pare') { this.l.or = 9; if (this.act === 'or') this.fin(); } }
  menace() { const j = this.j; let m = null, d = 11; for (const f of j.foes) if (!f.mort && f.et === 'arme' && f.dh < d && f.cib === j.h) { d = f.dh; m = f; } return m; }
  maj(dt) {
    const j = this.j, h = j.h; if (REG !== 1) return; this.rp = Math.max(0, this.rp - dt);
    if (h.et === 'pique') this.pq = 1; else if (this.pq) { this.pq = 0; if (h.surSol && h.raide > 0 && !this.l.pe && h.nDore + (this.np = (this.np || 0) + 1) > 1) { this.l.pe = 1; j.dit('Chaque plongeon rend sa couleur au sol. Ce que tu peins te gardera, la nuit.', 5); } }
    if (j.duo && !this.l.dos && j.foes.some(f => !f.mort && f.lourd && f.dh < 16)) { this.l.dos = 1; j.dit('L’un l’occupe, l’autre frappe dans son dos.', 4); }
    if (!this.l.he && !j.cine && !j.nuit && j.sources.filter(s => s.et === 'libre').length === 1 && !j.foes.some(f => !f.mort && f.dh < 40) && (this.tH = (this.tH || 0) + dt) > 22) { this.l.he = 1; if ((j.val['l.heron'] || 0) < 3) j.dit('À l’est de la plaine, un héron de paille monte la garde. Il est assis sur quelque chose.', 5); }
    if (this.act || this.rp > 0 || j.doux || !h.surSol || h.et === 'mort' || this.l.or > 2 && this.l.ro > 2) return;
    const f = this.menace(); if (!f) return; const k = f.teinte ? 'or' : 'ro'; if ((this.l[k] || 0) > 2) return;
    this.l[k] = (this.l[k] || 0) + 1; this.act = k; this.f = f; this.t = 2.4; if (this.l[k] === 1) j.ralenti = Math.max(j.ralenti, .8);
  }
  fin() { this.act = null; this.rp = 6; $('tE').classList.remove('pulse'); const e = $('aide'); if (e._i === -7) { e._i = -1; e.style.opacity = 0; } }
  place() { const b = $('but'), m = /translate\(([-\d.]+)px, ?([-\d.]+)px\)/.exec(b.style.transform), W = this.j.vu ? this.j.vu.W : null; if (!m || !W) return; const x = +m[1], y = +m[2], mi = Math.abs(x - W.w / 2) < W.w * .42, op = i => +$(i).style.opacity > .1, k = mi && (op('aide') && y < 190 || op('info') && y < 215) || $('ob').classList.contains('on') && x < 440 && y < 300 && y > 85; if (k !== this.vk) { this.vk = k; b.style.opacity = k ? 0 : 1; } }
  hud(dt) {
    this.place(); if (!this.act) return; const j = this.j, e = $('aide'), h = j.h; if (h.esq > 0 && this.act === 'ro') this.l.ro = (this.l.ro || 0) + 1; if ((this.t -= dt) <= 0 || j.cine || j.rap > 0 || h.et === 'mort') return this.fin();
    if (e._i !== -7) { e._i = -7; e.innerHTML = TX[this.act][document.body.classList.contains('tact') ? 0 : 1](); document.querySelectorAll('.pulse').forEach(b => b.classList.remove('pulse')); $('tE').classList.add('pulse'); } e.style.opacity = 1;
  }
}
