import { THREE, U, GLSL } from './core.js?v=dace168b';
const N = 14; let H = null;
class Haleine {
  constructor(sc) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.a = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage); this.b = new THREE.InstancedBufferAttribute(new Float32Array(N * 2), 2).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aP', this.a); g.setAttribute('aK', this.b); g.instanceCount = 0; this.L = [];
    const m = this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: 'attribute vec4 aP; attribute vec2 aK; varying vec2 v, k; void main(){ v=position.xy; k=aK; vec4 q=viewMatrix*vec4(aP.xyz,1.); q.xy+=v*aP.w; q.z+=.12; gl_Position=projectionMatrix*q; }',
      fragmentShader: GLSL + 'varying vec2 v, k; void main(){ float n=fb(v*1.7+vec2(k.y*9.,-k.x*1.5)), d=length(v)+(n-.5)*1.1, a=smoothstep(.95,.15,d)*(1.-k.x)*smoothstep(0.,.10,k.x)*.72; if(a<.01) discard; gl_FragColor=vec4(mix(vec3(.80,.84,1.),vec3(1.),n),a);\n#include <colorspace_fragment>\n}' })); m.frustumCulled = false; m.renderOrder = 6; m.visible = false; sc.add(m);
  }
  maj(dt) { const L = this.L; let n = 0; for (const o of L) { o.t += dt / 1.9; if (o.t >= 1) continue; o.v.multiplyScalar(Math.exp(-2.4 * dt)); o.p.addScaledVector(o.v, dt); o.p.y += dt * .16; this.a.setXYZW(n, o.p.x, o.p.y, o.p.z, o.k * (.10 + .34 * Math.sqrt(o.t))); this.b.setXY(n, o.t, o.s); L[n++] = o; } L.length = n; this.m.geometry.instanceCount = n; this.m.visible = n > 0; if (n) this.a.needsUpdate = this.b.needsUpdate = true; }
}
export const souffle = (j, p, d, k = 1) => { H = H || new Haleine(j.scene); if (H.L.length < N) H.L.push({ p: p.clone(), v: d.clone().multiplyScalar(.75 * k), t: 0, k, s: Math.random() }); };
export const souffles = dt => { if (H) H.maj(dt); };
