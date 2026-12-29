// Vérifie que l'heure affichée tombe pile sur l'heure de l'échéance quand la contrainte est ratée. Serveur lancé requis.
const BASE = process.env.BASE || "http://localhost:8787";
const code = process.env.LO_CONTE_CODE_PERSO || "";
const entetes = { "Content-Type": "application/json", "X-Code": code };
const appel = async (chemin, corps) => (await fetch(BASE + chemin, { method: "POST", headers: entetes, body: JSON.stringify(corps) })).json();

const attendu = { 7: ["garde_de_nuit", "21 h 00"], 6: ["enfant_seul", "16 h 30"], 1: ["animal", "18 h 00"] };
let echecs = 0;
for (const [graine, [nom, heureAttendue]] of Object.entries(attendu)) {
  let r = await appel("/api/partie", { recents: [], graine: Number(graine) });
  const id = r.etat.id;
  const heures = [r.etat.heure];
  let fin = null;
  for (let i = 0; i < 20 && !fin; i++) {
    r = await appel("/api/action", { partie_id: id, type: "attendre" });
    heures.push(r.etat.heure); fin = r.fin;
  }
  const ok = fin && r.etat.heure === heureAttendue;
  if (!ok) echecs++;
  console.log(`${ok ? "✓" : "✗"} ${nom} (graine ${graine}) : fin « ${fin?.titre} » à ${r.etat.heure} (attendu ${heureAttendue}) | heures : ${heures.join(" → ")}`);
}
console.log(echecs ? `ÉCHECS : ${echecs}` : "OK : l'horloge affichée tombe pile sur l'échéance");
process.exit(echecs ? 1 : 0);
