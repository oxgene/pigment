// MARCHE : la manette relative, le toucher, les amis lissés et les compagnons.
// envoiePos({ x, y, d, m }, pid) : pid est le mien, ou chez l'hôte celui d'un compagnon simulé ici.
// toucheUnite(u) : combat et préparation. toucheSol({ x, y, c, r }) : préparation, une case touchée (coordonnées monde + case).
// pas({ x, y, dehors }) : facultatif, à chaque foulée de mon héros (aussi via this.surPas).
// tic rend aussi `contact` : les lieux 'auto' actifs que mon héros touche.
import { marchable, glisse, origine } from './monde.js?v=655e1c14';

const VIT = 3.3, VESP = 4.2, SEUIL = 10, PLEIN = 55, RETARD = .12, FOULEE = .95, ECART = .62, PAS = .11, MAILLE = .35;
const borne = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), cent = v => Math.round(v * 100) / 100;
const TOUCHES = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };

/* ── le sol ── */
// Pour un esprit : ni herses ni meubles, mais jamais hors de la tour.
function dedans(M, x, y) {
  for (const p of M.pieces) {
    if (p.genre === 'salle') { if (x > p.x - .6 && x < p.x + 6.1 && y > p.y - .85 && y < p.y + 6.9) return true; }
    else if (y > p.y1 - .8 && y < p.y0 + .8) { const k = borne((y - p.y1) / (p.y0 - p.y1 || 1), 0, 1); if (Math.abs(x - lerp(p.x1, p.x0, k)) < (p.larg || 1.5) / 2 - .12) return true; }
  }
  return false;
}
// Un petit pas : tout droit, sinon le long du mur, sinon on contourne un coin ou un meuble proche.
function unPas(M, x, y, dx, dy, esprit) {
  const l = Math.hypot(dx, dy); if (l < 1e-6) return [x, y];
  const libre = esprit ? (a, b) => dedans(M, a, b) : (a, b) => marchable(M, a, b);
  if (libre(x + dx, y + dy)) return [x + dx, y + dy];
  const ux = dx / l, uy = dy / l; let g = null;
  if (!esprit) g = glisse(M, x, y, dx, dy); else if (libre(x + dx, y)) g = [x + dx, y]; else if (libre(x, y + dy)) g = [x, y + dy];
  if (g && !(isFinite(g[0]) && isFinite(g[1]))) g = null;
  const av = g ? Math.hypot(g[0] - x, g[1] - y) : 0;
  if (g && av > l * .5) return g;
  for (let d = .12; d <= .75; d += .09) for (const s of [1, -1]) {              // le passage libre le plus proche, à gauche ou à droite
    const lx = -uy * s, ly = ux * s; if (!libre(x + lx * d + ux * .3, y + ly * d + uy * .3)) continue;
    let ok = true; for (let e = PAS; e < d && ok; e += PAS) ok = libre(x + lx * e, y + ly * e); if (!ok) continue;
    for (const a of [.5, .9, 1.25, 1.57]) { const c = Math.cos(a), n = Math.sin(a), nx = x + (ux * c + lx * n) * l, ny = y + (uy * c + ly * n) * l; if (libre(nx, ny)) return [nx, ny]; }
  }
  return av > l * .04 ? g : [x, y];
}
function avance(M, x, y, dx, dy, esprit) { const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / PAS)); for (let i = 0; i < n; i++) [x, y] = unPas(M, x, y, dx / n, dy / n, esprit); return [x, y]; }
function solProche(M, x, y, max = 3) { if (marchable(M, x, y)) return { x, y }; for (let r = .15; r <= max; r += .15) { const n = Math.ceil(r * 14); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; if (marchable(M, X, Y)) return { x: X, y: Y }; } } return null; }
function vue(M, a, b) { const l = dist(a, b), n = Math.ceil(l / .14); for (let i = 1; i <= n; i++) if (!marchable(M, lerp(a.x, b.x, i / n), lerp(a.y, b.y, i / n))) return false; return true; }
// A* sur une maille fine, redressé ; rend le meilleur point atteint si le but est derrière une herse.
function chemin(M, a, b, max = 3500) {
  if (vue(M, a, b)) return [{ x: b.x, y: b.y }];
  const h = (i, j) => Math.hypot(a.x + i * MAILLE - b.x, a.y + j * MAILLE - b.y), cle = (i, j) => (i + 500) * 1000 + j + 500;
  const T = [], pousse = n => { let i = T.push(n) - 1; while (i) { const p = (i - 1) >> 1; if (T[p].f <= n.f) break; T[i] = T[p]; i = p; } T[i] = n; }, tire = () => { const t = T[0], n = T.pop(); if (T.length) { let i = 0; for (;;) { let k = 2 * i + 1; if (k >= T.length) break; if (k + 1 < T.length && T[k + 1].f < T[k].f) k++; if (T[k].f >= n.f) break; T[i] = T[k]; i = k; } T[i] = n; } return t; };
  const vus = new Map(), clos = new Set(), sol = new Map(), libre = (i, j) => { const k = cle(i, j); let v = sol.get(k); if (v === undefined) sol.set(k, v = !!marchable(M, a.x + i * MAILLE, a.y + j * MAILLE)); return v; };
  let mieux = { i: 0, j: 0, g: 0, f: h(0, 0), h: h(0, 0), p: null }, tour = 0; pousse(mieux); vus.set(cle(0, 0), 0);
  while (T.length && tour++ < max) {
    const n = tire(), k = cle(n.i, n.j); if (clos.has(k)) continue; clos.add(k); if (n.h < mieux.h) mieux = n; if (n.h < MAILLE) break;
    for (let di = -1; di < 2; di++) for (let dj = -1; dj < 2; dj++) {
      if (!di && !dj) continue; const i = n.i + di, j = n.j + dj, q = cle(i, j); if (Math.abs(i) > 400 || Math.abs(j) > 400 || clos.has(q) || !libre(i, j) || (di && dj && !(libre(n.i + di, n.j) && libre(n.i, n.j + dj)))) continue;
      const g = n.g + (di && dj ? 1.4142 : 1) * MAILLE; if (g >= (vus.get(q) ?? 1e9)) continue; vus.set(q, g); const e = h(i, j); pousse({ i, j, g, h: e, f: g + e * 1.02, p: n });
    }
  }
  const L = []; for (let n = mieux; n; n = n.p) L.unshift({ x: a.x + n.i * MAILLE, y: a.y + n.j * MAILLE });
  if (mieux.h < MAILLE * 1.5) L.push({ x: b.x, y: b.y });
  const R = []; let o = { x: a.x, y: a.y }, i = 0; while (i < L.length) { let k = i; for (let q = Math.min(L.length - 1, i + 24); q > i; q--) if (vue(M, o, L[q])) { k = q; break; } R.push(L[k]); o = L[k]; i = k + 1; } return R;
}

export class Marche {
  constructor({ canvas, scene, envoiePos, toucheUnite, toucheSol, pas }) {
    Object.assign(this, { canvas, scene, envoiePos: envoiePos || (() => {}), toucheUnite: toucheUnite || (() => {}), toucheSol: toucheSol || (() => {}), surPas: pas || null });
    this.S = null; this.M = null; this.moi = null; this.gens = new Map(); this.t = 0; this.fige = false; this.man = null; this.clav = new Set(); this.but = null; this._pr = null; this._ecoute();
  }

  /* ── le pouce ── */
  _ecoute() {
    const c = this.canvas, ec = (o, n, f, p) => o && o.addEventListener && o.addEventListener(n, f, p), doc = typeof document === 'undefined' ? null : document, fen = typeof window === 'undefined' ? null : window; if (c.style) { c.style.touchAction = 'none'; c.style.webkitUserSelect = 'none'; c.style.webkitTouchCallout = 'none'; }
    const la = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    ec(c, 'pointerdown', e => {
      if (e.button) return; if (this.man && e.pointerId !== this.man.id && !e.isPrimary) return;       // un second doigt ne compte pas
      const [x, y] = la(e); this.man = { id: e.pointerId, x0: x, y0: y, x, y, ox: x, oy: y, tire: false, mort: this.fige }; try { c.setPointerCapture(e.pointerId); } catch (_) { /* déjà parti */ }
    });
    ec(c, 'pointermove', e => {
      const m = this.man; if (!m || e.pointerId !== m.id) return; if (e.pointerType === 'mouse' && e.buttons === 0) { this.man = null; return; } [m.x, m.y] = la(e);
      if (!m.tire && Math.hypot(m.x - m.x0, m.y - m.y0) > SEUIL) { m.tire = true; if (!m.mort && this._pilote()) this.but = null; }
      const d = Math.hypot(m.x - m.ox, m.y - m.oy), mx = PLEIN * 1.25; if (d > mx) { m.ox = m.x - (m.x - m.ox) / d * mx; m.oy = m.y - (m.y - m.oy) / d * mx; }   // l'ancre suit : demi-tour immédiat
    });
    ec(c, 'pointerup', e => { const m = this.man; if (!m || e.pointerId !== m.id) return; this.man = null; if (!m.tire && !m.mort && !this.fige) this._touche(m.x0, m.y0); });
    const lache = e => { if (this.man && e.pointerId === this.man.id) this.man = null; }; ec(c, 'pointercancel', lache); ec(c, 'lostpointercapture', lache);
    for (const n of ['touchstart', 'touchmove']) ec(c, n, e => { if (e.cancelable) e.preventDefault(); }, { passive: false }); ec(c, 'contextmenu', e => e.preventDefault());
    ec(doc, 'visibilitychange', () => { if (doc.hidden) this._lache(); this._reprise = true; }); ec(fen, 'blur', () => this._lache()); ec(fen, 'pagehide', () => this._lache());
    ec(fen, 'keydown', e => { if (!TOUCHES[e.code] || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target && e.target.tagName || '')) return; this.clav.add(e.code); if (!this.fige && this._pilote()) this.but = null; }); ec(fen, 'keyup', e => this.clav.delete(e.code));
  }
  _lache() { this.man = null; this.clav.clear(); const g = this.gens.get(this.moi); if (g) g.vx = g.vy = 0; }
  _j(pid) { return this.S && this.S.joueurs.find(j => j.pid === pid); }
  _pilote() { const S = this.S, j = this._j(this.moi); return !!(S && j && !this.fige && (S.phase !== 'combat' || j.mort) && S.phase !== 'salon' && S.phase !== 'fin'); }
  _simule(j) { return j.pid !== this.moi && (j.auto || !j.la) && this.S.hote === this.moi; }
  _salle() { return origine(this.S, this.S.route.length - 1); }
  _manette() {
    if (!this._pilote()) return [0, 0, 0]; let x = 0, y = 0, f = 0; const m = this.man;
    if (m && m.tire && !m.mort) { x = m.x - m.ox; y = m.y - m.oy; f = borne(Math.hypot(x, y) / PLEIN, 0, 1); f = f < .08 ? 0 : .25 + .75 * f; }
    else for (const k of this.clav) { x += TOUCHES[k][0]; y += TOUCHES[k][1]; f = 1; }
    if (!x && !y) return [0, 0, 0]; y *= this._rap(); const l = Math.hypot(x, y); return [x / l, y / l, f];
  }
  _rap() { try { const a = this.scene.versMonde(150, 300), b = this.scene.versMonde(190, 300), c = this.scene.versMonde(150, 340), r = (c.y - a.y) / (b.x - a.x); return isFinite(r) ? borne(r, .6, 1.8) : 1; } catch (_) { return 1; } }   // l'angle du pouce = l'angle à l'écran
  _touche(X, Y) {
    const S = this.S, M = this.M, g = this.gens.get(this.moi), j = this._j(this.moi); if (!S || !j) return;
    if (S.phase === 'combat' || S.phase === 'prep') { const u = this.scene.uniteA(X, Y); if (u) { this.toucheUnite(u); return; } }
    if (!g || !M || !this._pilote()) return; const p = this.scene.versMonde(X, Y); if (!isFinite(p.x) || !isFinite(p.y)) return;
    if (S.phase === 'prep') { const k = this.scene.caseA(X, Y), o = this._salle(); if (k) { if (k.r < 5) return; this.toucheSol({ x: p.x, y: p.y, c: k.c, r: k.r }); p.x = o.x + k.c + (k.r & 1) * .5; p.y = o.y + k.r * .866; } }
    let L = null, d = 1e9; for (const l of M.lieux || []) { if (l.pris || l.actif === false) continue; const e = Math.hypot(l.x - p.x, (l.y - .35 - p.y) * .75); if (e < Math.max(.65, (l.r || .8) * .9) && e < d) { d = e; L = l; } }
    this._va(g, L ? { x: L.x, y: L.y } : p, j.mort, L);
  }
  _va(g, p, esprit, L) {
    if (esprit) { this.but = { L, p, pts: [p] }; return; }
    let q = solProche(this.M, p.x, p.y, L ? 1.6 : 2.5) || p; if (L && dist(q, p) > .05 && !marchable(this.M, p.x, p.y)) { const d = dist(g, p) || 1; for (let r = .3; r < (L.r || .8); r += .1) { const c = { x: p.x + (g.x - p.x) / d * r, y: p.y + (g.y - p.y) / d * r }; if (marchable(this.M, c.x, c.y)) { q = c; break; } } }   // un meuble : on s'arrête de notre côté
    this.but = { L, p, pts: chemin(this.M, g, q), cle: this.M.cle, bute: 0 };
  }

  /* ── l'état ── */
  maj(S, M, moi) {
    const av = this.phase; this.S = S; this.moi = moi; this.phase = S && S.phase; if (M) this.M = M; if (!S || !this.M || !S.route || !S.route.length) return;
    if (av !== this.phase) this.but = null; const b = this.but, me = this.gens.get(moi), jm = this._j(moi); if (b && me && jm && !jm.mort && b.cle !== this.M.cle) this._va(me, b.p, false, b.L);
    const o = this._salle(), vus = new Set(); S.joueurs.forEach((j, i) => {
      vus.add(j.pid); let g = this.gens.get(j.pid);
      if (!g) { const x = o.x + 2.75 + [0, -1, 1][i % 3], y = o.y + (S.phase === 'prep' ? 5.6 : 5.9), p = solProche(this.M, x, y) || { x, y }; this.gens.set(j.pid, g = { pid: j.pid, x: p.x, y: p.y, vx: 0, vy: 0, d: 1, m: 0, rec: [], env: -9, em: 0, pied: 0, cx: 0, cy: -1 }); }
      const mort = !!j.mort; if (g.mort !== mort) { g.mort = mort; g.vx = g.vy = 0; g.pts = null; if (j.pid === moi) this.but = null; }
    });
    for (const k of this.gens.keys()) if (!vus.has(k)) this.gens.delete(k);
  }
  bloque(b) { this.fige = !!b; if (b) { this._lache(); this.but = null; } }
  _pose(g, x, y) { g.x = x; g.y = y; g.vx = g.vy = 0; g.m = 0; g.pts = null; g.rec = []; g.env = -9; }
  place(x, y) { const g = this.gens.get(this.moi); if (!g) return; this._pose(g, x, y); this.but = null; this._envoie(g); }
  tpTous(x, y) { let i = 0; for (const g of this.gens.values()) { const q = { x: x + [0, -.8, .8][i++ % 3], y: y + (i > 1 ? .35 : 0) }, p = this.M && solProche(this.M, q.x, q.y) || q; this._pose(g, p.x, p.y); const j = this._j(g.pid); if (j && (g.pid === this.moi || this._simule(j))) this._envoie(g); } this.but = null; }
  recoitPos(pid, p) {
    const g = this.gens.get(pid); if (!g || pid === this.moi || !p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return; const j = this._j(pid); if (j && this._simule(j)) return;
    const R = g.rec, d = R[R.length - 1], t = this.t, n = { t, x: p.x, y: p.y, d: p.d, m: p.m ? 1 : 0 };
    if (d && Math.hypot(d.x - n.x, d.y - n.y) > 7) { R.length = 0; g.x = n.x; g.y = n.y; } else if (!d) { if (dist(g, n) > 7) { g.x = n.x; g.y = n.y; } else R.push({ ...n, t: t - .125, x: g.x, y: g.y }); }
    else if (t - d.t < .03) R.pop(); else if (t - d.t > .3) R.push({ ...d, t: t - .125, x: g.x, y: g.y });      // il s'était tu : il part maintenant, pas il y a une seconde
    R.push(n); if (R.length > 12) R.shift();
  }

  /* ── chaque image ── */
  tic(dt) {
    dt = borne(dt || 0, 0, .1); this.t += dt; const { S, M } = this; if (!S || !M || !this.gens.size) return { proche: null, liste: [], contact: [] };
    if (this._reprise) { this._reprise = false; for (const g of this.gens.values()) g.env = -9; }
    const me = this.gens.get(this.moi), jm = this._j(this.moi), auto = [];
    for (const j of S.joueurs) {
      const g = this.gens.get(j.pid); if (!g) continue;
      if (S.phase === 'combat' && !j.mort && this._enCombat(g, j)) continue;
      if (j.pid === this.moi) this._moi(g, j, dt); else if (this._simule(j)) auto.push([g, j]); else this._ami(g, dt);
    }
    if (S.phase !== 'salon' && S.phase !== 'fin') { auto.forEach(([g, j], i) => { if (S.phase !== 'combat' || j.mort) this._compagnon(g, j, i, dt); }); for (let k = 0; k < 2; k++) for (const a of auto) this._ecarte(a[0], a[1], dt); }
    for (const [g] of auto) this._part(g); if (me) this._part(me);
    const liste = []; for (const j of S.joueurs) { const g = this.gens.get(j.pid); if (!g || (S.phase === 'combat' && !j.mort)) continue; liste.push({ id: j.pid, pid: j.pid, type: j.classe || 'encapuchonne', nom: j.nom, x: g.x, y: g.y, dir: g.d, etat: g.m ? 'marche' : 'attente', moi: j.pid === this.moi, esprit: !!j.mort, mort: !!j.mort }); }
    let proche = null, d = 1e9; const contact = []; if (me && jm && (S.phase !== 'combat' || jm.mort)) for (const L of M.lieux || []) {
      if (L.pris || L.actif === false) continue; const e = Math.hypot(L.x - me.x, L.y - me.y), r = L.r || .8; if (L.mode === 'auto') { if (e < Math.max(r, .5)) contact.push(L); continue; }
      const q = e - (L.id === this._pr ? .18 : 0); if (q < r && q < d) { d = q; proche = L; }                                                     // hystérésis : le bouton ne clignote pas
    }
    this._pr = proche && proche.id; return { proche, liste, contact };
  }
  positions() { const o = {}; for (const g of this.gens.values()) o[g.pid] = { x: g.x, y: g.y }; return o; }

  // En combat, le héros est là où la mêlée l'a mené : il en repartira à pied, sans saut.
  _enCombat(g, j) { const C = this.scene.C; g.vx = g.vy = g.m = 0; g.rec.length = 0; g.pts = null; const u = C && C.unites && C.unites.find(u => u.pid === j.pid && u.type !== 'squelette'); if (u) { const v = this.scene.v && this.scene.v.get && this.scene.v.get(u.id) || u, o = this._salle(), x = o.x + v.x, y = o.y + v.y; if (isFinite(x) && isFinite(y)) { g.x = x; g.y = y; } } return true; }

  _moi(g, j, dt) {
    const S = this.S, M = this.M; let [ux, uy, f] = this._manette(), sec = false; const b = this.but, V = j.mort ? VESP : VIT;
    if (!f && b && this._pilote()) {
      while (b.pts.length > 1 && dist(g, b.pts[0]) < .16) b.pts.shift(); const p = b.pts[0], d = p ? dist(g, p) : 0;
      if (!p || (b.pts.length === 1 && d < .05) || (b.L && Math.hypot(b.L.x - g.x, b.L.y - g.y) < (b.L.r || .8) * .45)) this.but = null;
      else { ux = (p.x - g.x) / d; uy = (p.y - g.y) / d; f = b.pts.length > 1 ? 1 : borne(d / (V * dt || 1), 0, 1) * borne(.35 + d * 1.6, 0, 1); sec = true; }
    }
    const k = 1 - Math.exp(-dt * (f ? 24 : 30)); if (sec) { g.vx = ux * f * V; g.vy = uy * f * V; } else { g.vx += (ux * f * V - g.vx) * k; g.vy += (uy * f * V - g.vy) * k; } if (!f && Math.hypot(g.vx, g.vy) < .12) g.vx = g.vy = 0;
    const x0 = g.x, y0 = g.y, hors = this._bornes(g, j, dt); if (!hors) { this._degage(g, j, dt); if (g.vx || g.vy) [g.x, g.y] = avance(M, g.x, g.y, g.vx * dt, g.vy * dt, j.mort); if (S.phase === 'prep' && !j.mort) this._bornes(g, j, 0); }
    const l = Math.hypot(g.x - x0, g.y - y0); if (this.but && !hors) { this.but.bute = l < V * dt * .15 ? (this.but.bute || 0) + dt : 0; if (this.but.bute > .35) this.but = null; }
    this._allure(g, x0, y0, dt, ux * f); if (!j.mort) { g.pied += l; if (g.pied > FOULEE) { g.pied %= FOULEE; if (this.surPas) this.surPas({ x: g.x, y: g.y, dehors: M.pieces.some(p => p.dehors && g.y < p.y0 && g.y > p.y1) || ['campement', 'pied'].includes((S.route[S.route.length - 1] || {}).t) }); } if (!l) g.pied = FOULEE * .6; }
  }
  _allure(g, x0, y0, dt, ix) { const dx = g.x - x0, v = dt ? Math.hypot(dx, g.y - y0) / dt : 0; g.m = v > .25 ? 1 : 0; if (Math.abs(ix || 0) > .25) g.d = ix > 0 ? 1 : -1; else if (dt && Math.abs(dx) / dt > .7) g.d = dx > 0 ? 1 : -1; if (v > .6) { const k = Math.min(1, dt * 6); g.cx = lerp(g.cx, dx / dt / v, k); g.cy = lerp(g.cy, (g.y - y0) / dt / v, k); } }
  // Préparation : rester dans les trois derniers rangs. Dehors, on y va tout seul, vite. Rend vrai tant qu'on y va.
  _bornes(g, j, dt) {
    if (this.S.phase !== 'prep' || j.mort) return false; const o = this._salle(), x = borne(g.x, o.x - .4, o.x + 5.9), y = borne(g.y, o.y + 4.1, o.y + 6.7), d = Math.hypot(x - g.x, y - g.y); if (d < 1e-6) return false;
    if (!dt || d > 9) { g.x = x; g.y = y; return false; } const k = Math.min(1, dt * Math.max(5, d * 2.5) / d); g.x += (x - g.x) * k; g.y += (y - g.y) * k; return k < 1;
  }
  // Le sol a changé sous nos pieds (herse, meuble, corps) : on en sort en douceur, jamais collé.
  _degage(g, j, dt) {
    if (j.mort ? dedans(this.M, g.x, g.y) : marchable(this.M, g.x, g.y)) return; let p = solProche(this.M, g.x, g.y, 3);
    if (!p) { const o = this._salle(); p = solProche(this.M, o.x + 2.75, o.y + 5.8) || { x: o.x + 2.75, y: o.y + 5.8 }; g.x = p.x; g.y = p.y; return; } const d = dist(g, p), k = Math.min(1, dt * 6 / (d || 1)); g.x += (p.x - g.x) * k; g.y += (p.y - g.y) * k;
  }

  // Les autres : lus 120 ms en arrière, prolongés un court instant s'ils tardent, puis rattrapés sans à-coup.
  _ami(g, dt) {
    const R = g.rec, x0 = g.x, y0 = g.y; if (!R.length) { g.m = 0; return; } const t = this.t - RETARD; while (R.length > 2 && R[1].t <= t) R.shift();
    const a = R[0], b = R[1], z = R[R.length - 1]; let x, y; if (!b || t <= a.t) { x = a.x; y = a.y; } else { const q = Math.max(.02, b.t - a.t), k = t <= b.t ? (t - a.t) / q : b.m ? 1 + Math.min(t - b.t, .15) / q : 1; x = lerp(a.x, b.x, k); y = lerp(a.y, b.y, k); if (k > 1 && !g.mort && !marchable(this.M, x, y)) { x = b.x; y = b.y; } }
    const d = Math.hypot(x - g.x, y - g.y), k = 1 - Math.exp(-dt * 22), mx = dt * Math.max(8, d * 5), q = d ? Math.min(d * k, mx) / d : 0; if (d > 7) { g.x = x; g.y = y; } else { g.x += (x - g.x) * q; g.y += (y - g.y) * q; }
    this._allure(g, x0, y0, dt, 0); if (z.m && t < z.t + .1) g.m = 1; if (!g.m && z.d) g.d = z.d;
  }

  /* ── les compagnons ── */
  _guide(g) { let m = null, d = 1e9; for (const j of this.S.joueurs) { if (j.mort || (j.pid !== this.moi && (j.auto || !j.la))) continue; const q = this.gens.get(j.pid), e = q ? dist(q, g) : 1e9; if (e < d) { d = e; m = q; } } return m || (this.gens.get(this.moi) !== g ? this.gens.get(this.moi) : null); }
  _place(g, j, i) {
    const S = this.S, M = this.M; if (S.phase === 'prep' && !j.mort) { const o = this._salle(); return j.c === undefined || j.c === null ? null : { x: o.x + j.c + (j.r & 1) * .5, y: o.y + j.r * .866, pile: true }; }
    if (j.mort) { const a = S.ames && S.ames[j.pid], c = a && !a.fait && (a.portee === j.pid ? (M.lieux || []).find(l => l.id === 'corps:' + j.pid) : !a.portee && a); if (c) return { x: c.x, y: c.y }; }
    const L = this._guide(g); if (!L) return null; if (dist(L, g) > 18) { const p = solProche(M, L.x - L.cx, L.y - L.cy) || L; g.x = p.x; g.y = p.y; g.pts = null; }
    const s = i & 1 ? 1 : -1, ok = q => j.mort ? dedans(M, q.x, q.y) : marchable(M, q.x, q.y) && vue(M, L, q);
    const chef = S.joueurs.find(q => !q.mort && q.la && !q.auto), gc = chef && this.gens.get(chef.pid);
    if (gc && !gc.m && S.phase === 'libre') { const l = (M.lieux || []).find(l => l.mode === 'groupe' && l.actif !== false && !l.pris && Math.hypot(l.x - gc.x, l.y - gc.y) < (l.r || .8)); if (l) { const r = Math.min((l.r || .8) * .8, .75); let best = null, bd = 1e9; for (let k = 0; k < 12; k++) { const a = k / 12 * 6.2832, q = { x: l.x + Math.cos(a) * r, y: l.y + Math.sin(a) * r }; if (!(j.mort ? dedans(M, q.x, q.y) : marchable(M, q.x, q.y))) continue; if ([...this.gens.values()].some(h => h !== g && dist(h.pl && !h.m && h !== gc ? h.pl : h, q) < ECART)) continue; const d = dist(g, q); if (d < bd) { bd = d; best = q; } } if (best) { if (g.pl && g.lieu === l.id && dist(g.pl, gc) > ECART) return g.pl; g.lieu = l.id; return best; } } }
    g.lieu = null; const n = Math.hypot(L.cx, L.cy) || 1, cx = L.cx / n, cy = L.cy / n; for (const [c, a] of [[.62, .8], [.42, 1.15], [0, 1 + i * .75]]) { const q = { x: L.x - cx * a - cy * c * s, y: L.y - cy * a + cx * c * s }; if (ok(q)) return q; } return { x: L.x, y: L.y, loin: .8 };
  }
  _compagnon(g, j, i, dt) {
    const M = this.M, x0 = g.x, y0 = g.y; this._degage(g, j, dt); const p = this._place(g, j, i); let v = 0, ux = 0, uy = 0; g.pl = p;
    if (p) {
      const d = dist(g, p), fin = p.loin || .08; if (g.va ? d < fin : d > (p.pile || g.lieu ? .15 : .55) + (p.loin || 0)) g.va = !g.va;
      if (g.va) {
        g.ch = (g.ch || 0) - dt; if (j.mort) g.pts = [p]; else if (!g.pts || !g.pts.length || g.ch <= 0 || g.cle !== M.cle) { g.pts = chemin(M, g, solProche(M, p.x, p.y) || p, 1800); g.ch = g.pts.length > 1 ? .5 : .12; g.cle = M.cle; }
        while (g.pts.length > 1 && dist(g, g.pts[0]) < .16) g.pts.shift(); const q = g.pts[0], e = q ? dist(g, q) : 0; if (e > .02) { ux = (q.x - g.x) / e; uy = (q.y - g.y) / e; const V = (j.mort ? VESP : VIT) * borne(.7 + d * .32, .7, 1.4); v = g.pts.length > 1 ? V : Math.min(V, e * 7, e / (dt || 1)); }
      }
    }
    const k = 1 - Math.exp(-dt * 16); g.vx += (ux * v - g.vx) * k; g.vy += (uy * v - g.vy) * k; if (!v && Math.hypot(g.vx, g.vy) < .1) g.vx = g.vy = 0; if (g.vx || g.vy) [g.x, g.y] = avance(M, g.x, g.y, g.vx * dt, g.vy * dt, j.mort); this._allure(g, x0, y0, dt, 0);
  }
  // Un compagnon s'efface toujours : c'est lui qui bouge, jamais le joueur.
  _ecarte(g, j, dt) {
    const M = this.M, x0 = g.x, y0 = g.y, libre = (x, y) => j.mort ? dedans(M, x, y) : marchable(M, x, y);
    for (const h of this.gens.values()) {
      if (h === g || (!!h.mort !== !!g.mort)) continue; const d = dist(g, h); if (d >= ECART) continue; const a = d > .01 ? Math.atan2(g.y - h.y, g.x - h.x) : (g.pid < h.pid ? 0 : Math.PI);
      for (const e of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.14]) { const x = h.x + Math.cos(a + e) * ECART, y = h.y + Math.sin(a + e) * ECART; if (!libre(x, y) || [...this.gens.values()].some(q => q !== g && q !== h && !!q.mort === !!g.mort && Math.hypot(q.x - x, q.y - y) < ECART - .02)) continue; const l = Math.hypot(x - g.x, y - g.y), k = Math.min(1, dt * 6 / (l || 1)); g.x += (x - g.x) * k; g.y += (y - g.y) * k; break; }
    }
    if (Math.hypot(g.x - x0, g.y - y0) > dt * .6) g.m = 1;
  }

  /* ── l'envoi : 8 fois par seconde en marche, au départ et à l'arrêt tout de suite, 1 sinon ── */
  _part(g) { const e = this.t - g.env; if (e >= (g.m ? .125 : 1) - 1e-6 || (g.m !== g.em && e > .06)) this._envoie(g); }
  _envoie(g) { g.env = this.t; g.em = g.m; this.envoiePos({ x: cent(g.x), y: cent(g.y), d: g.d, m: g.m }, g.pid); }
}
