# Semaine 6 — OAuth et sécurisation des sessions

> **Mois 2 :** Authentification, Sécurité & Bibliothèque Vivante  
> **Volume horaire :** 12 heures (Théorie : 3 h • Démo/Exercices : 3 h • TP : 5 h • Évaluation : 1 h)  
> **Livrable attendu (Calendrier) :** *Parcours de connexion complété et sécurisé*  
> **Références projet :** `src/config/oauth.ts`, `src/components/auth/SocialAuthButtons.tsx`, `src/services/authService.ts`, `src/services/storageService.ts`, `docs/oauth-configuration.md`

---

## Objectifs pédagogiques

À l'issue de la Semaine 6, chaque apprenant est capable de :
1. Comprendre le fonctionnement du protocole **OAuth 2.0 / OpenID Connect** et la différence entre **Client ID public** et **App Secret serveur**.
2. Implémenter les boutons de connexion **Google** et **Facebook** avec `expo-auth-session` et échanger leurs jetons contre une session **Firebase Auth** (`GoogleAuthProvider.credential`, `FacebookAuthProvider.credential`).
3. Appliquer les règles strictes de **validation de formulaires** du cahier des charges (e-mail, mot de passe fort à 8 caractères, 1 majuscule, 1 chiffre, 1 caractère spécial) et traduire proprement les **codes d'erreur Firebase** en français.
4. Sécuriser le stockage local sensible sur mobile avec **`expo-secure-store`** (Keychain iOS / Keystore Android) tout en gérant la compatibilité Web.

---

## Planification des séances (12 h)

| Séance | Créneau | Durée | Activité |
| --- | --- | --- | --- |
| **Mercredi (6 h)** | 08h30 – 10h30 | 2 h 00 | **Cours théorique (partie 1)** : OAuth 2.0, PKCE, jetons `id_token` / `access_token`, URI de redirection, secrets vs client IDs |
| | 10h45 – 12h45 | 2 h 00 | **Démo & exercice guidé (partie 1)** : Configuration Google Cloud / Meta + `expo-auth-session` + `SocialAuthButtons.tsx` |
| | 13h45 – 15h45 | 2 h 00 | **Travaux pratiques (démarrage)** : `src/config/oauth.ts`, intégration `SocialAuthButtons` et gestion honnête des états non configurés |
| **Vendredi (6 h)** | 08h30 – 09h30 | 1 h 00 | **Cours théorique (partie 2)** : Validation défensive des entrées, `expo-secure-store`, gestion centralisée des erreurs UX |
| | 09h45 – 10h45 | 1 h 00 | **Démo & exercice guidé (partie 2)** : Fonctions `validateEmail`, `validatePassword`, `getFirebaseAuthErrorMessage` et `SecureStore` |
| | 11h00 – 14h00 | 3 h 00 | **Travaux pratiques (finalisation)** : Sécurisation complète des formulaires Auth, stockage sécurisé et tests unitaires de validation |
| | 14h15 – 15h15 | 1 h 00 | **Évaluation, révision et questions** : QCM sécurité/OAuth, audit des écrans de connexion et revue de code |

---

## 1. Cours et explications théoriques (3 heures)

### 1.1 Comprendre OAuth 2.0 dans un contexte mobile Expo (1 h 15)
- **Pourquoi OAuth 2.0 ?** Éviter à l'utilisateur de retenir un nouveau mot de passe en déléguant l'authentification à un fournisseur de confiance (Google, Facebook).
- **Flux mobile moderne (Authorization Code + PKCE / `expo-auth-session`)** :
  1. L'application ouvre une session navigateur système sécurisée (`expo-web-browser` + `expo-auth-session`), jamais un `TextInput` capturant le mot de passe Google !
  2. L'utilisateur s'authentifie chez Google/Facebook et autorise Djelia (`scopes: openid, email, profile`).
  3. Le fournisseur redirige vers le **`redirectUri`** configuré (`djelia://` en natif, `https://auth.expo.io/...` sur Expo Go, `http://localhost:8081` / domaine Vercel sur le Web) et renvoie un jeton (`id_token` pour Google, `access_token` pour Facebook).
  4. Djelia transmet ce jeton à Firebase Auth via `signInWithCredential(auth, credential)` → Firebase crée ou rattache le compte utilisateur et délivre son propre JWT.
- **Règle de sécurité absolue (Client ID vs Client Secret)** :
  - Les **Client IDs** (`EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`, `EXPO_PUBLIC_FACEBOOK_APP_ID`) sont publics.
  - L'**App Secret Facebook** (ou secret Google serveur) **ne doit JAMAIS figurer dans `.env` côté Expo** : il est saisi uniquement dans la console Firebase (*Authentication → Sign-in method*).

### 1.2 Validation des formulaires et ergonomie des erreurs (1 h)
- **Règles imposées par le cahier des charges (§ 4.1)** :
  - **E-mail** : trim des espaces, expression régulière valide (`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`).
  - **Mot de passe fort** :
    - Minimum **8 caractères**
    - Au moins **1 lettre majuscule** (`/[A-Z]/`)
    - Au moins **1 chiffre** (`/[0-9]/`)
    - Au moins **1 caractère spécial** (`/[!@#$%^&*(),.?":{}|<>]/`)
- **Double barrière (Client + Serveur)** : la validation React Native offre un retour instantané à l'utilisateur avant l'appel réseau ; Firebase Auth et `firestore.rules` valident de nouveau côté serveur.
- **Traduction des codes Firebase (`getFirebaseAuthErrorMessage`)** :
  - Ne jamais afficher `Firebase: Error (auth/invalid-credential).` à un utilisateur final !
  - Mapper chaque code (`auth/email-already-in-use`, `auth/weak-password`, `auth/wrong-password`, `auth/too-many-requests`, `auth/network-request-failed`) vers un message français clair et actionnable.
  - **Bonne pratique de sécurité** : ne pas révéler explicitement si un e-mail existe lors d'une erreur de mot de passe (`auth/invalid-credential` → *« Identifiants incorrects. Vérifiez votre email et mot de passe. »*).

### 1.3 Stockage sécurisé multi-plateforme (`expo-secure-store`) (45 min)
- **Pourquoi `AsyncStorage` ne suffit pas pour les données sensibles ?** `AsyncStorage` stocke des données en clair (SQLite / fichiers non chiffrés).
- **`expo-secure-store`** chiffre les clés/valeurs via le **Keychain** (iOS) et le **Keystore** (Android).
- **Adaptateur cross-plateforme (`src/services/storageService.ts`)** :
  - Sur `Platform.OS !== 'web'` → `SecureStore.getItemAsync` / `setItemAsync` / `deleteItemAsync`.
  - Sur `Platform.OS === 'web'` → `localStorage` (car `expo-secure-store` n'existe pas dans le navigateur).
  - Envelopper dans des blocs `try/catch` pour éviter qu'un mode navigation privée bloquant le stockage ne fasse planter l'application.

---

## 2. Démonstrations et exercices guidés (3 heures)

### 2.1 Démonstration A : `SocialAuthButtons.tsx` avec `expo-auth-session` (1 h 30)
Installation des paquets nécessaires :
```powershell
npx expo install expo-auth-session expo-crypto expo-web-browser expo-secure-store
```
Revue et écriture guidée de `src/config/oauth.ts` et `src/components/auth/SocialAuthButtons.tsx` :
- Vérification de `isGoogleOAuthConfigured` et `isFacebookOAuthConfigured`.
- Comportement **honnête et explicite** :
  - Si Firebase est configuré mais les Client IDs OAuth manquent → afficher un message clair (*« OAuth non configuré »*) sans simuler faussement une vraie connexion distante.
  - Si Firebase n'est pas configuré (mode démo hors-ligne en salle) → permettre la simulation locale (`loginWithSocialDemo`) clairement identifiée comme telle.
- Implémentation de `loginWithGoogleIdToken(idToken)` et `loginWithFacebookAccessToken(accessToken)` dans `authService.ts` avec création automatique du profil `users/{uid}` si c'est la première connexion sociale de l'utilisateur.

### 2.2 Exercice guidé B : Validation stricte et tests unitaires des règles Auth (1 h 30)
Le formateur guide l'écriture des fonctions `validateEmail`, `validatePassword`, `getFirebaseAuthErrorMessage` et montre comment vérifier ces fonctions pures avec **Jest** (sans réseau ni écran graphique) :

```ts
expect(validatePassword('faible').valid).toBe(false);
expect(validatePassword('Djelia2026').valid).toBe(false); // manque caractère spécial
expect(validatePassword('Djelia@2026').valid).toBe(true);
```

---

## 3. Travaux pratiques et développement (5 heures)

### TP6.1 — Adaptateur de stockage sécurisé (`storageService.ts`) (1 h 15)
1. Installer `expo-secure-store`.
2. Implémenter dans `src/services/storageService.ts` les fonctions génériques `readValue`, `writeValue`, `deleteValue` utilisant `SecureStore` sur iOS/Android et `localStorage` sur le Web.
3. Vérifier dans `app.json` l'ajout du plugin `"expo-secure-store"` et du `"scheme": "djelia"` (indispensable pour le retour OAuth mobile).

### TP6.2 — Validation complète et gestion des erreurs Auth (2 h)
1. Implémenter `validateEmail`, `validatePassword` et `getFirebaseAuthErrorMessage` dans `src/services/authService.ts`.
2. Intégrer ces validations dans `SignupScreen.tsx` et `LoginScreen.tsx` :
   - Indicateur visuel en temps réel des 4 critères de mot de passe sur l'écran d'inscription (≥ 8 car., 1 majuscule, 1 chiffre, 1 spécial).
   - Désactivation du bouton pendant `loading` (empêcher les doubles soumissions).
   - Affichage propre des erreurs traduites (e-mail déjà utilisé, réseau coupé, identifiants invalides).
3. Écrire un jeu de tests unitaires couvrant `validateEmail`, `validatePassword` et `getFirebaseAuthErrorMessage`.

### TP6.3 — Intégration OAuth Google / Facebook (`SocialAuthButtons`) (1 h 45)
1. Créer `src/config/oauth.ts` lisant `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`, `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`, `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID`, `EXPO_PUBLIC_FACEBOOK_APP_ID`.
2. Implémenter `loginWithGoogleIdToken` et `loginWithFacebookAccessToken` dans `authService.ts` et les actions correspondantes dans `AppProvider.tsx`.
3. Créer `src/components/auth/SocialAuthButtons.tsx` et l'intégrer sur `LoginScreen` et `SignupScreen`.
4. Documenter dans le `.env.example` (et tester avec les identifiants de démo/formation fournis par le formateur si disponibles, ou en mode démo).
5. **Défi bonus** : ajouter un bouton de vérification de configuration inspiré de `scripts/check-config.mjs` indiquant dans le terminal quelles variables Firebase/OAuth sont renseignées sans jamais afficher leurs valeurs.

### Critères d'acceptation du TP
- Un mot de passe ne respectant pas l'une des 4 règles est bloqué avec un message précis en français.
- Aucun code brut `auth/...` Firebase n'apparaît à l'écran.
- `SecureStore` est utilisé sur mobile sans casser `npm run web`.
- Les boutons Google/Facebook gèrent proprement le cas configuré (échange credential Firebase) et le cas non configuré (message explicite).

---

## 4. Évaluation, révision et questions (1 heure)

### 4.1 Quiz de contrôle (15 min — 6 questions)
1. **Pourquoi faut-il configurer un `"scheme": "djelia"` dans `app.json` pour l'authentification OAuth mobile ?**
   - *Réponse :* Pour que le navigateur système puisse rediriger l'utilisateur vers l'application Djelia après validation du consentement Google ou Facebook (`djelia://`).
2. **Où doit être placé l'App Secret de Facebook dans un projet Expo + Firebase ?**
   - *Réponse :* Exclusivement dans la console Firebase (*Authentication → Sign-in method → Facebook*), jamais dans `.env` avec `EXPO_PUBLIC_`.
3. **Quelle est la différence de sécurité entre `AsyncStorage` et `expo-secure-store` ?**
   - *Réponse :* `expo-secure-store` chiffre les données dans le trousseau matériel/système (Keychain iOS / Keystore Android), alors que `AsyncStorage` stocke en clair.
4. **Citez les 4 contraintes exactes de validation du mot de passe dans Djelia.**
   - *Réponse :* Minimum 8 caractères, au moins 1 majuscule, au moins 1 chiffre et au moins 1 caractère spécial.
5. **À quoi sert `GoogleAuthProvider.credential(idToken)` ?**
   - *Réponse :* À transformer le jeton d'identité renvoyé par Google via `expo-auth-session` en un justificatif Firebase afin d'ouvrir une vraie session Firebase Auth avec `signInWithCredential`.
6. **Que risque-t-on si on ne désactive pas le bouton « Se connecter » pendant la requête `await login(...)` ?**
   - *Réponse :* L'utilisateur peut cliquer plusieurs fois et déclencher plusieurs appels concurrents (ou des erreurs `auth/too-many-requests` / états incohérents).

### 4.2 Grille d'évaluation du livrable S6 (/20 points)

| Critère | Points | Vérification |
| --- | --- | --- |
| Validation e-mail et mot de passe fort + feedback UX | 5 pts | Rejet des mots de passe faibles + indicateurs |
| Traduction complète des erreurs Firebase en français | 4 pts | Tests d'erreurs simulées / réelles |
| Stockage sécurisé cross-plateforme (`SecureStore` / Web) | 4 pts | Fonctionnel sur Expo Go et Web |
| Intégration OAuth Google/Facebook (`expo-auth-session`) | 5 pts | Code complet + gestion configuré / non configuré |
| Tests unitaires de validation Auth | 2 pts | Suite Jest verte |
| **Total** | **20 pts** | Validation requise ≥ 12/20 |
