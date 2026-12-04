# Défi Litha Espresso — Litha Coffee Loading : `litha-loader`

**Paquet npm : https://www.npmjs.com/package/litha-loader** · Code source : https://github.com/menyargouhiz/coffee-loader
· En ligne dans le musée : https://epi.wisecode.tn (au chargement) · Page de démo complète : `demo/` du dépôt

## Ce que c'est

Une fenêtre modale de chargement : une **machine à café Litha Espresso** remplit un verre pendant que l'application charge,
puis sert le café et se ferme. Composant JavaScript **sans dépendance**, indépendant de tout framework, environ 7 ko gzip.

```bash
npm install litha-loader
```

```js
import { CoffeeLoader } from "litha-loader";

const loader = new CoffeeLoader({ drink: "cappuccino" }).start(); // durée inconnue
loader.setProgress(60);                                          // progression réelle
await loader.stop();                                             // café servi, fermeture

const data = await CoffeeLoader.wrap(fetch("/api/data"));        // le plus simple
```

## Fonctionnalités obligatoires

| Demandé par Litha | Réalisé |
|---|---|
| Modale avec une machine aux couleurs de Litha Espresso | Couleurs relevées sur litha-espresso.fr (vert `#165C2E`, orange `#EC971F`, crème `#FEF6EC`), logo « Litha / ESPRESSO » |
| Écoulement du café et remplissage progressif d'un verre | Filet de café animé, verre qui se remplit, écran de la machine (pourcentage puis « OK ») |
| Déclencher et arrêter depuis JavaScript | `start()`, `stop()`, `destroy()` |
| Durée indéterminée et progression réelle 0–100 % | Les deux modes ; `CoffeeLoader.all([...])` donne une vraie progression sur plusieurs tâches |
| Composant autonome, sans framework | JavaScript natif, aucune dépendance |
| Paquet npm publié | `litha-loader` 1.0.0 |
| Documentation | README du paquet : installation, API, options, couleurs, frameworks, accessibilité |
| Démo en ligne | Le composant tourne en ligne dans le musée (https://epi.wisecode.tn) ; la page de démo de tous les modes est dans `demo/` du dépôt (à servir localement) |
| Responsive et accessible, `prefers-reduced-motion` | Dialogue modal ARIA, focus gardé puis rendu, barre de progression annoncée, aucune animation continue en mouvements réduits |

## Pour aller plus loin

| Piste de Litha | Réalisé |
|---|---|
| Plusieurs boissons | Espresso, café long, cappuccino (mousse de lait) |
| Couleurs et messages personnalisables | Option `colors`, messages, titre, marque, sous-titre |
| Effets : vapeur, mousse, grains | Vapeur quand c'est prêt, mousse du cappuccino, grains qui tombent de la trémie, inclinaison 3D vers le pointeur |
| Messages humoristiques | Ton « funny » par défaut, en français et en anglais (« On tasse le café, pas vos performances. ») |
| Ambiance sonore, désactivée par défaut | Son d'écoulement et « ding » final, synthétisés (Web Audio, aucun fichier), bouton pour l'activer |
| React, Vue.js, Angular | `litha-loader/react` (`useCoffeeLoader`, `CoffeeLoaderFallback` pour Suspense), `litha-loader/vue`, exemple Angular |
| Tests automatisés | 27 tests (Node + happy-dom), dont la vérification du contenu du paquet npm avant chaque publication |
| Poids et ressources | 7 ko gzip, styles injectés une seule fois, rien ne tourne quand la modale est fermée |

En plus : `showDelay` (un chargement rapide n'affiche rien) et `minDuration` (pas de clignotement).

## Dans le musée

`src/ui/LithaLoader.jsx` utilise `CoffeeLoaderFallback` pendant le téléchargement des grosses parties :
la ville en 3D (espresso), le Chrono Casino (café long), le Sport Lab (cappuccino).
