# Défi Decathlon — Description Produit Caméléon : le Sport Lab

**À tester :**
- Accueil du Sport Lab : https://epi.wisecode.tn/2026/sport-lab
- Chaussettes RS 100 (produit simple) : https://epi.wisecode.tn/2026/sport-lab/chaussettes
- Vélo gravel GRVL AF (produit technique) : https://epi.wisecode.tn/2026/sport-lab/gravel

## L'idée

Le Sport Lab est la boutique du musée. **Un seul moteur de fiche produit**, qui prend une forme différente selon
le produit, le niveau du visiteur, son objectif et sa façon de lire. Chaque produit a sa propre adresse.

**Intégration au sujet national** : le musée montre les réussites de 2006 à 2046, et la fiche produit en fait partie.
- **En 2006**, la fiche s'ouvre comme une page catalogue d'époque : tout le texte du fabricant, dans l'ordre,
  le même pour tout le monde (bouton « avant / après » pour comparer).
- **En 2026**, c'est la fiche caméléon.
- **En 2046**, la **seconde vie** du produit (réparer, revendre, recycler) passe en premier (fiction signalée).

**Données** : les deux fichiers JSON fournis par Decathlon, réduits aux champs utilisés (`src/data/decathlon.json`).
Toutes les informations affichées en viennent : prix, tailles, bénéfices, caractéristiques, garantie, entretien,
impact climat, liens pièces détachées, photos.

## Niveau 1 — Interface à géométrie variable

Le même moteur assemble des blocs dans un ordre qui dépend du produit et du niveau (`layoutFor` dans `src/data/sportlab.js`) :

| | Chaussettes (produit du quotidien) | Vélo gravel (produit technique) |
|---|---|---|
| À côté du prix | lot de 3, **prix à la paire** (1 €), coton, renforts | 12 vitesses, freins à disque hydrauliques, cadre alu, charge max. 110 kg |
| Débutant | taille → bénéfices → entretien → durabilité → seconde vie ; **pas de fiche technique** | taille → bénéfices → limites d'usage → seconde vie → accessoires → fiche technique (repliée) |
| Expert | taille → **durabilité** (composition, renforts, tests) → … | **fiche technique en premier et ouverte**, détail des composants → taille → accessoires |

Quand le visiteur change de niveau, la page se réorganise et l'annonce (« Fiche réorganisée pour le niveau Expert :
« Fiche technique » en premier »), à l'écran et pour les lecteurs d'écran.

## Niveau 2 — Créativité UX et écosystème sportif

- **Guide des tailles intelligent**
  - Vélo : la taille du visiteur donne la taille de cadre, d'après le guide du produit lui-même (XS 154–165 cm … XL 188–200 cm).
    Entre deux tailles, on applique la règle de Decathlon : prendre la plus petite.
  - Vélo : le **poids cycliste + bagages** est comparé à la limite de 110 kg, avec une jauge.
  - Vélo : une **vue à l'échelle** montre une silhouette de la taille du visiteur à côté du vélo.
  - Chaussettes : la pointure donne le lot (35/38, 39/42, 43/46) ; les coloris indisponibles en ligne sont signalés.
- **Accessoires contextuels**, triés selon l'objectif (trajets, premiers chemins, bikepacking, performance).
  Chaque accessoire vient du texte du produit : pédales automatiques conseillées, inserts de fourche pour sacoches,
  stickers de protection du cadre (réf. 8486947), kit tubeless non fourni.
- **Seconde vie et réparabilité** : garantie (à vie pour le cadre du vélo), réparation, **lien vers les pièces détachées**,
  revente, et pour les chaussettes l'impact climat (1,45 kg CO₂e, dont une part à l'usage : laver plus froid la réduit).
- **Bénéfices triés selon l'objectif** : le premier est mis en avant (« Prioritaire · Padel »).

## Niveau 3 — Accessibilité augmentée (bonus)

- **Navigation clavier** complète : groupes de boutons radio natifs (flèches), sections repliables natives, liens d'ancre.
- **Sémantique** : titres hiérarchisés, listes et listes de définitions (fiche technique, limites), résultats du guide des tailles annoncés aux lecteurs d'écran.
- **Langue** : le texte produit (en français) est marqué `lang="fr"` même quand l'interface est en anglais,
  pour que les lecteurs d'écran le prononcent correctement.
- Panneau **« Confort de lecture »** :
  - **lecture simplifiée** (anti-surcharge cognitive) : l'essentiel en phrases courtes et la taille, rien d'autre ;
  - **taille du texte** de 100 % à 150 % ;
  - **espacement pour la dyslexie** ;
  - **contraste élevé** (noir, blanc, jaune) ;
  - **écoute** : synthèse vocale du résumé du produit.
- Préférences mémorisées ; `prefers-reduced-motion` respecté.

## Niveau 4 — Personnalisation et IA contextuelle (bonus)

Le **conseiller** réécrit la fiche pour le visiteur, au-delà d'un simple chatbot :

- **Entrées** : le niveau (débutant, régulier, expert), l'objectif (par ex. tennis, padel ; trajets, bikepacking),
  et une question facultative (200 caractères au plus).
- **Sortie structurée**, toujours la même forme : une phrase d'accroche, 3 points classés par utilité, une limite honnête,
  un conseil de taille, la réponse à la question.
  - Débutant : mots simples, ce que la caractéristique apporte.
  - Expert : termes techniques et chiffres.
- **Fiabilité** : le modèle (Claude, via l'API Anthropic) ne reçoit **que les données du produit** et a pour consigne
  de ne rien inventer (aucun chiffre, avis ou comparaison absents des données). S'il ne sait pas, il le dit et renvoie au magasin.
  La réponse est contrainte par un schéma JSON.
- **Sans clé API ou en cas d'erreur**, un moteur de règles produit la même carte à partir des mêmes données.
  La carte indique toujours sa source : « rédigé par l'IA » ou « assemblé par règles ».
- Les réponses sont mises en cache par produit, profil et langue, pour limiter le coût.

**Limite** : le **tri intelligent des avis** n'est pas réalisé. Les données fournies ne contiennent que la note moyenne
et le nombre d'avis (4,76 / 5 sur 6 927 avis pour les chaussettes), pas le texte des avis.

## Où lire le code

| Partie | Fichiers |
|---|---|
| Données produit réduites | `src/data/decathlon.json` |
| Règles de mise en page, tailles, accessoires, résumé | `src/data/sportlab.js` (partagé navigateur / serveur) |
| Fiche produit et blocs | `src/rooms/sportlab/ProductPage.jsx`, `Blocks.jsx` |
| Guide des tailles et vue à l'échelle | `src/rooms/sportlab/SizeGuide.jsx` |
| Profil et confort de lecture | `src/rooms/sportlab/Personalise.jsx` |
| Conseiller (interface) | `src/rooms/sportlab/Advisor.jsx` |
| Conseiller (serveur, IA + règles) | `server/sportlab.js`, route `POST /api/sportlab/advise` |
| Tests | `test/sportlab.test.js` (tailles, prix, mises en page, validation, règles) |
