import { REG } from './core.js?v=abee2305';
const $ = i => document.getElementById(i), dit = () => $('tE')._t, plonge = () => $('tac').classList.contains('td'); // le mot écrit sur le bouton, à cet instant
const TX = {
  or: [() => dit() === 'Parade' || dit() === 'Esquive' ? 'Or : <b>sans bouger</b>, Parade juste avant le coup' /* une seule phrase, que le pouce bouge ou non */ : 'Or, tu peux parer : <b>pose-toi</b> d’abord', () => 'Or, tu peux parer : <b>Maj</b>, sans bouger, juste avant le coup'],
  ha: [() => plonge() ? 'Sa tête est nue : garde <b>Tiens</b> appuyé' : 'Sa tête est nue : passe au-dessus avec <b>Aile</b>', () => 'Sa tête est nue : monte, puis tiens <b>Maj</b>'],
  so: [() => 'Il ne vise que le ciel : <b>pose-toi</b>, coupe ses échasses', () => 'Il ne vise que le ciel : <b>pose-toi</b>, coupe ses échasses'],
  ro: [() => dit() === 'Esquive' || dit() === 'Parade' ? 'Rouge : <b>pousse de côté</b> et touche Esquive' : 'Rouge : <b>écarte-toi</b>', () => 'Rouge, écarte-toi : <b>Maj</b>, en allant de côté']
};
const une = L => { let n = 0; for (const s of L) if (s.et === 'libre') n++; return n === 1; }, pres = L => { for (const f of L) if (!f.mort && f.dh < 40) return true; return false; }, voit = i => +$(i).style.opacity > .1;
export class Premiers {
  constructor(j) { this.j = j; this.l = { n: 0 }; this.act = null; this.t = 0; this.rp = 0; j.premiers = this; }
  sauve(S) { S.lec = this.l; }
  charge(S) { if (S.lec) this.l = { ...S.lec }; else if (S.lib && S.lib[1] || S.reg > 1) this.l = { or: 9, ro: 9, ha: 1, so: 1, pe: 1, n: 9 }; if (this.l.n === undefined && S.lec) this.l.n = 9; }
  lecon(k) { if (REG !== 1 || k.solo || k.x === 0 && k.z === 372) return null; /* les deux premiers rinceurs sont seuls */ const L = [['goutte', 'goutte'], ['belier'], ['ecorce'], ['guetteur']], n = (this.l.n || 0) + this.j.vu.CAMPS.filter(q => q !== k && q.l && q.lec !== undefined).length; if (n >= L.length) { delete k.lec; return null; } k.lec = n; return L[n]; }
  evt(n, x) { if (n === 'camp' && x && x.lec !== undefined) this.l.n = (this.l.n || 0) + 1; if (n === 'rate' && (this.l.or || 0) < 9) this.l.or = Math.min(this.l.or || 0, 2); /* une parade ratée rappelle la leçon au prochain coup doré */ if (n === 'pare') { this.l.or = 9; if (this.act === 'or') this.fin(); } }
  menace() { const j = this.j; let m = null, d = 11; for (const f of j.foes) if (!f.mort && f.et === 'arme' && f.dh < d && f.cib === j.h) { d = f.dh; m = f; } return m; }
  maj(dt) {
    const j = this.j, h = j.h; if (REG !== 1) return; this.rp = Math.max(0, this.rp - dt);
    if (h.et === 'pique') this.pq = 1; else if (this.pq) { this.pq = 0; if (h.surSol && h.raide > 0 && !this.l.pe && h.nDore + (this.np = (this.np || 0) + 1) > 1) { this.l.pe = 1; j.dit('Chaque plongeon rend sa couleur au sol. Ce que tu peins te gardera, la nuit.', 5); } }
    if (j.duo && !this.l.dos && j.foes.some(f => !f.mort && f.lourd && f.dh < 16)) { this.l.dos = 1; j.crie('L’un l’occupe, l’autre frappe dans son dos.', 4); }
    if (!this.l.he && !j.cine && !j.nuit && une(j.sources) && !pres(j.foes) && (this.tH = (this.tH || 0) + dt) > 22) { this.l.he = 1; if ((j.val['l.heron'] || 0) < 3) j.dit('À l’est de la plaine, un héron de paille monte la garde. Il est assis sur du linge.', 5); }
    if (this.act || this.rp > 0 || j.doux || h.et === 'mort') return; for (const f of j.foes) { if (f.mort || f.dh > 24 || f.et === 'nait') continue; const k = f.enHaut && (f.nLe > 0 || f.tre > 0) ? 'ha' : f.ciel && f.et === 'arme' ? 'so' : 0; if (k && !this.l[k]) { this.l[k] = 1; this.act = k; this.f = f; this.t = 3.5; j.rap = 0; j.ralenti = Math.max(j.ralenti, .6); return; } } if (this.l.or > 2 && this.l.ro) return;
    const f = this.menace(); if (!f) return; const k = f.teinte ? 'or' : 'ro'; if (k === 'or' ? this.l.or > 2 || !h.surSol : this.l[k]) return; if (f.te < .2) return;
    this.l[k] = (this.l[k] || 0) + 1; this.act = k; this.f = f; this.t = 3; j.rap = 0; j.ralenti = Math.max(j.ralenti, 1.1); // l'or revient jusqu'à la première parade, trois fois au plus ; les autres une seule fois
  }
  fin() { if (this.act) this.j.cons.fait('p' + this.act); this.act = null; this.rp = 1.5; }
  place() { const b = $('but'), W = this.j.vu ? this.j.vu.W : null; if (b._x === undefined || !W) return; const x = b._x, y = b._y, mi = Math.abs(x - W.w / 2) < W.w * .42, ks = mi && (y < 190 && voit('aide') || y < 215 && voit('info')), k = ks || $('ob').classList.contains('on') && (document.body.classList.contains('tact') ? x < 330 && y < 190 && y > 80 : x < 440 && y < 300 && y > 85); const f = ks || k && this.j.boss2 && this.j.boss2.et === 'combat', m = f && y < 225 && !(document.body.classList.contains('tact') && x > innerWidth - 300) /* jamais sous les boutons du pouce */ ? Math.round(225 - y) : 0; /* sous un conseil ou face à un Porteur du ciel, la pointe descend sous le texte au lieu de disparaître */ if (m !== this.vm) { this.vm = m; b.style.marginTop = m ? m + 'px' : ''; } const A = $('act').classList, c = k && !f || x > W.w - 400 && y < 170 && A.contains('coin') && A.contains('on') /* un bouton posé là passe devant la pointe */; if (c !== this.vk) { this.vk = c; b.style.opacity = c ? 0 : 1; } }
  vise(dt) {
    if (this.l.vi) return; const j = this.j, c = j.cons.c; if ($('tV').classList.contains('ok') || (this.viT = (this.viT || 0) + (c && c.id === 'vis' ? dt : 0)) > 9) { this.l.vi = 1; j.cons.fait('vis'); return; }
    if (j.cine || j.h.et === 'mort') return; let n = 0; for (const f of j.foes) if (!f.mort && !f.leger && f.et !== 'nait' && f.et !== 'dort' && f.pos.distanceToSquared(j.h.pos) < 484) n++; this.viS = j.h.surSol ? (this.viS || 0) + dt : 0; if (n > 1 && this.viS > .4) j.cons.propose('vis', document.body.classList.contains('tact') ? '<b>Viser</b> garde un ennemi à l’image' : '<b>X</b> garde un ennemi à l’image', document.body.classList.contains('tact') ? 'tV' : null, 2);
  }
  hud(dt) {
    this.place(); this.vise(dt); if (!this.act) return; const j = this.j, h = j.h; if ((this.t -= dt) <= 0 || j.cine || h.et === 'mort') { this.act = null; this.rp = 1.5; return; }
    j.cons.propose('p' + this.act, TX[this.act][document.body.classList.contains('tact') ? 0 : 1](), this.act === 'so' ? null : this.act === 'ha' ? plonge() ? 'tT' : 'tS' : 'tE', 3);
  }
}
