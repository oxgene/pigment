export default {
  id: 5, nom: 'Le Noyau', ordre: 'Dernière contrée', max: 'Une contrée du Blanc',
  LIEUX: { depart: [0, 398], s1: [-130, 150], s2: [165, 20], s3: [-175, -90], arene: [0, -180], neko: [-175, -90] },
  COEUR: [0, -180], PORTE: [44, -22], HOULE: { x: 372, z: -152, l: 64, z0: -196, z1: 262 },
  RANGS: [[96, 6, 0, 15], [186, 8, .5, 18], [292, 10, .15, 18], [404, 12, .7, 15]],
  relief(x, z, T) {
    if (x > 300) return this.houle(x, z, T);
    const S = T.sst, L = T.lerp, dz = z + 180, d = Math.hypot(x, dz), an = Math.atan2(x, dz); let h = 11 + (T.fbm(x / 13, z / 13, 2) - .4) * 1.5 * S(58, 80, d);
    for (const [R, n, ph, H] of this.RANGS) { const lo = Math.pow(Math.abs(Math.cos(n * an / 2 + ph)), .6), b = R * (1.12 - .24 * lo), w = L(34, 9, lo), q = d - b; h += H * S(0, w, q) + 4.2 * lo * Math.exp(-(((q - w - 3) / 7) ** 2)) - 2 * lo * Math.exp(-(((q - w - 26) / 15) ** 2)); }
    h += (T.fbm(x / 34, z / 34, 3) - .42) * 5 * S(70, 120, d);
    for (const [k, r] of [['s1', 20], ['s2', 20], ['s3', 20], ['depart', 15]]) { const [a, b] = this.LIEUX[k], e = Math.hypot(x - a, z - b); if (e < r * 2) { const g = this.som || (this.som = {}); if (g[k] === undefined) { g[k] = 0; const s = this.LIEUX[k]; this.LIEUX[k] = [1e5, 1e5]; const y = this.relief(s[0], s[1], T); this.LIEUX[k] = s; g[k] = y + 1.5; } h = L(h, g[k], 1 - S(r, r * 2, e)); } }
    const n = 9, e = Math.hypot(x / 262, z / 474), lo = Math.abs(Math.cos(n * Math.atan2(x / 262, z / 474) / 2 + .4)); return h + 128 * S(.90 + .06 * lo, 1.10, e) + 16 * lo * S(.98, 1.1, e);
  },
  houle(X, Z, T) {
    const H = this.HOULE, x = X - H.x, z = Z - H.z, S = T.sst, L = T.lerp, f = T.fbm, no = T.noise, pl = (cx, cz, r0, r1) => 1 - S(r0, r1, Math.hypot(x - cx, z - cz) + (no(x / 14, z / 14) - .5) * 9);
    const ph = (x * .55 + z * .83) / 88 + (f(x / 170, z / 170, 3) - .45) * 3.4, t = ph - Math.floor(ph), w = t < .78 ? S(0, .78, t) : 1 - S(.78, 1, t);
    let h = 9 + 25 * w * (.45 + no(x / 120 + 9, z / 120)) + (f(x / 60, z / 60, 4) - .45) * 24 + (f(x / 11, z / 11, 2) - .4) * 1.6; h = L(h, 9 + (f(x / 40, z / 40, 2) - .4) * 3, pl(0, -95, 125, 185)); h = L(h, 92 + (z - 398) * .05, pl(0, 410, 34, 62)); h = L(h, 24, pl(-45, 262, 32, 58));
    const q = (x / 36) ** 2 + ((z + 95) / 26.4) ** 2; if (q < 1.9) h += 27 * Math.pow(1 - q / 1.9, 1.6);
    const b = (no(x / 17, z / 17) - .5) * 12; return L(-22, h, S(H.l, H.l - 11, Math.abs(x) + b) * S(H.z0 - 6, H.z0 + 14, Z + b) * S(H.z1 + 8, H.z1 - 8, Z + b));
  },
  soleil: [-.30, .62, -.72], lumiere: [0xffe9cc, 3.3], ambiance: [0xfff0ea, 0xb8647c, 1.42],
  mer: true, arbres: false, rivieres: 0, brume: .66,
  teinte: {
    horizon: ['(uCam.x>303.?vec3(.52,.62,1.):vec3(1.10,1.055,1.05))', '(uCam.x>303.?vec3(.52,.62,1.):vec3(.98,.30,.13))', '(uCam.x>303.?vec3(1.,.70,.64):vec3(1.,.93,.74))'],
    haut: '(uCam.x>303.?vec3(.045,.075,.44):mix(vec3(1.12,1.08,1.10),vec3(.40,.020,.055),uVie*.96))', nuage: '(uCam.x>303.?vec3(1.,.90,.90):mix(vec3(1.),vec3(1.,.50,.22),uVie))',
    sol: `if(uCam.x>303.&&w.x<306.) discard; if(w.x<300.){ vec2 o=w-vec2(0.,-180.); float R=length(o), an=atan(o.x,o.y), pr2=smoothstep(230.,40.,cd);
        float v1=abs(fract(an*9.54930+1.0*fb(w*.026))-.5)*2., v2=abs(fract(an*38.19719+2.4*fb(w*.045+3.))-.5)*2.; float ner=smoothstep(.90,.99,v1), fil=smoothstep(.72,.97,v2)*pr2;
        vec3 pet=mix(vec3(.50,.006,.105),vec3(1.,.17,.045),smoothstep(.30,.66,b+gr*.22)); pet=mix(pet,vec3(1.,.60,.10),smoothstep(.50,.70,fb(w*.019+7.)+gr*.14)*.9);
        float fe=abs(vn(w*.15+fb(w*.05)*2.)-.5), bra=smoothstep(.44,.60,fb(w*.034+2.)+gr*.1); vec3 bas=mix(vec3(.060,.008,.026),vec3(.20,.012,.040),gr+.5)+vec3(1.,.36,.03)*smoothstep(.055,.0,fe)*(.55+.45*sin(uT*1.9+R*.05));
        vec3 sp=mix(bas,pet,bra); sp=mix(sp,vec3(1.,.80,.28),smoothstep(.60,.74,fb(w*.11+31.)+gr*.1)*.75*bra); sp=mix(sp,sp*.42,ner*.8); sp*=1.-.22*fil;
        vec3 mu=mix(vec3(.36,.004,.085),vec3(1.,.20,.05),smoothstep(.25,.7,vn(vec2(an*24.,ht*.045))+gr*.15)); mu=mix(mu,vec3(1.,.66,.16),smoothstep(.62,.9,vn(vec2(an*62.,ht*.02+4.)))*.8); mu*=(1.-.45*fil)*(1.-.35*ner);
        c=mix(sp,mu,k); vec3 po=mix(vec3(.88,.80,.775),vec3(.44,.31,.44),clamp(smoothstep(.42,.72,b)*.55+ner*.55+fil*.16,0.,1.)); po=mix(po,vec3(.95,.80,.78),smoothstep(.58,.7,fb(w*.05+11.))*.35); float pb=fract(uT/3.4-R/560.), bt=exp(-pow((pb-.15)/.05,2.))+.6*exp(-pow((pb-.29)/.06,2.)); float vr=max(smoothstep(.935,.985,v1),smoothstep(.93,.985,v2)*.55*smoothstep(330.,60.,cd)); po=mix(po,mix(vec3(.93,.42,.42),vec3(1.,.06,.05),bt),vr*(.72+.28*bt)); po=mix(po,vec3(1.,.62,.55),smoothstep(.70,1.,v1)*bt*.45); float hh=smoothstep(6.,92.,ht), pl2=vn(vec2(an*24.,ht*.045)), cq=smoothstep(.045,.0,abs(vn(vec2(an*52.,ht*.10))-.5))*pr2; vec3 pm=mix(vec3(.24,.12,.23),vec3(.84,.73,.77),hh); pm=mix(pm,vec3(1.,.965,.93),smoothstep(.42,.80,pl2)*(.35+.4*hh)); pm*=mix(.70,1.06,smoothstep(.2,.8,vn(vec2(an*170.,ht*.018+2.)))); pm=mix(pm,pm*vec3(.66,.48,.56),cq*.7); pm=mix(pm,mix(vec3(.74,.30,.35),vec3(1.,.09,.05),bt),vr*(.5+.5*bt)*(1.-.45*hh)); po*=mix(vec3(.70,.58,.70),vec3(1.),smoothstep(5.,75.,cd)); pm*=mix(vec3(.58,.46,.62),vec3(1.),hh*.7); { float ha=smoothstep(22.,62.,uCam.y-ht)*smoothstep(24.,60.,cd); po=mix(po,dot(po,vec3(.3,.5,.2))*vec3(.66,.62,.86),ha*.80); pm=mix(pm,dot(pm,vec3(.3,.5,.2))*vec3(.60,.56,.80),ha*.70); c=mix(c,c*1.35+c*c*.5,ha); } pal=mix(po,pm,k); }`,
    herbe: 'if(p.x<300.){ a=mix(vec3(.62,.02,.05),vec3(1.,.50,.08),smoothstep(.30,.65,z)); a=mix(a,vec3(1.,.86,.40),step(.90,aI.w)); if(fb(p*.034+2.)<.50) s=0.; }',
    petales: ['vec3(1.,.36,.05)', 'vec3(.92,.03,.16)', 'vec3(1.,.74,.20)', 'vec3(1.,.95,.86)'], eclats: [0xffa62b, 0xff3a3a, 0xfff2d8, 0xff2f86], rebond: [1, .55, .32]
  },
  sources: [['s1', 'Pistil d’en bas', []], ['s2', 'Pistil de l’est', []], ['s3', 'Pistil du couchant', []]],
  VAGUES: [[['ecorce', 'masque', 'masque'], ['echoD']], [['battant', 'battant', 'goutte'], ['echoR']], [['nuee', 'masque', 'masque'], ['echoT']]],
  ALERTES: ['Ces trois-là te connaissent.', 'Écoute battre.', 'Prends une nuée avec toi.'],
  VOIX: [
    [['Elle dansait le soir. Il s’endormait avant la fin.', 4.5, 'Oriane'], ['Tu peux encore t’arrêter là.', 3.5]],
    [['J’ai perdu sa voix. Il me reste le rire de l’autre.', 4.5, 'Oriane'], ['Une porte bleue. Je ne l’ai pas ouverte.', 4]],
    [['Prends ce que tu veux. Pas ça.', 4, 'Oriane'], ['Le cœur s’ouvre. J’avais signé, moi aussi : plus d’Émile, et elle dormirait.', 5.5]]
  ],
  rayons: [112, 112, 112], alerte: ['', '', ''], voix: [[], [], []],
  entree: [['Le Noyau. C’est ici qu’elle l’a demandé.', 4], ['Tiens-toi sur la couleur. Ce blanc-là prend le souffle.', 4.5]],
  courants: [[[-130, 82, 132], [-80, 104, 96], [0, 112, 60], [88, 96, 38], [146, 74, 26]], [[160, 70, 0], [120, 104, -36], [40, 118, -70], [-70, 108, -92], [-152, 72, -92]], [[-160, 62, -108], [-118, 84, -138], [-70, 72, -156], [-26, 44, -168]]],
  vents: [[-34, 238, 112, 7], [96, 160, 104, 7], [-206, 30, 112, 7], [70, -62, 88, 7], [-70, -20, 88, 7], [96, -262, 82, 7]],
  camps: [[-38, 318, ['goutte', 'goutte', 'masque']], [70, 306, ['pantin', 'masque']], [-150, 232, ['nuee', 'goutte']], [40, 176, ['ecorce', 'masque', 'masque']], [180, 118, ['belier', 'goutte', 'goutte']], [-30, 66, ['battant', 'masque']], [-206, -20, ['pantin', 'pantin']], [112, -84, ['ecorce', 'nuee']], [-96, -128, ['battant', 'masque', 'masque']], [96, -214, ['belier', 'pantin']], [-150, -238, ['pantin', 'goutte', 'goutte']], [206, 14, ['battant', 'goutte']], [-22, -286, ['ecorce', 'masque']], [132, 262, ['pantin', 'goutte']]],
  lieux: [
    { id: 'n_stele1', type: 'stele', x: 24, z: 362, cap: 3.5, texte: 'Un renard de bois, au crayon. Une oreille recollée. En dessous : à Émile.' },
    { id: 'n_camp1', type: 'camp', x: -92, z: 296, cap: .8, nom: 'La Dernière Garde', garde: ['belier', 'ecorce', 'masque', 'masque'], relais: [['belier', 'battant', 'masque', 'veilleuse'], ['ecorce', 'ecorce', 'masque', 'battant']], butin: 2 },
    { id: 'n_grotte1', type: 'grotte', x: 118, z: 226, cap: 3.6, nom: 'L’Autre Mur', garde: ['ecorce', 'nuee'], butin: 3, texte: 'La toise continue, d’une autre main. 1 m 26. 1 m 33. 1 m 41. Aucune date.' },
    { id: 'n_tour1', type: 'tour', v: 0, x: -196, z: 84, nom: 'L’Étamine', vue: 420 },
    { id: 'n_ruine1', type: 'ruine', v: 1, x: 84, z: 92, cap: 3.9, nom: 'La Petite Chambre', garde: ['battant', 'masque', 'masque'], butin: 2, texte: 'Un lit d’enfant. Les draps ont été changés hier.' },
    { id: 'n_gardien1', type: 'gardien', x: -74, z: 30, cap: .4, qui: 'passeur', nom: 'Le Portier du Cœur', butin: 3 },
    { id: 'n_fresque1', type: 'fresque', x: 204, z: -78, cap: 4.4, nom: 'La File', texte: 'Une file, un guichet, un nom plié. La dernière de la file, c’est elle. La première aussi.', secret: 'blanc' },
    { id: 'n_autel1', type: 'autel', x: -190, z: -190, cap: 1.4, nom: 'Les Mains du soir', butin: 3 },
    { id: 'n_coffre1', type: 'coffre', x: 150, z: -262, cap: 5.6, nom: 'Sous la paupière', butin: 3 },
    { id: 'n_stele2', type: 'stele', x: -104, z: -286, cap: .4, texte: 'Le registre. Motif : un enfant. Durée souhaitée : toujours. Signé Oriane. Contresigné d’une patte de renard.' }
  ]
};
