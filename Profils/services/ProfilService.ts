
import { db } from "../../database";
import { Profil } from "../models/ProfilModel";


/**
 * enregistre un nouveau profil dans la bdd ainsi que sa progression de depart
 * executee une fois le mot de passe parental valide (mode admin)
 * la progression est creee a 0 dans les deux matieres : seul le niveau 1 est debloque
 * l'id de la progression est genere automatiquement et doit correspondre a celui du profil
 * @param nom nom du nouveau profil
 * @param prenom prenom du nouveau profil
 * @param age age du nouveau profil
 */
export function saveProfil(nom: string, prenom: string, age: string): void {
    // ajout du profil dans la table Profil
    db.transaction(tx => {
        tx.executeSql(
            `INSERT INTO Profil (nom, prenom, age) VALUES (?, ?, ?);`,
            [nom, prenom, age],
            () => console.log('User added successfully'),
            error => console.log('Error inserting user: ', error),
        );
    });
    // creation de la progression du profil : niveau 0 en math et en francais
    db.transaction(tx => {
        tx.executeSql(
            `INSERT INTO Progression (math,francais) VALUES (?, ?);`,
            [0, 0],
            () => console.log('User progression added successfully'),
            error => console.log('Error inserting user: ', error),
        );
    });
    // relit la liste des profils (le resultat n'est pas utilise ici)
    getProfils();
}

/**
 * recupere la liste de tous les profils enregistres
 * renvoie une Promise pour pouvoir attendre le resultat avec await
 * @returns liste des profils (une ligne de la table Profil par profil)
 */
export function getProfils(): Promise<any[]> {
    return new Promise((resolve, reject) => {
        const profil = []
        db.transaction(tx => {
            tx.executeSql(
                `SELECT * FROM Profil;`,
                [],
                (tx, results) => {
                    // parcours des lignes renvoyees et ajout de chaque profil a la liste
                    let rows = results.rows;
                    for (let i = 0; i < rows.length; i++) {
                        profil.push(rows.item(i));
                    }
                    resolve(profil)   // ← la liste est envoyée à celui qui attend
                },
                // erreur lors de la requete : la Promise est rejetee
                error => {
                    reject(error)
                    return false
                },
            );
        });
    });
}

/**
 * recupere un profil a partir de son identifiant
 * renvoie une Promise pour pouvoir attendre le resultat avec await
 * @param id identifiant du profil selectionne
 * @returns le profil sous forme d'objet de la classe Profil
 */
export function getSelectedProfil(id: number): Promise<Profil> {
    return new Promise((resolve, reject) => {
        db.transaction(
            tx => {
                tx.executeSql(
                    `SELECT * FROM Profil WHERE id = ?;`,
                    [id],
                    (tx, results) => {
                        try {
                            // aucun profil avec cet id : on renvoie une erreur
                            if (results.rows.length === 0) {
                                reject(new Error('Profil introuvable pour id = ' + id));
                                return;
                            }
                            // conversion de la ligne de la bdd en objet Profil
                            const profil = results.rows.item(0);
                            resolve(new Profil(profil.nom, profil.prenom, profil.age));
                        } catch (e) {
                            reject(e);  // une erreur ici sera maintenant visible dans le catch
                        }
                    },
                    // erreur lors de l'execution de la requete
                    (tx, error) => {
                        reject(error);
                        return false;
                    },
                );
            },
            error => reject(error),  // erreur au niveau de la transaction
        );
    });
}

/**
 * supprime un profil et sa progression
 * @param id identifiant du profil a supprimer
 */
export function deleteProfil(id: number) {
    // suppression du profil dans la table Profil
    db.transaction(tx => {
        tx.executeSql(
            `DELETE FROM Profil WHERE id = ?;`,
            [id],
            () => console.log('User deleted successfully'),
            error => console.log('Error deleting user: ', error)
        );
    });
    // suppression de la progression associee (meme id que le profil)
    db.transaction(tx => {
        tx.executeSql(
            `DELETE FROM Progression WHERE id = ?;`,
            [id],
            () => console.log('User progression deleted successfully'),
            error => console.log('Error deleting user: ', error)
        );
    });
}

/**
 * recupere le mot de passe administrateur enregistre
 * renvoie une Promise pour pouvoir attendre le resultat avec await
 * @returns le mot de passe, ou une chaine vide si aucun mot de passe n'a encore ete cree (premier lancement)
 */
export function getPassword(): Promise<string> {
    return new Promise((resolve, reject) => {
        db.transaction(
            tx => {
                tx.executeSql(
                    `SELECT password FROM Admin;`,
                    [],
                    (tx, results) => {
                        try {
                            // table vide : aucun mot de passe enregistre
                            if (results.rows.length === 0) {
                                resolve("")
                            }
                            // un seul mot de passe : on renvoie celui de la premiere ligne
                            else {
                                resolve(results.rows.item(0).password)
                            }
                        } catch (e) {
                            reject(e)  // une erreur ici serait sinon avalée en silence
                        }
                    },
                    // erreur lors de l'execution de la requete
                    (tx, error) => {
                        reject(error)
                        return false
                    },
                );
            },
            error => reject(error),  // erreur au niveau de la transaction
        );
    });
}

/**
 * enregistre le mot de passe administrateur
 * le mot de passe n'est enregistre que s'il n'en existe pas deja un (une seule ligne dans la table Admin)
 * @param password mot de passe choisi par le parent
 */
export async function savePassword(password: string) {
    // verifie qu'aucun mot de passe n'est deja enregistre
    const existingPassword = await getPassword()
    console.log(existingPassword)
    if (!existingPassword) {
        // premier lancement : ajout du mot de passe dans la table Admin
        db.transaction(tx => {
            tx.executeSql(
                `INSERT INTO Admin (password) VALUES (?);`,
                [password],
                () => console.log('password added successfully'),
                error => console.log('Error inserting user: ', error),
            );
        });
    }

}