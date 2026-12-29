// Configuration du serveur lo_conte. Aucune clé n'est écrite ici : tout vient du fichier .env (voir .env.example) ou de l'environnement.
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const FICHIER_ENV = fileURLToPath(new URL("../.env", import.meta.url));
if (existsSync(FICHIER_ENV)) process.loadEnvFile(FICHIER_ENV); // les variables déjà définies gardent la priorité

export const PORT = Number(process.env.PORT || 8787);

// Clé gratuite Google AI Studio : https://aistudio.google.com/apikey
export const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || "").trim();
export const MESSAGE_SANS_CLE = "Clé Gemini absente : crée une clé gratuite sur https://aistudio.google.com/apikey, mets-la dans le fichier .env (GEMINI_API_KEY=...) puis relance le serveur.";

export const MODELES_TEXTE = (process.env.MODELES_TEXTE || "gemini-3.7-flash,gemini-3.5-flash-lite,gemini-3.1-flash-lite").split(",");
export const MODELE_IMAGE = process.env.MODELE_IMAGE || "gemini-3.1-flash-lite-image";

// Limites par jour, pour ne pas vider la clé si le jeu est mis en ligne.
export const PARTIES_MAX_PAR_JOUR = Number(process.env.PARTIES_MAX_PAR_JOUR || 20);
export const IMAGES_GOOGLE_MAX_PAR_JOUR = Number(process.env.IMAGES_GOOGLE_MAX_PAR_JOUR || 15);

// Facultatif : code qui donne des parties illimitées.
export const CODE_PERSO = (process.env.LO_CONTE_CODE_PERSO || "").trim();
// Facultatif : service d'images de secours, compatible avec l'API OpenAI (/v1/images/generations).
export const RELAIS_URL = (process.env.RELAIS_URL || "").replace(/\/+$/, "");
export const RELAIS_CODE = (process.env.RELAIS_CODE || "").trim();
export const DOSSIER_DONNEES = process.env.DOSSIER_DONNEES || fileURLToPath(new URL("../data/", import.meta.url));
