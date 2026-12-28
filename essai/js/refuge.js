import { V3, clamp, sst } from './core.js?v=d8b60b34';
export const R = 20; const SORT = 20.4, NID = 28, a = V3(), b = V3(), c = V3(), T0 = V3();
const COUPS = new Set(['arme', 'bond', 'coupe', 'frappe', 'file', 'riposte', 'lance', 'tire', 'vise', 'gifle', 'queue', 'pluie', 'ciel']);
export class Refuge {
  constructor(j) { this.j = j; j.refuge = this; this.m = new WeakMap(); this.l = []; }
  libre(f) { return !!(f.camp && f.camp.et === 'combat'); } // ceux que le refuge n'arrête pas
  porteur() { const j = this.j; return !!(j.boss && !['erre', 'paix'].includes(j.boss.et) || j.boss2 && j.boss2.et === 'combat' || j.ct && j.ct.boss && j.ct.boss.et === 'combat' || j.art && j.art.r.et === 'combat'); }
  chez(q) { const p = q.pos, r = q.refS ? SORT : R; for (const s of this.l) { const y = p.y - s.pos.y; if (Math.hypot(p.x - s.pos.x, p.z - s.pos.z) < r && y > -9 && y < 16) return q.refS = s; } return q.refS = null; }
  cible(f, q) {
    if (!q) return q; if (q.leurre) q = f.cib = q.de; let m = this.m.get(f); if (!m) this.m.set(f, m = { nid: f.pos.clone(), l: null, in: 0 }); if (f.chasseur || this.libre(f) || !this.chez(q)) { m.fui = false; return q; }
    if (!m.l) { m.l = Object.create(q); m.l.leurre = true; m.l.pos = V3(); m.l.vel = V3(); } const L = m.l, s = q.refS; Object.setPrototypeOf(L, q); L.de = q; L.pos.copy(m.nid); const x = L.pos.x - s.pos.x, z = L.pos.z - s.pos.z, d = Math.hypot(x, z) || 1; if (f.nuit) { const u = f.pos.x - s.pos.x, v = f.pos.z - s.pos.z, D = Math.hypot(u, v) || 1; L.pos.set(s.pos.x + u / D * (R - 3), f.pos.y, s.pos.z + v / D * (R - 3)); } else if (d < NID) { L.pos.x += x / d * (NID - d); L.pos.z += z / d * (NID - d); }
    if (!m.fui) { m.fui = true; this.calme(f, .8); } return f.cib = L;
  }
  calme(f, t = 1.3) { if (f.mort) return; if (COUPS.has(f.et)) { f.et = 'va'; f.te = Math.max(f.te || 0, t); f.tou = true; f.k = 0; } else if (f.et === 'va') f.te = Math.max(f.te || 0, t); for (const n of ['mk', 'mk2']) if (f[n] && f[n].m) { f[n].t = 0; f[n].m.visible = false; f[n] = null; } for (const q of this.j.fx.sig) if (q.f === f) q.dur = 0; }
  tait(p, r) { const j = this.j; for (const f of j.foes) if (!f.mort && !f.boss && !this.libre(f) && Math.hypot(f.pos.x - p.x, f.pos.z - p.z) < r) this.calme(f); if (!this.porteur()) this.efface(p, r); const h = j.h; if (h.et !== 'mort' && Math.hypot(h.pos.x - p.x, h.pos.z - p.z) < r) h.inv = Math.max(h.inv, .6); }
  efface(p, r) { const j = this.j, P = j.fx.proj; let n = 0; for (const q of P) if (!q.ami && Math.hypot(q.x.x - p.x, q.x.z - p.z) < r) { n++; q.fin = 1; if (n < 9) j.fx.gerbe(q.x, [0xffffff, 0x19dcc9], 5, 4, { l: .4 }); } if (n) j.fx.proj = P.filter(q => !q.fin); }
  tient(h, f) { return !this.libre(f) && !!this.chez(h); }
  evt(nom, x) { if (nom === 'camp' && x) this.tait({ x: x.x, z: x.z }, 60); else if (nom === 'source' && x && x.pos) this.tait(x.pos, 45); }
  maj(dt) {
    const j = this.j, P = this.porteur(); this.l.length = 0; for (const s of j.sources) { this.voile(s); if (s.et === 'libre' && !P) this.l.push(s); } for (const q of j.joueurs()) this.chez(q); if (!this.l.length) return;
    for (const s of this.l) if (j.fx.proj.length) this.efface(s.pos, R);
    if (!j.meneur) return; for (const f of j.foes) { if (f.mort || f.boss || this.libre(f)) continue; const m = this.m.get(f); if (f.nuit) { this.bute(f, dt); continue; } for (const s of this.l) { const x = f.pos.x - s.pos.x, z = f.pos.z - s.pos.z, d = Math.hypot(x, z) || 1; if (d > R || Math.abs(f.pos.y - s.pos.y) > 18) continue;
      const v = 9 * dt; f.pos.x += x / d * v; f.pos.z += z / d * v; if (m) { m.in += dt; if (m.in > 6 && f.camp && Array.isArray(f.camp.l)) { m.in = 0; j.fx.gerbe(f.centre(a), [0xffffff, 0xcfd8ff], 18, 7); f.rentre = 1; f.fini(); } } break; } }
  }
  bute(f, dt) {
    for (const s of this.l) { const x = f.pos.x - s.pos.x, z = f.pos.z - s.pos.z, d = Math.hypot(x, z) || 1, B = R + (f.r || 1) * .8; if (d > B + .5 || f.pos.y - s.pos.y > 18) continue; if (d < B) { f.pos.x = s.pos.x + x / d * B; f.pos.z = s.pos.z + z / d * B; if (f.vel) { const v = (f.vel.x * x + f.vel.z * z) / d; if (v < 0) { f.vel.x -= x / d * v * 1.4; f.vel.z -= z / d * v * 1.4; } } }
      f.tB = (f.tB || 0) + dt; if ((f.tEc = (f.tEc || 0) - dt) <= 0) { f.tEc = .7; const j = this.j; a.set(s.pos.x + x / d * R, f.pos.y + 1.2, s.pos.z + z / d * R); j.fx.gerbe(a, [0x19dcc9, 0xffffff], 22, 9, { s: 1.4 }); j.fx.onde(a.x, a.y - 1, a.z, 5, 0x19dcc9, .5); if (j.bords) j.bords.pu = Math.max(j.bords.pu, .6); if (a.distanceTo(j.h.pos) < 40) j.snd.goutte(); } if (f.tB > 7 && !f.chasseur) { this.j.fx.gerbe(f.centre(a), [0xffffff, 0xcfd8ff], 18, 7); f.fini(); } return; }
  }
  voile(s) {
    const o = s.co, j = this.j, M = o.material; if (!M.transparent) { M.transparent = true; M.needsUpdate = true; } const C = j.cam.position; a.copy(s.pos).setY(s.pos.y + o.position.y); b.copy(j.h.pos).setY(j.h.pos.y + 1).sub(C); c.copy(a).sub(C); const D = c.length(), L = b.length() || 1, t = clamp(c.dot(b) / (L * L), 0, 1), e = T0.copy(b).multiplyScalar(t).sub(c).length(), r = 1.1 * o.scale.x;
    const pres = sst(5, 14, D), devant = t > .02 && t < .98 ? sst(r, r + 1.6, e) : 1, v = Math.max(s.et === 'pret' ? .3 : .06, Math.min(pres, .12 + .88 * devant)); M.opacity += (v - M.opacity) * .2; M.depthWrite = M.opacity > .9;
  }
}
