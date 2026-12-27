let C, G, LP, REV, B, bru, lfo, W = {}, NIV = .85, vifs = 0, bruits = 0, R, sec = '', veut = 'calme', tV = 0, q = 0, TP = 0, muetJ = 0, REGM = 1, tour = 0, ref = 0, mz = 1; const LA = .22, MAX = 38, FOND = 28;
const hz = m => 440 * 2 ** ((m - 69) / 12), cl = (x, a, b) => Math.min(b, Math.max(a, x)), D = (i, o = 0) => { const n = R.g.length; return R.t + 12 * (Math.floor(i / n) + o) + R.g[((i % n) + n) % n]; };
const CTR = {
  1: { t: 50, g: [0, 2, 3, 5, 7, 9, 10], n: 12, v: [74, 124, 108], h: [0, 3, 6, 4], hc: [0, 5, 3, 6], ti: 'flute', ar: [0, 2, 4, 6, 8, 10], ap: [0, 2, 1, 3, 2, 1], as: 'bois',
    A: [[[0, 4, 0], [4, 2, 1], [6, 6, 4]], [[0, 6, 3], [6, 3, 1], [9, 3, 0]], [[0, 4, 0], [4, 2, 4], [6, 6, 7]], [[0, 6, 5], [6, 6, 4]]], B: [[[0, 9, 7], [9, 3, 6]], [[0, 6, 5], [6, 6, 3]], [[0, 9, 4], [9, 3, 3]], [[0, 12, 1]]] },
  2: { t: 48, g: [0, 1, 3, 5, 7, 8, 10], n: 12, v: [90, 135, 90], h: [0, 1, 0, 5], hc: [0, 1, 3, 1], ti: 'corde', ar: [0, 3, 8], ap: [0, 2, 1], as: 'peauB',
    A: [[[0, 12, 0]], [[0, 8, 4], [8, 4, 3]], [[0, 12, 1]], [[0, 6, 1], [6, 6, 0]]], B: [[[0, 6, 4], [6, 6, 5]], [[0, 12, 4]], [[0, 6, 3], [6, 6, 1]], [[0, 12, 2]]] },
  3: { t: 43, g: [0, 2, 4, 6, 7, 9, 10], n: 14, v: [100, 146, 132], h: [0, 1, 4, 1], hc: [0, 1, 3, 4], ti: 'flute', ar: [0, 2, 4, 6, 8, 10, 12], ap: [0, 1, 2, 3, 2, 3, 1], as: 'bois',
    A: [[[0, 4, 7], [4, 4, 11], [8, 6, 10]], [[0, 4, 8], [4, 10, 9]], [[0, 4, 7], [4, 4, 11], [8, 6, 13]], [[0, 14, 11]]], B: [[[0, 2, 14], [2, 2, 13], [4, 4, 11], [8, 6, 10]], [[0, 8, 8], [8, 6, 9]], [[0, 2, 11], [2, 2, 10], [4, 4, 8], [8, 6, 9]], [[0, 14, 7]]] },
  4: { t: 47, g: [0, 2, 3, 7, 8], n: 16, v: [66, 118, 100], h: [0, 3, 1, 4], hc: [0, 4, 0, 3], ti: 'platre', ar: [0, 6, 10], ap: [0, 2, 3], as: 'pince',
    A: [[[0, 3, 5], [6, 2, 8], [8, 8, 7]], [[4, 4, 6], [8, 8, 5]], [[0, 3, 5], [6, 2, 8], [8, 8, 10]], [[4, 4, 9], [8, 8, 8]]], B: [[[0, 6, 10], [6, 10, 9]], [[0, 4, 8], [8, 8, 7]], [[0, 6, 8], [6, 10, 6]], [[0, 16, 5]]] },
  5: { t: 45, g: [0, 2, 3, 5, 7, 9, 10], n: 20, v: [84, 132, 112], h: [0, 6, 5, 4], hc: [0, 5, 6, 4], ti: 'platre', ar: [0, 4, 8, 12, 16], ap: [0, 2, 1, 3, 2], as: 'bois',
    A: [[[0, 4, 7], [4, 8, 11], [12, 4, 10], [16, 4, 8]], [[0, 4, 6], [4, 8, 11], [12, 4, 10], [16, 4, 7]], [[0, 4, 7], [4, 8, 12], [12, 4, 11], [16, 4, 9]], [[0, 4, 8], [4, 8, 11], [12, 8, 10]]], B: [[[4, 4, 9], [8, 4, 10], [12, 8, 11]], [[4, 4, 8], [8, 4, 10], [12, 8, 11]], [[4, 4, 9], [8, 4, 12], [12, 8, 13]], [[4, 4, 14], [8, 4, 13], [12, 8, 11]]] }
};
const TOURS = [{ a: 1 }, { a: 1, p: 'A', i: 0 }, { a: 1, p: 'B', i: 1, c: 1 }, 26, { p: 'A', i: 2 }, { a: 1, p: 'A', i: 1, c: 1 }, 34, { a: 1, p: 'B', i: 0 }, { n: 1, p: 'A', i: 2 }, 30], TIM = { flute: ['flute', 'violon', 'platre'], corde: ['violoncelle', 'flute', 'platre'], platre: ['platre', 'flute', 'violon'] };
function V(w, m, T, d, v, o = {}) {
  const N = o.n || 1; if (vifs + N > (o.f ? FOND : MAX)) return; const g = C.createGain(), a = o.a || .005, fin = T + d + (o.perc ? .03 : o.r || .25), k = g.gain; k.setValueAtTime(0, T); k.linearRampToValueAtTime(v, T + a); if (o.perc) k.exponentialRampToValueAtTime(v * .0008, T + d); else { k.linearRampToValueAtTime(v * (o.s || .8), Math.max(T + a + .01, T + d)); k.exponentialRampToValueAtTime(v * .0008, Math.max(T + a + .02, fin - .02)); }
  let s = g, p = null; if (o.fc) { p = C.createBiquadFilter(); p.type = 'lowpass'; p.Q.value = .4; p.frequency.setValueAtTime(o.fc * (o.perc ? 1.6 : .6), T); p.frequency.linearRampToValueAtTime(o.fc, T + (o.perc ? d * .4 : a * 1.5)); p.connect(g); s = p; }
  let reste = N; for (let i = 0; i < N; i++) { const O = C.createOscillator(); O.setPeriodicWave(W[w]); O.frequency.setValueAtTime(hz(m) * (o.g || 1), T); if (o.g) O.frequency.exponentialRampToValueAtTime(hz(m), T + (o.gd || .08)); O.detune.value = N > 1 ? (i / (N - 1) - .5) * (o.det || 12) : 0; if (o.vib) lfo.connect(O.detune); O.connect(s); O.start(T); O.stop(fin); vifs++; O.onended = () => { vifs--; if (o.vib) try { lfo.disconnect(O.detune); } catch (_) {} O.disconnect(); if (!--reste) { p && p.disconnect(); g.disconnect(); } }; }
  g.connect(B.p[o.p === undefined ? 2 : o.p]); if (o.rv) g.connect(B.r[o.rv > .5 ? 1 : 0]);
}
const I = {
  corde: (m, T, d, v, o) => V('scie', m, T, d, v, { a: Math.min(.1, d * .3), r: .3, fc: 1700, p: 1, rv: 1, ...o }), violoncelle: (m, T, d, v, o) => V('scie', m, T, d, v * 1.1, { n: 2, det: 8, a: .07, r: .35, fc: 1900, p: 1, rv: 1, vib: 1, ...o }),
  violon: (m, T, d, v, o) => V('scie', m, T, d * .96, v * .8, { n: 2, det: 9, a: .05, r: .25, fc: 3000, p: 3, rv: 1, vib: 1, ...o }), flute: (m, T, d, v, o) => { V('flute', m, T, d * .94, v, { a: .05, r: .3, p: 1, rv: 1, vib: 1, ...o }); souffle(T, v * .12, 3200, .10, .8, 'bandpass', 1); },
  bois: (m, T, d, v, o) => V('bois', m, T, .45, v, { perc: 1, a: .003, p: 1, rv: .3, f: 1, ...o }), platre: (m, T, d, v, o) => V('platre', m, T, Math.max(d * 1.4, 1.6), v * 1.05, { perc: 1, a: .004, p: 3, rv: 1, ...o }), pince: (m, T, d, v, o) => { V('pince', m, T, .8, v * 1.2, { perc: 1, a: .002, p: 0, rv: .4, fc: 2600, g: 1.02, f: 1, ...o }); },
  peauB: (m, T, d, v) => peau(T, v * 2.2, m > 52 ? 78 : 56), basse: (m, T, d, v, o) => V('basse', m, T, d, v, { a: .012, r: .12, fc: 1000, s: .5, ...o })
};
const nappe = (c, T, d, v, o) => c.forEach((m, i) => V('scie', m, T, d, v, { a: Math.min(.9, d * .35), r: .7, fc: 850, p: [0, 3, 1, 4][i & 3], rv: 1, f: 1, ...o })), choeur = (c, T, d, v) => c.forEach((m, i) => V('voix', m, T, d, v, { n: 2, det: 16, a: Math.min(.4, d * .3), r: .7, p: i & 1 ? 3 : 1, rv: 1, vib: 1, fc: 2200, f: 1 }));
function souffle(T, v, f, d, Q = 1.2, ty = 'bandpass', p = 2, f2 = 0, a = 0) { if (bruits > 10) return; const s = C.createBufferSource(), k = C.createBiquadFilter(), g = C.createGain(); s.buffer = bru; s.loop = true; k.type = ty; k.frequency.setValueAtTime(f, T); if (f2) k.frequency.exponentialRampToValueAtTime(f2, T + d); k.Q.value = Q; if (a) { g.gain.setValueAtTime(.0001, T); g.gain.linearRampToValueAtTime(v, T + a); } else g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(Math.max(1e-4, v * .001), T + d); s.connect(k); k.connect(g); g.connect(B.p[p]); g.connect(B.r[0]); s.start(T, Math.random()); s.stop(T + d + .05); bruits++; s.onended = () => { bruits--; s.disconnect(); k.disconnect(); g.disconnect(); }; }
function peau(T, v, f = 58) { if (vifs + 1 > MAX) return; const o = C.createOscillator(), g = C.createGain(); o.setPeriodicWave(W.peau); o.frequency.setValueAtTime(f * 2.1, T); o.frequency.exponentialRampToValueAtTime(f, T + .07); g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + .003); g.gain.exponentialRampToValueAtTime(v * .001, T + .40); o.connect(g); g.connect(B.p[2]); g.connect(B.r[0]); o.start(T); o.stop(T + .43); vifs++; o.onended = () => { vifs--; o.disconnect(); g.disconnect(); }; souffle(T, v * .5, 430, .07, .8); }
const claque = (T, v, p = 3) => souffle(T, v, 1900, .05, 1.6, 'bandpass', p), balai = (T, v, d = .05, p = 4) => souffle(T, v, 6400, d, .6, 'highpass', p);
function bus() { const o = C.createGain(), p = [-.55, -.25, 0, .28, .55].map(x => { let n; if (C.createStereoPanner) { n = C.createStereoPanner(); n.pan.value = x; } else n = C.createGain(); n.connect(o); return n; }), r = [.16, .5].map(x => { const n = C.createGain(); n.gain.value = x; n.connect(REV); return n; }); o.connect(LP); return { o, p, r }; }
function ferme(b, d) { const t = C.currentTime; for (const g of [b.o, ...b.r]) g.gain.setTargetAtTime(0, t, d / 3); setTimeout(() => { b.o.disconnect(); b.r.forEach(x => x.disconnect()); }, 5000); }
const joue = (ph, k, f) => { for (const [b, d, m] of ph) if (b === k) f(m, d); }, ac = i => [D(i), D(i + 2), D(i + 4), D(i + 6)], serre = c => c.map(m => { while (m > 66) m -= 12; while (m < 50) m += 12; return m; }); let acc = 0;
const P = {
  muet() {},
  calme(k, bar, T, u) {
    const n = TOURS[tour % TOURS.length], i = bar % 4, N = R.n; if (bar >= 4) { tour++; q = 0; const s = TOURS[tour % TOURS.length]; if (typeof s === 'number') { tour++; return s; } return P.calme(0, 0, T, u); }
    acc = R.h[i]; const c = ac(acc), L = u * N / 4; if (k === 0) { if (n.a || n.n) nappe(serre(c).slice(0, 3), T, L * .96, .040); if (n.a) I.basse(D(acc, acc > 3 ? -1 : 0), T, L * .7, .15, { a: .06 }); else if (n.n) I.corde(D(acc, 0), T, L * .9, .07, { a: L * .4 }); }
    const e = R.ar.indexOf(k); if (n.a && e >= 0) I[R.as](c[R.ap[e] % 4] + (R.as === 'peauB' ? 0 : c[0] < 50 ? 24 : 12), T, u * .5, (k ? .062 : .085) * (R.as === 'peauB' ? .8 : 1), { p: e & 1 ? 4 : 0 });
    if (n.p) joue(R[n.p][i], k, (m, d) => { const t = TIM[R.ti][n.i], b = D(m) + (D(m) < 62 ? 12 : 0) - (t === 'violoncelle' && D(m) > 60 ? 12 : 0); I[t](b, T, d * u / 4, .15); if (n.c && d >= 6) I.corde(D(m - 2) + (D(m) < 62 ? 12 : 0), T + u * .02, d * u / 4, .05, { p: 3, vib: 1 }); });
  },
  combat(k, bar, T, u) {
    const N = R.n, i = bar % 4, ph = (bar / 4 | 0) % 4, c = ac(acc = R.hc[i]), g = N === 14 ? [0, 4, 8, 11] : N === 20 ? [0, 6, 12, 16] : N === 16 ? [0, 6, 10, 14] : [0, 3, 6, 9], b = g.indexOf(k); if (b === 0) { peau(T, .46, 54); if (bar === 0) { souffle(T, .20, 5200, 1.4, .5, 'highpass', 3); choeur([c[0] + 12, c[2] + 12], T, u * 1.5, .09); } } if (b === 2) peau(T, .30, 66); if (b === 1 || b === 3) claque(T, .22, b & 1 ? 3 : 1);
    if (k % 2 === 0) { const o = [0, 0, 7, 0, 4, 0, 7, 9, 4, 7][(k >> 1) % 10]; I.basse(o === 7 ? D(acc, -1) + 12 : D(acc + (o === 4 ? 4 : 0), -1 + (R.t < 46 ? 1 : 0)), T, u * .30, k ? .22 : .32); balai(T, k & 2 ? .035 : .02); } else if (ph & 1) balai(T, .018);
    if (k === 0) nappe(serre(c).slice(1), T, u * N / 4 * .5, .030, { a: .02, fc: 1500 }); if (ph !== 0 && (k + bar) % 3 === 0) I.bois(c[(k + bar) % 4] + (c[0] < 50 ? 24 : 12), T, .2, .07, { p: k & 2 ? 4 : 0 });
    if (ph === 1 || ph === 3) joue(R.A[i], k, (m, d) => { const x = D(m) + (D(m) < 60 ? 12 : 0); I.violon(x, T, d * u / 4, .15, { a: .02 }); if (ph === 3) I.corde(x - 12, T, d * u / 4, .10, { a: .02, fc: 2400 }); }); if (ph === 2 && k === 0) I.platre(c[2] + 24, T, 1, .06);
  },
  colosse(k, bar, T, u) {
    const N = R.n, i = (bar >> 1) % 4, ph = (bar / 8 | 0) % 3, c = ac(acc = R.hc[i]), m2 = bar & 1; if (k === 0) { peau(T, .58, 44); if (!m2) { choeur(serre(c).slice(0, 3).map(m => m + 12), T, u * N / 2 * .9, .055); I.basse(D(acc, -1 + (R.t < 46 ? 1 : 0)), T, u * N / 4, .34); } } if ([N / 2 | 0, N - 4, N - 2].includes(k)) peau(T, .34, k > N / 2 ? 80 : 60); if (k === N - 1) claque(T, .22);
    if (k % 2 === 0) { I.corde(c[(k >> 1) % 3], T, u * .22, .095, { a: .008, r: .06, p: k & 2 ? 3 : 1, fc: 2100 }); if (ph > 0) I.corde(c[(k >> 1) % 3] + 12, T, u * .2, .055, { a: .008, r: .05, p: 4, fc: 2600 }); } balai(T, k & 1 ? .012 : .028);
    joue(R[ph === 2 ? 'B' : 'A'][i], (k + m2 * N) / 2, (m, d) => { const x = D(m) + (D(m) < 58 ? 12 : 0); I.violoncelle(x, T, d * u / 2, .17, { fc: 2600, p: 2 }); if (ph) I.violon(x + 12, T, d * u / 2, .10); }); if (ph === 2 && k === 0 && !m2) I.platre(c[1] + 24, T, 2, .09); P.porteur(k, bar, T, u);
  },
  porteur(k, bar, T, u) {
    const N = R.n, i = (bar >> 1) % 4, c = ac(R.hc[i]);
    if (REGM === 1) { if (k % 3 === 0) I.platre(c[[0, 2, 1, 3][(k / 3 | 0) % 4]] + 24, T, .9, k ? .085 : .12, { p: k & 1 ? 0 : 4 }); if (k === 3 || k === 6) for (const e of [0, .5]) souffle(T + u * .125 * e, .16, 3100, .028, 5, 'bandpass', 3); } // la Danseuse : une boîte à musique en trois temps, des talons
    else if (REGM === 2) { if (bar % 2 && k >= N - 8 && k % 2 === 0) { const e = (k - N + 8) >> 1; V('voix', D(4 - e, 1), T, u * .16, .17 - e * .02, { g: 1.19, gd: .09, a: .012, r: .06, fc: 1900, p: e & 1 ? 1 : 3, rv: 1 }); souffle(T, .07, 1300, .07, 3); } if (k % 6 === 0) I.basse(D(0, 0) + (k ? 1 : 0), T, u * .5, .13, { fc: 1700 }); } // le Rieur : quatre éclats qui descendent, sa gorge en dessous
    else if (REGM === 3) { if (k === 0 && bar % 2 === 0) { V('flute', c[0] + 31, T, u * 1.6, .13, { g: .75, gd: u * .7, a: .09, r: .8, rv: 1, vib: 1, p: bar & 2 ? 0 : 4 }); V('scie', c[0] + 19, T, u * 1.5, .05, { g: .75, gd: u * .7, a: .09, r: .6, rv: 1, fc: 2400, p: 2 }); } if (k % 7 === 0) souffle(T, .17, 500, u * .8, .8, 'bandpass', k ? 4 : 0, 1900, u * .35); } // la Traîne : un appel qui monte en glissant, le battement des ailes
    else if (REGM === 4) { const q = (k + (bar & 1) * N) / 2 - 1; joue(R.A[i], q, (m, d) => I.pince(D(m) + 12, T, d * u / 4, .13, { p: 4 })); joue(R.A[i], q + 1, (m, d) => I.pince(D(m) + 12, T, d * u / 4, .13, { p: 0 })); if (k % 8 === 4) souffle(T, .10, 4300, .10, 7, 'bandpass', 3); } // le Double : la même phrase, rejouée en retard de l'autre côté
    else { if (k === 0) for (const [x, p] of [[0, 0], [1, 4], [7, 2]]) V('flute', D(4, 2) + x, T, u * N / 4 * .8, .034, { a: u * 1.4, r: 1, rv: 1, p, f: 1 }); if (k === N - 6) souffle(T, .16, 5200, 1.1, .5, 'highpass', 2, 0, .8); if (k % 5 === 2 && bar & 1) I.platre(D(k + bar, 2), T, 1.4, .07, { p: k & 4 ? 0 : 4 }); } // le Blanc : du verre qui frotte, un souffle qui efface
  },
  nuit(k, bar, T, u) {
    const N = R.n, i = bar % 4; acc = [0, 0, 5 % R.g.length, 0][i]; if (k === 0) { peau(T, .30, 46); I.corde(D(acc, 0), T, u * N / 4 * .95, .075, { a: u, r: 1, fc: 1300, p: 1 }); I.corde(D(acc + 2, 1), T, u * N / 4 * .95, .045, { a: u * 1.2, r: 1, fc: 1300, p: 3 }); if (ref < .5 && i !== 3) I.corde(D(0, 1) + 1, T + u, u * N / 4 * .7, .035, { a: u, r: 1.2, fc: 1100, p: i & 1 ? 0 : 4, vib: 1 }); } if (k === 2) peau(T, .18, 42);
    if (ref > .5) { if (k === 0) nappe(serre(ac(0)).slice(0, 3), T, u * N / 4, .036, { fc: 1100 }); if ((bar >> 2) % 2 === 0) joue(R.A[i], k, (m, d) => I.platre(D(m) + (D(m) < 66 ? 12 : 0), T, d * u / 4, .085)); } else if (k === (N >> 1) && i === 2) { I.platre(D(4, 2), T, 2, .06, { p: 0 }); I.platre(D(4, 2) + 1, T + .05, 2, .05, { p: 4 }); } if (k === N - 2 && i === 1) souffle(T, .07, 900, 3.2, 4, 'bandpass', bar & 4 ? 0 : 4, 300, 1.2);
  },
  traque(k, bar, T, u) {
    const N = R.n, h = bar % 8, x = h >> 1; acc = 0; if (k % 4 === 0) peau(T, k ? .34 : .5, k ? 62 : 48); if (k % 4 === 3) peau(T, .2, 78); balai(T, k & 1 ? .02 : .035); if (k % 2 === 0) I.basse(D(0, -1 + (R.t < 46 ? 1 : 0)) + (k === N - 2 ? 1 : 0), T, u * .26, .26);
    I.corde(D(0, 1) + x, T, u * .20, .075, { a: .006, r: .05, p: 3, fc: 2600 }); I.corde(D(0, 1) + x + (k & 1 ? 1 : 6), T, u * .20, .06, { a: .006, r: .05, p: 1, fc: 2600 }); if (h === 7 && k === 0) { souffle(T, .16, 900, 1.6, 1.5, 'bandpass', 2, 4200, 1.2); choeur([D(0, 1), D(0, 1) + 1], T, u * 2, .09); }
  },
  victoire(k, bar, T, u) {
    const N = R.n, i = bar % 4, o = (bar / 4 | 0) % 2, c = ac(acc = [0, 3, 5, 4][i] % R.g.length); if (k === 0) { peau(T, .44, 50); I.basse(D(acc, acc > 3 ? -1 : 0), T, u * N / 4 * .8, .28); choeur(serre(c).slice(0, 3).map(m => m + 12), T, u * N / 4 * .95, .085); nappe(serre(c), T, u * N / 4, .04, { a: .1, fc: 1500 }); I.platre(c[2] + 24, T, 2, .08); } if (k === N / 2) peau(T, .24, 66);
    if (k % 2 === 0) I.bois(c[[0, 1, 2, 3, 2, 1][(k >> 1) % 6]] + (c[0] < 50 ? 24 : 12), T, .4, .07, { p: k & 2 ? 0 : 4 }); joue(R[o ? 'B' : 'A'][i], k, (m, d) => { const x = D(m) + (D(m) < 62 ? 12 : 0); I.violon(x, T, d * u / 4, .19); I.flute(x + 12, T, d * u / 4, .07, { p: 2 }); });
  }
};
const VIT = { calme: 0, nuit: 0, victoire: 0, combat: 1, traque: 1, colosse: 2 }, LONG = { muet: 60, nuit: 52, victoire: 96 };
let tait = -9, cedeT = 0;
function entre(s) {
  const de = sec, t = C.currentTime; if (B) ferme(B, s === 'combat' || s === 'traque' || s === 'colosse' ? .12 : 1.6); B = bus(); sec = s; G.gain.setTargetAtTime(NIV * (s === 'colosse' ? .64 : s === 'victoire' ? .78 : 1), Math.max(t + .05, tait), .2); q = 0; muetJ = 0; TP = t + (s === 'colosse' ? 2.2 : .06); /* un vrai silence avant un Porteur ou un grand gardien */ if (s === 'calme') { tour = Math.floor(Math.random() * 3) * 4 % TOURS.length; if (typeof TOURS[tour] === 'number') tour++; muetJ = de && de !== 'nuit' && de !== 'traque' ? t + 7 : 0; }
  if (s === 'nuit' && de !== 'traque') { [12, 10, 9, 7, 4, 2, 0].forEach((m, i) => I.platre(D(0, 1) + m, t + .05 + i * .22, 2.6, .10 - i * .008, { p: i % 5 })); peau(t + 1.6, .5, 40); souffle(t, .10, 2600, 3.4, .7, 'bandpass', 2, 240, .4); TP = t + 3.2; } // le jour tombe
  if ((de === 'nuit' || de === 'traque') && s === 'calme') { [0, 4, 3, 1, 2, 4, 7].forEach((m, i) => { I.flute(D(m, 1), t + .1 + i * .34, i > 4 ? 1.6 : .6, .13); I.platre(D(m, 2), t + .1 + i * .34, 1.6, .05); }); nappe(serre(ac(0)), t + 1.2, 4, .05); muetJ = t + 12; } // l'aube : le thème, enfin fini
}
export const MU = {
  ouvre(c, reg, sortie, reverb) {
    if (C === c) return; C = c; tait = -9; cedeT = 0; REGM = reg; R = CTR[reg] || CTR[1]; vifs = bruits = 0; sec = ''; B = null; for (const [n, a] of Object.entries({ scie: Array.from({ length: 18 }, (_, i) => 1 / (i + 1)), flute: [1, .3, .14, .05, .02], bois: [1, 0, .06, .3, 0, 0, 0, .03, 0, .07], platre: [1, .06, .16, 0, .07, 0, .03], pince: [1, .6, .5, .36, .2, .22, .1, .12], voix: [1, .7, .35, .5, .3, .08, .05, .1, .12], basse: [.75, 1, .8, .6, .42, .26, .15, .08], peau: [1, .5, .42, .26, .14] })) W[n] = C.createPeriodicWave(new Float32Array(a.length + 1), new Float32Array([0, ...a]));
    bru = C.createBuffer(1, C.sampleRate * 2.2 | 0, C.sampleRate); const d = bru.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; G = C.createGain(); G.gain.value = NIV; G.connect(sortie); LP = C.createBiquadFilter(); LP.type = 'lowpass'; LP.frequency.value = 15000; LP.Q.value = .3; LP.connect(G); REV = C.createGain(); REV.gain.value = NIV * 1.1; REV.connect(reverb || sortie); const l = C.createOscillator(); l.frequency.value = 5.1; lfo = C.createGain(); lfo.gain.value = 9; l.connect(lfo); l.start();
  },
  mode(m) { if (m !== veut) { veut = m; tV = C ? C.currentTime : 0; } }, refuge(v) { ref = v ? 1 : 0; },
  cale(n) { if (!R) return n; const x = Math.round(n); for (let e = 0; e < 4; e++) for (const s of [-e, e]) if (R.g.includes(((x + s - R.t) % 12 + 12) % 12)) return x + s; return n; },
  degre(i, o = 1) { return R ? D(i, o + (R.t < 46 ? 1 : 0)) : 62 + i; },
  etouffe() { if (!C) return; const f = LP.frequency, t = C.currentTime; f.cancelScheduledValues(t); f.setTargetAtTime(500, t, .03); f.setTargetAtTime(15000, t + .45, .4); },
  cede() { if (!C) return; const t = C.currentTime; if (t < tait + 3 || t < cedeT) return; cedeT = t + .09; const n = NIV * (sec === 'colosse' ? .64 : sec === 'victoire' ? .78 : 1); G.gain.cancelScheduledValues(t); G.gain.setTargetAtTime(n * .5, t, .012); G.gain.setTargetAtTime(n, t + .13, .13); },
  retient(s) { if (!C) return; const t = C.currentTime; tait = t + s; for (const [g, v] of [[G.gain, NIV], [REV.gain, NIV * 1.1]]) { g.cancelScheduledValues(t); g.setTargetAtTime(.0001, t, .09); g.setTargetAtTime(v, t + s, .9); } },
  tic() {
    if (!C) return; const now = C.currentTime; if (veut !== sec) { const doux = (sec === 'combat' || sec === 'traque') && (veut === 'calme' || veut === 'nuit'), mini = doux ? 3.2 : sec === 'victoire' && veut === 'calme' ? 14 : 0; if (now - tV >= mini) entre(veut); } if (now < muetJ) return; if (TP < now - .3) TP = now + .03;
    for (let g = 0; g < 12 && TP < now + LA; g++) { const bpm = LONG[sec] || R.v[VIT[sec]], u = 60 / bpm, k = q % R.n, s = P[sec](k, q / R.n | 0, TP, u); if (s) { muetJ = now + s; q = 0; return; } q++; TP += u / 4; }
  },
  get etat() { return { sec, vifs, bruits, tour }; }
};
