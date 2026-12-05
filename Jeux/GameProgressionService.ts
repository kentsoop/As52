import { db } from "../database";
import { getProgression } from "../levelSelector/levelSelectorService";

/**
 * met a jour la progression d'un profil une fois un niveau termine
 * la progression n'augmente que si le niveau termine est le dernier niveau debloque
 * (rejouer un niveau deja reussi ne fait pas progresser)
 * @param id identifiant du profil dans la table Progression
 * @param matiere matiere jouee ("math" ou "francais")
 * @param niveau index du niveau qui vient d'etre termine
 */
export async function updateGameProgression(id: number, matiere: string, niveau: number) {
    // recupere le niveau actuellement atteint par le profil dans cette matiere
    const progress = await getProgression(id, matiere)

    // le niveau termine est le niveau le plus avance debloque : on debloque le suivant
    if (progress === niveau) {
        if (matiere === "math") {
            // mise a jour de la colonne math : progression + 1
            db.transaction(tx => {
                tx.executeSql(
                    `UPDATE Progression SET math=? WHERE id = ?;`,
                    [progress + 1, id],
                    () => console.log('math progress updated successfully'),
                    error => console.log('Error updating progress: ', error)
                );
            });
        }
        else {
            // toute autre matiere est consideree comme du francais : mise a jour de la colonne francais
            db.transaction(tx => {
                tx.executeSql(
                    `UPDATE Progression SET francais=? WHERE id = ?;`,
                    [progress + 1, id],
                    () => console.log('francais progress updated successfully'),
                    error => console.log('Error updating progress: ', error)
                );
            });
        }
    }
    // niveau deja reussi auparavant : la progression reste inchangee
    else {
        console.log("niveau deja fait pas  de progression")
    }


}