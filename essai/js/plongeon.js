import { V3, REG, clamp, damp, wrap } from './core.js?v=0917f407';
import { sol } from './world.js?v=0917f407';
import { beant } from './hero.js?v=0917f407';
const a = V3(), b = V3(), V = 30, $ = i => document.getElementById(i), tact = () => document.body.classList.contains('tact');
let mans = false; addEventListener('gamepadconnected', () => mans = true); addEventListener('keydown', () => mans = false); const pad = () => mans;
const chute = (d, w = 16) => { const k = 46 - w; let t = d / 46 + k / 69 + .02; for (let i = 0; i < 6; i++) { const e = Math.exp(-1.5 * t); t = Math.max(.01, t - (46 * t - k * (1 - e) / 1.5 - d) / Math.max(1, 46 - k * e)); } return t; };
const OR = .4, TM = .7, TOT = .06;
export class Plongeon {
  constructor(j) {
    this.j = j; j.plg = this; this.ok = this.nP = this.lac = this.plein = 0; this.or = false; this.rates = 0; this.c = null; this.mot = ''; this.pret = false; this.f = null; this.te = 0; this.tS = -9; this.le = 0; this.nL = 0; this.p0 = V3(); this.att = false;
    const s = document.createElement('style'); s.textContent = '#plo{position:absolute;left:-50px;top:-50px;width:100px;height:100px;overflow:visible;opacity:0;color:#fff;will-change:transform}#plo.on{opacity:.8}#plo.ok{opacity:1;color:#19dcc9}#plo .p{transition:transform .13s}#plo.ok .p{transform:translateY(15px)}#plo .c{opacity:0}#plo.ok .c{opacity:1}#plt{position:absolute;left:0;top:0;opacity:0;white-space:nowrap;pointer-events:none;font:800 16px Syne,sans-serif;color:#fff8ea;-webkit-text-stroke:4px #14111c;paint-order:stroke fill}#plo.or{opacity:1;color:#ffb52e}#plo.or .p{transform:translateY(19px) scale(1.25)}#plo.or .c{opacity:1;r:9px}#plo .an{opacity:0;fill:none;stroke:currentColor;stroke-width:4}#plo.chu .an{opacity:.9}#tac #tE.lache{background:#ffb52e!important;border-color:#fff;color:#1a1020;font-weight:700;text-shadow:none;box-shadow:0 0 0 12px #ffb52e77}#tac #tE.tenir{background:#19dcc9e6!important;border-color:#fff;color:#0d0c24;font-weight:700;text-shadow:none;box-shadow:0 0 0 7px #19dcc966}'; document.head.append(s);
    const e = document.createElement('div'); e.innerHTML = '<svg id="plo" viewBox="-50 -50 100 100">' + [0, 90, 180, 270].map(r => `<g transform="rotate(${r})"><path class="p" d="M0-26L-9-42L9-42Z" fill="currentColor" stroke="#0d0c24" stroke-width="4" stroke-linejoin="round" paint-order="stroke"/></g>`).join('') + '<circle class="an" r="40"/><circle class="c" r="5" fill="currentColor" stroke="#0d0c24" stroke-width="3"/></svg><div id="plt"></div>'; this.v = e.firstChild; this.x = e.lastChild; this.an = this.v.querySelector('.an'); { const o = document.createElement('button'), l = () => o.textContent = 'Aide au piqué : ' + (this.leger ? 'légère' : 'forte'); o.className = 'nu'; o.id = 'pA'; o.onclick = () => { j.S.opt.p = this.leger ? 0 : 1; j.vu.garde(); l(); }; const q = $('pC'); if (q) q.after(o); setTimeout(l); } $('hud').append(this.v, this.x);
  }
  sauve(S) { S.plg = this.ok; S.plP = this.nP; } charge(S) { this.ok = S.plg | 0; this.nP = S.plP | 0; }
  get leger() { return !!(this.j.S && this.j.S.opt && this.j.S.opt.p); }
  cone() { return this.leger ? .7 : this.rates > 1 ? 1.6 : 1.15; }
  juge(f, tol = 1) {
    const h = this.j.h, p = h.pos, q = f.plongee ? f.plongee() : undefined; if (q) return q; this.point(f, a); const H = p.y - Math.max(sol(p.x, p.z), h.sup ? h.sup.c.y : -99, 0), D = p.y - a.y, d = Math.hypot(a.x - p.x, a.z - p.z); if (H < 3.1 || D < (f.co ? 1.5 : 3)) return 'Plus haut';
    const r = (V * Math.max(chute(D), TM - .1) * .82 + 1.5) * (this.leger ? .6 : 1); if (d > r * tol) return d < V * chute(9) * .82 + 1.5 ? 'Plus haut' : 'Plus près'; const I = this.j.I, y = I.mag > .3 ? Math.atan2(I.wx, I.wz) : h.yaw; /* le pouce et le corps, tous deux : jamais une chute en arrière */ const g = Math.atan2(a.x - p.x, a.z - p.z), c = this.cone() + (tol > 1 ? .15 : 0); return d > 1.3 && (Math.abs(wrap(g - y)) > c || Math.abs(wrap(g - h.yaw)) > c) ? 'Tourne-toi' : '';
  }
  point(f, o) { const p = this.j.h.pos; f.centre(o); if (f.co) return o; o.y = f.pos.y; const x = p.x - o.x, z = p.z - o.z, L = Math.hypot(x, z), k = Math.min(L, (f.r || 1) * .8) / (L || 1); o.x += x * k; o.z += z * k; return o; }
  bon(f) { return !f.mort && !f.gene && !f.leger && f.et !== 'nait' && (f === this.la || (f.co ? (beant(f) || f.plongee && f.plongee() !== undefined) && !(f.tre > 0) : this.j.foes.includes(f))); }
  larme() { const B = this.j.boss, s = B && B.et === 'combat' && B.s3 && B.s3[0]; if (!s || !(s.voile > 0) || !B.larme) return null; const o = B.larme(); if (!o) return null; const l = this.la || (this.la = { pos: V3(), r: 2.5, plongee: () => '', centre(q) { return q.copy(this.pos); } }); l.pos.copy(o.p); return l; }
  choisit() {
    const j = this.j, h = j.h, I = j.I, p = h.pos; if (h.et === 'mort' || h.gr || j.cine || h.lance > 0 || h.dansC && h.dansC.dos) return null; const s = I.mag > .3 ? I.wx / I.mag : Math.sin(h.yaw), k = I.mag > .3 ? I.wz / I.mag : Math.cos(h.yaw); let m = null, q0 = 1e9;
    const L = j.cibles(), la = this.larme(); if (la) L.push(la); for (const f of L) { if (!this.bon(f)) continue; f.centre(a); const x = a.x - p.x, z = a.z - p.z, d = Math.hypot(x, z), be = f.plongee && f.plongee() !== undefined; if (d > (be ? 30 : 17) || p.y - a.y > 45 || a.y - p.y > 14 || h.surSol && !be) continue; const q = (d + 2) * (1.7 - (d > 1 ? (x * s + z * k) / d : 1)) * (f === this.c ? .7 : 1) * (be ? .6 : 1); if (q < q0) { q0 = q; m = f; } } return m;
  }
  ordre() {
    const j = this.j, h = j.h, I = j.I, p = h.pos; this.c = h.et === 'pique' ? this.c : this.choisit(); if (h.et !== 'pique') { const m = this.c ? this.juge(this.c, this.pret ? 1.15 : 1) : ''; this.pret = !!this.c && !m; this.mot = m; }
    if (this.f) { if (h.et === 'pique') { const R = this.reste(); this.or = R < OR; if (!I.esqH) { if (!this.lac) { if (h.tPi < .14) { this.f = this.vue = null; this.note(false, 'Tiens pour plonger'); return; } this.lac = 1; if (R < OR + TOT) { this.plein = h.pqP = 1; j.snd.anneau(4); j.vib(25, .6); } } I.esqH = true; } } return; }
    if (h.et === 'pique') { if (!I.esqH && h.tPi < .2) h.mot('Tiens pour plonger'); return; }
    if (I.esq && !h.surSol && !h.gr && h.et !== 'mur' && h.et !== 'mort') { const H = p.y - Math.max(sol(p.x, p.z), 0); if (H < (h.lance > 0 ? 1.4 : 3)) { if (!(h.vel.y < 0 && H < 2)) h.mot('Plus haut'); } else this.att = true; }
    if (this.att && !I.esqH) { this.att = false; if (!h.surSol) h.mot('Tiens pour plonger'); }
  }
  reste() { const h = this.j.h, f = this.f, l = f.co || f.pos.y - sol(f.pos.x, f.pos.z) > 2.5 ? (f.r || 1) + 1.3 : 0; return chute(Math.max(.05, h.pos.y - this.point(f, b).y - l), -h.vel.y); }
  lance() {
    const j = this.j, h = j.h; this.att = this.or = false; this.dm = this.t = this.lac = this.plein = h.pqP = 0; this.n0 = h.nPq || 0; this.vue = this.c; if (h.lance > 0) { this.vue = null; return; } if (!this.c) return; if (!this.pret) { h.mot(this.mot); return; }
    this.f = this.c; this.p0.copy(this.f.pos || this.f.centre(b)); /* de près, un élan vers le haut avant de tomber : le corps le dit, et le doigt a son moment */ const q = this.f, l = q.co || q.pos.y - sol(q.pos.x, q.pos.z) > 2.5 ? (q.r || 1) + 1.3 : 0, D = Math.max(.5, h.pos.y - this.point(q, b).y - l), e = 1 - Math.exp(-1.5 * TM); h.vel.y = clamp((46 * TM - D) * 1.5 / e - 46, -16, 15);
  }
  rebond() {
    const j = this.j, h = j.h, I = j.I, f = this.vue || this.c, v = h.vel; if (!f || f.mort || h.lance > 0) return; f.centre(b); const x = b.x - h.pos.x, z = b.z - h.pos.z, L = Math.hypot(x, z) || 1; if (L > 20 || I.mag > .5 && (I.wx * x + I.wz * z) / (L * I.mag) < -.3) return;
    const k = Math.min(5, L * .8) / L; h.et = 'air'; h.dore = false; h.tPi = 0; v.set(x * k, 9, z * k); h.vit = 9; h.pqS = .3; h.bat = .3; h.tasse(3); j.snd.aile(); h.vol = Math.max(h.vol, 1);
  }
  aimante(dt) {
    const f = this.f, j = this.j, h = j.h, p = h.pos, v = h.vel, I = j.I; if (!f) return false; if (f.mort) { this.f = null; return false; } this.t += dt; this.point(f, b); const T = Math.max(.05, chute(Math.max(.1, p.y - b.y), -v.y)); a.set(b.x - p.x, 0, b.z - p.z); const L = a.length();
    this.dm = I.mag > .8 && L > 3 && I.wx * a.x + I.wz * a.z < -.75 * I.mag * L ? this.dm + dt : 0; if (this.dm > .3) { this.f = this.vue = null; return false; }
    if (L > .3) h.yaw += clamp(wrap(Math.atan2(a.x, a.z) - h.yaw), -11 * dt, 11 * dt); a.multiplyScalar(1 / T); const l = a.length(); if (l > V) a.multiplyScalar(V / l); const g = T < .15 ? 3 : this.leger && this.t > .3 ? 4 : 16; /* l'aide agit au départ, presque plus à la fin */ v.x = damp(v.x, a.x, g, dt); v.z = damp(v.z, a.z, g, dt);
    f.centre(b); if (this.t > .1 && (f.co || f.pos.y - sol(f.pos.x, f.pos.z) > 2.5) && b.distanceTo(p) < (f.r || 1) + 1.3) { const y = -v.y; h.et = 'air'; h.impact(Math.max(y, 22)); h.raide = 0; h.pqS = .5; v.set(v.x * .15, 11, v.z * .15); h.vol = h.volMax; } return true;
  }
  note(ok, mot) {
    const j = this.j, h = j.h; if (ok) { this.ok++; this.rates = 0; this.le = 0; if (this.plein) { this.nP++; h.mot('En plein !'); } else if (this.nP < 3) h.mot(this.lac ? 'Trop tôt' : 'Lâche au doré'); return; } this.rates++; this.nR = (this.nR || 0) + 1; if (mot) h.mot(mot); if (this.rates >= 2) this.lecon(12);
  }
  lecon(t) { if (this.nL > 11) return; this.nL++; this.le = t; }
  maj(dt) {
    const j = this.j, h = j.h; if (this.vue && h.et !== 'pique') { const f = this.f, q = this.vue; this.f = this.vue = null; if (h.et !== 'mort' && !(h.touche > 0)) {
      let ok = (h.nPq || 0) > this.n0; const e = f && !f.mort ? f.centre(b).distanceTo(h.pos) - (f.r || 1) : 99; if (!ok && f && e < 6.5) { /* une pente ou un rebord a mangé l'impact : il compte */ h.impact(24); ok = (h.nPq || 0) > this.n0; }
      if (f && f === this.la && e < 3) ok = true; if (ok) this.note(true); else if (!q.mort) this.note(false, f && f.plongee && f.plongee() ? f.plongee() : f && this.p0.distanceTo(f.pos || b) > 5 ? 'Elle a bougé' : f ? 'Raté' : h.surSol ? this.mot || 'Attends le signe' : ''); } }
    if (this.le > 0) { this.le -= dt; if (!this.c && h.surSol && !j.foes.some(f => !f.mort && f.dh < 25)) this.le = 0; }
    if (!this.ok && !this.le && (this.tL = (this.tL || 0) - dt) <= 0 && !j.cine && !j.doux) { this.tL = .5; let n = 0, m = null; for (const f of j.foes) if (!f.mort && f.dh < 22) { n++; if (f.plongee ? f.plongee() === '' : REG === 1 && !f.nom && !f.vole && !f.leger && f.dh < 12) m = f; } if (m && (m.plongee || n < 3 && (this.tN = (this.tN || 0) + .5) > 4 && this.nL < 3)) { this.tN = -20; this.lecon(m.plongee ? 14 : 9); } }
  }
  hud(dt) {
    const j = this.j, h = j.h, f = h.et === 'pique' ? this.f : this.c, W = j.vu && j.vu.W; let on = !!f && !!W && !j.cine && h.et !== 'mort', ok = on && (this.pret || h.et === 'pique'); if (on && !ok && (h.rapide || !(this.le > 0 || this.rates > 0 || f.plongee && f.plongee() !== undefined))) on = false; /* ouvert, il ne se montre que si plonger est utile ou vient de rater : sauter près d'un ennemi ne demande rien */
    if (on) { f.centre(a); const L = a.distanceTo(j.cam.position); a.project(j.cam); if (a.z > 1) on = ok = false; else { const x = clamp(a.x, -.86, .86), y = clamp(a.y, -.7, .7), s = clamp((f.r + .8) / (L * Math.tan(j.cam.fov * Math.PI / 360)) * W.h * .5, 24, 70) / 40, X = ((x * .5 + .5) * W.w).toFixed(0), Y = (.5 - y * .5) * W.h; this.v.style.transform = `translate(${X}px,${Y.toFixed(0)}px) scale(${s.toFixed(2)})`; this.x.style.transform = `translate(${X}px,${(Y + 46 * s + 4).toFixed(0)}px) translate(-50%,0)`; } }
    const ch = ok && h.et === 'pique', k = on ? ch ? this.or || this.plein ? 'on ok or' : 'on ok chu' : ok ? 'on ok' : 'on' : ''; if (ch) this.an.setAttribute('r', (16 + clamp(this.reste() - OR, 0, 1) * 70).toFixed(1)); if (k !== this.k) { this.k = k; this.v.setAttribute('class', k); if (ok && h.et !== 'pique' && j.tps - this.tS > .8) { this.tS = j.tps; j.snd.pret(); j.vib(10, .25); } } this.seul = on;
    const t = ch ? this.nP < 3 && !this.lac ? this.or ? 'Lâche !' : 'Tiens…' : '' : on ? ok ? this.apprend() ? 'Tiens !' : '' : this.mot : ''; if (t !== this.tx) { this.tx = t; if (t) this.x.textContent = t; this.x.style.opacity = t ? 1 : 0; this.x.style.color = ch && this.or ? '#ffb52e' : ok ? '#19dcc9' : '#fff8ea'; }
    const te = ok && h.et !== 'pique' || h.et === 'pique' && !!this.f; const bt = te ? this.f && this.or && !this.lac ? 'lache' : 'tenir' : ''; if (bt !== this.bT) { if (this.bT) $('tE').classList.remove(this.bT); if (bt) $('tE').classList.add(bt); this.bT = bt; }
    const ap = this.f && h.et === 'pique' && this.nP < 2; if (this.le > 0 || ap) { const g = pad(), P = tact() ? '<b>Piquer</b>' : g ? '<b>B</b>' : '<b>Maj</b>', A = tact() ? '<b>Aile</b>' : g ? '<b>A</b>' : '<b>Espace</b>', q = this.c && this.c.plongee && this.c.plongee(), H = h.et === 'pique' ? this.or ? '<b>Lâche !</b>' : `Tiens ${P}, lâche quand le viseur devient <b>doré</b>` : ok ? `Tiens ${P} : tu plonges sur lui` : q ? q : h.surSol ? `Saute et bats des ailes : ${A}, puis ${A}` : this.mot === 'Plus haut' ? `Plus haut : ${A}` : 'Vole au-dessus de lui. Le viseur se ferme : plonge', B = ok || h.et === 'pique' ? 'tE' : 'tS'; if (H !== this.H || !(j.rap > 0)) { this.H = H; const e = $('aide'); if (e._i === 99) { e._i = -1; for (const i of ['tS', 'tE', 'tP']) $(i).classList.remove('pulse'); } } j.rap = .5; j.rapH = H; j.rapB = B; if (ok && !this.lent && this.ok < 1) { this.lent = 1; j.ralenti = Math.max(j.ralenti, .8); } } else this.H = '';
  }
  apprend() { return this.ok < 3 || this.rates > 1 || this.le > 0; }
  bouton() { return this.f && this.nP < 3 && this.or && !this.lac ? 'Lâche' : (this.pret || this.f) && this.apprend() ? 'Tiens' : 'Piquer'; }
}
