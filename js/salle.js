// L'accueil à plusieurs et le plein écran, pour la page publique
import { Liaison, nouveauCode, propre } from './liaison.js?v=80996a48';
export function salle(RES, mot, enJeu) {
  const $ = i => document.getElementById(i), dehors = /\.github\.io$|^localhost$/.test(location.hostname); if (!dehors) return; let L = null, invite = false, t0 = 0, vus = 0;
  const seul = matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches || navigator.standalone, pomme = /iP(hone|od|ad)/.test(navigator.userAgent) || /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1;
  $('ami').style.display = ''; if (!seul && pomme) $('plein').style.display = ''; $('plein').onclick = () => $('geste').classList.add('la'); $('geste').onclick = () => $('geste').classList.remove('la');
  const dit = (t, c = '') => { $('etat').textContent = t; $('etat').className = c; };
  const vue = () => { if (!L) return; const n = [...L.pairs.values()].length, s = (performance.now() - t0) / 1000;
    if (n) dit(n === 1 ? 'Ton ami est là. Touchez « Commencer » tous les deux.' : `${n} amis sont là. Touchez « Commencer ».`, 'oui');
    else if (!L.relie) dit(s < 12 ? 'Connexion…' : navigator.onLine === false ? 'Pas d’internet sur ce téléphone.' : 'Impossible de joindre le service qui relie les joueurs. Essaie un autre réseau, Wi-Fi ou mobile. Je continue d’essayer.', s < 12 ? '' : 'non');
    else if (invite) dit(s < 25 ? 'Je cherche ton ami…' : 'Personne avec ce code pour l’instant. Ton ami doit garder le jeu ouvert, avec le même code.', s < 25 ? '' : 'non');
    else dit('En attente de ton ami. Garde le jeu ouvert.');
    if (enJeu() && n < vus) mot(n ? 'Un ami a perdu la connexion' : 'Ton ami a perdu la connexion. S’il revient, il te retrouve ici', 5); vus = n; };
  const quitte = () => { if (L) { const l = L; L = null; RES.quitte(); l.ferme(); } vus = 0; };
  const rejoins = (code, inv) => { quitte(); invite = inv; t0 = performance.now(); $('code').textContent = code; history.replaceState(null, '', '#ami=' + code);
    if (!(window.crypto && crypto.subtle) || !window.WebSocket) return dit('Ce navigateur est trop ancien pour jouer à deux.', 'non');
    L = new Liaison(code, { recoit: (id, j) => RES.recoit(id, j), part: id => RES.part(id), change: vue }); L.pret.catch(() => dit('La connexion n’a pas pu démarrer. Recharge la page.', 'non')); RES.par(L); window.LIEN = L; vue(); };
  const ouvre = (code, inv) => { $('acc').classList.add('deux'); rejoins(code, inv); };
  $('ami').onclick = () => ouvre(nouveauCode(), false);
  $('envoi').onclick = async () => { const url = location.origin + location.pathname + '#ami=' + $('code').textContent, text = 'Rejoins-moi dans PIGMENT. Code : ' + $('code').textContent; try { if (navigator.share) await navigator.share({ title: 'PIGMENT', text, url }); else { await navigator.clipboard.writeText(url); dit('Lien copié. Envoie-le à ton ami.'); } } catch (e) { if (e.name !== 'AbortError') dit('Donne ce code à ton ami : ' + $('code').textContent); } };
  const s = $('saisie'); s.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') $('ok').click(); }); s.addEventListener('keyup', e => e.stopPropagation());
  $('ok').onclick = () => { const c = propre(s.value); if (c.length < 6) return dit('Le code a six lettres ou chiffres.', 'non'); s.blur(); s.value = ''; rejoins(c, true); };
  $('annule').onclick = () => { quitte(); $('acc').classList.remove('deux'); history.replaceState(null, '', location.pathname + location.search); };
  const lien = () => { const m = /[#&]ami=([A-Za-z0-9]{6})/.exec(location.hash); if (m && !enJeu() && (!L || L.code !== propre(m[1]))) ouvre(propre(m[1]), true); }; lien(); addEventListener('hashchange', lien);
}
