import { THREE, CT, U, GLSL, V3, M4, TAU, clamp, lerp, sst, damp, seeded, rnd, peint, merge, petale } from './core.js?v=f2f5a963';
import { sol, LIEUX } from './world.js?v=f2f5a963';
import { arbres } from './flore.js?v=f2f5a963';
const a = V3(), b = V3(), [CX, CZ] = (CT && CT.COEUR) || [0, 0], HO = (CT && CT.HOULE) || {};
export const IV = 0xf7f1e4, NO = 0x140b16, OR = 0xffb52e, RO = 0xf0305a, ROUGE = 0xff1f4b, BR = 0xff5a1c, P_ = 3.4;
export const phase = () => { const t = (U.uT.value + U.uDec.value) % P_; return t < 0 ? t + P_ : t; };
export const pouls = () => { const t = phase(); return Math.exp(-(((t - .5) / .16) ** 2)) + .6 * Math.exp(-(((t - .95) / .2) ** 2)); };
const tube = (P, r, c, n = 14, k = 6) => ({ g: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p => V3(...p))), n, r, k), c });
export const BATT = 'float Rq=length(vWp.xz-vec2(0.,-180.)), pb=fract(uT/3.4-Rq/560.-vWp.y/1500.), bt=exp(-pow((pb-.15)/.05,2.))+.6*exp(-pow((pb-.29)/.06,2.));';
const VEINE = `{ ${BATT} float an=atan(vWp.x,vWp.z+180.), q=abs(fract(an*19.+.5*fb(vec2(an*8.,vWp.y*.022)))-.5)*2.; float ve=smoothstep(.90,.985,q)*smoothstep(700.,90.,cd); outgoingLight+=(1.-M)*vec3(.12,.10,.105); outgoingLight*=mix(vec3(1.),mix(.78,1.12,smoothstep(.30,.66,fb(vec2(an*58.,vWp.y*.03))))*mix(vec3(.90,.72,.78),vec3(1.05,1.,.97),smoothstep(4.,96.,vWp.y)),1.-M); outgoingLight=mix(outgoingLight,vec3(1.,.13,.09)*(.75+.5*bt),ve*(.30+.70*bt)*(1.-.55*M)); outgoingLight+=vec3(1.,.16,.08)*bt*.10; }`;
const PEAU = o => peint(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { rim: '.34,.16,.10', fin: VEINE, ...o });
const uB = { uBat: { value: 0 } };
export const houle = p => p.x > 303;

export class Noyau {
  constructor(j) {
    this.j = j; this.prot = [[LIEUX.depart[0], LIEUX.depart[1], 26]]; this.rv = -1; this.tV = 24; this.nV = 0; this.souf = 1; this.gene = 0; this.tP = 0; this.arret = false; this.maxi = 680; this.vit = 46; this.bord = 40; this.d = [];
    this.parois(); this.coeur(); this.front(); this.rideau(); this.anneau();
  }
  parois() {
    const r = seeded(77), L = [], sc = this.j.scene, M = this.j.monde, cf = (c, x, y) => { const k = clamp(y, 0, 1); c.setRGB(lerp(.42, 1, k), lerp(.004, .34, k * k), lerp(.10, .035, k)); };
    const pet = (x, z, y, H, W, ga, cap, inc, tw = 0) => { const g = petale(1, 1, ga, 9).scale(W, 1, 1), p = g.attributes.position, c = new THREE.Color(), n = g.index.count; L.push({ g: g.scale(1, H, H), m: M4(x, y, z, 0, 0, 0).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(inc, cap, tw, 'YXZ'))), cf: (q, X, Y) => cf(q, X, (Y - y) / H) }); };
    for (let i = 0; i < 26; i++) { const t = (i + r() * .3) / 26 * TAU, x = Math.sin(t) * 272, z = Math.cos(t) * 486; pet(x, z, 60, 150 + r() * 60, 50 + r() * 16, .22, Math.atan2(-x, -z), .12 + r() * .12, (r() - .5) * .3); }
    this.murs = this.pose(L); const B = [];
    for (let i = 0; i < 46; i++) { const t = i * 2.399, R = 112 + 300 * Math.sqrt((i + .5) / 46), x = CX + Math.sin(t) * R * .78, z = CZ + Math.cos(t) * R * 1.25; if (Math.hypot(x / 262, z / 474) > .82) continue; let ok = true; for (const k of ['depart', 's1', 's2', 's3']) if (Math.hypot(x - LIEUX[k][0], z - LIEUX[k][1]) < 30) ok = false; for (const l of CT.lieux) if (Math.hypot(x - l.x, z - l.z) < 26) ok = false; if (Math.abs(x) < 26 && z > 60 || Math.hypot(x - CT.PORTE[0], z - CT.PORTE[1]) < 22) ok = false; if (!ok) continue;
      const y = sol(x, z), H = 26 + r() * 30, vx = (CX - x) / R * 7, vz = (CZ - z) / R * 7; B.push(tube([[x, y - 2, z], [x - vx * .3, y + H * .5, z - vz * .3], [x + vx, y + H, z + vz]], .75 + r() * .4, 0xc21a2c, 8, 6), { g: new THREE.SphereGeometry(1, 10, 7).scale(3.1, 4.6, 3.1), m: M4(x + vx, y + H + 2, z + vz, .5, r() * 6, 0), cf: (c, X, Y) => c.set(Y > y + H + 2.5 ? 0xffd05a : 0xff8a1c) }); M.tronc(x, z, 1.1, y + H); }
    this.tiges = this.pose(B);
  }
  pose(L, m) { const g = merge(L), o = new THREE.Mesh(g, m || (this.mat = this.mat || PEAU({}))); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; this.j.scene.add(o); this.d.push(o); return o; }
  coeur() {
    const V = []; for (let i = 0; i < 9; i++) { const t = (i + .3) / 9 * TAU, s = Math.sin(t), c = Math.cos(t), R = 132 + (i % 3) * 16, y = sol(CX + s * R, CZ + c * R); V.push(tube([[CX + s * R, y - 3, CZ + c * R], [CX + s * R * .82, y + 34, CZ + c * R * .82], [CX + s * 46, 112, CZ + c * 46], [CX + s * 13, 104, CZ + c * 13]], 2.4 - (i % 3) * .5, 0xb00f28, 16, 7)); } this.veines = this.pose(V, PEAU({ frag: 'float q=fract(length(vWp.xz-vec2(0.,-180.))*.02+uT*.294); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.40,.10),smoothstep(.86,1.,q));' }));
    const g = this.gC = new THREE.Group(); g.position.set(CX, 92, CZ); this.j.scene.add(g); this.d.push(g); const m = PEAU({ fixe: undefined }), G = petale(40, 17, .34, 9); this.mC = m; this.pC = [];
    for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) { const o = new THREE.Group(); o.rotation.order = 'YXZ'; o.rotation.y = (i + k * .5) / 6 * TAU; const q = new THREE.Mesh(this.teinteP(G, [0x8c0a24, 0xe02a22, 0xff8a22][k], [0xf04a24, 0xff8a28, 0xffd46a][k]), m); q.position.z = 5 - k * 1.2; q.scale.setScalar(1 - k * .14); q.castShadow = true; o.add(q); g.add(o); this.pC.push([q, k]); }
    this.noy = new THREE.Mesh(new THREE.SphereGeometry(8.5, 20, 14), new THREE.MeshBasicMaterial({ color: 0xfff1cf })); this.noy.position.y = 13; g.add(this.noy); this.ouv = 0; this.des = 0;
    this.hal = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: { uA: { value: .4 }, uB: { value: 0 } }, transparent: true, depthWrite: false, vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.); c.xy+=position.xy*length(modelMatrix[0].xyz); gl_Position=projectionMatrix*c; }', fragmentShader: 'uniform float uA,uB; varying vec2 u; void main(){ float r=length(u), a=pow(max(1.-r,0.),1.7)*uA+exp(-pow((r-.30-.5*(1.-uB))/.05,2.))*.22*uB*(1.-r); gl_FragColor=vec4(mix(vec3(1.,.10,.09),vec3(1.,.62,.30),smoothstep(.22,.0,r)),clamp(a,0.,1.));\n#include <colorspace_fragment>\n}' })); this.hal.position.set(CX, 104, CZ); this.hal.scale.setScalar(300); this.hal.frustumCulled = false; this.hal.renderOrder = 6; this.j.scene.add(this.hal); this.d.push(this.hal);
  }
  teinteP(G, c0, c1) { const g = G.clone(), p = g.attributes.position, l = [], x = new THREE.Color(c0), y = new THREE.Color(c1), c = new THREE.Color(); for (let i = 0; i < p.count; i++) { c.copy(x).lerp(y, clamp(p.getY(i) / 40, 0, 1)); l.push(c.r, c.g, c.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(l, 3)); return g; }
  front() {
    const g = new THREE.CylinderGeometry(1, 1, 1, 180, 1, true); this.fr = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, uR: { value: 0 }, uA: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: GLSL + 'uniform float uR; varying float y; varying vec3 w; void main(){ y=uv.y; vec2 p=vec2(0.,-180.)+normalize(position.xz)*(uR-y*5.); w=vec3(p.x,hg(p)-.6+y*13.,p.y); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }',
      fragmentShader: GLSL + 'uniform float uA; varying float y; varying vec3 w; void main(){ if(w.x>300.) discard; float n=fb(w.xz*.16+vec2(uT*.4,-uT*.3))*.6+fb(vec2(w.x+w.z,w.y*2.)*.3)*.4; float a=smoothstep(1.,.0,y+(n-.5)*.9)*uA*smoothstep(3.,20.,distance(w,uCam)); gl_FragColor=vec4(mix(vec3(1.,.985,.96),vec3(.93,.80,.84),smoothstep(.4,.7,n)*.6*y),a*.95);\n#include <colorspace_fragment>\n}' })); this.fr.frustumCulled = false; this.fr.renderOrder = 7; this.fr.visible = false; this.j.scene.add(this.fr);
  }
  rideau() { const e = document.createElement('div'); e.className = 'plein'; e.style.cssText = 'pointer-events:none;opacity:0;background:radial-gradient(ellipse at 50% 55%,rgba(255,250,246,0) 26%,rgba(255,248,244,.96) 78%)'; const s = document.getElementById('hud'); s.parentNode.insertBefore(e, s); this.eR = e; }
  anneau() { const e = document.createElement('div'); e.innerHTML = '<svg width="58" height="58" viewBox="-29 -29 58 58"><circle r="21" fill="none" stroke="#1a0c1a" stroke-opacity=".62" stroke-width="9"/><circle r="21" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="132 132" transform="rotate(-90)"/></svg>'; e.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;opacity:0;z-index:3'; document.getElementById('hud').append(e); this.eA = e; this.eC = e.querySelectorAll('circle')[1]; }

  protege(x, z) { if (x > 300) return true; for (const q of this.prot) if (Math.hypot(x - q[0], z - q[1]) < q[2]) return true; return false; }
  efface(x, z, r0, r1, tout) {
    const M = this.j.monde, V = M.vie, H = 512, i0 = Math.max(0, (x - r1 + H) / 4 | 0), i1 = Math.min(255, (x + r1 + H) / 4 | 0), k0 = Math.max(0, (z - r1 + H) / 4 | 0), k1 = Math.min(255, (z + r1 + H) / 4 | 0); let n = 0;
    for (let k = k0; k <= k1; k++) for (let i = i0; i <= i1; i++) { if (!V[k * 256 + i]) continue; const X = i * 4 + 2 - H, Z = k * 4 + 2 - H, d = Math.hypot(X - x, Z - z); if (d < r0 || d > r1 || !tout && this.protege(X, Z)) continue; V[k * 256 + i] = 0; n++; }
    M.blooms = M.blooms.filter(q => { const d = Math.hypot(q.x - x, q.z - z); return d > r1 || d < r0 || !tout && this.protege(q.x, q.z); }); if (n) this.refait(); return n;
  }
  refait() { const M = this.j.monde, V = M.vie, d = M.tT.image.data; for (let i = 0; i < 65536; i++) d[i] = V[i] ? 255 : 0; M.tT.needsUpdate = true; M.tM.visible = true; M.neuf = true; }
  tri() { const M = this.j.monde; M.fait = M.fait.filter(f => this.protege(f[0], f[1])); }
  colore(x, z) { const M = this.j.monde; let n = 0; for (const [u, v] of [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]]) if (M.vivant(x + u, z + v)) n++; return n >= 3; }

  maj(dt, calme) {
    const j = this.j, h = j.h, p = h.pos, ho = houle(p), d = Math.hypot(p.x - CX, p.z - CZ);
    if (calme && !this.arret && j.meneur && !ho && this.rv < 0 && (this.tV -= dt) <= 0) { this.tV = 44; j.monte('n.vague', (j.val['n.vague'] || 0) + 1); }
    if (this.an > 0 && (this.an -= dt) <= 0) { this.rv = this.r0 = this.bord; this.tE = 0; this.tou = false; j.snd.riviere(); }
    if (this.rv >= 0) {
      this.rv += dt * this.vit; if ((this.tE -= dt) <= 0) { this.tE = .2; this.efface(CX, CZ, this.r0, this.rv - 2); this.r0 = Math.max(0, this.rv - 8); }
      if (!this.tou && !ho && Math.abs(d - this.rv) < 3.2 && h.et !== 'mort') { const y = p.y - sol(p.x, p.z); if (y > 3.4 || h.esq > 0) { this.tou = true; if (h.esq > 0 || y < 14) j.texte('Au-dessus du souffle', 1.2); } else if (!this.protege(p.x, p.z)) { this.tou = true; this.souf = Math.max(0, this.souf - .5); j.pousse(a.set(p.x - CX, 0, p.z - CZ).normalize(), 12); j.secoue(.35); j.vib(40, .6); j.snd.aie(); j.fx.gerbe(b.copy(p).setY(p.y + 1), [0xffffff, 0xffe9e0], 26, 9); } }
      if (this.rv > this.maxi) { this.rv = -1; this.tri(); } }
    this.respire(dt, ho);
  }
  sang() { const V = this.j.monde.vie; for (let i = 0; i < 65536; i++) { const d = Math.hypot((i & 255) * 4 - 510 - CX, (i >> 8) * 4 - 510 - CZ); if (d > 66 && d < 190 && (i & 255) < 202) V[i] = 1; } this.refait(); }
  arene() { this.maxi = 64; this.vit = 26; this.bord = 5; this.an = 1.7; this.rv = -1; this.j.snd.gronde(1.6); this.j.snd.arme(false); this.j.fx.onde(CX, sol(CX, CZ) + .3, CZ, 9, ROUGE, 1.6); }
  monde() { this.maxi = 680; this.vit = 46; this.bord = 40; this.rv = -1; this.an = 0; }
  annonce(vite) { if (vite) return; const j = this.j; this.an = 3; this.nV++; j.snd.gronde(2.6); j.snd.arme(false); if (this.nV === 1) j.crie('Il inspire. Saute par-dessus son souffle, puis repeins en plongeant.', 5); else j.texte('Le Blanc souffle', 1.8); }
  respire(dt, ho) {
    const j = this.j, h = j.h, p = h.pos; if (h.et === 'mort' || j.cine) { this.souf = 1; return; } if ((this.tC = (this.tC || 0) - dt) <= 0) { this.tC = .12; this.sur = ho || this.fini || this.colore(p.x, p.z) || this.protege(p.x, p.z); } const bas = p.y - sol(p.x, p.z) < 2.6; this.s0 = this.souf;
    this.souf = clamp(this.souf + (this.sur ? dt / 1.6 : bas ? -dt / (this.dur || 15) : h.et === 'plane' ? dt / 14 : 0), 0, 1); if (!this.sur && bas && this.souf < .55 && !this.dit1) { this.dit1 = 1; j.crie('Repeins sous tes pieds. Un plongeon suffit.', 3.5); }
    if (this.souf <= 0) { if ((this.tP -= dt) <= 0) { this.tP = 2.6; j.texte('Sans souffle', 1.2); h.blesse(.3, null, { rouge: true }); } } else this.tP = 0;
  }
  image(dt) {
    const j = this.j, B = pouls(), an = this.an > 0 ? sst(3, 1.2, this.an) : 0, ho = houle(j.cam.position); uB.uBat.value = B; for (const o of this.d) o.visible = !ho;
    this.eR.style.opacity = j.cine ? 0 : (clamp(1 - this.souf, 0, 1) ** 1.7 * .85 + an * .18).toFixed(2); const s = this.fr; s.visible = this.rv >= 0 && !ho; if (s.visible) { s.material.uniforms.uR.value = this.rv; s.material.uniforms.uA.value = sst(this.bord, this.bord + 9, this.rv) * (1 - sst(this.maxi * .88, this.maxi, this.rv)); }
    const v = this.souf < .97 && !j.cine && !j.ecran; if (v !== this.vA) { this.vA = v; this.eA.style.opacity = v ? 1 : 0; } if (v) { const W = j.vu.W, c = a.copy(j.h.pos); c.y += 1.5; c.project(j.cam); this.eA.style.transform = `translate(${((c.x * .5 + .5) * this.larg() + 30).toFixed(0)}px,${((.5 - c.y * .5) * this.htr() - 29).toFixed(0)}px)`; this.eC.setAttribute('stroke-dasharray', (132 * this.souf).toFixed(0) + ' 200'); this.eC.setAttribute('stroke', this.souf < .3 ? '#ff4a5e' : this.sur ? '#ffb52e' : '#ffffff'); }
    this.ouv = damp(this.ouv, this.veut || 0, .9, dt); { const e = Math.hypot(j.cam.position.x - CX, j.cam.position.z - CZ), l = sst(70, 260, e); this.hal.visible = !ho && l > .01; this.hal.material.uniforms.uA.value = (.42 + .5 * B) * l; this.hal.material.uniforms.uB.value = B; this.hal.scale.setScalar(230 + 40 * B); } const g = this.gC, k = 1 + B * .055 - an * .12; g.scale.set(k, 1 + B * .03 - an * .05, k); g.position.y = 92 + Math.sin(U.uT.value * .5) * 1.2; this.noy.scale.setScalar(1 + B * .16 + this.ouv * .4); for (const [q, i] of this.pC) q.rotation.x = lerp(-.10 + i * .05, 1.05 + i * .16, this.ouv) - an * .05;
    if (B > .9 && !this.bt && !ho && !j.cine) { this.bt = 1; const e = Math.hypot(j.h.pos.x - CX, j.h.pos.z - CZ); if (e < 260 && !j.muet) j.de(g.position).cri(.12); } else if (B < .3) this.bt = 0;
  }
  larg() { return document.getElementById('hud').clientWidth; } htr() { return document.getElementById('hud').clientHeight; }
}

export class Souvenir {
  constructor(j) { this.j = j; this.et = 'dort'; this.t = 0; this.pret = false; const y = sol(...CT.PORTE); this.p = V3(CT.PORTE[0], y, CT.PORTE[1]); this.porte(); }
  porte() {
    const g = this.g = new THREE.Group(); g.position.copy(this.p); g.rotation.y = .3; const L = []; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) L.push({ g: petale(11 - i * 2, 2.1, .2, 8), m: M4(s * (3.3 + i * .9), -.5, -i * .5, 0, 0, s * (.32 - i * .16)), c: [0x2a55ff, 0x19dcc9, 0xffffff][i] }); const m = new THREE.Mesh(merge(L), peint(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { fixe: 1, brut: 1, rim: '.3,.4,.9' })); m.castShadow = true;
    const v = new THREE.Mesh(new THREE.CircleGeometry(3.5, 30).scale(1, 1.35, 1), new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: 'varying vec2 u; void main(){ u=uv-.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: GLSL + 'varying vec2 u; void main(){ float r=length(u)*2.; float n=fb(u*7.+vec2(0.,-uT*.5))*.6+fb(u*17.+uT*.3)*.4; vec3 c=mix(vec3(.03,.07,.72),vec3(.25,.62,1.),smoothstep(.35,.62,n)); c=mix(c,vec3(1.,.93,.95),smoothstep(.62,.72,n)+smoothstep(.86,1.,r)*.7); gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' })); v.position.y = 5; g.add(m, v); g.visible = false; this.j.scene.add(g);
  }
  peint() {
    if (this.pret) return; this.pret = true; const j = this.j, S = j.S, M = j.monde, V = M.vie, dx = HO.x / 4, dz = HO.z / 4; let n = 0; const met = (i, k) => { i += dx; k += dz; if (i * 4 - 512 > 302 && i < 256 && k >= 0 && k < 256) { V[k * 256 + i] = 1; n++; } };
    try { const s = atob(S.tr1 || ''); if (s.length === 8192) for (let q = 0; q < 65536; q++) if (s.charCodeAt(q >> 3) >> (q & 7) & 1) met(q & 255, q >> 8); } catch (e) {}
    const D = S.fait && S.fait.length ? S.fait : n > 60 ? [] : [[0, 398, 26], [-45, 262, 78], [30, 150, 24], [-20, 80, 34], [0, -95, 80]]; for (const [x, z, r] of D) for (let k = (z - r + 512) / 4 | 0; k <= (z + r + 512) / 4; k++) for (let i = (x - r + 512) / 4 | 0; i <= (x + r + 512) / 4; i++) if (Math.hypot(i * 4 + 2 - 512 - x, k * 4 + 2 - 512 - z) < r) met(i, k);
    this.garde = V.slice(); j.ct.N.refait(); this.decor();
  }
  decor() {
    const j = this.j, M = j.monde, S = j.S, r = seeded(21), A = [], L = []; // arbres semés comme là-bas : loin des sources, sur les pentes douces
    for (let e = 0; A.length < 26 && e < 900; e++) { const x = HO.x + (r() - .5) * 104, z = lerp(HO.z0 + 30, HO.z1 - 26, r()), y = sol(x, z); if (y < 7 || y > 84 || Math.hypot(x - HO.x, z - HO.z + 95) < 62 || Math.hypot(x - HO.x + 45, z - HO.z - 262) < 24 || Math.abs(sol(x + 3, z) - y) > 1.8 || Math.abs(x - HO.x - 6) < 9) continue; const s = .8 + r() * 1.3; A.push([x, y - .3, z, r() * TAU, 0, s]); M.tronc(x, z, .42 * s, y + 5 * s); }
    arbres(M, A); this.A = A; // la source basse, ouverte ou non, et la pierre aux bâtons si elle avait été lue
    { const x = HO.x - 45, z = HO.z + 262, y = sol(x, z), o = !S.lib || S.lib[0]; for (let i = 0; i < 8; i++) L.push({ g: petale(6.6, 2.2, .2, 7), m: M4(x, y, z, 0, 0, 0).multiply(M4(0, 0, 0, o ? 1.3 : .1, i * TAU / 8, 0)), c: i % 2 ? 0xff2f86 : 0xffa416 }); L.push({ g: new THREE.SphereGeometry(1.6, 12, 9), m: M4(x, y + 2.6, z), c: 0xffb52e }); }
    const lx = S.lx1 || {}; [['trace1', 62, 352], ['stele1', -52, 340], ['depart', 9, 392]].forEach(([k, X, Z], q) => { const ok = k === 'depart' || lx['l.' + k] >= 3 || lx[k] >= 3; if (!ok) return; const x = HO.x + X * .8, z = HO.z + Z, y = sol(x, z); L.push({ g: new THREE.BoxGeometry(1.6, 4.6, .7), m: M4(x, y + 1.8, z, .06, q, .05), c: 0x2a2f8a }); for (let i = 0; i < 5; i++) L.push({ g: petale(2, .7, .1, 5), m: M4(x, y + 3.4, z + .5, 0, 0, i * TAU / 5), c: i % 2 ? 0xffffff : 0xff2f86 }); });
    const m = new THREE.Mesh(merge(L), peint(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), {})); m.castShadow = true; j.scene.add(m);
    let x = HO.x + 2, z = HO.z + 40, y = 0, be = 1e9; for (let X = HO.x - 30; X <= HO.x + 30; X += 5) for (let Z = HO.z - 18; Z <= HO.z + 110; Z += 6) { const y0 = sol(X, Z); if (y0 < 8 || y0 > 70) continue; let e = 0; for (let i = 0; i < 8; i++) for (const r of [2, 5, 9]) e = Math.max(e, Math.abs(sol(X + Math.sin(i * .785) * r, Z + Math.cos(i * .785) * r) - y0) * (r < 3 ? 3 : 1)); for (const d of [16, 30, 48, 70]) e += Math.max(0, sol(X, Z - d) - y0 + d * .04) * .5; for (const [tx, , tz] of A) if (Math.abs(tx - X) < 9 && tz < Z + 14 && tz > Z - 26) e += 20; if (e < be) { be = e; x = X; z = Z; } } y = sol(x, z); this.q = V3(x, y, z); const f = new THREE.MeshBasicMaterial({ color: 0xffffff }), s = (H, dx) => { const g = new THREE.Group(); g.position.set(x + dx, y, z); g.add(new THREE.Mesh(merge([{ g: new THREE.LatheGeometry([[0, 0], [.42, .02], [.36, .3], [.2, .62], [.13, .78], [0, .8]].map(p => new THREE.Vector2(...p)), 12) }, { g: new THREE.SphereGeometry(.12, 12, 9), m: M4(0, .88, 0) }]), f)); g.scale.setScalar(H); j.scene.add(g); return g; };
    this.G = s(1.72, 0); this.E = s(1.21, 1.15); this.fil = new THREE.Mesh(tubeG([[x + 1.15, y + .9, z - .2], [x + 1.6, y + 7, z - 6], [x + 3.4, y + 15, z - 15]], .035), new THREE.MeshBasicMaterial({ color: 0xf0305a })); this.cv = new THREE.Mesh(merge([0, 1].map(i => ({ g: petale(2.2, .95, .1, 6), m: M4(0, 0, 0, 0, 0, i ? Math.PI : 0), c: i ? 0xffffff : 0xf0305a }))), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); this.cv.position.set(x + 3.4, y + 15, z - 15); j.scene.add(this.fil, this.cv);
  }
  ouvre() { if (this.g.visible) return; this.g.visible = true; this.peint(); }
  entre() { const j = this.j, h = j.h, x = HO.x, z = HO.z + 402; this.peint(); j.voile(); this.dep = j.repos; j.repos = [x, sol(x, z) + .5, z]; h.va(x, sol(x, z) + .2, z); h.vel.set(0, 0, 0); j.cy = h.yaw = Math.PI; j.cp = .12; h.inv = 2; h.hp = h.max; this.et = 'la'; this.t = 0; this.rB = -1; this.sc = false; this.cv.position.set(this.q.x + 3.4, this.q.y + 15, this.q.z - 15); this.E.visible = this.G.visible = this.fil.visible = this.cv.visible = true; j.snd.source(); for (let q = 0; q < 65536; q++) if ((q & 255) > 202) j.monde.vie[q] = this.garde[q]; j.ct.N.refait(); j.jauge0 = 0; if (j.vu) j.vu.sauve(); }
  sort() { const j = this.j, h = j.h; j.voile(); j.vo = 2; const d = CT.PORTE, y = sol(d[0], d[1] - 12) + .5; h.va(d[0], y, d[1] - 12); h.vel.set(0, 0, 0); j.cy = h.yaw = 3.6; j.repos = [d[0], y, d[1] - 12]; this.et = 'fini'; if (j.ess && j.ess.m) j.ess.m.visible = true; this.g.visible = false; j.monte('n.houle', 1); j.snd.brise(); j.vu.sauve(); }
  maj(dt) {
    const j = this.j, h = j.h, p = h.pos, dl = houle(p); if (j.ess && j.ess.m) j.ess.m.visible = !dl; if (dl && this.et !== 'la') { this.peint(); this.et = 'la'; this.t = 0; this.rB = -1; j.repos = [HO.x, sol(HO.x, HO.z + 402) + .5, HO.z + 402]; if (!this.E.visible) this.E.visible = true; }
    if (this.et !== 'la') { if (this.g.visible && h.et !== 'mort' && !j.cine) { const x = this.p.x - p.x, z = this.p.z - p.z, D = Math.hypot(x, z), H = p.y - this.p.y; if (D < 6.5 && H < 15) this.entre(); else if (D < 24 && H < 34 && !j.chaud && !(j.I.mag > .3 && j.I.wx * x + j.I.wz * z < -.2 * D) && !h.surSol && !h.gr && h.et !== 'pique' && !(h.vel.y > 4)) { /* elle attire qui plane autour : on n'a plus à viser */ const V = Math.min(12, D * 2) * dt; p.x += x / D * V; p.z += z / D * V; h.vit = Math.min(h.vit, 9); if (H > 9) p.y -= 8 * dt; } } return; } if (!dl) { if (h.et !== 'mort') this.et = 'dort'; return; }
    this.t += dt; const d = Math.hypot(p.x - this.q.x, p.z - this.q.z); this.cv.rotation.z = Math.sin(this.t * 1.4) * .5; this.cv.position.y = this.q.y + 15 + Math.sin(this.t * .9) * 1.2;
    if (this.et === 'la' && this.E.visible && this.sc) this.part(); if (this.et === 'la' && this.E.visible && d < 30 && !j.cine) { this.sc = true; this.tS = 0; const z = this.q.z + 9; h.va(this.q.x - 3.4, sol(this.q.x - 3.4, z) + .2, z); h.vel.set(0, 0, 0); h.yaw = j.cy = Math.PI; j.vu.cineA('houle5', 7.6, this.q); return; }
    if (!this.E.visible && this.rB < 0) this.part(); this.vague(dt);
  }
  part() { const j = this.j; if (this.E.visible) { this.E.visible = this.fil.visible = false; j.fx.gerbe(this.E.position.clone().setY(this.q.y + .7), [0xffffff, 0xf0305a], 46, 4, { l: 2.2, g: -2, h: 2 }); j.snd.tari(); return; } if (this.rB < 0) { this.rB = 4; this.tE = 0; j.snd.gronde(4); j.secoue(.5); } }
  scene(dt, C, c) {
    const q = this.q, t = this.tS = (this.tS || 0) + dt; this.cv.rotation.z = Math.sin(t * 1.4) * .5; if (t > 2.9 && this.E.visible) this.part(); if (!this.E.visible) this.cv.position.addScaledVector(V3(.5, 2.4, -1.6), dt); if (t > 5.1 && this.rB < 0) this.part(); if (this.rB >= 0 && t < 7.5) this.vague(dt * .45);
    const e = sst(0, 5, t), r = sst(5.2, 7.6, t); C.position.set(q.x + lerp(-2.6, -1.2, e) - r * 5, q.y + lerp(1.25, 1.5, e) + r * 9, q.z + lerp(7.4, 5, e) + r * 13); c.set(q.x + lerp(1.2, .5, e), q.y + lerp(2.9, 1.9, e) - r * 1.5, q.z - 6);
  }
  vague(dt) {
    const j = this.j; if (this.rB >= 0) { this.rB += dt * (18 + this.rB * .55); if ((this.tE -= dt) <= 0) { this.tE = .16; j.ct.N.efface(this.q.x, this.q.z, 0, this.rB, true); } if (this.rB > 30 && this.G.visible) { this.G.visible = false; j.fx.gerbe(this.G.position.clone().setY(this.q.y + 1), [0xffffff], 50, 6, { l: 1.6, g: -1 }); } if (this.rB > 300) this.sort(); }
  }
  but() { return this.et === 'la' ? { p: this.q, y: 5, t: '' } : this.g.visible ? { p: this.p, y: 11, t: 'La porte bleue' } : null; }
}
const tubeG = (P, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p => V3(...p))), 14, r, 4);
