import { THREE, sst } from './core.js?v=dace168b';
import { vif } from './hero.js?v=dace168b';
const L = 4.4, W = 1.25, large = t => Math.pow(Math.max(Math.sin(Math.PI * Math.pow(t, 1.55)), 0), .8) * W;
export function geoPetale(n = 18, m = 6) {
  const P = [], I = []; for (let i = 0; i <= n; i++) { const t = i / n, w = large(t) + (i < 1 ? .04 : 0), z = -.26 * Math.sin(t * Math.PI * .9) * L; for (let k = 0; k <= m; k++) { const s = k / m * 2 - 1; P.push(s * w, t * L, z + w * (.42 * s * s - .07 * Math.exp(-s * s * 30)) + .05 * Math.abs(s) * Math.sin(t * 17) * sst(.5, 1, Math.abs(s))); if (i && k) { const b = i * (m + 1) + k, a = b - m - 1; I.push(a - 1, a, b, a - 1, b, b - 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(P.length).fill(1), 3)); return g;
}
export const matPetale = () => vif({}, { fixe: 1, rim: '.10,.05,.10', vHead: 'varying vec3 vPp;', fHead: 'varying vec3 vPp;', vBegin: 'vPp=position;',
  frag: `float tt=clamp(vPp.y/${L.toFixed(1)},0.,1.), wl=${W.toFixed(2)}*pow(max(sin(3.14159*pow(tt,1.55)),.0004),.8)+.012, ss=clamp(abs(vPp.x)/wl,0.,1.), fx=max(fwidth(tt*8.),.02);
    float ba=wl-abs(vPp.x), ce=smoothstep(.055+fwidth(vPp.x),.02,abs(vPp.x)+tt*.02), vq=abs(fract(tt*8.-ss*1.5-.25*ss*ss)-.5), ve=smoothstep(.05+fx,.05,.5-vq)*(1.-ss*.45)*smoothstep(.10,.2,tt)*smoothstep(1.,.9,tt), fi=br(vec2(vPp.x*9.,vPp.y*.9)).g;
    vec3 pc=mix(vec3(.86,.07,.30),vec3(.93,.38,.60),smoothstep(.04,.30,tt)); pc=mix(pc,vec3(.80,.72,.86),smoothstep(.24,.62,tt+(fi-.5)*.22-ss*.05)); pc=mix(pc,vec3(.66,.60,.93),smoothstep(.70,1.,tt)*.55+smoothstep(.55,1.,ss)*.22);
    pc*=.90+.20*fi; pc=mix(pc,vec3(.80,.16,.42),max(ce*.85,ve*.62)*(1.-tt*.35)); pc=mix(pc,vec3(.30,.07,.30),smoothstep(.075+fwidth(vPp.x),.045,ba)*smoothstep(.06,.14,tt)*.9);
    pc*=mix(.42,1.,smoothstep(.0,.34,tt))*mix(1.,.80,smoothstep(.55,1.,ss)*smoothstep(.65,.2,tt)); diffuseColor.rgb=pc;`,
  fin: 'float Lq=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)); if(Lq>.50) outgoingLight*=(.50+.38*(1.-exp(-(Lq-.50)/.9)))/Lq;' });
