import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Modal,
  TextInput,
  ScrollView,
  FlatList,
  Switch,
} from 'react-native';
import { useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import {
  getProfils,
  saveProfil,
  getPassword,
  savePassword,
  deleteProfil,
} from './services/ProfilService';

/**
 * ecran de selection des profils, premier ecran de l'application
 * l'enfant choisit son profil pour jouer
 * en mode admin (mot de passe parental), le parent peut creer et supprimer des profils
 */
export default function ProfilScreen() {
  const navigation = useNavigation();
  // visibilite du formulaire de creation de profil
  const [isProfilFormVisible, setProfilFormVisible] = useState(false);
  // visibilite du formulaire de saisie du mot de passe administrateur
  const [isAdminFormVisible, setAdminFormVisible] = useState(false);
  // liste des profils affichee dans la FlatList
  const [profils, setProfils] = useState<any[]>([]);
  // mot de passe administrateur enregistre en bdd (vide si pas encore cree)
  const [adminPassword, setAdminPassword] = useState('');
  // true quand le parent a saisi le bon mot de passe : affiche les boutons de gestion
  const [isAdminMode, setAdminMode] = useState(false);
  // true quand le parent a choisi de supprimer un profil : le prochain profil touche est supprime
  const [isDeleteMode, setDeleteMode] = useState(false);

  // chargement initial, execute une seule fois a l'ouverture de l'ecran
  useEffect(() => {
    /**
     * recupere la liste des profils dans la bdd et la stocke dans le state
     */
    async function chargerProfils() {
      try {
        const liste = await getProfils();
        setProfils(liste);
      } catch (error) {
        console.log(error);
      }
    }
    /**
     * recupere le mot de passe administrateur dans la bdd
     * si aucun mot de passe n'existe (premier lancement), ouvre le formulaire pour le creer
     */
    async function chargerPassword() {
      try {
        const password = await getPassword();
        console.log('password :', JSON.stringify(password));
        setAdminPassword(password);
        if (!password) {
          setAdminFormVisible(true);
        }
      } catch (error) {
        console.log(error);
      }
    }
    chargerProfils();
    chargerPassword();
  }, []);

  /**
   * verifie le mot de passe saisi dans le formulaire admin
   * premier lancement (aucun mot de passe en bdd) : enregistre le mot de passe saisi
   * sinon : compare la saisie au mot de passe enregistre et passe en mode admin si correct
   * @param saisie mot de passe saisi par l'utilisateur
   * @returns true si le mot de passe est correct (ou vient d'etre cree), false sinon
   */
  async function validerAdmin(saisie: string): Promise<boolean> {
    // premier lancement : creation du mot de passe
    if (!adminPassword) {
      await savePassword(saisie);
      setAdminPassword(saisie);
      setAdminFormVisible(false);
      return true;
    }
    // mot de passe incorrect : le formulaire reste ouvert et affiche l'erreur
    if (saisie !== adminPassword) {
      return false;
    }
    // mot de passe correct : fermeture du formulaire et passage en mode admin
    setAdminFormVisible(false);
    setAdminMode(true);
    return true;
  }

  /**
   * enregistre le nouveau profil puis recharge la liste pour l'afficher
   * @param nom nom du nouveau profil
   * @param prenom prenom du nouveau profil
   * @param age age du nouveau profil
   */
  async function enregistrerProfil(nom: string, prenom: string, age: string) {
    try {
      await saveProfil(nom, prenom, age);
      const liste = await getProfils();
      setProfils(liste);
    } catch (error) {
      console.log(error);
    }
  }

  /**
   * supprime un profil dans la bdd puis le retire de la liste affichee
   * filter cree une nouvelle liste sans le profil supprime, ce qui reaffiche la FlatList
   * @param id identifiant du profil a supprimer
   */
  async function supprimerProfil(id: number) {
    try {
      await deleteProfil(id);
      setProfils(profils.filter(p => p.id !== id));
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <View style={style.rootContainer}>
      {/* image de fond sur tout l'ecran */}
      <Image
        source={require('../assets/fables_nuit.png')}
        style={[style.backgroundImage, StyleSheet.absoluteFill]}
      />
      <SafeAreaView style={style.contentContainer}>
        <Text style={style.title}>SELECTION DE PROFIL</Text>

        {/* interrupteur du mode admin, en haut a droite */}
        <View style={style.switchContainer}>
          <Text style={style.switchText}>
            {isAdminMode ? 'Désactiver mode admin' : 'Activé mode admin'}
          </Text>
          <Switch
            trackColor={{ false: '#767577', true: '#81b0ff' }}
            thumbColor={isAdminMode ? '#f5dd4b' : '#f4f3f4'}
            ios_backgroundColor="#3e3e3e"
            onValueChange={valeur => {
              if (valeur) {
                // activation : on demande d'abord le mot de passe
                setAdminFormVisible(true);
              } else {
                // desactivation : pas besoin de mot de passe
                setAdminMode(false);
              }
            }}
            // le switch n'est active que lorsque le mot de passe a ete valide
            value={isAdminMode}
          />
        </View>

        {/* liste des profils */}
        <ScrollView style={style.profilContainer}>
          <FlatList
            data={profils}
            renderItem={({ item }) => (
              <TouchableOpacity
                // bouton rouge si le mode suppression est actif (en mode admin uniquement)
                style={[
                  style.ProfilSelectButton,
                  isDeleteMode && isAdminMode && style.ProfilEraseButton,
                ]}
                onPress={() => {
                  // fonctionnement normal : selection du profil pour jouer
                  if (!isDeleteMode) {
                    setAdminMode(false); // l'enfant prend la main : on quitte le mode admin
                    // ouvre l'ecran des matieres en lui envoyant l'id du profil choisi
                    navigation.navigate('Subject', {
                      id: item.id,
                    });
                  }
                  // mode suppression : le profil touche est supprime puis le mode suppression est desactive
                  else if (isDeleteMode && isAdminMode) {
                    deleteProfil(item.id);
                    supprimerProfil(item.id);
                    setDeleteMode(false);
                  }
                }}
              >
                {/* affichage du profil : prenom, nom et age */}
                <Text style={style.buttonContent}>
                  {item.prenom} {item.nom} ({item.age}ans){' '}
                </Text>
              </TouchableOpacity>
            )}
            // cle unique de chaque element de la liste (doit etre un texte)
            keyExtractor={item => String(item.id)}
          />
        </ScrollView>

        {/* fenetre de creation de profil */}
        <Modal
          visible={isProfilFormVisible}
          animationType="fade"
          transparent
          onRequestClose={() => setProfilFormVisible(false)}
        >
          {/* creation : pas de valeurs initiales, l'action a executer est enregistrerProfil */}
          <ProfilForm
            onClose={() => setProfilFormVisible(false)}
            onSave={enregistrerProfil}
          />
        </Modal>

        {/* boutons de gestion des profils, visibles uniquement en mode admin */}
        {isAdminMode && (
          <View>
            {/* ouvre le formulaire de creation de profil */}
            <TouchableOpacity
              style={style.profilManageButton}
              onPress={() => setProfilFormVisible(true)}
            >
              <Text style={style.buttonContent}>Creer un profil</Text>
            </TouchableOpacity>
            {/* active ou desactive le mode suppression */}
            <TouchableOpacity
              style={style.profilManageButton}
              onPress={() => setDeleteMode(!isDeleteMode)}
            >
              <Text style={style.buttonContent}>supprimer un profil</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* fenetre de saisie du mot de passe administrateur */}
        <Modal
          visible={isAdminFormVisible}
          animationType="fade"
          transparent
          onRequestClose={() => {
            // impossible de fermer tant que le mot de passe n'a pas ete cree
            if (adminPassword) {
              setAdminFormVisible(false);
            }
          }}
        >
          <AdminForm
            // mode creation si aucun mot de passe n'est encore enregistre
            creation={!adminPassword}
            onClose={() => setAdminFormVisible(false)}
            onValidate={validerAdmin}
          />
        </Modal>
      </SafeAreaView>
    </View>
  );
}

/**
 * props du formulaire de profil
 * les valeurs initiales sont optionnelles (vides pour une creation, remplies pour une modification)
 */
type ProfilFormProps = {
  onClose: () => void;
  onSave: (nom: string, prenom: string, age: string) => void;
  initialNom?: string;
  initialPrenom?: string;
  initialAge?: string;
};

/**
 * formulaire reutilisable pour creer ou modifier un profil
 * @param onClose ferme le modal
 * @param onSave action executee a la validation (enregistrerProfil pour une creation, une fonction de mise a jour pour une modification)
 * @param initialNom valeur de depart du champ nom (vide par defaut)
 * @param initialPrenom valeur de depart du champ prenom (vide par defaut)
 * @param initialAge valeur de depart du champ age (vide par defaut)
 */
function ProfilForm({
  onClose,
  onSave,
  initialNom = '',
  initialPrenom = '',
  initialAge = '',
}: ProfilFormProps) {
  // valeurs saisies dans les champs du formulaire
  const [nom, setNom] = useState(initialNom);
  const [prenom, setPrenom] = useState(initialPrenom);
  const [age, setAge] = useState(initialAge);
  // true si au moins un champ est vide (trim retire les espaces)
  const incomplet = !nom.trim() || !prenom.trim() || !age.trim();
  return (
    <SafeAreaView style={style.modalContainer}>
      <View style={style.modalContent}>
        <Text style={[style.modalText, style.title]}>Création de profil</Text>
        {/* champ nom */}
        <TextInput
          style={style.input}
          value={nom}
          onChangeText={setNom}
          placeholder="NOM"
        />
        {/* champ prenom */}
        <TextInput
          style={style.input}
          value={prenom}
          onChangeText={setPrenom}
          placeholder="PRENOM"
        />
        {/* champ age, clavier numerique */}
        <TextInput
          style={style.input}
          value={age}
          onChangeText={setAge}
          keyboardType="numeric"
          placeholder="AGE"
        />
        {/* message affiche tant qu'un champ est vide */}
        {incomplet && (
          <Text style={{ color: '#870606' }}>
            Tout les champs doivent etre remplie
          </Text>
        )}
        {/* bouton d'enregistrement, desactive tant que le formulaire est incomplet */}
        <TouchableOpacity
          onPress={() => {
            onSave(nom, prenom, age);
            onClose();
          }}
          disabled={incomplet}
          style={[style.modalButton, incomplet && style.modalButtonDisabled]}
        >
          <Text style={style.modalText}>enregistrer profil</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

/**
 * props du formulaire administrateur
 */
type AdminFormProps = {
  creation: boolean;
  onClose: () => void;
  onValidate: (password: string) => Promise<boolean>;
};

/**
 * formulaire de saisie du mot de passe administrateur
 * @param creation true au premier lancement (le mot de passe saisi sera enregistre)
 * @param onClose ferme le modal
 * @param onValidate verifie le mot de passe, renvoie true si correct
 */
function AdminForm({ creation, onClose, onValidate }: AdminFormProps) {
  // mot de passe saisi
  const [password, setPassword] = useState('');
  // true si le dernier mot de passe saisi etait incorrect
  const [erreur, setErreur] = useState(false);
  // true si le champ est vide
  const incomplet = !password.trim();
  return (
    <SafeAreaView style={style.modalContainer}>
      <View style={style.modalContent}>
        {/* titre different selon creation ou verification du mot de passe */}
        <Text style={[style.modalText, style.title]}>
          {creation
            ? 'Créer le mot de passe administrateur'
            : 'Mot de passe administrateur'}
        </Text>
        {/* champ du mot de passe, caracteres masques */}
        <TextInput
          secureTextEntry={true}
          style={style.input}
          value={password}
          onChangeText={texte => {
            setPassword(texte);
            setErreur(false); // efface l'erreur des qu'on retape
          }}
          placeholder="Entrer le mot de passe"
        />
        {/* message affiche apres une saisie incorrecte */}
        {erreur && (
          <Text style={{ color: '#870606' }}>Mot de passe incorrect</Text>
        )}
        {/* bouton de validation : attend la reponse de onValidate */}
        <TouchableOpacity
          onPress={async () => {
            const correct = await onValidate(password);
            // mot de passe incorrect : affichage de l'erreur et champ vide
            if (!correct) {
              setErreur(true);
              setPassword('');
            }
          }}
          disabled={incomplet}
          style={[style.modalButton, incomplet && style.modalButtonDisabled]}
        >
          <Text style={style.modalText}>confirmer</Text>
        </TouchableOpacity>
        {/* bouton annuler, masque au premier lancement pour obliger la creation du mot de passe */}
        {!creation && (
          <TouchableOpacity onPress={onClose}>
            <Text style={style.modalText}>annuler</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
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
  // ligne contenant le texte et l'interrupteur du mode admin, alignee a droite
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  // texte a cote de l'interrupteur
  switchText: {
    color: 'white',
  },
  // image de fond etiree sur tout l'ecran
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  // titre de l'ecran et des formulaires
  title: {
    marginTop: 16,
    paddingVertical: 8,
    textAlign: 'center',
    fontSize: 30,
    fontWeight: 'bold',
  },
  // bouton d'un profil (bleu)
  ProfilSelectButton: {
    alignItems: 'center',
    borderWidth: 3,
    borderStyle: 'solid',
    borderColor: '#20232a',
    backgroundColor: '#3730ffbc',
    borderRadius: 10,
    padding: 15,
  },
  // bouton d'un profil en mode suppression (rouge)
  ProfilEraseButton: {
    alignItems: 'center',
    borderWidth: 3,
    borderStyle: 'solid',
    borderColor: '#20232a',
    backgroundColor: '#ff3030bc',
    borderRadius: 10,
    padding: 15,
  },
  // boutons de gestion du mode admin (creer, supprimer)
  profilManageButton: {
    alignItems: 'center',
    borderWidth: 5,
    borderStyle: 'solid',
    borderColor: '#20232a',
    backgroundColor: '#2e29cebc',
    borderRadius: 10,
    padding: 15,
  },
  // zone de la liste des profils
  profilContainer: {
    flex: 2,
    gap: 24,
    margin: 30,
  },
  // texte des boutons
  buttonContent: {
    fontSize: 25,
    fontStyle: 'italic',
    fontWeight: 'bold',
  },
  // fond semi transparent derriere les formulaires
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#30303099',
  },
  // cadre bleu des formulaires
  modalContent: {
    width: '90%',
    height: '50%',
    backgroundColor: '#394beb',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    padding: 24,
    borderStyle: 'solid',
    borderRadius: 10,
    borderWidth: 5,
    borderColor: '#090d3095',
  },
  // texte blanc des formulaires
  modalText: {
    color: '#ffffff',
  },
  // bouton de validation des formulaires (vert)
  modalButton: {
    backgroundColor: '#26948b',
    padding: 10,
    borderRadius: 10,
    borderWidth: 5,
    borderColor: '#09283095',
  },
  // bouton de validation desactive (gris)
  modalButtonDisabled: {
    backgroundColor: '#3e3e3e',
    padding: 10,
    borderRadius: 10,
    borderWidth: 5,
    borderColor: '#0d0d0d95',
  },
  // champs de saisie des formulaires
  input: {
    height: 40,
    width: '75%',
    margin: 12,
    borderWidth: 3,
    padding: 10,
    backgroundColor: '#ffffff',
    borderRadius: 10,
  },
});
