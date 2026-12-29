// Reconstruit web/assets/manifeste.json en lisant les dossiers (voir ASSETS.md). Lancer : node outils/scanner_assets.mjs
// Décors : web/assets/decors/<nom>.(png|jpg|webp) + <nom>.txt (une description française, 2 phrases) ; nom commençant par logement_/salon/cuisine/chambre/studio/entree = lieu « logement ».
// Personnages : web/assets/personnages/<f_01|h_01...>/ avec neutre.png, parle.png, inquiet.png, amuse.png, hostile.png ; le genre vient du préfixe f_ ou h_.
import { readdirSync, readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";

const RACINE = "web/assets/";
const IMG = /\.(png|jpe?g|webp)$/i;
const EXPRESSIONS = ["neutre", "parle", "inquiet", "amuse", "hostile"];
const ancien = existsSync(RACINE + "manifeste.json") ? JSON.parse(readFileSync(RACINE + "manifeste.json", "utf8")) : { decors: [] };
const alertes = [];

const decors = [];
for (const f of existsSync(RACINE + "decors") ? readdirSync(RACINE + "decors").filter((x) => IMG.test(x)) : []) {
  const id = f.replace(IMG, "");
  const txt = join(RACINE + "decors", id + ".txt");
  let description = existsSync(txt) ? readFileSync(txt, "utf8").trim() : "";
  if (!description) {
    const vieux = ancien.decors?.find((d) => d.id === id);
    if (vieux?.description) { description = vieux.description; writeFileSync(txt, description + "\n"); }
  }
  if (!description) { alertes.push(`décor ${f} : pas de ${id}.txt (description) → ignoré`); continue; }
  const lieu = existsSync(join(RACINE + "decors", id + ".lieu")) ? readFileSync(join(RACINE + "decors", id + ".lieu"), "utf8").trim() : "logement";
  decors.push({ id, fichier: "decors/" + f, lieu, description });
}

const personnages = [];
const dossierP = RACINE + "personnages";
for (const d of existsSync(dossierP) ? readdirSync(dossierP).filter((x) => statSync(join(dossierP, x)).isDirectory()) : []) {
  const genre = /^f/i.test(d) ? "femme" : /^h/i.test(d) ? "homme" : null;
  if (!genre) { alertes.push(`personnage ${d} : le nom doit commencer par f_ (femme) ou h_ (homme) → ignoré`); continue; }
  const fichiers = readdirSync(join(dossierP, d)).filter((x) => IMG.test(x));
  const images = {};
  for (const e of EXPRESSIONS) { const f = fichiers.find((x) => x.replace(IMG, "").toLowerCase() === e); if (f) images[e] = f; }
  if (!images.neutre) { alertes.push(`personnage ${d} : il manque neutre.png → ignoré`); continue; }
  const manque = EXPRESSIONS.filter((e) => !images[e]);
  if (manque.length) alertes.push(`personnage ${d} : expressions manquantes (${manque.join(", ")}) → l'image « neutre » les remplacera`);
  personnages.push({ id: d, genre, dossier: "personnages/" + d, images });
}

writeFileSync(RACINE + "manifeste.json", JSON.stringify({ decors, personnages }, null, 2));
console.log(`${decors.length} décors, ${personnages.length} personnages (${personnages.filter((p) => p.genre === "femme").length} femmes, ${personnages.filter((p) => p.genre === "homme").length} hommes).`);
alertes.forEach((a) => console.log("⚠ " + a));
