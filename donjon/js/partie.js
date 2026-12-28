// La partie : un seul téléphone (l'hôte) fait autorité. S est un état JSON complet, envoyé aux autres ; les autres n'envoient que des actions et leur position.
// Aucun écran de choix : on décide en se tenant quelque part. Voir ETAT3.md.
import { CLASSES, TALENTS_COMMUNS, PACTES, ARCHETYPES, mod } from './classes.js?v=aa71aca0';
import { creeCombat, avance, destin, ordonne, esprit, releve } from './combat.js?v=aa71aca0';
import { OBJETS, EVENEMENTS, butin } from './donjon.js?v=aa71aca0';
import { monde, sorties, compo, origine, valeurOr, marchable } from './monde.js?v=aa71aca0';
import { Conteur } from './conteur.js?v=aa71aca0';
// change dès que combat, classes, donjon ou forme de S changent : deux versions ne jouent pas ensemble
export const VERSION = 3;
export const TPS = 20, NIV_MAX = 10, STATS = ['FOR', 'DEX', 'CON', 'INT', 'SAG', 'CHA'];
const de = n => 1 + Math.floor(Math.random() * n), pige = l => l[Math.floor(Math.random() * l.length)], melange = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const NOMS = ['Orsane', 'Tibalt', 'Mével', 'Ysoline', 'Garance', 'Roch', 'Aubin', 'Sybil'], graine = () => Math.floor(Math.random() * 2147483647);
const XP = { combat: 42, elite: 65, boss: 90, evenement: 20, repos: 15, marchand: 15 }, OR = { combat: 22, elite: 40, boss: 60 }, LUTTE = ['combat', 'elite', 'boss'], loin = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const DECIDE = 1.2, MAJORITE = 12, REJOINT = 12, OFFRE = 6;
const evenement = id => EVENEMENTS.find(e => e.id === id), meilleur = (S, st) => S.joueurs.reduce((a, b) => b.stats[st] > a.stats[st] ? b : a);
const depart = () => ({ graine: graine(), phase: 'libre', route: [{ t: 'guilde', s: 0, e: -1, i: 0, n: 1, id: 'guilde', titre: 'La guilde', fait: false }], ouvert: null, votes: {}, attente: null, or: 40, torches: 3, combats: 0, pactes: [], monstres: [], combat: null, ct: 0, butin: null, etal: null, serment: null, repos: null, evt: null, trouve: {}, ames: {}, bilan: {}, final: null, annonce: null });
export const neuf = pid => ({ ver: VERSION, term: 1, v: 1, hote: pid, joueurs: [], ack: {}, ...depart() });
// une arme, une armure, deux reliques : rend l'objet que le nouveau remplace
const remplace = (h, id) => { const t = OBJETS[id].type, l = h.objets.filter(o => OBJETS[o].type === t); return l.length < (t === 'relique' ? 2 : 1) ? null : l.reduce((a, b) => OBJETS[b].rarete < OBJETS[a].rarete ? b : a); };
const fiche = (j, classe) => Object.assign(j, { classe, niveau: 1, xp: 0, stats: classe ? { ...CLASSES[classe].stats } : null, talents: [], objets: [], pactes: [], arche: null, blessures: 0, dus: [], mort: false, ok: false, c: 2, r: 6 });
export class Partie {
  constructor(S, change) { this.S = S; this.change = change || (() => {}); this.pos = {}; this.C = null; this.tv = 0; this.ta = 0; this.tp = 0; this.tc = 0; this.pres = {}; this.offres = {}; this.conteur = new Conteur(S); if (S.phase === 'combat') this.monte(S.ct || 0); else if (!S.hist) this.conteur.commence(); }
  // ---- présence
  humains() { return this.S.joueurs.filter(j => !j.auto && j.la); }
  j(pid) { return this.S.joueurs.find(j => j.pid === pid); }
  maj() { this.S.v++; this.change(); }
  dit(t) { this.S.annonce = { n: ((this.S.annonce || {}).n || 0) + 1, t }; }
  get salle() { return this.S.route[this.S.route.length - 1]; }
  get guilde() { return this.S.route.length === 1 && !this.salle.fait; }
  entre(pid, nom) { const S = this.S; let j = this.j(pid); nom = String(nom || 'Sans-nom').slice(0, 12); if (j) { if (!j.la || j.nom !== nom) { j.la = true; j.nom = nom; this.maj(); } return true; }
    if (this.guilde) { if (S.joueurs.length >= 3) return false; S.joueurs.push(fiche({ pid, nom, la: true, auto: false }, null)); this.maj(); return true; }
    j = S.joueurs.find(x => x.auto); if (!j || S.phase === 'combat') return false; const a = j.pid; j.pid = pid; j.nom = nom; j.auto = false; j.la = true; for (const k of ['ames', 'bilan']) if (S[k][a]) { S[k][pid] = S[k][a]; delete S[k][a]; } this.maj(); return true; }
  part(pid) { const j = this.j(pid); if (!j || j.auto) return; if (this.guilde) this.S.joueurs = this.S.joueurs.filter(x => x !== j); else j.la = false; delete this.S.votes[pid]; this.autos(); this.maj(); }
  // ---- actions reçues
  agit(pid, a) { const S = this.S, j = this.j(pid); if (!a || !j) return; const F = this['a_' + a.a]; if (typeof F === 'function') F.call(this, j, a, S); }
  a_lieu(j, a, S) { if (typeof a.id !== 'string' || S.phase === 'combat' || S.phase === 'fin') return; const M = monde(S, S.hote), L = M.lieux.find(l => l.id === a.id), [k, c] = [a.id.slice(0, a.id.indexOf(':')), a.id.slice(a.id.indexOf(':') + 1)], p = this.pos[j.pid]; if (k !== 'ame' && (!L || L.pris || p && loin(p, L) > 2.6)) return;
    if (k === 'classe') { if (!this.guilde || !Object.hasOwn(CLASSES, c) || S.joueurs.some(x => x.classe === c)) return; fiche(j, c); this.conteur.approche(c, j.pid); return this.maj(); }
    if (k === 'corps') return this.corps(j, c);
    if (j.mort) return;
    if (k === 'or') { if (S.trouve[a.id]) return; S.trouve[a.id] = 1; S.or += valeurOr(c); return this.maj(); }
    if (k === 'ecrit') { S.trouve[a.id] = 1; this.conteur.dire([{ qui: '', dit: this.conteur.lit(c) }], 3, { suite: true }); return this.maj(); }
    if (k === 'butin') { const B = S.butin; if (!B || !B.items[c] || B.pris[c] !== undefined) return; if (Object.values(B.pris).includes(j.pid)) { this.dit('Un seul objet chacun.'); return this.maj(); } const O = B.offre[c]; if (O) { if (!O.pids.includes(j.pid)) O.pids.push(j.pid); } else B.offre[c] = { reste: this.humains().filter(x => !x.mort).length > 1 ? OFFRE : .1, pids: [j.pid] }; return this.maj(); }
    if (k === 'etal') { const E = S.etal; if (!E) return; if (c === 'soin') { if (S.or < 25 || !j.blessures) return; S.or -= 25; j.blessures--; } else if (c === 'torche') { if (S.or < 60 || S.torches >= 4 || E.torche) return; S.or -= 60; S.torches++; E.torche = 1; } else { const id = E.items[c]; if (!id || E.pris[c] !== undefined || S.or < OBJETS[id].prix || j.objets.includes(id)) return; S.or -= OBJETS[id].prix; E.pris[c] = j.pid; this.donne(j, id); } return this.maj(); } }
  a_pret(j, a, S) { if (S.phase !== 'prep') return; j.ok = !j.ok; this.maj(); }
  a_place(j, a, S) { if (S.phase === 'prep' && Number.isInteger(a.c) && Number.isInteger(a.r)) this.range(j, a.c, a.r); }
  range(j, c, r) { if (c < 0 || c > 5 || r < 5 || r > 7 || j.c === c && j.r === r) return; const q = this.S.joueurs.find(x => x !== j && x.c === c && x.r === r); if (q) { if (!q.auto && q.la) return; q.c = j.c; q.r = j.r; } j.c = c; j.r = r; this.maj(); }
  a_du(j, a, S) { const d = j.dus && j.dus[0]; if (!d || !d.options.includes(a.id)) return; this.prend(j, d, a.id); this.maj(); }
  prend(j, d, id) { if (d.type === 'stat') j.stats[id] += 2; else if (d.type === 'arche') j.arche = id; else j.talents.push(id); j.dus.shift(); if (j.dus[0]) this.options(j, j.dus[0]); }
  a_destin(j, a, S) { if (S.phase !== 'combat' || !this.C || this.C.fini || S.combat.cmds.some(c => c.pid === j.pid && c.d)) return; const u = this.C.unites.find(u => u.pid === j.pid); if (!u || u.etat === 'mort') return; S.combat.cmds.push({ t: this.C.t + 7, pid: j.pid, d: de(20) }); this.maj(); }
  // désigner un ennemi ; les compagnons automatiques suivent l'ordre des joueurs
  a_ordre(j, a, S) { const C = this.C; if (S.phase !== 'combat' || !C || C.fini || S.combat.cmds.length > 90) return; const u = C.unites.find(u => u.pid === j.pid), e = C.unites.find(u => u.id === a.id); if (!u || !e || e.camp !== 1 || u.etat === 'mort' || e.etat === 'mort') return; const der = S.combat.cmds.filter(c => c.pid === j.pid && c.o !== undefined).pop(); if (der && C.t + 5 - der.t < 14) return; S.combat.cmds.push({ t: C.t + 5, pid: j.pid, o: a.id }); if (u.ordre !== a.id) S.joueurs.filter(x => x.auto || !x.la).forEach((x, i) => { const w = C.unites.find(q => q.pid === x.pid); if (w && w.etat !== 'mort' && w.ordre !== a.id) S.combat.cmds.push({ t: C.t + 16 + i * 9, pid: x.pid, o: a.id }); }); S.combat.cmds.sort((x, y) => x.t - y.t); this.maj(); }
  u(pid) { return this.C && this.C.unites.find(u => u.pid === pid && !u.invoque); }
  a_esprit(j, a, S) { const u = this.u(j.pid); if (S.phase !== 'combat' || !u || !u.esprit || this.C.fini || this.C.t < (u.espritPret || 0) || S.combat.cmds.length > 160) return; S.combat.cmds.push({ t: this.C.t + 4, pid: j.pid, e: a.id }); this.maj(); }
  a_releve(j, a, S) { const u = this.u(j.pid); if (S.phase !== 'combat' || !u || u.etat === 'mort' || this.C.fini || S.combat.cmds.length > 160) return; S.combat.cmds.push({ t: this.C.t + 4, pid: j.pid, v: a.id }); this.maj(); }
  a_abandon(j, a, S) { if (j.pid === S.hote) this.encore(); }
  a_encore(j, a, S) { if (S.phase === 'fin') this.encore(); }
  encore() { const S = this.S, H = S.hist; this.C = null; Object.assign(S, depart(), { hist: H, fil: null, figs: [], dit: null }); S.joueurs = S.joueurs.filter(j => !j.auto && j.la).map(j => fiche({ pid: j.pid, nom: j.nom, la: true, auto: false }, null)); this.conteur = new Conteur(S); this.conteur.commence(); this.maj(); }
  // les compagnons décident seuls de ce qui ne regarde qu'eux
  autos() { for (const j of this.S.joueurs) { if (!j.auto && j.la || !j.classe) continue; while (j.dus.length) { const d = j.dus[0]; if (d.type === 'stat') this.prend(j, d, Object.entries(CLASSES[j.classe].stats).sort((a, b) => b[1] - a[1])[0][0]); else this.prend(j, d, d.options.find(id => CLASSES[j.classe].talents.some(t => t.id === id)) || d.options[0]); } } }
  // ---- le départ de la guilde : des compagnons complètent l'équipe, d'abord quelqu'un qui encaisse, puis quelqu'un qui soigne
  part3() { const S = this.S; S.joueurs = S.joueurs.filter(j => j.classe); const pris = new Set(S.joueurs.map(j => j.classe)), noms = melange(NOMS);
    while (S.joueurs.length < 3) { const a = k => k.some(c => pris.has(c)), front = ['chevalier', 'paladin', 'barbare'], soin = ['soigneur', 'pretre', 'paladin'], l = (!a(front) ? front : !a(soin) ? soin : Object.keys(CLASSES)).filter(c => !pris.has(c)), c = pige(l); pris.add(c); S.joueurs.push(fiche({ pid: 'auto' + S.joueurs.length + graine(), nom: noms.pop(), auto: true, la: true }, c)); }
    S.joueurs.forEach((j, i) => { j.c = [1, 3, 4][i]; j.r = CLASSES[j.classe].base.portee > 1 ? 7 : 5; S.bilan[j.pid] = { degats: 0, soins: 0, encaisse: 0 }; this.du(j, 'talent'); }); S.t0 = Date.now(); this.salle.fait = true; this.autos(); }
  // ---- une nouvelle salle : on y est arrivé à pied
  arrive(q) { const S = this.S; this.reste_butin(); for (const j of S.joueurs) if (j.mort) { j.mort = false; j.blessures = Math.min(3, j.blessures + 1); this.dit(`${j.nom} revient sans sa flamme. Une blessure de plus.`); }
    S.ames = {}; S.route.push({ ...q, fait: false }); Object.assign(S, { ouvert: null, votes: {}, attente: null, monstres: [], butin: null, etal: null, serment: null, repos: null, evt: null }); this.embus = 0; this.essais = 0; const o = this.salle;
    if (LUTTE.includes(o.t)) { this.conteur.entre(o); this.prepare(compo(S, o)); return; }
    if (o.t === 'evenement') S.evt = { id: o.evt, choix: null, res: null }; else if (o.t === 'repos') { S.repos = { fait: null }; this.xp(XP.repos); }
    else if (o.t === 'marchand') { this.xp(XP.marchand); S.etal = { items: [...new Set([...butin(graine(), o.s, 'elite'), ...butin(graine(), o.s, 'combat')])].slice(0, 5), pris: {} }; o.fait = true; }
    else if (o.t === 'palier') { S.serment = { options: melange(Object.keys(PACTES).filter(p => !S.pactes.includes(p))).slice(0, 3), fait: null }; for (const j of S.joueurs) j.blessures = Math.max(0, j.blessures - 1); } else o.fait = true;
    this.conteur.entre(o); this.maj(); }
  prepare(l) { const S = this.S; S.monstres = l; S.gr = graine(); S.phase = 'prep'; this.tp = 0; for (const j of S.joueurs) j.ok = false; this.maj(); }
  lance() { const S = this.S, o = this.salle, e = Math.max(0, o.e); S.combats++; S.type = LUTTE.includes(o.t) ? o.t : 'combat'; for (const j of S.joueurs) j.ok = false; S.combat = { graine: S.gr, n: S.combats, heros: S.joueurs.map(j => ({ pid: j.pid, nom: j.nom, classe: j.classe, niveau: j.niveau, stats: { ...j.stats }, talents: [...j.talents], objets: [...j.objets], pactes: [...S.pactes], arche: j.arche || null, blessures: j.blessures, c: j.c, r: j.r })), monstres: S.monstres, force: Math.max(.7, ([.96, 1.27, 1.45][o.s - 1] + (e - 2) * .03) * (1 - .1 * (this.essais || 0))), cmds: [] }; this.monte(0); this.autoD = {}; for (const j of S.joueurs) if (j.auto || !j.la) this.autoD[j.pid] = TPS * (8 + de(14)); S.ct = 0; S.phase = 'combat'; this.maj(); }
  monte(t) { this.C = creeCombat(this.S.combat); this.acc = 0; this.apres = 0; this.mal = {}; while (this.C.t < t && !this.C.fini) this.pas(); }
  pas() { for (const c of this.S.combat.cmds) if (c.t === this.C.t) commande(this.C, c); avance(this.C); const C = this.C; for (const e of C.evts) { if (e.k === 'mort' && e.vers !== undefined) { const m = C.unites.find(u => u.id === e.vers); if (m && m.camp === 0 && !m.invoque && m.pid) this.conteur.tombe(m.pid); } else if (e.k === 'talisman') this.conteur.talisman(); if (e.val > 0 && e.de !== null && e.vers !== null && e.k !== 'soin' && e.k !== 'bouclier') { const a = C.unites.find(u => u.id === e.de), b = C.unites.find(u => u.id === e.vers); if (a && b && a.camp === 1 && b.pid !== undefined) this.mal[a.type] = (this.mal[a.type] || 0) + e.val; } } }
  // un compagnon vivant finit par s'agenouiller près de celui qui est tombé
  secours() { const C = this.C, S = this.S; if (C.t % 20 || C.fini) return; const m = C.unites.find(u => u.camp === 0 && u.esprit && u.etat === 'mort' && !u.releveFaite && !C.unites.some(w => w.releve && w.releve.id === u.id)); if (!m || Math.random() > .2) return; const a = S.joueurs.find(j => (j.auto || !j.la) && (this.u(j.pid) || {}).etat !== 'mort'); if (a) this.a_releve(a, { id: m.id }, S); }
  // ---- le temps, donné par l'hôte
  tic(dt) { const S = this.S; let ch = this.conteur.tic(dt);
    if (S.phase === 'combat' && this.C) { if (this.C.fini) { this.apres += dt; if (this.apres > 2.2) this.bilan(); else if (ch) this.maj(); return; } this.acc = Math.min(this.acc + dt, 1); while (this.acc >= 1 / TPS && !this.C.fini) { this.acc -= 1 / TPS; this.pas(); this.secours(); if (this.autoD) for (const p in this.autoD) if (this.C.t >= this.autoD[p]) { delete this.autoD[p]; this.a_destin(this.j(p) || {}, {}, S); } } S.ct = this.C.t; if (ch) this.maj(); return; }
    this.tc += dt; if (this.tc >= .15) { const d = this.tc; this.tc = 0; if (S.phase === 'prep') ch = this.garde(d) || ch; else if (S.phase === 'libre') ch = this.marche(d) || ch; if (S.phase === 'combat') return; } if (ch) this.maj(); }
  // avant le combat : ta place est la case où tu te tiens
  garde(dt) { const S = this.S, O = origine(S), H = this.humains(); for (const j of H) { const p = this.pos[j.pid]; if (!p || j.ok) continue; const r = Math.max(5, Math.min(7, Math.round((p.y - O.y) / .866))), c = Math.max(0, Math.min(5, Math.round(p.x - O.x - (r & 1) * .5))); if (p.y - O.y < 7.4) this.range(j, c, r); }
    const n = H.filter(j => j.ok).length; if (H.length && n === H.length) { this.tp += dt; if (this.tp > .3) this.lance(); return; } if (n) { this.tp += dt; if (this.tp > 25) this.lance(); } else this.tp = 0; }
  // on marche : les votes sont des places où l'on se tient
  marche(dt) { const S = this.S, M = monde(S, S.hote), H = this.humains(), P = this.pos; let ch = false;
    for (const j of H) { const p = P[j.pid]; let v = null, m = 9; if (p) for (const l of M.lieux) { if (l.mode !== 'groupe' || !l.actif || l.pris) continue; const d = loin(l, p); if (d < (l.r || .75) + .1 && d < m) { m = d; v = l.id; } } if ((S.votes[j.pid] || null) !== v) { if (v) S.votes[j.pid] = v; else delete S.votes[j.pid]; ch = true; }
      if (p && !S.dit) { const f = M.figurants.find(f => f.nom && f.etat !== 'mort' && loin(f, p) < 1.1); if ((f ? f.nom : null) !== (this.pres[j.pid] || null)) { this.pres[j.pid] = f ? f.nom : null; if (f && this.conteur.approche(f.nom, j.pid)) ch = true; } } }
    const k = {}; for (const j of H) if (S.votes[j.pid]) k[S.votes[j.pid]] = (k[S.votes[j.pid]] || 0) + 1; const l = Object.keys(k).sort((a, b) => k[b] - k[a]), tete = l[0];
    if (tete) { const tous = k[tete] === H.length, egal = l[1] && k[l[1]] === k[tete]; if (tete !== this.vt || tous !== this.vtous) { this.tv = 0; this.vt = tete; this.vtous = tous; ch = true; } this.tv += dt; const lim = tous ? DECIDE : MAJORITE; S.attente = { id: tete, reste: Math.max(0, lim - this.tv) }; if (this.tv >= lim) { this.tv = 0; this.vt = null; S.votes = {}; S.attente = null; this.decide(egal ? pige(l.filter(x => k[x] === k[tete])) : tete); return true; } } else if (this.vt) { this.vt = null; this.tv = 0; S.attente = null; ch = true; }
    if (S.phase !== 'libre') return ch;
    if (this.embus > 0) { this.embus -= dt; if (this.embus <= 0) { const o = this.salle; this.prepare(compo(S, { ...o, t: 'combat' })); return true; } }
    if (this.finira > 0) { this.finira -= dt; if (this.finira <= 0) { this.fin(true); return true; } return ch; }
    if (S.butin) for (const i in S.butin.offre) { const O = S.butin.offre[i]; O.reste -= dt; if (O.reste <= 0) { this.attribue(i, O.pids); ch = true; } }
    ch = this.flammes(dt) || ch;
    if (this.salle.fait) { const L = sorties(S), n = L.length; for (const q of L) { if (n > 1 && S.ouvert !== q.i) continue; const O = origine({ ...S, route: [...S.route, q] }), dans = j => { const p = P[j.pid]; return p && p.y < O.y + 6.1 && Math.abs(p.x - O.x - 2.75) < 3.6; }, la = H.filter(dans).length; if (la) { this.ta += dt; if (la === H.length || this.ta > REJOINT) { this.ta = 0; this.arrive(q); return true; } } else { this.ta = 0; const y = origine(S).y; if (H.some(j => P[j.pid] && P[j.pid].y < y - 2)) this.conteur.escalier(); } } }
    return ch; }
  // tous sont d'accord, ou presque
  decide(id) { const S = this.S, [k, c] = id.split(':'), i = +c;
    if (k === 'depart') this.part3(); else if (k === 'sortie') S.ouvert = i;
    else if (k === 'fil') this.gains(this.conteur.choixFil(i) || {});
    else if (k === 'evt') this.epreuve(i);
    else if (k === 'repos') { S.repos.fait = i; if (i === 0) for (const j of S.joueurs) j.blessures = Math.max(0, j.blessures - 1); if (i === 1) this.xp(45); if (i === 2) S.torches = Math.min(4, S.torches + 1); this.dit(['Une blessure de moins chacun.', '+45 expérience chacun.', 'Une torche de plus.'][i]); this.salle.fait = true; }
    else if (k === 'serment') { const p = PACTES[S.serment.options[i]]; if (!p) return; S.serment.fait = p.id; S.pactes.push(p.id); for (const j of S.joueurs) j.pactes = [...S.pactes]; if (p.tout && p.tout.or) S.or += p.tout.or; if (p.tout && p.tout.torche) S.torches = Math.min(4, S.torches + 1); this.salle.fait = true; this.dit(p.nom); this.conteur.sermentPris(p.id); } }
  // ---- la flamme d'un mort : un ami la ramasse en passant dessus et la rapporte au corps ; un prêtre s'en passe
  flammes(dt) { const S = this.S, P = this.pos; let ch = false; const H = this.humains().filter(j => !j.mort);
    for (const pid in S.ames) { const a = S.ames[pid], m = this.j(pid); if (!m || !m.mort || a.fait) continue; a.t = (a.t || 0) + dt; const O = origine(S), corps = { x: O.x + m.c + (m.r & 1) * .5, y: O.y + m.r * .866 };
      if ((m.auto || !m.la) && a.t > 5) { this.leve(m, null); ch = true; continue; } const seul = !H.length;
      if (!a.portee) { const q = [...H, ...(seul ? [m] : [])].find(j => P[j.pid] && loin(P[j.pid], a) < .8); if (q) { a.portee = q.pid; this.conteur.flamme(true); ch = true; } }
      else { const p = P[a.portee]; if (p) { a.x = p.x; a.y = p.y; if (loin(p, corps) < 1.25) { this.leve(m, this.j(a.portee)); ch = true; continue; } } }
      const pr = S.joueurs.find(j => j.classe === 'pretre' && !j.mort && (j.auto || !j.la)); if (pr && a.t > 14) { this.leve(m, pr); ch = true; } }
    return ch; }
  corps(j, pid) { const m = this.j(pid); if (!m || !m.mort || j.mort) return; if (j.classe === 'pretre' || (this.S.ames[pid] || {}).portee === j.pid) this.leve(m, j); else this.dit(`Il faut sa flamme. ${m.nom} la voit, pas toi.`); this.maj(); }
  leve(m, par) { const p = par && par.classe === 'pretre'; m.mort = false; if (p) m.blessures = Math.max(0, m.blessures - 1); if (this.S.ames[m.pid]) this.S.ames[m.pid].fait = true; this.conteur.releve(m.pid, par && par.pid, !!p); this.dit(`${m.nom} se relève.`); }
  bilan() { const S = this.S, C = this.C, B = C.bilan || {}, o = this.salle, gagne = C.fini === 'victoire'; for (const p in B) { const b = S.bilan[p] = S.bilan[p] || { degats: 0, soins: 0, encaisse: 0 }; for (const k in b) b[k] += Math.round(B[p][k] || 0); }
    this.C = null; S.combat = null; S.ct = 0; S.phase = 'libre'; S.votes = {}; const morts = [];
    if (gagne) { for (const j of S.joueurs) { const u = C.unites.find(u => u.pid === j.pid && !u.invoque); if (C.releves[j.pid] || !u || u.etat === 'mort') j.blessures = Math.min(3, j.blessures + 1); if (!u || u.etat === 'mort') { j.mort = true; morts.push(j.pid); } }
      const boss = S.type === 'boss'; this.xp(XP[S.type]); S.or += OR[S.type]; if (boss) for (const j of S.joueurs) j.blessures = j.mort ? 1 : 0; o.fait = true; S.monstres = []; this.conteur.combatFini({ r: true, morts, type: S.type });
      if (boss && o.s === 3) { this.finira = 6; for (const j of S.joueurs) j.mort = false; return this.maj(); }
      let l = butin(graine(), o.s, S.type); if (!S.talisman && (boss || S.type === 'elite' && Math.random() < .5)) { l = ['talisman', ...l.slice(0, 2)]; S.talisman = true; } this.pose_butin(l);
      const M = monde(S, S.hote), O = origine(S); for (const p of morts) { const m = this.j(p), k = { x: O.x + m.c, y: O.y + m.r * .866 }; let a = null; for (let i = 0; i < 80 && !a; i++) { const q = { x: O.x - .5 + Math.random() * 6.5, y: O.y + .8 + Math.random() * 11 }; if (loin(q, k) > 3 && marchable(M, q.x, q.y)) a = q; } S.ames[p] = { ...(a || { x: O.x + 2.75, y: O.y + 3 }), portee: null, fait: false }; } if (morts.length) this.conteur.flamme(false); return this.maj(); }
    S.torches--; this.essais = (this.essais || 0) + 1; if (S.torches <= 0) return this.fin(false); this.dit(`Vous vous relevez à la lueur d'une torche. Il en reste ${S.torches}.`); this.prepare(S.monstres); }
  fin(r) { const S = this.S; S.fin = r ? 'victoire' : 'defaite'; S.duree = Math.round((Date.now() - S.t0) / 1000); this.conteur.fin(r); S.phase = 'fin'; this.maj(); }
  pose_butin(l) { this.S.butin = { items: l, pris: {}, offre: {} }; }
  attribue(i, pids) { const S = this.S, B = S.butin; delete B.offre[i]; let l = pids.map(p => this.j(p)).filter(Boolean); if (!l.length) return; if (l.length > 1) { let des; do des = l.map(() => de(20)); while (des.filter(d => d === Math.max(...des)).length > 1); this.dit(l.map((j, k) => `${j.nom} ${des[k]}`).join(', ')); l = [l[des.indexOf(Math.max(...des))]]; } B.pris[i] = l[0].pid; this.conteur.ramasse(B.items[i]); this.donne(l[0], B.items[i]); }
  // ce que personne n'a pris : un objet pour chaque compagnon qui n'a rien, le reste en or
  reste_butin() { const S = this.S, B = S.butin; if (!B) return; for (const i in B.offre) this.attribue(i, B.offre[i].pids); const note = (j, id) => { const o = OBJETS[id], m = o.mods || {}, f = CLASSES[j.classe].base.portee > 1; return (remplace(j, id) ? -2 : 2) + (f ? (m.mag || m.soin || m.regenMana ? 3 : 0) - (m.arm ? 1 : 0) : (m.atk || m.atkPct || m.pv || m.arm ? 2 : 0) - (m.mag ? 2 : 0)); }; let l = B.items.map((x, i) => i).filter(i => B.pris[i] === undefined); for (const j of S.joueurs) if ((j.auto || !j.la) && l.length) { l.sort((a, b) => note(j, B.items[b]) - note(j, B.items[a])); this.donne(j, B.items[l.shift()]); } S.or += l.length * 12; }
  epreuve(i) { const S = this.S, c = evenement(S.evt.id).choix[i]; let g = c.reussite, t = null, j = null, ok = true; if (c.test) { j = meilleur(S, c.test.stat); const d = de(20), m = mod(j.stats[c.test.stat]); ok = d === 20 || d !== 1 && d + m >= c.test.dd; t = { d, m, dd: c.test.dd, stat: c.test.stat, nom: j.nom, ok }; if (!ok) g = c.echec || { texte: 'Rien ne se passe.', gains: {} }; }
    const l = this.gains(g.gains || {}, j); this.xp(XP.evenement + ((g.gains || {}).xp || 0)); S.evt.choix = i; S.evt.res = { test: t, texte: g.texte, gains: l, ok }; if ((g.gains || {}).combat) this.embus = 6; else this.salle.fait = true; this.conteur.evenement(i, ok); }
  gains(G, j) { const S = this.S, l = [], tous = f => S.joueurs.forEach(f); if (G.or) { const o = Math.max(-S.or, G.or); S.or += o; if (o) l.push((o > 0 ? '+' : '') + o + ' or'); } if (G.torche) { const t0 = S.torches; S.torches = Math.max(1, Math.min(4, S.torches + G.torche)); if (S.torches !== t0) l.push(G.torche > 0 ? '+1 torche' : '−1 torche'); else if (G.torche < 0) { tous(h => h.blessures = Math.min(3, h.blessures + 1)); l.push('Dernière torche gardée : une blessure chacun'); } }
    if (G.blessure) { tous(h => h.blessures = Math.max(0, Math.min(3, h.blessures + G.blessure))); l.push(G.blessure > 0 ? 'Une blessure chacun' : 'Une blessure guérie chacun'); } if (G.blessureUn) { const h = j || pige(S.joueurs); h.blessures = Math.min(3, h.blessures + 1); l.push(h.nom + ' reçoit une blessure'); } if (G.stat) { const h = j || pige(S.joueurs); if (h.stats) for (const k in G.stat) { h.stats[k] += G.stat[k]; l.push(`${h.nom} : ${G.stat[k] > 0 ? '+' : '−'}${Math.abs(G.stat[k])} ${k}`); } }
    if (G.objet) { const L = OBJETS[G.objet] ? [G.objet] : melange(Object.values(OBJETS).filter(o => o.rarete === G.objet && !o.trouve).map(o => o.id)).slice(0, 3); this.pose_butin(L); l.push('Une trouvaille à partager'); } if (G.combat) l.push('Embuscade'); return l; }
  donne(j, id) { if (j.objets.includes(id)) { this.S.or += Math.round(OBJETS[id].prix / 2); return; } const v = remplace(j, id); if (v) { j.objets.splice(j.objets.indexOf(v), 1); this.S.or += Math.round(OBJETS[v].prix / 2); } j.objets.push(id); }
  // ---- progression
  xp(n) { for (const j of this.S.joueurs) { if (!j.classe || j.niveau >= NIV_MAX) continue; j.xp += n; while (j.xp >= 100 && j.niveau < NIV_MAX) { j.xp -= 100; j.niveau++; if (j.niveau === 4) this.du(j, 'arche'); this.du(j, 'talent'); if (j.niveau % 3 === 0) this.du(j, 'stat'); } if (j.niveau >= NIV_MAX) j.xp = 0; } this.autos(); }
  du(j, type) { j.dus.push({ type, options: [] }); if (j.dus.length === 1) this.options(j, j.dus[0]); }
  options(j, d) { if (d.options.length) return; if (d.type === 'stat') { d.options = STATS; return; } if (d.type === 'arche') { d.options = melange(ARCHETYPES[j.classe].map(x => x.id)); return; } const libre = l => melange(l.map(t => t.id).filter(id => !j.talents.includes(id))), a = libre(CLASSES[j.classe].talents), b = libre(TALENTS_COMMUNS); d.options = [...a.slice(0, 2), ...b, ...a.slice(2)].slice(0, 3); if (!d.options.length) { d.type = 'stat'; d.options = STATS; } }
}
// une commande du combat, jouée à la même image sur tous les téléphones
export function commande(C, c) { if (c.o !== undefined) ordonne(C, c.pid, c.o); else if (c.e !== undefined) esprit(C, c.pid, c.e); else if (c.v !== undefined) releve(C, c.pid, c.v); else destin(C, c.pid, c.d); }
