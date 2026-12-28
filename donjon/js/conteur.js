// conteur.js : qui parle, quand, et ce dont la tour se souvient. Tourne chez l'hôte seulement.
// Tout ce qui doit survivre à un changement d'hôte est dans S.hist (notes compris) ; la file d'attente, non.
import { FILS, JOURNAL_FILS } from './fils.js?v=655e1c14';
import { SCENES, EVT_DRAPEAUX, MORT, JOURNAL } from './scenes.js?v=655e1c14';
import { GUILDE, CLASSES_DIT, APPROCHE, PALIERS, LIEUX_EVT, INSCRIPTIONS, EN_CHEMIN } from './recit.js?v=655e1c14';
import { EVENEMENTS, FINS } from './donjon.js?v=655e1c14';
import { MONSTRES } from './classes.js?v=655e1c14';

// importance : une réplique ne coupe que ce qui pèse moins qu'elle
export const POIDS = { bavardage: 1, scene: 2, evenement: 3, fil: 4, mort: 5 };
// durée d'affichage d'une réplique, en secondes (l'interface doit prendre la même)
export const dureeLigne = t => Math.max(1.8, Math.min(5.5, 1.1 + t.length * 0.045));

const GARDIENS = ['portier', 'cloche', 'architecte'], MAX = 95;
const PLAFOND = [0, 2, 4, 5]; // scènes de salle cumulées par strate : avec les battements, moins de 60 % des 24 salles
const PLACES = [[1.0, 1.5], [4.6, 1.5], [0.6, 2.7], [5.0, 2.7], [1.0, 4.2], [4.6, 4.2], [1.9, 1.1], [3.7, 1.1], [0.4, 0.9], [5.2, 0.9], [0.4, 3.5], [5.2, 3.5]];
const hache = (...v) => { let h = 2166136261; for (const c of v.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; };
const loin = (a, b, d) => Math.hypot(a.x - b.x, a.y - b.y) >= d;

// découpe un texte en répliques : par phrases, puis aux virgules, puis aux mots
export function decoupe(texte) {
  const out = [];
  const coupe = (t, seps) => {
    t = t.trim(); if (!t) return;
    if (t.length <= MAX || !seps.length) return void out.push(t);
    let k = -1; for (let i = 0; i <= MAX && i < t.length; i++) if (seps[0].includes(t[i]) && t[i + 1] === ' ' || seps[0] === ' ' && t[i] === ' ') k = i;
    if (k < 1) return coupe(t, seps.slice(1));
    out.push(t.slice(0, k + 1).trim()); coupe(t.slice(k + 1), [';:', ',', ' ']);
  };
  for (const p of String(texte || '').match(/[^.!?…]+(?:[.!?…]+[ ]?[»]?|$)\s*/g) || []) coupe(p, [';:', ',', ' ']);
  return out;
}

export class Conteur {
  constructor(S) { this.S = S; this.file = []; this.cours = null; if (S.dit) this.cours = { poids: S.dit.poids || 1, i: 0, t: 0 }; }

  // ---------------------------------------------------------------- outils
  get h() { const S = this.S; S.hist ||= { fil: null, d: [], vus: [], tombes: 0, notes: {} }; const h = S.hist; h.d ||= []; h.vus ||= []; h.tombes ||= 0; h.notes ||= {}; h.notes.quand ||= {}; h.notes.parle ||= []; h.notes.dits ||= {}; return h; }
  get fil() { return FILS.find(f => f.id === this.h.fil) || null; }
  salle() { const r = this.S.route || []; return r[r.length - 1] || null; }
  k() { return Math.max(0, (this.S.route || []).length - 1); }
  hasard(n) { const N = this.h.notes; N.de = (N.de || 0) + 1; return hache(this.S.graine, 'conteur', N.de) % n; }
  un(l) { return l[this.hasard(l.length)]; }
  vivants() { return (this.S.joueurs || []).filter(j => !j.mort); }
  morts() { return (this.S.joueurs || []).filter(j => j.mort); }
  pose(d) { if (!d) return; const h = this.h; if (!h.d.includes(d)) { h.d.push(d); h.notes.quand[d] = this.k(); } }

  vrai(si) {
    if (!si) return true; const S = this.S, h = this.h, V = this.vivants();
    return !((si.d && !si.d.every(d => h.d.includes(d))) || (si.pas && si.pas.some(d => h.d.includes(d)))
      || (si.classe && !V.some(j => j.classe === si.classe)) || (si.fil && si.fil !== h.fil)
      || (si.esprit !== undefined && si.esprit !== !!this.morts().length) || (si.torches !== undefined && (S.torches ?? 9) > si.torches)
      || (si.blesse && !V.some(j => j.blessures > 0)) || (si.tombes !== undefined && h.tombes < si.tombes)
      || (si.solo !== undefined && si.solo !== (S.joueurs.filter(j => !j.auto).length === 1)));
  }

  // distribue les rôles : rend les lignes avec un pid ou un nom présent. strict : null si un rôle manque.
  distribue(lignes, strict, figs = this.S.figs || []) {
    const V = this.vivants(), nomme = {}, dit = new Set(lignes.map(l => l.qui));
    for (const q of dit) if (q[0] === '@' && !['@heros', '@autre', '@esprit'].includes(q)) nomme[q] = V.find(j => j.classe === q.slice(1));
    const pris = Object.values(nomme).filter(Boolean), libres = V.filter(j => !pris.includes(j));
    const tour = this.hasard(97), l = libres.length ? libres : V;
    if (dit.has('@heros')) nomme['@heros'] = l[tour % (l.length || 1)];
    if (dit.has('@autre')) {
      const reste = V.filter(j => j !== nomme['@heros'] && !pris.includes(j));
      nomme['@autre'] = reste[tour % (reste.length || 1)] || V.find(j => j !== nomme['@heros']) || (strict ? null : this.morts()[0]); // dans le fil, un mort peut encore répondre
    }
    if (dit.has('@esprit')) nomme['@esprit'] = this.morts()[0];
    const out = [];
    for (const { qui, dit: t } of lignes) {
      let q = qui;
      if (qui && qui[0] === '@') q = nomme[qui]?.pid; else if (qui) q = this.present(qui, figs);
      if (q === undefined || q === null) { if (strict) return null; continue; }
      out.push({ qui: q, dit: t });
    }
    return out;
  }
  // nom exact de l'habitant présent, ou du gardien encore debout
  present(nom, figs = this.S.figs || []) {
    if (figs.some(f => f.nom === nom)) return nom;
    const g = this.gardien(), n = g && MONSTRES[g].nom;
    return n && n.replace('’', "'") === nom.replace('’', "'") ? n : null;
  }
  gardien() { const r = this.salle(); return r && r.t === 'boss' && !r.fait && !this.h.notes.vaincu?.[r.s] ? GARDIENS[r.s - 1] : null; }

  // figurants nommés jamais en double, jamais sur un autre ni sur un lieu de choix
  installe(liste, choix = []) {
    const S = this.S; S.figs ||= [];
    const lieux = [...choix, ...(S.fil && S.fil.choix || []), ...(this.salle()?.evt && LIEUX_EVT[this.salle().evt]?.choix || [])];
    for (const f of liste || []) {
      const g = GARDIENS.includes(f.type);
      if (g && this.gardien() === f.type) continue; // le vrai est là, debout
      const deja = f.nom && S.figs.find(x => x.nom === f.nom); if (deja) { if (g) deja.etat = f.etat; continue; }
      const libre = p => S.figs.every(x => loin(x, p, 0.75)) && lieux.every(x => loin(x, p, 0.7));
      let p = { x: f.x, y: f.y };
      if (!g && !libre(p)) { const q = PLACES.map(([x, y]) => ({ x, y })).filter(libre).sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y))[0]; if (q) p = q; }
      const o = { type: f.type, x: p.x, y: p.y, dir: f.dir || 1, etat: f.etat || 'attente' }; if (f.nom) o.nom = f.nom;
      if (p.x !== f.x) o.dir = p.x < 2.8 ? 1 : -1;
      S.figs.push(o);
    }
  }

  // ---------------------------------------------------------------- parole
  montre(lignes, poids) { const S = this.S; this.n = Math.max(this.n || 0, S.dit?.n || 0, this.h.notes.n || 0) + 1; this.h.notes.n = this.n; S.dit = { n: this.n, lignes, poids }; this.cours = { poids, i: 0, t: 0 }; }
  dire(lignes, poids, { suite = false } = {}) {
    if (!lignes || !lignes.length) return false; const S = this.S;
    if (!S.dit || !this.cours) { this.montre(lignes, poids); return true; }
    const c = this.cours;
    if (poids > c.poids || (suite && poids === c.poids)) {
      const reste = S.dit.lignes.slice(c.i + 1); // l'histoire coupée par une mort reprend ensuite
      if (!suite && c.poids >= POIDS.fil && reste.length) this.file.unshift({ lignes: reste, poids: c.poids });
      this.montre(lignes, poids); return true;
    }
    if (poids <= POIDS.bavardage) return false;
    this.file.push({ lignes, poids }); return true;
  }
  narre(texte, poids, o) { return this.dire(decoupe(texte).map(dit => ({ qui: '', dit })), poids, o); }
  tais() { this.file = this.file.filter(x => x.poids >= POIDS.mort); if (this.cours && this.cours.poids < POIDS.mort) { this.S.dit = null; this.cours = null; } }
  tic(dt) { // rend true quand S a changé
    const S = this.S, c = this.cours; if (!c || !S.dit) return false;
    c.t += dt;
    while (c.i < S.dit.lignes.length && c.t >= dureeLigne(S.dit.lignes[c.i].dit)) { c.t -= dureeLigne(S.dit.lignes[c.i].dit); c.i++; }
    if (c.i < S.dit.lignes.length) return false;
    const p = this.file.shift(); if (p) this.montre(p.lignes, p.poids); else { S.dit = null; this.cours = null; }
    return true;
  }

  // ---------------------------------------------------------------- le fil
  commence() {
    const S = this.S, dernier = S.hist && (S.hist.dernier || null);
    S.hist = { fil: null, d: [], vus: [], tombes: 0, notes: {}, ...(dernier ? { dernier } : {}) };
    S.final = null; S.fil = null; S.dit = null; S.figs = []; this.file = []; this.cours = null;
    const l = FILS.filter(f => f.id !== dernier); this.h.fil = l[hache(S.graine, 'fil') % l.length].id;
    if (this.salle()) this.entre(this.salle());
  }
  battement(cle) {
    const f = this.fil, b = f && (f.battements[cle] || []).find(v => this.vrai(v.si)); if (!b) return false;
    const N = this.h.notes; (N.batt ||= []).push(cle); N.fil = null; this.S.fil = null;
    if (b.choix && b.choix.length) { this.S.fil = { choix: b.choix.map(({ prop, label, x, y }) => ({ prop, label, x, y })), fait: null }; N.fil = { cle, v: f.battements[cle].indexOf(b) }; }
    this.installe(b.figurants, b.choix || []);
    this.dire(this.distribue(b.lignes, false), POIDS.fil); this.pose(b.pose); this.marque(); return true;
  }
  choixFil(i) {
    const S = this.S, n = this.h.notes.fil, F = S.fil; if (!F || F.fait !== null || !n) return null;
    const c = this.fil.battements[n.cle][n.v].choix[i]; if (!c) return null;
    F.fait = i; this.pose(c.pose); this.file = this.file.filter(x => x.poids >= POIDS.mort);
    this.dire(this.distribue(c.lignes, false), POIDS.fil, { suite: true }); return c.gains ? { ...c.gains } : {};
  }
  marque() { const p = this.h.notes.parle, k = this.k(); if (!p.includes(k)) p.push(k); }

  // ---------------------------------------------------------------- les salles
  entre(salle = this.salle()) {
    const S = this.S, N = this.h.notes; if (!salle) return;
    const cle = S.graine + ':' + this.k() + ':' + salle.t; if (N.salle === cle) return; N.salle = cle; N.comptes = [];
    this.tais(); S.figs = []; S.fil = null; N.fil = null;
    if (salle.t === 'guilde') { this.installe(GUILDE.figurants); this.battement('guilde'); }
    else if (salle.t === 'campement' || salle.t === 'pied') { this.installe(APPROCHE.find(a => a.type === salle.t).figurants); this.battement(salle.t); }
    else if (salle.t === 'palier') { if (!this.battement('palier' + salle.s)) this.narre(PALIERS[salle.s - 1].intro, POIDS.fil); }
    else if (salle.t === 'boss') this.battement('avant' + salle.s);
    else if (salle.t === 'evenement') {
      const L = LIEUX_EVT[salle.evt], E = EVENEMENTS.find(e => e.id === salle.evt);
      if (L) this.installe(L.figurants); if (E) this.narre(E.texte, POIDS.evenement);
    } else if (salle.t === 'marchand') { this.installe([{ type: 'morne', x: 2.8, y: 1.0, dir: 1, etat: 'attente', nom: 'Morne' }]); this.scene(['marchand', 'salle']); }
    else if (salle.t === 'repos') this.scene(['repos', 'salle']);
  }
  evenement(i, reussi = true) {
    const salle = this.salle(), E = salle && EVENEMENTS.find(e => e.id === salle.evt); if (!E || !E.choix[i]) return null;
    const c = E.choix[i], D = (EVT_DRAPEAUX[E.id] || [])[i], ok = reussi !== false || !c.test;
    if (D) this.pose(ok ? D.r : D.e);
    this.file = this.file.filter(x => x.poids >= POIDS.fil);
    this.narre((ok ? c.reussite : c.echec || c.reussite).texte, POIDS.evenement, { suite: true }); return null; // les gains de l'événement restent à la partie
  }
  sermentPris() {
    const s = this.salle(), P = s && PALIERS[s.s - 1]; if (P) this.narre(this.un(P.dit), POIDS.scene); return null;
  }

  // une scène réactive : la suite d'un choix récent d'abord
  scene(lieux) {
    const S = this.S, h = this.h, N = h.notes, k = this.k(), s = this.salle()?.s || 0, enSalle = !lieux.includes('escalier');
    if (s < 1) return false;
    if (enSalle && (N.parle.includes(k) || (N.nsalles || 0) >= PLAFOND[s])) return false;
    let best = null, note = -1;
    for (const c of SCENES) {
      if (h.vus.includes(c.id) || !c.ou.some(o => lieux.includes(o)) || (c.strate && c.strate !== s) || !this.vrai(c.si)) continue;
      const D = c.si && c.si.d; let v = this.hasard(20);
      if (D) { const age = k - Math.max(...D.map(d => N.quand[d] ?? 0)); if (age < 1) continue; v += age <= 4 ? 100 : 50; }
      else if (c.id === 'premier_mort') v += 200; else if (c.si && (c.si.esprit || c.si.tombes)) v += 60; else if (c.si && (c.si.torches || c.si.blesse)) v += 35;
      if (v <= note) continue;
      const figs = [...(S.figs || []), ...(c.figurants || [])], l = this.distribue(c.lignes, true, figs); if (!l) continue;
      best = { c, l }; note = v;
    }
    if (!best) return false;
    // sans suite pressante, une salle sur deux garde le silence, un escalier sur trois aussi
    if (note < 100 && (enSalle ? N.parle.includes(k - 1) || this.hasard(2) : this.hasard(3) === 0)) return false;
    h.vus.push(best.c.id); this.pose(best.c.pose);
    if (enSalle) { this.installe(best.c.figurants); this.marque(); N.nsalles = (N.nsalles || 0) + 1; }
    this.dire(best.l, POIDS.scene); return true;
  }
  escalier() {
    const N = this.h.notes, k = this.k(), s = this.salle()?.s || 0; if (N.esc === k) return; N.esc = k;
    if (this.scene(['escalier', 'route'])) return;
    const m = this.morts()[0];
    if (m && this.hasard(2)) { const l = MORT.esprit.filter(t => !N.dits[hache(t)]); if (l.length) return void this.bavarde(m.pid, this.un(l)); }
    const l = this.vivants().flatMap(j => ((EN_CHEMIN[j.classe] || {})[s] || []).map(t => [j.pid, t])).filter(([, t]) => !N.dits[hache(t)]);
    if (l.length) this.bavarde(...this.un(l));
  }
  bavarde(qui, dit) { if (this.dire([{ qui, dit }], POIDS.bavardage)) { this.h.notes.dits[hache(dit)] = 1; return true; } return false; }

  // un joueur s'approche d'un habitant (nom) ou d'un personnage à choisir (classe)
  approche(qui, pid) {
    const S = this.S, N = this.h.notes; if (S.dit) return false;
    if (CLASSES_DIT[qui]) { const j = (S.joueurs || []).find(x => x.classe === qui); return this.dire([{ qui: j ? j.pid : 'classe:' + qui, dit: CLASSES_DIT[qui] }], POIDS.bavardage); }
    if (!(S.figs || []).some(f => f.nom === qui)) return false;
    const F = [GUILDE, ...APPROCHE].find(L => L.figurants.some(f => f.nom === qui && f.dit) && (this.salle()?.t === (L.type || 'guilde'))); if (!F) return false;
    const l = F.figurants.find(f => f.nom === qui).dit, a = N.app ||= {}, i = a[qui] || 0; if (i >= l.length) return false; // il a tout dit
    a[qui] = i + 1; return this.dire([{ qui, dit: l[i] }], POIDS.bavardage);
  }

  // ---------------------------------------------------------------- combat, mort, retour
  combatFini({ r, morts = [], type } = {}) {
    const s = this.salle(), N = this.h.notes; if (!s) return null;
    for (const p of morts) if (!(N.comptes ||= []).includes(p)) { N.comptes.push(p); this.h.tombes++; }
    if (r === false || r === 0 || r === 'defaite' || r === 'perdu' || r === -1) return null;
    if (s.t === 'boss' || type === 'boss') { (N.vaincu ||= {})[s.s] = 1; if (s.s < 3) this.battement('apres' + s.s); else { this.S.fil = null; this.installe([{ type: 'architecte', x: 2.8, y: 1.2, dir: 1, etat: 'mort', nom: "L'Architecte" }]); } }
    else this.scene(['apres_combat', 'salle']);
    return null;
  }
  tombe(pid) {
    const N = this.h.notes, j = (this.S.joueurs || []).find(x => x.pid === pid); if (!j || (N.comptes ||= []).includes(pid)) return;
    N.comptes.push(pid); this.h.tombes++;
    const t = MORT.tombe[j.classe]; if (t) this.dire([{ qui: pid, dit: this.un(t) }], POIDS.mort);
  }
  flamme(prise) { return this.dire([{ qui: '', dit: MORT.flamme[prise ? 1 + this.hasard(2) : 0] }], POIDS.evenement, { suite: true }); }
  talisman() { return this.dire([{ qui: '', dit: MORT.talisman[1 + this.hasard(3)] }], POIDS.mort); }
  releve(pid, par, prete) {
    const j = (this.S.joueurs || []).find(x => x.pid === pid); if (!j) return null; const N = this.h.notes; N.comptes = (N.comptes || []).filter(p => p !== pid);
    const p = prete && this.S.joueurs.find(x => x.pid === par && x.classe === 'pretre');
    const l = [p ? { qui: par, dit: this.un(MORT.pretre) } : { qui: '', dit: MORT.flamme[3] }], t = MORT.releve[j.classe]; if (t) l.push({ qui: pid, dit: this.un(t) });
    this.dire(l, POIDS.mort); return null;
  }
  ramasse(id) {
    if (/^(ame|flamme)/.test(id)) this.flamme(true);
    else if (/vie_partagee|talisman/.test(id)) this.dire([{ qui: '', dit: MORT.talisman[0] }], POIDS.evenement);
    return null;
  }
  lit(cle) {
    const N = this.h.notes, L = N.lus ||= {}, s = this.salle()?.s || 0; if (L[cle]) return INSCRIPTIONS[L[cle][0]][L[cle][1]];
    const T = INSCRIPTIONS[s], pris = Object.values(L).filter(x => x[0] === s).map(x => x[1]); let i = hache(this.S.graine, cle) % T.length;
    if (pris.length < T.length) while (pris.includes(i)) i = (i + 1) % T.length;
    L[cle] = [s, i]; return T[i];
  }

  // ---------------------------------------------------------------- la fin
  fin(r) {
    const S = this.S, h = this.h, f = this.fil, gagne = r === true || r === 1 || r === 'victoire' || r === 'gagne';
    this.tais(); S.fil = null; const journal = this.journal(gagne);
    if (gagne && f) {
      const F = f.finales.find(x => this.vrai(x.si)) || f.finales[f.finales.length - 1], noms = [...new Set(F.lignes.map(l => l.qui))].filter(q => q && q[0] !== '@').map(nom => ({ nom }));
      S.final = { titre: F.titre, texte: F.texte, lignes: this.distribue(F.lignes, false, noms), journal };
    } else {
      const vecu = h.d.filter(d => JOURNAL_FILS[d]).slice(-2).map(d => JOURNAL_FILS[d]);
      S.final = { titre: 'La tour vous garde', texte: [...vecu, this.un(FINS.defaite)].join(' '), lignes: [], journal };
    }
    h.dernier = h.fil; return S.final;
  }
  journal(gagne) {
    const h = this.h, S = this.S, T = { ...JOURNAL, ...JOURNAL_FILS };
    let l = h.d.filter(d => T[d]);
    // neuf phrases au plus : on garde le fil, puis les suites, puis le reste, dans l'ordre vécu
    const rang = d => JOURNAL_FILS[d] ? 0 : d[0] === 's' ? 1 : 2, place = gagne ? 8 : 7;
    if (l.length > place) { const g = new Set(l.map((d, i) => [d, i]).sort((a, b) => rang(a[0]) - rang(b[0]) || b[1] - a[1]).slice(0, place).map(x => x[0])); l = l.filter(d => g.has(d)); }
    const out = l.map(d => T[d]), s = this.salle()?.s || 0, noms = (S.joueurs || []).map(j => j.nom).filter(Boolean);
    const debut = noms.length ? `Vous êtes partis de la guilde à trois : ${noms.slice(0, -1).join(', ')} et ${noms[noms.length - 1]}.` : 'Vous êtes partis de la guilde à trois.';
    out.unshift(debut);
    if (!gagne) out.push(s ? `La lampe s'est arrêtée ${['aux Basses Portes', 'aux Citernes', 'au Chantier'][s - 1]}.` : "La lampe s'est arrêtée au pied de la tour.");
    const extra = [this.fil && `La commande tenait en une ligne : « ${this.fil.but.replace(/\.$/, '')} »`, h.tombes ? `Il a fallu dire adieu ${h.tombes === 1 ? 'une fois' : h.tombes + ' fois'}.` : 'Personne ne manquait à la corde.', 'La tour a pris un étage pendant que vous montiez.', 'Quelqu’un, dans le mur, a compté vos pas.'];
    if (out.length < 5 && extra[0]) out.splice(1, 0, extra[0]); for (let i = 1; out.length < 5; i++) out.push(extra[i]);
    return out;
  }
}
