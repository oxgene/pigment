const ILES = [
  { id: 'depart', x: 0, z: 404, cut: 46, d: [[0, 0, 25, 96], [-3, -27, 11, 91]] },
  { id: 's1', x: -95, z: 262, cut: 22, d: [[0, 0, 36, 62], [36, -12, 17, 50], [-26, 24, 14, 74]] },
  { id: 's2', x: 238, z: 20, cut: 40, d: [[0, 0, 34, 98], [-36, 16, 17, 82], [20, -34, 14, 112]] },
  { id: 's3', x: -232, z: -150, cut: 44, d: [[0, 0, 25, 134], [28, 20, 14, 116], [-26, -14, 12, 121]] },
  { id: 'arene', x: 0, z: 0, cut: 13, d: [[0, 0, 28, 34]] },
  { id: 'reine', x: 128, z: -300, cut: 40, d: [[0, 0, 35, 104], [-34, 18, 14, 92]] },
  { id: 'aiguille', x: -330, z: 95, cut: 46, d: [[0, 0, 14, 152], [15, -8, 9, 128]] },
  { id: 'verger', x: 108, z: 262, cut: 30, d: [[0, 0, 23, 70], [20, 14, 12, 80]] },
  { id: 'terrasses', x: -238, z: 222, cut: 34, d: [[0, 0, 21, 84], [-17, 10, 12, 96], [18, -12, 11, 72]] },
  { id: 'gue', x: 22, z: 198, cut: 20, d: [[0, 0, 15, 54]] },
  { id: 'phare', x: 338, z: 182, cut: 36, d: [[0, 0, 18, 78], [-8, -8, 9, 92]] },
  { id: 'peigne', x: 330, z: -138, cut: 38, d: [[0, 0, 21, 88], [18, 12, 10, 100]] },
  { id: 'nord', x: -96, z: -332, cut: 38, d: [[0, 0, 25, 96], [24, 8, 12, 84]] },
  { id: 'ouest', x: -378, z: -62, cut: 42, d: [[0, 0, 17, 106]] },
  { id: 'haute', x: 236, z: -262, cut: 46, d: [[0, 0, 15, 122]] },
  { id: 'relais', x: -206, z: 42, cut: 34, d: [[0, 0, 18, 88], [14, 12, 9, 78]] },
  { id: 'eclat', x: 168, z: -138, cut: 28, d: [[0, 0, 15, 74]] }
];
export default {
  id: 3, nom: 'L’Essaim', ordre: 'Troisième contrée', max: 'Une contrée du Blanc', ILES,
  LIEUX: { depart: [0, 398], s1: [-95, 262], s2: [238, 20], s3: [-232, -150], arene: [0, 0], neko: [128, -300] },
  relief(x, z, T) {
    let h = -22; for (const I of ILES) { const ex = x - I.x, ez = z - I.z; if (ex * ex + ez * ez > 5600) continue; const br = (T.noise(x / 12 + 3, z / 12) - .5) * 9 + (T.noise(x / 4.5, z / 4.5 + 7) - .5) * 3;
      for (const [dx, dz, r, y] of I.d) { const d = Math.hypot(ex - dx, ez - dz) + br * Math.min(1, r / 22); if (d > r + 9) continue; const k = 1 - T.sst(r - 1, r + 8, d), dos = r > 13 ? (T.fbm(x / 26 + 9, z / 26, 3) - .45) * 5 * T.sst(9, 17, d) - 1.6 * T.sst(r * .6, r, d) : 0, q = -22 + (y + dos + 22) * k; if (q > h) h = q; } }
    return h;
  },
  soleil: [-.42, .46, -.78], lumiere: [0xffe2b4, 3.1], ambiance: [0xffeccb, 0x14504e, 1.5],
  mer: false, arbres: false, rivieres: 0, brume: .8, nuit: true, nuitTypes: ['mite', 'mite', 'frelon', 'masque'],
  lieux: [
    { id: 'e_stele1', type: 'stele', x: 18, z: 402, cap: 3.4, texte: 'Une page de cahier, sous verre. Seize bâtons, rangés par quatre.' },
    { id: 'e_stele2', type: 'stele', x: -236, z: 214, cap: 1, texte: 'Trois tours. Pas deux. Souligné deux fois, d’une main d’enfant.' },
    { id: 'e_coffre1', type: 'coffre', x: -330, z: 97, cap: 2, nom: 'Le Haut de l’aiguille', butin: 2 },
    { id: 'e_coffre2', type: 'coffre', x: 348, z: -128, cap: 4, nom: 'Derrière le peigne', butin: 1 },
    { id: 'e_coffre3', type: 'coffre', x: -100, z: -322, cap: .6, nom: 'Sous les ruches', butin: 2 }
  ],
  nuitC: { hz: 'vec3(.012,.070,.118)+vec3(.70,.36,.10)*.34*exp(-abs(d.y+.02)*15.)+vec3(.30,.20,.10)*pow(s,5.)', gris: 'vec3(.46,.62,.74)', fort: '.80', peint: 'c*vec3(1.42,1.36,1.20)+c*c*1.1', brume: 'vec3(.46,.62,.66)', dose: '.45' },
  teinte: {
    horizon: ['vec3(.62,.71,.68)', 'vec3(.98,.72,.32)', 'vec3(1.,.84,.50)'], // Blanc (nacre froide), vivant, côté soleil : l'or vient de la lumière
    haut: 'mix(vec3(.10,.30,.36),vec3(.010,.13,.17),uVie*.7+.25)', nuage: 'mix(vec3(.94,.92,.84),vec3(1.,.90,.66),uVie)',
    sol: `{ float cu=texture2D(uHgt,wuv(w)*(512./513.)+.5/513.).g; if(ht<cu-3.+6.*vn(w*.21)) discard; }
      float st=vn(vec2((w.x-w.y)*.10,ht*.42)), fi=smoothstep(.80,.88,vn(vec2((w.x+w.y)*.035,ht*.9+vn(w*.09)*3.)));
      vec3 laque=mix(vec3(.010,.014,.020),vec3(.035,.085,.092),st); laque=mix(laque,vec3(1.,.62,.10),fi*.85);
      vec3 pre=mix(vec3(.015,.26,.27),vec3(.05,.62,.55),smoothstep(.28,.7,b+gr*.12)); pre=mix(pre,vec3(1.,.66,.13),smoothstep(.55,.70,fb(w*.045+13.)+gr*.1)*.9);
      c=mix(pre,laque,k); pal=mix(mix(vec3(.50,.58,.57),vec3(.95,.89,.76),smoothstep(.30,.62,fb(w*.028+4.)+gr*.16)),mix(vec3(.07,.10,.12),vec3(.44,.47,.45),st),k*.92); pal=mix(pal,vec3(.80,.66,.40),fi*k*.5+(1.-k)*.35*smoothstep(.55,.75,fb(w*.045+13.)));`,
    herbe: 'a=mix(vec3(.01,.34,.34),vec3(1.,.60,.10),smoothstep(.40,.62,z)); a=mix(a,vec3(1.,.90,.55),step(.86,aI.w));'
  },
  sources: [['s1', 'Source des bancs', [['cloche']]], ['s2', 'Source du peigne', [['cloche']]], ['s3', 'Source haute', [['cloche']]]],
  MELANGE: { vague: 0, rafale: 0, ecart: 0, boire: 0, cadence: 0, enchaine: 0 },
  ENVIES: ['e-poids1', 'e-volant'],
  large: 100, // on se bat en volant : la source tient plus loin qu'ailleurs
  VAGUES: [
    [['cloche'], ['cloche', 'cloche', 'mite', 'mite']], // montrer, sans risque, puis avec deux gêneuses
    [['voilier', 'frelon', 'mite', 'mite'], ['jumelle', 'frelon', 'mite', 'mite'], ['voilier', 'souffleuse', 'frelon', 'mite']], // compliquer : deux paquets, un gardien
    [['souffleuse', 'frelon', 'frelon'], ['jumelle', 'souffleuse', 'voilier', 'frelon'], ['voilier', 'voilier', 'souffleuse', 'frelon', 'frelon']] // exiger, sous pression et en l'air
  ],
  rayons: [96, 96, 96], alerte: ['', '', ''],
  entree: [['Ne te penche pas. Il n’y a rien en bas.', 3.6, 'Dogu'], ['Il y avait seize marches. Il les comptait à voix haute.', 4.6, 'Oriane']],
  VOIX: [
    [['Trois tours, et elles suivent. C’est Émile qui avait trouvé.', 4.6, 'Oriane'], ['Ces bancs ? Des pêcheurs. Sûrement des pêcheurs.', 4, 'Dogu']],
    [['Il en ramenait une dans un bocal. Je l’ouvrais quand il dormait.', 5, 'Oriane'], ['Je n’ai jamais vu de bocal, ici.', 3.4, 'Dogu']],
    [['Je ne suis jamais monté si haut. Émile me gardait dans sa poche.', 4.4, 'Dogu'], ['Attention à la marche, à gauche.', 3, 'Dogu']]
  ],
  voix: [[], [], []],
  courants: [[[-88, 76, 236], [-40, 92, 196], [50, 108, 158], [130, 118, 112], [190, 124, 66], [228, 114, 36]], [[232, 116, -6], [196, 138, -70], [110, 152, -140], [0, 160, -190], [-110, 158, -190], [-190, 152, -168], [-224, 146, -156]], [[-222, 146, -132], [-190, 140, -70], [-150, 112, -20], [-96, 78, 10], [-40, 50, 8]]],
  vents: [[-52, 330, 92, 6], [62, 306, 90, 6], [-160, 200, 98, 6], [172, 130, 118, 7], [286, -70, 122, 7], [-262, 20, 150, 7], [40, -250, 126, 7], [-160, -262, 128, 7]],
  camps: [[108, 262, ['mite', 'mite', 'mite', 'mite']], [-238, 222, ['frelon', 'mite', 'mite']], [22, 198, ['fileuse', 'mite', 'mite']], [338, 182, ['fileuse', 'frelon']], [330, -138, ['voilier', 'frelon']], [-96, -332, ['souffleuse', 'voilier']], [-378, -62, ['fileuse', 'fileuse', 'mite', 'mite']], [236, -262, ['frelon', 'frelon', 'souffleuse']], [-206, 42, ['voilier', 'mite', 'mite', 'mite']], [168, -138, ['souffleuse', 'frelon']]],
  NIDS: [[-20, 352, 104, 0], [-68, 288, 11, 0], [-122, 238, 12, 1], [-66, 236, 13, 2], [206, 44, 12, 0], [268, 4, 13, 1], [238, 52, 13, 2], [-206, -128, 12, 0], [-256, -176, 12, 1], [-232, -118, 14, 2], [108, 240, 11, 1], [-216, 240, 11, 2], [40, 206, 12, 0], [316, 166, 12, 1], [312, -120, 12, 2], [-80, -312, 12, 0], [-190, 58, 12, 1], [104, -284, 13, 2], [152, -318, 13, 0], [128, -268, 14, 1], [-308, 78, 14, 2]],
  ILOTS: [[-42, 90, 342, 7, 6], [48, 86, 326, 7, 7], [72, 76, 288, 6, 6], [-158, 78, 252, 6, 6], [-176, 88, 184, 7, 6], [14, 72, 166, 7, 7], [168, 86, 206, 7, 6], [186, 98, 112, 8, 7], [286, 116, -62, 7, 7], [206, 114, -92, 6, 6], [184, 110, -224, 7, 6], [58, 108, -256, 7, 7], [-24, 104, -292, 7, 7], [-152, 120, -246, 7, 6], [-168, 132, -116, 6, 6], [-292, 128, -110, 7, 6], [-306, 116, 8, 7, 6], [-272, 104, 136, 6, 7], [-150, 98, 98, 7, 6], [286, 92, 118, 7, 6]],
  PONTS: [['s1', 'terrasses'], ['verger', 'gue'], ['s2', 'peigne'], ['reine', 'haute'], ['s3', 'ouest'], ['aiguille', 'relais']],
  SECRETS: [
    { id: 'e-bancs', genre: 'souvenir', x: -70, z: 252, titre: 'Deux bancs', texte: 'Un grand, un petit. Tournés vers le tourbillon.', gain: 0 },
    { id: 'e-bocal', genre: 'souvenir', x: 226, z: 38, titre: 'Bocal ouvert', texte: 'Le couvercle est percé de sept trous.', gain: 1 },
    { id: 'e-toise', genre: 'souvenir', x: 14, z: 412, titre: 'Entailles', texte: 'Cinq traits sur le montant. Le dernier est à hauteur de hanche.', gain: 0 },
    { id: 'e-cerf', genre: 'souvenir', x: -96, z: -340, titre: 'Cerf-volant', texte: 'La ficelle est coupée net.', gain: 1 },
    { id: 'e-lunette', genre: 'vue', x: 338, z: 186, titre: 'Lunette', texte: 'Elle montre où la Traîne garde son cœur.', gain: 1 },
    { id: 'e-poids1', genre: 'poids', x: 108, z: 268, titre: 'Contrepoids', texte: '', gain: 2 },
    { id: 'e-poids2', genre: 'poids', x: -238, z: 226, titre: 'Contrepoids', texte: '', gain: 2 },
    { id: 'e-lampe1', genre: 'lampes', x: -206, z: 42, titre: 'Trois lampes', texte: '', gain: 2 },
    { id: 'e-lampe2', genre: 'lampes', x: 330, z: -138, titre: 'Trois lampes', texte: '', gain: 2 },
    { id: 'e-reine', genre: 'gardien', x: 128, z: -300, titre: 'La Reine sèche', texte: '', gain: 3 },
    { id: 'e-volant', genre: 'duel', x: -330, z: 95, titre: 'Le Volant pâle', texte: '', gain: 3 },
    { id: 'e-ruche', genre: 'coffre', x: 236, z: -258, titre: 'Ruche close', texte: '', gain: 2 },
    { id: 'e-racine', genre: 'coffre', x: -378, z: -60, titre: 'Ruche close', texte: '', gain: 2 },
    { id: 'e-trou', genre: 'passage', x: 168, z: -138, titre: 'Puits d’air', texte: '', gain: 1 },
    { id: 'e-emile', genre: 'verite', x: 0, z: 0, titre: 'La petite île', texte: 'On n’y vient que sur le dos de l’île qui dort.', gain: 3 }
  ]
};
