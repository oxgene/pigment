import { THREE, U, CLE, REG, PAL, TAU, clamp, damp, lerp } from './core.js?v=2c5b6879';
import { sol } from './world.js?v=2c5b6879';
import { Qualite, NIVEAUX } from './qualite.js?v=2c5b6879';
import { mZ } from './gardiens.js?v=2c5b6879';
const LOURDS = new Set(['cloche', 'jumelle', 'pale', 'reine', 'juge', 'bourreau', 'jumeaux', 'blancD', 'blancG', 'blancC', 'blancO', 'copie']); // les grands se préparent pendant leur entrée
const tmp = new THREE.Vector3();
export class Rendu {
  constructor(j, ren, cam, soleil, W, Q, taille, SND) {
    Object.assign(this, { j, ren, cam, soleil, W, Q, taille, SND }); this.hemi = j.scene.children.find(o => o.isHemisphereLight); const c = x => x.clone();
    this.jour = { s: c(soleil.color), si: soleil.intensity, h: c(this.hemi.color), hg: c(this.hemi.groundColor), hi: this.hemi.intensity }; this.lune = new THREE.Color(0xa9b8ff); this.noir = new THREE.Color(0x3a4a9c); this.noirB = new THREE.Color(0x141338);
    ren.shadowMap.autoUpdate = false; ren.debug.checkShaderErrors = location.search.includes('gl'); this.nI = 0; this.tS = 0; this.qual = new Qualite(n => this.regle(n)); this.niv = NIVEAUX[1]; W.H = this.haut(1); this.dt = new Float32Array(600); this.iD = 0; this.sec = 0; this.nb = 0; this.creux = 0; this.creuxV = 0; this.ips = 0; this.tri = 0; this.des = 0; j.mods.push(this);
    j.monde.surPeint = (x, z, r, d, nv) => this.peint(x, z, r, d, nv); this.suite = 0; this.tPe = 0;
    const b = document.getElementById('pM'), S = j.S; if (b) { const t = () => b.textContent = 'Mesures : ' + (S.opt.m ? 'oui' : 'non'); t(); b.onclick = () => { S.opt.m = !S.opt.m; try { const k = JSON.parse(localStorage.getItem(CLE)) || {}; k.opt = { ...k.opt, m: S.opt.m }; localStorage.setItem(CLE, JSON.stringify(k)); } catch (e) {} t(); this.montre(S.opt.m); }; }
  }
  haut(n) { return NIVEAUX[n].H * [1, 1.3, 1.7][this.Q]; }
  regle(n) { this.niv = n; this.W.H = this.haut(NIVEAUX.indexOf(n)); for (const p of this.j.monde.plantes) p.geometry.instanceCount = Math.ceil(p.nb * n.herbe); this.taille(); }
  peint(x, z, r, d, nv) { if (this.j.cine === 'titre') return; if (r >= 4 && nv) this.j.fx.leve(x, z, r, d); if (!nv || r < 3) return; const t = this.j.tps || 0; if (t - this.tPe > 2.2) this.suite = 0; if (t - this.tPe < .09 && r < 8) return; this.tPe = t; this.suite++; this.SND.peint && this.SND.peint(this.suite, clamp(r / 26, .12, 1)); }
  evt(n, f) { if (n === 'source' || n === 'camp') { const p = f && (f.pos || f); if (p && p.x !== undefined) this.eclate(p.x, p.z, n === 'camp' ? 30 : 100, n === 'camp' ? 2 : 5); if (n === 'camp' && p) { const y = sol(p.x, p.z), F = this.j.fx; tmp.set(p.x, y + 1, p.z); F.onde(p.x, y + .5, p.z, 30, 0xffffff, 1.5); F.onde(p.x, y + .5, p.z, 17, PAL.eclats[0], 1); F.gerbe(tmp, PAL.eclats, 90, 13, { h: 16, l: 2.6, g: 7, s: 1.7 }); } } else if (n === 'porteur' && f && f.c) { this.eclate(f.c.x, f.c.z, 340, 9); this.j.monde.fleurit(f.c.x, f.c.z, 340, 9, false); } else if (n === 'boss' && f !== 'blanc') this.eclate(0, 0, 820, 13); if (n !== 'touche' && n !== 'tue' || !f || !f.pos) return; const j = this.j, h = j.h; f.centre ? f.centre(tmp) : tmp.copy(f.pos); if (n === 'touche') { tmp.lerp(h.pos, .22); tmp.y += .2; j.fx.impact(tmp, h.riposte > 0 ? 0xffd34d : PAL.eclats[1 + (this.ci = (this.ci || 0) + 1) % 3], clamp((f.r || 1) * .75, .8, 1.8)); } if (f.pos.y - sol(f.pos.x, f.pos.z) < 6) j.monde.fleurit(f.pos.x, f.pos.z, n === 'tue' ? 6.5 : 3.2, .45, false); }
  eclate(x, z, r, dur) { const F = this.fr || (this.fr = {}); F.x = x; F.z = z; F.r = r; F.dur = dur; F.t = F.n = 0; this.SND.vague && this.SND.vague(dur > 9 ? 6 : dur); }
  front(dt) { const F = this.fr; if (!F || F.t >= F.dur) return; F.t += dt; const e = Math.min(1, F.t / F.dur), R = F.r * (1 - (1 - e) ** 3), C = this.cam, X = C.position.x, Z = C.position.z, k = C.matrixWorld.elements, vue = Math.atan2(-k[8], -k[10]), dans = Math.hypot(X - F.x, Z - F.z) < R; F.n += dt * 40; while (F.n >= 1) { F.n--; const a = (dans ? vue : Math.atan2(X - F.x, Z - F.z)) + (Math.random() - .5) * Math.min(TAU, 80 / (R + 4) + .5), x = F.x + Math.sin(a) * R, z = F.z + Math.cos(a) * R, d = Math.hypot(x - X, z - Z), y = sol(x, z); if (y < 1 || d > 150) continue; tmp.set(x, y + .6, z); this.j.fx.gerbe(tmp, PAL.eclats, 2, 3, { h: 7, g: 3, l: 2.2, s: 1 + d * .022 }); } }
  sentier() { const j = this.j, h = j.h, p = h.pos; if (!h.surSol || j.nuit > .4 || j.cine || h.et === 'mort') { this.pX = p.x; this.pZ = p.z; return; } const d = Math.hypot(p.x - this.pX, p.z - this.pZ); if (!(d < 40)) { this.pX = p.x; this.pZ = p.z; } else if (d > 1.7) { this.pX = p.x; this.pZ = p.z; j.monde.fleurit(p.x, p.z, 2.7, .4, false); if (h.vel && !j.monde.vieux) j.fx.leve(p.x, p.z, 1.2, .16); } }
  sauve(S) { S['tr' + REG] = this.j.monde.trace(); } charge(S) { const t = S['tr' + REG]; if (t) this.j.monde.retrace(t); }
  prepare() {
    const j = this.j, V = j.vu, l = [], ote = [], vus = new Set(), mats = f => j.scene.traverse(o => { if (o.material) for (const m of [].concat(o.material)) f(m); }); try {
      mats(m => vus.add(m));
      const T = new Set(['chasseur']); for (const c of V.CAMPS) for (const t of c.t) T.add(t); for (const s of V.sources) for (const v of s.vagues || []) for (const t of v) T.add(t);
      for (const t of T) if (V.TYPES[t] && !LOURDS.has(t)) try { const f = new V.TYPES[t](j, 0, 0, null); l.push(f); if (l.length === 1 && f.couronne) { f.eq = .5; f.couronne(.001); } } catch (e) {}
      const z = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mZ()); j.scene.add(z); ote.push(z); const n = j.monde.ascend.length; j.monde.vent(0, 0, -90, -80, 1, 0); for (const a of j.monde.ascend.splice(n)) ote.push(a.o); const c = j.monde.courants.length; j.monde.courant([[0, -90, 0], [0, -90, 9], [0, -90, 18]]); ote.push(j.scene.children[j.scene.children.length - 1]); j.monde.courants.length = c;
      mats(m => { if (!vus.has(m)) m.dispose = () => {}; }); // un exemplaire de chaque reste en mémoire : jeté, il emporterait son programme
      this.ren.compile(j.scene, this.cam); this.retient();
    } catch (e) { console.warn(e); } for (const f of l) try { f.fini(); } catch (e) {} for (const o of ote) j.scene.remove(o);
  }
  retient() { const L = this.ren.info.programs; if (!L || L.length === this.nP) return; for (const p of L) if (!p.garde) { p.garde = true; p.usedTimes++; } this.nP = L.length; }
  avant(dt) {
    if ((this.tR = (this.tR || 0) - dt) <= 0) { this.tR = .4; const p = this.j.h.pos; this.SND.refuge(this.j.monde.vivant(p.x, p.z)); }
    this.sentier(); this.front(dt); const n = U.uNuit.value = Math.abs(U.uNuit.value - (this.j.nuit || 0)) < .004 ? this.j.nuit || 0 : damp(U.uNuit.value, this.j.nuit || 0, 3, dt), J = this.jour, s = this.soleil, h = this.hemi;
    s.color.lerpColors(J.s, this.lune, n); s.intensity = lerp(J.si, 1.15, n); h.color.lerpColors(J.h, this.noir, n); h.groundColor.lerpColors(J.hg, this.noirB, n); h.intensity = lerp(J.hi, 1.25, n);
  }
  image(dt) {
    const { ren, cam, j } = this, M = j.monde; if ((this.tS -= dt) <= 0) { this.tS = .1; cam.updateMatrixWorld(); for (const q of M.semis) q.maj(cam); if (M.semisA) M.semisA.maj(cam); }
    M.masque(ren, dt); if (this.nI++ % this.niv.ombre === 0) ren.shadowMap.needsUpdate = true; ren.info.autoReset = false; ren.info.reset(); ren.render(j.scene, cam); this.retient(); this.tri = ren.info.render.triangles; this.des = ren.info.render.calls;
    const sh = this.soleil.shadow; if (sh.map && U.uOmb.value !== sh.map.texture) { U.uOmb.value = sh.map.texture; U.uOmbM.value = sh.matrix; }
  }
  mesure(d, actif) {
    if (!actif || d > .5) { this.sec = this.nb = this.creux = 0; return; } this.dt[this.iD++ % 600] = d; this.sec += d; this.nb++; this.creux = Math.max(this.creux, d); if (this.sec < 1) return;
    this.ips = Math.round(this.nb / this.sec); this.creuxV = Math.round(this.creux * 1000); this.sec = this.nb = this.creux = 0; this.qual.seconde(this.ips); if (this.vu) this.vu.textContent = this.texte();
  }
  texte() { const c = this.ren.domElement; return `${this.ips} images/s, pire image ${this.creuxV} ms\n${Math.round(this.tri / 1000)} 000 triangles, ${this.des} dessins\n${c.width} × ${c.height}, ${this.qual.texte()}`; }
  resume() { const n = Math.min(this.iD, 600); if (n < 120) return ''; const l = Array.from(this.dt.subarray(0, n)).sort((a, b) => a - b); return `${Math.round(1 / l[n >> 1])} images par seconde, ${(l.filter(x => x > .034).length / n * 100).toFixed(1)} % d’images lentes. ${this.texte()}`; }
  montre(oui) { if (oui && !this.vu) { const v = this.vu = document.createElement('div'); v.style.cssText = 'position:absolute;left:50%;bottom:4px;transform:translateX(-50%);font:600 12px/1.3 system-ui;color:#fff;background:#0d0c24b0;padding:4px 10px;border-radius:8px;white-space:pre;text-align:center;pointer-events:none;z-index:5'; v.textContent = 'Mesures…'; document.getElementById('sc').append(v); } else if (!oui && this.vu) { this.vu.remove(); this.vu = null; } }
}
addEventListener('pointerup', async e => { const d = document, r = d.documentElement; if (e.pointerType !== 'touch' || d.fullscreenElement || !r.requestFullscreen || matchMedia('(display-mode: standalone)').matches || r.dataset.pe) return; r.dataset.pe = 1; try { await r.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch (_) {} });
