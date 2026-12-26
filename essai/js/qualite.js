export const NIVEAUX = [{ nom: 'fine', H: 750, herbe: 1, ombre: 1 }, { nom: 'pleine', H: 590, herbe: 1, ombre: 1 }, { nom: 'herbe allégée', H: 590, herbe: .6, ombre: 2 }, { nom: 'décor allégé', H: 540, herbe: .34, ombre: 3 }, { nom: 'définition 460', H: 460, herbe: .28, ombre: 4 }, { nom: 'définition 390', H: 390, herbe: .2, ombre: 6 }];
export class Qualite {
  constructor(applique) { this.applique = applique; this.n = 1; this.lent = 0; this.bien = 0; this.plafond = 0; this.avant = 0; this.ici = -1; this.sans = 0; this.monte = 0; this.pause = 3; this.bas = 1; }
  va(n) { this.n = n; this.bas = Math.max(this.bas, n); this.pause = 2; this.lent = this.bien = 0; this.applique(NIVEAUX[n]); }
  seconde(f) {
    if (this.pause > 0) { this.pause--; return; } const but = this.plafond || 60; if (f < but * .87) { this.lent++; this.bien = 0; } else { this.bien++; this.lent = 0; }
    if (this.lent >= 3) {
      if (this.n !== this.ici && this.ici >= 0 && Math.abs(f - this.avant) <= 2) this.sans++; else if (this.n !== this.ici) this.sans = 0; if (this.sans >= 2 && f >= 28 && f <= 32) { this.plafond = 30; this.sans = 0; this.va(1); return; }
      this.avant = f; this.ici = this.n; if (this.n < NIVEAUX.length - 1) this.va(this.n + 1); else this.lent = 0;
    } else if (this.n > 0 && this.monte < 2 && this.bien >= (this.monte ? 30 : 8)) { this.monte++; this.va(this.n - 1); }
  }
  texte() { return `${NIVEAUX[this.n].nom}${this.plafond ? ', 30 images/s imposées par l’appareil' : ''}`; }
}
