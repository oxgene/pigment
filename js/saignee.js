import { THREE, REG, V3, M4, TAU, clamp, lerp, sst, damp, dampA, wrap, merge, peint, seeded } from './core.js?v=d24e7203';
import { sol } from './world.js?v=d24e7203';
import { LISTE } from './lieux.js?v=d24e7203';
const PAS = 12, RX = 11, RY = 8, BORD = 1.95, a = V3(), b = V3(), m4 = new THREE.Matrix4(), HAUT = V3(0, 1, 0);
const LIGNE = [[326, 88], [250, 150], [120, 215], [10, 235], [-14, 237]], NB = [6, 5, 4, 4], TROU = [.6, 1.04, 1.36], ECART = [[0, 0, 0], [6, -2, .05], [-7, -9, -.2], [4, -13, .08]]; // de travers, plus bas, penché ; la première rupture est courte, la dernière la plus grande
const ty = n => new THREE.Color().setRGB(n / 10, 0, 0, THREE.LinearSRGBColorSpace), CU = ty(1), DE = ty(2), BR = ty(3), OS = ty(4), PI = ty(5), BO = ty(6);
const bx = (x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) => ({ g: new THREE.BoxGeometry(w, h, d), m: M4(x, y, z, rx, ry, rz), c });
const paroi = (t, e = 0) => [(RX + e) * Math.sin(t), -(RY + e) * Math.cos(t)];
function feuille(f, nu, nv, s, c) { const P = []; for (let i = 0; i < nu; i++) for (let k = 0; k < nv; k++) { const A = f(i / nu, k / nv), B = f((i + 1) / nu, k / nv), C = f((i + 1) / nu, (k + 1) / nv), D = f(i / nu, (k + 1) / nv); P.push(...(s > 0 ? [A, D, C, A, C, B] : [A, C, D, A, B, C]).flat()); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return { g, c }; }
const ang = u => lerp(-BORD, BORD, u);
function geoTroncon(loin) { // de loin : ni joues, ni jonc, ni feutres
  const L = [], z = v => v * (PAS + .5) - .2; for (const [e, s, c] of [[0, 1, CU], [.7, -1, DE]]) L.push(feuille((u, v) => [...paroi(ang(u), e), z(v)], 14, 1, s, c));
  for (const s of [0, 1]) L.push(feuille((u, v) => [...paroi(ang(s), u * .7), z(v)], 1, 1, s ? 1 : -1, OS)); // le bord de la fente, poli
  for (const q of [.3, 6.2]) { L.push(feuille((u, v) => [...paroi(ang(u), .7 + (q < 1 ? .75 : .35)), q + (v - .5) * (q < 1 ? 1.1 : .5)], loin ? 8 : 12, 1, -1, DE)); if (!loin) for (const s of [-1, 1]) L.push(feuille((u, v) => [...paroi(ang(u), .6 + v * (q < 1 ? .85 : .45)), q + s * (q < 1 ? .55 : .25)], 12, 1, s, DE)); }
  if (loin) return merge(L);
  L.push(feuille((u, v) => [...paroi(ang(u), -.28), .3 + (v - .5) * .7], 14, 1, 1, CU)); for (const s of [-1, 1]) L.push(feuille((u, v) => [...paroi(ang(u), -.28 + v * .3), .3 + s * .35], 14, 1, s, CU)); // le jonc qui défile
  const [x, y] = paroi(BORD); L.push(bx(0, y + .1, 6, 2 * x + 1, .3, .3, DE)); for (const [q, l] of [[-3.4, 1.5], [-2.7, 2.1], [4.6, 1.2]]) L.push(bx(q, y - l / 2, 6, .55, l, .06, BO, .1, 0, q * .02)); // tirant, et ce qui reste des feutres
  return merge(L);
}
const dent = u => 3.6 + 2.6 * Math.sin(u * 9.4 + .6) + 1.5 * Math.sin(u * 23 + 2) + (Math.floor(u * 11) % 3) * .8;
function geoBout() {
  const L = []; for (const [e, s, c] of [[0, 1, CU], [.7, -1, DE]]) L.push(feuille((u, v) => { const k = v * dent(u) - .7 * (1 - v), w = 1 + Math.max(0, k - 3) * .018; const [x, y] = paroi(ang(u), e); return [x * w, y * w, k]; }, 26, 2, s, c));
  L.push(feuille((u, v) => { const k = dent(u), w = 1 + Math.max(0, k - 3) * .018, [x, y] = paroi(ang(u), v * .7); return [x * w, y * w, k]; }, 26, 1, 1, OS)); const r = seeded(41);
  for (let i = 0; i < 15; i++) { const u = .2 + .6 * (i + r() * .7) / 15, [x, y] = paroi(ang(u), .5), l = 1.6 + r() * 5.5 * Math.sin(Math.PI * (u - .1) / .8), g = new THREE.ConeGeometry(.22 + l * .075, l, 4, 1); L.push({ g, m: M4(x, y - l / 2 + .2, dent(u) * (.55 + .4 * r()), Math.PI, r() * 3, 0), c: PI, flat: 1 }); }
  return merge(L);
}
const ETAGE = 14;
function geoPile(loin) { // un étage de brique : deux jambes, un arc entre elles
  const L = []; for (const s of [-1, 1]) L.push(bx(s * 5.4, -ETAGE / 2, 0, 3.4, ETAGE, 4.6, BR), bx(s * 5.4, -.5, 0, 4.1, 1, 5.3, BR), ...(loin ? [] : [bx(s * 5.4, -8.2, 2.5, 1.5, 9, .5, BR)]));
  const nv = loin ? 5 : 7; for (let i = 0; i < nv; i++) { const t = (i + .5) / nv * Math.PI; L.push(bx(Math.cos(t) * 4.2, -5.6 + Math.sin(t) * 4.2, 0, 1.5, 14.35 / nv, 3.8, BR, 0, 0, t)); } L.push(bx(0, -.55, 0, 7.6, 1.1, 3.8, BR));
  return merge(L);
}
function geoSelle() { const L = []; for (let i = 0; i < 9; i++) { const t = lerp(-1.15, 1.15, i / 8), [x, y] = paroi(t, 1.15 + .85); L.push(bx(x, y, 0, 3.2, 1.3, 4.8, BR, 0, 0, t)); } for (const s of [-1, 1]) L.push(bx(s * 6.6, -9.5, 0, 3.6, 3.4, 4.6, BR), bx(s * 8.7, -8.3, 0, 2.2, 3, 4.6, BR)); L.push(bx(0, -10.7, 0, 9, .9, 4.6, BR)); return merge(L); }
function geoChaise() { const L = [bx(0, .46, 0, .46, .05, .44, BO), bx(0, .92, -.2, .44, .16, .04, BO), bx(0, .7, -.2, .44, .08, .04, BO)]; for (const x of [-.2, .2]) L.push(bx(x, .23, .19, .05, .46, .05, BO), bx(x, .5, -.2, .05, 1, .05, BO)); L.push({ g: new THREE.CylinderGeometry(.19, .14, .34, 9), m: M4(.62, .17, .2), c: DE }, { g: new THREE.CylinderGeometry(.15, .15, .02, 9), m: M4(.62, .3, .2), c: PI }, bx(0, .5, .02, .1, .03, .3, OS)); for (const s of [-1, 1]) L.push(bx(-.5 + s * .08, .06, .3, .1, .1, .27, BO)); return merge(L); }
const matiere = uni => peint(new THREE.MeshLambertMaterial({ vertexColors: true }), {
  uni, brut: 1, vHead: 'attribute vec4 aS; varying vec4 vSg; varying vec3 vLo; varying vec3 vLn; varying vec3 vBr;', vBegin: 'vLo=position; vBr=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); vLo.y+=aS.z; vLn=normal; vSg=vec4(aS.x,aS.y+position.z*aS.w,aS.z,aS.w);',
  fHead: 'varying vec4 vSg; varying vec3 vLo; varying vec3 vLn; varying vec3 vBr; uniform vec3 uPa[4];\n// briques de 1,3 m sur 45 cm : joint, ton, manque\nvec4 brique(vec2 p, float k){ vec2 q=p/vec2(1.3,.45), w=fwidth(q); float r=floor(q.y); q.x+=.5*mod(r,2.); vec2 i=floor(q), f=abs(fract(q)-.5); float a=k*(1.-smoothstep(.22,.55,max(w.x,w.y))), t=h21(i+3.); float j=max(smoothstep(.455-w.x*.5,.475+w.x*.5,f.x),smoothstep(.41-w.y*.5,.46+w.y*.5,f.y))*a; return vec4(j,mix(.5,t,a),step(.955,h21(i+71.))*a*(1.-j),a); }',
  frag: `
    float ty=diffuseColor.r*10.; vec3 Pa=uPa[int(vSg.x+.5)]; float s=vSg.y, ly=vLo.y, pre=1.-smoothstep(26.,80.,cd), loin=1.-pre;
    float ha=clamp((Pa.z+16.-s)/max(24.,Pa.z+16.-Pa.y),0.,1.)*smoothstep(Pa.x-7.,Pa.x,s), vei=fb(vec2(s*.5,ly*.16+3.)), tac=fb(vec2(s*.21+9.,ly*.33));
    float det, met=0.; vec3 cc;
    if(ty<2.5){ float ax=atan(vLo.x,-vLo.y*1.375)*9.5; vec2 tq=vec2(s/6.,ax/6.8+.5); vec2 tf=abs(fract(tq)-.5); float jo=max(smoothstep(.488,.497,tf.x),smoothstep(.490,.499,tf.y)*.55)*pre, to=h21(floor(tq)+7.);
      vec2 rv=vec2((.5-tf.x)*6.-.22,fract(ax*1.6)-.5); float ri=smoothstep(.10,.05,length(rv*vec2(1.,.62)))*pre*.6;
      vec3 om=vec3(.050,.010,.009), mi=vec3(.25,.030,.020), lu=vec3(.40,.068,.040), vr=mix(vec3(.050,.150,.120),vec3(.16,.36,.28),smoothstep(.35,.7,fb(vec2(s*1.7,ly*1.7))));
      float ded=1.-smoothstep(1.2,1.6,ty), bas=smoothstep(3.,-7.,ly+(tac-.5)*5.);
      cc=mix(mi,lu,smoothstep(.35,.75,tac*.6+to*.5)); cc=mix(cc,om,ded*bas*.85); float co=smoothstep(.55,.75,vei)*smoothstep(-8.5,1.,ly); cc=mix(cc,ded>.5?om*1.5:vr,co*(ded>.5?.7:.75)); if(ded>.5) cc=mix(cc,vr,smoothstep(.50,.66,fb(vec2(s*.30,ly*.42))+.10*smoothstep(-1.,2.,ly)+(fb(vec2(s*1.9,ly*.5))-.5)*.22)*smoothstep(-6.5,-2.5,ly)*.82);
      float dc=0.; if(ded>.5){ // la tôle partie laisse voir la brique du radier
        float de=fb(vec2(s*.17+4.,ax*.21))+(fb(vec2(s*1.3,ax*1.3))-.5)*.12; dc=smoothstep(.565,.575,de); float lev=smoothstep(.535,.565,de)*(1.-dc); vec4 bk=brique(vec2(s,ax),pre); vec3 bc=mix(vec3(.085,.016,.012),vec3(.30,.075,.045),bk.y)*(1.-.75*bk.x); cc=mix(cc,bc,dc); cc*=1.-.55*lev; to=mix(to,bk.y,dc); jo=mix(jo,bk.x*1.1,dc); ri*=1.-dc; }
      float gl=fract(ly), pt=smoothstep(4.5,6.5,vLo.z)*smoothstep(12.2,11.,vLo.z)*ded*step(vLo.x,99.)*step(-7.3,ly)*step(ly,2.6), gv=smoothstep(.955,.985,max(gl,1.-gl))*pt*smoothstep(.34,.46,fb(vec2(s*1.1,floor(ly+.5)*7.)))*(1.-smoothstep(20.,60.,cd));
      float lg=vn(vec2(s*2.6,floor(ly)*3.7)), cl=smoothstep(.45,.75,lg)*smoothstep(1.-lg*1.05,1.,gl)*pt*(1.-smoothstep(40.,90.,cd)); cc=mix(cc,vec3(.020,.005,.006),cl*.85); cc=mix(cc,vec3(.62,.50,.33),gv*.6); cc*=1.-.65*jo; cc+=ri*.07; det=.35+.35*to+.3*tac-.5*jo+ri*.2-gv*.3-.25*co-.45*cl; met=ty<2.5?1.:0.; }
    else if(ty<3.5){ vec2 q=abs(vLn.y)>.65?vBr.xz:abs(vLn.x)>.6?vBr.zy:vBr.xy; vec4 bk=brique(q+vec2(vSg.y*3.1,0.),1.); float u=q.x, jo=bk.x, to=bk.y, sel=smoothstep(.50,.66,fb(vec2(u*.31+s,vWp.y*.24))+(bk.y-.5)*.22);
      cc=mix(vec3(.075,.013,.011),vec3(.30,.070,.042),to*.9+.25*(tac-.3)); float su=smoothstep(.48,.74,fb(vec2(u*.34+s*2.,vWp.y*.19))); cc=mix(cc,vec3(.022,.008,.009),su*.5); cc=mix(cc,vec3(.40,.31,.26),sel*.26); cc=mix(cc,vec3(.16,.12,.10),jo*.75); cc*=1.-.85*bk.z; det=.34+.38*(to-.3)+.35*tac-.35*jo-.6*bk.z+.2*sel-.35*su; ha*=1.-smoothstep(0.,1.,-ly/95.-ha*1.3+.35); M=max(M*smoothstep(-20.,-50.,ly),0.); }
    else if(ty<4.5){ cc=vec3(.60,.48,.31); det=.9; } else if(ty<5.5){ cc=mix(vec3(.05,.006,.006),vec3(.20,.022,.016),vei); det=.25+.3*vei; } else { cc=mix(vec3(.05,.028,.02),vec3(.17,.10,.065),vei); det=.35+.4*vei; }
    float niv=ty>2.5&&ty<3.5?(ha>.02?1.:0.)*smoothstep(0.,.5,ha):smoothstep(-.7,.7,mix(-13.,9.,ha)-ly+(vei-.5)*7.+(br(vec2(s,ly)*.7).g-.5)*2.);
    if(ty>4.5) niv=smoothstep(.1,.5,ha); M=max(ty>2.5&&ty<3.5?M:0.,niv);
    vec3 bl=mix(vec3(.24,.23,.29),vec3(.90,.86,.79),clamp(det+.12,0.,1.)); diffuseColor.rgb=mix(bl,cc,M);
    float fro=niv*(1.-niv)*4.*step(ty,2.5); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.020,.016),fro*.6);`,
  fin: 'if(met>.5){ vec3 vv=normalize(uCam-vWp), hh=normalize(vv+uSun); outgoingLight+=vec3(1.,.55,.36)*pow(max(dot(wN,hh),0.),26.)*M*.35; }'
});
const ANS = [['160', 2], ['204', 1], ['247', 0], ['291', -1], ['334', -2], ['378', -3], ['402', -4], ['431', -5], ['452', -6], ['460', -7]];
function geoAns() {
  const P = [], T = [], I = [], n = ANS.length + 1; ANS.concat([['', -7.72]]).forEach(([, y], i) => { const c = clamp(-y / RY, -1, 1), t = Math.acos(c) * 1, x = RX * Math.sin(t), l = i === n - 1 ? .5 : 1.3, h = l / 2, nx = RX * Math.cos(t), ny = RY * Math.sin(t), q = Math.hypot(nx, ny), z = 8.6, k = P.length / 3, ux = nx / q, uy = ny / q; for (const [p, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { P.push(x - .1 + ux * h * v - uy * .06, y + .08 + uy * h * v + ux * .06, z + p * l); T.push(p, 1 - (i + 1 - v) / n); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function matAns() { const n = ANS.length + 1, c = document.createElement('canvas'); c.width = 128; c.height = 64 * n; const g = c.getContext('2d'); g.fillStyle = '#d9c9a8'; g.font = '600 50px Georgia, serif'; g.textBaseline = 'alphabetic'; ANS.forEach(([t], i) => { g.fillText(t, 8, i * 64 + 50); g.fillRect(4, i * 64 + 58, 120, 4); }); for (let i = 0; i < 20; i++) g.fillRect(8, (n - 1) * 64 + 4 + i * 2.9, i % 5 ? 60 : 108, 1.4); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return peint(new THREE.MeshLambertMaterial({ map: t, alphaTest: .35, side: THREE.DoubleSide }), { fixe: 1, voir: 0 }); }

export class Saignee {
  constructor(j) {
    this.j = j; if (REG !== 1) return; this.uPa = { value: [0, 1, 2, 3].map(() => V3(1e6, -1e6, -1e6)) }; this.seg = []; this.k = -1; this.der = -1; this.tG = 9; this.run = null; this.nL = 0; this.trace(); this.dresse(); this.on = true;
    for (let i = 0; i < 4; i++) if (j.val['l.sg' + i]) this.plein(i, true);
  }
  trace() {
    const pl = new THREE.CatmullRomCurve3(LIGNE.map(p => V3(p[0], 0, p[1]))), L = pl.getLength(), N = 200, F = pl.getSpacedPoints(N), y1 = Math.max(2, sol(F[N].x, F[N].z)) + 40; let y0 = y1 + 34; for (let i = 0; i <= N; i++) { const u = i / N, y = Math.max(2, sol(F[i].x, F[i].z)) + 24; if (u < .9) y0 = Math.max(y0, (y - y1 * u) / (1 - u)); } this.y0 = Math.min(y0, y1 + 80); this.y1 = y1; this.L = L;
    const ici = (s, o) => { const u = clamp(s / L, 0, 1), q = u * N, i = Math.min(N - 1, q | 0); return o.copy(F[i]).lerp(F[i + 1], q - i).setY(lerp(this.y0, y1, u)); }, lib = (L - NB.reduce((p, q) => p + q) * PAS) / 3; let s = 0;
    NB.forEach((n, i) => { const [ex, ey, ro] = ECART[i], S = { i, s0: s, s1: s + n * PAS, P: [], T: [], X: [], Y: [], M: [] }; for (let q = 0; q <= n * 4; q++) { const t = s + q * 3, p = ici(t, V3()), T = ici(t + 1.5, V3()).sub(ici(t - 1.5, b)).normalize(), X = V3().crossVectors(HAUT, T).normalize(), Y = V3().crossVectors(T, X); p.addScaledVector(X, ex).addScaledVector(Y, ey); S.P.push(p); S.T.push(T); S.X.push(X); S.Y.push(Y); }
      S.base = (t, o) => { const q = clamp((t - S.s0) / 3, 0, n * 4), k = Math.min(n * 4 - 1, q | 0), P = V3().copy(S.P[k]).lerp(S.P[k + 1], q - k), T = V3().copy(S.T[k]).lerp(S.T[k + 1], q - k).normalize(), X = V3().crossVectors(HAUT, T).normalize(), Y = V3().crossVectors(T, X); return o.makeBasis(X, Y, T).setPosition(P).multiply(M4(0, 0, 0, 0, 0, ro)); }; this.seg.push(S); s += n * PAS + (TROU[i] || 0) * lib; });
  }
  parMorceau(geo, loin, l, ombre) { const k = q => q[1] * 2 + (q[2] > (this.seg[q[1]].s0 + this.seg[q[1]].s1) / 2 ? 1 : 0); return [0, 1, 2, 3, 4, 5, 6, 7].map(i => l.filter(q => k(q) === i)).filter(q => q.length).map(q => { const m = this.pose(geo.clone(), q, ombre); m.seg = q[0][1]; m.pres = m.geometry; (m.loin = this.pose(loin.clone(), q).geometry); this.j.scene.children.at(-1).removeFromParent(); return m; }); } // un morceau derrière soi n'est pas dessiné
  pose(geo, liste, ombre) { // liste : [matrice, morceau, s, décalage de hauteur, sens]
    const im = new THREE.InstancedMesh(geo, this.mat, liste.length), A = new Float32Array(liste.length * 4); liste.forEach(([m, i, s, y, w], q) => { im.setMatrixAt(q, m); A.set([i, s, y || 0, w || 1], q * 4); }); if (!geo.attributes.color) { const c = liste === this.lE ? BO : BR, n = geo.attributes.position.count, C = new Float32Array(n * 3); for (let k = 0; k < n; k++) C[k * 3] = c.r; geo.setAttribute('color', new THREE.BufferAttribute(C, 3)); } geo.setAttribute('aS', new THREE.InstancedBufferAttribute(A, 4)); im.castShadow = !!ombre; im.receiveShadow = true; im.computeBoundingSphere(); this.j.scene.add(im); return im;
  }
  etai(E, p, q, w, i, s) { const d = q.clone().sub(p), l = d.length(); E.push([new THREE.Matrix4().compose(p.clone().lerp(q, .5), new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), d.normalize()), V3(w, w, l)), i, s]); }
  boite(M, hx, hy, hz, x, y, rz = 0) { const o = new THREE.Object3D(); m4.copy(M).multiply(M4(x, y, 0, 0, 0, rz)); m4.decompose(o.position, o.quaternion, o.scale); this.j.scene.add(o); this.j.monde.boite(o, hx, hy, hz).ile = true; }
  dresse() {
    this.mat = matiere({ uPa: this.uPa }); const E = [], G = [], hz = seeded(17), T = [], B = [], P = [], Q = [], A = [], C = []; const pile = (S, s, haut, seul) => { const M = S.base(s, new THREE.Matrix4()), p = V3().setFromMatrixPosition(M); if (LISTE.some(d => Math.hypot(d.x - p.x, d.z - p.z) < 15)) return; const e = M.elements, yaw = Math.atan2(e[8], e[10]), g = Math.min(...[[-6, -2], [6, -2], [-6, 2], [6, 2], [0, 0]].map(([x, z]) => sol(p.x + x * Math.cos(yaw) + z * Math.sin(yaw), p.z - x * Math.sin(yaw) + z * Math.cos(yaw)))) - 2; if (!seul) Q.push([M, S.i, s]); const top = p.y - 10.4 - haut, n = Math.ceil((top - g) / ETAGE); for (let k = 0; k < n; k++) { const w = 1 + .055 * k; P.push([M4(p.x + (k ? hz() - .5 : 0) * .7, top - k * ETAGE, p.z + (k ? hz() - .5 : 0) * .7, 0, yaw + (k ? hz() - .5 : 0) * .06, 0, w, 1, w), S.i, s, -k * ETAGE - haut]); }
      { const lp = (x, z) => V3(p.x + x * Math.cos(yaw) + z * Math.sin(yaw), 0, p.z - x * Math.sin(yaw) + z * Math.cos(yaw)), H = top - g; for (let k = 0; k < (H > 16 ? 5 : 0); k++) { const c = k & 1 ? 1 : -1, x = c * (5 + hz() * 1.5), pied = lp(x + c * (4 + hz() * 7), (hz() - .5) * 26 + (hz() < .5 ? -5 : 5)); pied.y = sol(pied.x, pied.z) - .8; const h = lp(x, 0); h.y = g + H * (.28 + hz() * .5); this.etai(E, pied, h, .55 + hz() * .35, S.i, s); if (k > 2) { const m = pied.clone().lerp(h, .35), n = lp(x, 0); n.y = m.y - 1; this.etai(E, m, n, .35, S.i, s); } }
        if (seul && S.i === 1 || !seul && S.i === 2 && !this.pan) { if (!seul) this.pan = 1; const c = lp(-19, 9), y = sol(c.x, c.z); P.push([M4(c.x, y + 3.2, c.z, 1.32, yaw + .7, .16), S.i, s, -ETAGE]); const c2 = lp(-30, 17); P.push([M4(c2.x, sol(c2.x, c2.z) + 4.4, c2.z, .5, yaw - .5, 1.1), S.i, s, -ETAGE]); for (let k = 0; k < 26; k++) { const q = lp(-6 - hz() * 32, hz() * 30 - 6), z = .8 + hz() * hz() * 3.4; G.push([M4(q.x, sol(q.x, q.z) + z * .2, q.z, hz() * 3, hz() * 3, hz() * 3, z * 1.5, z * .8, z), S.i, s]); } } } if (n < 1) return; const h = (top - g) / 2, R = M4(p.x, top - h, p.z, 0, yaw, 0); for (const q of [-1, 1]) this.boite(R, 1.9, h, 2.5, q * 5.6, 0); };
    for (const S of this.seg) {
      const n = NB[S.i]; for (let k = 0; k < n; k++) { const s = S.s0 + k * PAS, M = S.base(s, new THREE.Matrix4()), F = V3().setFromMatrixPosition(S.base(s + PAS, new THREE.Matrix4())), p = V3().setFromMatrixPosition(M), D = F.clone().sub(p).normalize(), X = V3().crossVectors(HAUT, D).normalize(); M.makeBasis(X, V3().crossVectors(D, X), D).setPosition(p).multiply(M4(0, 0, 0, 0, 0, ECART[S.i][2])); T.push([M, S.i, s]); if (k % 2) A.push([M, S.i, s]); if (k % 2 === (S.i ? 0 : 1)) pile(S, s + 6, 0); }
      B.push([S.base(S.s1, new THREE.Matrix4()), S.i, S.s1, 0, 1], [S.base(S.s0, new THREE.Matrix4()).multiply(M4(0, 0, 0, 0, Math.PI, 0)), S.i, S.s0, 0, -1]);
      for (let k = 0; k < n; k += 2) { const l = Math.min(2, n - k) * PAS / 2, M = S.base(S.s0 + k * PAS + l, new THREE.Matrix4()); this.boite(M, 6.2, .5, l + .4, 0, -8.05); for (const q of [-1, 1]) this.boite(M, .45, 5.6, l + .4, q * 9.75, -2.3, -q * .42); }
      if (S.i) pile(S, S.s0, 9 + S.i * 6, true);
    }
    { // la dernière rupture : une porte de brique à traverser en plein vide, et le morceau tombé dans la plaine
      const A = this.seg[2].P.at(-1), F = this.seg[3].P[0], p = A.clone().lerp(F, .5), yaw = Math.atan2(F.x - A.x, F.z - A.z), g = sol(p.x, p.z) - 5, W = 2.9, H = 30, top = p.y + 19, h = (top - g) / 2; for (let k = 0; top - k * H > g; k++) P.push([M4(p.x, top - k * H, p.z, 0, yaw, 0, W, H / ETAGE, 1.7), 2, this.seg[2].s1, -k * H]); for (const q of [-1, 1]) this.boite(M4(p.x, top - h, p.z, 0, yaw, 0), 1.9 * W, h, 4, q * 5.5 * W, 0);
      const x = p.x - Math.cos(yaw) * 34, z = p.z + Math.sin(yaw) * 34; T.push([M4(x, sol(x, z) + 3, z, .22, yaw + .9, .5), 2, this.seg[2].s1]); }
    { const S = this.seg[2], s = S.s0 + 27; C.push([S.base(s, new THREE.Matrix4()).multiply(M4(2.2, -7.5, 0, 0, 2.3, .2)), 2, s]); }
    this.lE = E; this.t = this.parMorceau(geoTroncon(), geoTroncon(1), T, true); this.pose(geoBout(), B); this.pi = this.parMorceau(geoPile(), geoPile(1), P, true); this.pied = [E, G].map(l => this.pose(new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), l)); this.pose(geoSelle(), Q); this.ch = this.pose(geoChaise(), C);
    const an = this.an = new THREE.InstancedMesh(geoAns(), matAns(), A.length); A.forEach(([m], i) => an.setMatrixAt(i, m)); an.computeBoundingSphere(); this.j.scene.add(an);
  }
  souffle() {
    const M = this.j.monde; for (let i = M.courants.length - 1; i >= 0; i--) { const c = M.courants[i]; if (!c.sg && c.ech[0].distanceTo(a.set(338, c.ech[0].y, 70)) < 6) { M.courants.splice(i, 1); const o = this.j.scene.children.find(q => q.material === c.m); if (o) { this.j.scene.remove(o); o.geometry.dispose(); c.m.dispose(); } } }
    if (this.ven || !(this.j.val['l.vanne1'] >= 3)) return; this.ven = true;
    for (const S of this.seg) { const n = S.P.length, L = []; if (!S.i) { const y = Math.max(2, sol(338, 70)) + 9; L.push([338, y, 70], [334, lerp(y, S.P[0].y, .7), 78]); } for (let q = S.i ? 1 : 0; q < n + 3; q += 4) { const k = Math.min(q, n - 1); L.push(b.copy(S.P[k]).addScaledVector(S.Y[k], -2.6).toArray()); } M.courant(L, S.i ? 5.5 : 7); M.courants[M.courants.length - 1].sg = 1; }
  }
  bout() { if (this.boutO) return; this.boutO = true; const p = this.seg[3].P.at(-1), T = this.seg[3].T.at(-1), y = sol(-43, 260) + 9; this.j.monde.courant([[p.x - T.x * 3, p.y - 2.6, p.z - T.z * 3], [p.x + T.x * 9, p.y - 3, p.z + T.z * 9], [-32, lerp(p.y, y, .7), 250], [-43, y, 260], [-50, y + 1, 267]]); const M = this.j.monde.courants; M[M.length - 1].sg = 1; M[M.length - 1].r = 7; }
  ascend() { if (this.asc) return; this.asc = true; for (const S of this.seg) if (S.i) { b.copy(S.P[0]).addScaledVector(S.T[0], -15); const y = Math.max(1, sol(b.x, b.z)); this.j.monde.vent(b.x, b.z, y, S.P[0].y + 1.5, 7); } }
  plein(i, vite) { const S = this.seg[i], P = this.uPa.value[i]; S.fait = true; if (vite) P.set(S.s0 - 60, S.s1 + 90, S.s1 + 90); else if (P.x > 1e5) P.set(S.s0, S.s0, S.s0); }
  evt(n, x) { if (!this.on || n !== 'valeur') return; const j = this.j, c = x.cle; if (/^l\.sg[0-3]$/.test(c)) this.plein(+c[4], x.vite); else if (c === 'l.sg' && !x.vite) { j.prog.butin(2, j.h.pos, 'La Saignée'); this.bout(); for (let k = 0; k < 4; k++) j.monde.fleurit(lerp(-16, -45, k / 3), lerp(238, 262, k / 3), 15 + k * 3, 1.6 + k * .5); } }
  situe(p) { let d = 1e9, S = null, k = 0; for (const q of this.seg) { if (q.P[0].distanceToSquared(p) > 14400) continue; for (let i = 0; i < q.P.length; i++) { const e = q.P[i].distanceToSquared(p); if (e < d) { d = e; S = q; k = i; } } } this.S = S; if (!S || d > 260) return this.dedans = false; a.copy(p).sub(S.P[k]); const l = a.dot(S.T[k]); this.q = k; this.lat = a.dot(S.X[k]); this.ver = a.dot(S.Y[k]); this.s = S.s0 + k * 3 + l; return this.dedans = Math.abs(this.lat) < RX && this.ver > -RY - .6 && this.ver < 11 && (k > 0 || l > -5) && (k < S.P.length - 1 || l < 6); }
  maj(dt) {
    if (!this.on) return; const j = this.j, h = j.h, M = j.monde, v = h.vel; if ((this.tV = (this.tV || 0) - dt) <= 0) { this.tV = .5; if (j.val['l.vanne1'] >= 3) this.souffle(); if (j.val['l.sgv']) this.ascend(); if (j.val['l.sg']) this.bout(); const d = this.seg.some(S => S.P[S.P.length >> 1].distanceTo(h.pos) < 130); this.an.visible = this.ch.visible = d; const sg = this.dedans; let pr = 75; for (const S of this.seg) pr = Math.min(pr, S.P[S.P.length >> 1].distanceTo(h.pos)); this.seg.forEach((S, i) => { const e = d && S.P[S.P.length >> 1].distanceTo(h.pos); for (const o of this.t) if (o.seg === i) o.castShadow = d && e <= pr; for (const o of this.pi) if (o.seg === i) o.castShadow = d && !sg && e < 95 && h.pos.y < S.P[0].y - 18; }); for (const l of [this.t, this.pi]) for (const o of l) { const b = o.boundingSphere, g = b.center.distanceTo(h.pos) > b.radius + 45 ? o.loin : o.pres; if (o.geometry !== g) o.geometry = g; } for (const o of this.pied) if (o.visible === sg) o.visible = !sg; }
    const vole = h.et === 'plane' || h.et === 'pique' || h.dansC; this.tG += dt; this.tS = h.surSol ? (this.tS || 0) + dt : 0; if (this.tS > .25 || h.et === 'mort') this.run = null;
    if (this.situe(h.pos)) {
      const S = this.S, i = S.i, P = this.uPa.value[i], T = S.T[this.q]; if (this.k !== i) this.entre(S); this.k = this.der = i; this.tG = 0;
      if (!S.fait) { if (P.x > 1e5) P.set(this.s, this.s, this.s); P.x = Math.min(P.x, this.s); P.z = Math.max(P.z, this.s); if (P.z - P.x > (S.s1 - S.s0) * .7) j.monte('l.sg' + i); }
      if (Math.abs(this.s - (this.sF === undefined ? -99 : this.sF)) > 15) { this.sF = this.s; M.fleurit(h.pos.x, h.pos.z, 9, 1.8, false); }
      if (vole && h.et !== 'pique' && !h.gr) { h.skim = Math.max(h.skim, Math.min(.85, h.skim + dt * 6)); const av = v.x * T.x + v.z * T.z; if (h.dansC && h.dansC.sg) { h.cy = Math.max(h.cy, -3.4); h.elan = Math.max(h.elan || 0, 1 + (this.run ? this.run.n * .65 : 0)); }
        if (!h.dansC && h.et === 'plane' && av > 6 && !(h.att > 0)) { // sans vent : la pente porte, le creux retient, les parois ramènent
          h.gar = Math.max(h.gar || 0, .2); const y = T.y * Math.hypot(v.x, v.z); if (this.ver < -4.5 && v.y < y + 3) v.y = damp(v.y, y + 3 + (-4.5 - this.ver) * 2, 9, dt); else if (this.ver < 2 && v.y < y && !(h.bat > 0)) v.y = damp(v.y, y, 5, dt); const w = Math.atan2(T.x, T.z), e = Math.max(0, Math.abs(this.lat) - 5) * Math.sign(this.lat); h.yaw = dampA(h.yaw, w - e * .09, 2.6 + Math.abs(e) * .8, dt); if (e) h.pos.addScaledVector(S.X[this.q], -e * 1.8 * dt); }
        if (!i && this.s > S.s1 - 34 && !j.val['l.sgv2']) { j.monte('l.sgv2'); j.dit('C’est rompu. Vise l’autre moitié.', 2.6); } }
    } else {
      if (this.k >= 0) { const S = this.seg[this.k]; this.k = -1; if (vole && this.s > S.s1 - 9) this.sort(S); }
      const N = this.seg[this.der + 1]; if (N && this.tG < 3.4 && h.et === 'plane' && !h.dansC && j.I.mag > .2) { h.gar = Math.max(h.gar || 0, .2); a.copy(N.P[1]).sub(h.pos); const D = Math.hypot(a.x, a.z), w = Math.atan2(a.x, a.z), e = wrap(w - h.yaw); if (D > 4 && Math.abs(e) < 1.1) { h.yaw += clamp(e, -1.7 * dt, 1.7 * dt); const vy = clamp((a.y - 1) / D * 40, -19, 9); if (Math.abs(a.y) < 21) v.y = damp(v.y, vy, v.y > vy ? 1.6 : 2.6, dt); } }
    }
    for (const S of this.seg) { const P = this.uPa.value[S.i]; if (P.x > 1e5) continue; if (S.fait) { if (P.y > S.s1 + 80) continue; P.x = damp(P.x, S.s0 - 60, .8, dt); P.z = Math.max(P.z, damp(P.z, S.s1 + 92, .8, dt)); } P.y = damp(P.y, P.z, 3.2, dt); }
  }
  entre(S) { const j = this.j, h = j.h, i = S.i; if (j.monte('l.sgv')) j.texte('La Saignée', 2.6); if (!i && this.s < (S.s0 + S.s1) / 2) { if (!this.run) this.run = { n: 0 }; }
    else if (this.run && i === this.run.n + 1 && i === this.der + 1 && this.tG < 4) { this.run.n = i; h.elan = Math.min(3, (h.elan || 0) + 1); h.vol = h.volMax; j.snd.anneau(2 + i * 3); j.kick(6 + i * 2); j.vib(24 + i * 8, .7); j.fx.onde(h.pos.x, h.pos.y, h.pos.z, 6, 0xb5483a, .45); j.texte(i + ' sur 3', 1); } else if (this.run && i > this.run.n) this.run = null; }
  sort(S) { const j = this.j, h = j.h; if (S.i < 3) { h.gar = Math.max(h.gar || 0, .5); h.vit = Math.max(h.vit, 40); j.snd.aile(); j.kick(4); return; }
    if (!this.run || this.run.n < 3) return; this.run = null; h.gar = 4; h.vit = 52; h.elan = 3; h.eclat = Math.max(h.eclat || 0, 3); h.jauge = Math.min(100, h.jauge + 40); j.snd.source(); j.kick(12); j.vib(90, .9); j.secoue(.3); j.fx.onde(h.pos.x, h.pos.y, h.pos.z, 22, 0xb5483a, .9); M0(j, h); j.texte('D’une seule coulée', 2.6); if (!j.monte('l.sg')) j.gagne(8); }
}
const M0 = (j, h) => { for (let i = 0; i < 4; i++) { const x = h.pos.x + v0(h, 'x') * i * 14, z = h.pos.z + v0(h, 'z') * i * 14; j.monde.fleurit(x, z, 14 + i * 3, 1.4 + i * .3); } }, v0 = (h, k) => h.vel[k] / (Math.hypot(h.vel.x, h.vel.z) || 1);
