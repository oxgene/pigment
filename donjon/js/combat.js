// Combat automatique, 20 ticks par seconde, strictement déterministe. C est un objet JSON simple.
import { CLASSES, MONSTRES, calcule, modsEquipe, sources } from './classes.js?v=aa71aca0';

const COLS = 6, RANGS = 8, SEC = 20, H = 0.866;
export const VISAGE = { cols: COLS, rangs: RANGS };
// Équilibrage mesuré : multiplicateurs [PV, dégâts] par genre, strates 1 à 3.
const EQUIL = { normal: [[5.3, 1.55], [6.8, 2.05], [10.8, 3.1]], elite: [[4.2, 1.42], [5.8, 1.83], [4.6, 2.45]], boss: [[3.1, 1.4], [4.8, 2.2], [7.5, 4.25]] };

function alea(C) { // mulberry32
  C.s = (C.s + 0x6D2B79F5) | 0; let t = C.s;
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const dans = (c, r) => c >= 0 && c < COLS && r >= 0 && r < RANGS;
const mondeX = (c, r) => c + (r & 1) * 0.5, mondeY = r => r * H;
export function dist(a, b) {
  const q1 = a.c - (a.r - (a.r & 1)) / 2, q2 = b.c - (b.r - (b.r & 1)) / 2, dq = q1 - q2, dr = a.r - b.r;
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
}
export function voisins(c, r) {
  const o = r & 1 ? 0 : -1;
  return [[c - 1, r], [c + 1, r], [c + o, r - 1], [c + o + 1, r - 1], [c + o, r + 1], [c + o + 1, r + 1]].filter(v => dans(v[0], v[1])).map(v => ({ c: v[0], r: v[1] }));
}
function disque(c, r, n) { const l = []; for (let y = 0; y < RANGS; y++) for (let x = 0; x < COLS; x++) if (dist({ c, r }, { c: x, r: y }) <= n) l.push({ c: x, r: y }); return l; }

const vif = u => !!u && u.pv > 0 && u.etat !== 'mort';
const a = (C, u, k) => (u.statuts[k] || 0) > C.t;
const parId = (C, id) => C.unites.find(u => u.id === id);
const ennemis = (C, u) => C.unites.filter(v => v.camp !== u.camp && vif(v));
const visibles = (C, u) => ennemis(C, u).filter(v => !a(C, v, 'invisible'));
const allies = (C, u) => C.unites.filter(v => v.camp === u.camp && vif(v));
const occupe = (C, c, r) => C.unites.some(u => vif(u) && u.c === c && u.r === r);
const sp = (u, k) => u.sp.indexOf(k) >= 0, ef = (u, k) => u.ef.indexOf(k) >= 0;
const ratio = u => u.pv / u.pvMax;
const mini = (l, f) => { let m = null, b = 0; for (const u of l) { const v = f(u); if (m === null || v < b) { m = u; b = v; } } return m; };
const ev = (C, k, de, vers, o) => { C.evts.push(Object.assign({ k, de: de ? de.id : null, vers: vers ? vers.id : null, c: vers ? vers.c : de ? de.c : 0, r: vers ? vers.r : de ? de.r : 0 }, o)); };
const puissance = u => 100 * (1 + 0.09 * (u.niv - 1)) * (1 + u.f.mag / 100) * u.fd;

function statut(C, de, u, nom, sec, val) { if (!u) return 0;
  if (!vif(u)) return;
  if (u.camp === 1 && u.boss && (nom === 'etourdi' || nom === 'gel' || nom === 'racine')) sec *= 0.5;
  if ((nom === 'etourdi' || nom === 'racine') && a(C, u, 'inebranlable')) return;
  const neuf = !a(C, u, nom); u.statuts[nom] = Math.max(u.statuts[nom] || 0, C.t + Math.round(sec * SEC));
  if (nom === 'etourdi') u.statuts.inebranlable = u.statuts.etourdi + 30;
  if (val) { const cumul = nom === 'poison' && !neuf; u.dot[nom] = cumul ? Math.min(u.dot[nom] + val, val * 6) : Math.max(neuf ? 0 : u.dot[nom] || 0, val); u.dotDe[nom] = de ? de.id : null; }
  if (neuf) ev(C, 'statut', de, u, { nom, val: sec, genre: nom === 'gel' ? 'glace' : nom === 'brulure' ? 'feu' : nom === 'poison' ? 'ombre' : 'acier' });
}
function bouclier(C, de, u, val, genre) { if (!u) return 0;
  val = Math.round(val); if (!vif(u) || val <= 0) return;
  u.bouclier = Math.min(u.pvMax, u.bouclier + val); ev(C, 'bouclier', de, u, { val, genre: genre || 'foi' });
}
function soigne(C, de, u, val, genre) {
  if (!vif(u) || val <= 0) return;
  val = Math.round(val * (1 + (de ? de.f.soin : 0) / 100) * (C.t > 75 * SEC ? 0.5 : 1));
  const reel = Math.min(val, u.pvMax - u.pv); u.pv += reel;
  const b = de && C.bilan[de.pid]; if (b) b.soins += reel;
  if (reel > 0) ev(C, 'soin', de, u, { val: reel, genre: genre || 'vie' });
  if (de && sp(de, 'so_exces') && val > reel) bouclier(C, de, u, (val - reel) * 0.7, 'vie');
}
function gagneMana(u, v) { if (u.manaMax) u.mana = Math.min(u.manaMax, u.mana + v); }

// Dégâts. o : { genre, brut, crit (forcé), sort, k, nom, sec (sans effets secondaires) }
// combien de héros ont reçu l'ordre d'abattre cet ennemi : à deux ou trois, il encaisse 15 % de plus
export const vises = (C, u) => { let n = 0; for (const h of C.unites) if (h.camp === 0 && h.ordre === u.id && h.pv > 0) n++; return n; };
export function ordonne(C, pid, id) { const u = C.unites.find(v => v.camp === 0 && v.pid === pid && !v.invoque), e = C.unites.find(v => v.id === id); if (!u || !e || e.camp !== 1 || !vif(u) || !vif(e)) return false; u.ordre = u.ordre === id ? null : id; u.releve = null; return true; }
function blesse(C, src, u, val, o) {
  if (u.camp === 1 && src && src.camp === 0 && vises(C, u) >= 2) val *= 1.15;
  o = o || {}; if (!vif(u)) return 0;
  const genre = o.genre || 'acier', phys = genre === 'acier'; let crit = false;
  if (src && !o.sec && !o.sort && u.f.esquive && !a(C, u, 'etourdi') && alea(C) * 100 < u.f.esquive) {
    ev(C, 'esquive', src, u, { genre });
    if (sp(u, 'ac_contre') && dist(u, src) <= 1) blesse(C, u, src, u.f.atk * 0.9, { genre: 'acier', sec: true, k: 'coup', nom: 'Contretemps' });
    return 0;
  }
  if (src) {
    if (o.crit || (!o.sec && (phys || !o.sort) && alea(C) * 100 < src.f.crit)) { crit = true; val *= 1 + src.f.critDeg / 100; }
    if (u.boss) val *= 1 + src.f.degBoss / 100;
  }
  if (!o.brut) { let d = phys ? u.f.arm : u.f.res; val *= 100 / (100 + d); }
  if (a(C, u, 'marque')) val *= 1.15;
  if (a(C, u, 'effroi')) val *= 1.1;
  if (u.camp === 0 && !o.brut && C.unites.some(p => p !== u && p.camp === 0 && vif(p) && sp(p, 'pa_aura') && dist(p, u) <= 2)) val *= 0.85;
  if (a(C, u, 'endormi')) val *= 0.4;
  if (C.t > 75 * SEC) val *= 1 + (C.t - 75 * SEC) / SEC * 0.05;
  val = Math.max(1, Math.round(val));
  const total = val, abs = Math.min(u.bouclier, val); u.bouclier -= abs; val -= abs;
  let bs = src && C.bilan[src.pid]; if (bs) bs.degats += Math.min(total, u.pv + abs);
  if (C.bilan[u.pid] && !u.invoque) C.bilan[u.pid].encaisse += Math.min(total, u.pv + abs);
  u.pv -= val;
  ev(C, o.k || (phys ? 'coup' : 'tir'), src, u, { val: total, crit, genre, nom: o.nom });
  if (!u.boss || u.genre !== 'boss') gagneMana(u, Math.min(8, total / u.pvMax * 60)); 
  if (src && vif(src)) {
    if (src.f.vol && !o.sec) soigneVol(C, src, total * src.f.vol / 100);
    if (!o.sec && u.f.epines && dist(src, u) <= 1) blesse(C, u, src, u.f.epines, { genre: 'acier', brut: true, sec: true, nom: 'Épines' });
    if (src.f.executer && u.pv > 0 && !u.boss && ratio(u) * 100 < src.f.executer) { ev(C, 'coup', src, u, { val: Math.ceil(u.pv), crit: true, genre: 'ombre', nom: 'Achevé' }); u.pv = 0; }
  }
  if (u.pv <= 0) meurt(C, u, src); else seuils(C, u);
  return total;
}
function soigneVol(C, u, v) { const r = Math.min(Math.round(v), u.pvMax - u.pv); if (r > 0) { u.pv += r; if (C.bilan[u.pid]) C.bilan[u.pid].soins += r; } }

function seuils(C, u) {
  const p = ratio(u);
  if (p < 0.5 && ef(u, 'egide') && !u.fait.egide) { u.fait.egide = 1; bouclier(C, u, u, u.pvMax * 0.25); }
  if (p < 0.35 && sp(u, 'pr_martyr') && !u.fait.martyr) { u.fait.martyr = 1; ev(C, 'sort', u, u, { nom: 'Martyr', genre: 'foi', rayon: 3 }); for (const v of allies(C, u)) soigne(C, u, v, v.pvMax * 0.25, 'foi'); }
  if (p < 0.4 && u.pid != null && !u.invoque) for (const v of allies(C, u)) if (v !== u && sp(v, 'ch_serment') && !v.fait.serment) { v.fait.serment = 1; v.pret = 1; }
}
function meurt(C, u, src) {
  if (u.etat === 'mort') return;
  if (a(C, u, 'invulnerable')) { u.pv = 1; return; }
  if (sp(u, 'ba_furie') && !u.fait.furie) { u.fait.furie = 1; u.pv = 1; statut(C, u, u, 'invulnerable', 3); u.pret = 1; ev(C, 'phase', u, u, { nom: 'Refus de mourir' }); return; }
  if (u.camp === 0 && !u.invoque) {
    const p = allies(C, u).find(v => v !== u && sp(v, 'pa_sacrifice') && !v.fait.sacrifice && ratio(v) > 0.3);
    if (p) { p.fait.sacrifice = 1; p.pv -= Math.round(p.pvMax * 0.2); u.pv = Math.round(u.pvMax * 0.25); ev(C, 'soin', p, u, { val: u.pv, genre: 'foi', nom: 'Sacrifice' }); return; }
  }
  if (ef(u, 'second_souffle') && !u.fait.souffle) { u.fait.souffle = 1; u.pv = Math.round(u.pvMax * 0.3); ev(C, 'soin', u, u, { val: u.pv, genre: 'vie', nom: 'Second souffle' }); return; }
  if (talisman(C, u)) return;
  u.pv = 0; u.etat = 'mort'; u.cible = null; u.releve = null; u.ordre = null; u.bouclier = 0; u.mortA = C.t; ev(C, 'mort', src, u, { genre: 'ombre' });
  const boum = u.type === 'cendreux' ? u.f.atk * 1.7 : ef(u, 'explosion_mort') ? u.pvMax * 0.25 : u.instable ? u.instable : 0;
  if (boum) { ev(C, 'zone', u, u, { nom: 'Explosion', genre: 'feu', rayon: 1 }); for (const v of ennemis(C, u)) if (dist(u, v) <= 1) blesse(C, u, v, boum, { genre: 'feu', sort: true, sec: true, nom: 'Explosion' }); }
  if (u.zoneMorts !== 0) for (const v of C.unites) if (vif(v) && sp(v, 'ne_moisson')) gagneMana(v, 20);
  if (src && sp(src, 'ba_carnage') && vif(src)) { soigne(C, src, src, src.pvMax * 0.12); gagneMana(src, 30); }
  if (u.camp === 0 && !u.invoque) {
    const s = allies(C, u).find(v => sp(v, 'so_retour') && !v.fait.retour);
    if (s) { s.fait.retour = 1; if (occupe(C, u.c, u.r)) { const l = libre(C, u, 3); if (l) pose(u, l); } u.etat = 'attente'; u.pv = Math.round(u.pvMax * 0.35); u.statuts = {}; u.dot = {}; ev(C, 'soin', s, u, { val: u.pv, genre: 'vie', nom: 'Retour' }); }
    else { u.esprit = true; u.ex = u.x; u.ey = u.y; u.espritPret = C.t; C.releves[u.pid] = true; }
  }
}

/* ---------- Après la mort : talisman, relève, esprit ---------- */
const GENOU = 3 * SEC;
// Vie partagée : les vivants paient de leurs PV pour que le mourant reste debout.
function talisman(C, u) {
  if (u.camp !== 0 || u.invoque || C.t < C.talismanPret) return false;
  const porteur = C.unites.find(v => v.camp === 0 && !v.invoque && ef(v, 'vie_partagee')); if (!porteur) return false;
  const l = allies(C, u).filter(v => v !== u && !v.invoque); if (!l.length || l.some(v => ratio(v) <= 0.15)) return false;
  let total = 0; const draines = [];
  for (const v of l) { const reste = Math.max(Math.ceil(v.pvMax * 0.05), Math.round(v.pv - v.pvMax * 0.22)), val = Math.max(0, v.pv - reste); v.pv -= val; total += val; draines.push({ id: v.id, val: Math.round(val) }); }
  u.pv = Math.min(u.pvMax, Math.round(Math.max(total, u.pvMax * 0.2))); C.talismanPret = C.t + 6 * SEC;
  ev(C, 'talisman', porteur, u, { val: u.pv, genre: 'vie', nom: 'Vie partagée', draines }); return true;
}
const heros = (C, pid) => C.unites.find(v => v.camp === 0 && v.pid === pid && !v.invoque);
const relevable = v => !!v && v.camp === 0 && !v.invoque && v.etat === 'mort' && !v.releveFaite;
const corpsRelevable = C => C.unites.find(relevable);
function debutCommande(C) { if (!C.neuf) C.evts = []; C.neuf = 1; } // événements gardés pour le prochain avance
function ranime(C, de, u, part) {
  const l = libre(C, u, 8); if (l) pose(u, l);
  u.etat = 'attente'; u.pv = Math.round(u.pvMax * part); u.statuts = {}; u.dot = {}; u.dotDe = {}; u.pause = 6; u.esprit = false; u.releveFaite = true; C.releves[u.pid] = true;
  for (const v of C.unites) if (v.releve && v.releve.id === u.id) v.releve = null;
  ev(C, 'releve', de, u, { etape: 'reussi', val: u.pv, genre: 'vie' });
}
// Ordre de relève : le héros rejoint le corps et s'agenouille. u.releve.reste est en ticks.
export function releve(C, pid, idCorps) {
  const u = heros(C, pid), v = parId(C, idCorps); if (C.fini || !vif(u) || !relevable(v)) return false;
  if (u.releve && u.releve.id === idCorps) return true;
  u.ordre = null; u.releve = { id: idCorps, reste: GENOU, genou: false }; debutCommande(C); ev(C, 'releve', u, v, { etape: 'ordre', genre: 'vie' }); return true;
}
// Vrai si la relève a occupé ce tick.
function vaRelever(C, u) {
  const o = u.releve, v = parId(C, o.id); if (!relevable(v)) { u.releve = null; return false; }
  if (dist(u, v) <= 1) {
    if (!o.genou) { o.genou = true; ev(C, 'releve', u, v, { etape: 'debut', val: o.reste, genre: 'vie' }); }
    u.etat = 'releve'; u.cible = v.id; if (--o.reste <= 0) { u.etat = 'attente'; u.cible = null; ranime(C, u, v, 0.35); } return true;
  }
  if (a(C, u, 'racine')) return false;
  const ch = chemin(C, u, q => dist(q, v) <= 1 ? v : null); if (!ch || !ch.pas) return false;
  marche(C, u, ch.pas, a(C, u, 'gel') ? 12 : 8); return true;
}
// Le mort touche une unité : allié, ennemi, ou son propre corps pendant qu'on le relève.
export function esprit(C, pid, idCible) {
  const u = heros(C, pid), v = parId(C, idCible); if (C.fini || !u || !u.esprit || !v || C.t < u.espritPret) return false;
  const aide = v === u ? C.unites.filter(w => vif(w) && w.releve && w.releve.id === u.id) : []; if (v === u ? !aide.length : !vif(v)) return false;
  debutCommande(C); u.espritPret = C.t + 4 * SEC; u.ex = v.x; u.ey = v.y;
  ev(C, 'esprit', u, v, { effet: v === u ? 'corps' : v.camp === 0 ? 'soin' : 'effroi', genre: v.camp === 0 ? 'vie' : 'ombre' });
  if (v === u) for (const w of aide) w.releve.reste = Math.max(0, w.releve.reste - SEC);
  else if (v.camp === 0) {
    const val = Math.min(v.pvMax - v.pv, Math.round(v.pvMax * 0.08 * (C.t > 75 * SEC ? 0.5 : 1)));
    if (val > 0) { v.pv += val; C.bilan[pid].soins += val; ev(C, 'soin', u, v, { val, genre: 'vie' }); } statut(C, u, v, 'hate', 2);
  } else { if (v.boss) statut(C, u, v, 'gel', 3); else statut(C, u, v, 'etourdi', 0.9); statut(C, u, v, 'effroi', 3); } // gel divisé par deux sur un boss : 1,5 s
  return true;
}

function pose(u, l) { u.c = l.c; u.r = l.r; u.x = mondeX(l.c, l.r); u.y = mondeY(l.r); u.pas = 0; }
function libre(C, p, n, poids) { return mini(disque(p.c, p.r, n).filter(q => !occupe(C, q.c, q.r)), q => dist(p, q) * 10 + (poids ? poids(q) : 0)); }
// Bond : se pose sur une case libre près de la cible, derrière elle de préférence.
function saute(C, u, v, nom) {
  const l = libre(C, v, 2, q => (u.camp === 0 ? q.r : -q.r)); if (!l || !vif(u) || a(C, u, 'racine')) return false;
  u.x0 = u.x; u.y0 = u.y; u.c = l.c; u.r = l.r; u.pas = 6; u.pasMax = 6; u.saut = 1; u.cible = v.id;
  ev(C, 'statut', u, v, { nom: 'saut', c: l.c, r: l.r, genre: 'ombre', titre: nom }); return true;
}
function tireVers(C, src, v) { // ramène v près de src
  if (v.boss) return; const l = libre(C, src, 2); if (!l) return;
  v.x0 = v.x; v.y0 = v.y; v.c = l.c; v.r = l.r; v.pas = 7; v.pasMax = 7; v.saut = 1; ev(C, 'statut', src, v, { nom: 'saut', c: l.c, r: l.r, genre: 'acier' });
}
const agile = (C, u) => 0.3 + 0.08 * Math.max(0, u.f.agilite || 0);
// Cases marquées : affichées tout de suite, frappent après `delai` secondes.
function marque(C, src, cases, delai, val, o) {
  const fin = C.t + Math.round(delai * SEC);
  for (const q of cases) C.zones.push({ c: q.c, r: q.r, fin, genre: 'marque', camp: src.camp });
  C.frappes.push(Object.assign({ fin, cases, val, de: src.id, camp: src.camp, vus: {} }, o));
  const m = cases[0]; if (m) ev(C, 'zone', src, null, { c: o.c != null ? o.c : m.c, r: o.r != null ? o.r : m.r, rayon: o.rayon || 0, nom: o.nom, genre: o.genre });
}
function sol(C, src, cases, sec, genre, val) { for (const q of cases) C.zones.push({ c: q.c, r: q.r, fin: C.t + Math.round(sec * SEC), genre, camp: src.camp, val, de: src.id }); ev(C, 'zone', src, null, { c: cases[0].c, r: cases[0].r, genre: genre === 'sacre' ? 'foi' : 'feu', rayon: 1, nom: genre }); }
function centre(C, u, rayon) { // ennemi visible entouré du plus grand nombre
  const l = visibles(C, u); return mini(l, v => -l.filter(w => dist(v, w) <= rayon).length * 100 + dist(u, v));
}

function unite(C, camp, type, nom, f, p, o) {
  const u = Object.assign({ id: 'u' + C.n++, camp, type, nom, c: p.c, r: p.r, x: mondeX(p.c, p.r), y: mondeY(p.r), pv: f.pv, pvMax: f.pv, bouclier: 0, mana: Math.min(f.mana || 0, f.manaMax || 0), manaMax: f.manaMax || 0,
    etat: 'attente', cible: null, taille: 1, boss: false, statuts: {}, destin: false, genre: 'normal', niv: 1, fd: 1, f, sp: [], ef: [], dot: {}, dotDe: {}, fait: {}, tim: {}, recul: 6 + Math.floor(alea(C) * 8), pause: 0, pas: 0, pasMax: 1, x0: 0, y0: 0, bonusVit: 0, nCoups: 0 }, o);
  C.unites.push(u); return u;
}
const VIDE = { mag: 0, crit: 0, critDeg: 50, esquive: 0, vol: 0, regenMana: 0, soin: 0, epines: 0, invoc: 0, bouclier: 0, executer: 0, degBoss: 0, agilite: 0 };
function monstre(C, id, p, facteur) {
  const m = MONSTRES[id], q = facteur || 1, f = Object.assign({}, VIDE, m.base), e = EQUIL[m.genre][m.strate - 1], fp = C.force * e[0] * q, fd = C.force * e[1] * (q < 1 ? 0.8 : 1);
  f.pv = Math.round(f.pv * fp); f.atk = Math.round(f.atk * fd); f.regenMana = 3;
  return unite(C, 1, id, m.nom, f, p, { taille: m.taille * (q < 1 ? 0.85 : 1), boss: m.genre === 'boss', genre: m.genre, fd, sortNom: m.sort ? m.sort.nom : m.nom });
}
function appelle(C, u, id, n, facteur) {
  for (let i = 0; i < n; i++) { if (allies(C, u).length >= 8) return; const l = libre(C, u, 3); if (!l) return; const v = monstre(C, id, l, facteur); ev(C, 'invoque', u, v, { genre: 'ombre' }); }
}
function squelette(C, u, p, k, puis) {
  const grand = sp(u, 'ne_colosse'), l = libre(C, p, 3); if (!l) return;
  if (C.unites.filter(v => v.maitre === u.id && vif(v)).length >= (grand ? 2 : 5)) { bouclier(C, u, u, 0.5 * puissance(u), 'ombre'); return; }
  const P = puissance(u) * (1 + u.f.invoc / 100) * puis * (grand ? 2.4 : 1) * k;
  const f = Object.assign({}, VIDE, { pv: Math.round(1.5 * P), atk: Math.round(0.2 * P), arm: 10 + u.niv, res: 5 + u.niv, vit: 0.8, portee: 1 });
  const s = unite(C, u.camp, 'squelette', grand ? 'Grand squelette' : 'Squelette', f, l, { pid: u.pid, invoque: true, maitre: u.id, taille: grand ? 1.3 : 0.85, niv: u.niv, instable: sp(u, 'ne_explosion') ? 0.9 * P / (grand ? 1.6 : 1) : 0 });
  ev(C, 'invoque', u, s, { genre: 'ombre' });
  if (grand) for (const v of ennemis(C, s)) if (dist(v, s) <= 2 && !v.boss) { v.provoquePar = s.id; statut(C, s, v, 'provoque', 3); }
}

export function creeCombat({ graine, heros, monstres, force }) {
  const C = { t: 0, s: (graine | 0) ^ 0x5bd1e995, n: 0, force: force || 1, unites: [], evts: [], zones: [], frappes: [], fini: null, bilan: {}, releves: {}, talismanPret: 0 };
  const eq = modsEquipe(heros);
  for (const h of heros) {
    const f = calcule(h, eq), src = sources(h); C.bilan[h.pid] = { degats: 0, soins: 0, encaisse: 0 };
    let p = { c: h.c, r: h.r }; if (!dans(p.c, p.r) || occupe(C, p.c, p.r)) p = libre(C, { c: 2, r: 6 }, 8);
    const u = unite(C, 0, h.classe, h.nom, f, p, { pid: h.pid, niv: h.niveau || 1, sp: src.map(x => x.special).filter(Boolean), ef: src.map(x => x.effet).filter(Boolean), sortNom: CLASSES[h.classe].sort.nom, esprit: false, ex: 0, ey: 0, espritPret: 0, releve: null, releveFaite: false });
    if (f.bouclier) u.bouclier = Math.round(f.pv * f.bouclier / 100);
    if (sp(u, 'vo_embuscade')) { u.statuts.invisible = 60; u.embuscade = 1; }
  }
  for (const m of monstres) { let p = { c: m.c, r: m.r }; if (!dans(p.c, p.r) || occupe(C, p.c, p.r)) p = libre(C, { c: 2, r: 1 }, 8); const u = monstre(C, m.id, p); if (m.id === 'statue') u.statuts.endormi = 6 * SEC; }
  for (const u of C.unites.slice()) if (sp(u, 'ne_garde')) { squelette(C, u, { c: u.c, r: Math.max(0, u.r - 1) }, 1, 1); squelette(C, u, { c: u.c, r: Math.max(0, u.r - 1) }, 1, 1); }
  C.evts = []; return C;
}

/* ---------- Sorts ---------- */
const litige = v => v.genre !== 'normal';
function lance(C, u, k, echo) {
  const P = puissance(u) * k, A = u.f.atk * k; let v = parId(C, u.cible); if (!v || !vif(v) || v.camp === u.camp) v = mini(visibles(C, u), w => dist(u, w)) || ennemis(C, u)[0];
  const soutien = u.type === 'soigneur' || u.type === 'veilleuse' || u.type === 'sonneur' || u.type === 'heraut';
  if (!v && !soutien) return false;
  const G = { chevalier: 'acier', paladin: 'foi', barbare: 'acier', mage: 'feu', voleur: 'ombre', necromancien: 'ombre', acrobate: 'acier', soigneur: 'vie', pretre: 'foi', veilleuse: 'vie', tisseur: 'ombre', oeil: 'arcane', copiste: 'arcane', sans_visage: 'ombre', heraut: 'foi', sonneur: 'arcane' };
  const dit = (w, rayon) => ev(C, 'sort', u, w || v, { nom: u.sortNom, genre: G[u.type] || 'acier', rayon: rayon || 0 });
  u.etat = 'sort'; u.pause = 8;
  const autour = (p, n) => ennemis(C, u).filter(w => dist(p, w) <= n), blesses = () => allies(C, u).sort((x, y) => ratio(x) - ratio(y) || (x.id < y.id ? -1 : 1));
  switch (u.type) {
    case 'chevalier': {
      dit(u, 2); const b = u.pvMax * 0.2 * k + 0.4 * P; bouclier(C, u, u, b, 'acier');
      if (sp(u, 'ch_rempart')) for (const w of allies(C, u)) if (w !== u && dist(u, w) <= 2) bouclier(C, u, w, b * 0.5, 'acier');
      for (const w of autour(u, 2)) { w.provoquePar = u.id; statut(C, u, w, 'provoque', 3); if (dist(u, w) <= 1) { blesse(C, u, w, A * 1.1, { genre: 'acier', sort: true, nom: u.sortNom }); if (sp(u, 'ch_seisme')) statut(C, u, w, 'etourdi', 1); } }
      break; }
    case 'paladin': {
      dit(v); let d = A * 1.5 + P * 0.7; if (sp(u, 'pa_chatiment') && (litige(v) || a(C, v, 'etourdi'))) d *= 1.6;
      blesse(C, u, v, d, { genre: 'foi', sort: true, nom: u.sortNom }); if (sp(u, 'pa_marteau')) statut(C, u, v, 'etourdi', 1.2);
      soigne(C, u, blesses()[0], P * 1.3, 'foi'); if (sp(u, 'pa_consecration')) sol(C, u, disque(u.c, u.r, 1), 4, 'sacre', P * 0.16); break; }
    case 'barbare': {
      if (sp(u, 'ba_bond')) { const w = centre(C, u, 1); if (w && dist(u, w) > 0) saute(C, u, w, 'Bond'); }
      const n = sp(u, 'ba_large') ? 2 : 1; dit(u, n); let tot = 0;
      for (const w of autour(u, n)) { tot += blesse(C, u, w, A * 1.85, { genre: 'acier', sort: true, nom: u.sortNom }); if (sp(u, 'ba_saignee')) statut(C, u, w, 'saignement', 4, A * 0.25); }
      soigne(C, u, u, tot * 0.36); break; }
    case 'mage': {
      const w = centre(C, u, 1) || v, o = { nom: u.sortNom, genre: 'feu', c: w.c, r: w.r, rayon: 1, gel: sp(u, 'ma_givre') ? 2.5 : 0, braise: sp(u, 'ma_braise') ? P * 0.22 : 0 };
      dit(w, 1); marque(C, u, disque(w.c, w.r, 1), 0.7, P * 2.45 * (ennemis(C, u).some(q => q !== w && dist(q, w) <= 1) ? 1 : 1.6), o);
      if (sp(u, 'ma_double')) { const z = mini(visibles(C, u).filter(q => q !== w), q => dist(w, q)) || w; marque(C, u, disque(z.c, z.r, 1), 1.3, P * 1.08, Object.assign({}, o, { c: z.c, r: z.r })); } break; }
    case 'voleur': {
      const od = u.ordre && parId(C, u.ordre), w = od && vif(od) && !a(C, od, 'invisible') ? od : mini(visibles(C, u), q => q.pv + (q.boss ? 0 : 1)) || v; dit(w); saute(C, u, w, u.sortNom);
      blesse(C, u, w, A * 1.95 + P * 0.35, { genre: 'acier', sort: true, crit: true, nom: u.sortNom });
      if (sp(u, 'vo_lames')) for (const q of autour(u, 1)) if (q !== w) blesse(C, u, q, A * 1.1, { genre: 'acier', sort: true, nom: 'Éventail' });
      statut(C, u, u, 'invisible', sp(u, 'vo_fumee') ? 3 : 1); if (sp(u, 'vo_fumee')) soigne(C, u, u, u.pvMax * 0.12, 'ombre');
      if (!vif(w) && sp(u, 'vo_enchaine')) u.rejoue = 1; break; }
    case 'necromancien': {
      dit(v); blesse(C, u, v, P * 1.1, { genre: 'ombre', sort: true, nom: 'Trait d’ombre' });
      const m = { c: Math.floor((u.c + v.c) / 2), r: Math.floor((u.r + v.r) / 2) }; for (let i = 0; i < (sp(u, 'ne_colosse') ? 1 : 2); i++) squelette(C, u, m, 1, k); break; }
    case 'acrobate': {
      const n = sp(u, 'ac_elan') ? 6 : 4; dit(v); let p = v; const vus = {};
      if (sp(u, 'ac_filin')) { const w = mini(visibles(C, u).filter(q => !q.boss), q => -dist(u, q)); if (w && dist(u, w) > 2) tireVers(C, mini(allies(C, u).filter(q => q !== u), q => q.f.portee) || u, w); }
      for (let i = 0; i < n && p; i++) { vus[p.id] = (vus[p.id] || 0) + 1; blesse(C, u, p, (A * 1.18 + P * 0.2) * (vus[p.id] > 1 ? 0.6 : 1), { genre: 'acier', sort: true, nom: u.sortNom }); if (sp(u, 'ac_chute')) statut(C, u, p, 'etourdi', 0.7);
        const q = p; p = mini(visibles(C, u), w => (vus[w.id] || 0) * 20 + dist(q, w)); if (!vif(q) && !p) break; v = q; }
      saute(C, u, v, u.sortNom); if (sp(u, 'ac_danse')) u.bonusVit += 12; break; }
    case 'soigneur': {
      const l = blesses().filter(w => !w.invoque || ratio(w) < 0.5); const w = l[0] || u; dit(w); const val = P * 0.95; soigne(C, u, w, val); statut(C, u, w, 'regen', 4, P * 0.2);
      if (sp(u, 'so_chaine') && l[1]) { ev(C, 'sort', u, l[1], { nom: 'Ramure', genre: 'vie' }); soigne(C, u, l[1], val * 0.6); }
      if (sp(u, 'so_vigueur')) statut(C, u, w, 'hate', 4);
      if (sp(u, 'so_ronce')) { const e = mini(visibles(C, u), q => dist(w, q)); if (e) { statut(C, u, e, 'racine', 2.5); blesse(C, u, e, P * 0.8, { genre: 'vie', sort: true, nom: 'Ronces' }); } } break; }
    case 'pretre': {
      const mort = !u.fait.rappel && corpsRelevable(C); if (mort) { u.fait.rappel = 1; ev(C, 'sort', u, mort, { nom: 'Rappel', genre: 'foi', rayon: 0 }); ranime(C, u, mort, 0.45); break; }
      const w = centre(C, u, 1) || v; dit(w, 1);
      for (const q of autour(w, 1)) { blesse(C, u, q, P * 1.05 * (sp(u, 'pr_exorcisme') && (litige(q) || q.invoque) ? 1.6 : 1), { genre: 'foi', sort: true, nom: u.sortNom }); q.mana = Math.max(0, q.mana - 30); statut(C, u, q, 'silence', 2); if (sp(u, 'pr_silence')) statut(C, u, q, 'etourdi', 1); }
      for (const q of allies(C, u)) if (!q.invoque) { bouclier(C, u, q, P * 0.6 * (1 + u.f.soin / 200)); if (sp(u, 'pr_ferveur')) statut(C, u, q, 'hate', 4); } break; }
    // --- monstres
    case 'veilleuse': { const w = blesses()[0]; dit(w); soigne(C, u, w, 130 * u.fd); break; }
    case 'sonneur': dit(u, 3); for (const w of allies(C, u)) statut(C, u, w, 'hate', 4); break;
    case 'maconnier': { const w = centre(C, u, 1) || v; dit(w, 1); marque(C, u, disque(w.c, w.r, 1), 1.5, A * 2.2, { nom: 'Bloc', genre: 'acier', c: w.c, r: w.r, rayon: 1 }); break; }
    case 'bourreau': { const w = mini(visibles(C, u).filter(q => !q.invoque), ratio) || v; dit(w); marque(C, u, [{ c: w.c, r: w.r }], 1.4, A * 3, { nom: 'Couperet', genre: 'acier', suit: w.id }); break; }
    case 'tisseur': { const w = mini(visibles(C, u), q => -dist(u, q)) || v; dit(w); statut(C, u, w, 'racine', 2.5); statut(C, u, w, 'poison', 4, A * 0.4); break; }
    case 'jumeaux': dit(v); blesse(C, u, v, A * 1.2, { genre: 'acier', sort: true, nom: u.sortNom }); blesse(C, u, v, A * 1.2, { genre: 'acier', sort: true, nom: u.sortNom }); break;
    case 'oeil': { const w = mini(visibles(C, u), q => -dist(u, q)) || v; dit(w); blesse(C, u, w, A * 2.2, { genre: 'arcane', sort: true, nom: u.sortNom }); break; }
    case 'colosse': dit(u, 1); marque(C, u, disque(u.c, u.r, 1), 1, A * 1.7, { nom: u.sortNom, genre: 'acier', c: u.c, r: u.r, rayon: 1 }); break;
    case 'copiste': { const w = mini(visibles(C, u), q => -q.mana) || v; dit(w); const vole = Math.min(35, w.mana); w.mana -= vole; blesse(C, u, w, A * (1.2 + vole / 35), { genre: 'arcane', sort: true, nom: u.sortNom }); break; }
    case 'sans_visage': { const w = mini(visibles(C, u), q => q.pvMax + (q.invoque ? 9999 : 0)) || v; dit(w); statut(C, u, u, 'invisible', 1.5); saute(C, u, w, u.sortNom); u.lourd = 1; break; }
    case 'heraut': dit(u, 3); for (const w of allies(C, u)) bouclier(C, u, w, 110 * u.fd); appelle(C, u, 'cendreux', 1, 0.6); break;
  }
  if (!echo && vif(u) && ef(u, 'double_sort') && alea(C) < 0.25) lance(C, u, k * 0.7, true);
  return true;
}

/* ---------- Boss et comportements propres ---------- */
function toutes(C, u, n) { const s = (u.tim.b || 0); if (C.t >= s) { u.tim.b = C.t + Math.round(n * SEC); return s > 0; } return false; }
function phase(C, u, n, nom) { if (!u.fait['p' + n]) { u.fait['p' + n] = 1; u.phase = n; ev(C, 'phase', u, u, { val: n, nom }); return true; } return false; }
function hasard(C, l) { return l[Math.floor(alea(C) * l.length)]; }
function manie(C, u) {
  const p = ratio(u), P = u.f.atk, cib = () => { const l = visibles(C, u).filter(v => !v.invoque); return l.length ? hasard(C, l) : null; };
  if (u.type === 'jumeaux' && p < 0.5 && !u.jumeau && !u.fait.div) { u.fait.div = 1; ev(C, 'phase', u, u, { nom: 'Le second se détache' }); const l = libre(C, u, 3); if (l) { const v = monstre(C, 'jumeaux', l, 0.55); v.jumeau = 1; v.nom = 'Le Second'; ev(C, 'invoque', u, v, { genre: 'ombre' }); } }
  if (u.type === 'portier') {
    if (u.porte) { // bouclier à briser
      if (u.bouclier <= 0) { u.porte = 0; statut(C, null, u, 'etourdi', 5); ev(C, 'phase', u, u, { nom: 'La porte cède' }); }
      else if (C.t >= u.porte) { u.porte = 0; u.bouclier = 0; ev(C, 'sort', u, u, { nom: 'Écrasement', genre: 'acier', rayon: 5 }); for (const v of ennemis(C, u)) { blesse(C, u, v, P * 1.6, { genre: 'acier', sort: true, nom: 'Écrasement' }); statut(C, u, v, 'etourdi', 1); } }
    } else if (toutes(C, u, p < 0.4 ? 8 : 11)) {
      u.n = (u.n || 0) + 1;
      if (u.n % 2) { u.porte = C.t + 6 * SEC; ev(C, 'sort', u, u, { nom: 'Porte close', genre: 'acier' }); bouclier(C, u, u, u.pvMax * 0.1, 'acier'); }
      else { const v = cib(); if (v) marque(C, u, disque(v.c, v.r, 1), 1.6, P * 1.7, { nom: 'Linteau', genre: 'acier', c: v.c, r: v.r, rayon: 1 }); }
    }
    if (p < 0.5 && phase(C, u, 2, 'Il appelle les porteurs')) appelle(C, u, 'porteur', 2, 0.5);
  }
  if (u.type === 'cloche') {
    if (toutes(C, u, p < 0.35 ? 6 : 8)) {
      u.n = (u.n || 0) + 1;
      if (u.n % 3 === 0) { ev(C, 'sort', u, u, { nom: 'Grand glas', genre: 'arcane', rayon: 7 }); for (const v of ennemis(C, u)) { blesse(C, u, v, P * 0.9, { genre: 'arcane', sort: true, nom: 'Grand glas' }); v.mana = Math.max(0, v.mana - 15); } }
      else { const l = []; for (let i = 0; i < (p < 0.5 ? 3 : 2); i++) { const v = cib(); if (v) for (const q of disque(v.c, v.r, i ? 0 : 1)) if (!l.some(z => z.c === q.c && z.r === q.r)) l.push(q); } if (l.length) marque(C, u, l, 1.6, P * 1.4, { nom: 'Onde', genre: 'glace', gel: 2.5, rayon: 1 }); }
    }
    if (p < 0.66 && phase(C, u, 2, 'L’eau monte')) appelle(C, u, 'noye', 2, 0.5);
    if (p < 0.33 && phase(C, u, 3, 'Elle se fend')) { appelle(C, u, 'noye', 2, 0.5); u.bonusVit += 30; }
  }
  if (u.type === 'architecte') {
    if (toutes(C, u, p < 0.35 ? 5 : 7)) {
      u.n = (u.n || 0) + 1; const v = cib();
      if (v) { const l = []; if (u.n % 2) for (let c = 0; c < COLS; c++) l.push({ c, r: v.r }); else for (let r = 0; r < RANGS; r++) l.push({ c: v.c, r });
        ev(C, 'sort', u, v, { nom: 'Plan', genre: 'arcane' }); marque(C, u, l, 1.7, P * 1.8, { nom: 'Rature', genre: 'arcane', c: v.c, r: v.r, ligne: u.n % 2 ? 'rang' : 'colonne' }); }
    }
    if (p < 0.66 && phase(C, u, 2, 'Il bâtit')) { appelle(C, u, 'statue', 1, 0.55); bouclier(C, u, u, u.pvMax * 0.1, 'arcane'); }
    if (p < 0.33 && phase(C, u, 3, 'Il efface tout')) { appelle(C, u, 'copiste', 1, 0.6); u.bonusVit += 35; bouclier(C, u, u, u.pvMax * 0.08, 'arcane'); }
  }
}
function ouverture(C, u) { // premiers instants
  if (u.type === 'rampant' || u.type === 'ecorcheur' || u.type === 'voleur') { const v = mini(visibles(C, u).filter(q => !q.boss || u.camp === 0), q => -dist(u, q) * 10 + (u.camp === 0 ? q.pvMax / 1000 : 0)); if (v) saute(C, u, v, 'Bond'); }
  if (sp(u, 'ch_charge')) { const v = mini(visibles(C, u), q => dist(u, q)); if (v && saute(C, u, v, 'Charge')) statut(C, u, v, 'etourdi', 1.5); }
}

/* ---------- Déplacement ---------- */
// Parcours en largeur : premier pas vers la case libre la plus proche d'où un ennemi est à portée.
function chemin(C, u, but) {
  const occ = new Array(COLS * RANGS).fill(0); for (const v of C.unites) if (vif(v) && v !== u) occ[v.r * COLS + v.c] = 1;
  const vu = new Array(COLS * RANGS).fill(-1), file = [u.r * COLS + u.c]; vu[file[0]] = file[0];
  for (let i = 0; i < file.length; i++) {
    const k = file[i], q = { c: k % COLS, r: Math.floor(k / COLS) }, v = but(q);
    if (v) { let z = k; if (z === file[0]) return { pas: null, v }; while (vu[z] !== file[0]) z = vu[z]; return { pas: { c: z % COLS, r: Math.floor(z / COLS) }, v }; }
    const vs = voisins(q.c, q.r); if (u.camp === 1) vs.reverse();
    for (const w of vs) { const n = w.r * COLS + w.c; if (vu[n] < 0 && !occ[n]) { vu[n] = k; file.push(n); } }
  }
  return null;
}
function marche(C, u, q, t) { u.x0 = u.x; u.y0 = u.y; u.c = q.c; u.r = q.r; u.pasMax = u.pas = t; u.saut = 0; u.etat = 'marche'; }
function fuitMarque(C, u) {
  for (const f of C.frappes) {
    if (f.camp === u.camp || f.suit || f.vus[u.id] || !f.cases.some(q => q.c === u.c && q.r === u.r)) continue;
    if (f.fin - C.t > 22) continue; f.vus[u.id] = 1;
    if (alea(C) > agile(C, u)) continue;
    const q = mini(voisins(u.c, u.r).filter(w => !occupe(C, w.c, w.r) && !C.frappes.some(g => g.camp !== u.camp && g.cases.some(z => z.c === w.c && z.r === w.r))), w => Math.abs(w.r - u.r));
    if (q) { marche(C, u, q, 6); return true; }
  }
  return false;
}

function attaque(C, u, v) {
  const tir = u.f.portee > 1, G = { mage: 'arcane', necromancien: 'ombre', soigneur: 'vie', pretre: 'foi', veilleuse: 'feu', sonneur: 'arcane', tisseur: 'ombre', oeil: 'arcane', copiste: 'arcane', heraut: 'foi', architecte: 'arcane', noye: 'glace', cloche: 'glace' };
  let val = u.f.atk; if (u.lourd) { val *= 2.2; u.lourd = 0; } if (u.embuscade) { val *= 3; u.embuscade = 0; } if (u.statuts.invisible) u.statuts.invisible = 0;
  const g = G[u.type] || 'acier'; if (g !== 'acier' && u.camp === 0) val *= 1 + u.f.mag / 250;
  u.etat = 'attaque'; u.pause = 4; u.nCoups++; gagneMana(u, 10);
  const o = { genre: g, k: tir ? 'tir' : 'coup' }, d = blesse(C, u, v, val, o); if (!d) return;
  const A = u.f.atk;
  if (u.type === 'noye' || ef(u, 'gel')) statut(C, u, v, 'gel', 2);
  if (u.type === 'ecorcheur') statut(C, u, v, 'saignement', 3, A * 0.25);
  if (ef(u, 'brulure')) statut(C, u, v, 'brulure', 3, A * 0.2);
  if (ef(u, 'saignement')) statut(C, u, v, 'saignement', 3, A * 0.2);
  if (sp(u, 'vo_poison')) statut(C, u, v, 'poison', 4, A * 0.09);
  if (sp(u, 'pr_marque')) statut(C, u, v, 'marque', 4);
  if (sp(u, 'ne_drain')) soigne(C, u, mini(allies(C, u).filter(w => !w.invoque), ratio), d * 0.5, 'ombre');
  const rebond = Math.max(sp(u, 'ma_chaine') ? 0.6 : 0, ef(u, 'ricochet') ? 0.5 : 0);
  if (rebond) { const w = mini(visibles(C, u).filter(q => q !== v && dist(q, v) <= 3), q => dist(q, v)); if (w) blesse(C, v.pv >= 0 ? u : u, w, val * rebond, { genre: g, k: 'tir', sec: true, nom: 'ricochet' }); }
  if (sp(v, 'ch_riposte') && vif(v)) { v.recus = (v.recus || 0) + 1; if (v.recus % 4 === 0 && dist(u, v) <= 2) blesse(C, v, u, v.f.atk * 1.5, { genre: 'acier', sec: true, nom: 'Riposte' }); }
  if (sp(v, 'ma_eclipse') && vif(v) && dist(u, v) <= 1 && C.t >= (v.tim.eclipse || 0)) {
    v.tim.eclipse = C.t + 8 * SEC; const l = []; for (let r = 0; r < RANGS; r++) for (let c = 0; c < COLS; c++) if (!occupe(C, c, r)) l.push({ c, r });
    const e = ennemis(C, v), q = mini(l, z => { let m = 99; for (const w of e) m = Math.min(m, dist(z, w)); return -m * 10 + dist(z, v); });
    if (q) { v.x0 = v.x; v.y0 = v.y; v.c = q.c; v.r = q.r; v.pas = v.pasMax = 3; v.saut = 1; ev(C, 'statut', v, v, { nom: 'saut', c: q.c, r: q.r, genre: 'arcane', titre: 'Éclipse' }); statut(C, v, u, 'gel', 2.5); }
  }
}

function agit(C, u) {
  if (u.manaMax) gagneMana(u, u.f.regenMana / SEC);
  if (u.recul > 0) u.recul -= a(C, u, 'gel') ? 0.6 : 1;
  if (u.pas > 0) { // glissement
    u.pas--; const k = 1 - u.pas / u.pasMax, X = mondeX(u.c, u.r), Y = mondeY(u.r); u.x = u.x0 + (X - u.x0) * k; u.y = u.y0 + (Y - u.y0) * k; if (u.pas > 0) return;
  }
  if (a(C, u, 'etourdi') || a(C, u, 'endormi')) {
    u.etat = 'attente'; const o = u.releve; if (o && o.genou) { o.genou = false; o.reste = GENOU; ev(C, 'releve', u, parId(C, o.id), { etape: 'rompu', genre: 'ombre' }); } return;
  }
  if (u.pause > 0) { u.pause--; return; }
  if (!u.fait.ouvert) { if (C.t < 8) return; u.fait.ouvert = 1; ouverture(C, u); if (u.pas) return; }
  if (u.genre !== 'normal') manie(C, u);
  if (u.releve && dist(u, parId(C, u.releve.id)) <= 1 && vaRelever(C, u)) return; // à genoux, on ne bouge plus
  if (u.camp === 0 && C.frappes.length && !a(C, u, 'racine') && !(a(C, u, 'provoque')) && fuitMarque(C, u)) return;
  if (u.releve && vaRelever(C, u)) return;
  const pretMana = u.manaMax && u.mana >= u.manaMax && !a(C, u, 'silence');
  if (u.pret || pretMana || u.rejoue) {
    const besoin = u.type === 'soigneur' ? allies(C, u).some(w => ratio(w) < 0.85) : u.type === 'veilleuse' ? allies(C, u).some(w => ratio(w) < 0.9) : u.type === 'barbare' ? sp(u, 'ba_bond') || ennemis(C, u).some(w => dist(u, w) <= (sp(u, 'ba_large') ? 2 : 1)) : u.type === 'chevalier' || u.type === 'colosse' ? ennemis(C, u).some(w => dist(u, w) <= (u.type === 'colosse' ? 1 : 2)) : u.type === 'pretre' && !u.fait.rappel && corpsRelevable(C) ? true : visibles(C, u).some(w => dist(u, w) <= Math.max(3, u.f.portee));
    if (besoin || u.pret) { if (!u.pret && !u.rejoue) u.mana = 0; u.pret = 0; u.rejoue = 0; if (lance(C, u, 1)) return; }
  }
  // cible : provocateur, sinon cible gardée si à portée, sinon la plus proche atteignable
  const port = u.f.portee; let v = a(C, u, 'provoque') ? parId(C, u.provoquePar) : null; if (v && (!vif(v) || a(C, v, 'invisible'))) v = null;
  if (!v && u.ordre) { v = parId(C, u.ordre); if (!v || !vif(v)) { u.ordre = null; v = null; } else if (a(C, v, 'invisible')) v = null; }
  const force = !!v; if (!v) { v = parId(C, u.cible); if (v && (!vif(v) || a(C, v, 'invisible') || v.camp === u.camp || dist(u, v) > port)) v = null; }
  if (!v || dist(u, v) > port) {
    const l = visibles(C, u); let ch = force ? chemin(C, u, q => dist(q, v) <= port ? v : null) : null;
    if (!ch) ch = chemin(C, u, q => { let m = null, b = 99; for (const w of l) { const d = dist(q, w); if (d <= port && d < b) { m = w; b = d; } } return m; });
    if (!ch) { // tout est bouché : s'approcher si possible
      const w = mini(l, q => dist(u, q)); u.etat = 'attente'; u.cible = w ? w.id : null;
      if (w && !a(C, u, 'racine') && C.t % 10 === 0) { const q = mini(voisins(u.c, u.r).filter(z => !occupe(C, z.c, z.r)), z => dist(z, w)); if (q && dist(q, w) < dist(u, w)) marche(C, u, q, 9); } return;
    }
    u.cible = ch.v.id; if (ch.pas) { if (a(C, u, 'racine')) { u.etat = 'attente'; return; } marche(C, u, ch.pas, a(C, u, 'gel') ? 12 : 8); return; } v = ch.v;
  }
  u.cible = v.id;
  if (u.recul <= 0) {
    let vit = u.f.vit * (1 + u.bonusVit / 100) * (a(C, u, 'hate') ? 1.3 : 1); if (u.type === 'barbare') vit *= 1 + 0.6 * (1 - ratio(u));
    u.recul = SEC / Math.min(3, vit); attaque(C, u, v);
  } else if (u.etat !== 'attaque' || u.recul < SEC * 0.5) u.etat = 'attente';
}

export function avance(C) {
  if (C.fini) { C.evts = []; return C; }
  if (C.neuf) C.neuf = 0; else C.evts = [];
  C.t++;
  for (let i = 0; i < C.frappes.length; i++) { // cases marquées qui tombent
    const f = C.frappes[i];
    if (f.suit) { const w = parId(C, f.suit); if (w && vif(w) && C.t < f.fin - 8 && (w.c !== f.cases[0].c || w.r !== f.cases[0].r)) { const z = C.zones.find(q => q.genre === 'marque' && q.fin === f.fin && q.c === f.cases[0].c && q.r === f.cases[0].r); f.cases = [{ c: w.c, r: w.r }]; if (z) { z.c = w.c; z.r = w.r; } } }
    if (C.t < f.fin) continue; C.frappes.splice(i--, 1);
    const s = parId(C, f.de), m = f.cases[0]; ev(C, 'zone', s, null, { c: f.c != null ? f.c : m.c, r: f.r != null ? f.r : m.r, rayon: f.rayon || 0, nom: f.nom, genre: f.genre, impact: true, ligne: f.ligne });
    for (const u of C.unites) if (vif(u) && u.camp !== f.camp && f.cases.some(q => q.c === u.c && q.r === u.r)) { blesse(C, s, u, f.val, { genre: f.genre, sort: true, nom: f.nom }); if (f.gel) statut(C, s, u, 'gel', f.gel); }
    if (f.braise && s) sol(C, s, f.cases, 4, 'feu', f.braise);
  }
  if (C.zones.length) C.zones = C.zones.filter(z => z.fin > C.t);
  if (C.t % 10 === 0) { // effets dans la durée, toutes les demi-secondes
    for (const u of C.unites.slice()) {
      for (const k of ['brulure', 'saignement', 'poison']) if (vif(u) && a(C, u, k)) blesse(C, parId(C, u.dotDe[k]), u, u.dot[k] / 2, { genre: k === 'brulure' ? 'feu' : k === 'poison' ? 'ombre' : 'acier', brut: true, sec: true, sort: true, nom: k });
      if (vif(u) && a(C, u, 'regen')) soigne(C, parId(C, u.dotDe.regen), u, u.dot.regen / 2);
      if (!vif(u)) continue;
      const vus = {}; for (const z of C.zones) { if (!z.val || z.c !== u.c || z.r !== u.r || vus[z.genre + z.de]) continue; vus[z.genre + z.de] = 1; if (z.camp !== u.camp) blesse(C, parId(C, z.de), u, z.val, { genre: z.genre === 'sacre' ? 'foi' : 'feu', sort: true, sec: true, nom: z.genre }); else if (z.genre === 'sacre') soigne(C, parId(C, z.de), u, z.val, 'foi'); }
    }
    if (C.t > 90 * SEC) for (const u of C.unites) if (vif(u)) blesse(C, null, u, u.pvMax * 0.012, { brut: true, sort: true, sec: true, genre: 'ombre', nom: 'fatigue' });
  }
  const l = C.unites.slice(); if (C.t & 1) l.reverse(); // aucun camp n'agit toujours en premier
  for (const u of l) if (vif(u)) agit(C, u);
  const h = C.unites.some(u => u.camp === 0 && !u.invoque && vif(u)), e = C.unites.some(u => u.camp === 1 && vif(u));
  if (!h) C.fini = 'defaite'; else if (!e) C.fini = 'victoire';
  else if (C.t >= 120 * SEC) { const s = k => { let p = 0, m = 0; for (const u of C.unites) if (u.camp === k && !u.invoque) { p += u.pv; m += u.pvMax; } return p / m; }; C.fini = s(0) >= s(1) ? 'victoire' : 'defaite'; }
  return C;
}

// Coup du destin : les événements sortent au tick suivant (avance), avec les siens.
export function destin(C, pid, d20) {
  const u = C.unites.find(v => v.camp === 0 && v.pid === pid && !v.invoque);
  if (C.fini || !u || !vif(u) || u.destin) return false;
  debutCommande(C); u.destin = true;
  ev(C, 'destin', u, u, { val: d20, crit: d20 === 20, genre: 'foi', nom: d20 === 1 ? 'Échec' : u.sortNom });
  if (d20 <= 1) { u.statuts.inebranlable = 0; statut(C, u, u, 'etourdi', 1.5); return true; }
  u.statuts.etourdi = 0; lance(C, u, d20 >= 20 ? 3 : 0.7 + d20 * 0.07); return true;
}
