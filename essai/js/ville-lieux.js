export const VLIEUX = [
  { id: 'v-tarif', genre: 'souvenir', x: -13, z: 280, r: 4, titre: 'Tarif', texte: 'Un nom, une fiole. Un visage, trois.', gain: 0 },
  { id: 'v-soulier', genre: 'salle', x: -124, z: 204, r: 13, ry: 0, titre: 'Objets laissés', texte: 'Un soulier d’enfant. Ticket 412.', gain: 1 },
  { id: 'v-atelier', genre: 'salle', x: 74, z: 204, r: 13, ry: Math.PI, titre: 'Atelier', texte: 'Des visages, rangés par taille.', gain: 2 },
  { id: 'v-bateau', genre: 'salle', x: -122, z: 334, r: 13, ry: Math.PI, titre: 'Un jouet fini', texte: 'Le bateau est payé. Personne n’est venu le prendre.', gain: 1 },
  { id: 'v-voute', genre: 'cave', x: -20, z: 126, r: 12, ry: Math.PI / 2, titre: 'Sous le pont', texte: 'Des fioles vides, par milliers.', gain: 2 },
  { id: 'v-registre', genre: 'salle', x: 34, z: 34, r: 13, ry: Math.PI / 2, titre: 'Registre', texte: 'Émile, six ans. Réglé.', gain: 1 },
  { id: 'v-lits', genre: 'salle', x: -34, z: -88, r: 13, ry: -Math.PI / 2, titre: 'Dortoir', texte: 'Ils revenaient. Une fiole ne suffit jamais.', gain: 1 },
  { id: 'v-affiche', genre: 'souvenir', x: 16, z: -134, r: 4, titre: 'Affiche', texte: 'On n’oublie que ce qu’on demande.', gain: 0 },
  { id: 'v-tour1', genre: 'coffre', x: 166, z: 252, r: 9, tour: 4, titre: 'Veilleur', texte: '', gain: 2 },
  { id: 'v-tour2', genre: 'coffre', x: -176, z: -58, r: 9, tour: 5, titre: 'Veilleur', texte: '', gain: 2 },
  { id: 'v-braise1', genre: 'brasero', x: 62, z: -36, r: 5, vent: [62, -14, 64], titre: 'Brasero', texte: '', gain: 0 },
  { id: 'v-braise2', genre: 'brasero', x: -46, z: -176, r: 5, vent: [-46, -150, 80], titre: 'Brasero', texte: '', gain: 0 },
  { id: 'v-ecran', genre: 'lampes', x: 142, z: 78, r: 12, titre: 'Théâtre d’ombres', texte: 'Une mère, un enfant, une vague. La toile est déchirée ensuite.', gain: 2 },
  { id: 'v-bourreau', genre: 'gardien', type: 'bourreau', x: 150, z: -104, r: 23, titre: 'Le Bourreau', texte: '', gain: 3 },
  { id: 'v-jumeaux', genre: 'gardien', type: 'jumeaux', x: 148, z: 129, r: 17, titre: 'Les Jumeaux', texte: '', gain: 3 },
  { id: 'v-marchand', genre: 'marchand', x: 60, z: -92, r: 8, titre: 'Le Prêteur', texte: '', gain: 0 },
  { id: 'v-visage', genre: 'souvenir', x: 62, z: -200, r: 6, titre: 'Lettre O', texte: 'Son masque est là, avec son nom dessus.', gain: 3 }
];
export const PORTES = [
  { id: 'p-canal', x: -60, z: 59, ry: Math.PI, w: 11 }, { id: 'p-ouest', x: -174, z: -31, ry: Math.PI, w: 9 }, { id: 'p-est', x: 174, z: -31, ry: Math.PI, w: 9 }, { id: 'p-haut', x: 112, z: -171, ry: Math.PI, w: 11 }
];
