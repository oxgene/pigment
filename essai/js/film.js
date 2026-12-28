import { THREE, REG, U, GLSL, V3, clamp, sst, damp } from './core.js?v=d24e7203';
import { sol } from './world.js?v=d24e7203';
const NB = 26, a = V3(), COUP = new Set(['bond', 'coupe', 'file', 'frappe', 'gifle']);
export class Film {
  constructor(j) {
    this.j = j; this.L = []; this.an = 0; if (REG !== 1) return; j.film = this; const M = j.monde, ef = M.efface.bind(M), fl = M.fleurit.bind(M);
    M.efface = (x, z, r) => { const n = ef(x, z, r); if (n) { M.eff.pop(); this.pose(x, z, r); } return n; };
    M.fleurit = (x, z, r, ...q) => { const n = fl(x, z, r, ...q); if (this.L.length) this.chasse(x, z, r); return n; };
    const N = 12, P = [], I = []; for (let k = 0; k <= N; k++) for (let i = 0; i <= N; i++) { P.push(i / N * 2 - 1, k / N * 2 - 1, 0); if (i < N && k < N) { const o = k * (N + 1) + i; I.push(o, o + 1, o + N + 2, o, o + N + 2, o + N + 1); } }
    const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); this.aP = new THREE.InstancedBufferAttribute(new Float32Array(NB * 4), 4); this.aK = new THREE.InstancedBufferAttribute(new Float32Array(NB * 3), 3); for (const [k, q] of [['aP', this.aP], ['aK', this.aK]]) { q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, q); } g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, vertexShader: GLSL + 'attribute vec4 aP; attribute vec3 aK; varying vec2 v; varying vec3 k, w; varying float gr; void main(){ v=position.xy*1.25; k=aK; gr=aP.w; vec2 p=aP.xy+v*aP.z; float b=br(p*1.1+gr).g; w=vec3(p.x,hg(p)+soul(p)+.16+.16*b+aK.y*1.5*(.3+b),p.y); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }',
      fragmentShader: GLSL + 'varying vec2 v; varying vec3 k, w; varying float gr; void main(){ float r=length(v), an=atan(v.y,v.x), n1=br(w.xz*.55+gr).g, n2=br(w.xz*2.4+gr*2.).g, R=k.x*(.92+.20*(n1-.5)+.05*sin(an*7.+gr)); float al=smoothstep(R,R-.10,r); if(k.z>0.) al*=smoothstep(k.z-.05,k.z+.03,r+.10*(n1-.5)); /* la déchirure : des trous qui gagnent */ al*=1.-step(n1*.55+n2*.45,k.y*1.05-.02); if(al<.02) discard; float e=.35, hx=br((w.xz+vec2(e,0.))*1.5+gr).g-br(w.xz*1.5+gr).g, hy=br((w.xz+vec2(0.,e))*1.5+gr).g-br(w.xz*1.5+gr).g, pl=clamp((hx*uSun.x+hy*uSun.z)*-3.,-1.,1.); vec3 c=mix(vec3(.72,.77,.95),vec3(1.,.985,.96),.62+.38*pl); /* un linge mouillé : le bord plus épais, le milieu laisse voir */ float bo=smoothstep(R-.34,R-.06,r); al*=mix(.60,.95,bo)*(1.-.35*smoothstep(.58,.74,n2)*(1.-bo)); gl_FragColor=vec4(brumeP(c,w,.5),al);\n#include <colorspace_fragment>\n}' });
    const me = this.me = new THREE.Mesh(g, m); me.frustumCulled = false; me.renderOrder = 5; me.visible = false; j.scene.add(me);
  }
  pose(x, z, r) { for (const o of this.L) if (!o.d && Math.hypot(o.x - x, o.z - z) < o.r * .45) { o.r = Math.max(o.r, r); return; } if (this.L.length >= NB - 1) { const o = this.L.shift(); if (!o.d) this.j.monde.eff.push({ x: o.x, z: o.z, r: o.r, t: 0 }); } this.L.push({ x, z, r, t: 0, d: 0, g: x * .7 + z * .3 }); }
  chasse(x, z, r) { for (const o of this.L) { if (o.d || Math.hypot(o.x - x, o.z - z) > o.r * .85 + r * .7) continue; o.d = .001; if (this.j.h.pos.distanceTo(a.set(o.x, sol(o.x, o.z), o.z)) < 50 && !this.j.muet) { this.j.fx.gerbe(a.setY(a.y + .5), [0xffffff, 0xeaf0ff, 0x19dcc9], 12, 6, { h: 4, l: .7 }); this.j.snd.linge && this.j.snd.linge(); } } }
  maj(dt) {
    if (REG !== 1) return; const j = this.j; // chaque coup d'outil en jette, là où il tombe, si la terre est ouverte
    for (const f of j.foes) { if (f.mort || !f.gra) continue; const e = f.et; if (e !== f.fiE) { if (COUP.has(f.fiE) && j.meneur !== false && f.pos.y - sol(f.pos.x, f.pos.z) < 2.5 && j.monde.vivant(f.pos.x, f.pos.z)) j.peinture.efface(f.pos.x + Math.sin(f.yaw) * 1.2, f.pos.z + Math.cos(f.yaw) * 1.2, 3); f.fiE = e; } }
  }
  hud(dt) {
    if (REG !== 1) return; const L = this.L, j = this.j; let k = 0, n = 0; for (let i = 0; i < L.length; i++) { const o = L[i]; o.t += dt; if (o.d) { o.d += dt; if (o.d > .55) { this.rend(o); continue; } } L[k++] = o; if (n >= NB) continue; this.aP.setXYZW(n, o.x, o.z, o.r, o.g); this.aK.setXYZ(n++, sst(0, .45, o.t), clamp(o.d / .55, 0, 1), 0); } L.length = k;
    const E = j.peinture && j.peinture.ef; if (E) { const q = clamp(1 - E.t / 1.8, 0, 1), c = Math.min(2, j.peinture.st.coups - E.c); if (n < NB) { this.aP.setXYZW(n, E.x, E.z, 7.5, 3); this.aK.setXYZ(n++, 1, c * .27, Math.max(.02, .86 * (1 - q))); } }
    this.g.instanceCount = n; this.me.visible = n > 0; if (n) this.aP.needsUpdate = this.aK.needsUpdate = true;
  }
  rend(o) { const V = this.j.monde.vie, R = Math.max(o.r * .8, 2.3), H = 512; for (let k = Math.max(0, (o.z - R + H) / 4 | 0); k <= Math.min(255, (o.z + R + H) / 4 | 0); k++) for (let i = Math.max(0, (o.x - R + H) / 4 | 0); i <= Math.min(255, (o.x + R + H) / 4 | 0); i++) if (Math.hypot(i * 4 + 2 - H - o.x, k * 4 + 2 - H - o.z) < R) V[k * 256 + i] = 1; }
}
