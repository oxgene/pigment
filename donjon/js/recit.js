// recit.js : la guilde, la route, les seuils, les lieux d'événement, ce qui est écrit et ce qui se dit.
// Aucun import. Positions en coordonnées locales de la salle (on monte = y diminue).
// Fil des noms : Odile, Bastien, Hamelin et Nine à la guilde. Berthe attend Josse au campement, il est
// dans la niche tout en haut (volontaire). Marthe attend Aurèle et ses fils. Gaspard mène les porteurs,
// Colombe accouche, Lubin colporte, Ambroise pêche, Thibaut fond, Sève passe, Aude a posé la première pierre.

const f = (type, x, y, dir = 1, etat = 'attente', nom, dit) => {
  const o = { type, x, y, dir, etat };
  if (nom) o.nom = nom;
  if (dit) o.dit = dit;
  return o;
};
const c = (prop, label, x, y) => ({ prop, label, x, y });

// ---------------------------------------------------------------- GUILDE
export const GUILDE = {
  titre: 'La Guilde des cordées',
  figurants: [
    f('greffiere', 0.4, 1.1, 1, 'assis', 'Odile', [
      "Trois noms, trois signatures. À deux on ne part pas, à quatre non plus. C'est affiché.",
      "Dix-neuf cordées depuis que l'eau est coupée. J'ai commandé un deuxième registre.",
      "Au retour, vous signez ici. Cette colonne-là est encore propre.",
    ]),
    f('aubergiste', 5.2, 1.3, -1, 'attente', 'Bastien', [
      "Il reste du vin. Quarante jours qu'on lave les verres avec.",
      "Payez avant de monter. Ce n'est pas contre vous, c'est devenu l'usage.",
      "Lubin, le colporteur, me doit deux caisses de vin, par le treuil. Dites-lui que ça attendra.",
    ]),
    f('vieux', 5.1, 3.9, -1, 'assis', 'Hamelin', [
      "Je suis monté jusqu'à la cloche, en mon temps. Depuis, j'entends mieux de l'autre oreille.",
      "Là-haut, une passeuse, Sève. Payez en pièces. J'ai payé autrement, je ne sais plus avec quoi.",
      "Cinquante étages de plus en quarante jours. Personne d'ici n'a vu passer les pierres.",
    ]),
    f('enfant', 1.3, 5.3, 1, 'attente', 'Nine', [
      "Mon père travaille là-haut. Il s'appelle Josse. Il a mis sa belle chemise pour y aller.",
      "Maman l'attend au campement. Moi j'attends ici, comme ça on est deux.",
      "Vous pouvez me garder un caillou du haut ? Un petit.",
    ]),
    f('garde', 0.2, 3.3, 1, 'attente', 'Renaud', [
      "Les armes restent au fourreau jusqu'à la porte. Après, faites comme vous le sentez.",
      "L'ordre de fermeture est arrivé par le monte-plats. Écrit très proprement.",
    ]),
  ],
};

export const CLASSES_DIT = {
  chevalier: "J'ai gardé une porte onze ans. Personne n'est passé, personne n'a essayé non plus.",
  paladin: "J'ai juré de ramener quelqu'un. On ne m'a pas laissé préciser qui.",
  barbare: "La dernière porte que j'ai poussée était un mur. Ça a marché quand même.",
  mage: "J'ai refait le calcul de la hauteur trois fois. Il grandit entre deux.",
  voleur: "J'ai la clef de cette maison, au cas où. Et de la vôtre.",
  necromancien: "Les morts d'ici se plaignent de la soif. J'ai promis d'aller voir.",
  acrobate: "J'ai grandi de l'autre côté du vide. On venait me voir en corde.",
  soigneur: "J'ai du fil, de l'alcool et des mains. Pour l'eau, il faudra monter.",
  pretre: "On m'a demandé de bénir les gourdes vides. J'ai préféré prendre mon manteau.",
};

// -------------------------------------------------------------- APPROCHE
export const APPROCHE = [
  { type: 'campement', titre: 'Le campement des seaux',
    intro: "Ceux qui n'ont plus rien à boire dorment devant la tour, au cas où elle changerait d'avis.",
    figurants: [
      f('villageois', 0.7, 1.4, 1, 'assis', 'Berthe', [
        "Josse est monté signer pour un travail. Logé au sec. Il a demandé si c'était grand.",
        "Depuis, je reçois une cruche tous les matins. Sans mot.",
        "Si vous le voyez, dites-lui que Nine a perdu sa dent.",
      ]),
      f('porteuse', 4.9, 1.7, -1, 'attente', 'Sabine', [
        "Mon frère Gaspard tient l'escalier des hottes. Il s'est cassé la main sur un contremaître.",
        "On montait des pierres tous les jours. Des vivres, une fois par semaine. Faites le compte.",
        "Passez par lui, mais ne lui parlez pas d'argent en premier.",
      ]),
      f('morne', 5.1, 4.4, -1, 'attente', 'Morne', [
        "Je monte aussi, par un autre chemin. Vous me retrouverez, les gens me retrouvent.",
        "Je rachète. À l'aller comme au retour, surtout ce qui ne revient pas.",
      ]),
      f('vieux', 0.4, 4.5, 1, 'assis', 'Père Aimé', [
        "J'ai creusé un puits, quarante coudées. J'ai trouvé une autre tour, à l'envers. J'ai rebouché.",
        "Quand le vent tombe, on entend une cloche. Personne ici n'a de cloche.",
      ]),
    ] },
  { type: 'pied', titre: 'Le pied de la tour',
    intro: "De près, on ne voit plus une tour. On voit un mur, et des fenêtres où quelqu'un tire le rideau.",
    figurants: [
      f('garde', 1.3, 0.9, 1, 'attente', 'Le brigadier', [
        "Personne n'entre, c'est écrit. Pour les gens de la guilde, il y a une ligne en dessous, plus petite.",
        "Je compte ceux qui passent. On me demande le chiffre tous les soirs, par le trou, là.",
        "Vous êtes trois ? Alors poussez, ce n'est pas fermé pour vous.",
      ]),
      f('garde', 4.2, 0.9, -1, 'attente', 'La recrue', [
        "La porte, on ne l'a pas fermée. Elle s'est fermée, puis on nous a envoyé l'ordre.",
        "Ma tante Marthe habite dans le mur, plus haut. Elle met toujours trop de bols.",
      ]),
      f('porteuse', 0.3, 3.7, 1, 'assis', 'Yvonne', [
        "J'attends que quelqu'un redescende pour partager la charge. J'ai apporté un livre, au début.",
        "Le mortier de ce mur est encore mou. Ma mère l'a connu comme ça.",
      ]),
    ] },
];

// --------------------------------------------------------------- PALIERS
export const PALIERS = [
  { titre: 'Le seuil des Basses Portes',
    intro: "La pierre du seuil est creusée au milieu. Sur les bords, là où l'on hésite, elle est usée aussi.",
    dit: [
      "Un serment de cordée se dit à voix haute, une main sur le mur. Le mur est tiède.",
      "Des prénoms par trois, gravés à hauteur d'épaule. Les plus récents ont trois semaines.",
      "Derrière la porte, quelqu'un compte à voix basse et s'arrête quand vous parlez.",
    ] },
  { titre: 'Le seuil des Citernes',
    intro: "L'air devient humide d'une marche à l'autre. Vous vous surprenez à lécher vos lèvres.",
    dit: [
      "Ici on jure entre deux coups de cloche. Il faut parler vite.",
      "L'eau est derrière ce mur. En bas, des gens se battent pour des tickets.",
      "Votre premier serment tient encore. On vous demande quand même le suivant.",
    ] },
  { titre: 'Le seuil du Chantier',
    intro: "Plus de linge, plus de portes peintes. Des niches fraîches, à taille d'adulte, avec un numéro à la craie.",
    dit: [
      "Trois chambres ont été balayées. Sur chaque lit, une couverture pliée à votre taille.",
      "Dernier serment. Le mur ne le répète pas, il le note.",
      "Le mortier est prêt. Quelqu'un le remue pour qu'il ne prenne pas avant vous.",
    ] },
];

// ----------------------------------------------------- LIEUX DES ÉVÉNEMENTS
export const LIEUX_EVT = {
  // ---- toutes strates
  maison_fenetre: { figurants: [f('villageois', 2.0, 1.3, 1, 'attente', 'Marthe')],
    choix: [c('table', 'Prendre un bol', 2.8, 2.2), c('fenetre', 'Demander qui manque', 0.9, 0.8), c('porte', 'Laisser des pièces', 5.1, 1.2)] },
  passerelle: { figurants: [],
    choix: [c('corde', 'Sauter à la corde', 2.8, 0.7), c('porte', 'Arracher la porte', 0.2, 2.6), c('trou', 'Ramper aux conduits', 5.3, 3.3)] },
  colporteur: { figurants: [f('vieux', 2.4, 1.5, 1, 'assis', 'Lubin')],
    choix: [c('eau', 'Soigner ses jambes', 1.6, 2.4), c('etal', 'Acheter le stock', 3.6, 2.5), c('coffre', 'Prendre le ballot', 3.9, 0.7)] },
  dormeurs: { figurants: [],
    choix: [c('lit', 'Dormir là', 0.8, 1.5), c('fenetre', 'Feindre le sommeil', 4.7, 1.0), c('feu', 'Prendre les braises', 2.8, 2.7)] },
  puits_paris: { figurants: [f('vieux', 1.7, 1.2, 1, 'assis', 'Le doyen'), f('vieux', 3.8, 1.2, -1, 'assis', 'Eustache'), f('vieux', 1.6, 2.5, 1, 'assis', 'Le Borgne'), f('vieux', 4.0, 2.6, -1, 'assis', 'Petit Paul')],
    choix: [c('inscription', 'Calculer la chute', 0.3, 0.8), c('table', 'Bluffer les vieux', 5.2, 1.8), c('puits', 'Écouter au bord', 2.8, 1.9)] },
  cache_mur: { figurants: [],
    choix: [c('outils', 'Desceller la brique', 1.0, 0.8), c('inscription', 'Lire le joint', 3.0, 0.7), c('stele', 'Frapper trois coups', 5.1, 1.5)] },
  // ---- strate 1
  file_eau: { figurants: [f('garde', 4.4, 1.0, 1, 'attente', 'Le sergent'), f('villageois', 0.4, 1.9, 1), f('porteuse', 0.5, 2.8, 1), f('vieux', 0.4, 3.7, 1, 'assis'), f('enfant', 1.1, 4.3, 1, 'assis')],
    choix: [c('cloche', 'Dénoncer la vente', 2.9, 0.8), c('etal', 'Acheter trois tickets', 5.1, 1.8), c('eau', 'Donner votre eau', 1.5, 3.2)] },
  scribe_portes: { figurants: [f('greffiere', 3.9, 1.0, -1, 'assis', 'Firmin')],
    choix: [c('inscription', "Relire l'ordre", 1.4, 0.8), c('registre', 'Prendre le tampon', 4.5, 1.8)] },
  ecole: { figurants: [f('greffiere', 2.8, 0.8, 1, 'attente', 'Perrine'), f('enfant', 1.8, 2.3, 1, 'assis', 'Tom'), f('enfant', 2.8, 2.5, 1, 'assis', 'Lise'), f('enfant', 3.8, 2.3, -1, 'assis', 'Basile')],
    choix: [c('lampe', 'Dire que oui', 1.0, 0.9), c('livre', 'Avouer votre ignorance', 4.6, 0.9), c('echelle', 'Apprendre à tomber', 5.2, 3.6)] },
  porteurs_greve: { figurants: [f('porteur', 2.1, 0.8, 1, 'attente'), f('porteuse', 1.0, 1.6, 1, 'attente', 'Jeanne'), f('villageois', 4.3, 1.9, -1, 'attente', 'Gaspard'), f('porteur', 3.6, 0.8, -1, 'attente')],
    choix: [c('outils', 'Porter une hotte', 0.4, 2.6), c('coffre', 'Verser à la caisse', 5.1, 2.7), c('porte', 'Forcer le passage', 2.8, 1.3)] },
  sage_femme: { figurants: [f('porteuse', 2.1, 1.5, 1, 'attente', 'Colombe'), f('villageois', 3.8, 1.0, -1, 'assis', 'La mère')],
    choix: [c('lampe', 'Tenir la lampe', 1.0, 0.9), c('lit', 'Aider aux couches', 3.1, 1.7), c('registre', 'Éviter le Registre', 5.2, 2.7)] },
  cage: { figurants: [f('vieux', 4.4, 1.2, -1, 'attente', 'Anselme')],
    choix: [c('cage', 'Monter dans la cage', 2.4, 1.0), c('corde', 'Réparer le câble', 4.9, 2.2)] },
  // ---- strate 2
  vanne: { figurants: [f('noye', 0.5, 0.9, 1, 'mort')],
    choix: [c('levier', 'Forcer le volant', 2.8, 0.7), c('eau', 'Remplir les gourdes', 0.6, 2.6), c('trou', 'Plonger aux offrandes', 5.0, 2.6)] },
  voix_mur: { figurants: [f('statue', 2.8, 2.2, 1, 'attente')],
    choix: [c('fenetre', 'Coller son oreille', 0.4, 1.0), c('stele', 'Dire vos prénoms', 2.8, 0.7), c('porte', 'Passer sans entendre', 5.2, 1.2)] },
  pecheur: { figurants: [f('vieux', 2.4, 1.3, 1, 'assis', 'Ambroise')],
    choix: [c('corde', 'Tenir la ligne', 3.2, 0.9), c('etal', 'Acheter le poisson', 0.7, 2.1), c('eau', 'Montrer le fond', 5.1, 2.0)] },
  fondeurs: { figurants: [f('vieux', 1.7, 1.4, 1, 'attente', 'Thibaut'), f('villageois', 3.7, 1.2, -1, 'attente', 'Agathe'), f('villageois', 4.3, 2.0, 1, 'attente', 'Le muet')],
    choix: [c('cloche', 'Parler de la cloche', 2.7, 0.8), c('outils', 'Refondre du métal', 5.1, 2.6), c('feu', 'Se chauffer au four', 0.5, 2.4)] },
  atelier_peau: { figurants: [f('ecorcheur', 2.9, 1.7, 1, 'attente', 'Maître Crépin')],
    choix: [c('registre', 'Vérifier les signatures', 2.8, 0.8), c('feu', 'Brûler les cadres', 0.5, 1.6), c('armure', 'Décrocher un cadre', 5.1, 1.6)] },
  bac: { figurants: [f('porteuse', 2.2, 1.2, 1, 'attente', 'Sève')],
    choix: [c('or', 'Payer en pièces', 0.7, 2.0), c('autel', 'Laisser un souvenir', 5.0, 2.0), c('corde', 'Tirer le bac', 2.9, 0.7)] },
  // ---- strate 3
  registre: { figurants: [f('copiste', 0.6, 2.8, 1, 'assis', 'Un copiste'), f('copiste', 4.9, 2.9, -1, 'assis', 'Un copiste')],
    choix: [c('livre', 'Suivre les noms', 0.7, 0.9), c('registre', 'Arracher le volume', 2.8, 0.7), c('table', 'Écrire trois mensonges', 2.8, 3.0)] },
  volontaire: { figurants: [f('villageois', 2.8, 0.8, 1, 'attente', 'Josse')],
    choix: [c('stele', 'Lui parler de Nine', 1.4, 1.5), c('outils', 'Le tirer dehors', 4.2, 1.5), c('lampe', "S'asseoir avec lui", 2.8, 2.6)] },
  maquette: { figurants: [],
    choix: [c('table', 'Percer une porte', 2.7, 0.9), c('relique', 'Prendre les figurines', 0.8, 2.0), c('outils', 'Tout casser', 5.0, 2.3)] },
  ancien_macon: { figurants: [f('vieux', 2.1, 1.7, 1, 'assis', 'Aude')],
    choix: [c('eau', 'Gâcher le mortier', 2.8, 0.8), c('inscription', 'Demander sa route', 4.4, 2.3), c('lampe', 'Offrir la lampe', 0.7, 2.6)] },
  balcon: { figurants: [],
    choix: [c('lampe', 'Faire un signal', 2.8, 0.7), c('echelle', 'Grimper la façade', 0.4, 1.3), c('fenetre', 'Fermer les volets', 5.1, 1.3)] },
  offre: { figurants: [f('garde', 4.1, 1.0, 1, 'attente', 'Le porteur de plateau')],
    choix: [c('or', "Garder l'avance", 0.6, 1.8), c('table', 'Répondre par écrit', 2.6, 1.0), c('porte', 'Suivre le plateau', 5.1, 0.8)] },
};

// ---------------------------------------------------------- INSCRIPTIONS
export const INSCRIPTIONS = {
  0: [
    "« Tour : une heure de marche. » Quelqu'un a barré « une heure ».",
    "Seaux à vendre. Peu servis.",
    "Ici reposait la fontaine. Merci de ne pas y jeter de fleurs, on n'a rien pour les arroser.",
    "Cordée d'Alban, Rose et Matthieu. Partis trois, attendus trois.",
    "Un trait à la craie pour chaque jour sans eau. Le quarantième tremble.",
    "La borne donne la hauteur de la tour. Le chiffre a été regravé quatre fois.",
  ],
  1: [
    "Fermé sur ordre. L'ordre est affiché à l'intérieur.",
    "Loge à louer, trois murs. Le quatrième avance.",
    "Marthe, on monte porter la plainte. Garde la soupe. Aurèle.",
    "Ticket 118. Au dos : « Ils n'ont servi personne avant moi non plus. »",
    "Ne lavez plus les marches.",
    "Le sergent vend, le sergent boit.",
    "Des tailles d'enfants marquées au mur, année par année. La dernière est plus basse que les autres.",
    "Hottes montées ce mois : 900. Hottes redescendues : 12.",
    "Un compas ouvert, tracé à l'encre noire. En dessous : « Vu. »",
    "Colombe, sage-femme. Frapper fort, elle dort peu mais bien.",
  ],
  2: [
    "Niveau de l'eau, dernier relevé : plein. Le mot est souligné, puis rayé.",
    "Ici on se tait quand elle sonne. Ici elle sonne tout le temps.",
    "J'ai donné à Sève le nom de mon chien. Je me souviens du chien.",
    "Rémi, plongeur. Descendu mardi.",
    "Les murs parlent. On nous paie pour faire plus de bruit qu'eux.",
    "Sous le scellé, une main a écrit : « Il y en a pour tout le monde. »",
    "Aurèle est passé ici avec ses deux fils. Il a signé trois fois.",
    "Baignade interdite. En dessous : « Trop tard. »",
    "Le tanneur ne prend plus de bêtes. Se présenter en personne.",
    "Quelqu'un gratte de l'autre côté. Il s'arrête quand vous vous arrêtez.",
  ],
  3: [
    "Étage 398. Porte : Aurèle, plaignant.",
    "Étages 399 et 400. Mêmes yeux que le précédent, tient bien.",
    "Niche 7 : trop étroite. Reprendre l'homme.",
    "Rappel aux équipes : on ne parle pas aux murs après la pose.",
    "Trois lits commandés, trois livrés. Reçu signé d'un compas.",
    "Alban a lâché le deuxième jour. Rose tient encore. Matthieu s'est assis en bas.",
    "La soif trie mieux que moi. Note de service, à ne pas afficher.",
    "Le premier étage tenait tout seul. Je l'ai vu, j'y étais. Aude.",
    "Bon pour une cruche par matin, à livrer au campement. Au nom de Berthe.",
    "Manque : trois. En dessous, d'une encre plus fraîche : « En route. »",
  ],
};

// ------------------------------------------------------------- EN CHEMIN
export const EN_CHEMIN = {
  chevalier: {
    0: ["Quatre lieues en armure. Personne ne m'a rien demandé.", "Elle n'a pas de porte dérobée. J'aurais préféré."],
    1: ["Qui garde un couloir vide garde autre chose.", "Des lits faits, des gens partis. Restez près du mur.", "Je passe devant. C'est surtout pour ne pas voir vos têtes."],
    2: ["La rouille va me tuer avant eux.", "Cette porte est scellée du mauvais côté.", "Entre deux cloches, on a le temps d'une phrase. Voilà."],
    3: ["Cette niche est à ma taille. J'ai vérifié sans vouloir.", "On monte à trois, on descend à trois.", "J'ai gardé des portes toute ma vie. J'ignorais pour qui."],
  },
  paladin: {
    0: ["Berthe n'a rien demandé. C'est ça qui m'ennuie.", "On m'a appris à prier vers le haut. Je vais changer."],
    1: ["Ils baissent les yeux. Pas de honte, d'habitude.", "J'ai donné ma gourde. Ne faites pas cette tête.", "Un ordre écrit, ça se désobéit très bien aussi."],
    2: ["Toute cette eau, et un ruban pour la garder.", "Ce ne sont pas des prières, dans le mur. Des métiers.", "Je bénirais bien cette cloche, à coups de masse."],
    3: ["Je demanderai pardon plus tard. Il y aura la queue.", "Lisez les noms à voix haute. Prenez le temps.", "Un serment ne se sous-traite pas."],
  },
  barbare: {
    0: ["C'est haut. J'ai mangé, ça ira.", "Chez moi on évite les maisons plus vieilles que les arbres."],
    1: ["Plafond bas. Mauvais pour la hache, pire pour eux.", "Ça sent la soupe et la peur. Surtout la soupe.", "Le mur a bougé. Non ? Alors c'est moi."],
    2: ["Je bois, et après je casse. Dans cet ordre.", "Cette cloche a une tête à prendre un coup.", "Quelqu'un frappe là-dedans. Je frappe aussi. On discute."],
    3: ["Un mur avec quelqu'un dedans, je sais comment l'ouvrir.", "Même les pierres ont peur, ici. Je les comprends.", "Trois lits. Je dors par terre."],
  },
  mage: {
    0: ["Son ombre a pris dix pas depuis midi. Le soleil, non.", "J'ai emporté du papier. L'encre a séché, forcément."],
    1: ["L'angle est faux. Les quatre angles sont faux.", "La date de l'ordre est demain. Nous sommes en avance.", "Ne touchez pas au mortier. Il prend la température."],
    2: ["Autant d'eau, aussi haut. Quelqu'un paie pour ça.", "La cloche tombe toujours au milieu d'un mot.", "J'ai compté les voix. J'ai cessé de compter."],
    3: ["Le plan est juste. C'est le matériau qui me gêne.", "Un nom par étage. Le calcul était simple, au fond.", "Il a prévu notre poids. Il a même prévu le sac."],
  },
  voleur: {
    0: ["Une porte fermée à tout le monde, sauf à nous. Charmant.", "J'ai fait les poches du campement. J'ai tout remis."],
    1: ["Serrure neuve sur porte vieille. On cache du récent.", "Ici on vole l'eau. Même moi, je trouve ça bas.", "Marchez sur les bords. Le milieu grince."],
    2: ["Des alliances au fond. Je ne suis pas à ce point-là.", "La cloche couvre mes pas. Et ceux des autres.", "Un ruban pour garder un lac. Quelle confiance."],
    3: ["Les chambres s'ouvrent du dehors. Seulement du dehors.", "On nous a laissé tout ouvert. Je déteste ça.", "Mon nom est au Registre. Mon vrai nom."],
  },
  necromancien: {
    0: ["Peu de tombes par ici. Où les mettent-ils ?", "Les corbeaux ne se posent pas dessus. Notez-le."],
    1: ["Aucun fantôme dans l'escalier. C'est anormalement propre.", "Celui-là est mort de soif. Il insiste pour le dire.", "Quelqu'un répond quand j'appelle. Il n'est pas mort."],
    2: ["Les noyés sont polis. Ils laissent passer.", "Ces voix-là ne sont pas de mon ressort. Pas encore.", "Parlez plus bas. Ils essaient d'entendre aussi."],
    3: ["Ni morts ni libres. Je n'ai pas de mot pour ça.", "Il fait mon métier à l'envers, et sans demander.", "Je peux les appeler. J'ai peur qu'ils viennent tous."],
  },
  acrobate: {
    0: ["Vue d'ici, elle penche. Vue de là aussi, dans l'autre sens.", "Les fenêtres sont bien espacées. On dirait des prises."],
    1: ["Un fil à linge, ça porte. Demandez avant, c'est poli.", "Les gosses d'ici tombent bien. Bon signe, mauvais signe.", "Le vide est à gauche. Il change parfois, vérifiez."],
    2: ["Pierre mouillée. Trois appuis, toujours trois.", "Ces cordes sont tendues. Au bout, ça tire aussi.", "Je nage mal. Je préférais vous le dire ici."],
    3: ["Plus haut, il n'y a plus rien à quoi se tenir.", "L'échafaudage est neuf. Il monte pendant qu'on parle.", "Une chambre sans fenêtre. Je ne dors pas là."],
  },
  soigneur: {
    0: ["Langues sèches, yeux creux. Ils ont trois jours.", "La cruche de Berthe est claire. D'où vient-elle ?"],
    1: ["Buvez une gorgée. Une. Je vous ai vus.", "On les soigne à la vinasse, ici. Ça pique et ça marche.", "Votre épaule craque. Non, l'autre."],
    2: ["Gardez vos bottes au sec, le reste se recoud.", "Bouchez-vous les oreilles avec de la cire. J'en ai peu.", "Quelqu'un respire dans ce mur. Lentement."],
    3: ["Son pouls passe dans la pierre. Posez la main là.", "Je n'ai pas assez de fil pour tout un étage.", "Personne ne s'assoit. On ne se relèverait pas."],
  },
  pretre: {
    0: ["Ils prient la tour, au campement. Elle est mal élevée.", "J'ai béni la route. Elle est restée longue."],
    1: ["Une chapelle louée à la semaine. On s'adapte.", "On les inscrit avant de les nommer. Mauvais ordre.", "Je dis les noms du seuil en marchant. Suivez-moi."],
    2: ["Une cloche qui n'appelle personne. Ça s'appelle du bruit.", "Baissez la tête, on passe chez quelqu'un.", "J'ai entendu mon prénom. Continuez, je vous rejoins."],
    3: ["Tant de noms, et pas un seul office.", "Le ciel est encore loin. Lui, il est juste au-dessus.", "Je garde un silence pour la fin. Il m'en reste un."],
  },
};
