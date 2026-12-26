// La qualité suit la vitesse de l'appareil. Du plus discret au plus visible ; l'héroïne et les gestes ne changent jamais.
export const NIVEAUX = [{ nom: 'fine', herbe: 1, dos: 1, ombre: true, H: 750 }, { nom: 'pleine', herbe: 1, dos: 1, ombre: true, H: 590 }, { nom: 'herbe allégée', herbe: .55, dos: .5, ombre: true, H: 590 }, { nom: 'décor allégé', herbe: .28, dos: .2, ombre: false, H: 590 }, { nom: 'définition 500', herbe: .28, dos: .2, ombre: false, H: 500 }, { nom: 'définition 430', herbe: .2, dos: .1, ombre: false, H: 430 }];
export class Qualite {
  constructor(applique) { this.applique = applique; this.zero(); }
  zero() { this.n = 0; this.t = 0; this.lent = 0; this.bien = 0; this.plafond = 0; this.avant = 0; this.ici = -1; this.sans = 0; this.monte = 0; this.pause = 3; this.bas = 0; }
  va(n) { this.n = n; this.bas = Math.max(this.bas, n); this.pause = 2; this.lent = this.bien = 0; this.applique(NIVEAUX[n]); }
  // une fois par seconde, avec le nombre d'images de cette seconde
  seconde(f) {
    if (this.pause > 0) { this.pause--; return; } const but = this.plafond || 60; if (f < but * .87) { this.lent++; this.bien = 0; } else { this.bien++; this.lent = 0; }
    if (this.lent >= 3) {
      // alléger n'a rien changé deux fois de suite, et l'image est calée : c'est l'appareil qui bride (économie d'énergie), pas le jeu
      if (this.n !== this.ici && this.n && Math.abs(f - this.avant) <= 2) this.sans++; else if (this.n !== this.ici) this.sans = 0; if (this.sans >= 2 && f >= 28 && f <= 32) { this.plafond = 30; this.sans = 0; this.va(0); return; }
      this.avant = f; this.ici = this.n; if (this.n < NIVEAUX.length - 1) this.va(this.n + 1); else this.lent = 0;
    } else if (this.bien >= 25 && this.n > 0 && this.monte < 1) { this.monte++; this.va(this.n - 1); }
  }
  texte() { return `${this.n} sur ${NIVEAUX.length - 1}, ${NIVEAUX[this.n].nom}${this.bas > this.n ? ` (au plus bas ${this.bas})` : ''}${this.plafond ? '\nplafond     30 images/s, imposé par l’appareil' : ''}`; }
}
