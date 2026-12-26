import * as THREE from 'three';
export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), sst = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), TAU = Math.PI * 2;
let g0 = 7; export const alea = () => (g0 = (g0 * 16807) % 2147483647) / 2147483647, entre = (a, b) => a + (b - a) * alea();
const hs = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
export const bruit = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = sst(0, 1, x - i), v = sst(0, 1, y - j); return (hs(i, j) * (1 - u) + hs(i + 1, j) * u) * (1 - v) + (hs(i, j + 1) * (1 - u) + hs(i + 1, j + 1) * u) * v; }, fbm = (x, y) => (bruit(x, y) + bruit(x * 2.1, y * 2.1) * .5 + bruit(x * 4.3, y * 4.3) * .25) / 1.75 - .5;
export const SOLEIL = V3(-.17, .23, -.96).normalize();
export const U = { uO: { value: V3() }, uR: { value: -60 }, uK: { value: 0 }, uB: { value: 0 }, uS: { value: SOLEIL }, uT: { value: 0 }, uD: { value: 0 }, uV: { value: new THREE.Vector2(1, 1) } };
// ciel et brume : une seule fonction, pour que les lointains se fondent sans couture
const CIEL = `uniform vec3 uS,uO; uniform float uR,uK,uB,uT;
vec3 ciel(vec3 d){float h=max(d.y,0.),s=max(dot(d,uS),0.);vec3 a=mix(vec3(.5,.54,.62),vec3(.56,.66,.95),uK),b=mix(vec3(.13,.155,.21),vec3(.012,.04,.3),uK);vec3 c=mix(a,b,1.-exp(-h*3.2));return c+vec3(1.,.93,.8)*(pow(s,7.)*.34+pow(s,60.)*.7);}
float grain(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+fract(uT))*43758.5453)-.5;}`;
// herbe : place du joueur, souffle de la géante et onde des chocs, heure, carte des hauteurs
export const UH = { uH: { value: V3() }, uG: { value: V3() }, uTe: { value: 0 }, uAlt: { value: null } };
export const MAILLE = { value: null };
// la trace : ce que l'héroïne a touché garde sa couleur. Deux étages (sol, dos de la géante), une case tous les 2,5 m
const TL = 256, TH = 384, TD = new Uint8Array(TL * TH * 2); export const TRACE = { value: new THREE.DataTexture(TD, TL, TH, THREE.RGFormat, THREE.UnsignedByteType) }; TRACE.value.magFilter = TRACE.value.minFilter = THREE.LinearFilter; TRACE.value.needsUpdate = true;
const taches = []; let sale = 0, tTr = 0, encre = 0;
function depose(x, z, e, r, f) { const u = (x + 320) / 2.5 - .5, v = (z + 480) / 2.5 - .5, q = r / 2.5 + 1, i0 = Math.max(0, Math.ceil(u - q)), i1 = Math.min(TL - 1, Math.floor(u + q)), j0 = Math.max(0, Math.ceil(v - q)), j1 = Math.min(TH - 1, Math.floor(v + q)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const n = clamp((q - Math.hypot(i - u, j - v)) / Math.max(1, q * .5), 0, 1) * 255 * f, k = (j * TL + i) * 2 + e; if (n > TD[k]) { encre += n - TD[k]; TD[k] = n; sale = 1; } } }
export const teinte = (p, r, f = 1, d = 0) => { const e = p.y > 45 && Math.hypot(p.x, p.z + 32) < 112 ? 1 : 0; if (d) taches.push({ x: p.x, z: p.z, e, r, f, d, t: 0 }); else depose(p.x, p.z, e, r, f); };
export function traces(dt) { for (let i = taches.length - 1; i >= 0; i--) { const q = taches[i]; q.t += dt; const k = Math.min(1, q.t / q.d); depose(q.x, q.z, q.e, q.r * (1 - (1 - k) ** 3), q.f); if (k >= 1) taches.splice(i, 1); } tTr += dt; if (sale && tTr > .05) { TRACE.value.needsUpdate = true; sale = tTr = 0; } }
// ce qui reste d'un passage à l'autre : la vallée se souvient, plus pâle
const CT = 'pigment.trace.v1'; export const encrier = () => encre;
export function pale(f) { taches.length = 0; for (let i = 0; i < TD.length; i++) TD[i] *= i & 1 ? 0 : f; encre = 0; sale = 1; }
// les carrés de vallée : 40 m de côté. Peint aux six dixièmes, un carré finit tout seul et éclot d'un coup
export const CARRES = { n: 0, total: 0, fait: new Uint8Array(384), quand: null }; const bon = (i, j) => { const x = i * 40 - 300, z = j * 40 - 460; return Math.abs(x) <= 180 && z >= -220 && z <= 300 && Math.hypot(x, z + 32) > 84; }; for (let c = 0; c < 384; c++) if (bon(c % 16, c / 16 | 0)) CARRES.total++;
const plein = c => { const i0 = c % 16 * 16, j0 = (c / 16 | 0) * 16; let n = 0; for (let j = 1; j < 16; j += 2) for (let i = 1; i < 16; i += 2) if (TD[((j0 + j) * TL + i0 + i) * 2] > 170) n++; return n / 64; };
let tCa = 0; export function carres(dt, muet) { tCa += dt; if (tCa < .3 && !muet) return; tCa = 0; for (let c = 0; c < 384; c++) { if (CARRES.fait[c] || !bon(c % 16, c / 16 | 0) || plein(c) < .6) continue; CARRES.fait[c] = 1; CARRES.n++; if (!muet) { const p = { x: c % 16 * 40 - 300, z: (c / 16 | 0) * 40 - 460 }; p.y = sol(p.x, p.z); teinte({ x: p.x, y: 0, z: p.z }, 31, 1, 1.2); CARRES.quand && CARRES.quand(p); } } }
export function garde() { try { let s = ''; for (let i = 0; i < TD.length; i += 2) s += String.fromCharCode(TD[i]); localStorage.setItem(CT, btoa(s)); } catch (_) {} }
export function retrouve() { try { const s = atob(localStorage.getItem(CT) || ''); if (s.length === TL * TH) { for (let i = 0; i < s.length; i++) TD[i * 2] = s.charCodeAt(i); pale(1); carres(0, 1); return true; } } catch (_) {} return false; }
// genre : rien, GEANTE, HEROS (ailes nervurées, contre-jour), SOL (grain de terre), HERBE (touffes autour du joueur), HERBEDOS
export const matiere = (genre = '') => { const geante = genre === 'GEANTE';
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.uniforms.uM = MAILLE; s.uniforms.uTr = TRACE; Object.assign(s.uniforms, UH); const D = genre ? `#define ${genre}\n` + (/HERBE|FLEUR|FEUILLE/.test(genre) ? '#define TOUFFE\n' : '') + (genre === 'FLEUR' ? '#define HERBE\n' : '') + (/FLEUR|FEUILLE/.test(genre) ? '#define PETALE\n' : '') : '';
    s.vertexShader = D + s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;\n#if defined(GEANTE)||defined(HEROS)\nattribute vec3 tg;varying vec3 vT;\n#endif\n#ifdef TOUFFE\nattribute vec4 ih;uniform vec3 uH,uG;uniform float uTe;uniform sampler2D uAlt,uTr;uniform vec3 uO;uniform float uR;varying float vh;
      // l'éclosion : 0 tant que rien n'a été touché, dépasse 1 un instant, puis se pose
      float eclot(vec3 w,float r){ vec2 tr=texture2D(uTr,(w.xz+vec2(320.,480.))/vec2(640.,960.)).rg; float q=mix(tr.r,tr.g,smoothstep(38.,50.,w.y)*step(length(w.xz+vec2(0.,32.)),112.)); float x=max(smoothstep(.5,.95,q+(r-.5)*.3),1.-smoothstep(uR-30.,uR-4.,distance(w,uO)+r*10.)); return x*(1.+.6*sin(3.1416*x)); }
      vec3 petale(float r){ return r<.34?vec3(1.,.10,.42):r<.6?vec3(.03,.78,.68):r<.84?vec3(.95,.93,.9):r<.93?vec3(1.,.42,.05):vec3(.12,.2,.95); }\n#endif`).replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef TOUFFE
      { float r1=ih.z,r2=ih.w,E=0.; vec3 b; float t=0.; float ec=1.;
        #ifdef HERBE
        const float R=62.; vec2 q=uH.xz+(fract(ih.xy-uH.xz/R+.5)-.5)*R; vec2 uv=vec2((q.x+320.)/640.,(q.y+480.)/960.); vec4 al=texture2D(uAlt,uv); b=vec3(q.x,al.r,q.y); float d=distance(q,uH.xz); t=al.g*smoothstep(R*.5,R*.36,d); E=eclot(b,r2);
        #ifdef FLEUR
        t=al.b*smoothstep(R*.5,R*.36,d)*step(.05,E);
        #else
        t=max(t,min(E,1.)*al.b*smoothstep(R*.5,R*.36,d)*.8);
        #endif
        t*=smoothstep(.7,2.6,distance(b,cameraPosition)); ec=1.+d*.05;
        #else
        b=ih.xyz; r1=fract(ih.x*7.3+ih.z*3.1); r2=fract(ih.w); t=1.; E=eclot((modelMatrix*vec4(b,1.)).xyz,r2);
        #endif
        float a=r1*40.+position.z*2.4; float h=position.y; vh=h; float ht=(.45+.8*r2*r2+.35*fract(a*3.7))*t; vec2 di=vec2(sin(a),cos(a)); vec3 v=vec3(0.); vec2 lar=vec2(di.y,-di.x)*position.x*(.85+.3*r2)*ec; v.xz=lar+di*(.05+.22*fract(a*5.1)+h*h*(.16+.4*fract(a*2.3))*ht); v.y=h*ht-.06;
        #ifdef PETALE
        float ta=E*(.75+1.1*r2*r2); vh=.95;
        #ifdef FLEUR
        vColor=mix(vec3(.02,.09,.22),petale(r1)*(.45+.6*color.g),color.r); ht=t;
        #else
        t=step(.03,E); ta=E*(.7+.6*r2); vColor=petale(fract(floor(ih.w)*.381+.07))*(.4+.65*color.g); ht=.5; h=.6;
        #endif
        v=vec3(position.x*cos(a)+position.z*sin(a),position.y,position.z*cos(a)-position.x*sin(a))*ta;
        #else
        v*=1.+vec3(.35,.9,.35)*E; vColor=mix(vColor,mix(vec3(.03,.42,.62),petale(fract(r1*7.7+position.z*.17)),step(.45,fract(r2*9.1)))*(.35+.8*h),min(E,1.)*(.35+.65*h));
        #endif
        vec2 ve=vec2(sin(uTe*1.7+b.x*.13+b.z*.09),cos(uTe*1.3+b.z*.12))*.16+vec2(.1,.05)*sin(uTe*4.1+b.x*.6+r1*6.);
        #ifdef HERBE
        vec2 g=b.xz-vec2(0.,-32.); ve+=normalize(g+.01)*uG.x*(.55+.35*sin(uTe*13.+r1*9.)); vec2 w=b.xz-uH.xz; float pr=smoothstep(1.9,.2,length(w))*smoothstep(2.4,.2,abs(uH.y-b.y)); ve+=normalize(w+.001)*pr*1.5; ve+=normalize(w+.001)*uG.y*smoothstep(9.,1.,length(w))*1.1; v.y*=1.-.55*pr;
        #endif
        v.xz+=ve*h*h*ht; v.y-=dot(ve,ve)*h*h*ht*.35; transformed=t<.05?vec3(0.,-900.,0.):b+v; }
      #endif`).replace('#include <project_vertex>', `#include <project_vertex>
      vec4 pw=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      pw=instanceMatrix*pw;
      #endif
      vW=(modelMatrix*pw).xyz;
      #if defined(GEANTE)||defined(HEROS)
      vT=tg;
      #endif`);
    s.fragmentShader = D + s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uM,uTr;\n#if defined(GEANTE)||defined(HEROS)\nvarying vec3 vT;\n#endif\n#ifdef TOUFFE\nvarying float vh;\n#endif\nvarying vec3 vW;uniform float uD;uniform vec2 uV;\n' + CIEL).replace('#include <color_fragment>', `
      // ce qui passe entre la caméra et l'héroïne s'efface, sauf le sol
      { float pr=distance(vW,cameraPosition); if(pr<uD-2.4){ vec3 nn=normalize(cross(dFdx(vW),dFdy(vW))); vec2 q=(gl_FragCoord.xy-uV*vec2(.5,.46))/uV.y; float op=max(smoothstep(.3,.62,length(q)),step(.62,nn.y)); if(op<.995&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>=op) discard; } }
      vec3 cc=vColor; float hM=0.; vec3 nG=vec3(0.);
      #ifdef GEANTE
      // vT.z : 0 bois, 1 terre, 2 plâtre ; -1, -2, -3 les mêmes pour ce qui appartient au monde et non à elle
      float gv=vT.z<-.5?-1.-vT.z:vT.z, mon=step(vT.z,-.5); vec3 fN=normalize(cross(dFdx(vW),dFdy(vW)));
      { vec3 tx=texture2D(uM,vT.xy).rgb; float gros=texture2D(uM,vT.xy*.23+.37).r; cc*=cc;
        if(gv>1.5){ hM=tx.b; float cou=texture2D(uM,vec2(vT.y*.03,vT.x*.42)).r; cc=mix(vec3(.045,.042,.05)*(.5+2.5*hM),cc*(.3+.95*hM)*(.68+.4*smoothstep(.3,.66,cou)),smoothstep(.34,.46,hM)); }
        else if(gv>.5){ hM=tx.g; cc*=.3+1.4*hM; }
        else { hM=tx.r; cc*=(.25+1.45*hM)*(.4+1.1*smoothstep(.36,.7,gros))*mix(.2,.62,mon); }
        if(gv<.5||gv>1.5){ float no=texture2D(uM,vW.xz*.043+vW.y*.021).g*.65+tx.g*.35, mo=smoothstep(.5,.66,fN.y*.62+no*.62-(gv>1.5?.3:0.)); cc=mix(cc,vec3(.1,.15,.34)*(.35+1.3*no),mo*.92); hM=mix(hM,no,mo); } }
      #endif
      #ifdef HEROS
      cc*=cc; if(vT.x>.5){ float au=abs(vT.z),ne=smoothstep(.075,.0,au)*(1.-vT.y*.8),ob=smoothstep(.36,.5,abs(fract(vT.y*8.-au*1.5)-.5))*smoothstep(1.,.5,au); cc=mix(cc*1.25,cc*.22,clamp(ne*.8+ob*.45+smoothstep(.86,1.,au)*.8,0.,.92)); }
      #endif
      #ifdef SOL
      { float zz=vW.z, sx=3.2*sin(zz*.06)*smoothstep(345.,325.,zz)+9.*sin((zz-318.)*.021)*smoothstep(318.,270.,zz), se=smoothstep(2.6,.9,abs(vW.x-sx)+(texture2D(uM,vW.xz/19.).g-.5)*2.2)*smoothstep(88.,110.,zz); cc=mix(cc,cc*1.25+vec3(.07,.065,.06),se*.75); }
      { vec2 g1=vW.xz/7.3,g2=vW.xz/41.; float a1=texture2D(uM,g1).g,a2=texture2D(uM,g2).g,a3=texture2D(uM,vW.zx/2.1).g; float lo=exp(-distance(vW,cameraPosition)/90.); hM=mix(.5,a1,.35+.65*lo)*.85+a3*.08*lo+.0*(1.-lo); cc*=(.74+.5*hM)*(.55+.9*a2); }
      #endif
      #ifdef TOUFFE
      cc*=.12+1.05*vh*vh;
      #endif
      float bo=0.,mur=0.;
      #ifdef SOL
      { vec3 fN=normalize(cross(dFdx(vW),dFdy(vW))); vec2 w1=vec2(vW.x*.8+vW.z*.6,vW.y); float ro=texture2D(uM,w1/11.).r*.6+texture2D(uM,w1/3.7).g*.4, st=texture2D(uM,vec2(w1.x*.006,vW.y*.085)).g; mur=1.-smoothstep(.5,.72,abs(fN.y)+(ro-.5)*.4); vec3 rc=vec3(.17,.18,.25)*(.3+1.3*ro)*(.45+1.1*st); cc=mix(cc,rc,mur); hM=mix(hM,ro,mur); }
      #endif
      float gg=dot(cc,vec3(.35,.5,.15)); float rr=distance(vW,uO), k=smoothstep(uR,uR-46.,rr), an=smoothstep(uR+5.,uR,rr)*smoothstep(uR-34.,uR,rr);
      { vec2 tr=texture2D(uTr,(vW.xz+vec2(320.,480.))/vec2(640.,960.)).rg; float q=mix(tr.r,tr.g,smoothstep(38.,50.,vW.y)*step(length(vW.xz+vec2(0.,32.)),112.)); if(q>.01){ float n=texture2D(uM,vW.xz*.061).g*.6+texture2D(uM,vW.xz*.21).g*.4; q=smoothstep(.5,.66,q*.85+n*.42); bo=smoothstep(.02,.35,q)*(1.-smoothstep(.45,1.,q))*(1.-k); cc*=1.+.55*q*(1.-k); k=max(k,q); } }
      #ifdef SOL
      { float b1=texture2D(uM,vW.xz/53.).g, b2=texture2D(uM,vW.zx/87.+.4).g, tr=texture2D(uM,vec2((vW.x+vW.z)*.011,(vW.x-vW.z)*.12)).r; vec3 vi=mix(vec3(.018,.045,.36),vec3(.05,.17,.85),smoothstep(.36,.66,b1)); vi=mix(vi,vec3(.36,.55,1.),smoothstep(.54,.7,tr)*.75*exp(-distance(vW,cameraPosition)/240.)); vi=mix(vi,vec3(.01,.42,.44),smoothstep(.5,.64,b2)*.75); vi=mix(vi,vec3(.4,.03,.2),mur*.75); cc=mix(cc,vi*(.45+1.1*hM),k*.88); }
      #endif
      #ifdef PETALE
      k=1.; bo=0.;
      #endif
      float sang=step(.3,cc.r-cc.g);
      #if defined(PETALE)||defined(TOUFFE)||defined(SOL)
      sang=0.;
      #endif
      diffuseColor.rgb*=mix(vec3(gg)*vec3(.95,.98,1.06),cc,k);`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      #ifdef TOUFFE
      normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);
      #endif
      #ifdef SOL
      { vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition); vec2 ga=vW.xz/7.3; vec2 gx=dFdx(ga),gy=dFdy(ga); float h0=texture2D(uM,ga).g,hx=texture2D(uM,ga+gx).g-h0,hy=texture2D(uM,ga+gy).g-h0; vec3 r1=cross(py,normal),r2=cross(normal,px); float dt=dot(px,r1); normal=normalize(abs(dt)*normal-sign(dt)*(hx*r1+hy*r2)*.04*(1.-mur)*exp(-length(vViewPosition)/45.)); }
      #endif
      #ifdef GEANTE
      { vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition); vec3 qx=texture2D(uM,vT.xy+dFdx(vT.xy)).rgb,qy=texture2D(uM,vT.xy+dFdy(vT.xy)).rgb; float hx=(gv>1.5?qx.b:gv>.5?qx.g:qx.r)-hM,hy=(gv>1.5?qy.b:gv>.5?qy.g:qy.r)-hM; nG=normal; vec3 r1=cross(py,normal),r2=cross(normal,px); float dt=dot(px,r1); vec3 gr=sign(dt)*(hx*r1+hy*r2); normal=normalize(abs(dt)*normal-gr*(gv>.5&&gv<1.5?.7:.42)*exp(-length(vViewPosition)/130.)); }
      #endif`).replace('#include <opaque_fragment>', `
      #ifdef GEANTE
      { vec3 vv=normalize(vViewPosition); float ri=pow(1.-clamp(dot(nG,vv),0.,1.),3.5)*max(0.,dot(normalize(vW-cameraPosition),uS)); outgoingLight+=vec3(1.,.86,.66)*ri*.55; if(gv>1.5) outgoingLight+=diffuseColor.rgb*vec3(.3,.31,.36)*(1.-.75*mon)*(1.-.8*sang); }
      #endif
      #ifdef HEROS
      { vec3 vv=normalize(vViewPosition),vd=normalize(vW-cameraPosition); float cs=max(0.,dot(vd,uS)),ri=pow(1.-clamp(abs(dot(normal,vv)),0.,1.),2.6); if(vT.x>.5) outgoingLight+=diffuseColor.rgb*(.18+1.25*cs*cs); else outgoingLight+=vec3(1.,.88,.7)*ri*(.1+.75*cs); }
      #endif
      #ifdef TOUFFE
      { float cs=max(0.,dot(normalize(vW-cameraPosition),uS)); outgoingLight+=diffuseColor.rgb*vec3(1.,.9,.75)*pow(cs,4.)*vh*2.2; }
      #endif
      outgoingLight+=vec3(.62,.0,.03)*sang*(k*.55+uB*.35)+vec3(.35,.5,1.)*an*.9*step(0.,uR);
      #if defined(SOL)||defined(GEANTE)
      outgoingLight+=vec3(1.,.10,.42)*bo*.85;
      #endif
      vec3 dv=vW-cameraPosition; float D=length(dv); dv/=D; float H=26.,y0=max(cameraPosition.y,-10.),dy=vW.y-y0; float it=abs(dy)<.5?exp(-y0/H):H*(exp(-y0/H)-exp(-vW.y/H))/dy;
      float f=1.-exp(-D*(.0011+.0062*clamp(it,0.,1.4))*(1.-.5*uK)); 
      #ifdef GEANTE
      f*=vT.z<-.5?1.:.42;
      #endif
      // là où la couleur est revenue, l'air est plus clair
      #if defined(SOL)||defined(TOUFFE)
      f*=1.-.42*k;
      #endif
      vec3 fo=ciel(normalize(vec3(dv.x,max(dv.y,.0)*.6+.015,dv.z)));
      outgoingLight=mix(outgoingLight,fo,f*(1.-.6*sang*k)); outgoingLight+=grain(gl_FragCoord.xy)*(.01+.03*f*outgoingLight.g);
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'p' + genre; return m;
};
export const MAT = matiere(), MATG = matiere('GEANTE'), MATH = matiere('HEROS'), MATS = matiere('SOL');
export const voute = () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1900, 32, 20), new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;' + CIEL + 'void main(){vec3 q=normalize(d);vec3 c=ciel(q);float n=smoothstep(.9994,.9997,dot(q,uS));c+=vec3(1.,.96,.86)*n*1.5;c+=grain(gl_FragCoord.xy)*.05*c.g;gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); m.frustumCulled = false; return m; };
// ---- formes : tout finit fusionné, une couleur par sommet
export const GEO = {}; // les pièces taillées dans Blender, remplies par danseuse.js
export class Amas {
  constructor() { this.p = []; this.c = []; }
  tri(a, b, c, k) { for (const q of [a, b, c]) { this.p.push(q[0], q[1], q[2]); this.c.push(k[0], k[1], k[2]); } }
  quad(a, b, c, d, k) { this.tri(a, b, c, k); this.tri(a, c, d, k); }
  poutre(a, b, l, e, k, tors = 0, bout = .8) { const A = V3(...a), D = V3(...b).sub(A), L = D.length(); D.normalize(); const X = V3(1, 0, 0); if (Math.abs(D.x) > .9) X.set(0, 0, 1); const Y = V3().crossVectors(D, X).normalize(); X.crossVectors(Y, D).applyAxisAngle(D, tors); Y.applyAxisAngle(D, tors); const P = (u, v, w) => [A.x + X.x * u + Y.x * v + D.x * w, A.y + X.y * u + Y.y * v + D.y * w, A.z + X.z * u + Y.z * v + D.z * w], h = l / 2, q = e / 2, r = h * bout, t = l * .28, v = [P(-h, -q, 0), P(h, -q, t), P(h, q, t), P(-h, q, 0), P(-r, -q, L), P(r, -q, L - t), P(r, q, L - t), P(-r, q, L)], n = .75 + alea() * .6, kk = k.map(x => x * n); for (const [i, j, m, o] of [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]) this.quad(v[i], v[j], v[m], v[o], kk); }
  plaque(P, z, ep, k, bord) { let a = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; }); if (a < 0) P = [...P].reverse(); const T = THREE.ShapeUtils.triangulateShape(P.map(p => new THREE.Vector2(...p)), []); for (const [i, j, m] of T) { this.tri([...P[i], z], [...P[j], z], [...P[m], z], k); if (ep) this.tri([...P[i], z - ep], [...P[m], z - ep], [...P[j], z - ep], bord || k); } if (ep) P.forEach((p, i) => { const q = P[(i + 1) % P.length]; this.quad([...p, z], [...p, z - ep], [...q, z - ep], [...q, z], bord || k); }); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('tg', new THREE.Float32BufferAttribute(this.p.map((_, i) => { const j = i - i % 3, [x, y, z] = [this.p[j], this.p[j + 1], this.p[j + 2]]; return i % 3 === 0 ? y * .16 : i % 3 === 1 ? (x + z) * .22 : -1; }), 3)); g.computeVertexNormals(); return g; }
  mesh(ombre = true) { const m = new THREE.Mesh(this.geo(), MATG); m.castShadow = ombre; m.receiveShadow = true; return m; }
}
export const goutte = (x, y, an, L, n = 7) => { const p = []; for (let i = 0; i < n; i++) { const t = i / (n - 1); p.push([t * L, t > 0 && t < 1 ? L * .21 * Math.sin(Math.PI * t ** 1.9) ** .75 : 0]); } const q = [...p, ...p.slice(1, -1).reverse().map(([u, w]) => [u, -w])], c = Math.cos(an), s = Math.sin(an); return q.map(([u, w]) => [x + u * c - w * s, y + u * s + w * c]); };
const tube = (A, P, r0, r1, n, k) => { let pr = null; P.forEach((p, i) => { const d = V3().subVectors(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)]).normalize(), X = V3(d.y, -d.x, .3).cross(d).normalize(), Y = V3().crossVectors(d, X), r = r0 + (r1 - r0) * i / (P.length - 1), c = []; for (let j = 0; j < n; j++) { const a = j / n * TAU, m = r * (1 + .22 * Math.sin(j * 2.7 + i)); c.push([p.x + (X.x * Math.cos(a) + Y.x * Math.sin(a)) * m, p.y + (X.y * Math.cos(a) + Y.y * Math.sin(a)) * m, p.z + (X.z * Math.cos(a) + Y.z * Math.sin(a)) * m]); } if (pr) for (let j = 0; j < n; j++) { const j2 = (j + 1) % n, q = .7 + .6 * alea(); A.quad(pr[j], pr[j2], c[j2], c[j], k.map(x => x * q)); } pr = c; }); };
export const arbre = (A, x, y, z, h, k = [.05, .055, .1]) => {
  const br = (p, d, l, r, niv) => { const P = [p.clone()], ns = niv === 2 ? 5 : niv ? 3 : 1; const q = p.clone(), e = d.clone(); for (let i = 0; i < ns; i++) { q.addScaledVector(e, l / ns); P.push(q.clone()); e.add(V3(entre(-.3, .3), entre(-.05, .28), entre(-.3, .3))).normalize(); } tube(A, P, r, r * (niv ? .42 : .15), niv === 2 ? 6 : niv ? 4 : 3, k); if (!niv) { (A.bouts = A.bouts || []).push(P[P.length - 1].clone()); return; } const nb = niv === 2 ? 6 : 3; for (let i = 0; i < nb; i++) { const t = niv === 2 ? .34 + .66 * i / (nb - 1) : .3 + .7 * i / (nb - 1), f = t * ns, j = Math.min(ns - 1, f | 0), o = P[j].clone().lerp(P[j + 1], f - j), a = i * 2.4 + entre(-.4, .4), n = V3(Math.cos(a), entre(.25, .8), Math.sin(a)).addScaledVector(d, .35).normalize(); br(o, n, l * entre(.38, .6) * (1.15 - t * .4), r * (1 - t * .55) * .5, niv - 1); } };
  const b = V3(x, y, z); for (let i = 0; i < 4; i++) { const a = i * 1.6 + entre(-.3, .3), o = V3(Math.cos(a), -.12, Math.sin(a)); tube(A, [b.clone().add(V3(0, h * .07, 0)), b.clone().addScaledVector(o, h * .05).add(V3(0, h * .015, 0)), b.clone().addScaledVector(o, h * .13).add(V3(0, -.3, 0))], h * .024, h * .006, 4, k); }
  br(V3(x, y - .6, z), V3(entre(-.2, .2), 1, entre(-.2, .2)).normalize(), h * .62, h * .036, 2); };
// ---- l'herbe : une touffe de cinq brins, répétée ; elle suit le joueur, chaque touffe garde sa place au sol
const touffe = () => { const g = new THREE.InstancedBufferGeometry(), p = [], id = []; for (let b = 0; b < 6; b++) { const o = p.length / 3; for (const [x, y] of [[-.02, 0], [.02, 0], [-.016, .5], [.016, .5], [0, 1]]) p.push(x, y, b); id.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(p.map((_, i) => [.16, .2, .5][i % 3]), 3)); g.setIndex(id); return g; };
// une fleur : sa tige et six pétales ; un bouquet : quatre feuilles au bout d'une branche. Couleur : r = pétale, g = clarté
const petales = (n, y, L, l, mont, tige) => { const g = new THREE.InstancedBufferGeometry(), p = [], c = [], id = []; if (tige) { p.push(-.025, 0, 0, .025, 0, 0, 0, y, 0); c.push(0, .3, 0, 0, .3, 0, 0, .3, 0); id.push(0, 1, 2); } for (let i = 0; i < n; i++) { const a = i / n * TAU, C = Math.cos(a), S = Math.sin(a), o = p.length / 3; p.push(0, y, 0, C * L * .55 - S * l, y + mont * .75, S * L * .55 + C * l, C * L * .55 + S * l, y + mont * .75, S * L * .55 - C * l, C * L, y + mont, S * L); c.push(1, .25, 0, 1, .85, 0, 1, .7, 0, 1, 1, 0); id.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(id); return g; };
const pre = (n, f, genre, g = touffe()) => { const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set(f(i), i * 4); g.setAttribute('ih', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n; const m = matiere(genre); m.side = THREE.DoubleSide; const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = true; return o; };
export const feuillage = l => pre(l.length, i => l[i], 'FEUILLE', petales(4, 0, 2, .5, .8));
export const herbeDos = (n, f) => pre(n, f, 'HERBEDOS');
export function herbe(scene, n = 4000) {
  const NX = 320, NZ = 480, d = new Uint16Array(NX * NZ * 4), H = THREE.DataUtils.toHalfFloat; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = (i + .5) / NX * 640 - 320, z = (j + .5) / NZ * 960 - 480, y = sol(x, z), r = Math.hypot(x / 1.25, z + 32), k = (j * NX + i) * 4; d[k] = H(y); d[k + 1] = H(sst(-.1, .12, fbm(x * .035 + 3, z * .035) + .2 * sst(285, 322, z)) * sst(46, 58, r) * sst(1.5, .55, Math.hypot(sol(x + 1, z) - y, sol(x, z + 1) - y)) * (.55 + .9 * bruit(x * .11, z * .11)) * (1 + .3 * sst(285, 322, z)) * (z > 95 ? sst(1.1, 3.4, Math.abs(x - sentier(z))) : 1)); d[k + 2] = H(sst(46, 58, r) * sst(1.3, .5, Math.hypot(sol(x + 1, z) - y, sol(x, z + 1) - y)) * (z > 95 ? sst(.7, 2, Math.abs(x - sentier(z))) : 1)); d[k + 3] = H(1); }
  const t = new THREE.DataTexture(d, NX, NZ, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; UH.uAlt.value = t; const m = pre(n, () => [alea(), alea(), alea(), alea()], 'HERBE'); scene.add(m); m.fleurs = pre(700, () => [alea(), alea(), alea(), alea()], 'FLEUR', petales(5, 1, .5, .1, .2, 1)); scene.add(m.fleurs); return m;
}
// ---- la vallée : grandes vagues lentes, plateau de départ, place de la Danseuse au centre
export const BORD = 318;
// le sentier : du départ jusqu'à la colline ; clôtures, herbe et terre battue s'y accordent
export const sentier = z => 3.2 * Math.sin(z * .06) * sst(345, 325, z) + 9 * Math.sin((z - 318) * .021) * sst(318, 270, z);
export const sol = (x, z) => { const y = -z, d = Math.hypot(x, z + 32), pl = sst(78, 150, d); let v = 9 * Math.sin((x * .6 + y) * .011) + 6 * Math.sin((x - y * .5) * .017 + 1) + 5; v += 95 * Math.max(0, (Math.abs(x) - 170) / 380) ** 1.35 + 60 * Math.max(0, (y - 330) / 560); v = v * pl + fbm(x * .03, z * .03) * 7 * (.15 + .85 * pl); const f = BORD + fbm(x * .04, 3) * 22; return v + 50 * sst(f - 11, f, z) * (1 - .0 * x); };
export function vallee(scene) {
  const X = [], Z = []; for (let i = 0; i <= 120; i++) { const t = i / 60 - 1; X.push(Math.sign(t) * (Math.abs(t) * 170 + Math.abs(t) ** 3.4 * 620)); } for (let j = 0; j <= 210; j++) { const t = j / 210; Z.push(480 - t * 700 - Math.max(0, t - .72) ** 1.6 * 5200); }
  const p = [], c = [], id = [], n = X.length; for (const z of Z) for (const x of X) { const y = sol(x, z); p.push(x, y, z); const g = fbm(x * .02, z * .02) + .5, t = clamp((y + 4) / 26 + (g - .5) * 1.1, 0, 1), cr = sst(84, 50, Math.hypot(x / 1.25, z + 32)); c.push((.03 + .5 * t * t) * (1 - .6 * cr), (.08 + .52 * t * t) * (1 - .6 * cr), (.42 + .3 * t) * (1 - .6 * cr)); }
  for (let j = 0; j < Z.length - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; id.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(id); g.computeVertexNormals(); const m = new THREE.Mesh(g, MATS); m.receiveShadow = true; scene.add(m);
  const A = new Amas(), F = []; for (let i = 0; i < 95; i++) { A.bouts = []; const x = entre(-260, 260), z = entre(-420, 420); if (Math.hypot(x, z + 32) > 105 && !(z > 250 && Math.abs(x) < 16)) { arbre(A, x, sol(x, z), z, entre(8, 16)); for (const q of A.bouts) F.push([q.x, q.y, q.z, i % 8 + .02 + .96 * alea()]); } } const bois = A.mesh(); scene.add(bois); bois.feuilles = feuillage(F); scene.add(bois.feuilles); return bois;
}
// ---- ce que les gens d'ici ont laissé, du même bois et du même plâtre qu'elle : une clôture qui mène à la colline, des pierres, un éclat de son masque
export function restes(scene) {
  const o = new THREE.Object3D(), L = {}, lisses = [], blocs = [], pose = (n, x, z, dy, ry, rx = 0, rz = 0, s = 1) => { o.position.set(x, sol(x, z) + dy, z); o.rotation.set(rx, ry, rz, 'YXZ'); o.scale.setScalar(s); o.updateMatrix(); const l = L[n += z > 300 ? '|0' : z > 200 ? '|1' : '|2'] || (L[n] = []); l.push(o.matrix.clone()); return [n, l.length - 1]; };
  for (const [z0, z1, c] of [[350, 323, -4.6], [343, 325, 4.9], [285, 236, 5], [262, 214, -5.2], [205, 160, 4.8], [176, 138, -5]]) { let pr = null; for (let z = z0; z > z1; z -= 3) { const x = sentier(z) + c + entre(-.3, .3), trou = alea() < .14; if (trou) { pr = null; continue; } pose('piquet', x, z, 0, entre(0, 6), entre(-.13, .13), entre(-.16, .16), entre(.85, 1.15)); if (pr) { const [px, pz] = pr, y0 = sol(px, pz), y1 = sol(x, z), an = Math.atan2(x - px, z - pz), inc = -Math.atan2(y1 - y0, Math.hypot(x - px, z - pz)); const qui = []; for (const h of [.72, 1.28]) { const q = alea(); if (q < .7) qui.push(pose('lisse', px, pz, h + entre(-.06, .06), an, inc + entre(-.05, .05))); else if (q < .88) qui.push(pose('lisse_cassee', px, pz, h, an, inc)); } if (qui.length) lisses.push({ a: V3(px, y0 + 1, pz), b: V3(x, y1 + 1, z), qui }); } pr = [x, z]; } }
  for (let i = 0; i < 46; i++) { const z = i < 15 ? entre(322, 356) : entre(110, 300), c = (alea() < .5 ? -1 : 1) * (i < 15 ? entre(5, 16) : entre(4, 30)); pose('pierres', sentier(z) + c, z, -.1, entre(0, 6), 0, 0, entre(.5, i < 15 ? 1.3 : 2.4)); }
  for (const q of [[-8.5, 333, -.4, .55, -.32, .16, 1], [17, 246, -.7, -.7, -.5, -.3, 1.5], [-21, 168, -.9, .5, -.25, .35, 1.9]]) { pose('eclat', ...q); blocs.push({ x: q[0], z: q[1], dx: Math.cos(q[3]) * 1.6 * q[6], dz: -Math.sin(q[3]) * 1.6 * q[6], r: 1.1 * q[6], h: 4.4 * q[6] }); }
  for (const q of [[10.5, 334, -.5, .5, 0, 0, 1], [-17, 222, -.9, 1.2, .05, .1, 1.7]]) { pose('madrier', ...q); blocs.push({ x: q[0], z: q[1], dx: Math.sin(q[3]) * 6 * q[6], dz: Math.cos(q[3]) * 6 * q[6], r: 1.4 * q[6], h: 1.5 * q[6] }); }
  const M = {}; Object.entries(L).forEach(([n, l]) => { const m = new THREE.InstancedMesh(GEO[n.split('|')[0]], MATG, l.length); l.forEach((q, i) => m.setMatrixAt(i, q)); m.castShadow = n.endsWith('0'); m.receiveShadow = true; m.computeBoundingSphere(); scene.add(m); M[n] = m; });
  const zero = new THREE.Matrix4().makeScale(0, 0, 0); return { lisses, blocs, casse(l) { l.fini = true; for (const [n, i] of l.qui) { M[n].setMatrixAt(i, zero); M[n].instanceMatrix.needsUpdate = true; } } }; 
}
