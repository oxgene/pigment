import { REG } from './core.js?v=d8b60b34';
const MOTS = { pigment: 'Garde-le. Ça sert. Ne me demande pas à quoi ça servait.', niveau: 'Voilà. Tu te sens mieux ? C’est tout ce qui compte.' };
export class Recit {
  constructor(j) { this.j = j; this.l = {}; this.at = []; }
  sauve(S) { S.rec = this.l; }
  charge(S) { if (S.rec) this.l = { ...S.rec }; else if (S.lib && S.lib[0] || S.reg > 1) this.l = { pigment: 1, niveau: 1 }; }
  evt(n) { if (REG === 1 && MOTS[n] && !this.l[n]) { this.l[n] = 1; this.at.push(n); } }
  maj() { const j = this.j; if (!this.at.length || j.cine || j.ecran || j.nuit || j.h.et === 'mort' || j.foes.some(f => !f.mort && f.dh < 40)) return; j.dit(MOTS[this.at.shift()], 4); }
}
