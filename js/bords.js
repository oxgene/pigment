import { THREE, U, clamp, damp } from './core.js?v=dace168b';
import { sol } from './world.js?v=dace168b';
import { R } from './refuge.js?v=dace168b';

const L = .42, H = 1.8;
const mat = () => new THREE.ShaderMaterial({
  uniforms: { uCam: U.uCam, uA: { value: 0 }, uP: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
  vertexShader: 'attribute vec2 aB; varying vec2 b; varying float d; uniform vec3 uCam; void main(){ b=aB; d=length(position-uCam); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'varying vec2 b; varying float d; uniform float uA,uP; void main(){ float e=abs(b.x); vec3 c=mix(vec3(.06,.86,.76),vec3(1.),step(e,.22)); c=mix(c,vec3(.02,.012,.05),step(.70,e)); float a=.96; if(b.y>.001){ c=mix(vec3(.06,.86,.76),vec3(1.),.25+.5*uP); a=(1.-b.y)*(1.-b.y)*(.42+.4*uP); } c=mix(c,vec3(1.),uP*.5*step(e,.7)); gl_FragColor=vec4(c,a*uA*smoothstep(120.,80.,d));\n#include <colorspace_fragment>\n}'
});
class Ruban {
  constructor(scene, max) { this.max = max; const g = this.g = new THREE.BufferGeometry(); this.p = new Float32Array(max * 24); this.b = new Float32Array(max * 16); const I = []; for (let i = 0; i < max; i++) { const o = i * 8; I.push(o, o + 1, o + 2, o + 2, o + 1, o + 3, o + 4, o + 5, o + 6, o + 6, o + 5, o + 7); } g.setIndex(I); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('aB', new THREE.BufferAttribute(this.b, 2)); this.m = new THREE.Mesh(g, mat()); this.m.frustumCulled = false; this.m.renderOrder = 7; this.m.visible = false; scene.add(this.m); this.u = this.m.material.uniforms; this.n = 0; }
  vide() { this.n = 0; }
  trait(x0, z0, x1, z1) {
    if (this.n >= this.max) return; const l = Math.hypot(x1 - x0, z1 - z0); if (l < .01) return; const nx = -(z1 - z0) / l * L, nz = (x1 - x0) / l * L, P = this.p, B = this.b; let i = this.n * 24, k = this.n * 16; const y = (x, z) => Math.max(sol(x, z), .3) + .16, v = (x, Y, z, s, h) => { P[i++] = x; P[i++] = Y; P[i++] = z; B[k++] = s; B[k++] = h; };
    v(x0 - nx, y(x0 - nx, z0 - nz), z0 - nz, -1, 0); v(x0 + nx, y(x0 + nx, z0 + nz), z0 + nz, 1, 0); v(x1 - nx, y(x1 - nx, z1 - nz), z1 - nz, -1, 0); v(x1 + nx, y(x1 + nx, z1 + nz), z1 + nz, 1, 0);
    const a = y(x0, z0), b = y(x1, z1); v(x0, a, z0, 0, .002); v(x0, a + H, z0, 0, 1); v(x1, b, z1, 0, .002); v(x1, b + H, z1, 0, 1); this.n++;
  }
  pose() { this.g.setDrawRange(0, this.n * 12); this.g.attributes.position.needsUpdate = this.g.attributes.aB.needsUpdate = true; }
}
export class Bords {
  constructor(j) { this.j = j; j.bords = this; this.c = new Map(); this.et = 0; this.ve = 0; this.tE = 0; this.t = 0; this.pu = 0; }
  etat() { const j = this.j, S = j.survie, h = j.h; if (h.et === 'mort') return 0; if (h.refS) return 1; if (this.lant()) return j.nuit > .5 && j.ct.boss.et === 'absente' ? j.ct.V.sur(h.pos) ? 1 : -1 : 0; if (!S || !S.actif || !(j.nuit > .5)) return 0; return S.sauf ? 0 : -1; }
  lant() { const c = this.j.ct; return c && c.V && c.V.lant; }
  cercle(k, x, z, rr, on, dt) { let r = this.c.get(k); if (!r) { if (!on) return; const n = Math.ceil(rr * 4); this.c.set(k, r = new Ruban(this.j.scene, n)); for (let i = 0; i < n; i++) { const a = i / n * 6.28319, b = (i + 1) / n * 6.28319; r.trait(x + Math.sin(a) * rr, z + Math.cos(a) * rr, x + Math.sin(b) * rr, z + Math.cos(b) * rr); } r.pose(); } this.regle(r, on, dt); }
  maj(dt) {
    const j = this.j, h = j.h, p = h.pos; this.pu = damp(this.pu, 0, 3, dt); const l = j.refuge ? j.refuge.l : [];
    for (const s of j.sources) this.cercle(s, s.pos.x, s.pos.z, R, l.includes(s) && Math.hypot(p.x - s.pos.x, p.z - s.pos.z) < 110, dt);
    const V = this.lant(); if (V) for (const q of V) this.cercle(q, q.x, q.z, 13, q.on && j.nuit > .15 && Math.hypot(p.x - q.x, p.z - q.z) < 90, dt);
    const e = this.etat(); if (e === this.et) this.tE = 0; else if ((this.tE += dt) > .2) { this.tE = 0; const o = this.et; this.et = e; if (e === 1) { this.pu = 1; j.fx.gerbe(p, [0x19dcc9, 0xffffff], 10, 4, { h: 3 }); j.snd.goutte(); } else if (e === -1 && o === 1) { this.pu = 1; j.fx.gerbe(p, [0xff2f4b, 0x2a1c34], 10, 4, { h: 3 }); j.snd.mat && j.snd.mat(); } }
  }
  regle(r, on, dt) { const u = r.u; u.uA.value = damp(u.uA.value, on ? 1 : 0, 5, dt); u.uP.value = this.pu; r.m.visible = u.uA.value > .02; }
  hud() {
    const v = this.j.cine || this.j.ecran ? 0 : this.et; if (v === this.vu) return; this.vu = v; let e = this.e; if (!e) { if (!v) return; e = this.e = document.createElement('div'); e.id = 'abri'; e.style.cssText = 'position:absolute;right:calc(127px + var(--sa-right));top:calc(58px + var(--sa-top));width:120px;text-align:center;white-space:nowrap;font:800 13px Syne,sans-serif;pointer-events:none;-webkit-text-stroke:4px #14111c;paint-order:stroke fill;transition:opacity .25s'; document.getElementById('hud').append(e); }
    e.style.opacity = v ? 1 : 0; if (v) { e.textContent = v > 0 ? 'À l’abri' : 'À découvert'; e.style.color = v > 0 ? '#5ff0e0' : '#ff6f82'; }
  }
}
