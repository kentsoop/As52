import { db } from "../database";

/**
 * recupere la progression d'un profil dans une matiere
 * la progression correspond a l'index du dernier niveau debloque (0 = seul le niveau 1 est accessible)
 * renvoie une Promise pour pouvoir attendre le resultat avec await
 * @param id identifiant du profil dans la table Progression
 * @param matiere matiere voulue ("math" ou "francais")
 * @returns la progression du profil dans la matiere
 */
export function getProgression(id: number, matiere: string): Promise<number> {
    return new Promise((resolve, reject) => {
        db.transaction(
            tx => {
                // recupere la ligne de progression du profil
                tx.executeSql(
                    `SELECT * FROM Progression WHERE id = ?;`,
                    [id],
                    (tx, results) => {
                        try {
                            // aucune ligne pour ce profil : on renvoie une erreur
                            if (results.rows.length === 0) {
                                reject(new Error('Progression introuvable pour id = ' + id));
                                return;
                            }
                            // une seule ligne par profil : on prend la premiere
                            const progression = results.rows.item(0);
                            // renvoie la colonne correspondant a la matiere demandee
                            if (matiere === "math") {
                                resolve(progression.math);
                            }
                            // toute autre matiere est consideree comme du francais
                            else {
                                resolve(progression.francais)
                            }

                        } catch (e) {
                            reject(e);  // une erreur ici sera maintenant visible dans le catch
                        }
                    },
                    // erreur lors de l'execution de la requete (table ou colonne inexistante...)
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