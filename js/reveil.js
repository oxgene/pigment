import { THREE, REG, U, V3, M4, SUN, clamp, lerp, sst, merge, seeded, peint } from './core.js?v=e5fe7ca5';
import { sol } from './world.js?v=e5fe7ca5';
import { MU } from './musique.js?v=e5fe7ca5';
export const DUREE = 9.6;
const a = V3(), b = V3(), BORD = [[53, 0], [47, 11], [56, 21], [49, 33], [58, 45], [46, 56], [53, 68], [45, 80], [51, 90], [47, 100]];
function creux(R, L, n, haut, fond, gr) { const r = seeded(gr), P = [{ g: new THREE.CircleGeometry(1, 18).rotateX(-Math.PI / 2), m: M4(0, .05, 0, 0, 0, 0, R, 1, L), c: fond }]; for (let i = 0; i < n; i++) { const t = i / n * 6.2832 + r() * .25, s = .7 + r() * .6, g = new THREE.CylinderGeometry(.42 * s, .5 * s, .1, 5, 1); P.push({ g, m: M4(Math.cos(t) * (R + .12), .06 + haut * s * .5, Math.sin(t) * (L + .12), Math.sin(t) * -haut * 1.3, r() * 3, Math.cos(t) * haut * 1.3), c: i % 3 ? 0xf3ecdd : 0xdfe3f2 }); } return merge(P); }

export class Reveil {
  constructor(j) { this.j = j; this.on = false; this.t = 0; }
  sauve(S) { if (this.vu) S.rev = 1; }
  charge(S) { if (S.rev) this.vu = 1; }
  monte() {
    const j = this.j, h = j.h, D = j.dogu; this.on = true; this.t = 0; this.pas = {}; this.vu = 1; j.rendu && j.rendu.coupe(.3, .26); MU.retient(6); this.n0 = j.nuit || 0; j.nuit = 1; U.uNuit.value = 1;
    const x = this.x = h.pos.x, z = this.z = h.pos.z, y = this.y = sol(x, z); h.et = 'mort';
    this.dx = x + .35; this.dz = z - 1.75; D.pos.set(this.dx, sol(this.dx, this.dz), this.dz); D.yaw = 0;
    const m = peint(new THREE.MeshLambertMaterial({ vertexColors: true }), { fixe: 1, brut: 1, voir: 0 }), g = this.g = new THREE.Group(), p = new THREE.Mesh(creux(1.05, 1.5, 15, .75, 0x141a4a, 5), m), q = new THREE.Mesh(creux(.75, .95, 9, .16, 0x8fa0d8, 9), m); p.position.set(x, y, z); q.position.set(this.dx + 1.5, sol(this.dx + 1.5, this.dz - .5), this.dz - .5); p.receiveShadow = q.receiveShadow = p.castShadow = true; g.add(p, q); j.scene.add(g); this.p = p;
    const k = document.createElement('canvas'); k.width = 512; k.height = 300; const c = k.getContext('2d'); c.fillStyle = '#f4ead2'; c.beginPath(); c.moveTo(46, 6); c.lineTo(466, 6); c.lineTo(506, 46); c.lineTo(506, 294); c.lineTo(6, 294); c.lineTo(6, 46); c.closePath(); c.fill(); c.lineWidth = 7; c.strokeStyle = '#3a2417'; c.stroke(); c.fillStyle = '#3a2417'; c.beginPath(); c.arc(256, 32, 13, 0, 7); c.fill(); c.textAlign = 'center'; c.font = '700 62px Syne, Georgia, serif'; c.fillText('Pour Oriane,', 256, 112, 430); c.fillText('à la Lampe.', 256, 178, 430); c.font = '500 37px Syne, Georgia, serif'; c.fillStyle = '#a3252f'; c.fillText('À remettre le soir même.', 256, 250, 430);
    const t = this.tx = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const e = this.et = new THREE.Group(), f = new THREE.Mesh(new THREE.PlaneGeometry(.62, .363), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, fog: false })), l = new THREE.Mesh(merge([-1, 1].map(s => ({ g: new THREE.CylinderGeometry(.011, .011, .34, 4), m: M4(s * .09, .29, -.02, 0, 0, -s * .55), c: 0x3a2417 }))), m); f.renderOrder = 2; e.add(f, l); e.position.set(0, -.20, .62); D.c.add(e);
    const V = this.v = document.createElement('div'); V.className = 'plein'; V.style.cssText = 'overflow:hidden;z-index:5'; const pt = BORD.map(q => q.join(',')).join(' '); V.innerHTML = [-1, 1].map(s => `<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><polygon points="${s < 0 ? '-90,0 ' + pt + ' -90,100' : '190,0 ' + pt + ' 190,100'}" fill="#04040b"/><polyline points="${pt}" fill="none" stroke="#dfe8ff" stroke-width="0" vector-effect="non-scaling-stroke" stroke-linejoin="bevel"/></svg>`).join(''); document.getElementById('sc').appendChild(V); this.m = [...V.children];
  }
  finit() { const j = this.j, D = j.dogu; this.on = false; if (j.h.et === 'mort' && j.h.hp > 0) { j.h.aterre = 0; j.h.et = 'sol'; } j.nuit = this.n0; j.scene.remove(this.g); this.g.children.forEach(o => o.geometry.dispose()); j.h.deplie = 0; D.c.remove(this.et); this.et.children.forEach(o => o.geometry.dispose()); this.et.children[0].material.dispose(); this.tx.dispose(); this.v.remove(); j.h.g.visible = true; j.vu && j.vu.sauve && j.vu.sauve(); }
  une(n, t) { return !this.pas[n] && this.t >= t && (this.pas[n] = 1); }
  hud(dt) {
    const j = this.j; if (REG !== 1) return; if (j.cine !== 'intro') { if (this.on) this.finit(); return; } if (!this.on) this.monte();
    const t = this.t += dt, h = j.h, D = j.dogu, cam = j.cam, s = j.snd, x = this.x, y = this.y, z = this.z;
    if (this.une('fis', 1)) s.craque(.7); const G = [1.55, 2.05, 2.5, 2.9]; G.forEach((q, i) => { if (this.une('g' + i, q)) { s.gratte(.6 + i * .2); j.fx.gerbe(a.set(this.dx - .2, y + .35, this.dz + .8), [0xffffff, 0xf3ecdd, 0xdfe3f2], 7, 3, { l: .6, s: .5, h: 2 }); if (i > 1) s.craque(.4 + i * .15); } });
    const og = sst(1, 1.12, t) * .5 + G.reduce((q, d, i) => q + sst(d, d + .1, t) * (1.1 + i * .7), 0), ov = sst(3.1, 3.65, t) * 95; this.m.forEach((q, i) => { q.style.transform = `translate(${(i ? 1 : -1) * (og + ov)}%,${(i ? 1 : -1) * og * .25}%)`; q.lastChild.setAttribute('stroke-width', t < 1 ? 0 : 3); }); this.v.style.display = t > 3.7 ? 'none' : '';
    const gr = Math.min(...G.map(q => Math.abs(t - q - .02))), pa = t < 3.2 ? sst(.32, 0, gr) : 0, rc = sst(3.3, 4.2, t); D.g.visible = true; D.g.position.set(this.dx, sol(this.dx, this.dz - rc * .7), this.dz - rc * .7); D.g.rotation.y = lerp(0, -.12, rc); D.g.scale.setScalar(1); D.c.position.y = 1 - .28 * (1 - rc); D.c.rotation.x = .28 * (1 - rc); D.te.rotation.set(.12 * (1 - rc) - .1 * rc + Math.sin(t * 1.7) * .03, Math.sin(t * 1.1) * .06, 0); D.l.forEach((l, i) => l.rotation.x = i === 0 ? lerp(-1.5, -.45, pa) * (1 - rc) : i === 1 ? -.35 * (1 - rc) : 0); D.q.rotation.set(.15, Math.sin(t * 3) * .3 * rc, 0); if (D.si) D.si.visible = false; this.et.rotation.set(-D.c.rotation.x, 0, Math.sin(t * 2.1) * .05);
    if (this.une('leve', 4.15)) { h.aterre = 0; h.et = 'sol'; h.surSol = true; s.pose(.7); j.fx.gerbe(a.set(x, y + .4, z), [0xffffff, 0xf3ecdd], 16, 4, { l: .9 }); }
    const jo = sst(7.75, 8.7, t); j.nuit = U.uNuit.value = t > 3.95 && t < 7.75 ? .55 : 1 - jo; if (this.une('lampe', 7.75)) s.source();
    h.deplie = sst(4.3, 4.6, t) * (1 - sst(7.9, 8.6, t)); /* elle ouvre ses ailes : le dos de la toile rouge se voit une fois en entier */ h.g.visible = t > 3.95; this.et.visible = t > 3.95; this.p.visible = t > 3.95 && (t < 6.2 || t > 7.75); /* rien entre l'œil et la patte, ni entre l'œil et l'étiquette */ let f = 56;
    if (t < 3.95) { cam.position.set(x - .75, y + .32, z - .1); b.set(this.dx - .1, y + .82, this.dz + .35); f = 58; }
    else if (t < 6.2) { const k = sst(3.9, 6.2, t); const q = sst(4.3, 5, t); cam.position.set(x + lerp(3.0, 1.35, q), y + lerp(1.25, 2.0, q), z + lerp(2.8, 3.5 - .35 * k, q)); b.set(x + lerp(-.1, .75, q), y + lerp(.8, 1.75, q), z - .4); f = 50; }
    else if (t < 7.75) { const k = sst(6.2, 7.75, t); this.et.getWorldPosition(a); cam.position.set(a.x + .12, a.y + .12, a.z + lerp(1.55, 1.3, k)); b.set(a.x, a.y + .1, a.z); f = 44; }
    else { const k = sst(7.75, 9.6, t); cam.position.set(x + lerp(1.5, .5, k), y + lerp(.75, 2.4, k), z + lerp(3.6, 6.4, k)); a.copy(cam.position).addScaledVector(SUN, 60); b.set(x, y + 1.6, z - 8).lerp(a, lerp(.17, .02, sst(.45, 1, k))); f = 62; }
    const s_ = sol(cam.position.x, cam.position.z) + .3; if (cam.position.y < s_) cam.position.y = s_; cam.lookAt(b); if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); }
  }
}
