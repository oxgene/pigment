import { THREE, U, V3, M4, TAU, clamp, damp, merge, petale, GLSL } from './core.js?v=dbecee7b';
import { TYPES } from './foes.js?v=dbecee7b';
import { vif } from './hero.js?v=dbecee7b';
export const Etre = Object.getPrototypeOf(TYPES.masque), OR = 0xffb52e, ROUGE = 0xff1f3d, NOIR = 0x11131a, IVOIRE = 0xf8f0dc, TURQ = 0x12c4b4, JAUNE = 0xffb01f;
export const COUL = [0xffb52e, 0x19dcc9, 0xff5a3c];
export const bx = (w, h, d, x, y, z, c, rx = 0, ry = 0, rz = 0) => ({ g: new THREE.BoxGeometry(w, h, d), m: M4(x, y, z, rx, ry, rz), c });
export const pet = (L, W, ga, s, x, y, z, rx, ry, rz, c) => ({ g: petale(L, W, ga, s), m: M4(x, y, z, rx, ry, rz), c });
export const tour = (pts, n, c, m, cf) => ({ g: new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n), c, m, cf });
export const tube = (pts, r, c, seg = 10, n = 5) => ({ g: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V3(...p))), seg, r, n), c });
let matD; export const matDecor = () => matD || (matD = vif({}, { fixe: 1, rim: '.42,.30,.10', fin: 'outgoingLight+=vec3(1.,.50,.12)*uNuit*smoothstep(.35,.62,vColor.r-vColor.b)*(1.1+.25*sin(uT*1.7+floor(vWp.x*.2)*2.1+floor(vWp.z*.2)));' }));
const a = V3(), b = V3(), c = V3(), M = new THREE.Matrix4();
import { SIGNE } from './signe-sol.js?v=dbecee7b';
export class Marques {
  constructor(scene) {
    const mat = () => new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 }, uC: { value: new THREE.Color() }, uD: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 v, s; void main(){ v=uv; s=vec2(length(modelMatrix[0].xyz),length(modelMatrix[2].xyz)); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec2 v, s; uniform float uK,uD; uniform vec3 uC; ' + SIGNE + ' void main(){ if(uD>.5){ float r=length(v-.5)*2.; if(r>1.) discard; gl_FragColor=signeSol(uC,(1.-r)*s.x*.5,r,uK,s.x*.5,s.x*.5); } else { gl_FragColor=signeSol(uC,(.5-abs(v.x-.5))*s.x,v.y,uK,s.y,s.x*.5); gl_FragColor.a*=smoothstep(0.,.04,v.y)*smoothstep(1.,.9,v.y); }\n#include <colorspace_fragment>\n}' });
    const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); this.l = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(g, mat()); m.visible = false; m.renderOrder = 8; m.frustumCulled = false; scene.add(m); return { m, t: 0, T: 1 }; });
  }
  prend(T, col, disque) { const e = this.l.find(q => q.t <= 0) || this.l[0]; e.t = e.T = T; e.m.material.uniforms.uC.value.set(col); e.m.material.uniforms.uD.value = disque ? 1 : 0; e.m.visible = true; return e; }
  trait(A, B, larg, col, T) { const e = this.prend(T, col, 0); this.pose(e, A, B, larg); return e; }
  pose(e, A, B, larg) { a.subVectors(B, A); const L = a.length() || 1; a.divideScalar(L); b.subVectors(U.uCam.value, A).cross(a).normalize(); if (b.lengthSq() < .1) b.set(1, 0, 0); c.crossVectors(a, b); e.m.position.copy(A).lerp(B, .5); e.m.quaternion.setFromRotationMatrix(M.makeBasis(b, c, a.negate())); e.m.scale.set(larg, 1, L); }
  disque(x, y, z, r, col, T) { const e = this.prend(T, col, 1); e.m.position.set(x, y, z); e.m.quaternion.identity(); e.m.scale.set(r * 2, 1, r * 2); return e; }
  maj(dt) { for (const e of this.l) if (e.t > 0) { e.t -= dt; e.m.material.uniforms.uK.value = clamp(1 - e.t / e.T, 0, 1); if (e.t <= 0) e.m.visible = false; } }
}
export function annonce(f, or) { const j = f.j, o = f.centre(V3()); f.teinte = or ? 1 : 0; j.fx.gerbe(o, [0xffffff, or ? OR : ROUGE], 9, 7, { l: .45, g: 0, s: 1.3 }); if (or) { j.snd.pret(); } j.de(f.pos).arme(or); j.fx.annonce(f, or, f.te); }
export function porte(j, h, n, pos, or) { if (h !== j.h) return false; return h.blesse(n, pos, { or: !!or, parable: !!or, rouge: !or }); }
export function vivants(j) { return j.joueurs().filter(h => h.et !== 'mort'); }
export const HAUT = V3(0, 1, 0);
export { THREE, U, V3, M4, TAU, clamp, damp, merge, petale, GLSL, TYPES, vif };
