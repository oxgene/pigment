// À plusieurs, sans chef de partie. Chacun calcule son joueur et la géante. On ne partage que des valeurs qui ne font
// que monter (heure de la géante, coups donnés), donc un message perdu, en retard ou un téléphone en veille ne casse rien.
import * as THREE from 'three';
const RETARD = .13, fini = (...v) => v.every(x => typeof x === 'number' && Number.isFinite(x) && Math.abs(x) < 5000);
export class Reseau {
  constructor(D) { this.D = D; this.hor = 0; this.amis = new Map(); this.moi = '~'; this.mien = 0; this.tot = 0; this.t0 = 0; this.envoie = null; this.vus = new Map(); this.partie = 0; this.lien = null; }
  // par un code : même contrat, autre fil
  par(l) { this.lien = l; this.moi = l.moi; this.envoie = j => l.joue(j); }
  quitte() { this.lien = this.envoie = null; this.moi = '~'; for (const id of [...this.amis.keys()]) this.part(id); }
  async branche() { if (this.lien) return; try { const room = window.claude && window.claude.use && await window.claude.use('room'); if (!room) return; this.envoie = j => room.presence({ j }).catch(() => {}); room.onPeers(({ peers }) => { const la = new Set(); for (const p of peers) { if (p.sameTab) { this.moi = p.peer; continue; } if (p.kind !== 'viewer' || !p.presence.j) continue; la.add(p.peer); if (this.vus.get(p.peer) !== p.presence.j) { this.vus.set(p.peer, p.presence.j); this.recoit(p.peer, p.presence.j); } } for (const id of [...this.amis.keys()]) if (!la.has(id)) this.part(id); }, () => { for (const id of [...this.amis.keys()]) this.part(id); }); } catch (e) {} }
  part(id) { const a = this.amis.get(id); if (a && this.depart) this.depart(a); this.amis.delete(id); this.vus.delete(id); }
  recoit(id, j) {
    if (!j || !fini(j.d, j.x, j.y, j.z, j.w, j.c, j.k, j.n)) return; let a = this.amis.get(id); if (a && j.n <= a.n) return; if (!a) { if (this.amis.size >= 3) return; a = { id, s: [], p: new THREE.Vector3(), dec: Infinity }; this.amis.set(id, a); if (this.arrive) this.arrive(a); }
    // une revanche : le numéro de partie ne fait que monter, tout le monde rejoint la plus récente
    const g = Number.isInteger(j.g) && j.g > 0 && j.g < 1e4 ? j.g : 0; if (g > this.partie && this.revanche) { this.partie = g; for (const o of this.amis.values()) { o.c = 0; o.d = -1; } this.revanche(); } if (g < this.partie) j = { ...j, d: -1, c: 0, k: 0 };
    // l'horloge de l'autre, ramenée à la mienne : on garde le plus petit écart observé, les retards variables s'effacent
    a.dec = Math.min(a.dec + .002, this.hor - j.n); if (this.hor - j.n > a.dec + 1.5) { a.dec = this.hor - j.n; a.s.length = 0; }
    a.n = j.n; a.vu = this.hor; a.d = j.d; a.c = Math.max(a.c || 0, Math.min(3, j.c)); a.s.push({ t: j.n + a.dec, s: !!j.s, x: j.x, y: j.y, z: j.z, w: j.w, e: j.e | 0 }); if (a.s.length > 12) a.s.shift(); this.tot = Math.max(this.tot, Math.min(3, j.k));
  }
  // heure de la géante à rattraper, en secondes
  avance() { let m = -1; for (const a of this.amis.values()) if (a.d >= 0 && this.hor - a.vu < 6) m = Math.max(m, a.d + Math.min(.5, this.hor - a.vu)); return m; }
  coups() { let s = this.mien; for (const a of this.amis.values()) s += a.c || 0; return this.tot = Math.min(3, Math.max(this.tot, s)); }
  // qui la Danseuse regarde : même calcul chez tous, change à chaque coup et toutes les neuf secondes
  regarde() { const l = [this.moi, ...this.amis.keys()].sort(); return l[(this.tot + Math.floor(Math.max(0, this.D.t - 13) / 9)) % l.length]; }
  monde(q, v) { v.set(q.x, q.y, q.z); return q.s ? v.applyMatrix4(this.D.g.matrixWorld) : v; }
  maj(dt, H, joue) {
    this.hor += dt; if (this.envoie && joue && this.hor - this.t0 > 1 / 28) { this.t0 = this.hor; const q = H.dosA ? H.loc : H.pos, r = x => Math.round(x * 100) / 100; this.envoie({ g: this.partie, n: Math.round(this.hor * 1000) / 1000, d: r(this.D.t), s: H.dosA ? 1 : 0, x: r(q.x), y: r(q.y), z: r(q.z), w: r(Math.atan2(Math.sin(H.yaw), Math.cos(H.yaw))), e: H.et === 'sol' ? 0 : H.et === 'pique' ? 2 : 1, c: this.mien, k: this.tot }); }
    const A = Reseau.A, B = Reseau.B; for (const a of this.amis.values()) { const t = this.hor - (this.lien && this.lien.lent ? .3 : RETARD), l = a.s; a.absent = this.hor - a.vu > 6; if (!l.length) continue; let i = l.length - 1; while (i > 0 && l[i].t > t) i--; const u = l[i], v = l[i + 1]; if (v) { const k = Math.max(0, Math.min(1, (t - u.t) / (v.t - u.t || 1))); if (u.s === v.s) this.monde({ s: u.s, x: u.x + (v.x - u.x) * k, y: u.y + (v.y - u.y) * k, z: u.z + (v.z - u.z) * k }, A); else this.monde(u, A).lerp(this.monde(v, B), k); a.w = u.w + Math.atan2(Math.sin(v.w - u.w), Math.cos(v.w - u.w)) * k; } else { const o = l[i - 1], k = o && o.s === u.s ? Math.min(.15, Math.max(0, t - u.t)) / (u.t - o.t || 1) : 0; this.monde({ s: u.s, x: u.x + (k ? (u.x - o.x) * k : 0), y: u.y + (k ? (u.y - o.y) * k : 0), z: u.z + (k ? (u.z - o.z) * k : 0) }, A); a.w = u.w; } a.e = u.e; a.dos = u.s; a.p.copy(A); }
  }
}
Reseau.A = new THREE.Vector3(); Reseau.B = new THREE.Vector3();
