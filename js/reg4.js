export default {
  id: 4, nom: 'La Ville d’Esprit', ordre: 'Quatrième contrée', max: 'Une contrée du Blanc',
  LIEUX: { depart: [0, 398], s1: [-74, 226], s2: [142, 40], s3: [-142, -104], faux: [-134, 50], arene: [0, -262], neko: [-142, -104] },
  plan: {
    bords: [[366, 24], [146, 8], [112, 34], [-28, 48], [-168, 62]], haut: 66, large: 196,
    rampes: [[0, 9, 366, 66, 292, 24], [-118, 6, 147, 24, 119, 8], [-60, 6, 62, 34, 111, 8], [0, 9, -28, 48, 4, 34], [-174, 5, -28, 48, 2, 34], [174, 5, -28, 48, 2, 34], [0, 11, -168, 62, -136, 48], [112, 6, -168, 62, -138, 48]],
    estrades: [[142, 40, 21, 6], [-142, -104, 21, 6]]
  },
  relief(x, z, T) {
    const P = this.plan, ax = Math.abs(x), S = T.sst, L = T.lerp; let y = P.haut; for (const [b, h] of P.bords) y = L(y, h, S(b + 1.2, b - 1.2, z));
    for (const [a, b, r, h] of P.estrades) { const d = Math.hypot(x - a, z - b); if (d < r + 11) y += h * (1 - S(r, r + 11, d)); }
    for (const [a, l, z1, y1, z0, y0] of P.rampes) { const d = Math.abs(x - a); if (d < l + 1.6 && z <= Math.max(z0, z1) && z >= Math.min(z0, z1)) y = L(y, L(y1, y0, (z - z1) / (z0 - z1)), 1 - S(l, l + 1.6, d)); }
    y += (T.fbm(x / 9, z / 9, 2) - .37) * .45;
    const haut = z > 364, n = (T.noise(x / 22, z / 22) - .5) * 16, bord = haut ? 44 : z < -166 ? 118 : P.large; // le tour de la ville tombe dans la brume
    const k = Math.max(S(bord, bord + (haut ? 10 : 26), ax + n * (haut ? .3 : 1)), S(428, 440, z + n * .4), S(338, 366, -z + n)); return L(y, -22, k);
  },
  soleil: [-.60, .40, -.62], lumiere: [0xffc4a4, 3.0], ambiance: [0xb8a6cc, 0x6a1424, 1.75],
  mer: true, arbres: false, rivieres: 0, brume: .92,
  nuitC: { hz: 'vec3(.030,.012,.034)+vec3(.62,.085,.075)*.42*exp(-abs(d.y+.03)*8.)+vec3(.22,.06,.06)*pow(s,5.)', gris: 'vec3(.62,.44,.62)', fort: '.80', peint: 'c*vec3(1.5,1.22,1.22)+c*c*1.2', brume: 'vec3(.38,.065,.10)', dose: '.95*smoothstep(15.,40.,d)' },
  teinte: {
    horizon: ['vec3(.50,.45,.50)', 'vec3(.46,.07,.12)', 'vec3(1.,.42,.28)'],
    haut: 'mix(vec3(.10,.08,.13),vec3(.045,.006,.030),uVie*.8+.1)', nuage: 'vec3(.62,.16,.18)',
    sol: `float fd=smoothstep(95.,18.,cd); vec2 g=w*vec2(.40,.62); g.x+=.5*mod(floor(g.y),2.); vec2 f=abs(fract(g)-.5); float jo=smoothstep(.43,.49,max(f.x,f.y))*fd, pi=h21(floor(g));
      vec3 dal=mix(vec3(.030,.020,.030),vec3(.095,.055,.066),pi*.55*fd+b*.5); dal=mix(dal,vec3(.26,.010,.026),jo*.75); float fe=smoothstep(.50,.66,fb(w*.075+3.)+gr*.4); dal=mix(dal,mix(vec3(.42,.012,.030),vec3(.86,.06,.05),h21(floor(w*3.))),fe*.85);
      vec2 m=vec2((w.x+w.y)*.36,ht*.62); m.x+=.5*mod(floor(m.y),2.); vec2 f2=abs(fract(m)-.5); float jm=smoothstep(.41,.49,max(f2.x,f2.y))*fd, pm=h21(floor(m)); vec3 mur=mix(vec3(.040,.022,.034),vec3(.14,.050,.060),pm*.7+.15); mur=mix(mur,vec3(.012,.006,.012),jm);
      c=mix(dal,mur,k); vec3 cen=mix(vec3(.70,.67,.68),vec3(.93,.90,.87),smoothstep(.30,.66,fb(w*.05+9.)+gr*.3)); cen=mix(cen,vec3(.36,.33,.38),jo*.75*smoothstep(.72,.45,b)+pi*.14*fd); pal=mix(cen,mix(vec3(.105,.090,.115),vec3(.23,.20,.235),pm)*(1.-jm*.55),k);`,
    herbe: 'a=mix(vec3(.30,.010,.028),vec3(.80,.045,.05),smoothstep(.35,.65,z)); a=mix(a,vec3(1.,.42,.18),step(.93,aI.w)); if(fb(p*.075+3.)<.55) s=0.;',
    fleurs: 'a=r<.62?vec3(.95,.05,.08):r<.85?vec3(1.,.90,.80):vec3(1.,.45,.12); vC=a*(color.r>.5?1.35:.3); if(fb(p*.075+3.)<.52) s=0.;'
  },
  sources: [['s1', 'Source des Lanternes', []], ['s2', 'Source du Théâtre', []], ['s3', 'Source des Masques', []], ['faux', 'Source des Guichets', []]],
  EPREUVES: [
    [['maitre'], ['duelliste', 'duelliste'], ['maitre', 'duelliste', 'archer']], // montrer
    [['moine', 'duelliste'], ['moine', 'archer', 'archer'], ['duelliste', 'duelliste', 'moine']], // compliquer : deux rythmes, puis des tirs à renvoyer
    [['juge', 'copie'], ['moine', 'archer', 'copie', 'copie'], ['juge', 'juge', 'archer']], // exiger
    [['copie', 'copie', 'duelliste'], ['juge', 'juge', 'moine']]
  ],
  rayons: [118, 118, 118, 84], alerte: ['', '', '', ''], voix: [[], [], [], []],
  ALERTES: ['Attends son coup. Esquive sans bouger, juste avant qu’il te touche.', 'Celui-là a deux rythmes. Regarde le bâton, pas lui.', 'Leur garde ne cède qu’à une parade.', 'Encore eux.'],
  VOIX: [
    [['Des guichets, à perte de vue. On faisait la queue pour quoi ?', 4], ['Pour être servi.', 3.5, 'Une voix']],
    [['J’ai fait cette queue. Trois jours, avec un nom plié dans la main.', 5, 'Oriane'], ['Ne lis pas les registres. Pour oublier un fils, il faut un témoin. Une patte suffit.', 5.5]],
    [['Personne ne les a forcés. C’est affiché partout.', 4.5, 'Oriane'], ['Le palais a ouvert sa bouche.', 3.5]]
  ],
  MENTI: [['Trop facile.', 2.2, 'Oriane'], ['Ah. Je croyais que tu savais, pour celle-là.', 4]],
  entree: [['Une ville. Personne aux fenêtres.', 4]],
  courants: [[[-74, 34, 212], [-40, 54, 180], [20, 66, 130], [84, 66, 90], [128, 54, 58]], [[134, 52, 26], [70, 76, 0], [-10, 86, -40], [-90, 80, -78], [-132, 66, -98]], [[-134, 68, -118], [-90, 90, -140], [-40, 96, -160], [0, 84, -176]], null],
  vents: [[30, 128, 48, 6], [-150, 128, 46, 6], [92, 214, 50, 5], [-30, 60, 60, 5], [60, -92, 74, 5]],
  camps: [[24, 262, ['duelliste']], [-24, 176, ['duelliste', 'archer']], [96, 292, ['lanterne', 'dormeur', 'dormeur']], [-150, 180, ['moine']], [126, 178, ['archer', 'archer', 'duelliste']], [20, 129, ['copie']], [30, 72, ['lanterne', 'dormeur', 'dormeur', 'dormeur']], [-94, 14, ['moine', 'archer']], [70, -8, ['duelliste', 'duelliste']], [-26, -72, ['copie', 'archer']], [112, -88, ['moine', 'duelliste']], [-70, -146, ['lanterne', 'dormeur', 'dormeur', 'archer']], [54, -186, ['duelliste', 'moine']]],
  LANTERNES: [[14, 286], [-14, 256], [14, 220], [-14, 160], [-48, 296], [54, 244], [96, 276], [-120, 270], [-150, 196], [140, 206], [100, 160], [-50, 128], [70, 128], [14, 98], [-14, 60], [52, 52], [100, 84], [-60, 40], [-96, 88], [170, -4], [14, -14], [-52, -8], [-14, -58], [48, -52], [14, -106], [-92, -56], [100, -120], [-60, -120], [150, -72], [-24, -180], [24, -180]]
};
