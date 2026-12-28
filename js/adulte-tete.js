import { THREE, TAU, clamp, lerp, sst, seeded } from './core.js?v=dace168b';
import { fourreau, vetements } from './adulte-corps.js?v=dace168b';
const C = h => new THREE.Color(h), v3 = () => new THREE.Vector3(), g1 = (x, c, s) => Math.exp(-(((x - c) / s) ** 2)), pas = (T, x) => { const i = clamp(Math.floor(x), 0, T.length - 2); return lerp(T[i], T[i + 1], x - i); };
const PROFIL = [[1.590, .040, .050], [1.600, .044, .074], [1.610, .048, .083], [1.622, .053, .087], [1.634, .060, .087], [1.646, .066, .091], [1.661, .073, .095], [1.678, .080, .097], [1.700, .085, .099], [1.726, .087, .102], [1.760, .089, .106], [1.800, .086, .098]];
const NEZ = [[1.655, 0], [1.663, .004], [1.671, .019], [1.679, .027], [1.690, .021], [1.703, .013], [1.714, .007], [1.725, .002], [1.738, .003], [1.752, 0]];
const lis = (T, y, k) => { let i = 0; while (i < T.length - 2 && y > T[i + 1][0]) i++; return lerp(T[i][k], T[i + 1][k], clamp((y - T[i][0]) / (T[i + 1][0] - T[i][0]), 0, 1)); };
const FINS = [1.590, 1.600, 1.610, 1.621, 1.633, 1.6405, 1.6465, 1.6525, 1.661, 1.670, 1.679, 1.690, 1.703, 1.714, 1.726, 1.738, 1.762, 1.800], GROS = [1.590, 1.606, 1.622, 1.650, 1.678, 1.705, 1.735, 1.765, 1.800], AZ = [0, .10, .19, .30, .43, .58, .76, .97, 1.22, 1.52, 1.9];
function relief(x, y) {
  const b = Math.abs(x), ym = y - .09 * x; // la bouche penche un peu
  return lis(NEZ, y, 1) * g1(x, .0012, lerp(.0062, .0108, sst(1.715, 1.675, y))) + .007 * g1(b, .0135, .0055) * g1(y, 1.672, .006)
    - .0115 * g1(b, .035, .016) * g1(y, 1.713, .0105) - .006 * g1(b, .019, .008) * g1(y, 1.717, .009) + .0055 * g1(b, .036, .024) * g1(y, 1.732 + .10 * b, .0075) - .003 * g1(x, 0, .010) * g1(y, 1.734, .008)
    + .007 * g1(b, .054, .018) * g1(y, 1.694, .011) - .006 * g1(b, .053, .016) * g1(y, 1.660, .014)
    + .006 * g1(x, 0, .017) * g1(ym, 1.6525, .0045) + .008 * g1(x, 0, .017) * g1(ym, 1.6400, .0050) - .0035 * g1(x, 0, .026) * g1(ym, 1.6465, .0030) - .006 * g1(x, 0, .022) * g1(y, 1.632, .0055) + .007 * g1(x, 0, .018) * g1(y, 1.617, .010) - .003 * g1(x, 0, .004) * g1(y, 1.661, .006);
}
export function tete(t, IX, S, f) {
  const p = t.pal, V = vetements(p), nue = f.n === 'nue', cro = C(p.masque ? p.masque[0] : nue ? f.c[0] : 0xf8f0e0), peau = C(V.peau), YK = nue ? FINS : GROS;
  t.feuille((u, v) => {
    const q = u * 2 - 1, a = Math.sign(q) * pas(AZ, Math.abs(q) * 10), b = Math.abs(a), y = pas(YK, clamp(v, 0, 1) * (YK.length - 1)), W = lis(PROFIL, y, 1), F = lis(PROFIL, y, 2), c = Math.cos(a), x = Math.sin(a) * W;
    S.x = x * (1 + .05 * g1(y, 1.694, .014) * g1(b, .85, .35)); S.y = y + .034 * sst(.7, 1.75, b) * sst(1.665, 1.600, y); S.z = (c > 0 ? c ** .94 : c * .9) * F + (c > 0 ? relief(x, y) * sst(0, .35, c) : 0);
    S.c.copy(cro); S.a = IX.tete; S.b = -1; S.w = 0; S.q = [(y - 1.7) * 100, a * 8.5];
  }, nue ? 20 : 12, YK.length - 1, { clos: 1, simple: 1, k: .47, gu: 8, gv: 6 });
  for (const s of [-1, 1]) t.feuille((u, v) => { const w = Math.sin(Math.PI * clamp(v, .03, .97)) ** .6, h = (u - .5) * 2; S.x = s * (.083 + .013 * sst(-.6, .9, h) * w); S.y = 1.676 + .056 * v; S.z = -.004 - h * .0145 * w - .010 * v; if (s < 0) S.z = -.004 + h * .0145 * w - .010 * v, S.x = s * (.083 + .013 * sst(-.6, .9, -h) * w); S.c.copy(peau).multiplyScalar(Math.abs(h) < .5 && v > .2 && v < .8 ? .62 : .98); S.a = IX.tete; S.b = -1; }, 3, 4, { gu: 0 });
  const ch = C(V.cheveux), c2 = C(V.cheveux2 || V.cheveux);
  fourreau(t, [[0, 1.628, -.012, .044, .020, .046], [0, 1.664, -.012, .086, .050, .098], [0, 1.70, -.006, .099, .090, .113], [0, 1.75, -.008, .104, .111, .120], [0, 1.80, -.008, .098, .110, .117], [0, 1.842, -.010, .071, .079, .086], [0, 1.862, -.012, .034, .036, .040], [0, 1.866, -.012, .004, .004, .004]], S, { nu: 14, nv: 8, gu: 8, gv: 5, k: .07, a: IX.tete, pli: (a, v) => -.30 * sst(.45, .75, Math.cos(a)) * sst(.62, .46, v) - .26 * sst(-.30, .02, Math.cos(a)) * sst(.46, .30, v), c: v => S.c.copy(ch).multiplyScalar(.62 + .25 * v) });
  const r = seeded(23), P = v3(), Q = v3(), T = v3(), N = v3(), L = v3(), pose = (o, m, v) => { const a = lerp(m[0], m[2], v ** 1.15), e = lerp(m[1], m[3], v), k = 1.012 + m[5] * v ** 1.7 + .035 * Math.sin(Math.PI * v); return o.set(Math.sin(a) * Math.cos(e) * .106 * k, 1.752 + Math.sin(e) * .118 * k, -.008 + Math.cos(a) * Math.cos(e) * .117 * k); };
  const M = []; // [côté et hauteur de la racine, côté et hauteur de la pointe, demi-largeur, relevé de la pointe]
  for (let i = 0; i < 15; i++) { const a = (i + .5) / 15 * TAU - Math.PI + (r() - .5) * .2; M.push([a - .25, 1.32, a + .12 + (r() - .5) * .3, .34 + r() * .34, .012 + r() * .011, .05 + r() * .14]); }
  for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1, a = s * (1.32 + (i >> 1) * .42 + r() * .12); M.push([a - .1, .80, a + (r() - .5) * .3, -.10 - .10 * (i >> 1) - r() * .18, .016 + r() * .009, .04 + r() * .10]); }
  for (let i = 0; i < 6; i++) { const a = Math.PI + (i - 2.5) * .40; M.push([a, .05, a + (r() - .5) * .25, -.82 - r() * .22, .014 + r() * .007, .03 + r() * .12]); }
  if (nue) M.push([.15, 1.12, .07, .05, .0165, .05], [.32, 1.1, .33, .19, .017, .07], [.45, 1.1, .56, .02, .019, .06], [.70, 1.05, .82, -.17, .019, .05], [.92, 1.0, 1.06, -.26, .016, .05], [.02, 1.15, -.13, .21, .014, .08], [-.25, 1.1, -.36, .33, .017, .09], [-.12, 1.0, -.22, .37, .016, .06], [-.40, 1.0, -.52, .27, .015, .10], [-.55, 1.05, -.72, .16, .016, .08], [-.80, 1.0, -.97, -.06, .015, .06], [-.45, .62, -.60, -.08, .0045, .05], [.18, .60, .21, -.02, .005, .08]);
  for (const m of M) { if (!nue && Math.abs(m[2]) < 1.15) m[3] = Math.max(m[3], .80); const lu = .70 + r() * .46, k2 = r() * .34;
    t.feuille((u, v) => { const h = (u - .5) * 2, w = m[4] * (v < .3 ? lerp(.5, 1, v / .3) : 1 - .96 * ((v - .3) / .7) ** 1.7); pose(P, m, v); pose(T, m, Math.min(1, v + .03)).sub(pose(Q, m, Math.max(0, v - .03))).normalize(); N.set(P.x, P.y - 1.752, P.z + .008).normalize(); L.crossVectors(T, N).normalize(); P.addScaledVector(L, h * w).addScaledVector(N, -.42 * w * h * h); S.x = P.x; S.y = P.y; S.z = P.z; S.c.copy(ch).lerp(c2, k2 * v).multiplyScalar(lu * (.80 + .35 * v)); S.a = IX.tete; S.b = -1; S.w = 0; }, 2, 4, { k: .07, gu: m[4] > .01 ? 1 : 0, gv: 2 }); }
}
const AXE = v => -.095 - .16 * Math.sin(Math.min(1, v * 1.4) * 1.5) + .02 * v;
export function natte(t, IX, S) {
  const p = t.pal, V = vetements(p), br = C(V.cheveux), tq = C(p.natte2), or = C(V.or), os = v => { if (v < .12) { S.a = IX.tete; S.b = IX.natte0; S.w = v / .12; } else if (v < .5) { S.a = IX.natte0; S.b = IX.natte1; S.w = sst(.2, .42, v); } else { S.a = IX.natte1; S.b = IX.natte2; S.w = sst(.45, .72, v); } };
  for (let k = 0; k < 3; k++) { const ph = v => (v * 3.7 + k / 3) * TAU, A = v => (.0255 - .007 * v) * sst(-.12, .10, v) * (1 - .55 * sst(.84, .97, v));
    t.tube((w, q) => { const v = w * .955, f = ph(v); q.set(A(v) * Math.sin(f), lerp(1.775, 1.02, v), AXE(v) - .55 * A(v) * Math.sin(2 * f)); }, w => (.0195 - .005 * w) * (1 - .45 * sst(.88, 1, w)), { c: [p.natte2, p.natte2], os: 'natte0', nu: 4, nv: 22, gu: 0, k: .07, p: 1, poids: w => { const v = w * .955; S.c.copy(br).multiplyScalar(1.5).lerp(tq, sst(.17, .40, v)).multiplyScalar(.80 + .38 * Math.sin(2 * ph(v))); os(v); } }); }
  const an = []; for (let i = 0; i <= 6; i++) { const v = .955 * (1 - i / 6); an.push([0, lerp(1.775, 1.02, v), AXE(v), .040 - .010 * v, .032 - .010 * v, .032 - .010 * v]); }
  fourreau(t, an, S, { nu: 0, gu: 6, gv: 6, a: IX.natte0, os: (y, v) => os(.955 * (1 - v)), c: () => S.c.copy(tq) });
  const zb = AXE(.95), yb = lerp(1.775, 1.02, .95); fourreau(t, [[0, yb - .016, zb, .021, .021, .021], [0, yb - .008, zb, .0265, .0265, .0265], [0, yb + .008, zb, .0265, .0265, .0265], [0, yb + .016, zb, .021, .021, .021]], S, { nu: 7, nv: 3, gu: 0, a: IX.natte2, c: (v, a) => S.c.copy(or).multiplyScalar(.80 + .35 * Math.sin(a * 3 + v * 5)) });
  for (const [x, l, w] of [[0, .17, .020], [.30, .135, .015], [-.26, .15, .016]]) t.petale([x * .03, yb - .010, zb - .004], [x, -1, -.10], [1, 0, 0], l, w, { c: [p.natte2, p.bord], os: 'natte2', nu: 2, nv: 4, gu: x ? 0 : 2, k: .07, bombe: .4, e: .9 });
}
export const TETE_GLSL = `float crG(vec2 p,vec2 s){ p/=s; return exp(-dot(p,p)); } float crS(vec2 p,vec2 a,vec2 b){ vec2 q=p-a,d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.)); }
float crZ(float t){ return (abs(fract(t*.62)*2.-1.)-.5)*.60+(abs(fract(t*1.9+.3)*2.-1.)-.5)*.20; }
vec3 croute(vec3 c0,vec3 pe,vec2 P,float px,out float oe){
  vec2 M=vec2(abs(P.x),P.y); float n1=vn(P*1.1+3.), n2=vn(P*4.3);
  /* le bord : ébréché, plus étroit à la mâchoire ; un éclat manque sur la joue droite */
  float d=max(M.x-9.0+.30*max(0.,-P.y-3.),-9.7-P.y)+(n1-.5)*1.4+(n2-.5)*.4; vec2 k=P-vec2(-6.6,-2.4); float ec=max(abs(k.x*.9+k.y*.35),abs(k.y*.8-k.x*.25))-1.75+(n2-.5)*.6; d=max(d,-ec);
  /* les creux du visage */
  float ao=.50*crG(M-vec2(3.4,1.9),vec2(2.0,.95))+.22*crG(M-vec2(1.75,-.9),vec2(.55,1.9))+.55*crG(M-vec2(.80,-3.05),vec2(.42,.24))+.34*crG(P-vec2(0.,-3.6),vec2(1.6,.42))+.26*crG(P-vec2(0.,-6.75),vec2(1.7,.42))+.17*crG(M-vec2(5.4,-4.3),vec2(1.5,1.9));
  ao+=.45*smoothstep(6.2,9.2,P.y); ao+=.20*smoothstep(.55,.0,crS(M,vec2(2.0,-2.9),vec2(3.3,-4.9)));
  float bo=-5.30+.09*P.x-.040*P.x*P.x; ao+=.95*smoothstep(.24+px*.4,.05,abs(P.y-bo))*smoothstep(2.9,2.2,M.x);
  float lv=crG(vec2(P.x,P.y-bo+.05),vec2(1.9,.85));
  vec3 cr=c0*(.95+.08*n1); cr*=mix(vec3(1.),vec3(.93,.84,.82),lv*.6); cr*=mix(vec3(1.),vec3(.80,.76,.73),.6*smoothstep(.56,.80,n2*.55+n1*.45)); cr*=1.-.22*smoothstep(.80,.90,vn(P*6.7));
  cr*=mix(vec3(1.),vec3(.36,.31,.42),clamp(ao,0.,1.));
  cr=mix(cr,c0*1.05,.8*smoothstep(-.50,-.28,d)*smoothstep(-.05,-.2,d));
  vec3 sk=pe*(.84+.24*n1)*mix(vec3(1.),vec3(1.04,.80,.74),.5*crG(P-vec2(-6.4,-2.),vec2(2.,2.)))*(1.-.55*smoothstep(.50,.0,d))*(1.-.5*ao); float aa=max(.04,px*.6); vec3 r=mix(cr,sk,smoothstep(-aa,aa,d));
  /* deux fentes : de l’œil gauche au front, de l’œil droit à la mâchoire par l'éclat */
  float f1=abs(P.x-(4.1-.32*(P.y-1.9)+crZ(P.y)))-.17*smoothstep(9.,3.,P.y), f2=abs(P.x-(P.y>-3.?-3.9+.62*(P.y-.9):-6.3-.62*(P.y+3.))-crZ(P.y+1.))-.14*smoothstep(-9.,-5.,P.y);
  float fe=max(smoothstep(.05+px*.4,-.05,f1)*step(1.9,P.y),smoothstep(.05+px*.4,-.05,f2)*step(P.y,.9))*step(d,0.); r=mix(r,pe*.24,fe*.9);
  /* l’œil : une fente de lumière au fond de l’orbite ; de loin elle garde au moins un point */
  vec2 q=vec2(M.x-3.4,P.y-1.32); q.y-=.03*q.x; float e=abs(q.y)-(q.y>0.?.29:.35)*(1.-q.x*q.x/2.0)-min(px*.35,.35); r*=mix(.16,1.,smoothstep(.0,.62,e)); oe=smoothstep(max(.05,px*.6),-.04,e); return r; }
/* le pigment dans les creux de la main : la peau d'abord, le bleu dans les plis, sous les ongles, autour des jointures. g : 0 avant-bras, 1 et 2 doigts gauches et droits, 3 et 4 paumes */
vec3 mainP(vec3 pe,vec3 bl,float u,float v,float g){
  float n=vn(vec2(u*5.,v*5.)+g*7.), n2=vn(vec2(u*12.+5.,v*19.)), b=0.; vec3 sk=pe*(.88+.20*n);
  if(g<.5){ float ve=abs(fract(u*2.5+vn(vec2(u*2.,v*4.))*.9)-.5)*2.; b=(1.-smoothstep(.12,.74,v+(n-.5)*.40))*(.42+.62*smoothstep(.62,.18,ve)); }
  else { float sd=mod(floor(g+.5),2.)>.5?1.:-1., w=abs(u-sd*.5); w=min(w,2.-w); float dos=smoothstep(.62,.34,w);
    if(g<2.5){ float j=max(exp(-pow((v-.33)/.075,2.)),exp(-pow((v-.66)/.065,2.))), bo=exp(-pow((v-.03)/.10,2.)); b=.40+.40*n2; b=mix(max(b,.72),b-.12,dos); b=max(b,j*(.50+.55*n2)*(1.-.55*dos*smoothstep(.22,.0,w))); b=max(b,bo);
      float on=max(w/.24,abs(v-.89)/.085); sk=mix(sk,mix(pe,vec3(1.,.90,.84),.45),smoothstep(1.,.85,on)); b=mix(b,.10,smoothstep(1.,.85,on)); b=max(b,smoothstep(.45,.10,abs(on-1.12))*dos); }
    else { float x=u*sd, va=max(exp(-pow((x-.31)/.055,2.)),max(exp(-pow((x-.485)/.055,2.)),exp(-pow((x-.66)/.055,2.))))*smoothstep(.98,.60,v); b=.30+.44*vn(vec2(u*7.+1.,v*6.)); b=mix(max(b,.66),b,dos); b=max(b,va*.95); b=max(b,.8*smoothstep(.22,.05,v)); } }
  /* un voile sur la peau d'abord, puis le pigment plein là où il s'est amassé */
  vec3 pg=bl*(.66+.60*n), vo=sk*(.42+.92*bl/max(.02,max(bl.r,max(bl.g,bl.b)))); return mix(mix(sk,vo,smoothstep(.02,.45,b)),pg,smoothstep(.38,.84,b)); }
`;
