import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { Profil } from './Profils/models/ProfilModel';
import { getSelectedProfil } from './Profils/services/ProfilService';

/**
 * ecran de choix de la matiere
 * affiche un message de bienvenue avec le prenom du profil selectionne
 * chaque bouton ouvre l'ecran de selection des niveaux de la matiere choisie
 * @param route parametres de navigation : id du profil selectionne dans l'ecran des profils
 */
export default function SubjectSelectScreen({ route }) {
  // id du profil envoye par l'ecran des profils
  const id = route.params.id;
  const navigation = useNavigation();

  // profil selectionne, null tant qu'il n'est pas charge depuis la bdd
  const [selectedProfil, setSelectedProfil] = useState<Profil | null>(null);

  // charge le profil a l'ouverture de l'ecran, puis a chaque changement d'id
  useEffect(() => {
    /**
     * recupere le profil correspondant a l'id dans la bdd et le stocke dans le state
     */
    async function loadProfil() {
      try {
        const profil = await getSelectedProfil(id);
        setSelectedProfil(profil);
        console.log(profil);
      } catch (error) {
        console.log(error);
      }
    }

    loadProfil();
  }, [id]);

  return (
    <View style={style.rootContainer}>
      {/* image de fond sur tout l'ecran */}
      <Image
        source={require('./assets/fables_wallpaper.png')}
        style={[style.backgroundImage, StyleSheet.absoluteFill]}
      />

      <SafeAreaView style={style.contentContainer}>
        <View>
          {/* message de bienvenue : le prenom s'affiche une fois le profil charge */}
          <Text style={style.title}>
            Bienvenue {selectedProfil ? selectedProfil.prenom : ''}
          </Text>

          <Text style={style.title}>Choisissez une matière</Text>
        </View>

        <View style={style.buttonContainer}>
          {/* ouvre la selection des niveaux de math avec l'id du profil */}
          <TouchableOpacity
            style={style.button}
            onPress={() =>
              navigation.navigate('LevelSelector', { id: id, matiere: 'math' })
            }
          >
            <Text style={style.subjectTitle}>MATHÉMATIQUE</Text>
          </TouchableOpacity>

          {/* ouvre la selection des niveaux de francais avec l'id du profil */}
          <TouchableOpacity
            style={style.button}
            onPress={() =>
              navigation.navigate('LevelSelector', {
                id: id,
                matiere: 'francais',
              })
            }
          >
            <Text style={style.subjectTitle}>FRANÇAIS</Text>
          </TouchableOpacity>
        </View>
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
  // zone des boutons de matiere, centree verticalement
  buttonContainer: {
    flex: 2,
    justifyContent: 'center',
    gap: 24,
  },
  // image de fond etiree sur tout l'ecran
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  // titres de l'ecran (bienvenue et consigne)
  title: {
    marginTop: 16,
    paddingVertical: 8,
    textAlign: 'center',
    fontSize: 30,
    fontWeight: 'bold',
  },
  // bouton de matiere (orange)
  button: {
    alignItems: 'center',
    borderWidth: 5,
    borderStyle: 'solid',
    borderColor: '#20232a',
    backgroundColor: '#fb8761bc',
    borderRadius: 10,
    padding: 50,
  },
  // texte des boutons de matiere
  subjectTitle: {
    fontSize: 25,
    fontStyle: 'italic',
    fontWeight: 'bold',
  },
});
