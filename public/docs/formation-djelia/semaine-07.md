# Semaine 7 — Bibliothèque Vivante

> **Mois 2 :** Authentification, Sécurité & Bibliothèque Vivante  
> **Volume horaire :** 12 heures (Théorie : 3 h • Démo/Exercices : 3 h • TP : 5 h • Évaluation : 1 h)  
> **Livrable attendu (Calendrier) :** *Liste de contes, proverbes et coutumes*  
> **Références projet :** `src/data/stories.ts`, `src/services/dataService.ts`, `src/screens/home/HomeScreen.tsx`, `src/components/common/StoryCard.tsx`, `src/components/common/Skeleton.tsx`, `src/hooks/useOnlineStatus.ts`

---

## Objectifs pédagogiques

À l'issue de la Semaine 7, chaque apprenant est capable de :
1. Structurer le catalogue culturel de **50 récits** (contes, fables, proverbes, coutumes) avec images optimisées (`expo-image`, `cachePolicy="memory-disk"`) et fallback visuel en cas d'image cassée.
2. Afficher de longues listes fluides à 60 FPS avec **`FlatList`**, mémoïsation (`React.memo`, `useCallback`) et **pagination** (20 items par page).
3. Implémenter les états de chargement (**Skeletons**), le **pull-to-refresh** (`RefreshControl`) et l'état vide (`EmptyState`).
4. Mettre en œuvre une stratégie **Offline-first** combinant cache mémoire (TTL 5 min), cache persistant (`AsyncStorage`) et détection réseau (`useOnlineStatus`).

---

## Planification des séances (12 h)

| Séance | Créneau | Durée | Activité |
| --- | --- | --- | --- |
| **Mercredi (6 h)** | 08h30 – 10h30 | 2 h 00 | **Cours théorique (partie 1)** : `ScrollView` vs `FlatList` (virtualisation), optimisation des cartes, pagination & gestion d'images |
| | 10h45 – 12h45 | 2 h 00 | **Démo & exercice guidé (partie 1)** : Intégration du catalogue de 50 récits, `StoryCard` optimisée (`expo-image`) et `FlatList` paginée |
| | 13h45 – 15h45 | 2 h 00 | **Travaux pratiques (démarrage)** : Enrichissement du catalogue, `StoryCard` avec fallback image et liste paginée par 20 |
| **Vendredi (6 h)** | 08h30 – 09h30 | 1 h 00 | **Cours théorique (partie 2)** : Stratégie Offline-first (cache mémoire TTL, `AsyncStorage`, état dégradé, détection réseau) |
| | 09h45 – 10h45 | 1 h 00 | **Démo & exercice guidé (partie 2)** : `getCatalogue()`, `SkeletonCard`, `RefreshControl` et bannière hors-ligne sur `HomeScreen` |
| | 11h00 – 14h00 | 3 h 00 | **Travaux pratiques (finalisation)** : `HomeScreen` complet (Héros récit du jour + Totems catégories + Archives récentes + Offline) |
| | 14h15 – 15h15 | 1 h 00 | **Évaluation, révision et questions** : QCM performance/listes, test mode avion et revue du livrable |

---

## 1. Cours et explications théoriques (3 heures)

### 1.1 `FlatList` et virtualisation : pourquoi ne pas tout mettre dans un `ScrollView` ? (1 h)
- **`ScrollView`** instancie **tous** ses enfants dès le montage. Pour 100+ récits avec images, la mémoire grimpe et le défilement chute sous les 60 FPS sur un smartphone Android d'entrée de gamme.
- **`FlatList`** utilise le **fenêtrage (*windowing*)** : seuls les éléments visibles à l'écran (plus une petite marge) sont montés en mémoire ; les autres sont recyclés au défilement.
- **Paramètres essentiels maîtrisés dans Djelia** :
  - `keyExtractor={(item) => item.id}` : clé stable obligatoire pour éviter de récréer les vues.
  - `renderItem` enveloppé dans `useCallback` + composant `StoryCard` enveloppé dans `React.memo(...)` : évite de re-rendre 20 cartes quand une seule passe en favori.
  - `initialNumToRender`, `maxToRenderPerBatch`, `windowSize`, `removeClippedSubviews`.
- **Pagination par tranches de 20 (§ 4.2 du cahier)** :
  - On n'affiche que `results.slice(0, visibleCount)` avec `PAGE_SIZE = 20`.
  - Au défilement (`onEndReached`) ou via un bouton explicite « Charger plus de récits », on incrémente `visibleCount` de 20.

### 1.2 Gestion performante des images et états de chargement (45 min)
- **`expo-image`** (remplace `<Image>` de base / `react-native-fast-image` dans Expo SDK 54) :
  - `cachePolicy="memory-disk"` : réduit la consommation de data mobile 3G et accélère le réaffichage.
  - `contentFit="cover"` et `transition={200}` : rendu fluide et sans flash brutal.
  - `onError={() => setImageFailed(true)}` : si une URL distante échoue (ou hors-ligne sans cache), afficher proprement un visuel de secours local plutôt qu'un cadre cassé.
- **Skeletons vs Spinners** : un squelette (`SkeletonHero`, `SkeletonCard`) préserve la géométrie de l'écran et réduit la sensation d'attente lors du premier chargement.

### 1.3 Architecture Offline-first et économie de quotas Firebase (1 h 15)
- **Pourquoi mettre en cache le catalogue ?**
  - Le plan gratuit Spark limite les lectures Firestore (50 000/jour), et une connexion 3G guinéenne peut fluctuer.
  - Exigence § 5.5 du cahier des charges : *« Affichage des contenus mis en cache même hors connexion ; synchronisation automatique au retour de connexion. »*
- **Les 3 niveaux de données dans `src/services/dataService.ts`** :
  1. **Cache mémoire (TTL 5 minutes)** : `memoryCatalogue` évite de relire Firestore à chaque changement d'écran ou frappe dans la recherche.
  2. **Cache disque (`AsyncStorage`)** : `readCachedCatalogue()` / `writeCachedCatalogue()` mémorise les 50 récits (avec `savedAt`, en retirant les assets `require()` non sérialisables via `toCacheableStories`).
  3. **Catalogue local embarqué (`LOCAL_STORIES`)** : filet ultime dès la première installation sans réseau.
- **Démarrage instantané sur `HomeScreen`** :
  1. Lire immédiatement le cache local (`getCachedStories()`) pour afficher l'écran sans attendre le réseau.
  2. Lancer `getCatalogue()` en arrière-plan pour rafraîchir depuis Firestore (avec timeout 8 s).
  3. Si Firestore échoue alors qu'il est configuré (`degraded: true`), ou si `useOnlineStatus()` passe à `false`, afficher une bannière discrète et honnête : *« Hors ligne — récits issus de votre dernière connexion »*.
  4. Sur retour en ligne (`online` event), relancer automatiquement le rafraîchissement.

---

## 2. Démonstrations et exercices guidés (3 heures)

### 2.1 Démonstration A : Modèle complet des 50 récits & `StoryCard` optimisée (1 h 30)
- Inspection de `src/data/stories.ts` : structure pure (aucun import React Native ni Firebase) afin que le même fichier puisse alimenter à la fois l'application mobile et le script Node `scripts/seed-firestore.mjs`.
- Vérification de la répartition du corpus : **12 Contes, 13 Fables, 13 Proverbes, 12 Coutumes** couvrant les régions et ethnies de Guinée.
- Construction guidée de `StoryCard.tsx` :
  - `React.memo`
  - `expo-image` avec `cachePolicy="memory-disk"` et `onError`
  - État `imageFailed` réinitialisé quand `story.id` change (`useEffect`)
  - Bouton favori frère superposé en haut à gauche.

### 2.2 Exercice guidé B : `getCatalogue`, `AsyncStorage`, `RefreshControl` & `useOnlineStatus` (1 h 30)
Installation des paquets nécessaires :
```powershell
npx expo install expo-image @react-native-async-storage/async-storage
```
Le formateur implémente avec la classe :
1. `readCachedCatalogue` et `writeCachedCatalogue` dans `storageService.ts` (avec `toCacheableStories` qui retire les nombres retournés par `require(...)`).
2. `getCatalogue({ force })` dans `dataService.ts` avec timeout 8 s et priorité `cache mémoire → Firestore → cache AsyncStorage → LOCAL_STORIES`.
3. `useOnlineStatus.ts` (gestion `navigator.onLine` + listeners `online`/`offline` sur le web).
4. Simulation de coupure réseau dans Chrome DevTools (*Network → Offline*) pour observer en direct l'apparition et la disparition de la bannière hors-ligne !

---

## 3. Travaux pratiques et développement (5 heures)

### TP7.1 — Corpus culturel complet & cache disque (1 h 30)
1. Compléter `src/data/stories.ts` pour atteindre **50 récits** valides (ou importer les 50 récits de référence fournis pour la formation, vérifiés par l'équipe éditoriale) avec des identifiants uniques `'1'` à `'50'`.
2. Implémenter dans `src/services/storageService.ts` le stockage/lecture du cache catalogue dans `AsyncStorage` (`djelia_catalogue_cache_v1`), avec horodatage `savedAt`.
3. Mettre à jour `src/services/dataService.ts` avec `getCatalogue`, `getCachedStories`, `invalidateCatalogue` et le cache mémoire de 5 minutes.

### TP7.2 — `StoryCard` finale, `Skeleton` & `FlatList` paginée (2 h)
1. Finaliser `StoryCard.tsx` avec `expo-image`, gestion d'erreur d'image, `React.memo` et format exact du Design System (140 px de haut, filet or 4 px).
2. Créer `src/components/common/Skeleton.tsx` (`SkeletonHero` et `SkeletonCard`).
3. Implémenter une vue liste utilisant `FlatList` avec pagination par **20 éléments** (`PAGE_SIZE = 20`), bouton « Charger plus de récits » en `ListFooterComponent`, et `RefreshControl` (`pull-to-refresh`) déclenchant `invalidateCatalogue()`.

### TP7.3 — Écran d'accueil « Bibliothèque Vivante » (`HomeScreen`) (1 h 30)
1. Construire `HomeScreen.tsx` comportant :
   - En-tête de bienvenue et raccourci vers l'écran de recherche.
   - Section **Récit du Jour** (mise en avant d'un récit phare, ex. Soundiata Keïta).
   - **Totems de catégories** (Contes, Fables, Proverbes, Coutumes) ouvrant la recherche pré-filtrée.
   - **Archives récentes** (aperçu des 6 premiers récits avec `StoryCard` et lien « Tout explorer »).
   - Bannière hors-ligne conditionnelle pilotée par `useOnlineStatus` et `degraded`.
2. **Défi bonus** : ajouter un effet parallax discret sur la bannière d'en-tête avec `Animated.Value` (`scrollY`).

### Critères d'acceptation du TP
- Le catalogue contient au moins 50 récits couvrant les 4 catégories.
- L'accueil s'affiche immédiatement au second lancement grâce au cache `AsyncStorage`.
- Le pull-to-refresh force une relecture réelle (cache invalidé).
- Les images cassées affichent le visuel de secours sans crash ni cadre blanc vide.
- Le passage hors-ligne affiche la bannière dédiée sans perdre les récits affichés.

---

## 4. Évaluation, révision et questions (1 heure)

### 4.1 Quiz de contrôle (15 min — 6 questions)
1. **Pourquoi `FlatList` est-elle indispensable par rapport à `ScrollView` pour la Bibliothèque Vivante ?**
   - *Réponse :* `FlatList` virtualise les éléments et ne garde en mémoire que les cartes proches de la zone visible, maintenant un défilement fluide à 60 FPS et une RAM maîtrisée.
2. **Pourquoi retire-t-on les champs `audioUrl` locaux (`require(...)`) avant de sauvegarder le catalogue dans `AsyncStorage` ?**
   - *Réponse :* `AsyncStorage` ne stocke que du JSON (chaînes de caractères) ; un asset Metro embarqué est un identifiant numérique local au build, non sérialisable de façon pérenne. On le réassocie en mémoire au chargement (`withBundledAudio`).
3. **À quoi sert `React.memo` sur `StoryCard` ?**
   - *Réponse :* À éviter qu'une carte soit re-rendue si ses props (`story`, `onPress`) n'ont pas changé lors d'une mise à jour du parent.
4. **Quel est l'intérêt d'un cache mémoire de 5 minutes devant Firestore ?**
   - *Réponse :* Réduire le temps de réponse (sous 500 ms), préserver le quota de lectures gratuites Firestore et éviter des requêtes redondantes lors de la navigation.
5. **Comment fonctionne le chargement « Cache d'abord, puis réseau » dans `HomeScreen` ?**
   - *Réponse :* Au montage, on lit `getCachedStories()` pour afficher les données tout de suite, puis on lance `getCatalogue()` en arrière-plan pour récupérer les éventuelles nouveautés depuis Firestore.
6. **Que faut-il faire dans `onRefresh` avant d'appeler `getCatalogue({ force: true })` ?**
   - *Réponse :* Appeler `invalidateCatalogue()` pour vider le cache mémoire de 5 minutes afin d'obtenir des données fraîches du serveur.

### 4.2 Grille d'évaluation du livrable S7 (/20 points)

| Critère | Points | Vérification |
| --- | --- | --- |
| Catalogue de 50 récits complets et structurés | 4 pts | 4 catégories représentées |
| `StoryCard` (`expo-image` cache + fallback + `React.memo`) | 5 pts | Simulation URL image invalide réussie |
| `FlatList` paginée (20/page), `Skeleton` et `RefreshControl` | 5 pts | Défilement fluide + chargement + refresh |
| Mode Offline-first (`AsyncStorage` + `useOnlineStatus` + bannière) | 6 pts | Test hors-ligne validé |
| **Total** | **20 pts** | Validation requise ≥ 12/20 |
