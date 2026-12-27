const TYPE = { souvenir: 'stele', vue: 'tour', poids: 'coffre', lampes: 'autel', coffre: 'coffre', gardien: 'gardien', duel: 'gardien', passage: 'raccourci', salle: 'ruine', cave: 'grotte', brasero: 'raccourci', marchand: 'camp', verite: 'fresque' };
export class Signes {
  constructor(j) { this.j = j; this.l = []; this.t = 0; }
  ajoute(id, genre, nom, pos, fait) { const j = this.j, cle = 'sg.' + id; this.l.push({ id, cle, pos, d: { type: TYPE[genre] || 'coffre', nom, genre }, get et() { return fait() ? 3 : j.val[cle] || 0; } }); }
  maj(dt) { if ((this.t -= dt) > 0) return; this.t = .6; const j = this.j; for (const s of this.l) { const e = s.et; if (e > 1) continue; const q = j.proche(s.pos), d = Math.hypot(q.pos.x - s.pos.x, q.pos.z - s.pos.z); if (d < 40) j.monte(s.cle, 2, true); else if (e < 1 && d < 150) j.monte(s.cle, 1, true); } }
  montre(p, R) { let n = 0; for (const s of this.l) if (s.et < 1 && s.pos.distanceTo(p) < R) { n++; this.j.monte(s.cle, 1); } return n; }
}
