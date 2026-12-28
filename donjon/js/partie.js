// La partie : un seul téléphone (l'hôte) fait autorité. S est un état JSON complet, envoyé aux autres ; les autres n'envoient que des actions.
import { CLASSES, TALENTS_COMMUNS, mod } from './classes.js?v=80d80712';
import { creeCombat, avance, destin } from './combat.js?v=80d80712';
import { OBJETS, EVENEMENTS, genereCarte, composeCombat, butin, FINS } from './donjon.js?v=80d80712';
export const TPS = 20, NIV_MAX = 10, STATS = ['FOR', 'DEX', 'CON', 'INT', 'SAG', 'CHA'];
const de = n => 1 + Math.floor(Math.random() * n), pige = l => l[Math.floor(Math.random() * l.length)], melange = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const NOMS = ['Orsane', 'Tibalt', 'Mével', 'Ysoline', 'Garance', 'Roch', 'Aubin', 'Sybil'], graine = () => Math.floor(Math.random() * 2147483647);
const XP = { combat: 42, elite: 65, boss: 90, evenement: 20, repos: 15, marchand: 15 }, OR = { combat: 22, elite: 40, boss: 60 };
const DELAI = { carte: 60, prep: 80, butin: 60, niveau: 75, evenement: 75, repos: 60, marchand: 90, intro: 45, resultat: 40, partage: 25 };
let gC = null, cC = null; export const carte = S => { if (gC !== S.graine) { gC = S.graine; cC = genereCarte(S.graine); } return cC; };
export const evenement = id => EVENEMENTS.find(e => e.id === id);
export const REPOS = [{ nom: 'Dormir', desc: 'Une blessure de moins pour chacun.' }, { nom: 'S’entraîner', desc: '+45 expérience pour chacun.' }, { nom: 'Remplir la lampe', desc: '+1 torche (quatre au plus).' }];
export const neuf = pid => ({ term: 1, v: 1, hote: pid, phase: 'salon', joueurs: [], ack: {} });
export const meilleur = (S, st) => S.joueurs.reduce((a, b) => b.stats[st] > a.stats[st] ? b : a);
// une arme, une armure, deux reliques : rend l'objet que le nouveau remplace
export const remplace = (h, id) => { const t = OBJETS[id].type, l = h.objets.filter(o => OBJETS[o].type === t); return l.length < (t === 'relique' ? 2 : 1) ? null : l.reduce((a, b) => OBJETS[b].rarete < OBJETS[a].rarete ? b : a); };
export class Partie {
  constructor(S, change) { this.S = S; this.change = change || (() => {}); this.reste = 0; this.fige = 0; this.C = null; if (S.phase === 'combat') this.monte(S.ct || 0); else if (S.phase !== 'salon') this.minute(); }
  // ---- présence
  humains() { return this.S.joueurs.filter(j => !j.auto && j.la); }
  j(pid) { return this.S.joueurs.find(j => j.pid === pid); }
  maj() { this.S.v++; this.change(); }
  minute() { this.fige = 0; this.reste = this.humains().length > 1 && DELAI[this.S.phase] || 0; }
  phase(p) { const S = this.S; S.phase = p; S.votes = {}; S.pret = {}; this.minute(); this.autos(); this.maj(); }
  entre(pid, nom) { const S = this.S; let j = this.j(pid); nom = String(nom || 'Sans-nom').slice(0, 12); if (j) { if (!j.la || j.nom !== nom) { j.la = true; j.nom = nom; this.maj(); } return true; }
    if (S.phase === 'salon') { if (S.joueurs.length >= 3) return false; S.joueurs.push({ pid, nom, la: true, auto: false, classe: null }); this.maj(); return true; }
    j = S.joueurs.find(x => x.auto); if (!j) return false; if (this.S.phase === 'combat') return false; j.pid = pid; j.nom = nom; j.auto = false; j.la = true; this.maj(); return true; }
  part(pid) { const j = this.j(pid); if (!j || j.auto) return; if (this.S.phase === 'salon') this.S.joueurs = this.S.joueurs.filter(x => x !== j); else j.la = false; this.autos(); this.maj(); this.complet(); }
  // ---- actions reçues
  agit(pid, a) { const S = this.S, j = this.j(pid); if (!a || !j) return; const F = this['a_' + a.a]; if (typeof F === 'function') F.call(this, j, a, S); }
  a_classe(j, a, S) { if (S.phase !== 'salon' || !Object.hasOwn(CLASSES, a.id) || S.joueurs.some(x => x !== j && x.classe === a.id)) return; j.classe = a.id; j.ok = false; this.maj(); }
  a_ok(j, a, S) { if (S.phase !== 'salon' || !j.classe) return; j.ok = !j.ok; this.maj(); if (S.joueurs.filter(x => x.la).every(x => x.ok)) this.commence(); }
  commence() { const S = this.S, pris = new Set(S.joueurs.map(j => j.classe)), noms = melange(NOMS); S.joueurs = S.joueurs.filter(j => j.classe);
    // les compagnons automatiques complètent l'équipe : d'abord quelqu'un qui encaisse, puis quelqu'un qui soigne
    while (S.joueurs.length < 3) { const a = k => k.some(c => pris.has(c)), front = ['chevalier', 'paladin', 'barbare'], soin = ['soigneur', 'pretre', 'paladin'], l = (!a(front) ? front : !a(soin) ? soin : Object.keys(CLASSES)).filter(c => !pris.has(c)), c = pige(l); pris.add(c); S.joueurs.push({ pid: 'auto' + S.joueurs.length + graine(), nom: noms.pop(), auto: true, la: true, classe: c }); }
    S.joueurs = S.joueurs.map((j, i) => ({ pid: j.pid, nom: j.nom, auto: j.auto, la: j.la, classe: j.classe, niveau: 1, xp: 0, stats: { ...CLASSES[j.classe].stats }, talents: [], objets: [], blessures: 0, dus: [], ...this.placeDefaut(j.classe, i) }));
    Object.assign(S, { graine: graine(), strate: 1, etage: 0, or: 40, torches: 3, combats: 0, chemin: [], bilan: {}, t0: Date.now(), aButin: null, embuscade: null, noeud: null }); for (const j of S.joueurs) S.bilan[j.pid] = { degats: 0, soins: 0, encaisse: 0 }; for (const j of S.joueurs) this.du(j, 'talent'); this.phase('intro'); }
  placeDefaut(classe, i) { const p = CLASSES[classe].base.portee; return { c: [1, 3, 4][i], r: p > 1 ? 7 : 5 }; }
  a_vote(j, a, S) { const max = { carte: () => this.noeuds().length, evenement: () => evenement(S.noeud.evt).choix.length, repos: () => 3, butin: () => S.butin.items.length }[S.phase]; if (!max || !Number.isInteger(a.i) || a.i < (S.phase === 'butin' ? -1 : 0) || a.i >= max()) return; if (S.phase === 'evenement' && !this.possible(a.i)) return; S.votes[j.pid] = a.i; this.maj(); this.complet(); }
  a_pret(j, a, S) { if (!['intro', 'prep', 'resultat', 'partage', 'marchand'].includes(S.phase)) return; if (S.pret[j.pid]) delete S.pret[j.pid]; else S.pret[j.pid] = 1; this.maj(); this.complet(); }
  a_place(j, a, S) { if (S.phase !== 'prep' || S.pret[j.pid]) return; const { c, r } = a; if (!(Number.isInteger(c) && Number.isInteger(r) && c >= 0 && c < 6 && r >= 5 && r < 8)) return; const q = S.joueurs.find(x => x.c === c && x.r === r); let qui = j; if (a.pid) { const o = this.j(a.pid); if (o && (o.auto || !o.la)) qui = o; } if (q && q !== qui) { if (!(q.auto || !q.la || q === j)) return; q.c = qui.c; q.r = qui.r; } qui.c = c; qui.r = r; this.maj(); }
  a_du(j, a, S) { const d = j.dus[0]; if (S.phase !== 'niveau' || !d || !d.options.includes(a.id)) return; this.prend(j, d, a.id); this.maj(); this.complet(); }
  prend(j, d, id) { if (d.type === 'stat') j.stats[id] += 2; else j.talents.push(id); j.dus.shift(); if (j.dus[0]) this.options(j, j.dus[0]); }
  a_achete(j, a, S) { if (S.phase !== 'marchand') return; const E = S.etal; if (a.k === 'soin') { if (S.or < 25 || !j.blessures) return; S.or -= 25; j.blessures--; } else if (a.k === 'torche') { if (S.or < 60 || S.torches >= 4 || E.torche) return; S.or -= 60; S.torches++; E.torche = 1; } else { const id = E.items[a.i]; if (!id || E.pris[a.i] || S.or < OBJETS[id].prix || j.objets.includes(id)) return; S.or -= OBJETS[id].prix; E.pris[a.i] = j.nom; this.donne(j, id); } this.maj(); }
  a_destin(j, a, S) { if (S.phase !== 'combat' || !this.C || this.C.fini || S.combat.cmds.some(c => c.pid === j.pid)) return; const u = this.C.unites.find(u => u.pid === j.pid); if (!u || u.etat === 'mort') return; S.combat.cmds.push({ t: this.C.t + 7, pid: j.pid, d: de(20) }); this.maj(); }
  a_abandon(j, a, S) { if (j.pid === S.hote && S.phase !== 'salon') this.salon(); }
  a_encore(j, a, S) { if (S.phase === 'fin') this.salon(); }
  salon() { const S = this.S; S.joueurs = S.joueurs.filter(j => !j.auto && j.la).map(j => ({ pid: j.pid, nom: j.nom, la: true, auto: false, classe: j.classe })); S.combat = null; this.C = null; S.phase = 'salon'; this.reste = 0; this.maj(); }
  // ---- tous ont-ils décidé ?
  complet() { const S = this.S, H = this.humains(); if (!H.length || ['salon', 'combat', 'fin'].includes(S.phase)) return; let ok; if (S.phase === 'niveau') ok = H.every(j => !j.dus.length); else if (['carte', 'evenement', 'repos', 'butin'].includes(S.phase)) ok = H.every(j => S.votes[j.pid] !== undefined); else ok = H.every(j => S.pret[j.pid]); this.fige = ok ? (H.length > 1 && S.votes && Object.keys(S.votes).length ? 1.4 : .25) : 0; }
  // les compagnons décident seuls de ce qui ne regarde qu'eux ; pour le chemin commun, ils suivent les joueurs
  autos() { const S = this.S; for (const j of S.joueurs) { if (!j.auto && j.la) continue; if (S.phase === 'niveau') while (j.dus.length) { const d = j.dus[0]; if (d.type === 'stat') { const p = Object.entries(CLASSES[j.classe].stats).sort((a, b) => b[1] - a[1])[0][0]; this.prend(j, d, p); } else this.prend(j, d, d.options.find(id => CLASSES[j.classe].talents.some(t => t.id === id)) || d.options[0]); } } }
  tranche(n) { const S = this.S, k = Array(n).fill(0); for (const p in S.votes) { const j = this.j(p); if (j && !j.auto && S.votes[p] >= 0) k[S.votes[p]]++; } const m = Math.max(...k), l = k.map((x, i) => x === m ? i : -1).filter(i => i >= 0); S.sort = m > 0 && l.length > 1; return pige(l); }
  resout() { const S = this.S; this.fige = 0; this.reste = 0;
    if (S.phase === 'intro') return this.suite(); if (S.phase === 'carte') return this.va(this.noeuds()[this.tranche(this.noeuds().length)]); if (S.phase === 'prep') return this.lance(); if (S.phase === 'butin') return this.partage(); if (S.phase === 'partage') { S.butin = null; return this.suite(); }
    if (S.phase === 'niveau') { for (const j of S.joueurs) while (j.dus.length) { const d = j.dus[0]; this.prend(j, d, d.options[0]); } return this.suite(); }
    if (S.phase === 'evenement') { const l = evenement(S.noeud.evt).choix.map((c, i) => i).filter(i => this.possible(i)); let i = this.tranche(evenement(S.noeud.evt).choix.length); if (!l.includes(i)) i = pige(l); return this.epreuve(i); }
    if (S.phase === 'resultat') return S.embuscade ? this.prepare() : this.suite(); if (S.phase === 'marchand') return this.suite();
    if (S.phase === 'repos') { const i = this.tranche(3); if (i === 0) for (const j of S.joueurs) j.blessures = Math.max(0, j.blessures - 1); if (i === 1) this.xp(45); if (i === 2) S.torches = Math.min(4, S.torches + 1); return this.suite(); } }
  noeuds() { return carte(this.S)[this.S.strate - 1].etages[this.S.etage]; }
  possible(i) { const c = evenement(this.S.noeud.evt).choix[i], o = c.reussite.gains && c.reussite.gains.or; return !(o < 0 && !c.test && this.S.or < -o); }
  // ---- le chemin
  va(n) { const S = this.S; S.noeud = { id: n.id, type: n.type, titre: n.titre, evt: n.evt }; S.essais = 0; S.chemin.push(n.type); if (n.type === 'evenement') return this.phase('evenement'); this.gagneNoeud = true;
    if (n.type === 'repos') { this.xp(XP.repos); return this.phase('repos'); } if (n.type === 'marchand') { this.xp(XP.marchand); const l = [...new Set([...butin(graine(), S.strate, 'elite'), ...butin(graine(), S.strate, 'combat')])].slice(0, 5); S.etal = { items: l, pris: {} }; return this.phase('marchand'); } this.prepare(); }
  prepare() { const S = this.S; S.type = S.embuscade ? 'combat' : S.noeud.type; S.gr = graine(); S.monstres = composeCombat(S.gr, S.strate, S.etage, S.type); this.phase('prep'); }
  lance() { const S = this.S; S.combats++; S.combat = { graine: S.gr, n: S.combats, heros: S.joueurs.map(j => ({ pid: j.pid, nom: j.nom, classe: j.classe, niveau: j.niveau, stats: { ...j.stats }, talents: [...j.talents], objets: [...j.objets], blessures: j.blessures, c: j.c, r: j.r })), monstres: S.monstres, force: Math.max(.7, ([.88, 1, 1.08][S.strate - 1] + (S.etage - 2) * .03) * (1 - .1 * S.essais)), cmds: [] }; this.monte(0); this.autoD = {}; for (const j of S.joueurs) if (j.auto || !j.la) this.autoD[j.pid] = TPS * (8 + de(14)); this.phase('combat'); }
  monte(t) { this.C = creeCombat(this.S.combat); this.acc = 0; this.apres = 0; while (this.C.t < t && !this.C.fini) this.pas(); }
  pas() { for (const c of this.S.combat.cmds) if (c.t === this.C.t) destin(this.C, c.pid, c.d); avance(this.C); }
  // ---- le temps, donné par l'hôte
  tic(dt) { const S = this.S;
    if (S.phase === 'combat' && this.C) { if (this.C.fini) { this.apres += dt; if (this.apres > 2.6) this.bilan(); return; } this.acc = Math.min(this.acc + dt, 1); while (this.acc >= 1 / TPS && !this.C.fini) { this.acc -= 1 / TPS; this.pas(); if (this.autoD) for (const p in this.autoD) if (this.C.t >= this.autoD[p]) { delete this.autoD[p]; this.a_destin(this.j(p) || {}, {}, S); } } S.ct = this.C.t; return; }
    if (this.fige > 0) { this.fige -= dt; if (this.fige <= 0) return this.resout(); } if (this.reste > 0) { this.reste -= dt; if (this.reste <= 0) this.resout(); } }
  bilan() { const S = this.S, C = this.C, B = C.bilan || {}; for (const p in B) { const b = S.bilan[p] = S.bilan[p] || { degats: 0, soins: 0, encaisse: 0 }; for (const k in b) b[k] += Math.round(B[p][k] || 0); } this.C = null; S.combat = null; S.ct = 0;
    if (C.fini === 'victoire') { for (const j of S.joueurs) { const u = C.unites.find(u => u.pid === j.pid); if (!u || u.etat === 'mort') j.blessures = Math.min(3, j.blessures + 1); } if (S.type === 'boss' && S.strate === 3) return this.fin('victoire'); this.xp(XP[S.type]); S.or += OR[S.type]; S.aButin = butin(graine(), S.strate, S.type); if (S.embuscade) S.embuscade = null; if (S.type === 'boss') for (const j of S.joueurs) j.blessures = 0; return this.suite(); }
    S.torches--; S.essais++; if (S.torches <= 0) return this.fin('defaite'); S.revers = true; this.phase('prep'); }
  fin(r) { const S = this.S; S.fin = r; S.duree = Math.round((Date.now() - S.t0) / 1000); S.texte = pige(FINS[r]); this.phase('fin'); }
  epreuve(i) { const S = this.S, c = evenement(S.noeud.evt).choix[i]; let g = c.reussite, t = null, j = null; if (c.test) { j = meilleur(S, c.test.stat); const d = de(20), m = mod(j.stats[c.test.stat]); const ok = d === 20 || d !== 1 && d + m >= c.test.dd; t = { d, m, dd: c.test.dd, stat: c.test.stat, nom: j.nom, ok }; if (!ok) g = c.echec || { texte: 'Rien ne se passe.', gains: {} }; }
    const G = g.gains || {}, l = [], tous = f => S.joueurs.forEach(f); if (G.or) { const o = Math.max(-S.or, G.or); S.or += o; if (o) l.push((o > 0 ? '+' : '') + o + ' or'); } if (G.torche) { const t0 = S.torches; S.torches = Math.max(1, Math.min(4, S.torches + G.torche)); if (S.torches !== t0) l.push(G.torche > 0 ? '+1 torche' : '−1 torche'); else if (G.torche < 0) { tous(h => h.blessures = Math.min(3, h.blessures + 1)); l.push('Dernière torche gardée : une blessure chacun'); } }
    if (G.blessure) { tous(h => h.blessures = Math.max(0, Math.min(3, h.blessures + G.blessure))); l.push(G.blessure > 0 ? 'Une blessure chacun' : 'Une blessure guérie chacun'); } if (G.blessureUn) { const h = j || pige(S.joueurs); h.blessures = Math.min(3, h.blessures + 1); l.push(h.nom + ' reçoit une blessure'); } if (G.stat) { const h = j || pige(S.joueurs); for (const k in G.stat) { h.stats[k] += G.stat[k]; l.push(`${h.nom} : ${G.stat[k] > 0 ? '+' : '−'}${Math.abs(G.stat[k])} ${k}`); } }
    if (G.objet) { S.aButin = Object.values(OBJETS).filter(o => o.rarete === G.objet).map(o => o.id); S.aButin = melange(S.aButin).slice(0, 3); l.push('Une trouvaille à partager'); } if (G.carte) { S.vue = true; l.push('Vous connaissez l’étage suivant'); } if (G.combat) { S.embuscade = true; l.push('Embuscade'); } this.xp(XP.evenement + (G.xp || 0)); l.push(`+${XP.evenement + (G.xp || 0)} expérience`);
    S.res = { i, choix: c.texte, texte: g.texte, test: t, gains: l }; this.phase('resultat'); }
  suite() { const S = this.S; if (S.aButin) { S.butin = { items: S.aButin }; S.aButin = null; return this.phase('butin'); } if (S.joueurs.some(j => j.dus.length)) { for (const j of S.joueurs) if (j.dus[0]) this.options(j, j.dus[0]); this.phase('niveau'); this.complet(); return; }
    S.revers = false; if (S.noeud) { S.noeud = null; if (++S.etage >= carte(S)[S.strate - 1].etages.length) { S.etage = 0; S.strate++; S.vue = false; return this.phase('intro'); } } const l = this.noeuds(); if (l.length === 1) return this.va(l[0]); this.phase('carte'); }
  // ---- butin commun : chacun désigne un objet ; à deux sur le même, les dés tranchent
  partage() { const S = this.S, B = S.butin, prises = {}; for (const j of S.joueurs) if (!j.auto && j.la && S.votes[j.pid] >= 0) (prises[S.votes[j.pid]] = prises[S.votes[j.pid]] || []).push(j); B.lots = [];
    for (const i in prises) { let l = prises[i], des = null; if (l.length > 1) { des = l.map(j => ({ nom: j.nom, d: de(20) })); while (des.filter(x => x.d === Math.max(...des.map(y => y.d))).length > 1) des.forEach(x => x.d = de(20)); const g = des.reduce((a, b) => b.d > a.d ? b : a); l = [l[des.indexOf(g)]]; } B.lots.push({ i: +i, id: B.items[i], nom: l[0].nom, des }); this.donne(l[0], B.items[i]); }
    const libres = B.items.map((x, i) => i).filter(i => !prises[i]); for (const j of S.joueurs) if ((j.auto || !j.la) && libres.length) { const loin = CLASSES[j.classe].base.portee > 1; libres.sort((a, b) => note(B.items[b]) - note(B.items[a])); function note(id) { const o = OBJETS[id], m = o.mods || {}; return (remplace(j, id) ? -2 : 2) + (loin ? (m.mag || m.soin || m.regenMana ? 3 : 0) - (m.arm ? 1 : 0) : (m.atk || m.atkPct || m.pv || m.arm ? 2 : 0) - (m.mag ? 2 : 0)); } const i = libres.shift(); this.donne(j, B.items[i]); B.lots.push({ i, id: B.items[i], nom: j.nom }); }
    B.or = libres.length * 12; S.or += B.or; this.phase('partage'); }
  donne(j, id) { if (j.objets.includes(id)) { this.S.or += Math.round(OBJETS[id].prix / 2); return; } const v = remplace(j, id); if (v) { j.objets.splice(j.objets.indexOf(v), 1); this.S.or += Math.round(OBJETS[v].prix / 2); } j.objets.push(id); }
  // ---- progression
  xp(n) { for (const j of this.S.joueurs) { if (j.niveau >= NIV_MAX) continue; j.xp += n; while (j.xp >= 100 && j.niveau < NIV_MAX) { j.xp -= 100; j.niveau++; this.du(j, 'talent'); if (j.niveau % 3 === 0) this.du(j, 'stat'); } if (j.niveau >= NIV_MAX) j.xp = 0; } }
  du(j, type) { j.dus.push({ type, options: [] }); if (j.dus.length === 1) this.options(j, j.dus[0]); }
  options(j, d) { if (d.options.length) return; if (d.type === 'stat') { d.options = STATS; return; } const libre = l => melange(l.map(t => t.id).filter(id => !j.talents.includes(id))), a = libre(CLASSES[j.classe].talents), b = libre(TALENTS_COMMUNS); d.options = [...a.slice(0, 2), ...b, ...a.slice(2)].slice(0, 3); if (!d.options.length) { d.type = 'stat'; d.options = STATS; } }
}
