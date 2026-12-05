/**
 * une question de francais, commune a tous les jeux de francais
 * @param consigne ce que l'enfant doit faire (ex: "A quel temps est conjugue le verbe ?")
 * @param phrase phrase affichee sous la consigne (optionnel)
 * @param motEnValeur mot de la phrase affiche en couleur, par exemple le verbe a analyser (optionnel)
 * @param motFaux jeu de correction : mot mal ecrit que l'enfant doit d'abord trouver dans la phrase (optionnel)
 * @param reponse bonne reponse parmi les choix
 * @param choix boutons proposes a l'enfant
 */
export type QuestionFrancais = {
  consigne: string;
  phrase?: string;
  motEnValeur?: string;
  motFaux?: string;
  reponse: string;
  choix: string[];
};

/**
 * un niveau de francais
 * @param texte texte a lire avant de repondre aux questions (optionnel, pour le jeu de comprehension)
 * @param questions liste des questions du niveau
 */
export type NiveauFrancais = {
  texte?: string;
  questions: QuestionFrancais[];
};

const tempsVerbes = ['Présent', 'Imparfait', 'Futur', 'Passé composé'];

/**
 * liste des niveaux de francais
 * niveauxFrancais[0] = niveau 1, niveauxFrancais[1] = niveau 2, etc.
 * pour ajouter un niveau il suffit d'ajouter un objet : le bouton apparait automatiquement
 */
export const niveauxFrancais: NiveauFrancais[] = [
  // niveau 1 : conjugaison, present / imparfait / futur
  {
    questions: [
      {
        consigne: 'À quel temps est conjugué le verbe ?',
        phrase: 'Le renard mange le fromage.',
        motEnValeur: 'mange',
        reponse: 'Présent',
        choix: ['Présent', 'Imparfait', 'Futur'],
      },
      {
        consigne: 'À quel temps est conjugué le verbe ?',
        phrase: 'Le corbeau chantait sur sa branche.',
        motEnValeur: 'chantait',
        reponse: 'Imparfait',
        choix: ['Présent', 'Imparfait', 'Futur'],
      },
      {
        consigne: 'À quel temps est conjugué le verbe ?',
        phrase: 'La tortue gagnera la course.',
        motEnValeur: 'gagnera',
        reponse: 'Futur',
        choix: ['Présent', 'Imparfait', 'Futur'],
      },
    ],
  },
  // niveau 2 : conjugaison, avec le passe compose
  {
    questions: [
      {
        consigne: 'À quel temps est conjugué le verbe ?',
        phrase: 'Le lièvre a couru trop tard.',
        motEnValeur: 'a couru',
        reponse: 'Passé composé',
        choix: tempsVerbes,
      },
      {
        consigne: 'À quel temps est conjugué le verbe ?',
        phrase: 'Les fourmis travaillent tout l’été.',
        motEnValeur: 'travaillent',
        reponse: 'Présent',
        choix: tempsVerbes,
      },
      {
        consigne: 'À quel temps est conjugué le verbe ?',
        phrase: 'La cigale dansera cet hiver.',
        motEnValeur: 'dansera',
        reponse: 'Futur',
        choix: tempsVerbes,
      },
    ],
  },
  // niveau 3 : correction, trouver le mot mal ecrit puis le corriger
  {
    questions: [
      {
        consigne: 'Touche le mot mal écrit',
        phrase: 'Le lièvre cour très vite.',
        motFaux: 'cour',
        reponse: 'court',
        choix: ['court', 'cours', 'courre'],
      },
      {
        consigne: 'Touche le mot mal écrit',
        phrase: 'Les fourmis travaille tout l’été.',
        motFaux: 'travaille',
        reponse: 'travaillent',
        choix: ['travaillent', 'travailles', 'travaillais'],
      },
      {
        consigne: 'Touche le mot mal écrit',
        phrase: 'La cigale a chanter tout l’été.',
        motFaux: 'chanter',
        reponse: 'chanté',
        choix: ['chanté', 'chantait', 'chantée'],
      },
    ],
  },
  // niveau 4 : comprehension de texte
  {
    texte:
      'Un corbeau est perché sur un arbre. Il tient un fromage dans son bec. ' +
      'Un renard passe par là et sent l’odeur du fromage. Il veut le manger ! ' +
      'Le renard dit au corbeau qu’il est très beau et lui demande de chanter. ' +
      'Le corbeau, tout fier, ouvre son bec pour chanter… et le fromage tombe. ' +
      'Le renard l’attrape et s’en va en riant.',
    questions: [
      {
        consigne: 'Qui tient un fromage dans son bec ?',
        reponse: 'Le corbeau',
        choix: ['Le renard', 'Le corbeau', 'La cigale'],
      },
      {
        consigne: 'Que veut le renard ?',
        reponse: 'Le fromage',
        choix: ['L’arbre', 'Le fromage', 'Chanter'],
      },
      {
        consigne: 'Que demande le renard au corbeau ?',
        reponse: 'De chanter',
        choix: ['De danser', 'De voler', 'De chanter'],
      },
      {
        consigne: 'Pourquoi le fromage tombe-t-il ?',
        reponse: 'Le corbeau ouvre son bec',
        choix: ['Le vent souffle', 'Le corbeau ouvre son bec', 'Le renard grimpe'],
      },
    ],
  },
];
