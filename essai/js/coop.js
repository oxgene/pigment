import { THREE, U, REG, CT, V3, TAU, clamp, lerp, damp, dampA, wrap, rnd, petale } from './core.js?v=abee2305';
import { sol, LIEUX, ART } from './world.js?v=abee2305';
import { TYPES } from './foes.js?v=abee2305';
import { Heros } from './hero.js?v=abee2305';
import { LAMES } from './objets.js?v=abee2305';
import { geoLame } from './progres.js?v=abee2305';
import { Salle } from './salle.js?v=abee2305';
const a = V3(), b = V3(), c = V3(), r2 = v => Math.round(v * 100) / 100, r1 = v => Math.round(v * 10) / 10, non = () => {}, fini = v => typeof v === 'number' && isFinite(v);
const CAD = 1 / 13, RETARD = .13, SILENCE = 2.5, PRES = 60, ETATS = ['sol', 'air', 'plane', 'pique', 'grimpe', 'mur', 'mort'], SET = ['blanc', 'combat', 'pret', 'libre'];
export const MONDE = /^(lib|fait|fl|camps|vic|vic2|riv|rep|reg|a[2-5]|ess|essT|mar|col|nuee|jeu|nu\d|v\d|tr\d|lx\d|pb\d|ng|ngd|serm|souv|fin|fini5|pos|vag\d|mur|marthe|tas|vaast|vaastM|rin|couche|pou)$/;
export const JOUEUR = /^(opt|prog|lvl|xp|tal|due|talP|dueP|rend|tps|morts|fins|renv|gesD|gra|grg|gri|plg|plP|plE|lec|rec|rol|lou|rev|pei|souf|lameVue|avis|redi|cadeau5|vuP3)$/;
const lis = (s, k) => { try { return JSON.parse(s.getItem(k)) || null; } catch (e) { return null; } }, ecris = (s, k, v) => { try { v === null ? s.removeItem(k) : s.setItem(k, JSON.stringify(v)); } catch (e) {} };
const BASE = new Set('pos vel yaw et te hp max eq nu tre blanc t dh av dy dd k kr ko fin mort r hy xp alt lourd nom leger teinte portee ty lache o camp type_'.split(' ')), simple = v => typeof v === 'number' ? isFinite(v) : typeof v === 'boolean' || typeof v === 'string' && v.length < 24;
const autos = f => { const o = {}; for (const k in f) { if (BASE.has(k) || k.startsWith('cp') || k === 'cid') continue; const v = f[k]; if (simple(v)) o[k] = typeof v === 'number' ? r2(v) : v; else if (v && v.isVector3) o[k] = [r2(v.x), r2(v.y), r2(v.z)]; } return o; };
const pose1 = (f, k, v) => { if (v === null || v === undefined || typeof f[k] === 'function' || k === '__proto__' || BASE.has(k)) return; if (Array.isArray(v)) { if (v.length !== 3 || !v.every(fini)) return; if (f[k] && f[k].isVector3) f[k].fromArray(v); else if (f[k] === undefined || f[k] === null) f[k] = V3(...v); } else if (simple(v) && !(f[k] && typeof f[k] === 'object')) f[k] = v; };
const MUET = new Proxy({}, { get: () => non });
class Fantome {
  constructor(j) { const J = this.J = Object.create(j); Object.assign(J, { fantome: true, snd: MUET, vib: non, gel: non, secoue: non, kick: non, pousse: non, texte: non, dit: non, crie: non, combo: non, serie: () => 0, evt: non, mort: non, cibles: () => [], I: { mag: 0, wx: 0, wz: 0, rx: 0, ry: 0 } }); J.h = null; const h = this.h = new Heros(J); J.h = h; h.blesse = () => false; h.cib0.visible = false; h.nomA = 'Ton ami'; h.distant = true; h.tVol = 0; h.aterre = 0; h.rel = 0; this.teinte(); h.g.visible = false; }
  teinte() { const h = this.h; if (h.vis || !h.pl) return; const m = new Map(); for (const q of h.pl) { const o = q.p.children[0]; if (!m.has(o.material)) { const n = o.material.clone(); n.onBeforeCompile = o.material.onBeforeCompile; n.customProgramCacheKey = o.material.customProgramCacheKey; n.color.setRGB(1, .72, .25); m.set(o.material, n); } o.material = m.get(o.material); } h.ru.forEach((r, i) => r.m && r.m.uniforms.uC && r.m.uniforms.uC.value.set(i < 2 ? 0xffb52e : 0x19dcc9)); }
  arme(id, r, p = 0) { const h = this.h, k = id + r + p; /* p : l'arme est renforcée (la demie de s[20]) */ if (this.ar === k || !LAMES[id]) return; this.ar = k; h.rangA = Math.min(3, r + p); h.arme = LAMES[id]; h.coup = h.arme.coups[0]; const g = geoLame(id, r); if (h.vis && h.vis.arme) h.vis.arme(id, g); if (h.lame && h.mat) { h.lame.clear(); h.lame.add(new THREE.Mesh(g, h.mat)); } }
}

const GES = ['lame', 'fauche', 'pique', 'corolle', 'prise', 'grace'];
export class Coop {
  constructor(j) {
    this.j = j; j.coop = this; this.T = 0; this.der = 0; this.tE = 0; this.tV = 0; this.L = null; this.qui = 0; this.commun = 0; this.recu = 0; this.file = []; this.n = Date.now() % 1e10 * 100; this.ack = 0; this.dec = null; this.ech = []; this.f = null; this.dist = 1e9; this.vu = -99; this.lie = false; this.veille = false; this.ami = null; this.idM = new Map(); this.morts = []; this.nid = 1; this.mes = {}; this.va = {}; this.cT = -9; this.cA = -9; this.gT = -9; this.dg = 1; this.appels = []; this.ens = { t: 0, p: 0 }; this.stat = { coups: 0, recus: 0, octets: 0, paquets: 0 };
    const s = this.ses = lis(sessionStorage, 'pigD'); this.invite = !!(s && s.ami); this.ep = s ? s.ep | 0 : 1; this.nr = s ? s.nr | 0 : 0; j.meneur = s && s.men !== undefined ? !!s.men : !this.invite; this.attend = this.invite;
    j.reseau = dt => this.reseau(dt); this.branche(); this.salle = new Salle(this);
    document.addEventListener('visibilitychange', () => { if (!this.L) return; if (document.hidden) { this.veille = true; this.envoie(true); this.sauveS(); } else { this.veille = false; this.reveil = true; } });
    if (s && s.code) this.salle.reprend(s);
  }
  heure() { return window.HeureEssai ? window.HeureEssai() : performance.now() / 1000; }
  get h() { return this.j.h; }
  branche() {
    const j = this.j, me = this, h = j.h;
    const seul = [h], deux = [h, null]; j.joueurs = () => { if (!me.present) return seul; deux[1] = me.f.h; return deux; };
    j.isole = () => { if (!me.present) return h; const f = me.f.h, d = q => { let m = 1e9; for (const s of j.sources) if (s.et === 'libre') m = Math.min(m, s.pos.distanceTo(q.pos)); return m; }; return f.et === 'mort' || f.abs ? h : h.et === 'mort' ? f : d(f) > d(h) ? f : h; };
    j.tousMorts = () => j.joueurs().every(q => q.et === 'mort' && !(q.aterre > 0));
    j.proche = p => { let m = h, d = 1e9; for (const q of j.joueurs()) if (q.et !== 'mort' && !q.abs) { const e = q.pos.distanceToSquared(p); if (e < d) { d = e; m = q; } } return m; };
    j.vise = (f, dt) => me.vise(f, dt); j.bouge = (f, dt) => me.bouge(f, dt); j.degats = (f, d) => me.degats(f, d); j.rompu = f => me.rompu(f); j.ouvre = s => me.ouvre(s, 0); j.tombe = () => me.tombe();
    j.niveau = () => { if (!me.invite || !j.prog || !j.prog.attendu) return j.lvl; const e = Math.round(j.prog.attendu()); return clamp(j.lvl, e - 1, e + 2); };
    j.monte = (cle, v = 1, vite = false) => { if (!(v > (j.val[cle] || 0))) return false; j.val[cle] = v; j.evt('valeur', { cle, v, moi: true, vite }); if (me.lie) me.dis('v', ['k:' + cle, v]); return true; };
    const ci = j.cibles; j.cibles = () => { const l = ci(); if (me.present && me.f.h.aterre > 0) l.push(me.cibA); return l; };
    this.cibA = { r: 1.5, cible: true, get mort() { return !me.present || !(me.f.h.aterre > 0); }, centre: o => o.copy(me.f.h.pos).setY(me.f.h.pos.y + .8), coup: (d, dir, fort, perce) => { if (me.T - (me.tRe || 0) < .12) return; me.tRe = me.T; const k = perce ? 3 : 1, f = me.f.h; f.rel = Math.min(3, (f.rel || 0) + k); me.dis('r', [k]); j.fx.gerbe(me.cibA.centre(a), [0xffb52e, 0xffffff, 0xff2f86], 18, 8, { g: -2 }); j.fx.onde(f.pos.x, f.pos.y + .3, f.pos.z, 4, 0xffb52e, .5); j.snd.anneau(f.rel); } };
    const COM = { tue: 1, camp: 1, source: 1, riviere: 1, boss: 1, contree: 1 }, ev = j.evt; j.evt = (nom, x) => { const k = COM[nom] || nom === 'valeur' && !(x && x.moi); if (k) me.commun++; try { ev(nom, x); } finally { if (k) me.commun--; } };
    const fx = j.fx, mf = fx.maj; fx.maj = function (dt, q) { me.commun++; try { mf.call(fx, dt, q); } finally { me.commun--; } };
    for (const k of ['victoire', 'victoire2', 'fini2']) this.enveloppe(k);
    const M = j.monde, fl = M.fleurit; M.fleurit = function (x, z, r, dur = 1.4, garde = true) { if (garde && r > 5 && me.lie && !me.commun && !me.mu) me.peint.push([Math.round(x), Math.round(z), Math.round(r), r1(dur)]); return fl.call(M, x, z, r, dur, garde); }; this.peint = [];
  }
  enveloppe(k) { const me = this; let v = this.j[k]; Object.defineProperty(this.j, k, { configurable: true, enumerable: true, get: () => v, set: f => { v = typeof f !== 'function' ? f : function (...x) { me.commun++; try { return f.apply(this, x); } finally { me.commun--; } }; } }); if (v) this.j[k] = v; }
  get present() { return !!(this.f && this.lie && !this.ailleurs && this.T - this.vu < SILENCE && !this.dort); }
  muet(fn, p) {
    const j = this.j, h = j.h, loin = p && p.distanceTo(h.pos) > 48, g = {}; for (const k of ['gel', 'vib', 'kick', 'secoue', 'texte', 'pousse']) { g[k] = j[k]; j[k] = non; } const s = j.snd, ra = j.ralenti, ge = j.gelT, la = h.lance, lf = h.lF, pl = j.plongeons, di = j.dit; if (loin) { j.snd = MUET; j.dit = non; } this.mu = 1;
    try { return fn(); } finally { Object.assign(j, g); j.snd = s; j.dit = di; j.ralenti = ra; j.gelT = ge; h.lance = la; h.lF = lf; j.plongeons = pl; this.mu = 0; }
  }

  demarre(L) { this.L = L; this.peint.length = 0; if (this.ep < 1 && !this.invite) this.ep = 1; this.sauveS(); }
  sauveS() { if (this.fige || !this.L && !this.ses) return; const s = this.ses = { ...(this.ses || {}), ami: this.invite ? 1 : 0, ep: this.ep, nr: this.nr, men: this.j.meneur ? 1 : 0 }; ecris(sessionStorage, 'pigD', s); }
  arrete() { this.L = null; this.ses = null; ecris(sessionStorage, 'pigD', null); this.perdu(true); }
  perdu(vrai) { const j = this.j; if (!this.lie && !vrai) return; const la = this.lie; this.lie = false; this.dec = null; this.ech.length = 0; j.duo = false; j.ami = null; if (this.f) { this.cache(true); } this.file.length = 0; if (!j.meneur) this.prendsLaSuite(); if (la && j.cine !== 'titre' && !j.pars) j.texte(vrai ? 'Tu continues seul' : 'Ton ami est parti. Tu continues seul', 3); if (this.h.aterre > 0) this.finTerre(); }
  cache(v) { const h = this.f.h; h.g.visible = !v; h.ru.forEach(r => { r.net = true; }); }
  dis(y, d) { if (!this.lie) return 0; this.file.push([++this.n, y, d]); if (this.file.length > 400) this.file.shift(); return this.n; }

  reseau(dtA) {
    if (this.j.serm) this.j.serm.tick(dtA); const j = this.j, t = this.heure(), dt = Math.min(.25, this.T0 === undefined ? dtA : Math.max(0, t - this.T0)), trou = this.T0 === undefined ? 0 : t - this.T0; this.T0 = t; this.T = t; if (!this.L) { this.seul(dt); return; }
    const h = this.h; if (this.lie && trou > 1.5) this.reveil = true; if (this.reveil && this.lie) { h.inv = Math.max(h.inv, .5); }
    if (this.lie && !this.ailleurs) { const muetD = t - this.vu; if (muetD > SILENCE && !j.meneur && trou < 1) { this.prendsLaSuite(); } if (muetD > 12) this.perdu(); }
    if (this.attend && this.lie) this.attend = false;
    const la = this.present; if (la !== !!j.duo) { j.duo = la; j.ami = la ? this.f.h : null; if (this.f) this.cache(!la); if (la) this.duT = this.T; if (la && !this.salue) { this.salue = 1; j.texte('Ton ami est là', 2.4); j.snd.source(); } if (!la && this.h.aterre > 0) this.finTerre(); }
    if (la && (j.ecran || j.cine) && h.et !== 'mort') h.inv = Math.max(h.inv, .25); // écran ouvert ou scène : personne ne le frappe
    if (la) { this.anime(dt); if (this.invite && !this.arrive && this.ech.length > 3 && !j.cine) { this.arrive = 1; this.dist = 99; this.rejoins(); } this.dist = h.pos.distanceTo(this.f.h.pos); this.ens.t += dt; if (this.dist < PRES) this.ens.p += dt; if (this.reveil && t - this.vu < .3) { this.reveil = false; if (trou < 30 && this.T - (this.linkT || 0) > 3) { this.rejoins(); } } }
    this.terre(dt); this.gestes(); this.guide(dt); if ((this.tV -= dt) <= 0) { this.tV = .3; if (this.lie && !this.ailleurs) this.compare(); }
    if ((this.tS = (this.tS || 0) - dt) <= 0) { this.tS = 5; if (this.lie) this.sauveS(); if (this.invite) this.rends(); }
    if ((this.tE -= dt) <= 0) { this.tE = Math.max(this.tE + CAD, 0); this.envoie(); }
  }
  seul(dt) { this.terre(dt); this.guide(dt); }
  rejoins() { const j = this.j, h = this.h, f = this.f.h; if (h.et === 'mort' || f.et === 'mort' && !(f.aterre > 0) || this.dist < 25) { h.inv = Math.max(h.inv, 3); return; } j.voile(); h.va(f.pos.x + 2, f.pos.y + 1.5, f.pos.z + 2); h.vol = h.volMax; h.inv = 3; j.fx.gerbe(a.copy(h.pos).setY(h.pos.y + 1), [0xff2f86, 0xffffff, 0xffb52e], 40, 9); j.texte('Tu retrouves ton ami', 2); }
  prendsLaSuite() { const j = this.j; if (j.meneur) return; j.meneur = true; this.ep++; for (const f of j.foes) { if (f.et === 'va') f.te = Math.max(.4, Math.min(f.te, 1.2)); f.cib = j.h; f.cpV = 0; } const V = j.vu; if (V) for (const k of V.CAMPS) { const l = j.foes.filter(f => f.camp === k && !f.mort); k.l = l.length ? l : k.ok ? null : null; } this.sauveS(); }
  laisse(ep) { const j = this.j; this.ep = ep; if (!j.meneur) return; j.meneur = false; if (j.vu) for (const k of j.vu.CAMPS) k.l = null; this.sauveS(); }

  ids(f) { for (const k in TYPES) if (TYPES[k] === f.constructor) return k; return ''; }
  arme(f) { // chaque ennemi passe par ici une fois : ses coups savent qui les donne
    if (f.cpW) return; f.cpW = 1; const me = this, j = this.j, co = f.coup, et = f.etourdit, tr = f.tremplin, sa = f.saigne; const mo = f.meurt; f.meurt = function () { if (j.meneur && f.cid && !f.mort) { me.morts.push([f.cid, me.T]); me.idM.delete(f.cid); } return mo.call(f); };
    f.coup = function (d, dir, fort, perce) { if (f.mort) return; if (!me.lie || f.local) return co.call(f, d, dir, fort, perce); if (j.meneur) { if (!me.qui) f.cpM0 = (f.cpM0 || 0) + d; return co.call(f, d, dir, fort, perce); } const po = j.poids, ro = j.romp; f.cpN = me.dis('c', [f.cid, r1(d), r2(dir.x), r2(dir.y), r2(dir.z), fort ? 1 : 0, perce ? 1 : 0, f.tre > 0 ? 1 : 0, po || 1, ro || 1, j.h.pqP ? 1 : 0, GES.indexOf(j.geste)]); f.cpT = me.T; me.stat.coups++; return co.call(f, d, dir, fort, perce); };
    f.etourdit = function (k) { if (me.lie && !j.meneur && !f.local) { f.cpN = me.dis('e', [f.cid, r2(k)]); f.cpT = me.T; } return et.call(f, k); };
    f.saigne = function (d) { if (f.mort) return; if (me.lie && !j.meneur && !f.local) { me.dis('s', [f.cid, r1(d)]); f.blanc = Math.max(f.blanc, .5); return; } return sa.call(f, d); };
    if (tr) f.tremplin = function (p) { const v = f.tre || 0; tr.call(f, p); if (me.lie && !j.meneur && f.tre > v + .5) me.dis('t', [f.cid]); };
  }
  donne(f) { if (!f.cid) { f.cid = this.ep * 100000 + this.nid++; this.idM.set(f.cid, f); f.cpK = this.ids(f); } this.arme(f); }
  etatH() {
    const h = this.h, M = this.mobs(), s = h.sup && h.sup.mob ? h.sup : h.gr && h.gr.o.mob ? h.gr.o : null; const n = this.cptH = this.cptH || { a: 0, f: 0, b: 0 }; let m = 0;
    if (s) { m = M.indexOf(s) + 1; if (m) a.copy(h.pos).applyMatrix4(s.inv); } const fl = (h.surSol ? 1 : 0) | (h.esq > 0 ? 2 : 0) | (h.touche > 0 ? 4 : 0) | (h.sprint > .9 ? 8 : 0) | (this.j.ecran || this.reveil ? 16 : 0) | (this.j.cine ? 32 : 0) | (h.lance > 0 ? 64 : 0) | (h.gr ? 128 : 0) | (h.boit > 0 ? 256 : 0) | (h.garde > 0 ? 512 : 0);
    const e = this.j.prog && this.j.prog.equipe, l = e ? e.lame : 'petale', q = this.j.prog && this.j.prog.inv ? this.j.prog.inv.lame[l] : null;
    return [r2(h.pos.x), r2(h.pos.y), r2(h.pos.z), r1(h.vel.x), r1(h.vel.y), r1(h.vel.z), r2(wrap(h.yaw)), ETATS.indexOf(h.et), fl, n.a, h.attK || 0, n.f, r2(h.fauD), n.b, r1(h.hp), r1(h.max), h.aterre > 0 ? r1(h.aterre) : 0, h.rel || 0, h.jauge | 0, l, q ? q[0] + (q[1] > 0 ? .5 : 0) : 0, m, m ? r2(a.x) : 0, m ? r2(a.y) : 0, m ? r2(a.z) : 0, this.j.lvl | 0];
  }
  mobs() { const o = this.j.monde.obb; if (this.nMob !== o.length) { this.nMob = o.length; this.lMob = o.filter(q => q.mob); } return this.lMob; }
  gestes() { const h = this.h, n = this.cptH = this.cptH || { a: 0, f: 0, b: 0 }, v = this.av = this.av || { a: 0, f: 0, b: 0 }; if (h.att > v.a + .02) n.a++; if (h.fau > v.f + .15) n.f++; if (h.bat > v.b + .1) n.b++; v.a = h.att; v.f = h.fau; v.b = h.bat; }
  envoie(dernier) {
    const j = this.j, T = this.T = this.heure(); if (!this.L) return; const p = { V: 2, t: Math.round(T * 1000) / 1000, r: REG, nr: this.nr, i: this.invite ? 1 : 0, e: this.ep, m: j.meneur ? 1 : 0, k: this.recu }; if (dernier) p.z = 1; if (this.salle.demande) { p.d = 1; this.L.joue(p); return; } if (!this.salle.prete) p.a = 1; else if (j.vu) p.h = this.etatH(); if (j.pars) p.z = 0;
    if (!j.pars) p.g = j.S.ng | 0; if (this.peint.length && this.lie) { this.dis('p', this.peint.splice(0, 30)); } if (this.file.length) p.f = this.file.slice(0, 60);
    if (j.meneur && j.vu && this.lie && !this.ailleurs) p.w = this.etatM(); this.stat.paquets++; if (this.mesure) this.stat.octets += JSON.stringify(p).length; try { this.L.joue(p); } catch (e) {}
  }
  etatM() {
    const j = this.j, V = j.vu, w = { f: [], x: [], s: j.sources.map(s => [SET.indexOf(s.et), s.n, r2(s.jg || 0)]) }, T = this.T;
    for (const f of j.foes) { if (f.mort || f.local) continue; this.donne(f); if (!f.cpK) continue; if (f.et !== f.cpF || f.te > f.cpG + .12) { f.cpY = (f.cpY || 0) + 1; f.cpF = f.et; f.cpH = T; } f.cpG = f.te; const C = f.constructor.champs, i = j.sources.indexOf(f.camp), k = i >= 0 ? i : V.CAMPS.indexOf(f.camp), l = [f.cid, f.cpK, i >= 0 ? i : k >= 0 ? 100 + k : -1, r2(f.pos.x), r2(f.pos.y), r2(f.pos.z), r1(f.vel.x), r1(f.vel.y), r1(f.vel.z), r2(wrap(f.yaw)), f.et, r2(f.te), f.cpY, r1(f.hp), r1(f.max), r2(f.eq || 0), r2(f.nu || 0), f.teinte ? 1 : 0, (f.cib && f.cib.de || f.cib) === this.h ? 0 : 1, r2(f.tre || 0)]; if (C) l.push(C.map(q => { const v = f[q]; return typeof v === 'number' ? r2(v) : v === undefined ? null : typeof v === 'boolean' || typeof v === 'string' ? v : v && v.isVector3 ? [r2(v.x), r2(v.y), r2(v.z)] : null; })); if (f.dit) l.push(f.dit()); if (C) ; else if (T - f.cpH < .6 || (f.cpI = (f.cpI || 0) + 1) % 12 === 0) l.push(autos(f)); w.f.push(l); }
    this.morts = this.morts.filter(m => T - m[1] < 2.5); w.x = this.morts.map(m => m[0]);
    w.b = this.boss().map(B => { const o = [B.et, r2(B.te || 0)]; o.push((B.sceaux || []).map(s => [s.max ? r1(s.hp) : s.actif ? 1 : 0, r2(s.ouv || 0), s.actif ? 1 : 0, r2(s.ouvT || 0)].concat(s.prend ? [r2(s.pris)] : []))); o.push((B.partage || []).map(k => this.lisV(B[k]))); return o; });
    const S = {}; for (const k in j.suivis) { const v = j.suivis[k][0](); S[k] = typeof v === 'number' ? Math.round(v * 1000) / 1000 : v; } w.v = S; if (j.repos) w.r = j.repos.map(r1); return w;
  }
  lisV(v) { return v && v.isVector3 ? { p: [r2(v.x), r2(v.y), r2(v.z)] } : typeof v === 'number' ? Math.round(v * 1000) / 1000 : v === undefined || typeof v === 'object' || typeof v === 'function' ? null : v; }
  boss() { const j = this.j; return [j.boss, j.boss2].filter(Boolean); }

  de(id, p) { if (id !== this.idA) { if (this.lie && !this.j.meneur && !this.j.pars) this.prendsLaSuite(); /* il recharge : le monde ne reste pas figé en l'attendant */ this.idA = id; this.recu = 0; this.tR = undefined; this.dec = null; this.ech.length = 0; this.lie = false; } this.recoit(p); }
  recoit(p) {
    if (!p || p.V !== 2 || !fini(p.t) || !this.j) return; const j = this.j, T = this.T = this.heure();
    this.salle.voit(p); if (p.d || p.M || !this.salle.prete) return; if (p.z || p.a) { this.dort = true; this.vu = T; if (this.lie && !j.meneur) this.prendsLaSuite(); return; } this.dort = false;
    if (p.g !== undefined && p.g !== (j.S.ng | 0)) { if (this.invite && !j.pars && j.vu) { j.vu.sauve(); this.rends(); this.salle.demande = true; } return; }
    const s = T - p.t; if (this.dec === null || s < this.dec || s - this.dec > 1.5) { if (this.dec !== null && Math.abs(s - this.dec) > 1.5) this.ech.length = 0; this.dec = s; } else this.dec += (s - this.dec) * .002; if (this.tR !== undefined && p.t <= this.tR && this.tR - p.t < 5) { this.lisF(p); return; } this.tR = p.t; const age = clamp(T - p.t - this.dec, 0, 1);
    this.vu = T; if (!this.lie) this.liens(p);
    if (p.r !== REG) { this.ailleurs = true; this.lisF(p); if (p.nr > this.nr && !j.pars && j.cine !== 'titre') this.suisPorte(p.r, p.nr); return; } if (this.ailleurs) { this.ailleurs = false; this.tout(); }
    if (p.m && (p.e > this.ep || p.e === this.ep && this.invite || !j.meneur)) this.laisse(p.e); else if (!p.m && !j.meneur && p.e <= this.ep && !this.invite) this.prendsLaSuite();
    if (p.h) this.lisH(p.h, p.t); this.lisF(p); if (p.w && !j.meneur) { this.lisM(p.w, age, p.k); }
  }
  liens(p) { const j = this.j; this.lie = true; this.linkT = this.T; this.file.length = 0; if (!this.f) { this.f = new Fantome(j); } this.neuf = true; this.salue = 0; this.tout(); if (j.prog && j.prog.cale) j.prog.cale(this.invite); }
  lisF(p) { if (fini(p.k)) while (this.file.length && this.file[0][0] <= p.k) this.file.shift(); if (!Array.isArray(p.f)) return; for (const q of p.f) { if (!(q[0] > this.recu)) continue; this.recu = q[0]; /* l'autre est encore dans la contrée d'avant, ou déjà dans celle d'après : ses fleurs, ses ennemis et sa peinture ne sont pas d'ici. Seules passent les valeurs du récit. */ const y = q[1], ici = p.r === REG, d = ici || y !== 'V' ? q[2] : q[2].filter(v => String(v[0]).startsWith('k:')); if (!ici && (y === 'v' ? !String(d[0]).startsWith('k:') : !'VxnLga'.includes(y))) continue; this.commun++; try { this.fait(y, d, p); } catch (e) { if (!this.err) { this.err = e; console.error(e); } } finally { this.commun--; } } }
  foe(id) { const f = this.idM.get(id); return f && !f.mort ? f : null; }
  avec(fn, p) { this.qui = 1; try { return this.muet(fn, p); } finally { this.qui = 0; } }
  fait(y, d) {
    const j = this.j, h = this.h, g = this.f && this.f.h;
    if (y === 'c') { this.stat.recus++; const f = this.foe(d[0]); if (!f || !j.meneur || !d.slice(1, 10).every(fini)) return; f.cpM1 = (f.cpM1 || 0) + d[1]; j.poids = d[8]; j.romp = d[9]; if (d[7]) f.tre = Math.max(f.tre || 0, .05); const pq = j.h.pqP; j.h.pqP = d[10] ? 1 : 0; j.geste = GES[d[11]] || 0; this.avec(() => f.coup(d[1], c.set(d[2], d[3], d[4]).clone(), !!d[5], !!d[6]), f.pos); j.h.pqP = pq; j.poids = j.romp = 1; j.geste = 0; }
    else if (y === 'e') { const f = this.foe(d[0]); if (f && j.meneur) this.avec(() => f.etourdit(+d[1] || 0), f.pos); }
    else if (y === 's') { const f = this.foe(d[0]); if (f && j.meneur) { f.cpM1 = (f.cpM1 || 0) + d[1]; this.avec(() => f.saigne(+d[1] || 0), f.pos); } }
    else if (y === 't') { const f = this.foe(d[0]); if (f && j.meneur) { f.tre = 2; f.nu = Math.max(f.nu || 0, 2); f.eqS = 0; } }
    else if (y === 'b') { const B = this.boss()[d[0]], s = B && B.sceaux[d[1]]; if (s && j.meneur && fini(d[2]) && s.actif && !s.mort) this.avec(() => { const k = s.prend && d[2] < 9e3 ? s.prend(d[2]) : d[2]; if (k > 0) this.inflige(s, k); }, s.centre(V3())); }
    else if (y === 'q') { const B = this.boss()[d[0]], s = B && B.sceaux[d[1]]; if (s && j.meneur && s.actif) this.avec(() => s.coup(d[2], c.set(0, 0, 1).clone(), true, true), s.centre(V3())); }
    else if (y === 'N') { const B = this.boss()[d[0]], s = B && B.sceaux[d[1]]; if (s && s.nuee && j.meneur && s.actif && !s.mort) this.avec(() => s.nuee({ force: clamp(+d[2] || 1, .2, 2) }), s.centre(V3())); }
    else if (y === 'S') { const s = j.sources[d[0]]; if (s && s.et === 'pret' && j.meneur && this.ouvre(s, 1)) s.libere(); }
    else if (y === 'r') { if (h.aterre > 0) { h.rel = Math.min(3, (h.rel || 0) + clamp(d[0] | 0, 1, 3)); j.fx.gerbe(a.copy(h.pos).setY(h.pos.y + .8), [0xffb52e, 0xffffff], 18, 8, { g: -2 }); j.vib(30, .5); j.snd.anneau(h.rel); if (h.rel >= 3) this.releve('Ton ami t’a relevé'); } }
    else if (y === 'R') { if (g) { g.aterre = 0; j.fx.onde(g.pos.x, g.pos.y, g.pos.z, 12, 0xffb52e, .8); } if (d[0]) { j.texte('Ton ami est debout', 1.6); j.evt('releve', g); } }
    else if (y === 'o') { const f = this.foe(d[0]); this.pourMoi(f); }
    else if (y === 'v') this.valeur(d[0], d[1], false);
    else if (y === 'V') { this.liste = d; for (const [k, v] of d) this.valeur(k, v, true); }
    else if (y === 'p' || y === 'P') { for (const q of d) if (Array.isArray(q) && q.every(fini)) this.peins(q, y === 'P'); }
    else if (y === 'g') { if (d[0] > 0 && j.prog && j.prog.gain) j.prog.gain(Math.min(d[0], 1e5), true); }
    else if (y === 'C') { if (!g) return; this.ondeA(d); this.cA = this.T; if (d[3] || this.T - this.cT < 2) this.grande(c.set(d[0], d[1], d[2])); }
    else if (y === 'I') { if (g && this.dist < 90) { j.fx.onde(d[0], d[1], d[2], 8, 0xffffff, .5); j.fx.gerbe(a.set(d[0], d[1], d[2]), [0xffffff, 0xffb52e], 16, 11, { h: 4 }); } }
    else if (y === 'a') this.appelle(d);
    else if (y === 'x') this.suisPorte(d[0], d[1]);
    else if (y === 'n') { if (j.serm) j.serm.ami(d); }
    else if (y === 'L') { if (j.serm) j.serm.recu(d[0]); }
  }
  peins(q, vite) { if (q[2] < 0) { this.j.peinture && this.j.peinture.efface(q[0], q[1], clamp(-q[2], 2, 9), false); return; } const F = this.j.monde.fait; for (let i = F.length - 1; i >= 0; i--) if (Math.abs(F[i][0] - q[0]) < 4 && Math.abs(F[i][1] - q[1]) < 4 && F[i][2] >= q[2] - 2) return; this.j.monde.fleurit(q[0], q[1], clamp(q[2], 1, 900), vite ? .6 : clamp(q[3] || 1, .1, 14)); }

  valeurs() { const j = this.j, V = j.vu, l = {}; j.sources.forEach((s, i) => { if (s.et === 'libre') l['s' + i] = 1; }); V.CAMPS.forEach((k, i) => { if (k.ok) l['c' + i] = 1; }); V.rivieres.forEach((k, i) => { if (k.fait) l['r' + i] = 1; }); V.fleurs.forEach((k, i) => { if (k.pris) l['f' + i] = 1; }); if (j.vic && REG === 1) l.w = 1; if (j.vic2 && REG === 1) l.W = 1; if (j.art) { l.m = Math.floor((j.art.max || 0) / 10) * 10; if (j.art.r.choix) l.y = j.art.r.choix; } for (const k in j.val) l['k:' + k] = j.val[k]; return l; }
  compare() { if (!this.j.vu || this.j.cine === 'titre') return; const l = this.valeurs(); for (const k in l) if (!(this.va[k] >= l[k])) { this.va[k] = l[k]; if (!k.startsWith('k:')) this.dis('v', [k, l[k]]); } }
  tout() { if (!this.j.vu) return; const l = this.valeurs(); Object.assign(this.va, l); this.dis('V', Object.entries(l)); const F = this.j.monde.fait; for (let i = 0; i < F.length; i += 60) this.dis('P', F.slice(i, i + 60)); }
  valeur(k, v, vite) {
    const j = this.j, V = j.vu; if (typeof k !== 'string' || !V) return; if (k.startsWith('k:')) { const q = k.slice(2); if (q === '__proto__' || !(v > (j.val[q] || 0))) return; j.val[q] = v; this.va[k] = v; j.evt('valeur', { cle: q, v, moi: false, vite }); return; } if (this.va[k] >= v) return; this.va[k] = v; const i = +k.slice(1), y = k[0];
    if (y === 's') { const s = j.sources[i]; if (s && s.et !== 'libre') { j.foes.filter(f => f.camp === s).forEach(f => f.fini()); this.mu = 1; s.libere(vite); this.mu = 0; } }
    else if (y === 'c') { const q = V.CAMPS[i]; if (q && !q.ok) { q.ok = true; if (q.l) q.l.forEach(f => f.mort || f.fini()); q.l = null; if (!vite) { j.evt('camp', q); if (Math.hypot(q.x - this.h.pos.x, q.z - this.h.pos.z) < 90) j.texte('Territoire rendu'); } } }
    else if (y === 'r') { const q = V.rivieres[i]; if (q && !q.fait) { if (vite) q.coule(true); else this.muet(() => { q.dist = 0; q.t = 1; q.coule(false); }); } }
    else if (y === 'f') { const q = V.fleurs[i]; if (q && !q.pris) { q.pris = true; q.m.visible = false; if (!vite) { j.fx.essence(this.h.pos, 12); j.texte(`Ton ami a trouvé une fleur d’île, ${V.fleurs.filter(z => z.pris).length} sur ${V.fleurs.length}`, 2.5); j.monde.fleurit(q.m.position.x, q.m.position.z, 40, 2.5); } } }
    else if ((y === 'w' && !j.vic || y === 'W' && !j.vic2) && vite && REG === 1) { j.vu.sauve(); j.S[y === 'w' ? 'vic' : 'vic2'] = 1; if (y === 'W') j.S.vic = 1; this.relance(); }
    else if (y === 'm' && j.art && v > (j.art.max || 0)) { if (vite) j.art.rend && j.art.rend(v); }
    else if (y === 'y' && j.art && !j.art.r.choix) j.art.r.fini(v, vite);
  }
  relance() { const j = this.j; if (j.pars) return; j.pars = true; j.vu.garde(); this.sauveS(); try { sessionStorage.setItem('pig', '2'); } catch (e) {} setTimeout(() => location.reload(), 60); }

  lisM(w, age, k) {
    const j = this.j, V = j.vu, vus = this.vusM = this.vusM || new Set(); vus.clear(); if (!V || j.cine === 'titre') return;
    if (Array.isArray(w.x)) for (const id of w.x) { const f = this.foe(id); vus.add(id); if (f) { f.hp = 0; this.commun++; if (f.pos.distanceTo(this.h.pos) > 48 || this.T - (f.cpT || -9) > 1) this.muet(() => f.meurt(), f.pos); else f.meurt(); this.commun--; this.idM.delete(id); } this.mortsV = this.mortsV || new Map(); this.mortsV.set(id, this.T); }
    if (Array.isArray(w.f)) for (const s of w.f) { const id = s[0]; if (!fini(id) || !fini(s[3]) || !fini(s[5]) || vus.has(id) || this.mortsV && this.mortsV.has(id)) continue; vus.add(id); let f = this.idM.get(id); if (!f || f.mort) { if (!Object.prototype.hasOwnProperty.call(TYPES, s[1])) continue; const cp = s[2] < 0 ? undefined : s[2] >= 100 ? V.CAMPS[s[2] - 100] : j.sources[s[2]]; f = new TYPES[s[1]](j, s[3], s[5], cp); f.cid = id; f.cpK = s[1]; f.pos.set(s[3], s[4], s[5]); this.arme(f); this.idM.set(id, f); j.foes.push(f); j.fx.gerbe(f.centre(a), [0xffffff], 12, 7); f.cpX = -1; } this.laisseF(f, s, age, k); }
    for (const f of j.foes) if (!f.mort && !f.local && !vus.has(f.cid)) { f.cpA = f.cpA || this.T; if (this.T - f.cpA > .25) { f.fini(); this.idM.delete(f.cid); } } else f.cpA = 0;
    if (Array.isArray(w.s)) w.s.forEach((s, i) => { const q = j.sources[i]; if (!q) return; const e = SET[s[0]]; q.jg = s[2]; if (e === 'libre') { if (q.et !== 'libre') this.valeur('s' + i, 1, this.neuf); } else if (q.et !== 'libre' && e) { if (q.et !== e) { if (e === 'combat' && q.pos.distanceTo(this.h.pos) < 90) j.repos = [q.pos.x + 5, q.pos.y + 2, q.pos.z + 11]; if (e === 'pret' && q.pos.distanceTo(this.h.pos) < 90) j.crie('La fleur est à vous. Frappez-la ensemble !', 4); q.et = e; } q.n = s[1]; } });
    if (Array.isArray(w.b)) this.boss().forEach((B, i) => w.b[i] && this.laisseB(B, w.b[i], i, age, k)); if (w.v) for (const q in w.v) if (Object.prototype.hasOwnProperty.call(j.suivis, q)) j.suivis[q][1](w.v[q], this.neuf); this.neuf = false;
  }
  laisseF(f, s, age, k) {
    const C = f.constructor.champs, m = Math.min(age, .25); f.cib = s[18] ? this.h : this.f.h; c.set(s[3] + s[6] * m, s[4] + (f.pose === false ? 0 : 0), s[5] + s[8] * m); f.cpE = f.cpE || V3(); f.cpE.subVectors(c, f.pos); if (f.cpE.lengthSq() > 36) { f.pos.copy(c); f.cpE.set(0, 0, 0); } if (Math.abs(wrap(s[9] - f.yaw)) > .5) f.yaw += wrap(s[9] - f.yaw) * .4;
    if (f.cpN && k < f.cpN && this.T - f.cpT < 1.2) return; f.cpN = 0; if (f.recoit) f.recoit(s[21]); f.max = s[14]; f.hp = Math.max(.01, s[13]); f.eq = s[15]; f.nu = Math.max(0, s[16] - age); f.tre = Math.max(f.tre > 0 && s[19] <= 0 ? 0 : f.tre || 0, s[19] - age); const e = String(s[10]), te = s[11] - age;
    if (s[12] !== f.cpX) { const der = f.cpX; f.cpX = s[12]; if (f.et !== e && der !== -1 && f.et !== 'va' && f.te < .35 && f.te > -.2) { f.te = 0; f.maj(.001); } if (C && Array.isArray(s[20])) C.forEach((q, i) => pose1(f, q, s[20][i])); else if (!C && s[20] && typeof s[20] === 'object') for (const q of Object.keys(s[20])) pose1(f, q, s[20][q]); f.teinte = s[17]; if (f.et !== e) { f.et = e; f.te = te; f.vel.set(s[6], s[7], s[8]); } else if (Math.abs(f.te - te) > .1) f.te = te; f.cpL = 0; }
    else if (f.et !== e) { if (!f.cpL) f.cpL = this.T; else if (this.T - f.cpL > .7) { f.et = e; f.te = Math.max(te, .05); f.cpL = 0; } } else { f.cpL = 0; if (e !== 'va' && Math.abs(f.te - te) > .15) f.te = te; }
    if (e === 'va' && f.et === 'va') { f.vel.x = s[6]; f.vel.z = s[8]; if (s[7] > 3) f.vel.y = s[7]; }
  }
  bouge(f, dt) { const j = this.j; if (!f.cpW) this.arme(f); if (j.meneur || f.local) { f.maj(dt); return; } if (!f.cid) { if ((f.cpA = f.cpA || this.T) < this.T - .3) f.fini(); return; } if (f.et === 'va') f.te = Math.max(.06, f.te) + dt; try { f.maj(dt); } catch (e) { if (!this.err) { this.err = e; console.error(e); } f.et = 'va'; f.te = 1; } if (f.cpE) { const k = 1 - Math.exp(-9 * dt); a.copy(f.cpE).multiplyScalar(k); f.pos.add(a); f.cpE.sub(a); } }
  vise(f, dt) {
    const j = this.j, h = this.h; if (!this.present) return f.cib = h; if (!j.meneur) return f.cib || (f.cib = h); f.cpM0 = Math.max(0, (f.cpM0 || 0) * (1 - dt * .25)); f.cpM1 = Math.max(0, (f.cpM1 || 0) * (1 - dt * .25)); f.cpV = (f.cpV || 0) - dt; const g = this.f.h, v = q => q.et !== 'mort' && !q.abs && !(q.inv > 3); if (!v(h) && !v(g)) return f.cib = h; if (!v(h)) return f.cib = g; if (!v(g)) return f.cib = h; if (f.cpV > 0 && (f.cib === h || f.cib === g)) return f.cib;
    f.cpV = f.lourd ? 2.5 : 1.3; let n0 = 0, n1 = 0; for (const o of j.foes) if (o !== f && !o.mort && !o.local) o.cib === g ? n1++ : n0++; const S = (q, m, n) => q.pos.distanceTo(f.pos) + n * 3.5 - Math.min(9, m / f.max * 30) - (f.cib === q ? 3 : 0); return f.cib = S(h, f.cpM0, n0) <= S(g, f.cpM1, n1) ? h : g;
  }
  degats(f, d) { const j = this.j; if (!this.lie) return d; if (f.cpO > this.T && f.cpQ !== (j.meneur ? this.qui : 1) && this.dist < PRES) d *= 1.5; if (!j.meneur && !f.local) return Math.max(0, Math.min(d, f.hp - .01)); return d; }
  rompu(f) { if (!this.present || !this.j.meneur || this.dist > PRES) return; f.cpO = this.T + 3; f.cpQ = this.qui; if (this.qui) this.pourMoi(f); else this.dis('o', [f.cid]); }
  pourMoi(f) { if (!f) return; const j = this.j; f.cpO = this.T + 3; f.cpQ = 1 - (j.meneur ? 0 : 1); if (!j.meneur) f.cpQ = 0; else f.cpQ = 1; const o = this.mu; j.fx.onde(f.pos.x, f.pos.y + .3, f.pos.z, 9, 0x19dcc9, .7); this.apresM = 'Ouvert pour toi, frappe !'; if (!o) { j.texte(this.apresM, 1.4); this.apresM = ''; } }

  adapte(B) {
    if (B.cpA) return; B.cpA = 1; const j = this.j; if (B.partage) return;
    if (B.engage && B.tete && B.dir) { B.partage = ['et', 'phase', 'tete', 'dir', 'ac', 'ta', 'V', 'Vb', 'sens', 't']; B.tenus = ['tS']; B.nul = ['tSol']; B.genre = 'nuee'; }
    else if (j.art && B === j.art.r) { B.genre = 'rieur'; if (ART) j.suit('pouls', () => B.et === 'combat' ? ART.V * U.uT.value + U.uDec.value : 0, v => { if (!v || B.et !== 'combat') return; const e = ART.T * ART.V, d = v - ART.V * U.uT.value - U.uDec.value, q = ((d % e) + e * 1.5) % e - e / 2; if (Math.abs(q) > 2) U.uDec.value += q; }); }
  }
  armeB(B, i) { this.adapte(B); for (let k = 0; k < B.sceaux.length; k++) { const s = B.sceaux[k]; if (s.nuee && !s.armeN) { s.armeN = 1; const nu = s.nuee; s.nuee = q => { if (this.lie && !this.j.meneur && s.actif) { this.dis('N', [i, k, r2(q.force || 1)]); s.cpT = this.T; s.cpN = this.n; } return nu.call(s, q); }; } if (s.armeC || !s.max) { if (!s.armeC && s.coup) { s.armeC = 1; const co = s.coup; s.coup = (...x) => { if (this.lie && !this.j.meneur) { this.dis('q', [i, k, r1(x[0] || 1)]); return; } return co.apply(s, x); }; } continue; } s.armeC = 1; const co = s.coup; s.coCo = co; s.coup = (d, dir, fort, perce) => { if (!this.lie || !s.actif || s.mort) return co.call(s, d, dir, fort, perce); const h0 = s.hp; s.hp = h0 + 1e6; const r = co.call(s, d, dir, fort, perce), dd = h0 + 1e6 - s.hp; s.hp = h0; if (!(dd > 0)) return r; s.moiT = this.T; if (this.j.meneur) this.inflige(s, dd); else { this.dis('b', [i, k, r1(dd)]); s.hp = Math.max(.01, h0 - dd / (this.present ? 1.6 : 1)); s.cpN = this.n; s.cpT = this.T; } return r; }; } }
  inflige(s, dd) { if (this.present) dd /= 1.6; s.blanc = 1; if (s.hp - dd > 0) s.hp -= dd; else this.tueS(s); }
  tueS(s) { s.actif = true; s.ouv = 1; s.pris = 0; s.hp = .001; this.commun++; try { s.coCo.call(s, 1, c.set(0, 0, 1).clone(), true, false); } finally { this.commun--; } }
  laisseB(B, p, i, age, k) {
    const j = this.j; this.armeB(B, i); if (B.genre === 'rieur' && this.neuf && B.et === 'combat') B.phase = Math.min(2, B.sceaux.filter(s => s.max && s.hp <= 0).length); const v = this.neuf, r = B.recuC = B.recuC || {}, et = String(p[0]);
    if (B === j.boss && B.et === 'erre' && et !== 'erre' && et !== 'paix') { if (v || et !== 'eveil') { B.eveille(); if (et !== 'eveil') { B.te = 12.7; B.maj(.001); } } else if (B.pos.distanceTo(this.h.pos) < 300) j.eveilD(); else B.eveille(); }
    if (B === j.boss2 && B.et === 'absente' && et !== 'absente' && B.parait) { B.parait(et === 'paix'); if (!v) j.crie('Lève les yeux ! La Traîne a senti les bleus revenir.', 3); } else if (B === j.boss2 && et === 'combat' && B.et !== 'combat' && B.et !== 'absente' && j.art && B.eveille && B.max === undefined && j.eveilR) { B.eveille(); }
    if (Array.isArray(p[2])) p[2].forEach((q, n) => { const s = B.sceaux[n]; if (!s) return; if (!s.max) { s.actif = !!q[2]; return; } if (q[0] <= 0) { if (s.hp > 0) { if (v) { s.hp = 0; s.actif = false; if (s.o) s.o.visible = false; } else if (s.moiT > this.T - 1.2) this.tueS(s); else this.muet(() => this.tueS(s), s.centre(V3())); } return; } if (s.hp <= 0) { /* brisé ici pendant la coupure : il le reste pour les deux */ if (this.T - (this.duT || -99) < 20 && !v) { s.cpR = s.cpR || this.T; if (this.T - s.cpR > 1.5) { s.cpR = this.T + 1; this.dis('b', [i, n, 9999]); } } return; } s.cpR = 0; s.actif = !!q[2]; if (!(s.cpN && k < s.cpN && this.T - s.cpT < 1.2)) { s.hp = q[0]; if (s.recu && fini(q[4])) s.recu(q[4]); if (Math.abs((s.ouv || 0) - q[1]) > .15 && !(s.ouvT > 0 && q[1] < 1)) s.ouv = q[1]; if (q[3] > (s.ouvT || 0) + .4) { s.ouvT = q[3]; s.ouv = 1; } } });
    const av = B.et, P = B.partage; if (!P) { if (et !== r.et) { r.et = et; if (B.et !== et && B.et !== 'paix' && et !== 'paix' && B.et !== 'absente') B.et = et; } return; }
    if (B.genre === 'nuee' && et === 'combat' && B.et === 'vole') { if (!v && j.ct && j.ct.engage) j.ct.engage(); else B.engage(); } if (v && B.voiles && B.coupe) B.voiles.forEach((s, n) => { if (s.hp <= 0) B.coupe[n] = 1; });
    if (B.reflets && B.et === 'fin' && et === 'paix') { B.te = 0; B.fin(.001); }
    if (B.reflets && B.passe && B.et === 'combat') { const ph = p[3][P.indexOf('phase')]; if (et === 'fin') B.vaincu(); else if (et === 'combat' && ph > B.phase) B.passe(ph); }
    const nv = P.some((n, q) => (typeof p[3][q] === 'string') && n !== 'et' && r[n] !== p[3][q]);
    P.forEach((n, q) => { const x = p[3][q]; if (x === null || x === undefined) return; if (x && x.p) { const o = B[n]; if (!o || !o.isVector3) return; c.fromArray(x.p); if (v || o.distanceTo(c) > 8) { if (B.hist && n === 'tete') { a.subVectors(c, o); for (const q of B.hist) q.add(a); } o.copy(c); } else o.lerp(c, .25); return; } if (typeof x !== 'number') { if (x !== r[n]) { r[n] = x; r['t_' + n] = this.T; if (n !== 'et' || v) { if (n === 'ac' && B[n] !== x) B.neuf = true; B[n] = x; } } if (B[n] !== x && this.T - r['t_' + n] > (n === 'et' ? .35 : .7) && !(n === 'et' && B.et === 'paix')) { B[n] = x; r['t_' + n] = this.T; } return; }
      if (n === 'yaw') { const e = wrap(x - B.yaw); B.yaw += v || Math.abs(e) > .8 ? e : e * .25; } else if (n === 'te' || n === 'at' || n === 'ta') { const e = x - (B[n] || 0); if (v || nv || Math.abs(e) > .5 || e > .15 && n === 'at') B[n] = x; } else B[n] = x; });
    if (av !== B.et && B.suit) B.suit(av, v);
  }
  tiens() { if (this.j.meneur || !this.lie) return; for (const B of this.boss()) if (B.tenus) for (const n of B.tenus) if (B[n] < .5) B[n] = .5; for (const B of this.boss()) { if (B.nul) for (const n of B.nul) B[n] = 0; } }

  ouvre(s, qui) { const j = this.j; if (!this.lie) return true; if (!j.meneur) { this.dis('S', [j.sources.indexOf(s)]); j.fx.onde(s.pos.x, s.pos.y + 1, s.pos.z, 9, 0xffb52e, .5); j.snd.anneau(2); return false; } if (!this.present) return true; const D = q => Math.hypot(q.pos.x - s.pos.x, q.pos.z - s.pos.z) < 14, deux = D(this.h) && D(this.f.h); s.jg = (s.jg || 0) + (deux ? .5 : .25); j.fx.onde(s.pos.x, s.pos.y + 1, s.pos.z, 7 + 8 * s.jg, 0xffb52e, .5); if (!qui) j.snd.anneau(s.jg * 4 | 0); if (s.jg >= .99) return true; if (D(this.h)) j.texte(deux ? 'Encore, ensemble !' : 'Elle s’ouvre. À deux, c’est plus vite', 1.2); return false; }

  tombe() { const j = this.j, h = this.h, g = this.present ? this.f.h : null; if (h.aterre > 0) return true; if (g && !(g.et === 'mort')) { h.aterre = 25; h.rel = 0; h.et = 'mort'; j.texte('À terre. Rampe vers ton ami', 2.6); j.vib(120, 1); return true; } if (g || this.dg <= 0) return false; this.dg--; h.aterre = 1.6; h.rel = 0; this.dogT = 1.4; return true; }
  finTerre() { const h = this.h; if (!(h.aterre > 0)) return; h.rel = 0; if (this.dg > 0 && !this.present) { h.aterre = 1.6; this.dg--; this.dogT = 1.4; } else { h.aterre = 0; this.dogT = 0; this.j.mort(); } }
  releve(t) { const j = this.j, h = this.h; h.aterre = 0; h.rel = 0; h.hp = Math.max(1, Math.round(h.max * .45)); h.ral = 0; h.et = 'air'; h.surSol = false; h.sup = null; h.vel.set(0, 9, 0); h.vol = h.volMax; h.inv = 2.6; j.rouge = 0; a.copy(h.pos).y += 1; j.fx.gerbe(a, [0xffb52e, 0xffffff, 0xff2f86], 46, 12); j.fx.onde(h.pos.x, h.pos.y, h.pos.z, 13, 0xffb52e, .8); j.snd.parfait(); j.vib(60, .8); j.texte(t, 2); this.dis('R', [1]); if (this.present) j.evt('releve', h); }
  terre(dt) { const h = this.h, j = this.j; if (!(h.aterre > 0)) return; if (h.et !== 'mort') { h.aterre = 0; return; } if (this.dogT > 0) { if ((this.dogT -= dt) <= 0) { this.releve('Dogu te relève'); j.primo('Debout. Je ne pourrai pas le refaire avant la prochaine source.'); } return; } if (!j.cine) h.aterre -= dt; const g = this.present ? this.f.h : null; if (h.aterre <= 0 || !g || g.et === 'mort') { if (!g) return this.finTerre(); h.aterre = 0; j.mort(); } }

  lisH(s, t) { if (!s.slice(0, 7).every(fini)) return; const l = this.ech; if (l.length && t <= l[l.length - 1].t) return; l.push({ t, s }); while (l.length > 24) l.shift(); this.f.s = s; }
  place(s, o) { const m = s[21] ? this.mobs()[s[21] - 1] : null; if (m) return o.set(s[22], s[23], s[24]).applyMatrix4(m.mat); return o.set(s[0], s[1], s[2]); }
  anime(dt) {
    const F = this.f, h = F.h, l = this.ech, s = F.s; if (!s) return; const rt = this.T - this.dec - RETARD; let i = l.length - 1; while (i > 0 && l[i - 1].t > rt) i--; const B = l[i], A = l[Math.max(0, i - 1)]; this.place(B.s, b); if (A !== B && B.t > A.t) { const k = clamp((rt - A.t) / (B.t - A.t), 0, 1.6); this.place(A.s, a); if (a.distanceTo(b) > 25) a.copy(b); else a.lerp(b, k); } else a.copy(b);
    if (!this.reg1 || h.pos.distanceTo(a) > 20) { h.pos.copy(a); this.reg1 = 1; h.ru.forEach(r => r.net = true); } else h.pos.lerp(a, 1 - Math.exp(-28 * dt)); h.vel.set(B.s[3], B.s[4], B.s[5]); h.yaw = dampA(h.yaw, B.s[6], 18, dt); const q = B.s, fl = q[8], et = ETATS[q[7]] || 'sol', e0 = h.et; h.et = et; h.surSol = !!(fl & 1); h.esq = fl & 2 ? .2 : 0; h.touche = fl & 4 ? .2 : 0; h.sprint = fl & 8 ? 1 : 0; h.abs = !!(s[8] & 48); h.lance = fl & 64 ? 1 : 0; h.monte = h.vel.length() > 1 ? 1 : 0; const m = q[21] ? this.mobs()[q[21] - 1] : null; h.sup = m && !(fl & 128) ? m : null; h.gr = m && fl & 128 ? { o: m, n: V3(0, 0, 1), l: V3(q[22], q[23], q[24]) } : null; h.hp = s[14]; h.max = Math.max(1, s[15]); h.aterre = s[16]; if (!(h.aterre > 0)) h.rel = 0; else h.rel = Math.max(h.rel || 0, s[17]); h.jauge = s[18]; h.tVol = h.surSol ? 0 : h.tVol + dt; F.arme(String(s[19]), clamp(s[20] | 0, 0, 2), s[20] % 1 > 0 ? 1 : 0);
    if (F.n && q[9] !== F.n[0]) { const C = h.coup = h.arme.coups[clamp(q[10] | 0, 0, h.arme.coups.length - 1)]; h.attN = C.p; h.att = h.attD = C.D; h.attH = C.H; h.attF = 0; h.attAir = !h.surSol; h.arcs(); if (this.dist < 40) this.j.snd.lame(0); } if (F.n && q[11] !== F.n[1]) { h.fau = h.fauD = clamp(q[12], .2, 1.4); this.j.fx.arc(h.g, 4.8, -3, 3, .1, 0x19dcc9, .9, .34); } if (F.n && q[13] !== F.n[2]) h.bat = .42; F.n = [q[9], q[11], q[13]]; h.t += dt; h.att = Math.max(0, h.att - dt); h.attF += dt; h.fau = Math.max(0, h.fau - dt); h.bat = Math.max(0, h.bat - dt);
    if (e0 === 'pique' && h.surSol) { this.j.fx.onde(h.pos.x, h.pos.y, h.pos.z, 8, 0xffffff, .5); h.tasse(-8); } h.inv = h.abs ? 9 : 0; h.skim = 0; const iv = h.inv; h.inv = 0; h.anime(dt); h.inv = iv; h.cib0.visible = false; const v = !(h.abs && Math.sin(this.T * 6) > .4) && this.j.cine !== 'titre'; h.g.visible = v;
  }

  evt(nom, x) {
    const j = this.j, h = this.h; if (nom === 'corolle' && x === h) { this.cT = this.T; const g = this.present && this.T - this.cA < 2; this.dis('C', [r1(h.pos.x), r1(h.pos.y), r1(h.pos.z), g ? 1 : 0]); if (g) this.grande(this.f.h.pos); }
    if (nom === 'pigment' && this.lie && !this.commun) this.dis('g', [x]); if (nom === 'source' || nom === 'repos') this.dg = 1; if (nom === 'boss') this.dg = 1; if (nom === 'mort') { h.aterre = 0; } if (nom === 'part') { if (!this.suisP) { this.nr++; this.dis('x', [x, this.nr]); } this.sauveS(); }
  }
  ondeA(d) { const j = this.j; for (const k of [0xffa416, 0xffffff, 0x19dcc9]) j.fx.onde(d[0], d[1] + rnd(1), d[2], 15, k, .5 + rnd(.4)); j.fx.gerbe(a.set(d[0], d[1] + 1, d[2]), [0xffa416, 0x19dcc9, 0xffffff], 50, 20, { s: 1.5, h: 4 }); if (this.dist < 80) j.snd.corolle(); }
  grande(o) { const j = this.j, h = this.h; if (this.T - this.gT < 3) return; this.gT = this.T; const m = o.clone().lerp(h.pos, .5); j.texte('Grande Corolle !', 2.4); j.snd.source(); j.snd.impact(); j.ralenti = Math.max(j.ralenti, 1.1); j.secoue(1.2); j.kick(14); j.vib(160, 1); h.inv = Math.max(h.inv, 1.4); h.soigne(1); const R = Math.min(60, 26 + o.distanceTo(h.pos) * .5); [0xffffff, 0xff2f86, 0xffa416, 0x19dcc9, 0x3f63ff].forEach((k, i) => j.fx.onde(m.x, m.y + i * .9, m.z, R * (.6 + i * .14), k, .9 + i * .22)); for (const p of [m, h.pos, o]) j.fx.gerbe(a.copy(p).setY(p.y + 2), [0xff2f86, 0xffa416, 0x19dcc9, 0xffffff], 90, 30, { s: 2.4, l: 1.8, h: 12 }); j.monde.fleurit(m.x, m.z, R, 1.8); j.fx.proj.length = 0; this.nG = (this.nG || 0) + 1; if (!j.meneur) return; for (const f of [...j.foes]) if (!f.mort && !f.local && f.pos.distanceTo(m) < R) { n1.subVectors(f.pos, m).setY(0).normalize(); f.coup(110 * h.dmg, n1.clone(), true, true); } }
  appel() { const j = this.j, h = this.h; if (!this.present) return j.texte('Ton ami n’est pas là', 1.4); if (this.T - (this.apT || -99) < 6) return; this.apT = this.T; this.dis('a', [r1(h.pos.x), r1(h.pos.y), r1(h.pos.z)]); j.texte('Tu appelles ton ami', 1.6); j.snd.anneau(3); j.fx.onde(h.pos.x, h.pos.y, h.pos.z, 14, 0xffb52e, .9); j.fx.gerbe(a.copy(h.pos).setY(h.pos.y + 2), [0xffb52e, 0xff2f86, 0xffffff], 30, 6, { h: 16, l: 1.8 }); }
  appelle(d) {
    if (!d.slice(0, 3).every(fini)) return; const j = this.j, h = this.h, M = j.monde, f = this.f.h; j.snd.anneau(5); j.snd.source(); j.vib(50, .7); this.finAppel(); this.ap = { t: 25, p: V3(d[0], d[1], d[2]) }; const D = h.pos.distanceTo(this.ap.p); j.texte(D > 25 ? 'Ton ami t’appelle. Suis les pétales' : 'Ton ami t’appelle', 2.4); if (D < 25) return;
    const n = Math.max(4, Math.min(9, D / 45 | 0)), l = []; a.subVectors(this.ap.p, h.pos).setY(0).normalize(); for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(h.pos.x + a.x * 7, d[0], k), z = lerp(h.pos.z + a.z * 7, d[2], k); l.push([x, Math.max(lerp(h.pos.y + 3, d[1] + 3, k), sol(x, z) + 5) + Math.sin(k * Math.PI) * Math.min(26, D * .12), z]); } const av = j.scene.children.length; M.courant(l, 8); this.ap.c = M.courants[M.courants.length - 1]; this.ap.o = j.scene.children[av];
  }
  finAppel() { const q = this.ap; if (!q) return; if (q.c) { const L = this.j.monde.courants, i = L.indexOf(q.c); if (i >= 0) L.splice(i, 1); if (this.h.dansC === q.c) this.h.dansC = null; if (q.o) { q.o.removeFromParent(); q.o.geometry.dispose(); q.o.material.dispose(); } } this.ap = null; }
  guide(dt) { const q = this.ap; if (q && ((q.t -= dt) <= 0 || this.h.pos.distanceTo(q.p) < 14 && !this.h.dansC)) this.finAppel(); if (this.apresM) { this.j.texte(this.apresM, 1.4); this.apresM = ''; } }
  suisPorte(r, nr) { const j = this.j; if (!(r >= 1 && r <= 5) || !(nr > this.nr) || j.pars) return; this.nr = nr; if (r === REG) return; this.suisP = 1; j.texte('Ton ami passe la porte', 2); j.part(r); }

  prete() { const j = this.j; j.vu.sauve(); const S = j.S, o = {}; for (const k in S) if (MONDE.test(k)) o[k] = S[k]; o.reg = REG; return { s: o, nr: this.nr }; }
  entre(m, code) { if (!m || typeof m.s !== 'object') return; const moi = lis(localStorage, 'pigment.essai.v1') || {}, S = {}; for (const k in moi) if (!MONDE.test(k)) S[k] = moi[k]; for (const k in m.s) if (MONDE.test(k)) S[k] = m.s[k]; S.jeu = 1; S.lib = S.lib || [0, 0, 0]; S.reg = clamp(S.reg | 0, 1, 5) || 1; if (S.prog) S.prog = { ...S.prog, perte: null, sols: {} }; const g3 = this.j.serm && this.j.serm.pret; if (g3) { S.talP = S.tal || []; S.dueP = S.due || 0; S.rend = clamp(S.talP.length - 3, 0, 12); S.tal = g3; S.due = 0; } /* parti avec son ami : trois talents gardés là-bas, les siens l'attendent chez lui */ ecris(localStorage, 'pigment.essai.ami', S); ecris(sessionStorage, 'pigD', { ...(this.ses || {}), code, ami: 1, ep: 0, nr: m.nr | 0, men: 0 }); this.fige = 1; this.j.pars = true; try { sessionStorage.setItem('pig', '2'); } catch (e) {} setTimeout(() => location.reload(), 80); }
  rends() { const A = lis(localStorage, 'pigment.essai.ami'); if (!A || !A.prog || !this.invite) return; const v = lis(localStorage, 'pigment.essai.v1') || {}; for (const k in A) if (!MONDE.test(k) && k !== 'opt' && k !== 'prog' && !(A.talP && /^(tal|due|rend|talP|dueP)$/.test(k))) v[k] = A[k]; if (A.talP) { v.tal = [...new Set([...A.talP, ...A.tal || []])].slice(0, Math.max(15, A.talP.length)); v.due = A.dueP || 0; } const p = v.prog || {}; v.prog = { ...A.prog, perte: p.perte || null, sols: p.sols || {}, ouv: Math.max(p.ouv || 1, A.prog.ouv || 1) }; ecris(localStorage, 'pigment.essai.v1', v); }
  sauve(S) { S['v' + REG] = { ...this.j.val }; }
  charge(S) { const l = S['v' + REG]; if (l) for (const k in l) if (k !== '__proto__' && l[k] > (this.j.val[k] || 0)) { this.j.val[k] = l[k]; this.j.evt('valeur', { cle: k, v: l[k], moi: false, vite: true }); } if (this.invite && this.j.prog && this.j.prog.cale) this.j.prog.cale(true); }

  maj() { if (this.lie) { this.boss().forEach((B, i) => { if (B.sceaux) this.armeB(B, i); }); this.tiens(); } const B = this.j.boss; if (B && B.et !== this.bE) { if (this.bE === 'erre') this.dg = 1; this.bE = B.et; } }
  hud(dt) { this.salle.hud(dt); }
}
const n1 = V3();
