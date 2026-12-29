# Quoi créer (images) pour lo_conte

Le jeu marche déjà sans rien de tout ça (silhouettes animées de secours + 6 décors provisoires faits avec Relais). Chaque image que tu ajoutes remplace ces secours. **Tu n'as jamais besoin de me demander de générer des images : tout ce qui suit se fait de ton côté.**

## 1. Décors de départ (les « logements »)
- **Au moins 6 pour tester, 12 à 20 pour la variété.**
- Format : **1600 × 900** (16:9), PNG ou JPG, **moins de 500 Ko** chacun. **Sans personne, sans texte.**
- Contenu : l'intérieur du logement du personnage (salon, cuisine, chambre, studio, entrée…). Styles variés (cosy, moderne, modeste, désordonné), tous dans le **même style de dessin** que les personnages.
- Fichiers dans `web/assets/decors/` : `salon_01.jpg`, `cuisine_02.png`, etc.
- **Pour chaque image, un fichier texte du même nom** : `salon_01.txt` avec **2 phrases** décrivant ce qu'on voit **exactement** (l'IA le prend comme la vérité et s'y fie ; une description fausse crée des incohérences). Exemple : `Un salon chaleureux : canapé beige, table basse en bois, bibliothèque et plantes vertes. La lumière de l'après-midi entre par la fenêtre.`
- Les décors du **lieu suivant** (école, hôpital, parc, rue…) restent **générés pendant la partie** ; on pourra plus tard ajouter une réserve pour eux aussi.

## 2. Personnages (le plus important pour le rendu)
- **Au moins 4 pour tester (2 femmes, 2 hommes), 12 pour la variété (6 et 6)**, d'âges et d'allures variés. Le **rôle n'est pas lié au visage** : un même personnage peut être infirmier, boulanger ou livreur selon la partie, donc **tenue neutre** (vêtements du quotidien).
- Format : **PNG transparent, 800 × 1200** (2:3), personnage en pied ou à mi-cuisse, **pieds ou bas du cadre en bas de l'image**, visage toujours **au même endroit** d'une image à l'autre (sinon il « saute » quand l'expression change).
- **5 images par personnage**, même cadrage, seule l'expression change :
  `neutre.png` · `parle.png` (bouche ouverte, sert à l'animation de parole) · `inquiet.png` · `amuse.png` · `hostile.png`
- Rangement : un dossier par personnage dans `web/assets/personnages/`, **nom qui commence par `f_` (femme) ou `h_` (homme)** : `f_01/`, `f_02/`, `h_01/`, `h_02/`… avec ses 5 images dedans.
- Si une expression manque, le jeu utilise `neutre.png` à la place. **`neutre.png` est obligatoire.**

## 3. Animations (rien à créer, tout est fait dans le code)
Le jeu anime avec de simples effets, donc **pas besoin de feuilles d'animation** :
- le personnage **respire** (léger étirement en boucle) ;
- il **entre en glissant** quand la scène s'ouvre ;
- il **parle** : le jeu alterne `parle.png` et son expression du moment pendant la réplique ;
- il **tremble** quand il est inquiet ou hostile ;
- on se voit dans le **miroir** (le corps du joueur apparaît à gauche quelques secondes) ;
- le décor **apparaît en fondu**.
Ces animations s'arrêtent si le navigateur est réglé sur « réduire les animations » (accessibilité).
*Option plus tard :* une image `yeux_fermes.png` pour des clignements, des icônes d'objets (téléphone, badge, photo, clés) de 256 × 256.

## 4. Mettre à jour le jeu après avoir ajouté des fichiers
Lancer (une seule commande, elle remplit `manifeste.json` toute seule et signale ce qui manque) :
```
node outils/scanner_assets.mjs
```
Pas besoin de redémarrer le serveur : la liste est relue à chaque nouvelle partie.

## 5. Conseils pour des images cohérentes (avec ton outil de génération)
- Écris **une ligne de style commune** et colle-la dans tous les prompts, par exemple : « 2D illustrated game art, soft digital painting, cohesive muted palette ».
- Personnages : demande « full body, front view, standing, neutral outfit, plain background » puis **retire le fond** ; garde **la même graine** et le même prompt en ne changeant que l'expression.
- Vérifie qu'aucun texte parasite n'apparaît dans les décors.
- Quantité minimale pour tout tester : **6 décors + 4 personnages × 5 images = 26 images.**
