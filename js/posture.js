import { V3, sst, dampA } from './core.js?v=d24e7203';
import { sol } from './world.js?v=d24e7203';
import { GRACE } from './matiere.js?v=d24e7203';
const a = V3(), b = V3(), pl = V3(), pn = V3(), BAS = V3(0, 0, 1);
export const GENOU = 2.5;
export function posee(f) { f.eq = f.sn = f.cg = f.bl = f.tn = f.rc = 0; f.pli = { x: 0, z: 0, t: 9, d: .6, a: 0, s: 1, dos: 0, tete: 0, bras: 0, pas: 0, lv: 0, v: [0, 0, 0, 0, 0] }; }
const M = {
  plie(dir, k, s) { const p = this.pli, S = Math.sin(this.yaw), C = Math.cos(this.yaw); p.x = dir.x * C - dir.z * S; p.z = dir.x * S + dir.z * C; p.t = 0; p.a = .14 + .36 * k; p.d = k > 1.2 ? .95 : .62; p.s = s; },
  noue(dir, k, g) { this.tn = (this.tn + 1) % 1000; this.tx = dir.x; this.tz = dir.z; this.tk = k * (g ? -1 : 1); },
  encaisse(dir, k) { this.noue(dir, k, 0); const ax = this.mati.touche(this, dir, k); this.plie(ax.setY(0).normalize(), k, ax.x * Math.cos(this.yaw) - ax.z * Math.sin(this.yaw) > 0 ? 1 : -1); return ax; },
  recoit(l) { if (!l) return; const n = l[0]; if (this.tR !== undefined && n !== this.tn && Math.hypot(l[1], l[2]) > .1) { b.set(l[1], 0, l[2]); if (l[3] < 0) { this.rc = -l[3]; this.mati.garde(this, b, -l[3], this.surG(V3())); } else { this.mati.touche(this, b, l[3]); this.plie(b, l[3], 1); } } this.tR = this.tn = n; },
  dit() { return [this.tn, Math.round((this.tx || 0) * 100) / 100, Math.round((this.tz || 0) * 100) / 100, this.tk || 0]; },
  surG(o) { return this.centre(o); },
  genou(dir) { const j = this.j; this.et = 'genou'; this.te = GENOU; this.nu = GENOU + .1; this.eq = 0; this.rc = 2.4; this.sn = 0; if (dir) this.plie(dir, 1, 1); this.surG(a); this.mati.m.echardes(a, pl.copy(dir || BAS).negate(), 8); this.mati.m.eclats(a, pl, 7, 1.1); this.mati.m.poussiere(this.pos.x, this.pos.z, 9, 1.3); j.snd.genou && j.snd.genou(); j.gel(.11); j.rompu(this); },
  acheve(d, dir) { const j = this.j; this.hp -= Math.max(j.degats(this, d), this.max * .62); this.noue(dir, 2.2, 0); this.centre(a).addScaledVector(dir, -.35); a.y -= .45; pn.set(-dir.x, .42, -dir.z).normalize(); this.mati.m.chair(a, pn, 2.1, this.mati.c, .5); pn.set(dir.z, .1, -dir.x).normalize(); this.mati.m.nappe(a, pn, 1.1, this.mati.c, -.4); this.plie(pl.copy(dir).negate(), 1.6, 1); if (this.hp <= 0) { this.bas = .55 * (this.gn || 0); return this.meurt(); } this.et = 'releve'; this.te = .95; this.nu = .7; this.bl = 1; this.cg = 5; this.eq = 0; },
  qui_() { const h = this.j.h; return h.prise && h.prise.f === this; }
};
export function posture(C) { for (const k in M) if (!Object.prototype.hasOwnProperty.call(C.prototype, k)) Object.defineProperty(C.prototype, k, { value: M[k], writable: true, configurable: true }); }
export function tenu(f, d, dir) {
  const j = f.j, g = j.geste; if (g === 'prise') { if (f.et === 'genou') { f.et = 'grace'; f.te = GRACE.T; f.nu = GRACE.T; f.gy = Math.atan2(-dir.x, -dir.z); f.vel.set(0, 0, 0); } return true; }
  if (g === 'grace') { f.acheve(d, dir); return true; } if (f.et === 'grace') { f.hp = Math.max(1, f.hp - j.degats(f, d) * .5); return true; } return false;
}
export function etatsPosture(f, dt) {
  const v = f.vel, e = f.et, j = f.j; if (e === 'genou') { v.x *= Math.exp(-5 * dt); v.z *= Math.exp(-5 * dt); if (f.te <= 0) { f.et = 'releve'; f.te = .7; f.cg = 3; } return e; }
  if (e === 'grace') { f.yaw = dampA(f.yaw, f.gy || 0, 14, dt); v.set(0, v.y, 0); if (GRACE.T - f.te > GRACE.entre && !f.gE) { f.gE = 1; if (!f.qui_()) { const q = j.coop; if (q && q.f && q.f.h && q.f.h.pos.distanceTo(f.pos) < 6) q.f.h.vis.grace && q.f.h.vis.grace(); } } if (f.te <= 0) { /* personne n'a fini le geste : il se relève */ f.et = 'releve'; f.te = .7; f.cg = 2; } return e; }
  if (e === 'releve') { if (f.te <= 0) { f.et = 'va'; f.te = .5; f.nu = 0; } return e; } return '';
}
export function bougePli(f, dt) {
  const p = f.pli; p.t += dt; const g = 1 - Math.exp(-34 * dt), E = t => t <= 0 || t >= p.d ? 0 : sst(0, .05, t) * (1 - sst(.20, p.d, t)) * p.a, V = p.v, vd = E(p.t), vt = E(p.t - .08) * 1.3 - E(p.t) * .7; /* v : dos et tête, en travers et en long, lissés, pour qu'un second coup reparte de la pose où il est */
  V[0] += (p.x * vd - V[0]) * g; V[1] += (p.z * vd - V[1]) * g; V[2] += (p.x * vt - V[2]) * g; V[3] += (p.z * vt - V[3]) * g; V[4] += (p.s * vd - V[4]) * g; p.dos = E(p.t); p.tete = E(p.t - .08) * 1.3 - E(p.t) * .7; p.bras = E(p.t - .11); p.pas = E(p.t - .05) / (p.a || 1); p.lv = p.t > .05 && p.t < .30 ? Math.sin((p.t - .05) / .25 * Math.PI) * .13 : 0; if (p.t > .27 && p.t - dt <= .27 && f.pos.y - sol(f.pos.x, f.pos.z) < 2) f.mati.m.poussiere(f.pos.x + p.x * .4, f.pos.z + p.z * .4, 2, .6);
}
export function reflet(te, T = .30) { const k = 1 - (te - .10) / T; return k <= 0 || k > 1.25 ? null : [Math.min(1, k), Math.sin(Math.PI * Math.max(0, Math.min(1, k / 1.25))) * .95]; }
const FRAPPE = new Set(['arme', 'bond', 'coupe', 'frappe', 'lance']);
export function occupe(j, f, q) { for (const o of j.foes) if (o !== f && !o.mort && !o.boss && o.cib === q && (o.et === 'grace' || FRAPPE.has(o.et)) && o.pos.distanceTo(q.pos) < 30) return true; return false; }
