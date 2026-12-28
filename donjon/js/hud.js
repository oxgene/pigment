// Interface du monde continu : rare, posée sur la scène, jamais un écran de choix.
import { CLASSES, ARCHETYPES, archeDe, PACTES, MONSTRES, VOIES, calcule, mod, talentDe, voiesActives } from './classes.js?v=aa71aca0';
import { OBJETS, EVENEMENTS } from './donjon.js?v=aa71aca0';
import { portrait } from './scene.js?v=aa71aca0';
import { FILS, JOURNAL_FILS } from './fils.js?v=aa71aca0';
import { JOURNAL } from './scenes.js?v=aa71aca0';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const STATS = ['FOR', 'DEX', 'CON', 'INT', 'SAG', 'CHA'], TPS = 20, NIV_MAX = 10;
const STN = { FOR: 'Force', DEX: 'Dextérité', CON: 'Constitution', INT: 'Intelligence', SAG: 'Sagesse', CHA: 'Charisme' };
const STD = { FOR: 'attaque de mêlée et PV', DEX: 'vitesse, critique, esquive', CON: 'PV et armure', INT: 'puissance des sorts', SAG: 'soins et résistance', CHA: 'mana et dés' };
const LST = [['pvMax', 'PV'], ['atk', 'Attaque'], ['vit', 'Vitesse'], ['arm', 'Armure'], ['res', 'Résist.'], ['mag', 'Sorts %'], ['crit', 'Critique %'], ['esquive', 'Esquive %'], ['portee', 'Portée']];
const GENRE = { arme: 'Arme', armure: 'Armure', relique: 'Relique' };
const REPOS = [['Dormir', 'Une blessure de moins pour chacun.'], ['S’entraîner', '+45 expérience pour chacun.'], ['Remplir la lampe', '+1 torche, quatre au plus.']];
const sg = n => (n >= 0 ? '+' : '−') + Math.abs(n), pl = n => n > 1 ? 's' : '', nomsDe = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1];
const remplace = (h, id) => { const t = OBJETS[id].type, l = (h.objets || []).filter(o => OBJETS[o] && OBJETS[o].type === t); return l.length < (t === 'relique' ? 2 : 1) ? null : l.reduce((a, b) => OBJETS[b].rarete < OBJETS[a].rarete ? b : a); };
const texteGains = g => { if (!g) return ''; if (typeof g === 'string') return g; if (Array.isArray(g)) return g.join(', '); const l = [];
  if (g.or) l.push(`${sg(g.or)} or`); if (g.xp) l.push(`+${g.xp} expérience`); if (g.torche) l.push(`${sg(g.torche)} torche`);
  if (g.objet) l.push('un objet'); if (g.blessure) l.push(g.blessure < 0 ? 'une blessure de moins pour chacun' : 'une blessure pour chacun'); if (g.blessureUn) l.push('une blessure');
  if (g.stat && typeof g.stat === 'object') for (const k in g.stat) l.push(`${sg(g.stat[k])} ${STN[k] || k}`); if (g.combat) l.push('embuscade'); return l.join(', '); };
const duree = t => Math.max(2.2, Math.min(7.5, 1.3 + t.length * .058));

export class Hud {
  constructor({ racine, agir, son, partager, quitter }) {
    Object.assign(this, { agir, son, partager, quitter, S: null, M: null, moi: null, info: {}, L: null, C: null, file: [], ligne: null, reste: 0, dits: [], des: [], ouvert: null, tab: null, posLieu: 0, basY: 0 });
    try { this.muet = !!JSON.parse(localStorage.getItem('tour.muet')); } catch (e) { this.muet = false; }
    const r = this.r = document.createElement('div'); r.className = 'hud';
    r.innerHTML = `<div class="u-haut"></div><div class="u-lieu"></div><div class="u-mot" role="status"></div><div class="u-monde"><button class="u-bulle" data-k="suite" hidden></button></div>
      <div class="u-bas"><button class="u-voix" data-k="suite" hidden></button><div class="u-aide"></div><div class="u-carte" hidden></div><div class="u-lutte"></div><div class="u-rang"><div class="u-heros"></div><div class="u-geste"></div></div></div>
      <div class="u-volet" hidden><div class="u-page"></div></div><div class="u-fin" hidden></div>`;
    racine.appendChild(r); const q = c => r.querySelector('.u-' + c);
    for (const c of ['haut', 'lieu', 'mot', 'monde', 'bulle', 'bas', 'voix', 'aide', 'carte', 'lutte', 'heros', 'geste', 'volet', 'page', 'fin']) this[c + 'E'] = q(c);
    r.addEventListener('click', e => this._clic(e));
    // Sur la fin, le premier contact rend la main au lecteur.
    for (const t of ['pointerdown', 'wheel']) this.finE.addEventListener(t, () => { this.finMain = true; }, { passive: true });
    new ResizeObserver(() => this._mesure()).observe(this.basE); addEventListener('resize', () => this._mesure());
  }
  _mesure() { const a = this.r.getBoundingClientRect(); this.W = a.width; this.H = a.height; this.basY = this.basE.getBoundingClientRect().top - a.top; }
  _pose(el, h) { if (el._h === h) return false; el._h = h; el.innerHTML = h; el.querySelectorAll('canvas[data-t]').forEach(c => this._peint(c)); return true; }
  _peint(c) { const n = +c.dataset.n || 48; c.style.width = c.style.height = n + 'px'; try { portrait(c, c.dataset.t, { taille: n }); } catch (e) { c.style.background = '#3a3935'; } }
  _j(pid = this.moi) { return this.S && this.S.joueurs.find(j => j.pid === pid); }
  _nom(pid) { const j = this._j(pid); return j ? pid === this.moi ? 'toi' : j.nom : ''; }
  _bruit(n) { try { this.son && this.son.joue(n); } catch (e) {} }

  maj(S, M, moi, info = {}) {
    const neuf = !this.S; this.S = S; this.M = M; this.moi = moi; this.info = info; if (!this._j()) return;
    if (this.L) this.L = (M && M.lieux || []).find(l => l.id === this.L.id) || null;
    if (!this.W) this._mesure();
    const ici = S.route && S.route[S.route.length - 1], cle = S.phase === 'salon' ? 'g' : ici ? S.route.length + ':' + (ici.id || ici.t) : '';
    if (cle !== this.cleLieu) { this.cleLieu = cle; const t = ici && ici.titre || (S.phase === 'salon' || ici && ici.t === 'guilde' ? 'La guilde' : ''); this.lieuE.textContent = t; this.lieuE.classList.remove('on'); void this.lieuE.offsetWidth; if (t) this.lieuE.classList.add('on'); }
    // Une épreuve vient d'être jouée : le dé tombe dans le monde, puis le récit.
    const e = S.evt, r = e && e.res, kr = r ? (S.route ? S.route.length : 0) + ':' + e.id : '';
    if (kr && kr !== this.cleRes && !neuf) { if (r.test) this.de(r.test.d, r.test.nom, r.test); const l = { qui: '', dit: r.texte || '', gains: texteGains(r.gains) }; if (l.dit || l.gains) this.file.unshift(l); }
    if (kr) this.cleRes = kr;
    if (S.dit && S.dit.n !== this.nDit) { this.nDit = S.dit.n; const l = (S.dit.lignes || []).filter(x => x && x.dit); this.file.push(...l); this.dits.push(...l); this.dits = this.dits.slice(-10); }
    this._haut(); this._heros(); this._carte(); this._aide(); this._lutte(); this._fin();
    if (this.ouvert) this._volet(true);
  }

  _haut() {
    const S = this.S, g = S.phase === 'salon' || S.route && S.route.length < 2, c = this.info.code;
    let h = ''; if (S.torches !== undefined && !(S.phase === 'salon')) h += `<span class="u-tor" aria-label="${+S.torches} torche${pl(S.torches)}">${Array.from({ length: Math.max(3, Math.min(6, S.torches)) }, (_, i) => `<i class="${i < S.torches ? '' : 'v'}"></i>`).join('')}</span><span class="u-or">${+S.or || 0} or</span>`;
    h += `<button class="u-menu" data-k="journal" aria-label="Journal"><i></i><i></i><i></i></button>`;
    if (g && c) h += `<button class="u-code" data-k="partage"><b>${esc(c)}</b> <span>Inviter</span></button>`;
    this._pose(this.hautE, h);
  }

  _heros() {
    const S = this.S, m = this._j(), g = S.phase === 'salon' || S.route && S.route.length < 2;
    let h = S.joueurs.map(j => { const mine = j.pid === this.moi, dus = mine && j.dus && j.dus.length, abs = !j.auto && !j.la;
      return `<button class="u-h ${mine ? 'moi' : ''} ${j.mort ? 'mort' : ''} ${abs ? 'abs' : ''}" data-f="${esc(j.pid)}" data-pid="${esc(j.pid)}" aria-label="${esc(j.nom)}${j.mort ? ', mort' : ''}${dus ? ', un choix à faire' : ''}"><span class="u-an">${j.classe ? `<canvas data-t="${esc(j.classe)}" data-n="44"></canvas>` : '<span class="u-vide">?</span>'}</span>${dus ? `<em>${j.dus.length}</em>` : ''}${j.blessures ? `<u aria-label="${j.blessures} blessure${pl(j.blessures)}">${'<i></i>'.repeat(Math.min(3, j.blessures))}</u>` : ''}<b>${mine ? 'Toi' : esc(j.nom)}</b></button>`; }).join('');
    if (g && this.info.code) for (let i = S.joueurs.length; i < 3; i++) h += `<button class="u-h libre" data-k="partage" aria-label="Inviter un ami"><span class="u-an"><span class="u-vide">+</span></span><b>Libre</b></button>`;
    if (this._pose(this.herosE, h)) { this.anneaux = {}; if (this.C) this.combat(this.C, this.moi); }
  }

  // ---- le lieu où l'on se tient
  proche(L) { if (L && L.mode === 'auto') L = null; const a = this.L ? this.L.id : null, b = L ? L.id : null; this.L = L; if (a !== b) { this._carte(); this._aide(); } }
  _lieu(L) {
    const S = this.S, h = this._j(), [g, x] = [L.id.split(':')[0], L.id.slice(L.id.indexOf(':') + 1)], i = +x, o = { t: L.label || '', d: L.detail || '', plus: '', bt: '', non: '' };
    const obj = id => { const b = OBJETS[id]; if (!b) return; const v = !(h.objets || []).includes(id) && remplace(h, id); o.t = b.nom; o.rar = b.rarete; o.sur = GENRE[b.type] || ''; o.d = b.desc; o.plus += v ? `<p class="u-s"><span class="u-g">Tu laisses</span> ${esc(OBJETS[v].nom)}<span class="u-g"> (${esc(OBJETS[v].desc)})</span></p>` : `<p class="u-s u-g">${esc(b.lore)}</p>`; };
    if (g === 'classe') { const k = CLASSES[x]; if (k) { o.t = k.nom; o.sur = k.role; o.d = k.desc; o.plus = `<p class="u-s"><span class="u-i">${esc(k.sort.nom)}.</span> ${esc(k.sort.desc)}</p>`; } const p = S.joueurs.find(j => j.classe === x); if (p) o.non = p.pid === this.moi ? 'C’est toi.' : `${p.nom} l’a déjà choisi.`; o.bt = 'Le devenir'; }
    else if (g === 'butin') { const B = S.butin || {}, of = B.offre && B.offre[i], p = B.pris && B.pris[i]; obj(L.objet || (B.items || [])[i]); o.bt = 'Prendre'; if (p !== undefined) o.non = `Pris par ${this._nom(p) || p}.`; else if (of) { const l = of.pids || [], mien = l.includes(this.moi); o.plus += `<p class="u-s u-i">${esc(nomsDe(l.map(p => this._nom(p))))} ${l.length > 1 ? 'le veulent. Les dés trancheront.' : mien ? 'le veux.' : 'le veut.'} <span data-cpt="${Math.ceil(of.reste || 0)}">${Math.ceil(of.reste || 0)} s</span></p>`; if (mien) { o.bt = ''; if (l.length === 1) o.plus = o.plus.replace('toi le veux.', 'Il sera à toi, sauf si un autre le veut.'); } else o.bt = 'Je le veux aussi'; } }
    else if (g === 'etal') { const E = S.etal || {}; o.bt = 'Acheter'; let prix = L.prix; if (x === 'soin') { o.t = o.t || 'Bander une blessure'; o.d = o.d || 'Une de tes blessures disparaît.'; prix = prix ?? 25; if (!h.blessures) o.non = 'Tu n’as aucune blessure.'; } else if (x === 'torche') { o.t = o.t || 'Une torche'; o.d = o.d || 'Une défaite de plus permise à l’équipe.'; prix = prix ?? 60; if (E.torche) o.non = 'Déjà vendue.'; else if (S.torches >= 4) o.non = 'Vous n’en porterez pas plus.'; } else { const id = L.objet || (E.items || [])[i]; obj(id); prix = prix ?? (OBJETS[id] || {}).prix; const p = E.pris && E.pris[i]; if (p) o.non = `Pris par ${this._nom(p) || p}.`; }
      o.prix = prix; if (!o.non && prix > S.or) o.non = `Il vous manque ${prix - S.or} or.`; if (!o.non) o.plus += `<p class="u-s u-g">La bourse est à tous : il restera ${S.or - prix} or.</p>`; }
    else if (g === 'evt') { const ev = S.evt && EVENEMENTS.find(e => e.id === S.evt.id), c = ev && ev.choix[i]; if (c) { o.t = L.label || c.texte; o.d = L.label && L.label !== c.texte ? c.texte : ''; const gn = c.reussite && c.reussite.gains || {};
      if (c.test) { const v = S.joueurs.filter(j => j.stats && !j.mort), j = (v.length ? v : S.joueurs).reduce((a, b) => b.stats[c.test.stat] > a.stats[c.test.stat] ? b : a), m = mod(j.stats[c.test.stat]), ch = Math.max(5, Math.min(95, (21 - c.test.dd + m) * 5)); o.plus = `<p class="u-s"><b>${j.pid === this.moi ? 'Tu tentes' : esc(j.nom) + ' tente'}</b> <span class="u-g">${STN[c.test.stat]} ${sg(m)}, il faut ${c.test.dd}</span></p><div class="u-ris ${ch < 45 ? 'dur' : ''}"><i style="width:${ch}%"></i></div><p class="u-s">${ch} % de chances</p>`; }
      else if (gn.or < 0) { o.prix = -gn.or; if (S.or < -gn.or) o.non = 'Vous n’avez pas assez.'; } } }
    else if (g === 'serment') { const p = S.serment && PACTES[S.serment.options[i]]; if (p) { o.t = p.nom; o.d = p.texte; o.plus = `<p class="u-s">${esc(p.gain)}. <span class="u-r">${esc(p.prix)}.</span></p>`; } }
    else if (g === 'repos' && REPOS[i]) { o.t = REPOS[i][0]; o.d = REPOS[i][1]; }
    else if (g === 'ecrit') { o.t = o.t || 'Une inscription'; o.bt = 'Lire'; }
    else if (g === 'ame') { const n = x === this.moi ? 'Ta flamme' : `La flamme de ${this._nom(x)}`; o.t = n; if (h.mort) o.d = 'Reste ici. Un ami doit venir la prendre.'; else { o.d = 'Elle tient dans une main. Porte-la jusqu’au corps.'; o.bt = 'La prendre'; } }
    else if (g === 'corps') { const a = S.ames && S.ames[x]; o.t = x === this.moi ? 'Ton corps' : `Le corps de ${this._nom(x)}`; if (!h.mort && a && a.portee === this.moi) { o.d = 'La flamme tremble quand tu approches.'; o.bt = 'Rendre la flamme'; } else o.d = x === this.moi ? 'Il attend sa flamme.' : 'Il est froid. Il lui faut sa flamme, que son esprit peut voir.'; }
    else if (g === 'depart') { o.t = o.t || 'La porte'; o.d = o.d || 'Dehors, la tour.'; }
    if (L.mode === 'perso' && !o.bt && g !== 'butin' && g !== 'ame' && g !== 'corps') o.bt = L.label || 'Toucher';
    if (L.pris && !o.non && g !== 'classe') o.non = 'Déjà fait.';
    return o;
  }
  _carte() {
    const S = this.S, L = this.L, el = this.carteE; if (!S || !L || this.C || !['salon', 'libre'].includes(S.phase) || !this._j()) { this._pose(el, ''); el.hidden = true; return; }
    const o = this._lieu(L), groupe = L.mode === 'groupe';
    let h = `<div class="u-tete"><h3 class="${o.rar > 1 ? 'rar' + o.rar : ''}">${esc(o.t)}</h3>${o.prix ? `<span class="u-i">${+o.prix} or</span>` : o.sur ? `<span class="u-g u-s">${esc(o.sur)}</span>` : ''}</div>${o.d ? `<p>${esc(o.d)}</p>` : ''}${o.plus}`;
    if (o.non) h += `<p class="u-s u-g">${esc(o.non)}</p>`;
    else if (groupe) { const viv = S.joueurs.filter(j => !j.auto && j.la), la = viv.filter(j => S.votes && S.votes[j.pid] === L.id), abs = viv.filter(j => !la.includes(j)), at = S.attente && S.attente.id === L.id ? Math.ceil(S.attente.reste) : 0;
      const sans = L.id === 'depart' ? viv.filter(j => !j.classe) : [], tu = sans.some(j => j.pid === this.moi);
      if (sans.length) h += `<p class="u-s u-i">${tu ? 'Choisis d’abord qui tu es' : ''}${tu && sans.length > 1 ? ', et ' : ''}${sans.length > (tu ? 1 : 0) ? esc(nomsDe(sans.filter(j => j.pid !== this.moi).map(j => j.nom))) + ' cherche' + (sans.length - (tu ? 1 : 0) > 1 ? 'nt' : '') + ' encore une classe' : ''}.</p>`;
      else if (viv.length > 1) h += `<div class="u-la">${viv.map(j => `<span class="${la.includes(j) ? 'on' : ''}">${j.pid === this.moi ? 'Toi' : esc(j.nom)}</span>`).join('')}</div><p class="u-s u-g">${abs.length ? `On attend ${esc(nomsDe(abs.map(j => this._nom(j.pid))))}.` : 'Vous y êtes tous.'}${at > 0 ? ` <span class="u-i">Décision dans <span data-cpt="${at}">${at} s</span></span>` : ''}</p>`;
      else if (at > 0) h += `<p class="u-s u-i">Reste ici, <span data-cpt="${at}">${at} s</span></p>`; }
    else if (o.bt && L.actif !== false) h += `<button class="u-bt" data-lieu="${esc(L.id)}">${esc(o.bt)}</button>`;
    this._net(el, h); if (el.hidden) { el.hidden = false; el._neuf = 1; }
  }
  // Les secondes changent sans refaire le bloc.
  _net(el, h) { const f = h.replace(/data-cpt="\d+">\d+ s/g, 'data-cpt="">'); if (el._f === f && el._h) { const v = [...h.matchAll(/data-cpt="(\d+)"/g)]; el.querySelectorAll('[data-cpt]').forEach((s, i) => { const t = v[i][1] + ' s'; if (s.textContent !== t) s.textContent = t; }); return; } el._f = f; this._pose(el, h); }

  _aide() {
    const S = this.S, h = this._j(); if (!S || !h) return; let t = '';
    if (!this.L && !this.C && ['salon', 'libre'].includes(S.phase)) {
      const ames = Object.entries(S.ames || {}).filter(([, a]) => a && !a.fait), porte = ames.find(([, a]) => a.portee === this.moi), mienne = S.ames && S.ames[this.moi], g = S.phase === 'salon' || S.route && S.route.length < 2, at = S.attente;
      if (h.mort) t = mienne && mienne.portee ? `${esc(this._nom(mienne.portee))} porte ta flamme vers ton corps.` : 'Tu traverses les murs. Toi seul vois ta flamme : mènes-y un ami.';
      else if (porte) t = `Tu portes la flamme de ${esc(this._nom(porte[0]))}. Rends-la à son corps.`;
      else if (ames.length && !ames[0][1].portee) t = `L’esprit de ${esc(this._nom(ames[0][0]))} voit sa flamme. Suis-le.`;
      else if (g && !h.classe) t = 'Glisse le doigt pour marcher. Approche quelqu’un, tu deviendras lui.';
      else if (g && h.classe && !at) t = 'La porte est tout en haut. On part ensemble.';
      if (!h.mort && at && at.reste > 0) { const l = S.joueurs.filter(j => j.pid !== this.moi && S.votes && S.votes[j.pid] === at.id), x = (this.M && this.M.lieux || []).find(l => l.id === at.id), n = Math.ceil(at.reste); if (l.length) t = `${esc(nomsDe(l.map(j => j.nom)))} attend${l.length > 1 ? 'ent' : ''}${x && x.label ? ` : ${esc(x.label)}` : ''}. <span data-cpt="${n}">${n} s</span>`; }
    }
    this._net(this.aideE, t);
  }

  // ---- préparation et combat
  _lutte() {
    const S = this.S, h = this._j(); if (!S || !h) return; let a = '', b = '';
    if (S.phase === 'prep') {
      const k = {}; for (const m of S.monstres || []) k[m.id] = (k[m.id] || 0) + 1;
      a = `<div class="u-enn">${Object.keys(k).filter(i => MONSTRES[i]).map(i => `<button data-m="${esc(i)}">${esc(MONSTRES[i].nom)}${k[i] > 1 ? ' ×' + k[i] : ''}</button>`).join('')}</div>`;
      const l = S.joueurs.filter(j => !j.auto && j.la && !j.ok && j.pid !== this.moi).map(j => j.nom);
      if (h.ok) a += `<p class="u-s u-g">${l.length ? 'On attend ' + esc(nomsDe(l)) + '.' : 'Vous êtes prêts.'}</p>`; else a += '<p class="u-s u-g">Place-toi. Ce qui est devant prend les coups.</p>';
      b = `<button class="u-bt ${h.ok ? 'ok' : 'p'}" data-a="pret">${h.ok ? 'Prêt' : 'En garde'}</button>`;
    } else if (this.C && S.phase === 'combat') {
      const C = this.C, u = C.unites.find(x => x.pid === this.moi && !x.invoque && x.type !== 'squelette'), vif = u && u.pv > 0 && u.etat !== 'mort', ami = C.unites.find(x => x.pid !== undefined && x.pid !== this.moi && x.esprit && !x.releveFaite);
      if (u && !vif) { const s = Math.ceil((u.espritPret - C.t) / TPS), on = C.unites.some(w => w.releve && w.releve.id === u.id && w.pv > 0);
        a = on ? '<p>On te relève. Touche ton corps pour aider.</p>' : '<p>Tu es un esprit. Touche un ami pour le soigner, un ennemi pour l’effrayer.</p>';
        b = u.esprit ? `<div class="u-souf ${s > 0 ? '' : 'on'}"><i style="--c:${s > 0 ? Math.round((1 - (u.espritPret - C.t) / 80) * 20) * 5 : 100}%"></i><span>${s > 0 ? 'Souffle, ' + s + ' s' : 'Touche quelqu’un'}</span></div>` : ''; }
      else if (u) { a = ami ? u.releve ? `<p>Tu relèves ${esc(ami.nom)}. Tiens bon.</p>` : `<p><b>${esc(ami.nom)} est à terre.</b> Touche son corps pour le relever.</p>` : C.t < 12 * TPS ? '<p class="u-s u-g">Touche un ennemi pour le désigner. À deux sur le même, il souffre davantage.</p>' : '';
        b = `<button class="u-bt ${u.destin ? 'fait' : 'p'}" data-a="destin" ${u.destin ? 'disabled' : ''}>${u.destin ? 'Destin joué' : 'Coup du destin'}</button>`; }
    }
    this._pose(this.lutteE, a); this._pose(this.gesteE, b);
  }
  combat(C, moi) {
    const av = this.C; this.C = C || null; if (moi) this.moi = moi; if (!this.S) return;
    if (!C) { if (av) { this.herosE.querySelectorAll('.u-h').forEach(e => { e.classList.remove('lutte', 'bas', 'terre'); }); this.anneaux = {}; this._lutte(); this._carte(); this._aide(); } return; }
    if (!av) { this._carte(); this._aide(); }
    const A = this.anneaux || (this.anneaux = {});
    for (const u of C.unites) { if (u.pid === undefined || u.pid === null || u.invoque || u.type === 'squelette') continue; const v = Math.max(0, Math.ceil(u.pv / u.pvMax * 100)); if (A[u.pid] === v) continue; A[u.pid] = v;
      for (const e of this.herosE.children) if (e.dataset.pid === String(u.pid)) { e.style.setProperty('--v', v + '%'); e.classList.add('lutte'); e.classList.toggle('bas', v < 35); e.classList.toggle('terre', v <= 0); } }
    this._lutte();
  }

  // ---- paroles et dés, dans le monde
  _ou(scene, qui) {
    const S = this.S, p = S.joueurs.find(j => j.pid === qui) || S.joueurs.find(j => j.nom === qui), h = p && p.pid; if (h) {
      if (scene.C) { const u = scene.C.unites.find(x => x.pid === h && !x.invoque && x.type !== 'squelette'); if (u) { const e = u.esprit && u.ex !== undefined; return { p: scene.px(e ? u.ex : u.x, e ? u.ey : u.y), nom: p.nom }; } }
      if (scene.marV) for (const [id, v] of scene.marV) if (id === h || v.h && v.h.pid === h) return { p: scene.pm(v.x, v.y), nom: p.nom };
      return { nom: p.nom }; }
    const f = (this.M && this.M.figurants || []).find(f => f.nom === qui); return f ? { p: scene.pm(f.x, f.y), nom: f.nom } : { nom: qui };
  }
  _suivante() {
    const l = this.ligne = this.file.shift() || null; this.bulleE.hidden = this.voixE.hidden = true; if (!l) { this.r.classList.remove('parle'); return; }
    this.reste = duree(l.dit) + (l.gains ? 1.5 : 0); this.genreB = null; this.r.classList.add('parle'); if (l.qui) this._bruit('parole');
  }
  bulles(scene, dt) {
    this._defile(dt); const S = this.S; if (!S || S.phase === 'fin') { if (this.ligne) { this.file = []; this._suivante(); } return; }
    const roule = this._roule(scene, dt), l0 = this.ligne; if (l0 && !this.ouvert) { this.reste -= dt * (this.file.length > 8 ? 1.4 : 1); if (this.reste <= 0) this._suivante(); } if (!this.ligne && this.file.length && !roule && !this.ouvert) this._suivante();
    const l = this.ligne; if (!l) return;
    const o = l.qui ? this._ou(scene, l.qui) : {}, monde = !!o.p;
    if (this.genreB !== monde) { this.genreB = monde; const nom = l.qui ? `<b>${esc(o.nom || l.qui)}</b>` : ''; this.bulleE.hidden = !monde; this.voixE.hidden = monde; const el = monde ? this.bulleE : this.voixE; el.classList.toggle('nar', !l.qui);
      el._h = null; this._pose(el, nom + `<span>${esc(l.dit)}</span>` + (l.gains ? `<i class="u-i">${esc(l.gains)}</i>` : '') + (monde ? '<s></s>' : '')); if (monde) { this.bw = el.offsetWidth; this.bh = el.offsetHeight; } this._mesure(); }
    if (!monde) return;
    const [x, y, s] = o.p, tete = (scene.cw || 60) * (s || 1) * 1.72, m = 10, haut = 58, bas = Math.max(haut, this.basY - this.bh - 8);
    const dessus = y - tete - this.bh - 8 >= haut, X = Math.max(m, Math.min(this.W - this.bw - m, x - this.bw / 2)), Y = Math.max(haut, Math.min(bas, dessus ? y - tete - this.bh - 8 : y + 14));
    this.bulleE.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`; this.bulleE.classList.toggle('envers', !dessus);
    const loin = x < -10 || x > this.W + 10 || y < 0 || y - tete > this.basY; this.bulleE.classList.toggle('loin', loin); this.bulleE.style.setProperty('--q', Math.max(14, Math.min(this.bw - 14, x - X)).toFixed(1) + 'px');
  }
  // de(17, 'Lena') ou de(17, pid) ; le même jet demandé deux fois n'est lancé qu'une fois.
  de(d20, nom, test) {
    const n = performance.now(); if (this.dernierDe && this.dernierDe.k === d20 + '.' + nom && n - this.dernierDe.n < 3000) return; this.dernierDe = { k: d20 + '.' + nom, n };
    const e = document.createElement('div'), ok = test ? test.ok : d20 > 1; e.className = 'u-de'; const j = this.S && this.S.joueurs.find(j => j.pid === nom || j.nom === nom), qui = j ? j.nom : nom;
    e.innerHTML = `<div class="u-d20"><svg viewBox="0 0 100 100" aria-hidden="true"><path class="f" d="M50 2 94 26V74L50 98 6 74V26Z"/><path class="t" d="M50 2 22 66H78ZM22 66 6 26M22 66 6 74M22 66 50 98 78 66M78 66 94 74M78 66 94 26M50 2 6 26M50 2 94 26"/></svg><b>1</b></div><p></p>`;
    this.mondeE.appendChild(e); this.des.push({ e, t: 0, d: d20, nom, ok, vu: 0, dit: test ? `${ok ? 'Réussi' : 'Raté'}. ${test.d} ${sg(test.m)}, il fallait ${test.dd}` : `${qui || ''} : ${d20 === 20 ? 'légendaire' : d20 === 1 ? 'raté' : d20}` }); this._bruit('de');
  }
  _roule(scene, dt) {
    for (const D of this.des) { D.t += dt; const o = this._ou(scene, D.nom), [x, y, s] = o.p || [this.W / 2, this.H * .5, 1], b = D.e.querySelector('b'), f = Math.min(1, D.t / .95), k = 1 - f;
      const X = Math.max(92, Math.min(this.W - 92, x)), Y = Math.max(120, Math.min(this.basY - 60, y - (scene.cw || 60) * s * 2.35)), saut = Math.abs(Math.sin(f * Math.PI * 2.5)) * 74 * k;
      D.e.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`; D.e.firstChild.style.transform = `translate(${(-110 * k * k).toFixed(1)}px,${(-saut).toFixed(1)}px) rotate(${(-620 * k * k).toFixed(0)}deg)`;
      if (f < 1) { const n = 1 + Math.floor(D.t * 14) * 7 % 20; if (b.textContent !== String(n)) b.textContent = n; } else if (!D.vu) { D.vu = 1; b.textContent = D.d; D.e.classList.add('pose', D.ok ? 'ok' : 'non'); D.e.lastChild.textContent = D.dit; if (D.d === 20 || D.d === 1) this._bruit('de' + D.d); }
      if (D.t > 3.1) { D.e.remove(); D.fin = 1; } }
    if (this.des.length) this.des = this.des.filter(D => !D.fin); return this.des.some(D => D.t < 2.4);
  }
  mot(t) { this.motE.textContent = t; this.motE.classList.add('on'); clearTimeout(this.tm); this.tm = setTimeout(() => this.motE.classList.remove('on'), 2200); }

  // ---- volet : fiche, journal, progression. Le jeu continue derrière.
  _ouvre(k, x) { this.ouvert = [k, x]; this.pageE.scrollTop = 0; this._volet(); }
  _ferme() { this.ouvert = null; this.voletE.hidden = true; this.pageE._h = null; }
  _volet(suite) {
    const [k, x] = this.ouvert, h = k === 'heros' ? this._fHeros(this._j(x)) : k === 'monstre' ? this._fMonstre(x) : k === 'dus' ? this._fDus() : this._fJournal(); if (!h) return this._ferme();
    const y = this.pageE.scrollTop, n = this._pose(this.pageE, `<button class="u-x" data-k="ferme" aria-label="Fermer"></button>` + h); this.voletE.hidden = false; if (n) this.pageE.scrollTop = suite && k !== 'dus' ? y : 0;
  }
  _tab(s) { return `<div class="u-st">${LST.map(([k, n]) => { const v = k === 'pvMax' ? s.pvMax || s.pv : s[k]; return `<div><span class="u-g">${n}</span>${k === 'vit' ? (+v || 0).toFixed(2).replace('.', ',') : Math.round(v || 0)}</div>`; }).join('')}</div>`; }
  _fHeros(j) {
    if (!j) return ''; const k = CLASSES[j.classe]; if (!k) return `<h2>${esc(j.nom)}</h2><p class="u-g">N’a pas encore choisi sa classe.</p>`; const a = archeDe(j), P = (l, f) => l && l.length ? f(l) : '';
    return `<div class="u-id"><canvas data-t="${esc(j.classe)}" data-n="104"></canvas><div><h2>${esc(j.nom)}</h2><p class="u-g">${esc(k.nom)}, ${esc((a ? a.nom : k.role).toLowerCase())}</p><p>Niveau ${+j.niveau}${j.niveau < NIV_MAX ? `<span class="u-g">, ${+j.xp || 0}/100</span>` : ''}</p>${j.mort ? '<p class="u-r">Mort. Son esprit vous suit.</p>' : ''}${j.blessures ? `<p class="u-r">${j.blessures} blessure${pl(j.blessures)}, −${j.blessures * 10} % PV</p>` : ''}</div></div><p><span class="u-i">${esc(k.sort.nom)}.</span> ${esc(k.sort.desc)}</p>${this._tab(calcule(j))}<div class="u-st">${STATS.map(s => `<div><span class="u-g">${STN[s]}</span>${+j.stats[s]} <small class="u-g">${sg(mod(j.stats[s]))}</small></div>`).join('')}</div>
    ${a ? `<p class="u-s"><b class="u-i">${esc(a.nom)}.</b> ${esc(a.desc)} Voie ${esc(a.voie)}.</p>` : ''}${P(j.talents, l => '<h3>Talents</h3>' + l.map(id => { const t = talentDe(j.classe, id); return t ? `<p class="u-s"><b>${esc(t.nom)}.</b> ${esc(t.desc)}</p>` : ''; }).join(''))}${P(j.objets, l => '<h3>Équipement</h3>' + l.map(id => OBJETS[id] ? `<p class="u-s"><b class="rar${OBJETS[id].rarete}">${esc(OBJETS[id].nom)}.</b> ${esc(OBJETS[id].desc)}</p>` : '').join(''))}`;
  }
  _fMonstre(id) { const m = MONSTRES[id]; return m ? `<div class="u-id"><canvas data-t="${esc(id)}" data-n="104"></canvas><div><h2>${esc(m.nom)}</h2><p>${esc(m.desc)}</p></div></div>${m.sort ? `<p><span class="u-i">${esc(m.sort.nom)}</span> ${esc(m.sort.desc)}</p>` : ''}${this._tab(m.base)}` : ''; }
  _fDus() {
    const h = this._j(), d = h && h.dus && h.dus[0]; if (!d) return ''; const k = CLASSES[h.classe], c = (id, t, x, s) => `<button class="u-ch" data-du="${esc(id)}"><b>${t}</b><span>${x}</span>${s ? `<small>${s}</small>` : ''}</button>`;
    const T = d.type === 'arche' ? `Que devient ton ${esc(k.nom.toLowerCase())} ?` : d.type === 'stat' ? 'Quelle force grandit ?' : 'Un nouveau talent';
    return `<p class="u-g u-s">Niveau ${+h.niveau}${h.dus.length > 1 ? `, encore ${h.dus.length} choix` : ''}</p><h2>${T}</h2>${d.options.map(id => { if (d.type === 'stat') return c(id, `${STN[id]} ${+h.stats[id]} <span class="u-i">+2</span>`, STD[id]); if (d.type === 'arche') { const a = (ARCHETYPES[h.classe] || []).find(x => x.id === id); if (!a) return ''; const al = this.S.joueurs.filter(j => j !== h && j.classe && (CLASSES[j.classe].voies.includes(a.voie) || (archeDe(j) || {}).voie === a.voie)); return c(id, esc(a.nom), esc(a.desc), `Voie ${esc(a.voie)}${al.length ? ', partagée avec ' + esc(nomsDe(al.map(j => j.nom))) : ''}`); } const t = talentDe(h.classe, id); return t ? c(id, esc(t.nom), esc(t.desc)) : ''; }).join('')}<button class="u-lien" data-k="mafiche">Voir ma fiche</button>`;
  }
  _vecu() { const S = this.S; return (S.hist && S.hist.d || []).map(d => JOURNAL_FILS[d] || JOURNAL[d]).filter(Boolean); }
  _fJournal() {
    const S = this.S, f = S.hist && FILS.find(f => f.id === S.hist.fil), v = this._vecu(), ici = S.evt && !S.evt.res && EVENEMENTS.find(e => e.id === S.evt.id), vo = voiesActives(S.joueurs.filter(j => j.classe)), lv = (Array.isArray(vo) ? vo : Object.keys(vo || {})).map(x => x.nom || x).filter(x => VOIES[x]);
    return `<h2>${f ? esc(f.titre) : 'Journal'}</h2>${f ? `<p class="u-i">${esc(f.but)}</p>` : ''}${ici ? `<h3>${esc(ici.titre)}</h3><p>${esc(ici.texte)}</p>` : ''}${(S.pactes || []).length ? '<h3>Vos serments</h3>' + S.pactes.filter(p => PACTES[p]).map(p => `<p class="u-s"><b>${esc(PACTES[p].nom)}.</b> ${esc(PACTES[p].gain)}. <span class="u-r">${esc(PACTES[p].prix)}.</span></p>`).join('') : ''}${lv.length ? '<h3>Voies partagées</h3>' + lv.map(x => `<p class="u-s"><b>${esc(x)}.</b> ${esc(VOIES[x].desc)}</p>`).join('') : ''}
    ${v.length ? '<h3>Ce que vous avez vécu</h3>' + v.map(p => `<p>${esc(p)}</p>`).join('') : ''}${this.dits.length ? '<h3>Dernières paroles</h3>' + this.dits.map(l => { const j = this._j(l.qui); return `<p class="u-s">${l.qui ? `<b>${esc(j ? j.nom : l.qui)}.</b> ` : ''}${esc(l.dit)}</p>`; }).join('') : ''}
    <h3>Tenir debout</h3><p class="u-s">On marche en glissant le doigt. Pour choisir, on se tient tous au même endroit. Le combat se joue seul : place-toi, désigne une cible, garde ton Coup du destin. Un ami relève un ami. Si tous tombent, une torche s’éteint. À la dernière, c’est fini.</p>
    ${this.info.code ? `<button class="u-lien" data-k="partage">Inviter, code ${esc(this.info.code)}</button>` : ''}<div class="u-deux"><button class="u-bt" data-k="muet">${this.muet ? 'Remettre le son' : 'Couper le son'}</button><button class="u-bt" data-k="quitte">Quitter</button></div>`;
  }

  // ---- la fin se lit comme une page qui monte
  _fin() {
    const S = this.S, F = S.phase === 'fin' && S.final, el = this.finE; if (!F) { if (!el.hidden) { el.hidden = true; el._h = null; } this.r.classList.toggle('fini', S.phase === 'fin'); return; }
    const nom = q => { const j = this._j(q); return j ? j.nom : q; }, l = (F.lignes || []).map(x => typeof x === 'string' ? { qui: '', dit: x } : x), jr = (F.journal || this._vecu()).filter(Boolean), B = S.bilan || {};
    const h = `<div class="u-recit"><h1>${esc(F.titre)}</h1>${l.map(x => `<p class="${x.qui ? 'dit' : ''}">${x.qui ? `<b>${esc(nom(x.qui))}</b>` : ''}${esc(x.dit)}</p>`).join('')}<p class="long">${esc(F.texte)}</p>${jr.length ? `<hr>${jr.map(p => `<p class="vecu">${esc(p)}</p>`).join('')}` : ''}<hr>${S.joueurs.map(j => { const b = B[j.pid], k = CLASSES[j.classe]; return `<div class="u-qui">${k ? `<canvas data-t="${esc(j.classe)}" data-n="56"></canvas>` : ''}<p><b>${esc(j.nom)}</b>${k ? `, ${esc((archeDe(j) || k).nom.toLowerCase())}, niveau ${+j.niveau}` : ''}${b ? `<small>${+b.degats || 0} dégâts, ${+b.soins || 0} soins, ${+b.encaisse || 0} encaissés</small>` : ''}</p></div>`; }).join('')}${S.hist && S.hist.tombes ? `<p class="u-g">Vous êtes tombés ${+S.hist.tombes} fois.</p>` : ''}<button class="u-bt p" data-a="encore">Retourner à la guilde</button></div>`;
    this.r.classList.add('fini'); if (el.hidden) { el.hidden = false; el.scrollTop = 0; this.finMain = matchMedia('(prefers-reduced-motion:reduce)').matches; this.finY = 0; if (this.finMain) el.classList.add('fixe'); this._ferme(); } this._pose(el, h);
  }
  _defile(dt) { const e = this.finE; if (e.hidden || this.finMain) return; this.finY += dt * (this.finY < this.H * .55 ? 90 : 26); e.scrollTop = this.finY; if (this.finY > e.scrollHeight - e.clientHeight) this.finMain = true; }

  _clic(ev) {
    const b = ev.target.closest('button'); if (!b) { if (ev.target === this.voletE) this._ferme(); return; } if (b.disabled) return; const d = b.dataset;
    if (d.k === 'suite') return this._suivante(); this._bruit(d.du || d.lieu ? 'choix' : d.a === 'pret' ? 'pret' : 'clic');
    if (d.lieu) return this.agir({ a: 'lieu', id: d.lieu }); if (d.du) return this.agir({ a: 'du', id: d.du }); if (d.a) return this.agir({ a: d.a }); if (d.m) return this._ouvre('monstre', d.m);
    if (d.f) { const j = this._j(d.f); return this._ouvre(j && j.pid === this.moi && j.dus && j.dus.length && !this.C ? 'dus' : 'heros', d.f); }
    if (d.k === 'ferme') this._ferme(); else if (d.k === 'mafiche') this._ouvre('heros', this.moi); else if (d.k === 'journal') this._ouvre('journal'); else if (d.k === 'partage') this.partager && this.partager();
    else if (d.k === 'quitte') { this._ferme(); this.quitter && this.quitter(); } else if (d.k === 'muet') { this.muet = !this.muet; try { localStorage.setItem('tour.muet', JSON.stringify(this.muet)); } catch (e) {} this.son && this.son.muet(this.muet); this._volet(true); }
  }
}
