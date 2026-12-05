import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { niveauxMath } from '../data/niveauxMath';
import { updateGameProgression } from './GameProgressionService';

export default function MathGameScreen({ route }) {
  const navigation = useNavigation();
  // index du niveau envoye par l'ecran de selection (0 = niveau 1)
  const {niveau,id} = route.params;
  const questions = niveauxMath[niveau];

  const [index, setIndex] = useState(0); // numero de la question en cours
  const [erreur, setErreur] = useState(false); // true si la derniere reponse est fausse
  const [nbErreurs, setNbErreurs] = useState(0); // nombre total d'erreurs sur le niveau
  const [termine, setTermine] = useState(false); // true une fois toutes les questions reussies

  const question = questions[index];

  /**
   * verifie le choix de l'enfant
   * bonne reponse : question suivante, ou fin du niveau si c'etait la derniere
   * mauvaise reponse : message d'erreur, l'enfant reessaie la meme question
   * @param choix valeur du bouton presse
   */
  function verifier(choix: string) {
    if (choix === question.reponse) {
      setErreur(false);
      if (index < questions.length - 1) {
        setIndex(index + 1);
      } else {
        setTermine(true);
        updateGameProgression(id,"math",niveau)
      }
    } else {
      setErreur(true);
      setNbErreurs(nbErreurs + 1);
    }
  }

  /**
   * remet le niveau a zero pour rejouer
   */
  function rejouer() {
    setIndex(0);
    setErreur(false);
    setNbErreurs(0);
    setTermine(false);
  }

  return (
    <View style={style.rootContainer}>
      <Image
        source={require('../assets/fables_hiver.png')}
        style={[style.backgroundImage, StyleSheet.absoluteFill]}
      />

      <SafeAreaView style={style.contentContainer}>
        {termine ? (
          // ecran de fin de niveau
          <View style={style.finContainer}>
            <Text style={style.title}>Bravo !</Text>
            <Text style={style.message}>
              Niveau terminé avec {nbErreurs} erreur{nbErreurs > 1 ? 's' : ''}
            </Text>
            {niveau < niveauxMath.length - 1 && (
              <TouchableOpacity
                style={style.actionButton}
                onPress={() =>
                  // replace : remplace l'ecran actuel au lieu d'en empiler un nouveau
                  navigation.replace('MathGame', { niveau: niveau + 1,id })
                }
              >
                <Text style={style.choixText}>Niveau suivant</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={style.actionButton} onPress={rejouer}>
              <Text style={style.choixText}>Rejouer</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={style.actionButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={style.choixText}>Retour aux niveaux</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* progression */}
            <Text style={style.progression}>
              Niveau {niveau + 1} - Question {index + 1} / {questions.length}
            </Text>

            {/* zone de la question */}
            <View style={style.questionContainer}>
              {question.enonce && (
                <Text style={style.enonce}>{question.enonce}</Text>
              )}
              {question.image && (
                <Image source={question.image} style={style.questionImage} />
              )}
              <View style={style.calcul}>
                {question.elements.map((element, i) => (
                  <Text
                    key={i}
                    style={[style.element, element === '?' && style.inconnue]}
                  >
                    {element}
                  </Text>
                ))}
              </View>
              {erreur && (
                <Text style={style.erreur}>Ce n'est pas ça, réessaie !</Text>
              )}
            </View>

            {/* boutons de reponse */}
            <View style={style.choixContainer}>
              {question.choix.map(choix => (
                <TouchableOpacity
                  key={choix}
                  style={style.choixButton}
                  onPress={() => verifier(choix)}
                >
                  <Text style={style.choixText}>{choix}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}
      </SafeAreaView>
    </View>
  );
}

const style = StyleSheet.create({
  rootContainer: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    padding: 24,
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  title: {
    marginTop: 16,
    paddingVertical: 8,
    textAlign: 'center',
    fontSize: 30,
    fontWeight: 'bold',
  },
  progression: {
    marginTop: 16,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: 'bold',
  },
  questionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    marginVertical: 24,
    padding: 16,
    backgroundColor: '#ffffffcc',
    borderWidth: 5,
    borderColor: '#20232a',
    borderRadius: 10,
  },
  enonce: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  questionImage: {
    width: 150,
    height: 150,
    resizeMode: 'contain',
  },
  calcul: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  element: {
    fontSize: 45,
    fontWeight: 'bold',
  },
  inconnue: {
    color: '#e76f51',
  },
  erreur: {
    color: '#870606',
    fontSize: 18,
    fontWeight: 'bold',
  },
  choixContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 24,
  },
  choixButton: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 120,
    height: 100,
    borderWidth: 5,
    borderStyle: 'solid',
    borderColor: '#20232a',
    backgroundColor: '#5fa8d3bc',
    borderRadius: 10,
  },
  choixText: {
    fontSize: 30,
    fontStyle: 'italic',
    fontWeight: 'bold',
  },
  finContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
  },
  message: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  actionButton: {
    alignItems: 'center',
    width: '80%',
    borderWidth: 5,
    borderStyle: 'solid',
    borderColor: '#20232a',
    backgroundColor: '#2cae20bc',
    borderRadius: 10,
    padding: 15,
  },
});
