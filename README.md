# lo_conte

**Tu te réveilles dans le corps de quelqu'un d'autre.** Tu ne sais pas qui tu es, et tu ne peux le dire à personne. Fouille, observe, parle, et comprends ce que ce corps doit faire avant qu'il ne soit trop tard.

[![Démo de lo_conte](docs/lo_conte.gif)](docs/lo_conte.mp4)

- **Des personnages joués par une IA** : tu écris ce que tu veux, ils te répondent et peuvent te soupçonner.
- **Jamais deux fois la même histoire** : corps, métier, entourage et contrainte sont tirés au hasard.
- **Tu peux changer de corps** en cours de partie, et celui que tu quittes subit les conséquences.
- **Neuf fins possibles**, morales, drôles ou logiques.
- Jouable au clavier, avec texte agrandi et contraste élevé.

## Jouer

### 1. Crée ta clé Gemini (gratuite)

1. Va sur **https://aistudio.google.com/apikey** et connecte-toi avec un compte Google.
2. Clique sur **Créer une clé API** et copie-la.

L'offre gratuite ne demande pas de carte bancaire, mais elle limite le nombre de demandes par jour. **Ta clé est comme un mot de passe** : ne la publie jamais et ne la partage pas. Le fichier `.env` qui la contient n'est jamais envoyé sur GitHub.

### 2. Lance le jeu

Il faut [Node.js 20.12 ou plus](https://nodejs.org). Il n'y a rien d'autre à installer. Télécharge le projet avec le bouton vert **Code → Download ZIP** et décompresse-le.

**Windows** : double-clique sur `lancer.bat`. La première fois, le Bloc-notes s'ouvre : colle ta clé après `GEMINI_API_KEY=`, enregistre, puis relance `lancer.bat`.

**Mac ou Linux** :
```bash
cp .env.example .env     # puis mets ta clé dans .env
npm start
```

Ouvre ensuite **http://localhost:8787**. La création d'une partie prend de quelques secondes à une minute.

### Le mettre sur un serveur (facultatif)

```bash
docker build -t lo_conte .
docker run -p 8080:8080 --env-file .env lo_conte
```

> **Avant d'ouvrir ton serveur à d'autres personnes**
> - Garde une limite `PARTIES_MAX_PAR_JOUR` : les joueurs utilisent ta clé.
> - Les [conditions de Google](https://ai.google.dev/gemini-api/terms) demandent l'offre **payante** de Gemini pour proposer une application à des utilisateurs situés dans l'Espace économique européen, en Suisse ou au Royaume-Uni. L'offre gratuite convient à un usage personnel ou à des tests.

## Bon à savoir

- **Images** : les personnages et les décors de départ sont fournis. Le décor des lieux suivants est créé par l'IA, ce que l'offre gratuite de Gemini refuse souvent : le jeu continue alors avec le texte seul.
- Les parties sont gardées en mémoire : redémarrer le serveur les efface.

| Variable de `.env` | Rôle |
|---|---|
| `GEMINI_API_KEY` | Ta clé Gemini (obligatoire) |
| `PARTIES_MAX_PAR_JOUR` | Limite de parties par jour (20 par défaut) |
| `LO_CONTE_CODE_PERSO` | Code à saisir sur l'accueil pour jouer sans limite |
| `MODELES_TEXTE`, `MODELE_IMAGE` | Modèles Gemini à utiliser |
| `RELAIS_URL`, `RELAIS_CODE` | Service d'images de secours compatible avec l'API OpenAI |

## Pour les développeurs

Node.js sans aucune dépendance. `serveur/` : moteur et règles (`fournisseurs.mjs` est le seul fichier qui appelle l'IA) ; `web/` : interface. Tests sans IA : `npm test`. Pour ajouter des images : [ASSETS.md](ASSETS.md).
