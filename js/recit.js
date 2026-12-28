import { REG } from './core.js?v=abee2305';
const MOTS = { pigment: 'Une tasse pour celle qui couche. C’est l’usage.', niveau: 'Tu te sens mieux, ça se voit. Avançons pendant qu’il fait clair.' };
export class Recit {
  constructor(j) { this.j = j; this.l = {}; this.at = []; }
  sauve(S) { S.rec = this.l; }
  charge(S) { if (S.rec) this.l = { ...S.rec }; else if (S.lib && S.lib[0] || S.reg > 1) this.l = { pigment: 1, niveau: 1 }; }
  evt(n) { if (REG === 1 && MOTS[n] && !this.l[n]) { this.l[n] = 1; this.at.push(n); } }
  maj() { const j = this.j, B = j.boss; /* Marthe se lève : une seule phrase, et elle dit vrai */ if (REG === 1 && B && !this.l.lever && (B.et === 'eveil' || B.et === 'combat')) { this.l.lever = 1; j.crie('Regarde sa main. Quand ça monte, écarte-toi.', 4); } if (!this.at.length || j.cine || j.ecran || j.nuit || j.h.et === 'mort' || j.foes.some(f => !f.mort && f.dh < 40)) return; j.dit(MOTS[this.at.shift()], 4); }
}
