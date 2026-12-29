// Catalogue du prototype : listes du tirage et contraintes. Voir DESIGN.md (Annexes A, B, E).
export const ROLES = ["infirmier", "boulanger", "chauffeur de bus", "professeur", "livreur", "cuisinier", "mécanicien", "serveur", "gardien d'immeuble", "agent de sécurité"];
export const LIENS = ["collègue", "voisin", "ami proche", "membre de la famille", "ancien amoureux"];
export const TONS = ["moqueur", "bourru", "anxieux", "chaleureux", "sec"];

// Accords de genre pour l'affichage (la clé de tirage reste au masculin).
const ROLE_F = { "infirmier": "infirmière", "boulanger": "boulangère", "chauffeur de bus": "chauffeuse de bus", "professeur": "professeure", "livreur": "livreuse", "cuisinier": "cuisinière", "mécanicien": "mécanicienne", "serveur": "serveuse", "gardien d'immeuble": "gardienne d'immeuble", "agent de sécurité": "agente de sécurité" };
const LIEN_FORMES = { "collègue": ["collègue", "collègue"], "voisin": ["voisin", "voisine"], "ami proche": ["ami proche", "amie proche"], "membre de la famille": ["frère", "sœur"], "ancien amoureux": ["ancien amoureux", "ancienne amoureuse"] };
export const roleAccorde = (role, genre) => (genre === "femme" ? ROLE_F[role] || role : role);
export const lienAccorde = (lien, genre) => (LIEN_FORMES[lien] || [lien, lien])[genre === "femme" ? 1 : 0];

export const CONTRAINTES = {
  garde_de_nuit: {
    poids: 3, horloge: 12, heure_limite: 21 * 60, roles: ["infirmier", "chauffeur de bus", "agent de sécurité"],
    mission: "Prendre ma garde de nuit à 21 h",
    resume: "Le corps doit prendre son service de garde de nuit à 21 h ; le manquer a des conséquences pour des gens qui comptent sur lui.",
    sensations: [
      "Ton regard cherche l'heure, comme si quelque chose t'attendait quelque part.",
      "Une boule d'angoisse te serre : il faut y aller, quelqu'un compte sur toi.",
      "Tes jambes veulent se lever toutes seules, tu sens l'urgence dans chaque muscle.",
    ],
    sms: "Rappel automatique : prise de service ce soir à 21 h. Merci d'être à l'heure.",
    indices: {
      poche: "un badge de travail à son nom avec un horaire de nuit inscrit dessus",
      telephone: "une alarme nommée « Garde 21h » et un message d'un responsable qui confirme son service de ce soir",
      logement: "un planning de nuit affiché au mur et une tenue de travail repassée sur une chaise",
      personnage: "le proche rappelle naturellement que la garde de ce soir commence tôt (sans forcer)",
    },
    lieu: "le lieu de travail de nuit du corps (selon son rôle)",
    succes: "Tu arrives à temps. Personne ne comprend pourquoi tu as l'air d'avoir déjà tout vécu, mais la garde commence et quelqu'un respire mieux parce que tu es là.",
    tragique: { titre: "Garde manquée", texte: "21 h passe. Ton téléphone vibre sans fin. Quelqu'un a dû tenir ta place sans prévenir, et ce soir quelque chose a mal tourné parce que tu n'étais pas là. Ce corps n'était pas le tien, mais la faute est entrée dans sa vie." },
  },
  enfant_seul: {
    poids: 3, horloge: 14, heure_limite: 16 * 60 + 30, roles: null,
    mission: "Aller chercher l'enfant à l'école",
    resume: "Le corps est responsable d'un enfant qui compte sur lui pour aller le chercher et le nourrir ; l'oublier le laisse seul.",
    sensations: [
      "Ton ventre gargouille, et pourtant tu penses à quelqu'un d'autre qui doit avoir faim.",
      "Une inquiétude sourde te serre la poitrine, sans que tu saches pour qui.",
      "Tes mains cherchent un cartable invisible, un petit goûter à donner.",
    ],
    sms: "Message de l'école : l'enfant attend toujours son parent à la sortie.",
    indices: {
      poche: "une petite photo d'un enfant et un goûter écrasé dans la poche",
      telephone: "un message d'un enfant (« j'ai faim, tu viens ? ») et un appel manqué de l'école",
      logement: "des dessins d'enfant sur le frigo et un cartable dans l'entrée",
      personnage: "le proche demande, comme une évidence, qui récupère l'enfant ce soir",
    },
    lieu: "la sortie de l'école ou le salon où l'enfant attend",
    succes: "Tu arrives juste à temps. L'enfant te saute dans les bras sans savoir qu'il serre quelqu'un d'autre. Ce soir, il aura mangé et dormi en sécurité.",
    tragique: { titre: "L'enfant est resté seul", texte: "La nuit tombe. L'école a prévenu un voisin, puis les services sociaux. L'enfant a attendu longtemps. Tu n'as pas été là, et ce corps devra l'expliquer demain." },
  },
  animal: {
    poids: 2, horloge: 10, heure_limite: 18 * 60, roles: null,
    mission: "Retrouver le chien",
    resume: "Le corps a un chien qui doit sortir et manger ; le laisser trop longtemps seul a des conséquences.",
    sensations: [
      "Tu sens une envie pressante de sortir prendre l'air, comme si quelqu'un d'autre avait besoin de marcher.",
      "Tes oreilles guettent un gratouillis derrière une porte, sans que tu saches pourquoi.",
      "Une culpabilité sourde te pousse vers la porte d'entrée.",
    ],
    sms: "Un voisin t'écrit : « Ton chien aboie depuis une heure, tout va bien ? »",
    indices: {
      poche: "une laisse roulée et des friandises pour chien dans la poche",
      telephone: "des photos d'un chien dans la galerie et un message d'un voisin au sujet du chien",
      logement: "une gamelle vide et des poils de chien sur le canapé",
      personnage: "le proche demande si le chien est sorti ce matin",
    },
    lieu: "un parc ou la rue calme où promener le chien",
    succes: "Le chien bondit, fou de joie, et t'entraîne dehors. Pour la première fois depuis ton réveil, tu respires.",
    tragique: { titre: "Le chien a fugué", texte: "En rentrant, la porte du jardin est entrouverte. Le chien a profité de ton absence pour fuguer. Il n'est pas revenu. Ce corps devra le chercher toute la nuit." },
  },
  aucune: {
    poids: 2, horloge: null, heure_limite: null, roles: null,
    mission: "Profiter de cette journée tranquille",
    resume: "Le corps n'a aucune obligation pressante ce jour-là. Rien ne presse.",
    sensations: ["Ton corps est détendu, presque trop. Rien ne te presse ici."],
    sms: "",
    indices: {
      poche: "quelques pièces, un ticket de caisse et un mouchoir : rien de remarquable",
      telephone: "un téléphone presque vide : quelques photos de paysage, aucune alarme, aucun message récent",
      logement: "un logement rangé sans rien d'urgent affiché",
      personnage: "le proche raconte simplement sa journée, sans rien demander",
    },
    lieu: "un lieu agréable du quartier (café, parc, bord de rivière)",
    succes: "Tu profites de ce corps sans souci. Tu comprends que c'est peut-être le moment de chercher ce qui compte vraiment : ton propre corps.",
    tragique: null,
  },
};

// Générateur pseudo-aléatoire à graine (mulberry32) pour pouvoir rejouer une partie.
export function rng(graine) {
  let a = graine >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const choisir = (r, liste) => liste[Math.floor(r() * liste.length)];
function choisirPondere(r, noms) {
  const total = noms.reduce((s, n) => s + CONTRAINTES[n].poids, 0);
  let x = r() * total;
  for (const n of noms) { x -= CONTRAINTES[n].poids; if (x <= 0) return n; }
  return noms[noms.length - 1];
}

function accorder(c) {
  return { ...c, role_txt: roleAccorde(c.role, c.genre_hote), lien_txt: lienAccorde(c.lien, c.genre_proche) };
}

/** Tirage d'une combinaison (rôle × contrainte × lien × ton × genres) en évitant les combinaisons récentes. */
export function tirage(graine, recents = []) {
  const r = rng(graine);
  let combo;
  for (let i = 0; i < 60; i++) {
    const contrainte = choisirPondere(r, Object.keys(CONTRAINTES));
    const compat = CONTRAINTES[contrainte].roles;
    const role = choisir(r, compat || ROLES);
    combo = {
      contrainte, role,
      lien: choisir(r, LIENS), ton: choisir(r, TONS),
      genre_hote: r() < 0.5 ? "femme" : "homme", genre_proche: r() < 0.5 ? "femme" : "homme",
      age_hote: 22 + Math.floor(r() * 40),
    };
    const cle = `${combo.role}|${combo.contrainte}|${combo.lien}|${combo.ton}`;
    if (!recents.includes(cle)) { combo.cle = cle; return accorder(combo); }
  }
  combo.cle = `${combo.role}|${combo.contrainte}|${combo.lien}|${combo.ton}`;
  return accorder(combo);
}

// ---------- Sauts de corps (phase 2) ----------
/** Tirage du corps B (celui du proche, que le joueur habitera après le saut) : contrainte différente de celle du corps A. */
export function tirageCorpsB(graine, contrainteA, genre) {
  const r = rng(graine + 101);
  const autres = Object.keys(CONTRAINTES).filter((n) => n !== contrainteA);
  const contrainte = choisirPondere(r, autres);
  const role = choisir(r, CONTRAINTES[contrainte].roles || ROLES);
  return { contrainte, role, role_txt: roleAccorde(role, genre), age: 22 + Math.floor(r() * 40) };
}
export const MOMENTS_LISTE = ["miroir", "observer", "telephone"];
/** Le « moment » du saut : l'indice apparaît quand le lien est établi ; le déclencheur est une action que le joueur connaît déjà. */
export const MOMENTS = {
  miroir: {
    indice: "Une envie étrange te pousse à te regarder dans un miroir, comme si ton reflet attendait quelque chose de toi.",
    declenche: "Dans le miroir, ton reflet et celui de {nom} semblent se superposer un instant. Ta main se lève toute seule, comme pour toucher la sienne.",
  },
  observer: {
    indice: "Tu as la certitude que si tu observais calmement autour de toi, quelque chose se révélerait.",
    declenche: "En regardant autour de toi, tu vois la pièce se dédoubler, comme un reflet que {nom} partagerait avec toi. Tout semble vouloir que tu tendes la main.",
  },
  telephone: {
    indice: "Ton téléphone te brûle presque la poche : on dirait qu'il attend que tu l'ouvres, avec {nom} près de toi.",
    declenche: "Sur l'écran, ton reflet et celui de {nom} se superposent comme dans un miroir. Une chaleur étrange te monte dans la main.",
  },
};
/** Conséquences héritées : ce qui arrive au corps que le joueur a quitté (occupé par l'esprit de l'autre, qui ne sait rien). {A} = corps quitté, {M} = esprit qui s'y réveille. */
export const HERITAGE = {
  garde_de_nuit: {
    rate: "{M}, perdu dans le corps de {A}, ne savait pas qu'une garde l'attendait. Quelqu'un a dû tenir sa place sans prévenir, et cette nuit quelque chose a mal tourné.",
    tenue: "Grâce à ton explication, {M} a pu tenir la garde dans le corps de {A}. Personne n'a compris pourquoi, ce soir-là, {A} avait l'air d'un autre.",
  },
  enfant_seul: {
    rate: "Personne n'est allé chercher l'enfant de {A}. Les services sociaux ont dû intervenir ; {M}, dans ce corps, ne savait même pas qu'un enfant l'attendait.",
    tenue: "Grâce à ton explication, {M} a pu aller chercher l'enfant de {A}, sans comprendre comment le chemin lui revenait. L'enfant a dormi en sécurité.",
  },
  animal: {
    rate: "Le chien de {A} est resté enfermé trop longtemps et a fini par fuguer. {M} n'a même pas su qu'il y avait un chien.",
    tenue: "Grâce à ton explication, {M} a pu sortir le chien de {A}, qui n'a rien soupçonné. Le chien, lui, a senti que quelque chose avait changé.",
  },
  aucune: {
    rate: "Rien de grave n'est arrivé à {A} : {M} n'a eu qu'à survivre à une journée sans obligations.",
    tenue: "Rien de grave n'est arrivé à {A} : {M} n'a eu qu'à survivre à une journée sans obligations.",
  },
};
