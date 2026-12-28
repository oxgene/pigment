import { THREE, REG, U, GLSL, V3, TAU, clamp, lerp, sst, rnd, seeded } from './core.js?v=abee2305';
import { sol } from './world.js?v=abee2305';
import { tirage } from './couches.js?v=abee2305';
const FINC = '\n#include <colorspace_fragment>\n}', UP = V3(0, 1, 0), X = V3(1, 0, 0), a = V3(), b = V3(), n = V3(), bas = V3(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), QI = new THREE.Quaternion(), Mx = [V3(), V3(), V3()], bo = new THREE.Box3(), m4 = new THREE.Matrix4();
const BLEU = 0x2f9dff, NAP = 10, NTO = [14, 26, 40], BR = 34;
const ENTIERE = { ou: [.12, .7], al: [.55, 1.65], ma: [1.45, 2], co: [1.7, 2.5], de: [2.1, 2.8], en: [3.2, 4.1], pe: 3.05, go: 2.85, he: 2.45, ti: 3.6, fin: 4.2 };
const COURTE = { ou: [0, .22], al: [.05, .44], ma: [.28, .52], co: [.34, .66], de: [.5, .86], en: [1.1, 1.9], pe: .8, go: .66, he: .62, ti: 1.6, fin: 2.1 };
const CALME = { ou: [.1, .6], al: [.1, .95], ma: [.7, 1.2], co: [.7, 1.5], de: [1.3, 2], en: [2.1, 3], pe: 2.3, go: 2.5, he: 1.7, ti: 2.6, fin: 4.4 };
const VIEUX = { co: [0, .3], he: .8, ti: 1, fin: 1.6 };
const u = ([d, f], t) => clamp((t - d) / (f - d), 0, 1);

export const CORPS = `float el(vec2 p, vec2 c, vec2 r, float h){ vec2 q=(p-c)/r; return h*sqrt(max(0.,1.-dot(q,q))); }
float ca(vec2 p, vec2 a, vec2 b, float ra, float rb, float h){ vec2 q=p-a, d=b-a; float t=clamp(dot(q,d)/dot(d,d),0.,1.), r=mix(ra,rb,t); return h*sqrt(max(0.,1.-dot(q-d*t,q-d*t)/(r*r))); }
float mx(float a, float b, float k){ float h=max(k-abs(a-b),0.)/k; return max(a,b)+h*h*k*.25; }
float relief(vec2 p){ vec2 s=vec2(abs(p.x),p.y);
  float t=el(p,vec2(0.,.80),vec2(.165,.225),.25); t=mx(t,el(p,vec2(0.,.635),vec2(.075,.06),.20),.04); t=mx(t,el(s,vec2(.06,.885),vec2(.075,.03),.265),.03); t-=el(s,vec2(.066,.835),vec2(.05,.034),.045); t=mx(t,el(p,vec2(0.,.79),vec2(.034,.085),.31),.03); t-=el(p,vec2(0.,.69),vec2(.05,.012),.02);
  float c=ca(p,vec2(0.,.60),vec2(0.,.44),.085,.10,.13); c=mx(c,el(s,vec2(.15,.27),vec2(.21,.19),.20),.10); c=mx(c,el(p,vec2(0.,.02),vec2(.29,.44),.17),.10); c=mx(c,el(s,vec2(.35,.36),vec2(.125,.16),.21),.07); c=mx(c,ca(s,vec2(.03,.455),vec2(.33,.48),.022,.03,.205),.05);
  c=mx(c,ca(s,vec2(.40,.28),vec2(.42,-.10),.095,.07,.18),.05); c=mx(c,ca(p,vec2(.41,-.10),vec2(-.10,.12),.075,.052,.25),.04); c=mx(c,ca(p,vec2(-.41,-.10),vec2(.12,.05),.075,.052,.27),.03); c=mx(c,el(p,vec2(-.13,.13),vec2(.075,.05),.25),.03); c=mx(c,el(p,vec2(.15,.045),vec2(.075,.05),.27),.03);
  return max(mx(t,c,.05)-.056,0.)*1.15*smoothstep(-.62,-.12,p.y); }`;

function tache() {
  const N = 12, P = [], I = []; for (let k = 0; k <= N; k++) for (let i = 0; i <= N; i++) { P.push(i / N * 2 - 1, k / N * 2 - 1, 0); if (i < N && k < N) { const o = k * (N + 1) + i; I.push(o, o + 1, o + N + 2, o, o + N + 2, o + N + 1); } }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const at = instances(g, NAP, [['aP', 4], ['aK', 2]]);
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, vertexShader: GLSL + `attribute vec4 aP; attribute vec2 aK; varying vec2 v, k; varying vec3 w; varying float gr, ro; void main(){ v=position.xy*2.05; k=aK; ro=step(50.,aP.z); /* un cap au-delà de 50 : sa couleur est rouge */ gr=aP.x*.37+aP.y*.61; float s=sin(aP.z), c=cos(aP.z); vec2 q=v*aP.w, p=aP.xy+vec2(-c*q.x+s*q.y,s*q.x+c*q.y); w=vec3(p.x,hg(p)+soul(p)+.10,p.y); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: GLSL + `varying vec2 v, k; varying vec3 w; varying float gr, ro; void main(){ float no=br(v*2.2+gr).g, n2=br(v*7.+gr*3.).g, d=length(v*vec2(1.25,.92))+(no-.5)*.95+(n2-.5)*.22, R=1.55*k.x; float al=smoothstep(R,R*.35-.05,d)*step(.01,k.x); al*=.9*smoothstep(k.y*1.35-.35,k.y*1.35,no*.55+n2*.45+.04); if(al<.02) discard; vec3 ce=mix(vec3(.02,.05,.42),vec3(.012,.025,.30),smoothstep(.9,.1,d)); ce=mix(ce,mix(vec3(.33,.008,.05),vec3(.13,.004,.06),smoothstep(1.,.1,d)),ro*(1.-.7*k.y)); gl_FragColor=vec4(brumeP(ce,w,1.),al);` + FINC });
  const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.renderOrder = 3; me.visible = false; return { me, g, at };
}
const instances = (g, max, l) => { const at = {}; for (const [k, n] of l) { at[k] = new THREE.InstancedBufferAttribute(new Float32Array(max * n), n); at[k].setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, at[k]); } g.instanceCount = 0; return at; };
function anciens() {
  const A = 26, B = 34, P = [], I = []; for (let k = 0; k <= B; k++) for (let i = 0; i <= A; i++) { P.push((i / A * 2 - 1) * .56, lerp(-.62, 1.08, k / B), 0); if (i < A && k < B) { const o = k * (A + 1) + i; I.push(o, o + 1, o + A + 2, o, o + A + 2, o + A + 1); } }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const at = instances(g, 5, [['aP', 4], ['aK', 2]]);
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, vertexShader: GLSL + CORPS + `attribute vec4 aP; attribute vec2 aK; varying vec2 v, k; varying vec3 w; varying float cp; void main(){ v=position.xy; k=aK; cp=aP.z; float s=sin(aP.z), c=cos(aP.z); vec2 q=v*aP.w, p=aP.xy+vec2(-c*q.x+s*q.y,s*q.x+c*q.y); w=vec3(p.x,hg(p)+soul(p)+max(relief(v)-(1.-k.x)*.32,-.02)*aP.w*1.25,p.y); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: GLSL + CORPS + `varying vec2 v, k; varying vec3 w; varying float cp; void main(){ float e=.012, h=relief(v), dx=(relief(v+vec2(e,0.))-h)/e, dy=(relief(v+vec2(0.,e))-h)/e, no=br(w.xz*.9).g, n2=br(w.xz*3.1).g, r=h-(1.-k.x)*.32; float s=sin(cp), c=cos(cp); vec2 g=vec2(-c*dx+s*dy,s*dx+c*dy)*1.1; g/=1.+length(g)*.55; vec3 n=normalize(vec3(-g.x,1.,-g.y)+vec3(no-.5,0.,n2-.5)*.18), L=normalize(vec3(uSun.x,1.05*length(uSun.xz)+.001,uSun.z)); float l=dot(n,L)-L.y;
      /* la même terre que le sol, seulement soulevée : à plat, sa couleur ; l'ombre et la lumière font le visage */ vec3 co=vec3(.70,.66,.86); co=mix(co,vec3(.33,.31,.63),smoothstep(0.,.75,-l)); co=mix(co,vec3(.97,.94,1.),smoothstep(0.,.3,l)*.85); co*=.95+.10*n2; co=mix(co*vec3(.72,.70,.86),co,smoothstep(.02,.13,r)); float al=smoothstep(.012,.06,r+(n2-.5)*.012)*(1.-k.y); if(al<.02) discard; gl_FragColor=vec4(brumeP(co,w,1.),al);` + FINC });
  const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.renderOrder = 4; me.visible = false; return { me, g, at };
}
function herbes(max) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -.62, .55, 0, .62, .55, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]); const at = {}; for (const k of ['aP', 'aH']) { at[k] = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); g.setAttribute(k, at[k]); } g.instanceCount = 0;
  const ut = { value: 0 }, m = new THREE.ShaderMaterial({ uniforms: { ...U, uTe: ut }, side: THREE.DoubleSide, vertexShader: GLSL + `attribute vec4 aP, aH; uniform float uTe; varying vec3 w; varying float y, r; void main(){ float t=clamp((uTe-aH.x)/.8,0.,1.), g=t*(2.-t)*(1.+.25*sin(t*3.1416)); y=position.y; r=aH.z; float an=aH.z*6.2832, l=aP.z*g; vec2 d=vec2(cos(an),sin(an)), p=aP.xy; l*=1.-.8*uCou.w*(1.-smoothstep(uCou.z*.7,uCou.z,distance(p,uCou.xy))); float pl=(aH.w+.10*sin(uT*1.7+aP.x*.6+aP.y*.4))*y*y*l; w=vec3(p.x+d.x*position.x*.055*(.4+l)+d.y*pl,hg(p)+soul(p)-.03+y*l,p.y+d.y*position.x*.055*(.4+l)-d.x*pl); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: GLSL + `varying vec3 w; varying float y, r; void main(){ vec3 c=mix(vec3(.012,.05,.42),mix(vec3(.02,.55,.62),vec3(.20,.55,1.),step(.45,r)),y); c=mix(c,vec3(.86,.96,1.),smoothstep(.72,1.,y)*step(.7,fract(r*7.))); gl_FragColor=vec4(brumeP(c,w,1.),1.);` + FINC });
  const me = new THREE.Mesh(g, m); me.frustumCulled = false; return { me, g, at, ut, i: 0, max };
}
const dedans = (x, y) => { const s = (ax, ay, bx, by, ra, rb) => { const dx = bx - ax, dy = by - ay, h = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(x - ax - dx * h, y - ay - dy * h) < lerp(ra, rb, h); }; return Math.hypot(x, (y - .8) * .84) < .19 || s(-.36, .36, .36, .36, .145, .145) || s(0, .26, 0, -.18, .33, .23) || s(0, -.18, 0, -.8, .22, .12); };
const SEM = (() => { const r = seeded(77), l = []; while (l.length < BR * 3) { const x = r() * 1.04 - .52, y = r() * 2 - 1.02; if (dedans(x, y)) l.push([x, y]); } return l; })();

export class Terre {
  constructor(j) {
    this.j = j; this.L = []; this.F = []; this.V = []; this.te = 0; this.vu = new Map(); this.tV = -9; if (REG !== 1) return; j.terre = this; const q = j.fx.q;
    this.ta = tache(); this.an = anciens(); this.he = herbes(NTO[q] * BR); j.scene.add(this.ta.me, this.an.me, this.he.me);
  }
  sauve(S) { if (REG === 1 && this.j.val.couche) S.couche = this.j.val.couche; }
  charge(S) { if (REG === 1 && S.couche) this.j.monte('couche', S.couche, true); }
  prend(f) {
    if (REG !== 1 || !(f.gra || f.couchable) || this.off) return false; const j = this.j, v = j.val.couche || 0, seul = j.meneur && !f.couchable, T = f.couchable /* un gardien : toujours la scène entière */ || (seul ? v < 2 : v <= 2 && (this.nA = (this.nA || 0) + 1) < 3) ? ENTIERE : COURTE, Tm = f.mati && !f.couchable ? CALME : T; if (seul && v < 2) j.monte('couche', v + 1);
    while (this.L.length > 7) this.rend(this.L.shift()); const o = { f, T: Tm, t: 0, h0: j.tps, s: V3(), p: f.pos.clone(), v: f.vel.clone().multiplyScalar(T === ENTIERE ? .3 : .55), yaw: f.yaw, haut: 0, ou: null, pe: 0, go: 0, fo: [] }; o.s.setScalar(Math.max(.95, Math.sqrt(Math.abs(f.g.scale.x * f.g.scale.y)))); f.terre = o; o.y0 = o.yaw; o.cote = 1; if (f.penche === undefined && !f.couchable) { f.ti = tirage(f); o.yaw += f.ti.tour; } /* il tourne en tombant */
    if (f.zo) f.zo.visible = false; if (f.li) f.li.visible = false; if (f.cr) f.cr.visible = false; if (f.fi) for (const m of f.fi) m.visible = false;
    const g = f.g; if (f.gisant) f.gisant(1, 1); const d = f.outil && f.outil.parent; if (d) d.remove(f.outil); g.position.set(0, 0, 0); g.quaternion.identity(); g.scale.copy(o.s); g.updateMatrixWorld(true); bo.setFromObject(g); o.lo = Math.max(1.2, bo.max.y - Math.min(0, bo.min.y)); o.la = Math.min(2.4, Math.max(.4, (bo.max.x - bo.min.x) / 2)); o.pe0 = f.penche === undefined ? -Math.PI / 2 : f.penche; o.pl = o.pe0 && bo.max.z - bo.min.z > o.lo * .6 ? .5 : 1; /* un corps rond s'étale en s'allongeant */ o.dos = o.pe0 ? Math.min(.5, -bo.min.z) * o.pl : 0; /* ce qu'il porte dans le dos s'enfonce */ if (!o.pe0) o.lo = Math.min(o.lo, 2.4); o.ep = Math.max(.3, o.pe0 ? bo.max.z - bo.min.z : bo.max.y - bo.min.y); o.yb = Math.min(0, bo.min.y); if (f.plat) { o.pl = 1; o.dos = f.plat[0]; o.ep = f.plat[1]; } /* un corps assis qui se déplie : l'appelant dit son épaisseur couchée */ else o.p.y += o.yb; if (f.lit !== undefined) { /* couches.js a mesuré le corps, étendu */ o.pl = 1; o.dos = (f.lit + (f.sous || 0)) * o.s.z; o.ep = (f.lit + .45) * o.s.z; o.la = .62 * o.s.x; o.cote = f.ti.s; } if (d) d.add(f.outil); if (f.gisant) f.gisant(0, 0);
    this.pose(o, 0); if (f.outil) this.lache(o); this.L.push(o); f.centre(a); if (f.mati) f.mati.m.eclats(a, b.set(0, .4, 0), 8, 1); else j.fx.gerbe(a, [0xffffff, 0xf7f1e4, 0xdfe6ff], f.lourd ? 22 : 14, f.lourd ? 10 : 8, { h: 2, s: .9 }); if (!f.lourd && f.dh < 40) j.snd.craque(.35); return true;
  }
  tient(k) { if (!this.L.length || !k.l.every(f => f.mort)) return false; return this.L.some(o => !o.pe && o.f.camp === k && this.j.tps - o.h0 < 5); }
  normale(x, z, o) { return o.set(sol(x - 1, z) - sol(x + 1, z), 2, sol(x, z - 1) - sol(x, z + 1)).normalize(); }
  lache(o) {
    const O = o.f.outil, g = o.f.g; g.updateMatrixWorld(true); this.j.scene.attach(O); O.updateMatrixWorld(true); const e = O.matrixWorld.clone().invert(); bo.makeEmpty(); O.traverse(m => { if (m.isMesh && m.geometry && !(m.material.uniforms && m.material.uniforms.uE)) { m.geometry.boundingBox || m.geometry.computeBoundingBox(); bo.union(m.geometry.boundingBox.clone().applyMatrix4(m4.multiplyMatrices(e, m.matrixWorld))); } });
    const d = bo.getSize(a), ax = [[d.x * O.scale.x, 0], [d.y * O.scale.y, 1], [d.z * O.scale.z, 2]].sort((p, q) => q[0] - p[0]); o.ou = { O, p: O.position.clone(), q: O.quaternion.clone(), c: bo.getCenter(V3()).multiply(O.scale), ax: ax.map(q => q[1]), d: ax.map(q => q[0]) };
  }
  pose(o, dt) {
    const { f, T, t } = o, g = f.g, p = o.p; // il retombe d'abord : le dernier coup l'a peut-être soulevé
    const y = sol(p.x, p.z); if (p.y > y || o.v.lengthSq() > .02) { const x0 = p.x, z0 = p.z; o.v.y -= 34 * dt; o.v.x *= Math.exp(-7 * dt); o.v.z *= Math.exp(-7 * dt); p.addScaledVector(o.v, dt); const s = sol(p.x, p.z); if (s < 1.5 || s > p.y + 1.6 || y - s > 2.5) { p.x = x0; p.z = z0; } if (p.y < sol(p.x, p.z)) { p.y = sol(p.x, p.z); o.v.y = 0; if (t > .5) o.v.set(0, 0, 0); } }
    const uk = u(T.al, t), k = T !== COURTE ? uk * uk * uk * (uk * (uk * 6 - 15) + 10) : sst(0, 1, Math.pow(uk, .85)), m = sst(0, 1, u(T.ma, t)); if (f.gisant) f.gisant(Math.min(1, k), m);
    const ya = lerp(o.y0, o.yaw, Math.min(1, k)), S = Math.sin(o.yaw), C = Math.cos(o.yaw); this.normale(p.x - S * o.lo * .5, p.z - C * o.lo * .5, n); q0.setFromUnitVectors(UP, n); q0.slerp(QI, 1 - Math.min(1, k)); q0.multiply(q1.setFromAxisAngle(UP, ya)).multiply(q2.setFromAxisAngle(X, o.pe0 * k)); g.quaternion.copy(q0);
    /* il s'enfonce à demi, tient, la tête et les épaules encore en relief, puis la terre le prend */ const fo = .42 * sst(0, 1, u(T.de, t)) + .58 * sst(0, 1, u(T.en, t)), pl = Math.sin(Math.PI * clamp(uk * 1.4, 0, 1)) * .1; const kk = Math.min(1, k); g.scale.set(o.s.x * (1 + pl * .5), o.s.y * (1 - pl) * lerp(1, o.pl < 1 ? 1.25 : 1, kk), o.s.z * lerp(1, o.pl, kk)); g.position.copy(p).addScaledVector(n, o.dos * Math.min(1, k) - fo * (o.ep + .25)).add(a.set(0, f.plat ? -o.yb * kk : -o.yb, 0).applyQuaternion(q0)); if (f.bas) g.position.y -= f.bas * (1 - kk);
    const e = f.mat.emissive, bl = f.mati ? 0 : Math.max(0, .8 - t * 5), pa = sst(0, 1, u(T.co, t)); e.setRGB(bl, bl + pa * .012, bl + pa * .10); f.mat.color.setRGB(lerp(1, .07, pa), lerp(1, .13, pa), lerp(1, .50, pa)); g.visible = fo < 1;
    if (o.ou) { const q = o.ou, uo = u(T.ou, t), w = uo * uo * (3 - 2 * uo), O = q.O, la = f.outilSous ? 0 : (o.la + q.d[1] * .5 + .12) * o.cote, lg = f.outilSous ? o.lo * .5 : Math.max(q.d[0] * .5, o.lo * .42); // à plat : le long côté suit le corps, le plus mince regarde le ciel
      const x = p.x - S * lg + C * la, z = p.z - C * lg - S * la; this.normale(x, z, bas); a.set(-S, 0, -C).addScaledVector(bas, -a.dot(bas)).normalize(); b.crossVectors(bas, a); Mx[q.ax[0]].copy(a); Mx[q.ax[2]].copy(bas); Mx[q.ax[1]].copy(b); if (a.crossVectors(Mx[0], Mx[1]).dot(Mx[2]) < 0) Mx[q.ax[1]].negate(); q1.setFromRotationMatrix(m4.makeBasis(Mx[0], Mx[1], Mx[2])); O.quaternion.slerpQuaternions(q.q, q1, w);
      b.copy(q.c).applyQuaternion(q1); a.set(x, sol(x, z) + q.d[2] * .5 + .02 - fo * (q.d[2] + .3), z).sub(b); O.position.lerpVectors(q.p, a, w); O.position.y += Math.sin(Math.PI * w) * .35; O.visible = fo < 1;
      if (uo >= 1 && !q.son) { q.son = 1; if (f.dh < 40) this.j.snd.pose(f.lourd ? 1 : .6); if (f.mati) f.mati.m.poussiere(x, z, 4, .8); else this.j.fx.gerbe(a.setY(sol(x, z) + .2), [0xffffff, 0xe9e2d4], 5, 2.5, { l: .5, s: .7 }); } }
  }
  maj() {}
  hud(dt) {
    if (REG !== 1) return; const j = this.j, L = this.L; this.te += dt; this.he.ut.value = this.te;
    for (let i = 0; i < L.length; i++) { const o = L[i], T = o.T; o.t += dt; const t = o.t, f = o.f; if (!o.fini) this.pose(o, dt);
      if (!o.fo.length && t >= T.co[0]) { const S = Math.sin(o.yaw), C = Math.cos(o.yaw), e = clamp(o.lo / 1.3, 1.5, f.couchable ? 5 : 2.05), k = Math.max(e, o.la * .95); if (this.F.length >= NAP) this.F.shift(); this.F.push(o.fo[0] = { x: o.p.x - S * o.lo * .5, z: o.p.z - C * o.lo * .5, cap: o.yaw + Math.PI + (f.mati ? 32 * Math.PI : 0), e: k * (f.mati ? 1.25 : 1), T: f.couchable ? { ...T, he: 3.3 } : T, t: T.co[0], h: 0 }); if (f.dh < 40) j.snd.couche(T !== COURTE ? 1 : .55); }
      if (!o.go && t >= T.go) { o.go = 1; a.set(o.p.x - Math.sin(o.yaw) * o.lo * .7, 0, o.p.z - Math.cos(o.yaw) * o.lo * .7); a.y = sol(a.x, a.z) + .6; j.fx.g.length < 88 && j.fx.g.push({ k: 0, x: a.clone(), v: V3(0, T !== COURTE ? 8 : 9, 0), t: 0, c: BLEU, s: T !== COURTE ? 1.15 : .95, fin: () => { j.snd.boit(); if (!f.mati) j.fx.gerbe(b.copy(j.h.pos).setY(j.h.pos.y + 1.1), [BLEU, 0xffffff], 5, 3, { l: .4, s: .6 }); } }); }
      if (!o.pe && t >= T.pe) { o.pe = 1; const x = o.p.x - Math.sin(o.yaw) * o.lo * .5, z = o.p.z - Math.cos(o.yaw) * o.lo * .5, y = sol(x, z); j.monde.fleurit(x, z, f.couchable ? 24 : f.mati ? 18 : f.lourd ? 15 : 11, f.mati ? 4 : 1.1); if (!f.mati) j.fx.onde(x, y, z, f.lourd ? 13 : 9, BLEU, .7); if (!f.mati) j.fx.gerbe(a.set(x, y + .4, z), [0xffffff, 0x3f63ff, 0x19dcc9, 0xff2f86], f.lourd ? 26 : 16, 5, { h: 6, r: 1.2, g: 5, l: 1.5 }); if (f.dh < 40) j.snd.eclot(f.lourd); }
      if (!o.fini && t >= T.en[1]) { o.fini = 1; if (o.ou) { f.outil.parent && f.outil.parent.remove(f.outil); } f.fini(); } }
    const g = L.find(o => o.f.couchable && o.t < 4.1), w = U.uCou.value; this.cou = null; if (g) { const x = g.p.x - Math.sin(g.yaw) * g.lo * .5, z = g.p.z - Math.cos(g.yaw) * g.lo * .5; w.set(x, z, g.lo * .5 + 3.2, sst(.1, 1.1, g.t) * (1 - sst(3.3, 4.1, g.t))); this.cou = w; } else if (!(j.marthe && j.marthe.sc && j.marthe.sc.g)) w.w = 0;
    if (L.length && L.every(o => o.fini && o.pe)) { L.length = 0; if (j.meneur && j.val.couche === 2) j.monte('couche', 3); } this.ancien(); this.dessine(dt);
  }
  rend(o) { if (!o.fini) { o.fini = 1; if (o.ou && o.f.outil.parent) o.f.outil.parent.remove(o.f.outil); o.f.fini(); } if (!o.pe) { o.pe = 1; this.j.monde.fleurit(o.p.x, o.p.z, 11, .9); } }
  seme(o) {
    const H = this.he, P = H.at.aP, A = H.at.aH, nb = o.an ? 8 : BR, S = Math.sin(o.cap), C = Math.cos(o.cap), r = seeded(o.x * 91 + o.z * 17 | 0), i0 = H.i; for (let i = 0; i < nb; i++) { let [x, y] = SEM[(r() * SEM.length) | 0]; if (o.an && y < 0) y = -y * .8; x *= o.e; y *= o.e; const k = H.i; H.i = (H.i + 1) % H.max; P.setXYZW(k, o.x - C * x + S * y, o.z + S * x + C * y, (o.an ? .3 : .62) * (.6 + .7 * r()), 0); A.setXYZW(k, this.te + r() * .35, 0, r(), .1 + .3 * r()); }
    H.g.instanceCount = Math.max(H.g.instanceCount, Math.min(H.max, i0 + nb)); P.needsUpdate = A.needsUpdate = true;
  }
  dessine(dt) {
    const F = this.F, { at, g, me } = this.ta; let k = 0; for (let i = 0; i < F.length; i++) { const o = F[i], T = o.T; o.t += dt; const t = o.t; if (t >= T.fin) continue; if (!o.h && t >= T.he) { o.h = 1; this.seme(o); }
      at.aP.setXYZW(k, o.x, o.z, o.cap, o.e); at.aK.setXY(k, sst(0, 1, u([T.co[0] + .05, T.co[1] + .6], t)), u([T.ti, T.fin], t)); F[k++] = o; }
    F.length = k; g.instanceCount = k; me.visible = k > 0; if (k) at.aP.needsUpdate = at.aK.needsUpdate = true;
    const V = this.V, A = this.an, T = VIEUX; k = 0; for (let i = 0; i < V.length; i++) { const o = V[i]; o.t += dt; const t = o.t - o.d; if (t >= T.fin) continue; if (!o.h && t >= T.he) { o.h = 1; this.seme(o); } A.at.aP.setXYZW(k, o.x, o.z, o.cap, o.e); A.at.aK.setXY(k, t < 0 ? 0 : t < T.co[1] ? sst(0, 1, u(T.co, t)) : 1 - sst(0, 1, u([T.ti, T.fin], t)) * .8, sst(0, 1, u([T.fin - .3, T.fin], t))); V[k++] = o; }
    V.length = k; A.g.instanceCount = k; A.me.visible = k > 0; if (k) A.at.aP.needsUpdate = A.at.aK.needsUpdate = true;
  }
  ancien() {
    const j = this.j; if (j.cine === 'titre') return; for (const q of j.joueurs()) { let v = this.vu.get(q); if (!v) this.vu.set(q, v = { p: 0, pale: 0 }); const p = q.pos, y = sol(p.x, p.z), h = p.y - y;
      if (q.et === 'pique') { v.p = 1; if (h > .8 || !v.n) v.pale = !j.monde.vivant(p.x, p.z) && y > 2; v.n = 1; } else if (v.p) { v.p = v.n = 0; if (h > 2.2 || q.sup || !v.pale || this.te - this.tV < 5) continue; this.tV = this.te; this.normale(p.x, p.z, n); if (n.y < .8) continue;
        const d = Math.hypot(n.x, n.z), cap = d > .3 ? Math.atan2(-n.x, -n.z) : (q.yaw || 0) + Math.PI, /* têtes vers l'héroïne : c'est ainsi qu'on reconnaît quelqu'un */ S = Math.sin(cap), C = Math.cos(cap), F = q.yaw || 0, cx = p.x + Math.sin(F) * 2.1, cz = p.z + Math.cos(F) * 2.1; this.V.length = 0; for (let i = -2; i < 3; i++) { const x = cx + C * i * 1.32, z = cz - S * i * 1.32; if (Math.abs(sol(x, z) - y) < 3) this.V.push({ x, z, cap: cap + (i % 2) * .09, e: 1.3 + (i % 2) * .1, t: 0, d: Math.abs(i) * .09, an: 1, h: 0 }); } j.snd.ancien(); } }
  }
}
