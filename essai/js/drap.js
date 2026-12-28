import { THREE, REG, V3, clamp, damp, rnd, peint } from './core.js?v=aecede5c';
import { TYPES, Etre } from './foes.js?v=aecede5c';
import { sol } from './world.js?v=aecede5c';
const L = 1.05, H = 1.75, a = V3(); let G = null;
const geo = () => { if (!G) { G = new THREE.PlaneGeometry(L * 2, H * 2, 12, 18); } return G; };
const mat = () => { const u = { uC: { value: 0 }, uS: { value: rnd(40) } }, m = peint(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), { fixe: 1, brut: 1, voir: .8, uni: u, vHead: 'uniform float uC, uS; varying vec2 vD; varying float vP;',
  vBegin: `vec2 q=position.xy; vD=q; float k=(${H.toFixed(2)}-q.y)/${(H * 2).toFixed(2)}, on=uT*3.1+uS;
    float w=sin(k*5.2-on+q.x*.9)*(.10+.42*k)+sin(k*11.-on*1.9+q.x*2.6+uS)*.10*k+sin(q.x*4.3+uS+k*2.)*.07; vP=w;
    transformed.z+=w-.55*k*k; transformed.x*=1.-.30*k*(.5+.5*sin(on*.7+uS))-.10*(1.-abs(2.*k-1.)); transformed.x+=.22*k*sin(on*.8+1.); transformed.y+=.28*k*k*cos(on*.6);
    float an=k*2.6+q.x*1.7; transformed=mix(transformed,vec3(sin(an*2.3)*.34,transformed.y*.42,cos(an*1.9)*.34),uC);`,
  fHead: 'uniform float uS; varying vec2 vD; varying float vP;',
  frag: `{ vec2 b=vec2(${L.toFixed(2)},${H.toFixed(2)})-abs(vD); float bd=min(b.x,b.y), no=fb(vD*3.1+uS), tr=.94+.06*sin(vD.x*150.)*sin(vD.y*150.)*smoothstep(14.,4.,cd); vec3 li=mix(vec3(.60,.53,.42),vec3(.86,.80,.69),clamp(.55+vP*1.1+(no-.5)*.7,0.,1.)); float t=smoothstep(.32,.55,(vD.y+${H.toFixed(2)})/${(H * 2).toFixed(2)}*.9+(fb(vec2(vD.x*2.3+uS,.4))-.5)*.5-.12); vec3 gu=mix(vec3(.020,.045,.20),vec3(.06,.16,.52),clamp(.5+vP*1.2+(no-.5)*.6,0.,1.)); li=mix(li,gu,t); li*=1.-.30*smoothstep(.075,.055,bd)*step(.045,bd); li=mix(li,vec3(.90,.84,.72),step(.045,bd)*step(bd,.06)*step(.4,fract((b.x<b.y?vD.y:vD.x)*13.))*.8); if(vD.y<-${(H * .8).toFixed(2)}&&fb(vec2(vD.x*7.+uS,vD.y*1.2))*.9>(vD.y+${H.toFixed(2)})*2.2+.42) discard; diffuseColor.rgb=li*tr; }
    { vec3 e1=dFdx(vWp), e2=dFdy(vWp); vec3 f=normalize(cross(e1,e2)); nB=f; }`, bosse: 1,
  fin: 'outgoingLight+=diffuseColor.rgb*pow(max(dot(normalize(vWp-uCam),uSun),0.),2.)*.6;' }); m.emissive = new THREE.Color(0); m.userData.u = u; return m; };
const TOMBE = [];
class Drap extends Etre {
  constructor(j, x, z, c, y) { super(j, x, z, { hp: 16, r: 1.7, hy: 0, xp: 0, camp: c }); this.leger = this.local = true; this.mat.dispose(); this.mat = mat(); this.pos.y = this.y0 = y; this.te = .3; this.inc = rnd(-.35, .35); const m = this.dr = new THREE.Mesh(geo(), this.mat); m.castShadow = true; m.frustumCulled = false; this.g.add(m); }
  maj(dt) { this.base(dt); if (this.et !== 'va' && this.te <= 0) this.et = 'va'; const t = this.t; this.pos.y = this.y0 + Math.sin(t * 1.1) * .8; this.yaw = dampA0(this.yaw, this.av, dt); this.place(1, 1); this.g.rotation.set(-.35 + Math.sin(t * .9) * .22, this.yaw + Math.sin(t * .5) * .5, this.inc + Math.sin(t * .7) * .25, 'YXZ'); if (this.j.h.et !== 'mort' && a.copy(this.j.h.pos).setY(this.j.h.pos.y + 1).distanceTo(this.pos) < 2.3) this.meurt(); }
  meurt() { if (this.mort) return; const j = this.j, h = j.h; this.mort = true; this.hp = 0; this.v = h.vel.clone().multiplyScalar(.45); this.v.y += 3; this.tt = 0; TOMBE.push(this); j.fx.gerbe(this.pos, [0xf4ead2, 0x3a62d8], 7, 5, { l: .6 }); j.snd.ressource(.6); j.vib(12, .3); }
  tombe(dt) { this.tt += dt; const v = this.v, p = this.pos, t = this.tt; v.multiplyScalar(Math.exp(-1.6 * dt)); v.y -= 5 * dt; p.addScaledVector(v, dt); const y = Math.max(1, sol(p.x, p.z)) + .3, u = this.mat.userData.u.uC; if (p.y < y) { p.y = y; v.set(0, 0, 0); } u.value = damp(u.value, t < .5 ? .75 : .25, t < .5 ? 12 : 3, dt); this.g.position.copy(p); this.g.rotation.x += (-1.5 - this.g.rotation.x) * Math.min(1, dt * 1.4); this.g.rotation.z += dt * 1.1 * Math.exp(-t); const s = clamp(3.4 - t, 0, 1); this.g.scale.setScalar(Math.max(.01, s)); if (t > 3.4) this.fini(); }
}
const dampA0 = (y, c, dt) => { let d = (c - y + Math.PI) % (Math.PI * 2); if (d < 0) d += Math.PI * 2; return y + (d - Math.PI) * (1 - Math.exp(-1.2 * dt)); };
if (REG === 1) TYPES.cerf = Drap;
export const tombe = dt => { for (let i = TOMBE.length; i--;) { const d = TOMBE[i]; d.tombe(dt); if (d.tt > 3.4) TOMBE.splice(i, 1); } };
