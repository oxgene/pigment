// La musique de la Danseuse, toute en synthèse. Une valse à qui il manque un temps.
// Le thème : La Mi Ré Si … et une cinquième note qui manque. Gris, la mesure a cinq temps et la phrase reste en l'air.
// Si on touche son doigt, on entend la note manquante en pâle (Do). Quand la couleur revient, la mesure retrouve son sixième temps et la note est là (Do dièse).
let NIV = .6, C, G, LP, OUT, REV, B, bru, lfo, W = {}, E0, vifs = 0, bruits = 0, tenue = null, ecoute = null, filtre = null, refus = 0;
const LA = .2, MAX = 40, FOND = 32, PAS = 19.05, T5 = 12.87, hz = m => 440 * 2 ** ((m - 69) / 12), cl = (x, a, b) => Math.min(b, Math.max(a, x));
// ---- partition : [temps, durée, note]
const GR = [{ b: 45, c: [57, 60, 64, 71] }, { b: 43, c: [55, 59, 62, 69] }, { b: 41, c: [53, 57, 60, 64] }, { b: 40, c: [52, 57, 59, 62] }]; // La m9, Sol 9, Fa maj7, Mi sus : jamais de vraie tierce au repos
const TG = [[69, 76, 74, 71], [67, 74, 72, 69], [69, 77, 76, 72], [71, 76, 74, 71]], RY = [[0, 1], [1, 2], [3, 1], [4, 1], [5, 1]], th = a => a.map((m, i) => [...RY[i], m]);
const KG = [[[1, 1, 60], [2, 1, 62], [3, 2, 64]], [[1, 1, 59], [2, 1, 62], [3, 2, 64]], [[1, 1, 60], [2, 1, 65], [3, 2, 67]], [[1, 1, 69], [2, 1, 67], [3, 2, 64]]];
const CO = [[{ b: 45, c: [57, 61, 64, 69] }, { b: 49, c: [57, 61, 64, 71] }], [{ b: 47, c: [59, 62, 66, 69] }, { b: 50, c: [57, 62, 66, 69] }], [{ b: 42, c: [57, 61, 64, 66] }, { b: 38, c: [57, 62, 64, 66] }], [{ b: 40, c: [57, 59, 62, 64] }, { b: 40, c: [56, 59, 62, 64] }]];
const TC = [[69, 76, 74, 71, 73], [71, 78, 76, 73, 74], [73, 81, 80, 76, 78], [71, 76, 74, 71, 73]], KC = [[[1, 1, 61], [2, 1, 64], [3, 3, 66]], [[1, 1, 62], [2, 1, 66], [3, 3, 69]], [[1, 1, 69], [2, 1, 73], [3, 3, 71]], [[1, 1, 69], [2, 1, 66], [3, 3, 68]]];
const CB = [[CO[2][0], CO[2][0]], [CO[1][1], CO[1][1]], [CO[1][0], CO[1][0]], [CO[3][0], CO[3][1]]], TB = [[[0, 2, 81], [2, 1, 80], [3, 3, 78]], [[0, 2, 78], [2, 1, 76], [3, 3, 74]], [[0, 2, 74], [2, 1, 73], [3, 3, 71]], [[0, 1, 71], [1, 1, 73], [2, 1, 74], [3, 3, 76]]];
const ECH = [45, 47, 48, 50, 52, 54, 55, 57, 59, 60, 62, 64, 66]; // l'échelle dorienne qu'elle gravit en se levant, un degré par temps
const LON = { dort: 5, lever: 3, doigt: 6, vol: 5, couleur: 6, danse: 6 };
// ---- instruments
const dit = (n, m, T, d, v, x) => ecoute && ecoute({ n, m, T, d, v, x, sec });
const DECOR = { nappe: 1, bois: 1, choeur: 1, platre: 1 }; // quand il y a trop de voix, le décor se tait avant le thème
function V(n, w, m, T, d, v, o = {}) {
  const N = o.n || 1; if (vifs + N > (o.t || !DECOR[n] ? MAX : FOND)) { refus++; return null; } dit(n, m, T, d, v, o.x); if (filtre && !filtre(n, o)) v = 1e-5; const g = C.createGain(), a = o.a || .005, fin = T + d + (o.perc ? .03 : o.r || .25), q = g.gain; q.setValueAtTime(0, T); q.linearRampToValueAtTime(v, T + a);
  if (o.perc) q.exponentialRampToValueAtTime(v * .0008, T + d); else { q.linearRampToValueAtTime(v * (o.s || .8), Math.max(T + a + .01, T + d)); q.exponentialRampToValueAtTime(v * .0008, Math.max(T + a + .02, fin - .02)); }
  let s = g, p = null; if (o.fc) { p = C.createBiquadFilter(); p.type = 'lowpass'; p.Q.value = .4; p.frequency.setValueAtTime(o.fc * (o.perc ? 1.6 : .6), T); p.frequency.linearRampToValueAtTime(o.fc, T + (o.perc ? d * .4 : a * 1.5)); p.connect(g); s = p; }
  const os = []; let reste = N; for (let i = 0; i < N; i++) { const O = C.createOscillator(); O.setPeriodicWave(W[w]); O.frequency.value = hz(m); O.detune.value = N > 1 ? (i / (N - 1) - .5) * (o.det || 12) : 0; if (o.vib) lfo.connect(O.detune); O.connect(s); O.start(T); O.stop(fin); vifs++; O.onended = () => { vifs--; if (o.vib) try { lfo.disconnect(O.detune); } catch (_) {} O.disconnect(); if (!--reste) { p && p.disconnect(); g.disconnect(); } }; os.push(O); }
  g.connect(o.ou || B.p[o.p === undefined ? 2 : o.p]); if (o.rv) { const h = B.r[o.rv > .5 ? 1 : 0]; g.connect(h); } return { g, os, v };
}
let mef = 0, col = 0, pai = 0, bri = 1;
const court = d => d * (1 - .55 * mef);
const corde = (m, T, d, v, p = 1, o) => V('corde', 'scie', m, T, court(d), v, { a: Math.min(.12, d * .3), r: .35, fc: 1500 * bri, p, rv: 1, ...o });
const nappe = (c, T, d, v, o) => c.forEach((m, i) => V('nappe', 'scie', m, T, court(d), v, { a: Math.min(.7, d * .35), r: .6, fc: 800 * bri, p: [0, 3, 1, 4][i & 3], rv: 1, ...o }));
const violon = (m, T, d, v, o) => V('violon', 'scie', m, T, court(d) * .96, v, { n: 2, det: 9, a: .05, r: .22, fc: 2700 * bri, p: 3, rv: 1, vib: 1, ...o });
const flute = (m, T, d, v, o) => V('flute', 'flute', m, T, d * .94, v, { a: .055, r: .25, p: 1, rv: 1, vib: 1, ...o });
const bois = (m, T, v, d = .5, p = 1, o) => V('bois', 'bois', m, T, court(d), v, { perc: 1, a: .003, p, rv: .3, ...o });
const platre = (m, T, v, d = 2, p = 3, o) => V('platre', 'platre', m, T, d, v, { perc: 1, a: .004, p, rv: 1, ...o });
const basse = (m, T, d, v, o) => V('basse', 'basse', m, T, court(d), v, { a: .015, r: .12, fc: 950, s: .55, ...o });
const choeur = (c, T, d, v) => c.forEach(m => V('choeur', 'scie', m, T, d, v, { n: 2, det: 16, a: Math.min(.5, d * .3), r: .7, ou: B.f, vib: 1 }));
function souffle(T, v, f, d, q = 1.2, ty = 'bandpass', p = 2) { if (bruits > 10) return; if (filtre && !filtre("souffle", {})) v = 1e-5; const s = C.createBufferSource(), k = C.createBiquadFilter(), g = C.createGain(); s.buffer = bru; k.type = ty; k.frequency.value = f; k.Q.value = q; g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(v * .001, T + d); s.connect(k); k.connect(g); g.connect(B.p[p]); g.connect(B.r[0]); s.start(T, Math.random(), d + .05); bruits++; s.onended = () => { bruits--; s.disconnect(); k.disconnect(); g.disconnect(); }; }
// la peau : un fondamental que seul un bon haut-parleur rend, et un corps vers 200 à 300 Hz pour le téléphone
function peau(T, v, f = 58) { if (vifs + 1 > MAX) return; dit('peau', 0, T, .4, v); if (filtre && !filtre("peau", {})) v = 1e-5; const o = C.createOscillator(), g = C.createGain(); o.setPeriodicWave(W.peau); o.frequency.setValueAtTime(f * 2.1, T); o.frequency.exponentialRampToValueAtTime(f, T + .07); g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + .003); g.gain.exponentialRampToValueAtTime(v * .001, T + .42); o.connect(g); g.connect(B.p[2]); g.connect(B.r[0]); o.start(T); o.stop(T + .45); vifs++; o.onended = () => { vifs--; o.disconnect(); g.disconnect(); }; souffle(T, v * .5, 420, .07, .8); }
const claque = (T, v, p = 3) => souffle(T, v, 1900, .05, 1.6, 'bandpass', p), balai = (T, v, d = .06, p = 4) => souffle(T, v, 6200, d, .6, 'highpass', p);
// ---- un bus par grande scène : une coupe nette s'obtient en le fermant
function bus() { const o = C.createGain(), p = [-.55, -.25, 0, .28, .55].map(x => { let n; if (C.createStereoPanner) { n = C.createStereoPanner(); n.pan.value = x; } else n = C.createGain(); n.connect(o); return n; }), r = [.16, .5].map(x => { const n = C.createGain(); n.gain.value = x; n.connect(REV); return n; }), f = C.createGain(), fs = [[640, 4, 1], [1080, 6, .55], [2650, 8, .22]].map(([h, q, v]) => { const k = C.createBiquadFilter(), g = C.createGain(); k.type = 'bandpass'; k.frequency.value = h; k.Q.value = q; g.gain.value = v; f.connect(k); k.connect(g); g.connect(o); g.connect(r[1]); return [k, g]; }); o.connect(LP); return { o, p, r, f, fs }; }
function ferme(b, d = .07) { const t = C.currentTime; for (const g of [b.o, ...b.r]) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, d / 3); } setTimeout(() => { b.o.disconnect(); b.r.forEach(x => x.disconnect()); }, 4000); }
// le vent de la vallée morte est accordé sur La et Mi
let ve = null; function vent(on, v = .5) { const t = C.currentTime; if (!on) { if (ve) { ve.g.gain.cancelScheduledValues(t); ve.g.gain.setTargetAtTime(0, t, .5); ve.s.stop(t + 3); ve = null; } return; } if (ve) { ve.g.gain.setTargetAtTime(v, t, .8); return; } const s = C.createBufferSource(), g = C.createGain(); s.buffer = bru; s.loop = true; g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(v, t, 1.5); const k = [440, 659.3].map((f, i) => { const p = C.createBiquadFilter(), h = C.createGain(); p.type = 'bandpass'; p.frequency.value = f; p.Q.value = 38; h.gain.value = i ? .5 : .8; s.connect(p); p.connect(h); h.connect(g); return p; }); lfo.connect(k[1].detune); g.connect(LP); g.connect(REV); s.start(t); s.onended = () => { s.disconnect(); g.disconnect(); try { lfo.disconnect(k[1].detune); } catch (_) {} }; ve = { s, g }; }
// ---- horloge : q compte les doubles croches de la section, TP l'heure de la dernière, BT le battement global
let dern = 0, sec = '', q = 0, TP = 0, TF = 0, BT = 0, bpm = 50, mes = 0, J = [], vi = 1, n0 = 0, t0 = 0, dosL = false, cou = 0, acc = GR[0], fl = -9, vit = 0, vuC = 0;
const tc = () => sec === 'lever' ? -.9 + q / 4 * .98333 : T5 + q / 4 * 1.03;
function heure(now, e) {
  if (TF) return Math.max(TF, now); const d = 15 / bpm;
  if (sec === 'lever' || sec === 'doigt') { const w = now + (tc() - e.t) / vi; return sec === 'lever' ? cl(w, TP + .19, TP + .345) : Math.max(w, TP + .02); }
  return TP + d;
}
const entre = (s, k = 0) => { sec = s; q = k; BT = Math.ceil(BT - 1e-6); if (s !== 'doigt') tenue = null; vent(s === 'dort' || s === 'doigt', s === 'dort' ? .38 : .25); };
const grille = now => { let g = 60 / bpm / 4; while (g > .118) g /= 2; const a = TP || now; return now + .004 + ((a - now - .004) % g + g) % g; };
function coupe(s, k = 0) { const now = C.currentTime, T = grille(now); while (J.length && J[J.length - 1].T >= T - .001) { BT = J.pop().b; } ferme(B); B = bus(); entre(s, k); TF = s === 'lever' ? 0 : T; TP = now; }
const joue = (a, k, f) => { for (const [b, d, m] of a) if (b * 4 === k) f(m, d); };
function tic(T, e) {
  if (sec === 'lever' && q >= 56) entre('doigt'); else if (sec === 'doigt' && q >= 24) { entre('vol'); bpm = 112; } else if (sec === 'couleur' && q >= 96) entre('danse');
  if (sec === 'lever' || sec === 'doigt') { if (TP && T > TP) bpm = cl(bpm + (15 / (T - TP) - bpm) * .3, 40, 80); } const L = LON[sec], k = q % (L * 4), bar = q / 4 / L | 0, u = 60 / bpm; if (k === 0) mes++; J.push({ T, b: BT, m: mes, k: k / 4 }); if (J.length > 40) J.shift(); P[sec](k, bar, T, u, e); BT += .25; q++; TP = T; TF = 0;
}
// ---- l'écriture, section par section
const P = {
  // elle dort : son souffle, et le thème donné note à note dans le vide
  dort(k, bar, T, u) { bpm = 50; const c = bar % 4; acc = GR[0]; if (c === 0 && k === 0) platre(69, T, .2, 3.4, 1); if (c === 0 && k === 10) platre(76, T, .18, 3.4, 3); if (c === 1 && k === 0) platre(74, T, .17, 3, 1); if (c === 1 && k === 10) platre(71, T, .18, 4.5, 3); if (c > 0 && c !== 2 && k === 12) { corde(45, T, u * 3, .1, 2, { a: u * 1.6, r: u * 2, fc: 520 }); corde(52, T, u * 3, .06, 1, { a: u * 1.8, r: u * 2, fc: 520 }); } },
  // elle se lève : trois temps, un degré par temps ; les barres tombent sur ses trois poussées (5 ; 7,95 ; 10,9 s)
  lever(k, bar, T, u) {
    const b = q / 4, s = q % 4, f = cl(b / 12, .1, 1); acc = b < 9 ? GR[0] : b < 12 ? GR[1] : GR[0];
    if (s === 0) { peau(T, (k === 0 ? .5 : .2) * (.45 + .55 * f)); const m = ECH[b - 1]; if (m) { corde(m, T, u * 1.25, .1 + .12 * f, 1); if (b >= 6) corde(m + 12, T, u * 1.2, .09 * f, 3); if (b >= 9) V('nappe', 'scie', m - (m === 66 ? 4 : 5), T, u * 1.1, .07, { a: .1, r: .3, fc: 900, p: 0, rv: 1 }); } }
    if (k === 0) basse(33, T, u * 2.6, .24 + .1 * f);
    if (b >= 6 && b < 13.5) { if (s === 2) peau(T, .13 * f, 74); if (b >= 9 && s & 1) bois(57, T, .07 * f, .14, s === 1 ? 1 : 3); if (s) bois(s === 2 ? 64 : 57, T, .1 * f, .22, s === 2 ? 3 : 1); }
    if (b === 6 || b === 9) { violon(b === 6 ? 57 : 69, T, u, .12); violon(b === 6 ? 64 : 76, T + u, u * 1.8, .14); } if (b === 9) nappe([55, 59, 62], T, u * 2.6, .05); if (b === 12) nappe([57, 60, 64, 71], T, u * 1.6, .085, { a: .05, fc: 1500 });
    colere(k, T, u, f);
  },
  // le doigt : la mesure s'arrête, le thème pose sa question et le Si attend la main du joueur
  doigt(k, bar, T, u) {
    acc = GR[3]; if (q === 0) flute(69, T, .55, .17); if (q === 2) flute(76, T, 1, .19); if (q === 6) flute(74, T, .5, .17);
    if (q === 8) { tenue = flute(71, T, 8, .17, { r: .8, s: .5 }); } if (q === 15) lache(T); if (q >= 16 && q < 23) { const f = (q - 15) / 8; peau(T, .08 + .34 * f * f, 58 + q); if (q & 1) bois(52 + (q === 21 ? 1 : 0), T, .13 * f, .2, 1, { x: q === 21 && 1 }); } if (q === 17) { corde(40, T, u * 1.15, .16, 1, { a: u * 1, r: .06 }); corde(47, T, u * 1.15, .1, 3, { a: u * 1, r: .06 }); corde(53, T, u * 1.15, .07, 2, { a: u * 1, r: .06 }); }
  },
  // l'envol et la course sur son dos : cinq temps, trois et deux ; chaque fleur ajoute une voix
  vol(k, bar, T, u, e) {
    if (k % 4 === 0) { dosL = e.dos; cou = e.coups; bpm += ((dosL ? 126 + 4 * cou : 112) - bpm) * .25; } const h = acc = GR[bar % 4], i = bar % 4, ph = (bar / 4 | 0) % 4, d = dosL, s = k % 4, ar = [0, 1, 2, 3, 2, 1, 0, 2, 3, 2][k >> 1];
    if (bar === 0 && k === 0) { peau(T, .6, 50); platre(81, T, .1, 3); }
    if (k === 0 && (!d || cou > 1)) nappe(pai > .4 ? h.c : h.c.slice(0, 3), T, u * 4.8, d ? .04 : .062); if (!d) { if (k === 0) basse(h.b - 12, T, u * 2.7, .3); if (k === 12) basse(h.b - 5, T, u * 1.7, .22, { fc: 800 }); }
    if (!(k & 1) && !(mef > .5 && k % 4)) bois(h.c[ar] + 12, T, (d ? .075 : .055 + .05 * vit) * (k === 0 || k === 12 ? 1.4 : 1), .34, ar & 1 ? 4 : 0);
    if (!d) { if (ph !== 2) joue(th(TG[i]), k, (m, D) => ph === 1 ? corde(m - 12, T, D * u, .2, 1, { t: 1, n: 2, det: 8, vib: 1, fc: 2000 * bri }) : violon(m, T, D * u, .165, { t: 1 })); if (ph === 2 || ph === 3 || pai > .5) joue(KG[i], k, (m, D) => flute(m + (ph === 2 ? 12 : 0), T, D * u, .11)); if (k === 0) peau(T, .26); if (k === 12) peau(T, .15, 70); if (cou && k === 0) platre(h.c[2] + 24, T, .05, 2, 4); }
    else {
      const o = [0, -1, 7, 0, -1, 12, 0, -1, 7, 10][k >> 1]; if (!(k & 1) && o >= 0) basse(h.b - 12 + (o === 10 && i % 3 ? 7 : o), T, u * .42, k === 0 || k === 12 ? .5 : .36); if (k === 0 || k === 12) peau(T, k ? .3 : .42); if (k === 10) peau(T, .18, 76); if (k === 4 || k === 8 || k === 16) claque(T, .24); if (k & 1 && cou > 1 || !(k & 1) && s === 2) balai(T, .05 + .02 * cou);
      joue(th(TG[i]), k, (m, D) => { bois(m, T, .42, .9, 2, { t: 1 }); bois(m + 12, T, .16, .5, 3, { t: 1 }); if (cou > 1) violon(m + 12, T, D * u, .085, { t: 1, fc: 3200, p: 4 }); if (!cou && D === 2) bois(m, T + u, .12, .5, 2); });
      if (cou > 0) joue(KG[i], k, (m, D) => corde(m, T, D * u, .17, 1, { vib: 1, fc: 2200 * bri })); if (cou > 1 && k === 0) choeur(h.c.slice(1, 3).map(m => m + 12), T, u * 4.6, .12);
    }
    colere(k, T, u, 1);
  },
  // la couleur : le sixième temps revient, et avec lui la note qui manquait ; le sommet (La aigu) tombe quand la vallée est peinte
  couleur(k, bar, T, u) {
    bpm = 104; pai = 1; mef = col = 0; const i = bar % 4, h = acc = CO[i][k < 12 ? 0 : 1], f = [.72, .85, 1, .92][i]; if (k === 0) { peau(T, .5 * f, 50); platre(h.c[1] + 24, T, .08, 3, 4); if (i === 2) souffle(T, .16, 5200, 1.8, .5, 'highpass', 3); } if (k === 12) peau(T, .26 * f, 66);
    if (k % 12 === 0) { basse(h.b - 12, T, u * 2.8, .34 * f); nappe(h.c, T, u * 2.8, .055 * f, { a: .25, fc: 1300 }); choeur(h.c.slice(1, 3).map(m => m + (i < 2 ? 0 : 12)), T, u * 2.7, .13 * f); }
    joue(th(TC[i]), k, (m, D) => { const D2 = D * u * (k === 20 ? 1.15 : 1); violon(m, T, D2, .25 * f, { t: 1 }); flute(m + (k === 20 ? 12 : 0), T, D2, .11 * f, { t: 1, p: 2 }); if (k === 20) platre(m + 12, T, .17, 2.4, 3); }); if (i > 0) joue(KC[i], k, (m, D) => corde(m, T, D * u, .13 * f, 1, { vib: 1, fc: 2000 }));
    if (!(k & 1) && i !== 3) bois(h.c[[0, 1, 2, 3, 2, 1][(k >> 1) % 6]] + 12, T, .075 * f, .5, k & 2 ? 0 : 4);
  },
  // elle danse : une vraie valse, enfin entière ; quatre visages pour ne pas lasser
  danse(k, bar, T, u) {
    bpm += (96 - bpm) * .05; pai = 1; mef = col = 0; const i = bar % 4, ph = (bar / 4 | 0) % 4, S = ph === 2 ? CB : CO, h = acc = S[i][k < 12 ? 0 : 1], z = k % 12;
    if (z === 0) { basse(h.b - 12, T, u * 1.3, .32); peau(T, k ? .14 : .22, 62); } if (z === 4 || z === 8) { h.c.slice(1).forEach((m, j) => bois(m, T + j * .012, z === 4 ? .12 : .085, .3, j + 1)); balai(T, z === 4 ? .035 : .025); }
    if (ph === 0) joue(th(TC[i]), k, (m, D) => { flute(m, T, D * u, .23, { t: 1 }); if (k === 20) platre(m + 12, T, .1, 2, 3); });
    if (ph === 1) { joue(th(TC[i]), k, (m, D) => violon(m, T, D * u, .16, { t: 1 })); joue(KC[i], k, (m, D) => flute(m, T, D * u, .12)); }
    if (ph === 2) { joue(TB[i], k, (m, D) => violon(m, T, D * u, .15, { t: 1 })); if (z === 0) nappe(h.c.slice(0, 3), T, u * 2.8, .04); }
    if (ph === 3) { if (i === 0 || i === 3) joue(th(TC[i]), k, m => platre(m + 12, T, .11, 1.8, 3)); if (z === 0) corde(h.c[1], T, u * 2.8, .09, 1, { vib: 1 }); }
  }
};
// colère : tambours à contretemps et le demi-ton (Si bémol) qui frotte juste avant la barre
function colere(k, T, u, f) { if (col < .15) return; const L = LON[sec] * 4; if ([3, 6, 7, 11, 14, 15, 19].includes(k)) peau(T, .32 * col * f, k & 1 ? 84 : 66); if (k === L - 2) { basse(34, T, u * .45, .32 * col * f, { x: 1 }); corde(58, T, u * .45, .12 * col * f, 0, { a: .02, x: 1 }); corde(57, T, u * .45, .12 * col * f, 4, { a: .02 }); } if (k % 4 === 2) balai(T, .06 * col); }
function lache(T) { if (!tenue) return; const { g, os } = tenue, t = Math.max(T, C.currentTime); tenue = null; if (g.gain.cancelAndHoldAtTime) g.gain.cancelAndHoldAtTime(t); else { const x = g.gain.value; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(x, t); } g.gain.setTargetAtTime(0, t, .16); os.forEach(o => o.stop(t + 1.1)); }
export const MU = {
  // à appeler après le premier toucher ; sortie : le nœud général du jeu, reverb : l'entrée de la réverbération
  ouvre(c, sortie, reverb) {
    if (C === c || !c) return; C = c; OUT = sortie; vifs = bruits = 0; ve = tenue = null; J = []; sec = ''; dern = BT = mes = TP = TF = 0; E0 = null; mef = col = pai = 0;
    for (const [n, a] of Object.entries({ scie: Array.from({ length: 18 }, (_, i) => 1 / (i + 1)), flute: [1, .3, .14, .05, .02], bois: [1, 0, .06, .3, 0, 0, 0, .03, 0, .07], platre: [1, .06, .16, 0, .07, 0, .03], basse: [.75, 1, .8, .6, .42, .26, .15, .08], peau: [1, .5, .42, .26, .14] })) W[n] = C.createPeriodicWave(new Float32Array(a.length + 1), new Float32Array([0, ...a]));
    bru = C.createBuffer(1, C.sampleRate * 2.2 | 0, C.sampleRate); const d = bru.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    G = C.createGain(); G.gain.value = NIV; G.connect(sortie); LP = C.createBiquadFilter(); LP.type = 'lowpass'; LP.frequency.value = 16000; LP.Q.value = .3; LP.connect(G); REV = C.createGain(); REV.gain.value = NIV * 1.2; REV.connect(reverb || sortie); const l = C.createOscillator(); l.frequency.value = 5.1; lfo = C.createGain(); lfo.gain.value = 9; l.connect(lfo); l.start(); B = bus(); n0 = C.currentTime;
    if (!this.vu) { this.vu = 1; document.addEventListener('visibilitychange', () => this.baisse(document.hidden)); }
  },
  // page cachée ou menu : la musique s'efface, puis revient
  baisse(oui) { if (!C) return; const t = C.currentTime; for (const [g, v] of [[G, NIV], [REV, NIV * 1.2]]) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(oui ? 0 : v, t, oui ? .08 : .5); } },
  // réglage du volume : 0,6 par défaut
  niveau(v) { NIV = v; this.baisse(false); },
  // une fois par image, en temps réel
  maj(dt, e) {
    if (!C) return; const now = C.currentTime, dr = now - n0; if (E0 !== null && dr > 0) vi += (cl((e.t - t0) / dr, .3, 1.2) - vi) * Math.min(1, dr * 7); if (e.t < 0) vi = 1; n0 = now; t0 = e.t; E0 = 1;
    const u = e.humeur || {}, a = Math.min(1, (dt || .016) * 2); if (sec !== 'couleur' && sec !== 'danse') { mef += ((u.mefiance || 0) - mef) * a; col += ((u.colere || 0) - col) * a; pai += ((u.paix || 0) - pai) * a; } vit += (cl((e.vitesse || 0) / 36, 0, 1) - vit) * a; bri = .8 + .3 * vit + .25 * col - .25 * mef;
    const w = e.onde >= 0 ? 'couleur' : e.t < 0 ? 'dort' : e.t < T5 ? 'lever' : e.t < PAS ? 'doigt' : 'vol';
    if (!sec) { bpm = 50; entre(w, w === 'lever' ? Math.max(4, Math.ceil((e.t + .9) / .98333 * 4)) : 0); TF = w === 'lever' || w === 'doigt' ? 0 : now + .05; TP = now; }
    else if (w === 'couleur') { if (sec !== 'couleur' && sec !== 'danse') { coupe('couleur'); bpm = 104; } }
    else if (sec === 'couleur' || sec === 'danse' || w === 'dort' && sec !== 'dort') { coupe(w, w === 'lever' ? 4 : 0); }
    else if (sec === 'dort' && w !== 'dort') { if (w === 'lever') { bpm = 61; entre('lever', Math.max(4, Math.ceil((e.t + .9) / .98333 * 4))); TF = 0; } else coupe(w); }
    // une autre joueuse peut nous faire sauter dans la chronologie : on se recale sans attendre
    else if (w === 'vol' && sec !== 'vol' && e.t > PAS + .5) coupe('vol'); else if (w === 'doigt' && sec === 'lever' && e.t > T5 + .8) coupe('doigt', Math.min(23, Math.ceil((e.t - T5) / 1.03 * 4))); else if (w === 'lever' && sec === 'lever' && e.t - tc() > .9) q = Math.ceil((e.t + .9) / .98333 * 4); else if (sec === 'vol' && w !== 'vol') coupe(w);
    if (e.coups > vuC && e.coups < 3 && sec === 'vol') this.accent('fleur'); vuC = e.coups;
    for (let i = 0; i < 8; i++) { let T = heure(now, e); if (T > now + LA) break; if (T < now) { T = now + .01; if (TP < now - .5) TP = now; } tic(T, e); }
  },
  temps() { if (!C || !J.length) return { battement: 0, bpm, phase: 0, mesure: 0, temps: 0, parMesure: 5, section: sec }; const t = C.currentTime - (C.outputLatency || 0); let i = J.length - 1; while (i > 0 && J[i].T > t) i--; const a = J[i], n = J[i + 1]; let b = n ? a.b + (n.b - a.b) * cl((t - a.T) / (n.T - a.T || 1), 0, 1) : a.b + cl((t - a.T) * bpm / 60, 0, .25); if (b < dern) b = dern; dern = b; return { battement: b, bpm, phase: b - Math.floor(b), mesure: a.m, temps: a.k | 0, parMesure: LON[sec] || 5, section: sec }; },
  // réponse musicale à un geste, sur l'accord du moment et la subdivision qui vient (moins de 120 ms)
  accent(nom) {
    if (!C || !sec) return 0; const now = C.currentTime, T = grille(now), c = acc.c, s = 60 / bpm / 4;
    if (nom === 'parade') { [c[0], c[2], c[3]].forEach((m, i) => bois(m + 12, T, .2, .6, i + 1)); basse(acc.b, T, .3, .3); }
    if (nom === 'parfait') { [c[0], c[1], c[2], c[3], c[2] + 12].forEach((m, i) => bois(m + 12, T + i * .055, .2 + i * .015, .7, i)); platre(c[3] + 24, T + .275, .16, 2.2); basse(acc.b, T, .5, .34); peau(T, .3, 62); }
    if (nom === 'touchee') { corde(45, T, .5, .26, 1, { a: .01, r: .4 }); corde(46, T, .5, .22, 3, { a: .01, r: .4, x: 1 }); const f = LP.frequency; f.cancelScheduledValues(now); f.setTargetAtTime(520, now, .03); f.setTargetAtTime(16000, now + .55, .5); }
    if (nom === 'fleur' && now - fl > .4 && cou < 2) { fl = now; const m = [69, 76, 74, 71]; m.forEach((x, i) => { platre(x + 12, T + i * Math.min(.14, s), .15, 1.8, i); }); choeur([64, 69], T, 1.3, .14); peau(T, .4, 55); }
    if (nom === 'doigt') { lache(T); flute(72, T, 2, .2, { r: 1 }); platre(84, T, .1, 3); corde(55, T + .05, 1.6, .07, 1, { a: .5, r: .8 }); corde(64, T + .05, 1.6, .07, 3, { a: .5, r: .8 }); }
    return T - now;
  },
  zero() { if (!C || !sec) return; coupe('dort'); bpm = 50; cou = vuC = 0; dosL = false; mef = col = pai = 0; vi = 1; },
  // pour la page d'essai
  essai: { set ecoute(f) { ecoute = f; }, get vifs() { return vifs; }, get bruits() { return bruits; }, get sec() { return sec; }, set filtre(f) { filtre = f; }, get refus() { return refus; } }
};
