import { sol } from './world.js?v=0917f407';
import { THREE, U, V3, M4, TAU, clamp, damp, petale, GLSL, COUL } from './essaim-outils.js?v=0917f407';
import { wrap, rnd } from './core.js?v=0917f407';
const N = 12, K = 6, TOUR = TAU * .8, MAXI = 3, a = V3(), b = V3(), c0 = V3();
class Boucle {
  constructor(h) { this.h = h; this.p = h.pos.clone(); this.v = V3(); this.acc = 0; this.pts = []; this.c = V3(); this.r = 0; this.t = 0; this.fin = 9; }
  maj(dt) {
    const h = this.h, p = h.pos; this.fin += dt; a.subVectors(p, this.p).divideScalar(Math.max(dt, 1e-4)); this.p.copy(p); if (a.lengthSq() > 6400) { this.acc = 0; this.pts.length = 0; return; } this.v.lerp(a, 1 - Math.exp(-30 * dt));
    const v = this.v, y = Math.atan2(v.x, v.z), w = wrap(y - (this.y0 === undefined ? y : this.y0)); this.y0 = y; const vole = h.et !== 'mort' && !h.surSol && !h.gr && Math.hypot(v.x, v.z) > 8 && Math.abs(w) < .5;
    if (!vole) this.acc *= Math.exp(-4 * dt); else if (Math.abs(w) < .35 * dt || w * this.acc < 0) { this.acc *= Math.exp(-3.2 * dt); if (Math.abs(this.acc) < .25) this.acc = w; } else this.acc += w;
    if (Math.abs(this.acc) < .3) this.pts.length = 0; else if ((this.t -= dt) <= 0) { this.t = .06; this.pts.push(p.clone()); if (this.pts.length > 80) this.pts.shift(); }
    this.c.set(0, 0, 0); for (const z of this.pts) this.c.add(z); if (this.pts.length) this.c.multiplyScalar(1 / this.pts.length); this.r = 0; for (const z of this.pts) this.r += Math.hypot(z.x - this.c.x, z.z - this.c.z) / this.pts.length;
  }
  get k() { return Math.abs(this.acc) / (TOUR * (this.doux || 1)); } // doux : sous le grand souffle, une demi-boucle suffit
}
export class Nuee {
  constructor(j, nids = [], opt = {}) {
    this.j = j; this.opt = opt; this.et = 'libre'; this.t = 0; this.P = []; this.hist = []; this.prises = []; this.bo = new Map(); this.boucles = this.jets = this.pertes = this.repris = this.rate = this.doubles = 0; const par = matchMedia('(pointer:coarse)').matches || j.S.opt.q === 0 ? 60 : 150, sc = j.scene;
    j.mods.push({ but: () => { const f = !j.adieu && !(j.ct && j.ct.duel) && this.P.find(q => q.et === 'fuit'); return f ? { p: f.c, y: 3, t: 'Touche-la', pr: 1 } : null; } }); for (const [x, z, y, k] of nids) this.ajoute(V3(x, (sol(x, z) > 0 ? sol(x, z) : 0) + y, z), k); for (let i = 0; i < (opt.suit || 0); i++) this.ajoute(V3(0, -90, 0), i).suit = true;
    const g = new THREE.InstancedBufferGeometry(), v = new Float32Array([0, 0, .5, 1.1, 0, -.1, 0, 0, -.35, 0, 0, .5, 0, 0, -.35, -1.1, 0, -.1, 0, .16, .7, .16, 0, 0, -.16, 0, 0, 0, .16, .7, -.16, 0, 0, .16, 0, 0]); g.setAttribute('position', new THREE.BufferAttribute(v, 3)); const n = par * K, q = new Float32Array(n * 4); for (let i = 0; i < n; i++) { q[i * 4] = i % K; q[i * 4 + 1] = Math.random(); q[i * 4 + 2] = Math.random(); q[i * 4 + 3] = Math.random(); } g.setAttribute('q', new THREE.InstancedBufferAttribute(q, 4)); g.instanceCount = n;
    this.uN = { value: Array.from({ length: N * K }, () => V3(0, -99, 0)) }; this.uE = { value: new Array(K).fill(0) }; this.uK = { value: new Array(K).fill(0) }; this.uS = { value: new Array(K).fill(0) }; this.uC = { value: Array.from({ length: K }, () => new THREE.Color(1, 1, 1)) }; this.slots = new Array(K).fill(null); this.tSl = 0;
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, uN: this.uN, uE: this.uE, uK: this.uK, uC: this.uC, uS: this.uS },
      vertexShader: `attribute vec4 q; uniform vec3 uN[${N * K}]; uniform float uE[${K}]; uniform float uK[${K}]; uniform float uS[${K}]; uniform vec3 uC[${K}]; uniform float uT; uniform vec3 uCam; varying vec3 w; varying vec3 c;
        void main(){ int k=int(q.x+.5); float f=q.y*${(N - 1).toFixed(1)}-.001; int i=int(max(f,0.)); vec3 A=uN[k*${N}+i], B=uN[k*${N}+i+1]; vec3 p=mix(A,B,fract(max(f,0.))); float s=q.z*6.283+uT*(1.1+q.w*1.7), r=(.7+2.2*q.w)*(1.+uE[k]*2.6)*(1.-.45*uK[k])*(1.-.7*uS[k]);
        vec3 o=vec3(cos(s),sin(s*1.31+q.w*6.)*.75,sin(s))*r; p+=o; vec3 d=normalize(A-B+vec3(.0001,0.,0.)+vec3(-sin(s),.2*cos(s*1.31),cos(s))*(1.2-.8*uK[k])); vec3 x=normalize(cross(vec3(0.,1.,0.),d)), y=cross(d,x);
        vec3 l=position; l.y+=abs(l.x)*sin(uT*(13.+q.w*9.)+q.z*40.)*.8; l*=(.55+.35*q.w)*(1.35-.3*uK[k])*(1.-.45*uS[k])*smoothstep(2.5,8.5,distance(p,uCam)); p+=x*l.x+y*l.y+d*l.z; w=p; c=mix(uC[k]*(.75+.5*q.w),vec3(1.,.95,.8),step(.78,q.z)); if(abs(position.x)<.17) c*=.16; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: GLSL + 'varying vec3 w; varying vec3 c; void main(){ gl_FragColor=vec4(mix(brume(c,w),c,.35),1.);\n#include <colorspace_fragment>\n}' })); this.m.frustumCulled = false; sc.add(this.m);
    this.fi = new THREE.InstancedMesh(petale(1.9, .6, .1, 5), new THREE.MeshBasicMaterial({ color: 0xffb52e, side: THREE.DoubleSide }), 30); this.fi.frustumCulled = false; sc.add(this.fi); this.pf = []; this.fp = 0; this.fpv = 0;
    this.an = new THREE.Mesh(new THREE.TorusGeometry(1.9, .16, 6, 28), new THREE.MeshBasicMaterial({ color: 0xffffff })); this.an.visible = false; sc.add(this.an);
  }
  ajoute(o, k = 0, plus = {}) { const q = { k: k % 3, o: o.clone(), c: o.clone(), dep: V3(), jp: V3(), et: 'libre', te: 0, ecl: 0, rang: 0, force: 1, to: 0, n: Array.from({ length: N }, () => o.clone()), ...plus }; this.P.push(q); return q; }
  ote(q) { this.P = this.P.filter(o => o !== q); this.slots = this.slots.map(s => s === q ? null : s); }
  get liees() { return this.P.filter(q => q.et === 'noue' || q.et === 'lance' || q.et === 'couvre' || q.et === 'revient').length; }
  get pretes() { return this.P.filter(q => q.et === 'noue').sort((x, y) => y.rang - x.rang); }
  etat(q, et) { q.et = et; q.te = 0; }
  boucle(h) { let b = this.bo.get(h); if (!b) this.bo.set(h, b = new Boucle(h)); return b; }
  prend() {
    const j = this.j, h = j.h, q = this.pretes[0]; if (!q || this.P.some(o => o.et === 'fuit') || this.t < (this.tG || 0)) return false; this.tG = this.t + 14; if (!this.ditG && this.pertes) { this.ditG = 1; j.crie('Elle a encaissé pour toi. Elle ne le refera pas tout de suite.', 4); } this.etat(q, 'fuit'); const y = Math.hypot(h.vel.x, h.vel.z) > 4 ? Math.atan2(h.vel.x, h.vel.z) : j.cy;
    q.c.set(h.pos.x + Math.sin(y + .5) * 17, 0, h.pos.z + Math.cos(y + .5) * 17); q.c.y = Math.max(h.pos.y + .5, sol(q.c.x, q.c.z) + 3); h.inv = 1.1; this.pertes++; j.texte('Elle s’échappe. Touche-la !', 1.7); j.fx.gerbe(h.pos, [COUL[q.k], 0xffffff], 40, 14, { s: 1.3 }); j.snd.aie(); j.secoue(.4); j.gel(.06); j.vib(45, .8); return true;
  }
  bouclier() { const q = this.pretes[0], j = this.j; if (!q) return false; this.libere(q); j.h.inv = 1.4; j.fx.onde(j.h.pos.x, j.h.pos.y + 1, j.h.pos.z, 9, COUL[q.k], .7); j.fx.gerbe(j.h.pos, [COUL[q.k], 0xffffff], 60, 18, { s: 1.4 }); j.snd.parfait(); j.gel(.1); j.vib(60, .9); return true; }
  aTerre(q, dt) { const j = this.j, h = j.h; q.so = damp(q.so || 0, h.surSol ? 1 : 0, 3, dt); if (!h.surSol || j.boss2.et === 'combat' || j.foes.length && j.peinture && j.peinture.combat()) { q.ts = 0; return; } q.ts = (q.ts || 0) + dt; if (q.ts > 25) { q.ts = q.so = 0; this.libere(q); } }
  libere(q) { this.etat(q, 'libre'); q.dep.copy(q.n[0]).sub(q.o); q.to = 0; }
  besoin(f, d) { if (f.mort || f.leger || f.jt > this.t) return false; if (f.ferme) return true; if (f.nuee && f.et === 'arme') return true; return d > 9 && (f.gd > .5 || f.gk > .2 || f.et === 'garde' || f.et === 'arme'); }
  vise() {
    const j = this.j, p = j.h.pos, q = this.pretes[0]; this.vq = q; if (!q || j.h.et === 'mort') return null; let m = 95, c = null; const fx = Math.sin(j.cy), fz = Math.cos(j.cy);
    const essai = (f, x) => { f.centre(a).sub(p); const d = a.length(); if (d > (f.loin || 70) || !x && !this.besoin(f, d)) return; const e = d * (1.6 - .6 * (a.x * fx + a.z * fz) / (d || 1)) * (f.ferme || x ? .8 : 1); if (e < m) { m = e; c = f; } };
    for (const f of j.foes) essai(f); for (const s of this.prises) if (s.actif && !(s.jt > this.t)) essai(s, true); return c;
  }
  jette() {
    const j = this.j, B = j.boss2; if (B && B.et === 'combat' && B.ac === 'gonfle' && !B.dessus && this.pretes.length === 1) { if (!(this.tGa > this.t)) { this.tGa = this.t + 2.5; j.texte('Garde-la, elle va te couvrir', 1.6); } return false; } /* la dernière nuée ne part pas sous le grand souffle */ const o = B && B.et === 'combat' && B.tire && !B.dessus && B.beante; if (o) { const d = o.p.distanceTo(j.h.pos); if (d < 11) return false; if (d < 80 && (B.prise === o || B.tire(o))) { B.fr = true; return true; } } const c = this.vise(), q = this.vq; if (!c) return false; c.centre(a); this.etat(q, 'lance'); q.T = .28 + a.distanceTo(j.h.pos) / 75; q.jc = c; c.jt = this.t + q.T + .5; q.jp.copy(a); this.jets++; j.h.attN = 0; j.snd.lame(2); j.snd.rase(); j.kick(4); j.vib(25, .7); return true;
  }
  arrive(q) {
    const j = this.j, f = q.jc; q.te = 0; if (f.mort) { this.etat(q, 'revient'); return; } b.subVectors(q.jp, j.h.pos).setY(0).normalize(); f.ouvPar = j.h; j.fx.onde(q.jp.x, q.jp.y, q.jp.z, 9 * q.force, COUL[q.k], .5); j.fx.gerbe(q.jp, [COUL[q.k], 0xffffff], 24, 12, { s: 1.2 }); j.snd.impact(); j.secoue(.25);
    let T = .7 * q.force; if (f.nuee) { const r = f.nuee(q); if (typeof r === 'number') T = r; } else { f.coup(10 * q.force, b, false, false); if (!f.mort) { f.nu = 3.2 * q.force; if (!f.boss) { f.et = 'sonne'; f.te = T; } } } q.C = T; this.etat(q, 'couvre');
  }
  avec(dt, B, f0) {
    const j = this.j, C = j.coop; if (!this.lien) { this.lien = 1; const f = C.fait, me = this; C.fait = function (y, d, p) { return y === 'U' ? me.bouA(d) : f.call(this, y, d, p); }; }
    if (f0 > .35 && (this.tU = (this.tU || 0) - dt) <= 0 || f0 >= 1 && !this.dU) { this.tU = .35; C.dis('U', [B.c.x | 0, B.c.y | 0, B.c.z | 0, f0 >= 1 ? 1 : 0]); } this.dU = f0 >= 1;
    const A = this.aB; return !!A && this.t - A.t < 3 && Math.hypot(A.x - B.c.x, A.z - B.c.z) < 40;
  }
  bouA(d) {
    if (!d.slice(0, 3).every(Number.isFinite)) return; this.aB = { x: d[0], z: d[2], t: this.t }; const q = this.dern; if (!d[3] || !q || q.et !== 'noue' || q.force > 1 || this.t - this.tDn > 3 || Math.hypot(this.xDn - d[0], this.zDn - d[2]) > 40) return;
    q.force = 2; this.doubles++; this.j.texte('Deux boucles, nuée double', 1.8); this.j.fx.onde(q.c.x, q.c.y, q.c.z, 26, COUL[q.k], .7);
  }
  noue(q, forte) { this.dern = q; this.tDn = this.t; this.xDn = q.c.x; this.zDn = q.c.z;
    const j = this.j; const l = this.P.filter(o => ['noue', 'lance', 'couvre', 'revient'].includes(o.et)); if (l.length >= MAXI) this.libere(l.sort((x, y) => x.rang - y.rang)[0]); this.etat(q, 'noue'); q.rang = ++this.boucles; q.force = forte ? 2 : 1; q.tn = 0; if (forte) { this.doubles++; j.texte('Deux boucles, nuée double', 1.8); } const f = this.liees;
    j.fx.onde(q.c.x, q.c.y, q.c.z, forte ? 26 : 16, COUL[q.k], .7); j.fx.gerbe(q.c, [COUL[q.k], 0xffb52e, 0xffffff], 46, 13, { s: 1.4 }); j.gel(.07); j.kick(7); j.vib(45, 1); j.snd.source(); j.snd.anneau(3 + f * 2); j.h.jauge = Math.min(100, j.h.jauge + 16); if (sol(q.c.x, q.c.z) > 0) j.monde.fleurit(q.c.x, q.c.z, 20, 1.2); this.fp = 1; if (q.pris) q.pris(); j.evt('noue', q);
  }
  montre() { const p = this.j.h.pos, l = this.P.slice().sort((x, y) => (x.et === 'libre' ? 1e6 : 0) + x.c.distanceToSquared(p) - (y.et === 'libre' ? 1e6 : 0) - y.c.distanceToSquared(p)).slice(0, K); this.slots = this.slots.map(s => l.includes(s) ? s : null); for (const q of l) if (!this.slots.includes(q)) { const i = this.slots.indexOf(null); this.slots[i] = q; this.uK.value[i] = q.et === 'libre' ? 0 : 1; this.uC.value[i].set(COUL[q.k]); } }
  maj(dt) {
    const j = this.j, h = j.h, p = h.pos; this.t += dt; this.hist.unshift((this.hist.length >= 240 ? this.hist.pop() : V3()).set(p.x, p.y + 1, p.z)); for (const q of j.joueurs()) this.boucle(q).maj(dt); const B = this.boucle(h), f0 = B.k; let pres = 0;
    if (this.opt.suit) this.sauvages(dt); let duo = false; if (f0 >= 1) for (const [o, bo] of this.bo) if (o !== h && (bo.k > .55 || bo.fin < 1.6) && bo.c.distanceTo(B.c) < 40) duo = true; if (j.duo && j.coop) duo = this.avec(dt, B, f0) || duo;
    for (const q of this.P) { q.te += dt;
      if (q.et === 'libre') this.flotte(q, dt, B, f0, duo, () => pres = 1);
      else if (q.et === 'lance') { const f = q.jc, u = q.te / q.T; if (!f.mort) f.centre(q.jp); for (let i = 0; i < N; i++) { a.lerpVectors(p, q.jp, clamp(u * 1.35 - i * .03, 0, 1)); a.y += Math.sin(Math.min(1, u) * 3.1) * 5 + Math.sin(i * 2.1 + this.t * 9) * .8; a.x += Math.cos(i * 2.1 + this.t * 9) * .8; q.n[i].lerp(a, 1 - Math.exp(-16 * dt)); } this.eteint(q); if (u >= 1) this.arrive(q); }
      else if (q.et === 'couvre') { const f = q.jc; if (!f.mort) { f.centre(q.jp); if (!f.nuee && !f.boss && f.vel) { f.et = 'sonne'; f.te = Math.max(f.te, .3); f.vel.multiplyScalar(Math.exp(-8 * dt)); } } const R = (f.r || 1.5) + .6; for (let i = 0; i < N; i++) { const u = this.t * 7 + i / N * TAU * 2; a.set(q.jp.x + Math.cos(u) * R, q.jp.y + Math.sin(u * .7 + i) * R * .8, q.jp.z + Math.sin(u) * R); q.n[i].lerp(a, 1 - Math.exp(-14 * dt)); } this.eteint(q); if (q.te >= q.C || f.mort) { this.etat(q, 'revient'); q.cot = -(q.cot || 1); j.snd.rase(); } }
      else if (q.et === 'revient') { const u = q.te / .85; b.set(Math.sin(j.cy), 0, Math.cos(j.cy)); c0.copy(p).addScaledVector(b, 15); c0.x += Math.cos(j.cy) * 13 * (q.cot || 1); c0.z -= Math.sin(j.cy) * 13 * (q.cot || 1); c0.y += 6; for (let i = 0; i < N; i++) { const w = clamp(u * 1.3 - i * .025, 0, 1), v = 1 - w; a.copy(q.jp).multiplyScalar(v * v).addScaledVector(c0, 2 * v * w).addScaledVector(p, w * w); q.n[i].lerp(a, 1 - Math.exp(-20 * dt)); } if (u >= 1) { this.etat(q, 'noue'); q.tn = 0; j.snd.anneau(4 + q.k * 2); j.vib(14, .6); j.kick(3); if (h.et === 'plane') h.vit = Math.max(h.vit, Math.min(38, h.vit + 3)); j.fx.gerbe(p, [COUL[q.k], 0xffffff], 12, 7, { s: .9 }); } }
      else if (q.et === 'noue') { const rg = this.P.filter(o => o.et === 'noue' && o.rang < q.rang).length; for (let i = 0; i < N; i++) { const c = i < 6 ? -1 : 1, e = c < 0 ? 5 - i : i - 6, r = rg * 1.6, l = Math.min(this.hist.length - 1, 2 + e * 3 + rg * 5), y = h.yaw, w = c * (2.4 + e * 1.05 + r); a.copy(this.hist[l]); a.x -= Math.cos(y) * w; a.z += Math.sin(y) * w; a.y += -.5 + e * .32 + r * .5 + Math.sin(this.t * 3 + i) * .3; if (q.so > .01) { const u = this.t * 1.6 + i / N * TAU; a.lerp(c0.set(p.x + Math.sin(u) * 1.3, p.y + 3.4 + rg * .8, p.z + Math.cos(u) * 1.3), q.so); } q.n[i].lerp(a, 1 - Math.exp(-(9 + 14 * Math.min(1, q.tn = (q.tn || 0) + dt / N)) * dt)); } q.c.copy(q.n[0]); if (h.et === 'mort') this.libere(q); else if (this.opt.terre) this.aTerre(q, dt); }
      else if (q.et === 'fuit') { q.c.y = Math.max(q.c.y, sol(q.c.x, q.c.z) + 3); for (let i = 0; i < N; i++) { const u = this.t * 5 + i / N * TAU * 2, r = 2.4 + Math.sin(this.t * 6 + i * 2) * 1.5; a.set(q.c.x + Math.cos(u) * r, q.c.y + Math.sin(u * 1.7 + i) * 1.6, q.c.z + Math.sin(u) * r); q.n[i].lerp(a, 1 - Math.exp(-7 * dt)); } q.ecl = .7; if (q.te > .4 && q.c.distanceTo(p) < 8) { this.etat(q, 'noue'); q.tn = 0; q.rang = ++this.boucles; this.repris++; j.texte('Reprise !', 1); j.snd.anneau(6); j.vib(20, .8); j.kick(4); j.fx.onde(q.c.x, q.c.y, q.c.z, 10, COUL[q.k], .5); } else if (q.te > 5) this.libere(q); }
      q.ecl = Math.max(0, q.ecl - dt * .9);
    }
    if ((this.tSl -= dt) <= 0) { this.tSl = .3; this.montre(); }
    if (!j.sous) for (let k = 0; k < K; k++) { const q = this.slots[k]; if (!q) { for (let i = 0; i < N; i++) this.uN.value[k * N + i].set(0, -99, 0); continue; } this.uE.value[k] = q.ecl * q.ecl + (q.force > 1 ? .22 : 0); this.uK.value[k] = damp(this.uK.value[k], q.et === 'libre' ? 0 : 1, 4, j.dtR || .016); this.uS.value[k] = q.et === 'noue' ? q.so || 0 : 0; for (let i = 0; i < N; i++) this.uN.value[k * N + i].copy(q.n[i]); }
    if (!j.sous) this.reticule(dt); this.fil(dt, B, f0, pres);
  }
  flotte(q, dt, B, f0, duo, vu) {
    const j = this.j, h = j.h, p = h.pos; if (q.suit === true && q.o.y < -50) return; a.copy(q.o); a.x += Math.sin(this.t * .22 + q.k * 2) * 3; a.y += Math.sin(this.t * .7 + q.k) * 1.4; q.c.copy(a).add(q.dep); if (p.distanceToSquared(q.c) > 28000) { q.dep.multiplyScalar(Math.exp(-1.2 * dt)); for (let i = 0; i < N; i++) q.n[i].copy(q.c); return; }
    const d = Math.hypot(p.x - q.c.x, p.z - q.c.z), pr = Math.hypot(B.c.x - q.c.x, B.c.z - q.c.z) < B.r + 15 && Math.abs(p.y - q.c.y) < 24;
    { const an = Math.atan2(p.x - q.c.x, p.z - q.c.z); if (d < 30) { const w = wrap(an - (q.an === undefined ? an : q.an)); if (Math.abs(w) < .6) q.to = w * q.to < 0 ? q.to * .7 + w : q.to + w; q.sol = damp(q.sol || 0, h.surSol ? 1 : 0, 1.2, dt); q.bas = damp(q.bas || 0, Math.abs(p.y - q.c.y) >= 24 ? 1 : 0, 1.2, dt); if (Math.abs(q.to) > TAU * .95) { q.to = 0; if (f0 < .7) { this.rate++; j.texte(q.sol > .4 ? 'En volant ! Aile, puis tourne' : q.bas > .4 ? 'À sa hauteur !' : 'Garde le même sens', 1.8); } } } else q.to = 0; q.an = an; }
    q.asp = damp(q.asp || 0, pr && f0 > .3 ? 1 : 0, 3, dt); if (q.asp > .01) { a.copy(B.c).setY(q.o.y + (p.y - q.o.y) * .5); q.dep.lerp(a.sub(q.o), 1 - Math.exp(-2.6 * q.asp * dt)); } else q.dep.multiplyScalar(Math.exp(-1.2 * dt)); if (pr) { vu(); if (f0 >= 1) { this.noue(q, duo); return; } }
    if (d < 4.5 && Math.abs(p.y + 1 - q.c.y) < 4.5 && q.ecl < .3) { q.ecl = 1; j.snd.anneau(2 + q.k); j.vib(12, .4); }
    for (let i = 0; i < N; i++) { const u = this.t * 1.5 + i / N * TAU; a.set(q.c.x + Math.cos(u) * 3.4, q.c.y + Math.sin(u * 2) * .8, q.c.z + Math.sin(u) * 3.4); q.n[i].lerp(a, 1 - Math.exp(-6 * dt)); }
  }
  eteint(q) { const j = this.j; for (const t of j.fx.proj) if (!t.ami && t.t < t.l) for (const i of [0, 4, 8]) if (t.x.distanceTo(q.n[i]) < 4.5 * q.force) { t.t = t.l + 1; this.tirs = (this.tirs || 0) + 1; j.fx.gerbe(t.x, [COUL[q.k], 0xffffff], 6, 6); break; } }
  sauvages(dt) { const j = this.j, p = j.h.pos; if ((this.tSu = (this.tSu || 0) - dt) > 0) return; this.tSu = 2; for (const q of this.P) if (q.suit && q.et === 'libre' && (q.o.y < -50 || q.o.distanceTo(p) > 85) && !this.P.some(o => o !== q && o.et === 'libre' && o.o.distanceTo(p) < 40)) { const y = j.cy + rnd(-.6, .6), x = p.x + Math.sin(y) * 34, z = p.z + Math.cos(y) * 34; q.o.set(x, Math.max(sol(x, z), p.y - 3) + 9, z); q.dep.set(0, 0, 0); for (const n of q.n) n.copy(q.o); } }
  reticule(dt) { const j = this.j, z = !j.adieu && this.P.find(q => q.et === 'fuit'); if (z) { /* un anneau se referme sur elle : le temps qu’il reste pour la toucher */ this.an.visible = true; this.an.position.copy(z.c); this.an.quaternion.copy(j.cam.quaternion); this.an.scale.setScalar(2.6 - 1.7 * clamp(z.te / 5, 0, 1)); this.an.material.color.setHex(0xffb52e); return; } const c = !j.adieu && this.vise(); this.an.visible = !!c; if (!c) return; if (!this.jets && this.t > (this.di || 0) && (this.dn = this.dn || 0) < 4) { this.di = this.t + 6; this.dn++; j.texte(document.body.classList.contains('tact') ? 'Lame : lance ta nuée !' : 'Clic : lance ta nuée !', 2.4); } c.centre(this.an.position); this.an.quaternion.copy(j.cam.quaternion); const L = this.an.position.distanceTo(j.cam.position); this.an.scale.setScalar(Math.max(1, L / 26) * (1 + Math.sin(this.t * 8) * .1)); this.an.material.color.setHex(COUL[this.vq.k]); }
  fil(dt, B, f0, pres) {
    const j = this.j, p = j.h.pos; if (f0 >= 1) { if (this.fp <= 0) { j.snd.rase(); this.fp = 1; } B.fin = 0; B.acc = 0; B.pts.length = 0; } for (const [o, bo] of this.bo) if (o !== j.h && bo.k >= 1) { bo.fin = 0; bo.acc = 0; bo.pts.length = 0; }
    const f = Math.min(1, f0), n = Math.floor(f * 28); if (this.fp > 0) this.fp = Math.max(0, this.fp - dt * 2.6); else { if (n < this.pf.length) this.pf.length = n; else if (n > this.pf.length && f > .12) { while (this.pf.length < n) this.pf.push(p.clone().setY(p.y + .8)); if (n % 7 === 0) j.snd.pret(); } }
    if (j.sous) return; this.pr = damp(this.pr || 0, pres || this.fp > 0 ? 1 : 0, 9, .016); this.fi.visible = this.pf.length > 0; if (this.fi.visible) { this.fi.material.color.setRGB(.55 + .45 * this.pr, .55 - .09 * this.pr, .62 - .59 * this.pr); for (let i = 0; i < 30; i++) { const q = this.pf[i]; this.fi.setMatrixAt(i, q ? M4(q.x, q.y, q.z, this.t * 2 + i, i * .7, 0, this.fp > 0 ? this.fp * .5 : .32 + f * .2) : M4(0, -99, 0, 0, 0, 0, .001)); } this.fi.instanceMatrix.needsUpdate = true; } if (this.fp <= 0 && this.fpv > 0) this.pf.length = 0; this.fpv = this.fp;
  }
}
export class NueeApprise { constructor(j) { this.j = j; } charge(S) { if (S.nuee && S.reg >= 4 && !this.j.ess) this.j.ess = new Nuee(this.j, [], { suit: 2, terre: 1 }); } }
