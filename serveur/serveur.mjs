// Serveur lo_conte : sert la page web et l'API du jeu. Aucune dépendance. Lancer : node serveur/serveur.mjs
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { PORT, CODE_PERSO, GEMINI_API_KEY, MESSAGE_SANS_CLE, PARTIES_MAX_PAR_JOUR, IMAGES_GOOGLE_MAX_PAR_JOUR } from "./config.mjs";
import { etatCompteur, partiePossible, compterPartie } from "./compteur.mjs";
import { creerPartie, agir, trouverPartie, vuePublique } from "./moteur.mjs";

const RACINE_WEB = fileURLToPath(new URL("../web/", import.meta.url));
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg" };

const estPerso = (req) => Boolean(CODE_PERSO) && req.headers["x-code"] === CODE_PERSO;
function repondre(res, statut, objet) {
  const corps = JSON.stringify(objet);
  res.writeHead(statut, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(corps);
}
async function lireCorps(req) {
  const morceaux = []; let taille = 0;
  for await (const m of req) { taille += m.length; if (taille > 20000) throw new Error("corps trop gros"); morceaux.push(m); }
  const brut = Buffer.concat(morceaux).toString("utf8");
  return brut ? JSON.parse(brut) : {};
}
const restantes = () => etatCompteur().parties_restantes;

const serveur = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://x");
    if (req.method === "GET" && url.pathname === "/api/etat") {
      const c = etatCompteur();
      return repondre(res, 200, { parties_restantes: c.parties_restantes, parties_max: PARTIES_MAX_PAR_JOUR, images_google_restantes: c.images_google_restantes, images_google_max: IMAGES_GOOGLE_MAX_PAR_JOUR, perso: estPerso(req), cle_absente: !GEMINI_API_KEY });
    }
    if (req.method === "POST" && url.pathname === "/api/partie") {
      const perso = estPerso(req);
      if (!GEMINI_API_KEY) return repondre(res, 503, { erreur: "cle", message: MESSAGE_SANS_CLE });
      if (!partiePossible(perso)) return repondre(res, 429, { erreur: "quota", message: `Le plafond de ${PARTIES_MAX_PAR_JOUR} parties du jour est atteint. Reviens demain !` });
      const corps = await lireCorps(req);
      const recents = Array.isArray(corps.recents) ? corps.recents.filter((x) => typeof x === "string").slice(-40) : [];
      try {
        const { p, journal } = await creerPartie({ graine: Number.isInteger(corps.graine) ? corps.graine : undefined, recents, estPerso: perso });
        if (!perso) compterPartie(); // les parties du code perso ne comptent pas dans le plafond public
        return repondre(res, 200, { etat: vuePublique(p, restantes()), journal, combinaison: p.combo.cle });
      } catch (e) {
        console.error("Création de partie impossible :", e.message);
        return repondre(res, 503, { erreur: "ia", message: "L'IA est indisponible pour le moment (délai dépassé ou service saturé). Réessaie dans un instant." });
      }
    }
    if (req.method === "POST" && url.pathname === "/api/action") {
      const corps = await lireCorps(req);
      const p = trouverPartie(String(corps.partie_id || ""));
      if (!p) return repondre(res, 404, { erreur: "partie", message: "Partie introuvable (le serveur a redémarré ?). Lance une nouvelle partie." });
      const r = await agir(p, { type: String(corps.type || ""), texte: corps.texte });
      return repondre(res, 200, { etat: vuePublique(p, restantes()), journal: r.journal, fin: r.fin, vignette: r.vignette ? { ...r.vignette, url: `/api/vignette/${p.id}/${r.vignette.cle}` } : null });
    }
    if (req.method === "GET" && url.pathname === "/api/etat-partie") {
      const p = trouverPartie(url.searchParams.get("id") || "");
      if (!p) return repondre(res, 404, { erreur: "partie", message: "Partie introuvable." });
      return repondre(res, 200, { etat: vuePublique(p, restantes()), fin: p.fin });
    }
    const mv = url.pathname.match(/^\/api\/vignette\/([\w-]+)\/([\w-]+)$/);
    if (req.method === "GET" && mv) {
      const img = trouverPartie(mv[1])?.vignettes?.[mv[2]]?.image;
      if (!img) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { "Content-Type": img.mime, "Cache-Control": "private, max-age=3600" });
      return res.end(img.donnees);
    }
    const m = url.pathname.match(/^\/api\/image\/([\w-]+)\/(s\d)$/);
    if (req.method === "GET" && m) {
      const p = trouverPartie(m[1]);
      const img = p?.scenes[m[2]]?.image;
      if (!img) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { "Content-Type": img.mime, "Cache-Control": "private, max-age=3600" });
      return res.end(img.donnees);
    }
    if (req.method === "GET") {
      const chemin = normalize(url.pathname === "/" ? "/index.html" : url.pathname).replace(/^(\.\.[/\\])+/, "");
      const fichier = join(RACINE_WEB, chemin);
      if (!fichier.startsWith(RACINE_WEB)) { res.writeHead(403); return res.end(); }
      try {
        const data = await readFile(fichier);
        res.writeHead(200, { "Content-Type": TYPES[extname(fichier)] || "application/octet-stream", "Cache-Control": "no-cache" });
        return res.end(data);
      } catch { res.writeHead(404); return res.end("Introuvable"); }
    }
    res.writeHead(405); res.end();
  } catch (e) {
    console.error("Erreur serveur :", e);
    repondre(res, 500, { erreur: "serveur", message: "Erreur du serveur. Réessaie." });
  }
});
serveur.listen(PORT, () => { console.log(`lo_conte sur http://localhost:${PORT}  `); if (!GEMINI_API_KEY) console.warn(MESSAGE_SANS_CLE); });
