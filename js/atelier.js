import { THREE, REG } from './core.js?v=dace168b';
const L = [], BASE = 'pigment-corps', TABLE = 'peaux';
export function ouvrage(nom, rang, url, faire, veut) { const o = { nom, rang, url, faire, veut, v: null, lit: 0, ms: 0, pire: 0, pas: 0, prends: () => prends(o) }; if (REG === 1) { L.push(o); L.sort((a, b) => a.rang - b.rang); } return o; }
function finit(o, v) { o.v = v; o.it = null; if (o.cle) garde(o); }
export const essai = { on: 0 }; let GR = null;
export const grain = () => { if (!GR) { GR = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['color', 3], ['skinWeight', 4]]) GR.setAttribute(k, new THREE.BufferAttribute(new Float32Array(9 * n), n)); GR.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(12), 4)); GR.setIndex([0, 1, 2]); } return GR; };
function prends(o) { if (o.v) return o.v; if (essai.on && !o.it) { const r = o.faire().next(); if (r.value && !r.done) return r.value; } const t = performance.now(); if (!o.it) o.it = o.faire(); let r; do r = o.it.next(); while (!r.done); o.ms += performance.now() - t; o.bloc = performance.now() - t; finit(o, r.value); return o.v; }
const plie = (x, vu = new Map()) => { if (x && x.isBufferGeometry) { let p = vu.get(x); if (!p) vu.set(x, p = { g_: Object.entries(x.attributes).map(([k, a]) => [k, a.array, a.itemSize]), i_: x.index && x.index.array }); return p; } return Array.isArray(x) ? x.map(v => plie(v, vu)) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, plie(v, vu)])) : x; };
const deplie = (x, vu = new Map()) => { if (x && x.g_) { if (vu.has(x)) return vu.get(x); const g = new THREE.BufferGeometry(); for (const [k, a, n] of x.g_) g.setAttribute(k, new THREE.BufferAttribute(a, n)); if (x.i_) g.setIndex(new THREE.BufferAttribute(x.i_, 1)); vu.set(x, g); return g; } return Array.isArray(x) ? x.map(v => deplie(v, vu)) : x && typeof x === 'object' && !ArrayBuffer.isView(x) ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, deplie(v, vu)])) : x; };
let base = null; const ouvre = () => base || (base = new Promise((oui, non) => { const r = indexedDB.open(BASE, 1); r.onupgradeneeded = () => r.result.createObjectStore(TABLE); r.onsuccess = () => oui(r.result); r.onerror = r.onblocked = non; }));
const fait = (mode, f) => ouvre().then(b => new Promise((oui, non) => { const t = b.transaction(TABLE, mode), r = f(t.objectStore(TABLE)); t.oncomplete = () => oui(r && r.result); t.onerror = t.onabort = non; }));
const garde = o => fait('readwrite', s => s.put({ cle: o.cle, v: plie(o.v) }, o.nom)).catch(() => {});
const empreinte = t => { let a = 5381, b = 52711; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = a * 33 ^ c; b = b * 31 ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + t.length; };
const TX = {}, texte = u => TX[u] || (TX[u] = fetch(u).then(r => r.ok ? r.text() : Promise.reject()));
async function relit(o) { try { const cle = empreinte((await Promise.all([].concat(o.url, new URL('./glaise.js' + new URL(import.meta.url).search, import.meta.url).href).map(texte))).join('')), r = await fait('readonly', s => s.get(o.nom)); o.cle = cle; if (o.v) { if (!r || r.cle !== cle) garde(o); } else if (r && r.cle === cle) { o.v = deplie(r.v); o.it = null; o.relu = 1; } } catch (e) {} o.lit = 2; }
export class Atelier {
  constructor(j) {
    this.j = j; this.t = 0; if (REG !== 1) return; j.atelier = L; // l'écran de titre n'appelle pas les modules : l'atelier y avance seul, c'est là qu'on a le temps
    const f = () => { if (L.every(o => o.v)) return; if (!(performance.now() - this.der < 250)) this.avance(1 / 60); requestAnimationFrame(f); }; requestAnimationFrame(f);
  }
  hud(dt) { if (REG !== 1) return; this.der = performance.now(); this.avance(dt); }
  avance(dt) {
    this.t += dt; const j = this.j; for (const o of L) if (!o.lit) { o.lit = 1; relit(o); }
    const o = L.find(o => !o.v && (!o.veut || o.veut(j))); if (!o || o.lit < 2 && this.t < 3) return; const t0 = performance.now(), ms = j.ecran && !j.duo ? 9 : dt > .025 ? 2 : 3.5; if (!o.it) o.it = o.faire(); let t = t0; do { const r = o.it.next(), u = performance.now(); o.pire = Math.max(o.pire, u - t); o.pas++; t = u; if (r.done) { finit(o, r.value); break; } } while (t - t0 < ms); o.ms += performance.now() - t0; o.im = (o.im || 0) + 1;
  }
}
