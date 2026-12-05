# Configuration OAuth Google et Facebook — Djelia

**État du code :** ✅ terminé
**État de la configuration :** ⛔ bloqué par la création des identifiants dans
Google Cloud et Meta for Developers
**Dernière vérification :** novembre 2026

Le parcours OAuth est déjà implémenté (`expo-auth-session` + Firebase Auth) et
les boutons sont prêts dans `src/components/auth/SocialAuthButtons.tsx`. Tant que
les identifiants ne sont pas renseignés, l'interface affiche explicitement
« OAuth non configuré » : elle ne simule pas une connexion réelle.

Ce guide décrit les manipulations à faire dans les consoles, puis la
vérification de bout en bout. Aucun secret ne doit être ajouté au dépôt.

---

## 1. Ce qui est déjà dans le code

| Élément | Fichier |
|---|---|
| Boutons Google / Facebook et gestion des erreurs | `src/components/auth/SocialAuthButtons.tsx` |
| Échange du jeton Google contre une session Firebase | `src/services/authService.ts` (`loginWithGoogleIdToken`) |
| Échange du jeton Facebook contre une session Firebase | `src/services/authService.ts` (`loginWithFacebookAccessToken`) |
| Lecture des identifiants publics | `src/config/oauth.ts` |
| Variables attendues | `.env.example` |

Variables lues au build :

```dotenv
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=
EXPO_PUBLIC_FACEBOOK_APP_ID=
```

> Les client IDs OAuth sont **publics** : ils identifient l'application, ils ne
> l'authentifient pas. L'App Secret Facebook, lui, reste exclusivement dans la
> console Firebase.

---

## 2. Google Cloud Console

### 2.1 Créer le projet et activer l'écran de consentement

1. Ouvrir <https://console.cloud.google.com/> et sélectionner le projet lié à
   Firebase (`djelia-991aa`) ou un projet dédié.
2. **APIs & Services → OAuth consent screen**.
3. Type **External**, nom de l'application « Djelia », e-mail de support,
   logo, domaine autorisé `djelia-v2.vercel.app`, politique de confidentialité.
4. Ajouter les scopes `openid`, `email`, `profile`.
5. En mode **Testing**, ajouter les comptes Google des testeurs. Pour un accès
   public, publier l'application (la vérification Google n'est pas nécessaire
   pour les scopes de base, mais l'écran doit être publié).

### 2.2 Créer les trois identifiants

Créer un **ID client OAuth** par plateforme dans
**APIs & Services → Credentials → Create credentials → OAuth client ID** :

| Plateforme | Type | Usage |
|---|---|---|
| Web | Application web | Site Vercel et Expo Go |
| iOS | iOS | Build IPA / TestFlight |
| Android | Android | Build APK / AAB |

#### Application web

- **Origines JavaScript autorisées**
  - `https://djelia-v2.vercel.app`
  - `http://localhost:8081` (développement Expo)
- **URI de redirection autorisés**
  - `https://djelia-v2.vercel.app`
  - `https://djelia-v2.vercel.app/`
  - `https://auth.expo.io/@<compte-expo>/djelia` (Expo Go)
  - `http://localhost:8081`

#### iOS

- Bundle ID : `com.djelia.app`
- Récupérer le client ID et le renseigner dans
  `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`.
- Télécharger le `GoogleService-Info.plist` uniquement si un build natif
  « bare » est utilisé ; avec EAS et Expo Go, le client ID suffit.

#### Android

- Package : `com.djelia.app`
- Ajouter l'empreinte SHA-1 du keystore EAS (voir `docs/builds-mobiles.md`).
- Renseigner `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID`.

### 2.3 Activer le fournisseur dans Firebase

1. Console Firebase → **Authentication → Sign-in method → Google**.
2. Activer, choisir le projet Google Cloud, enregistrer.
3. Dans **Authentication → Settings → Authorized domains**, vérifier :
   - `djelia-v2.vercel.app`
   - `localhost`
   - `auth.expo.io` si Expo Go est utilisé.

### 2.4 Renseigner les variables

Dans `.env` en local et dans Vercel / EAS :

```dotenv
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=...apps.googleusercontent.com
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=...apps.googleusercontent.com
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=...apps.googleusercontent.com
```

Puis **redéployer** : Expo intègre ces valeurs au bundle au moment du build.

---

## 3. Meta for Developers (Facebook)

1. Ouvrir <https://developers.facebook.com/apps/> → **Créer une application**.
2. Type **Consumer** (ou « Authentification Facebook »), nom « Djelia ».
3. Ajouter le produit **Facebook Login → Web**.
4. Renseigner :
   - **App domains** : `djelia-v2.vercel.app`
   - **Privacy Policy URL** et **Terms of Service URL** (obligatoires pour
     passer en mode Live)
   - **Valid OAuth Redirect URIs** :
     - `https://djelia-v2.vercel.app/`
     - `https://auth.expo.io/@<compte-expo>/djelia`
     - `http://localhost:8081/`
5. Récupérer **App ID** et **App Secret** dans **Settings → Basic**.
6. Console Firebase → **Authentication → Sign-in method → Facebook** :
   coller l'App ID et l'App Secret, activer.
7. Renseigner uniquement l'App ID côté client :

```dotenv
EXPO_PUBLIC_FACEBOOK_APP_ID=...
```

8. Pour tester avec des comptes qui ne sont pas administrateurs de l'app,
   passer l'application en mode **Live** (sinon seuls les rôles de test
   peuvent se connecter).

### Android / iOS

- Ajouter le **Key Hash** Android (généré depuis le keystore EAS) et le
  **Bundle ID** iOS `com.djelia.app` dans les paramètres Facebook Login.
- Les client IDs Facebook ne sont pas nécessaires côté client : l'App ID suffit.

---

## 4. Vérification de bout en bout

### 4.1 Préflight local

```bash
npm run check:config
```

Le script n'affiche jamais les valeurs. Il indique les groupes incomplets.
`GEMINI_API_KEY` peut rester absente en local si l'on n'exécute pas
`vercel dev` ; elle est obligatoire côté serveur.

### 4.2 Test web

1. `npm run build` puis `npx serve dist` (ou déployer sur Vercel).
2. Ouvrir la page de connexion.
3. Vérifier que les boutons Google / Facebook apparaissent (au lieu du message
   « OAuth non configuré »).
4. Se connecter avec un compte de test.
5. Contrôler dans Firebase Auth que l'utilisateur est créé avec le fournisseur
   `google.com` ou `facebook.com`.
6. Contrôler que le profil Firestore `users/{uid}` contient `name`, `email`,
   `photoUrl`.

### 4.3 Test mobile

1. `eas build --platform android --profile preview` (voir
   `docs/builds-mobiles.md`).
2. Installer l'APK, se connecter avec Google puis Facebook.
3. Vérifier que le retour dans l'application se fait via le schéma
   `djelia://`.

### 4.4 Erreurs fréquentes

| Message | Cause | Correction |
|---|---|---|
| `redirect_uri_mismatch` | URI absente de Google Cloud | Ajouter l'URL exacte (avec ou sans `/`) |
| `auth/unauthorized-domain` | Domaine absent de Firebase | Ajouter le domaine dans Authentication → Settings |
| `auth/invalid-credential` | Jeton expiré ou client ID incohérent | Vérifier le client ID utilisé par la plateforme |
| `OAuth non configuré` | Variable vide au build | Renseigner `.env` puis **redéployer** |
| Facebook : « URL bloquée » | URI absente ou app en Development | Ajouter l'URI, passer en Live |
| Aucun bouton | `isFirebaseConfigured` faux | Vérifier les variables Firebase |

---

## 5. Ce qui reste strictement externe

| Action | Responsable | Prérequis |
|---|---|---|
| Créer les trois client IDs Google | Propriétaire du projet Google Cloud | Accès à la console, écran de consentement |
| Créer l'app Meta et l'App Secret | Propriétaire du projet Meta | Compte développeur Facebook |
| Ajouter les domaines / URI | Propriétaire | URL de déploiement définitive |
| Tester avec un compte réel | Équipe | Identifiants actifs |
| Passer les apps en production | Propriétaire | Politique de confidentialité, vérification éventuelle |

Tant que ces étapes ne sont pas faites, le code reste prêt mais inactif. Aucun
résultat de connexion sociale ne peut être revendiqué.
