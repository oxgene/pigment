// donjon.js : objets, événements, carte, compositions, butin, textes.
// Tout ce qui dépend d'une graine est entier et identique sur chaque téléphone.

function alea(graine) {
  let a = graine | 0;
  const f = () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.n = (k) => Math.floor(f() * k);
  f.un = (l) => l[f.n(l.length)];
  f.melange = (l) => {
    const m = l.slice();
    for (let i = m.length - 1; i > 0; i--) { const j = f.n(i + 1); const x = m[i]; m[i] = m[j]; m[j] = x; }
    return m;
  };
  return f;
}
function mele(graine, ...n) {
  let h = graine | 0;
  for (const v of n) h = Math.imul(h ^ (v + 0x9E37), 0x5BD1E995) ^ (h >>> 13);
  return h | 0;
}
function hache(s) { let h = 7; for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0; return h; }

// ---------------------------------------------------------------- OBJETS
const LIB = {
  pv: ['PV', ''], pvPct: ['PV', ' %'], atk: ['attaque', ''], atkPct: ['attaque', ' %'], mag: ['puissance des sorts', ' %'],
  arm: ['armure', ''], res: ['résistance', ''], vit: ["vitesse d'attaque", ' %'], crit: ['chance de critique', ' %'],
  critDeg: ['dégâts critiques', ' %'], vol: ['vol de vie', ' %'], mana: ['mana de départ', ''], regenMana: ['mana par seconde', ''],
  soin: ['soins donnés', ' %'], portee: ['portée', ''], esquive: ['esquive', ' %'], epines: ['dégâts renvoyés', ''],
  invoc: ['force des invocations', ' %'], degBoss: ['dégâts aux boss', ' %'],
};
const LIB_EFFET = {
  brulure: 'Les attaques brûlent la cible.', gel: 'Les attaques peuvent geler la cible.', saignement: 'Les attaques font saigner.',
  ricochet: 'Les attaques rebondissent sur un ennemi proche.', second_souffle: 'Une fois par combat, revient à 30 % de ses PV.',
  egide: 'Un bouclier se lève à mi-vie.', explosion_mort: 'Les ennemis tués explosent.', double_sort: '25 % de chances de relancer le sort.',
  vie_partagee: "Quand un héros va mourir, les deux autres perdent 22 % de leurs PV et il reste debout. Sans effet si l'un d'eux est sous 15 %. Attente : 6 s.",
};
function phraseMods(m) {
  const p = [];
  for (const k in m) {
    if (k === 'equipe') p.push('équipe : ' + phraseMods(m[k]));
    else if (k === 'bouclier') p.push('bouclier de ' + m[k] + ' % des PV au début');
    else if (k === 'executer') p.push('achève sous ' + m[k] + ' % de PV');
    else p.push((m[k] > 0 ? '+' : '−') + String(Math.abs(m[k])).replace('.', ',') + LIB[k][1] + ' ' + LIB[k][0]);
  }
  return p.join(', ');
}
// [id, nom, type, rareté, prix, mods, effet, lore]
const L = [
  ['pic', 'Pic de carrier', 'arme', 1, 35, { atk: 6 }, 0, "Le manche porte les pouces de trois générations."],
  ['couteau_corde', 'Couteau de cordiste', 'arme', 1, 35, { vit: 12, crit: 4 }, 0, "On ne le sort que pour couper la corde d'un autre."],
  ['baton_craie', 'Bâton de craie', 'arme', 1, 35, { mag: 15 }, 0, "Les arpenteurs marquaient les murs qui avaient bougé."],
  ['perche', 'Perche de puisatier', 'arme', 1, 45, { portee: 1, atk: 3 }, 0, "Six coudées, pour toucher l'eau sans se pencher."],
  ['crochet', 'Crochet de boucher', 'arme', 1, 40, { atk: 5 }, 'saignement', "La boucherie du neuvième palier a fermé faute de bêtes."],
  ['masse_pont', 'Masse de pontier', 'arme', 2, 70, { atkPct: 24, vit: -10 }, 0, "Elle servait à enfoncer les coins sous les passerelles."],
  ['lampe_huile', "Lampe à longue mèche", 'arme', 2, 75, { mag: 14 }, 'brulure', "L'huile vient d'en bas, elle coûte plus cher à chaque étage."],
  ['aiguille_glace', 'Aiguille de citerne', 'arme', 2, 75, { vit: 10 }, 'gel', "Taillée dans une glace qui n'a pas vu le jour depuis sa naissance."],
  ['fronde', 'Fronde de guetteur', 'arme', 2, 75, { atk: 6, portee: 1 }, 'ricochet', "Dans un puits, une pierre touche toujours plusieurs murs."],
  ['ciseau', 'Ciseau de sculpteur', 'arme', 2, 70, { crit: 14, critDeg: 25 }, 0, "Il a gravé quatre cents noms, puis le sien."],
  ['scie_os', 'Scie du rebouteux', 'arme', 2, 70, { vol: 12, atk: 5, soin: -20 }, 'saignement', "Elle a sauvé des gens, elle ne sait pas lesquels."],
  ['lame_registre', 'Coupe-papier du Registre', 'arme', 3, 120, { atkPct: 18, executer: 12 }, 0, "Les copistes rayaient les morts avec la pointe."],
  ['marteau_cle', 'Marteau de clef de voûte', 'arme', 3, 125, { atkPct: 30, degBoss: 25, esquive: -10 }, 0, "Un coup juste et l'étage tient, un coup faux et il descend."],
  ['plume_noire', 'Plume au noir de four', 'arme', 3, 125, { mag: 28, pvPct: -12 }, 'double_sort', "Ce qu'elle écrit arrive parfois deux fois."],

  ['tablier', 'Tablier de forge', 'armure', 1, 35, { arm: 8 }, 0, "Les brûlures dessinent encore l'atelier."],
  ['manteau_feutre', 'Manteau de feutre', 'armure', 1, 35, { pv: 60 }, 0, "Cousu pour quelqu'un de plus grand."],
  ['cape_suie', 'Cape de ramoneur', 'armure', 1, 35, { esquive: 8 }, 0, "Le mur et la cape ont la même couleur."],
  ['robe_lin', 'Robe de lin gris', 'armure', 1, 40, { res: 10, mana: 10 }, 0, "Les veilleuses la portaient la nuit des naissances."],
  ['gants_corde', 'Gants de cordiste', 'armure', 1, 35, { vit: 8, arm: 4 }, 0, "Le cuir a pris le pli de la corde."],
  ['plastron_porte', 'Plastron de porte', 'armure', 2, 75, { arm: 16, pv: 50, vit: -10 }, 0, "Un battant scié en deux, on voit encore la serrure."],
  ['cotte_clous', 'Cotte à clous', 'armure', 2, 70, { arm: 8, epines: 8 }, 0, "Les clous sont dedans aussi, un peu plus courts."],
  ['masque_plongeur', 'Masque de scaphandre', 'armure', 2, 75, { res: 14, regenMana: 1 }, 0, "La vitre garde la buée du dernier souffle."],
  ['ceinture_etai', "Ceinture d'étayeur", 'armure', 2, 80, { pvPct: 10 }, 'egide', "On s'accroche à l'étai, l'étai s'accroche à vous."],
  ['bottes_vide', 'Bottes sans semelle', 'armure', 2, 70, { esquive: 14, vit: 8, arm: -6 }, 0, "Les enfants des corniches marchent pieds nus, les vieux aussi."],
  ['chape_plomb', 'Chape de plomb', 'armure', 2, 65, { arm: 14, res: 14, vit: -15 }, 0, "Il faut quelqu'un pour vous aider à la mettre."],
  ['linceul', 'Linceul plié', 'armure', 3, 130, { res: 8 }, 'second_souffle', "Il a déjà servi, la personne l'a rendu."],
  ['cuirasse_pilier', 'Cuirasse de pilier', 'armure', 3, 125, { bouclier: 20, arm: 12, equipe: { arm: 5 } }, 0, "Taillée dans une colonne qui portait encore quelque chose."],
  ['peau_ecorchee', 'Peau de parchemin', 'armure', 3, 120, { mag: 24, vol: 8, arm: -10 }, 0, "Quelqu'un a écrit son nom à l'intérieur pour le retrouver."],

  ['pain_sel', 'Pain de sel', 'relique', 1, 30, { pv: 35, equipe: { pv: 15 } }, 0, "Partagé sur le seuil, il oblige celui qui le reçoit."],
  ['fil_plomb', 'Fil à plomb', 'relique', 1, 35, { crit: 9 }, 0, "Depuis quarante jours, il penche."],
  ['fiole_eau', "Fiole d'eau claire", 'relique', 1, 35, { soin: 18 }, 0, "Une journée de travail au marché des Basses Portes."],
  ['os_grave', 'Osselets gravés', 'relique', 1, 40, { invoc: 22 }, 0, "Un prénom par osselet, on les lance pour choisir un parrain."],
  ['clochette', 'Clochette sans battant', 'relique', 1, 35, { mana: 20 }, 0, "On l'agite quand même, par politesse."],
  ['cle_rouillee', 'Trousseau du palier', 'relique', 2, 70, { equipe: { arm: 4, res: 4 } }, 0, "Trente clefs, et plus une seule serrure."],
  ['lanterne_sourde', 'Lanterne sourde', 'relique', 2, 75, { equipe: { crit: 5 } }, 0, "Elle éclaire ce qu'on lui montre, rien d'autre."],
  ['sang_brique', 'Brique rouge', 'relique', 2, 75, { atkPct: 10 }, 'explosion_mort', "Il y en a une par étage, personne ne sait qui les pose."],
  ['coeur_citerne', 'Bouchon de citerne', 'relique', 2, 80, { regenMana: 2 }, 0, "Celui qui l'a ôté savait nager, dit-on."],
  ['dent', "Dent du dernier-né", 'relique', 2, 70, { vol: 8, pv: 30 }, 0, "Sa mère vous l'a donnée pour qu'elle voie le haut."],
  ['contrat', 'Contrat de maçon', 'relique', 2, 60, { atkPct: 28, pvPct: -18 }, 0, "La dernière clause est écrite plus petit."],
  ['oeil_verre', "Œil de verre d'arpenteur", 'relique', 3, 120, { portee: 1, crit: 12 }, 'ricochet', "Il voit les angles, pas les gens."],
  ['mortier', 'Poignée de mortier frais', 'relique', 3, 125, { pvPct: 14, equipe: { pvPct: 6 } }, 'egide', "Il ne sèche pas tant qu'on le tient."],
  ['page_arrachee', 'Page arrachée du Registre', 'relique', 3, 130, { mag: 16, equipe: { mag: 8 } }, 'double_sort', "Vos trois noms y sont déjà, l'encre est vieille."],
  // ne se trouve que dans l'histoire, jamais au butin ni au marché
  ['talisman', 'Talisman de vie partagée', 'relique', 3, 150, {}, 'vie_partagee', "Trois mèches de cheveux dans un seul nœud, il serre quand l'un de vous tombe.", true],
];
export const OBJETS = {};
for (const [id0, nom, type, rarete, prix, mods, effet, lore, trouve] of L) {
  const id = id0;
  let desc = phraseMods(mods); desc = desc.charAt(0).toUpperCase() + desc.slice(1) + (desc ? '.' : '');
  const o = { id, nom, type, rarete, desc, lore, prix, mods };
  if (effet) { o.effet = effet; o.desc = (o.desc + ' ' + LIB_EFFET[effet]).trim(); }
  if (trouve) o.trouve = true;
  OBJETS[id] = o;
}

// ------------------------------------------------------------ ÉVÉNEMENTS
// Trame : 1. l'eau ne descend plus et les portes sont closes sur ordre écrit.
// 2. l'eau est retenue, la cloche couvre les voix des gens murés.
// 3. l'architecte mure un vivant par étage. Il lui en faut trois pour le dernier,
//    et il a coupé l'eau pour que les plus solides montent d'eux-mêmes.
const ch = (texte, reussite, gains) => ({ texte, reussite: { texte: reussite, gains } });
const te = (texte, stat, dd, rt, rg, et, eg) => ({ texte, test: { stat, dd }, reussite: { texte: rt, gains: rg }, echec: { texte: et, gains: eg } });

export const EVENEMENTS = [
  // ---- toutes strates
  { id: 'maison_fenetre', strate: 0, titre: 'Une fenêtre allumée', texte: "Une maison est creusée dans le mur, porte peinte, linge au fil. Une femme vous regarde passer. Sur sa table, quatre bols et une seule chaise.", choix: [
    ch('Accepter le repas', "La soupe est claire. Elle ne demande rien, elle compte vos cuillerées.", { blessure: -1 }),
    te('Demander qui manque', 'CHA', 12, "Son mari et ses fils sont montés porter une plainte. Elle vous donne la veste de l'aîné.", { objet: 1, xp: 15 }, "Elle reprend les bols et souffle la lampe.", { torche: -1 }),
    ch('Laisser des pièces et partir', "Elle les range dans un pot où il y en a déjà beaucoup.", { or: -10, xp: 30 }) ] },
  { id: 'passerelle', strate: 0, titre: 'La passerelle coupée', texte: "Douze planches, puis neuf mètres de vide. Une corde pend de l'autre bord. En bas, rien ne renvoie la lumière.", choix: [
    te('Sauter jusqu\'à la corde', 'DEX', 13, "La corde tient. De l'autre côté, un sac attendait son propriétaire.", { or: 35, xp: 20 }, "La corde tient, l'épaule non.", { blessureUn: 1, xp: 15 }),
    te('Arracher une porte et la jeter en travers', 'FOR', 12, "La porte fait un bon pont. Quelqu'un avait caché une bourse dans le chambranle.", { or: 25 }, "La porte tombe. Vous comptez jusqu'à vingt sans l'entendre toucher.", { torche: -1 }),
    ch('Faire le tour par les conduits', "Trois heures à quatre pattes. L'huile baisse.", { torche: -1, xp: 10 }) ] },
  { id: 'colporteur', strate: 0, titre: 'Le colporteur assis', texte: "Un colporteur est assis contre son ballot, jambes tendues. Il est né sur ce palier et n'en a jamais quitté le couloir. Il ne sent plus ses pieds.", choix: [
    te('Soigner ses jambes', 'SAG', 12, "La chaleur revient. Il ouvre le ballot et vous laisse choisir.", { objet: 2 }, "Il vous remercie quand même et vous donne sa lampe. Il n'en aura plus besoin.", { torche: 1 }),
    ch('Acheter son stock à bas prix', "Il accepte trop vite.", { or: -25, objet: 2 }),
    ch('Prendre le ballot', "Il ne crie pas. Il dit seulement vos noms, pour les retenir.", { or: 40, blessureUn: 1 }) ] },
  { id: 'dormeurs', strate: 0, titre: 'Trois places au feu', texte: "Un feu brûle devant trois couvertures dépliées. Elles sont à vos tailles. Aucune trace de pas dans la poussière.", choix: [
    ch('Dormir', "Vous dormez bien. Au réveil, il manque de l'argent et le feu est plus grand.", { blessure: -1, or: -20 }),
    te('Veiller en faisant semblant de dormir', 'SAG', 14, "Une main d'enfant sort du mur. Elle pose un objet et reprend sa place.", { objet: 2, xp: 20 }, "Vous vous endormez pour de bon. On vous réveille avec un couteau.", { combat: true, or: 20 }),
    ch('Prendre les braises et partir', "Les couvertures se replient derrière vous.", { torche: 1 }) ] },
  { id: 'puits_paris', strate: 0, titre: 'Le jeu du puits', texte: "Quatre vieux jettent des cailloux dans un puits et parient sur le temps de chute. Aucun n'a encore entendu le fond. Ils jouent depuis l'enfance.", choix: [
    te('Parier sur un calcul', 'INT', 13, "Vous annoncez le mur, pas le fond. Le choc arrive au compte dit.", { or: 45 }, "Le caillou tombe encore quand vous payez.", { or: -25 }),
    te('Bluffer', 'CHA', 11, "Vous décrivez le fond comme si vous en veniez. Ils paient pour la suite.", { or: 25, xp: 15 }, "Le plus vieux en vient, lui. Il ne rit pas.", { or: -15 }),
    ch('Écouter avec eux', "Au bout d'une heure, vous entendez de l'eau. Elle coule vers le haut.", { xp: 40, torche: -1 }) ] },
  { id: 'cache_mur', strate: 0, titre: 'La brique rouge', texte: "Une seule brique rouge dans un mur gris. Le joint est encore humide. En posant la main dessus, on sent un battement, ou le sien.", choix: [
    te('Desceller la brique', 'FOR', 14, "Derrière, une niche et ce que quelqu'un avait emporté avec lui.", { objet: 3, blessureUn: 1 }, "Le mur se resserre d'un doigt. Vous retirez la main à temps, presque.", { blessureUn: 1, xp: 20 }),
    te('Lire les marques du joint', 'INT', 12, "Ce sont des repères de pose. Ils indiquent les couloirs de service.", { carte: true, xp: 20 }, "Les marques changent quand on les relit.", { torche: -1 }),
    ch('Frapper trois coups', "Trois coups répondent. Vous repartez sans parler.", { xp: 35 }) ] },
  // ---- strate 1
  { id: 'file_eau', strate: 1, titre: 'La file des seaux', texte: "Deux cents personnes attendent devant une fontaine sèche. Certaines ont gardé leur place depuis quarante jours. Un sergent vend des tickets numérotés.", choix: [
    te('Dénoncer la vente', 'CHA', 13, "La file se retourne d'un bloc. On vous rend l'argent de tout le monde, vous en gardez un peu.", { or: 40, xp: 20 }, "Le sergent a des cousins dans la file.", { combat: true, or: 25 }),
    ch('Acheter trois tickets', "Au dos du ticket, un plan de service que personne n'avait retourné.", { or: -20, carte: true }),
    ch('Donner votre eau', "Elle fait dix gorgées. On vous donne ce qu'on a.", { blessureUn: 1, objet: 2 }) ] },
  { id: 'scribe_portes', strate: 1, titre: "L'ordre affiché", texte: "Un avis est cloué sur la porte : fermeture des passages, par décision du haut. La date est celle de demain. Un scribe en recopie un autre, langue tirée.", choix: [
    te('Relever les fautes de l\'ordre', 'INT', 12, "La signature est un tampon : un compas ouvert. Le scribe vous laisse emporter le modèle.", { objet: 1, xp: 25 }, "Il n'y a pas de faute. Il y a vos noms, dans la marge.", { xp: 15, torche: -1 }),
    te('Prendre le tampon', 'DEX', 13, "Un laissez-passer se vend bien aux Basses Portes.", { or: 45 }, "Le scribe sonne. Il a l'air soulagé.", { combat: true, or: 15 }) ] },
  { id: 'ecole', strate: 1, titre: "L'école du palier", texte: "Onze enfants récitent le nombre des étages connus. Ils s'arrêtent à trois cent douze. La maîtresse vous demande si c'est encore juste.", choix: [
    ch('Répondre que oui', "Ils notent. La maîtresse vous remet la lampe de la classe.", { torche: 1 }),
    ch('Répondre que vous ne savez pas', "Un enfant lève la main : son père pose des étages, il dit qu'on a dépassé quatre cents.", { xp: 35 }),
    te('Leur apprendre à tomber sans se casser', 'DEX', 11, "Le plus petit y arrive avant vous. Vous avez appris aussi.", { stat: { DEX: 1 } }, "Vous leur montrez surtout comment on se casse.", { blessureUn: 1, xp: 20 }) ] },
  { id: 'porteurs_greve', strate: 1, titre: 'La grève des hottes', texte: "Des porteurs barrent l'escalier, hottes retournées. On leur demande de monter des pierres et plus personne ne redescend payer. Leur chef a une main dans le plâtre.", choix: [
    te('Porter une hotte jusqu\'au relais', 'CON', 13, "Cent marches. Ils vous regardent autrement, et vos jambes aussi.", { stat: { CON: 1 }, or: 15 }, "Vous lâchez à la quatre-vingtième. Ils vous paient les quatre-vingts.", { or: 20, blessureUn: 1 }),
    ch('Verser à la caisse', "Ils écartent les hottes et vous donnent un outil de rechange.", { or: -25, objet: 2 }),
    ch('Forcer le passage', "Ce sont des gens fatigués. Ils frappent fort quand même.", { combat: true, or: 30 }) ] },
  { id: 'sage_femme', strate: 1, titre: 'Une naissance', texte: "Une sage-femme sort d'une porte basse, manches relevées. Il lui faut de la lumière et des mains. La coutume veut que l'enfant soit inscrit au Registre avant l'aube.", choix: [
    ch('Tenir la lampe', "C'est une fille. On vous demande un prénom, puis on vous sert à boire.", { torche: -1, blessure: -1, xp: 20 }),
    te('L\'aider vraiment', 'SAG', 13, "La mère et l'enfant respirent. La sage-femme vous montre un geste à retenir.", { stat: { SAG: 1 } }, "L'enfant va bien. La mère ne se lèvera plus. On vous paie, vous prenez.", { or: 25, xp: 25 }),
    ch('Conseiller de ne pas l\'inscrire', "La mère vous donne le bijou prévu pour le greffier.", { objet: 1, xp: 15 }) ] },
  { id: 'cage', strate: 1, titre: 'Le monte-charge', texte: "Une cage de fer attend au bout d'un treuil. Le treuilleur jure qu'elle porte trois personnes, à condition qu'elles se détestent peu. Le câble a des nœuds.", choix: [
    ch('Monter dans la cage', "Elle s'arrête entre deux étages. Vous finissez par la chaîne, avec l'avance prise.", { carte: true, blessureUn: 1 }),
    te('Réparer le câble', 'INT', 12, "Une épissure propre. Le treuilleur paie en pièces lourdes.", { or: 40 }, "Le câble lâche à vide. Le treuilleur vous présente la facture.", { or: -20, xp: 15 }) ] },
  // ---- strate 2
  { id: 'vanne', strate: 2, titre: 'La grande vanne', texte: "L'eau de toute la tour est là, derrière une porte de bronze. Le volant a été scellé avec un ruban au compas. En dessous, on meurt de soif.", choix: [
    te('Forcer le volant', 'FOR', 15, "Un quart de tour. Un filet descend, c'est plus que rien. Vos bras s'en souviendront.", { stat: { FOR: 1 }, xp: 30 }, "Le volant cède et part dans l'eau. Le courant vous jette contre le mur.", { blessure: 1, xp: 40 }),
    ch('Remplir vos gourdes', "Vous buvez jusqu'à avoir honte.", { blessure: -1 }),
    ch('Plonger pour les offrandes', "Des pièces, des alliances. Quelque chose remonte avec vous.", { or: 60, combat: true }) ] },
  { id: 'voix_mur', strate: 2, titre: 'Entre deux coups', texte: "La cloche sonne toutes les cent respirations. Juste avant chaque coup, on entend parler dans les murs. Des prénoms, et des métiers.", choix: [
    te('Écouter malgré la cloche', 'SAG', 14, "Ils disent qui ils étaient. L'un d'eux connaît le chemin et le donne.", { carte: true, xp: 30 }, "La cloche passe à travers vous. Un tympan reste ici.", { blessureUn: 1, xp: 25 }),
    ch('Répondre avec vos prénoms', "Un silence. Puis ils les répètent, sans se tromper.", { xp: 45, torche: -1 }),
    ch('Se boucher les oreilles', "Vous passez vite. En marchant, vous trouvez l'argent de quelqu'un qui n'a pas pu.", { or: 25 }) ] },
  { id: 'pecheur', strate: 2, titre: 'Le pêcheur de citerne', texte: "Il pêche au milieu du noir sur une porte flottante. Sa famille garde cette eau depuis neuf naissances. Il remonte surtout des chaussures.", choix: [
    te('Tenir la ligne avec lui', 'CON', 13, "Deux heures sans bouger. Au bout, une caisse au nom d'un disparu.", { objet: 2, or: 15 }, "La ligne part, et la peau des mains avec.", { blessureUn: 1, or: 20 }),
    ch('Acheter sa prise du jour', "Un poisson blanc sans yeux. Il nourrit bien.", { or: -20, blessure: -1 }),
    te('Lui demander ce qu\'il refuse de remonter', 'CHA', 14, "Il vous le montre. Il vous le donne, pour ne plus l'avoir dessous.", { objet: 3 }, "Il coupe la ligne et souffle votre lampe.", { torche: -1 }) ] },
  { id: 'fondeurs', strate: 2, titre: 'Les fondeurs sourds', texte: "Des fondeurs parlent avec les mains autour d'un moule vide. Ils ont coulé la grande cloche sur commande, assez forte pour couvrir le reste. On ne leur a pas dit quel reste.", choix: [
    te('Leur dire ce que couvre la cloche', 'CHA', 13, "Le plus âgé s'assoit. Puis il vous donne ce qu'il gardait pour son fils.", { objet: 3, xp: 20 }, "Vos mains disent autre chose. Ils sont vexés, et ils ont des pinces.", { combat: true, or: 30 }),
    ch('Faire refondre du métal', "Le travail est honnête, le prix aussi.", { or: -40, objet: 2 }),
    ch('Se chauffer au four', "On vous laisse remplir la lampe d'huile chaude.", { torche: 1 }) ] },
  { id: 'atelier_peau', strate: 2, titre: "L'atelier des peaux", texte: "Des peaux sèchent sur des cadres, déjà lignées pour l'écriture. Le tanneur assure que tout le monde a signé. Il a gardé les signatures.", choix: [
    te('Vérifier les signatures', 'INT', 13, "Toutes de la même main. Vous repartez avec la preuve et une avance sur son silence.", { or: 50, xp: 20 }, "Il vous fait signer un reçu. Vous comprenez trop tard ce que c'était.", { blessureUn: 1, or: 25 }),
    ch('Brûler les cadres', "Ça prend bien. Les gardiens arrivent avec la fumée.", { combat: true, torche: 1, xp: 20 }),
    ch('Décrocher un cadre et partir', "Vous l'enterrez plus loin, sous des gravats. Quelque chose y était déjà.", { objet: 1, xp: 20 }) ] },
  { id: 'bac', strate: 2, titre: 'Le bac de Sève', texte: "Une passeuse nommée Sève tire son bac à la main, de quai en quai. Le prix est une pièce ou un souvenir. Les souvenirs sont plus légers à tirer.", choix: [
    ch('Payer en pièces', "La traversée est plate. Elle indique du menton les bons quais.", { or: -25, carte: true }),
    ch('Payer d\'un souvenir', "Vous descendez du bac plus calme. Il manque une maison dans votre enfance.", { xp: 50, stat: { CHA: -1 } }),
    te('Tirer le bac à sa place', 'FOR', 12, "Elle dort pendant la traversée, pour la première fois depuis longtemps. Elle paie.", { or: 35 }, "Le bac tourne sur lui-même. L'eau entre, l'huile sort.", { torche: -1, xp: 20 }) ] },
  // ---- strate 3
  { id: 'registre', strate: 3, titre: 'Le Registre', texte: "Une salle de rayonnages, sans plafond. Chaque volume est un étage, chaque étage porte le nom d'une personne murée. Le dernier volume a trois lignes vides.", choix: [
    te('Chercher la logique des noms', 'INT', 15, "Il choisit ceux qui montent. La soif n'est qu'un tamis. Savoir cela vous sert.", { stat: { INT: 1 }, xp: 30 }, "Vous lisez trop longtemps. La lampe baisse, l'encre non.", { torche: -1, xp: 30 }),
    ch('Arracher le dernier volume', "Les copistes lèvent tous la tête.", { objet: 3, combat: true }),
    ch('Inscrire de faux noms', "Trois noms inventés, d'une belle écriture. La main tremble moins ensuite.", { xp: 40 }) ] },
  { id: 'volontaire', strate: 3, titre: 'Le volontaire', texte: "Un homme attend dans une niche à sa taille, lavé, peigné. On lui a promis que ses enfants auraient de l'eau. Le mortier est prêt à côté de lui.", choix: [
    te('Le convaincre de sortir', 'CHA', 15, "Il sort. Il pleure de colère, puis il vous donne ses affaires, déjà pliées.", { objet: 3, xp: 25 }, "Il vous demande de le laisser. Il a peur que sa place soit prise.", { xp: 25 }),
    ch('Le tirer dehors de force', "Il se débat, l'étage gronde, des gardiens viennent voir.", { combat: true, or: 45 }),
    ch('Lui tenir compagnie', "Il parle de son palier jusqu'à ce que la lampe faiblisse. Vous dormez un peu.", { torche: -1, blessure: -1 }) ] },
  { id: 'maquette', strate: 3, titre: 'La maquette', texte: "Sur une table, la tour entière, haute comme un enfant. Trois figurines d'os se tiennent dans une pièce, autour d'une table. Le dernier étage est vide et n'a pas de porte.", choix: [
    te('Percer une porte avec un ongle', 'DEX', 14, "Le plâtre cède. Loin au-dessus, quelque chose s'ouvre.", { carte: true, or: 30 }, "Le plafond de la pièce descend d'une main.", { blessure: 1, or: 40 }),
    ch('Emporter les figurines', "Elles sont tièdes. Vous vous sentez un peu mieux tenus.", { objet: 2, xp: 15 }),
    ch('Tout casser', "Un choc sourd, sous vos pieds, très bas. Vous préférez ne pas savoir où.", { xp: 50, blessureUn: 1 }) ] },
  { id: 'ancien_macon', strate: 3, titre: 'Celle qui a posé la première pierre', texte: "Une maçonne très vieille gâche du mortier avec ses mains. Elle dit que le premier étage tenait sans personne dedans. Elle dit qu'il a eu peur, et que la peur est restée dans les plans.", choix: [
    te('Apprendre son geste', 'SAG', 13, "Un mur peut porter un mur. Vous travaillez avec elle jusqu'au soir.", { stat: { SAG: 1 }, xp: 20 }, "Vos doigts prennent dans le mortier. Elle les libère au ciseau.", { blessureUn: 1, xp: 25 }),
    ch('Lui demander par où il passe', "Elle dessine l'escalier de service dans la poussière, puis l'efface.", { carte: true }),
    ch('Lui offrir votre lampe', "Elle n'avait pas vu ses mains depuis des années. Elle vous donne son meilleur outil.", { torche: -1, objet: 3 }) ] },
  { id: 'balcon', strate: 3, titre: 'Le balcon', texte: "Une ouverture donne sur le dehors. Il n'y a pas de sol, pas de ciel, seulement d'autres tours, éteintes. Sur la plus proche, une fenêtre s'allume.", choix: [
    ch('Faire un signal avec la lampe', "On vous répond : trois éclats, puis le noir. Vous n'êtes pas les premiers à demander.", { torche: -1, xp: 55 }),
    te('Grimper par la façade', 'DEX', 15, "Le vent pousse du bon côté. Vous rentrez deux fenêtres plus haut, dans une réserve.", { objet: 2, or: 35 }, "Une prise s'effrite. Les deux autres vous rattrapent par la ceinture.", { blessure: 1, xp: 30 }),
    ch('Fermer les volets', "Il y a de la poussière sur le loquet, et une bourse derrière.", { or: 30 }) ] },
  { id: 'offre', strate: 3, titre: 'La lettre au compas', texte: "Une lettre à vos trois noms, posée sur un plateau. L'architecte propose de rouvrir la vanne contre une seule personne, à votre choix. Il précise que la chambre est petite mais sèche.", choix: [
    ch('Garder l\'avance jointe', "Une bourse pleine. En dessous, un reçu déjà rempli. Vos plaies se rouvrent un peu.", { or: 80, blessure: 1 }),
    te('Répondre par écrit', 'INT', 13, "Vous lui demandez combien d'étages il a comptés sans personne dedans. Le plateau remonte, puis redescend avec un présent.", { objet: 3 }, "Il corrige vos fautes et vous renvoie la lettre avec ses gardes.", { combat: true, xp: 25 }),
    te('Suivre le porteur de plateau', 'CON', 12, "Quarante volées de marches. Vous connaissez maintenant son souffle et sa route.", { carte: true, xp: 20 }, "Il ne s'arrête jamais. Vous, si.", { torche: -1, xp: 20 }) ] },
];

// ------------------------------------------------------------------ CARTE
const STRATES = [
  { nom: 'Les Basses Portes', sousTitre: "Quarante jours sans eau",
    intro: "L'eau vient du haut et ne descend plus depuis quarante jours. Vous montez à trois demander pourquoi, et la première porte est fermée sur ordre écrit." },
  { nom: 'Les Citernes', sousTitre: "Là où l'eau s'arrête",
    intro: "L'eau ne manque pas, elle est retenue ici, sous scellés. Une cloche sonne sans arrêt, comme pour couvrir un autre bruit." },
  { nom: 'Le Chantier', sousTitre: "Là où la tour continue",
    intro: "Chaque étage tient parce que quelqu'un est muré dedans, et l'architecte prépare le dernier. Il a coupé l'eau pour que les plus solides montent, et il lui en faut trois." },
];
const LIEUX = {
  combat: [
    [['Escalier des hottes', 'Des pas lourds, réguliers.'], ['Cour aux seaux', "On a renversé les seaux exprès."], ['Couloir des loges', "Les loges sont vides, pas les lits."], ['Poste de péage', "La barrière est neuve."], ['Rue sous voûte', 'Les volets se ferment un à un.'], ['Atelier de taille', 'Le bruit des outils vient de cesser.'], ['Lavoir sec', 'Quelque chose rampe sous les pierres.'], ['Marché fermé', "Les étals bougent un peu."]],
    [['Quai des noyés', "Des traces mouillées, dans un seul sens."], ['Galerie des cordes', 'Toutes les cordes sont tendues.'], ['Salle des filtres', "L'eau est claire, le fond ne l'est pas."], ['Clocher de service', 'Le sonneur ne se retourne pas.'], ['Allée des statues', "Il y en a une de plus qu'au premier passage."], ['Séchoir', 'Les fils vibrent sans vent.'], ['Digue intérieure', "On marche de l'autre côté du mur."], ['Pont de bronze', 'Le métal est chaud.']],
    [['Échafaudage nord', 'Il monte plus vite que vous.'], ['Four à chaux', "La cendre se relève."], ['Salle des copistes', 'Cent plumes, un seul bruit.'], ['Galerie des niches', "Une niche sur deux est encore ouverte."], ['Cour des blocs', 'Un des blocs respire.'], ["Bureau d'arpentage", 'Un œil suit la lampe.'], ['Rampe de halage', "Quelqu'un tire de l'autre bout."], ['Vestiaire', "Des visages pendent aux patères."]],
  ],
  elite: [
    [["Place de l'exécution", "Un seul homme, beaucoup de place autour. Meilleur butin."], ['Maison du bourreau', 'La porte est ouverte, la table est mise. Meilleur butin.']],
    [['Bassin des jumeaux', 'Deux reflets, un seul corps. Meilleur butin.'], ['Chambre double', 'Ils parlent en même temps. Meilleur butin.']],
    [['Tribune du héraut', "On annonce votre mort, avec la date. Meilleur butin."], ['Antichambre', 'Une voix lit vos noms. Meilleur butin.']],
  ],
  repos: [
    [['Loge de gardienne', "Un lit, une clef à l'intérieur."], ['Four à pain éteint', 'Les briques sont encore tièdes.']],
    [['Chambre des vannes', 'Sec, bruyant, sûr.'], ['Barque retournée', "On tient à trois dessous."]],
    [['Cabane de chantier', 'Des manteaux, du thé, personne.'], ['Niche inachevée', "Trois places, on évite d'y penser."]],
  ],
  marchand: [
    [['Étal de Morne', 'Il vend aussi ses étagères.'], ['Brocante du palier', "Les prix sont à la craie."]],
    [['Barge aux affaires', "Tout a séjourné dans l'eau."], ['Comptoir des fondeurs', 'On marchande avec les mains.']],
    [['Cantine du chantier', "On y revend les effets des volontaires."], ["Porte de l'économe", "Il compte avant d'ouvrir."]],
  ],
  boss: [['Le Portier', "Il a l'ordre écrit, et toutes les portes."], ['La Cloche', "Elle couvre des voix. Il faut la faire taire."], ["L'Architecte", "Trois chambres sont prêtes. Il vous attend."]],
};

export function genereCarte(graine) {
  const R = alea(mele(graine, 101));
  const evtLibres = R.melange(EVENEMENTS.filter((e) => e.strate === 0));
  return STRATES.map((S, s) => {
    // les événements de la strate d'abord, un ou deux événements libres mêlés
    const evts = R.melange(EVENEMENTS.filter((e) => e.strate === s + 1).concat(evtLibres.splice(0, 2)));
    const piles = { combat: R.melange(LIEUX.combat[s]), elite: R.melange(LIEUX.elite[s]), repos: R.melange(LIEUX.repos[s]), marchand: R.melange(LIEUX.marchand[s]) };
    const plan = [
      R.n(2) ? ['combat', 'combat'] : ['combat', 'combat', 'combat'],
      R.n(2) ? ['combat', 'evenement'] : ['combat', 'evenement', 'evenement'],
      ['combat', 'evenement', 'elite'],
      ['combat', R.un(['repos', 'marchand', 'evenement']), R.un(['elite', 'evenement'])],
      R.n(2) ? ['repos', 'marchand'] : ['repos', 'marchand', 'evenement'],
    ];
    const tours = { combat: 0, elite: 0, repos: 0, marchand: 0 };
    const etages = plan.map((types, e) => R.melange(types).map((type, i) => {
      const n = { id: 's' + (s + 1) + 'e' + (e + 1) + 'n' + (i + 1), type };
      if (type === 'evenement') {
        const v = evts.pop();
        n.titre = v.titre; n.indice = v.texte.split('. ')[0].replace(/\.$/, '') + '.'; n.evt = v.id;
      } else {
        const p = piles[type]; const l = p[tours[type]++ % p.length];
        n.titre = l[0]; n.indice = l[1];
      }
      return n;
    }));
    etages.push([{ id: 's' + (s + 1) + 'e6n1', type: 'boss', titre: LIEUX.boss[s][0], indice: LIEUX.boss[s][1] }]);
    return { nom: S.nom, sousTitre: S.sousTitre, intro: S.intro, etages };
  });
}

// ----------------------------------------------------------- COMPOSITIONS
const COUTS = { porteur: 2, lancier: 2, rampant: 1, veilleuse: 2, maconnier: 2, noye: 2, sonneur: 2, tisseur: 2, ecorcheur: 2, statue: 3, cendreux: 1, oeil: 2, colosse: 4, copiste: 2, sans_visage: 3 };
const ARRIERE = { veilleuse: 1, lancier: 1, sonneur: 1, tisseur: 1, oeil: 1, copiste: 1 };
const MAXI = { rampant: 4, cendreux: 4, veilleuse: 1, sonneur: 1, copiste: 1, colosse: 1, statue: 2, sans_visage: 2 };
// noyaux cohérents, du plus léger au plus lourd, puis renforts possibles
const GROUPES = [
  [ [['rampant', 'rampant', 'porteur'], ['rampant', 'lancier']], [['porteur', 'lancier'], ['lancier', 'rampant', 'porteur']],
    [['porteur', 'veilleuse'], ['rampant', 'porteur', 'lancier']], [['maconnier', 'lancier'], ['rampant', 'maconnier', 'lancier']], [['maconnier', 'porteur', 'veilleuse'], ['lancier', 'rampant']] ],
  [ [['noye', 'noye'], ['noye', 'tisseur']], [['noye', 'tisseur'], ['ecorcheur', 'noye']], [['ecorcheur', 'sonneur'], ['ecorcheur', 'noye']],
    [['statue', 'tisseur'], ['noye', 'tisseur']], [['statue', 'sonneur'], ['ecorcheur', 'noye', 'statue']] ],
  [ [['cendreux', 'cendreux', 'oeil'], ['cendreux', 'oeil']], [['sans_visage', 'copiste'], ['cendreux', 'oeil']], [['colosse', 'cendreux'], ['cendreux', 'oeil', 'copiste']],
    [['sans_visage', 'oeil'], ['cendreux', 'sans_visage']], [['colosse', 'copiste'], ['oeil', 'cendreux']] ],
];
const ELITES = ['bourreau', 'jumeaux', 'heraut'];
const BOSS = ['portier', 'cloche', 'architecte'];
const ESCORTES = [['rampant', 'lancier', 'rampant'], ['noye', 'noye', 'tisseur'], ['cendreux', 'copiste', 'cendreux']];

export function composeCombat(graine, strate, etage, type) {
  const s = Math.max(1, Math.min(3, strate | 0)) - 1;
  const e = Math.max(0, Math.min(5, etage | 0));
  const R = alea(mele(graine, 211, s, e, hache(String(type))));
  const ids = [];
  let chef = null;
  if (type === 'boss') { chef = BOSS[s]; ids.push(...ESCORTES[s].slice(0, 2 + (s === 0 ? 0 : 1))); }
  else {
    // aux premiers étages, seulement les groupes légers
    const G = GROUPES[s][R.n(Math.min(5, 2 + e))];
    let reste;
    if (type === 'elite') {
      chef = ELITES[s]; reste = 3 + (s === 1 ? 1 : 0) + (e > 2 ? 1 : 0);
    } else { ids.push(...G[0]); reste = 5 + e + (s === 1 ? 2 : e > 1 ? 1 : 0) - ids.reduce((t, i) => t + COUTS[i], 0); }
    const compte = (id) => ids.reduce((t, i) => t + (i === id ? 1 : 0), 0);
    const petit = ['rampant', 'noye', 'cendreux'][s];
    let garde = 0;
    while (ids.length + (chef ? 1 : 0) < 7 && garde++ < 40) {
      const court = ids.length + (chef ? 1 : 0) < 3;
      if (reste <= 0 && !court) break;
      const ok = G[1].filter((i) => COUTS[i] <= reste && compte(i) < (MAXI[i] || 3));
      const id = ok.length ? R.un(ok) : petit;
      if (!ok.length && !court && COUTS[petit] > reste) break;
      ids.push(id); reste -= COUTS[id];
    }
  }
  // placement : devant r 3 puis 2, derrière r 1 puis 0, en partant du centre
  const pris = {}; const pose = [];
  const place = (id, rangs) => {
    for (const r of rangs) {
      const libres = [0, 1, 2, 3, 4, 5].filter((c) => !pris[c + ',' + r]);
      if (6 - libres.length >= 4) continue;
      const centre = libres.filter((c) => c >= 1 && c <= 4);
      const c = R.un(centre.length && R.n(3) ? centre : libres);
      pris[c + ',' + r] = 1; pose.push({ id, c, r }); return;
    }
  };
  if (chef) {
    const r = type === 'boss' ? (chef === 'portier' ? 2 : 1) : (chef === 'heraut' ? 1 : 2);
    const c = 2 + R.n(2); pris[c + ',' + r] = 1; pose.push({ id: chef, c, r });
  }
  for (const id of ids) place(id, ARRIERE[id] ? (R.n(2) ? [1, 0, 2] : [0, 1, 2]) : [3, 2, 1]);
  return pose;
}

// ------------------------------------------------------------------ BUTIN
export function butin(graine, strate, type) {
  const s = Math.max(1, Math.min(3, strate | 0)) - 1;
  const R = alea(mele(graine, 307, s, hache(String(type))));
  // chances sur 100 : [commun, peu commun], le reste est rare
  const T = { combat: [[80, 20], [50, 42], [25, 55]], elite: [[30, 60], [12, 63], [0, 60]], boss: [[0, 70], [0, 50], [0, 30]] }[type]
    || [[60, 35], [35, 50], [15, 55]];
  const pris = [];
  for (let i = 0; i < 4; i++) {
    const x = R.n(100);
    let r = x < T[s][0] ? 1 : x < T[s][0] + T[s][1] ? 2 : 3;
    if (i === 0 && type === 'boss') r = 3;
    // les trois premiers couvrent arme, armure et relique
    const genre = ['arme', 'armure', 'relique'][i];
    const l = Object.keys(OBJETS).filter((k) => OBJETS[k].rarete === r && !OBJETS[k].trouve && !pris.includes(k) && (!genre || OBJETS[k].type === genre));
    pris.push(R.un(l));
  }
  return R.melange(pris);
}

// ----------------------------------------------------------------- TEXTES
export const FINS = {
  victoire: [
    "La vanne s'ouvre. L'eau met trois jours à descendre jusqu'aux Basses Portes, et quelqu'un remplit un seau sans ticket. Les trois chambres du dernier étage restent vides.",
    "L'architecte tombe sur ses plans. La tour craque toute la nuit, puis elle tient, sans personne de plus dans ses murs. Au matin, les maçons demandent s'ils peuvent rentrer chez eux.",
    "Vous descellez les niches une par une. Certaines voix répondent encore. Au-dessus de vous, pour la première fois, il n'y a plus de bruit de chantier.",
  ],
  defaite: [
    "On vous a portés jusqu'à trois niches, lavés et peignés. L'étage tient bien. En bas, l'eau coule une journée, puis s'arrête.",
    "Le Registre a trois lignes de plus, d'une écriture soignée. Aux Basses Portes, on garde vos places dans la file. D'autres commencent à faire leur sac.",
    "Votre lampe est restée allumée sur une marche. Quelqu'un la trouvera en montant. La tour a pris un étage dans la nuit.",
  ],
};

export const CONSEILS = [
  "Placez les héros solides en rangée avant. Ceux qui tirent ou soignent restent derrière.",
  "Deux classes différentes qui partagent une voie donnent un bonus à toute l'équipe.",
  "Chacun n'a qu'un Coup du destin par combat. Gardez-en un pour la fin.",
  "Au Coup du destin, un 1 étourdit votre héros. Un 20 peut finir le combat.",
  "Chaque blessure retire 10 % des PV. À trois, pensez au repos.",
  "Les élites donnent un meilleur butin que les combats ordinaires.",
  "Avant chaque boss, l'étage propose toujours un repos et un marchand.",
  "Après 75 secondes, la fatigue augmente les dégâts. Un combat trop long se paie.",
  "Touchez un ennemi avant le combat : sa fiche dit comment lui répondre.",
  "Pour une épreuve, envoyez celui qui a la bonne caractéristique, pas le plus pressé.",
  "Certains objets retirent autant qu'ils donnent. Lisez les signes moins.",
  "Un échec n'est pas toujours une perte. Il rapporte parfois de l'expérience.",
];
