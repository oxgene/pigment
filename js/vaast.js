import { THREE, REG, U, GLSL, V3, M4, TAU, clamp, lerp, sst, merge, seeded, damp, dampA } from './core.js?v=f2f5a963';
import { sol, LIEUX } from './world.js?v=f2f5a963';
import { LISTE, mesures } from './lieux.js?v=f2f5a963';
import { matL } from './secrets.js?v=f2f5a963';
import { vif } from './hero.js?v=f2f5a963';
import { MU } from './musique.js?v=f2f5a963';
import { homme, bat, tambour, tabouret, caisse } from './vaast-corps.js?v=f2f5a963';
const V4 = () => new THREE.Vector4(), a = V3(), b = V3(), E = 1.45, PAS = 1.12; // sa taille, et son pas : le même que celui de Marthe
const PAPIER = ['« Une seule fête, puis la Foulque rentre chez elle. »', '« D’ici là, son frère se tait. »'];
export class Vaast {
  constructor(j) { this.j = j; this.t = 0; this.large = V4(); this.tb = 0; this.ba = 0; if (REG !== 1) return; j.vaast = this; this.d = LISTE.find(d => d.id === 'ermite'); }
  sauve(S) { if (REG !== 1) return; const v = this.j.val; if (v.vaast) S.vaast = [v.vaast, ...(this.p ? [this.p.x, this.p.z, this.yaw] : [])]; if (v['vaast.mur']) S.vaastM = 1; }
  charge(S) { if (REG !== 1) return; const l = S.vaast; if (S.vaastM) this.j.monte('vaast.mur', 1, true); if (l) { if (l.length > 3) { this.p = V3(l[1], 0, l[2]); this.yaw = l[3]; } this.j.monte('vaast', l[0], true); } }
  get et() { const v = this.j.val; return v.vaast || (v['l.ermite'] >= 3 || v['gd.ermite'] ? 1 : 0); }
  get libre() { return !!this.j.val.marthe && this.j.cine !== 'fin'; }
  ici(x, y, z, o = V3()) { const d = this.d, C = Math.cos(d.cap), s = Math.sin(d.cap); return o.set(d.x + x * C + z * s, d.y + y, d.z - x * s + z * C); }
  cogne() { if (REG === 1) this.j.monte('vaast.mur', 1); }
  refuse(f) {
    const j = this.j; this.p = f.pos.clone(); const dx = this.p.x - this.d.x, dz = this.p.z - this.d.z, L = Math.hypot(dx, dz); if (L > 8) { this.p.x = this.d.x + dx / L * 8; this.p.z = this.d.z + dz / L * 8; } this.yaw = f.yaw; this.scene = 0; if (j.meneur) j.monte('vaast', 1); this.monteCorps(); this.de = f.pos.clone();
    this.ouvre(this.p, 1.05); f.centre(a); j.fx.gerbe(a, [0xffffff, 0xf7f1e4, 0xe9dcc0], 26, 9, { h: 3 });
  }
  ouvre(p, e) { const T = this.j.terre; if (!T) return; T.F.push({ x: p.x, z: p.z, cap: this.yaw + Math.PI, e: e * 1.9, T: { co: [0, .9], he: .5, ti: 5, fin: 6.5 }, t: 0, h: 0 }); this.j.monde.fleurit(p.x, p.z, 9, 1.4); }
  place(p) { const y = sol(p.x, p.z); return Math.abs(y - this.d.y) < 4 ? y : this.d.y; }
  monteCorps() {
    if (this.H) return; const j = this.j; this.mat = vif({}, { perce: 1, voir: .7 }); const H = this.H = homme(this.mat); H.g.scale.setScalar(E); if (!this.p) { this.p = this.ici(0, 0, -5.5); this.yaw = this.d.cap; } this.p.y = this.place(this.p);
    this.ta = new THREE.Mesh(tambour(), this.mat); this.ta.position.set(0, .50, .43); this.ta.rotation.x = .28; H.g.add(this.ta); this.tb_ = new THREE.Mesh(tabouret(), this.mat); this.tb_.castShadow = true; H.g.add(this.tb_); j.scene.add(H.g);
    const c = this.ca = new THREE.Mesh(caisse(), this.mat); c.castShadow = c.receiveShadow = true; c.scale.setScalar(1.45); c.position.set(-2.5, 1.36, -.9); c.rotation.set(-.35, .75, .06); this.gC = new THREE.Group(); this.gC.add(c); j.scene.add(this.gC);
    const k = document.createElement('canvas'); k.width = 512; k.height = 320; const g = k.getContext('2d'); g.fillStyle = '#efe4c8'; g.fillRect(0, 0, 512, 320); g.fillStyle = 'rgba(90,60,30,.14)'; const r = seeded(3); for (let i = 0; i < 160; i++) g.fillRect(r() * 500, r() * 316, 2 + r() * 22, 1.4); g.strokeStyle = '#8c1c22'; g.lineWidth = 5; g.strokeRect(16, 16, 480, 288); g.fillStyle = '#1c1518'; g.textAlign = 'center'; g.font = '700 40px Didot,"Bodoni 72",Georgia,serif'; ['Une seule fête,', 'puis la Foulque', 'rentre chez elle.'].forEach((s, i) => g.fillText(s, 256, 76 + i * 48)); g.font = 'italic 700 36px Didot,"Bodoni 72",Georgia,serif'; g.fillStyle = '#8c1c22'; g.fillText('D’ici là, son frère', 256, 228); g.fillText('se tait.', 256, 272); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const f = this.pa = new THREE.Mesh(new THREE.PlaneGeometry(.62, .39), new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide, emissive: 0x2a2620 })); f.position.set(0, -.62, .52); f.rotation.set(-.95, 0, .12); c.add(f);
  }
  monteMur() {
    if (this.mu) return; const d = this.d, M = mesures(d), ax = LIEUX.arene[0] - d.x, az = LIEUX.arene[1] - d.z, an = Math.atan2(ax, az), R = M.R - .7, g = this.mu = new THREE.Group(), r = seeded(12); g.position.set(d.x + Math.sin(an) * R, d.y, d.z + Math.cos(an) * R); g.rotation.y = an + Math.PI;
    const sh = new THREE.Shape(), n = 17, bo = []; for (let i = 0; i <= n; i++) { const t = i / n * TAU, q = (i % n ? 1 + (i % 2 ? .20 : -.12) * (.6 + r() * .6) : 1) * 1.0, x = Math.sin(t) * 2.0 * q, y = 3.5 + Math.cos(t) * 2.25 * q; bo.push([x, y, t]); i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
    const ciel = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: 'varying vec3 w; varying vec2 v; void main(){ v=position.xy; vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }', fragmentShader: GLSL + 'varying vec3 w; varying vec2 v; void main(){ vec3 d=normalize(w-uCam); d.y=max(d.y,.02)+.05; vec3 c=horizon(d)*1.12; float h=smoothstep(2.3,1.9,v.y+.18*fb(v*3.)); c=mix(c,mix(vec3(.62,.66,.90),vec3(.10,.22,.72),uVie)*(1.-.6*uNuit),h*.75); gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' }));
    const l = []; for (let i = 0; i < n; i++) { const [x, y, t] = bo[i], [X, Y] = bo[i + 1], mx = (x + X) / 2, my = (y + Y) / 2; l.push({ g: new THREE.DodecahedronGeometry(.62 + r() * .35, 0), m: M4(mx * 1.12, 3.5 + (my - 3.5) * 1.12, .1, r() * 3, r() * 3, r() * 3, 1.05, .8, .7), c: i % 3 ? 0x2f2a42 : 0x4a4462 }); }
    for (let i = 0; i < 13; i++) { const s = .18 + r() * .42; l.push({ g: new THREE.DodecahedronGeometry(s, 0), m: M4((r() - .5) * 5, s * .5, .8 + r() * 2.8, r() * 3, r() * 3, r() * 3, 1.2, .8, 1), c: i % 2 ? 0x3a3450 : 0x5a5474 }); } for (let i = 0; i < 5; i++) l.push({ g: new THREE.BoxGeometry(.24, .05, .7 + r() * .5), m: M4((r() - .5) * 3.4, .1, 1.4 + r() * 1.8, r() * .3, r() * 3, r() * .4), c: i % 2 ? 0x2a49a8 : 0xe9dcc0 }); // des douves de sa caisse
    const jo = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 9).rotateX(-Math.PI / 2).translate(0, .09, 5), new THREE.MeshBasicMaterial({ color: 0xbfd0ff, transparent: true, opacity: .20, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); jo.material.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 pL; void main() { pL=position;'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 pL; void main() {').replace('#include <color_fragment>', 'diffuseColor.a*=smoothstep(2.1,.9,abs(pL.x))*smoothstep(9.5,2.,pL.z)*smoothstep(.4,1.6,pL.z);'); };
    const p = new THREE.Mesh(merge(l), matL()); p.receiveShadow = true; g.add(ciel, p, jo); this.j.scene.add(g); this.tr = V3(d.x + Math.sin(an) * (M.R + 9), 0, d.z + Math.cos(an) * (M.R + 9));
  }
  evt(n, x) { if (REG !== 1 || n !== 'valeur' || !x) return; const j = this.j; if (x.cle === 'vaast.mur' && !x.vite) { this.monteMur(); const p = this.mu.position; if (j.h.pos.distanceTo(p) < 60) { j.fx.gerbe(a.copy(p).setY(p.y + 3), [0x5a5474, 0xffffff, 0xcfd8ff], 40, 12, { s: 1.6, h: 3 }); j.snd.brise(); j.secoue(.7); j.texte('Le mur a cédé', 1.6); } } if (x.cle === 'vaast' && x.v >= 2 && !x.vite && !this.couche) this.allonge(); }
  allonge() {
    this.large.w = 0; const j = this.j, H = this.H, T = j.terre; this.couche = 1; if (!H || !T || j.h.pos.distanceTo(this.p) > 90) return this.retire(); H.g.remove(this.tb_); this.tb_.geometry && this.gC.add(this.tb_); this.tb_.position.copy(this.p).addScaledVector(b.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw)), 1.7); /* à côté : il s'étend là où était sa caisse, qui a roulé derrière */ this.rec = 0; this.tb_.scale.setScalar(E); this.tb_.rotation.set(0, this.yaw, 0); const o = H.os, me = this; MU.retient(6);
    const f = { gra: 1, vaast: 1, couchable: 1, plat: [.3, .62], g: H.g, mat: this.mat, pos: this.p.clone(), vel: V3(), yaw: this.yaw, lourd: true, boss: false, outil: this.ta, outilSous: false, dh: this.j.h.pos.distanceTo(this.p), camp: null, xp: 0, centre: q => q.copy(me.p).setY(me.p.y + 1.2), fini() { j.scene.remove(H.g); me.H = null; me.reste(); },
      gisant(k, m) { const u = clamp(k * 1.25, 0, 1); for (const s of 'DG') { o['cuisse' + s].rotation.x = 1.5 * u; o['tibia' + s].rotation.x = -1.42 * u; o['cuisse' + s].rotation.z = (s === 'D' ? 1 : -1) * -.12 * u; o['avant' + s].rotation.x = -.5 * m; } o.dos.rotation.x = -.34 * u; o.tete.rotation.set(-.42 * u, 0, 0); } };
    T.prend(f); j.dit('Le tambour s’est arrêté.', 3, '');
    const h = j.h, X = Math.cos(j.cy), Z = -Math.sin(j.cy), S = Math.sin(this.yaw), C = Math.cos(this.yaw), x = this.p.x - S * 1.6 - h.pos.x, z = this.p.z - C * 1.6 - h.pos.z, e = -(x * X + z * Z), s = e < 0 ? -1 : 1, L = 3.1 - Math.abs(e); if (!j.cine && Math.hypot(x, z) < 9 && x * Math.sin(j.cy) + z * Math.cos(j.cy) > 0 && L > .3) this.pas = { t: 0, x: X * s, z: Z * s, L };
  }
  ecarte(dt) {
    const e = this.pas; if (!e) return; const h = this.j.h, I = this.j.I; e.t += dt; if (I && I.mag > .15 || h.et !== 'sol' || !h.surSol || this.j.cine) { this.pas = null; return; }
    h.yaw = dampA(h.yaw, Math.atan2(this.p.x - Math.sin(this.yaw) * 1.6 - h.pos.x, this.p.z - Math.cos(this.yaw) * 1.6 - h.pos.z), 7, dt); if (e.L > 0 && e.t < 1.8) { const v = 3.4 * Math.min(1, e.t * 5, e.L * 4 + .25); e.L -= v * dt; h.vel.x = e.x * v; h.vel.z = e.z * v; } else { h.vel.x = h.vel.z = 0; if (e.t > 2.6) this.pas = null; }
  }
  retire() { if (this.H) { this.j.scene.remove(this.H.g); this.H = null; } this.reste(); }
  reste() { if (!this.p) { this.p = this.ici(0, 0, -5.5); this.yaw = this.d.cap; } /* couché par l'ami, au loin, avant qu'on l'ait vu assis */ this.j.tasses && this.j.tasses.pose('vaast', this.p.x + Math.sin(this.yaw) * 1.2, this.p.z + Math.cos(this.yaw) * 1.2); }
  coup(k, loin) { const j = this.j; if (!j.muet) j.snd.tambour(k, loin); this.ba = 1; this.cote = !this.cote; }
  hud(dt) {
    if (REG !== 1) return; this.ecarte(dt);
    const j = this.j, h = j.h, et = this.et, D = Math.hypot(h.pos.x - this.d.x, h.pos.z - this.d.z); this.t += dt;
    if ((j.val['vaast.mur'] || et) && D < 160) this.monteMur(); if (this.mu) this.mu.visible = D < 190; if (et === 1 && D < 120 && !this.H) this.monteCorps(); if (this.gC) this.gC.visible = D < 120; if (this.H && !this.couche) this.H.g.visible = D < 120;
    const B = j.boss; if (B && B.et === 'combat' && B.an && et < 2) { const cl = B.an + (B.nf || 0) + B.ac, P = B.tempsP ? B.tempsP(B.an) : 1; if (cl !== this.anB || B.at < this.atB - .2) { this.anB = cl; this.fr = 0; } this.atB = B.at; if (!this.fr && B.at > Math.max(0, P - .72)) { this.fr = 1; this.coup(j.val['vaast.mur'] || et ? 1 : .8, 1); } } else this.anB = '';
    if (this.rec < 1) { const k0 = sst(0, 1, this.rec), k = sst(0, 1, this.rec = Math.min(1, this.rec + dt / 1.1)) - k0; for (const o of [this.ca]) { o.position.z -= 3.1 * k; o.position.x -= .8 * k; } } if (et !== 1 || !this.H) return; const H = this.H, p = this.p;
    if (this.couche) return; let bt = true, gl = 0; if (this.scene !== undefined) { const t = this.scene += dt; if (t > 4.6) this.scene = undefined; bt = t > 3.4;
      const k = [[.7, 1.05], [1.25, 1.6], [1.8, 2.2]].reduce((q, [d, f], i) => { const v = sst(d, f, t); if (v > 0 && !(this.rac > i)) { this.rac = i + 1; j.snd.gratte(.7); } return q + v / 3; }, 0); gl = 1 - k; if (t > 2.5 && !this.dit) { this.dit = this.av = 1; j.crie('Pas avant elle.', 3.2, 'L’Ermite'); } }
    const S = Math.sin(this.yaw), C = Math.cos(this.yaw); H.g.position.set(p.x - S * 2.3 * gl, p.y, p.z - C * 2.3 * gl); H.g.rotation.y = this.yaw; H.os.dos.rotation.x = .05; this.gC.position.copy(p).addScaledVector(b.set(S, 0, C), -.6); this.gC.rotation.y = this.yaw;
    if (bt) { this.tb += dt; if (this.tb > PAS) { this.tb -= PAS; if (D < 75) { j.snd.cote(clamp((this.p.x - h.pos.x) * Math.cos(j.cy) * -.03, -.8, .8)); this.coup(clamp(1.1 - D / 80, .08, .9), D > 24 ? 1 : 0); j.snd.cote(0); } } const u = this.tb / PAS, lv = u > .55 ? sst(.55, .9, u) * (1 - sst(.94, 1, u)) : u < .12 ? .12 * Math.sin(u / .12 * 3.14) : 0; bat(H, this.cote ? lv : lv * .16, this.cote ? lv * .16 : lv, u < .2 ? 1 - u * 5 : 0); }
    const dh = h.pos.distanceTo(p); this.large.set(p.x, p.z, 5, dh < 14 && this.libre ? 1 : 0); if (dh < 6 && this.libre && !j.cine && h.et !== 'mort' && this.scene === undefined) j.prog.action('coucheV', 'Coucher', () => { if (this.et === 1) j.monte('vaast', 2); }, 5);
    if (dh > 25) this.av = 0; else if (dh < 6 && !this.libre && !this.av && this.scene === undefined && !j.cine && !j.chaud && h.et !== 'mort') { this.av = 1; j.crie('Pas avant elle.', 3.2, 'L’Ermite'); }
    if (this.scene === undefined && !j.cine && !j.chaud) { this.pa.getWorldPosition(a); const q = a.distanceTo(h.pos); if (q < 2.9 && !this.lu) { this.lu = 1; PAPIER.forEach(s => j.dit(s, 4.5, '')); } else if (q > 9) this.lu = 0; }
  }
}
