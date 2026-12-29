// Partie complète avec saut de corps : lien -> moment -> saut -> phase 2 -> transmission -> fin avec conséquences héritées. Serveur lancé requis.
const BASE = process.env.BASE || "http://localhost:8787";
const code = process.env.LO_CONTE_CODE_PERSO || "";
const entetes = { "Content-Type": "application/json", "X-Code": code };
const appel = async (chemin, corps) => (await fetch(BASE + chemin, { method: corps ? "POST" : "GET", headers: entetes, body: corps ? JSON.stringify(corps) : undefined })).json();
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const montrer = (journal) => journal.forEach((e) => console.log(`   [${e.type}] ${e.texte}`));
let echecs = 0; const verifier = (cond, msg) => { if (!cond) { echecs++; console.log("   ✗", msg); } else console.log("   ✓", msg); };

let r = await appel("/api/partie", { recents: [], graine: process.env.GRAINE ? Number(process.env.GRAINE) : undefined });
const id = r.etat.id;
console.log(`== partie : ${r.combinaison} | corps A : ${r.etat.corps.nom}, ${r.etat.corps.role} | autre : ${r.etat.proche.nom}`);
const nomA = r.etat.corps.nom, nomAutre = r.etat.proche.nom;
const act = async (type, texte) => { r = await appel("/api/action", { partie_id: id, type, texte }); return r; };

// 1. Gagner le lien en parlant, jusqu'à l'apparition de l'indice du moment
let moment = null, suite = r.etat.choix[0];
for (let i = 1; i <= 7 && !moment && !r.fin; i++) {
  await act("parler", suite);
  console.log(`== parler ${i} (confiance via IA) | heure ${r.etat.heure}`);
  const j = r.journal.map((e) => e.texte).join(" ");
  if (/miroir/i.test(j) && !/Dans le miroir : /.test(j) && /reflet attendait/i.test(j)) moment = "miroir";
  else if (/observ(ais|er) calmement/i.test(j)) moment = "observer";
  else if (/téléphone te brûle/i.test(j)) moment = "telephone";
  suite = (r.etat.choix || [])[0];
  if (r.fin) console.log("   (partie finie avant le saut :", r.fin.titre, ")");
}
verifier(Boolean(moment), `le moment du saut est annoncé en parlant (moment = ${moment})`);
if (!moment || r.fin) { console.log(echecs ? "ÉCHEC" : "interrompu"); process.exit(1); }

// 2. Le moment déclenche la possibilité de sauter
await act(moment === "telephone" ? "telephone" : moment);
montrer(r.journal);
verifier(r.etat.boutons.includes("saut"), "le bouton « Tendre la main » apparaît après le moment");

// 3. Le saut
const heureAvant = r.etat.heure; const t0 = Date.now();
await act("saut");
console.log(`== saut (${Date.now() - t0} ms)`); montrer(r.journal);
verifier(r.etat.phase === 2, "phase 2");
verifier(r.etat.corps.nom === nomAutre, `le joueur habite le corps de ${nomAutre}`);
verifier(/dans le corps de/.test(r.etat.proche.nom_affiche) && r.etat.proche.nom_affiche.includes(nomA), "l'autre est affiché comme occupant le corps quitté");
verifier(r.etat.indices.length === 0, "carnet d'indices remis à zéro pour le nouveau corps");
console.log("   corps B :", JSON.stringify(r.etat.corps), "| scène suivante :", r.etat.scene_suivante);

// 4. Phase 2 : parler à l'esprit échangé, fouiller, transmettre
await act("parler", "Calme-toi. Je te rends ton corps dès que je peux, mais dis-moi : qu'est-ce que ce corps doit faire aujourd'hui ?");
montrer(r.journal);
await act("poches"); montrer(r.journal);
await act("telephone"); montrer(r.journal);
if (r.etat.boutons.includes("transmettre")) { await act("transmettre"); console.log("== transmettre"); montrer(r.journal); }
else console.log("   (pas de transmission : le corps quitté n'avait aucune obligation)");

// 5. Sortir et agir
for (let i = 0; i < 12; i++) { const e = await appel(`/api/etat-partie?id=${id}`); if (e.etat.scene_suivante !== "en_cours") break; await pause(3000); }
await act("sortir"); montrer(r.journal);
if (!r.etat.boutons.includes("agir")) { console.log("   (agir indisponible, état :", r.etat.scene.id, r.etat.boutons.join(","), ")"); }
await act("agir"); montrer(r.journal);
verifier(Boolean(r.fin), "la partie se termine");
if (r.fin) { console.log("\n== FIN :", r.fin.titre, "\n" + r.fin.texte); verifier(r.fin.texte.includes("Ce que tu as laissé derrière toi"), "la fin raconte les conséquences héritées"); }
console.log(echecs ? `\nÉCHECS : ${echecs}` : "\nOK : saut complet vérifié");
process.exit(echecs ? 1 : 0);
