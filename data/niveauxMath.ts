import { ImageSourcePropType } from 'react-native';

/**
 * une question de mathematiques, commune a tous les jeux de maths
 * @param elements elements du calcul dans l'ordre d'affichage, avec un '?' a trouver
 * @param reponse valeur qui remplace le '?'
 * @param choix boutons proposes a l'enfant (chiffres, operateurs, noms de formes...)
 * @param enonce phrase affichee au dessus du calcul (optionnel, pour le QCM)
 * @param image image affichee au dessus du calcul (optionnel, pour la geometrie)
 */
export type QuestionMath = {
  elements: string[];
  reponse: string;
  choix: string[];
  enonce?: string;
  image?: ImageSourcePropType;
};

/**
 * liste des niveaux de maths
 * chaque niveau est une liste de questions
 * niveauxMath[0] = niveau 1, niveauxMath[1] = niveau 2, etc.
 * pour ajouter un niveau il suffit d'ajouter une liste : le bouton apparait automatiquement
 */
export const niveauxMath: QuestionMath[][] = [
  // niveau 1 : additions simples
  [
    { elements: ['1', '+', '1', '=', '?'], reponse: '2', choix: ['1', '2', '3', '4'] },
    { elements: ['2', '+', '1', '=', '?'], reponse: '3', choix: ['2', '3', '4', '5'] },
    { elements: ['?', '+', '2', '=', '4'], reponse: '2', choix: ['1', '2', '3', '4'] },
  ],
  // niveau 2 : soustractions
  [
    { elements: ['5', '-', '2', '=', '?'], reponse: '3', choix: ['2', '3', '4', '7'] },
    { elements: ['7', '-', '?', '=', '4'], reponse: '3', choix: ['1', '2', '3', '4'] },
    { elements: ['9', '-', '5', '=', '?'], reponse: '4', choix: ['3', '4', '5', '14'] },
  ],
  // niveau 3 : trouver l'operateur
  [
    { elements: ['2', '?', '1', '=', '3'], reponse: '+', choix: ['+', '-', '×', '÷'] },
    { elements: ['6', '?', '2', '=', '4'], reponse: '-', choix: ['+', '-', '×', '÷'] },
    { elements: ['3', '?', '2', '=', '6'], reponse: '×', choix: ['+', '-', '×', '÷'] },
  ],
  // niveau 4 : petits problemes (QCM)
  [
    {
      enonce: 'Combien de pattes ont deux chats ?',
      elements: ['?'],
      reponse: '8',
      choix: ['4', '6', '8', '10'],
    },
    {
      enonce: 'Le corbeau a 3 fromages, le renard en prend 1. Combien en reste-t-il ?',
      elements: ['?'],
      reponse: '2',
      choix: ['1', '2', '3', '4'],
    },
  ],
];
