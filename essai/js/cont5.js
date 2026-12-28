import { THREE, CT, U, V3, M4, clamp, lerp, damp, sst, merge, petale } from './core.js?v=abee2305';
import { vif } from './hero.js?v=abee2305';
import { sol, LIEUX } from './world.js?v=abee2305';
import { Nuee } from './essaim-nuee.js?v=abee2305';
import { Noyau, Souvenir, houle } from './noyau-monde.js?v=abee2305';
import './noyau-echos.js?v=abee2305';
import { Blanc, Oriane } from './noyau-blanc.js?v=abee2305';
import { Fin } from './noyau-fin.js?v=abee2305'; import { Lieux5 } from './noyau-lieux.js?v=abee2305';
const ECHOS = { echoD: 'L’Écho de la Danseuse', echoR: 'L’Écho du Rieur', echoT: 'L’Écho de la Traîne' };
const a = V3(), c = V3(), [CX, CZ] = (CT && CT.COEUR) || [0, 0], NIDS = [[-86, 176, 7, 0], [96, 40, 7, 1], [-138, -48, 7, 2], [-36, -158, 8, 0], [36, -158, 8, 1]];
const DER = [6, -106]; // le dernier repos, au bord de l'arène : on y revient après chaque chute, et le Blanc attend qu'on descende
export class Contree {
  constructor(j) {
    this.j = j; this.fini = false; this.N = new Noyau(j); this.sou = new Souvenir(j); this.boss = new Blanc(j, this.N); this.fin = new Fin(j, this.N, this.boss); j.ess = new Nuee(j, NIDS, { suit: 2 }); j.S.nuee = 1;
    j.sources.forEach(s => s.vagues = CT.VAGUES[0]); CT.alerte = CT.ALERTES; this.tO = 0; this.dits = {}; const me = this; j.mods.push({ hud: dt => me.image(dt), evt: (n, x) => me.evt(n, x), but: () => me.seul && !j.adieu ? { p: me.seul.pos, y: 4, t: 'Le dernier' } : null }); CT.annonce = (s, nb, dt) => me.annonce(s, nb, dt); this.lx = new Lieux5(j, this); this.ordre(); }
  ordre() { const S = this.j.sources, n = S.filter(s => s.et === 'libre').length; this.n = n; S.forEach((s, i) => { s.vagues = CT.VAGUES[i]; if (s.et !== 'libre') CT.voix[i] = CT.VOIX[Math.min(n, 2)]; }); const P = [[LIEUX.depart[0], LIEUX.depart[1], 26]]; for (const s of S) if (s.et === 'libre') P.push([s.pos.x, s.pos.z, 58]); if (this.j.secrets) for (const l of this.j.secrets.L) if (l.et >= 3) P.push([l.pos.x, l.pos.z, 22]); if (this.lx) P.push(...this.lx.prot()); if (this.fini) P.push([0, 0, 2000]); if (n === 3) P.push([DER[0], DER[1], 9]); this.N.prot = P;
    if (n >= 2 && !(this.j.val['n.houle'] > 0)) this.sou.ouvre(); if (n === 3 && this.N.veut !== 1) this.N.veut = this.j.val['n.houle'] > 0 ? 1 : 0; }
  annonce(s, nb, dt) {
    const j = this.j, k = s.vg[s.n] && s.vg[s.n].findIndex(t => ECHOS[t]); if (k === undefined || k < 0) return true; const q = j.proche(s.pos);
    if (s.anT > 0 && j.tps - s.anL < 1) { s.anL = j.tps; if ((s.anT -= dt) > 0) return false; s.anT = 0; return true; }
    s.anT = 0; if (nb > 0 && s.et === 'combat' && j.foes.some(f => f.camp === s && !f.mort) || j.cine || j.ecran || q.et === 'mort' || Math.hypot(q.pos.x - s.pos.x, q.pos.z - s.pos.z) > 48) return false; if (j.foes.some(f => !f.mort && !f.leger && f.pos.distanceTo(q.pos) < 40)) return false; const e = j.ess; if (e && (e.P.some(o => o.et === 'fuit') || e.bo.get(q) && e.bo.get(q).k > .3)) return false;
    s.anT = 3; s.anL = j.tps; j.monte('n.echo', (Math.floor((j.val['n.echo'] || 0) / 12) + 1) * 12 + j.sources.indexOf(s) * 4 + Object.keys(ECHOS).indexOf(s.vg[s.n][k])); return false;
  }
  signal(v) { const j = this.j, s = j.sources[Math.floor(v % 12 / 4)], n = Object.values(ECHOS)[v % 4]; if (!s || !n) return; const x = s.pos.x + Math.sin(1) * 13, z = s.pos.z + Math.cos(1) * 13; this.si = { t: 3, p: V3(x, sol(x, z), z) }; if (j.h.pos.distanceTo(s.pos) < 90) { j.carte(n, 'Il vient. Prépare-toi.', 3); j.snd.cri(.7); j.secoue(.3); } }
  phare(dt) {
    const j = this.j, S = this.si; let p = null, o = 0; if (S && S.t > 0) { S.t -= dt; p = S.p; o = .75; if ((this.tOn = (this.tOn || 0) - dt) <= 0) { this.tOn = .5; j.fx.onde(p.x, p.y + .3, p.z, 5 + (3 - S.t) * 3, 0xff2a44, .7); j.fx.gerbe(a.set(p.x, p.y + 1, p.z), [0xffffff, 0xff2a44], 14, 9, { h: 7, g: -4 }); } } else { const f = j.foes.find(q => !q.mort && Object.values(ECHOS).includes(q.titre)); if (f && f.dh > 26) { p = f.pos; o = .5; } }
    if (!this.ph) { if (!p) return; this.ph = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.9, 90, 12, 1, true).translate(0, 45, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uO: { value: 0 } }, vertexShader: 'varying float v; void main(){ v=uv.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying float v; uniform float uO; void main(){ gl_FragColor=vec4(mix(vec3(1.,.95,.9),vec3(1.,.16,.27),smoothstep(0.,.3,v)),uO*pow(1.-v,1.4)); }' })); this.ph.frustumCulled = false; j.scene.add(this.ph); }
    const u = this.ph.material.uniforms.uO; u.value = damp(u.value, j.cine || j.adieu ? 0 : o, 5, dt); this.ph.visible = u.value > .02; if (p) this.ph.position.copy(p);
  }
  dernier(dt) {
    const j = this.j; let c = null; const n = new Map(); for (const f of j.foes) if (!f.mort && f.camp) n.set(f.camp, (n.get(f.camp) || 0) + 1); this.deN = this.deN || new WeakMap(); for (const [k, v] of n) if (v > (this.deN.get(k) || 0)) this.deN.set(k, v); /* un guetteur seul depuis toujours n'est le dernier de rien */ for (const f of j.foes) if (!f.mort && f.camp && !f.titre && !f.boss && !f.gene && n.get(f.camp) === 1 && this.deN.get(f.camp) > 1 && f.dh < 90 && (!c || f.dh < c.dh)) c = f;
    if (c !== this.de) { this.de = c; this.deT = 0; } this.seul = null; if (!c || j.cine || this.boss && this.boss.et === 'combat') return; if (c.hp !== this.deH || c.et === 'nait') { this.deH = c.hp; this.deT = 0; } else this.deT += dt; if (this.deT > 5) this.seul = c; if (this.deT < 10 || !j.meneur || j.tousMorts()) return;
    const h = j.proche(c.pos), x = c.pos.x - h.pos.x, z = c.pos.z - h.pos.z, D = Math.hypot(x, z) || 1; if (D < 9) return; if (this.deT > 15) { c.pos.set(h.pos.x + x / D * 8, 0, h.pos.z + z / D * 8); c.pos.y = Math.max(sol(c.pos.x, c.pos.z), h.pos.y); this.deT = 8; j.fx.gerbe(a.copy(c.pos).setY(c.pos.y + 1), [0xffffff, 0xff2a44], 16, 8); return; }
    const k = Math.min(D - 8, 15 * dt) / D; c.pos.x -= x * k; c.pos.z -= z * k; c.pos.y = Math.max(sol(c.pos.x, c.pos.z), damp(c.pos.y, h.pos.y, 2, dt));
  }
  seuil() { return [0, sol(0, -102) + .5, -102]; }
  derniere() {
    const j = this.j, h = j.h, B = this.boss, on = this.n === 3 && (this.N.veut === 1 || B.et === 'combat') && !this.fini && B.et !== 'choix'; if (on && !this.fl) { const g = [], y = sol(...DER); for (let i = 0; i < 12; i++) { const k = i % 2, t = i / 12 * 6.2832; g.push({ g: petale(k ? 2.3 : 3.1, k ? .8 : 1.05, .3, 6), m: M4(Math.sin(t) * .5, .25, Math.cos(t) * .5, 0, t, 0).multiply(M4(0, 0, 0, k ? .62 : 1.12, 0, 0)), c: k ? 0xffb52e : 0xff2f86 }); } g.push({ g: new THREE.SphereGeometry(.62, 14, 9), m: M4(0, .75, 0), c: 0xffe9a8 }); this.fl = new THREE.Mesh(merge(g), vif({}, { clair: 1 })); this.fl.castShadow = true; this.fl.position.set(DER[0], y, DER[1]); j.scene.add(this.fl); this.flP = { id: 'dernier', nom: 'Dernière fleur', pos: V3(DER[0], y, DER[1]), et: 'libre' }; j.monde.fleurit(DER[0], DER[1], 8, .4, false); }
    if (!this.fl) return; this.fl.visible = on; if (!on || !j.prog || j.cine || j.ecran || !h.surSol || h.et === 'mort' || Math.hypot(h.pos.x - DER[0], h.pos.z - DER[1]) > 6 || j.foes.some(f => !f.mort && f.pos.distanceTo(h.pos) < 48)) return;
    j.prog.action('repos', j.prog.pigment >= j.prog.cout ? 'Grandir' : 'Se reposer', () => { j.prog.repos(this.flP); j.prog.rod = []; j.repos = this.seuil(); j.vu.sauve(); }, 1); }
  une(k, t, d, q) {
 if (this.dits[k]) return; this.dits[k] = 1; this.j.dit(t, d, q); }
  maj(dt) {
    const j = this.j, h = j.h, N = this.N, B = this.boss; if (!this.vu && j.vu && !j.ecran) { this.vu = true; if (Math.hypot(h.pos.x - LIEUX.depart[0], h.pos.z - LIEUX.depart[1]) < 24) j.vu.cineA('acte5', 9, h.pos); j.vu.sauve(); return; }
    if ((this.tO -= dt) <= 0) { this.tO = .3; this.ordre(); } const echo = j.foes.some(f => f.titre && !f.mort) || B.et !== 'absente'; N.fini = this.fini; N.dur = B.et === 'combat' ? 11 : 16; N.maj(dt, !echo && !this.fini && !j.ecran); this.sou.maj(dt); this.lx.maj(dt); this.derniere();
    if (N.veut === 1 && !this.fini && B.et === 'absente' && Math.hypot(h.pos.x - CX, h.pos.z - CZ) < 120) { this.une('coeur', 'Elle est dessous. Son fils mort, elle a demandé à l’oublier. J’ai signé.', 5); this.une('coeur2', 'Moi, j’étais le renard d’Émile. Toi, la moitié rouge de son cerf-volant.', 5); }
    j.boss.regard = undefined; const m = B.regard(); if (m) { this.rg = this.rg || V3(); this.rg.set(m.pos.x, m.pos.y + 2.5, m.pos.z); j.boss.regard = this.rg; } else if (this.si && this.si.t > 0) { this.rg = this.rg || V3(); this.rg.copy(this.si.p); this.rg.y += 4; j.boss.regard = this.rg; } this.dernier(dt);
    if (B.et === 'choix' && j.meneur && !j.foes.some(f => f.gene) && !this.fini) { const p = B.lieu || B.pos, f = new Oriane(j, p.x, p.z, B.camp); f.et = 'genou'; f.gene = true; f.te = 99; f.hp = 1; f.yaw = 0; j.foes.push(f); } if (B.et === 'choix') for (const f of j.foes) if (f instanceof Oriane) { f.gene = true; f.hp = Math.max(1, f.hp); }
    if (this.fini && this.reste5 && !j.ecran && !j.cine && h.et !== 'mort') { this.reste5 = 0; this.fin.prepare(); this.fin.apres(); }
  }
  evt(n, x) {
    const j = this.j, B = this.boss, N = this.N; if (n === 'tue' && x && x.legs) { const [g, id] = x.legs; if (!j.prog.inv[g][id] && !j.prog.sols.some(o => o.id === id)) j.prog.donne(g, id, x.pos, 2); return; } if (n !== 'valeur') return; const { cle, v, vite } = x;
    if (cle === 'n.echo') { if (!vite) this.signal(v); } else if (cle === 'n.vague') N.annonce(vite); else if (cle === 'n.arene') { if (!vite) N.arene(); } else if (cle === 'n.houle') { this.sou.g.visible = false; if (this.sou.et !== 'la') this.sou.et = 'fini'; this.tO = 0; }
    else if (cle === 'n.blanc') { if (this.fini) return; B.et = 'combat'; B.st = Math.min(3, v); B.F = []; B.te = vite ? 1 : .2; j.repos = this.seuil(); N.sang(); if (!vite) { if (B.st > 1) { j.prog.butin(2, j.h.pos, 'Le Blanc'); j.prog.fio = Math.min(j.prog.stats.fio, j.prog.fio + 1); } B.scene(B.st); if (j.vu) j.vu.sauve(); } }
    else if (cle === 'n.choix' || cle === 'n.tache') { if (this.fini) return; /* la fin est jouée : recharger ne ramène pas devant Oriane */ if (cle === 'n.choix') B.choix(vite); else B.couche(v, vite); } else if (cle === 'n.joint') { if (!vite) { B.mu = 0; j.snd.brise(); j.texte('Ensemble', 1.4); j.fx.onde(j.h.pos.x, j.h.pos.y + .4, j.h.pos.z, 16, 0xffb52e, .8); j.h.soigne(2); } } else if (cle === 'n.fin') { if (vite) { if (this.fini) return; this.fini = true; this.fin.k = v; this.fin.pose(v); if (!j.S.fini5) { j.S.fin = v; this.reste5 = 1; } } else this.fin.joue(v); }
  }
  voile(dt) {
    const j = this.j, V = j.h.vis, f = this.duel && !j.cine && j.foes.find(q => q instanceof Oriane && !q.mort); if (!V || !V.voile) return; if (!f) { if (this.vo) { this.vo = 0; V.voile(0); } return; }
    f.centre(a).sub(j.cam.position); c.copy(j.h.pos).setY(j.h.pos.y + 1).sub(j.cam.position); const A = a.length(), L = c.length(), e = L < A - .2 ? Math.acos(clamp(a.dot(c) / (A * L), -1, 1)) * L : 9; this.vo = Math.max(.001, damp(this.vo || 0, .74 * (1 - sst(.55, 1.35, e)), 11, dt)); V.voile(this.vo < .02 ? 0 : this.vo, true);
  }
  adieu(on) {
    const j = this.j; if (on) { if (j.meneur) for (const f of j.foes) if (!f.mort && !(f instanceof Oriane)) f.fini(); for (const m of [j.ess.m, j.ess.fi, j.ess.an, j.ess.flM]) if (m) m.visible = false; }
    if (!!j.adieu === on) return; j.adieu = on; document.body.classList.toggle('adieu', on); if (!on) j.ess.m.visible = true;
  }
  get duel() { return this.boss.et === 'combat' && this.boss.st === 3; }
  image(dt) {
    this.adieu(this.boss.et === 'choix' || !!this.fin.la || this.j.cine === 'fin5'); this.boss.chemin(dt); this.voile(dt); this.phare(dt); const j = this.j, C = j.cam, t0 = j.dtR || dt; this.N.image(dt); if (j.cine) this.boss.image(dt); if (houle(C.position)) U.uFar.value = .62; else if (this.fin.la) U.uFar.value = .25; else if (this.boss.et === 'combat' && this.boss.st === 3) U.uFar.value = damp(U.uFar.value, 1.7, 2.5, dt); if (this.fin.la && j.cine !== 'fin5') { this.fin.apres(); return; }
    if (j.cine === 'houle5') { this.sou.scene(dt, C, c); const g = sol(C.position.x, C.position.z) + .8; if (C.position.y < g) C.position.y = g; C.up.set(0, 1, 0); C.lookAt(c); U.uCam.value.copy(C.position); return; }
    if (!['acte5', 'blanc1', 'blanc2', 'blanc3', 'genou', 'fin5'].includes(j.cine)) { this.tc = 0; return; } const t = this.tc = (this.tc || 0) + dt, h = j.h, L = CZ, y0 = sol(CX, CZ);
    if (j.cine === 'fin5') { this.fin.camera(dt); return; }
    if (j.cine === 'acte5') { const y = sol(0, 398); if (t < 6.8) { const k = sst(0, 6.6, t); C.position.set(lerp(-7, 0, k), y + lerp(1.6, 30, sst(.15, 1, k)), lerp(410, 336, k)); c.set(0, y + lerp(26, -6, sst(.05, .75, k)), CZ); } else { const k = sst(6.8, 8.9, t); a.copy(h.pos); C.position.set(a.x + 3 * (1 - k), a.y + lerp(13, 3, k), a.z + lerp(24, 7.6, k)); c.set(a.x, a.y + lerp(4, 1.6, k), a.z - 24); } }
    else if (j.cine === 'blanc1') { const k = sst(0, 7, t); C.position.set(lerp(20, -5, k), y0 + lerp(3, 8, k), CZ + lerp(30, 58, k)); c.set(0, y0 + lerp(6, 44, sst(.1, .8, k)), CZ - 90); }
    else if (j.cine === 'blanc2') { const k = sst(0, 5, t); C.position.set(lerp(-16, 9, k), y0 + lerp(9, 1.5, k), CZ + lerp(30, -5, k)); c.set(0, y0 + lerp(26, 6.4, sst(0, .5, k)), CZ - lerp(60, 18, sst(0, .5, k))); }
    else if (j.cine === 'blanc3') { const k = sst(0, 5.4, t), f = j.foes.find(q => q instanceof Oriane && !q.mort) || { pos: a.set(CX, y0, CZ - 12) }; const p = f.mort ? a.set(CX, y0, CZ - 12) : f.pos; C.position.set(p.x + lerp(5, 1.9, k), y0 + lerp(3.6, 1.2, k), p.z + lerp(12, 3.6, k)); c.set(p.x, y0 + 1.3, p.z); }
    else { const k = sst(0, 5.5, t), p = this.boss.lieu || this.boss.pos; C.position.set(p.x + lerp(3, 8, k), p.y + lerp(1.2, 5.4, k), p.z + lerp(4.6, 11, k)); c.set(p.x, p.y + .8, p.z); }
    const g = sol(C.position.x, C.position.z) + 1; if (C.position.y < g) C.position.y = g; C.up.set(0, 1, 0); C.lookAt(c); U.uCam.value.copy(C.position); }
  phares() { const l = [], j = this.j; if (this.fini || this.n < 2 || this.boss.et === 'choix' || this.boss.et === 'fini') return l; if (this.sou.g.visible) l.push({ pos: this.sou.p, nom: 'La porte bleue', type: 'ruine', col: 0x3f63ff, mot: 'Ouverte.' }); l.push(this.pC = this.pC || { pos: V3(CX, sol(CX, CZ), CZ), nom: 'Le cœur', type: 'porteur', col: 0xffb52e }); this.pC.mot = this.N.veut === 1 ? 'Ouvert.' : 'Encore fermé.'; return l; }
  but(source) { const j = this.j, B = this.boss; if (this.fini) return null; if (this.n >= 2 && !(j.val['n.houle'] > 0)) return this.sou.but(); if (source) return null; if (B.et === 'absente' && this.fl && this.fl.visible && j.prog.fio < j.prog.stats.fio) return { p: this.flP.pos, y: 4, t: 'La dernière fleur' }; if (B.et === 'absente') return { p: a.set(CX, sol(CX, CZ), CZ).clone(), y: 9, t: 'Le cœur' }; if (B.et === 'combat') { if (B.ges.on || B.st === 3) return null; const m = B.regard() || j.foes.find(f => f.camp === B.camp && !f.mort); return m ? { p: m.pos, y: 6, t: '' } : { p: B.pos, y: 5, t: '' }; } return null; }
  sauve() { return { fini: this.fini, bl: [this.boss.D, this.boss.qC | 0, this.boss.mo] }; }
  charge(o) { this.fini = !!o.fini; if (o.bl) { this.boss.D = [0, 1, 2, 3].map(i => +o.bl[0][i] || 0); this.boss.qC = o.bl[1] | 0; if (o.bl[2]) this.boss.mo = [0, 1].map(i => +o.bl[2][i] || 0); } if (this.fini) { this.N.veut = 1; this.N.ouv = 1; this.fin.pose(this.j.S.fin || 1); } this.ordre(); }
}
