// son.js : tout est synthétisé. Rien n'est créé avant le premier toucher (iPhone).
let ctx = null, sortie, effets, nappes, echo, bruitBuf;
let coupe = false, voulue = null, nappe = null, voix = 0;
const dernier = {};
// intervalle minimal (ms) entre deux sons du même nom ; au-delà de MAX_VOIX les petits sons sont ignorés
const ECART = { coup: 70, lame: 70, tir: 70, critique: 110, feu: 110, glace: 110, ombre: 120, foi: 140, soin: 180, bouclier: 160, mort: 130, invoque: 160, pas: 150, pasPierre: 150, parole: 90, or: 90, elan: 250 };
const MAX_VOIX = 14;

function cree() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC({ latencyHint: 'interactive' });
  const sr = ctx.sampleRate;
  sortie = ctx.createGain(); sortie.gain.value = coupe ? 0 : 0.85;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.2;
  sortie.connect(comp); comp.connect(ctx.destination);
  effets = ctx.createGain(); effets.gain.value = 1.3; effets.connect(sortie);
  nappes = ctx.createGain(); nappes.gain.value = 0.2; nappes.connect(sortie);
  // bruit réutilisé
  bruitBuf = ctx.createBuffer(1, sr * 2, sr);
  const b = bruitBuf.getChannelData(0);
  for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
  // salle de pierre : 2,6 s, aigus qui s'éteignent les premiers
  const n = Math.floor(sr * 2.6), imp = ctx.createBuffer(2, n, sr);
  for (let k = 0; k < 2; k++) {
    const d = imp.getChannelData(k); let p = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n, a = 0.7 - 0.62 * u;
      p += a * ((Math.random() * 2 - 1) - p);
      d[i] = p * (1 - u) * (1 - u) * (1 - u);
    }
  }
  echo = ctx.createConvolver(); echo.buffer = imp;
  const ge = ctx.createGain(); ge.gain.value = 0.75; echo.connect(ge); ge.connect(sortie);
  return true;
}

// ------- briques : chaque son passe par un canal {entree} avec panoramique et envoi d'écho
function canal(pan, force, reverb, duree) {
  const g = ctx.createGain(); g.gain.value = force;
  let s = g;
  if (ctx.createStereoPanner) { s = ctx.createStereoPanner(); s.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(s); }
  s.connect(effets);
  const e = ctx.createGain(); e.gain.value = reverb; s.connect(e); e.connect(echo);
  voix++;
  setTimeout(() => { voix--; g.disconnect(); s.disconnect(); e.disconnect(); }, duree * 1000 + 250);
  return g;
}
function env(g, t, vol, att, dur) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + att);
  g.gain.exponentialRampToValueAtTime(0.0001, t + att + dur);
}
function ton(c, t, f0, f1, dur, vol, type = 'sine', att = 0.004) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  env(g, t, vol, att, dur); o.connect(g); g.connect(c); o.start(t); o.stop(t + att + dur + 0.05);
}
function souffle(c, t, filtre, f0, f1, q, dur, vol, att = 0.002) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = bruitBuf; s.loop = true;
  f.type = filtre; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + att + dur);
  env(g, t, vol, att, dur); s.connect(f); f.connect(g); g.connect(c); s.start(t, Math.random() * 1.5); s.stop(t + att + dur + 0.05);
}
function cloche(c, t, f, dur, vol) {
  [[1, 1], [2.02, 0.5], [2.76, 0.35], [5.4, 0.14]].forEach(([m, v]) => ton(c, t, f * m, f * m, dur / (0.6 + m * 0.4), vol * v, 'sine', 0.003));
}

// nom : [durée, écho, volume, fonction(canal, temps, hauteur légèrement variable)]
const SONS = {
  coup: [0.25, 0.1, 0.6, (c, t, h) => { ton(c, t, 170 * h, 60, 0.12, 0.9); souffle(c, t, 'lowpass', 1400 * h, 300, 0.7, 0.08, 0.6); }],
  lame: [0.3, 0.12, 0.45, (c, t, h) => { souffle(c, t, 'bandpass', 5200 * h, 1800, 1.4, 0.1, 0.8); ton(c, t + 0.01, 2100 * h, 1900 * h, 0.14, 0.12, 'triangle'); ton(c, t, 200, 90, 0.07, 0.4); }],
  critique: [0.6, 0.3, 0.75, (c, t, h) => { ton(c, t, 230 * h, 45, 0.26, 1); souffle(c, t, 'highpass', 2200, 900, 0.7, 0.14, 0.7); ton(c, t + 0.02, 1480 * h, 1400 * h, 0.35, 0.16, 'triangle'); }],
  tir: [0.25, 0.12, 0.4, (c, t, h) => { souffle(c, t, 'bandpass', 900 * h, 3600, 2, 0.11, 0.8, 0.012); ton(c, t, 520 * h, 240, 0.07, 0.3, 'triangle'); }],
  feu: [0.7, 0.2, 0.55, (c, t, h) => { souffle(c, t, 'lowpass', 500, 2600 * h, 0.8, 0.16, 0.7, 0.05); souffle(c, t + 0.12, 'lowpass', 1800, 180, 0.7, 0.4, 0.8); ton(c, t + 0.1, 110, 50, 0.3, 0.5); }],
  glace: [0.7, 0.4, 0.4, (c, t, h) => { [2637, 3136, 3951].forEach((f, i) => ton(c, t + i * 0.035, f * h, f * h * 0.98, 0.32, 0.22, 'sine', 0.002)); souffle(c, t, 'highpass', 6500, 4000, 0.7, 0.16, 0.4); }],
  ombre: [0.9, 0.5, 0.5, (c, t, h) => { ton(c, t, 146 * h, 98, 0.6, 0.45, 'sawtooth', 0.12); ton(c, t, 155 * h, 92, 0.6, 0.35, 'triangle', 0.12); souffle(c, t, 'bandpass', 300, 900, 3, 0.4, 0.5, 0.15); }],
  foi: [1.1, 0.6, 0.4, (c, t) => { [392, 587, 784].forEach((f, i) => ton(c, t + i * 0.03, f, f, 0.8, 0.3, 'triangle', 0.05)); }],
  soin: [0.9, 0.5, 0.38, (c, t) => { [440, 554, 659].forEach((f, i) => ton(c, t + i * 0.08, f, f, 0.45, 0.32, 'sine', 0.03)); }],
  bouclier: [0.6, 0.3, 0.45, (c, t, h) => { ton(c, t, 320 * h, 300 * h, 0.35, 0.4, 'triangle'); ton(c, t, 803 * h, 790 * h, 0.25, 0.2); souffle(c, t, 'bandpass', 1200, 700, 2, 0.12, 0.4); }],
  mort: [1.0, 0.5, 0.6, (c, t, h) => { ton(c, t, 150 * h, 38, 0.5, 0.8); souffle(c, t + 0.05, 'lowpass', 900, 120, 0.7, 0.55, 0.6, 0.03); }],
  invoque: [0.9, 0.5, 0.45, (c, t, h) => { ton(c, t, 70, 190 * h, 0.5, 0.6, 'triangle', 0.1); for (let i = 0; i < 4; i++) souffle(c, t + 0.1 + i * 0.07, 'bandpass', 1500 + i * 300, 1200, 6, 0.04, 0.6); }],
  de: [0.8, 0.2, 0.55, (c, t) => { [0, 0.09, 0.2, 0.27, 0.41, 0.5].forEach((d, i) => { souffle(c, t + d, 'bandpass', 2400 - i * 130, 1500, 4, 0.035, 0.9 - i * 0.1); ton(c, t + d, 420 - i * 18, 260, 0.04, 0.4 - i * 0.04, 'triangle'); }); }],
  de20: [2.4, 0.7, 0.55, (c, t) => { cloche(c, t, 294, 1.8, 0.4); [587, 740, 880, 1175].forEach((f, i) => ton(c, t + 0.08 + i * 0.07, f, f, 0.8, 0.2, 'triangle')); }],
  de1: [1.4, 0.5, 0.6, (c, t) => { ton(c, t, 196, 92, 0.7, 0.4, 'sawtooth', 0.02); ton(c, t, 185, 87, 0.7, 0.35, 'triangle', 0.02); souffle(c, t, 'lowpass', 700, 100, 0.7, 0.4, 0.5); }],
  clic: [0.08, 0.03, 0.3, (c, t) => { ton(c, t, 760, 480, 0.03, 0.5, 'triangle', 0.001); souffle(c, t, 'highpass', 3000, 2500, 0.7, 0.015, 0.3); }],
  choix: [0.4, 0.25, 0.4, (c, t) => { ton(c, t, 294, 294, 0.2, 0.4, 'triangle'); ton(c, t + 0.07, 440, 440, 0.25, 0.35, 'triangle'); }],
  pret: [0.8, 0.4, 0.45, (c, t) => { ton(c, t, 147, 147, 0.4, 0.5, 'triangle'); ton(c, t + 0.1, 220, 220, 0.5, 0.4, 'triangle'); souffle(c, t, 'lowpass', 800, 200, 0.7, 0.08, 0.6); }],
  butin: [1.0, 0.45, 0.42, (c, t) => { [440, 587, 659, 880].forEach((f, i) => ton(c, t + i * 0.06, f, f, 0.45, 0.28, 'triangle')); souffle(c, t, 'highpass', 5000, 7000, 0.7, 0.2, 0.15, 0.05); }],
  niveau: [1.8, 0.6, 0.45, (c, t) => { [294, 440, 587, 880].forEach((f, i) => ton(c, t + i * 0.11, f, f, 0.9, 0.3, 'triangle', 0.02)); ton(c, t, 73, 73, 1.2, 0.5, 'triangle', 0.05); }],
  victoire: [3.6, 0.8, 0.45, (c, t) => { [[0, 147], [0, 220], [0.35, 294], [0.7, 349], [1.05, 440], [1.4, 587]].forEach(([d, f]) => ton(c, t + d, f, f, 1.8, 0.26, 'triangle', 0.05)); cloche(c, t + 1.4, 294, 2, 0.22); }],
  defaite: [3.8, 0.9, 0.5, (c, t) => { [[0, 294], [0.5, 277], [1.0, 220], [1.6, 147]].forEach(([d, f]) => ton(c, t + d, f, f * 0.985, 1.6, 0.32, 'triangle', 0.06)); ton(c, t + 1.6, 73, 55, 2, 0.5, 'triangle', 0.1); }],
  boss: [3.6, 0.9, 0.6, (c, t) => { cloche(c, t, 98, 3, 0.5); ton(c, t, 58, 41, 1.6, 0.7, 'sine', 0.01); ton(c, t + 0.25, 104, 98, 2, 0.2, 'sawtooth', 0.6); souffle(c, t, 'lowpass', 400, 80, 0.7, 1.4, 0.5); }],
  // exploration
  pas: [0.16, 0.02, 0.2, (c, t, h) => { souffle(c, t, 'lowpass', 620 * h, 240, 0.7, 0.06, 0.8, 0.006); souffle(c, t + 0.035, 'bandpass', 1900 * h, 1300, 1.2, 0.04, 0.22, 0.008); }],
  pasPierre: [0.2, 0.22, 0.2, (c, t, h) => { ton(c, t, 190 * h, 95, 0.05, 0.5, 'sine', 0.002); souffle(c, t, 'bandpass', 1500 * h, 800, 1.6, 0.035, 0.7); souffle(c, t + 0.05, 'highpass', 3200 * h, 2600, 0.7, 0.03, 0.1, 0.006); }],
  porte: [1.3, 0.45, 0.5, (c, t, h) => { ton(c, t, 210 * h, 330 * h, 0.4, 0.09, 'sawtooth', 0.12); ton(c, t + 0.3, 290 * h, 205 * h, 0.3, 0.06, 'sawtooth', 0.08); souffle(c, t, 'bandpass', 500, 900, 5, 0.5, 0.4, 0.1); ton(c, t + 0.72, 105, 48, 0.25, 0.9); souffle(c, t + 0.72, 'lowpass', 900, 200, 0.7, 0.12, 0.6); }],
  herse: [2.0, 0.6, 0.55, (c, t, h) => { for (let i = 0; i < 8; i++) { const d = i * 0.13; souffle(c, t + d, 'bandpass', 2100 * h, 1500, 5, 0.05, 0.7); ton(c, t + d, 640 * h + i * 14, 610 * h, 0.07, 0.12, 'triangle', 0.002); } souffle(c, t, 'lowpass', 260, 420, 0.8, 0.95, 0.5, 0.1); ton(c, t + 1.12, 88, 40, 0.45, 1); souffle(c, t + 1.12, 'bandpass', 1400, 500, 1, 0.2, 0.5); }],
  arrivee: [2.6, 0.75, 0.38, (c, t) => { ton(c, t, 73, 73, 1.7, 0.5, 'triangle', 0.25); [147, 220, 330].forEach((f, i) => ton(c, t + 0.12 + i * 0.16, f, f, 1.3, 0.2, 'triangle', 0.12)); souffle(c, t, 'bandpass', 260, 520, 1.5, 1.2, 0.3, 0.4); }],
  trouve: [1.1, 0.5, 0.36, (c, t) => { [330, 494, 740].forEach((f, i) => ton(c, t + i * 0.09, f, f, 0.55, 0.28, 'triangle', 0.008)); souffle(c, t, 'bandpass', 1300, 2200, 2, 0.12, 0.3, 0.02); }],
  or: [0.6, 0.25, 0.32, (c, t, h) => { [0, 0.06, 0.15].forEach((d, i) => { const f = (2350 + i * 410) * h; ton(c, t + d, f, f * 0.995, 0.16, 0.24, 'sine', 0.001); ton(c, t + d, f * 1.51, f * 1.5, 0.08, 0.1, 'sine', 0.001); souffle(c, t + d, 'highpass', 5000, 4200, 0.7, 0.015, 0.25); }); }],
  parole: [0.4, 0.15, 0.24, (c, t, h) => { [0, 0.085, 0.18].forEach((d, i) => { const f = 135 * h * (1 + (Math.random() - 0.5) * 0.18); ton(c, t + d, f, f * 0.9, 0.06, 0.32, 'triangle', 0.012); ton(c, t + d, f * 4, f * 3.4, 0.05, 0.13, 'sine', 0.012); souffle(c, t + d, 'bandpass', 900 + i * 260, 700, 4, 0.05, 0.3, 0.01); }); }],
  elan: [0.6, 0.25, 0.32, (c, t, h) => { souffle(c, t, 'bandpass', 380 * h, 1500, 1.4, 0.2, 0.7, 0.14); ton(c, t, 98, 165 * h, 0.22, 0.4, 'triangle', 0.08); }],
};

// ------- nappes : graves tenus + harmoniques audibles sur haut-parleur, vent, détails rares
const NAPPES = {
  0: { notes: [73.4, 110, 146.8], coupe: 420, vent: 0.10, rare: 'vent' },
  1: { notes: [73.4, 110, 174.6], coupe: 480, vent: 0.08, rare: 'pierre' },
  2: { notes: [65.4, 98, 155.6], coupe: 380, vent: 0.06, rare: 'goutte' },
  3: { notes: [69.3, 103.8, 146.8], coupe: 560, vent: 0.13, rare: 'marteau' },
  // guilde : feu, voix sourdes, bois ; dehors : vent, corbeaux lointains, chaîne
  guilde: { notes: [73.4, 110, 164.8], coupe: 340, vent: 0.03, rare: 'foyer', rythme: [0.12, 0.5] },
  dehors: { notes: [73.4, 98, 146.8], coupe: 300, vent: 0.2, rare: 'plaine', rythme: [2.2, 4.5] },
  combat: { notes: [73.4, 110, 116.5], coupe: 520, vent: 0.05, pouls: 0.62, motif: [1, 0, 0.5, 0, 0.8, 0, 0.5, 0.4] },
  boss: { notes: [58.3, 87.3, 92.5, 123.5], coupe: 640, vent: 0.08, pouls: 0.48, motif: [1, 0.5, 0, 0.8, 0.5, 0, 1, 0.6] },
};
function demarre(cle) {
  const N = NAPPES[cle], t = ctx.currentTime;
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1, t + (N.pouls ? 1.2 : 3.5));
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = N.coupe; f.Q.value = 0.8;
  const e = ctx.createGain(); e.gain.value = 0.5;
  f.connect(g); g.connect(nappes); g.connect(e); e.connect(echo);
  const src = [], noeuds = [g, f, e];
  const lent = (hz, prof, cible) => {
    const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.value = hz; a.gain.value = prof;
    o.connect(a); a.connect(cible); o.start(t); src.push(o); noeuds.push(a);
  };
  lent(0.05, N.coupe * 0.35, f.frequency);
  N.notes.forEach((n, i) => [-5, 6].forEach((d) => {
    const o = ctx.createOscillator(), a = ctx.createGain();
    o.type = i ? 'sawtooth' : 'triangle'; o.frequency.value = n; o.detune.value = d;
    a.gain.value = i ? 0.09 / i : 0.22; o.connect(a); a.connect(f); o.start(t); src.push(o); noeuds.push(a);
    if (d > 0) lent(0.07 + i * 0.023, a.gain.value * 0.5, a.gain);
  }));
  const v = ctx.createBufferSource(), vf = ctx.createBiquadFilter(), vg = ctx.createGain();
  v.buffer = bruitBuf; v.loop = true; vf.type = 'bandpass'; vf.frequency.value = 420; vf.Q.value = 1.2; vg.gain.value = N.vent;
  v.connect(vf); vf.connect(vg); vg.connect(g); v.start(t); src.push(v); noeuds.push(vf, vg);
  lent(0.09, 180, vf.frequency);

  let pas = 0, suite = t + 0.8;
  const horloge = setInterval(() => {
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    if (suite < now) suite = now + 0.05; // retour d'arrière-plan : on ne rattrape rien
    while (suite < now + 0.45) {
      if (N.pouls) {
        const m = N.motif[pas++ % N.motif.length];
        if (m) { ton(g, suite, 96, 48, 0.2, 0.5 * m); souffle(g, suite, 'lowpass', 700, 200, 0.7, 0.05, 0.25 * m); }
        suite += N.pouls / 2;
      } else {
        const r = N.rare;
        if (r === 'goutte') { const h = 900 + Math.random() * 900; ton(g, suite, h, h * 1.5, 0.07, 0.12); }
        if (r === 'pierre') ton(g, suite, 90, 60, 0.5, 0.22, 'triangle', 0.02);
        if (r === 'marteau') { ton(g, suite, 1250, 1220, 0.25, 0.04, 'triangle'); ton(g, suite + 0.55, 1250, 1220, 0.25, 0.03, 'triangle'); }
        if (r === 'vent') souffle(g, suite, 'bandpass', 300, 600, 3, 2.5, 0.18, 1.5);
        if (r === 'foyer') {
          souffle(g, suite, 'highpass', 1800 + Math.random() * 2600, 1500, 0.8, 0.02, 0.12 + Math.random() * 0.2);
          const x = Math.random();
          if (x < 0.14) { // une phrase dite à la table d'à côté
            const b = 105 + Math.random() * 85, k = 3 + Math.floor(Math.random() * 4);
            for (let i = 0; i < k; i++) { const h = b * (0.92 + Math.random() * 0.2); ton(g, suite + i * 0.17, h, h * 0.9, 0.11, 0.1, 'triangle', 0.03); souffle(g, suite + i * 0.17, 'bandpass', 480, 380, 3, 0.09, 0.14, 0.03); }
          } else if (x < 0.18) { ton(g, suite, 130, 78, 0.09, 0.28); souffle(g, suite, 'bandpass', 700, 420, 3, 0.06, 0.25); }
          else if (x < 0.2) ton(g, suite, 235, 290, 0.35, 0.025, 'sawtooth', 0.12);
        }
        if (r === 'plaine') {
          const x = Math.random();
          if (x < 0.5) souffle(g, suite, 'bandpass', 260, 700, 2.5, 2.4, 0.3, 1.4);
          else if (x < 0.78) { const k = 2 + Math.floor(Math.random() * 2); for (let i = 0; i < k; i++) { const d = suite + i * 0.36; ton(g, d, 620, 470, 0.17, 0.035, 'sawtooth', 0.03); souffle(g, d, 'bandpass', 1250, 950, 4, 0.17, 0.14, 0.03); } }
          else for (let i = 0; i < 5; i++) { const d = suite + i * (0.09 + Math.random() * 0.05); souffle(g, d, 'bandpass', 2300 + Math.random() * 700, 1900, 7, 0.05, 0.16); ton(g, d, 860 + i * 45, 840, 0.09, 0.03, 'triangle', 0.002); }
        }
        suite += N.rythme ? N.rythme[0] + Math.random() * N.rythme[1] : 3.5 + Math.random() * 6;
      }
    }
  }, 150);
  return { cle, arrete(d) {
    clearInterval(horloge);
    const n = ctx.currentTime;
    g.gain.cancelScheduledValues(n); g.gain.setValueAtTime(g.gain.value, n); g.gain.linearRampToValueAtTime(0, n + d);
    src.forEach((s) => s.stop(n + d + 0.1));
    setTimeout(() => noeuds.forEach((x) => x.disconnect()), (d + 3) * 1000);
  } };
}
function accorde() {
  if (!ctx || ctx.state !== 'running') return;
  if ((nappe ? nappe.cle : null) === voulue) return;
  if (nappe) nappe.arrete(voulue === 'boss' || voulue === 'combat' ? 1 : 2.5);
  nappe = voulue === null ? null : demarre(voulue);
}

export const son = {
  // à appeler dans un geste (touchend, click) ; sans danger si on l'appelle souvent
  debloque() {
    try {
      if (!ctx && !cree()) return;
      if (ctx.state !== 'running') {
        const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate); s.connect(ctx.destination); s.start();
        const p = ctx.resume(); if (p && p.then) p.then(accorde, () => {});
      } else accorde();
    } catch (e) { /* le jeu continue sans son */ }
  },
  muet(b) {
    coupe = !!b;
    if (ctx) sortie.gain.setTargetAtTime(coupe ? 0 : 0.85, ctx.currentTime, 0.05);
  },
  joue(nom, { pan = 0, force = 1 } = {}) {
    const S = SONS[nom];
    if (!S || !ctx || coupe || ctx.state !== 'running') return;
    const now = performance.now(), ecart = ECART[nom];
    if (ecart && (now - (dernier[nom] || -1e9) < ecart || voix >= MAX_VOIX)) return;
    dernier[nom] = now;
    try {
      const h = 0.94 + Math.random() * 0.12;
      S[3](canal(pan, S[2] * Math.max(0, Math.min(1.5, force)), S[1], S[0]), ctx.currentTime + 0.005, h);
    } catch (e) { /* un son perdu ne casse rien */ }
  },
  ambiance(cle) {
    voulue = cle === null || cle === undefined || !NAPPES[cle] ? null : (typeof cle === 'number' ? cle : /^\d$/.test(cle) ? +cle : cle);
    try { accorde(); } catch (e) { /* idem */ }
  },
};
export default son;

// Safari coupe le contexte en arrière-plan : on le relance au retour, et au toucher suivant s'il refuse.
if (typeof document !== 'undefined') {
  const reveil = () => { if (ctx && ctx.state !== 'running') son.debloque(); };
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) { const p = ctx.suspend(); if (p) p.catch(() => {}); } else reveil();
  });
  document.addEventListener('touchend', reveil, { passive: true });
  document.addEventListener('click', reveil);
}
