import SQLite from 'react-native-sqlite-storage';

/**
 * connexion unique a la base de donnees de l'application
 * ce fichier n'est execute qu'une seule fois, au premier import :
 * tous les fichiers qui importent db partagent donc la meme connexion
 * la base MainDB est creee automatiquement si elle n'existe pas encore
 */
export const db = SQLite.openDatabase(
    {
        name: 'MainDB',
        location: 'default', // Ensures the database is saved locally
    },
    // ouverture reussie
    () => console.log('Database opened successfully'),
    // erreur a l'ouverture
    error => console.log('Error opening database: ', error),
);

/**
 * creation des tables au lancement de l'application
 * IF NOT EXISTS : les tables ne sont creees qu'a la premiere ouverture,
 * lors des lancements suivants elles existent deja et la requete n'a aucun effet
 */

// table des profils des enfants
// id : identifiant genere automatiquement (plus grand id existant + 1)
db.transaction(tx => {
    tx.executeSql(
        `CREATE TABLE IF NOT EXISTS Profil (
      id INTEGER PRIMARY KEY,
      nom TEXT,
      prenom,
      age INTEGER
    );`,
        [],
        () => console.log('Table created successfully'),
        error => console.log('Error creating table: ', error),
    );
});

// table du mot de passe administrateur (une seule ligne)
db.transaction(tx => {
    tx.executeSql(
        `CREATE TABLE IF NOT EXISTS Admin (
      id INTEGER PRIMARY KEY,
      password TEXT
    );`,
        [],
        () => console.log('Table created successfully'),
        error => console.log('Error creating table: ', error),
    );
});

// table de progression : une ligne par profil, avec le meme id que le profil
// math et francais : index du dernier niveau debloque dans chaque matiere (0 = niveau 1)
db.transaction(tx => {
    tx.executeSql(
        `CREATE TABLE IF NOT EXISTS Progression (
      id INTEGER PRIMARY KEY,
      math INTEGER,
      francais INTEGER
    );`,
        [],
        () => console.log('Table created successfully'),
        error => console.log('Error creating table: ', error),
    );
});