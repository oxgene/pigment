import { RC, RELIQUES } from './objets.js?v=d8b60b34';
const E = '#14111c', B = '#fffaf0', hx = r => ['#12c4b4', '#ff2f86', '#ffa416'][r] || '#12c4b4';
const p = (x, y, a, L, W, c, o = '') => `<path d="M0 0C-.62-.3-.62-.82 0-1C.62-.82.62-.3 0 0Z" transform="translate(${x} ${y})rotate(${a})scale(${W} ${L})" fill="${c}"${o}/>`;
const li = (d, w = 3, c = E) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const sv = s => `<svg class="em" viewBox="-32 -32 64 64" aria-hidden="true">${s}</svg>`;
const LA = {
  petale: c => li('M-19 19L-12 12', 5) + p(-14, 14, 45, 45, 17, E) + p(-11.5, 11.5, 45, 38, 12, c) + p(-5, 5, 45, 23, 3.5, B),
  marteau: c => li('M-21 21L9 -9', 5) + p(8, -8, -45, 24, 21, E) + p(8, -8, 135, 24, 21, E) + p(8, -8, -45, 19, 14, c) + p(8, -8, 135, 19, 14, c) + p(4, -4, 45, 24, 11, E) + p(6, -6, 45, 18, 7, B),
  ciseaux: c => p(-15, 20, 32, 46, 12, E) + p(-13, 17, 32, 38, 7, c) + p(15, 20, -32, 46, 12, E) + p(13, 17, -32, 38, 7, '#19dcc9') + `<circle cx="-17" cy="23" r="4.500" fill="none" stroke="${E}" stroke-width="3"/><circle cx="17" cy="23" r="4.500" fill="none" stroke="${E}" stroke-width="3"/>`,
  epine: c => li('M-25 25L2 -2', 4) + p(-2, 2, 45, 38, 9, E) + p(0, 0, 45, 32, 5, c) + p(-1, 1, -35, 14, 9, E) + p(-1, 1, 125, 14, 9, E),
  miroir: c => li('M-21 21L-14 14', 5) + p(-16, 16, 45, 46, 27, E) + p(-13, 13, 45, 39, 21, '#8fc4ff') + p(-9, 9, 45, 29, 12, B) + li('M-1 7L9 -3', 2.5, c),
  eventail: c => [-56, -28, 0, 28, 56].map((a, i) => p(0, 22, a, 45 - Math.abs(i - 2) * 2, 13, E) + p(0, 18, a, 37 - Math.abs(i - 2) * 2, 8.5, [c, B, '#19dcc9', B, c][i])).join('') + `<circle cy="21" r="4" fill="${E}"/>`,
  pouls: c => li('M-19 19L-12 12', 5) + p(-14, 14, 45, 46, 19, E) + p(-11, 11, 45, 38, 14, '#c4122f') + li('M-10 10L-4 4L-5 -4L5 5L4 -4L14 -14', 3, c),
  moitie: c => li('M-19 19L-12 12', 5) + p(-14, 14, 45, 47, 22, E) + p(-11, 11, 45, 39, 16, '#f0305a') + p(-9, 13, 45, 36, 7, '#3f63ff') + li('M6 -14L18 -4', 2.5, B)
};
const fa = (c, y, extra = '') => p(0, 28, 0, 58, 42, E) + p(0, 24, 0, 51, 35, B) + y + extra;
const oe = (a, L, W, x = 4, y = -3) => p(-x, y, -a, L, W, E) + p(x, y, a, L, W, E);
const MA = {
  veilleur: c => fa(c, `<circle cx="-7" cy="-4" r="5.500" fill="${E}"/><circle cx="7" cy="-4" r="5.500" fill="${E}"/><circle cx="-7" cy="-4" r="2" fill="${c}"/><circle cx="7" cy="-4" r="2" fill="${c}"/>`, p(0, 20, 0, 13, 4, c)),
  affame: c => fa(c, oe(62, 13, 5), p(0, 2, 180, 19, 14, E) + p(0, 6, 180, 11, 7, c)),
  furieux: c => fa(c, oe(70, 15, 6, 2, 0), li('M-12 -13L-2 -6M12 -13L2 -6', 3.5, c) + li('M-6 13L0 10L6 13', 3)),
  prudent: c => fa(c, li('M-12 -3Q-7 1 -3 -3M3 -3Q7 1 12 -3', 3), p(0, -8, 0, 13, 8, c) + li('M-3 12H3', 3)),
  moqueur: c => fa(c, li('M-12 -2Q-7 -8 -3 -2M3 -2Q7 -8 12 -2', 3), `<path d="M-11 5Q0 22 11 5Q0 11 -11 5Z" fill="${c}" stroke="${E}" stroke-width="2"/>`),
  avare: c => fa(c, oe(74, 13, 4), `<circle cy="11" r="5.500" fill="${c}" stroke="${E}" stroke-width="2.500"/><path d="M-1.500 9.500h3v3h-3z" fill="${E}"/>`),
  fievreux: c => fa(c, oe(55, 12, 6), p(-7, 1, 180, 13, 4.5, c) + p(7, 1, 180, 13, 4.5, c) + li('M-4 15H4', 3)),
  nocturne: c => p(0, 28, 0, 58, 42, E) + p(0, 24, 0, 51, 35, '#2a2468') + p(-4, -2, -62, 13, 6, c) + p(4, -2, 62, 13, 6, c) + `<path d="M4 -21A6 6 0 1 0 4 -11A7.500 7.500 0 0 1 4 -21Z" fill="${B}"/>`,
  vide: c => fa(c, li('M-3 12H3', 2.5))
};
const ai = (n, L, W, a0, da, cs) => [-1, 1].map(s => Array.from({ length: n }, (_, i) => p(s * 2, 12, s * (a0 + i * da), L - i * L * .13, W + 4, E) + p(s * 3, 11, s * (a0 + i * da), L * .88 - i * L * .13, W, cs[i % cs.length])).join('')).join('');
const AI = { duvet: () => ai(3, 32, 9, 38, 28, [B, '#bcd8ff']), martinet: () => ai(2, 38, 7, 52, 22, ['#3f63ff', B]), faucon: () => ai(4, 34, 8, 25, 23, ['#ffa416', B]), libellule: () => ai(2, 36, 6, 58, 34, ['#19dcc9', '#bff6ef']), phalene: () => ai(2, 31, 17, 48, 48, ['#9a5bff', '#e3d2ff']), braise: () => ai(4, 34, 7, 18, 26, ['#ff3a3a', '#ffa416']), grandduc: () => ai(3, 36, 13, 30, 30, ['#c98a4e', '#f3dfc2']), cerf: () => ai(3, 38, 12, 34, 30, ['#f0305a', '#3f63ff']) };
const cle = Object.keys(RELIQUES);
function rel(id, c) { const k = cle.indexOf(id), n = 3 + k % 5, f = [c, '#19dcc9', '#3f63ff', '#ff2f86', '#ffa416'][(k * 3 + 1) % 5], L = 25 - (k % 3) * 2, W = 46 / n + 5; return Array.from({ length: n }, (_, i) => p(0, 0, i * 360 / n + (k % 2) * 20, L + 3, W + 4, E)).join('') + Array.from({ length: n }, (_, i) => p(0, 0, i * 360 / n + (k % 2) * 20, L - 1, W, i % 2 && n % 2 === 0 ? B : f)).join('') + (k % 3 ? `<circle r="${5 + k % 3}" fill="${E}"/><circle r="2.500" fill="${c}"/>` : p(0, 5, 0, 11, 8, E)); }
export function emb(g, id, r = 0) { const c = hx(r); if (g === 'eclat') return sv(p(0, 24, 0, 46, 20, E) + p(0, 20, 0, 38, 14, '#19dcc9') + p(12, 22, 28, 27, 13, E) + p(11.5, 19, 28, 21, 8, '#8ff5ea') + p(-12, 22, -28, 23, 12, E) + p(-11.5, 19, -28, 17, 7, '#8ff5ea')); return sv(g === 'lame' ? LA[id](c) : g === 'masque' ? MA[id](c) : g === 'ailes' ? AI[id]() : rel(id, c)); }
export function trait(k) { return k === 'goutte' ? '<svg class="go" viewBox="0 0 14 20"><path d="M7 1C3 7 1 10 1 13a6 6 0 0 0 12 0C13 10 11 7 7 1z" fill="#ff2f86"/></svg>' : k === 'vide' ? sv(`<g opacity=".28">${p(0, 28, 0, 58, 42, E)}</g>`) : sv(p(0, 24, 0, 50, 30, '#ffa416') + p(0, 17, 0, 32, 12, E)); }
