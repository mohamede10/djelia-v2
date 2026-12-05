# Semaine 5 — Authentification utilisateur

> **Mois 2 :** Authentification, Sécurité & Bibliothèque Vivante  
> **Volume horaire :** 12 heures (Théorie : 3 h • Démo/Exercices : 3 h • TP : 5 h • Évaluation : 1 h)  
> **Livrable attendu (Calendrier) :** *Authentification principale fonctionnelle*  
> **Références projet :** `src/services/authService.ts`, `src/store/AppProvider.tsx`, `src/navigation/AuthNavigator.tsx`, `src/screens/auth/`

---

## Objectifs pédagogiques

À l'issue de la Semaine 5, chaque apprenant est capable de :
1. Comprendre le cycle complet d'authentification **Firebase Auth** (inscription, connexion, jetons JWT, rafraîchissement automatique, réinitialisation par e-mail) et le relier au profil Firestore (`users/{uid}`).
2. Centraliser l'état d'authentification et la **persistance de session** dans un **React Context** (`AppProvider` + `onAuthStateChanged` / repli local).
3. Implémenter l'expérience d'accueil complète de Djelia : **SplashScreen**, **Onboarding** en 3 diapositives avec mémorisation de première visite (`hasSeenOnboarding`), **WelcomeScreen**, **Login**, **Signup**, **ResetPassword**.
4. Assurer la bascule automatique entre `AuthNavigator` et `MainTabNavigator` dans `AppNavigator`.

---

## Planification des séances (12 h)

| Séance | Créneau | Durée | Activité |
| --- | --- | --- | --- |
| **Mercredi (6 h)** | 08h30 – 10h30 | 2 h 00 | **Cours théorique (partie 1)** : Firebase Auth, JWT, synchronisation Auth ↔ Firestore `users`, Context API vs Redux/Zustand |
| | 10h45 – 12h45 | 2 h 00 | **Démo & exercice guidé (partie 1)** : Activation Email/Password dans Firebase Console, écriture de `authService.ts` et `AppProvider.tsx` |
| | 13h45 – 15h45 | 2 h 00 | **Travaux pratiques (démarrage)** : Services `registerUser`, `loginUser`, `resetUserPassword`, `logoutUser` et `AppProvider` |
| **Vendredi (6 h)** | 08h30 – 09h30 | 1 h 00 | **Cours théorique (partie 2)** : UX d'entrée mobile (Splash < 3 s, Onboarding persistant, parcours sans friction) |
| | 09h45 – 10h45 | 1 h 00 | **Démo & exercice guidé (partie 2)** : Création de `SplashScreen`, `OnboardingScreen` (3 slides) et `AuthNavigator` |
| | 11h00 – 14h00 | 3 h 00 | **Travaux pratiques (finalisation)** : Écrans `LoginScreen`, `SignupScreen`, `ResetPasswordScreen`, `WelcomeScreen` & test persistance |
| | 14h15 – 15h15 | 1 h 00 | **Évaluation, révision et questions** : QCM, vérification du parcours complet inscription → reconnexion après redémarrage |

---

## 1. Cours et explications théoriques (3 heures)

### 1.1 Architecture d'authentification Firebase Auth + Firestore (1 h 15)
- **Séparation Identity vs Profil métier** :
  - **Firebase Authentication** gère l'identité, le hachage sécurisé du mot de passe (jamais stocké en clair dans Firestore !), la délivrance des jetons **JWT** (expirant régulièrement et rafraîchis automatiquement par le SDK) et l'envoi d'e-mails de réinitialisation.
  - **Firestore `users/{uid}`** stocke les données applicatives du membre (`name`, `email`, `photoUrl`, `preferredLanguages`, `role`, `createdAt`) indexées exactement sur l'UID généré par Firebase Auth (`fbUser.uid`).
- **Séquence d'inscription (`registerUser`)** :
  1. Valider les saisies côté client (`name`, `email`, `password`).
  2. Appeler `createUserWithEmailAndPassword(auth, email, pass)`.
  3. Mettre à jour `displayName` dans Auth (`updateProfile`).
  4. Créer le document `doc(db, 'users', fbUser.uid)` avec `setDoc(...)` et `serverTimestamp()`.
- **Séquence de connexion & persistance (`onAuthStateChanged`)** :
  - Lorsqu'on ferme et rouvre l'application, Firebase restaure la session locale et déclenche le listener `onAuthStateChanged(auth, callback)`.
  - `AppProvider` récupère alors le profil Firestore (`fetchUserProfile(fbUser.uid)`) et débloque `isLoading = false`.

### 1.2 Gestion d'état globale : React Context API (45 min)
- **Pourquoi un Context dans Djelia ?**
  - Le cahier des charges mentionne *Redux Toolkit / Zustand / Context API*. Pour le périmètre MVP de Djelia (utilisateur connecté + favoris + actions auth), le **Context API** natif de React (`createContext` + hook `useAppContext`) évite toute dépendance lourde supplémentaire. *(Le formateur présente brièvement quand passer à Zustand/Redux : états complexes avec dizaines de tranches et middleware).*
- **Contrat type `AppContextType`** (`src/store/AppProvider.tsx`) :
  - État : `user: UserProfile | null`, `isLoading: boolean`, `favorites: string[]`.
  - Actions : `login`, `signup`, `logout`, `resetPassword`, `updateProfile`, `toggleFavorite`.

### 1.3 Parcours d'accueil : Splash, Onboarding et Persistance (1 h)
- **Rôle du `SplashScreen`** : afficher l'identité visuelle Djelia (animation rapide < 3 secondes, sans bloquer l'accessibilité), puis vérifier si l'utilisateur a déjà vu l'onboarding :
  - Appel à `hasSeenOnboarding()` (`storageService.ts`).
  - Si déjà vu → redirection directe vers `Welcome` (ou `Login`).
  - Sinon → redirection vers `Onboarding`.
- **`OnboardingScreen` (3 slides swipables)** :
  - Slide 1 : *Écouter* (Gardiens de la Parole — récits oraux).
  - Slide 2 : *Découvrir / Interroger* (Patrimoine par région et ethnie).
  - Slide 3 : *Transmettre* (Langues et héritage éternel).
  - Bouton « Passer » ou « Commencer » → appelle `markOnboardingAsSeen()` puis `navigation.replace('Welcome')`.

---

## 2. Démonstrations et exercices guidés (3 heures)

### 2.1 Démonstration A : Activer Firebase Auth & coder `authService.ts` + `AppProvider.tsx` (1 h 30)
1. Dans la console Firebase : **Authentication → Sign-in method → Activer Adresse e-mail / mot de passe**.
2. Implémentation en direct des fonctions clés de `src/services/authService.ts` :
   - `registerUser(name, email, pass)`
   - `loginUser(email, pass)` (avec lecture du profil Firestore ou création de repli si le document n'existait pas encore)
   - `resetUserPassword(email)` via `sendPasswordResetEmail(auth, email)`
   - `logoutUser()` via `signOut(auth)`
   - Fallback mode démo si `!isFirebaseConfigured` (conservation d'un profil local `local_user` via `storageService.ts`).
3. Implémentation en direct de `AppProvider` avec `useEffect` + `onAuthStateChanged` et nettoyage `return () => unsubscribe()`.

### 2.2 Exercice guidé B : Splash animé, Onboarding `FlatList` horizontale & `AuthNavigator` (1 h 30)
- Construction guidée de `OnboardingScreen.tsx` : `FlatList` horizontale avec `pagingEnabled`, indicateurs de pagination (3 points), bouton « Suivant » / « Commencer » et appel à `markOnboardingAsSeen()`.
- Construction de `AuthNavigator.tsx` enchaînant `Splash` → `Onboarding` → `Welcome` → `Login` / `Signup` / `ResetPassword`.
- Mise en place dans `AppNavigator.tsx` du basculement automatique `{user ? <MainTabNavigator /> : <AuthNavigator />}`.

---

## 3. Travaux pratiques et développement (5 heures)

### TP5.1 — Services d'authentification et `AppProvider` (2 h)
1. Compléter `src/services/storageService.ts` avec `hasSeenOnboarding`, `markOnboardingAsSeen`, `readLocalUser`, `writeLocalUser`, `clearLocalUser`.
2. Compléter `src/services/authService.ts` : `registerUser`, `loginUser`, `logoutUser`, `resetUserPassword`, `fetchUserProfile`.
3. Créer `src/store/AppProvider.tsx` et le hook `useAppContext()` (avec levée d'erreur explicite s'il est appelé hors `<AppProvider>`).
4. Envelopper `AppNavigator` dans `<AppProvider>` au sein de `App.tsx`.

### TP5.2 — Écrans Splash, Onboarding & Welcome (1 h 30)
1. Implémenter `SplashScreen.tsx` : animation sobre du logo/titre Djelia (< 2,5 s) + redirection automatique (`navigation.replace`) selon `hasSeenOnboarding()`.
2. Implémenter `OnboardingScreen.tsx` : 3 diapositives swipables présentant la mission culturelle de Djelia, pagination visuelle et bouton de passage.
3. Implémenter `WelcomeScreen.tsx` : page d'accueil publique présentant l'objectif de Djelia avec deux actions claires : « Se connecter » et « Créer un compte ».

### TP5.3 — Écrans Login, Signup & ResetPassword (1 h 30)
1. `SignupScreen.tsx` : champs Nom complet, E-mail, Mot de passe (avec icône œil afficher/masquer), état `loading` sur le bouton, affichage d'erreur en `colors.error`.
2. `LoginScreen.tsx` : champs E-mail, Mot de passe, lien « Mot de passe oublié ? » vers `ResetPassword`, lien vers `Signup`.
3. `ResetPasswordScreen.tsx` : saisie de l'e-mail, appel `resetPassword(email)`, message de confirmation clair à l'utilisateur.
4. **Test de bout en bout** : créer un compte réel dans Firebase, vérifier la présence du document dans **Firestore → `users`**, fermer complètement Expo Go / recharger le navigateur, et constater que l'utilisateur reste connecté automatiquement !
5. **Défi bonus** : ajouter un retour haptique léger (`expo-haptics`) lors de la validation réussie de l'onboarding ou de la connexion.

### Critères d'acceptation du TP
- Un compte créé apparaît à la fois dans **Firebase Authentication** et dans la collection **Firestore `users`**.
- Après rechargement de l'application, la session est conservée (`MainTabNavigator` affiché directement).
- L'onboarding ne s'affiche plus au second lancement une fois terminé ou passé.
- La déconnexion ramène proprement à `AuthNavigator`.

---

## 4. Évaluation, révision et questions (1 heure)

### 4.1 Quiz de contrôle (15 min — 6 questions)
1. **Pourquoi faut-il créer un document dans `users/{uid}` en plus d'appeler `createUserWithEmailAndPassword` ?**
   - *Réponse :* Firebase Auth ne stocke que les informations minimales d'identité (uid, email, displayName, photoURL). Les champs métier Djelia (`preferredLanguages`, `role`, `createdAt`) vivent dans Firestore sous la même clé `uid`.
2. **Comment l'application sait-elle au lancement si elle doit afficher l'écran de connexion ou l'écran d'accueil connecté ?**
   - *Réponse :* `AppProvider` écoute `onAuthStateChanged(auth, ...)` qui restaure la session persistante et met à jour `user` et `isLoading`. `AppNavigator` choisit ensuite `MainTabNavigator` ou `AuthNavigator`.
3. **Quelle est la différence entre `navigation.navigate('Welcome')` et `navigation.replace('Welcome')` après le `SplashScreen` ?**
   - *Réponse :* `replace` remplace le `SplashScreen` dans la pile pour éviter que l'utilisateur ne revienne sur le splash en appuyant sur le bouton « Retour » d'Android.
4. **Où est mémorisé le fait que l'utilisateur a déjà vu l'Onboarding ?**
   - *Réponse :* Dans le stockage local de l'appareil via `storageService.ts` (`djelia_onboarding_seen = '1'`).
5. **Pourquoi ne doit-on jamais stocker le mot de passe en clair dans le document Firestore `users` ?**
   - *Réponse :* Firebase Auth s'occupe du hachage sécurisé et de la vérification ; copier le mot de passe dans Firestore créerait une faille de sécurité majeure.
6. **Que fait `return () => unsubscribe()` dans le `useEffect` de `AppProvider` ?**
   - *Réponse :* Il désabonne l'écouteur `onAuthStateChanged` si le composant est démonté, évitant les fuites mémoire.

### 4.2 Grille d'évaluation du livrable S5 (/20 points)

| Critère | Points | Vérification |
| --- | --- | --- |
| Création de compte Auth + document Firestore `users/{uid}` | 5 pts | Vérifié en console Firebase |
| Connexion, déconnexion et réinitialisation mot de passe | 5 pts | Parcours complet fonctionnel |
| Persistance de session après fermeture / rechargement | 4 pts | Reconnexion automatique constatée |
| Splash Screen, Onboarding 3 slides (persisté) & Welcome | 4 pts | Fluidité et non-retour au splash |
| Propreté du `AppProvider` et typage TypeScript | 2 pts | `npx tsc --noEmit` sans erreur |
| **Total** | **20 pts** | Validation requise ≥ 12/20 |
