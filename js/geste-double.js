import { THREE, REG, V3 } from './core.js?v=abee2305';
const PART = .4, RET = .3, NF = 48, CR = 0xff2a3f, a = V3(), b = V3(), d0 = V3();
const vS = 'uniform vec3 uD;\n#include <common>\n#include <skinning_pars_vertex>\nvarying vec3 vN; varying vec3 vP; void main(){\n#include <skinbase_vertex>\n#include <beginnormal_vertex>\n#include <skinnormal_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\ntransformed+=uD; vN=objectNormal; vP=transformed; gl_Position=projectionMatrix*viewMatrix*vec4(transformed,1.); }';
const fS = 'uniform float uA; varying vec3 vN; varying vec3 vP; void main(){ float f=1.-abs(dot(normalize(vN),normalize(cameraPosition-vP))); gl_FragColor=vec4(mix(vec3(.012,.004,.012),vec3(1.,.16,.20),smoothstep(.55,.95,f)),uA*.92);\n#include <colorspace_fragment>\n}';
export class GesteDouble {
  constructor(j) {
    this.j = j; j.gesteD = this; this.a = 0; this.pret = 0; this.t = -1; this.tD = 0; this.n = 0; this.par = new Set(); this.x = V3(); const h = j.h, me = this, f0 = h.frappe, s0 = h.assene, p0 = j.prog.parfaite;
    h.frappe = function (...k) { const n = this.att, f = this.fau; f0.apply(this, k); if (me.pret > 0 && (this.att > n || this.fau > f)) me.part(); };
    h.assene = function (f, ...k) { const r = s0.call(this, f, ...k); if (me.t >= 0 && !me.echo && r === 'pare') me.par.add(f); return r; };
    j.prog.parfaite = function () { p0.call(this); me.arme(); };
  }
  arme() { if (this.a && this.pret < 4) this.pret = 3; }
  evt(n, x) { if (n === 'pare') this.arme(); if (n === 'porteur' && REG === 4 && x === this.j.boss2 && !this.a) { this.a = 1; this.tD = 1.6; } if (n === 'mort') { this.pret = 0; this.t = -1; } }
  sauve(S) { if (this.a) S.gesD = 1; }
  charge(S) { this.a = S.gesD || S.ng || S.prog && S.prog.ouv > 4 ? 1 : 0; if (this.a && !S.gesD) this.tD = 6; }
  part() { const h = this.j.h, C = h.att > 0 ? h.coup : h.arme.coups[0]; this.pret = 0; this.C = C; this.t = 0; this.nF = 0; this.iF = 0; this.fait = false; this.lu = -1; this.tc = h.att > 0 ? h.attH : .9; this.D = h.att > 0 ? h.attD : 1; this.par.clear(); this.corps(); }
  corps() {
    const v = this.j.h.vis; if (!v || !v.sq) return; if (!this.m) { const s = this.sk = new THREE.Skeleton(v.sq.bones, v.sq.boneInverses), n = this.L = s.boneMatrices.length; this.F = new Float32Array(NF * n); this.T = new Float32Array(NF); this.k = 0; const L = v.sq.bones.length * 16; this.L = L; s.update = () => { s.boneMatrices.set(this.F.subarray(this.k * L, this.k * L + L)); if (s.boneTexture) s.boneTexture.needsUpdate = true; }; this.m = new THREE.SkinnedMesh(v.habit.g[1], new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { uA: { value: 0 }, uD: { value: V3() } }, vertexShader: vS, fragmentShader: fS })); this.m.bind(s, v.m.bindMatrix); this.m.frustumCulled = false; this.m.visible = false; this.j.scene.add(this.m); }
    this.m.geometry = v.habit.g[1]; const h = this.j.h; this.m.material.uniforms.uD.value.set(Math.cos(h.yaw) * 1.3, 0, -Math.sin(h.yaw) * 1.3); /* un pas de côté : elle ne se perd pas dans le héros */ }
  maj(dt) {
    const j = this.j, h = j.h; if (!this.a) return; if (this.tD > 0 && !j.cine && !j.ecran && h.et !== 'mort' && (this.tD > .1 || !j.occupe)) { if ((this.tD -= dt) <= 0) { this.tD = 0; j.carte('Le geste du Double', 'Après une parade ou une esquive parfaite, ton ombre répète ton coup', 4); this.pret = 40; this.essai = 1; } }
    if (this.essai && this.pret > 0 && !j.occupe && this.essai < 2) { this.essai = 2; j.texte('Frappe : ton ombre te suit', 2.4); }
    if (this.pret > 0) { this.pret -= dt; if (Math.random() < dt * 14) j.fx.gerbe(a.copy(h.pos).setY(h.pos.y + .3), [0x0c0810, CR], 1, 2, { g: -5, s: .8 }); }
    if (this.t < 0) return; const t = this.t += dt, v = h.vis; if (this.nF < NF && t < this.D + .12 && this.sk) { this.F.set(v.sq.boneMatrices.subarray(0, this.L), this.nF * this.L); this.T[this.nF++] = t; }
    if (!this.fait && this.lu < 0 && (t >= this.tc || this.tc === .9 && !(h.fau > 0))) { this.lu = t; this.x.copy(h.pos); this.y = h.yaw; }
    const r = t - RET; if (this.m) { while (this.k < this.nF - 1 && this.T[this.k + 1] <= r) this.k++; if (r <= 0) this.k = 0; this.m.visible = r > 0 && this.nF > 0; this.m.material.uniforms.uA.value = Math.min(1, r * 12, (this.D + .3 - r) * 4); }
    if (!this.fait && this.lu >= 0 && t >= this.lu + RET) this.touche(); if (r > this.D + .3) { this.t = -1; if (this.m) this.m.visible = false; } }
  touche() {
    const j = this.j, h = j.h, C = this.C, p = a.copy(this.x).setY(this.x.y + 1); this.fait = true; this.n++; j.snd.lame(0); b.set(Math.sin(this.y), 0, Math.cos(this.y)); j.fx.onde(this.x.x, this.x.y + .8, this.x.z, 3.4, CR, .3); const l = j.cibles().slice(); let nb = 0; this.echo = true; try { for (const f of l) { if (f.mort || this.par.has(f)) continue; f.centre(d0); if (d0.distanceTo(p) - (f.r || 1) > C.R + .8) continue; if (h.assene(f, C.d * PART, b, false, false, 'geste') === 'pare') continue; nb++; j.fx.gerbe(f.centre(d0), [CR, 0x0c0810, 0xffffff], 9, 9); } } finally { this.echo = false; } if (nb) j.snd.touche(false, j.serie()); }
}
