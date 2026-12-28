
export const VIE = [1, 1, 1.45, 2.1, 3.05, 4.4];      // vie des ennemis
export const DEG = [1, 1, 2.5, 3.2, 3.9, 3.5];       // dégâts reçus, en pétales
export const PIG = [1, 1, 2.5, 5, 8.5, 13];           // pigment gagné
export const ATT = [1, 1, 8, 15, 22, 30, 36];         // niveau attendu à l'entrée de la contrée ; ATT[r + 1] à la sortie
export const cout = l => Math.round((90 + 55 * l + 4 * l * l) / 5) * 5; // pour passer du niveau l à l + 1
export const forge = n => [3, 5, 8, 12, 16][n];        // éclats pour passer de +n à +n+1
export const haut = r => Math.min(5, Math.max(1, r));  // renfort le plus haut quand on a ouvert la contrée r : un de plus par contrée, jusqu'à la cinquième. Rien n'est repris à qui a déjà plus
export const DANGER = {
  tout: [1, 1, 1, 1, 1, 1], // pour adoucir ou durcir une contrée d'un seul chiffre : multiplie tous les dégâts reçus
  duo: { degats: [1, 1.25, 1.25, 1.25, 1, 1], presse: [1.12, 1.2, 1.2, 1.2, 1.12, 1.12] }, // à deux, en plus de tout le reste : la relève pardonne, alors les coups pèsent plus et les ennemis soufflent moins
  presse: [1, 1.4, 1.5, 1.5, 1.5, 1.6], inv: [1.1, 1.1, .95, .85, .8, .75], abri: [.7, .75, .8, .8, .8, .8], vague: [0, 1, 1, 1, 1, 1], tenu: [2, 2, 2, 2, 1, 1], houle: [1, 1.7, 2.4, 2.5], porteur: [1, 1, 1.5, 1.8, .85, .75], chef: [1.4, 1.4, 1.4, 1.15, 1.3, 1.3], tir: [1, 1, 1, .62, .9, .9], delai: [.38, .38, .38, .6, .38, .42], gorgee: [.42, .42, .38, .34, .32, .3],
  renfort: [null, [['masque', 'goutte'], ['ecorce', 'guetteur'], ['pantin', 'goutte']], [['dent', 'sangsue'], ['battant', 'sangsue'], ['guetteur', 'dent']], [['frelon', 'mite', 'mite'], ['mite', 'mite', 'mite'], ['frelon', 'mite']], [['archer', 'duelliste'], ['moine', 'archer'], ['copie', 'duelliste']], [['battant', 'masque'], ['nuee', 'masque'], ['ecorce', 'masque', 'goutte']]]
};
export const RARE = ['commun', 'rare', 'ancien'], RC = [0x12c4b4, 0xff2f86, 0xffa416], RH = ['#0fae9f', '#ff2f86', '#ffa416'];

const pc = x => Math.round(x * 100) + ' %', v1 = x => String(Math.round(x * 10) / 10).replace('.', ',');
export const QUAL = [
  { id: 'seve', nom: 'Sève', quoi: 'pétales de vie', val: n => 6 + Math.min(n, 10) + Math.max(0, n - 10) * .5, dit: v => v1(v) },
  { id: 'tranchant', nom: 'Tranchant', quoi: 'force de la lame', val: n => Math.pow(1.07, Math.min(n, 10)) * Math.pow(1.035, Math.max(0, n - 10)), dit: v => pc(v) },
  { id: 'souffle', nom: 'Souffle', quoi: 'vol et piqué', val: n => 1 + Math.min(n, 12) * .06 + Math.max(0, n - 12) * .03, dit: v => pc(v) },
  { id: 'eclat', nom: 'Éclat', quoi: 'la Corolle', val: n => 1 + Math.min(n, 12) * .08 + Math.max(0, n - 12) * .04, dit: v => pc(v) }
];
export const BATT = [3, 7, 12]; // niveaux de Souffle qui donnent un battement d'ailes de plus

const cp = (d, D, H, R, c, p, a, col, k = {}) => ({ d, D, H, R, c, p, a, col, f: 0, app: 1.5, av: 8, ...k });
export const LAMES = {
  petale: { nom: 'La Pétale', l: 'Trois coups francs. Le dernier balaie tout autour.', pour: 'les groupes au corps à corps', romp: 1, poids: 1, suite: .42, coups: [cp(10, .32, .1, 3.3, .1, 0, [3, -1.9, 1.7, .35], 0xff2f86), cp(10, .32, .1, 3.3, .1, 1, [3, 1.9, -1.7, -.3], 0x19dcc9), cp(18, .46, .17, 3.9, -2, 2, [3.6, -2.9, 2.9, .12], 0xffa416, { f: 1 })] },
  marteau: { nom: 'Le Marteau de sève', l: 'Deux coups lents. Chacun fait plier la garde et l’équilibre.', pour: 'briser les gardes et renverser les gardiens', romp: 2.3, poids: 1.6, suite: .55, son: .7, coups: [cp(27, .7, .34, 3.9, -.2, 1, [4, 2.2, -1.9, -.25], 0xffa416, { f: 1, av: 6 }), cp(42, .92, .44, 4.6, -2, 2, [4.6, -2.9, 2.9, .1], 0xff2f86, { f: 1, av: 9, choc: 1 })] },
  ciseaux: { nom: 'Les Ciseaux', l: 'Cinq coups très courts. Le sixième contact fait jaillir le pigment.', pour: 'saigner les gros corps', romp: .6, poids: .45, suite: .34, saigne: 6, deux: 1, son: 1.5, coups: [cp(5, .2, .06, 2.9, .1, 0, [2.5, -1.5, 1.3, .5], 0xff2f86), cp(5, .2, .06, 2.9, .1, 1, [2.5, 1.5, -1.3, -.5], 0x19dcc9), cp(5, .2, .06, 2.9, .1, 0, [2.5, -1.3, 1.5, -.2], 0xff2f86), cp(5, .2, .06, 2.9, .1, 1, [2.5, 1.3, -1.5, .2], 0x19dcc9), cp(11, .34, .11, 3.2, -2, 2, [3, -2.9, 2.9, 0], 0xffffff, { f: 1 })] },
  epine: { nom: 'L’Épine', l: 'Estocs longs et droits. Le piqué porte moitié plus loin et plus fort.', pour: 'garder tes distances et plonger', romp: 1.1, poids: 1.1, suite: .42, pique: 1.5, coups: [cp(13, .38, .14, 5.4, .86, 0, [5, -.35, .35, .05], 0x19dcc9, { app: 3.4, av: 5, est: 1 }), cp(13, .38, .14, 5.4, .86, 1, [5, .35, -.35, -.05], 0xff2f86, { app: 3.4, av: 5, est: 1 }), cp(22, .52, .22, 6.4, .8, 0, [6, -.4, .4, .02], 0xffa416, { f: 1, app: 3.8, av: 13, est: 1 })] },
  miroir: { nom: 'Le Miroir', l: 'La parade dure plus longtemps, renvoie les tirs et appelle une riposte.', pour: 'renvoyer les tirs', romp: 1, poids: 1, suite: .42, pare: 1, coups: [cp(11, .35, .12, 3.3, .1, 0, [3.1, -1.8, 1.6, .2], 0x9fdcff), cp(17, .46, .18, 3.7, -2, 2, [3.4, -2.9, 2.9, 0], 0xffffff, { f: 1 })] },
  eventail: { nom: 'L’Éventail', l: 'Chaque coup projette de la couleur devant toi.', pour: 'toucher plusieurs ennemis à distance', romp: .8, poids: .8, suite: .45, coups: [cp(7, .36, .12, 3, .1, 0, [3.2, -1.2, 1.2, .1], 0x19dcc9, { jet: 1 }), cp(7, .36, .12, 3, .1, 1, [3.2, 1.2, -1.2, -.1], 0xff2f86, { jet: 1 }), cp(11, .54, .2, 3.4, -.2, 2, [3.6, -2, 2, 0], 0xffa416, { f: 1, jet: 3 })] },
  pouls: { nom: 'Le Pouls', l: 'Laisse passer le coup, frappe quand elle luit : double force.', pour: 'les duels patients', romp: 1, poids: 1, suite: .6, juste: 2.2, reg: 2, coups: [cp(9, .34, .11, 3.4, .1, 0, [3.1, -1.9, 1.7, .3], 0xff2f86), cp(9, .34, .11, 3.4, .1, 1, [3.1, 1.9, -1.7, -.3], 0xff2f86), cp(16, .46, .17, 3.9, -2, 2, [3.6, -2.9, 2.9, .1], 0xffa416, { f: 1 })] },
  moitie: { nom: 'La Moitié', l: 'Légendaire. Elle renvoie les tirs. Son dernier coup lance trois couleurs.', pour: 'tout ce qui tire', romp: 1.3, poids: .9, suite: .45, pare: 1, reg: 5, coups: [cp(11, .32, .1, 3.7, .1, 0, [3.4, -1.9, 1.7, .35], 0xf0305a), cp(11, .32, .1, 3.7, .1, 1, [3.4, 1.9, -1.7, -.3], 0x3f63ff), cp(12, .34, .11, 3.7, .1, 0, [3.4, -1.7, 1.9, -.1], 0xf0305a), cp(22, .5, .18, 4.3, -2, 2, [4, -2.9, 2.9, .1], 0xffffff, { f: 1, jet: 3 })] }
};
export const fLame = r => [1, 1.1, 1.22][r];

export const MASQUES = {
  veilleur: { nom: 'Le Veilleur', v: [.35, .55, .8], l: v => `Parade et esquive restent ouvertes ${pc(v)} plus longtemps.`, yeux: 0x9fdcff },
  affame: { nom: 'L’Affamé', v: [.35, .5, .7], l: v => `Chaque mort te rend ${v1(v)} pétale.`, prix: 'Fioles −50 %', yeux: 0xff5a4a },
  furieux: { nom: 'Le Furieux', v: [.35, .5, .7], l: v => `Sous un tiers de vie, tu frappes ${pc(v)} plus fort.`, yeux: 0xff2f2f },
  prudent: { nom: 'Le Prudent', v: [24, 19, 14], l: v => `Un coup reçu sur ta route est effacé, toutes les ${v} s.`, yeux: 0xe8f6ff },
  moqueur: { nom: 'Le Moqueur', v: [.6, .9, 1.3], l: v => `Tes ripostes gagnent ${pc(v)}.`, prix: 'Autres coups −10 %', yeux: 0xff7fd0 },
  avare: { nom: 'L’Avare', v: [.3, .45, .6], l: v => `${pc(v)} de pigment en plus.`, prix: '−2 pétales de vie', yeux: 0xffb52e },
  fievreux: { nom: 'Le Fiévreux', v: [18, 26, 36], l: v => `Chaque blessure charge la Corolle de ${v} %.`, yeux: 0xffa416 },
  nocturne: { nom: 'Le Nocturne', v: [.25, .35, .5], l: v => `La nuit, tu frappes ${pc(v)} plus fort et tu cours plus vite.`, yeux: 0x8d6bff },
  vide: { nom: 'Le Sans-visage', v: [1, 1, 1], l: () => 'Légendaire. Parade et esquive restent ouvertes plus longtemps, chaque blessure charge la Corolle.', yeux: 0xffffff, reg: 5, et: { veilleur: .6, fievreux: 24 } }
};
export const AILES = {
  duvet: { nom: 'Ailes de duvet', v: [0, 0, 0], l: () => 'Légères et franches. Celles du réveil.', col: 0xffffff },
  martinet: { nom: 'Ailes de martinet', v: [.12, .16, .22], l: v => `Tu voles et cours ${pc(v)} plus vite.`, prix: 'Piqué −20 %', col: 0x3f63ff },
  faucon: { nom: 'Ailes de faucon', v: [.35, .5, .7], l: v => `Le piqué frappe ${pc(v)} plus fort et ouvre un cratère plus large.`, col: 0xffa416 },
  libellule: { nom: 'Ailes de libellule', v: [.35, .45, .55], l: v => `Un battement de plus. L’esquive revient ${pc(v)} plus vite.`, col: 0x19dcc9 },
  phalene: { nom: 'Ailes de phalène', v: [14, 20, 28], l: v => `L’esquive laisse un nuage de couleur qui blesse (${v}).`, col: 0x9a5bff },
  braise: { nom: 'Ailes de braise', v: [30, 42, 58], l: v => `Lâcher au ras du sol embrase tout alentour (${v}).`, col: 0xff3a3a },
  grandduc: { nom: 'Ailes de grand-duc', v: [.3, .45, .6], l: v => `La fauche frappe ${pc(v)} plus fort et soigne à chaque mort.`, col: 0xd8a06a },
  cerf: { nom: 'Ailes du cerf-volant', v: [1, 1, 1], l: () => 'Légendaire. Un battement de plus, un vol plus vif, une fauche qui soigne.', col: 0xf0305a, reg: 5, et: { libellule: .4, martinet: .14, grandduc: .35 } }
};

export const RELIQUES = {
  encre: { nom: 'Goutte d’encre', r: 0, max: 10, l: n => `Tes coups gagnent ${8 * n} %.` },
  plume: { nom: 'Plume grise', r: 0, max: 8, l: n => `Course et vol, ${4 * n} % plus vite.` },
  noyau: { nom: 'Noyau de pêche', r: 0, max: 6, l: n => `${n} pétale${n > 1 ? 's' : ''} de vie en plus.` },
  ecaille: { nom: 'Écaille', r: 0, max: 8, l: n => `Les blessures perdent ${Math.round((1 - Math.pow(.94, n)) * 100)} %.` },
  ronce: { nom: 'Ronce', r: 0, max: 8, l: n => `Qui te touche perd ${14 * n} de vie.` },
  aiguille: { nom: 'Aiguille', r: 0, max: 7, l: n => `${6 * n} % de chances de frapper double.` },
  sifflet: { nom: 'Os siffleur', r: 0, max: 6, l: n => `Une esquive parfaite souffle ${20 * n} autour de toi.` },
  cendre: { nom: 'Cendre tiède', r: 0, max: 8, l: n => `Un coup sur six brûle, ${10 * n} en trois secondes.` },
  coquille: { nom: 'Coquille', r: 0, max: 4, l: n => `Tes fioles soignent ${15 * n} % de plus.` },
  lanterne: { nom: 'Lanterne sourde', r: 0, max: 6, l: n => `La nuit, tes coups gagnent ${12 * n} %.` },
  semelle: { nom: 'Semelle usée', r: 0, max: 5, l: n => `L’esquive revient ${Math.round((1 - Math.pow(.9, n)) * 100)} % plus vite.` },
  dent: { nom: 'Dent de lait', r: 0, max: 6, l: n => `Le premier coup sur un ennemi intact gagne ${30 * n} %.` },
  clou: { nom: 'Clou rouillé', r: 0, max: 6, l: n => `Un ennemi effondré prend ${15 * n} % de plus.` },
  sou: { nom: 'Sou percé', r: 0, max: 6, l: n => `${10 * n} % de pigment en plus.` },
  encrier: { nom: 'Encrier', r: 0, max: 6, l: n => `La Corolle se charge ${15 * n} % plus vite.` },
  clochette: { nom: 'Clochette', r: 1, max: 4, l: n => `Tous les six coups, ${n > 1 ? n + ' éclats partent seuls' : 'un éclat part seul'}.` },
  ruban: { nom: 'Ruban de deuil', r: 1, max: 4, l: n => `Après une mort, tes coups gagnent ${20 * n} % pendant 5 s.` },
  racine: { nom: 'Racine', r: 1, max: 3, l: n => `Sur la terre peinte, un pétale revient toutes les ${Math.round(24 / n)} s.` },
  tesson: { nom: 'Tesson de miroir', r: 1, max: 4, l: n => `Un tir renvoyé frappe ${60 * n} % plus fort.` },
  pollen: { nom: 'Pollen noir', r: 1, max: 5, l: n => `Un ennemi qui meurt éclate, ${22 * n} autour de lui.` },
  goulot: { nom: 'Goulot d’argent', r: 2, max: 2, l: n => `${n} fiole${n > 1 ? 's' : ''} de plus.` },
  mue: { nom: 'Mue', r: 2, max: 1, l: () => 'Le coup mortel te laisse un pétale. Une fois entre deux repos.' },
  diapason: { nom: 'Diapason', r: 2, max: 2, l: n => `Le dernier coup d’une suite résonne une fois de plus, à ${50 * n} %.` }
};
export const GENRES = { lame: LAMES, masque: MASQUES, ailes: AILES };
export const VIDES = { lame: 'petale', masque: '', ailes: 'duvet' };
export const prix = (g, id) => GENRES[g] && GENRES[g][id] && GENRES[g][id].prix || '';
export const effet = (g, id, r = 0, n = 1) => g === 'relique' ? RELIQUES[id].l(n) : g === 'lame' ? LAMES[id].l : GENRES[g][id].l(GENRES[g][id].v[r]);
export const MOT = {
  encre: 'Tirée d’un voleur de draps. Elle a servi à écrire son nom, une fois.',
  plume: 'Clouée à un piquet, pour l’exemple. Trop grande pour un étourneau.',
  noyau: 'Poli par une bouche, longtemps. Seize rainures, faites à l’ongle.',
  ecaille: 'Croûte tombée d’une joue. À l’intérieur, l’empreinte sourit.',
  ronce: 'On en bordait les champs bleus contre les bêtes. Les épines sont tournées vers l’intérieur.',
  aiguille: 'Elle a cousu une capitaine dans sa voile. La couturière demandait pardon à chaque point et n’en a pas sauté un.',
  sifflet: 'Appelle les navettes à trois lieues. Taillé dans la clavicule de l’une d’elles, à sa demande.',
  cendre: 'Le Noir d’os rend la cendre aux familles, jamais le noir. Celle-ci n’a pas refroidi en trente ans.',
  coquille: 'Il en faut dix mille pour l’ourlet d’une robe. Quelqu’un a gardé celle-ci.',
  lanterne: 'Un volet, pour éclairer la serrure et pas le visage. Modèle des Emporteurs, une par équipe.',
  semelle: 'Feutre tassé par dix-sept jours de marche sur place. On dit qu’elle dansait.',
  dent: 'Un broyeur l’a payée un sou, à la grille, à un enfant qui attendait sa mère. Il l’a gardée dans son gousset.',
  clou: 'Un des quatre goujons était trop court, on a complété avec ceci. Le charpentier a demandé que ce soit noté.',
  sou: 'La Garance paie la saignée à l’once. Le trou sert à les enfiler ; un père de six en portait un collier.',
  encrier: 'Un condamné en remplit trois. Les lois courtes sont donc les plus clémentes.',
  clochette: 'On sonnait avant de prendre, et on attendait la réponse. Le battant a été ôté pour gagner du temps.',
  ruban: 'La Pourpre le porte un an, puis le renvoie à la teinture. Celui-ci y est allé sept fois.',
  racine: 'Garance de trois ans, l’âge où elle rend. Chaque condamné plantait la sienne.',
  tesson: 'Les fenêtres qui donnaient sur les cuves étaient des miroirs. D’en bas, on croyait être vu.',
  pollen: 'Suie des cheminées du tribunal. Par vent d’est, on rentrait le linge et les vieux.',
  goulot: 'Fiole de médecin, à ne jamais prêter. Une seule bouche en a usé le bord.',
  mue: 'Moulage si fin qu’on voit le jour au travers. Le modèle s’est réveillé pendant la prise.',
  diapason: 'Il donne la note sur laquelle marchaient les fouleuses. Au dix-septième coup, il se tait.',
  petale: 'Lame de navette, pour soulever un sceau sans le rompre. Toutes savaient s’en servir, aucune ne l’a dit.',
  marteau: 'Il a planté quatre goujons dans un dos, tous à la bonne longueur. Le manche porte la trace de deux mains différentes.',
  ciseaux: 'Ils ont coupé six cents amarres en une nuit. On les avait donnés à affûter le matin même.',
  epine: 'Perche à décrocher les draps des plus hauts mâts. Les dernières années, il n’y avait pas que des draps.',
  miroir: 'Lame de greffier, polie pour relire à l’envers. Il y cherchait une faute, et parfois son visage.',
  eventail: 'On l’agitait aux tribunes, contre l’odeur. Dix-sept jours, sans changer de place.',
  pouls: 'Lancette d’éclusier, à enfoncer entre deux battements. La rouille de la pointe est celle qui l’a fait sourire.',
  moitie: 'Demi-cadre de cerf-volant, affûté. L’autre demi est resté dans une main.',
  veilleur: 'Masque de nuit des Loges, sans paupières. On le rendait au matin en disant un chiffre.',
  affame: 'Porté à la Disette, pour manger sans être reconnu. Il y a des marques de dents à l’intérieur.',
  avare: 'Masque de peseur. Un plomb cousu dans la joue fait pencher la tête du bon côté.',
  vide: 'Deux cent douze peines, deux cent douze noms. Au dos, un seul est écrit à la main : le tien.',
  duvet: 'Celles du réveil. On cherche la sangle : il n’y en a pas.',
  martinet: 'Série du Long Convoi, rescapée de la tempête. Le cuir n’a jamais pris l’eau.',
  phalene: 'Soie de linceul, cousue mille ans avant toi. Elle connaît mieux le vent.',
  braise: 'Le bord a roussi, trop près du soleil. Elles sentent l’huile.',
  cerf: 'Toile rouge, nouée par quelqu’un qui savait et quelqu’un qui apprenait. Seize nœuds, et la place d’un autre.'
};
export const PLUS = { lame: 'force +8 %', masque: 'vie +0,4 pétale', ailes: 'vol et piqué +5 %' }; // ce que donne chaque amélioration

export const TIRE = { genre: [null, { eq: .32, rel: .43, ecl: .25 }, { eq: .5, rel: .4, ecl: .1 }, { eq: .8, rel: .2, ecl: 0 }], rare: [null, [.76, .21, .03], [.48, .41, .11], [0, .64, .36]] };

export const TALENTS = {
  onde: ['Onde', 'Le dernier coup d’une suite lance une vague de pigment.'],
  meteore: ['Météore', 'Une seconde onde part après l’impact du piqué.'],
  suspens: ['Suspens', 'L’esquive parfaite suspend le temps deux fois plus longtemps.'],
  soif: ['Soif', 'Une victoire sur trois te rend un pétale de vie.'],
  contre: ['Contre-pied', 'Une parade réussie ouvre une riposte.'],
  cloche: ['Cloche', 'Ta parade étourdit aussi ceux d’à côté.'],
  appel: ['Appel d’air', 'Le piqué attire à lui tout ce qui l’entoure.'],
  echo: ['Écho', 'La Corolle éclate une seconde fois.'],
  semence: ['Semence', 'Chaque mort repeint loin autour d’elle et te rend un battement d’ailes.'],
  funambule: ['Funambule', 'Toucher un ennemi en l’air te rend tous tes battements.'],
  gorgee: ['Gorgée vive', 'Boire une fiole repousse et blesse autour de toi.'],
  derniere: ['Dernière goutte', 'Ta dernière fiole te soigne entièrement.'],
  talon: ['Talon', 'L’impact d’un piqué ouvre une riposte.'],
  fil: ['Fil tendu', 'Une fauche qui tue repart seule sur l’ennemi suivant.'],
  racines: ['Racines', 'Rien n’interrompt plus ta gorgée.'],
  sillage: ['Sillage', 'Ta course laisse derrière elle une couleur qui brûle.'],
  vertige: ['Vertige', 'Plus tu plonges de haut, plus l’impact frappe.'],
  leste: ['Main leste', 'Après une esquive, tu frappes d’emblée le dernier coup de la suite.'],
  sursaut: ['Sursaut', 'Sous deux pétales, une Corolle part seule. Une fois par repos.'],
  chasseur: ['Chasseur', 'La nuit, chaque mort te rend un pétale de vie.'],
  peintre: ['Peintre', 'Courir sur la terre peinte charge la Corolle.'],
  orage: ['Orage', 'Cinq touches sans être blessé : la couleur tombe du ciel sur l’ennemi.'],
  double: ['Pas double', 'Deux esquives peuvent s’enchaîner sans attendre.'],
  crue: ['Crue', 'Rase le sol deux secondes : ta prochaine fauche éclate.'],
  pacte: ['Pacte', 'À ta mort, tu gardes la moitié de ton pigment.']
};
