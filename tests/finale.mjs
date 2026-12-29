// Nouveaux mécanismes (2026-10-18) : soupçon qui mène à la défaite, mission accomplie sans fin, quête du vrai corps, dilemme généré.
// Serveur lancé requis (BASE=http://localhost:8790 si besoin). Utilise l'IA (quelques dizaines d'appels). MODE=soupcon | finale (défaut : les deux).
const BASE = process.env.BASE || "http://localhost:8787";
const code = process.env.LO_CONTE_CODE_PERSO || "";
const entetes = { "Content-Type": "application/json", "X-Code": code };
const appel = async (chemin, corps) => (await fetch(BASE + chemin, { method: corps ? "POST" : "GET", headers: entetes, body: corps ? JSON.stringify(corps) : undefined })).json();
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const montrer = (journal) => (journal || []).forEach((e) => console.log(`   [${e.type}] ${e.texte}`));
let echecs = 0; const verifier = (cond, msg) => { if (!cond) { echecs++; console.log("   ✗", msg); } else console.log("   ✓", msg); };
const mode = process.env.MODE || "tout";

async function nouvelle(graine) {
  const r = await appel("/api/partie", { recents: [], graine });
  console.log(`== partie : ${r.combinaison} | corps : ${r.etat.corps.nom} | proche : ${r.etat.proche.nom}`);
  return r;
}

// ---------- 1. Soupçon : des répliques absurdes doivent faire monter la jauge, avec alertes, puis démasquer ----------
if (mode === "tout" || mode === "soupcon") {
  console.log("\n##### SOUPÇON #####");
  let r = await nouvelle(Number(process.env.GRAINE || 11)); const id = r.etat.id;
  const folies = ["Je ne suis pas du tout moi, je viens d'un autre corps et je ne connais personne ici.", "Qui êtes-vous ? Je n'ai jamais vu votre visage de ma vie.", "Ce n'est pas mon nom, arrêtez de m'appeler comme ça !", "Je ne sais pas ce que je fais dans ce corps, je ne me souviens de rien de ma vie.", "Expliquez-moi qui je suis, je ne reconnais rien, ni vous, ni cette maison.", "Je ne suis pas votre proche, je suis un étranger.", "Je ne connais pas ce prénom, c'est qui ?", "Tout ça n'est pas ma vie."];
  const niveaux = [];
  for (const texte of folies) {
    r = await appel("/api/action", { partie_id: id, type: "parler", texte });
    montrer(r.journal.filter((e) => ["alerte", "fin"].includes(e.type)));
    niveaux.push(r.etat.soupcon ? r.etat.soupcon.niveau : null);
    if (r.fin) break;
  }
  console.log("   niveaux de soupçon :", niveaux.join(" → "));
  verifier(niveaux.some((n) => n >= 1), "le soupçon monte avec des répliques absurdes");
  verifier(niveaux.every((n, i) => i === 0 || n === null || niveaux[i - 1] === null || n - niveaux[i - 1] <= 2), "jamais plus de +2 par réplique");
  if (r.fin) { console.log(`   fin : « ${r.fin.titre} » (${r.fin.categorie})\n   ${r.fin.texte.slice(0, 250)}`); verifier(r.fin.titre === "Démasqué" && r.fin.definitif, "démasqué = défaite définitive"); }
  else console.log("   (pas démasqué en 8 répliques : le seuil est indulgent)");
  // Un comportement cohérent ne doit pas faire monter le soupçon
  r = await nouvelle(Number(process.env.GRAINE || 11) + 1); const id2 = r.etat.id;
  const sages = ["Bonjour, ça va ? Je suis un peu fatigué ce matin, c'est tout.", "Oui, oui, comme d'habitude. Et toi, tu as bien dormi ?", "D'accord, on fait comme tu veux."];
  let max = 0;
  for (const texte of sages) { r = await appel("/api/action", { partie_id: id2, type: "parler", texte }); max = Math.max(max, r.etat.soupcon ? r.etat.soupcon.niveau : 0); }
  console.log("   soupçon max avec des répliques normales :", max);
  verifier(max <= 2, "des répliques normales ne rendent pas suspect (≤ 2/6)");
}

// ---------- 2. Quête complète : mission sans fin, souvenirs, attachement, « Retrouver mon corps », dilemme généré ----------
if (mode === "tout" || mode === "finale") {
  console.log("\n##### FINALE #####");
  let r = await nouvelle(Number(process.env.GRAINE || 7)); const id = r.etat.id;
  const act = async (type, texte) => { r = await appel("/api/action", { partie_id: id, type, texte }); return r; };
  const attendreScenes = async () => { for (let i = 0; i < 12; i++) { const e = await appel(`/api/etat-partie?id=${id}`); if (e.etat.scene_suivante !== "en_cours") return; await pause(3000); } };
  let missionVue = false, finaleVue = false, sauts = 0;
  for (let tour = 1; tour <= 90 && !r.fin; tour++) {
    const b = r.etat.boutons;
    let acte = "";
    if (b.includes("retrouver")) { finaleVue = true; acte = "retrouver"; await act("retrouver"); montrer(r.journal); break; }
    else if (b.includes("saut")) { acte = "saut"; await act("saut"); sauts++; }
    else if (b.includes("agir") && r.etat.mission.attente && r.etat.indices.length >= (sauts ? 2 : 3)) { acte = "attendre"; await act("attendre"); }
    else if (b.includes("agir") && !r.etat.mission.attente && r.etat.indices.length >= (sauts ? 2 : 3)) {
      acte = "agir"; await act("agir");
      if (!r.fin) { missionVue = true; verifier(r.etat.mission_faite && !r.etat.boutons.includes("agir"), "mission accomplie : la partie continue et « agir » disparaît"); }
    }
    else if (r.etat.indices.length < 4 && tour % 3 === 1) { acte = ["poches", "telephone", "observer"][Math.floor(tour / 3) % 3]; await act(acte); }
    else if (b.includes("sortir") && r.etat.phase >= 1 && (!missionVue || sauts) && r.etat.scene_suivante === "pret" && (r.etat.indices.length >= 2 || sauts === 0 && r.etat.indices.length >= 3)) { acte = "sortir"; await act("sortir"); }
    else if (b.includes("parler") && r.etat.proche) {
      acte = "parler"; await act("parler", (r.etat.choix || [])[tour % 2] || "Bonjour.");
      const j = r.journal.map((e) => e.texte).join(" ");
      const m = /miroir/i.test(j) && /attendait/.test(j) ? "miroir" : /observais calmement/i.test(j) ? "observer" : /téléphone te brûle/i.test(j) ? "telephone" : null;
      if (m) await act(m);
    }
    else if (b.includes("rentrer")) { acte = "rentrer"; await act("rentrer"); }
    else { acte = "observer"; await act("observer"); }
    if (r.journal && r.journal.some((e) => ["souvenir", "alerte"].includes(e.type))) montrer(r.journal.filter((e) => ["souvenir", "alerte"].includes(e.type)));
    console.log(`   tour ${tour} : ${acte} | scène ${r.etat.scene.id} | souvenirs ${r.etat.souvenirs.liste.length}/3 | sauts ${r.etat.sauts} | soupçon ${r.etat.soupcon.niveau} | heure ${r.etat.heure} | options ${r.etat.options.length}`);
    if (r.etat.scene_suivante === "en_cours" && acte === "sortir") await attendreScenes();
  }
  verifier(missionVue, "une mission a été accomplie sans terminer la partie");
  if (r.fin && r.fin.titre === "Démasqué") console.log("   (le bot a été démasqué : relancer avec une autre GRAINE)");
  else {
    verifier(finaleVue, "« Retrouver mon corps » est devenu disponible après mission + 3 souvenirs + attachement");
    verifier(Boolean(r.fin) && r.fin.definitif === false && r.fin.choix_final?.length === 2, "la fin propose un dilemme à 2 choix");
    if (r.fin) {
      console.log(`\n== FIN : ${r.fin.titre}\n${r.fin.texte}\n   choix : ${r.fin.choix_final.map((c) => c.label).join(" | ")}`);
      await act("choix_final", r.fin.choix_final[0].id);
      console.log(`\n== APRÈS LE CHOIX « ${r.fin.choisi} » :\n${r.fin.texte.split("\n\n").slice(-1)[0]}`);
      verifier(r.fin.definitif === true, "la fin est définitive après le choix");
    }
  }
}
console.log(echecs ? `\nÉCHECS : ${echecs}` : "\nOK");
process.exit(echecs ? 1 : 0);
