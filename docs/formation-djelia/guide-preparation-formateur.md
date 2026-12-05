# Guide de préparation du formateur — Formation DJELIA

Ce guide accompagne le formateur principal et les assistants avant le démarrage de la **Semaine 1** et tout au long des **12 semaines** (144 heures).

---

## 1. Checklist technique avant le Jour 1

### 1.1 Matériel & logiciels sur chaque poste apprenant
- **Système** : Windows 10/11, macOS ou Linux avec droits d'installation locaux.
- **Node.js** : version **22.x LTS** (alignée sur `"engines": { "node": "22.x" }` dans `package.json`).
- **Git** : installé et configuré (`git config --global user.name` et `user.email`).
- **Éditeur** : VS Code avec extensions recommandées :
  - *ESLint*
  - *Prettier*
  - *TypeScript and JavaScript Language Features* (natif VS Code)
  - *Expo Tools* (optionnel)
- **Smartphone de test** : Android ou iOS avec l'application **Expo Go** installée, connecté sur le même réseau Wi-Fi que l'ordinateur (ou câble USB avec ADB pour Android).
- **Navigateur moderne** : Chrome / Edge avec **Chrome DevTools** (pour le test web `npm run web`, l'émulation 3G et l'audit Lighthouse).

### 1.2 Comptes et accès à préparer
- **GitHub** : un compte par apprenant (ou par binôme) + un dépôt central de référence.
- **Firebase** (à partir de S4) : compte Google permettant d'accéder à <https://console.firebase.google.com> (plan **Spark** gratuit suffisant pour Auth, Firestore et tests ; noter que Storage sur nouveaux projets demande le plan Blaze, d'où le fallback local de `avatarService.ts`).
- **Expo (EAS)** (à préparer avant S12) : compte gratuit sur <https://expo.dev> pour tester `eas init` et la génération d'APK `preview`.
- **OAuth (S6)** : les identifiants Google Cloud / Meta for Developers peuvent être partagés en environnement de test ou simulés proprement via le mode démo documenté dans [oauth-configuration.md](../../docs/oauth-configuration.md).

---

## 2. Gestion de la connexion Internet et du « filet de sécurité » en salle

Dans un contexte de formation à Conakry, la bande passante ou le Wi-Fi peut fluctuer. L'architecture pédagogique a été pensée pour éviter tout blocage :

1. **Pré-cache des paquets** : le formateur conserve une archive locale du projet initialisé (`node_modules` ou cache npm) sur clé USB pour la S1.
2. **Mode démo local intégré** : grâce à `isFirebaseConfigured` dans `src/config/firebase.ts` et à `storageService.ts`, les apprenants peuvent développer, tester la session, les favoris et les 50 récits (`src/data/stories.ts`) **même sans connexion ou sans clés Firebase**.
3. **Expo Tunnel vs LAN vs Web** :
   - En salle sur le même Wi-Fi : `npx expo start` (mode LAN).
   - Si le Wi-Fi isole les clients (isolation AP) : `npx expo start --web` pour le développement continu et `npx expo start --tunnel` (si Internet actif) ou câble USB Android (`adb reverse tcp:8081 tcp:8081`).

---

## 3. Posture pédagogique et rythme des séances (6 h × 2 / semaine)

### 3.1 Règle d'or du calendrier
> *« Chaque semaine doit aboutir à un exercice validé ou à une fonctionnalité concrète intégrée au projet. »*

- **Ne jamais accumuler de retard conceptuel** : les 3 heures de théorie sont réparties en **2 h le mercredi + 1 h le vendredi** pour éviter les tunnels magistraux fatigants.
- **Live coding systématique (3 h)** : le formateur écrit le code à l'écran, commet volontairement 1 ou 2 erreurs typiques (import manquant, clé `keyExtractor` absente, erreur TypeScript) et montre comment lire le message d'erreur dans le terminal Metro ou Chrome DevTools.
- **TP guidés en autonomie supervisée (5 h)** : les apprenants travaillent sur leur propre branche Git (`git checkout -b semaine-03-navigation`). Un commit propre est exigé chaque vendredi avant l'heure d'évaluation.
- **Revue et évaluation (1 h)** : chaque vendredi à la dernière heure, QCM rapide (15 min) + démonstration éclair de 2 à 3 postes apprenants devant le groupe (30 min) + synthèse et questions ouvertes (15 min).

---

## 4. Articulation avec le projet parallèle « SantéLink » et l'équipe éditoriale

- Le calendrier global prévoit **Djelia les Mercredis et Vendredis (12 h)** et **SantéLink les Jeudis et Samedis (12 h)**. Si les mêmes apprenants suivent les deux parcours, veiller à bien distinguer les concepts **Mobile / NoSQL Firestore (Djelia)** des concepts **Web / SQL PostgreSQL (SantéLink)** — cette double compétence est un atout majeur.
- **Collecte éditoriale des contenus Djelia** : dès S1, rappeler aux responsables éditoriaux que la collecte des **50 contes, fables, proverbes et coutumes** et des **enregistrements audio de griots** doit avancer en parallèle (cf. [production-audios.md](../../docs/production-audios.md) et [audios-a-produire.csv](../../docs/audios-a-produire.csv)). En attendant les 50 audios définitifs, le cours enseigne comment utiliser l'audio réel de démonstration (`assets/audio/soundiatastory.mp3`) et le module de synthèse vocale de secours (`SpeechNarration.tsx`).

---

## 5. Convention Git recommandée pour les apprenants

Pour suivre facilement l'avancement hebdomadaire sur 12 semaines :

```bash
# Création d'une branche par semaine
git checkout -b s01-setup
# ... développement et tests ...
git add .
git commit -m "feat(s01): initialisation Expo et structure projet Djelia"
```

À la fin de chaque mois (S4, S8, S12), fusionner sur `main` et poser un tag de jalon (`v0.1-m1`, `v0.2-m2`, `v1.0-mvp`).
