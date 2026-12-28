import { THREE, U, GLSL } from './core.js?v=f2f5a963';
export const LAMPE = `
        float s=acos(clamp(dot(v,uSun),-1.,1.)); vec3 a=normalize(cross(uSun,vec3(0,1,0))), b=cross(uSun,a); float an=atan(dot(v,b),dot(v,a));
        float ray=fb(vec2(an*2.2+3.,uT*.05))*.6+fb(vec2(an*5.1,uT*.07+9.))*.4, vac=.93+.07*sin(uT*1.9)*sin(uT*.73+1.); c+=vec3(1.,.60,.50)*(exp(-s*5.)*.46*vac+exp(-s*2.6)*smoothstep(.46,.66,ray)*.28)*jo+vec3(.55,.20,.07)*exp(-s*13.)*.22*uNuit*vac;
        if(s<.33){ vec2 p=vec2(dot(v,a),-dot(v,b))/1.22; float r=length(p), e=.0013, ap=atan(p.x,p.y);
          vec3 fer=mix(mix(vec3(.060,.048,.052),hz,.20),vec3(.006,.008,.018),uNuit), bord=mix(vec3(.95,.62,.34),vec3(.20,.09,.05),uNuit);
          float fe=abs(sin(ap*6.)), R0=.1050+.0135*fe, R1=.0820+.0110*fe, R2=.0535+.0085*fe, R3=.0310;
          if(r<R0+.004){ float ba=r<R3?0.:r<R2?1.:r<R1?2.:3., su=fb(p*36.+ba*7.), ve2=fb(vec2(ap*19.,r*60.)), ph=h21(vec2(floor(ap/.5236),ba+2.));
            vec3 ve=ba<.5?vec3(1.,.97,.84):ba<1.5?vec3(1.,.72,.18):ba<2.5?vec3(1.,.33,.53):vec3(1.,.91,.88);
            ve*=(.84+.30*su)*mix(1.,.80,step(.74,ph))*(.84+.20*fe)*(.90+.2*ve2)*(1.+.30*exp(-r*24.)*vac)*mix(1.08,.92,smoothstep(.45,1.,r/R0)); ve+=vec3(.20,.17,.16)*smoothstep(.007,.0,abs(length(p-vec2(-.006,.008))-.088))*smoothstep(.35,.95,dot(normalize(p+1e-5),vec2(-.70,.71)))*(.4+.9*fe); /* le verre est bombé */ /* verre soufflé, panneaux inégaux, plus clair vers la flamme */
            ve=mix(ve,vec3(1.,.99,.94)*1.1,smoothstep(1.,.15,length(vec2(p.x*(1.+1.4*smoothstep(-.01,.03,p.y)),(p.y-.004)*.72)+(vec2(fb(vec2(p.y*50.,uT*1.1)),0.)-.5)*.007)/.027));
            vec3 nu=ve*vec3(.050,.052,.105)+vec3(.30,.35,.52)*smoothstep(.010,.0,R0-r)*.55+vec3(1.,.40,.10)*(exp(-r*r*1900.)*1.25+exp(-r*30.)*.20)*vac; ve=mix(ve,nu,uNuit);
            float pl=step(R3,r)*(1.-smoothstep(.0006,.0006+e,r*asin(fe)/6.)); pl=max(pl,1.-smoothstep(.0008,.0008+e,min(abs(r-R3),min(abs(r-R2),abs(r-R1))))); ve=mix(ve,fer*1.3,pl*.80);
            float ca0=step(R3,r)*(1.-smoothstep(.0016,.0016+e,r*asin(abs(sin(ap*3.)))/3.)); ca0=max(ca0,1.-smoothstep(.0013,.0013+e,min(abs(r-.0690),abs(r-.1000)))); ve=mix(ve,fer+bord*.14,ca0*.93); c=mix(c,ve,1.-smoothstep(R0-e,R0,r)); c=mix(c,fer+bord*.12,1.-smoothstep(.0015,.0015+e,abs(r-R0))); }
          vec2 h=vec2(p.x,p.y-.034), k=vec2(p.x,p.y+.019);
          float ca=smoothstep(e,-e,max(abs(h.x)-mix(.128,.036,clamp((h.y-.074)/.062,0.,1.))-.006*step(h.y,.080),max(.068-h.y-h.x*h.x*.9,h.y-.137))); ca=max(ca,smoothstep(e,-e,max(abs(h.x)-.030,max(.13-h.y,h.y-.186)))); ca=max(ca,smoothstep(e,-e,max(abs(h.x)-.039,abs(h.y-.158)-.0052))); ca=max(ca,smoothstep(e,-e,max(abs(k.x)-mix(.018,.046,clamp((k.y+.128)/.030,0.,1.)),max(-.128-k.y,k.y+.094))));
          float ev=step(.106,h.y)*step(h.y,.116)*step(.35,abs(fract(h.x*34.)-.5)*1.6-.1)*step(abs(h.x),.062); vec3 to=fer*(.75+.7*fb(vec2(h.x*70.,h.y*22.)))+bord*(.34*smoothstep(.082,.068,h.y)*step(0.,h.y)+.10*smoothstep(-.09,-.10,k.y)); to=mix(to,bord*1.05,ev*.85); c=mix(c,to,ca);
          vec2 fu=vec2(h.x-.05-(h.y-.10)*1.4,h.y-.10); float fm=fb(vec2(h.x*24.-uT*.10,h.y*34.-uT*.16)); c=mix(c,mix(vec3(.20,.17,.19),hz,.45)*(1.-uNuit*.9),smoothstep(.40,.72,fm)*smoothstep(.0,.03,fu.y)*smoothstep(.15,.05,fu.y)*smoothstep(.055+fu.y*.5,.0,abs(fu.x))*.55); }`;

export const LAMPE2 = `
        float s=acos(clamp(dot(v,uSun),-1.,1.)); vec3 a=normalize(cross(uSun,vec3(0,1,0))), b=cross(uSun,a); float an=atan(dot(v,b),dot(v,a));
        float ray=fb(vec2(an*2.2+3.,uT*.05))*.6+fb(vec2(an*5.1,uT*.07+9.))*.4, vac=.94+.06*sin(uT*1.9)*sin(uT*.73+1.); c+=vec3(1.,.30,.16)*(exp(-s*4.)*.50*vac+exp(-s*2.2)*smoothstep(.46,.66,ray)*.22)*jo+vec3(.60,.13,.05)*exp(-s*8.)*.26*uNuit*vac;
        if(s<.50){ vec2 p=vec2(dot(v,a),-dot(v,b))/1.95; vec2 bu=vec2(fb(p*13.+vec2(uT*.05,-uT*.11)),fb(p*13.+vec2(7.,-uT*.13)))-.5; p+=bu*.011; float r=length(p), ap=atan(p.x,p.y), E=.0085;
          float fe=abs(sin(ap*6.)), R0=.1050+.0135*fe, R1=.0820+.0110*fe, R2=.0535+.0085*fe; vec3 br0=mix(hz,vec3(.42,.05,.05),.45);
          vec3 ve=mix(vec3(1.,.90,.66),vec3(1.,.50,.13),smoothstep(.031-E,.031+E,r)); ve=mix(ve,vec3(.95,.13,.15),smoothstep(R2-E,R2+E,r)); ve=mix(ve,vec3(1.,.55,.42),smoothstep(R1-E,R1+E,r)); ve*=(.82+.22*fe)*(1.+.35*exp(-r*26.)*vac); ve=mix(ve,vec3(1.,.95,.80)*1.1,smoothstep(.030,.004,length(p*vec2(1.,.8))));
          ve=mix(ve,ve*vec3(.10,.05,.07)+vec3(.50,.16,.12)*smoothstep(.014,.0,R0-r)*.4+vec3(1.,.30,.07)*(exp(-r*r*1500.)*1.1+exp(-r*26.)*.22)*vac,uNuit);
          vec3 fer=mix(vec3(.16,.020,.030),vec3(.020,.004,.008),uNuit); float pl=1.-smoothstep(.0,.0052,r*asin(fe)/6.), ca=1.-smoothstep(.0,.0058,min(r*asin(abs(sin(ap*3.)))/3.,min(abs(r-.0690),abs(r-.1000)))); ve=mix(ve,fer,smoothstep(.024,.036,r)*max(pl*.34,ca*.50)); c=mix(c,ve,smoothstep(E,-E,r-R0)*.94);
          vec2 h=vec2(p.x,p.y-.034); float ch=smoothstep(E,-E,max(abs(h.x)-mix(.128,.036,clamp((h.y-.074)/.062,0.,1.)),max(.070-h.y-h.x*h.x*.9,h.y-.137))); ch=max(ch,smoothstep(E,-E,max(abs(h.x)-.030,max(.13-h.y,h.y-.186)))); ch=max(ch,smoothstep(E,-E,max(abs(p.x)-mix(.018,.046,clamp((p.y+.147)/.030,0.,1.)),max(-.147-p.y,p.y+.113)))); c=mix(c,mix(fer,br0,.22)+vec3(.55,.16,.06)*smoothstep(.088,.066,h.y)*step(0.,h.y)*.5*jo,ch*.86);
          float nb=fb(vec2(p.x*7.+uT*.02,p.y*12.-uT*.07)), nc=fb(p*24.+vec2(0.,-uT*.12)); c=mix(c,mix(br0,vec3(1.,.42,.28),.35*jo),smoothstep(.40,.72,nb*.7+nc*.3)*mix(.62,.40,uNuit)*smoothstep(.255,.13,length(p))); }`;

const COURBE = `uniform vec3 uSun, uCam; varying vec2 v; varying vec3 w, nn; varying float vb;
      vec3 A,B,C,D; vec3 cu(float t){ float k=1.-t; return A*k*k*k+3.*B*k*k*t+3.*C*k*t*t+D*t*t*t; }
      vec3 q,x,y; vec3 pose(float s){ vec3 h=normalize(vec3(0.,1.,0.)-uSun*uSun.y); D=uCam+normalize(uSun+h*.262)*1500.; C=D+h*430.+vec3(150.,150.,0.); A=vec3(210.,-60.,-1150.); B=vec3(330.,980.,-1330.); q=normalize(cu(min(1.,s+.004))-cu(max(0.,s-.004))); x=normalize(cross(q,vec3(.25,.1,1.))); y=cross(q,x); return cu(s); }`;
const FLEUVE = `vec3 fleuve(float a, float m, out float fil){ a*=46.; float n=fb(vec2(a*.6,m*3.)); fil=smoothstep(.075,.0,abs(fract(a*.25+n*.7)-.5)); vec3 c=mix(vec3(.02,.03,.22),vec3(.06,.10,.85),n)+vec3(.55,.70,1.)*fil*(.55+.45*sin(m*30.-uT*1.2+floor(a*.25)*2.)); vec2 g=vec2(a*.9,m*26.-uT*.30), id=floor(g), f=fract(g)-.5; float go=smoothstep(.16,.1,length(f*vec2(1.6,.8)+vec2(0.,f.x*f.x)))*step(.78,h21(id)); fil=max(fil,go); return mix(c,vec3(.95,.97,1.),go); } `;
const nappe = (n, l) => { const P = [], I = []; for (let i = 0; i <= n; i++) for (let k = 0; k <= l; k++) { P.push(i / n, k / l, 0); if (i && k) { const o = i * (l + 1) + k; I.push(o - l - 2, o - 1, o - l - 1, o - 1, o, o - l - 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); return g; };
export function conduit(scene) {
  const m = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: COURBE + `
      void main(){ float s=position.x; vec3 p=pose(s); float r=mix(58.,41.,smoothstep(0.,.8,s))+70.*pow(1.-s,14.);
        float no=s*31., f=fract(no), co=smoothstep(.0,.02,f)*smoothstep(.17,.14,f), pa=step(mod(floor(no),5.),.5)*step(no,24.); r*=1.+co*(.10+.26*pa); r*=1.-.035*sin(floor(no)*4.1)*(1.-co); vb=co*(1.+pa);
        /* seule la moitié tournée vers l'œil se dessine */ vec3 oe=uCam-p; float an=mod(atan(dot(oe,y),dot(oe,x))-1.5708,6.2832)-4.7124+(position.y-.5)*3.36; nn=x*cos(an)+y*sin(an); w=p+nn*r; v=vec2(s,an/6.2832+1.); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: GLSL + FLEUVE + `varying vec2 v; varying vec3 w, nn; varying float vb; void main(){ vec3 N=normalize(nn), vd=normalize(w-uCam); float no=v.x*31., tr=floor(no), l=fract(no), h1=h21(vec2(tr,3.)), jo=1.-uNuit; vec2 q=vec2(v.y*16.,no*2.2);
        float g1=fb(q*.7), cou=fb(vec2(v.y*46.,no*.75+tr*3.)), so=fb(vec2(v.y*9.,no*.33));
        vec3 c=mix(vec3(.050,.040,.044),vec3(.215,.165,.145),smoothstep(.28,.72,g1*.6+h1*.45)); c=mix(c,vec3(.27,.115,.062),smoothstep(.50,.72,cou)*.72); c*=1.-.55*smoothstep(.46,.68,so); c=mix(c,vec3(.17,.23,.215),step(.86,h1)*.55); /* un tronçon remplacé */
        float pl=step(.90,h21(floor(vec2(v.y*9.,no*3.))+7.)); vec2 pf=fract(vec2(v.y*9.,no*3.)); c=mix(c,mix(vec3(.10,.085,.085),vec3(.25,.21,.19),g1),pl*step(max(abs(pf.x-.5),abs(pf.y-.5)),.40)); c*=1.-.7*step(.965,l)-.35*smoothstep(.17,.20,l)*smoothstep(.30,.20,l); /* des tôles rapiécées, l'ombre sous chaque collier */
        c=mix(c,c*1.5+.02,min(vb,1.)*.6); float ri=min(vb,1.)*smoothstep(.10,.05,length(vec2(abs(fract(v.y*26.)-.5),(l-.085)*7.))); c*=1.+1.6*ri;
        vec3 L=normalize(uSun*.55+vec3(.0,.45,.55)); float di=clamp(dot(N,L)*.62+.38,0.,1.), re=pow(max(0.,dot(N,normalize(uSun+vec3(0.,.2,0.)))),2.); c*=mix(vec3(.42,.44,.58),vec3(1.75,1.58,1.42),di); c+=vec3(.52,.30,.17)*re*.26*jo*smoothstep(.35,1.,v.x);
        float fe=step(mod(tr,2.),.5)*step(.32,l)*step(l,.88)*smoothstep(.40,.32,abs(fract(v.y*9.)-.5)), ce=.72+.030*sin(v.x*52.)+(fb(vec2(v.x*34.,2.))-.5)*.07, la=.105*smoothstep(.012,.05,v.x)*smoothstep(.262,.17,v.x)+(fb(vec2(v.y*34.,v.x*120.))-.5)*.035, bo=la-abs(v.y-ce), de=smoothstep(-.001,.002,bo)*step(.012,v.x)*step(v.x,.262), fil; vec3 fl=fleuve(v.y,v.x*2.6,fil); fl*=mix(.72,1.12,smoothstep(.0,.05,bo)*de+fe); c=mix(c,c*.35,smoothstep(-.022,-.002,bo)*(1.-de)*step(v.x,.262)*step(.012,v.x)*.8); float ou=max(fe,de); c=mix(c,fl,ou); c+=vec3(.10,.16,.55)*(1.-ou)*smoothstep(-.05,.0,bo)*step(v.x,.262)*.5;
        float d=length(w-uCam); vec3 hz=horizon(vd); c=mix(c,vec3(.010,.014,.036),uNuit*.82*(1.-ou)); float br=mix(.50,.34,smoothstep(.0,.35,v.x)); br*=mix(1.,.62,ou); br+=.42*smoothstep(.10,.0,v.x+(fb(vec2(w.x*.012,w.y*.02))-.5)*.10); c=mix(c,hz,clamp(br,0.,1.)*mix(1.,.50,uNuit)); gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }` });
  const f = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, transparent: true, depthWrite: false, vertexShader: COURBE + `
      void main(){ float u=position.x, an=position.y*6.2832; vec3 p=pose(mix(.165,.330,u)); float r=60.+290.*pow(u,3.2)*(1.+.20*sin(an*3.+1.)+.10*sin(an*7.)); nn=x*cos(an)+y*sin(an); w=p+nn*r+vec3(0.,1.,0.)*u*u*(34.*sin(an*5.)); vb=0.; v=vec2(u,position.y); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: GLSL + FLEUVE + `varying vec2 v; varying vec3 w, nn; varying float vb; void main(){ float u=v.x, k=v.y*13.+.35*(fb(vec2(v.y*13.,u*3.))-.5)*smoothstep(.1,.6,u), id=mod(floor(k),13.), h1=h21(vec2(id,5.)), f=abs(fract(k)-.5), la=mix(.52,.085,smoothstep(.0,.46,u))*(.65+.7*h1)*smoothstep(.62+.38*h1,.40+.3*h1,u), fil;
        float fer=smoothstep(-.012,.012,la-f+(fb(vec2(v.y*70.,u*26.))-.5)*.07)*step(u,.60+.38*h1); vec3 c=fleuve(v.y,.60+u*.9,fil), h=horizon(normalize(w-uCam)); float k2=v.y*26.+.9*(fb(vec2(v.y*26.,u*4.+2.))-.5)*u, h2=h21(vec2(mod(floor(k2),26.),9.)), ra=smoothstep(1.,.35,abs(fract(k2)-.5)/(.40*(1.-u)*(.5+.6*h2)+.035))*step(u,.55+.45*h2); c=mix(c,mix(vec3(.16,.26,.98),vec3(.80,.90,1.),.35+.65*fil),ra*.75); fil=max(fil,ra);
        float al=mix(1.,.10+.90*fil,smoothstep(.10,.62,u))*(1.-smoothstep(.70,1.,u)); c=mix(c,h,.14*(1.-.45*uNuit));
        vec3 t=mix(vec3(.060,.046,.048),vec3(.235,.150,.115),fb(vec2(v.y*60.,u*9.)))*mix(.65,1.5,clamp(dot(normalize(nn),normalize(vec3(.2,.5,.7)))*.6+.4,0.,1.)); t=mix(t,vec3(.010,.014,.036),uNuit*.8); t=mix(t,h,.36*(1.-.5*uNuit)); gl_FragColor=vec4(mix(c,t,fer),max(al,fer));
        #include <colorspace_fragment>
      }` });
  const o = new THREE.Mesh(nappe(124, 7), m), b = new THREE.Mesh(nappe(18, 30), f); for (const z of [o, b]) { z.frustumCulled = false; z.renderOrder = -5; } b.renderOrder = -4.9; o.add(b); scene.add(o); return o;
}
