import { THREE, TAU, clamp, lerp, sst, seeded } from './core.js?v=d24e7203';
const D2R = Math.PI / 180;
const S0 = [.05, 1.385, -.115], CO = [.30, 1.475, -.135], PG = [1.0, 1.70, -.135], BA = [.045, 1.24, -.115];
const OSA = { aile0: ['torse', ...S0], aile1: ['aile0', ...CO], bout0: ['aile1', ...PG], bout1: ['bout0', 1.20, 1.735, -.135], bout2: ['bout0', 1.02, 1.69, -.135], aile2: ['aile1', .65, 1.60, -.135], aile3: ['torse', ...BA], bout3: ['aile3', .42, 1.10, -.125] };
export const osAiles = OS => { const rg = Object.fromEntries(OS.map((o, i) => [o[0], i])); return OS.map(o => { const m = /^(aile|bout)([GD])(\d)$/.exec(o[0]); if (!m) return o; const [p, x, y, z] = OSA[m[1] + m[3]]; return [o[0], rg[p === 'torse' ? p : p.slice(0, 4) + m[2] + p[4]], m[2] === 'G' ? x : -x, y, z]; }); };

export const AILES = {
  duvet: { nr: 9, lp: 1.32, ev: [12, -62], wp: .068, ar: -.12, ls: .74, ba: 1, c: [0xa9adbf, 0xffffff], ds: 0xafa2c4, m: 0, use: 1 },
  libellule: { nr: 7, lp: 1.46, ev: [8, -34], wp: .048, ar: -.05, ls: .44, ba: 1.45, fin: .8, c: [0x8fdcdc, 0xeafffb], ds: 0x2b7f92, m: 1 },
  phalene: { nr: 8, lp: 1.10, ev: [26, -64], wp: .100, ar: -.03, ls: .82, ba: 1.05, ro: 1, c: [0x3a2338, 0x9a7690], ds: 0x24142e, m: 2, oc: 1 },
  faucon: { nr: 8, lp: 1.44, ev: [4, -48], wp: .062, ar: -.16, ls: .58, ba: .85, c: [0x7a3410, 0xe89a50], ds: 0x4a2416, m: 3 },
  grandduc: { nr: 9, lp: 1.24, ev: [24, -64], wp: .092, ar: -.06, ls: .84, ba: 1.1, ro: 1, c: [0x6a4a30, 0xe8c896], ds: 0x3a261c, m: 3 },
  braise: { nr: 9, lp: 1.32, ev: [14, -60], wp: .070, ar: -.14, ls: .72, ba: 1, c: [0xd8b8a0, 0xc8603a], ds: 0x2a1016, m: 4, use: 1 },
  martinet: { nr: 8, lp: 1.58, ev: [0, -40], wp: .054, ar: -.20, ls: .46, ba: .6, c: [0x1a2248, 0x32447c], ds: 0x0c1024, m: 5 },
  cerf: { toiles: 1, nr: 0, ba: 1, ls: .6, lp: 1, wp: .1, c: [0xc4102a, 0xf0305a], ds: 0x4a0a18, m: 6 },
};

const C = h => new THREE.Color(h);
const rond = (v, a) => Math.sqrt(Math.max(0, 1 - ((v - a) / (1.02 - a)) ** 2)), LAR = v => v < .35 ? lerp(.42, .92, v / .35) : v < .78 ? lerp(.92, 1, (v - .35) / .43) : rond(v, .78), ROND = v => v < .3 ? lerp(.5, 1, v / .3) : v < .74 ? 1 : rond(v, .74);
const mele = (A, B, q) => { const m = {}; for (const [n, k] of A) m[n] = (m[n] || 0) + k * (1 - q); for (const [n, k] of B) m[n] = (m[n] || 0) + k * q; const l = Object.entries(m).filter(e => e[1] > .004).sort((x, y) => y[1] - x[1]).slice(0, 4), s = l.reduce((a, e) => a + e[1], 0); return l.map(([n, k]) => [n, k / s]); };

export function ailes(t, f, IX, o = {}) {
  const px = t.pal.plumes, cp = px ? px.c : t.pal.ailes ? [t.pal.ailes[3][0], t.pal.ailes[3][1]] : f.c, r = seeded(41), lg = !!o.leger;
  for (const [s, c] of [[1, 'G'], [-1, 'D']]) {
    const os = n => IX[n.slice(0, 4) + c + n[4]], toile = o.toile && s < 0, rg = s > 0 ? 0 : 4;
    const mets = (G, p, n, co, a, w) => { G.P.push(s * p[0], p[1], p[2]); G.N.push(s * n[0], n[1], n[2]); if (G === t.f) { G.C.push(co.r, co.g, co.b); G.T.push(...a); } const si = [0, 0, 0, 0], sw = [0, 0, 0, 0]; w.forEach(([b, k], i) => { si[i] = os(b); sw[i] = k; }); G.SI.push(...si); G.SW.push(...sw); return G.P.length / 3 - 1; };
    const tri = (G, a, b, d) => { const p = G.P, u = (i, k) => p[i * 3 + k], nz = (u(b, 0) - u(a, 0)) * (u(d, 1) - u(a, 1)) - (u(b, 1) - u(a, 1)) * (u(d, 0) - u(a, 0)); nz < 0 ? G.I.push(a, b, d) : G.I.push(a, d, b); }, deux = (G, a, b, d) => G.I.push(a, b, d, a, d, b);
    const plume = ({ R, an, L, W, ar = 0, z = 0, rangs, bones, k = 1, id = 0, casse = 0, trait = null, clair = 1, tomb = .05, plat = 0 }) => {
      const ph = r() * .49, dx = Math.cos(an * D2R), dy = Math.sin(an * D2R), lar = f.ro ? ROND : LAR, te = clair * (.93 + r() * .1), c0 = C(cp[0]).multiplyScalar(te), c1 = C(cp[1]).multiplyScalar(te), co = C(0);
      const pt = (v, y) => { const kv = casse && v > casse ? v - casse : 0, vv = v - kv, w = W * (casse && v > casse ? .8 : 1) * lar(v) * y, bx = ar * L * v * v, e = w * (y > 0 ? .8 : 1) + bx; let x = R[0] + dx * L * vv - dy * e, yy = R[1] + dy * L * vv + dx * e; if (kv) { const a2 = (an - 62) * D2R; x += Math.cos(a2) * L * kv; yy += Math.sin(a2) * L * kv; } return [x, yy, R[2] + z - (1 - Math.abs(y)) * W * .16 * lar(v) + y * W * .13 + tomb * L * v * v + (kv ? .06 * kv : 0)]; };
      let av = null; for (const v of [...rangs, 1]) { const w = bones(v); co.copy(c0).lerp(c1, sst(0, .8, v)); const a = (v >= 1 ? [0] : plat ? [-1, 1] : [-1, 0, 1]).map(y => mets(t.f, pt(v, y), [dy * y * .4, -dx * y * .4, -.9], co, [k, v, y, rg + id + ph], w)); if (av) { if (a.length === 1) { tri(t.f, av[0], av[1], a[0]); if (!plat) tri(t.f, av[1], av[2], a[0]); } else for (const q of plat ? [0] : [0, 1]) { tri(t.f, av[q], av[q + 1], a[q + 1]); tri(t.f, av[q], a[q + 1], a[q]); } } av = a; }
      if (trait && !casse) { let b = null; const fin = .60, L_ = [...trait, 1], bout = trait.length < 2; /* une pointe seule : du milieu de la plume à ses deux joues, puis au bout ; une longue plume : le trait part de dessous */ for (const v0 of L_) { const deb = v0 === trait[0], v = bout && v0 < 1 ? .93 : v0, w = bones(v), e = deb && !bout ? 0 : fin, y = deb && !bout ? .7 : 1; if (bout && deb) { const wm = bones(.62); b = [mets(t.g, pt(.62, 0), [0, 0, 0], 0, 0, wm)]; } const a = v >= 1 ? [mets(t.g, pt(1, 0), [dx * fin, dy * fin, 0], 0, 0, w)] : [mets(t.g, pt(v, -y), [dy * e, -dx * e, 0], 0, 0, w), mets(t.g, pt(v, y), [-dy * e, dx * e, 0], 0, 0, w)]; if (b && b.length === 1) { deux(t.g, b[0], a[0], a[1]); b = a; continue; } if (b) { deux(t.g, b[0], b[1], a[a.length - 1]); if (a.length > 1) deux(t.g, b[0], a[1], a[0]); } b = a; } }
    };
    const bras = k => k < 0 ? [lerp(CO[0], S0[0], -k), lerp(CO[1], S0[1], -k), CO[2]] : k > 1 ? [PG[0] + (k - 1) * .75, PG[1] + (k - 1) * .13, PG[2]] : [lerp(CO[0], PG[0], k), lerp(CO[1], PG[1], k) + .035 * Math.sin(k * Math.PI), PG[2]]; /* -1 épaule, 0 coude, 1 poignet, 1,4 bout de la main */
    const osBras = k => k < -.2 ? [['aile0', 1]] : k < .15 ? [['aile0', 1 - (k + .2) / .35], ['aile1', (k + .2) / .35]] : k < .62 ? [['aile1', 1]] : k < 1.30 ? [['aile1', 1 - sst(.62, 1.30, k)], ['bout0', sst(.62, 1.30, k)]] : [['bout0', 1]];
    const osMain = k => k < .5 ? [['bout2', 1 - k * 2], ['bout0', k * 2]] : [['bout0', 2 - k * 2], ['bout1', k * 2 - 1]];
    const osPlume = k => { const q = clamp(k, 0, 1) * 2, E = [['aile0', .5], ['aile1', .5]]; return q < 1 ? mele(E, [['aile2', 1]], q) : mele([['aile2', 1]], [['bout2', 1]], q - 1); };
    const suit = (k, q = 1) => k > 1 ? () => osMain(clamp((k - 1) / .36, 0, 1)) : v => mele(osBras(k), osPlume(k), q * sst(0, .4, v));
    const voile = ({ R, an, L, os: w, nu, nv, k, q, id, z = 0, b = .05 }) => { const G = [], g2 = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, a = an(u) * D2R, l = L(u) * v, p0 = R(u), ww = w(u, v), p = [p0[0] + Math.cos(a) * l, p0[1] + Math.sin(a) * l, p0[2] + z + b * (Math.sin(u * Math.PI) * Math.sin(v * 2.6) + .35 * Math.sin(u * 11 + 1) * v)], nx = -.5 * Math.cos(u * 11 + 1) * v; G.push(mets(t.f, p, [nx, 0, -1], q[0].clone().lerp(q[1], v), [k, v, k > 1.38 ? u : u * 2 - 1, rg + (typeof id === 'number' ? id : id(u))], ww)); g2.push(mets(t.g, p, [Math.cos(a) * (v > .9 ? 1 : 0) + (u < .01 ? Math.sin(a) : u > .99 ? -Math.sin(a) : 0), Math.sin(a) * (v > .9 ? 1 : 0) + (u < .01 ? -Math.cos(a) : u > .99 ? Math.cos(a) : 0), 0], 0, 0, ww)); }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, d = a + nu + 1; tri(t.f, G[a], G[a + 1], G[d + 1]); tri(t.f, G[a], G[d + 1], G[d]); if (j < nv - 1 && (k > 1.38 || i && i < nu - 1)) continue; deux(t.g, g2[a], g2[a + 1], g2[d + 1]); deux(t.g, g2[a], g2[d + 1], g2[d]); } };
    const r2 = [.05, .76], lw = lg ? 1.5 : 1;
    const osBas = (k, v) => { const q = .8 * sst(.1, .9, v) * (.3 + .7 * k); return [['aile3', 1 - q], ['bout3', q]]; };
    if (f.toiles) { // le cerf-volant : trois toiles nues par aile, cousues ; tendues aux coins, creusées entre
      const K = lg ? 4 : 6, V = lg ? 3 : 4, creux = (u, c) => 1 - c * Math.sin(u * Math.PI);
      voile({ R: u => bras(lerp(1.0, 1.4, u)), an: u => lerp(-58, 14, u), L: u => lerp(.92, 1.42, u) * creux(u, .30), os: u => osMain(u), nu: K, nv: V, k: 1.3, q: [C(0x2b3ff0), C(0x4a62ff)], id: 0, z: .012, b: -.09 });
      voile({ R: u => bras(lerp(-.7, 1.0, u)), an: u => lerp(-95, -64, u), L: u => lerp(.62, .96, u) * creux(u, .20), os: (u, v) => suit(lerp(-.7, 1.0, u))(v), nu: K, nv: V, k: 1.3, q: [C(0xe3263f), C(0xf0305a)], id: 1, z: 0, b: -.08 });
      voile({ R: u => [BA[0] + .03 + u * .30, BA[1] - u * .10, BA[2] + .02], an: u => lerp(-86, -26, u), L: u => .66 * creux(u, .28), os: (u, v) => osBas(u, v), nu: lg ? 3 : 4, nv: 3, k: 1.3, q: [C(0xf0e8d8), C(0xffffff)], id: 3, b: .05 });
    } else {
    const n = f.nr - (lg ? 2 : 0), use = f.use && s > 0; for (let j = 0; j < n; j++) { const k = j / (n - 1), L = f.lp * (.66 + .34 * Math.sin(Math.min(1, k * 1.18) * Math.PI / 2) - .10 * sst(.82, 1, k)), cs = use && j === n - 3; if (toile && k < .1) continue;
      plume({ R: bras(1.0 + k * .36), an: lerp(f.ev[1], f.ev[0], k ** .9), L: cs ? L * .93 : L, W: f.wp * (lg ? 1.25 : 1) * lerp(1.12, .92, k), ar: f.ar * (.6 + k * .4), z: .010 + .022 * (1 - k), rangs: lg ? [.06, .5, .9] : [.06, .42, .80, .95], trait: k < .45 ? [.72] : [.28, .91], id: k > .5 ? 0 : 1, casse: cs ? .66 : 0, tomb: lerp(.03, -.13, k), bones: () => osMain(k) }); }
    const Lb = k => f.ls * lerp(.70, 1.12, sst(-.7, 1, k)), Ab = k => k < 0 ? lerp(-92, -98, -k) : lerp(-92, f.ev[1] - 3, k);
    if (toile) { // la toile rouge prend la place des plumes, du corps au poignet : même arc, mêmes os, elle se plie avec l'aile
      const K = u => lerp(-.62, .98, u); voile({ R: u => bras(K(u)), an: u => Ab(K(u)), L: u => Lb(K(u)) * (1.04 + .025 * Math.sin(u * 17)), os: (u, v) => suit(K(u))(v), nu: lg ? 5 : 8, nv: lg ? 3 : 4, k: 1.4, q: [C(0xb80408), C(0xb80408)], id: u => u > .5 ? 1 : 2, z: .012, b: -.07 });
      for (const [k, L, d] of [[-.68, .90, -15], [1.0, .98, 6]]) plume({ R: bras(k), an: Ab(Math.min(k, 1)) + d, L: Lb(k) * L, W: f.wp, ar: f.ar * .5, z: -.022, rangs: lg ? [.08, .85] : [.08, .5, .84, .96], trait: [.74], id: k > .5 ? 1 : 2, tomb: -.09, bones: suit(k) }); /* celles qui restent couvrent ses bords côté dos, et ne la traversent pas */
    } else { // les plumes du bras, du dos au poignet ; il en manque une
      const m = lg ? 7 : 10; for (let j = 0; j < m; j++) { if (use && j === 5) continue; const k = lerp(-.68, .96, j / (m - 1)); plume({ R: bras(k), an: Ab(k), L: Lb(k) * (.97 + r() * .06), W: f.wp * (lg ? 1.35 : 1) * (f.fin || 1), ar: f.ar * .5, z: .034 - .010 * k, rangs: lg ? [.08, .85] : [.08, .62, .93], trait: j < 3 ? null : [.74], id: k > .5 ? 1 : 2, tomb: -.02, bones: suit(k) }); } }
    const couche = (a, b, m, L, W, z, y, plat) => { for (let j = 0; j < m; j++) { const k = lerp(a, b, j / (m - 1)), q = bras(k), zt = toile && k < 1.05 ? -.020 : 0, an = k < 1 ? Ab(k) : lerp(f.ev[1] - 3, f.ev[0] - 6, (k - 1) / .4); plume({ R: [q[0], q[1] + (zt ? -.016 : y), q[2] + z + zt], an: an + (r() - .5) * 7, L: L * (.80 + .30 * sst(-.8, .9, k)) * (k > 1.02 ? 1.15 : 1) * (.94 + r() * .12), W, k: 1.1, ar: -.05, rangs: r2, plat, id: k > .9 ? 0 : k > .3 ? 1 : 2, clair: 1.02, tomb: toile ? -.34 : .02, bones: toile && k <= 1 ? v => suit(k)(v * L / Lb(k)) : suit(k, .8) }); } };
    if (!toile) couche(-.70, 1.38, lg ? 9 : 12, f.ls * .50, .074 * lw, .002, 0, 0); couche(-.72, 1.38, lg ? 8 : 16, toile ? .20 : f.ls * .31, .058 * lw, -.014, .006, 1); if (!lg) couche(-.76, 1.36, 18, toile ? .12 : f.ls * .165, .046, -.028, .016, 1);
    }
    { const G = [], g2 = [], K = [-1, -.35, .25, .62, .82, .97, 1.12, 1.42], m = 7; for (let i = 0; i <= m; i++) { const k = K[i], q = bras(k), w = osBras(k), e = .046 * (1 - .5 * sst(.7, 1.42, k)) + .012 * (k < 0 ? 1 : 0); for (const [y, z, nn] of [[-e, -.030, [0, -.5, -.85]], [e * .35, -.050, [0, .3, -.95]], [e, .0, [0, 1, 0]], [0, .022, [0, -.1, 1]]]) G.push(mets(t.f, [q[0], q[1] + y, q[2] + z], nn, C(cp[1]).multiplyScalar(z > .01 ? .5 : 1), [1.2, i / m, y / e, rg + 1], w)); g2.push(mets(t.g, [q[0], q[1] - .02, q[2]], [0, 0, 0], 0, 0, w), mets(t.g, [q[0], q[1] + e, q[2]], [i === m ? .8 : 0, 1, 0], 0, 0, w)); }
      for (let i = 0; i < m; i++) { const a = i * 4, b = a + 4; for (let q = 0; q < 2; q++) { const F = (x, y, z) => tri(t.f, x, y, z); F(G[a + q], G[a + q + 1], G[b + q + 1]); F(G[a + q], G[b + q + 1], G[b + q]); } const x = i * 2; if (i) deux(t.g, g2[x], g2[x + 1], g2[x + 3]); if (i) deux(t.g, g2[x], g2[x + 3], g2[x + 2]); } }
    if (f.ba && !f.toiles) { const m = lg ? 4 : 6, L = .74 * f.ba; for (let j = 0; j < m; j++) { const k = j / (m - 1); plume({ R: [BA[0] + .08 + k * .32, BA[1] - .02 - k * .10, BA[2] + .02 - k * .008], an: lerp(-86, -22, k) * (f.fin ? .5 : 1), L: L * lerp(.60, 1, k), W: f.wp * .92 * (lg ? 1.3 : 1), ar: f.ar * .8, z: .0, rangs: lg ? [.1, .85] : [.08, .62, .93], trait: j ? [.68] : null, id: 3, clair: .94, bones: v => osBas(k, v) }); }
      const g = 5; for (let j = 0; j < g; j++) { const k = j / (g - 1); plume({ R: [BA[0] + .01 + k * .37, BA[1] + .01 - k * .10, BA[2] - .012], an: lerp(-82, -28, k), L: .22, W: .056 * lw, k: 1.1, rangs: r2, plat: 1, id: 3, clair: .98, tomb: .02, bones: () => [['aile3', 1]] }); } }
    if (f.oc && !(toile)) for (const [k, dl, R, a] of [[.62, .46, .145, -1.42], [1.14, .56, .115, -.62]]) { const q = bras(k), w = suit(k)(1), x = q[0] + Math.cos(a) * dl, y = q[1] + Math.sin(a) * dl, z = q[2] - .030, c0 = mets(t.f, [x, y, z], [0, 0, -1], C(0), [1.35, 0, 0, rg], w), l = []; for (let i = 0; i < 10; i++) { const u = i / 10 * TAU; l.push(mets(t.f, [x + Math.cos(u) * R, y + Math.sin(u) * R * .72, z + .006], [0, 0, -1], C(0), [1.35, 1, Math.cos(u), rg], w)); } for (let i = 0; i < 10; i++) tri(t.f, c0, l[i], l[(i + 1) % 10]); }
  }
}

export const PLI = { y: .24, e: -.83, p: 1.08, m: -1.31, w: -.22, o: -.44, i: .46, b: -.87, d: .10, ti: .74, to: -.36, td: .17 };
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), AX = [new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
export function pose(V) {
  const { b, va } = V, L = PLI; for (const [c, d] of [['G', 1], ['D', -1]]) {
    const a = i => b['aile' + c + i], e = i => b['bout' + c + i].rotation, z = i => a(i).rotation.z * d, y = i => a(i).rotation.y * d, Z = (z(0) + z(1)) / 2, Y = (y(0) + y(1)) / 2, sg = (z(0) - z(2)) / 2, f = clamp(Math.max(sst(.62, 1.38, Y), .85 * sst(.30, .09, sg)), 0, 1), g = 1 - f, fy = e(0).y * d, fz = e(0).z * d, tw = a(0).rotation.x, k = (a(0).scale.x + a(1).scale.x) / 2, tl = V.kT && d < 0;
    const m = (n, x, y, z) => va[n.slice(0, 4) + c + n[4]].rotation.set(x, y * d, z * d), z0 = Z - .25 + L.e * f, z1 = -.05 * g + L.p * f + fz * .4;
    m('aile0', tw, Y * lerp(1, L.y, f), z0); m('aile1', 0, .06 * f, z1);
    /* la main tourne autour de la verticale du corps, pas de l'avant-bras relevé : elle enveloppe */ const u = (z0 + z1) * f, q = va['bout' + c + 0].quaternion.setFromAxisAngle(AX[1], -u * d); q.multiply(qa.setFromAxisAngle(AX[0], (fy * .7 + L.w * f) * d)).multiply(qb.setFromAxisAngle(AX[1], (L.m * f + fz * .6 * g) * d));
    va['bout' + c + 0].position.z = (va['bout' + c + 0].userData.z ??= va['bout' + c + 0].position.z) + (tl ? L.td : L.d) * f; /* pliée, la main passe sous les plumes du bras */
    m('bout1', 0, fy * .3 + .14 * g, clamp((sg - .40) * .55, -.3, .35) * g + (tl ? L.to : L.o) * f); m('bout2', 0, fy * .9, fz * .5 * g + (tl ? L.ti : L.i) * f); m('aile2', clamp(-fy * .6, -.35, .35) * g, 0, L.b * f);
    const f3 = sst(.62, 1.38, y(3)); m('aile3', tw, y(3) * (1 - .60 * f3) - .10, (z(3) + .06) * .7 - .42 * f3); m('bout3', 0, e(3).y * d, e(3).z * d - .35 * f3); va['aile' + c + 0].scale.setScalar(k); va['aile' + c + 3].scale.setScalar(a(3).scale.x);
  }
}
export const BOUT = [[1.0, .16], [1.15, .18]];
