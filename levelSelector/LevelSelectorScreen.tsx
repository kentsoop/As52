import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { niveauxMath } from '../data/niveauxMath';
import { niveauxFrancais } from '../data/niveauxFrancais';
import { getProgression } from './levelSelectorService';

/**
 * ecran de selection du niveau
 * un bouton est cree pour chaque niveau de la matiere choisie (niveauxMath ou niveauxFrancais)
 * seuls les niveaux debloques par la progression du profil sont accessibles
 * le bouton envoie l'index du niveau (0 = niveau 1) et l'id du profil a l'ecran de jeu
 * @param route parametres de navigation : id du profil et matiere choisie ("math" ou "francais")
 */
export default function LevelSelectorScreen({ route }) {
  const navigation = useNavigation();
  // index du dernier niveau debloque par le profil dans cette matiere
  const [progression, setProgression] = useState(0);
  // id du profil et matiere envoyes par l'ecran de choix de la matiere
  const { id, matiere } = route.params;
  // liste des niveaux a afficher selon la matiere
  const niveaux = matiere === 'math' ? niveauxMath : niveauxFrancais;
  // nom de l'ecran de jeu vers lequel naviguer selon la matiere
  const jeu = matiere === 'math' ? 'MathGame' : 'FrancaisGame';

  // recharge la progression a chaque fois que l'ecran redevient visible
  // (au premier affichage et au retour depuis l'ecran de jeu avec goBack)
  // useCallback evite de relancer le chargement a chaque reaffichage
  useFocusEffect(
    useCallback(() => {
      /**
       * recupere la progression du profil dans la bdd et la stocke dans le state
       */
      async function loadProgression() {
        try {
          const prog = await getProgression(id, matiere);
          setProgression(prog);
          console.log(prog);
        } catch (error) {
          console.log(error);
        }
      }

      loadProgression();
    }, [id, matiere]), // relance si le profil ou la matiere change
  );

  return (
    <View style={style.rootContainer}>
      {/* image de fond sur tout l'ecran */}
      <Image
        source={require('../assets/fables_automne.png')}
        style={[style.backgroundImage, StyleSheet.absoluteFill]}
      />
      <SafeAreaView style={style.contentContainer}>
        <View>
          <Text style={style.title}>Choisissez un niveau</Text>
        </View>
        <ScrollView>
          <View style={style.buttonContainer}>
            {/* un bouton par niveau, i = index du niveau (0 = niveau 1) */}
            {niveaux.map((_, i) => (
              <TouchableOpacity
                // niveau pas encore debloque : bouton inactif
                disabled={i > progression}
                key={i}
                // style grise ajoute si le niveau est bloque
                style={[style.button, i > progression && style.disabledButton]}
                // ouvre l'ecran de jeu de la matiere avec le niveau choisi et l'id du profil
                onPress={() => navigation.navigate(jeu, { niveau: i, id: id })}
              >
                {/* numero affiche du niveau (index + 1) */}
                <Text style={style.levelTitle}>{i + 1}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const style = StyleSheet.create({
  // conteneur principal qui occupe tout l'ecran
  rootContainer: {
    flex: 1,
  },
  // contenu place dans la zone sure, avec une marge interieure
  contentContainer: {
    flex: 1,
    padding: 24,
  },
  // grille des boutons de niveau : en ligne avec retour a la ligne
  buttonContainer: {
    flex: 2,
    gap: 5,
    justifyContent: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginLeft: 30,
    marginTop: 60,
  },
  // image de fond etiree sur tout l'ecran
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  // titre de l'ecran
  title: {
    marginTop: 16,
    paddingVertical: 8,
    textAlign: 'center',
    fontSize: 30,
    fontWeight: 'bold',
  },
  // numero du niveau dans le bouton
  levelTitle: {
    textAlign: 'center',
    fontSize: 30,
    fontWeight: 'bold',
  },
  // bouton de niveau debloque (vert)
  button: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 5,
    borderStyle: 'solid',
    borderColor: '#20232a',
    backgroundColor: '#2cae20bc',
    borderRadius: 10,
    padding: 10,
    marginRight: 5,
    marginBottom: 10,
    width: 100,
    height: 100,
  },
  // bouton de niveau bloque (gris fonce)
  disabledButton: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 5,
    borderStyle: 'solid',
    borderColor: '#20232a',
    backgroundColor: '#0d0e0dbc',
    borderRadius: 10,
    padding: 10,
    marginRight: 5,
    marginBottom: 10,
    width: 100,
    height: 100,
  },
  // style de texte de matiere (non utilise dans cet ecran)
  subjectTitle: {
    fontSize: 25,
    fontStyle: 'italic',
    fontWeight: 'bold',
  },
});
