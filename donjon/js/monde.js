// monde.js : la géographie. De S (état partagé) on tire le monde continu : pièces, passages, lieux, figurants.
// Tout est déterministe ; M reste en mémoire tant que sa clé ne change pas, seuls votes, fort, pris et actif bougent en place.
import { CLASSES, PACTES } from './classes.js?v=aa71aca0';
import { OBJETS, EVENEMENTS, genereCarte, composeCombat } from './donjon.js?v=aa71aca0';
import { GUILDE, APPROCHE, CLASSES_DIT, PALIERS, LIEUX_EVT } from './recit.js?v=aa71aca0';

export const ECART = 7.8, PAS_HAUT = 14, ROUTE_DEHORS = 18, SEUIL = 0.42, POINT_SORTIE = 0.32, ENTREE = { x: 2.75, y: 6.2 };
const HAUT = -0.8, BAS = 6.85, CX = 2.75, CORPS = 0.35;
const MEUBLES = new Set(['feu', 'lit', 'etal', 'coffre', 'puits', 'table', 'cage', 'autel', 'statue', 'stele', 'cloche']);
const COMBATS = new Set(['combat', 'elite', 'boss']);
const DEBUT = [{ t: 'guilde', s: 0, e: -1, i: 0, n: 1, id: 'guilde', titre: GUILDE.titre, fait: false }];
const REPOS = [['lit', 'Dormir', 'Une blessure de moins pour chacun.', 0.8, 1.6], ['outils', 'S’entraîner', '+45 expérience pour chacun.', 2.8, 0.9], ['lampe', 'Remplir la lampe', '+1 torche, quatre au plus.', 4.8, 1.6]];
const NOM_STAT = { FOR: 'Force', DEX: 'Dextérité', CON: 'Constitution', INT: 'Intelligence', SAG: 'Sagesse', CHA: 'Charisme' };

function hache(...v) { let h = 0x811c9dc5; for (const c of v.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 13; return h >>> 0; }
const hasard = (...v) => hache(...v) / 4294967296;
const loin = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// ------------------------------------------------------------------ carte
let gC = null, cC = null;
const carte = S => { const g = S.graine | 0; if (gC !== g || !cC) { cC = genereCarte(g); gC = g; } return cC; };
const routeDe = S => S.route && S.route.length ? S.route : DEBUT;
export const noeud = (S, s, e, i) => { const E = carte(S)[s - 1], N = E && E.etages[e]; return N && N[i] || null; };
const evtDe = id => EVENEMENTS.find(e => e.id === id);
const idSalle = o => o.t === 'guilde' || o.t === 'campement' || o.t === 'pied' ? o.t : o.t === 'palier' ? 'palier' + o.s : 's' + o.s + 'e' + (o.e + 1) + 'n' + ((o.i | 0) + 1);
export function sorties(S) {
  const o = routeDe(S)[routeDe(S).length - 1], seule = (t, s, titre, indice) => [{ t, s, e: -1, i: 0, n: 1, id: t === 'palier' ? 'palier' + s : t, titre, indice }];
  if (o.t === 'guilde') return seule('campement', 0, APPROCHE[0].titre, APPROCHE[0].intro);
  if (o.t === 'campement') return seule('pied', 0, APPROCHE[1].titre, APPROCHE[1].intro);
  if (o.t === 'pied') return seule('palier', 1, PALIERS[0].titre, PALIERS[0].intro);
  if (o.t !== 'palier' && o.e >= 5) return o.s < 3 ? seule('palier', o.s + 1, PALIERS[o.s].titre, PALIERS[o.s].intro) : [];
  const e = o.t === 'palier' ? 0 : o.e + 1, l = carte(S)[o.s - 1].etages[e];
  return l.map((n, i) => ({ t: n.type, s: o.s, e, i, n: l.length, id: n.id, titre: n.titre, indice: n.indice, evt: n.evt }));
}
export const compo = (S, o) => o && COMBATS.has(o.t) ? composeCombat(((S.graine | 0) + (o.i | 0) * 7919) | 0, o.s, o.e, o.t) : [];
export const valeurOr = cle => 4 + hache('or', cle) % 9;

// -------------------------------------------------------------- positions
const dehorsVers = t => t === 'campement' || t === 'pied';
function avance(o, x, y) { const n = o.n || 1; return { x: x + ((o.i | 0) - (n - 1) / 2) * ECART, y: y - (dehorsVers(o.t) ? ROUTE_DEHORS + BAS - HAUT : PAS_HAUT) }; }
export function origine(S, k) { const R = routeDe(S); if (k === undefined) k = R.length - 1; let p = { x: 0, y: 0 }; for (let j = 1; j <= k && j < R.length; j++) p = avance(R[j], p.x, p.y); return p; }
const departX = (i, n) => CX + (i - (n - 1) / 2) * (n > 2 ? 2.2 : 3);
const axe = (p, y) => p.x1 + (p.x0 - p.x1) * Math.max(0, Math.min(1, (y - p.y1) / (p.y0 - p.y1)));

// une place libre au plus près de (x, y) ; occ = [{x, y, d}] en coordonnées locales
function libre(x, y, occ, d = 1) {
  const bon = (a, b) => a >= -0.2 && a <= 5.7 && b >= 0.4 && b <= 6 && !(Math.abs(a - CX) < 1 && b > 5.2) && occ.every(o => Math.hypot(o.x - a, o.y - b) >= Math.max(d, o.d || 0) - 1e-6);
  if (bon(x, y)) return { x, y };
  for (let r = 0.2; r < 6; r += 0.2) for (let k = 0; k < 16; k++) { const a = x + Math.cos(k * Math.PI / 8) * r, b = y + Math.sin(k * Math.PI / 8) * r; if (bon(a, b)) return { x: a, y: b }; }
  return d > 0.5 ? libre(x, y, occ.map(o => ({ x: o.x, y: o.y })), d - 0.15) : { x, y };
}
// n lieux en arc, à la première hauteur où tout l'arc est libre
function arc(n, occ, ys, pas, creux = 0.35) {
  pas = Math.min(pas, n > 1 ? 5.4 / (n - 1) : pas);
  const pose = y => Array.from({ length: n }, (_, i) => { const u = i - (n - 1) / 2; return { x: CX + u * pas, y: y - creux * (n > 1 ? 1 - Math.abs(u) / ((n - 1) / 2) : 0) }; });
  for (const y of ys) { const l = pose(y); if (l.every(p => occ.every(o => loin(o, p) >= 0.95))) return l; }
  const pris = occ.slice(); return pose(ys[0]).map(p => { const q = libre(p.x, p.y, pris, 1); pris.push(q); return q; });
}

const PLACES_CLASSES = [[1.6, 1.95], [4, 1.95], [1.35, 3.1], [2.75, 3.1], [4, 3.1], [0.3, 4.4], [1.65, 4.2], [2.9, 4.3], [4.15, 4.4]];
const baseFigs = o => o.t === 'guilde' ? GUILDE.figurants : o.t === 'campement' ? APPROCHE[0].figurants : o.t === 'pied' ? APPROCHE[1].figurants
  : o.t === 'evenement' ? (LIEUX_EVT[o.evt] || { figurants: [] }).figurants : o.t === 'marchand' ? [{ type: 'morne', x: 2.8, y: 0.8, dir: 1, etat: 'attente', nom: 'Morne' }] : [];
const choixEvt = o => o.t === 'evenement' && LIEUX_EVT[o.evt] ? LIEUX_EVT[o.evt].choix : [];
const ANGLES = [[-0.2, 5], [5.7, 5], [-0.2, 6.1], [5.7, 6.1], [0.8, 6.2], [4.8, 6.2]];
// or et inscriptions d'une salle : les mêmes, au même endroit, avant, pendant et après le passage
function secrets(S, o) {
  const id = idSalle(o), g = [S.graine | 0, id], l = []; if (o.t === 'guilde') return l;
  const occ = [...baseFigs(o), ...choixEvt(o)], n = Math.floor(hasard(...g, 'n') * 3), dep = hache(...g, 'a');
  const place = [...ANGLES.slice(dep % 6), ...ANGLES.slice(0, dep % 6)].filter(([x, y]) => occ.every(q => Math.hypot(q.x - x, q.y - y) > 0.9));
  for (let i = 0; i < n && place.length; i++) { const [x, y] = place.shift(); l.push({ k: 'or', cle: id + (i ? 'b' : 'a'), x, y }); }
  if (hasard(...g, 'e') < 0.35 && place.length) { const [x, y] = place.shift(); l.push({ k: 'ecrit', cle: id, x, y }); }
  return l;
}

// ---------------------------------------------------------- construction
function construit(S, moi, cle) {
  const R = routeDe(S), ici = R.length - 1, o = R[ici], O = origine(S), M = { cle, pieces: [], lieux: [], figurants: [], ici: idSalle(o), origine: O, occ: [] };
  const salle = (o, p, etat) => { const P = { id: idSalle(o), genre: 'salle', type: o.t, strate: o.s | 0, x: p.x, y: p.y, graine: hache(S.graine | 0, idSalle(o)), etat, titre: o.titre || '' }; if (o.evt) P.evt = o.evt; M.pieces.push(P); return P; };
  const lieu = (id, mode, x, y, prop, label, plus) => { const L = { id, mode, x, y, r: 0.75, prop, label, detail: '', actif: true, pris: false, votes: [], fort: false, ...plus }; M.lieux.push(L); return L; };
  const secret = (k, c, x, y) => k === 'or' ? lieu('or:' + c, 'auto', x, y, 'or', 'Quelques pièces', { r: 0.55, valeur: valeurOr(c) }) : lieu('ecrit:' + c, 'perso', x, y, 'inscription', 'Lire', { r: 0.7 });
  const fig = (P, k, f, x, y) => M.figurants.push({ id: 'f:' + P.id + ':' + k, type: f.type, x: P.x + x, y: P.y + y, dir: f.dir || 1, etat: f.etat || 'attente', camp: f.camp || 0, ...(f.nom ? { nom: f.nom } : {}) });
  const decor = (P, k, prop, x, y) => lieu('decor:' + P.id + ':' + k, 'decor', P.x + x, P.y + y, prop, '', { actif: false });
  function passage(o, a, b, ouvert, herse) {
    const d = dehorsVers(o.t), n = o.n || 1, id = 'p:' + idSalle(o), g = [S.graine | 0, id], P = { id, genre: 'passage', strate: d ? 0 : o.s, x0: a.x + departX(o.i | 0, n), y0: a.y + HAUT, x1: b.x + CX, y1: b.y + BAS, larg: d ? 4 : 1.5, graine: hache(...g), seuil: herse && n > 1 ? SEUIL : null, ouvert, dehors: d };
    const sur = (t, dx) => { const y = P.y0 + (P.y1 - P.y0) * t; return [axe(P, y) + dx, y]; }, c = P.id.slice(2) + 'p';
    if (d) { secret('or', c + 'a', ...sur(0.3, 1.5)); secret('ecrit', c, ...sur(0.52, -1.5)); if (hasard(...g, 'o') < 0.6) secret('or', c + 'b', ...sur(0.76, 1.4)); }
    else if (hasard(...g, 'balcon') < 0.4) { // un balcon de côté, plus haut que la herse
      const s = P.x1 > P.x0 + 1 ? 1 : P.x1 < P.x0 - 1 ? -1 : hasard(...g, 'c') < 0.5 ? 1 : -1, [x, y] = sur(0.52, 0), B = { id: id + ':balcon', genre: 'passage', strate: P.strate, x0: x, y0: y, x1: axe(P, y - 1.5) + s * 1.9, y1: y - 1.5, larg: 1.5, graine: hache(...g, 'b'), seuil: null, ouvert, dehors: false, balcon: true };
      M.pieces.push(B); secret(hasard(...g, 'q') < 0.5 ? 'or' : 'ecrit', c, B.x1, B.y1 + 0.25);
    }
    M.pieces.push(P); return P;
  }
  // ---- derrière nous, puis ici
  for (let k = Math.max(0, ici - 2); k <= ici; k++) {
    const q = R[k], p = origine(S, k), P = salle(q, p, k === ici ? 'ici' : 'passee');
    if (k > Math.max(0, ici - 2)) passage(q, origine(S, k - 1), p, true, true);
    if (k === ici) continue;
    baseFigs(q).forEach((f, i) => fig(P, i, f, f.x, f.y)); choixEvt(q).forEach((c, i) => decor(P, i, c.prop, c.x, c.y));
    if (q.t === 'repos') { REPOS.forEach((r, i) => decor(P, i, r[0], r[3], r[4])); decor(P, 'feu', 'feu', 2.8, 2.7); }
    for (const s of secrets(S, q)) secret(s.k, s.cle, p.x + s.x, p.y + s.y);
  }
  // ---- devant : toutes les options
  for (const q of sorties(S)) {
    const p = avance(q, O.x, O.y), P = salle(q, p, 'devant'), ouvert = q.n > 1 ? S.ouvert === q.i : !!o.fait, T = passage(q, O, p, ouvert, true);
    if (q.n > 1) { const y = T.y0 + (T.y1 - T.y0) * POINT_SORTIE; lieu('sortie:' + q.i, 'groupe', axe(T, y), y, 'porte', q.titre, { detail: q.indice, r: 0.65, type: q.t, actif: !!o.fait && S.ouvert == null }); }
    baseFigs(q).forEach((f, i) => fig(P, i, f, f.x, f.y)); choixEvt(q).forEach((c, i) => decor(P, i, c.prop, c.x, c.y));
    if (q.t === 'repos') { REPOS.forEach((r, i) => decor(P, i, r[0], r[3], r[4])); decor(P, 'feu', 'feu', 2.8, 2.7); }
    compo(S, q).forEach((m, i) => fig(P, 'm' + i, { type: m.id, camp: 1 }, m.c + (m.r & 1) * 0.5, m.r * 0.866));
    for (const s of secrets(S, q)) secret(s.k, s.cle, p.x + s.x, p.y + s.y);
  }
  // ---- la salle actuelle. D'abord ce qui a une place écrite, le reste s'écarte.
  const P = M.pieces.find(p => p.etat === 'ici'), occ = [], ajoute = (id, mode, x, y, ...r) => { occ.push({ x, y }); return lieu(id, mode, O.x + x, O.y + y, ...r); };
  const lutte = COMBATS.has(o.t) && !o.fait, enPrep = S.phase === 'prep', enCombat = S.phase === 'combat';
  const monstres = enCombat || (o.fait && !enPrep) ? [] : (S.monstres && S.monstres.length ? S.monstres : compo(S, o)).map(m => ({ type: m.id, camp: 1, x: m.c + (m.r & 1) * 0.5, y: m.r * 0.866 }));
  if (o.t === 'guilde') { ajoute('depart', 'groupe', CX, -0.35, 'porte', 'Partir pour la tour', { r: 0.8, detail: 'Quand chacun a choisi qui il est.' }); }
  if (S.fil && S.fil.choix) S.fil.choix.forEach((c, i) => S.fil.fait == null ? ajoute('fil:' + i, 'groupe', c.x, c.y, c.prop, c.label) : (occ.push(c), decor(P, 'fil' + i, c.prop, c.x, c.y)));
  const E = o.t === 'evenement' && evtDe(o.evt), clos = o.fait || S.evt && S.evt.choix != null;
  if (E) choixEvt(o).forEach((c, i) => { if (clos) { occ.push(c); decor(P, i, c.prop, c.x, c.y); return; } const q = E.choix[i] || {}, g = q.reussite && !q.test && q.reussite.gains || {}; ajoute('evt:' + i, 'groupe', c.x, c.y, c.prop, c.label, { detail: (q.texte || '') + (q.test ? ' (' + NOM_STAT[q.test.stat] + ' ' + q.test.dd + ')' : ''), ...(q.test ? { test: q.test } : {}), ...(g.or < 0 ? { prix: -g.or } : {}) }); });
  if (o.t === 'repos') { const fini = o.fait || S.repos && S.repos.fait != null; REPOS.forEach((r, i) => { if (fini) { occ.push({ x: r[3], y: r[4] }); decor(P, i, r[0], r[3], r[4]); } else ajoute('repos:' + i, 'groupe', r[3], r[4], r[0], r[1], { detail: r[2] }); }); occ.push({ x: 2.8, y: 2.7 }); decor(P, 'feu', 'feu', 2.8, 2.7); }
  for (const s of secrets(S, o)) { occ.push({ x: s.x, y: s.y, d: 0.85 }); secret(s.k, s.cle, O.x + s.x, O.y + s.y); }
  if (o.t === 'guilde') { // la guilde : des places à elles, loin des figurants et du fil
    const ids = Object.keys(CLASSES).filter(c => CLASSES_DIT[c] || CLASSES[c]);
    ids.forEach((c, i) => { const [x, y] = PLACES_CLASSES[i % 9], pris = S.joueurs && S.joueurs.some(j => j.classe === c); occ.push({ x, y }); lieu('classe:' + c, 'perso', O.x + x, O.y + y + 0.02, 'inscription', CLASSES[c].nom, { detail: CLASSES_DIT[c] || '', classe: c, pris: !!pris, actif: !pris }); if (!pris) fig(P, 'c' + c, { type: c, dir: x > CX ? -1 : 1 }, x, y); });
  }
  const figs = [], S_figs = S.figs || [], meme = f => S_figs.some(q => q.nom ? q.nom === f.nom : q.type === f.type && Math.hypot(q.x - f.x, q.y - f.y) < 0.6);
  baseFigs(o).forEach((f, i) => { if (!meme(f)) figs.push([i, f]); }); S_figs.forEach((f, i) => figs.push(['s' + i, f]));
  const vrais = enPrep ? monstres : []; for (const m of vrais) occ.push(m);
  for (const [k, f] of figs) { if (enPrep && f.camp !== 0 && vrais.some(m => m.type === f.type)) continue; const nomme = S_figs.includes(f), p = nomme ? libre(f.x, f.y, occ, 0.9) : f; occ.push({ x: p.x, y: p.y }); fig(P, k, f, p.x, p.y); }
  if (enPrep) monstres.forEach((m, i) => fig(P, 'm' + i, m, m.x, m.y));
  else monstres.forEach((m, i) => { if (S_figs.some(f => f.type === m.type && (f.type === 'portier' || f.type === 'cloche' || f.type === 'architecte'))) return; const p = libre(m.x, Math.max(0.4, m.y), occ, 0.85); occ.push(p); fig(P, 'm' + i, m, p.x, p.y); });
  // le mort attend là où il est tombé, sa flamme ailleurs dans la tour
  for (const j of S.joueurs || []) if (j.mort) {
    const c = j.c || 0, r = j.r === undefined ? 6 : j.r, p = libre(c + (r & 1) * 0.5, r * 0.866, occ, 0.95), am = S.ames && S.ames[j.pid];
    ajoute('corps:' + j.pid, 'perso', p.x, p.y, 'corps', 'Le corps de ' + j.nom, { detail: 'Rapportez-lui sa flamme.' });
    const voit = moi === j.pid || (S.joueurs.some(q => q.pid === moi && q.classe === 'pretre'));
    if (am && !am.fait && voit) lieu('ame:' + j.pid, 'perso', am.x, am.y, 'lampe', 'La flamme de ' + j.nom, { ame: j.pid });
  }
  if (S.serment && S.serment.options && o.t === 'palier' && S.serment.fait == null) { const l = arc(S.serment.options.length, occ, [2, 1.2, 4.2, 4.6], 2.2); S.serment.options.forEach((id, i) => { const q = PACTES[id] || {}; ajoute('serment:' + i, 'groupe', l[i].x, l[i].y, 'stele', q.nom || id, { detail: [q.gain, q.prix].filter(Boolean).join(' ; '), pacte: id }); }); }
  if (S.butin && S.butin.items) { const l = arc(S.butin.items.length, occ, [3.3, 3.9, 4.4, 4.8, 2.4], 1.45); S.butin.items.forEach((id, i) => { const q = OBJETS[id]; if (q) ajoute('butin:' + i, 'perso', l[i].x, l[i].y, q.type, q.nom, { detail: q.desc, rarete: q.rarete, objet: id, r: 0.7 }); }); }
  if (S.etal && S.etal.items && o.t === 'marchand') {
    const n = S.etal.items.length, haut = Math.ceil(n / 2), rangs = n > 4 ? [arc(haut, occ, [2.3], 1.6), null] : [arc(n, occ, [2.4], 1.6), null], l = rangs[0].slice(); l.forEach(p => occ.push(p)); if (n > 4) l.push(...arc(n - haut, occ, [3.8, 3.6], 1.6));
    S.etal.items.forEach((id, i) => { const q = OBJETS[id]; if (q) ajoute('etal:' + i, 'perso', l[i].x, l[i].y, q.type, q.nom, { detail: q.desc, rarete: q.rarete, objet: id, prix: q.prix, r: 0.65 }); });
    const a = libre(0.5, 0.9, occ, 1); ajoute('etal:soin', 'perso', a.x, a.y, 'lit', 'Panser une blessure', { prix: 25, detail: 'Une blessure de moins pour vous.' }); const b = libre(5.1, 0.9, occ, 1); ajoute('etal:torche', 'perso', b.x, b.y, 'lampe', 'Une torche', { prix: 60, detail: 'Quatre au plus.' });
  }
  for (const f of M.figurants) if (f.etat !== 'mort') M.occ.push(f);
  for (const l of M.lieux) if (MEUBLES.has(l.prop)) M.occ.push(l);
  for (const l of M.lieux) l.net = l.actif;
  return M;
}

// ------------------------------------------------- ce qui bouge en place
function rafraichit(M, S, moi) {
  const V = S.votes || {}, par = {}; for (const j of S.joueurs || []) { const v = V[j.pid]; if (v) (par[v] || (par[v] = [])).push(j.nom); }
  const T = S.trouve || {}, bp = S.butin && S.butin.pris || {}, ep = S.etal && S.etal.pris || {};
  for (const l of M.lieux) {
    if (l.mode === 'decor') continue;
    l.votes = par[l.id] || []; l.fort = V[moi] === l.id;
    const [k, c] = l.id.split(':');
    if (k === 'or' || k === 'ecrit') { l.pris = !!T[l.id]; l.actif = k === 'ecrit' || !l.pris; }
    else if (k === 'butin') { l.pris = bp[c] != null; l.actif = !l.pris; }
    else if (k === 'etal') { l.pris = c === 'torche' ? !!S.etal.torche : c !== 'soin' && ep[c] != null; l.actif = !l.pris && (S.or || 0) >= l.prix && (c !== 'torche' || !(S.torches >= 4)) && (c !== 'soin' || (S.joueurs || []).some(j => j.pid === moi && j.blessures > 0)); }
    else if (k === 'evt') l.actif = l.net && (!l.prix || (S.or || 0) >= l.prix);
    else if (k === 'depart') l.actif = (S.joueurs || []).length > 0 && S.joueurs.every(j => j.classe || j.la === false) && !(S.route && S.route[0] && S.route[0].fait);
  }
}
let dS = null, dv, dmoi, dn, dfigs, dfil, dphase, M0 = null;
const json = x => x ? JSON.stringify(x) : '';
export function monde(S, moi) {
  const R = routeDe(S), neuf = !M0 || S !== dS || S.v === undefined || S.v !== dv || moi !== dmoi || R.length !== dn || S.figs !== dfigs || S.fil !== dfil || S.phase !== dphase;
  if (neuf) {
    dS = S; dv = S.v; dmoi = moi; dn = R.length; dfigs = S.figs; dfil = S.fil; dphase = S.phase;
    const o = R[R.length - 1], J = S.joueurs || [], prep = S.phase === 'prep' || S.phase === 'combat' ? S.phase : '';
    const cle = [S.graine | 0, R.map(r => r.t[0] + (r.s | 0) + (r.e === undefined ? '' : r.e) + (r.i | 0)).join('.'), o.fait ? 1 : 0, S.ouvert == null ? '' : S.ouvert, prep, json(S.monstres),
      o.t === 'guilde' ? J.map(j => j.classe).join() : '', J.filter(j => j.mort).map(j => j.pid + ',' + j.c + ',' + j.r + ',' + (S.ames && S.ames[j.pid] ? S.ames[j.pid].fait ? 2 : 1 : 0)).join('/'), moi && J.some(j => j.mort) ? moi : '',
      json(S.figs), json(S.fil), S.evt && S.evt.choix != null ? 1 : 0, S.repos && S.repos.fait != null ? 1 : 0, S.serment ? S.serment.options + (S.serment.fait != null ? '!' : '') : '', S.butin ? S.butin.items.join() : '', S.etal ? S.etal.items.join() : ''].join('|');
    if (!M0 || M0.cle !== cle) M0 = construit(S, moi, cle);
    rafraichit(M0, S, moi);
  }
  if (S.ames) for (const l of M0.lieux) if (l.ame) { const a = S.ames[l.ame]; if (a) { l.x = a.x; l.y = a.y; l.actif = !a.portee && !a.fait; } }
  return M0;
}

// ---------------------------------------------------------------- marcher
function sol(M, x, y) {
  for (const p of M.pieces) {
    if (p.genre === 'salle') { if (x >= p.x - 0.5 && x <= p.x + 6 && y >= p.y - 0.6 && y <= p.y + 6.65) return true; continue; }
    if (y > p.y0 + 0.6 || y < p.y1 - 0.6 || Math.abs(x - axe(p, y)) > p.larg / 2 - 0.2) continue;
    if (!p.ouvert && (p.y0 - y) / (p.y0 - p.y1) > (p.seuil == null ? 0.08 : p.seuil - 0.04)) continue;
    return true;
  }
  return false;
}
const gene = (M, x, y) => { let d = 9; for (const o of M.occ) { const a = Math.abs(o.x - x), b = Math.abs(o.y - y); if (a < CORPS && b < CORPS) d = Math.min(d, Math.hypot(a, b)); } return d; };
export const marchable = (M, x, y) => sol(M, x, y) && gene(M, x, y) >= CORPS;
export function glisse(M, x, y, dx, dy) {
  const L = Math.hypot(dx, dy); if (!(L > 1e-6)) return [x, y];
  const n = Math.ceil(L / 0.15), pas = L / n, a0 = Math.atan2(dy, dx), dedans = sol(M, x, y);
  for (let k = 0; k < n; k++) {
    const g0 = gene(M, x, y); let bouge = false;
    // tout droit, sinon le long de l'obstacle ; pris dans un corps, on peut toujours s'en écarter
    for (const a of [0, 0.45, -0.45, 0.9, -0.9, 1.35, -1.35]) { const v = pas * (a ? Math.cos(a) : 1), X = x + Math.cos(a0 + a) * v, Y = y + Math.sin(a0 + a) * v, g = gene(M, X, Y); if ((!dedans || sol(M, X, Y)) && (g >= CORPS || g > g0)) { x = X; y = Y; bouge = true; break; } }
    if (!bouge) break;
  }
  return [x, y];
}
export function salleDe(M, x, y) {
  for (const p of M.pieces) if (p.genre === 'salle' && x >= p.x - 0.75 && x <= p.x + 6.25 && y >= p.y + HAUT && y <= p.y + BAS) return p.id;
  for (const p of M.pieces) if (p.genre === 'passage' && y <= p.y0 && y >= p.y1 && Math.abs(x - axe(p, y)) <= p.larg / 2) return p.id;
  return null;
}
