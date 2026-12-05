import { createStaticNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SubjectSelectScreen from './SubjectSelectScreen';
import ProfilScreen from './Profils/ProfilScreen';
import LevelSelectorScreen from './levelSelector/LevelSelectorScreen';
import MathGameScreen from './Jeux/MathGameScreen';
import FrancaisGameScreen from './Jeux/FrancaisGameScreen';

/**
 * declaration de la pile de navigation de l'application
 * chaque ecran recoit un nom, utilise ensuite avec navigation.navigate('Nom')
 * fonctionne comme une pile : un nouvel ecran s'empile au-dessus, goBack le retire
 */
const RootStack = createNativeStackNavigator({
  // ecran affiche au lancement : la selection du profil
  initialRouteName: 'Profil',
  screenOptions: {
    // masque la barre de titre ajoutee par defaut par react navigation
    headerShown: false,
  },
  screens: {
    // choix de la matiere (math ou francais)
    Subject: SubjectSelectScreen,
    // selection, creation et suppression des profils
    Profil: ProfilScreen,
    // choix du niveau de la matiere selectionnee
    LevelSelector: LevelSelectorScreen,
    // ecran de jeu commun a tous les jeux de math
    MathGame: MathGameScreen,
    // ecran de jeu commun a tous les jeux de francais
    FrancaisGame: FrancaisGameScreen,
  },
});

// transforme la declaration de la pile en composant affichable
const Navigation = createStaticNavigation(RootStack);

/**
 * composant principal de l'application
 * affiche la navigation, qui gere elle-meme l'affichage des ecrans
 */
export default function App() {
  return <Navigation />;
}
