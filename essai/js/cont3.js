import { V3, CT, U, clamp, lerp, sst } from './core.js?v=dbecee7b';
import { sol, LIEUX } from './world.js?v=dbecee7b';
import { Marques } from './essaim-outils.js?v=dbecee7b';
import './essaim-foes.js?v=dbecee7b';
import { Nuee } from './essaim-nuee.js?v=dbecee7b';
import { Archipel } from './essaim-monde.js?v=dbecee7b';
import { Lieux, IleVive } from './essaim-lieux.js?v=dbecee7b';
import { GrandeTraine } from './essaim-traine.js?v=dbecee7b';
import { Signes } from './signes.js?v=dbecee7b';
const a = V3(), b = V3(), c = V3();
export class Contree {
  constructor(j) {
    this.j = j; this.fini = false; this.t = 0; this.n = 0; this.dit = {}; j.marques = new Marques(j.scene); j.ess = new Nuee(j, CT.NIDS); this.monde = new Archipel(j); this.lieux = new Lieux(j); this.ile = new IleVive(j); for (const s of this.monde.il) j.ess.prises.push(s);
    this.boss = new GrandeTraine(j); this.boss.parait(); j.sources.forEach((s, i) => s.vagues = CT.VAGUES[i]); this.vu = false; const me = this; this.signes = new Signes(j); for (const L of this.lieux.l) this.signes.ajoute(L.id, L.genre, L.titre, L.p, () => L.fait); this.signes.ajoute('e-emile', 'verite', 'L’île qui dort', this.ile.g.position, () => this.ile.vu); j.mods.push({ hud: dt => me.camera(dt), evt: (n, x) => me.evt(n, x) });
  }
  get libres() { return this.j.sources.filter(s => s.et === 'libre').length; }
  une(k, t, d, q) { if (this.dit[k]) return; this.dit[k] = 1; this.j.dit(t, d, q); }
  evt(n, x) {
    const j = this.j; if (n === 'source') { for (const v of CT.VOIX[this.libres - 1] || []) j.dit(...v); if (this.libres === 3) j.dit('Elle a cessé de tourner. Elle t’attend, au milieu.', 4); }
    if (n === 'renait' || n === 'retour') { if (this.boss.et === 'combat' && !j.duo) this.boss.repli(); }
    if (n === 'noue') { this.nN = (this.nN || 0) + 1; if (this.nN === 1) j.crie('Elle te suit. Vise, et lance-la d’un coup de Lame.', 4); }
    if (n === 'lieu' || n === 'ile') this.nL = (this.nL || 0) + 1; if (n === 'lieu' && x && x.genre === 'vue') { this.signes.montre(x.p, 999); if (j.secrets) j.secrets.montre = 7; }
  }
  maj(dt) {
    const j = this.j, h = j.h, B = this.boss; this.t += dt; const n = this.libres;
    if (!this.jt && j.jeton) { this.jt = 1; const z = j.jeton; j.jeton = f => { const r = z(f), q = f && f.cib || h; if (r) q.tJ = [.75, .52, .4, .38][this.libres] || .38; return r; }; } if (!B.lu) B.lu = this.lieux.l.some(L => L.genre === 'vue' && L.fait);
    j.marques.maj(dt); this.signes.maj(dt); this.monde.maj(dt); this.lieux.maj(dt); this.ile.maj(dt);
    if (!this.vu && j.vu && j.cine !== 'titre' && !j.ecran) { this.vu = true; if (Math.hypot(h.pos.x - LIEUX.depart[0], h.pos.z - LIEUX.depart[1]) < 24) { j.vu.cineA('acte3', 10.5, h.pos); for (const v of CT.entree) j.dit(...v); } j.vu.sauve(); }
    if (!this.nN && n === 0 && h.et === 'plane' && j.ess.P.some(q => q.et === 'libre' && q.c.distanceToSquared(h.pos) < 1100)) this.une('tourne', 'Des ailes. Vole en rond autour, toujours du même côté.', 4.5);
    if (B.et === 'combat' && !j.cine) { this.loin = j.joueurs().every(q => Math.hypot(q.pos.x, q.pos.z) > 250) ? (this.loin || 0) + dt : 0; if (this.loin > 7) { this.loin = 0; B.repli(); B.et = 'vole'; B.uB.value = 0; j.texte('Elle se remet à tourner', 2.4); } }
    if (n === 3 && B.et === 'vole' && ['dort', 'ouvre'].includes(this.ile.et) && !j.cine && j.joueurs().some(q => q.et !== 'mort' && Math.hypot(q.pos.x, q.pos.z) < 150)) this.engage();
    { const R = B.et === 'combat' && !B.dessus && h.et !== 'mort' && (['gonfle', 'recule', 'charge', 'sonnee', 'plumes'].includes(B.ac) || B.phase === 3 && j.ess.pretes.length); this.tCa = j.I.mag > .25 ? 0 : (this.tCa || 0) + dt; j.boss.regard = B.dessus && B.vD ? B.vD : B.prise && h.et !== 'mort' ? B.prise.p : R && this.tCa > .7 ? B.tete : null; }
    if ((this.tNu = (this.tNu || 0) - dt) <= 0) { this.tNu = .8; this.nuees(); }
    if (B.fin === 1) { B.fin = 2; this.victoire(); }
  }
  nuees() {
    const j = this.j, N = j.ess, s = j.sources.find(q => q.et === 'combat'); if (!s) { for (const q of N.P) if (q.o0 && q.et === 'libre' && j.joueurs().every(h => h.pos.distanceTo(q.c) > 60)) { q.o.copy(q.o0); q.o0 = null; } return; }
    const pres = N.P.filter(q => q.et === 'libre' && q.o.distanceTo(s.pos) < 48).length; if (pres > 2) return; let m = null, d = 75; for (const q of N.P) if (q.et === 'libre' && !q.suit) { const e = Math.min(...j.joueurs().map(h => h.pos.distanceTo(q.c))); if (e > d) { d = e; m = q; } } if (!m) return;
    const an = (this.nA = (this.nA || 0) + 2.4), x = s.pos.x + Math.sin(an) * 25, z = s.pos.z + Math.cos(an) * 25; m.o0 = m.o0 || m.o.clone(); m.o.set(x, Math.max(sol(x, z), s.pos.y - 4) + 11, z); m.dep.set(0, 26, 0); m.c.copy(m.o); for (const n of m.n) n.copy(m.o).setY(m.o.y + 26);
  }
  engage() {
    const j = this.j, N = j.ess, B0 = this.boss; j.repos = [6, sol(6, 12) + .5, 12]; if (B0.phase) { B0.et = 'combat'; B0.entre('rode'); j.snd.cri(.8); j.texte('La Traîne', 2); return; } this.nidsB = [[72, 0, 74, 0], [-36, 62, 78, 1], [-36, -62, 70, 2], [40, 60, 84, 1]].map(([x, z, y, k]) => N.ajoute(V3(x, y, z), k)); for (const [x, z] of [[44, 0], [-22, 38], [-22, -38]]) j.monde.vent(x, z, 14, 96, 6); this.boss.engage(); if (B0.rp > 1) { const r = B0.rp; B0.rp = 0; B0.reprend(r); j.texte('La Traîne', 2); j.vu.sauve(); return; } j.vu.cineA('reveil3', 5.5, this.boss.tete); j.vu.carte('La Traîne', 'Porteuse de l’Aurore', 5); j.crie('Ses voiles sont agrafés. Aucune lame ne les ouvre. Les nuées, si.', 5); if (this.boss.lu) j.crie('Tu l’as vue de loin. Ses agrafes battent en or, pour toi.', 4); j.vu.sauve();
  }
  victoire() {
    const j = this.j, h = j.h, B = this.boss; this.fini = true; j.evt('boss', 'essaim'); j.S.nuee = 1; j.ralenti = 1.6; h.hp = h.max; h.inv = 16; h.ral = 0; j.monde.fleurit(0, 0, 820, 13); j.snd.mode('victoire'); for (let i = 0; i < 6; i++) j.fx.onde(B.tete.x, B.tete.y - i * 3, B.tete.z, 40 + i * 18, [0x19dcc9, 0xffb52e, 0xfff0d0][i % 3], 1.4 + i * .2); j.vu.cineA('aube3', 14, B.tete);
    j.dit('Elle dansait pour lui. Tous les soirs, avant qu’il dorme.', 5, 'Oriane'); j.dit('Tu ne m’avais pas dit ça.', 3, 'Dogu'); j.dit('Tu ne m’as rien demandé.', 3.4, 'Oriane'); j.repos = [6, sol(6, 12) + .5, 12]; for (const q of this.nidsB || []) if (q.et === 'libre') q.o.y += 4; setTimeout(() => j.vu.sauve(), 60); j.finContree();
  }
  camera() {
    const j = this.j, C = j.cam, h = j.h, B = this.boss; if (!['acte3', 'reveil3', 'aube3'].includes(j.cine)) { this.tc = 0; if (this.fov0) { this.fov0 = 0; } return; } const t = this.tc = (this.tc || 0) + (j.dtR || 1 / 60), e = t;
    if (j.cine === 'acte3') { const y0 = sol(-3, 397); if (e < 8.2) { const k = sst(0, 7.6, e), z = lerp(411, 336, k * k * (1.6 - .6 * k)); C.position.set(lerp(-3.6, 9, k), y0 + lerp(2.1, 13, sst(.35, 1, k)), z); c.set(lerp(-3, 0, k), y0 + lerp(9, 22, sst(0, .8, k)), 0); } else { const k = sst(8.2, 10.4, e); a.copy(h.pos); b.set(a.x + 6 * (1 - k), a.y + lerp(9, 3, k), a.z + lerp(20, 7.6, k)); C.position.copy(b); c.set(a.x, a.y + lerp(10, 1.6, k), a.z - 30); } }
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
