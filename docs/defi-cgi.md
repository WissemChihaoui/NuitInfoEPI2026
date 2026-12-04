# Défi CGI — All in sur l'expérience utilisateur : le Chrono Casino

**À tester : https://epi.wisecode.tn/2026/chrono-casino** (ou entrer dans le bâtiment « CHRONO CASINO » sur l'avenue)

## En une phrase

Une **fusée temporelle** partagée par tous les visiteurs : elle décolle de l'année où l'on se trouve et chaque
seconde de vol la fait avancer dans le futur. On sort quand on veut : **l'année atteinte débloque un souvenir
du futur dans le musée**. Si la fusée s'écrase avant, la mise est perdue. Uniquement des jetons fictifs.

## Comment ça marche

1. **On gagne des jetons en visitant le musée** (aucun achat possible) : 300 au départ, +40 par salle visitée
   pour la première fois, +120 par parcours guidé terminé, +80 par niveau d'Arcade réussi.
   Recharge à 300 possible seulement sous 10 jetons.
2. **Phase de mise (7 s)** : deux mises possibles à la fois, chacune avec une **année de sortie automatique**
   (par ex. « sortir en 2034 ») ou une sortie manuelle.
3. **Vol** : le multiplicateur grandit (×2 en 11,6 s environ), et il est **traduit en années** :
   `année = année de départ + 20 × log10(multiplicateur)`. ×10 = 20 ans plus tard.
4. **Sortie avant le crash** : gain = mise × multiplicateur, et le **souvenir du futur** de l'année atteinte est libéré
   dans les Archives (par ex. sortie en 2034 : « La déforestation nette mondiale tombe à zéro »).
5. **Le croupier** commente la manche avec les vraies probabilités (voir IA ci-dessous).

## Grille de notation

| Critère CGI | Notre réponse |
|---|---|
| **Pertinence** | Le jeu sert le musée : il fait voyager dans le temps et **libère des expositions**. Il rend aussi les probabilités concrètes : on voit, en années, ce que coûte le fait de viser loin. |
| **Intégration** | Le casino est un lieu de l'avenue, présent aux trois époques (la fusée part de l'année visitée). Les jetons viennent de la visite des autres salles, les sorties réussies libèrent des souvenirs dans les Archives. |
| **Mécanique casino** | Jeu de type « crash » détourné en voyage dans le temps : mises, jetons, sortie automatique, joueurs en direct, avantage de la maison affiché. |
| **Composante IA** | Le croupier (voir plus bas) : il explique la manche avec les vrais chiffres, repère les comportements à risque et ne pousse jamais à rejouer. |
| **Qualité de l'expérience** | Animations Lottie, son, compte à rebours, sortie au clavier (Espace / Maj+Espace), annonces pour lecteurs d'écran, mode mouvements réduits. |
| **Qualité technique** | Tirage vérifiable, tout est décidé par le serveur, temps réel par Server-Sent Events, tests automatisés. |
| **Aucun argent réel** | Jetons fictifs, aucun paiement, aucun compte, aucune donnée personnelle (session anonyme par cookie). |

## Des probabilités honnêtes et vérifiables

- **Avantage de la maison : 3 %**, retour joueur (RTP) : **97 %**. Affichés dans le panneau « Les vraies probabilités ».
- Chance d'atteindre un multiplicateur `m` : `0,97 / m`. Par exemple +6 ans (≈ ×2) : 48,5 % ; +20 ans (×10) : 9,7 %.
  **Toute stratégie perd en moyenne 3 % de la mise** ; le panneau le dit clairement.
- **Tirage prouvablement équitable** : une chaîne de hachages SHA-256 est générée à l'avance et son dernier maillon est
  **publié avant le premier tour**. Après chaque crash, la graine du tour est révélée. Chacun peut vérifier dans son
  navigateur (« Vérifier le dernier départ ») que la graine appartient à la chaîne et qu'elle donne bien ce point de crash :
  `crash = floor(100 × 0,97 / (1 − r)) / 100`, avec `r` tiré de `HMAC-SHA256(graine, "crash-lab-ndi-2026")`.
- Les mises, les points de crash et les gains sont calculés **uniquement par le serveur** : le navigateur ne peut pas tricher.

## L'IA : le croupier

Après chaque manche, le croupier écrit un court débrief (3 phrases au plus), **en années** plutôt qu'en multiplicateurs :

- il évoque le souvenir qu'on vient de libérer ;
- il commente la dernière décision avec la probabilité réelle de l'objectif choisi ;
- il repère un **profil de jeu** sur les 10 dernières manches : « chasse aux pertes » (mise augmentée après une perte),
  « vise très loin », « très prudent », série de pertes ;
- il conclut sur une leçon concrète ; il propose une pause si le joueur court après ses pertes.

Ses consignes lui interdisent de promettre des gains, de suggérer une stratégie « gagnante » ou d'encourager à miser plus.

**Technique** : modèle Claude via l'API Anthropic (`server/coach.js`). Le serveur ne lui envoie que les faits de la manche
(mises, années, probabilités calculées, profil), jamais de texte saisi par le joueur. Sans clé API, ou en cas d'erreur,
un **moteur de règles** produit le débrief à partir des mêmes données : le jeu ne dépend jamais de l'IA.

## Bonus thème casino

- Animations (fusée en vol, explosion au crash, joueur qui sort à temps) et son du crash.
- Jetons gagnés partout dans le musée, affichés en permanence dans le HUD.
- Liste des joueurs en vol en direct, nombre de visiteurs connectés.
- Souvenirs du futur « corrompus » dans les Archives, à libérer en jouant.

**Bonus démo** : le projet est en ligne (https://epi.wisecode.tn) et se lance avec `npm install && npm run build && npm start`.

## Où lire le code

| Partie | Fichiers |
|---|---|
| Moteur des manches (phases, mises, sorties, crash) | `server/engine.js` |
| Tirage équitable, RTP, probabilités | `server/fair.js`, copie navigateur `src/rooms/casino/fair.js` |
| Jetons et récompenses | `server/sessions.js` |
| Croupier IA + règles | `server/coach.js`, client Claude `server/ai.js` |
| Années ↔ multiplicateurs, souvenirs | `src/data/timeRocket.js` |
| Interface | `src/rooms/casino/` (fusée, panneaux de mise, probabilités, équité, croupier) |
| API | `server/index.js` : `/api/casino/stream`, `/bet`, `/cashout`, `/earn`, `/coach`… |
| Tests | `test/fair.test.js`, `test/engine.test.js` (équité, RTP, années, récompenses) |
