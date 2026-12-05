import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
} from 'react-native';
import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { niveauxFrancais } from '../data/niveauxFrancais';
import { updateGameProgression } from './GameProgressionService';

/**
 * retire la ponctuation autour d'un mot pour pouvoir le comparer
 * ex: "vite." -> "vite"
 */
function nettoyer(mot: string): string {
  return mot.replace(/[.,!?;:…]/g, '');
}

export default function FrancaisGameScreen({ route }) {
  const navigation = useNavigation();
  // index du niveau envoye par l'ecran de selection (0 = niveau 1)
  const {niveau,id} = route.params;
  const niveauActuel = niveauxFrancais[niveau];
  const questions = niveauActuel.questions;

  const [index, setIndex] = useState(0); // numero de la question en cours
  const [erreur, setErreur] = useState(false); // true si la derniere reponse est fausse
  const [nbErreurs, setNbErreurs] = useState(0); // nombre total d'erreurs sur le niveau
  const [termine, setTermine] = useState(false); // true une fois toutes les questions reussies
  const [texteLu, setTexteLu] = useState(!niveauActuel.texte); // false tant que le texte n'a pas ete lu
  const [motTrouve, setMotTrouve] = useState(false); // correction : true une fois le mot faux trouve

  const question = questions[index];
  // jeu de correction : tant que le mot faux n'est pas trouve, les mots de la phrase sont des boutons
  const chercheMotFaux = !!question.motFaux && !motTrouve;

  /**
   * passe a la question suivante, ou termine le niveau si c'etait la derniere
   */
  function questionSuivante() {
    setErreur(false);
    setMotTrouve(false);
    if (index < questions.length - 1) {
      setIndex(index + 1);
    } else {
      setTermine(true);
      updateGameProgression(id,"francais",niveau)
    }
  }

  /**
   * compte une erreur et affiche le message, l'enfant reessaie la meme question
   */
  function mauvaiseReponse() {
    setErreur(true);
    setNbErreurs(nbErreurs + 1);
  }

  /**
   * jeu de correction, etape 1 : verifie que le mot touche est le mot mal ecrit
   * @param mot mot de la phrase touche par l'enfant
   */
  function verifierMot(mot: string) {
    if (nettoyer(mot) === question.motFaux) {
      setErreur(false);
      setMotTrouve(true);
    } else {
      mauvaiseReponse();
    }
  }

  /**
   * verifie le choix de l'enfant parmi les boutons de reponse
   * @param choix valeur du bouton presse
   */
  function verifier(choix: string) {
    if (choix === question.reponse) {
      questionSuivante();
    } else {
      mauvaiseReponse();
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
    setTexteLu(!niveauActuel.texte);
    setMotTrouve(false);
  }

  /**
   * affiche la phrase mot par mot
   * - le motEnValeur est colore (ex: le verbe a analyser)
   * - correction etape 1 : chaque mot est un bouton
   * - correction etape 2 : le mot faux est colore
   */
  function afficherPhrase(phrase: string) {
    const mots = phrase.split(' ');
    const motsEnValeur = question.motEnValeur ? question.motEnValeur.split(' ') : [];
    return (
      <View style={style.phrase}>
        {mots.map((mot, i) => {
          const enValeur =
            motsEnValeur.includes(nettoyer(mot)) ||
            (motTrouve && nettoyer(mot) === question.motFaux);
          if (chercheMotFaux) {
            return (
              <TouchableOpacity
                key={i}
                style={style.motButton}
                onPress={() => verifierMot(mot)}
              >
                <Text style={style.mot}>{mot}</Text>
              </TouchableOpacity>
            );
          }
          return (
            <Text key={i} style={[style.mot, enValeur && style.motEnValeur]}>
              {mot}
            </Text>
          );
        })}
      </View>
    );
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
            {niveau < niveauxFrancais.length - 1 && (
              <TouchableOpacity
                style={style.actionButton}
                onPress={() =>
                  // replace : remplace l'ecran actuel au lieu d'en empiler un nouveau
                  navigation.replace('FrancaisGame', { niveau: niveau + 1,id })
                }
              >
                <Text style={style.actionText}>Niveau suivant</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={style.actionButton} onPress={rejouer}>
              <Text style={style.actionText}>Rejouer</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={style.actionButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={style.actionText}>Retour aux niveaux</Text>
            </TouchableOpacity>
          </View>
        ) : !texteLu ? (
          // jeu de comprehension : lecture du texte avant les questions
          <View style={style.lectureContainer}>
            <Text style={style.title}>Lis bien le texte</Text>
            <ScrollView style={style.texteContainer}>
              <Text style={style.texte}>{niveauActuel.texte}</Text>
            </ScrollView>
            <TouchableOpacity
              style={style.actionButton}
              onPress={() => setTexteLu(true)}
            >
              <Text style={style.actionText}>J'ai lu, je commence</Text>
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
              <Text style={style.consigne}>
                {motTrouve ? 'Choisis la bonne orthographe' : question.consigne}
              </Text>
              {question.phrase && afficherPhrase(question.phrase)}
              {erreur && (
                <Text style={style.erreur}>Ce n'est pas ça, réessaie !</Text>
              )}
              {niveauActuel.texte && (
                <TouchableOpacity onPress={() => setTexteLu(false)}>
                  <Text style={style.relire}>Relire le texte</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* boutons de reponse (caches tant que le mot faux n'est pas trouve) */}
            {!chercheMotFaux && (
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
            )}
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
    gap: 20,
    marginVertical: 24,
    padding: 16,
    backgroundColor: '#ffffffcc',
    borderWidth: 5,
    borderColor: '#20232a',
    borderRadius: 10,
  },
  consigne: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  phrase: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  mot: {
    fontSize: 26,
  },
  motEnValeur: {
    color: '#e76f51',
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
  motButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 2,
    borderColor: '#20232a',
    borderRadius: 8,
    backgroundColor: '#f4e3b2',
  },
  erreur: {
    color: '#870606',
    fontSize: 18,
    fontWeight: 'bold',
  },
  relire: {
    fontSize: 16,
    fontStyle: 'italic',
    textDecorationLine: 'underline',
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
    minWidth: 140,
    minHeight: 70,
    paddingHorizontal: 12,
    borderWidth: 5,
    borderStyle: 'solid',
    borderColor: '#20232a',
    backgroundColor: '#e9a6c9bc',
    borderRadius: 10,
  },
  choixText: {
    fontSize: 20,
    fontStyle: 'italic',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  lectureContainer: {
    flex: 1,
    gap: 16,
    alignItems: 'center',
  },
  texteContainer: {
    flex: 1,
    width: '100%',
    padding: 16,
    backgroundColor: '#ffffffdd',
    borderWidth: 5,
    borderColor: '#20232a',
    borderRadius: 10,
  },
  texte: {
    fontSize: 22,
    lineHeight: 34,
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
  actionText: {
    fontSize: 25,
    fontStyle: 'italic',
    fontWeight: 'bold',
  },
});
