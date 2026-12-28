import { REG } from './core.js?v=abee2305';
const $ = i => document.getElementById(i), MIN = 4, tact = () => document.body.classList.contains('tact');
const NOMS = new Set(['Lame', 'Aile', 'Grimper', 'Parade', 'Esquive', 'Piquer', 'Lâcher', 'Lâche', 'Tiens', 'Corolle', 'Viser']), nomme = html => { const m = /<b>([^<]+)<\/b>/.exec(html); return m && NOMS.has(m[1]) ? m[1] : ''; };
const ecrit = p => { if (!p.mot || !p.bouton || !tact()) return true; if (p.bouton === 'tT' && !$('tac').classList.contains('td')) return false; if (p.bouton === 'tV' && ($('tac').classList.contains('td') || !$('tV').classList.contains('la'))) return false; const e = $(p.bouton); return !(p.bouton === 'tP' && e.style.display === 'none') && (e._t || e.textContent.trim()) === p.mot; };
const ROLE = { Parade: 'p', Esquive: 'e', Piquer: 'q', Lâche: 'q', Lâcher: 'l' }, LEC = '<b>Un bouton, trois gestes</b> : à l’arrêt Parade, en courant Esquive, en l’air Piquer';
const CSS = '#aide.fait{color:#19dcc9}#aide.fait b{color:#19dcc9}#tac #tE{transition:border-radius .12s}#tac #tE::before{content:"";display:block;width:22px;height:17px;margin:0 auto 1px;background:currentColor}#tac #tE[data-r=p]{border-radius:20px 20px 50% 50%;background:rgba(150,92,0,.66);border-color:#ffc65a}#tac #tE[data-r=p]::before{clip-path:polygon(0 0,100% 0,100% 50%,50% 100%,0 50%)}#tac #tE[data-r=e]{border-radius:50%;background:rgba(190,24,56,.62);border-color:#ff9aa6}#tac #tE[data-r=e]::before{clip-path:polygon(0 50%,35% 0,35% 35%,65% 35%,65% 0,100% 50%,65% 100%,65% 65%,35% 65%,35% 100%)}#tac #tE[data-r=q]{border-radius:50% 50% 50% 13px;background:rgba(6,116,106,.68);border-color:#19dcc9}#tac #tE[data-r=q]::before{clip-path:polygon(30% 0,70% 0,70% 45%,100% 45%,50% 100%,0 45%,30% 45%)}#tac #tE[data-r=l]::before{display:none}#tac #tE.nul{opacity:.4}#tac #tE[data-r=p]:not(.or):not(.pulse){animation:rbp .26s}#tac #tE[data-r=e]:not(.or):not(.pulse){animation:rbe .26s}#tac #tE[data-r=q]:not(.or):not(.pulse){animation:rbq .26s}@keyframes rbp{45%{transform:scale(1.16)}}@keyframes rbe{45%{transform:scale(1.16)}}@keyframes rbq{45%{transform:scale(1.16)}}';
export class Consigne {
  constructor(j) { this.j = j; j.cons = this; this.L = new Map(); this.c = null; this.t = 0; this.tu = new Map(); this.rol = this.rolT = this.rolV = 0; this.r = ''; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); }
  bloque() { if (!this.lou) this.nBl = (this.nBl || 0) + 1; } lourd() { if (this.nBl > 1 || this.louT > 0) { this.lou = 1; this.fait('lourd'); } }
  apprend(dt) { if (this.lou || !(this.nBl > 1)) return; if (this.c && this.c.id === 'lourd' && (this.louT = (this.louT || 0) + dt) > 12) { this.lou = 1; return; } this.propose('lourd', tact() ? 'Garde <b>Lame</b> enfoncé : sa garde cède' : 'Garde le <b>clic</b> enfoncé : sa garde cède', 'tA', 2); }
  sauve(S) { S.rol = this.rol; S.lou = this.lou || 0; } charge(S) { this.lou = S.lou || 0; this.rol = S.rol || S.lib && S.lib[1] || S.reg > 1 ? 1 : 0; }
  role(dt) {
    const j = this.j, e = $('tE'), r = ROLE[e._t] || 'l'; if (r !== this.r) { this.r = r; e.dataset.r = r; }
    if (this.rol || REG !== 1 || !tact() || r === 'l') return; const c = this.c; if (c && c.id === 'role') { this.rolT += dt; this.rolV |= r === 'p' ? 1 : r === 'e' ? 2 : 4; if (this.rolV === 7 && this.rolT > 3 || this.rolT > 16) { this.rol = 1; this.fait('role'); return; } }
    if (j.frp && !j.chaud && !(c && c.id !== 'role' && c.rang > 2)) this.propose('role', LEC, 'tE', 2);
  }
  get debut() { const s = this.j.sources; return REG === 1 && !!s && !s.some(q => q.et === 'libre'); }
  auSol() { const j = this.j; if (this.t > (this.ciT || 0)) { this.ciT = this.t + .3; this.ci = j.foes.some(f => !f.mort && f.ciel && f.dh < 30); } return this.ci || this.t - (this.tPo === undefined ? -99 : this.tPo) < 8; }
  attend(p) { if (p.rang > 2 || !this.debut) return false; const o = $('dit').style, i = $('info').style; return this.t - (this.tFe === undefined ? -99 : this.tFe) < 3 || +o.opacity > .1 && o.visibility !== 'hidden' || +i.opacity > .1; }
  propose(id, html, bouton, rang = 1, fini = null) { if (bouton === 'tS' && rang < 3 && this.auSol()) { this.L.delete(id); const c = this.c; if (c && c.id === id) this.ferme(); return; } let p = this.L.get(id); if (!p) this.L.set(id, p = { id }); if (p.html !== html) { p.html = html; p.mot = nomme(html); } p.bouton = bouton; p.rang = rang; p.fini = fini; p.vu = this.t; }
  fait(id) { this.L.delete(id); const c = this.c; if (c && c.id === id && c.ok === undefined) { c.ok = c.t; $('aide').classList.add('fait'); this.pouls(null); } }
  pouls(b) { if (this.b === b) return; if (this.b) $(this.b).classList.remove('pulse'); if (b) $(b).classList.add('pulse'); this.b = b; }
  ferme() { if (this.c) { this.tu.set(this.c.id, this.t); this.tFe = this.t; } this.c = null; this.pouls(null); const e = $('aide'); e.style.opacity = 0; e._i = -1; }
  ouvre(p) { if (/pose-toi/i.test(p.html)) this.tPo = this.t; const e = $('aide'); this.c = { id: p.id, rang: p.rang, html: p.html, mot: p.mot, bouton: p.bouton, t: 0 }; e.classList.remove('fait'); e.innerHTML = p.html; e._i = p.rang > 2 ? -7 : 99; this.pouls(p.bouton); }
  meilleure() { let m = null; for (const p of this.L.values()) if (ecrit(p) && (!this.c || p.id !== this.c.id) && (p.rang > 2 || !(this.t - (this.tu.get(p.id) ?? -99) < 7)) && (!m || p.rang > m.rang)) m = p; return m; }
  hud(dt) {
    const j = this.j, e = $('aide'); this.t += dt; this.role(dt); this.apprend(dt); for (const [k, p] of this.L) if (this.t - p.vu > .3) this.L.delete(k); else if (p.fini && p.fini()) this.fait(k);
    if (j.cine || j.muette || j.ecran || j.adieu || j.h.et === 'mort' || +$('carte').style.opacity > 0) { e.style.opacity = 0; if (j.cine || j.h.et === 'mort') this.c && this.ferme(); return; }
    let c = this.c, m = this.meilleure(); if (c) {
      const l = this.L.get(c.id); if (e._sv !== 'hidden') c.t += dt; if (l && l.html !== c.html && c.ok === undefined && ecrit(l) && (l.mot !== c.mot || c.t >= MIN)) { /* le bouton a changé de nom : le texte aussi, tout de suite */ c.html = e.innerHTML = l.html; c.mot = l.mot; c.bouton = l.bouton; c.t = 0; }
      const lu = ecrit(c); if (c.ok === undefined && lu) this.pouls(c.bouton);
      const passe = m && m.rang > 2 && (c.rang < 3 || c.t > 2), fin = c.ok !== undefined ? c.t >= (lu ? Math.max(MIN, Math.min(c.ok + .7, MIN + .7)) : c.ok + .7) : !lu || c.t >= MIN && (!l || m && m.rang >= c.rang && c.t > 9); if (passe || fin) { const coupe = passe && !fin || !lu && c.ok === undefined; this.ferme(); if (coupe) this.tu.delete(c.id); } }
    if (!this.c && m && !this.attend(m)) this.ouvre(m); if (this.c) e.style.opacity = 1;
  }
}
