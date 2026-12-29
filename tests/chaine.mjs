// Chaîne de 2 sauts + fin avec dilemme final. Serveur lancé requis. GRAINE=<n> pour rejouer une partie précise.
const BASE = process.env.BASE || "http://localhost:8787";
const code = process.env.LO_CONTE_CODE_PERSO || "";
const entetes = { "Content-Type": "application/json", "X-Code": code };
const appel = async (chemin, corps) => (await fetch(BASE + chemin, { method: corps ? "POST" : "GET", headers: entetes, body: corps ? JSON.stringify(corps) : undefined })).json();
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const montrer = (journal) => (journal || []).forEach((e) => console.log(`   [${e.type}] ${e.texte}`));
let echecs = 0; const verifier = (cond, msg) => { if (!cond) { echecs++; console.log("   ✗", msg); } else console.log("   ✓", msg); };

let r = await appel("/api/partie", { recents: [], graine: process.env.GRAINE ? Number(process.env.GRAINE) : 7 });
const id = r.etat.id;
console.log(`== partie : ${r.combinaison} | corps : ${r.etat.corps.nom} | proche : ${r.etat.proche.nom}`);
const act = async (type, texte) => { r = await appel("/api/action", { partie_id: id, type, texte }); return r; };
const attendreScene = async () => { for (let i = 0; i < 15; i++) { const e = await appel(`/api/etat-partie?id=${id}`); if (e.etat.scene_suivante !== "en_cours") return e.etat.scene_suivante; await pause(3000); } return "en_cours"; };

// Gagner le lien avec la personne présente puis déclencher le moment : renvoie true si le saut est possible
async function preparerSaut(etiquette) {
  let moment = null;
  for (let i = 1; i <= 8 && !moment && !r.fin; i++) {
    await act("parler", (r.etat.choix || [])[0] || "Bonjour.");
    const j = r.journal.map((e) => e.texte).join(" ");
    if (/te regarder dans un miroir|reflet attendait/i.test(j) && /attendait/.test(j)) moment = "miroir";
    else if (/observais calmement/i.test(j)) moment = "observer";
    else if (/téléphone te brûle/i.test(j)) moment = "telephone";
  }
  verifier(Boolean(moment), `${etiquette} : le moment du saut est annoncé (${moment})`);
  if (!moment) return false;
  await act(moment);
  verifier(r.etat.boutons.includes("saut"), `${etiquette} : « Tendre la main » apparaît`);
  return r.etat.boutons.includes("saut");
}

// --- Saut 1 (dans la pièce de départ) ---
if (!(await preparerSaut("saut 1"))) { console.log("ÉCHEC avant le saut 1"); process.exit(1); }
await act("saut"); montrer(r.journal);
verifier(r.etat.sauts === 1, "1 saut effectué");
verifier(r.journal.some((e) => e.type === "souvenir"), "un souvenir (fragment de vérité) est révélé au saut");
verifier(r.etat.proche && /dans le corps de/.test(r.etat.proche.nom_affiche), "l'esprit échangé est dans le corps quitté");
if (r.etat.boutons.includes("transmettre")) { await act("transmettre"); console.log("== transmettre (corps 1)"); montrer(r.journal); }

// --- Aller au lieu suivant et y rencontrer une nouvelle personne ---
console.log("== attente du décor :", await attendreScene());
await act("sortir"); montrer(r.journal);
verifier(r.etat.scene.id === "s2", "le joueur est au lieu s2");
verifier(r.etat.proche && !/dans le corps de/.test(r.etat.proche.nom_affiche), `une nouvelle personne est là : ${r.etat.proche && r.etat.proche.nom}`);
const nomC = r.etat.proche && r.etat.proche.nom;

// --- Saut 2 ---
if (!(await preparerSaut("saut 2"))) { console.log("ÉCHEC avant le saut 2"); console.log(echecs); process.exit(1); }
await act("saut"); montrer(r.journal);
verifier(r.etat.sauts === 2, "2 sauts effectués");
verifier(r.etat.corps.nom === nomC, `le joueur habite le corps de ${nomC}`);
verifier(r.journal.filter((e) => e.type === "souvenir").length === 1, "un 2e souvenir est révélé");

// --- Fin : indices, lieu suivant, agir ---
await act("poches"); await act("telephone");
console.log("== attente du décor :", await attendreScene());
await act("sortir"); montrer(r.journal);
await act("agir"); montrer(r.journal);
verifier(Boolean(r.fin) && r.fin.definitif === false && Array.isArray(r.fin.choix_final) && r.fin.choix_final.length === 2, "la fin propose un dilemme final à 2 choix");
if (r.fin) {
  console.log(`\n== FIN (${r.fin.categorie}, ${r.fin.variante}) : ${r.fin.titre}\n${r.fin.texte}\n   choix : ${r.fin.choix_final.map((c) => c.label).join(" | ")}`);
  verifier(r.fin.variante === "complete", "variante complète après 2 sauts");
  verifier(r.fin.texte.includes("Ce que tu as laissé derrière toi"), "les conséquences des corps quittés sont racontées");
  await act("choix_final", r.fin.choix_final[0].id);
  console.log(`\n== APRÈS LE CHOIX « ${r.fin.choisi} » :\n${r.fin.texte.split("\n\n").slice(-1)[0]}`);
  verifier(r.fin.definitif === true, "la fin est définitive après le choix");
}
console.log(echecs ? `\nÉCHECS : ${echecs}` : "\nOK : chaîne de 2 sauts et fin avec dilemme vérifiées");
process.exit(echecs ? 1 : 0);
