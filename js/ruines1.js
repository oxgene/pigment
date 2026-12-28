import { THREE, U, V3, M4, TAU, clamp, lerp, sst, noise, seeded, peint } from './core.js?v=e5fe7ca5';

const T = (n, u = .4, o = 1) => new THREE.Color().setRGB(n / 10, u, o, THREE.LinearSRGBColorSpace);
export const PIERRE = T(1), POLI = T(1, .9), DEBOUT = T(2), COUCHE = T(3), FER = T(4), BRONZE = T(5), LAITON = T(5, .9), PLOMB = T(6), CORDE = T(7), TERRE = T(8), FEU = T(9), NUIT = T(4, 0, .15), DOR = T(5, .75);
let MAT = null; export const matRuine = () => MAT || (MAT = peint(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), {
  brut: 1, bosse: 1, voir: .85, fHead: 'float gA; vec3 gF;',
  frag: `
    float ty=floor(diffuseColor.r*10.+.5), us=diffuseColor.g, oc=diffuseColor.b; vec3 an=abs(wN); vec2 q=an.y>.62?vWp.xz:an.x>an.z?vWp.zy:vWp.xy;
    float pre=1.-smoothstep(22.,80.,cd), g1=fb(q*.55+7.), g2=fb(q*2.3), cou=fb(vec2(q.x*3.1,q.y*.42+3.)), pol=smoothstep(.55,.9,us), haut=smoothstep(.50,.86,wN.y+(g1-.5)*.7); vec2 de=vec2(0.); gF=vec3(0.);
    vec3 c;
    if(ty<1.5){ c=mix(vec3(.105,.095,.100),vec3(.50,.475,.44),smoothstep(.26,.72,g1*.65+g2*.35)); c*=mix(1.,.45+.75*smoothstep(.32,.62,cou),(1.-an.y)*.8); vec4 f=br(q*1.25); c*=1.-.62*smoothstep(.16,.02,f.r)*pre*(1.-pol)*step(.40,g1); de=(br(q*3.).ba-.5)*.9*pre*(1.-pol*.7); c=mix(c,vec3(.44,.27,.13)*(.75+.5*g2),pol*.75); }
    else if(ty<3.5){ vec2 v=ty<2.5?vec2(q.x*7.5,q.y*.55):vec2(q.x*.55,q.y*7.5); if(an.y>.62&&ty>2.5) v=vec2(vWp.x+vWp.z,vWp.x-vWp.z)*vec2(.5,5.); float fi=fb(v), fi2=fb(v*2.3+5.); c=mix(vec3(.016,.012,.012),vec3(.125,.088,.064),smoothstep(.30,.70,fi*.7+g1*.35)); c=mix(c,vec3(.23,.20,.175),smoothstep(.56,.74,fi2)*.55*(1.-pol)); c*=1.-.7*smoothstep(.05,.0,abs(fi-.47))*pre; de=(br(v).ba-.5)*.8*pre; c=mix(c,vec3(.30,.17,.085),pol*.6); }
    else if(ty<4.5){ c=mix(vec3(.018,.016,.019),vec3(.085,.075,.075),g1); c=mix(c,vec3(.150,.052,.022)*(.6+.8*g2),smoothstep(.46,.66,cou)*.8*step(.01,us)); de=(br(q*4.).ba-.5)*.5*pre; }
    else if(ty<5.5){ c=mix(vec3(.040,.026,.018),vec3(.155,.088,.045),smoothstep(.25,.75,g1)); c=mix(c,vec3(.085,.165,.145)*(.7+.7*g2),smoothstep(.50,.70,cou*.7+g2*.3)*(1.-pol)*.85); c=mix(c,vec3(.56,.33,.105)*(.7+.6*g2),pol*(.55+.45*smoothstep(.3,.6,g2))); de=(br(q*2.2).ba-.5)*.35*pre; }
    else if(ty<6.5){ c=mix(vec3(.075,.082,.105),vec3(.27,.285,.33),smoothstep(.3,.7,g1*.6+g2*.4)); de=(br(q*2.).ba-.5)*.6*pre; }
    else if(ty<7.5){ float to=.5+.5*sin((q.x+q.y)*34.); c=mix(vec3(.085,.062,.042),vec3(.34,.275,.20),g2*.8+.2*to*pre); }
    else if(ty<8.5){ c=mix(vec3(.50,.49,.545),vec3(.80,.785,.78),smoothstep(.3,.7,g1)); c=mix(c,mix(uReb*.55,uReb*1.1+.03,g2),M*.9); de=(br(q*1.1).ba-.5)*.8; }
    else if(us>.97){ gF=vec3(1.,.98,.92)*1.3*(1.-uNuit*.8); c=vec3(.9); } else { gF=vec3(1.,.55,.20)*2.2*(.7+.3*sin(uT*3.1+vWp.x)*sin(uT*1.7+vWp.z)); c=vec3(1.,.60,.24); }
    float neige=haut*(1.-pol)*step(ty,7.5)*smoothstep(.3,.75,oc); c=mix(c,mix(vec3(.74,.73,.745),mix(uReb*.35,vec3(.10,.17,.055),.55)*(.6+.8*g2),M),neige*mix(.86,.62,M));
    float pied=smoothstep(-.15,1.5,vWp.y-hg(vWp.xz)+(g2-.5)*.9); c*=mix(.50,1.,pied); gA=oc; c*=mix(.30,1.,oc); if(ty<8.5) c=mix(vec3(dot(c,vec3(.3,.55,.15)))*vec3(1.03,1.,.97),c,.62+.38*M);
    nB=normalize(wN+vec3(de.x,(de.x+de.y)*.3,de.y)); diffuseColor.rgb=c;`,
  fin: `outgoingLight*=mix(.42,1.,gA); outgoingLight+=gF;`
}));

const bosse = (g, a, f = .7, s = 0) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x + (noise(y * f + s + 9, z * f + x * f * .6) - .5) * 2 * a, y + (noise(x * f + s + 31, z * f + y * f * .5) - .5) * 1.4 * a, z + (noise(x * f + s + 57, y * f + z * f * .6) - .5) * 2 * a); } g.computeVertexNormals(); return g; };
const bloc = (x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0, a = .09, s = 0) => { const n = v => clamp(Math.round(v / 2.1), 1, 4), g = new THREE.BoxGeometry(w, h, d, n(w), n(h), n(d)); return { g: a ? bosse(g, a, .8, x * 1.7 + y + z * 2.3 + s) : g, m: M4(x, y, z, rx, ry, rz), c, flat: 1 }; };
const barre = (p, q, w, e, c) => { const d = q.clone().sub(p), l = d.length(); return { g: new THREE.BoxGeometry(w, e, l), m: new THREE.Matrix4().compose(p.clone().lerp(q, .5), new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), d.normalize()), V3(1, 1, 1)), c }; };
function tube(p, r, nu = 7, nv = 8) {
  nu = nu > 6 ? Math.round(nu * .78) : nu; nv = nv > 5 ? Math.round(nv * .72) : nv; const cu = p.getPoint ? p : new THREE.CatmullRomCurve3(p), P = [], I = [], t = V3(), x = V3(1, 0, 0), y = V3(), q = V3(); cu.getTangent(0, t); x.addScaledVector(t, -x.dot(t)); if (x.lengthSq() < .01) x.set(0, 0, 1).addScaledVector(t, -t.z); x.normalize(); const R = typeof r === 'function' ? r : () => r;
  for (let k = 0; k <= nv; k++) { const v = k / nv; cu.getPoint(v, q); cu.getTangent(v, t); x.addScaledVector(t, -x.dot(t)).normalize(); y.crossVectors(t, x); for (let i = 0; i <= nu; i++) { const u = i / nu * TAU, w = R(v, u % TAU), C = Math.cos(u) * w, S = Math.sin(u) * w; P.push(q.x + x.x * C + y.x * S, q.y + x.y * C + y.y * S, q.z + x.z * C + y.z * S); if (k && i) { const o = k * (nu + 1) + i; I.push(o - nu - 2, o - nu - 1, o, o - nu - 2, o, o - 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const corde = (p, q, mou = .3, e = .045, c = CORDE, n = 5) => { const m = p.clone().lerp(q, .5); m.y -= mou; return { g: tube([p, m, q], e, 4, n), c }; };
const ovale = (a, b) => (v, u) => 1 / Math.hypot(Math.cos(u) / a, Math.sin(u) / b);
function tourne(pr, nu, troue, d = 0) {
  nu = nu > 24 ? 34 : Math.max(8, Math.round(nu * .75)); const P = [], I = [], n = pr.length - 1; for (let k = 0; k <= n; k++) for (let i = 0; i <= nu; i++) { const u = i / nu * TAU, [r, y] = pr[k], w = r + d * (noise(Math.cos(u) * 3 + 9, Math.sin(u) * 3 + y * .5) - .5); P.push(Math.sin(u) * w, y, Math.cos(u) * w); if (k && i && !(troue && troue((i - .5) / nu, k))) { const o = k * (nu + 1) + i; I.push(o - nu - 2, o - nu - 1, o, o - nu - 2, o, o - 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const mis = (l, m) => l.map(p => ({ ...p, m: p.m ? m.clone().multiply(p.m) : m }));
const cyl = (x, y, z, r0, r1, h, c, n = 9, rx = 0, rz = 0, ry = 0) => ({ g: new THREE.CylinderGeometry(r0, r1, h, n), m: M4(x, y, z, rx, ry, rz), c });
const anneau = (x, y, z, r, e, c, rx = 0, ry = 0, rz = 0, n = 14) => ({ g: new THREE.TorusGeometry(r, e, e < .13 ? 3 : 4, Math.max(6, Math.round(n * .8))), m: M4(x, y, z, rx, ry, rz), c });
const tasse = (k, x, y, z, rx = 0, rz = 0, large = 0) => mis([{ g: tourne([[.001, .02], [.5, 0], [.62, .35], [.72, 1], [.64, 1], [.55, .38], [.4, .1], [.001, .1]], 14), c: DOR }, { g: new THREE.TorusGeometry(.3, .07, 4, 9, Math.PI), m: M4(.66, .55, 0, 0, 0, -Math.PI / 2), c: DOR }, ...(large ? [{ g: tourne([[.71, .92], [1.0, 1.55], [.93, 1.55], [.66, .95]], 14), c: PLOMB }] : [])], M4(x, y, z, rx, .6, rz, k));

export const trie = L => { const g = [], f = []; let n = 0; for (const p of L) { p.g.computeBoundingSphere(); const R = p.g.boundingSphere.radius * (p.m ? p.m.getMaxScaleOnAxis() : 1); if (R < 1.45) { f.push(p); continue; } g.push(p); n += (p.g.index || p.g.attributes.position).count; } g.push(...f); g.gros = n; return g; };
const tL = V3(); export const loin = (o, n, D = 70) => { if (!n) return o; o.onBeforeRender = (a, b, cam) => { o.geometry.drawRange.count = tL.setFromMatrixPosition(o.matrixWorld).distanceTo(cam.position) > D ? n : Infinity; }; o.onBeforeShadow = () => { o.geometry.drawRange.count = n; }; return o; };

export const PIECES = {
  masque(d) {
    const poteau = (x, z, h, s, r) => { const g = new THREE.BoxGeometry(1.25, h, 1.25, 4, 2, 4), p = g.attributes.position, o = r() * 9; for (let i = 0; i < p.count; i++) if (p.getY(i) > h / 2 - .01) { const X = p.getX(i), Z = p.getZ(i), k = noise(X * 5 + o, Z * 1.6 + o); p.setXYZ(i, X * .94, h / 2 - .9 + 2.3 * k * k + (X + .6) * .9, Z * .94); } return { g: bosse(g, .05, .8, o), m: M4(x, h / 2 + .3, z, 0, s * 3, 0), c: DEBOUT, flat: 1 }; };
    const r = seeded(77), L = [], A = M4(0, 4.15, -3.25, -.5, .18, .22), R = new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, 0, 1.25), M = A.clone().multiply(R), H = 9.4;
    const ex = [[4.9, 0], [4.75, .35], [4.35, 1.0], [4.0, 1.7], [4.08, 1.85], [3.92, 2.0], [3.55, 3.1], [3.25, 4.4], [3.05, 5.7], [3.14, 5.85], [2.98, 6.0], [2.85, 7.0], [2.5, 7.7], [1.6, 8.2], [.01, 8.35]];
    const fend = (u, k) => { const i = Math.round(u * 34 + .5); return i === 5 && k < 9 || i === 6 && k < 4; }; // la fêlure, du bord à l'épaule
    const cou = p => p.map(([a, b]) => [a - .42 * Math.min(1, .5 + b / 4), b + .02]);
    L.push({ g: tourne(ex, 48, fend, .10), m: M, c: BRONZE }, { g: tourne(cou(ex).slice(0, 13), 48, fend, .06), m: M, c: T(5, .5, .62) }, { g: tourne([[4.9, 0], [4.69, .02]], 48, fend, .08), m: M, c: LAITON });
    for (const [u, y, s] of [[.62, .55, 1], [.60, .62, .8], [.64, .5, .7]]) { const a = u * TAU; L.push({ g: new THREE.SphereGeometry(.5 * s, 8, 5), m: M.clone().multiply(M4(Math.sin(a) * 4.42, y, Math.cos(a) * 4.42, 0, a, 0, 1.3, .8, .30)), c: LAITON }); } /* là où l'on frappait : le bronze est écrasé et brillant */
    for (const s of [-1, 1]) L.push({ g: new THREE.TorusGeometry(.75, .24, 5, 9, Math.PI), m: M.clone().multiply(M4(s * .55, 8.2, 0, 0, Math.PI / 2, 0)), c: BRONZE }); L.push({ g: bosse(new THREE.BoxGeometry(7.4, 1.1, 1.2, 5, 1, 1), .10), m: M.clone().multiply(M4(.5, 9.35, 0, 0, .1, .07)), c: COUCHE, flat: 1 }); for (const x of [-1.3, 1.6]) L.push({ g: new THREE.BoxGeometry(.4, 1.3, 1.4), m: M.clone().multiply(M4(x, 9.35, 0, 0, .1, .07)), c: FER });
    { const h = V3(0, H - 2, 0).applyMatrix4(M), b = V3(.7, .8, 0).applyMatrix4(M); b.y = 1.35; L.push({ g: tube([h, h.clone().lerp(b, .5).add(V3(0, .2, 0)), b], v => .17 + .2 * v, 7, 5), c: FER }, { g: bosse(new THREE.SphereGeometry(.92, 12, 8), .05), m: M4(b.x, b.y, b.z, 0, 0, .3, 1, 1.15, 1), c: T(4, .4) }, { g: tube([b.clone(), b.clone().add(V3(.15, -.6, .9)), b.clone().add(V3(.25, -.95, 1.5))], v => .34 - .1 * v, 7, 4), c: FER }); }
    { const g = new THREE.CircleGeometry(4.3, 22, 0, TAU).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, (noise(p.getX(i) * .7 + 5, p.getZ(i) * .7) - .5) * .5 - p.getZ(i) * .30); g.computeVertexNormals(); L.push({ g, m: M4(0, 1.15, -5.3), c: TERRE }); }
    for (const [x, z, a, b, h] of [[0, -11.2, 5.2, 3.6, 2.1], [-4.4, -7.4, 2.6, 3.8, 1.5], [4.9, -7.2, 2.4, 3.6, 1.25], [-4.9, -3.4, 1.7, 1.9, .7], [5.0, -3.2, 1.6, 1.8, .6]]) L.push({ g: bosse(new THREE.SphereGeometry(1, 13, 5, 0, TAU, 0, Math.PI / 2).scale(a, h, b), .22, .6), m: M4(x, -.15, z), c: TERRE });
    for (const [x, z, h, s] of [[9, 4, 3, .1], [-9.5, 3, 5, -.06], [-7, 9, 2, .05]]) { L.push(bloc(x, .35, z, 2.3, .9, 2.3, PIERRE, 0, s * 3, 0, .13), poteau(x, z, h, s, r)); L.push(cyl(x, h * .55 + .3, z, .86, .86, .3, FER, 4, 0, 0, s * 3 + .785)); }
    L.push(bloc(9.6, .55, -2.4, .95, .95, 9.5, COUCHE, .03, .32, .1, .08), bloc(-8.4, .5, 13, 8.2, .8, .85, COUCHE, 0, .5, .06, .08), corde(V3(-9.1, 4.2, 3.4), V3(-5.2, .12, 5.4), -.2, .075), { g: tube([V3(-5.2, .1, 5.4), V3(-4.2, .08, 6.6), V3(-2.9, .08, 6.2), V3(-3.3, .1, 5), V3(-4.5, .1, 5.3), V3(-4.4, .14, 6.3), V3(-3.4, .16, 6)], .075, 4, 22), c: CORDE });
    L.push(bloc(-9.5, 2.35, 3.75, 3.6, .5, .14, COUCHE, 0, -.18, .05, .03)); for (let i = 0; i < 9; i++) { const x = -11 + i * .37, z = 3.55 + i * .067; L.push({ g: new THREE.TorusGeometry(.075, .022, 4, 6, 4), m: M4(x, 2.22 + i * .018, z + .36, 0, 1.4, -1.2), c: i === 6 ? LAITON : FER }); if (i === 6) L.push(...tasse(.17, x, 1.98, z + .42, 0, -1.4)); }
    for (let i = 0; i < 7; i++) { const a = -.95 + i * .30, x = Math.sin(a) * 11 - 1, z = Math.cos(a) * 11; if (i === 5) continue; const g = new THREE.BoxGeometry(2.9, .55, 1.15, 6, 1, 3), p = g.attributes.position; for (let k = 0; k < p.count; k++) if (p.getY(k) > 0) p.setY(k, p.getY(k) - .20 * Math.max(0, 1 - (Math.abs(p.getX(k)) / 1.15) ** 2)); L.push({ g: bosse(g, .05, .9, i), m: M4(x, i === 2 ? .2 : .42, z, 0, a, i === 2 ? .12 : 0), c: PIERRE, cf: (c, X, Y, Z) => c.setRGB(.1, Y > .3 && Math.hypot(X - x, Z - z) < .95 ? .82 : .4, 1), flat: 1 }); }
    for (let i = 0; i < 12; i++) { const a = r() * TAU, k = 3.5 + r() * 7; if (Math.cos(a) * k < -3) continue; L.push(bloc(Math.sin(a) * k, -.02, Math.cos(a) * k, 1.5 + r() * 1.6, .28, 1.2 + r(), PIERRE, (r() - .5) * .08, r() * 3, (r() - .5) * .08, .10)); }
    L.push(bloc(2.9, .42, 3.4, 1.5, .95, 1.1, PIERRE, 0, .3, .04, .08), ...tasse(.34, 2.75, .90, 3.45, 0, 0, 1), corde(V3(3.05, 1.05, 3.5), V3(3.7, .1, 3.9), .1, .022, FER)); return { L, B: [[0, 1.3, -8.1, 2.8, 1.9, 2.9, .18]] };
  }
};

export function cadre() {
  const b = (x0, y0, x1, y1, w, c, z = 0) => barre(V3(x0, y0, z), V3(x1, y1, z), w, w, c), C = [[0, 2.5], [1.55, .75], [0, -2.5], [-1.55, .75]], L = [b(0, -2.55, 0, 2.6, .085, T(2, .7)), { g: tube([V3(-1.62, .72, .05), V3(0, .84, .22), V3(1.62, .72, .05)], .038, 5, 8), c: T(3, .7) }];
  C.forEach(([x, y], i) => { const [u, v] = C[(i + 1) % 4]; if (i === 2) { L.push(b(x, y, lerp(x, u, .55), lerp(y, v, .55) - .1, .022, CORDE), b(lerp(x, u, .55), lerp(y, v, .55) - .1, lerp(x, u, .7), lerp(y, v, .4), .018, CORDE)); return; } L.push(b(x, y, u, v, .022, CORDE)); }); for (const [x, y] of [...C, [0, .84]]) for (let i = 0; i < 3; i++) L.push(anneau(x, y + (i - 1) * .05, .02, .075, .022, CORDE, Math.PI / 2, 0, 0, 7));
  return mis(L, M4(0, 0, 0, 0, 0, 0, 1.35));
}

export function colonnes() {
  const r = seeded(64), L = [], X = 10.2;
  const fut = (s, h, casse, pen) => { const m = M4(s * X, 0, -1.5, .02 * s, 0, pen), G = []; G.push(bloc(0, .1, 0, 5.4, 1.5, 5.4, PIERRE, 0, .06 * s, 0, .16), bloc(0, 1.15, 0, 4.5, .8, 4.5, PIERRE, 0, -.04 * s, 0, .10), anneau(0, 1.9, 0, 1.75, .42, PIERRE, Math.PI / 2, 0, 0, 20), anneau(0, 2.5, 0, 1.62, .20, DOR, Math.PI / 2, 0, 0, 20));
    const nv = 12, g = tube([V3(0, 2.1, 0), V3(0, h * .5, 0), V3(0, h, 0)], (v, u) => lerp(1.62, 1.30, v) * (1 + .035 * Math.cos(u * 14)) * (1 + .03 * Math.sin(v * 3.14)), 28, nv), p = g.attributes.position; if (casse) for (let i = 0; i < p.count; i++) if (p.getY(i) > h - .1) p.setY(i, h - 1.7 + 3.1 * noise(p.getX(i) * 1.3 + 4, p.getZ(i) * 1.3 + 8)); G.push({ g: bosse(g, .06, 1.1, s), c: PIERRE });
    if (!casse) G.push(anneau(0, h - .3, 0, 1.36, .19, DOR, Math.PI / 2, 0, 0, 20), { g: tourne([[1.3, 0], [1.55, .5], [2.15, 1.05], [2.3, 1.3]], 18), m: M4(0, h - .1, 0), c: PIERRE }, bloc(0, h + 1.65, 0, 4.7, .85, 4.7, PIERRE, 0, .05, 0, .10), bloc(-s * 2.6, h + 3.1, 0, 9.6, 2.0, 3.6, PIERRE, 0, .03, -s * .03, .20), bloc(-s * 1.7, h + 4.4, .1, 7.2, .7, 4.4, DOR, 0, .03, -s * .03, .10)); else G.push({ g: bosse(new THREE.CircleGeometry(1.2, 14).rotateX(-Math.PI / 2), .25, 1.4), m: M4(0, h - .7, 0), c: T(1, .4, .7) });
    for (const [y, a, q] of [[h * .42, .5, 3.2], [h * .66, 2.3, 2.7]]) G.push(...mis([cyl(0, 0, 0, .27, .34, q * 2, DEBOUT, 7, Math.PI / 2), anneau(0, 0, 1.55, .42, .11, FER, 0, 0, 0, 9)], M4(0, y, 0, 0, a, 0))); for (let i = 0; i < 4; i++) G.push(anneau(0, h * .52 + i * .27, 0, 1.68, .15, CORDE, Math.PI / 2 + (r() - .5) * .10, (r() - .5) * .1, 0, 18)); G.push({ g: tube([V3(1.2, h * .53, 1.3), V3(1.55, h * .47, 1.9), V3(1.4, h * .36, 1.95), V3(1.6, h * .27, 1.8)], v => .16 - .07 * v, 5, 8), c: CORDE }, bloc(1.45, h * .40, 1.95, .55, .75, .4, PLOMB, 0, .4, .1, .05)); return mis(G, m); };
  L.push(...fut(1, 23, 0, .045), ...fut(-1, 15.5, 1, .06));
  L.push(...mis([{ g: bosse(tube([V3(0, 0, -2.3), V3(0, 0, 0), V3(0, 0, 2.3)], (v, u) => 1.38 * (1 + .035 * Math.cos(u * 14)), 28, 4), .07, 1.1), c: PIERRE }, { g: bosse(new THREE.CircleGeometry(1.36, 14), .12, 1.3), m: M4(0, 0, 2.3), c: PIERRE }], M4(-16.2, .95, 5.2, .05, .9, 0)), ...mis([{ g: tourne([[1.3, 0], [1.55, .5], [2.15, 1.05], [2.3, 1.3], [.01, 1.32]], 16), c: PIERRE }, bloc(0, 1.7, 0, 4.7, .85, 4.7, PIERRE, 0, 0, 0, .12)], M4(-14.6, 1.5, -7.6, 2.5, .4, .3)));
  for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, w = 7.3; if (i === 13) continue; L.push(bloc(Math.sin(a) * w, .02 - (i % 3) * .05, Math.cos(a) * w - 1.2, 2.42, .62, 1.5, PIERRE, (r() - .5) * .06, a, (r() - .5) * .06, .09)); } L.push({ g: tourne([[6.7, .22], [6.5, -.2], [6.2, -2.6]], 24, null, .3), m: M4(0, 0, -1.2), c: T(1, .3, .35) });
  for (const a of [.35, 1.35, 2.5, 3.9, 5.2]) for (let i = 0; i < 4; i++) { const k = 9.4 + i * 1.9; for (const s of [-1, 1]) L.push(bloc(Math.sin(a) * k + Math.cos(a) * s * .62, -.02, Math.cos(a) * k - Math.sin(a) * s * .62 - 1.2, .42, .42, 1.8, PIERRE, (r() - .5) * .08, a, 0, .06)); }
  L.push(...mis([cyl(0, 0, 0, 6.1, 5.6, 1.5, COUCHE, 26), anneau(0, .55, 0, 6.0, .32, PLOMB, Math.PI / 2, 0, 0, 26), anneau(0, -.5, 0, 5.72, .30, PLOMB, Math.PI / 2, 0, 0, 26), ...[-3.2, -1.1, 1.1, 3.2].map(x => bloc(x, .82, 0, .5, .2, 2 * Math.sqrt(33 - x * x), FER, 0, 0, 0, .04)), bloc(0, .98, 0, 7.6, .28, .8, FER, 0, 0, 0, .04), anneau(0, 1.35, .1, 1.05, .19, FER, .5, 0, 0, 16)], M4(1.4, 4.4, -10.6, 1.12, .1, .05)));
  { const p = V3(1.3, 6.2, -9.0), q = V3(X - .4, 11.8, -2.3), n = 17; for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(p.x, q.x, t), y = lerp(p.y, q.y, t) - Math.sin(t * Math.PI) * 2.6, z = lerp(p.z, q.z, t); L.push({ g: new THREE.TorusGeometry(.40, .115, 4, 7).scale(.72, 1, 1), m: M4(x, y, z, 0, .85 + (i % 2) * Math.PI / 2, Math.PI / 2 - .5 + t * 1.0), c: FER }); } }
  return L;
}
