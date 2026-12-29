// Tests sans appel IA : compteurs persistés, tirage, bascule d'images. Lancer : node tests/unitaires.mjs
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

process.env.DOSSIER_DONNEES = mkdtempSync(join(tmpdir(), "lo_conte_")) + "/";
process.env.PARTIES_MAX_PAR_JOUR = "2";
process.env.IMAGES_GOOGLE_MAX_PAR_JOUR = "2";
const compteur = await import("../serveur/compteur.mjs");
const { tirage, CONTRAINTES } = await import("../serveur/catalogue.mjs");

// 1. Plafond de parties (7 en vrai ; 2 ici) : le code perso passe toujours
assert.equal(compteur.partiePossible(false), true);
compteur.compterPartie(); compteur.compterPartie();
assert.equal(compteur.partiePossible(false), false, "plafond atteint pour le public");
assert.equal(compteur.partiePossible(true), true, "le code perso n'est pas limité");
const sur_disque = JSON.parse(readFileSync(process.env.DOSSIER_DONNEES + "compteur.json", "utf8"));
assert.equal(sur_disque.parties, 2, "le compteur est écrit sur le disque (survit à un redémarrage)");

// 2. Plafond d'images Google puis bascule
assert.equal(compteur.imageGooglePossible(), true);
compteur.compterImage("google"); compteur.compterImage("google");
assert.equal(compteur.imageGooglePossible(), false, "après 15 (ici 2) images Google, on bascule sur Relais");

// 3. Tirage : même graine = même combinaison ; évite les récents ; rôle compatible avec la contrainte
const a = tirage(123), b = tirage(123);
assert.deepEqual(a, b);
const evite = tirage(123, [a.cle]);
assert.notEqual(evite.cle, a.cle, "évite la combinaison récente");
for (let g = 0; g < 500; g++) {
  const c = tirage(g);
  const roles = CONTRAINTES[c.contrainte].roles;
  if (roles) assert.ok(roles.includes(c.role), `rôle ${c.role} incompatible avec ${c.contrainte}`);
}
const freq = {}; for (let g = 0; g < 1000; g++) { const c = tirage(g).contrainte; freq[c] = (freq[c] || 0) + 1; }
console.log("répartition des contraintes sur 1000 tirages :", freq);
console.log("OK : tous les tests unitaires passent");
