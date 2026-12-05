# Semaine 10 — Favoris et profil

> **Mois 3 :** Audio, Profil, Qualité & Recette MVP  
> **Volume horaire :** 12 heures (Théorie : 3 h • Démo/Exercices : 3 h • TP : 5 h • Évaluation : 1 h)  
> **Livrable attendu (Calendrier) :** *Profil et favoris opérationnels*  
> **Références projet :** `src/services/dataService.ts`, `src/services/avatarService.ts`, `src/screens/profile/ProfileScreen.tsx`, `src/screens/profile/EditProfileScreen.tsx`, `src/screens/profile/FavoritesScreen.tsx`, `storage.rules`

---

## Objectifs pédagogiques

À l'issue de la Semaine 10, chaque apprenant est capable de :
1. Implémenter la synchronisation bidirectionnelle des **favoris** (Firestore `favorites/{userId}_{storyId}` + cache local persistant + mise à jour réactive via `AppProvider`).
2. Construire l'écran **`FavoritesScreen`** avec `FlatList`, `RefreshControl` et `EmptyState` invitant à explorer la bibliothèque.
3. Construire **`ProfileScreen`** et **`EditProfileScreen`** permettant la modification du nom, des **langues préférées** (Mandingue, Pular, Soussou, Français) et la déconnexion sécurisée.
4. Gérer l'upload de **photo de profil** avec sélection galerie (`expo-image-picker`), **redimensionnement et compression < 500 Ko** (`expo-image-manipulator`), envoi vers **Firebase Storage** (avec règles `storage.rules`) et repli local en mode démo.

---

## Planification des séances (12 h)

| Séance | Créneau | Durée | Activité |
| --- | --- | --- | --- |
| **Mercredi (6 h)** | 08h30 – 10h30 | 2 h 00 | **Cours théorique (partie 1)** : Persistance des favoris (Firestore + cache local), mises à jour optimistes & synchronisation UI |
| | 10h45 – 12h45 | 2 h 00 | **Démo & exercice guidé (partie 1)** : `fetchUserFavorites`, `toggleFavoriteRecord`, `AppProvider.toggleFavorite` et `FavoritesScreen` |
| | 13h45 – 15h45 | 2 h 00 | **Travaux pratiques (démarrage)** : Favoris persistants dans `dataService.ts` + écran `FavoritesScreen.tsx` |
| **Vendredi (6 h)** | 08h30 – 09h30 | 1 h 00 | **Cours théorique (partie 2)** : Gestion d'avatars mobiles (permissions, compression JPEG < 500 Ko, `storage.rules`, fallback local) |
| | 09h45 – 10h45 | 1 h 00 | **Démo & exercice guidé (partie 2)** : `avatarService.ts` (`ImagePicker` + `ImageManipulator` + `uploadBytes`) et `EditProfileScreen.tsx` |
| | 11h00 – 14h00 | 3 h 00 | **Travaux pratiques (finalisation)** : `ProfileScreen`, `EditProfileScreen`, upload/compression avatar et test de bout en bout |
| | 14h15 – 15h15 | 1 h 00 | **Évaluation, révision et questions** : QCM Storage/Favoris, vérification de la persistance après redémarrage |

---

## 1. Cours et explications théoriques (3 heures)

### 1.1 Architecture des favoris persistants (1 h)
Exigence § 9.1 du cahier des charges : *« Ajout et retrait de favoris avec persistance après redémarrage. »*
- **Structure Firestore** : collection `favorites`, document identifié par `${userId}_${storyId}` contenant `{ userId, storyId, createdAt }`.
- **Pourquoi synchroniser dans `AppProvider` ?**
  - L'état favori d'un récit est visible à 4 endroits en même temps : `HomeScreen` (`StoryCard`), `SearchScreen` (`StoryCard`), `StoryDetailScreen` (icône cœur) et `ProfileScreen` / `FavoritesScreen` (compteur et liste).
  - En centralisant `favorites: string[]` et `toggleFavorite(storyId)` dans `AppProvider`, un seul clic met instantanément à jour toute l'application.
- **Double persistance (Cloud + Local)** :
  1. À chaque bascule, `toggleFavoriteRecord(userId, storyId, currentlyFavorite)` met à jour le cache local (`writeLocalFavorites`) **et** exécute `setDoc` ou `deleteDoc` dans Firestore si configuré.
  2. Au lancement suivant, `fetchUserFavorites(userId)` interroge `query(collection(db, 'favorites'), where('userId', '==', userId))` et met à jour le cache local (ou lit le cache local si hors-ligne).

### 1.2 Gestion d'images utilisateur : permissions, compression et `storage.rules` (1 h 15)
Exigence § 4.3 du cahier des charges : *« Upload photo : `expo-image-picker` + compression automatique (max 500 KB) — Stockage photo de profil : Firebase Storage avec URL publique. »*
- **Chaîne complète d'upload sécurisé** :
  1. **Permission** : `requestMediaLibraryPermissionsAsync()` (message clair déclaré dans `app.json` sous `expo-image-picker`).
  2. **Sélection & recadrage carré** : `launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 })`.
  3. **Compression garantie < 500 Ko** : `expo-image-manipulator` redimensionne l'image à `width: 480` pixels et l'encode en JPEG (`compress: 0.7`) — un carré 480×480 JPEG pèse généralement entre 30 et 90 Ko !
  4. **Envoi vers Firebase Storage** : `uploadBytes(storageRef, bytes, { contentType: 'image/jpeg' })` puis `getDownloadURL(storageRef)`.
  5. **Sauvegarde de l'URL** : mise à jour de `users/{uid}` dans Firestore (`updateUserProfileData`) et de l'état React dans `AppProvider`.
- **Règles de sécurité Firebase Storage (`storage.rules`)** :
  ```javascript
  match /users/{userId}/{fileName} {
    allow read: if true;
    allow write: if isAuthenticated() && request.auth.uid == userId
                  && request.resource.size < 5 * 1024 * 1024
                  && request.resource.contentType.matches('image/.*');
  }
  ```
- **Stratégie de repli si Storage n'est pas disponible** (ex. projets Firebase Spark récents où Storage demande Blaze, ou mode démo) :
  - Sur mobile : copie dans `FileSystem.documentDirectory + 'avatars/'` (`expo-file-system`).
  - Sur Web : conversion en `data:image/jpeg;base64,...` compressée (`canvas` ou `ImageManipulator`) pour survivre au rechargement dans `localStorage`.

### 1.3 Profil utilisateur, préférences linguistiques et déconnexion (45 min)
- **Informations du profil** : Avatar (photo ou initiales sur cercle doré), Nom complet (`2–80` caractères, conforme à `validProfile()` de `firestore.rules`), E-mail en lecture seule, Langues de prédilection (`Mandingue`, `Pular`, `Soussou`, `Français` — au moins 1 sélectionnée).
- **Déconnexion propre (`logout`)** :
  1. Appeler `signOut(auth)` (si Firebase configuré) et nettoyer la session locale (`clearLocalUser()`).
  2. Remettre `user` à `null` et `favorites` à `[]` dans `AppProvider`.
  3. `AppNavigator` bascule automatiquement vers `AuthNavigator` sans laisser d'historique privé accessible par le bouton Retour.

---

## 2. Démonstrations et exercices guidés (3 heures)

### 2.1 Démonstration A : Favoris Firestore + `FavoritesScreen` (1 h 30)
Le formateur implémente et commente :
1. `fetchUserFavorites(userId)` et `toggleFavoriteRecord(userId, storyId, isFav)` dans `src/services/dataService.ts`.
2. La fonction `toggleFavorite` dans `AppProvider.tsx` (avec gestion d'erreur et cohérence de l'état `favorites`).
3. `FavoritesScreen.tsx` : filtrage des récits favoris via `allStories.filter(s => favorites.includes(s.id))`, affichage dans `FlatList`, `RefreshControl` et `EmptyState` avec bouton « Explorer les récits ».

### 2.2 Exercice guidé B : Pipeline `avatarService.ts` + `EditProfileScreen.tsx` (1 h 30)
Installation des dépendances :
```powershell
npx expo install expo-image-picker expo-image-manipulator expo-file-system
```
Revue et écriture guidée de :
- `pickAvatarFromLibrary()` et `prepareAvatar()` (redimensionnement `MAX_DIMENSION = 480`, JPEG `0.7`).
- `persistAvatar(asset, userId)` : conversion en `Uint8Array` compatible moteur JS Hermes (`base64ToBytes` / `fetch(uri).blob()`), upload vers `ref(storage, 'users/' + uid + '/avatar_...')` ou fallback local.
- `EditProfileScreen.tsx` : édition nom + toggle multi-sélection des langues + bouton photo + validation avant `updateProfile(...)` + `navigation.goBack()`.

---

## 3. Travaux pratiques et développement (5 heures)

### TP10.1 — Synchronisation des favoris & `FavoritesScreen` (1 h 45)
1. Compléter `fetchUserFavorites` et `toggleFavoriteRecord` dans `src/services/dataService.ts`.
2. Brancher `toggleFavorite` dans `AppProvider.tsx` et vérifier que `StoryCard` et `StoryDetailScreen` utilisent bien `useAppContext()`.
3. Finaliser `src/screens/profile/FavoritesScreen.tsx` :
   - `ScreenHeader` (« Mes Favoris ») ;
   - `FlatList` des récits favoris ;
   - `RefreshControl` ;
   - `EmptyState` avec redirection vers l'accueil/recherche si la liste est vide.

### TP10.2 — Écrans `ProfileScreen` et `EditProfileScreen` (1 h 45)
1. Finaliser `ProfileScreen.tsx` :
   - Avatar (`Avatar.Image` si `user.photoUrl`, sinon `Avatar.Text` avec initiales) ;
   - Nom, e-mail et statistiques dynamiques (`favoris`, `langues`, `récits`) ;
   - Accès vers `EditProfile` et `Favorites` ;
   - Bouton **Déconnexion** (avec confirmation ou action directe) ramenant à l'écran de connexion.
2. Finaliser `EditProfileScreen.tsx` :
   - Champ Nom complet (validation ≥ 2 caractères) ;
   - Sélection multiple des langues (`Mandingue`, `Pular`, `Soussou`, `Français`, au moins 1 requise) ;
   - Bouton « Enregistrer » avec état `loading` et retour automatique après succès.

### TP10.3 — Upload et compression de la photo de profil (1 h 30)
1. Créer `src/services/avatarService.ts` avec `pickAvatarFromLibrary` et `persistAvatar` (compression `480 px` JPEG, upload Firebase Storage + fallback local documentaire/web).
2. Configurer le plugin `expo-image-picker` dans `app.json` et rédiger `storage.rules`.
3. Tester les 3 scénarios obligatoires :
   - Ajouter/retirer un favori → fermer/rouvrir l'app → le favori est toujours présent.
   - Modifier le nom, les langues et la photo → recharger l'app → les modifications persistent.
   - Se déconnecter → vérifier le retour à `AuthNavigator` et l'impossibilité d'accéder aux écrans privés.
4. **Défi bonus** : ajouter un bouton « Supprimer la photo » dans `EditProfileScreen` permettant de revenir aux initiales.

### Critères d'acceptation du TP
- Les favoris persistent après redémarrage (et restent consultables hors ligne grâce au cache).
- Le profil (nom, langues, photo) se met à jour dans Firestore (ou stockage local en mode démo) et survit au rechargement.
- Toute photo sélectionnée est redimensionnée/compressée sous 500 Ko avant sauvegarde.
- La déconnexion réinitialise la session et ramène à l'écran d'accueil/connexion.

---

## 4. Évaluation, révision et questions (1 heure)

### 4.1 Quiz de contrôle (15 min — 6 questions)
1. **Pourquoi compresse-t-on et redimensionne-t-on la photo de profil à 480 px avant l'upload ?**
   - *Réponse :* Pour respecter la limite du cahier des charges (< 500 Ko), accélérer l'envoi sur réseau 3G et limiter la consommation de bande passante/stockage Firebase.
2. **Dans `storage.rules`, que vérifie `request.auth.uid == userId` ?**
   - *Réponse :* Que seul l'utilisateur propriétaire du dossier `/users/{userId}/...` peut téléverser ou écraser sa propre photo de profil.
3. **Comment éviter que `ProfileScreen` et `StoryDetailScreen` affichent des états de favoris désynchronisés ?**
   - *Réponse :* En stockant une source de vérité unique (`favorites: string[]`) dans le contexte global `AppProvider`.
4. **Pourquoi `EditProfileScreen` exige-t-il un nom de 2 caractères minimum avant d'appeler Firestore ?**
   - *Réponse :* Pour offrir un retour UX immédiat cohérent avec la règle serveur `validProfile()` de `firestore.rules` (`name.size() >= 2 && name.size() <= 80`).
5. **Que doit faire `AppProvider.logout()` pour garantir la confidentialité sur un téléphone partagé ?**
   - *Réponse :* Appeler `signOut(auth)`, effacer les données de session locales, et remettre `user` à `null` et `favorites` à `[]` en mémoire.
6. **Quel rôle joue `expo-image-picker` dans `app.json` ?**
   - *Réponse :* Sa déclaration en plugin injecte automatiquement les permissions système iOS/Android (`NSPhotoLibraryUsageDescription`, etc.) lors des builds natifs EAS.

### 4.2 Grille d'évaluation du livrable S10 (/20 points)

| Critère | Points | Vérification |
| --- | --- | --- |
| Favoris Firestore + cache local + persistance au redémarrage | 6 pts | Test ajout/retrait + reload |
| `FavoritesScreen` (`FlatList`, `RefreshControl`, `EmptyState`) | 4 pts | Liste vide et liste remplie vérifiées |
| `ProfileScreen` & `EditProfileScreen` (nom, langues, logout) | 5 pts | Modification persistée + déconnexion |
| Photo de profil (compression < 500 Ko, Storage/fallback, `storage.rules`) | 5 pts | Photo visible après redémarrage |
| **Total** | **20 pts** | Validation requise ≥ 12/20 |
