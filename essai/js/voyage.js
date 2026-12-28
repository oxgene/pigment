const $ = i => document.getElementById(i), LIBRE = 5, PRES = 42, LOIN = 80;
export class Voyage {
  constructor(j) {
    this.j = j; this.r = ''; this.deb = this.coup = this.fin = -99; this.tv = 0; j.mods.push({ maj: dt => { if ((this.tv -= dt) > 0) return; this.tv = .2; this.suit(); if (j.ecran === 'pause') this.bouton(); }, evt: n => { if (n === 'blesse') this.coup = j.tps; } });
    const p = $('pause'); if (p) new MutationObserver(() => { if (p.classList.contains('on')) { this.suit(); this.bouton(); } }).observe(p, { attributes: true, attributeFilter: ['class'] });
  }
  chasse(q) { const p = q.pos; for (const f of this.j.foes) { if (f.mort || f.leger && !f.camp) continue; const d = f.pos.distanceTo(p); if (d < PRES || d < 70 && f.cib === q && f.et !== 'va' && f.et !== 'nait' && f.et !== 'sonne') return true; } return false; }
  pres(B) { const p = this.j.h.pos, q = B.pos && isFinite(B.pos.x) ? B.pos : B.proche && B.seg ? B.proche(this.v0 = this.v0 || p.clone()) : null; return !q || Math.hypot(q.x - p.x, q.z - p.z) < LOIN; }
  arene() { const j = this.j, p = j.h.pos; return !['erre', 'paix'].includes(j.boss.et) && this.pres(j.boss) || j.boss2.et === 'combat' && this.pres(j.boss2) || !!(j.ct && j.ct.boss && j.ct.boss.et === 'combat' && this.pres(j.ct.boss)) || !!(j.art && j.art.r.et === 'combat') || j.sources.some(s => s.et === 'combat' && s.pos.distanceTo(p) < LOIN); }
  cause() { const j = this.j, h = j.h; if (this.arene()) return 'Combat en cours'; if (this.chasse(h)) return 'On te poursuit'; for (const q of j.joueurs()) if (q !== h && q.et !== 'mort' && q.pos.distanceTo(h.pos) < 120 && this.chasse(q)) return 'Ton ami combat'; return ''; }
  suit() { const j = this.j, t = j.tps, r = this.cause(); if (r) { if (!this.r && t - this.fin > LIBRE) this.deb = t; this.fin = t; } this.r = r; }
  ferme() { const j = this.j; if (j.h.et === 'mort') return 'Tu es tombé'; this.suit(); const n = Math.ceil(LIBRE - j.tps + Math.max(this.deb, this.coup)); return this.r && n > 0 ? `${this.r} : éloigne-toi, ou reste ${n} s sans être touché` : ''; }
  bouton() { const b = $('pY'); if (!b) return; const r = this.ferme(), h = r ? `Voyager<small style="display:block;max-width:220px;margin:0 auto;font-size:.72rem;font-weight:600;line-height:1.1">${r}</small>` : 'Voyager'; if (this.vu === h) return; this.vu = h; b.innerHTML = h; b.disabled = !!r; b.style.opacity = r ? .55 : ''; b.style.filter = r ? 'grayscale(1)' : ''; }
}
