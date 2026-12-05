# Builds Android et iOS — Djelia

**État :** ⛔ bloqué par les comptes Expo EAS et Apple Developer
**Configuration :** ✅ `eas.json` et `app.json` prêts
**Dernière vérification :** novembre 2026

Le projet est configuré pour Expo Application Services (EAS). Aucun APK ni IPA
n'a été produit : cela exige un compte Expo authentifié et, pour iOS, un compte
Apple Developer payant. Ce document liste les prérequis et la procédure exacte.

---

## 1. Prérequis

| Prérequis | Pourquoi | Coût / délai |
|---|---|---|
| Compte Expo | Héberger les builds EAS | Gratuit (quota limité) |
| Compte Apple Developer | Signer et distribuer l'IPA | 99 $/an, validation Apple |
| Compte Google Play Console | Publier l'AAB | 25 $ une fois |
| Keystore Android | Signer l'APK/AAB | Généré par EAS ou fourni |
| Identifiants OAuth | Connexion Google/Facebook dans le build | Voir `docs/oauth-configuration.md` |
| URL d'API | DjeliBot sur mobile | `EXPO_PUBLIC_AI_API_URL` |

---

## 2. Configuration déjà présente

### 2.1 `app.json`

- Nom : `Djelia`
- Slug : `djelia`
- Scheme : `djelia://`
- iOS : `bundleIdentifier: com.djelia.app`, tablette supportée
- Android : `package: com.djelia.app`, icône adaptative, edge-to-edge
- Web : `lang: fr`, description, `themeColor`
- Plugins : splash, secure-store, font, web-browser, image-picker

### 2.2 `eas.json`

| Profil | Distribution | Sortie Android | Usage |
|---|---|---|---|
| `development` | interne | APK | Développement avec client de développement |
| `preview` | interne | APK | Recette avec les testeurs |
| `production` | stores | AAB | Google Play / App Store |

`production` active `autoIncrement` et `appVersionSource: remote`.

---

## 3. Procédure

### 3.1 Installation et connexion

```bash
npm install -g eas-cli
eas login
eas whoami
```

### 3.2 Lier le projet (une seule fois)

```bash
cd Dje-lia
eas init
```

`eas init` ajoute `extra.eas.projectId` dans `app.json`. Cette étape nécessite
le compte Expo ; elle ne peut pas être exécutée sans lui.

### 3.3 Variables d'environnement

Créer les variables dans **Expo → Project → Environment variables** (ou dans le
dashboard EAS) pour les profils `preview` et `production` :

```dotenv
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=
EXPO_PUBLIC_FACEBOOK_APP_ID=
EXPO_PUBLIC_AI_API_URL=https://djelia-v2.vercel.app
```

> `EXPO_PUBLIC_AI_API_URL` doit être une URL absolue HTTPS pour les builds
> natifs : sur le web, l'application appelle `/api/chat` sur la même origine.
> `GEMINI_API_KEY` ne doit **jamais** être ajoutée à EAS : elle reste dans
> Vercel, côté serveur.

### 3.4 Android

```bash
# APK de recette
eas build --platform android --profile preview

# AAB pour le Play Store
eas build --platform android --profile production

# Soumission (après création du compte Play Console)
eas submit --platform android --profile production
```

Au premier build, EAS propose de générer un keystore. Conserver les
identifiants dans un coffre-fort : sans eux, les mises à jour de l'application
ne peuvent plus être signées.

Récupérer ensuite l'empreinte SHA-1/SHA-256 :

```bash
eas credentials --platform android
```

L'ajouter dans Google Cloud (client Android) et Meta for Developers (Key Hash).

### 3.5 iOS

```bash
eas build --platform ios --profile production
eas submit --platform ios --profile production
```

EAS demande un compte Apple Developer, le Team ID et crée les certificats et
profils de provisionnement. TestFlight sert de canal de recette avant l'App
Store.

### 3.6 Test interne

- Android : installer l'APK `preview` sur un appareil réel.
- iOS : inviter les testeurs dans TestFlight.
- Vérifier : connexion, catalogue, favoris, audio, DjeliBot, mode avion,
  lecteurs d'écran.

---

## 4. Versions minimales

Expo SDK 54 impose :

| Plateforme | Minimum SDK 54 | Cahier des charges |
|---|---|---|
| iOS | 15.1 | iOS 13+ |
| Android | API 24 (Android 7.0) | Android 5+ |

Ces minimums ne sont pas configurables dans `app.json` avec SDK 54. Les
abaisser exigerait de rétrograder Expo (et React Native), ce qui casserait la
pile actuelle (React 19, nouvelle architecture). C'est un écart assumé,
documenté dans `docs/conformite-cahier-des-charges.md`.

---

## 5. Checklist avant build

- [ ] `npm run check:config` : variables Firebase présentes.
- [ ] `npx tsc --noEmit` sans erreur.
- [ ] `npm test` : 54 tests au vert.
- [ ] `npm run build` : export web réussi.
- [ ] `app.json` : `version`, `bundleIdentifier`, `package` corrects.
- [ ] Icônes et splash aux bonnes dimensions.
- [ ] Client IDs OAuth renseignés (sinon les boutons restent masqués).
- [ ] URL `EXPO_PUBLIC_AI_API_URL` accessible en HTTPS.
- [ ] Règles Firestore déployées.
- [ ] Politique de confidentialité et support disponibles pour les stores.

---

## 6. Ce qui reste strictement externe

| Action | Blocage |
|---|---|
| `eas init` | Compte Expo |
| Build APK / AAB | Compte Expo + quota EAS |
| Build IPA | Compte Apple Developer (99 $/an) |
| TestFlight | Compte Apple + validation |
| Publication Play Store | Compte Google Play Console (25 $) |
| Validation des stores | Délai et conformité des politiques |
| Test sur appareils physiques | Parc d'appareils |

Aucun build ne peut être déclaré produit sans ces comptes. Le fichier
`eas.json` est prêt et ne nécessite pas de modification pour un premier build
`preview`.
