import { REG, U, clamp, damp } from './core.js?v=dace168b';
import { sol } from './world.js?v=dace168b';
const MAX = 20, PRES = 4, VU = [45, 70];
const N3 = ['Aucune source ne coule ici.', 'Une source coule.', 'Deux sources coulent.', 'Trois sources coulent.'], RG = ['La première est', 'La deuxième est', 'La troisième est'];
const P3 = ['Aucun pistil n’est ouvert.', 'Un pistil est ouvert.', 'Deux pistils sont ouverts.', 'Trois pistils sont ouverts.'], RP = ['Le premier est', 'Le deuxième est', 'Le troisième est'];
const OU = { 1: ['en bas', 'en haut', 'près du totem'], 2: ['à la valve', 'au cœur', 'à l’écluse, dans le bras mort'], 3: ['près des bancs', 'près du peigne', 'tout en haut'], 5: ['en bas', 'à l’est', 'au couchant'] };
const VILLE = ['Aucune source ne coule ici. Cherchons dans les rues.', 'Une source coule. Il en reste deux dans les rues.', 'Deux sources coulent. Il en reste une dans les rues.'];
const PORTEUR = { 1: 'La colline nous attend, au milieu.', 2: 'Le Rieur est au bout du fleuve.', 3: 'La Traîne t’attend, au milieu.', 4: 'Le palais est ouvert, au fond.', 5: 'Le cœur nous attend, au fond.' };
const BLESSE = { 1: 'La colline t’a vue. Ses blessures sont restées. On y retourne.', 2: 'Le Rieur est blessé. Il est encore là, au bout du fleuve.', 3: 'La Traîne est blessée. Elle tourne encore, au milieu.', 4: 'Le miroir a déjà cédé une fois. On retourne au palais.', 5: 'Ce blanc-là n’a pas fini. On retourne au cœur.' };
const FAIT = { 1: 'La plaie est ouverte dans la plaine. En dessous, ça bat.', 2: 'Le Rieur s’est tu. Derrière lui, des îles. Passons la porte.', 3: 'La Traîne ne tourne plus. La porte est ouverte, passons.', 4: 'La ville s’est tue. La porte est ouverte, passons.', 5: 'C’est fini. La couleur est revenue. On peut marcher.' };

export class Retour {
  constructor(j) { this.j = j; j.retour = this; this.L = []; this.t = 0; this.A = U.uPou.value.map(v => ({ v, q: null })); }
  sauve(S) { if (this.L.length) S.pou = this.L; else delete S.pou; }
  charge(S) {
    if (Array.isArray(S.pou)) this.L = S.pou.filter(q => Array.isArray(q) && q.length > 3 && q.every(Number.isFinite)).slice(-MAX).map(q => [q[0], q[1], q[2], clamp(q[3] | 0, 0, 3)]);
    for (const [r, x, z] of this.L) if (r === REG && !this.j.monde.vivant(x, z)) this.j.monde.fleurit(x, z, 9, .05, false); /* la couleur de cette place ne s'oublie pas */
  }
  evt(n, x) { if (n === 'tue') this.couche(x); else if (n === 'reprend') this.reprend(x); }
  couche(f) {
    if (!f || f.leger || f.boss || !f.pos) return; const o = f.terre, x = o ? o.p.x - Math.sin(o.yaw) * o.lo * .5 : f.pos.x, z = o ? o.p.z - Math.cos(o.yaw) * o.lo * .5 : f.pos.z, y = sol(x, z), L = this.L, p = this.j.h.pos;
    if (y < 2 || Math.abs(f.pos.y - y) > 8 || L.some(q => q[0] === REG && Math.hypot(q[1] - x, q[2] - z) < PRES)) return;
    if (L.length >= MAX) { /* plein : une autre contrée d'abord, sinon la place la plus loin des yeux */ let i = L.findIndex(q => q[0] !== REG); if (i < 0) { let d = -1; L.forEach((q, k) => { const e = Math.hypot(q[1] - p.x, q[2] - p.z); if (e > d) { d = e; i = k; } }); } L.splice(i, 1); }
    L.push([REG, Math.round(x * 10) / 10, Math.round(z * 10) / 10, 0]);
  }
  reprend(x) { if (x.compte) { for (const q of this.L) if (q[0] === REG) q[3] = Math.min(3, q[3] + 1); this.garde = 2; } const p = x.muet ? '' : this.phrase(); if (p) { this.mot = p; this.j.dit(p, 5); } }
  phrase() {
    const j = this.j, S = j.S, V = j.val, B = REG === 1 ? j.boss : j.boss2, l = j.sources.slice(0, 3), reste = l.filter(s => s.et !== 'libre'), n = l.length - reste.length, o = S['pb' + REG];
    if (REG === 1 && j.vic) { const M = j.marthe; if (M && !V.marthe) { if (M.loin < 150) return ''; M.rDit = 1; return 'La colline est tombée. On ne l’a pas couchée. C’est près de la plaie.'; } return FAIT[1]; }
    if (REG === 2 && B.et === 'paix') return S.vuP3 ? FAIT[2] : ''; if (REG > 2 && j.ct.fini) return FAIT[REG]; if (REG === 3 && !j.ct.vu || REG === 5 && V['n.choix']) return '';
    if (o && (o.b || o.q) || REG === 4 && B.phase > 0 || REG === 5 && V['n.blanc'] > 0) return BLESSE[REG];
    if (REG === 5 && n > 1 && !(V['n.houle'] > 0)) return P3[n] + ' Une porte bleue nous attend.'; const N = REG === 5 ? P3 : N3;
    if (!reste.length) return REG === 1 && j.survie && j.survie.veille ? 'Trois sources coulent. La colline se lève à l’aube. Dormons au refuge.' : N[3] + ' ' + PORTEUR[REG]; if (REG === 4) return VILLE[n];
    let m = null; if (REG === 2 && j.art) { j.art.but(); m = reste.find(s => s === j.art.butS); } /* celle que montre la flèche */ if (!m) { const h = j.h.pos; m = reste.reduce((a, b) => b.pos.distanceToSquared(h) < a.pos.distanceToSquared(h) ? b : a); }
    return `${N[n]} ${(REG === 5 ? RP : RG)[n]} ${OU[REG][l.indexOf(m)]}.`;
  }
  maj(dt) {
    if (this.garde > 0 && (this.garde -= dt) <= 0) this.j.vu.sauve();
    if ((this.t -= dt) <= 0) { this.t = .5; const p = this.j.h.pos; this.D = this.L.filter(q => q[0] === REG && q[3]).map(q => [q, Math.hypot(q[1] - p.x, q[2] - p.z)]).filter(q => q[1] < VU[1]).sort((a, b) => a[1] - b[1]).slice(0, 6); for (const [q] of this.D) if (!this.A.some(a => a.q === q)) { const a = this.A.find(a => !a.q); if (a) { a.q = q; a.v.set(q[1], q[2], 0, 0); } } }
    let on = 0; for (const a of this.A) if (a.q) { const e = this.D.find(d => d[0] === a.q), c = e ? a.q[3] / 3 * clamp((VU[1] - e[1]) / (VU[1] - VU[0]), 0, 1) : 0; a.v.z = damp(a.v.z, c, 1.6, dt); if (a.v.z < .01 && !c) { a.v.z = 0; a.q = null; } else on = 1; } U.uPoN.value = on;
  }
}
