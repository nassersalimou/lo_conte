// Page du jeu lo_conte : affiche l'état renvoyé par le serveur ; toutes les règles sont côté serveur.
// Écran unique : la scène occupe tout l'écran ; les actions, la parole, le carnet et l'historique sont des panneaux flottants.
const $ = (id) => document.getElementById(id);
const lire = (cle, defaut = "") => { try { return localStorage.getItem(cle) ?? defaut; } catch { return defaut; } };
const ecrire = (cle, val) => { try { localStorage.setItem(cle, val); } catch {} };

let partieId = null, occupe = false, minuteur = null, dernierEtat = null, panneauOuvert = null, declencheur = null, toastTimer = null;
const SOURCES = { poche: "Poches", telephone: "Téléphone", logement: "Logement", personnage: "Conversation" };

// ----- Réglages d'affichage (présents sur l'accueil et dans le panneau Réglages) -----
let taille = Number(lire("lo_conte_taille", "18"));
function appliquerTaille() { document.documentElement.style.setProperty("--taille", taille + "px"); ecrire("lo_conte_taille", String(taille)); }
appliquerTaille();
document.querySelectorAll(".reglage-plus").forEach((b) => b.addEventListener("click", () => { taille = Math.min(28, taille + 2); appliquerTaille(); }));
document.querySelectorAll(".reglage-moins").forEach((b) => b.addEventListener("click", () => { taille = Math.max(14, taille - 2); appliquerTaille(); }));
function appliquerContraste(on) {
  if (on) document.documentElement.setAttribute("data-contraste", "eleve"); else document.documentElement.removeAttribute("data-contraste");
  document.querySelectorAll(".reglage-contraste").forEach((b) => b.setAttribute("aria-pressed", String(on)));
  ecrire("lo_conte_contraste", on ? "1" : "0");
}
document.querySelectorAll(".reglage-contraste").forEach((b) => b.addEventListener("click", () => appliquerContraste(b.getAttribute("aria-pressed") !== "true")));
appliquerContraste(lire("lo_conte_contraste") === "1");

// ----- Appels serveur -----
const codePerso = () => ($("code-perso").value || lire("lo_conte_code")).trim();
async function api(chemin, corps) {
  const entetes = { "Content-Type": "application/json" };
  const code = codePerso(); if (code) entetes["X-Code"] = code;
  let r;
  try {
    r = await fetch(chemin, { method: corps ? "POST" : "GET", headers: entetes, body: corps ? JSON.stringify(corps) : undefined, signal: AbortSignal.timeout(75000) });
  } catch (e) {
    throw new Error(e.name === "TimeoutError" ? "Le serveur met trop de temps à répondre (délai dépassé). Réessaie." : "Le serveur est inaccessible (éteint ou hors connexion).");
  }
  let data = {}; try { data = await r.json(); } catch {}
  if (!r.ok) throw new Error(data.message || `Erreur ${r.status}`);
  return data;
}

// ----- Personnages animés (images du manifeste, sinon silhouettes de secours) -----
const REDUIT = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const EXPR = { neutre: "neutre", mefiant: "inquiet", hostile: "hostile", amical: "amuse", inquiet: "inquiet", amuse: "amuse" };
const COULEURS = [["#c97b63", "#3b2f2f"], ["#6fa3c9", "#2b3a4a"], ["#9bbf7a", "#34402b"], ["#d6b25e", "#4a3b1d"], ["#b58ac9", "#3d2b4a"], ["#7fbfb5", "#1f3b38"]];
function silhouette(sprite, expr) {
  const graine = [...String(sprite.id || sprite.genre)].reduce((n, c) => n + c.charCodeAt(0), 0);
  const [peau, tenue] = COULEURS[graine % COULEURS.length];
  const cheveux = sprite.genre === "femme"
    ? `<path d="M62 78 Q100 20 138 78 L142 140 Q130 120 124 96 L76 96 Q70 120 58 140 Z" fill="${tenue}"/>`
    : `<path d="M66 70 Q100 30 134 70 L134 84 Q100 62 66 84 Z" fill="${tenue}"/>`;
  const bouche = { neutre: "M88 122 L112 122", parle: "M90 118 Q100 134 110 118 Z", inquiet: "M88 126 Q100 116 112 126", amuse: "M86 118 Q100 134 114 118", hostile: "M88 128 Q100 116 112 128" }[expr] || "M88 122 L112 122";
  const sourcils = expr === "inquiet" ? `<path d="M76 88 L92 82 M124 88 L108 82" stroke="${tenue}" stroke-width="4" fill="none"/>`
    : expr === "hostile" ? `<path d="M76 82 L92 90 M124 82 L108 90" stroke="${tenue}" stroke-width="4" fill="none"/>` : "";
  return `<svg viewBox="0 0 200 300" role="presentation" focusable="false"><path d="M40 300 Q40 190 100 180 Q160 190 160 300 Z" fill="${tenue}"/><rect x="88" y="150" width="24" height="34" fill="${peau}"/><ellipse cx="100" cy="108" rx="38" ry="46" fill="${peau}"/>${cheveux}<circle cx="86" cy="102" r="4" fill="#111"/><circle cx="114" cy="102" r="4" fill="#111"/>${sourcils}<path d="${bouche}" stroke="#7a2b2b" stroke-width="4" fill="${expr === "parle" ? "#7a2b2b" : "none"}" stroke-linecap="round"/></svg>`;
}
function creerPerso(sprite, classe) {
  const el = document.createElement("div"); el.className = "perso " + classe;
  const api = {
    el, expr: "neutre",
    set(expr) {
      this.expr = expr;
      const url = sprite.images?.[expr] || sprite.images?.neutre;
      if (url) {
        let img = el.querySelector("img");
        if (!img) { el.textContent = ""; img = document.createElement("img"); img.alt = ""; el.appendChild(img); }
        if (img.getAttribute("src") !== url) img.src = url;
      } else el.innerHTML = silhouette(sprite, expr);
    },
  };
  api.set("neutre"); return api;
}
let persoProche = null, persoHote = null, parleTimer = null, spriteKey = "";
function afficherPersos(etat) {
  const scene = $("scene-persos");
  const cle = etat.id + ":" + etat.scene.id + ":" + (etat.proche ? etat.proche.cle : "personne");
  if (cle !== spriteKey) {
    spriteKey = cle; scene.textContent = ""; persoHote = null; persoProche = null;
    if (etat.proche) { persoProche = creerPerso(etat.proche.sprite, "proche"); scene.appendChild(persoProche.el); }
  }
  if (persoProche && !parleTimer) persoProche.set(EXPR[etat.proche.humeur] || "neutre");
}
function faireParler(texte, humeur) {
  if (!persoProche || REDUIT) return;
  clearInterval(parleTimer);
  const fin = Date.now() + Math.min(4500, 45 * texte.length), base = EXPR[humeur] || persoProche.expr;
  let ouverte = false;
  parleTimer = setInterval(() => {
    if (Date.now() > fin) { clearInterval(parleTimer); parleTimer = null; persoProche.set(base); return; }
    ouverte = !ouverte; persoProche.set(ouverte ? "parle" : base);
  }, 170);
}
function secouer() { if (persoProche && !REDUIT) { persoProche.el.classList.remove("trouble"); void persoProche.el.offsetWidth; persoProche.el.classList.add("trouble"); } }
function montrerMiroir(etat) {
  if (persoHote) persoHote.el.remove();
  const p = creerPerso(etat.corps.sprite, "hote"); persoHote = p; $("scene-persos").appendChild(p.el);
  setTimeout(() => { p.el.classList.add("sort"); setTimeout(() => { p.el.remove(); if (persoHote === p) persoHote = null; }, 500); }, 3500);
}
const dejaCharge = new Set();
function precharger(url) {
  if (!url || dejaCharge.has(url)) return Promise.resolve();
  dejaCharge.add(url);
  return new Promise((ok) => { const i = new Image(); i.onload = i.onerror = () => ok(); i.src = url; setTimeout(ok, 8000); });
}
function prechargerSprites(etat) {
  const urls = [...Object.values(etat.proche?.sprite?.images || {}), ...Object.values(etat.corps.sprite?.images || {})];
  return Promise.all(urls.map(precharger));
}

// ----- Journal : sous-titres (dernier tour) + historique complet -----
let dernierTexteReplique = "";
function ligne(e) {
  const p = document.createElement("p");
  p.className = e.type;
  if (e.type === "joueur") p.textContent = "Toi : " + e.texte;
  else if (e.type === "replique") { dernierTexteReplique = e.texte; p.textContent = (e.qui ? e.qui + " : " : "") + "« " + e.texte.replace(/^[«"\s]+|[»"\s]+$/g, "") + " »"; }
  else p.textContent = e.texte;
  return p;
}
function ajouterJournal(entrees) {
  const visibles = entrees.filter((e) => e.type !== "fin");
  const histo = $("journal"), st = $("sous-titres");
  st.textContent = "";
  for (const e of visibles) { histo.appendChild(ligne(e)); st.appendChild(ligne(e)); }
  st.scrollTop = 0;
  histo.scrollTop = histo.scrollHeight;
}
function afficherAttente(texte) {
  const st = $("sous-titres"); st.textContent = "";
  const p = document.createElement("p"); p.className = "attente"; p.textContent = texte; st.appendChild(p);
}

// ----- Panneaux flottants -----
const ACTIONS = {
  retrouver: { ico: "🧭", titre: "Retrouver mon corps", aide: "Suivre tes souvenirs jusqu'à ton vrai corps. Un choix décisif t'attend.", temps: 0, special: true },
  saut: { ico: "🤝", titre: "Tendre la main", aide: "Un geste étrange… un échange est peut-être possible.", temps: 1, special: true },
  agir: { ico: "✅", titre: "Faire ce qu'il faut", aide: "Accomplir ce que ce corps doit faire ici.", temps: 0, special: true },
  sortir: { ico: "🚪", titre: "Sortir", aide: "Aller dans un autre lieu.", temps: 1, special: true },
  rentrer: { ico: "↩️", titre: "Revenir en arrière", aide: "Retourner au lieu précédent, auprès de l'autre personne.", temps: 1, special: true },
  transmettre: { ico: "🗣️", titre: "Tout lui expliquer", aide: "Lui dire ce que tu sais du corps que tu as quitté.", temps: 2, special: true },
  poches: { ico: "🧥", titre: "Fouiller mes poches", aide: "Cherche des objets sur toi.", temps: 1 },
  telephone: { ico: "📱", titre: "Regarder mon téléphone", aide: "Messages, alarmes, photos.", temps: 1 },
  miroir: { ico: "🪞", titre: "Me regarder dans un miroir", aide: "Voir à quoi tu ressembles.", temps: 1 },
  observer: { ico: "👀", titre: "Observer autour de moi", aide: "Les détails du lieu où tu es.", temps: 1 },
  attendre: { ico: "⏳", titre: "Attendre", aide: "Laisser le temps passer… sans rien faire.", temps: 2 },
  conseil: { ico: "💡", titre: "Un conseil", aide: "Un petit coup de pouce.", temps: 0 },
};
const TITRES = { agir: "Que fais-tu ?", parler: "Parler", carnet: "Carnet d'indices", histo: "Historique", reglages: "Réglages" };

function carte(titre, aide, temps, special, onclick, ico) {
  const b = document.createElement("button");
  b.type = "button"; b.className = "carte" + (special ? " special" : "");
  const t = document.createElement("span"); t.className = "titre"; t.textContent = (ico ? ico + " " : "") + titre; b.appendChild(t);
  if (aide) { const a = document.createElement("span"); a.className = "aide"; a.textContent = aide; b.appendChild(a); }
  if (temps) { const m = document.createElement("span"); m.className = "temps"; m.textContent = `⏱ ${temps === 1 ? "du temps passe" : "beaucoup de temps passe"}`; b.appendChild(m); }
  b.addEventListener("click", onclick);
  return b;
}
function remplirAgir(etat) {
  const zone = $("liste-actions"); zone.textContent = "";
  const ordre = Object.keys(ACTIONS);
  for (const id of ordre) {
    if (!etat.boutons.includes(id)) continue;
    const a = ACTIONS[id] || { ico: "▶️", titre: id, aide: "", temps: 0 };
    let aide = a.aide, titre = a.titre;
    if (id === "agir" && etat.mission) { if (etat.mission.connue) { titre = `Faire : ${etat.mission.titre}`; if (etat.mission.attente) titre += ` (à partir de ${etat.mission.attente})`; aide = "Accomplir ce que ce corps doit faire ici."; } else aide = "Tu ne sais pas encore ce qu'on attend de ce corps : cherche d'abord des indices."; }
    if (id === "sortir" && etat.scene_suivante === "en_cours") aide = "Le lieu est en préparation… réessaie dans un instant.";
    if (id === "conseil") titre = `Un conseil (${etat.conseils} restant${etat.conseils > 1 ? "s" : ""})`;
    zone.appendChild(carte(titre, aide, a.temps, a.special, () => { fermerPanneau(); faire(id); }, a.ico));
  }
  const ia = $("liste-options"); ia.textContent = "";
  $("titre-options").hidden = !(etat.options || []).length;
  for (const o of etat.options || []) ia.appendChild(carte(o.label, o.aide, 1, false, () => { fermerPanneau(); faire("libre", o.label); }, "✨"));
}
function remplirParler(etat) {
  if (!etat.proche) { $("nom-proche").textContent = "personne ici"; $("liste-choix").textContent = ""; return; }
  $("nom-proche").textContent = etat.proche.nom_affiche || etat.proche.nom;
  const zone = $("liste-choix"); zone.textContent = "";
  for (const texte of etat.choix || []) zone.appendChild(carte(texte, "", 0, false, () => { fermerPanneau(); faire("parler", texte); }, "💬"));
}
function remplirCarnet(etat) {
  const ul = $("liste-indices"); ul.textContent = "";
  for (const i of etat.indices) { const li = document.createElement("li"); li.textContent = `${SOURCES[i.source] || i.source} : ${i.texte}`; ul.appendChild(li); }
  for (const t of etat.pistes || []) { const li = document.createElement("li"); li.textContent = `Piste : ${t}`; ul.appendChild(li); }
  $("carnet-vide").hidden = etat.indices.length + (etat.pistes || []).length > 0;
  const sv = $("liste-souvenirs"); sv.textContent = "";
  for (const t of etat.souvenirs?.liste || []) { const li = document.createElement("li"); li.textContent = t; sv.appendChild(li); }
  $("titre-souvenirs").hidden = !(etat.souvenirs?.liste || []).length;
}
function ouvrirPanneau(nom, bouton) {
  if (!dernierEtat || dernierEtat.fini) return;
  panneauOuvert = nom; declencheur = bouton || null;
  for (const v of ["agir", "parler", "carnet", "histo", "reglages"]) $("vue-" + v).hidden = v !== nom;
  $("panneau-titre").textContent = TITRES[nom];
  if (nom === "agir") remplirAgir(dernierEtat);
  if (nom === "parler") { remplirParler(dernierEtat); $("pastille-parler").hidden = true; }
  if (nom === "carnet") remplirCarnet(dernierEtat);
  $("panneau").hidden = false;
  majBrillance();
  const cible = $("vue-" + nom).querySelector("button, input") || $("panneau-fermer");
  if (nom === "histo") $("journal").scrollTop = $("journal").scrollHeight;
  (cible || $("panneau-fermer")).focus();
}
function fermerPanneau() {
  if (panneauOuvert === null) return;
  $("panneau").hidden = true; panneauOuvert = null;
  majBrillance();
  if (declencheur && $("fin").hidden) declencheur.focus();
}
function majBrillance() {
  const calme = !occupe && panneauOuvert === null && dernierEtat && !dernierEtat.fini;
  $("fab-agir").classList.toggle("brille", Boolean(calme));
}
document.querySelectorAll("[data-ouvre]").forEach((b) => b.addEventListener("click", () => ouvrirPanneau(b.dataset.ouvre, b)));
$("panneau-fermer").addEventListener("click", fermerPanneau);
$("panneau-fond").addEventListener("click", fermerPanneau);
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && panneauOuvert) { e.preventDefault(); fermerPanneau(); } });

// ----- Effets : changements de scène (variés, en CSS pur : aucun coût notable), réveil, vertige -----
const TRANSITIONS = ["fondu", "zoom", "flou", "glisse", "iris", "noir"];
let derniereTransition = "", derniereSceneId = null;
function transitionDecor(img, sceneId) {
  let t = "fondu";
  if (img.getAttribute("src") && sceneId !== derniereSceneId && !REDUIT) { // vrai changement de lieu : effet au hasard, différent du précédent
    const liste = TRANSITIONS.filter((x) => x !== derniereTransition);
    t = liste[Math.floor(Math.random() * liste.length)]; derniereTransition = t;
  }
  derniereSceneId = sceneId;
  img.className = "fond"; void img.offsetWidth; img.className = "fond tr-" + t;
  if (t === "noir") { const r = $("rideau"); r.classList.remove("joue"); void r.offsetWidth; r.classList.add("joue"); }
}
function effetReveil() {
  if (REDUIT) return;
  const j = $("jeu"), r = $("reveil");
  j.classList.remove("reveil-actif"); r.hidden = true; void r.offsetWidth;
  r.hidden = false; j.classList.add("reveil-actif");
  setTimeout(() => { r.hidden = true; j.classList.remove("reveil-actif"); }, 3500);
}
function effetVertige() {
  if (REDUIT) return;
  const j = $("jeu"); j.classList.remove("vertige"); void j.offsetWidth; j.classList.add("vertige");
  setTimeout(() => j.classList.remove("vertige"), 1300);
}

// Petites images des moments clés (poches, téléphone, mission) : créées à la demande, affichées quelques secondes
let vignetteId = 0;
async function afficherVignette(url) {
  const id = ++vignetteId, boite = $("vignette"), img = $("vignette-img");
  for (let essai = 0; essai < 14 && id === vignetteId; essai++) {
    const ok = await new Promise((fin) => { const i = new Image(); i.onload = () => fin(true); i.onerror = () => fin(false); i.src = url + "?t=" + essai; });
    if (ok) {
      img.src = url + "?t=" + essai; boite.hidden = false; boite.classList.remove("montre"); void boite.offsetWidth; boite.classList.add("montre");
      setTimeout(() => { if (id === vignetteId) boite.hidden = true; }, 5500);
      return;
    }
    await new Promise((r) => setTimeout(r, 1500));
  }
}
$("vignette").addEventListener("click", () => { $("vignette").hidden = true; });

// ----- Affichage de l'état -----
function montrerEtat(etat) {
  dernierEtat = etat;
  $("b-corps").textContent = `Corps : ${etat.corps.nom}, ${etat.corps.age} ans, ${etat.corps.role}`;
  $("b-heure").textContent = `Heure : ${etat.heure}`;
  $("b-phase").textContent = etat.sauts ? `Phase : ${etat.sauts} saut${etat.sauts > 1 ? "s" : ""}` : `Phase : ${["réveil", "enquête"][etat.phase] || etat.phase + 1}`;
  $("scene-texte").textContent = "Décor : " + etat.scene.description_texte;
  $("b-souvenirs").textContent = `Souvenirs : ${etat.souvenirs.liste.length}/${etat.souvenirs.requis}`;
  const sp = $("b-soupcon");
  {
    const n = etat.soupcon.niveau, m = etat.soupcon.max;
    sp.hidden = false; sp.className = "soupcon" + (n >= 4 ? " niv-haut" : n >= 2 ? " niv-moyen" : "");
    sp.textContent = ""; sp.setAttribute("aria-label", `Soupçon : ${n} sur ${m}`);
    const a = document.createElement("span"); a.setAttribute("aria-hidden", "true"); a.textContent = "Soupçon : ";
    const b = document.createElement("span"); b.className = "pions"; b.setAttribute("aria-hidden", "true"); b.textContent = "●".repeat(n) + "○".repeat(m - n);
    sp.append(a, b);
  }
  $("jeu").classList.toggle("danger", etat.soupcon.niveau >= 4 && !etat.fini);
  const img = $("decor");
  if (etat.scene.image) {
    if (img.getAttribute("src") !== etat.scene.image) { transitionDecor(img, etat.scene.id); img.src = etat.scene.image; }
    img.alt = etat.scene.description_texte; img.hidden = false; $("decor-attente").hidden = true;
  } else {
    img.hidden = true; $("decor-attente").hidden = false;
    $("decor-attente").textContent = etat.scene.statut === "texte_seul" ? "Décor indisponible (le texte te guide)." : "Décor en cours de création…";
  }
  afficherPersos(etat);
  $("n-indices").textContent = etat.indices.length + (etat.pistes || []).length;
  if (etat.image_suivante) precharger(etat.image_suivante);
  if (panneauOuvert === "agir") remplirAgir(etat);
  if (panneauOuvert === "carnet") remplirCarnet(etat);
  $("fab-agir").disabled = occupe || etat.fini; $("fab-parler").disabled = occupe || etat.fini || !etat.proche;
  majBrillance();
  // Rafraîchir tant que le décor se crée
  clearTimeout(minuteur);
  if (etat.scene.statut === "en_cours" || (!etat.fini && etat.scene_suivante === "en_cours")) minuteur = setTimeout(rafraichir, 3000);
}
async function rafraichir() {
  if (!partieId || occupe) return;
  try { const r = await api(`/api/etat-partie?id=${partieId}`); montrerEtat(r.etat); } catch {}
}
const ETIQUETTES = { morale: "Fin morale", drole: "Fin drôle", logique: "Fin logique", echec: "Échec" };
function montrerFin(fin) {
  fermerPanneau();
  $("titre-fin").textContent = fin.titre; $("texte-fin").textContent = fin.texte; $("proto-fin").textContent = fin.definitif ? fin.prototype || "" : "";
  $("etiquette-fin").textContent = fin.definitif ? ETIQUETTES[fin.categorie] || "Fin ouverte" : "";
  const zone = $("choix-fin"); zone.textContent = "";
  const dilemme = !fin.definitif && Array.isArray(fin.choix_final);
  $("invite-choix").hidden = !dilemme;
  if (dilemme) for (const c of fin.choix_final) zone.appendChild(carte(c.label, "", 0, true, () => faire("choix_final", c.id), "➡️"));
  $("rejouer").hidden = !fin.definitif; $("bloc-rates").hidden = !fin.definitif;
  const ul = $("rates-fin"); ul.textContent = "";
  if (!fin.indices_rates.length) { const li = document.createElement("li"); li.textContent = "Tu as trouvé tous les indices."; ul.appendChild(li); }
  for (const t of fin.indices_rates) { const li = document.createElement("li"); li.textContent = t; ul.appendChild(li); }
  $("fin").hidden = false; $("fin").scrollTop = 0; $("fin").focus();
}
function erreurJeu(msg) {
  const el = $("erreur-jeu"); el.textContent = msg;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.textContent = ""; }, 9000);
}

// ----- Actions -----
async function faire(type, texte) {
  if (occupe || !partieId) return;
  $("erreur-jeu").textContent = "";
  occupe = true; $("fab-agir").disabled = true; $("fab-parler").disabled = true; majBrillance();
  $("sous-titres").setAttribute("aria-busy", "true");
  afficherAttente(type === "parler" ? "…" : "…");
  let ok = false;
  try {
    const r = await api("/api/action", { partie_id: partieId, type, texte });
    ok = true;
    ajouterJournal(r.journal);
    occupe = false; montrerEtat(r.etat);
    $("pastille-parler").hidden = !(type === "parler" && dernierTexteReplique);
    if (type === "parler" && dernierTexteReplique && r.etat.proche) {
      faireParler(dernierTexteReplique, r.etat.proche.humeur);
      if (["inquiet", "hostile", "mefiant"].includes(r.etat.proche.humeur)) secouer();
    }
    dernierTexteReplique = "";
    if (type === "miroir") montrerMiroir(r.etat);
    if (r.vignette) afficherVignette(r.vignette.url);
    if (type === "saut") { const j = $("jeu"); j.classList.remove("flash"); void j.offsetWidth; j.classList.add("flash"); setTimeout(() => j.classList.remove("flash"), 1000); effetVertige(); }
    if (r.fin) montrerFin(r.fin);
  } catch (e) {
    erreurJeu(e.message);
    if (dernierEtat) { const st = $("sous-titres"); st.textContent = ""; }
  }
  occupe = false;
  $("sous-titres").removeAttribute("aria-busy");
  if (dernierEtat) { $("fab-agir").disabled = dernierEtat.fini; $("fab-parler").disabled = dernierEtat.fini || !dernierEtat.proche; }
  majBrillance();
  if (!ok && dernierEtat && panneauOuvert === null) $("fab-agir").focus();
}
$("form-libre").addEventListener("submit", (e) => {
  e.preventDefault();
  const t = $("saisie-libre").value.trim(); if (!t) return;
  $("saisie-libre").value = ""; fermerPanneau(); faire("libre", t);
});
$("form-parler").addEventListener("submit", (e) => {
  e.preventDefault();
  const t = $("saisie").value.trim(); if (!t) return;
  $("saisie").value = ""; fermerPanneau(); faire("parler", t);
});

// ----- Nouvelle partie -----
async function nouvelle() {
  $("erreur-accueil").textContent = "";
  $("nouvelle").disabled = true; $("nouvelle").textContent = "Création de la partie… (quelques secondes)";
  ecrire("lo_conte_code", $("code-perso").value.trim() || lire("lo_conte_code"));
  try {
    let recents = []; try { recents = JSON.parse(lire("lo_conte_recents", "[]")); } catch {}
    const r = await api("/api/partie", { recents });
    recents.push(r.combinaison); ecrire("lo_conte_recents", JSON.stringify(recents.slice(-40)));
    partieId = r.etat.id;
    // Tout est préchargé avant d'afficher la partie : décor de départ et images des personnages.
    await Promise.all([precharger(r.etat.scene.image), prechargerSprites(r.etat)]);
    spriteKey = ""; clearInterval(parleTimer); parleTimer = null;
    $("journal").textContent = ""; $("sous-titres").textContent = ""; $("fin").hidden = true; $("erreur-jeu").textContent = "";
    fermerPanneau(); panneauOuvert = null; $("panneau").hidden = true;
    $("decor").removeAttribute("src"); derniereSceneId = null;
    $("accueil").hidden = true; $("jeu").hidden = false; document.body.classList.add("en-jeu");
    occupe = false;
    montrerEtat(r.etat); ajouterJournal(r.journal); effetReveil();
    $("pastille-parler").hidden = false;
    $("fab-agir").focus();
  } catch (e) {
    $("erreur-accueil").textContent = e.message;
  }
  $("nouvelle").disabled = false; $("nouvelle").textContent = "Nouvelle partie";
}
$("nouvelle").onclick = nouvelle;
$("rejouer").onclick = () => { partieId = null; dernierEtat = null; $("jeu").hidden = true; $("accueil").hidden = false; document.body.classList.remove("en-jeu"); majQuota(); $("nouvelle").focus(); };

async function majQuota() {
  try {
    const e = await api("/api/etat");
    $("info-quota").textContent = e.cle_absente ? "Clé Gemini absente : ajoute-la dans le fichier .env (clé gratuite sur aistudio.google.com/apikey), puis relance le serveur." : e.perso ? "Code perso reconnu : parties illimitées." : `Parties restantes aujourd'hui : ${e.parties_restantes} sur ${e.parties_max}.`;
  } catch (e) { $("info-quota").textContent = e.message; }
}
$("code-perso").value = lire("lo_conte_code");
$("code-perso").addEventListener("change", () => { ecrire("lo_conte_code", $("code-perso").value.trim()); majQuota(); });
majQuota();
