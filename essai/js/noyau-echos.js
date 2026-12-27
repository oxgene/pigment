import { THREE, V3, M4, TAU, clamp, lerp, damp, dampA, rnd, sst, merge, petale } from './core.js?v=0917f407';
import { sol } from './world.js?v=0917f407';
import { TYPES } from './foes.js?v=0917f407';
import { Plaine } from './gardiens.js?v=0917f407';
import { bx, pt, visage } from './lieux.js?v=0917f407';
import { tire } from './ville-parade.js?v=0917f407';
import { phase, IV, NO, OR, RO, ROUGE } from './noyau-monde.js?v=0917f407';
const a = V3(), b = V3(), G = {}; export const une = (k, f) => G[k] || (G[k] = f());
const PA = 0xe9dde0, GR = 0xb9aab4, BL = 0xfffaf2;
export const lathe = (P, n, c, m) => ({ g: new THREE.LatheGeometry(P.map(p => new THREE.Vector2(...p)), n), c, m });
export const haute = h => function (o) { const y = this.j.h ? this.j.h.pos.y + 1 : 0; return o.set(this.pos.x, clamp(y, this.pos.y + 1, this.pos.y + h), this.pos.z); };

export class Echo extends Plaine {
  constructor(j, x, z, c, o, A) { super(j, x, z, c, { r: 2.2, hy: 3, xp: 30, lourd: true, boss: true, pa: [.7, 1.3], te: 1.3, ...o }, A); this.dure = o.dure || 5; this.tR = 0; if (o.dg) for (const q of A) q.dg = (q.dg || 1) * o.dg; }
  ouverte() { return this.nu > 0 && (this.et === 'sonne' || this.ouvr > 0); }
  get aide() { const B = this.j.ct && this.j.ct.boss; return B && B.et === 'combat' ? B.ai || 0 : 0; }
  ouvre(T, mot) { const j = this.j; if (this.ouvr > .4) return; T *= 1 + .15 * this.aide; this.hpO = this.hp; this.ouvr = T; this.et = 'sonne'; this.te = T; this.nu = T; j.snd.brise(); j.secoue(.5); j.gel(.08); j.vib(60, .9); this.centre(a); j.fx.gerbe(a, [BL, OR, RO], 44, 13, { s: 1.5 }); j.fx.onde(this.pos.x, this.pos.y + .3, this.pos.z, 11, OR, .7); if (mot) j.texte(mot, 1.3); }
  refuse(mot) { const j = this.j; if (this.tR <= 0) { this.tR = 2.4; j.texte(mot, 1.3); } this.fla = 1; j.snd.mat(); /* sourd : le coup n'entre pas */ this.centre(a); j.fx.gerbe(a, [0x9a8e98, 0xdcd2dc], 6, 8, { l: .4 }); return 'pare'; }
  etourdit(k) { if (this.mort) return; this.ouvre(this.dure * .8, 'Elle s’ouvre'); }
  saigne(d) { super.saigne(this.ouvr > 0 ? d : d * .15); }
  rompt() { return false; } chute() {}
  coup(d, dir, fort, perce) { const r = super.coup(d, dir, fort, perce); if (!this.mort && this.ouvr > 0) { this.et = 'sonne'; this.te = this.ouvr; if (this.part && this.j.meneur && this.hpO - this.hp > this.part * this.max) this.ferme_(); } return r; }
  ferme_() { const j = this.j; this.ouvr = this.nu = 0; this.tR = 0; this.et = 'va'; this.te = .35; this.force = this.rep; this.centre(a); j.fx.gerbe(a, [BL, GR], 26, 9); j.fx.onde(this.pos.x, this.pos.y + .3, this.pos.z, 6, BL, .4); j.snd.pare(); j.texte(this.motF, 1.2); }
  mue(n) { this.ouvr = 0; super.mue(n); }
  maj(dt) { this.ouvr = Math.max(0, (this.ouvr || 0) - dt); this.tR -= dt; const h = this.j.h; this.tP = h.et === 'pique' ? .5 : Math.max(0, (this.tP || 0) - dt); const e = this.et; super.maj(dt); if (e !== 'arme' && this.et === 'arme' && this.aide && this.j.meneur) this.te = this.tA = this.te * (1 + .12 * this.aide); }
  plonge(perce) { return perce && (this.tP > 0 || this.j.duo && !(this.j.h.fau > 0)); }
}
Echo.champs = ['att', 'zx', 'zz', 'ph', 'ouvr', 'nO'];

class EchoD extends Echo {
  constructor(j, x, z, c) { super(j, x, z, c, { hp: 860, r: 2.4, hy: 3.4, dure: 5.2 }, [
    { t: 1, min: 5, max: 40, loin: 1, R: 6.6, haut: 2.6, fige: .8, d: .5, r: 2, go: f => { const T = .5; f.vel.set((f.zx - f.pos.x) / T, 14 * T, (f.zz - f.pos.z) / T); f.fr = 0; f.tou = true; f.j.snd.aile(); }, pas: (f, dt, p) => { if (p > .9 && f.tou === true) f.tou = false; }, fin: f => { f.fr = 6; f.vel.set(0, 0, 0); f.choc(f.pos.x, f.pos.z, 8); f.j.ct.N && f.j.ct.N.efface(f.pos.x, f.pos.z, 0, 8, true); } },
    { or: 1, t: .75, max: 7, R: 6.2, haut: 3.4, d: .3, r: 1.3, go: f => { f.vr = 1; f.choc(f.pos.x, f.pos.z, 6, OR); } },
    { t: .9, max: 24, onde: 24, d: 1, r: 1.6, go: f => { f.tOn = 2.4; f.choc(f.pos.x, f.pos.z, 5); f.j.fx.onde(f.pos.x, f.pos.y + .3, f.pos.z, 24, ROUGE, 1); } }]); this.titre = 'L’Écho de la Danseuse'; this.part = .2; this.rep = 2; this.nO = 0; this.tOn = 0; this.gl = 0; this.legs = ['ailes', 'cerf']; this.centre = haute(6.4); }
  bati() {
    this.c = new THREE.Group(); this.g.add(this.c); this.rb = new THREE.Group(); this.c.add(this.rb); this.m(une('dT', () => merge([lathe([[.02, 3], [.5, 3.1], [.34, 4], [.5, 4.7], [.62, 5.1], [.2, 5.4], [.02, 5.45]], 10, BL), { g: new THREE.SphereGeometry(.56, 14, 10).scale(1, 1.28, .85), m: M4(0, 6.2, 0), c: BL }, ...[0, 1, 2, 3, 4].map(i => pt(1.5, .3, .15, (i - 2) * .16, 6.6, -.2, -.3, 0, -(i - 2) * .42, i % 2 ? PA : BL)), pt(.5, .11, 0, 0, 5.98, .5, .1, 0, Math.PI, GR)])), this.c);
    this.pe = []; for (let i = 0; i < 8; i++) { const o = new THREE.Group(); o.rotation.order = 'YXZ'; o.rotation.y = i * TAU / 8; o.position.y = 3.3; this.m(une('dP', () => merge([{ g: petale(3.5, 1.15, .24, 7), m: M4(0, 0, .3, Math.PI, 0, 0), c: BL }, { g: petale(2.9, .16, .22, 6), m: M4(0, -.1, .42, Math.PI, 0, 0), c: GR }])), o); this.rb.add(o); this.pe.push(o); }
    this.br = [-1, 1].map(s => { const o = new THREE.Group(); o.position.set(s * .55, 4.9, 0); this.m(une('dB', () => merge([lathe([[.02, 0], [.16, .1], [.1, 1.4], [.13, 2.2], [.02, 2.4]], 7, BL), ...[-2, -1, 0, 1, 2].map(i => pt(1.7, .34, .1, 0, 2.2, 0, 0, 0, i * .38, i % 2 ? PA : BL))])), o); this.c.add(o); return o; }); this.no = new THREE.Mesh(une('dN', () => new THREE.SphereGeometry(.7, 12, 9)), new THREE.MeshBasicMaterial({ color: OR })); this.no.position.y = 2.6; this.c.add(this.no); this.ex = 0; this.vr = 0;
  }
  plongee() { return this.ouvr > 0 ? undefined : this.nO > 1 && !(this.tOn > 0) ? 'Attends son onde' : ''; }
  coup(d, dir, fort, perce) { if (this.ouvr > 0) return super.coup(d, dir, fort, perce); if (this.plonge(perce)) { if (this.nO > 1 && !(this.tOn > -.8)) { /* un plongeon parti dans la fenêtre ouvre, même s'il touche après */ super.coup(d * .1, dir, false, false); return this.refuse('Attends son onde'); } const r = super.coup(d * .5, dir, fort, perce); if (!this.mort) { this.nO++; this.tOn = -1; this.motF = this.nO > 2 ? 'Sa robe se referme' : this.nO > 1 ? 'Son onde, puis plonge' : 'Elle glisse'; /* pqP : lâché au doré */ this.ouvre(this.j.h.pqP ? this.dure : 2.5, 'Sa robe s’ouvre'); } return r; } if (perce) super.coup(d * .05, dir, false, false); return this.refuse('Sa robe est fermée. Plonge.'); }
  maj(dt) { const o = this.ouvr > 0; this.tOn = Math.max(-1, this.tOn - dt); super.maj(dt); if (o && !(this.ouvr > 0) && this.j.meneur && !this.mort) { this.force = 2; if (this.nO < 3) this.j.texte(this.nO > 1 ? 'Son onde, puis plonge' : 'Elle glisse', 1.6); } if (this.nO > 1 && this.et === 'repos' && this.att !== 2 && this.j.meneur) this.force = 2; }
  marche(dt) { this.yaw = dampA(this.yaw, this.av, 3, dt); if (this.nO > 0) { if ((this.gl -= dt) <= 0) { this.gl = rnd(1.1, 1.7); this.cot = this.cot > 0 ? -1 : 1; this.j.snd.aile(); } this.avance(3 + 9 * sst(0, .5, this.gl), this.av + this.cot * (this.dh > 11 ? .9 : 1.6)); this.vr = Math.max(this.vr, .35); } else this.avance(this.dh > 8 ? 6 : 2.5, this.av + (this.dh > 8 ? 0 : 1.5)); }
  figure(dt, p) { const o = this.ouvr > 0, ar = this.et === 'arme'; this.ex = damp(this.ex, o ? 1.5 : ar ? (this.att === 1 ? .9 : .15) : .34, 7, dt); this.pe.forEach((q, i) => q.rotation.x = -this.ex + Math.sin(this.t * 2 + i) * .04); this.vr = damp(this.vr, 0, 2, dt); this.rb.rotation.y += dt * (.6 + this.vr * 16 + (ar && this.att === 1 ? this.k * 9 : 0)); this.br.forEach((q, i) => { const s = i ? 1 : -1; q.rotation.z = damp(q.rotation.z, -s * (o ? 2.6 : ar ? .3 : 1.1 + Math.sin(this.t * 1.7 + i) * .25), 6, dt); }); this.c.position.y = o ? damp(this.c.position.y, -1.5, 6, dt) : damp(this.c.position.y, .1 + Math.sin(this.t * 2.1) * .15 + (ar && this.att === 0 ? -this.k * 1.2 : 0), 8, dt); this.no.visible = this.ex > .8; this.c.rotation.x = damp(this.c.rotation.x, o ? .25 : 0, 5, dt); }
}
export const bat = () => { const t = phase(); return t > .15 && t < 1.45; };
class EchoR extends Echo {
  constructor(j, x, z, c) { super(j, x, z, c, { hp: 1080, dg: .9, r: 2.4, hy: 2.6, dure: 4.5 }, [
    { or: 1, t: .8, min: 5, max: 44, dyM: 20, sans: 1, d: .5, r: 1.3, go: f => f.dents(f.ph > 1 ? 5 : 3) },
    { t: .95, max: 26, onde: 26, d: 1.1, r: 1.5, go: f => { f.choc(f.pos.x, f.pos.z, 5); f.j.fx.onde(f.pos.x, f.pos.y + .3, f.pos.z, 26, ROUGE, 1.1); } },
    { t: .8, min: 3, max: 15, L: 15, l: 2.3, d: .4, r: 1.5, fige: .75, suite: { 2: { n: 1, t: .7, a: 2 }, 3: { n: 1, t: .62, a: 2 } }, go: f => { f.fr = 0; f.avance(32); f.j.de(f.pos).cri(.5); }, fin: f => { f.fr = 6; f.vel.set(0, 0, 0); } }]); this.titre = 'L’Écho du Rieur'; this.part = .18; this.rep = 1; this.motF = 'Sa bouche se referme'; this.mues = ['Il rit plus vite', 'Il ne s’arrête plus de rire']; this.sig = [2, 0]; this.legs = ['masque', 'vide']; this.centre = haute(5); }
  bati() {
    this.c = new THREE.Group(); this.c.position.y = 2.7; this.g.add(this.c); const dent = (n, R, s, y) => Array.from({ length: n }, (_, i) => { const t = (i - (n - 1) / 2) * .3; return pt(.8, .22, .1, Math.sin(t) * R, y, Math.cos(t) * R * .8, s > 0 ? Math.PI : 0, 0, 0, i % 2 ? IV : 0xffffff, 5); });
    this.ha = new THREE.Group(); this.ba = new THREE.Group(); this.c.add(this.ha, this.ba); this.m(une('rH', () => merge([{ g: new THREE.SphereGeometry(2.4, 18, 9, 0, TAU, 0, Math.PI / 2).scale(1, 1.05, .85), c: BL }, ...dent(7, 2.25, 1, .1), ...[-1, 1].flatMap(s => [pt(1.25, .22, .05, s * .55, 1.1, 1.86, -.35, 0, -s * 1.15, NO, 6)]), ...[-3, -2, -1, 1, 2, 3].map(i => pt(2.2 - Math.abs(i) * .25, .5, .15, i * .5, 1.9, -.5, -.6, 0, -i * .3, i % 2 ? PA : BL))])), this.ha);
    this.m(une('rB', () => merge([{ g: new THREE.SphereGeometry(2.4, 18, 7, 0, TAU, Math.PI / 2, Math.PI / 2).scale(1, .72, .85), c: PA }, ...dent(6, 2.2, -1, -.1)])), this.ba); this.gu = new THREE.Mesh(une('rG', () => new THREE.SphereGeometry(1.5, 14, 10)), new THREE.MeshBasicMaterial({ color: 0xf01c3c })); this.c.add(this.gu); this.o = 0;
  }
  dents(n) { const j = this.j; for (let i = 0; i < n; i++) { const h = this.cib; b.set(this.pos.x, this.pos.y + 2.8, this.pos.z); a.set(h.pos.x, h.pos.y + 1, h.pos.z).sub(b).normalize(); const an = (i - (n - 1) / 2) * .2, c = Math.cos(an), s = Math.sin(an); a.set(a.x * c + a.z * s, a.y, a.z * c - a.x * s).multiplyScalar(24 + i * 3); tire(this, b.clone(), a.clone(), { s: 1.3, d0: 22 }); } j.de(this.pos).tir(); }
  plongee() { return this.ouvr > 0 || this.o > .5 ? undefined : 'Attends son cœur'; }
  coup(d, dir, fort, perce) { if (this.ouvr > 0) return super.coup(d, dir, fort, perce); if (perce === 2) { const r = super.coup(d, dir, false, true); if (!this.mort) this.ouvre(this.dure * .75, 'Sa propre dent'); return r; } if (this.o > .5) { const r = super.coup(d * 1.15, dir, fort, perce); if (!this.mort && fort) this.ouvre(this.dure * .7, 'En plein battement'); return r; } return this.refuse('Attends que le cœur batte'); }
  marche(dt) { this.yaw = dampA(this.yaw, this.av, 3, dt); this.avance(this.dh > 10 ? 5.5 : this.dh < 5 ? -2 : 1.5); }
  figure(dt) { const B = bat(), o = this.ouvr > 0; this.o = damp(this.o, o || B ? 1 : 0, 13, dt); if (B && !this.b0 && !this.mort) { this.fla = .5; if (this.dh < 40) this.j.snd.pret(); } this.b0 = B; this.ha.rotation.x = -this.o * .75; this.ha.position.y = this.o * .5; this.ba.rotation.x = this.o * .42; this.gu.scale.setScalar(.5 + this.o * .55); this.gu.visible = this.o > .15; this.c.position.y = damp(this.c.position.y, o ? 1.7 : 2.7 + Math.sin(this.t * 3) * .2, 6, dt); this.c.rotation.z = o ? Math.sin(this.t * 9) * .08 : Math.sin(this.t * 1.4) * .07; }
}
class EchoT extends Echo {
  constructor(j, x, z, c) { super(j, x, z, c, { hp: 900, r: 2.3, hy: 1, dure: 6.5 }, [
    { t: 1.05, max: 46, dyM: 60, min: 4, L: 46, l: 3, haut: 5, d: .8, r: .9, fige: .7, tour: 8, go: f => { f.pi = 1; f.j.de(f.pos).cri(.7); } },
    { or: 1, t: .8, max: 60, dyM: 60, sans: 1, d: .4, r: 1.1, go: f => { for (let i = 0; i < 2; i++) { f.centre(b); a.set(f.cib.pos.x, f.cib.pos.y + 1, f.cib.pos.z).sub(b).normalize(); a.x += (i - .5) * .22; a.normalize().multiplyScalar(27); tire(f, b.clone(), a.clone(), { s: 1.2, d0: 20 }); } f.j.de(f.pos).tir(); } }]); this.titre = 'L’Écho de la Traîne'; this.legs = ['lame', 'moitie']; this.vole = true; this.ferme = true; this.loin = 95; this.an = rnd(TAU); this.haut = 13; this.tN = 6; this.centre = o => o.set(this.pos.x, this.pos.y + 1, this.pos.z); const h = this.j.h; this.ox = c && c.pos ? c.pos.x : c && c.x !== undefined ? c.x : x; this.oz = c && c.pos ? c.pos.z : c && c.z !== undefined ? c.z : z; this.pos.y += 8; }
  bati() {
    this.N = 13; this.H = Array.from({ length: 60 }, () => V3().copy(this.pos)); this.c = new THREE.Group(); this.g.add(this.c); this.m(une('tT', () => merge([{ g: new THREE.SphereGeometry(1, 14, 10).scale(.95, .8, 1.5), c: BL }, pt(2.4, .7, .2, 0, .3, -.5, -1.9, 0, 0, PA), ...[-1, 1].flatMap(s => [0, 1, 2].map(i => pt(3.4 - i * .6, .8, .2, s * .6, .1, -.3 - i * .4, -.4, 0, -s * (1.25 + i * .35), i % 2 ? PA : BL))), pt(1, .16, 0, 0, .15, 1.35, .4, 0, Math.PI, GR)])), this.c);
    this.im = new THREE.InstancedMesh(une('tQ', () => merge([{ g: petale(3.1, .95, .12, 6), m: M4(0, 0, 0, Math.PI / 2, 0, 0), c: BL }, { g: petale(2.6, .14, .12, 5), m: M4(0, .06, 0, Math.PI / 2, 0, 0), c: GR }])), this.mat, this.N); this.im.frustumCulled = false; this.im.castShadow = true; this.j.scene.add(this.im); this.mt = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.th = 0;
  }
  plongee() { return this.ouvr > 0 ? undefined : 'Lance une nuée'; }
  nuee(q) { if (this.mort || this.ouvr > 0) return .5; this.vole = false; this.vel.set(0, -14, 0); this.ferme = false; this.ouvre(this.dure * (q.force || 1), 'Nouée'); this.te = this.ouvr; return .9; }
  etourdit() { if (!this.mort) { this.fla = 1; this.te = Math.max(this.te, .6); } }
  coup(d, dir, fort, perce) { if (this.ouvr > 0) return super.coup(d, dir, fort, perce); if (perce === 2) { const r = super.coup(d * .8, dir, false, true); return r; } super.coup(d * .05, dir, false, false); return this.refuse('Trop loin dans ses voiles. Lance une nuée.'); }
  marche() {}
  maj(dt) { const bas = this.ouvr > 0; if (!bas && !this.vole && !this.mort) { this.vole = true; this.ferme = true; this.vel.set(0, 0, 0); this.et = 'va'; this.te = 1.2; this.j.snd.aile(); } if (this.vole && this.j.meneur && this.et !== 'nait') this.route(dt); super.maj(dt); }
  route(dt) { const h = this.cib, p = this.pos; if (this.et === 'frappe' && this.att === 0) { p.x += Math.sin(this.yaw) * 58 * dt; p.z += Math.cos(this.yaw) * 58 * dt; const k = 1 - this.te / .8; p.y = damp(p.y, k < .7 ? sol(p.x, p.z) + 1.3 : sol(p.x, p.z) + 9, 9, dt); return; } if (this.et === 'arme' && this.att === 0) { p.y = damp(p.y, sol(p.x, p.z) + 5, 2.5, dt); return; } this.an += dt * .62; const R = 21, x = this.ox + Math.sin(this.an) * R, z = this.oz + Math.cos(this.an) * R; const dx = x - p.x, dz = z - p.z, L = Math.hypot(dx, dz) || 1, v = Math.min(26, L * 2.4); p.x += dx / L * v * dt; p.z += dz / L * v * dt; p.y = damp(p.y, Math.max(sol(x, z), sol(p.x, p.z)) + 11 + Math.sin(this.t * 1.3) * 2, 2, dt); if (this.et === 'va' && L > 1) this.yaw = dampA(this.yaw, Math.atan2(dx, dz), 5, dt); }
  juge(A, p) { if (!A.L) return false; const h = this.j.h, q = this.pos; if (Math.hypot(h.pos.x - q.x, h.pos.z - q.z) < 3.2 && Math.abs(h.pos.y - q.y) < 3.4) { h.blesse(1, q); return true; } return false; }
  figure(dt) { const H = this.H; if ((this.th -= dt) <= 0) { this.th = .028; const e = H.pop(); e.copy(this.pos).y += .9; H.unshift(e); } const s = Math.min(1, this.vole ? 1 : .5); for (let i = 0; i < this.N; i++) { const u = H[Math.min(58, 3 + i * 4)], w = H[Math.min(59, 1 + i * 4)]; b.subVectors(w, u); if (b.lengthSq() < 1e-4) b.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)); b.normalize(); this.q.setFromUnitVectors(a.set(0, 0, 1), b); const k = (1.25 - i * .062) * s; this.mt.compose(a.copy(u).addScaledVector(b, -1.5).setY(u.y + Math.sin(this.t * 5 - i * .7) * .35), this.q, b.set(k, k, k)); this.im.setMatrixAt(i, this.mt); } this.im.instanceMatrix.needsUpdate = true; this.c.rotation.z = this.vole ? Math.sin(this.t * 2) * .2 : .9; this.c.position.y = .9; }
  fini() { this.j.scene.remove(this.im); super.fini(); }
}
Object.assign(TYPES, { echoD: EchoD, echoR: EchoR, echoT: EchoT });
