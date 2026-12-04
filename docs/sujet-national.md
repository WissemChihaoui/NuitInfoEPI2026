# Sujet national — Le musée des réussites de l'Humanité (2006 → 2046)

**Site en ligne : https://epi.wisecode.tn** · Code sous [licence MIT](../LICENSE)

## L'idée

Le sujet : un visiteur a été projeté en 2046, il en revient avec des souvenirs qui s'effacent, et veut montrer
les réussites de l'Humanité de 2006 à 2046.

Notre réponse : **une seule avenue de Tunis, visitée à trois époques**. Le même lieu existe en **2006**, **2026**
(le présent, par défaut) et **2046** ; tout est à la même place, mais la ville ressemble à son époque.
La **Tour des Réussites** est la machine à voyager dans le temps : sa porte principale mène 20 ans plus tard,
sa porte arrière 20 ans plus tôt.

| | 2006 · Les débuts | 2026 · Le présent | 2046 · Le futur |
|---|---|---|---|
| Météo | nuit sèche, lune | bruine | pluie néon |
| Rue | asphalte mat, lampadaires au sodium | route brillante, LED | route mouillée, néons |
| Bâtiments | moins d'étages, enseignes peintes, paraboles ; tour en chantier (grue) | plus hauts, LED, panneaux solaires | plus hauts encore, hologrammes |
| Circulation | taxis, louages, voitures **sur roues** | voitures électriques **sur roues** | véhicules **volants** |
| Affiches | papier (Publinet, ADSL…) | écrans LED | hologrammes |
| Visiteur | jebba et chéchia | + écouteurs, montre | + visière, liseré néon |
| Collections de la tour | réussites jusqu'à 2006 | jusqu'à 2026 | toutes les réussites réelles |

En 2046 s'ajoutent des robots d'accueil devant les bâtiments et des drones.

## Les lieux du musée

Chaque lieu est une vraie adresse (lien partageable, retour arrière du navigateur, nouvel onglet) :
`/<époque>/<lieu>`, par exemple https://epi.wisecode.tn/2046/archives.

| Lieu | Contenu |
|---|---|
| Tour des Réussites `/musee` | Frise des réussites réelles jusqu'à l'époque visitée + portes temporelles |
| Archives du futur `/archives` | « Souvenirs du futur » (fiction, signalée comme telle), corrompus tant qu'ils ne sont pas libérés |
| Holo-Théâtre `/holo-theatre` | Parcours guidés par thème (espace, santé, climat, technologie) |
| Chrono Casino `/chrono-casino` | Défi CGI → [documentation](defi-cgi.md) |
| Sport Lab `/sport-lab` | Défi Decathlon → [documentation](defi-decathlon.md) |
| Arcade `/arcade` | Casse-briques : les briques « mémoire » libèrent des souvenirs du futur |

**La mémoire qui s'efface** (le rebondissement du sujet) : la jauge « intégrité mémoire » baisse avec le temps ;
on libère les souvenirs du futur dans l'Arcade ou au Chrono Casino, et ils apparaissent dans les Archives.

## Ouvert au plus grand nombre

Le sujet demande un musée « accessible au plus grand nombre » :

- **Tout au clavier** : Tab entre les liens, flèches pour passer d'un lieu à l'autre, 1 à 6 pour y aller directement,
  Entrée pour entrer, Échap pour sortir, `?` pour la liste des raccourcis ; ZQSD / WASD / flèches pour marcher.
- **Mode 2D** : un plan accessible remplace la 3D (automatique si l'appareil n'a pas WebGL).
- **Vue guidée** pour qui ne veut pas marcher, **pavé tactile** sur mobile.
- Lien d'évitement, titres et annonces pour lecteurs d'écran à chaque navigation, focus gardé dans les salles.
- `prefers-reduced-motion` respecté (transitions raccourcies, effets coupés) ; réglage « effets réduits ».
- Français / anglais.

## Technique

| Partie | Choix |
|---|---|
| Interface | React 19, Vite 7, Tailwind |
| 3D | three.js via React Three Fiber, drei, postprocessing ; la 3D n'est chargée qu'en mode 3D |
| Serveur | Node 22 + Express 5 : sert le site, l'API du casino (temps réel par Server-Sent Events) et le conseiller du Sport Lab |
| Chargement | notre paquet npm [`litha-loader`](defi-litha.md) pendant le téléchargement des grosses parties |
| Hébergement | conteneur Docker derrière nginx, HTTPS Let's Encrypt |

Règle d'architecture : **les composants ne testent jamais l'année**. Toute différence entre les époques est une donnée
dans `src/data/eras.js` ; changer l'aspect d'une époque, c'est modifier ce fichier.

| Où regarder | Fichiers |
|---|---|
| Époques, lieux, collections | `src/data/eras.js`, `src/data/places.js`, `src/data/exhibits.js` |
| Navigation, adresses, préférences | `src/state/MuseumProvider.jsx`, `src/state/router.js` |
| Scène 3D | `src/scene/` (monde, véhicules, joueur, enseignes) |
| Interface | `src/ui/`, salles dans `src/rooms/` |

## Lancer le projet

```bash
npm install
npm run build
npm start          # http://localhost:3046
npm test           # 22 tests
```

Développement : `npm run server` et `npm run dev` (http://localhost:5173).
Optionnel : `ANTHROPIC_API_KEY` dans `.env` active l'IA (croupier, conseiller) ; sans clé, des règles prennent le relais.

## Limites connues

- Les sessions et soldes de jetons sont en mémoire : un redémarrage du serveur les remet à zéro.
- Les souvenirs de 2029 à 2046 sont de la **fiction**, toujours présentés comme tels.
