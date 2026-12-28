import { V3, CT, U, clamp, lerp, sst } from './core.js?v=e5fe7ca5';
import { sol, LIEUX } from './world.js?v=e5fe7ca5';
import { Marques } from './essaim-outils.js?v=e5fe7ca5';
import './essaim-foes.js?v=e5fe7ca5';
import { TYPES } from './foes.js?v=e5fe7ca5';
import { Nuee } from './essaim-nuee.js?v=e5fe7ca5';
import { Archipel } from './essaim-monde.js?v=e5fe7ca5';
import { Lieux, IleVive } from './essaim-lieux.js?v=e5fe7ca5';
import { GrandeTraine } from './essaim-traine.js?v=e5fe7ca5';
import { Signes } from './signes.js?v=e5fe7ca5';
import { DANGER } from './objets.js?v=e5fe7ca5';
import { Risees } from './risees.js?v=e5fe7ca5';
import { Perches } from './perches.js?v=e5fe7ca5';
const VAGUE = DANGER.vague[3];
const a = V3(), b = V3(), c = V3();
export class Contree {
  constructor(j) {
    this.j = j; this.fini = false; this.t = 0; this.n = 0; this.dit = {}; j.marques = new Marques(j.scene); j.ess = new Nuee(j, CT.NIDS); this.monde = new Archipel(j); this.lieux = new Lieux(j); this.ile = new IleVive(j); this.ris = new Risees(j); for (const s of this.monde.il) j.ess.prises.push(s);
    this.boss = new GrandeTraine(j); this.boss.parait(); this.mel = { ...CT.MELANGE }; j.sources.forEach((s, i) => { s.vagues = CT.VAGUES[i]; this.retenue(s); }); this.per = new Perches(j, CT.NIDS, j.sources); this.vu = false; const me = this; this.signes = new Signes(j); for (const L of this.lieux.l) this.signes.ajoute(L.id, L.genre, L.titre, L.p, () => L.fait); this.signes.ajoute('e-emile', 'verite', 'L’île qui dort', this.ile.g.position, () => this.ile.vu); j.mods.push({ hud: dt => { if (!j.ecran) me.visite(j.dtR || 1 / 60); me.camera(dt); }, evt: (n, x) => me.evt(n, x) });
  }
  cale(T) { const E = this.mel.ecart; if (!E) return T; const t = this.t, L = this.imp = (this.imp || []).filter(i => i > t); let x = t + T; for (let k = 0; k < 4; k++) { const c = L.find(i => Math.abs(i - x) < E - .001); if (c === undefined) break; x = c + E; } L.push(x); return x - t; }
  retenue(s) {
    const j = this.j, z = s.maj, l0 = s.lance, lim = () => s.or > 1 && s.n < s.vg.length ? 2 : 3; s.att = [];
    s.lance = () => { const v = s.vg[s.n], m = s.or > 1 && s.n < s.vg.length - 1 ? 2 : 3; if (j.duo || this.nS || j.ess.pretes.length || v.length <= m) return l0.call(s); const g = s.vg; s.vg = g.slice(); s.vg[s.n] = v.slice(0, m); s.att = v.slice(m); l0.call(s); s.vg = g; };
    s.maj = dt => { const av = s.et; if (av === 'blanc' && !j.sources.some(q => q.et === 'combat')) this.nS = 0; if (s.att.length && av === 'combat' && j.meneur && !j.cine && !j.tousMorts()) { s.tAt = (s.tAt || 0) - dt; const n = j.foes.filter(f => f.camp === s && !f.mort).length; if (n < lim() || (this.nS || j.ess.pretes.length || j.duo) && s.tAt <= 0) { s.tAt = 2.2; const t = s.att.shift(), an = Math.random() * 6.3, f = new TYPES[t](j, s.pos.x + Math.sin(an) * 15, s.pos.z + Math.cos(an) * 15, s); j.foes.push(f); j.fx.gerbe(f.centre(a), [0xffffff], 16, 7); } } z.call(s, dt); if (s.et !== 'combat') s.att.length = 0; };
  }
  conseil() { const j = this.j, h = j.h; if (j.val['n.perche'] || j.cine || j.ecran || h.et === 'mort' || j.ess.pretes.length || !j.sources.some(s => s.et === 'blanc' && s.pos.distanceTo(h.pos) < 115)) return; j.monte('n.perche', 1); j.crie('Les couronnes de plumes, sur les perches. Prends-y des oiseaux avant d’entrer.', 5); }
  leviers() {
    const j = this.j, h = j.h, M = this.mel; DANGER.vague[3] = M.vague || VAGUE; const b = h.boit > 0; if (b && !this.bu && M.boire && j.meneur) { let f = null, m = 26; for (const o of j.foes) if (!o.mort && o.et === 'va') { const d = o.pos.distanceTo(h.pos); if (d < m) { m = d; f = o; } } if (f) { f.te = Math.min(f.te, .1); h.tJ = Math.min(h.tJ || 0, .1); } } this.bu = b;
  }
  visite(dt) {
    const B = this.boss, v = B.vis3; if (!v) return; const t0 = v.t; v.t += dt; const n = [[9.2, 34, 132, 330], [11, -8, 121, 410], [13.5, -96, 130, 446]].find(q => q[0] > v.t);
    if (n) { v.p.set(n[1], n[2], n[3]); v.V = clamp(B.tete.distanceTo(v.p) / (n[0] - v.t), 14, 78); } else { v.V = 40; v.p = null; if (B.et !== 'vole' || Math.hypot(B.tete.x, B.tete.z) < 150) B.vis3 = null; }
    if (t0 < 9.4 && v.t >= 9.4) { this.j.snd.cri(.9); this.j.secoue(.6); this.j.vib(60, .7); this.j.monde.fleurit(-14, 372, 26, 2.5); }
  }
  envies() {
    const j = this.j; if (this.en !== 1 || j.cine || j.ecran) return; this.en = 2; for (const s of this.signes.l) if (CT.ENVIES.includes(s.id)) j.monte(s.cle, 1, true); if (j.secrets) j.secrets.montre = 25;
    j.crie('Deux feux d’or. Le premier, à droite, dort sous des pétales.', 3.6); j.crie('L’autre brûle sur l’aiguille. Celui qui le garde porte ton masque.', 4.4);
  }
  eveilM() { const j = this.j; if (this.en !== 2 || !this.nN || !j.meneur || j.sources.some(s => s.et !== 'blanc')) return; this.en = 3; const P = V3(-4, 0, 376), k = { pos: P, n: 1 }; if (Math.hypot(j.h.pos.x - P.x, j.h.pos.z - P.z) > 80) return; for (let i = 0; i < 2; i++) { const f = new TYPES.mite(j, P.x + i * 8 - 12, P.z - 6, k); f.pos.y += 9; j.foes.push(f); } }
  get libres() { return this.j.sources.filter(s => s.et === 'libre').length; }
  une(k, t, d, q) { if (this.dit[k]) return; this.dit[k] = 1; this.j.dit(t, d, q); }
  evt(n, x) {
    const j = this.j; if (n === 'source') { for (const v of CT.VOIX[this.libres - 1] || []) j.dit(...v); if (this.libres === 3) j.dit('La Traîne a cessé de tourner. Elle t’attend, au milieu.', 4); }
    if (n === 'renait' || n === 'retour') { if (this.boss.et === 'combat' && !j.duo) this.boss.repli(); }
    if (n === 'noue') { this.nS = 1; this.nN = (this.nN || 0) + 1; if (this.nN === 1) j.crie('La nuée te suit. Vise, et lance-la d’un coup de Lame.', 4); }
    if (n === 'lieu' || n === 'ile') this.nL = (this.nL || 0) + 1; if (n === 'lieu' && x && x.genre === 'vue') { this.signes.montre(x.p, 999); if (j.secrets) j.secrets.montre = 7; }
  }
  maj(dt) {
    const j = this.j, h = j.h, B = this.boss; this.t += dt; const n = this.libres;
    if (!this.jt && j.jeton) { this.jt = 1; const z = j.jeton; j.jeton = f => { const r = z(f), q = f && f.cib || h; if (r) q.tJ = (this.mel.cadence ? [.75, .34, .24, .22] : [.75, .52, .4, .38])[this.libres] || .38; return r; }; } if (!B.lu) B.lu = this.lieux.l.some(L => L.genre === 'vue' && L.fait);
    this.leviers(); this.envies(); this.eveilM(); j.marques.maj(dt); this.signes.maj(dt); this.monde.maj(dt); this.lieux.maj(dt); this.ile.maj(dt); this.ris.maj(dt); this.per.maj(dt); this.conseil();
    if (!this.vu && j.vu && j.cine !== 'titre' && !j.ecran) { this.vu = true; if (Math.hypot(h.pos.x - LIEUX.depart[0], h.pos.z - LIEUX.depart[1]) < 24) { j.vu.cineA('acte3', 10.5, h.pos); for (const v of CT.entree) j.dit(...v); if (!this.libres) { this.en = 1; if (this.boss.et === 'vole') this.boss.vis3 = { t: 0, V: 17, p: V3() }; } } j.vu.sauve(); }
    if (!this.nN && n === 0 && h.et === 'plane' && j.ess.P.some(q => q.et === 'libre' && q.c.distanceToSquared(h.pos) < 1100)) this.une('tourne', 'Des ailes. Vole en rond autour, toujours du même côté.', 4.5);
    if (B.et === 'combat' && !j.cine) { this.loin = j.joueurs().every(q => Math.hypot(q.pos.x, q.pos.z) > 250) ? (this.loin || 0) + dt : 0; if (this.loin > 7) { this.loin = 0; B.repli(); B.et = 'vole'; B.uB.value = 0; j.texte('La Traîne se remet à tourner', 2.4); } }
    if (n === 3 && B.et === 'vole' && ['dort', 'ouvre'].includes(this.ile.et) && !j.cine && j.joueurs().some(q => q.et !== 'mort' && Math.hypot(q.pos.x, q.pos.z) < 150)) this.engage();
    { const R = B.et === 'combat' && !B.dessus && h.et !== 'mort' && (['gonfle', 'recule', 'charge', 'sonnee', 'plumes'].includes(B.ac) || B.phase === 3 && j.ess.pretes.length); this.tCa = j.I.mag > .25 ? 0 : (this.tCa || 0) + dt; j.boss.regard = B.dessus && B.vD ? B.vD : B.prise && h.et !== 'mort' ? B.prise.p : R && this.tCa > .7 ? B.tete : null; }
    if ((this.tNu = (this.tNu || 0) - dt) <= 0) { this.tNu = .8; this.nuees(); }
    if (B.fin === 1) { B.fin = 2; this.victoire(); }
  }
  nuees() {
    const j = this.j, N = j.ess, s = j.sources.find(q => q.et === 'combat'); this.rappel(s); if (!s && this.accueille()) return; if (!s) { for (const q of N.P) if (q.o0 && q.et === 'libre' && j.joueurs().every(h => h.pos.distanceTo(q.c) > 60)) { q.o.copy(q.o0); q.o0 = null; } return; }
    const pres = N.P.filter(q => q.et === 'libre' && q.o.distanceTo(s.pos) < 48).length; if (pres > 2) return; let m = null, d = 75; for (const q of N.P) if (q.et === 'libre' && !q.suit) { const e = Math.min(...j.joueurs().map(h => h.pos.distanceTo(q.c))); if (e > d) { d = e; m = q; } } if (!m) return;
    const an = (this.nA = (this.nA || 0) + 2.4), x = s.pos.x + Math.sin(an) * 25, z = s.pos.z + Math.cos(an) * 25; m.o0 = m.o0 || m.o.clone(); m.o.set(x, Math.max(sol(x, z), s.pos.y - 4) + 11, z); m.dep.set(0, 26, 0); m.c.copy(m.o); for (const n of m.n) n.copy(m.o).setY(m.o.y + 26);
  }
  accueille() {
    const j = this.j, N = j.ess, h = j.h, p = h.pos; if (!j.meneur || h.et === 'mort' || N.pretes.length > 1) return false; const s = j.sources.find(q => q.et === 'blanc' && !q.fac && q.pos.distanceTo(p) < 125 && q.pos.distanceTo(p) > 45); if (!s) return false; const x = p.x - s.pos.x, z = p.z - s.pos.z, L = Math.hypot(x, z) || 1, X = s.pos.x + x / L * 38, Z = s.pos.z + z / L * 38;
    if (N.P.some(q => q.et === 'libre' && Math.hypot(q.o.x - X, q.o.z - Z) < 26)) return true; let m = null, d = 62; for (const q of N.P) if (q.et === 'libre' && !q.suit && !q.gardeR) { const e = Math.min(...j.joueurs().map(h => h.pos.distanceTo(q.c))); if (e > d) { d = e; m = q; } } if (!m) return true;
    m.o0 = m.o0 || m.o.clone(); m.o.set(X, Math.max(sol(X, Z), s.pos.y - 4) + 13, Z); m.dep.set(0, 24, 0); m.c.copy(m.o).y += 24; for (const n of m.n) n.copy(m.c); return true;
  }
  rappel(s) { const j = this.j, N = j.ess; if (!s || N.pretes.length || !j.foes.some(f => f.ferme && !f.mort && f.pos.distanceTo(j.h.pos) < 60)) { this.tVi = 0; return; } this.tVi = (this.tVi || 0) + .8; if (this.tVi < 4 || (this.nVi || 0) > 5) return; this.tVi = -9; this.nVi = (this.nVi || 0) + 1; N.flT = 6; j.texte('Les oiseaux ! Fais-en le tour', 1.8);
    /* les plus proches viennent d'eux-mêmes se mettre devant les yeux */ const h = j.h, p = h.pos; let m = null, d = 75; for (const q of N.P) if (q.et === 'libre' && !q.gardeR) { const e = q.c.distanceTo(p); if (e < d) { d = e; m = q; } } if (!m) return; const X = p.x + Math.sin(j.cy) * 24, Z = p.z + Math.cos(j.cy) * 24; m.o0 = m.o0 || m.o.clone(); a.copy(m.c); m.o.set(X, Math.max(sol(X, Z) + 9, p.y + 4), Z); m.dep.copy(a).sub(m.o); }
  engage() {
    const j = this.j, N = j.ess, B0 = this.boss; j.repos = [6, sol(6, 12) + .5, 12]; if (B0.phase) { B0.et = 'combat'; B0.entre('rode'); j.snd.cri(.8); j.texte('La Traîne', 2); return; } this.nidsB = [[72, 0, 74, 0], [-36, 62, 78, 1], [-36, -62, 70, 2], [40, 60, 84, 1]].map(([x, z, y, k]) => N.ajoute(V3(x, y, z), k)); for (const [x, z] of [[44, 0], [-22, 38], [-22, -38]]) j.monde.vent(x, z, 14, 96, 6); this.boss.engage(); if (B0.rp > 1) { const r = B0.rp; B0.rp = 0; B0.reprend(r); j.texte('La Traîne', 2); j.vu.sauve(); return; } j.vu.cineA('reveil3', 5.5, this.boss.tete); j.vu.carte('La Traîne', 'Porteuse de l’Aurore', 5); j.crie('Ses voiles sont agrafés. Aucune lame ne les ouvre. Les nuées, si.', 5); if (this.boss.lu) j.crie('Tu l’as vue de loin. Ses agrafes battent en or, pour toi.', 4); j.vu.sauve();
  }
  victoire() {
    const j = this.j, h = j.h, B = this.boss; this.fini = true; j.evt('boss', 'essaim'); j.S.nuee = 1; j.ralenti = 1.6; h.hp = h.max; h.inv = 16; h.ral = 0; j.monde.fleurit(0, 0, 820, 13); j.snd.mode('victoire'); for (let i = 0; i < 6; i++) j.fx.onde(B.tete.x, B.tete.y - i * 3, B.tete.z, 40 + i * 18, [0x19dcc9, 0xffb52e, 0xfff0d0][i % 3], 1.4 + i * .2); j.vu.cineA('aube3', 14, B.tete);
    j.dit('Elle dansait pour lui. Tous les soirs, avant qu’il dorme.', 5, 'Oriane'); j.dit('Tu ne m’avais pas dit ça.', 3, 'Dogu'); j.dit('Tu ne m’as rien demandé.', 3.4, 'Oriane'); j.repos = [6, sol(6, 12) + .5, 12]; for (const q of this.nidsB || []) if (q.et === 'libre') q.o.y += 4; setTimeout(() => j.vu.sauve(), 60); j.finContree();
  }
  camera() {
    const j = this.j, C = j.cam, h = j.h, B = this.boss; if (!['acte3', 'reveil3', 'aube3'].includes(j.cine)) { this.tc = 0; if (this.fov0) { this.fov0 = 0; } return; } const t = this.tc = (this.tc || 0) + (j.dtR || 1 / 60), e = t;
    if (j.cine === 'acte3') { const y0 = sol(-3, 397); if (e < 3.8) { const k = sst(0, 4.4, e), z = lerp(411, 336, k * k * (1.6 - .6 * k)); C.position.set(lerp(-3.6, 9, k), y0 + lerp(2.1, 13, sst(.35, 1, k)), z); c.set(lerp(-3, 0, k), y0 + lerp(9, 22, sst(0, .8, k)), 0); }
      else if (e < 7.8) { const i = e < 5.8 ? 0 : 1, q = this.lieux.l.find(L => L.id === CT.ENVIES[i]).p, k = sst(0, 2.2, e - 3.8 - i * 2), an = (i ? 2.5 : -.5) + k * .35, R = lerp(46, 34, k); C.position.set(q.x + Math.sin(an) * R, q.y + lerp(24, 15, k), q.z + Math.cos(an) * R); c.set(q.x, q.y + 13, q.z); }
      else { const k = sst(9.4, 10.4, e); a.copy(h.pos); C.position.set(a.x + 5 * (1 - k), a.y + lerp(2.4, 3, k), a.z + lerp(13, 7.6, k)); c.copy(B.tete).sub(a).normalize().multiplyScalar(30).add(a); c.lerp(b.set(a.x, a.y + 1.6, a.z - 30), k); } }
    else if (j.cine === 'reveil3') { const k = sst(0, 5.5, e); a.copy(B.tete); const an = Math.atan2(a.x, a.z) + .5 - k * .5; C.position.set(a.x + Math.sin(an) * lerp(66, 38, k), a.y + lerp(-14, 4, k), a.z + Math.cos(an) * lerp(66, 38, k)); c.copy(a); }
    else { const k = sst(0, 13, e); a.copy(B.tete); const an = .6 + e * .09, R = lerp(60, 250, k); C.position.set(Math.sin(an) * R, lerp(80, 165, k), Math.cos(an) * R); c.set(lerp(a.x, 0, k), lerp(a.y, 96, k), lerp(a.z, 0, k)); }
    const s = sol(C.position.x, C.position.z) + 1.5; if (s > 2 && C.position.y < s) C.position.y = s; C.up.set(0, 1, 0); C.lookAt(c); U.uCam.value.copy(C.position);
  }
  aNouer() { const N = this.j.ess, p = this.j.h.pos; let m = this.mN, d = 1e9; if (!m || !N.P.includes(m) || m.et !== 'libre' && m.et !== 'fuit' || m.c.distanceToSquared(p) > 22500) { m = null; for (const q of N.P) if (q.et === 'libre' || q.et === 'fuit') { const e = q.c.distanceToSquared(p); if (e < d) { d = e; m = q; } } this.mN = m; } return m ? { p: m.c, y: 1, t: 'Noue', pr: 1 } : null; }
  but(source) {
    const j = this.j, h = j.h, B = this.boss; if (this.fini) return null; if (B.et === 'combat') { const N = j.ess; let m = null, d = 1e9; const ouvert = B.sceaux.find(s => s.actif && !s.mort && s.ouv > 0); if (ouvert) return { p: ouvert.p, y: 0, t: 'Tranche !' }; if (B.vt && B.vt.t > 1 && !B.dessus && h.pos.y < B.tete.y - 16) return { p: B.vP_ || h.pos, y: 0, t: 'Monte' }; if (!N.pretes.length && !B.dessus) return this.aNouer(); for (const s of B.sceaux) if (s.actif && !s.mort) { const e = s.p.distanceToSquared(h.pos) * (s === this.mS ? .4 : 1); if (e < d) { d = e; m = s; } } this.mS = m; return m ? { p: m.p, y: 0, t: m.genre === 'voile' ? 'Voile' : m.genre === 'dos' ? 'Agrafe' : 'Son cœur' } : null; }
    if (!source) return { p: this.pc || (this.pc = V3(0, 40, 0)), y: 40, t: 'La Traîne' }; let m = source, d = 1e9; for (const s of j.sources) if (s.et !== 'libre') { const e = s.pos.distanceToSquared(h.pos) * (s.et === 'blanc' ? 1 : .1); if (e < d) { d = e; m = s; } } if (m.et === 'combat' && !j.ess.pretes.length && j.foes.some(f => !f.mort && f.ferme && f.nuee && !(f.ouv > 0))) { const q = this.aNouer(); if (q) return q; } return { p: m.pos, y: 7, t: m.nom };
  }
  sauve() { const M = this.monde.il; return { fini: this.fini, vu: this.vu, nN: this.nN || 0, dit: this.dit, il: M.map(s => s.pris ? 2 : s.ou ? 1 : 0), li: this.lieux.sauve(), ile: this.ile.vu ? 1 : 0 }; }
  charge(o) {
    this.fini = !!o.fini; this.vu = !!o.vu; this.nN = o.nN || 0; this.dit = o.dit || {}; (o.il || []).forEach((v, i) => { if (v && this.monde.il[i]) { this.monde.ouvre(i, true); this.monde.il[i].pris = v > 1; } }); this.lieux.charge(o.li || []); this.ile.vu = !!o.ile; if (this.fini) { this.j.S.nuee = 1; this.boss.fin = 2; this.boss.parait(true); }
  }
}
