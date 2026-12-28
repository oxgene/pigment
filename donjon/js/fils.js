// fils.js : trois commandes, trois montées. Aucun import.
// F1 : la guilde livre les cordées contre des tonneaux ; Odile les donne aux enfants. Rose vit encore dans le mur.
// F2 : la fille que l'architecte croit murée au deuxième étage est sortie jouer. Il a bâti sa méthode sur cette erreur.
// F3 : l'enfant à ramener n'est pas celui de l'aubergiste. Il porte de l'eau à sa mère, murée derrière la Cloche.

const l = (qui, dit) => ({ qui, dit });
const f = (type, x, y, nom, dir = 1, etat = 'attente') => ({ type, x, y, dir, etat, nom });
const ch = (prop, label, x, y, pose, gains, ...lignes) => ({ prop, label, x, y, lignes, pose, ...(gains ? { gains } : {}) });
const H = '@heros', A = '@autre', P = 'Le Portier', C = 'La Cloche', X = "L'Architecte";

const portier = f('portier', 2.8, 1.2, P), portierMort = f('portier', 2.8, 1.2, P, 1, 'mort');
const cloche = f('cloche', 2.8, 1.2, C), clocheMorte = f('cloche', 2.8, 1.2, C, 1, 'mort');
const archi = f('architecte', 2.8, 1.2, X);

// ================================================================ FIL 1
const matthieu = f('villageois', 2.8, 0.9, 'Matthieu', 1, 'assis');
const roseMur = f('statue', 5.2, 0.8, 'Rose', -1);
const roseLibre = f('porteuse', 2.8, 1.0, 'Rose', 1, 'assis');
const F1_CAMP = [
  ch('lit', "S'asseoir avec lui", 1.9, 2.8, 'f1_matthieu', { xp: 15 },
    l('Matthieu', "Là-haut, il leur en faut trois. J'ai dit que je redescendais chercher une corde."),
    l('Matthieu', "Rose m'a donné ses gants, pour ne pas me brûler les mains.")),
  ch('relique', 'Prendre sa plaque', 3.7, 2.8, 'f1_plaque', { or: 15 },
    l('Matthieu', "Prenez. Dites à Odile que je suis mort, ça lui fera une ligne juste."),
    l('Matthieu', "Il y a ma prime avec. Je n'ai pas trouvé à la dépenser.")),
];
const F1_CORPS1 = [
  ch('livre', 'Prendre les bordereaux', 1.0, 2.8, 'f1_preuve', { xp: 20 },
    l('', "« Reçu de la guilde : trois. Rendu : un tonneau. » Dix-neuf fois, la même signature."),
    l(H, "C'est l'écriture d'Odile. Même les tonneaux, elle les écrit bien.")),
  ch('levier', 'Relever la herse', 4.6, 2.8, 'f1_porte', { blessure: 1 },
    l(H, "Le campement va monter dès qu'il verra la porte ouverte."),
    l(A, "Alors ils boiront. Tiens la chaîne, elle me scie les mains.")),
];
const F1_ROSE = [
  ch('outils', 'Desceller Rose', 3.7, 3.0, 'f1_rose', { blessure: 1 },
    l('Rose', "Doucement à gauche. Je ne sais plus où je finis."),
    l('', "Le plafond descend d'un doigt. Quelque part au-dessus, une porte se coince.")),
  ch('stele', 'Marquer sa place', 1.3, 3.0, 'f1_marque', { xp: 25 },
    l('Rose', "Marquez profond. Ils repassent un enduit le mardi."),
    l(H, "On revient avec des étais."), l('Rose', "C'est ce qu'il a dit, pour la corde.")),
];
const F1_MOT = [
  ch('registre', 'Garder sa lettre', 1.6, 2.6, 'f1_lettre', { xp: 15 },
    l(H, "Elle l'a signée. Elle signe toujours."), l(A, "Garde-la au sec. Quelqu'un devra la lire devant elle.")),
  ch('feu', 'Brûler sa lettre', 4.0, 2.6, 'f1_brulee', { torche: 1 },
    l(H, "Deux cents enfants. Je ne veux pas descendre avec ce chiffre."), l(A, "Tu l'as lu. Il descend avec toi.")),
];
const F1_FIN = [
  ch('registre', 'Signer la suite', 1.0, 3.0, 'f1_signe', { or: 70 },
    l(H, "La vingt et unième cordée. À notre place."),
    l(X, "Merci. Elle mettra six jours à venir, et mon mortier prend ce soir."),
    l(A, "On a signé pour rien."), l(X, "Pas pour rien. Pour les suivants.")),
  ch('porte', 'Refuser le contrat', 4.6, 3.0, 'f1_refus', { xp: 20 },
    l(H, "Finissez votre compte sans nous."), l(X, "Rose disait cela aussi. Elle porte très bien.")),
];

const FIL1 = {
  id: 'cordee', titre: 'La vingtième cordée', but: "Rapporter à Odile les plaques des dix-neuf cordées disparues.",
  battements: {
    guilde: [{ lignes: [
      l('Odile', "Chaque grimpeur porte une plaque de laiton. Rapportez-les, je paierai les familles."),
      l(H, "Combien sont redescendus ?"), l('Odile', "Aucun."),
      l('Bastien', "Et Matthieu ? Je lui ai servi un verre avant-hier."),
      l('Odile', "Vous confondez, Bastien.") ],
      choix: [
        ch('livre', 'Lire son registre', 1.9, 0.7, 'f1_lu', { or: -10 },
          l('', "La vingtième ligne porte vos trois noms. Elle date d'hier, vous êtes arrivés ce matin."),
          l('Odile', "Je prépare toujours une page d'avance. Le registre taché, c'est dix pièces.")),
        ch('or', "Toucher l'avance", 3.8, 0.7, 'f1_avance', { or: 30 },
          l('Odile', "Un reçu, ici. Vous pouvez signer, c'est l'usage."),
          l(H, "Le bas est plié."), l('Odile', "C'est le pli du papier.")) ] }],
    campement: [
      { si: { d: ['f1_lu'] }, figurants: [matthieu], lignes: [
        l(H, "Matthieu ? Odile dit que personne n'est redescendu."),
        l('Matthieu', "Elle me l'a proposé. Une rente, si je ne m'assois pas trop près de la guilde."),
        l(H, "Et les deux autres ?"), l('Matthieu', "Tombés. La même marche. Enfin, l'un après l'autre.") ], choix: F1_CAMP },
      { figurants: [matthieu], lignes: [
        l('Matthieu', "Vous avez des plaques neuves. Ne les faites pas briller, on vous verra venir."),
        l(H, "Où sont Alban et Rose ?"), l('Matthieu', "Tombés. Une marche. Enfin, deux."),
        l(A, "Vous portez des gants de femme."), l('Matthieu', "Il fait froid, le matin.") ], choix: F1_CAMP }],
    pied: [
      { si: { d: ['f1_avance'] }, lignes: [
        l('Le brigadier', "Vingtième livraison. J'ai votre reçu, il est descendu avant vous."),
        l(H, "Livraison de quoi ?"), l('Le brigadier', "C'est plié. Moi, je ne déplie pas.") ] },
      { si: { d: ['f1_lu'] }, lignes: [
        l(H, "Qui vous donne les noms ?"), l('Le brigadier', "La guilde. La veille, pour qu'on ait le temps de balayer."),
        l('La recrue', "On balaie trois chambres. On m'a dit de ne pas demander pour qui.") ] },
      { lignes: [ l('Le brigadier', "Ceux de la guilde, par ici. La marchandise passe à droite."),
        l('La recrue', "Brigadier, ils sont la guilde."), l('Le brigadier', "Alors ils ont le choix.") ] }],
    palier1: [{ lignes: [
      l('', "Des plaques de laiton clouées en rang. Cinquante-six, et un clou vide."),
      l(H, "Le clou de Matthieu."), l(A, "Et ces trois clous, à côté, tout neufs ?"), l(H, "Compte-nous."),
      l('@voleur', "Personne ne vole du laiton ici. Ça devrait nous inquiéter.") ],
      choix: [
        ch('outils', 'Décrocher les plaques', 1.6, 2.4, 'f1_plaques', { torche: -1 },
          l(A, "Le sac est plein. On laisse une réserve d'huile ?"), l(H, "On laisse l'huile.")),
        ch('inscription', 'Recopier les noms', 4.0, 2.4, 'f1_noms', { xp: 20 },
          l(H, "Cinquante-six noms. J'écris petit."), l(A, "La treizième avait seize ans. Elle a mis son âge derrière.")) ] }],
    avant1: [
      { si: { d: ['f1_avance'] }, figurants: [portier], lignes: [
        l(P, "J'ai fermé aux autres. Sinon toute la ville montait se faire prendre."),
        l(P, "Vous, je ne pouvais pas. Vous êtes payés."), l(H, "On rend l'argent."),
        l(P, "Trente pièces. Et le tonneau ? Il est bu.") ] },
      { figurants: [portier], lignes: [
        l(P, "J'ai fermé aux autres. Sinon toute la ville montait se faire prendre."),
        l(P, "Vous, la guilde vous donne. J'ai demandé qu'elle arrête, par écrit."),
        l(H, "Alors laissez-nous redescendre."), l(P, "Ce qui est livré reste. Sinon il en prendra trois qui dorment.") ] }],
    apres1: [{ figurants: [portierMort], lignes: [
      l('', "Dans son tablier, dix-neuf papiers pliés et sa propre réclamation, jamais ouverte."),
      l(H, "On la lui a renvoyée sans la lire. Il l'a rangée avec les reçus.") ], choix: F1_CORPS1 }],
    palier2: [
      { si: { d: ['f1_porte'] }, figurants: [f('porteuse', 2.8, 1.1, 'Sabine')], lignes: [
        l('Sabine', "On est montés derrière vous. Onze, avec des seaux."), l(H, "Je n'en vois que dix."),
        l('Sabine', "Yvonne s'est assise contre le mur pour souffler. On a retrouvé son livre."),
        l('Sabine', "Ne faites pas cette tête. Les autres ont bu.") ], pose: 'f1_yvonne' },
      { si: { d: ['f1_preuve'] }, lignes: [
        l(H, "Un tonneau par cordée. Je pensais qu'elle le buvait."),
        l(A, "Regarde l'adresse. Hospice des Seaux, salle des petits."), l(H, "J'aurais préféré qu'elle le boive.") ] },
      { lignes: [ l('', "Dix-neuf tonneaux vides, marqués au fer de la guilde. Le vingtième est plein."),
        l(H, "Odile paie les familles. Je me demandais avec quoi."), l(A, "Celui-là porte la date d'aujourd'hui.") ] }],
    avant2: [
      { si: { d: ['f1_matthieu'] }, figurants: [cloche, roseMur], lignes: [
        l('Rose', "Matthieu ? C'est la corde ?"), l(H, "Il est en bas. Il a gardé vos gants."),
        l('Rose', "Il n'y avait pas de corde. Je le savais en les donnant."),
        l('', "La Cloche ne dit rien. Elle prend son élan pour couvrir la suite.") ] },
      { si: { d: ['f1_plaque'] }, figurants: [cloche, roseMur], lignes: [
        l('Rose', "C'est la plaque de Matthieu. Il est tombé, alors."), l(H, "..."),
        l('Rose', "Je l'ai traité de lâche quarante nuits. Le pauvre."),
        l(A, "Tu ne lui dis pas ?"), l('', "La Cloche sonne. Pour une fois, ça vous évite de répondre.") ] },
      { figurants: [cloche, roseMur], lignes: [
        l('Rose', "Matthieu ? C'est la corde ?"), l(H, "Non. C'est la cordée d'après."),
        l('Rose', "Ah. Donc elle continue."), l('', "La Cloche ne dit rien. Elle recule pour frapper.") ] }],
    apres2: [
      { si: { esprit: true }, figurants: [clocheMorte, roseMur], lignes: [
        l('Rose', "Vous êtes trois, avec celui qui ne pèse rien."), l('@esprit', "Elle me voit. Dites-lui bonsoir."),
        l('Rose', "Si vous m'ouvrez, l'étage baissera. Il y a du monde dessous.") ], choix: F1_ROSE },
      { figurants: [clocheMorte, roseMur], lignes: [
        l('Rose', "Enfin. J'avais oublié le bruit que ça fait, rien."),
        l('Rose', "Si vous m'ouvrez, l'étage baissera. Je préfère le dire avant."),
        l('@soigneur', "Son bras gauche est vivant. Le reste, il faudra voir.") ], choix: F1_ROSE }],
    palier3: [
      { si: { d: ['f1_rose'] }, figurants: [roseLibre], lignes: [
        l('Rose', "Je vous suis de loin. Mes genoux apprennent."),
        l('Rose', "Il y a un mot sur le monte-plats. L'écriture est jolie."),
        l(H, "« Deux cents enfants boivent sur vos trois noms. J'ai choisi. Odile. »"),
        l('Rose', "Elle m'avait souhaité bonne route.") ], choix: F1_MOT },
      { si: { d: ['f1_noms'] }, lignes: [
        l('', "Un monte-plats s'arrête à votre hauteur. Dessus, une lettre de la guilde."),
        l(H, "« Deux cents enfants boivent sur vos trois noms. J'ai choisi. Odile. »"),
        l(A, "Sors ta liste. La treizième avait seize ans."), l(H, "Elle aussi, c'était une enfant.") ], choix: F1_MOT },
      { si: { d: ['f1_plaques'] }, lignes: [
        l('', "Un monte-plats s'arrête à votre hauteur. Dessus, une lettre de la guilde."),
        l(H, "« Deux cents enfants boivent sur vos trois noms. J'ai choisi. Odile. »"),
        l(A, "Le sac de plaques sonne à chaque marche."), l(H, "Pose-le une minute. Non. Garde-le.") ], choix: F1_MOT },
      { lignes: [ l('', "Un monte-plats s'arrête à votre hauteur. Dessus, une lettre de la guilde."),
        l(H, "« Deux cents enfants boivent sur vos trois noms. J'ai choisi. Odile. »"),
        l(A, "Pas de pardon ?"), l(H, "Une rature, à la fin. C'est peut-être ça.") ], choix: F1_MOT }],
    avant3: [
      { si: { d: ['f1_rose'] }, figurants: [archi], lignes: [
        l(X, "Vous m'avez pris Rose. L'étage 346 penche d'un doigt, des gens y dorment."),
        l(H, "Vous les avez comptés, ceux-là ?"), l(X, "Tous. J'attendais des volontaires, un par un. La guilde m'a proposé mieux."),
        l(X, "Voici le contrat. Une autre cordée, et vous sortez.") ], choix: F1_FIN },
      { figurants: [archi], lignes: [
        l(X, "J'attendais des volontaires, un par un. C'est votre greffière qui a proposé mieux."),
        l(X, "Avec vous trois, j'arrive à un étage qui tient les autres. Après, je dors."),
        l(H, "Vous l'aviez dit à Rose ?"), l(X, "Je l'ai cru aussi. Prenez le contrat, il est à renouveler.") ], choix: F1_FIN }],
  },
  finales: [
    { si: { d: ['f1_signe'] }, titre: 'Sauf imprévu', lignes: [
      l('Odile', "Vous avez signé. Je n'aurais pas cru, venant de vous."), l(H, "Il est mort. Ça ne vaut plus rien.") ],
      texte: "L'architecte est mort, le contrat a gardé vos signatures. L'eau redescend et Odile remplit l'hospice sans tonneau, pour la première fois. Elle range la feuille sous les dix-neuf autres, à plat. Un matin, trois jeunes gens se présentent avec un sac neuf : on leur a parlé d'un travail en haut. Vous leur dites que le chantier est fermé. Ils demandent pourquoi, dans ce cas, vos noms sont sur l'affiche." },
    { si: { d: ['f1_rose', 'f1_plaque'] }, titre: 'Les gants', lignes: [
      l('Rose', "Il est assis là. Vous m'aviez montré sa plaque."), l('Matthieu', "Je les ai gardés au chaud.") ],
      texte: "Rose descend trois cent quarante-six étages en vous tenant par la ceinture. Au campement, l'homme qu'elle croyait mort se lève trop vite et tombe. Elle reprend ses gants, essaie le droit, puis lui rend le gauche. À la guilde, Odile ouvre le registre et ne trouve pas de colonne pour les retours. Elle en trace une à la règle. Dix familles viennent dès le soir demander à la voir." },
    { si: { d: ['f1_rose'] }, titre: 'Une colonne propre', lignes: [
      l('Odile', "Votre nom ?"), l('Rose', "Vous l'avez déjà écrit. Écrivez-le de l'autre côté.") ],
      texte: "Rose signe au retour, d'une main qui a perdu l'habitude. L'étage 346 est descendu d'un doigt et ses habitants rabotent leurs portes. Matthieu a quitté le campement la veille, en laissant une corde neuve sur son banc. L'eau arrive à l'hospice par le tuyau. Odile garde son poste une semaine, le temps que quelqu'un d'autre apprenne les noms." },
    { si: { d: ['f1_yvonne'] }, titre: 'Dix seaux', lignes: [
      l('Sabine', "On redescend à dix. Qui le dit à sa fille ?"), l(H, "Moi. C'est moi qui ai tenu la chaîne.") ],
      texte: "Le campement a vidé une citerne au seau avant même que la vanne s'ouvre. On vous remercie beaucoup, on vous touche l'épaule. Le livre d'Yvonne passe de main en main, avec un ticket à la page douze. La porte des Basses Portes reste levée, vous avez tordu la chaîne. Rose est encore derrière sa marque, et Sabine a déjà coupé le bois des étais." },
    { si: { d: ['f1_preuve', 'f1_lettre'] }, titre: 'Lecture à voix haute', lignes: [
      l('Odile', "Vous pouviez lire moins fort."), l(H, "Vous pouviez écrire moins bien.") ],
      texte: "Vous lisez les dix-neuf bordereaux au comptoir, puis la lettre. Odile ne conteste aucun mot, elle corrige une date. Une mère lui crache dessus. Une autre, dont le petit dort à l'hospice, lui apporte une chaise. Le lendemain on remonte avec des étais chercher Rose, et la greffière marche devant, sans plaque." },
    { titre: 'La prime des familles', lignes: [
      l('Odile', "Vous avez trouvé ce que je demandais ?"), l(H, "Oui. Et où vous l'aviez mis.") ],
      texte: "L'eau est redescendue avant vous et la guilde sent le plancher lavé. Odile paie les familles une par une, sans regarder la somme. Elle demande si vous avez reçu une lettre, voit votre tête, et n'en reparle plus. Au mur, là-haut, la place de Rose attend des étais. Vous en achetez six, avec l'argent de la vingtième cordée." },
  ],
};

// ================================================================ FIL 2
const isaureG = f('villageois', 2.8, 1.9, 'Isaure');
const isaure = f('villageois', 5.0, 1.1, 'Isaure', -1);
const F2_NICHE = [
  ch('outils', 'Ouvrir la niche', 1.6, 2.6, 'f2_niche', { blessure: 1 },
    l('', "Du mortier, un soulier d'enfant, une gaufre dure comme du bois. Personne."),
    l(H, "Il a muré un soulier.")),
  ch('relique', 'Prendre le ruban', 4.0, 2.6, 'f2_ruban', { xp: 15 },
    l('', "Le ruban est neuf. On le change tous les ans, les vieux sont noués derrière."), l(H, "Trente et un nœuds.")),
];
const F2_CORPS1 = [
  ch('registre', 'Prendre son carnet', 1.0, 2.8, 'f2_carnet', { xp: 20 },
    l('', "« Neuf heures, sortie : la petite. » Rayé. « Neuf heures, personne. »"),
    l(A, "C'est la seule rature du carnet.")),
  ch('coffre', 'Prendre ses gages', 4.6, 2.8, 'f2_gages', { or: 50 },
    l('', "Une bourse pour chaque année, et un mot : « Pour la petite, si elle rentre. »"), l(H, "On lui dira. On dira presque tout.")),
];
const F2_CORPS2 = [
  ch('fenetre', 'Écouter les murs', 1.0, 2.8, 'f2_noms', { torche: -1, xp: 20 },
    l('', "Ils se présentent dans l'ordre, sans se couper. Cela prend une lampe entière."),
    l(H, "Trois cent quatre-vingt-dix-huit. Pas une Isaure.")),
  ch('outils', 'Limer le nom', 4.6, 2.8, 'f2_efface', { blessure: 1 },
    l(H, "Six lettres. J'ai du bronze plein les yeux."), l(A, "Là-haut, quelqu'un vient de poser son marteau.")),
];
const F2_SEUL = [
  ch('livre', 'Donner la lettre', 1.0, 3.0, 'f2_verite', { xp: 20 },
    l(X, "« Je ne suis pas dedans. » C'est tout ?"), l(H, "Elle a barré le reste."),
    l(X, "Alors le deuxième étage tenait seul. Et le troisième. Non. Reculez.")),
  ch('stele', 'Lui mentir', 4.6, 3.0, 'f2_mensonge', { or: 40 },
    l(H, "La lettre dit qu'elle est bien, dans le mur. Qu'elle tient."),
    l(X, "Merci. Trente et un ans que personne ne me donnait de ses nouvelles."), l(X, "Il m'en faut encore trois, pour qu'elle ait moins de poids.")),
];
const F2_ELLE = [
  ch('lampe', "Éclairer Isaure", 1.0, 3.0, 'f2_verite', { torche: -1 },
    l('Isaure', "Tu avais dit une minute. J'ai attendu, puis j'ai eu faim. Je suis sortie."),
    l(X, "Le mur s'est arrêté de trembler cette nuit-là."), l('Isaure', "Il avait fini de sécher, papa."), l(X, "Reculez. Tous.")),
  ch('armure', 'Passer devant elle', 4.0, 3.2, 'f2_protege', { blessure: 1 },
    l(X, "Laissez-moi la voir."), l(H, "Posez d'abord le ciseau."),
    l(X, "Elle est dans le mur. Si elle est ici, qui est dans le mur ?")),
];

const FIL2 = {
  id: 'lettre', titre: 'En main propre', but: "Remettre à l'architecte la lettre d'Isaure, en main propre.",
  battements: {
    guilde: [{ figurants: [isaureG], lignes: [
      l('Isaure', "Une lettre pour l'architecte. En main propre, pas au monte-plats."),
      l(H, "Vous êtes de sa famille ?"), l('Isaure', "Une cousine. C'est une question d'héritage."),
      l('Hamelin', "Elle a ses sourcils, la cousine."), l('Isaure', "Ne l'ouvrez pas. Elle est courte, vous seriez déçus.") ],
      choix: [
        ch('livre', 'Ouvrir la lettre', 1.8, 0.7, 'f2_ouverte', { xp: 10 },
          l('', "« Je ne suis pas dedans. » Tout le reste est barré, sur deux pages."), l('Isaure', "Bon. Vous me devez un cachet, et du silence.")),
        ch('or', 'Prendre son or', 3.8, 0.7, 'f2_payes', { or: 40 },
          l('Isaure', "C'est ce que j'ai. Je vendais des gaufres, ce n'est pas une fortune."), l(H, "Pour une cousine, c'est beaucoup.")) ] }],
    campement: [{ figurants: [f('villageois', 2.8, 0.9, 'Isaure')], lignes: [
      l('Père Aimé', "J'ai monté le premier étage avec lui. Il avait une gamine, toujours dans les coffrages."),
      l('Père Aimé', "Au deuxième, ça tremblait. Une nuit, plus de gamine, et plus de tremblement."),
      l('Père Aimé', "Il a fait le rapport. Un homme qui sait compter, c'est terrible."),
      l('Isaure', "Je vous ai suivis. Je voulais voir si la porte était aussi petite.") ],
      choix: [
        ch('corde', 'Emmener Isaure', 1.9, 2.8, 'f2_isaure', { torche: -1 },
          l('Isaure', "Je marche derrière. Si je m'arrête, ne me demandez pas pourquoi."), l(A, "Une lampe pour quatre. On fera court.")),
        ch('feu', 'La laisser au feu', 3.7, 2.8, 'f2_seule', { xp: 10 },
          l(H, "Restez au chaud. On vous rapporte sa réponse."), l('Isaure', "J'ai l'habitude d'attendre dehors.")) ] }],
    pied: [
      { si: { d: ['f2_isaure'] }, figurants: [f('villageois', 2.8, 2.0, 'Isaure')], lignes: [
        l('Le brigadier', "Trois. C'est écrit trois."), l('Isaure', "Je ne monte pas. Je rentre."),
        l('Le brigadier', "Il n'y a pas de ligne pour ça."), l('La recrue', "Alors on n'a rien vu, brigadier.") ] },
      { lignes: [ l('Yvonne', "À gauche, vous voyez les briques plus claires ? C'était une petite porte."),
        l('Yvonne', "Ma mère disait qu'une enfant y passait. Le maître l'a bouchée le lendemain."),
        l(H, "Le lendemain de quoi ?"), l('Yvonne', "Elle n'a pas su. Elle m'a dit de ne pas jouer là.") ] }],
    palier1: [
      { si: { d: ['f2_isaure'] }, figurants: [f('villageois', 2.8, 1.0, 'Isaure')], lignes: [
        l('', "Une niche d'un mètre de haut. Un ruban, et un nom : Isaure, huit ans."),
        l(H, "Votre cousine ?"), l('Isaure', "..."), l('Isaure', "Il a bien fait les lettres.") ], choix: F2_NICHE },
      { lignes: [ l('', "Une niche d'un mètre de haut. Un ruban, et un nom : Isaure, huit ans."),
        l(H, "Notre cliente porte le nom d'une morte."), l('@necromancien', "Il n'y a pas de morte ici. J'ai demandé deux fois."),
        l(A, "Il y a une chaise devant. Quelqu'un vient s'asseoir.") ], choix: F2_NICHE }],
    avant1: [
      { si: { d: ['f2_isaure'] }, figurants: [portier, isaure], lignes: [
        l(P, "Vous avez grandi."), l('Isaure', "Tu devais lui dire que j'étais sortie."),
        l(P, "J'allais le dire au matin. Au matin, il avait déjà bâti dessus."),
        l(P, "Depuis, personne ne passe. Comme ça, ce que j'ai dit est vrai."), l('Isaure', "Pousse-toi, mon vieux.") ] },
      { figurants: [portier], lignes: [
        l(P, "Personne ne passe. Personne n'est jamais passé."), l(H, "Jamais ? Et une enfant, il y a trente ans ?"),
        l(P, "J'ai dit au maître : personne. Il a cherché dans les murs, je tenais la lampe."),
        l(P, "Si vous montez, il saura que cette porte s'ouvre.") ] }],
    apres1: [
      { si: { d: ['f2_isaure'] }, figurants: [portierMort, isaure], lignes: [
        l('Isaure', "Il me gardait des noix. Il les cassait dans la serrure."), l('Isaure', "Prenez ce qu'il vous faut. Moi, je regarde ailleurs.") ], choix: F2_CORPS1 },
      { figurants: [portierMort], lignes: [
        l(H, "Il avait plus peur de la question que de nous."), l(A, "Il y a un carnet. Et une caisse, sous le banc.") ], choix: F2_CORPS1 }],
    palier2: [
      { si: { d: ['f2_isaure'] }, figurants: [f('villageois', 2.8, 1.0, 'Isaure')], lignes: [
        l(H, "Vous n'êtes la cousine de personne."),
        l('Isaure', "À vingt ans, on m'a parlé du quatre-vingtième étage. J'ai commencé la lettre."),
        l('Isaure', "À trente, il y en avait deux cents. Ça devenait difficile à tourner."),
        l(A, "Vous vendiez des gaufres."), l('Isaure', "Je vendais des gaufres.") ], pose: 'f2_aveu' },
      { si: { d: ['f2_ouverte', 'f2_niche'] }, lignes: [
        l(H, "« Je ne suis pas dedans. » Et la niche était vide."), l(A, "Un soulier et une gaufre. Il n'a donc jamais rouvert."),
        l(H, "Tu rouvrirais, toi ?"), l(A, "Non. C'est ça qui m'embête.") ] },
      { si: { d: ['f2_ouverte'] }, lignes: [
        l(H, "« Je ne suis pas dedans. » Dedans, c'est le mur."), l(A, "Donc trente ans qu'on noue des rubans devant une niche vide."),
        l(H, "Et elle le savait."), l(A, "Elle a barré deux pages. Elle a essayé.") ] },
      { lignes: [ l('', "La lettre a pris l'humidité. Le cachet bâille."), l(H, "Il s'ouvrira tout seul avant le prochain palier.") ],
        choix: [
          ch('lampe', 'Lire quand même', 1.6, 2.4, 'f2_ouverte', { torche: -1 },
            l('', "« Je ne suis pas dedans. » Tout le reste est barré."), l(H, "La niche du bas. C'est elle qui n'y est pas.")),
          ch('feu', 'Recoller le cachet', 4.0, 2.4, 'f2_close', { xp: 15 },
            l(H, "On nous a payés pour porter."), l(A, "On porte quoi, au juste ?"), l(H, "Justement.")) ] }],
    avant2: [
      { si: { d: ['f2_isaure'] }, figurants: [cloche, isaure], lignes: [
        l(C, "Isaure. C'est mon nom, il est dans mon bronze."), l('Isaure', "C'est le mien."),
        l(C, "Non. Toi, tu es sortie. Moi, je suis restée avec lui."), l(C, "Il me fait sonner pour ne pas t'entendre pleurer."),
        l('Isaure', "Je ne pleurais pas. Je n'étais pas là.") ] },
      { figurants: [cloche], lignes: [
        l(C, "Isaure. On m'a baptisée Isaure."), l(H, "C'est le nom de sa fille."),
        l(C, "Il croit qu'elle appelle, dans le mur. Il me fait sonner par-dessus."),
        l(C, "Ce sont d'autres gens qui appellent. Je ne le lui ai pas dit, il a l'air fatigué.") ] }],
    apres2: [{ figurants: [clocheMorte], lignes: [
      l('', "Le bronze refroidit. Dessus, six lettres et la hauteur d'une enfant de huit ans."),
      l(A, "On entend les murs, maintenant."), l('@pretre', "Laissez-les finir. On les a interrompus trente ans.") ], choix: F2_CORPS2 }],
    palier3: [
      { si: { d: ['f2_isaure', 'f2_gages'] }, figurants: [f('villageois', 2.8, 1.0, 'Isaure')], lignes: [
        l('', "Trois chambres d'adultes. Au bout, une petite, le lit fait."), l('Isaure', "C'est ma couverture."),
        l('Isaure', "Et ça, dans votre sac, c'est la bourse du Portier. Il cousait très mal."), l(H, "Il l'avait mise de côté pour vous."),
        l('Isaure', "Gardez-la. Je voulais juste que vous me le disiez.") ] },
      { si: { d: ['f2_isaure'] }, figurants: [f('villageois', 2.8, 1.0, 'Isaure')], lignes: [
        l('', "Trois chambres d'adultes. Au bout, une petite, le lit fait."), l('Isaure', "C'est ma couverture. Il l'a reprisée."),
        l(H, "On peut encore redescendre."), l('Isaure', "C'est ce que je me suis dit chaque année.") ] },
      { si: { d: ['f2_ruban'] }, lignes: [
        l('', "Une petite chambre, le lit fait. Sur l'oreiller, le ruban de l'an prochain."),
        l(H, "Le même que dans mon sac."), l(A, "Il va remarquer qu'il en manque un.") ] },
      { lignes: [ l('', "Trois chambres d'adultes. Au bout, une petite, le lit fait."),
        l(H, "Un lit d'enfant, et pas un jouet cassé."), l(A, "Il n'a personne à qui demander si c'est la bonne taille.") ] }],
    avant3: [
      { si: { d: ['f2_isaure'] }, figurants: [archi, isaure], lignes: [
        l(X, "Trois. Et une dame. Je n'ai pas prévu de chambre pour la dame."), l('Isaure', "Si. La petite, au bout."),
        l(X, "Vous avez des sourcils que je connais.") ], choix: F2_ELLE },
      { si: { d: ['f2_carnet'] }, figurants: [archi], lignes: [
        l(X, "Ma fille porte cette tour depuis le deuxième étage. Elle avait huit ans."),
        l(H, "Votre portier a noté une sortie, ce soir-là. Neuf heures."),
        l(X, "Il a rayé. C'est donc une erreur. Il était consciencieux."), l(X, "Et cette lettre, c'est pour moi ?") ], choix: F2_SEUL },
      { si: { d: ['f2_efface'] }, figurants: [archi], lignes: [
        l(X, "Elle s'est arrêtée de sonner. J'ai cru que je la perdais encore."), l(X, "Vous avez une lettre. On m'écrit peu."),
        l(X, "Ma fille porte cette tour. Je lui donne de l'aide, un étage après l'autre.") ], choix: F2_SEUL },
      { figurants: [archi], lignes: [
        l(X, "Ma fille porte cette tour depuis le deuxième étage. Elle avait huit ans."),
        l(X, "On n'est pas forte, à huit ans. Je lui ai trouvé de l'aide."),
        l(H, "Trois cent quatre-vingt-dix-huit aides."), l(X, "Elle est très courageuse. Cette lettre, c'est pour moi ?") ], choix: F2_SEUL }],
  },
  finales: [
    { si: { d: ['f2_isaure', 'f2_verite'] }, titre: 'Une minute', lignes: [
      l('Isaure', "Il a dit mon nom, à la fin. Avec un point d'interrogation."), l(H, "Vous avez répondu ?"), l('Isaure', "J'ai dit oui.") ],
      texte: "Isaure lui ferme la main sur le ruban et reste assise une minute, comme convenu. Puis elle demande où sont les outils. Elle ouvre les niches en commençant par le haut, et dit à chacun qui elle est avant de le sortir. Certains la remercient. Une femme la gifle, puis lui demande de continuer. Le soir, l'eau passe sous la petite porte, que quelqu'un a débouchée." },
    { si: { d: ['f2_protege'] }, titre: 'Entre eux deux', lignes: [
      l('Isaure', "Vous m'avez caché la vue."), l(H, "Il tenait un ciseau."), l('Isaure', "Il tenait toujours un ciseau.") ],
      texte: "Vous avez pris le coup, il ne l'a pas vue. Il est mort sans savoir si la dame aux sourcils était une vraie personne. Isaure vous recoud elle-même, avec du fil à gaufrier et des points très serrés. L'eau redescend, on vous porte jusqu'à la guilde. Elle vous écrit chaque hiver une lettre de deux pages. Tout y est barré, sauf la date." },
    { si: { d: ['f2_mensonge'] }, titre: 'Des nouvelles', lignes: [
      l('Isaure', "Qu'est-ce qu'il a dit ?"), l(H, "Merci."), l('Isaure', "Ah. Alors il a bien pris la chose.") ],
      texte: "Il est mort content, au milieu de ses plans, et trois cents personnes ont continué de frapper aux murs. Vous rendez la lettre à Isaure. Elle voit le papier, comprend, et s'en sert pour rallumer son gaufrier. L'eau coule. Au printemps, un maçon reprend le chantier, il a trouvé les carnets du maître : la méthode y est expliquée très clairement, avec l'exemple du deuxième étage." },
    { si: { d: ['f2_verite', 'f2_noms'] }, titre: "L'appel", lignes: [
      l(H, "On a les noms. Tous, dans l'ordre."), l('Isaure', "Lisez. Je reste debout.") ],
      texte: "Au campement, vous lisez les trois cent quatre-vingt-dix-huit noms qui ne sont pas le sien. La lecture dure jusqu'au matin, l'eau arrive vers le deux centième. Des gens répondent présent à la place des leurs. Isaure ne s'assoit pas une fois. Quand vous repliez la liste, elle prend un pic et la tête de la première équipe." },
    { si: { d: ['f2_verite'] }, titre: 'Lettre remise', lignes: [
      l('Isaure', "Il a répondu ?"), l(H, "Il a recompté."), l('Isaure', "Oui. C'est bien lui.") ],
      texte: "Il a tenu la lettre jusqu'au bout, vous n'avez pas pu la reprendre. Isaure écoute votre récit devant le feu et demande seulement s'il avait maigri. L'eau descend le troisième jour. Elle achète tout le bois du campement, pour des étais, avec l'argent des gaufres. Il faudra des années. Elle fait remarquer que c'est elle qui les a prises." },
    { titre: 'Pli non distribué', lignes: [ l('Isaure', "Vous l'avez encore."), l(H, "Il ne l'a pas demandée deux fois.") ],
      texte: "La lettre est redescendue avec vous, un peu tachée. Isaure la range sans la relire. L'eau coule de nouveau et les gens parlent de l'architecte comme d'un fou, ce qui arrange tout le monde. Elle les laisse dire tout l'été. En septembre, elle monte seule jusqu'à la petite niche, avec un marteau." },
  ],
};

// ================================================================ FIL 3
const colas = f('enfant', 2.8, 1.0, 'Colas');
const mahautMur = f('statue', 5.2, 0.8, 'Mahaut', -1);
const F3_PAL1 = [
  ch('corde', "L'attraper", 1.6, 2.8, 'f3_attrape', { blessure: 1 },
    l('Colas', "Lâchez ! Il en a déjà envoyé, des comme vous !"), l(H, "Il m'a mordu jusqu'à l'os."), l(A, "Il est parti par un trou où je ne passe pas la tête.")),
  ch('lampe', 'Lui prêter la lampe', 4.0, 2.8, 'f3_laisse', { torche: -1 },
    l('Colas', "Je vous la rends plus haut. Si vous arrivez plus haut."), l(A, "On vient de donner notre lumière à un voleur d'eau.")),
];
const F3_PAL2 = [
  ch('eau', "Porter son eau", 1.6, 2.8, 'f3_eau', { blessure: 1 },
    l('Colas', "Pas par l'anse, elle casse. Contre le ventre."), l(H, "Tu fais ça toutes les nuits ?"), l('Colas', "Le dimanche, je fais deux voyages.")),
  ch('or', 'Dire qui nous paie', 4.0, 2.8, 'f3_aveu', { or: -15 },
    l(H, "Bastien nous paie pour te ramener. Voilà ta part."), l('Colas', "Il vend mon eau deux pièces le verre. Il peut vous payer."),
    l('Colas', "Vous auriez pu ne pas le dire. C'est noté.")),
];
const F3_CORPS1 = [
  ch('levier', 'Caler la herse', 1.0, 2.8, 'f3_cale', { blessure: 1 },
    l(H, "Une main de haut. Ça lui suffit."), l(A, "Et s'il descend par là pour de bon ?"), l(H, "C'est l'idée.")),
  ch('coffre', 'Fouiller le tablier', 4.6, 2.8, 'f3_fouille', { or: 35 },
    l('', "Des pièces, quatre billes, un dessin : un gros monsieur carré, un petit, la main levée."), l(A, "Laisse au moins les billes.")),
];
const F3_MERE = [
  ch('outils', 'Ouvrir à Mahaut', 3.7, 3.0, 'f3_mahaut', { blessure: 1 },
    l('Mahaut', "Attendez. Dessous, c'est l'école. Faites sortir les petits d'abord."),
    l('', "On frappe trois coups au plancher. Des bancs raclent, on court. Puis vous descellez.")),
  ch('trou', 'Agrandir le trou', 1.3, 3.0, 'f3_trou', { torche: -1 },
    l('Mahaut', "Comme ça, c'est bien. Il pourra passer le bras."), l(H, "On peut faire plus."), l('Mahaut', "Dessous, c'est l'école. Le bras, c'est déjà beaucoup.")),
];
const F3_PAL3 = [
  ch('trou', 'Ramper à sa suite', 1.6, 2.8, 'f3_conduit', { blessure: 1 },
    l(H, "Il y a des marques à la craie. Des flèches, et un bonhomme par virage."), l(A, "Celui-ci tire la langue. C'est qu'on est coincés.")),
  ch('porte', 'Prendre le grand escalier', 4.0, 2.8, 'f3_porte', { xp: 15 },
    l(H, "Qu'il nous entende venir. Il regardera la porte, pas le petit."), l(A, "C'est nous, le bruit. D'accord.")),
];
const F3_FIN = [
  ch('echelle', 'Faire fuir Colas', 1.0, 3.2, 'f3_fuite', { xp: 15 },
    l(H, "Colas, le conduit. Maintenant."), l('Colas', "Et les plans ?"), l(H, "Laisse."), l(X, "Il allait comprendre la page douze. Vous êtes des brutes.")),
  ch('livre', 'Lui lancer les plans', 4.4, 3.2, 'f3_plans', { torche: -1 },
    l(H, "Le rouleau, Colas. Cours, et lis-le."), l(X, "Il manque la fin. Je n'ai jamais osé l'essayer."), l('Colas', "Moi, j'essaierai petit.")),
];

const FIL3 = {
  id: 'enfant', titre: 'Le garçon des conduits', but: "Ramener Colas, neuf ans, à son père Bastien.",
  battements: {
    guilde: [{ lignes: [
      l('Bastien', "Mon fils, Colas. Neuf ans. La tour me l'a pris il y a trois jours."),
      l('Bastien', "Ramenez-le entier. Je paie, et vos nuits sont offertes."),
      l('Nine', "C'est pas son fils. Il dort dans la cave."), l('Bastien', "Nine invente. Elle est seule, la pauvre.") ],
      choix: [
        ch('trou', 'Voir la cave', 1.9, 0.7, 'f3_cave', { or: -10 },
          l('', "Une paillasse d'enfant, un cadenas dehors, douze cruches. Onze sont pleines."), l('Bastien', "Dix pièces la visite. Et ça, c'est de l'eau de pluie."), l(H, "Il n'a pas plu.")),
        ch('or', 'Toucher la moitié', 3.8, 0.7, 'f3_paye', { or: 35 },
          l('Bastien', "Le reste quand il sera là. Tenez-le bien, il glisse."), l(H, "De quelle couleur sont ses yeux ?"), l('Bastien', "Il les baisse.")) ] }],
    campement: [{ lignes: [
      l('Berthe', "Ma cruche du matin, c'est un gamin qui la pose. Il file avant que je dise merci."),
      l(H, "Un petit brun, neuf ans ?"), l('Berthe', "Un petit gris. Il est couvert de plâtre."),
      l('Sabine', "Il ne dort pas ici. Il ne fait que passer, toujours vers le haut.") ],
      choix: [
        ch('table', 'Lui laisser du pain', 1.9, 2.8, 'f3_pain', { or: -10 },
          l(H, "Du pain, sur la cruche vide. Et on s'écarte."), l('Berthe', "Il va croire à un piège."), l(H, "On ne s'écarte pas assez, alors.")),
        ch('corde', 'Tendre une ficelle', 3.7, 2.8, 'f3_piege', { xp: 15 },
          l(A, "Une ficelle, un grelot. On l'entendra passer."), l('Berthe', "C'est haut pour une cheville d'enfant.")) ] }],
    pied: [
      { si: { d: ['f3_piege'] }, lignes: [
        l('', "Un grelot, des jurons d'enfant, puis plus rien."), l('La recrue', "Il vient de filer sous la porte. Il boitait."),
        l('Le brigadier', "Qui ça ?"), l('La recrue', "Un chat, brigadier.") ] },
      { si: { d: ['f3_cave'] }, lignes: [
        l(H, "Le petit qui passe sous la porte, il redescend avec de l'eau ?"),
        l('La recrue', "Une pour la dame, sur un bon signé d'en haut. Douze pour l'auberge, sans bon."),
        l('Le brigadier', "Recrue. On compte par trois, on ne raconte pas.") ] },
      { lignes: [ l(H, "On cherche un enfant."), l('Le brigadier', "Je compte des trois. Un tiers, ça ne se note pas."),
        l('La recrue', "Il passe dessous. Je l'ai vu, je ne l'ai pas écrit.") ] }],
    palier1: [
      { si: { d: ['f3_pain'] }, figurants: [colas], lignes: [
        l('Colas', "C'est vous, le pain ? Il était dur."), l(H, "Tu l'as laissé ?"), l('Colas', "Non."),
        l('Colas', "Bastien n'a pas de fils. Il a une fontaine, et c'est moi.") ], choix: F3_PAL1 },
      { si: { d: ['f3_piege'] }, figurants: [colas], lignes: [
        l('Colas', "J'ai gardé votre ficelle. C'est de la bonne."), l(A, "Et ta cheville ?"), l('Colas', "Elle, c'est de la moins bonne."),
        l('Colas', "Bastien vous a dit que j'étais son fils ? Il le dit à tous ceux qu'il envoie.") ], choix: F3_PAL1 },
      { figurants: [colas], lignes: [
        l('Colas', "Je suis pas perdu. Dites-lui que je suis pas perdu."), l(H, "Ton père t'attend."),
        l('Colas', "Il attend ses cruches. Moi, il me compte pas.") ], choix: F3_PAL1 }],
    avant1: [
      { si: { d: ['f3_attrape'] }, figurants: [portier], lignes: [
        l(P, "Il est passé en pleurant. Il ne pleure jamais, d'habitude il me salue."),
        l(P, "Vous avez du sang sur la manche, et ses dents dedans."), l(H, "On nous a dit de le ramener."),
        l(P, "Le maître m'a dit fermé. Pour vous, je vais l'être.") ] },
      { figurants: [portier], lignes: [
        l(P, "La nuit, je me lève d'une main. Il passe. Je retombe."), l(P, "Le maître a dit fermé. Il n'a pas dit jusqu'en bas."),
        l(H, "On ne lui veut pas de mal."), l(P, "L'aubergiste non plus n'en voulait pas. Il a mis un cadenas.") ] }],
    apres1: [{ figurants: [portierMort], lignes: [
      l('', "La herse retombe derrière lui. Jusqu'en bas, cette fois."),
      l(H, "Il n'y a plus personne pour la lever la nuit."), l('@chevalier', "Onze ans de garde, et je n'ai jamais triché d'une main.") ], choix: F3_CORPS1 }],
    palier2: [
      { si: { d: ['f3_laisse'] }, figurants: [colas], lignes: [
        l('Colas', "Votre lampe. J'ai remis de l'huile, elle fumait."),
        l('Colas', "Ma mère est derrière la Cloche, dans le mur. Il y a un trou grand comme ça."),
        l('Colas', "Je lui passe de l'eau, elle me passe des histoires. Des fois la même.") ], choix: F3_PAL2 },
      { si: { d: ['f3_attrape', 'f3_fouille'] }, figurants: [f('enfant', 5.2, 0.8, 'Colas', -1)], lignes: [
        l('Colas', "Restez là-bas. Vos poches font un bruit de billes. Je les avais données au Portier."), l(H, "Il les avait gardées."),
        l('Colas', "Il est où ?"), l(H, "..."), l('Colas', "Ma mère est derrière la Cloche, dans le mur. Elle, vous la laissez.") ], choix: F3_PAL2 },
      { si: { d: ['f3_attrape'] }, figurants: [f('enfant', 5.2, 0.8, 'Colas', -1)], lignes: [
        l('Colas', "Restez là-bas. D'ici, je peux sauter."), l(H, "Elle est pour qui, cette cruche ?"),
        l('Colas', "Pour ma mère. Elle est dans le mur, elle peut pas venir la chercher."), l(A, "On va s'asseoir. Tu vois, on s'assoit.") ], choix: F3_PAL2 }, 
      { figurants: [colas], lignes: [ l('Colas', "Encore vous. J'ai de l'eau à livrer, moi."), l(H, "À qui, ici ?"),
        l('Colas', "À ma mère. Elle est dans le mur, derrière la Cloche.") ], choix: F3_PAL2 }],
    avant2: [
      { si: { d: ['f3_eau'] }, figurants: [cloche, mahautMur], lignes: [
        l('Mahaut', "Colas ? Tu marches lourd, ce soir."), l(H, "C'est nous qui portons. Il souffle un peu."),
        l(C, "Cent respirations, c'est le temps du grand conduit. Je sonne pour qu'on ne l'entende pas."),
        l(C, "Si vous ouvrez ce mur, il ne viendra plus."), l(H, "C'est ce qu'on espère."), ] },
      { figurants: [cloche, mahautMur], lignes: [
        l(C, "Je sonne quand il rampe. Quand je me tais, le maître l'entend."), l(H, "Et la femme, derrière ?"),
        l(C, "Elle parle entre deux coups. J'écoute les histoires, moi aussi."),
        l(C, "Vous allez la sortir et je resterai avec le bruit. Non.") ] }],
    apres2: [{ figurants: [clocheMorte, mahautMur], lignes: [
      l('Mahaut', "Il a mangé ?"), l(H, "Oui."), l('Mahaut', "Il dit toujours oui aussi. On ne ment pas mieux, chez les grands."),
      l('Mahaut', "Quatre ans que je tiens ce plafond. Je sais ce qu'il y a dessus, et dessous.") ], choix: F3_MERE }],
    palier3: [
      { si: { d: ['f3_mahaut'] }, figurants: [f('villageois', 2.8, 1.0, 'Mahaut', 1, 'assis')], lignes: [
        l('Mahaut', "Ses souliers. Il les range quand il a peur."), l(H, "Il est monté seul ?"),
        l('Mahaut', "Sans la Cloche, on l'a entendu. Ou il est allé demander quelque chose. C'est son genre."),
        l('Mahaut', "Je ne peux pas courir. Vous, si.") ], choix: F3_PAL3 },
      { si: { d: ['f3_aveu'] }, lignes: [
        l('', "Deux souliers bien rangés, et un mot sous le gauche."),
        l(H, "« Je vais voir le monsieur du haut. Vous, vous dites les choses, alors je vous le dis. »"),
        l(A, "Il a signé. Avec un bonhomme.") ], choix: F3_PAL3 },
      { si: { d: ['f3_cale'] }, lignes: [
        l('', "Deux souliers d'enfant, bien rangés devant une grille. Un caillou la tient levée d'une main."),
        l(H, "Il a calé la sienne aussi."), l(A, "Il a regardé comment on faisait. Il nous laisse un passage.") ], choix: F3_PAL3 },
      { lignes: [ l('', "Deux souliers d'enfant, bien rangés devant une grille."),
        l(H, "La Cloche s'est tue. On l'a entendu ramper."), l(A, "Donc c'est nous.") ], choix: F3_PAL3 }],
    avant3: [
      { si: { d: ['f3_conduit'] }, figurants: [archi, f('enfant', 5.0, 1.1, 'Colas', -1)], lignes: [
        l('Colas', "Vous êtes passés par le virage qui tire la langue ?"),
        l(X, "Je ne le mure pas. Il est venu me demander comment ça tient. Personne ne demande."),
        l('Colas', "Il dit qu'avec des arcs, on n'a besoin de personne dedans. Il a jamais essayé."),
        l(X, "Si je me trompe, quatre cents étages tombent. Alors j'en ajoute un.") ], choix: F3_FIN },
      { figurants: [archi, f('enfant', 5.0, 1.1, 'Colas', -1)], lignes: [
        l(X, "Moins fort, il calcule."), l(H, "Colas, viens ici."), l('Colas', "Il dit qu'avec des arcs, on n'a besoin de personne dedans."),
        l('Colas', "J'ai demandé pourquoi il le fait pas. Il a pas répondu."),
        l(X, "Il prendra la suite. Vous trois, vous tiendrez le temps qu'il apprenne.") ], choix: F3_FIN }],
  },
  finales: [
    { si: { d: ['f3_mahaut', 'f3_plans'] }, titre: 'Essayer petit', lignes: [
      l('Colas', "J'en ai fait un. Montez dessus."), l('Mahaut', "Il a mangé, au moins ?") ],
      texte: "Colas construit son premier arc dans la cour de la guilde, avec des briques et une cruche pour le milieu. Il tombe onze fois. Au douzième, Mahaut monte dessus, et il tient. On en fait d'autres, plus grands, là-haut, et on sort un muré par arc fini. Bastien vend de l'eau que tout le monde a gratuitement. Il ne comprend pas ce qui ne marche plus." },
    { si: { d: ['f3_mahaut'] }, titre: 'Pieds nus', lignes: [
      l('Mahaut', "Tes souliers."), l('Colas', "Ils font du bruit."), l('Mahaut', "Justement.") ],
      texte: "Ils redescendent tous les deux, elle par l'escalier, lui par les conduits, par habitude. Il l'attend à chaque palier. L'école a perdu son plancher et fait classe dans l'escalier. Bastien réclame son dû, Mahaut lui demande de répéter, il ne répète pas. Les plans sont restés en haut, il y manque toujours la fin. Les autres murés attendent qu'on trouve une autre idée." },
    { si: { d: ['f3_aveu', 'f3_plans'] }, titre: 'La dernière page', lignes: [
      l('Colas', "Il manque la fin."), l(H, "Il n'a jamais osé."), l('Colas', "C'est pas dur, il faut juste quelqu'un en bas qui regarde.") ],
      texte: "Colas a étalé les plans sur le comptoir de la guilde, et Odile a déplacé son registre. Il parle aux maçons comme à des collègues, debout sur une caisse. Trois d'entre eux rient. Les autres prennent des notes. L'eau coule dans la cour pendant qu'il explique où est sa mère, et combien il faudra de briques." },
    { si: { d: ['f3_trou', 'f3_plans'] }, titre: 'Le bras', lignes: [
      l('Colas', "Page douze, il s'est trompé. Regarde."), l('Mahaut', "Tiens-la plus près, je n'ai qu'un œil au trou.") ],
      texte: "Colas a cloué une planche devant le trou et il travaille là. Il lit les plans à voix haute, sa mère lui tient la lampe du bout du bras. Elle connaît le poids du plafond mieux que personne, elle corrige les chiffres. L'eau coule en bas, il n'a plus de cruche à porter. Le premier arc sera pour l'école. Le deuxième, ils n'en parlent pas encore." },
    { si: { d: ['f3_paye', 'f3_fuite'] }, titre: 'Rendu entier', lignes: [
      l('Bastien', "Et le petit ?"), l(H, "Il glisse. Vous aviez prévenu.") ],
      texte: "Bastien garde la seconde moitié, vous gardez la première. L'eau est revenue et ses verres propres n'intéressent personne. Colas ne se montre pas. Une cruche apparaît chaque matin chez Berthe, qui n'en a plus besoin et qui la vide dans un pot de fleurs. Certaines nuits, on entend ramper vers la Cloche. Vous avez dit à Bastien que c'étaient des rats." },
    { titre: 'Pas perdu', lignes: [
      l('Colas', "Vous direz à Bastien que je suis pas perdu."), l(H, "On lui dira que toi, tu sais où tu es.") ],
      texte: "Vous rentrez sans l'enfant et vous le dites tel quel. Bastien crie, Nine lui répond de compter ses cruches. L'eau revient par les tuyaux et la cave de l'auberge perd son cadenas, personne ne sait qui. Là-haut, une main passe par un trou et une autre la prend. Vous avez laissé une échelle, à la taille du petit." },
  ],
};

export const FILS = [FIL1, FIL2, FIL3];

export const JOURNAL_FILS = {
  f1_lu: "Dans le registre d'Odile, vos trois noms étaient écrits avant votre arrivée.",
  f1_avance: "Vous avez signé le reçu d'Odile sans déplier le bas.",
  f1_matthieu: "Matthieu vous a raconté la corde qu'il n'est jamais allé chercher.",
  f1_plaque: "Vous avez pris la plaque de Matthieu, qui préférait passer pour mort.",
  f1_plaques: "Vous avez décloué cinquante-six plaques et laissé de l'huile pour les porter.",
  f1_noms: "Vous avez recopié cinquante-six noms sur le mur des Basses Portes.",
  f1_preuve: "Sur le Portier, vous avez trouvé dix-neuf bordereaux : trois grimpeurs contre un tonneau.",
  f1_porte: "Vous avez relevé la herse derrière vous, et le campement est monté.",
  f1_yvonne: "Le mur a gardé Yvonne. On n'a retrouvé que son livre.",
  f1_rose: "Vous avez sorti Rose du mur, et l'étage est descendu d'un doigt.",
  f1_marque: "Vous avez marqué la place de Rose, en promettant de revenir.",
  f1_lettre: "Vous avez gardé la lettre d'Odile et ses deux cents enfants.",
  f1_brulee: "Vous avez brûlé la lettre d'Odile. Le chiffre est resté.",
  f1_signe: "Vous avez signé pour qu'une autre cordée prenne votre place.",
  f1_refus: "Vous avez refusé de vendre la cordée suivante.",
  f2_ouverte: "Vous avez lu la lettre : « Je ne suis pas dedans. »",
  f2_payes: "Vous avez pris l'or d'Isaure et laissé le cachet fermé.",
  f2_isaure: "Isaure est montée avec vous, quelques marches derrière.",
  f2_seule: "Isaure est restée au feu, à attendre une réponse.",
  f2_niche: "Vous avez ouvert la niche de l'enfant : un soulier, personne.",
  f2_ruban: "Vous avez pris le ruban que quelqu'un changeait tous les ans.",
  f2_carnet: "Le carnet du Portier disait que la petite était sortie. C'était rayé.",
  f2_gages: "Vous avez pris les gages que le Portier gardait pour la petite.",
  f2_aveu: "Isaure a avoué qu'elle savait, depuis le quatre-vingtième étage.",
  f2_close: "Vous avez recollé le cachet, par principe ou par prudence.",
  f2_noms: "Vous avez écouté les trois cent quatre-vingt-dix-huit noms du mur.",
  f2_efface: "Vous avez limé le nom d'Isaure sur le bronze de la Cloche.",
  f2_verite: "L'architecte a appris que sa fille n'avait jamais été dans le mur.",
  f2_mensonge: "Vous avez dit à l'architecte que sa fille tenait bon.",
  f2_protege: "Vous vous êtes mis entre Isaure et son père.",
  f3_cave: "Dans la cave de Bastien, il y avait une paillasse, un cadenas et onze cruches pleines.",
  f3_paye: "Vous avez touché la moitié du prix de l'enfant.",
  f3_pain: "Vous avez laissé du pain sur la cruche. Il a été mangé.",
  f3_piege: "Vous avez tendu une ficelle, et l'enfant s'y est tordu la cheville.",
  f3_attrape: "Vous avez voulu attraper Colas. Il a mordu.",
  f3_laisse: "Vous avez prêté votre lampe à Colas, qui l'a rendue pleine.",
  f3_cale: "Vous avez calé la herse à une main du sol, comme faisait le Portier.",
  f3_fouille: "Vous avez pris les pièces du Portier, et trouvé le dessin d'un enfant.",
  f3_eau: "Vous avez porté la cruche de Colas jusqu'au mur de sa mère.",
  f3_aveu: "Vous avez dit à Colas qui vous payait, et combien.",
  f3_mahaut: "Vous avez sorti Mahaut du mur, une fois l'école vidée.",
  f3_trou: "Vous avez élargi le trou, assez pour qu'un bras y passe.",
  f3_conduit: "Vous avez suivi les flèches à la craie dans les conduits.",
  f3_porte: "Vous avez fait du bruit dans le grand escalier pour couvrir l'enfant.",
  f3_fuite: "Vous avez fait fuir Colas. Les plans sont restés.",
  f3_plans: "Colas s'est sauvé avec les plans, moins la dernière page.",
};
