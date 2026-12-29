// Couche « fournisseur » (un seul fichier) : tout le texte et les images passent ici.
// Texte et images : API Gemini avec une simple clé. Images : service de secours facultatif (RELAIS_URL).
import { MODELES_TEXTE, MODELE_IMAGE, RELAIS_URL, RELAIS_CODE, GEMINI_API_KEY, MESSAGE_SANS_CLE } from "./config.mjs";
import { imageGooglePossible, compterImage } from "./compteur.mjs";

async function appelGemini(modele, corps, delaiMs) {
  if (!GEMINI_API_KEY) throw new Error(MESSAGE_SANS_CLE);
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modele}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": GEMINI_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify(corps),
    signal: AbortSignal.timeout(delaiMs),
  });
  const texte = await r.text();
  if (!r.ok) throw new Error(`Gemini ${modele} ${r.status}: ${texte.slice(0, 200)}`);
  return JSON.parse(texte);
}

/** Texte en JSON. messages = [{role:"user"|"model", text}]. Essaie chaque modèle de la liste ; une relance si le JSON est invalide. */
export async function texteJson({ systeme, messages, maxTokens = 1200, temperature = 0.8, modeles = MODELES_TEXTE, delaiMs = 20000 }) {
  const contents = messages.map((m) => ({ role: m.role, parts: [{ text: m.text }] }));
  let derniere = null;
  for (const modele of modeles) {
    for (let essai = 0; essai < 2; essai++) {
      try {
        const j = await appelGemini(modele, {
          systemInstruction: { parts: [{ text: systeme }] },
          contents,
          generationConfig: { maxOutputTokens: maxTokens, temperature, responseMimeType: "application/json" },
        }, delaiMs);
        const brut = (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("");
        const m = brut.match(/\{[\s\S]*\}/);
        if (!m) throw new Error("pas de JSON");
        return { obj: JSON.parse(m[0]), modele, usage: j.usageMetadata };
      } catch (e) { derniere = e; if (/ 4\d\d:/.test(String(e.message))) break; /* quota ou refus : modèle suivant */ }
    }
  }
  throw new Error("Texte indisponible : " + (derniere?.message || "inconnu"));
}

// Le quota gratuit d'images est souvent nul : après un refus, on n'insiste pas pendant une heure.
let imagesEnPauseJusqua = 0;
const googlePossible = () => Boolean(GEMINI_API_KEY) && Date.now() > imagesEnPauseJusqua && imageGooglePossible();
async function imageGoogle(prompt) {
  try { return await demanderImage(prompt); }
  catch (e) { if (/ 4\d\d:/.test(e.message)) imagesEnPauseJusqua = Date.now() + 3600_000; throw e; }
}
async function demanderImage(prompt) {
  const j = await appelGemini(MODELE_IMAGE, {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: { responseModalities: ["TEXT", "IMAGE"] },
  }, 45000);
  const part = (j.candidates?.[0]?.content?.parts || []).find((p) => p.inlineData);
  if (!part) throw new Error("Gemini n'a pas renvoyé d'image");
  return { mime: part.inlineData.mimeType || "image/jpeg", donnees: Buffer.from(part.inlineData.data, "base64") };
}
async function imageRelais(prompt) {
  if (!RELAIS_URL || !RELAIS_CODE) throw new Error("pas de service d'images de secours");
  const r = await fetch(`${RELAIS_URL}/v1/images/generations`, {
    method: "POST", headers: { Authorization: `Bearer ${RELAIS_CODE}`, "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }), signal: AbortSignal.timeout(30000),
  });
  if (!r.ok) throw new Error(`Relais image ${r.status}`);
  const b64 = (await r.json()).data?.[0]?.b64_json;
  if (!b64) throw new Error("Relais n'a pas renvoyé d'image");
  return { mime: "image/png", donnees: Buffer.from(b64, "base64") };
}

const STYLE = "2D illustrated game background, soft digital painting, cohesive muted palette, no people, no text, no letters, square image";
/** Image de décor : Google tant que le plafond du jour n'est pas atteint, sinon (ou si Google échoue) Relais. */
export async function imageDecor(promptCourt) {
  const prompt = `${promptCourt}. ${STYLE}`;
  if (googlePossible()) {
    try { const img = await imageGoogle(prompt); compterImage("google"); return { ...img, fournisseur: "google" }; }
    catch (e) { console.error("Image Google en échec, bascule Relais :", e.message); }
  }
  const img = await imageRelais(prompt);
  compterImage("relais");
  return { ...img, fournisseur: "relais" };
}

/** Petite illustration d'un moment (poches, téléphone, mission…) : Relais (gratuit) en premier s'il est configuré, pour ménager le quota d'images Google. */
export async function imageVignette(promptCourt) {
  const prompt = `${promptCourt}. Warm, soft 2D illustrated painting, close-up, cozy light, no readable text, no letters`;
  try { const img = await imageRelais(prompt); compterImage("relais"); return img; }
  catch (e) { console.error("Vignette Relais en échec :", e.message); }
  if (googlePossible()) { const img = await imageGoogle(prompt); compterImage("google"); return img; }
  throw new Error("aucune image disponible");
}
