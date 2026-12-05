# Semaine 8 — Recherche et filtres

> **Mois 2 (Jalon M2) :** Authentification, Sécurité & Bibliothèque Vivante  
> **Volume horaire :** 12 heures (Théorie : 3 h • Démo/Exercices : 3 h • TP : 5 h • Évaluation : 1 h)  
> **Livrable attendu (Calendrier) :** *Recherche et filtrage fonctionnels*  
> **Références projet :** `src/screens/search/SearchScreen.tsx`, `src/services/dataService.ts`, `firestore.indexes.json`, `src/components/common/EmptyState.tsx`

---

## Objectifs pédagogiques

À l'issue de la Semaine 8 (clôture du Mois 2), chaque apprenant est capable de :
1. Concevoir un moteur de **recherche plein texte tolérant** (insensible à la casse, aux accents et aux formes singulier/pluriel).
2. Implémenter un **filtrage multi-facettes** combiné (**catégorie**, **région**, **ethnie**, avec gestion de la **langue**) via des `Chip` accessibles et des facettes calculées dynamiquement depuis le catalogue.
3. Optimiser l'expérience de saisie avec le **debouncing** (anti-rebond 500 ms) et prévenir les *race conditions* lors d'appels asynchrones.
4. Comprendre et configurer les **requêtes et index composites Firestore** (`firestore.indexes.json`) et savoir quand filtrer côté serveur vs côté client.

---

## Planification des séances (12 h)

| Séance | Créneau | Durée | Activité |
| --- | --- | --- | --- |
| **Mercredi (6 h)** | 08h30 – 10h30 | 2 h 00 | **Cours théorique (partie 1)** : Normalisation textuelle Unicode, facettes dynamiques, debouncing et race conditions |
| | 10h45 – 12h45 | 2 h 00 | **Démo & exercice guidé (partie 1)** : `normalizeForSearch`, `uniqueSorted`, `resolveCategoryFilter` et `searchStories` |
| | 13h45 – 15h45 | 2 h 00 | **Travaux pratiques (démarrage)** : Logique de recherche/filtrage dans `dataService.ts` + tests unitaires Jest |
| **Vendredi (6 h)** | 08h30 – 09h30 | 1 h 00 | **Cours théorique (partie 2)** : Requêtes Firestore (`where`, `orderBy`), index composites (`firestore.indexes.json`), filtre langue |
| | 09h45 – 10h45 | 1 h 00 | **Démo & exercice guidé (partie 2)** : Construction de `SearchScreen.tsx` (Searchbar, Chips, debounce, EmptyState, accessibilité) |
| | 11h00 – 14h00 | 3 h 00 | **Travaux pratiques (finalisation)** : `SearchScreen` complet, navigation depuis les totems d'accueil et `firestore.indexes.json` |
| | 14h15 – 15h15 | 1 h 00 | **Évaluation Mois 2 (Jalon M2)** : QCM S8 + validation de l'ensemble du Mois 2 (Auth + Bibliothèque + Recherche) |

---

## 1. Cours et explications théoriques (3 heures)

### 1.1 Normalisation textuelle et recherche ergonomique (1 h)
En contexte francophone et ouest-africain, un utilisateur tape souvent sans accents (`soundiata`, `labe`, `nzerekore`, `peul`) ou au pluriel (`contes`, `proverbes`) alors que les titres contiennent `Soundiata Keïta`, `Labé`, `Nzérékoré` ou `Conte`.
- **Pipeline `normalizeForSearch(text)`** :
  1. `text.toLowerCase()` → insensibilité à la casse.
  2. `.normalize('NFD').replace(/[\u0300-\u036f]/g, '')` → décomposition Unicode et suppression des diacritiques (`é` → `e`, `ï` → `i`).
  3. `.trim()` et gestion des espaces multiples.
  4. Tolérance singulier/pluriel sur les mots-clés de recherche (ex. matcher `conte` quand l'utilisateur saisit `contes`, et réciproquement via `resolveCategoryFilter`).
- **Champs indexés pour la recherche Djelia** : `title`, `content`, `region`, `ethnicGroup`, `category`.

### 1.2 Debouncing, annulation d'effets et UX des filtres (1 h)
- **Pourquoi le debouncing (anti-rebond) ?**
  - Si l'utilisateur tape « Soundiata » (9 lettres), lancer une recherche à chaque lettre génère 9 calculs ou requêtes inutiles et des saccades d'affichage.
  - Solution dans `SearchScreen.tsx` : attendre **500 ms** après la dernière frappe (`setTimeout`) avant d'exécuter `searchStories`, tout en annulant le timer précédent dans le cleanup de `useEffect` (`clearTimeout`).
  - **Exception ergonomique** : lors d'un *pull-to-refresh* manuel (`manualRefreshRef.current === true`), le délai vaut `0 ms` pour une réactivité immédiate !
- **Prévention des *race conditions*** : un booléen `let cancelled = false;` dans `useEffect` garantit qu'une ancienne requête lente ne vient jamais écraser les résultats d'une requête plus récente.
- **Facettes dérivées dynamiquement** :
  - Plutôt que de coder en dur la liste des régions ou ethnies, Djelia les déduit de `INITIAL_STORIES` avec `new Set(...)` et `.sort((a, b) => a.localeCompare(b, 'fr'))`. Tout nouveau récit ajouté enrichit automatiquement les filtres !
- **Point d'attention Cahier des charges — Filtre par langue** :
  - Le calendrier et le cahier (§ 2.1, § 4.2) mentionnent le filtrage par *langue*. Comme documenté dans `docs/conformite-cahier-des-charges.md` (§ 2.2), le corpus initial de 50 récits étant rédigé en français, deux options existent :
    1. Ajouter un champ optionnel `language?: 'Français' | 'Mandingue' | 'Pular' | 'Soussou'` au modèle `Story` dès que l'équipe éditoriale traduit les récits ;
    2. Filtrer sur la langue du récit si présente ou préparer l'interface de filtre extensible. Le cours enseigne comment ajouter proprement ce champ optionnel au modèle et aux filtres.

### 1.3 Requêtes Firestore et Index Composites (1 h)
- **Limites natives des requêtes Firestore** :
  - Firestore ne propose pas de recherche plein texte partielle (`LIKE '%mot%'`) sans moteur tiers (Algolia/Typesense) ni de `OR` arbitraire sans coût.
  - En revanche, Firestore excelle sur les filtres exacts combinés :
    ```ts
    query(
      collection(db, 'stories'),
      where('category', '==', 'Conte'),
      where('region', '==', 'Kankan'),
      where('ethnicGroup', '==', 'Mandingue')
    )
    ```
- **Pourquoi faut-il des index composites (`firestore.indexes.json`) ?**
  - Pour toute requête combinant plusieurs égalités (`where` multiples) ou un `where` + `orderBy` sur un champ différent, Firestore exige un **index composite** pré-calculé.
  - Dans Djelia (`firestore.indexes.json`), deux index sont déclarés :
    1. `stories` : `category (ASC)` + `region (ASC)` + `ethnicGroup (ASC)`
    2. `favorites` : `userId (ASC)` + `createdAt (DESC)`
- **Architecture hybride choisie par Djelia** :
  - Pour un catalogue culturel de 50 à quelques centaines de récits, charger le catalogue une fois (mis en cache 5 min en mémoire + `AsyncStorage`) et exécuter `searchStories` localement garantit une réponse **< 50 ms** (bien en dessous de l'exigence `< 500 ms` du cahier), fonctionne **100 % hors-ligne** et économise les lectures Firestore ! À l'échelle de milliers de récits (Phase 2/3), les index composites prennent le relais côté serveur.

---

## 2. Démonstrations et exercices guidés (3 heures)

### 2.1 Démonstration A : Logique `searchStories` et normalisation (1 h 30)
Écriture pas à pas dans `src/services/dataService.ts` :
- `uniqueSorted(values)`
- `STORY_REGIONS`, `STORY_ETHNIC_GROUPS`, `STORY_CATEGORY_FILTERS`
- `resolveCategoryFilter(value)` (gère `'Contes'`, `'Conte'`, `'conte'` → `'Contes'`, inconnu → `'Toutes'`)
- `searchStories(queryText, region, ethnie, category, language?)` : combine `getCatalogue()` (donc compatible Firestore, cache et local !) et applique la normalisation + cumul des filtres ET logique.

### 2.2 Exercice guidé B : Interface `SearchScreen.tsx` & `firestore.indexes.json` (1 h 30)
1. Construction de `SearchScreen.tsx` :
   - `Searchbar` de React Native Paper avec placeholder clair.
   - 3 rangées horizontales (`ScrollView horizontal showsHorizontalScrollIndicator={false}`) de `Chip` pour Catégorie, Région et Ethnie (avec prop `selected` et contraste accessible).
   - Synchronisation avec `route.params?.category` lorsqu'on clique sur un totem depuis `HomeScreen`.
   - Compteur de résultats annoncé aux lecteurs d'écran (`accessibilityLiveRegion="polite"`).
   - `EmptyState` avec action « Effacer les filtres » si `results.length === 0`.
2. Inspection et explication ligne par ligne de `firestore.indexes.json` et de sa déclaration dans `firebase.json`.

---

## 3. Travaux pratiques et développement (5 heures)

### TP8.1 — Moteur de recherche normalisé & tests unitaires (2 h)
1. Implémenter `normalizeForSearch`, `resolveCategoryFilter`, `STORY_REGIONS`, `STORY_ETHNIC_GROUPS`, `STORY_CATEGORY_FILTERS` et `searchStories` dans `src/services/dataService.ts`.
2. Ajouter un champ optionnel `language?: string` dans le type `Story` et préparer la facette `STORY_LANGUAGES` (avec valeur par défaut `'Français'` si absent).
3. Écrire dans `src/services/__tests__/dataService.test.ts` au moins **6 tests unitaires** vérifiant :
   - la casse et les accents (`"Soundiata"` trouve `"Soundiata Keïta"`, `"labe"` trouve `"Labé"`) ;
   - les pluriels (`"contes"` trouve la catégorie `"Conte"`) ;
   - le cumul des filtres (`région + ethnie + catégorie`) ;
   - le retour complet quand aucun filtre n'est actif.

### TP8.2 — Écran `SearchScreen` complet & liaison depuis `HomeScreen` (2 h)
1. Implémenter `SearchScreen.tsx` avec :
   - `Searchbar` debouncée à 500 ms ;
   - `Chip` filtrables pour Catégorie, Région, Ethnie (et Langue si activée) ;
   - `FlatList` paginée à 20 éléments par page + bouton « Charger plus » ;
   - `RefreshControl` immédiat ;
   - `EmptyState` avec bouton « Effacer les filtres » ;
   - compteur dynamique (« X récits trouvés »).
2. Connecter les 4 totems de `HomeScreen` (`Contes`, `Fables`, `Proverbes`, `Coutumes`) pour qu'ils ouvrent `SearchScreen` avec la catégorie pré-sélectionnée.

### TP8.3 — Index Firestore & requête serveur de démonstration (1 h)
1. Créer `firestore.indexes.json` avec les index composites pour `stories` et `favorites` et le déclarer dans `firebase.json`.
2. Écrire une fonction utilitaire `queryStoriesFromFirestore(filters)` montrant comment construire une requête `query(collection(db, 'stories'), ...constraints)` avec `where` dynamiques, et vérifier dans la console Firebase si un lien de création d'index est généré lors d'une requête multi-filtres.
3. **Défi bonus** : ajouter un bouton « Réinitialiser tout » visible uniquement lorsque `hasActiveFilters === true`, et conserver l'historique des 3 dernières recherches effectuées dans l'état local.

### Critères d'acceptation du TP
- Taper `labe` ou `contes` sans accent ni majuscule retourne bien les résultats attendus.
- Les filtres Catégorie + Région + Ethnie se cumulent correctement.
- Aucune frappe rapide ne provoque de clignotement ou d'erreur asynchrone grâce au debounce et au flag `cancelled`.
- Tous les tests Jest de recherche passent au vert (`npm test`).

---

## 4. Évaluation, révision et questions — Jalon Mois 2 (1 heure)

### 4.1 Quiz de contrôle (15 min — 6 questions)
1. **Que fait `.normalize('NFD').replace(/[\u0300-\u036f]/g, '')` en JavaScript ?**
   - *Réponse :* Il décompose les caractères accentués en lettre de base + marque diacritique, puis supprime les diacritiques pour permettre une recherche insensible aux accents.
2. **Pourquoi utilise-t-on un debounce de 500 ms sur la barre de recherche ?**
   - *Réponse :* Pour attendre que l'utilisateur ait fini de taper un mot avant de lancer le filtrage, évitant les calculs/requêtes redondants à chaque touche.
3. **À quoi sert `let cancelled = false` dans le `useEffect` de `SearchScreen` ?**
   - *Réponse :* À ignorer le résultat d'une requête asynchrone obsolète si l'utilisateur a déjà modifié ses filtres ou quitté l'écran entre-temps (prévention des *race conditions*).
4. **Quand Firestore exige-t-il un index composite dans `firestore.indexes.json` ?**
   - *Réponse :* Dès qu'une requête combine plusieurs clauses `where` sur des champs différents, ou un filtre d'égalité/inégalité avec un tri `orderBy` sur un autre champ.
5. **Quel est l'avantage de dériver `STORY_REGIONS` et `STORY_ETHNIC_GROUPS` dynamiquement depuis le catalogue ?**
   - *Réponse :* L'ajout de nouveaux récits provenant de nouvelles régions dans la base met automatiquement à jour les options de filtre sans modifier le code des écrans.
6. **Pourquoi `accessibilityLiveRegion="polite"` est-il pertinent sur le compteur de résultats de recherche ?**
   - *Réponse :* Pour que TalkBack/VoiceOver annonce automatiquement le nouveau nombre de récits trouvés après filtrage sans interrompre brutalement l'utilisateur.

### 4.2 Grille d'évaluation S8 & Validation du Jalon Mois 2 (/20 points)

| Critère | Points | Vérification |
| --- | --- | --- |
| Normalisation recherche (casse, accents, pluriels) | 5 pts | Tests Jest + tests interactifs |
| Filtres multi-critères cumulatifs & chips accessibles | 5 pts | Catégorie + Région + Ethnie + navigation Home |
| Debouncing 500 ms, pagination 20, `EmptyState` | 5 pts | Saisie rapide fluide, reset filtres |
| `firestore.indexes.json` + requête Firestore expliquée | 3 pts | Fichier valide et compréhensible |
| Suite de tests unitaires Jest passante | 2 pts | `npm test` sans erreur |
| **Total** | **20 pts** | **Validation du Jalon Mois 2 requise ≥ 12/20** |
