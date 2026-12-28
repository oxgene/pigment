import * as THREE from 'three';
import R3 from './reg3.js?v=dace168b';
import R4 from './reg4.js?v=dace168b';
import R5 from './reg5.js?v=dace168b';
export { THREE };
export const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
export const sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const wrap = a => { a = (a + Math.PI) % TAU; return a < 0 ? a + Math.PI : a - Math.PI; };
export const dampA = (a, b, k, dt) => a + wrap(b - a) * (1 - Math.exp(-k * dt));
export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export function seeded(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const h2 = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export function noise(x, y) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return lerp(lerp(h2(i, j), h2(i + 1, j), u), lerp(h2(i, j + 1), h2(i + 1, j + 1), u), v); }
export function fbm(x, y, o = 4) { let a = .5, s = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a *= .5; } return s; }

try { const e = localStorage.getItem('pigment.essai.v1'); if (e && !localStorage.getItem('pigment.essai.v1')) localStorage.setItem('pigment.essai.v1', e); } catch (e) {}
export const CLE = (() => { try { return /"ami":1/.test(sessionStorage.getItem('pigD')) ? 'pigment.essai.ami' : sessionStorage.getItem('pigK') ? 'pigment.essai.chap' : 'pigment.essai.v1'; } catch (e) { return 'pigment.essai.v1'; } })();
export const REG = (() => { try { return (JSON.parse(localStorage.getItem(CLE)) || {}).reg | 0 || 1; } catch (e) { return 1; } })();
export const CONTREES = { 3: R3, 4: R4, 5: R5 }, CT = CONTREES[REG] || null, OUT = { fbm, noise, sst, lerp, clamp, seeded };
export const SIZE = 1024, HALF = 512;
export const COL = { nuit: 0x10123a, marine: 0x141b6b, bleu: 0x2b3ff0, ciel: 0x7fb4ff, turq: 0x1fd6c4, rose: 0xff4fa8, or: 0xffb52e, rouge: 0xe3263f, ivoire: 0xf6efe0, noir: 0x14111c, violet: 0x8d4bff };
export const SUN = V3(...(CT ? CT.soleil : [-.42, .5, -.76])).normalize();
const PALS = { 1: { petales: ['vec3(1.,.96,.95)', 'vec3(.20,.42,1.)', 'vec3(.04,.80,.72)', 'vec3(1.,.13,.45)'], eclats: [0xffffff, 0x3f63ff, 0x19dcc9, 0xff2f86], rebond: [.10, .20, .95] }, 2: { petales: ['vec3(1.,.86,.74)', 'vec3(.90,.05,.07)', 'vec3(1.,.42,.12)', 'vec3(.55,.01,.05)'], eclats: [0xffffff, 0xff3a2a, 0xffa04a, 0xb0102a], rebond: [.80, .08, .06] }, 3: { petales: ['vec3(1.,.95,.80)', 'vec3(1.,.62,.10)', 'vec3(.03,.66,.60)', 'vec3(1.,.30,.16)'], eclats: [0xffffff, 0xffb01f, 0x12c4b4, 0xff5a3c], rebond: [.06, .55, .50] }, 4: { petales: ['vec3(1.,.90,.84)', 'vec3(.92,.04,.07)', 'vec3(.62,.01,.05)', 'vec3(1.,.40,.16)'], eclats: [0xffffff, 0xff2038, 0xff7a3a, 0x8a0f24], rebond: [.55, .04, .06] }, 5: { petales: ['vec3(1.,.97,.86)', 'vec3(1.,.60,.10)', 'vec3(1.,.22,.12)', 'vec3(1.,.80,.30)'], eclats: [0xffffff, 0xffb52e, 0xff5a2a, 0xffe08a], rebond: [1., .45, .10] } };
export const PAL = { ...PALS[REG], ...(CT ? Object.fromEntries(['petales', 'eclats', 'rebond'].filter(k => CT.teinte[k]).map(k => [k, CT.teinte[k]])) : {}) };
function texBruit() {
  const n = 256, r = seeded(11), G = new Float32Array(n * n), d = new Uint8Array(n * n * 4), lat = k => Float32Array.from({ length: k * k }, r);
  for (const [k, p] of [[16, .55], [32, .3], [64, .15]]) { const L = lat(k); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i * k / n, y = j * k / n, a = x | 0, b = y | 0; let u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a1 = (a + 1) % k, b1 = (b + 1) % k; G[j * n + i] += p * lerp(lerp(L[b * k + a], L[b * k + a1], u), lerp(L[b1 * k + a], L[b1 * k + a1], u), v); } }
  const c = 24, Q = Array.from({ length: c * c }, () => [r(), r()]); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i * c / n, y = j * c / n, a = x | 0, b = y | 0; let m = 9, m2 = 9; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const q = Q[(b + v + c) % c * c + (a + u + c) % c], e = (a + u + q[0] - x) ** 2 + (b + v + q[1] - y) ** 2; if (e < m) { m2 = m; m = e; } else if (e < m2) m2 = e; } const o = (j * n + i) * 4; d[o] = clamp((Math.sqrt(m2) - Math.sqrt(m)) * 330, 0, 255); d[o + 1] = G[j * n + i] * 255; d[o + 2] = clamp(127.5 + (G[j * n + (i + 1) % n] - G[j * n + (i + n - 1) % n]) * 900, 0, 255); d[o + 3] = clamp(127.5 + (G[(j + 1) % n * n + i] - G[(j + n - 1) % n * n + i]) * 900, 0, 255); }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
export const U = { uT: { value: 0 }, uMask: { value: null }, uHgt: { value: null }, uSun: { value: SUN }, uHero: { value: V3() }, uFoe: { value: new THREE.Vector4() }, uUt: { value: new THREE.Vector4() }, uCou: { value: new THREE.Vector4() }, uPou: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) }, uPoN: { value: 0 }, uRg: { value: 12 }, uCam: { value: V3() }, uVie: { value: 0 }, uVoir: { value: 0 }, uFar: { value: 1 }, uAur: { value: 0 }, uDec: { value: 0 },
  uBr: { value: texBruit() }, uNuit: { value: 0 }, uOnd: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] }, uSou: { value: new THREE.Vector4(0, 0, 0, 0) }, uOmb: { value: null }, uOmbM: { value: new THREE.Matrix4() }, uReb: { value: new THREE.Color(...PAL.rebond) } };

const SOUL = `uniform vec4 uSou; float soul(vec2 p){ if(uSou.w<.01) return 0.; float q=(distance(p,uSou.xy)-uSou.z)/(3.5+uSou.z*.075); return uSou.w*(exp(-q*q)+.30*exp(-(q+2.7)*(q+2.7))-.16*exp(-(q-2.2)*(q-2.2))); }\n`;
const NU = { hz: 'vec3(.016,.022,.062)+vec3(.10,.115,.20)*pow(s,5.)', gris: 'vec3(.40,.47,.74)', fort: '.62', peint: 'c*vec3(1.02,.98,1.06)+c*c*.35', brume: 'vec3(.50,.56,.70)', dose: '.62', ...(CT && CT.nuitC || {}) };
export const GLSL = `${SOUL}
uniform float uT, uVie, uFar, uVoir, uNuit, uRg; uniform sampler2D uMask, uHgt, uBr; uniform vec3 uSun, uHero, uCam, uReb; uniform vec4 uOnd[3], uFoe, uUt, uCou;
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
vec4 br(vec2 p){ return texture2D(uBr,p*.0625); }
float fb(vec2 p){ return texture2D(uBr,p*.0625).g; }
vec2 wuv(vec2 p){ return (p+512.)/1024.; }
vec2 mk2(vec2 p){ vec2 u=wuv(p); vec2 e=min(u,1.-u); return texture2D(uMask,u).rg*smoothstep(0.,.012,min(e.x,e.y)); }
float mk(vec2 p){ return mk2(p).x; }
vec3 petCol(float r){ return r<.34?${PAL.petales[0]}:r<.60?${PAL.petales[1]}:r<.82?${PAL.petales[2]}:${PAL.petales[3]}; }
float hg(vec2 p){ return texture2D(uHgt,(p+512.)/1024.*(512./513.)+.5/513.).r; }
float nuee(vec2 p){ return smoothstep(.44,.66,fb(p*.0085+vec2(uT*.006,uT*.004)))*(1.-uNuit); }
${CT ? `vec3 horizonJ(vec3 d){ float s=max(dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(uSun.x,0.,uSun.z))),0.); vec3 a=mix(${CT.teinte.horizon[0]},${CT.teinte.horizon[1]},.15+uVie*.85); vec3 r=mix(a,${CT.teinte.horizon[2]},pow(s,3.)*.88); return r*r*(.55+.45*r); } vec3 horizonK(vec3 d){` : REG === 2 ? 'vec3 horizonJ(vec3 d){ float s=max(dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(uSun.x,0.,uSun.z))),0.); vec3 a=mix(vec3(.74,.52,.52),vec3(.66,.12,.14),.35+uVie*.65); vec3 r=mix(a,vec3(1.,.72,.50),pow(s,3.)*.9); return r*r*(.55+.45*r); } vec3 horizonK(vec3 d){' : 'vec3 horizonJ(vec3 d){'} float s=max(dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(uSun.x,0.,uSun.z))),0.); vec3 a=mix(vec3(.66,.72,.93),vec3(.50,.60,1.),uVie*.6); vec3 r=mix(a,vec3(1.,.70,.64),pow(s,3.)*.85); return r*r*(.55+.45*r); }
vec3 horizon(vec3 d){ vec3 r=horizonJ(d); if(uNuit>.002){ float s=max(dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(uSun.x,0.,uSun.z))),0.); r=mix(r,${NU.hz},uNuit); } return r; }
vec3 brumeP(vec3 c, vec3 w, float P0){ vec3 v=w-uCam; float d=length(v); float f=1.-exp(-pow(d*.00115*uFar,1.35)); float low=exp(-max(w.y-2.,0.)*.055)*(1.-exp(-d*.006)); f=clamp(f+low*.42*(1.-f),0.,1.); vec3 hz=horizon(v/max(d,.001));
  if(uNuit>.002){ float P=max(max(P0,smoothstep(.34,.6,mk(w.xz))),smoothstep(2.4,.9,distance(w,uHero+vec3(0.,1.,0.)))), g=dot(c,vec3(.3,.5,.2)); vec3 n=mix(g*${NU.gris},c*vec3(.62,.62,.80),.35)*${NU.fort}; vec3 p=${NU.peint}; c=mix(c,mix(n,p,P),uNuit);
    float hs=w.y-hg(w.xz), l=fb(w.xz*.10+vec2(uT*.22,-uT*.13))*.6+fb(w.xz*.31-vec2(uT*.30,uT*.1))*.4; float m=smoothstep(.47,.66,l)*exp(-max(hs,0.)*1.5)*step(-2.,hs)*(1.-P)*smoothstep(9.,26.,d)*smoothstep(170.,60.,d)*smoothstep(12.,0.,w.y-uCam.y); if(m>.01) m*=smoothstep(1.6,.5,abs(hg(w.xz+vec2(1.2,.6))-hg(w.xz-vec2(1.2,.6)))); c=mix(c,${NU.brume},m*${NU.dose}*uNuit); f*=1.-.72*P*uNuit; }
  return mix(c,hz,f); }
vec3 brume(vec3 c, vec3 w){ return brumeP(c,w,0.); }
float devantA(vec3 w, vec3 p){ vec3 ax=p-uCam; float L=length(ax), t=dot(w-uCam,ax)/(L*L), R=1.15+1.9*t; return t>0.&&t<1.?(1.-smoothstep(R*.6,R,length(w-uCam-ax*t)))*smoothstep(.35,.95,L*(1.-t)):0.; }
float devant(vec3 w){ return uVoir>.5?max(devantA(w,uHero+vec3(0.,1.1,0.)),uFoe.w>.5&&uFoe.w<1.5?devantA(w,uFoe.xyz):0.):0.; }
`;
export const TRAME = v => `if(devant(${v})*.9>fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))) discard;`;
export const trame = m => { m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = 'varying vec3 vWp;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = 'varying vec3 vWp;\n' + GLSL + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + TRAME('vWp')); }; m.customProgramCacheKey = () => 'trame'; return m; };
export function peint(mat, o = {}) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.uni || {});
    s.vertexShader = 'varying vec3 vWp; varying vec3 vWn;\n' + (o.vHead || o.vBegin ? GLSL + (o.vHead || '') + '\n' : SOUL) + s.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vBegin || ''))
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 wq=vec4(transformed,1.); vec3 wn=objectNormal;
        #ifdef USE_INSTANCING
        wq=instanceMatrix*wq; wn=mat3(instanceMatrix)*wn;
        #endif
        vWp=(modelMatrix*wq).xyz; vWn=normalize(mat3(modelMatrix)*wn); if(uSou.w>.01){ vWp.y+=soul(vWp.xz); gl_Position=projectionMatrix*viewMatrix*vec4(vWp,1.); }`);
    s.fragmentShader = 'varying vec3 vWp; varying vec3 vWn;\n' + GLSL + (o.fHead || '') + '\n' + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 wN=normalize(vWn), nB=wN; float cd=distance(vWp,uCam);${o.voir === 0 || o.sol ? '' : ' float pU=0., pS=0.;'}
        ${o.voir === 0 ? '' : `if(uVoir>.5){ ${o.sol ? '' : 'float gM=step(1.5,uFoe.w);'} vec3 ax=uHero+vec3(0.,1.1,0.)-uCam; float La=length(ax), tt=dot(vWp-uCam,ax)/(La*La); if(tt>0.&&tt<1.){ float R=${o.sol ? '1.15+1.9*tt' : 'mix(1.15+1.9*tt,2.6+3.4*tt,gM)'}, dd=length(vWp-uCam-ax*tt); float kv=(1.-smoothstep(${o.sol ? 'R*.6' : 'R*mix(.6,.86,gM)'},R,dd))*smoothstep(.35,.95,La*(1.-tt))*${o.sol ? '(1.-smoothstep(.6,.85,wN.y))' : o.perce ? '1.' : 'max(min(uFoe.w,1.),1.-smoothstep(.6,.85,wN.y))'}; ${o.sol ? '' : 'pS=gM*(1.-smoothstep(2.6,3.,distance(vWp,uFoe.xyz)))*step(5.,cd); pU=max(pS,gM*(1.-smoothstep(uUt.w*.93,uUt.w+.01,distance(vWp,uUt.xyz)))*step(.01,uUt.w)*step(7.,cd)); float pF=1.-pS;'} kv=max(kv,${o.sol ? '0.' : 'mix((1.-smoothstep(2.4,6.4,cd))*' + (o.perce ? '1.' : '(1.-smoothstep(.5,.8,wN.y))') + ',1.-smoothstep(.93,1.,cd/(vWp.y<uHero.y-.1?4.5:uRg))*(1.-pU),gM)*smoothstep(1.2,2.4,distance(vWp,uHero))'}); if(kv*${o.sol ? (o.voir || .9).toFixed(2) : `mix(${(o.voir || .9).toFixed(2)},1.01,gM)*pF`}>fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))) discard; } ${o.sol ? '' : 'if(uFoe.w>.5){ vec3 af=uFoe.xyz-uCam; float Lf=length(af), tf=dot(vWp-uCam,af)/(Lf*Lf); if(tf>0.&&tf<1.){ float R=mix(1.6+1.6*tf,2.4+3.2*tf,gM); float kf=(1.-smoothstep(R*mix(.65,.86,gM),R,length(vWp-uCam-af*tf)))*mix(uFoe.w>1.1?smoothstep(1.1,1.9,Lf*(1.-tf)):smoothstep(4.,5.2,Lf*(1.-tf)),smoothstep(1.4,2.4,Lf*(1.-tf)),gM); if(kf*mix(.92,1.01,gM)*(1.-pS)>fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))) discard; } }'} }`} float gr=(br(vWp.xz*2.7+vWp.y*1.9).g-.5)*smoothstep(70.,8.,cd)*1.3;
        float M=${o.fixe !== undefined ? o.fixe.toFixed(2) : 'mk(vWp.xz)'}; M=smoothstep(.32,.62,M+gr*.22+(fb(vWp.xz*.35)-.5)*.22);
        ${o.frag || ''}
        ${o.brut ? '' : `float lum=dot(diffuseColor.rgb,vec3(.3,.5,.2)); vec3 blanc=mix(vec3(.62,.62,.70),vec3(.97,.94,.88),smoothstep(-.05,.5,lum)); diffuseColor.rgb=mix(blanc,diffuseColor.rgb,M);`}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        ${o.bosse ? 'normal=normalize((viewMatrix*vec4(nB,0.)).xyz);' : ''}`)
      .replace('#include <opaque_fragment>', `{ vec3 vd=(vWp-uCam)/max(cd,.001); float cj=pow(max(dot(vd,uSun),0.),3.)*pow(1.-abs(dot(vd,nB)),2.5)*(1.-uNuit*.75); outgoingLight+=${o.sol ? 'vec3(1.,.80,.66)*cj*.16' : 'vec3(1.,.80,.66)*cj*.75+diffuseColor.rgb*uReb*max(.35-wN.y*.65,0.)*mk(vWp.xz)*(.9+uNuit*.8)+uNuit*vec3(.22,.27,.50)*pow(1.-abs(dot(vd,nB)),3.)'}; }
        ${o.voir === 0 || o.sol ? '' : 'outgoingLight+=vec3(1.,.62,.28)*(pU*pow(1.-abs(dot(normalize(uCam-vWp),wN)),2.2)*.9);'}
        ${o.rim ? `outgoingLight+=vec3(${o.rim})*pow(1.-clamp(max(dot(normalize(uCam-vWp),wN),-step(1.5,uFoe.w)*dot(normalize(uCam-vWp),wN)),0.,1.),3.);` : ''}
        ${o.fin || ''}
        #include <opaque_fragment>
        gl_FragColor.rgb=brumeP(gl_FragColor.rgb,vWp,${o.clair ? '1.' : '0.'});`);
  };
  mat.customProgramCacheKey = () => JSON.stringify([o.frag, o.vBegin, o.vHead, o.fixe, o.rim, o.brut, o.fin, o.fHead, o.voir, o.bosse, o.sol, o.clair, o.perce]);
  return mat;
}
export function merge(list) {
  const P = [], N = [], C = []; const c = new THREE.Color();
  for (const it of list) { let g = it.g.index ? it.g.toNonIndexed() : it.g.clone(); if (it.m) g.applyMatrix4(it.m); if (it.flat) g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal; c.set(it.c === undefined ? 0xffffff : it.c); for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); if (it.cf) { it.cf(c, p.getX(i), p.getY(i), p.getZ(i)); } C.push(c.r, c.g, c.b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g;
}
export const M4 = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V3(sx, sy, sz));
export function petale(L = 1, W = .36, galbe = .16, seg = 8) {
  const P = [], I = []; for (let i = 0; i <= seg; i++) { const t = i / seg, w = W * Math.pow(Math.sin(Math.PI * Math.pow(t, 1.55)), .8) * (t < 1 ? 1 : 0); const z = -galbe * Math.sin(t * Math.PI * .9) * L; P.push(-w, t * L, z + w * .35, 0, t * L, z, w, t * L, z + w * .35); if (i) { const a = (i - 1) * 3, b = i * 3; I.push(a, a + 1, b + 1, a, b + 1, b, a + 1, a + 2, b + 2, a + 1, b + 2, b + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
export function goutte(c, x, y, a, L, w = .34) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(L * .3, -L * w * .25, L * .55, -L * w, L * .82, -L * w * .62); c.bezierCurveTo(L * 1.06, -L * w * .3, L * 1.06, L * w * .42, L * .82, L * w * .6); c.bezierCurveTo(L * .5, L * w * .8, L * .25, L * w * .2, 0, 0); c.fill(); c.restore(); }
export function motif(n, fond, encre, seed, dens = 9, taille = .2) {
  const cv = document.createElement('canvas'); cv.width = cv.height = n; const c = cv.getContext('2d'), r = seeded(seed); c.fillStyle = fond; c.fillRect(0, 0, n, n);
  c.globalAlpha = .05; for (let i = 0; i < 900; i++) { c.fillStyle = r() < .5 ? '#000' : '#fff'; c.fillRect(r() * n, r() * n, 1 + r() * n * .03, 1); } c.globalAlpha = 1; c.fillStyle = encre;
  for (let k = 0; k < dens; k++) { let x = r() * n, y = r() * n, a = r() * TAU; const s = r() < .5 ? 1 : -1; for (let i = 0; i < 6; i++) { const L = n * taille * (1 - i * .11); goutte(c, x, y, a + s * .9, L); if (i % 2 === 0) goutte(c, x, y, a - s * .75, L * .72); x += Math.cos(a) * L * .55; y += Math.sin(a) * L * .55; a += s * .2; } }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
