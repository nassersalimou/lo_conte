// Compteurs du jour (parties et images Google), persistés dans data/compteur.json : un redémarrage ne les remet pas à zéro.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { DOSSIER_DONNEES, PARTIES_MAX_PAR_JOUR, IMAGES_GOOGLE_MAX_PAR_JOUR } from "./config.mjs";

const fichier = DOSSIER_DONNEES + "compteur.json";
const aujourdhui = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(new Date());

function lire() {
  try {
    const c = JSON.parse(readFileSync(fichier, "utf8"));
    if (c.jour === aujourdhui()) return c;
  } catch {}
  return { jour: aujourdhui(), parties: 0, images_google: 0, images_relais: 0 };
}
function ecrire(c) {
  try { mkdirSync(DOSSIER_DONNEES, { recursive: true }); writeFileSync(fichier, JSON.stringify(c)); } catch (e) { console.error("compteur non écrit :", e.message); }
}

export function etatCompteur() {
  const c = lire();
  return { ...c, parties_restantes: Math.max(0, PARTIES_MAX_PAR_JOUR - c.parties), images_google_restantes: Math.max(0, IMAGES_GOOGLE_MAX_PAR_JOUR - c.images_google) };
}
export function partiePossible(estPerso) { return estPerso || lire().parties < PARTIES_MAX_PAR_JOUR; }
export function compterPartie() { const c = lire(); c.parties += 1; ecrire(c); }
export function imageGooglePossible() { return lire().images_google < IMAGES_GOOGLE_MAX_PAR_JOUR; }
export function compterImage(fournisseur) {
  const c = lire();
  if (fournisseur === "google") c.images_google += 1; else c.images_relais += 1;
  ecrire(c);
}
