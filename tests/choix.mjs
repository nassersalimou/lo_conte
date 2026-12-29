// Vérifie les réponses suggérées : présentes dès le début, 2 à 3 par tour, courtes, sans révéler le changement de corps. Serveur lancé requis.
const BASE = process.env.BASE || "http://localhost:8787";
const code = process.env.LO_CONTE_CODE_PERSO || "";
const entetes = { "Content-Type": "application/json", "X-Code": code };
const appel = async (chemin, corps) => (await fetch(BASE + chemin, { method: "POST", headers: entetes, body: JSON.stringify(corps) })).json();

let r = await appel("/api/partie", { recents: [] });
const id = r.etat.id;
console.log("choix de départ :", JSON.stringify(r.etat.choix));
let echecs = 0;
let suite = r.etat.choix[0];
for (let i = 1; i <= 4; i++) {
  const t0 = Date.now();
  r = await appel("/api/action", { partie_id: id, type: "parler", texte: suite });
  const c = r.etat.choix;
  console.log(`tour ${i} (${Date.now() - t0} ms) | joueur : « ${suite} »\n   proche : ${(r.journal.find((e) => e.type === "replique") || {}).texte}\n   choix : ${JSON.stringify(c)}`);
  if (!Array.isArray(c) || c.length < 2) { echecs++; console.log("   ✗ moins de 2 choix"); }
  for (const x of c || []) {
    if (x.length > 80) { echecs++; console.log("   ✗ trop long :", x); }
    if (/changé de corps|perdu la mémoire|amnés|échange de corps|esprit/i.test(x)) { echecs++; console.log("   ✗ révèle le secret :", x); }
  }
  suite = (c || [])[1] || (c || [])[0];
  if (!suite) break;
}
console.log(echecs ? `ÉCHECS : ${echecs}` : "OK : choix présents, courts et sans fuite sur 4 tours");
process.exit(echecs ? 1 : 0);
