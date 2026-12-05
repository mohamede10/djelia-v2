# Semaine 1 — Cadrage et environnement mobile

> **Mois 1 :** Fondations, UI/UX & Socle Firebase  
> **Volume horaire :** 12 heures (Théorie : 3 h • Démo/Exercices : 3 h • TP : 5 h • Évaluation : 1 h)  
> **Livrable attendu (Calendrier) :** *Projet Expo initialisé et backlog priorisé*  
> **Références projet :** `public/docs/cahierdescharges.txt`, `package.json`, `app.json`, `README.md`

---

## Objectifs pédagogiques

À l'issue de la Semaine 1, chaque apprenant est capable de :
1. Expliquer la vision culturelle et technique du projet **Djelia** et distinguer le **périmètre MVP Phase 1** des fonctionnalités reportées en Phases 2 et 3.
2. Découper un cahier des charges en **User Stories** priorisées et organiser un backlog Agile (Scrum hebdomadaire).
3. Installer et vérifier l'environnement complet de développement mobile cross-plateforme (**Node.js 22.x**, **Git**, **VS Code**, **Expo**, **Expo Go**).
4. Initialiser un projet Expo TypeScript fonctionnel, le lancer sur **Web** et sur **smartphone via Expo Go**, et versionner le socle initial avec **Git**.

---

## Planification des séances (12 h)

| Séance | Créneau | Durée | Activité |
| --- | --- | --- | --- |
| **Mercredi (6 h)** | 08h30 – 10h30 | 2 h 00 | **Cours théorique (partie 1)** : Genèse de Djelia, lecture critique du cahier des charges, approche MVP & Scrum |
| | 10h45 – 12h45 | 2 h 00 | **Démo & exercice guidé (partie 1)** : Atelier de priorisation MoSCoW et rédaction de User Stories |
| | 13h45 – 15h45 | 2 h 00 | **Travaux pratiques (démarrage)** : Installation Node.js, Git, VS Code et création du backlog Djelia |
| **Vendredi (6 h)** | 08h30 – 09h30 | 1 h 00 | **Cours théorique (partie 2)** : Écosystème React Native & Expo (Metro, Expo Go, Web/Android/iOS) |
| | 09h45 – 10h45 | 1 h 00 | **Démo & exercice guidé (partie 2)** : Initialisation d'un projet Expo, inspection de `app.json` et `package.json` |
| | 11h00 – 14h00 | 3 h 00 | **Travaux pratiques (finalisation)** : Initialisation du projet Expo Djelia, premier écran, test Expo Go & premier commit Git |
| | 14h15 – 15h15 | 1 h 00 | **Évaluation, révision et questions** : QCM de contrôle, vérification des postes et revue du backlog |

---

## 1. Cours et explications théoriques (3 heures)

### 1.1 Présentation du projet Djelia et analyse du cahier des charges (1 h)
- **Identité du projet** : Djelia (*« Djeli »* = griot, gardien de la mémoire orale + *IA*) est une application dédiée à la préservation et à la valorisation de la culture africaine, en commençant par la Guinée (Contes, Fables, Proverbes, Coutumes, langues nationales).
- **Problématiques adressées** (§ 1.2 du cahier des charges) :
  1. Disparition progressive des savoirs oraux sans transmission numérique.
  2. Déconnexion des jeunes générations vis-à-vis de leur héritage culturel.
  3. Absence de bibliothèque centralisée classée par région et ethnie (Kankan, Labé, Kindia, Nzérékoré, Conakry ; Mandingue, Peul, Soussou, etc.).
  4. Barrière linguistique et manque de visibilité des talents culturels.
- **Comprendre la logique MVP (Minimum Viable Product)** :
  Un MVP n'est pas un produit « bâclé », c'est la **version minimale utile et fiable** permettant de valider l'usage auprès de 10 utilisateurs pilotes et de convaincre des partenaires institutionnels.
  - **Inclus dans le MVP Phase 1 (objet des 12 semaines)** :
    - Authentification (Email/Mot de passe + OAuth Google/Facebook + Reset Password + Splash/Onboarding).
    - Bibliothèque Vivante (≥ 50 contenus : contes, proverbes, coutumes ; pagination par 20 ; pull-to-refresh).
    - Recherche et filtrage multi-critères (mot-clé, catégorie, région, ethnie).
    - Fiche détail + Lecteur audio intégré (`expo-av` + narration vocale de secours).
    - Favoris persistants + Profil utilisateur (nom, photo, langues préférées).
    - Exigences transverses : chargement fluide, sécurité Firestore, accessibilité WCAG AA, mode hors-ligne.
  - **Reporté hors périmètre MVP (Phases 2/3)** :
    - *DjeliBot* (IA conversationnelle), *apprentissage interactif avancé des langues*, *Marketplace transactionnelle*. *(Note formateur : expliquer que certains de ces modules existent déjà en maquettes/bonus dans le dépôt de référence `Dje-lia`, mais que la formation suit rigoureusement la maîtrise du cœur MVP).*

### 1.2 Méthodologie Agile, Backlog et priorisation (1 h)
- **User Story** : format standard `En tant que [rôle], je peux [action] afin de [bénéfice]`.
  - *Exemple Djelia :* « En tant que jeune utilisateur à Conakry, je peux écouter la narration audio d'un conte du Fouta-Djallon afin de découvrir mon patrimoine même sans lire longuement. »
- **Critères INVEST** : Indépendante, Négociable, porteuse de Valeur, Estimable, Suffisamment petite (*Small*), Testable.
- **Priorisation MoSCoW** :
  - **M (Must have)** : indispensable au MVP (Auth email, liste des 50 récits, fiche récit, lecteur audio, favoris).
  - **S (Should have)** : important mais contournable temporairement (OAuth Google/Facebook, cache hors-ligne avancé).
  - **C (Could have)** : bonus confort (animations splash, synthèse vocale de secours).
  - **W (Won't have now)** : Phases 2/3 (paiement marketplace, entraînement modèle IA).
- **Rituels sur 12 semaines** : sprints hebdomadaires (Mercredi → Vendredi), revue de sprint chaque vendredi (1 h d'évaluation), suivi sur tableau Kanban (À faire / En cours / En revue / Validé) et gestion de version Git.

### 1.3 Architecture mobile cross-plateforme : React Native & Expo (1 h)
- **Pourquoi cross-plateforme ?** Une seule base de code TypeScript/React génère une application **Android (APK/AAB)**, **iOS (IPA)** et **Web (`dist/`)**.
- **Comment fonctionne React Native ?**
  - Contrairement à un site web emballé (WebView), React Native traduit `<View>`, `<Text>`, `<TouchableOpacity>` en **composants natifs réels** du téléphone (`UIView` sur iOS, `android.view.View` sur Android).
- **Rôle d'Expo (SDK 54)** :
  - Fournit des API natives prêtes à l'emploi (`expo-av`, `expo-image-picker`, `expo-secure-store`, `expo-auth-session`, `expo-font`).
  - **Metro Bundler** : serveur local qui compile le code JS/TS à la volée et l'envoie vers **Expo Go** (application compagnon sur smartphone) ou le navigateur web.
  - **EAS (Expo Application Services)** : service cloud pour générer les fichiers `.apk` et `.ipa` sans avoir besoin d'un Mac pour Android ni d'installer Android Studio complet dès la Semaine 1.
- **Architecture 3 couches du projet Djelia** :
  1. **Présentation** : application mobile Expo (écrans, composants, navigation, contexte React).
  2. **Métier / Services** : services TypeScript (`authService`, `dataService`, `storageService`, `avatarService`) + règles de validation.
  3. **Données & Cloud** : Firebase (`Auth`, `Firestore`, `Storage`) avec filet de sécurité local (`AsyncStorage` / `SecureStore`).

---

## 2. Démonstrations et exercices guidés (3 heures)

### 2.1 Exercice guidé A : Découpage du cahier des charges en Backlog (1 h 30)
Le formateur projette le tableau du cahier des charges et anime avec la classe la construction d'un backlog structuré de 15 User Stories couvrant les 3 modules du MVP :
- **Epic 1 — Authentification** (US-01 à US-04 : Inscription, Connexion, Reset mot de passe, OAuth).
- **Epic 2 — Bibliothèque Vivante & Recherche** (US-05 à US-10 : Liste des récits, filtres région/ethnie/catégorie, recherche par mot-clé, pagination 20, détail récit, lecteur audio).
- **Epic 3 — Favoris & Profil** (US-11 à US-15 : Ajout/retrait favoris, écran favoris, affichage profil, modification nom/langues/photo, déconnexion).

Pour chaque US, la classe associe : **Priorité MoSCoW**, **Critère d'acceptation mesurable**, **Semaine cible (S4 à S10)**.

### 2.2 Démonstration B : Chaîne d'outils & Anatomie d'un projet Expo (1 h 30)
Commandes exécutées en direct par le formateur et expliquées ligne par ligne :

```powershell
# 1. Vérifier les versions installées
node -v        # Attendu : v22.x.x
npm -v         # Attendu : >= 10.x
git --version

# 2. Configurer Git (si première installation)
git config --global user.name "Prenom Nom"
git config --global user.email "prenom.nom@exemple.com"

# 3. Créer un projet Expo TypeScript vierge
npx create-expo-app@latest djelia-app --template blank-typescript
cd djelia-app

# 4. Lancer le serveur de développement Metro
npx expo start
```

**Points inspectés en direct dans le projet généré (comparaison avec `Dje-lia/`) :**
- `package.json` : section `"scripts"` (`start`, `android`, `ios`, `web`, `test`), `"dependencies"`, `"devDependencies"`.
- `app.json` : clé `"expo"` (`name`, `slug`, `scheme: "djelia"`, `ios.bundleIdentifier`, `android.package`, `web`, `plugins`).
- `tsconfig.json` : vérification du mode `"strict": true`.
- `.gitignore` : pourquoi `node_modules/`, `.env`, `.expo/`, `serviceAccount*.json` ne doivent **jamais** être envoyés sur GitHub.
- Démonstration du scan du QR Code avec **Expo Go** (iOS/Android) et ouverture du mode Web (`w` dans le terminal Metro).

---

## 3. Travaux pratiques et développement (5 heures)

### TP1.1 — Préparation de l'environnement de travail (2 h)
Chaque apprenant réalise et fait vérifier :
1. Installation de **Node.js 22.x**, **Git**, **VS Code** et **Expo Go** sur son smartphone.
2. Création d'un compte GitHub (si absent) et configuration de l'authentification Git.
3. Création d'un tableau Kanban (Trello, GitHub Projects ou fichier `BACKLOG.md`) contenant les **15 User Stories MVP** classées par priorité MoSCoW et associées aux semaines S4–S10.

### TP1.2 — Initialisation du projet Expo « Djelia » (2 h)
1. Créer le projet `djelia-app` avec le template TypeScript (`blank-typescript`).
2. Configurer `app.json` avec les métadonnées Djelia :
   - `name`: `"Djelia"`
   - `slug`: `"djelia"`
   - `scheme`: `"djelia"`
   - `version`: `"1.0.0"`
   - `description`: `"Djelia, la mémoire africaine à l'ère du numérique"`
   - `android.package`: `"com.djelia.app"`, `ios.bundleIdentifier`: `"com.djelia.app"`
3. Modifier `App.tsx` pour afficher un écran d'accueil minimal aux couleurs du projet :
   - Titre : **DJELIA**
   - Sous-titre : *La mémoire africaine à l'ère du numérique*
   - Un badge affichant l'environnement courant (`Platform.OS` : `web`, `android` ou `ios`).
4. Vérifier que l'écran s'affiche **à la fois** dans le navigateur (`npm run web`) et sur **Expo Go**.

### TP1.3 — Structuration initiale & Premier commit Git (1 h)
1. Créer les dossiers vides de l'architecture cible avec un fichier `.gitkeep` (ou `README` de dossier) :
   `src/config/`, `src/screens/`, `src/components/`, `src/services/`, `src/navigation/`, `src/store/`, `src/data/`.
2. Créer `.env.example` documentant les futures variables Firebase et OAuth (sans valeurs secrètes).
3. Initialiser Git, ajouter un `.gitignore` complet et réaliser le premier commit propre :
   `git commit -m "chore(s01): initialisation projet Expo Djelia et backlog MVP"`
4. **Défi bonus (apprenants rapides)** : créer le dépôt distant sur GitHub, pousser la branche `main`, puis créer la branche `s02-react-fondamentaux`.

### Critères d'acceptation du TP
- `node -v` retourne `v22.x`.
- `npx tsc --noEmit` passe sans erreur.
- L'application démarre avec `npx expo start` et s'affiche sur au moins 2 cibles (Web + Expo Go ou émulateur).
- Aucun fichier `node_modules` ou `.env` suivi par Git (`git status` propre).
- `BACKLOG.md` (ou lien tableau) contient les User Stories priorisées du MVP.

---

## 4. Évaluation, révision et questions (1 heure)

### 4.1 Quiz de contrôle (15 min — 6 questions)
1. **Quelle différence fondamentale existe entre une WebView et React Native ?**
   - *Réponse :* React Native rend de vrais composants natifs (iOS/Android) pilotés par JavaScript, là où une WebView affiche simplement une page HTML/CSS dans un navigateur embarqué.
2. **Citez les 4 fonctionnalités cœurs du MVP Phase 1 de Djelia et 2 fonctionnalités reportées en Phase 2/3.**
   - *Réponse :* MVP : Authentification, Bibliothèque Vivante (avec recherche/filtres), Lecteur audio, Favoris & Profil. Reportées : DjeliBot IA, apprentissage interactif avancé des langues, Marketplace culturelle transactionnelle.
3. **À quoi sert le fichier `app.json` dans un projet Expo ?**
   - *Réponse :* Il centralise la configuration native et web de l'application (nom, slug, scheme d'URL, identifiants `bundleIdentifier` iOS / `package` Android, icône, splash screen, plugins natifs).
4. **Pourquoi le fichier `.env` contenant des clés privées ne doit-il jamais être commité dans Git ?**
   - *Réponse :* Pour éviter de divulguer des identifiants sensibles dans l'historique public/partagé du dépôt. On commite uniquement `.env.example` avec des clés vides.
5. **Que signifie l'acronyme MVP et quel est l'indicateur quantitatif minimum de contenus fixé par le cahier des charges Djelia ?**
   - *Réponse :* Minimum Viable Product ; minimum **50 contenus culturels** (contes, proverbes, coutumes).
6. **Quel outil permet de tester immédiatement l'application sur téléphone sans compiler un APK ?**
   - *Réponse :* **Expo Go** (via le serveur local Metro lancé par `npx expo start`).

### 4.2 Grille d'évaluation du livrable S1 (/20 points)

| Critère | Points | Vérification |
| --- | --- | --- |
| Environnement opérationnel (Node 22, Git, VS Code, Expo) | 5 pts | Versions vérifiées sur le poste |
| Projet Expo TypeScript initialisé et configuré (`app.json`) | 5 pts | `npx tsc --noEmit` sans erreur |
| Affichage réussi sur Web ET smartphone (Expo Go) | 4 pts | Démonstration directe au formateur |
| Backlog MVP priorisé (MoSCoW + User Stories) | 4 pts | Document complet et cohérent avec S4–S10 |
| Dépôt Git propre (`.gitignore` + message de commit conventionnel) | 2 pts | `git log -1` et `git status` |
| **Total** | **20 pts** | Validation requise ≥ 12/20 |

### 4.3 Préparation de la Semaine 2
- Demander aux apprenants de réfléchir à un premier exemple de **fiche de conte guinéen** (titre, région, ethnie, catégorie, court résumé) qui servira de donnée de test dès la Semaine 2.
