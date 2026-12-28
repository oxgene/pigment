import { THREE, REG, CT, M4, V3, TAU, clamp, lerp, sst, merge, petale, seeded } from './core.js?v=f2f5a963'; import { PIECES, matRuine, trie } from './ruines1.js?v=f2f5a963';
const NO = 0x15111d, GR = 0x3a3348, IV = 0xf7f1e4, RO = 0xf0305a, MG = 0xff2f86, TQ = 0x19dcc9, OR = 0xffb52e, VI = 0x9a4dff, BO = 0x2a2030;
export const INCONNUE = 0xb4ff2e; // la couleur qui n'existe nulle part ailleurs : elle mène quelque part

export const GENRES = {
  ruine: [13, 24, 20, RO, 'Ruine', 1], camp: [18, 30, 25, MG, 'Camp', 2], grotte: [0, 0, 36, OR, 'Grotte', 2], coffre: [5, 11, 8, OR, 'Coffre', 1], stele: [6, 13, 10, VI, 'Stèle', 0],
  tour: [9, 19, 14, OR, 'Tour', 0], trace: [0, 0, 4, INCONNUE, 'Trace', 0], gardien: [19, 32, 26, RO, 'Gardien', 3], autel: [11, 20, 15, TQ, 'Autel', 3], raccourci: [7, 15, 10, TQ, 'Vanne', 0], fresque: [12, 22, 18, OR, 'Fresque', 1], coeur: [8, 14, 11, 0xff2a44, 'Le Cœur noyé', 2]
};

const HOULE = [
  { id: 'trace1', type: 'trace', x: 62, z: 352, vers: 'heron' },
  { id: 'heron', type: 'gardien', x: 112, z: 268, cap: 2.6, qui: 'heron', nom: 'Le Héron de Paille', texte: 'Des draps mouillés, pliés. Ceux de sa maison. Il n’a étendu que ceux des autres.', butin: 2 },
  { id: 'stele1', type: 'stele', x: -72, z: 340, cap: .4, texte: 'Quelqu’un a compté ici les jours sans vent. Il y en a onze, puis plus rien.' },
  { id: 'porte', type: 'ruine', v: 0, x: -165, z: 325, cap: 2.1, nom: 'La Porte sans mur', texte: 'Gravé à la main : « Qui trouve quelqu’un le porte. »', garde: ['ecorce', 'goutte', 'goutte'] },
  { id: 'caché1', type: 'coffre', x: 22, z: 312, cap: 2.4, nom: 'Sous la vague' },
  { id: 'veille1', type: 'tour', v: 0, x: -92, z: 175, nom: 'La Tour des Guetteurs', vue: 260, butin: 1 },
  { id: 'camp1', type: 'camp', x: 212, z: 296, cap: 3.6, nom: 'Camp des Racines', texte: '« Un homme, deux bras. Un mois de pain. »', apres: 'Il va neiger. Tu as tout vu ?', garde: ['guetteur', 'ecorce', 'goutte', 'goutte'] },
  { id: 'ermite', type: 'grotte', x: 196, z: 168, cap: 2.7, grand: 1, qui: 'ermite', nom: 'La Maison de l’Ermite', texte: 'Une baguette de buis, mordue. Les mêmes dents, chaque soir, depuis très longtemps.', butin: 3 },
  { id: 'masque', type: 'ruine', v: 1, x: 335, z: 172, cap: 4.4, nom: 'Le Visage couché', texte: 'Une tasse. On sonnait, on attendait, on en prenait une. Celle-ci a été agrandie.', garde: ['belier', 'masque', 'masque'] },
  { id: 'vanne1', type: 'raccourci', x: 350, z: 62, cap: 4.2, nom: 'La Vanne de l’est', texte: 'Une jauge, graduée jusqu’à douze. Un trait a été ajouté au couteau, sous le zéro.', route: [[338, 0, 70, 9], [250, 0, 150, 62], [120, 0, 215, 70], [10, 0, 235, 46], [-30, 0, 238, 14]] },
  { id: 'caché2', type: 'coffre', x: 402, z: -28, cap: 5, nom: 'Le Bout de la terre', texte: 'Reçu d’assurance. Fret tombé en route : remboursé. Fret arrivé froid : non couvert.', butin: 2 },
  { id: 'fresque', type: 'fresque', x: 138, z: 48, cap: 3.8, nom: 'Ceux qui la regardaient', secret: 'danseuse' },
  { id: 'camp2', type: 'camp', x: 322, z: -186, cap: 4.2, nom: 'Camp du Vent coupé', texte: 'Coulé dans le bronze : « Qui trouve quelqu’un le garde. »', garde: ['pantin', 'pantin', 'goutte', 'goutte'], butin: 2 },
  { id: 'trace2', type: 'trace', x: 128, z: -160, vers: 'crevasse' },
  { id: 'crevasse', type: 'grotte', x: 182, z: -262, cap: 5.9, nom: 'La Crevasse aux Dents', garde: ['nuee', 'ecorce'], piege: 1, butin: 2 },
  { id: 'veille2', type: 'tour', v: 1, x: 22, z: -292, nom: 'L’Arbre veilleur', vue: 280 },
  { id: 'stele3', type: 'stele', x: -62, z: -318, cap: .2 },
  { id: 'roue', type: 'ruine', v: 3, x: -182, z: -262, cap: 1, nom: 'La Roue arrêtée', garde: ['veilleuse', 'ecorce', 'goutte', 'goutte'] },
  { id: 'passage', type: 'grotte', x: -345, z: -222, cap: 1.5, mur: 1, nom: 'Derrière la paroi', garde: ['nuee', 'nuee', 'belier'], piege: 1, butin: 3 },
  { id: 'faucheur', type: 'gardien', x: -208, z: 22, cap: 1.2, qui: 'faucheur', nom: 'Le Faucheur aux Masques', texte: 'Des visages de plâtre, une date derrière chacun. Le dernier n’a pas de date.', butin: 3 },
  { id: 'stele4', type: 'stele', x: -148, z: -112, cap: 1.6, texte: 'Le Blanc ne fait pas mal. C’est écrit trois fois, de trois mains différentes.' },
  { id: 'arcades', type: 'ruine', v: 2, x: -362, z: 118, cap: 1.4, nom: 'Les Arcades noyées', texte: '« Un pas, un temps. »', garde: ['guetteur', 'nuee', 'masque'] },
  { id: 'camp3', type: 'camp', x: -262, z: 182, cap: 2, nom: 'Camp de la Veilleuse', garde: ['veilleuse', 'ecorce', 'ecorce', 'masque'], butin: 2 },
  { id: 'autel', type: 'autel', x: -372, z: 5, cap: 1.5, nom: 'Les deux Mains' },
  { id: 'trace3', type: 'trace', x: -300, z: -80, vers: 'passage' }
];
const CANYON = [
  { id: 'a_stele1', type: 'stele', s: 118, e: 15.5, texte: 'Les mineurs posaient la main ici avant de descendre. La pierre est encore creuse.' },
  { id: 'a_corniche', type: 'coffre', s: 245, e: -34, h: 27, nom: 'La Corniche', butin: 1 },
  { id: 'a_trace', type: 'trace', s: 330, e: 13, vers: 'a_fente' },
  { id: 'a_mue', type: 'coffre', x: -212, z: 296, cap: 2.4, petit: 1, nom: 'La Mue', butin: 2 },
  { id: 'a_stele3', type: 'stele', x: -280, z: 64, cap: 0, petit: 1, texte: 'Ici l’eau passait avant. On a dit aux enfants qu’elle dormait.' },
  { id: 'a_creux', type: 'ruine', v: 1, x: -246, z: 238, cap: 2.8, petit: 1, nom: 'Le Visage vidé', garde: ['sangsue', 'guetteur'], butin: 1 },
  { id: 'a_vigie', type: 'tour', v: 1, x: 384, z: -20, cap: 4.7, petit: 1, nom: 'La Vigie', vue: 420, butin: 1 },
  { id: 'a_miel', type: 'coffre', x: 374, z: 142, cap: 4.4, petit: 1, nom: 'Le Nid de miel', butin: 2 },
  { id: 'a_arches', type: 'ruine', v: 3, x: 300, z: -166, cap: .6, petit: 1, nom: 'La Roue du vent', garde: ['dent', 'battant'], butin: 2 },
  { id: 'a_fente', type: 'grotte', s: 470, e: 44, h: 4, nom: 'La Fente', garde: ['sangsue', 'sangsue', 'dent'], piege: 1, butin: 2 },
  { id: 'a_guet', type: 'ruine', v: 0, s: 610, e: -38, h: 22, nom: 'La Porte du haut', garde: ['guetteur', 'battant', 'sangsue'], petit: 1 },
  { id: 'a_coeur', type: 'coeur', s: 838, e: 31, h: 2.4, nom: 'Le Cœur noyé', garde: ['battant', 'sangsue', 'sangsue', 'dent'], arret: 915, texte: 'Le fleuve repart. Il n’y a que lui, ici, qui n’ait rien oublié.' },
  { id: 'a_passeur', type: 'gardien', s: 800, e: -34, h: 3, qui: 'passeur', nom: 'Le Passeur', butin: 3, petit: 1 },
  { id: 'a_vanne', type: 'raccourci', s: 985, e: 34, h: 26, nom: 'La Vanne haute', routeS: [[978, 26, 30], [860, 0, 44], [700, 0, 46], [560, 0, 46], [470, 6, 30], [455, 12, 12]] },
  { id: 'a_mur', type: 'grotte', s: 1010, e: -46, h: 4, mur: 1, nom: 'La Chambre sourde', garde: ['dent', 'battant'], butin: 3, texte: 'Deux paires de chaussures alignées. La petite est neuve.' },
  { id: 'a_stele2', type: 'stele', s: 1150, e: -16, texte: 'Ici, elle a demandé combien de temps cela prendrait. On lui a dit : une nuit.' },
  { id: 'a_oeil', type: 'coffre', s: 1290, e: 34, h: 31, nom: 'L’Œil de la paroi', butin: 2 },
  { id: 'a_autel', type: 'autel', s: 1390, e: -32, h: 14, nom: 'Les Mains rouges', petit: 1 }
];

export let LISTE = []; let ART0 = null;
function resout(ART) {
  ART0 = ART; const L = CT ? CT.lieux || [] : REG === 2 ? CANYON : HOULE;
  LISTE = L.map((d, i) => { d = { ...d }; const G = GENRES[d.type]; if (d.s !== undefined && ART) { const p = ART.a(d.s); d.x = p.x - p.tz * d.e; d.z = p.z + p.tx * d.e; d.y = ART.y(d.s) + (d.h || 1.4); if (d.cap === undefined) d.cap = Math.atan2(p.tz * Math.sign(d.e), -p.tx * Math.sign(d.e)); d.paroi = 1; } if (d.cap === undefined) d.cap = 0; d.i = i; d.nom = d.nom || G[4]; if (d.butin === undefined) d.butin = G[5]; d.r = G[2] * (d.petit ? .7 : 1); return d; });
}
export const pris = (x, z, m = 0) => LISTE.some(d => d.type !== 'trace' && Math.hypot(x - d.x, z - d.z) < d.r + m);
export const mesures = d => ({ R: d.grand ? 16 : 11, l: 4.4, F: d.grand ? 34 : 29, H: 10 });
export function terrasse(H, N, HALF, ART) {
  resout(ART); const X = i => i * 2 - HALF;
  for (const d of LISTE) {
    const G = GENRES[d.type], i0 = Math.round((d.x + HALF) / 2), j0 = Math.round((d.z + HALF) / 2); if (d.y === undefined) { let s = 0; for (const [a, b] of [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]]) s += H[(j0 + b) * N + i0 + a]; d.y = Math.max(4.5, s / 5); } if (d.type === 'trace') continue;
    const gr = d.type === 'grotte', M = mesures(d), k = d.petit ? .62 : 1, r0 = gr ? M.R + 9 : G[0] * k, r1 = gr ? M.F + 7 : d.paroi ? r0 + 5 : G[1] * k, C = Math.cos(d.cap), S = Math.sin(d.cap), n = Math.ceil((r1 + (d.paroi ? 24 : 6)) / 2);
    for (let j = Math.max(0, j0 - n); j <= Math.min(N - 1, j0 + n); j++) for (let i = Math.max(0, i0 - n); i <= Math.min(N - 1, i0 + n); i++) {
      const x = X(i) - d.x, z = X(j) - d.z, D = Math.hypot(x, z), q = j * N + i; if (ART && ART.W[q] > .01) continue; if (d.paroi) { const u = x * C - z * S, v = x * S + z * C; if (v > 0 && v < r1 + 22 && Math.abs(u) < (gr ? M.l + 2 : r0 * .85) && H[q] > d.y) H[q] = gr && v < M.F ? H[q] : d.y; } if (!gr) { H[q] = lerp(H[q], d.y, 1 - sst(r0, r1, D)); continue; }
      const u = x * C - z * S, v = x * S + z * C, dv = Math.max(0, v - M.R); if (!d.paroi) { H[q] = lerp(H[q], d.y, 1 - sst(M.F - 2, M.F + 9, D)); H[q] = Math.max(H[q], d.y + M.H * (1 - sst(r0 - 3, M.F + 1, D))); }
      if (D < M.R || Math.abs(u) < M.l && v > 0 && v < M.F + 6 + (d.paroi ? 6 : 0)) H[q] = d.y; else if (d.paroi && D < M.F && H[q] < d.y + M.H && v < M.F - 4) H[q] = d.y + M.H;
    }
  }
}

export const bx = (x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) => ({ g: new THREE.BoxGeometry(w, h, d), m: M4(x, y, z, rx, ry, rz), c });
export const pt = (L, W, g, x, y, z, rx, ry, rz, c, s = 6) => ({ g: petale(L, W, g, s), m: M4(x, y, z, rx, ry, rz), c });
export function planche(pts, ep, s, ox, oy) { const sh = new THREE.Shape(pts.map(p => new THREE.Vector2((p[0] - ox) * s, (oy - p[1]) * s))), g = new THREE.ExtrudeGeometry(sh, { depth: ep, bevelEnabled: true, bevelSize: ep * .12, bevelThickness: ep * .12, bevelSegments: 1, curveSegments: 5 }); return g.translate(0, 0, -ep / 2); }
const MASQUE = [[0, 30], [55, 0], [110, 30], [98, 95], [55, 150], [12, 95]];
export const visage = (k, x, y, z, rx = 0, ry = 0, rz = 0, c = IV, cil = RO) => { const m = M4(x, y, z, rx, ry, rz, k); return [{ g: planche(MASQUE, .26, .0125, 55, 75), c }, ...[-1, 1].map(s => pt(.52, .17, 0, s * .14, .1, .18, 0, 0, -s, NO)), pt(.6, .13, 0, 0, -.78, .18, 0, 0, 0, cil)].map(q => ({ ...q, m: q.m ? m.clone().multiply(q.m) : m })); };
const totem = (x, z, h, c, r, e = 1.1) => { const n = Math.ceil(h / 2.6), L = []; for (let i = 0; i < n; i++) L.push(bx(x + (r() - .5) * .25, h * (i + .5) / n, z, e * (1.15 - .25 * i / n), h / n * .96, e, i % 3 === 2 ? GR : c, 0, (r() - .5) * .3, 0)); return L; };
function maison(L, x, z, o) {
  const S = Math.sin(o), C = Math.cos(o), P = (u, y, v, w, h, d, c, rx = 0, rz = 0) => L.push({ g: new THREE.BoxGeometry(w, h, d), m: M4(0, 0, 0, 0, o, 0).setPosition(x + u * C + v * S, y, z - u * S + v * C).multiply(M4(0, 0, 0, rx, 0, rz)), c });
  for (let i = 0; i < 8; i++) P(0, .16 + i * .27, 0, 3.99 - (i % 2) * .04, .27, 2.99 - (i % 2) * .04, i % 2 ? 0xfaf6ec : 0xece4d4); for (const s of [-1, 1]) for (const v of [-1, 1]) P(s * 1.97, 1.1, v * 1.47, .16, 2.24, .16, 0xe2d8c4); for (let i = 0; i < 5; i++) P(0, 2.33 + i * .19, 0, 3.6 - i * .76, .2, 2.7, i % 2 ? 0xfaf6ec : 0xece4d4);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) P(s * (1.95 - i * .52), 2.3 + i * .275, 0, .66, .07, 3.7, i % 2 ? 0x4a4152 : NO, 0, -s * .486); P(-.9, 3.3, -.6, .5, 1.3, .5, GR); P(-1.3, 1.25, 1.5, .62, .8, .06, 0x3d5f8a); P(-1.3, 1.25, 1.53, .72, .06, .04, 0xe2d8c4); P(0, .06, 1.95, 1.4, .16, .8, GR);
}
const DECOR = {
  ruine(d, r) {
    const L = [], B = [], v = d.v | 0; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3, R = 9 + r() * 2.5; L.push(bx(Math.sin(a) * R, .1, Math.cos(a) * R, 3 + r() * 1.6, .5, 2 + r(), IV, 0, a + r(), 0)); }
    const col = (x, z, h) => { L.push({ g: new THREE.CylinderGeometry(.62, .8, h, 8), m: M4(x, h / 2, z, 0, 0, 0), c: IV }, bx(x, .4, z, 2, .8, 2, GR)); B.push([x, h / 2, z, .7, h / 2, .7]); };
    if (v === 0) { // la porte noire, haute et brisée
      L.push(...totem(-5.5, 0, 14, NO, r, 1.7), ...totem(5.5, 0, 16.5, NO, r, 1.7), bx(-1.6, 14.6, 0, 12.5, 1.5, 2.2, NO, 0, 0, .09), bx(6.4, 17.4, 0, 6, 1.2, 2.4, NO, 0, 0, -.2), bx(0, 11.4, 0, 10.4, .8, 1.2, GR, 0, 0, .05)); for (let i = 0; i < 6; i++) L.push(pt(5 - Math.abs(i - 2.5) * .9, .8, .1, -4.2 + i * 1.6, 11.2, .2, Math.PI, 0, (i - 2.5) * .05, i % 2 ? RO : MG, 6)); B.push([-5.5, 7, 0, .95, 7, .95], [5.5, 8, 0, .95, 8, .95], [-1.6, 14.6, 0, 6.2, .8, 1.1, 0, 0, .09]); if (!d.petit) { col(-9, -6, 4.5); col(8.5, -7, 3); col(-8, 7, 2.2); }
    } else if (v === 1) { // le visage couché
      L.push(...visage(8.5, 0, 4.4, -3, -.5, .18, .22)); for (let i = 0; i < 7; i++) L.push(pt(6.5 - Math.abs(i - 3) * .6, 1.1, .15, (i - 3) * 1.9, 8.6 - Math.abs(i - 3) * .7, -5.2, -.35, 0, (3 - i) * .23, i % 2 ? RO : NO, 6)); B.push([0, 4.2, -3.4, 4.6, 5, 1.4, .18, -.5, .22]); col(9, 4, 3); col(-9.5, 3, 5); col(-7, 9, 2);
    } else if (v === 2) { // trois arcades de plus en plus basses
      for (let i = 0; i < 3; i++) { const x = -9 + i * 8.6, h = 13 - i * 3; L.push({ g: new THREE.TorusGeometry(3.7, .85, 5, 14, Math.PI), m: M4(x, h - 3.7, -1, 0, 0, 0), c: IV }, bx(x - 3.7, (h - 3.7) / 2, -1, 1.7, h - 3.7, 1.8, IV), bx(x + 3.7, (h - 3.7) / 2, -1, 1.7, h - 3.7, 1.8, i === 2 ? GR : IV), pt(3.4, .7, .1, x, h - 1.2, -.6, Math.PI, 0, 0, i % 2 ? RO : TQ, 6)); B.push([x - 3.7, (h - 3.7) / 2, -1, .9, (h - 3.7) / 2, .95], [x + 3.7, (h - 3.7) / 2, -1, .9, (h - 3.7) / 2, .95], [x, h - .4, -1, 2.6, .7, .9]); } col(4, 8, 2.4);
    } else { // une roue de moulin plantée dans la terre
      L.push({ g: new THREE.TorusGeometry(8, .75, 5, 22), m: M4(0, 7, -2, 0, 0, .1), c: NO }, { g: new THREE.CylinderGeometry(1.3, 1.3, 2.4, 8), m: M4(0, 7, -2, Math.PI / 2, 0, 0), c: IV }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; L.push(bx(Math.sin(a) * 4.2, 7 + Math.cos(a) * 4.2, -2, .5, 7, .5, GR, 0, 0, -a), pt(3.4, .95, .15, Math.sin(a) * 8, 7 + Math.cos(a) * 8, -2, 0, 0, -a, i % 3 ? IV : RO, 6)); } B.push([0, .2, -2, 4.6, .9, .9], [0, 3.6, -2, .3, 3.4, .3], [0, 7, -2, 1.3, 1.3, 1.2], [0, 14.8, -2, 3.6, .8, .8], [7.6, 7, -2, .8, 3.6, .8], [-7.6, 7, -2, .8, 3.6, .8]); col(8, 5, 3.5); col(-9, 5, 2);
    } return { L, B, coffre: v === 1 ? [0, 3.2] : v === 3 ? [0, 3.6] : [0, -4.6] };
  },
  camp(d, r) {
    const L = [], B = [], n = 18; for (let i = 0; i < n; i++) { if (i === 0 || i === 1 || i === 10) continue; const a = (i - .5) / n * TAU, R = 16.5, h = 5 + r() * 2.4; for (let k = -1; k < 2; k++) { const b = a + k * .115, x = Math.sin(b) * R, z = Math.cos(b) * R, H = h - Math.abs(k) * .9; L.push({ g: new THREE.CylinderGeometry(.08, .55, H, 5), m: M4(x, H / 2 - .3, z, Math.cos(b) * .1, 0, -Math.sin(b) * .1), c: k ? BO : NO }); } B.push([Math.sin(a) * R, 2.2, Math.cos(a) * R, 2.9, 2.6, .5, a]); }
    L.push(bx(0, 8, -5, .55, 16, .55, NO), bx(0, 15.2, -5, 5.4, .4, .4, NO)); for (let i = 0; i < 5; i++) L.push(pt(8.5 - Math.abs(i - 2) * 1.5, .75, .05, (i - 2) * 1.05, 15, -5, Math.PI, 0, (i - 2) * .02, i % 2 ? IV : MG, 6)); B.push([0, 8, -5, .4, 8, .4]);
    for (const [x, z] of [[-10, 8], [11, -4]]) { L.push(bx(x, .9, z, .3, 1.8, .3, NO)); for (let i = 0; i < 5; i++) L.push(pt(1.7, .4, .2, x, 1.6, z, .3, i * TAU / 5, 0, i % 2 ? OR : 0xff6a1e, 5)); }
    for (const [x, z, h] of [[-8.5, -8, 2.2], [8.5, -9.5, 1.8]]) { const o = r(); if (d.id === 'camp3' && x < 0) { d.maison = [x, z, o]; /* ecrits.js y met le numéro, la table et le carnet */ /* une porte close, et deux pots de cendre que personne n’a rentrés (univers/objets-2.md, 7) */ const S = Math.sin(o), C = Math.cos(o), q = (u, v) => [x + u * C + v * S, z - u * S + v * C], [px, pz] = q(0, 1.53); L.push(bx(px, .85, pz, 1.15, 1.7, .12, 0x6a5240, 0, o, 0), bx(px, 1.76, pz, 1.4, .14, .2, NO, 0, o, 0)); for (const [u, v] of [[-.95, 2.05], [-.5, 2.3]]) { const [a, b] = q(u, v); L.push({ g: new THREE.CylinderGeometry(.27, .18, .42, 9), m: M4(a, .26, b), c: 0x8a5a42 }, { g: new THREE.CylinderGeometry(.22, .22, .04, 9), m: M4(a, .47, b), c: 0xb9b4b8 }); } } if (d.maison && x < 0) maison(L, x, z, o); else L.push(bx(x, h / 2, z, 4, h, 3, GR, 0, o, 0), bx(x, h + .2, z, 4.8, .4, 3.8, NO, 0, r() * .3, .05)); B.push([x, h / 2, z, 2.2, h / 2 + .3, 1.7]); } return { L, B, coffre: [0, -9.5] };
  },
  grotte(d, r) {
    const { R, l, F, H } = mesures(d), L = [], B = [], y = H, dal = (x, z, w, p) => { L.push(bx(x, y + .1 + r() * .5, z, w, 1.6, p, r() < .5 ? GR : NO, (r() - .5) * .04, (r() - .5) * .1, (r() - .5) * .05)); };
    B.push([0, y, 0, R + 3, 1, R + 3], [0, y, (R + F) / 2, l + 2.6, 1, (F - R) / 2]); const n = Math.ceil((R + 3) / 3.4); for (let i = 0; i < n; i++) dal(((i + .5) / n * 2 - 1) * (R + 2.4), 0, (R + 3) / n * 2.1, (R + 3) * 2); for (let v = R + 2; v < F; v += 3.4) dal(0, v, (l + 2.6) * 2, 3.7);
    const T = 0x8a90c4; L.push({ g: new THREE.SphereGeometry(1, 20, 7, 0, TAU, 0, Math.PI / 2), m: M4(0, y - .6, 0, 0, 0, 0, R + 7, 5.5, R + 7), c: T }, { g: new THREE.SphereGeometry(1, 14, 6, 0, TAU, 0, Math.PI / 2), m: M4(0, y - .8, (R + F) / 2 - 1, 0, 0, 0, l + 5.5, 3.6, (F - R) / 2 + 5), c: T });
    L.push(bx(-l - 1, 4.6, F, 2.2, 11, 2.6, NO, 0, .1, -.14), bx(l + 1, 4.6, F, 2.2, 11, 2.6, NO, 0, -.1, .14), bx(0, H + .3, F, l * 2 + 5, 1.8, 3, GR, .1, 0, .05)); B.push([-l - 1.3, 4.6, F, 1.1, 5.6, 1.4, .1, 0, -.14], [l + 1.3, 4.6, F, 1.1, 5.6, 1.4, -.1, 0, .14]);
    if (!d.mur) { for (let i = 0; i < 6; i++) L.push(pt(2.9 - Math.abs(i - 2.5) * .35, .5, .05, (i - 2.5) * 1.45, H - .3, F + 1.2, Math.PI - .1, 0, 0, i % 2 ? IV : OR, 5)); for (let i = 0; i < 5; i++) { const a = (i - 2) * .5, h = 11 - Math.abs(i - 2) * 2; L.push(pt(h, 1.5, .28, Math.sin(a) * 7, H + 1.6, Math.cos(a) * 4 - 8, -.25, a, -a * .5, i % 2 ? NO : IV, 7)); } }
    else { L.push(pt(2.6, .7, .1, -2, 1, F + 1.7, 0, 0, .5, IV, 5)); }
    for (const [x, z] of [[-R + 1.5, 0], [R - 1.5, 0], [-l + .4, R + 5], [l - .4, F - 6]]) { L.push(bx(x, 1.4, z, .35, 2.8, .35, NO)); for (let i = 0; i < 5; i++) L.push(pt(1.1, .32, .25, x, 2.6, z, .5, i * TAU / 5, 0, i % 2 ? OR : 0xff6a1e, 5)); }
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .5; L.push(...totem(Math.sin(a) * (R - .4), Math.cos(a) * (R - .4), H - 1, i % 2 ? NO : GR, r, 1.3)); } return { L, B, coffre: d.id === 'crevasse' ? [5.6, -4.6] : [0, -R + 3.4] }; /* à la crevasse, le fond est à Jeanne (ecrits.js) */
  },
  coffre(d, r) { const L = [], B = []; for (let i = 0; i < 4; i++) { const a = i * 1.5 + 2.2, h = 2 + r() * 2.6; L.push(bx(Math.sin(a) * 3.4, h / 2 - .4, Math.cos(a) * 3.4, 2 + r(), h, 1.8, i % 2 ? GR : NO, r() * .3, r() * 3, r() * .3)); if (h > 2.6) B.push([Math.sin(a) * 3.4, h / 2 - .4, Math.cos(a) * 3.4, 1.2, h / 2, 1]); } for (let i = 0; i < 5; i++) L.push(pt(1.5, .35, .3, 2.6, 0, 2.2, .7, i * TAU / 5, 0, INCONNUE, 5)); L.push(pt(6, .1, .3, 2.6, 0, 2.2, .1, 0, -.1, GR, 6)); return { L, B, coffre: [0, 0] }; },
  stele() { const L = [bx(0, 3.4, 0, 2.1, 7.4, .7, NO, -.05, 0, .06), bx(0, .3, 0, 3.6, .8, 2, GR), bx(0, 7.4, 0, 2.7, .5, 1, GR, 0, 0, .06)]; for (let i = 0; i < 5; i++) L.push(pt(1.5, .28, .02, (i % 2 ? -.35 : .35), 1.4 + i * 1.05, .42, 0, 0, i % 2 ? .5 : -.5, VI, 5)); for (let i = 0; i < 6; i++) L.push(pt(1.2, .3, .3, Math.sin(i * 1.05) * 2.6, 0, Math.cos(i * 1.05) * 2.2, .5, i * 1.05, 0, i % 2 ? VI : IV, 5)); return { L, B: [[0, 3.4, 0, 1.05, 3.8, .45]] }; },
  tour(d, r) {
    const L = [], B = []; if (d.v) { // un arbre mort géant dont la tête est encore d'or
      const cu = new THREE.CatmullRomCurve3([V3(0, -1, 0), V3(1.4, 9, .6), V3(-1, 19, -.6), V3(0, 30, 0)]); L.push({ g: new THREE.TubeGeometry(cu, 12, 2.1, 7), c: NO }); for (let i = 0; i < 6; i++) { const a = i * 1.05; L.push(pt(9, 1.4, .25, 0, -.4, 0, 1.25, a, 0, NO, 6)); }
      const br = [[4.5, 9, 1.4], [-5, 16, .6], [4.6, 23, -2]]; for (const [x, y, z] of br) { L.push(bx(x * .5, y - .5, z * .5, Math.abs(x) + 1, .7, .8, NO, 0, -Math.atan2(z, x), Math.sign(x) * .1), { g: new THREE.CylinderGeometry(2.3, 1.3, .8, 7), m: M4(x, y, z), c: GR }); B.push([x, y, z, 1.9, .45, 1.9]); }
      B.push([0, 14, 0, 1.6, 15, 1.6], [0, 30.4, 0, 3.6, .6, 3.6]); L.push({ g: new THREE.CylinderGeometry(4.4, 2, 1.4, 9), m: M4(0, 30.2, 0), c: GR }); for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) L.push(pt(k ? 9 : 12, k ? 2.2 : 2.8, .22, Math.sin(i / 9 * TAU) * 3, 30, Math.cos(i / 9 * TAU) * 3, k ? .75 : 1.35, i / 9 * TAU + k * .35, 0, (i + k) % 3 ? OR : IV, 8));
    } else { let a = 0; for (let i = 0; i < 9; i++) { const y = i * 3.6 + 1.6, w = 4.8 - i * .28; a += .32; L.push(bx(0, y, 0, w, 3.5, w, i % 3 === 1 ? GR : NO, 0, a, 0)); if (i % 2) { const q = a + i; L.push(...visage(1.7, Math.sin(q) * w * .62, y + .2, Math.cos(q) * w * .62, 0, q, 0)); } if (i % 2 === 0 && i) { const q = a * 2.6, x = Math.sin(q) * (w * .5 + 1.8), z = Math.cos(q) * (w * .5 + 1.8); L.push(bx(x, y + 1.2, z, 4.4, .5, 4.4, IV, 0, q, 0)); B.push([x, y + 1.2, z, 2.2, .35, 2.2, q]); } } B.push([0, 16, 0, 2, 16.4, 2, .8], [0, 33, 0, 3.6, .5, 3.6]); L.push(bx(0, 33, 0, 7.6, .9, 7.6, GR, 0, .4, 0)); for (let i = 0; i < 8; i++) L.push(pt(9, 1.9, .2, Math.sin(i / 8 * TAU) * 3.6, 32.6, Math.cos(i / 8 * TAU) * 3.6, .85, i / 8 * TAU, 0, i % 2 ? OR : IV, 8)); }
    return { L, B, haut: d.v ? 31 : 33.5 };
  },
  gardien(d, r) { const L = [], B = [], k = d.petit ? .62 : 1; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .35, R = 20 * k, s = (2.6 + r() * 1.5) * (d.petit ? .8 : 1), x = Math.sin(a) * R, z = Math.cos(a) * R; L.push(...visage(s, x, s * .42, z, -.18, a + Math.PI, (r() - .5) * .5, i % 3 ? IV : GR)); B.push([x, s * .4, z, s * .55, s * .8, .5, a]); } for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, R = 12 * k; L.push(bx(Math.sin(a) * R, .02, Math.cos(a) * R, 3.4 * k, .3, .5, i % 2 ? RO : GR, 0, a, 0)); } return { L, B, coffre: [0, 0] }; },
  autel(d) { const L = [], B = [], k = d.petit ? .7 : 1; for (const s of [-1, 1]) { const c = s > 0 ? TQ : MG, X = s * 5.5 * k; L.push({ g: new THREE.CylinderGeometry(2.1, 2.6, .7, 10), m: M4(X, .2, 0), c: GR }, { g: new THREE.TorusGeometry(1.7, .16, 4, 18), m: M4(X, .62, 0, Math.PI / 2, 0, 0), c }); for (let i = 0; i < 4; i++) L.push(pt(11 - i * 1.2, 1.1, .3 * 1, s * (8.2 - i * .3) * k, 0, -1.6 + i * 1.1, 0, -s * Math.PI / 2, 0, i % 2 ? c : IV, 8)); L.push(bx(s * 8.4 * k, .8, 0, 1.6, 2, 5, NO)); B.push([s * 8.4 * k, .9, 0, .9, 1, 2.6]); } L.push(bx(0, .5, -4, 2.4, 1, 1.6, NO)); return { L, B, coffre: [0, -4.2] }; },
  raccourci() { const L = [bx(0, 3, 0, 1, 6.4, 1, NO), bx(0, .3, 0, 3.4, .8, 3.4, GR)]; for (const s of [-1, 1]) L.push(bx(s * 3.6, 4.6, -1.4, .7, 9.6, .7, NO, .1, 0, -s * .12), pt(5, .9, .2, s * 3.2, 9, -2, .4, 0, -s * .7, TQ, 6)); return { L, B: [[0, 3, -.4, .6, 3.2, .6]] }; },
  fresque() { const L = [], B = []; for (let i = -3; i <= 3; i++) { const a = i * .2, x = Math.sin(a) * 16, z = 11 - Math.cos(a) * 16, h = 9.5 - Math.abs(i) * .7 - (i === 2 ? 2 : 0); L.push(bx(x, h / 2, z, 3.3, h, 1.1, i % 2 ? GR : NO, 0, -a, 0)); B.push([x, h / 2, z, 1.65, h / 2, .6, -a]); }
    const F = [[-1.6, 3.4, .25], [1.6, 3.4, -.25], [-3.6, 2.6, .5], [3.6, 2.6, -.5]]; for (const [x, y, a] of F) L.push(bx(x, y - .4, -4.1 + x * x * .036, .5, 4.6, .3, IV, 0, 0, a)); L.push(bx(0, 5.7, -4.1, 7.4, .9, .4, IV), ...visage(1.5, 0, 7.7, -4)); for (const [x, y] of [[-4.6, 1], [4.6, 1], [-2, .9], [2, .9], [0, 5.8], [0, 9.2]]) for (let k = 0; k < 6; k++) L.push(pt(.75, .2, 0, x, y, -3.65 + x * x * .036, 0, 0, k * TAU / 6, OR, 5)); return { L, B, coffre: [0, 3] }; },
  coeur() { const L = [{ g: new THREE.SphereGeometry(2.4, 12, 9), m: M4(0, 4.6, 0, 0, 0, .3, 1, 1.2, .9), c: 0xc01434 }, bx(0, .5, 0, 4.6, 1.2, 4, NO)], B = [[0, 4, 0, 1.9, 2.8, 1.8], [0, .5, 0, 2.3, .7, 2]]; for (const [x, z, a] of [[-1.2, 0, .5], [1.1, .3, -.6], [.2, -.9, -.1]]) L.push({ g: new THREE.CylinderGeometry(.5, .75, 4, 7), m: M4(x * 1.5, 8, z, 0, 0, a), c: NO }, { g: new THREE.TorusGeometry(.6, .16, 4, 10), m: M4(x * 1.5 - Math.sin(a) * 2, 9.9, z, Math.PI / 2, a, 0), c: 0xff2a44 }); for (let i = 0; i < 7; i++) L.push(pt(5, .7, .3, Math.sin(i * .9) * 2, .6, Math.cos(i * .9) * 1.8, .5, i * .9, 0, i % 2 ? RO : NO, 6)); return { L, B }; },
  trace() { return { L: [], B: [] }; }
};
export function decor(d) { const r = seeded(d.i * 71 + 13), D = DECOR[d.type](d, r), P = REG === 1 && PIECES[d.id] && PIECES[d.id](d); /* une ruine de l'acte I : autre forme, mêmes boîtes, même coffre (ruines1.js) */ if (P) { D.L = trie(P.L); D.gros = D.L.gros; D.mat = matRuine(); if (P.B) D.B.push(...P.B); } D.geo = D.L.length ? merge(D.L) : null; D.L = null; return D; }

let gC = null; export function geoCoffre() {
  if (gC) return gC; const bas = merge([bx(0, .5, 0, 1.7, 1, 1.15, NO), bx(0, .12, 0, 2, .25, 1.4, GR), ...[-1, 1].map(s => bx(s * .62, .5, 0, .14, 1.06, 1.22, OR)), ...visage(.62, 0, .55, .62)]), haut = merge([bx(0, .22, .55, 1.8, .45, 1.25, NO), ...[-1, 1].map(s => bx(s * .62, .24, .55, .16, .5, 1.32, OR)), ...[-1, 0, 1].map(i => pt(1.1, .3, .25, i * .42, .4, .5, -.35, 0, -i * .5, i ? IV : MG, 6))]); const fl = merge([0, 1, 2, 3, 4, 5, 6].map(i => pt(1.3, .36, .3, 0, .6, 0, .7, i * TAU / 7, 0, [OR, IV, MG][i % 3], 6))); return gC = { bas, haut, fl };
}
export const geoMur = () => merge([-1, 0, 1].flatMap(i => [0, 1, 2].map(k => ({ g: new THREE.BoxGeometry(3.1, 3.4, 1.4), m: M4(i * 2.95, 1.6 + k * 3.25, (i * 7 + k * 3) % 2 * .25, .04 * i, .06 * k, .05 * (i - k)), c: (i + k) % 2 ? GR : 0x4a4258 }))).concat([[-1.6, 3, .9], [.6, 5.4, .3], [1.9, 2.4, -.6], [-.5, 7.2, -.9], [.1, 3.8, 1.7]].map(([x, y, a]) => pt(3, .16, 0, x, y, 1.05, 0, 0, a, INCONNUE, 5))));
export const geoRoue = () => merge([{ g: new THREE.TorusGeometry(2.3, .28, 5, 20), c: TQ }, { g: new THREE.CylinderGeometry(.6, .6, .8, 8), m: M4(0, 0, 0, Math.PI / 2, 0, 0), c: IV }, ...[0, 1, 2, 3, 4].map(i => pt(2.3, .5, .1, 0, 0, .1, 0, 0, i * TAU / 5, i % 2 ? IV : TQ, 6))]);
export const geoPiques = () => merge([-3, -2, -1, 0, 1, 2, 3].flatMap(i => [-.5, .5].map(z => ({ g: new THREE.ConeGeometry(.24, 2.3, 5), m: M4(i * 1.15 + z * .5, -1.15, z), c: Math.abs(i) % 2 ? NO : RO }))));

export const SITES = { 1: [[-318, 262], [-60, 118], [285, 262], [60, -350]] };
export const TERR = [[25, 4.5, 24], [18, 9.5, 17.5], [11, 14.5, 11]];
export function geoColline() {
  const L = [], r = seeded(77); TERR.forEach(([w, h, p], k) => { L.push({ g: new THREE.CylinderGeometry(w * .97, w * 1.09, 5.4, 11), m: M4(0, h - 2.6, 0, 0, k * .3, 0, 1, 1, p / w), c: k % 2 ? 0x8f96ca : 0x7c84ba }); for (let i = 0; i < 11 - k * 3; i++) { const a = i / (11 - k * 3) * TAU + k; L.push(pt(4.5 - k * .7, 1.5, .2, Math.sin(a) * w * .98, h - .5, Math.cos(a) * p * .98, 2.5, a, 0, i % 3 ? 0x9aa0d0 : TQ, 6)); } });
  for (const [x, z, s] of [[-7, -3, 1.1], [6, 5, .9], [12, -8, .7]]) { const y = Math.hypot(x, z) < 10 ? 14.4 : 9.4; L.push({ g: new THREE.CylinderGeometry(.22, .4, 6 * s, 5), m: M4(x, y + 3 * s, z), c: NO }); for (let i = 0; i < 6; i++) L.push(pt(4.2 * s, 1.1 * s, .25, x, y + 5.6 * s, z, .9, i * TAU / 6, 0, i % 2 ? IV : 0x9fc0ff, 6)); } return merge(L);
}
export const geoPatte = () => merge([bx(0, -4, 1.6, 2.3, 9.4, 2.6, NO, -.35), bx(0, -12, 2, 1.7, 9.6, 1.9, NO, .22), bx(0, -16.6, 1.2, 3, 1.1, 4, GR), pt(4, .7, .1, 0, -2, 3.2, Math.PI - .3, 0, 0, RO, 6), pt(3, .5, .1, .3, -8, 3, Math.PI, 0, .2, IV, 6)]);
export const geoFace = () => merge([...visage(4.2, 0, 0, 0), ...[-2, -1, 0, 1, 2].map(i => pt(6 - Math.abs(i), .9, .2, i * 1.1, 2, -.5, -.4, 0, -i * .35, i % 2 ? NO : RO, 6))]);
