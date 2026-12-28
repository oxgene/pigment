import { REG } from './core.js?v=840d2432';
const K = 'pb' + REG;
export class Reprise {
  constructor(j) { this.j = j; j.reprise = this; this.b = this.q = 0; this.k = ''; this.t = 0; }
  phase() { const j = this.j, B = REG === 1 ? j.boss : j.boss2; if (!B || B.et === 'paix' || B.fini === true) return 0; if (B.rp) return B.rp; if (REG === 1) return B.debout ? B.ph : 0; if (REG === 2) return B.et === 'genou' ? 4 : B.et === 'combat' ? B.phase + 1 : 0; return REG === 3 && B.et === 'combat' ? B.phase : 0; }
  vagues() { return this.j.sources.map(s => s.et === 'combat' ? Math.max(0, s.n - 1) : s.et === 'libre' ? 0 : s.n); }
  maj(dt) {
    const j = this.j, h = j.h, n = performance.now(); if (this.tR && n - this.tR > 900) { h.inv = Math.max(h.inv, 1.5); h.tamp = h.tampE = h.tampS = 0; } this.tR = n; if ((this.t -= dt) > 0) return; this.t = .4;
    this.b = this.phase(); this.q = REG === 5 && j.boss2 && j.boss2.st === 2 ? j.boss2.qC || 0 : 0; const k = this.b + '/' + this.q + '/' + (REG === 5 ? j.val['n.blanc'] | 0 : REG === 4 ? j.boss2.phase : REG === 1 && this.b ? j.boss.acquis().map(v => v > 1 ? Math.ceil(v / 60) : v).join('') : 0) + '/' + this.vagues(); if (k === this.k) return; const neuf = !this.k; this.k = k; if (!neuf && h.et !== 'mort') j.vu.sauve();
  }
  sauve(S) { const b = this.phase(), n = this.vagues(), o = { b: b > 1 ? b : 0, q: this.q, n }; if (REG === 1 && b > 0 && this.j.boss.acquis) { const d = this.j.boss.acquis(); if (b > 1 || d.some((v, i) => v < this.j.boss.sceaux[i].max)) { o.b = b; o.d = d; } } if (o.b || o.q || n.some(v => v > 0)) S[K] = o; else delete S[K]; }
  charge(S) {
    const o = S[K], j = this.j; if (!o) return; (o.n || []).forEach((v, i) => { const s = j.sources[i]; if (s && s.et === 'blanc') s.n = Math.max(0, v | 0); });
    if (o.q && REG === 5) j.boss2.qC = this.q = Math.min(3, o.q | 0); const b = Math.min(4, o.b | 0); if (!(b > 1 || b && o.d)) return; if (REG === 1) { if (!j.vic && j.sources.every(s => s.et === 'libre')) j.boss.reprend(Math.min(3, b), o.d); } else if (j.boss2.et !== 'paix') j.boss2.rp = b;
  }
}
