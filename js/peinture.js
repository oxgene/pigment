import { THREE, REG, V3, M4, TAU, clamp, lerp, damp, rnd, merge, petale } from './core.js?v=d24e7203';
import { sol } from './world.js?v=d24e7203';
import { DANGER } from './objets.js?v=d24e7203';
const a = V3(), BLANCS = [0xffffff, 0xdfe6ff], VIFS = [0xff2f86, 0x19dcc9, 0xffa416];
export const REGLE = { souffle: .7, /* l'esquive et l'élan reviennent d'autant plus vite */ arme: 1.13, /* seul : il ne se cumule pas avec le suivant */ faible: 1.08, /* l'ennemi est sur ta couleur, pas toi */ get abri() { return DANGER.abri[REG]; }, coups: 8, soin: .5 };
const PORTE = REG === 3 ? 15 : 4.5, POSE = REG === 3 ? 15 : 7;
export class Peinture {
  constructor(j) {
    this.j = j; j.peinture = this; this.sur = false; this.n = 0; this.tC = 0; this.sig = 0; this.tE = 5; this.ef = null; this.tN = 6; this.dit = {}; this.st = { sur: 0, t: 0, soin: 0, efface: 0, sauve: 0, coups: 0 };
    const P = j.prog, r0 = P.recoit, g0 = P.avant, me = this;
    P.recoit = function (d, de, qui) { const y = r0.call(this, d, de, qui); me.recu(y, de); if (y && me.sur && !(qui && qui.mati)) me.retenu(); return y && me.sur ? Math.max(.2, Math.round(y * REGLE.abri * 10) / 10) : y; };
    P.avant = function (f, d, g) { let k = 1; if (me.sur && me.tC > 0) k = REGLE.arme; else if (f.pos && !f.vole && !f.sceaux && j.monde.vivant(f.pos.x, f.pos.z) && f.pos.y - sol(f.pos.x, f.pos.z) < 4) k = REGLE.faible; return g0.call(this, f, d, g) * k; };
  }
  fort() { return this.sur && this.tC > 0; }
  trait(h, r, a0, a1, t, d) { this.iT = ((this.iT || 0) + 1) % 3; this.j.fx.arc(h.g, r * 1.28, a0, a1, t + .06, VIFS[this.iT], 1.05, d * 1.25); }
  eclat(f) { const j = this.j; if (!f.centre) return; f.centre(a); j.fx.gerbe(a, VIFS, 20, 14, { s: 2.4, l: .6 }); j.fx.onde(a.x, a.y - .4, a.z, 3.6 + (f.r || 1), VIFS[this.iT || 0], .3); if (!(j.tps < this.tE0)) { this.tE0 = j.tps + .06; j.snd.teinte && j.snd.teinte(j.serie ? j.serie() : 0); } }
  retenu() { const h = this.j.h; if (REG === 1) return this.j.fx.gerbe(a.copy(h.pos).setY(h.pos.y + .7), [VIFS[1]], 7, 5, { s: .8, l: .5 }); /* acte I : la peinture retient le coup d'une seule couleur, sans anneau */ this.j.fx.gerbe(a.copy(h.pos).setY(h.pos.y + 1), VIFS, 20, 9, { s: 1.6 }); this.j.fx.onde(h.pos.x, h.pos.y + .4, h.pos.z, 4, VIFS[1], .4); }
  pieds(dt, on) {
    const j = this.j, p = j.h.pos; if (!this.co) { if (!on && !this.combat()) return; const l = []; for (let i = 0; i < 9; i++) { const an = i / 9 * TAU, x = Math.sin(an), z = Math.cos(an); l.push({ g: petale(.95, .30, 0, 6).rotateX(Math.PI / 2), m: M4(x * 1.02, 0, z * 1.02, 0, an, 0), c: 0x160a1c }, { g: petale(.74, .19, 0, 6).rotateX(Math.PI / 2), m: M4(x * 1.12, .012, z * 1.12, 0, an, 0), c: [0xff5fa4, 0x4ff0de, 0xffc860][i % 3] }); } this.co = new THREE.Mesh(merge(l), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); this.co.renderOrder = 6; this.co.frustumCulled = false; j.scene.add(this.co); this.kO = 0; this.bC = 0; }
    /* indemne, elle se fond dans l'herbe ; touchée ou presque à terre, elle ressort, avec autant de pétales qu'il lui reste de vie */ { const h = j.h, vi = clamp(h.hp / (h.max || 1), 0, 1); if (h.hp < (this.pv0 ?? h.hp) - .01) this.tV = 3.5; this.pv0 = h.hp; this.tV = Math.max(0, (this.tV || 0) - dt); const v = this.tV > 0 || vi <= .35 ? 1 : 0; this.kV = damp(this.kV || 0, v, v ? 12 : 1.6, dt); if (v && !on && h.surSol && h.et !== 'mort' && this.combat()) on = true; const g = this.co.geometry, nn = g.index ? g.index.count : g.attributes.position.count; g.setDrawRange(0, nn / 9 * Math.max(1, Math.ceil(vi * 9 - .01))); this.co.material.color.setRGB(lerp(.30, 1, this.kV), lerp(.48, 1, this.kV), 1); }
    if (on && !this.vO) { if (this.kV > .5) j.fx.onde(p.x, p.y + .1, p.z, 3.4, VIFS[1], .35); if (!(this.tG > j.tps)) { this.tG = j.tps + 3; j.snd.goutte(); } } this.vO = on; this.kO = damp(this.kO, on ? 1 : 0, on ? 12 : 8, dt); this.bC = Math.max(0, this.bC - dt * 5); const m = this.co; m.visible = this.kO > .03; if (!m.visible) return; m.position.set(p.x, Math.max(p.y, sol(p.x, p.z)) + .14, p.z); m.rotation.y += dt * (.7 + 5 * this.bC); m.scale.setScalar(this.kO * lerp(.62, 1.05, this.kV) * (1 + (.08 + .3 * this.kV) * this.bC)); m.material.opacity = lerp(.26, .95, this.kV) * this.kO;
  }
  charge(S) { this.dit = S.pei || {}; } sauve(S) { S.pei = this.dit; }
  une(k, t, d = 4) { if (this.dit[k] || this.combat() === 2) return; /* jamais une leçon face à un Porteur */ this.dit[k] = 1; this.j.crie(t, d); }
  image(dt, c) {
    const j = this.j; let e = this.im; if (e) { if ((this.tI -= dt) <= 0 || c) { e.remove(); this.im = null; if (this.tI > 2) this.dit.b = 0; } return; }
    if (this.dit.b || c || j.occupe || j.chaud || j.nuit > .5 || !j.h.surSol || !(j.sources && j.sources.filter(s => s.et === 'libre').length > 1) || document.getElementById('ob').classList.contains('on') || (this.tA = (this.tA || 0) + dt) < 4) return;
    this.dit.b = 1; this.tI = 6; this.tA = 0; e = this.im = document.createElement('div'); e.style.cssText = 'position:absolute;left:calc(14px + var(--sa-left));top:calc(98px + var(--sa-top));display:flex;align-items:center;gap:8px;padding:5px 14px 5px 6px;max-width:234px;background:#fff8ea;color:#14111c;border-radius:22px 22px 22px 5px;font-weight:700;font-size:.86rem;line-height:1.2;box-shadow:0 4px 18px #0006';
    e.innerHTML = '<svg viewBox="0 0 80 60" width="80" height="60"><ellipse cx="40" cy="34" rx="36" ry="21" fill="#14111c"/><ellipse cx="40" cy="34" rx="25" ry="14" fill="#19dcc9"/><ellipse cx="33" cy="31" rx="8" ry="4" fill="#ff2f86"/><ellipse cx="49" cy="37" rx="8" ry="4" fill="#ffa416"/><ellipse cx="40" cy="34" rx="31" ry="17.500" fill="none" stroke="#fff" stroke-width="5"/><g fill="none" stroke="#14111c" stroke-width="8" stroke-linecap="round"><path d="M22 8L34 26M38 5L48 25M55 7L61 24"/></g><path d="M22 8L34 26M38 5L48 25M55 7L61 24" fill="none" stroke="#ff2f86" stroke-width="4.500" stroke-linecap="round"/></svg><span>Cercle blanc ? Frappe trois fois</span>'; document.getElementById('hud').append(e);
  }
  combat() { const j = this.j; if (j.boss && !['erre', 'paix'].includes(j.boss.et) || j.boss2 && j.boss2.et === 'combat') return 2; for (const f of j.foes) if (!f.mort && f.pos.distanceToSquared(j.h.pos) < 1600) return 1; return 0; }
  efface(x, z, r, ami = true) { const j = this.j; if (!j.monde.vivant(x, z)) return 0; const n = j.monde.efface(x, z, r); if (n) { this.st.efface += n; a.set(x, sol(x, z) + .4, z); j.fx.gerbe(a, BLANCS, 10, 6, { h: 2 }); const c = j.coop; if (ami && j.duo && c && c.peint) c.peint.push([Math.round(x), Math.round(z), -Math.round(r), 1]); } return n; }
  recu(d, de) { if (!d || !this.sur) return; const j = this.j, h = j.h; this.st.sauve += d * (1 - REGLE.abri); let x = h.pos.x, z = h.pos.z; if (j.nuit > .5) { const an = de && de.x !== undefined ? Math.atan2(de.x - x, de.z - z) : rnd(TAU); x += Math.sin(an) * 8; z += Math.cos(an) * 8; } this.plus = [x, z]; }
  evt(n, f) {
    const j = this.j, h = j.h; if (n === 'touche' && f && !this.enC) { if (this.fort()) { this.bC = 1; if (!f.mati) { this.eclat(f); j.gel(.09); j.secoue(.24); } j.vib(26, .7); }
      const y = h.pos.y - sol(h.pos.x, h.pos.z); this.st.coups++; this.tC = Math.max(this.tC, 1); if (y < POSE && (REG === 3 || f.boss || !f.pos || f.pos.y - sol(f.pos.x, f.pos.z) >= 6) || y < 3) this.pose(h.pos.x, h.pos.z, 3.4);
      if (this.sur && h.hp < h.max && ++this.n >= REGLE.coups) { this.n = 0; const v = h.hp; h.soigne(REGLE.soin); this.st.soin += h.hp - v; j.fx.gerbe(a.copy(h.pos).setY(h.pos.y + 1), VIFS, 12, 5, { g: -4 }); j.snd.goutte(); this.une('s', 'Sur ta couleur, chaque coup te rend un peu de vie.', 4); }
    }
    if (n === 'mort' || n === 'renait') { this.ef = null; this.n = 0; }
  }
  pose(x, z, r) { const j = this.j; const n = j.monde.fleurit(x, z, r, .5, false), c = j.coop; if (n && j.duo && c && c.lie && c.peint && c.peint.length < 20) c.peint.push([Math.round(x), Math.round(z), Math.round(r), .5]); }
  maj(dt) {
    const j = this.j, h = j.h, M = j.monde, p = h.pos; if (j.cine || j.ecran) { this.pieds(dt, false); return; } const c = this.combat(), y = p.y - sol(p.x, p.z); this.tC = c ? 1.5 : Math.max(0, this.tC - dt); this.image(dt, c);
    this.sur = h.et !== 'mort' && y < PORTE && M.vivant(p.x, p.z); this.pieds(dt, this.sur && !!c && h.surSol); if (this.sur && c) { if (h.esqCd > 0) h.esqCd = Math.max(0, h.esqCd - dt * REGLE.souffle); if (j.souffle && j.souffle.cd > 0) j.souffle.cd = Math.max(0, j.souffle.cd - dt * REGLE.souffle); if (h.surSol && (this.tS = (this.tS || 0) + dt) > .5) this.une('c', 'Sur ta couleur, tu frappes plus fort et ton souffle revient plus vite.', 4); } if (this.plus) { const q = this.plus; this.plus = null; this.efface(q[0], q[1], 5); if (c) this.une('e', 'Les coups ennemis effacent ta couleur. Repeins en frappant.', 4); }
    if (!c || h.et === 'mort') { this.ef = null; this.tE = Math.max(this.tE, 3); return this.nuit(dt); }
    this.st.t += dt; if (this.sur) { this.st.sur += dt; if ((this.sig -= dt) <= 0 && this.kV > .5) { this.sig = .22; a.set(p.x + rnd(-.8, .8), p.y + .15, p.z + rnd(-.8, .8)); j.fx.gerbe(a, VIFS, 1, 1.5, { g: -3, s: .7, l: .6 }); } }
    for (const f of j.foes) { if (f.mort) continue; const e = f.et; if (e !== f.peE) { if (f.peE === 'frappe' && (f.lourd || f.chasseur) && f.pos.y - sol(f.pos.x, f.pos.z) < 5) this.efface(f.pos.x, f.pos.z, f.boss ? 6.5 : 5); f.peE = e; } }
    if (c === 2) { if (this.ef) { const q = this.ef; q.t -= dt; if (this.st.coups - q.c >= 3) { this.ef = null; this.tE = rnd(6, 8); a.set(q.x, sol(q.x, q.z) + .5, q.z); j.fx.onde(q.x, a.y, q.z, 8, 0xff2f86, .5); j.fx.gerbe(a, VIFS, 20, 9, { h: 4 }); this.pose(q.x, q.z, 6); j.texte('Ta couleur tient', 1); } else if (q.t <= 0) { this.efface(q.x, q.z, 7.5); j.fx.onde(q.x, sol(q.x, q.z) + .3, q.z, 9, 0xffffff, .5); j.snd.tari && j.snd.tari(); this.ef = null; this.tE = rnd(6, 9); } } else if (this.sur && !(j.boss2 && j.boss2.solNu) && (this.tE -= dt) <= 0) { this.ef = { x: p.x, z: p.z, t: 1.8, c: this.st.coups }; j.fx.onde(p.x, sol(p.x, p.z) + .25, p.z, 7.5, 0xffffff, 1.7); } }
    this.nuit(dt);
  }
  nuit(dt) {
    const j = this.j, S = j.survie, p = j.h.pos; if (!S || !S.actif || !(j.nuit > .8) || !j.meneur || !S.sauf || j.h.refS || (this.tN -= dt) > 0) return; this.tN = 5; const an = rnd(TAU), s = Math.sin(an), k = Math.cos(an); let d = 4; while (d < 60 && j.monde.vivant(p.x + s * d, p.z + k * d)) d += 4; if (d >= 60) return; d = Math.max(4, d - 4); const x = p.x + s * d, z = p.z + k * d; j.fx.onde(x, sol(x, z) + .3, z, 6, 0xffffff, .7); this.efface(x, z, 5);

  }
  large(x, z, R = 32) { const M = this.j.monde; let n = 0, t = 0; for (let i = -R; i <= R; i += 4) for (let k = -R; k <= R; k += 4) if (i * i + k * k <= R * R) { t++; if (M.vivant(x + i, z + k)) n++; } return clamp(n / t, 0, 1); }
}
