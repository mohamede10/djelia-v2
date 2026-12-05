# Semaine 11 — Tests, accessibilité et performance

> **Mois 3 :** Audio, Profil, Qualité & Recette MVP  
> **Volume horaire :** 12 heures (Théorie : 3 h • Démo/Exercices : 3 h • TP : 5 h • Évaluation : 1 h)  
> **Livrable attendu (Calendrier) :** *Version candidate et rapport d'anomalies*  
> **Références projet :** `src/services/__tests__/`, `src/components/common/ErrorBoundary.tsx`, `docs/design-system.md` (§ 8), `docs/conformite-cahier-des-charges.md` (§ 2.4, § 3)

---

## Objectifs pédagogiques

À l'issue de la Semaine 11, chaque apprenant est capable de :
1. Mettre en place et exécuter une suite de **tests unitaires Jest (`jest-expo`)** avec mocks Firebase/Storage, ainsi que les vérifications automatiques (`tsc --noEmit`, `eslint`).
2. Implémenter et auditer l'**accessibilité mobile et web (WCAG AA)** : rôles natifs, libellés cohérents (`accessibilityLabel`), états (`selected`, `disabled`), zones tactiles ≥ 44 px, contraste ≥ 4,5:1, lecteurs d'écran (**TalkBack / VoiceOver**) et audit **Lighthouse**.
3. Profiler et optimiser les **performances** de l'application (poids du bundle JS via imports ciblés, 3G throttling, fluidité `FlatList`, mémoire, gestion d'erreurs via `ErrorBoundary`).
4. Exécuter une campagne de **tests fonctionnels** sur appareils réels (iOS/Android) et rédiger un **rapport d'anomalies** priorisé.

---

## Planification des séances (12 h)

| Séance | Créneau | Durée | Activité |
| --- | --- | --- | --- |
| **Mercredi (6 h)** | 08h30 – 10h30 | 2 h 00 | **Cours théorique (partie 1)** : Stratégie de tests (unitaires Jest, fonctionnels), `ErrorBoundary` et robustesse |
| | 10h45 – 12h45 | 2 h 00 | **Démo & exercice guidé (partie 1)** : Tests unitaires `authService.test.ts` / `dataService.test.ts` / `offline.test.ts` et `ErrorBoundary.tsx` |
| | 13h45 – 15h45 | 2 h 00 | **Travaux pratiques (démarrage)** : Écriture des tests unitaires manquants, correction `tsc`/`lint` et intégration `ErrorBoundary` |
| **Vendredi (6 h)** | 08h30 – 09h30 | 1 h 00 | **Cours théorique (partie 2)** : Accessibilité WCAG AA (TalkBack/VoiceOver, Lighthouse) et métriques de performance 3G/mémoire |
| | 09h45 – 10h45 | 1 h 00 | **Démo & exercice guidé (partie 2)** : Audit Lighthouse, correction de contraste/rôles et optimisation bundle (imports ciblés) |
| | 11h00 – 14h00 | 3 h 00 | **Travaux pratiques (finalisation)** : Audit complet sur appareils réels + campagne de tests fonctionnels + rapport d'anomalies |
| | 14h15 – 15h15 | 1 h 00 | **Évaluation, révision et questions** : QCM Qualité/A11y/Perf, revue des rapports d'anomalies et plan de correction S12 |

---

## 1. Cours et explications théoriques (3 heures)

### 1.1 Tests automatisés (Jest) et robustesse (`ErrorBoundary`) (1 h)
- **Pyramide des tests appliquée au MVP Djelia** :
  - **Vérification statique** : `npx tsc --noEmit` (typage strict) et `npm run lint` (ESLint Expo).
  - **Tests unitaires (`jest-expo`)** : valident la logique critique sans réseau grâce aux **mocks** (`jest.mock('firebase/firestore', ...)`). Exemples réels dans Djelia :
    - Intégrité des 50 récits (IDs uniques, 4 catégories, champs non vides) ;
    - Normalisation recherche et résolution de facettes ;
    - Bascule hors-ligne sur le cache `AsyncStorage` (`dataService.offline.test.ts`) ;
    - Validation e-mail / mot de passe et traduction d'erreurs (`authService.test.ts`).
  - **Tests fonctionnels manuels (§ 9.1 du cahier)** : les 7 scénarios obligatoires sur appareil réel (inscription/connexion, navigation onglets, filtrage région, lecture audio continue, persistance favoris après redémarrage, édition profil + photo, déconnexion).
- **Filet de sécurité `ErrorBoundary`** :
  - Composant classe React (`getDerivedStateFromError` + `componentDidCatch`) enveloppant `AppProvider` et `AppNavigator` dans `App.tsx`.
  - Évite l'écran blanc en cas d'exception de rendu inattendue : affiche un message clair (« Le récit s'est interrompu ») et un bouton « Réessayer ».

### 1.2 Accessibilité (WCAG AA, TalkBack / VoiceOver, Lighthouse) (1 h)
Exigences § 5.4 du cahier et § 8 de `docs/design-system.md` :
1. **Contraste des couleurs** : ratio ≥ **4,5:1** pour le texte normal (`#1A1A1A` sur `#FDFBF7` = 16,84:1 ; `#5D544E` = 7,15:1 ; `#006838` = 6,69:1), ≥ 3:1 pour grands titres. Rappel : bannir `#F9D616` (or) et `#9E948E` (`textLight`) pour toute information essentielle sur fond clair.
2. **Rôles et libellés** :
   - `accessibilityRole="header"` sur les titres d'écran ;
   - `accessibilityRole="button"` et `accessibilityState={{ selected }}` sur les chips de filtre et le bouton favori ;
   - **Règle `label-content-name-mismatch`** : le `accessibilityLabel` d'un bouton contenant du texte visible doit reprendre le texte visible dans le même ordre (cf. `StoryCard.tsx`) ;
   - **Images décoratives** : `accessibilityLabel=""` (avec `expo-image`, c'est la prop traduite en `alt=""` sur le Web) ;
   - **Hiérarchie tactile** : ne jamais imbriquer un bouton favori dans un bouton carte (les placer en éléments frères dans un `View`).
3. **Zones tactiles** : minimum **44 × 44 px** (48 px pour les actions principales).

### 1.3 Performance mobile & web (3G, 60 FPS, poids du bundle) (1 h)
Exigences § 5.1 et § 9.2 du cahier :
- **Temps de chargement sur 3G (< 3 s visé)** :
  - Diagnostic avec **Chrome DevTools → Network → Throttling (Fast 3G / Slow 3G)**.
  - **Levier concret mesuré dans Djelia** : remplacer `import { Poppins_400Regular } from '@expo-google-fonts/poppins'` par l'import ciblé `@expo-google-fonts/poppins/400Regular` et importer directement `@expo/vector-icons/build/MaterialCommunityIcons` réduit le bundle web de `3,00 Mo` à `2,72 Mo` (`528 Ko` brotli) et les assets de `61` à `19`.
  - **Honnêteté technique** : sur le Web, le socle React Native Web + Firebase reste encore > 3 s au tout premier chargement sur 3G très lente, mais le cache local (`AsyncStorage`) rend les ouvertures suivantes quasi instantanées.
- **Scroll 60 FPS & Mémoire (< 150 Mo)** :
  - `FlatList` avec `React.memo`, `useCallback`, `expo-image` (`cachePolicy="memory-disk"`), et déchargement audio systématique (`unloadAsync`).

---

## 2. Démonstrations et exercices guidés (3 heures)

### 2.1 Démonstration A : Exécuter et étendre Jest + `ErrorBoundary` (1 h 30)
Commandes lancées en direct :
```powershell
npx tsc --noEmit
npm run lint
npm test
```
Le formateur montre :
1. Comment mocker Firebase et `storageService` dans `dataService.offline.test.ts` pour tester un repli sur cache lorsque Firestore échoue.
2. Comment déclencher une erreur de test volontaire dans un sous-composant pour vérifier que `ErrorBoundary` intercepte le crash et permet de réessayer proprement.

### 2.2 Exercice guidé B : Audit Accessibilité & Performance sur appareil réel et navigateur (1 h 30)
1. **Sur Web (`npm run build` puis serveur statique local)** : lancement d'un audit **Lighthouse** (Accessibilité, Bonnes pratiques, Performance) et correction en direct d'une erreur typique de contraste ou de bouton imbriqué.
2. **Sur Android / iOS** : activation de **TalkBack** (Android) ou **VoiceOver** (iOS) sur 2 écrans (`HomeScreen` et `StoryDetailScreen`) pour vérifier la lecture logique des cartes et des boutons favoris.
3. **Profiling 3G** dans Chrome DevTools (*Network* + *Performance / Memory*).

---

## 3. Travaux pratiques et développement (5 heures)

### TP11.1 — Consolidation qualité : TypeScript, ESLint, Jest & `ErrorBoundary` (2 h)
1. Corriger toutes les erreurs ou alertes remontées par `npx tsc --noEmit` et `npm run lint`.
2. Vérifier et compléter la suite Jest (`src/services/__tests__/`) pour couvrir :
   - la validation des données du catalogue (`stories`) ;
   - la recherche et les filtres ;
   - le basculement hors-ligne (mock Firestore qui rejette → retour `source: 'cache'`, `degraded: true`) ;
   - la validation Auth et les messages d'erreur Firebase.
3. Implémenter `src/components/common/ErrorBoundary.tsx` et l'intégrer autour de `<AppProvider>` dans `App.tsx`.

### TP11.2 — Audit et mise en conformité Accessibilité (1 h 30)
Passer en revue tous les écrans MVP et appliquer la checklist `docs/design-system.md` § 8 :
- Vérifier chaque contraste texte/fond (aucun texte important en `gold` ou `textLight` sur fond clair).
- Ajouter `accessibilityRole="header"` sur les titres d'écrans.
- Vérifier `accessibilityLabel`, `accessibilityHint`, `accessibilityState` sur `StoryCard`, les `Chip` de `SearchScreen`, `AudioPlayer`, `ProfileScreen`.
- Vérifier le score Accessibilité sur **Lighthouse** (objectif ≥ 95 / 100, cible 100) et tester la navigation au lecteur d'écran sur un téléphone.

### TP11.3 — Optimisation performance & Rapport d'anomalies (1 h 30)
1. Vérifier les imports ciblés des polices et icônes dans `App.tsx` et les composants.
2. Générer un build web (`npm run build`) et mesurer : taille du bundle JS, nombre d'assets, temps de chargement en mode 3G et usage mémoire sur appareil réel.
3. Exécuter les **7 scénarios fonctionnels obligatoires (§ 9.1)** sur au moins un smartphone Android (ou iOS) réel via Expo Go et consigner les résultats dans un fichier **`docs/rapport-anomalies-s11.md`** structuré :
   - ID anomalie, Écran, Sévérité (*Bloquante / Majeure / Mineure*), Étapes pour reproduire, Comportement attendu vs observé, Statut (*À corriger en S12 / Corrigé*).
4. **Défi bonus** : ajouter `npm run audit:audios` et `npm run check:config` (ou exécuter ceux du dépôt) et inclure leur sortie dans le rapport.

### Critères d'acceptation du TP
- `npx tsc --noEmit`, `npm run lint` et `npm test` passent à 100 %.
- `ErrorBoundary` protège l'application contre les erreurs de rendu.
- Aucune régression de contraste WCAG AA ni bouton imbriqué.
- Rapport d'anomalies S11 rédigé et réaliste à l'issue des tests sur appareil réel.

---

## 4. Évaluation, révision et questions (1 heure)

### 4.1 Quiz de contrôle (15 min — 6 questions)
1. **Pourquoi mocke-t-on Firebase (`jest.mock('firebase/firestore', ...)`) dans les tests unitaires Jest ?**
   - *Réponse :* Pour que les tests soient rapides, déterministes, gratuits (sans consommer de quota Firestore) et exécutables hors connexion ou en CI.
2. **Que se passe-t-il si une erreur JavaScript survient lors du `render()` d'un écran sans `ErrorBoundary` ?**
   - *Réponse :* L'arbre React entier est démonté, provoquant un crash brutal ou une page blanche. Avec `ErrorBoundary`, un écran de secours convivial permet de relancer la navigation.
3. **Qu'est-ce que l'erreur d'accessibilité `label-content-name-mismatch` ?**
   - *Réponse :* Elle survient lorsqu'un bouton possède un texte visible (ex. « Explorer ») qui n'apparaît pas (ou dans un ordre différent) dans son `accessibilityLabel`, perturbant la commande vocale.
4. **Comment mesure-t-on le comportement au premier chargement sur connexion 3G avant de livrer ?**
   - *Réponse :* Via Chrome DevTools (`Network → Fast/Slow 3G` avec *Disable cache* coché) sur le build de production (`npm run build`).
5. **Quelle est la différence entre une anomalie *bloquante* et une anomalie *mineure* dans un rapport de recette ?**
   - *Réponse :* Une anomalie bloquante empêche d'utiliser une fonctionnalité clé ou fait planter l'app (ex. connexion impossible, crash audio) ; une anomalie mineure est purement esthétique ou contournable sans perte fonctionnelle.
6. **Pourquoi la vérification `tsc --noEmit` est-elle exécutée en plus de `jest` ?**
   - *Réponse :* `tsc --noEmit` vérifie la cohérence des types sur l'ensemble du projet (y compris les écrans non couverts par des tests unitaires) sans produire de fichiers compilés.

### 4.2 Grille d'évaluation du livrable S11 (/20 points)

| Critère | Points | Vérification |
| --- | --- | --- |
| `tsc --noEmit`, `eslint` et suite Jest passants | 6 pts | Exécution en direct sur le poste |
| `ErrorBoundary` + conformité accessibilité (WCAG AA / Lighthouse) | 6 pts | Audit vérifié, 0 bouton imbriqué |
| Optimisations performance + mesures 3G / appareil réel | 4 pts | Chiffres relevés et documentés |
| Rapport d'anomalies structuré et priorisé | 4 pts | Scénarios § 9.1 couverts |
| **Total** | **20 pts** | Validation requise ≥ 12/20 |
