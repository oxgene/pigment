import { THREE, U, V3, M4, TAU, clamp, lerp, damp, rnd, merge, petale, GLSL } from './core.js?v=aecede5c';
import { sol, LIEUX } from './world.js?v=aecede5c';
import { vif } from './hero.js?v=aecede5c';
const a = V3(), b = V3(), T = 12, BAS = 4, HAUT = 21;
const ROUGE = 0xe0182f, IV = 0xfff3e0;
const MOTS = [
  ['Émile courait plus vite que la mer. Je le croyais.', 4.5],
  ['J’ai lâché sa main pour tenir la ficelle.', 5],
];
export class Maree {
  constructor(j, S) {
    this.j = j; this.S = S; this.et = 'attend'; this.t = 0; this.n = 0; this.L = BAS; this.cd = 0; this.sous = 0; this.crete = 0; this.pas = 0;
    const g = new THREE.PlaneGeometry(1000, 1000).rotateX(-Math.PI / 2);
    this.uK = { value: 0 }; this.uE = { value: 0 };
    const m = this.mat = new THREE.ShaderMaterial({ uniforms: { ...U, uK: this.uK, uE: this.uE }, transparent: true, side: THREE.DoubleSide, vertexShader: 'varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
      fragmentShader: GLSL + `varying vec3 w; uniform float uK,uE; void main(){ vec2 p=w.xz; if(abs(p.x)>508.||abs(p.y)>508.) discard; float h=w.y-hg(p); if(h<-.05) discard; float d=length(w-uCam);
        float n=fb(p*.045+vec2(uT*.10,-uT*.07)); float q=fb(p*.11+n*2.5-uT*.05); float bande=abs(fract(n*5.+q*.8)-.5);
        vec3 c=mix(vec3(.80,.82,.93),vec3(.99,.97,.94),smoothstep(.25,.7,q)); float ligne=(1.-smoothstep(.02,.07,bande))*smoothstep(170.,30.,d);
        vec3 or=mix(vec3(.55,.58,.80),vec3(1.,.66,.12),uK); c=mix(c,or,ligne*(.35+.65*uK));
        float bord=1.-smoothstep(.25,1.1+q*1.2,h); c=mix(c,mix(vec3(.07,.05,.16),vec3(1.,.62,.08),uK),bord*.9);
        gl_FragColor=vec4(brume(c,w),uE*mix(.96,.80,smoothstep(26.,6.,d)));
        #include <colorspace_fragment>
      }` });
    this.m = new THREE.Mesh(g, m); this.m.renderOrder = 3; this.m.visible = false; this.m.frustumCulled = false; j.scene.add(this.m);
    const P = (l, c, z) => ({ g: new THREE.ExtrudeGeometry(new THREE.Shape(l.map(p => new THREE.Vector2(p[0], p[1]))), { depth: .06, bevelEnabled: false }), m: M4(0, 0, z), c });
    this.k = new THREE.Group(); this.k.add(new THREE.Mesh(merge([P([[0, 1.9], [1.25, .45], [0, -2.1], [-1.25, .45]], ROUGE, 0), P([[0, 1.9], [1.25, .45], [0, .45]], IV, .05), P([[0, -2.1], [-1.25, .45], [0, .45]], 0x19bfb4, .05), { g: new THREE.SphereGeometry(.26, 12, 8), m: M4(-.35, .75, .1), c: 0x0c0710 }, { g: new THREE.SphereGeometry(.26, 12, 8), m: M4(.35, .75, .1), c: 0x0c0710 }]), vif({ emissive: 0x3a1410 }, { fixe: 1 }))); this.k.scale.setScalar(1.7); this.k.visible = false; j.scene.add(this.k);
    this.q = new THREE.InstancedMesh(petale(1.5, .5, .1, 6), new THREE.MeshBasicMaterial({ color: ROUGE, side: THREE.DoubleSide }), 12); this.q.frustumCulled = false; this.q.visible = false; j.scene.add(this.q); this.tr = [];
    this.pos = V3(); this.v = V3(); const me = this;
    this.cible = { r: 2.2, co: true, get mort() { return me.et !== 'cours'; }, centre: o => o.copy(me.pos), coup() { me.prise(); } };
  }
  niveau(t) { return BAS + (HAUT - BAS) * (.5 - .5 * Math.cos(t / T * TAU)); }
  get monte() { const u = this.t % T; return this.et !== 'attend' && u > .6 && u < T / 2 - .15; }
  chemin(s, o) { const t = s / 105; return o.set(LIEUX.arene[0] + Math.sin(t) * 105 + Math.sin(t * 3) * 12, 0, LIEUX.arene[1] + Math.cos(t) * 98 + Math.cos(t * 2) * 14); }
  part() {
    const j = this.j, h = j.h; this.et = 'cours'; this.t = 0; this.n = 0; this.tp = this.tD = 0; this.crete = 0; this.S.mar = this.S.mar || {}; let m = 1e9; for (let s = 0; s < 660; s += 8) { const d = this.chemin(s, a).distanceTo(b.copy(h.pos).setY(0)); if (d < m) { m = d; this.s = s; } }
    this.s += 45; this.chemin(this.s, this.pos); this.pos.y = sol(this.pos.x, this.pos.z) + 9; this.tr.length = 0; this.m.visible = this.k.visible = this.q.visible = true; j.snd.cri(.5); j.secoue(.5); if (m > 45) { j.voile(); this.place(); }
  }
  place() { const h = this.j.h; this.chemin(this.s - 34, a); a.y = Math.max(HAUT, sol(a.x, a.z)) + 8; h.va(a.x, a.y, a.z); h.et = 'air'; h.yaw = this.j.cy = Math.atan2(this.pos.x - a.x, this.pos.z - a.z); this.sous = 0; }
  prise() {
    const j = this.j; if (this.et !== 'cours' || this.cdP > 0) return; this.n++; this.cdP = 1.2; this.tD = this.tp; const p = this.pos; j.fx.gerbe(p, [ROUGE, 0xffb52e, IV, 0x19bfb4], 60, 16, { s: 1.8, h: 3 }); j.fx.onde(p.x, p.y, p.z, 16, 0xffb52e, .7); j.gel(.12); j.secoue(.5); j.vib(50, 1); j.snd.sceau(); j.kick(-6); j.h.soigne(1); j.monde.fleurit(p.x, p.z, 38, 1.5);
    if (this.n < 3) { this.s += 46; j.texte(['Encore deux fois', 'Une dernière fois'][this.n - 1], 1.8); const w = MOTS[this.n - 1]; if (!this.S.mar.t) j.dit(w[0], w[1], 'Oriane'); }
    else this.fin();
  }
  fin() {
    const j = this.j, M = this.S.mar, t = Math.ceil(this.tp / T), r = M.t; this.et = 'fin'; this.tb = false; this.te = 0; j.ralenti = 1.4; j.snd.source(); const bon = !r || t < r, n = Math.min(t, r || 99);
    for (let i = 0; i < 4; i++) j.fx.onde(this.pos.x, this.pos.y - i, this.pos.z, 26 + i * 16, i % 2 ? 0xffb52e : ROUGE, 1.2 + i * .2);
    j.texte(`${r && bon ? 'Record ! ' : ''}Rattrapé en ${t} marée${t > 1 ? 's' : ''}. ${n > 2 ? `Et en ${n - 1} ?` : bon ? 'Le vent te doit des excuses' : `Ton record est ${n}`}`, 6); j.refaire(() => { this.part(); j.texte('Le cerf-volant repart !', 1.5); });
    if (!r) { j.gagne(40); if ((this.S.a2 || {}).rieur === 2) { j.dit('Écoute. Au bout de la ficelle, quelqu’un rit. Le tien, celui que tu as laissé vivre.', 5.5); j.dit('Alors je peux me souvenir de lui en entier.', 5, 'Oriane'); } else { j.dit('Je l’ai. Il n’y a plus personne au bout de la ficelle.', 5, 'Oriane'); j.dit('C’est moi qui ai appelé le Blanc. Pas pour lui. Pour moi.', 5.5, 'Oriane'); } j.dit('C’est la moitié bleue. La rouge s’est envolée ce jour-là. Regarde tes ailes.', 5.5); j.dit('Le Blanc redescend. Touche encore le cerf-volant, si tu veux le refaire courir.', 5); } else j.gagne(bon ? 20 : 8);
    if (bon) M.t = t; j.vu.sauve();
  }
  maj(dt) {
    const j = this.j, h = j.h, p = h.pos; this.cdP = Math.max(0, (this.cdP || 0) - dt); this.cd = Math.max(0, this.cd - dt);
    if (this.et === 'attend') return;
    if (this.et === 'fin' || this.et === 'repos') { // le cerf-volant se pose au milieu de la plaine et attend
      this.te += dt; this.uE.value = damp(this.uE.value, 0, 1.2, dt); this.L = damp(this.L, BAS, .8, dt); this.m.visible = this.uE.value > .02; a.set(LIEUX.arene[0] - 40, 0, LIEUX.arene[1] + 70); a.y = sol(a.x, a.z) + 4 + Math.sin(this.te * 1.6) * .5; b.copy(this.pos); this.pos.lerp(a, 1 - Math.exp(-1.1 * dt)); this.v.subVectors(this.pos, b).divideScalar(Math.max(dt, .001)); this.image(dt);
      if (this.te > 5) { this.et = 'repos'; if (this.pos.distanceTo(a.copy(p).setY(p.y + 1)) < 5) { this.part(); j.dit('Le cerf-volant repart !', 2); } } return;
    }
    if (h.et !== 'mort') { this.t += dt; this.tp += dt; } this.uE.value = damp(this.uE.value, 1, 1.5, dt); const L0 = this.L, mo = this.monte; this.L = this.niveau(this.t); this.uK.value = damp(this.uK.value, mo ? 1 : 0, 5, dt); const L = this.L, vL = (L - L0) / Math.max(dt, .001);
    if (mo && !this.mo0) { j.snd.riviere(); if (!this.S.mar.t && !this.vu) { this.vu = 1; j.dit('Le Blanc monte ! Frôle sa peau dorée, elle te lancera.', 4.5); } } this.mo0 = mo;
    const sec = sol(p.x, p.z) > L + .2, dh = p.y - L; if (!sec && h.et !== 'mort' && !h.gr) {
      if (mo && dh < 2.2 && this.cd <= 0 && (h.et === 'plane' || h.et === 'pique' || h.et === 'air' || h.surSol && L > sol(p.x, p.z))) {
        const pi = h.et === 'pique', V = pi ? 48 : 41; this.cd = .9; this.sous = 0; this.crete++; h.et = 'plane'; h.surSol = false; h.sup = null; h.lache = 0; h.dore = false; p.y = Math.max(p.y, L + .6); const y = j.I.mag > .3 ? Math.atan2(j.I.wx, j.I.wz) : h.yaw; h.yaw = y; h.vit = Math.max(h.vit, V); h.vel.set(Math.sin(y) * h.vit, pi ? 21 : 14, Math.cos(y) * h.vit); h.vol = h.volMax; h.bat = .4; h.tasse(7); j.kick(8); j.secoue(.3); j.vib(35, .9); j.snd.ressource(pi ? 1 : .7); j.snd.anneau(Math.min(9, this.crete)); j.fx.onde(p.x, L + .2, p.z, pi ? 13 : 9, 0xffb52e, .6); j.fx.gerbe(a.set(p.x, L, p.z), [0xffb52e, 0xffffff, IV], 26, 13, { h: 9, s: 1.3 }); h.jauge = Math.min(100, h.jauge + 6); if (this.crete > 1 && this.crete < 9) j.texte(this.crete + ' crêtes de suite', 1);
      } else if (dh < -.6) { this.sous += dt; h.vel.y = damp(h.vel.y, 7, 3, dt); h.vit *= Math.exp(-.9 * dt); this.crete = 0; if (this.sous > .9) { this.sous = -.7; h.blesse(1, a.set(p.x, L, p.z)); j.texte('Le Blanc te boit', 1); } }
      else this.sous = Math.max(0, this.sous - dt);
    } if (h.surSol && !mo) this.crete = 0;
    const d = this.pos.distanceTo(p), u = this.t % T, tb = u > 5.3 && u < 8.6 && this.tp > 4 && this.cdP <= 0, tc = this.tp - this.tD; if (tb && !this.tb) { j.snd.anneau(4); j.fx.gerbe(this.pos, [ROUGE, 0xffb52e, IV], 30, 9, { h: 5, s: 1.3 }); j.fx.onde(this.pos.x, L + .3, this.pos.z, 12, ROUGE, .7); } this.tb = tb;
    const veut = lerp(28, 9, clamp(tc / 16, 0, 1)), but = tb ? 11 : d > 75 ? 8 : clamp(23 + (veut - d) * 1.1, 13, 33); this.vk = damp(this.vk || 23, but * (1 - clamp((tc - 30) / 60, 0, .35)), tb ? 4 : 1.6, dt); this.s += this.vk * dt; b.copy(this.pos); this.chemin(this.s, a); const y = Math.max(L, sol(a.x, a.z), sol(this.pos.x, this.pos.z)) + (tb ? 2.6 : 6) + Math.sin(this.t * 1.7) * 1.8; this.pos.x = damp(this.pos.x, a.x, 5, dt); this.pos.z = damp(this.pos.z, a.z, 5, dt); this.pos.y = damp(this.pos.y, y, 2.6, dt); this.v.subVectors(this.pos, b).divideScalar(Math.max(dt, .001));
    if (d < 5.2 && h.et !== 'mort') this.prise(); this.image(dt);
  }
  image(dt) {
    if (this.j.sous) return; const k = this.k; this.m.position.y = this.L; k.position.copy(this.pos); k.rotation.set(-.5, Math.atan2(this.v.x, this.v.z) + Math.PI, Math.sin(this.j.tps * (this.tb ? 17 : 3.1)) * (this.tb ? .8 : .3), 'YXZ'); this.tr.unshift(this.pos.clone()); if (this.tr.length > 74) this.tr.length = 74;
    for (let i = 0; i < 12; i++) { const q = this.tr[Math.min(this.tr.length - 1, 5 + i * 6)] || this.pos; this.q.setMatrixAt(i, M4(q.x + Math.sin(this.j.tps * 5 + i) * .3, q.y - 2.6 - i * .16, q.z, .6, i * .8 + this.j.tps, Math.sin(this.j.tps * 4 + i) * .7, 1.3 - i * .05)); } this.q.instanceMatrix.needsUpdate = true;
  }
}
