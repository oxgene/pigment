// Classes, voies, monstres et calcul des caractéristiques.
import { OBJETS } from './donjon.js?v=5a98b621';

const T = (id, nom, desc, o) => Object.assign({ id, nom, desc }, o);
const S = (FOR, DEX, CON, INT, SAG, CHA) => ({ FOR, DEX, CON, INT, SAG, CHA });

export const CLASSES = {
  chevalier: { id: 'chevalier', nom: 'Chevalier', role: 'Rempart', desc: 'Tient la première ligne et force les ennemis à le frapper.',
    stats: S(14, 9, 16, 8, 11, 12), base: { pv: 720, atk: 46, arm: 36, res: 20, vit: 0.75, portee: 1, manaMax: 70, mana: 30 }, voies: ['Acier', 'Foi'],
    sort: { nom: 'Mur d’acier', desc: 'Provoque les ennemis à 2 cases pendant 3 s et gagne un gros bouclier.' },
    talents: [
      T('ch_rempart', 'Rempart partagé', 'Mur d’acier protège aussi tous les alliés à 2 cases (moitié du bouclier).', { special: 'ch_rempart' }),
      T('ch_charge', 'Charge', 'Au début du combat, fonce sur l’ennemi le plus proche et l’étourdit 1,5 s.', { special: 'ch_charge' }),
      T('ch_riposte', 'Riposte', 'Un coup reçu sur quatre est rendu à 150 % de l’attaque.', { special: 'ch_riposte' }),
      T('ch_serment', 'Serment', 'La première fois qu’un allié passe sous 40 % de PV, lance Mur d’acier aussitôt.', { special: 'ch_serment' }),
      T('ch_seisme', 'Coup de bouclier', 'Mur d’acier étourdit 1 s les ennemis au contact.', { special: 'ch_seisme' }),
      T('ch_plaque', 'Plaques épaisses', '+22 armure, −5 % de vitesse.', { mods: { arm: 22, vit: -5 } }),
      T('ch_pointes', 'Pointes', 'Renvoie 14 dégâts à chaque coup reçu.', { mods: { epines: 14, pvPct: 5 } }),
      T('ch_banniere', 'Bannière', 'Les trois héros gagnent +8 armure et +5 % PV.', { mods: { equipe: { arm: 8, pvPct: 5 } } })] },
  paladin: { id: 'paladin', nom: 'Paladin', role: 'Rempart soigneur', desc: 'Frappe au nom des autres : ses coups sacrés rendent des PV.',
    stats: S(13, 9, 14, 9, 14, 13), base: { pv: 660, atk: 50, arm: 28, res: 26, vit: 0.75, portee: 1, manaMax: 75, mana: 20 }, voies: ['Foi', 'Vie'],
    sort: { nom: 'Jugement', desc: 'Lourd coup sacré sur la cible ; soigne l’allié le plus blessé.' },
    talents: [
      T('pa_aura', 'Aura de garde', 'Les alliés à 2 cases subissent 15 % de dégâts en moins.', { special: 'pa_aura' }),
      T('pa_sacrifice', 'Sacrifice', 'Une fois par combat, empêche la mort d’un allié en payant 20 % de ses PV.', { special: 'pa_sacrifice' }),
      T('pa_consecration', 'Sol consacré', 'Jugement laisse 4 s une zone qui brûle les ennemis et soigne les alliés.', { special: 'pa_consecration' }),
      T('pa_chatiment', 'Châtiment', 'Jugement inflige 60 % de plus aux élites, aux boss et aux cibles étourdies.', { special: 'pa_chatiment' }),
      T('pa_marteau', 'Marteau', 'Jugement étourdit la cible 1,2 s.', { special: 'pa_marteau' }),
      T('pa_foi', 'Foi ardente', '+20 % puissance des sorts, +10 % soins.', { mods: { mag: 20, soin: 10 } }),
      T('pa_veille', 'Veille', '+2 mana par seconde.', { mods: { regenMana: 2 } }),
      T('pa_serment', 'Armure bénie', '+12 armure, +12 résistance.', { mods: { arm: 12, res: 12 } })] },
  barbare: { id: 'barbare', nom: 'Barbare', role: 'Mêlée furieuse', desc: 'Plus il est blessé, plus il frappe vite.',
    stats: S(16, 12, 15, 7, 9, 10), base: { pv: 710, atk: 58, arm: 18, res: 12, vit: 0.8, portee: 1, manaMax: 60, mana: 0 }, voies: ['Acier', 'Sauvage'],
    sort: { nom: 'Tourbillon', desc: 'Frappe tous les ennemis au contact et récupère une part des dégâts.' },
    talents: [
      T('ba_saignee', 'Saignée', 'Tourbillon fait saigner chaque cible 4 s.', { special: 'ba_saignee' }),
      T('ba_furie', 'Refus de mourir', 'Une fois par combat, reste debout 3 s au lieu de mourir.', { special: 'ba_furie' }),
      T('ba_bond', 'Bond', 'Bondit au milieu du plus gros groupe avant Tourbillon.', { special: 'ba_bond' }),
      T('ba_carnage', 'Carnage', 'Chaque ennemi tué rend 12 % des PV et 30 mana.', { special: 'ba_carnage' }),
      T('ba_large', 'Grand moulinet', 'Tourbillon touche à 2 cases.', { special: 'ba_large' }),
      T('ba_cuir', 'Peau dure', '+15 % PV.', { mods: { pvPct: 15 } }),
      T('ba_soif', 'Soif', '+10 % vol de vie.', { mods: { vol: 10 } }),
      T('ba_brute', 'Brute', '+22 % attaque, −8 armure.', { mods: { atkPct: 22, arm: -8 } })] },
  mage: { id: 'mage', nom: 'Mage', role: 'Dégâts de zone', desc: 'Écrase les groupes de loin ; meurt vite si on l’atteint.',
    stats: S(7, 12, 11, 17, 12, 10), base: { pv: 620, atk: 50, arm: 14, res: 18, vit: 0.7, portee: 4, manaMax: 65, mana: 30 }, voies: ['Arcane', 'Ombre'],
    sort: { nom: 'Chute d’étoile', desc: 'Après un court délai, écrase le groupe le plus serré (rayon 1) ; +60 % sur une cible isolée.' },
    talents: [
      T('ma_givre', 'Étoile froide', 'Chute d’étoile gèle les survivants 2,5 s.', { special: 'ma_givre' }),
      T('ma_chaine', 'Arc', 'Les attaques sautent sur un deuxième ennemi à 60 %.', { special: 'ma_chaine' }),
      T('ma_double', 'Seconde étoile', 'Une deuxième étoile tombe à 50 % de puissance.', { special: 'ma_double' }),
      T('ma_eclipse', 'Éclipse', 'Attaqué au contact, se téléporte au loin et gèle l’agresseur (toutes les 8 s).', { special: 'ma_eclipse' }),
      T('ma_braise', 'Sol en feu', 'Chute d’étoile laisse des braises 4 s.', { special: 'ma_braise' }),
      T('ma_savoir', 'Savoir interdit', '+28 % puissance des sorts, −8 % PV.', { mods: { mag: 28, pvPct: -8 } }),
      T('ma_flux', 'Flux', '+2,5 mana par seconde.', { mods: { regenMana: 2.5 } }),
      T('ma_robe', 'Robe tissée', 'Commence avec un bouclier de 25 % des PV.', { mods: { bouclier: 25 } })] },
  voleur: { id: 'voleur', nom: 'Voleur', role: 'Assassin', desc: 'Saute derrière les lignes et tue les fragiles.',
    stats: S(12, 17, 11, 11, 9, 11), base: { pv: 640, atk: 65, arm: 16, res: 14, vit: 1.0, portee: 1, manaMax: 60, mana: 20 }, voies: ['Ombre', 'Sauvage'],
    sort: { nom: 'Frappe d’ombre', desc: 'Disparaît, réapparaît derrière l’ennemi le plus faible : critique assuré.' },
    talents: [
      T('vo_poison', 'Lame noircie', 'Chaque attaque empoisonne ; le poison se cumule.', { special: 'vo_poison' }),
      T('vo_enchaine', 'Enchaînement', 'Si Frappe d’ombre tue, elle est aussitôt rechargée.', { special: 'vo_enchaine' }),
      T('vo_lames', 'Éventail', 'Frappe d’ombre blesse aussi tous les ennemis autour.', { special: 'vo_lames' }),
      T('vo_embuscade', 'Embuscade', 'Invisible 3 s au début ; la première attaque inflige le triple.', { special: 'vo_embuscade' }),
      T('vo_fumee', 'Fumée', 'Frappe d’ombre rend invisible 2 s de plus et rend 12 % des PV.', { special: 'vo_fumee' }),
      T('vo_precis', 'Point faible', '+15 % de critique, +20 % dégâts critiques.', { mods: { crit: 15, critDeg: 20 } }),
      T('vo_agile', 'Pas léger', '+14 % d’esquive.', { mods: { esquive: 14 } }),
      T('vo_acheve', 'Achever', 'Tue net les ennemis sous 9 % de PV.', { mods: { executer: 9 } })] },
  necromancien: { id: 'necromancien', nom: 'Nécromancien', role: 'Invocateur', desc: 'Relève des squelettes qui encaissent à la place des vivants.',
    stats: S(8, 10, 12, 16, 12, 9), base: { pv: 470, atk: 40, arm: 10, res: 20, vit: 0.7, portee: 3, manaMax: 80, mana: 50 }, voies: ['Ombre', 'Arcane'],
    sort: { nom: 'Lever les morts', desc: 'Relève deux squelettes près de l’ennemi et frappe la cible d’un trait d’ombre.' },
    talents: [
      T('ne_drain', 'Drain', 'Ses attaques rendent des PV à l’allié le plus blessé.', { special: 'ne_drain' }),
      T('ne_explosion', 'Os instables', 'Les squelettes explosent en mourant.', { special: 'ne_explosion' }),
      T('ne_colosse', 'Ossuaire', 'Relève un seul grand squelette, bien plus fort, qui provoque.', { special: 'ne_colosse' }),
      T('ne_moisson', 'Moisson', 'Chaque mort sur le plateau donne 20 mana.', { special: 'ne_moisson' }),
      T('ne_garde', 'Garde d’os', 'Commence le combat avec deux squelettes devant lui.', { special: 'ne_garde' }),
      T('ne_maitre', 'Maître des os', '+35 % force des invocations.', { mods: { invoc: 35 } }),
      T('ne_froid', 'Souffle du caveau', 'Ses attaques ralentissent.', { effet: 'gel' }),
      T('ne_pacte', 'Pacte', '+20 % puissance des sorts, +1 mana par seconde.', { mods: { mag: 20, regenMana: 1 } })] },
  acrobate: { id: 'acrobate', nom: 'Acrobate', role: 'Harceleur', desc: 'Rebondit d’un ennemi à l’autre, presque impossible à toucher.',
    stats: S(12, 17, 12, 9, 11, 12), base: { pv: 580, atk: 50, arm: 16, res: 16, vit: 1.05, portee: 1, manaMax: 55, mana: 25 }, voies: ['Sauvage', 'Acier'],
    sort: { nom: 'Voltige', desc: 'Bondit sur quatre ennemis de suite et se pose derrière le dernier.' },
    talents: [
      T('ac_chute', 'Talon', 'Chaque bond de Voltige étourdit 0,7 s.', { special: 'ac_chute' }),
      T('ac_contre', 'Contretemps', 'Après une esquive, riposte aussitôt.', { special: 'ac_contre' }),
      T('ac_danse', 'Danse', 'Chaque Voltige accélère de 12 % jusqu’à la fin du combat.', { special: 'ac_danse' }),
      T('ac_filin', 'Filin', 'Voltige ramène l’ennemi le plus lointain vers l’équipe.', { special: 'ac_filin' }),
      T('ac_elan', 'Élan', 'Voltige touche deux ennemis de plus.', { special: 'ac_elan' }),
      T('ac_souple', 'Souplesse', '+15 % d’esquive.', { mods: { esquive: 15 } }),
      T('ac_rythme', 'Rythme', '+18 % vitesse d’attaque.', { mods: { vit: 18 } }),
      T('ac_fil', 'Lames jumelles', '+8 % vol de vie, +8 % de critique.', { mods: { vol: 8, crit: 8 } })] },
  soigneur: { id: 'soigneur', nom: 'Soigneur', role: 'Soins', desc: 'Garde les autres en vie par la sève et les racines.',
    stats: S(8, 11, 13, 11, 17, 12), base: { pv: 480, atk: 42, arm: 12, res: 22, vit: 0.75, portee: 3, manaMax: 60, mana: 20 }, voies: ['Vie', 'Sauvage'],
    sort: { nom: 'Sève', desc: 'Soigne fort l’allié le plus blessé, puis un peu chaque seconde pendant 4 s.' },
    talents: [
      T('so_ronce', 'Ronces', 'Sève enracine et blesse l’ennemi le plus proche de l’allié soigné.', { special: 'so_ronce' }),
      T('so_chaine', 'Ramure', 'Sève soigne aussi un deuxième allié à 60 %.', { special: 'so_chaine' }),
      T('so_exces', 'Trop-plein', 'Les soins en trop deviennent un bouclier.', { special: 'so_exces' }),
      T('so_retour', 'Retour', 'Une fois par combat, relève le premier héros mort à 35 % PV.', { special: 'so_retour' }),
      T('so_vigueur', 'Vigueur', 'L’allié soigné attaque 30 % plus vite pendant 4 s.', { special: 'so_vigueur' }),
      T('so_main', 'Main sûre', '+22 % soins.', { mods: { soin: 22 } }),
      T('so_ecorce', 'Écorce', 'Les trois héros gagnent +8 % PV.', { mods: { equipe: { pvPct: 8 } } }),
      T('so_source', 'Source', '+2 mana par seconde.', { mods: { regenMana: 2 } })] },
  pretre: { id: 'pretre', nom: 'Prêtre', role: 'Contrôle et boucliers', desc: 'Sa voix protège les siens et fait taire les sorts ennemis.',
    stats: S(8, 10, 12, 13, 16, 14), base: { pv: 470, atk: 42, arm: 10, res: 24, vit: 0.7, portee: 4, manaMax: 75, mana: 35 }, voies: ['Foi', 'Arcane'],
    sort: { nom: 'Litanie', desc: 'Onde sacrée : blesse et prive de mana un groupe ennemi, donne un bouclier à l’équipe.' },
    talents: [
      T('pr_silence', 'Grand silence', 'Litanie étourdit 1 s les ennemis touchés.', { special: 'pr_silence' }),
      T('pr_ferveur', 'Ferveur', 'Litanie accélère l’équipe de 30 % pendant 4 s.', { special: 'pr_ferveur' }),
      T('pr_martyr', 'Martyr', 'La première fois qu’il passe sous 35 % de PV, soigne l’équipe de 25 %.', { special: 'pr_martyr' }),
      T('pr_marque', 'Désigner', 'Ses attaques marquent la cible : +15 % de dégâts subis.', { special: 'pr_marque' }),
      T('pr_exorcisme', 'Exorcisme', 'Litanie inflige 60 % de plus aux élites, aux boss et aux invoqués.', { special: 'pr_exorcisme' }),
      T('pr_psaume', 'Psaume', '+24 % puissance des sorts.', { mods: { mag: 24 } }),
      T('pr_calme', 'Calme', '+2 mana par seconde.', { mods: { regenMana: 2 } }),
      T('pr_choeur', 'Chœur', 'Les trois héros gagnent +8 résistance et +1 mana par seconde.', { mods: { equipe: { res: 8, regenMana: 1 } } })] },
};

export const TALENTS_COMMUNS = [
  T('co_robuste', 'Robuste', '+12 % PV.', { mods: { pvPct: 12 } }),
  T('co_affute', 'Affûté', '+14 % attaque.', { mods: { atkPct: 14 } }),
  T('co_vif', 'Vif', '+12 % vitesse d’attaque.', { mods: { vit: 12 } }),
  T('co_eveil', 'Éveil', 'Commence avec +25 mana.', { mods: { mana: 25 } }),
  T('co_souffle', 'Second souffle', 'Revient une fois à 30 % des PV.', { effet: 'second_souffle' }),
  T('co_egide', 'Égide', 'Gagne un bouclier en passant sous la moitié des PV.', { effet: 'egide' }),
  T('co_echo', 'Écho', 'Une chance sur quatre de relancer le sort.', { effet: 'double_sort' }),
  T('co_tueur', 'Tueur de géants', '+18 % dégâts contre les boss.', { mods: { degBoss: 18 } })];

export const VOIES = {
  Acier: { desc: 'L’équipe gagne +12 armure et +6 % attaque.', mods: { arm: 12, atkPct: 6 } },
  Foi: { desc: 'L’équipe commence avec un bouclier de 15 % des PV.', mods: { bouclier: 15 } },
  Ombre: { desc: 'L’équipe gagne +10 % critique et +15 % dégâts critiques.', mods: { crit: 10, critDeg: 15 } },
  Arcane: { desc: 'L’équipe gagne +12 % puissance des sorts et +1 mana par seconde.', mods: { mag: 12, regenMana: 1 } },
  Sauvage: { desc: 'L’équipe gagne +10 % vitesse d’attaque et +4 % vol de vie.', mods: { vit: 10, vol: 4 } },
  Vie: { desc: 'L’équipe gagne +8 % PV et +15 % soins.', mods: { pvPct: 8, soin: 15 } },
};

// base : pv, atk, arm, res, vit, portee, manaMax (0 = pas de sort), mana
const B = (pv, atk, arm, res, vit, portee, manaMax = 0, mana = 0) => ({ pv, atk, arm, res, vit, portee, manaMax, mana });
const M = (id, nom, strate, genre, cout, taille, base, desc, sort) => ({ id, nom, desc, strate, genre, cout, taille, base, sort });
export const MONSTRES = {};
[
  M('porteur', 'Porteur', 1, 'normal', 1, 1.1, B(560, 34, 25, 5, 0.6, 1), 'Lent et cuirassé. Les sorts passent mieux que les lames.'),
  M('lancier', 'Lancier', 1, 'normal', 1, 1, B(390, 42, 12, 10, 0.7, 2), 'Frappe à 2 cases, par-dessus la première ligne.'),
  M('rampant', 'Rampant', 1, 'normal', 1, 0.8, B(300, 34, 5, 5, 1.1, 1), 'Saute sur l’arrière dès le début. Gardez quelqu’un près des fragiles.', { nom: 'Bond' }),
  M('veilleuse', 'Veilleuse', 1, 'normal', 1, 0.9, B(330, 24, 5, 25, 0.6, 3, 60, 10), 'Soigne les autres. À tuer d’abord.', { nom: 'Lueur' }),
  M('maconnier', 'Maçonnier', 1, 'normal', 2, 1, B(420, 32, 15, 10, 0.5, 4, 60, 20), 'Marque une case puis y jette un bloc. Ne restez pas groupés.', { nom: 'Bloc' }),
  M('bourreau', 'Bourreau', 1, 'elite', 4, 1.45, B(1500, 66, 25, 15, 0.55, 1, 70, 0), 'Marque le plus blessé puis abat sa hache. Soignez tôt.', { nom: 'Couperet' }),
  M('portier', 'Le Portier', 1, 'boss', 6, 1.9, B(3300, 72, 30, 20, 0.55, 1, 0), 'Se ferme derrière un bouclier : brisez-le en 6 s, sinon il écrase tout le monde.', { nom: 'Porte close' }),
  M('noye', 'Noyé', 2, 'normal', 1, 1, B(560, 36, 12, 15, 0.7, 1), 'Ses coups glacent et ralentissent.'),
  M('sonneur', 'Sonneur', 2, 'normal', 1, 1, B(430, 28, 10, 20, 0.6, 3, 60, 20), 'Accélère les siens. À faire taire vite.', { nom: 'Glas' }),
  M('tisseur', 'Tisseur', 2, 'normal', 1, 0.95, B(400, 36, 8, 20, 0.7, 4, 60, 10), 'Enracine le héros le plus lointain et le ronge.', { nom: 'Fil' }),
  M('ecorcheur', 'Écorcheur', 2, 'normal', 2, 1, B(480, 48, 10, 10, 1.0, 1), 'Saute sur l’arrière et fait saigner.', { nom: 'Bond' }),
  M('statue', 'Statue', 2, 'normal', 2, 1.25, B(820, 58, 45, 10, 0.5, 1), 'Dort 6 s, puis s’éveille. Très cuirassée : les sorts d’abord.'),
  M('jumeaux', 'Les Jumeaux', 2, 'elite', 4, 1.35, B(1300, 54, 20, 20, 0.85, 1, 70, 0), 'À mi-vie, le second se détache. Gardez un sort pour lui.', { nom: 'Coup double' }),
  M('cloche', 'La Cloche', 2, 'boss', 6, 2, B(3600, 54, 25, 30, 0.5, 2, 0), 'Son glas frappe tout le plateau ; ses cases marquées gèlent. Elle appelle des noyés.', { nom: 'Grand glas' }),
  M('cendreux', 'Cendreux', 3, 'normal', 1, 1, B(480, 42, 10, 10, 0.8, 1), 'Explose en mourant. Tuez-le loin des vôtres.'),
  M('oeil', 'Œil', 3, 'normal', 1, 0.9, B(390, 34, 5, 25, 0.6, 5, 60, 20), 'Trait à longue portée sur le héros le plus lointain.', { nom: 'Regard' }),
  M('colosse', 'Colosse', 3, 'normal', 2, 1.45, B(980, 60, 30, 10, 0.45, 1, 70, 0), 'Écrase toutes les cases autour de lui.', { nom: 'Écrasement' }),
  M('copiste', 'Copiste', 3, 'normal', 1, 0.95, B(430, 32, 8, 30, 0.7, 4, 65, 10), 'Vole le mana et le retourne contre vous.', { nom: 'Rature' }),
  M('sans_visage', 'Sans-Visage', 3, 'normal', 2, 1, B(500, 56, 10, 15, 1.0, 1, 70, 20), 'Disparaît, puis frappe le plus fragile.', { nom: 'Oubli' }),
  M('heraut', 'Le Héraut', 3, 'elite', 4, 1.45, B(1500, 54, 20, 30, 0.65, 3, 75, 30), 'Protège les siens et appelle des cendreux.', { nom: 'Annonce' }),
  M('architecte', 'L’Architecte', 3, 'boss', 6, 2.1, B(4200, 58, 25, 25, 0.6, 3, 0), 'Efface des rangées entières, puis bâtit. À la fin, il ne s’arrête plus.', { nom: 'Plan' }),
].forEach(m => { MONSTRES[m.id] = m; });

const NUM = ['pv', 'pvPct', 'atk', 'atkPct', 'mag', 'arm', 'res', 'vit', 'crit', 'critDeg', 'vol', 'mana', 'regenMana', 'soin', 'portee', 'esquive', 'epines', 'invoc', 'bouclier', 'executer', 'degBoss'];
// Au niveau 4, chaque héros choisit ce qu'il devient : une spécialité, qui lui ouvre aussi une troisième voie.
const Ar = (id, nom, voie, desc, mods, effet) => ({ id, nom, voie, desc, mods, effet });
export const ARCHETYPES = {
  chevalier: [Ar('bastion', 'Bastion', 'Vie', '+20 % PV, l’équipe gagne +10 armure.', { pvPct: 20, equipe: { arm: 10 } }), Ar('capitaine', 'Capitaine', 'Sauvage', '+25 % attaque, l’équipe gagne +10 % vitesse d’attaque.', { atkPct: 25, equipe: { vit: 10 } })],
  paladin: [Ar('vengeur', 'Vengeur', 'Acier', '+30 % attaque, +8 % vol de vie.', { atkPct: 30, vol: 8 }), Ar('gardien', 'Gardien du seuil', 'Arcane', '+25 % soins, bouclier quand il passe à mi-vie.', { soin: 25, pvPct: 8 }, 'egide')],
  barbare: [Ar('ecorche', 'Écorché', 'Ombre', 'Revient une fois à la vie, +15 % attaque.', { atkPct: 15 }, 'second_souffle'), Ar('fleau', 'Fléau', 'Arcane', 'Ses coups font saigner, +15 % vitesse d’attaque.', { vit: 15 }, 'saignement')],
  mage: [Ar('incendiaire', 'Incendiaire', 'Sauvage', '+45 % puissance des sorts, ses attaques brûlent.', { mag: 45 }, 'brulure'), Ar('glacier', 'Glacier', 'Vie', '+18 % puissance des sorts, +15 % PV, ses attaques gèlent.', { mag: 18, pvPct: 15 }, 'gel')],
  voleur: [Ar('assassin', 'Assassin', 'Acier', '+20 % critique, +60 % dégâts critiques, +8 % PV.', { crit: 20, critDeg: 60, pvPct: 8 }), Ar('ombre_v', 'Passe-muraille', 'Arcane', '+15 % esquive, +15 % PV, +6 % vol de vie.', { esquive: 15, pvPct: 15, vol: 6 })],
  necromancien: [Ar('fossoyeur', 'Fossoyeur', 'Vie', 'Invocations 45 % plus fortes, +8 % PV.', { invoc: 45, pvPct: 8 }), Ar('pestifere', 'Pestiféré', 'Sauvage', '+25 % puissance des sorts, ses victimes explosent.', { mag: 25 }, 'explosion_mort')],
  acrobate: [Ar('funambule', 'Funambule', 'Ombre', '+15 % critique, +14 % esquive, +12 % vitesse d’attaque.', { crit: 15, esquive: 14, vit: 12 }), Ar('lame_dansee', 'Lame dansée', 'Foi', '+20 % attaque, ses attaques rebondissent.', { atkPct: 20 }, 'ricochet')],
  soigneur: [Ar('chirurgien', 'Chirurgien', 'Acier', '+20 % soins, l’équipe gagne +6 % PV.', { soin: 20, equipe: { pvPct: 6 } }), Ar('herboriste', 'Herboriste noir', 'Ombre', '+45 % attaque, ses attaques brûlent, −10 % soins.', { atkPct: 45, soin: -10 }, 'brulure')],
  pretre: [Ar('exorciste', 'Exorciste', 'Ombre', '+40 % puissance des sorts, +25 % dégâts contre les gardiens.', { mag: 40, degBoss: 25 }), Ar('choriste', 'Choriste', 'Vie', 'Une fois sur quatre, sa Litanie se répète. +1 mana par seconde.', { regenMana: 1 }, 'double_sort')]
};
export const archeDe = h => h.arche && (ARCHETYPES[h.classe] || []).find(x => x.id === h.arche) || null;
export const voiesDe = h => { const a = archeDe(h); return a ? [...CLASSES[h.classe].voies, a.voie] : CLASSES[h.classe].voies; };
// Serments : l'équipe en vote un à l'entrée de chaque strate. Toujours un gain et un prix, pour les trois héros.
const Pa = (id, nom, texte, gain, prix, mods, tout) => ({ id, nom, texte, gain, prix, mods, tout });
export const PACTES = Object.fromEntries([
  Pa('sang', 'Serment du sang', 'On jure en se coupant la main, pas trop profond.', '+18 % attaque, +5 % vol de vie', '−12 % PV', { atkPct: 18, vol: 5, pvPct: -12 }),
  Pa('pierre', 'Serment de la pierre', 'On jure debout, sans bouger, jusqu’à ne plus sentir ses pieds.', '+18 % PV, +8 armure', '−12 % vitesse d’attaque', { pvPct: 18, arm: 8, vit: -12 }),
  Pa('silence', 'Serment du silence', 'On ne dira plus un mot avant la prochaine porte.', '+25 % puissance des sorts, +15 mana de départ', '−12 % attaque', { mag: 25, mana: 15, atkPct: -12 }),
  Pa('hate', 'Serment de la hâte', 'On monte en courant. Ce qui tombe reste où il tombe.', '+20 % vitesse d’attaque, +6 % esquive', '−10 armure et résistance', { vit: 20, esquive: 6, arm: -10, res: -10 }),
  Pa('huile', 'Serment de l’huile', 'On vend un manteau pour remplir la lampe.', '+1 torche tout de suite', '−8 % PV', { pvPct: -8 }, { torche: 1 }),
  Pa('dette', 'Serment de la dette', 'Morne avance l’argent. Il n’écrit rien, il se souvient.', '+90 or tout de suite', '−8 % attaque et −10 % puissance des sorts', { atkPct: -8, mag: -10 }, { or: 90 }),
  Pa('oeil', 'Serment de l’œil', 'On jure de regarder ce qu’on tue.', '+14 % critique, +25 % dégâts critiques', '−20 % soins donnés', { crit: 14, critDeg: 25, soin: -20 }),
  Pa('seuil', 'Serment du seuil', 'On ne passera qu’ensemble, ou pas.', 'Bouclier de 18 % des PV au début des combats', '−8 % vitesse d’attaque', { bouclier: 18, vit: -8 }),
  Pa('maitre', 'Serment du chef-d’œuvre', 'Un maçon ne compte que la dernière pierre.', '+22 % dégâts contre les gardiens', '−6 % attaque', { degBoss: 22, atkPct: -6 }),
  Pa('curee', 'Serment de la curée', 'On ne laisse personne agoniser. C’est presque de la bonté.', 'Achève les ennemis sous 9 % de leurs PV', '−8 résistance', { executer: 9, res: -8 })
].map(p => [p.id, p]));
export const talentDe = (classe, id) => CLASSES[classe].talents.find(t => t.id === id) || TALENTS_COMMUNS.find(t => t.id === id) || null;
export function sources(hero) {
  return (hero.talents || []).map(id => talentDe(hero.classe, id)).concat((hero.objets || []).map(id => OBJETS[id]), (hero.pactes || []).map(id => PACTES[id]), archeDe(hero)).filter(Boolean);
}
export function ajoute(a, m) { if (m) for (const k of NUM) if (m[k]) a[k] = (a[k] || 0) + m[k]; return a; }
export const mod = v => Math.floor((v - 10) / 2);

// Voies actives d'une équipe : { nom: vrai } si deux classes différentes la partagent.
export function voiesActives(heros) {
  const vus = {}, n = {};
  for (const h of heros) { if (vus[h.classe]) continue; vus[h.classe] = 1; for (const v of voiesDe(h)) n[v] = (n[v] || 0) + 1; }
  return Object.keys(VOIES).filter(v => n[v] >= 2);
}
// Bonus venus de l'équipe entière (voies + mods.equipe de chacun).
export function modsEquipe(heros) {
  const a = {};
  for (const v of voiesActives(heros)) ajoute(a, VOIES[v].mods);
  for (const h of heros) for (const s of sources(h)) if (s.mods && s.mods.equipe) ajoute(a, s.mods.equipe);
  return a;
}
// calcule(hero) : fiche seule ; calcule(hero, modsEquipe(heros)) : avec l'équipe.
export function calcule(hero, extra) {
  const b = CLASSES[hero.classe].base, s = hero.stats || CLASSES[hero.classe].stats, n = (hero.niveau || 1) - 1, m = ajoute({}, extra);
  for (const x of sources(hero)) ajoute(m, x.mods);
  if (!extra) for (const x of sources(hero)) if (x.mods && x.mods.equipe) ajoute(m, x.mods.equipe);
  const g = k => m[k] || 0, F = mod(s.FOR), D = mod(s.DEX), K = mod(s.CON), I = mod(s.INT), W = mod(s.SAG), H = mod(s.CHA);
  const melee = b.portee === 1, bless = Math.max(0.4, 1 - 0.1 * (hero.blessures || 0));
  const pv = Math.max(50, Math.round((b.pv * (1 + 0.09 * n) + 30 * K + 12 * F + g('pv')) * Math.max(0.3, 1 + g('pvPct') / 100) * bless));
  return {
    pv, atk: Math.max(5, Math.round((b.atk * (1 + 0.08 * n) + (melee ? 3 * Math.max(F, D) : 0) + g('atk')) * Math.max(0.3, 1 + g('atkPct') / 100))),
    arm: Math.max(0, b.arm + 2 * K + n + g('arm')), res: Math.max(0, b.res + 2 * W + n + g('res')),
    vit: Math.max(0.3, Math.round(b.vit * Math.max(0.4, 1 + (4 * D + g('vit')) / 100) * 100) / 100), portee: Math.max(1, b.portee + g('portee')),
    manaMax: b.manaMax, mana: Math.min(b.manaMax, Math.max(0, b.mana + 4 * H + g('mana'))),
    mag: 6 * Math.max(I, W) + 8 * n + g('mag'), crit: Math.max(0, 5 + 3 * D + g('crit')), critDeg: 60 + g('critDeg'), esquive: Math.min(60, Math.max(0, 2 * D + g('esquive'))),
    vol: g('vol'), regenMana: 2 + g('regenMana'), soin: 5 * W + g('soin'), epines: g('epines'), invoc: g('invoc'), bouclier: g('bouclier'),
    executer: g('executer'), degBoss: g('degBoss'), de: H, agilite: D,
  };
}
