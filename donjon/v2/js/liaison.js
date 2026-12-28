// Relier des téléphones sans compte : on se retrouve par un code sur des relais publics gratuits, tout est chiffré avec
// une clé tirée du code. Dès que possible les téléphones se parlent en direct ; sinon le relais porte la partie.
const RELAIS = [['wss://broker.emqx.io:8084/mqtt'], ['wss://broker.hivemq.com:8884/mqtt'], ['wss://test.mosquitto.org:8081/mqtt']];
const LETTRES = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', enc = new TextEncoder(), dec = new TextDecoder(), hasard = n => crypto.getRandomValues(new Uint8Array(n));
export const nouveauCode = () => { let s = ''; while (s.length < 6) for (const x of hasard(12)) if (x < 248 && s.length < 6) s += LETTRES[x % 31]; return s; };
export const propre = c => (c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/O/g, '').slice(0, 6);
// ---- le strict nécessaire de MQTT 3.1.1 : se connecter, s'abonner, envoyer sans accusé
const chaine = s => { const b = typeof s === 'string' ? enc.encode(s) : s; return [b.length >> 8, b.length & 255, ...b]; };
const paquet = (t, corps) => { const l = []; let n = corps.length; do { let o = n % 128; n = n / 128 | 0; if (n) o |= 128; l.push(o); } while (n); return new Uint8Array([t, ...l, ...corps]); };
class Relais {
  constructor([url, nom, mot], sujet, recu, etat) { Object.assign(this, { url, nom, mot, sujet, recu, etat, pret: false, essai: 0, fin: false }); this.ouvre(); }
  ouvre() {
    if (this.fin) return; let w; try { w = this.w = new WebSocket(this.url, 'mqtt'); } catch (e) { return this.repart(); } w.binaryType = 'arraybuffer'; let tampon = new Uint8Array(0); const garde = setTimeout(() => w.close(), 9000);
    w.onopen = () => w.send(paquet(0x10, [...chaine('MQTT'), 4, 2 | (this.nom ? 0xC0 : 0), 0, 30, ...chaine('p' + [...hasard(9)].map(x => LETTRES[x % 31]).join('')), ...(this.nom ? [...chaine(this.nom), ...chaine(this.mot)] : [])]));
    w.onmessage = e => { const a = new Uint8Array(e.data), t = new Uint8Array(tampon.length + a.length); t.set(tampon); t.set(a, tampon.length); tampon = t;
      for (;;) { if (tampon.length < 2) return; let n = 0, i = 1, m = 1, o; do { if (i >= tampon.length) return; o = tampon[i++]; n += (o & 127) * m; m *= 128; } while (o & 128 && i < 5); if (n > 65536) return w.close(); if (tampon.length < i + n) return; const ty = tampon[0] >> 4, c = tampon.slice(i, i + n); tampon = tampon.slice(i + n);
        if (ty === 2) { if (c[1]) return w.close(); w.send(paquet(0x82, [0, 1, ...chaine(this.sujet), 0])); } else if (ty === 9) { clearTimeout(garde); if (c[2] > 2) return w.close(); this.pret = true; this.essai = 0; this.etat(); } else if (ty === 3) { const l = c[0] << 8 | c[1]; this.recu(c.slice(2 + l), this); } } };
    w.onclose = () => { clearTimeout(garde); if (w !== this.w) return; const a = this.pret; this.pret = false; if (a) this.etat(); this.repart(); }; w.onerror = () => {};
  }
  repart() { if (!this.fin) { clearTimeout(this.att); this.att = setTimeout(() => this.ouvre(), Math.min(20000, 1200 * 1.8 ** this.essai++)); } }
  envoie(o) { if (this.pret && this.w.readyState === 1 && this.w.bufferedAmount < 60000) this.w.send(paquet(0x30, [...chaine(this.sujet), ...o])); }
  vit() { if (this.pret && this.w.readyState === 1) this.w.send(new Uint8Array([0xC0, 0])); }
  ferme() { this.fin = true; clearTimeout(this.att); if (this.w) this.w.close(); }
}
const attente = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);
export class Liaison {
  // recoit(id, j), part(id), change() quand l'état bouge
  // qui : reconnaît le même ami après un rechargement de sa page. Tiré au hasard à chaque salon, il ne dit rien de personne.
  constructor(code, { recoit, part, change, plein, qui }) { Object.assign(this, { code, recoit, part, change, plein, qui }); this.moi = [...hasard(8)].map(x => LETTRES[x % 31]).join(''); this.pairs = new Map(); this.relais = []; this.n = Date.now() % 1e9 * 10; this.depuis = performance.now(); this.tj = 0; this.pret = this.lance(); }
  async lance() {
    const sel = enc.encode('tour muette 1'), k = await crypto.subtle.importKey('raw', enc.encode(this.code), 'PBKDF2', false, ['deriveBits']), b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: sel, iterations: 200000 }, k, 384)); if (this.fin) return;
    this.cle = await crypto.subtle.importKey('raw', b.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']); const sujet = 'tm/' + [...b.slice(32)].map(x => x.toString(16).padStart(2, '0')).join('');
    this.relais = RELAIS.map(r => new Relais(r, sujet, (o, q) => this.ouvre(o, q), () => { this.dis({ v: 'la' }); this.change(); }));
    this.bat = setInterval(() => this.pouls(), 1500); this.vie = setInterval(() => this.relais.forEach(r => r.vit()), 20000);
    this.adieu = () => this.dis({ v: 'adieu' }); addEventListener('pagehide', this.adieu); this.retour = () => { if (!document.hidden) { for (const r of this.relais) if (!r.pret) { r.essai = 0; clearTimeout(r.att); r.ouvre(); } this.dis({ v: 'la' }); } }; document.addEventListener('visibilitychange', this.retour);
  }
  get relie() { return this.relais.some(r => r.pret); }
  // ---- messages : tous signés d'un numéro qui monte, reçus en double par plusieurs relais, gardés une fois
  async dis(m, seul) { if (!this.cle) return; const t = enc.encode(JSON.stringify({ ...m, i: this.moi, q: this.qui, n: ++this.n })), iv = hasard(12), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.cle, t)), o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12); const l = seul && seul.pret ? [seul] : this.relais; for (const r of l) r.envoie(o); }
  async ouvre(o, r) { if (o.length < 30 || this.fin) return; let m; try { m = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: o.slice(0, 12) }, this.cle, o.slice(12)))); } catch (e) { return; } if (this.fin || typeof m.i !== 'string' || m.i === this.moi || typeof m.n !== 'number') return;
    if (this.compl > performance.now()) return; const connu = this.pairs.get(m.i); if (m.v === 'plein') { if (m.a !== this.moi || !connu && this.pairs.size) return; if (connu) { this.pairs.delete(connu.id); this.coupe(connu); } this.compl = performance.now() + 5000; return this.plein && this.plein(); } if (connu) { if (connu.nums.has(m.n)) return; } else if (m.v === 'adieu') return; else { for (const o of [...this.pairs.values()]) if (o.q === m.q) { this.pairs.delete(o.id); this.coupe(o); } if (this.pairs.size >= 2) { this.dis({ v: 'plein', a: m.i }); return; } } const p = connu || this.pair(m.i, m.q); p.nums.add(m.n); if (p.nums.size > 400) p.nums = new Set([...p.nums].slice(-200)); p.vu = performance.now(); p.r = r;
    if (m.a && m.a !== this.moi) return; if (m.v === 'adieu') return this.perd(p); if (m.v === 'sdp') return this.sdp(p, m); if (m.v === 'jeu' && m.j) this.recoit(p.id, m.j); }
  pair(id, q) { const p = { id, q, nums: new Set(), vu: 0, essais: 0, direct: false }; this.pairs.set(id, p); this.dis({ v: 'la' }); if (this.moi < id) this.propose(p); this.change(p.id); return p; }
  perd(p) { if (!this.pairs.delete(p.id)) return; this.coupe(p); this.part(p.id); this.change(); }
  coupe(p) { p.direct = false; if (p.pc) { p.pc.onconnectionstatechange = null; p.pc.close(); } p.pc = p.dc = null; }
  pouls() { const t = performance.now(); this.dis({ v: 'la' }); for (const p of [...this.pairs.values()]) { if (t - p.vu > 14000) this.perd(p); else if (!p.direct && this.moi < p.id && t - (p.t0 || 0) > 12000 && p.essais < 4) this.propose(p); } this.change(); }
  // ---- la liaison directe : une offre complète, une réponse complète
  monte(p) { this.coupe(p); const pc = p.pc = new RTCPeerConnection({ iceServers: [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }] }), prend = d => { p.dc = d; d.onopen = () => { if (p.dc === d) { p.direct = true; p.essais = 0; this.change(); } }; d.onclose = () => { if (p.dc === d) { p.direct = false; this.change(); } }; d.onmessage = e => { if (typeof e.data !== 'string' || e.data.length > 30000) return; p.vu = performance.now(); try { this.recoit(p.id, JSON.parse(e.data)); } catch (x) {} }; }; pc.ondatachannel = e => prend(e.channel); pc.onconnectionstatechange = () => { if (p.pc === pc && /failed|closed/.test(pc.connectionState)) { this.coupe(p); this.change(); } }; return [pc, prend]; }
  recolte(pc) { return attente(new Promise(r => { if (pc.iceGatheringState === 'complete') r(); pc.onicegatheringstatechange = () => pc.iceGatheringState === 'complete' && r(); }), 2200); }
  async propose(p) { if (typeof RTCPeerConnection === 'undefined') return; p.t0 = performance.now(); p.essais++; try { const [pc, prend] = this.monte(p); prend(pc.createDataChannel('jeu', { ordered: false, maxRetransmits: 0 })); await pc.setLocalDescription(await pc.createOffer()); await this.recolte(pc); if (p.pc === pc) this.dis({ v: 'sdp', a: p.id, t: 'offer', s: pc.localDescription.sdp, k: p.essais }); } catch (e) {} }
  async sdp(p, m) { try { if (m.t === 'offer') { const [pc] = this.monte(p); await pc.setRemoteDescription({ type: 'offer', sdp: m.s }); await pc.setLocalDescription(await pc.createAnswer()); await this.recolte(pc); if (p.pc === pc) this.dis({ v: 'sdp', a: p.id, t: 'answer', s: pc.localDescription.sdp, k: m.k }); } else if (p.pc && p.pc.signalingState === 'have-local-offer' && m.k === p.essais) await p.pc.setRemoteDescription({ type: 'answer', sdp: m.s }); } catch (e) {} }
  // ---- la partie : en direct à pleine cadence, douze fois par seconde par le relais
  joue(j) { const t = performance.now(); let s = null, r = 0; for (const p of this.pairs.values()) { if (p.direct && p.dc && p.dc.readyState === 'open') { if (p.dc.bufferedAmount < 40000) p.dc.send(s = s || JSON.stringify(j)); } else r++, this.par = p.r; } if (r && t - this.tj > 80) { this.tj = t; this.dis({ v: 'jeu', j }, r === 1 ? this.par : null); } }
  get lent() { return [...this.pairs.values()].some(p => !p.direct); }
  ferme() { this.dis({ v: 'adieu' }); this.fin = true; clearInterval(this.bat); clearInterval(this.vie); removeEventListener('pagehide', this.adieu); document.removeEventListener('visibilitychange', this.retour); for (const p of [...this.pairs.values()]) this.perd(p); setTimeout(() => this.relais.forEach(r => r.ferme()), 400); }
}
