// Catalogue des fins (voir DESIGN.md Annexe F). Chaque fin = une vérité cachée, 3 fragments de souvenir (donnés à chaque saut),
// une révélation, et un dilemme final à 2 choix. Répartition : 50 % morales, 20 % drôles, 30 % logiques.
import { rng } from "./catalogue.mjs";

export const FINS = [
  // ---------- Morales / tristes (50 %) ----------
  {
    id: "M1", categorie: "morale", titre: "Le remplaçant vit mieux ta vie",
    verite: "Celui qui occupe ton vrai corps depuis l'échange mène ta vie mieux que tu ne le faisais : plus heureux, plus présent pour tes proches.",
    hints: [
      "un souvenir de ta vie d'avant : tu étais toujours en retard, fatigué, absent pour les gens que tu aimais",
      "un proche qui te disait « tu n'es plus jamais là pour moi » et que tu n'écoutais pas",
      "l'image d'un inconnu qui sourit avec TON visage, entouré de gens qui l'adorent",
    ],
    revelation: "Tu comprends enfin : celui qui occupe ton corps est plus patient, plus attentif et plus heureux que tu ne l'as jamais été. Tes proches l'aiment, sans savoir que ce n'est pas toi.",
    revelation_courte: "Tu devines que quelqu'un d'autre vit ta vie… et qu'il la vit peut-être mieux que toi.",
    choix: [
      { id: "a", label: "Reprendre ton corps", resultat: "Tu reprends ta place. Tes proches te retrouvent… et regrettent, sans oser le dire, l'autre qui souriait. Tu as désormais quelque chose à prouver." },
      { id: "b", label: "Lui laisser ta vie", resultat: "Tu laisses ta vie à l'inconnu et tu restes dans un corps d'emprunt. Pour la première fois, tu choisis d'être absent pour que ceux que tu aimes soient heureux. Personne ne le saura jamais." },
    ],
  },
  {
    id: "M2", categorie: "morale", titre: "Ton vrai corps est mourant",
    verite: "Ton vrai corps est dans un lit d'hôpital, condamné ; l'échange ne peut plus être inversé à temps.",
    hints: [
      "une odeur d'hôpital et un bip régulier au fond d'un souvenir",
      "une voix de proche qui pleure doucement à ton chevet",
      "la sensation de glisser hors d'un corps devenu trop fatigué pour continuer",
    ],
    revelation: "Ton vrai corps est dans un lit d'hôpital, et les médecins ne lui donnent plus longtemps. L'échange t'a peut-être sauvé… ou t'a fait fuir.",
    revelation_courte: "Tu sens que ton vrai corps est quelque part, très faible, et qu'il ne tiendra peut-être pas longtemps.",
    choix: [
      { id: "a", label: "Rester dans ce corps d'emprunt", resultat: "Tu gardes le corps que tu occupes. Sa famille l'aime, et tu voles sa vie sans pouvoir la rendre. Chaque matin, tu apprends à être quelqu'un d'autre." },
      { id: "b", label: "Retourner dans ton corps mourant", resultat: "Tu retournes dans ton corps pour les dernières heures. Tu dis enfin ce que tu avais à dire. L'autre retrouve sa vie, sans jamais savoir ce qu'elle t'a coûté." },
    ],
  },
  {
    id: "M5", categorie: "morale", titre: "L'échange, c'est toi",
    verite: "Tu as provoqué l'échange toi-même pour fuir une dette et une faute que tu n'osais plus regarder en face.",
    hints: [
      "une lettre de relance que tu n'as jamais osé ouvrir",
      "la voix de quelqu'un qui te dit « tu ne peux pas fuir ça éternellement »",
      "ta propre écriture dans un carnet : un plan pour disparaître sans laisser de trace",
    ],
    revelation: "C'est toi. Tu as organisé l'échange pour échapper à une dette et à une faute que tu n'osais plus regarder en face.",
    revelation_courte: "Un doute te traverse : et si cet échange, c'était toi qui l'avais voulu ?",
    choix: [
      { id: "a", label: "Assumer ta faute", resultat: "Tu décides de reprendre ton corps et de réparer ce que tu as fait. La dette est lourde, mais tu ne la porteras plus en fuyant." },
      { id: "b", label: "Fuir encore", resultat: "Tu choisis de rester dans un autre corps, loin de ta faute. Elle ne disparaît pas : elle retombe sur ceux que tu as quittés." },
    ],
  },
  {
    id: "M6", categorie: "morale", titre: "Corps retrouvé, souvenirs perdus",
    verite: "Reprendre ton vrai corps effacera tout ce que tu as appris pendant l'échange.",
    hints: [
      "une voix étrange qui prévient : « rien de ce que tu apprends ici ne te suivra »",
      "un souvenir de toi, plus jeune, signant un papier sans le lire",
      "une porte qui se referme doucement derrière chaque saut",
    ],
    revelation: "Ton vrai corps t'attend, mais le retour a un prix : en le retrouvant, tu oublieras tout ce que tu as vécu et appris pendant ces sauts.",
    revelation_courte: "Tu pressens que retrouver ton corps te coûterait quelque chose de précieux : ce que tu as appris ici.",
    choix: [
      { id: "a", label: "Reprendre ton corps (et tout oublier)", resultat: "Tu reprends ta vie. Tu ne te souviens de rien : ni des sauts, ni de ceux que tu as croisés. Il te reste un étrange sentiment de dette envers des inconnus." },
      { id: "b", label: "Rester celui que tu es devenu", resultat: "Tu refuses l'oubli. Tu gardes la mémoire de chaque corps traversé, et tu continues à vivre avec tout ce que tu as appris, loin de la vie qui était la tienne." },
    ],
  },
  // ---------- Drôles (20 %) ----------
  {
    id: "D1", categorie: "drole", titre: "Tu étais le chat",
    verite: "L'esprit du joueur était celui du chat de la maison ; c'est lui qui a glissé dans un corps humain bien trop grand pour lui.",
    hints: [
      "une peur panique face à un bruit de moteur (l'aspirateur)",
      "une envie irrésistible de poisson et de lait tiède",
      "l'envie de te pelotonner sur le canapé, à l'endroit exact où le soleil tape",
    ],
    revelation: "Tout s'éclaire : tu étais le chat de la maison. Personne ne s'est échangé avec personne : c'est toi qui as glissé dans un corps beaucoup trop grand.",
    revelation_courte: "Un détail te trouble : pourquoi as-tu une envie folle de te rouler en boule au soleil ?",
    choix: [
      { id: "a", label: "Ronronner", resultat: "Tu ronronnes. Tout le monde jure que c'est la première fois que tu as l'air aussi heureux, et on te gratte derrière l'oreille." },
      { id: "b", label: "Réclamer une croquette", resultat: "Tu réclames une croquette d'une voix si étrange que la maison entière éclate de rire. Tu en reçois trois, et tu décides que cette vie-là n'est pas si mal." },
    ],
  },
  {
    id: "D3", categorie: "drole", titre: "Le livreur de pizza",
    verite: "Tu étais le livreur de pizza que tout le monde croisait ; c'est pour ça que tous t'ont « vu » toute la journée sans te reconnaître.",
    hints: [
      "une odeur de four chaud et de fromage qui te suit partout",
      "un casque de scooter et un sac isotherme que tu cherches sans savoir pourquoi",
      "tout le monde te dit « ah, c'est vous, enfin ! » avec le sourire",
    ],
    revelation: "Tu étais le livreur de pizza ! Tout le monde t'a croisé, tout le monde t'a « vu », et personne n'a compris que c'était toi qui arrivais… avec la commande.",
    revelation_courte: "Pourquoi tout le monde te dit-il « enfin, vous voilà ! » avec un grand sourire ?",
    choix: [
      { id: "a", label: "Rendre la pizza", resultat: "Tu rends la pizza, encore tiède. On te remercie, on te tend un pourboire et on t'appelle « le meilleur livreur du quartier »." },
      { id: "b", label: "Garder la pizza", resultat: "Tu gardes la pizza. Tu es renvoyé le lendemain, mais tu as passé la meilleure soirée de ta vie, et tu t'en souviendras très longtemps." },
    ],
  },
  // ---------- Logiques (30 %) ----------
  {
    id: "L1", categorie: "logique", titre: "Retour à la normale",
    verite: "L'échange s'inverse tout seul à une heure précise (minuit) ; chacun retrouvera son vrai corps.",
    hints: [
      "une heure qui revient partout : minuit moins une",
      "un lieu où tout a commencé : un vieux miroir dans une entrée",
      "une légende de quartier sur un miroir qui échange ceux qui s'y regardent trop longtemps",
    ],
    revelation: "L'échange est temporaire : à minuit, il s'inverse tout seul. Chacun retrouvera son vrai corps, et tout rentrera dans l'ordre.",
    revelation_courte: "Une heure revient sans cesse dans ta tête : minuit. Peut-être que tout finira là.",
    choix: [
      { id: "a", label: "Attendre minuit tranquillement", resultat: "Tu attends. À minuit pile, un vertige, et tu retrouves ton corps. Tout est comme avant, avec seulement un étrange souvenir et un peu d'humilité." },
      { id: "b", label: "Forcer le retour maintenant", resultat: "Tu forces le retour devant le miroir. Ça marche à moitié : tu reviens dans ton corps avec une migraine terrible, et il faut attendre minuit pour que les autres retrouvent le leur." },
    ],
  },
  {
    id: "L2", categorie: "logique", titre: "Corps gardé par erreur",
    verite: "Ton vrai corps est à l'hôpital, pris pour quelqu'un d'autre à cause d'une erreur de papiers.",
    hints: [
      "un bracelet d'identité avec un nom qui n'est pas le tien",
      "une infirmière qui t'appelle « madame Dupont » (ou « monsieur Dupont ») alors que ce n'est pas ton nom",
      "un dossier mal classé, une signature qui ne ressemble pas à la tienne",
    ],
    revelation: "Ton vrai corps est dans un hôpital, où on l'a pris pour quelqu'un d'autre à cause d'une simple erreur de dossier. Il est en sécurité, mais personne ne sait qui il est.",
    revelation_courte: "Tu as une vague image d'un bracelet d'hôpital portant le mauvais nom.",
    choix: [
      { id: "a", label: "Aller le réclamer en personne", resultat: "Tu te présentes à l'hôpital, les papiers en main. Après une heure de formulaires, on te rend ton corps, et le nom que tu reprends est enfin le bon." },
      { id: "b", label: "Faire prévenir tes proches", resultat: "Tu fais prévenir tes proches. Ils arrivent en courant, reconnaissent ton visage, et tout se règle en une soirée. Tu comprends à quel point on t'attendait." },
    ],
  },
  {
    id: "L5", categorie: "logique", titre: "Accident banal",
    verite: "Un court-circuit pendant un examen médical a provoqué l'échange ; personne n'est coupable, c'est un accident.",
    hints: [
      "un flash blanc, un bruit de court-circuit, une odeur de brûlé dans un couloir",
      "un technicien qui répète « c'est impossible, la machine est contrôlée chaque mois »",
      "un rapport d'incident posé sur un bureau, avec ton nom parmi les patients du jour",
    ],
    revelation: "Un simple court-circuit pendant un examen médical a causé l'échange. Personne n'est coupable : une machine défaillante, un mauvais moment, et deux consciences au mauvais endroit.",
    revelation_courte: "Tu te souviens d'un éclair blanc et d'une odeur de brûlé, dans un couloir blanc.",
    choix: [
      { id: "a", label: "Porter plainte", resultat: "Tu portes plainte. La machine est retirée, l'hôpital s'excuse, et personne ne te croira vraiment. Mais plus personne ne sera échangé par ce couloir." },
      { id: "b", label: "Tourner la page", resultat: "Tu tournes la page. Tu retrouves ton corps, ta vie, tes habitudes. Il te restera juste la certitude de savoir ce que c'est que d'être quelqu'un d'autre." },
    ],
  },
];

/** Choisit la fin visée au début de la partie : 50 % morale, 20 % drôle, 30 % logique, puis au hasard dans la catégorie. */
export function choisirFin(graine) {
  const r = rng(graine + 211);
  const x = r();
  const categorie = x < 0.5 ? "morale" : x < 0.7 ? "drole" : "logique";
  const liste = FINS.filter((f) => f.categorie === categorie);
  return liste[Math.floor(r() * liste.length)];
}

/** Dilemme générique quand le joueur n'a presque rien compris (aucun saut). */
export const DILEMME_BRUME = {
  titre: "Une pièce manque encore",
  choix: [
    { id: "a", label: "Chercher ton vrai corps", resultat: "Tu pars à la recherche de ton corps sans avoir toutes les réponses. L'histoire continue ailleurs, et tu sais maintenant qu'il faut oser sauter pour comprendre." },
    { id: "b", label: "Accepter cette vie", resultat: "Tu décides de garder ce corps et de vivre. Il manquera toujours une pièce du puzzle, mais tu auras tenu ce qu'on attendait de toi." },
  ],
};
