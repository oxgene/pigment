import { THREE, REG, V3, TAU, clamp, damp, merge, petale, M4 } from './core.js?v=abee2305';
const a = V3(), b = V3(), OR = 0xffb52e;
export function impact(f) {
  if (f.mort || !f.teinte) return 9; if (f.imp !== undefined) return f.imp; const d = f.dh || 0, te = f.te, n = f.constructor.name, A = f.A && f.A[f.att];
  if (f.et === 'bond' && n === 'Goutte' && !f.tou) return Math.max(0, d - 1.5) / Math.max(6, Math.hypot(f.vel.x, f.vel.z)); if (f.et !== 'arme') return 9;
  if (A) return A.sans || d > (A.L || A.R || 0) + 1.2 ? 9 : te + (A.co ? Math.max(0, d - A.co) / (A.v || 25) : 0);
  if (n === 'Goutte') return d > 8 ? 9 : te + Math.min(.4, Math.max(0, d - 1.5) / Math.max(6, Math.min(d + 1.2, 7) * 2.5)); if (n === 'Pantin') return d > 5.5 ? 9 : te + .09; if (n === 'Neko') return f.att === 'queue' && d < 8.5 ? te + .2 : 9; return 9;
}
const NP = 7, CR = { Goutte: [.85, .62, .55], Masque: [0, .8, .6], Pantin: [1.5, .6, 1.3], Ecorce: [1.4, .85, 1.5], Guetteur: [3.6, .5, 4], Nuee: [1.7, .9, .9], Belier: [1.35, 1.05, .9], Veilleuse: [1.8, .75, 1.3] }, GC = {};
const TC = { Goutte: [0xffb52e, 0xd98412], Masque: [0xffb52e, 0xd98412], Pantin: [0xffb52e, 0xd98412], Nuee: [0xffb52e, 0xd98412], Belier: [0xf0283c, 0xa8142c], Ecorce: [0x19dcc9, 0x0f8f8d], Guetteur: [0xa05cff, 0x6a34c4], Veilleuse: [0xff5fae, 0xc42a78] }, SO = 0x1c1428;
const croute = (n, k) => { const id = n + k; if (GC[id]) return GC[id]; const [y, r, h] = CR[n], L = []; for (let i = 0; i < k; i++) { const t = i * 2.4 + .4, s = .8 + (i * 7 % 5) * .1, m = (w, d) => M4(Math.sin(t) * (r + d), y + (i / (NP - 1) - .5) * h, Math.cos(t) * (r + d), (i % 3 - 1) * .18, t, (i % 4 - 1.5) * .3, w); L.push({ g: new THREE.CylinderGeometry(.34 * s, .44 * s, .1, 5).rotateX(Math.PI / 2), m: m(1.16, -.03), c: SO }, { g: new THREE.CylinderGeometry(.3 * s, .44 * s, .12, 5).rotateX(Math.PI / 2), m: m(1, .02), c: TC[n][i & 1] }); } return GC[id] = merge(L); };
const RANG = { Veilleuse: 5, Guetteur: 4, Masque: 4, Ecorce: 3, Pantin: 2 };
export class Grammaire {
  constructor(j) { this.j = j; j.gram = this; this.t = 0; this.chef = null; this.appris = 0; this.rais = []; this.q = new THREE.Quaternion(); }
  sauve(S) { S.gra = this.appris; S.grg = this.gar ? 1 : 0; } charge(S) { this.appris = S.gra | 0; this.gar = !!S.grg; }
  menace(h) { for (const f of this.j.foes) if (!f.mort && f.cib === h && ['arme', 'riposte', 'vole', 'queue', 'frappe', 'bond', 'lance'].includes(f.et) && f.te < 1 && f.pos.distanceTo(h.pos) < 12) return f; for (const q of this.j.fx.proj) if (!q.ami && q.x.distanceTo(h.pos) < q.v.length() * .7) return q; return null; }
  pret() {
    if (this.an) return; const s = this.j.scene, B = { transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, fog: false };
    this.an = new THREE.Mesh(merge([{ g: new THREE.RingGeometry(.9, 1, 44), c: 0xffffff }, { g: new THREE.RingGeometry(.84, .9, 44), c: 0x080306 }, { g: new THREE.RingGeometry(1, 1.06, 44), c: 0x080306 }]), new THREE.MeshBasicMaterial({ vertexColors: true, ...B })); this.an.renderOrder = 12; this.an.frustumCulled = false; this.an.visible = false; s.add(this.an);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.95, 13, 0, .95, 13, 0, -.12, 0, 0, .12, 0, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2)); g.setIndex([0, 2, 1, 1, 2, 3]);
    const m = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uA: { value: 1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform float uT,uA; void main(){ float x=abs(v.x-.5)*2., bord=step(.72,x), f=fract(v.y*3.+uT*1.6); float fl=step(f,.5+x*.3)*step(.2+x*.3,f); vec3 c=mix(mix(vec3(.1,.86,.79),vec3(1.),step(x,.34)),vec3(.05,.02,.1),bord); c=mix(c,vec3(1.),fl*(1.-bord)); gl_FragColor=vec4(c,(.5+.4*fl+.2*bord)*smoothstep(1.,.55,v.y)*uA);\n#include <colorspace_fragment>\n}' });
    for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(g, i ? this.rais[0].material : m); r.renderOrder = 9; r.frustumCulled = false; r.visible = false; s.add(r); this.rais.push(r); }
    this.pl = new THREE.Group(); const p = new THREE.Mesh(merge([0, 1, 2].flatMap(i => [{ g: petale(1.9 - i * .35, .36, .3, 7), m: M4(0, 0, -.03, 0, 0, (i - 1) * -.42 - .2), c: 0x120f1c }, { g: petale(1.7 - i * .35, .25, .3, 7), m: M4(0, .06, .02, 0, 0, (i - 1) * -.42 - .2), c: [0xff2f86, 0xffb52e, 0xff2f86][i] }])), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); this.pl.add(p); this.pl.visible = false; s.add(this.pl);
  }
  haut(f) { return f.tre > 0 || f.enHaut && f.et !== 'sonne' && f.et !== 'repos' && f.et !== 'nait'; }
  evt(n, f) {
    if (n === 'pare') { this.appris++; if (f && f.qui && f.qui.boss) this.gar = true; return; } if (n !== 'tue' || f !== this.chef) return; this.chef = null; const j = this.j; let k = 0;
    for (const q of j.foes) if (!q.mort && q !== f && !q.boss && q.camp === f.camp && RANG[f.constructor.name] && q.pos.distanceTo(f.pos) < 40) { k++; if (j.meneur) { q.et = 'sonne'; q.te = Math.max(q.te || 0, 1.2); q.nu = Math.max(q.nu || 0, 1.2); } q.centre(a); j.fx.gerbe(a, [0xffffff, 0xff2f86], 6, 5, { l: .5 }); }
    if (k) { j.fx.onde(f.pos.x, f.pos.y + .4, f.pos.z, 18, 0xff2f86, .7); j.snd.tari(); }
  }
  choisit() { const j = this.j; let m = null, s = 0; const camp = new Map(); for (const f of j.foes) if (!f.mort && !f.boss && !f.leger) camp.set(f.camp, (camp.get(f.camp) || new Set()).add(f.constructor.name)); for (const f of j.foes) { if (f.mort || f.boss || f.et === 'nait' || f.pos.distanceTo(j.h.pos) > 48) continue; const K = camp.get(f.camp), r = RANG[f.constructor.name]; if (!r || !K || K.size < 2) continue; const q = r * 10 - f.pos.distanceTo(j.h.pos) * .1 + (f === this.chef ? 6 : 0); if (q > s) { s = q; m = f; } } this.chef = m; }
  mue(f) {
    const n = f.constructor.name; if (!CR[n]) return; if (!f.cM) { /* chez l’ami, cN peut arriver par le réseau avant la croûte */ f.cN = NP; f.cV = f.hp; f.cP = f.nCo || 0; f.cM = f.m(croute(n, NP), f.g, 0); f.cM.castShadow = false; return; }
    const q = f.cV - f.hp, p = (f.nCo || 0) - f.cP; f.cV = f.hp; f.cP = f.nCo || 0; if (q < 1.5 && !p || f.mort) return; const j = this.j, ou = f.nu > 0 || f.tre > 0; let k = f.cN;
    if (q >= 1.5) k = ou ? 0 : Math.max(0, Math.min(k - 1, Math.ceil(NP * f.hp / f.max))); else k = Math.min(k, Math.max(1, k - 1));
    f.centre(a); if (f.mati) { if (k < f.cN) f.mati.m.eclats(a, b.set(0, .2, 0), 2 * (f.cN - k), 1.1); } else if (ou && q >= 1.5) { j.fx.gerbe(a, f.cN ? [...TC[n], SO, 0xffffff] : [0xffffff, OR], f.cN ? 20 : 8, 12, { s: 1.7, h: 5, l: .8 }); j.fx.impact(a, OR, 1.7); j.fx.onde(f.pos.x, f.pos.y + .3, f.pos.z, 6, OR, .4); if (f.cN) { j.snd.brise(); j.gel(.07); j.kick(-4); } }
    else { j.fx.gerbe(a, [...TC[n], SO], 6, 6, { s: 1.5, h: 4, l: .75 }); if (f.cN) j.snd.craque(.7); }
    if (k !== f.cN) { f.cN = k; f.cM.visible = k > 0; if (k) f.cM.geometry = croute(n, k); }
  }
  hud(dt) {
    if (REG === 1) for (const f of this.j.foes) if (f.gra && !f.mort) this.mue(f);
    const j = this.j, h = j.h, C = j.cam; if (!this.an) { if (!j.foes.length) return; this.pret(); } this.t += dt; const non = j.cine || h.et === 'mort' || j.ecran;
    let t = 9; if (!non && h.surSol && !(h.pareNet > .9)) { const R = j.renvoi && j.renvoi.on; for (const f of j.foes) { if (f.cib !== h || R && f.imp !== undefined) continue; const q = impact(f); if (q < t) t = q; } a.copy(h.pos).y += 1.1; for (const q of j.fx.proj) { if (q.ami || q.or === false || R && q.n !== undefined) continue; b.subVectors(a, q.x); const d = b.length(), s = q.v.length(); if (b.dot(q.v) > .8 * d * s) t = Math.min(t, Math.max(0, d - 1.1) / s); } }
    const an = this.an; an.visible = t < .62; if (an.visible) { const k = clamp(t / .62, 0, 1); an.position.copy(h.pos).y += 1.05; an.quaternion.copy(C.quaternion); an.scale.setScalar(1.1 + k * 3.2); an.material.color.setHex(t < .15 ? 0xffffff : OR); an.material.opacity = (1 - k * .5) * (this.appris > 20 ? .8 : 1); if (t < .15 && !this.son) { this.son = 1; j.snd.pret(); } } else this.son = 0;
    let i = 0; if (!non && REG !== 4) for (const f of j.foes) if (i < 3 && !f.mort && !f.co && this.haut(f) && f.pos.distanceTo(h.pos) < 30) { const r = this.rais[i++]; r.visible = true; r.position.set(f.pos.x, f.pos.y + (f.boss ? 7 : f.lourd ? 3.4 : 2.2), f.pos.z); r.rotation.y = Math.atan2(C.position.x - f.pos.x, C.position.z - f.pos.z); r.scale.setScalar(f.tre > 0 ? 1.25 : 1); } for (let q = i; q < 3; q++) this.rais[q].visible = false; if (i) this.rais[0].material.uniforms.uT.value = this.t;
    if ((this.tc = (this.tc || 0) - dt) <= 0) { this.tc = .25; if (REG === 1 || REG === 5) this.choisit(); } const f = this.chef, v = !non && f && !f.mort; this.pl.visible = !!v; if (v) { f.centre(a); const H = f.constructor.name === 'Guetteur' ? f.pos.y + f.hc + 1.6 : a.y + (f.constructor.name === 'Masque' ? 1.2 : 2.2); this.pl.position.set(f.pos.x, H + Math.sin(this.t * 3) * .12, f.pos.z); this.pl.rotation.set(0, Math.atan2(C.position.x - f.pos.x, C.position.z - f.pos.z), Math.sin(this.t * 4) * .1); const D = C.position.distanceTo(this.pl.position); this.pl.scale.setScalar(clamp(D / 17, .8, 1.7)); }
  }
}
