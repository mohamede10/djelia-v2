# Semaine 12 — Recette, builds et présentation

> **Mois 3 (Jalon M3 & Soutenance finale) :** Audio, Profil, Qualité & Recette MVP  
> **Volume horaire :** 12 heures (Théorie : 3 h • Démo/Exercices : 3 h • TP : 5 h • Évaluation : 1 h)  
> **Livrable attendu (Calendrier) :** *MVP de démonstration, code et documentation*  
> **Références projet :** `eas.json`, `app.json`, `vercel.json`, `README.md`, `docs/builds-mobiles.md`, `docs/protocole-tests-utilisateurs.md`, `docs/grille-tests-utilisateurs.csv`, `docs/conformite-cahier-des-charges.md`

---

## Objectifs pédagogiques

À l'issue de la Semaine 12 (clôture du programme de 144 heures), chaque apprenant est capable de :
1. Conduire des **tests pilotes utilisateurs** selon un protocole rigoureux, mesurer la satisfaction (objectif ≥ 4/5) et corriger les dernières anomalies bloquantes.
2. Préparer et comprendre la chaîne de **déploiement Web** et de **builds mobiles (EAS Build Android APK/AAB et iOS IPA)** ainsi que la mise en production des règles et index Firebase.
3. Livrer une **documentation technique complète et honnête** (README, architecture, guide de déploiement, bilan de conformité au cahier des charges).
4. Présenter et défendre le **MVP fonctionnel de Djelia** lors d'une démonstration professionnelle devant un jury / des partenaires institutionnels.

---

## Planification des séances (12 h)

| Séance | Créneau | Durée | Activité |
| --- | --- | --- | --- |
| **Mercredi (6 h)** | 08h30 – 10h30 | 2 h 00 | **Cours théorique (partie 1)** : Protocole de recette utilisateur, déploiement Firebase Rules/Indexes, EAS Build (Android/iOS) & Web |
| | 10h45 – 12h45 | 2 h 00 | **Démo & exercice guidé (partie 1)** : Configuration `eas.json`, variables EAS, `npm run build` (Web) et simulation d'une session de test pilote |
| | 13h45 – 15h45 | 2 h 00 | **Travaux pratiques (démarrage)** : Correction des anomalies S11 + exécution des tests pilotes (grille CSV) |
| **Vendredi (6 h)** | 08h30 – 09h30 | 1 h 00 | **Cours théorique (partie 2)** : Art du pitch technique & démonstration produit (scénario de démo, gestion des imprévus, roadmap Phase 2/3) |
| | 09h45 – 10h45 | 1 h 00 | **Démo & exercice guidé (partie 2)** : Répétition du script de démonstration MVP & checklist finale de livraison (`check:config`, `test`, `build`) |
| | 11h00 – 14h00 | 3 h 00 | **Travaux pratiques (finalisation)** : Gel du code (`v1.0-mvp`), finalisation `README.md` / documentation, build APK/Web selon comptes dispos |
| | 14h15 – 15h15 | 1 h 00 | **Soutenance & Évaluation finale (Jalon M3)** : Démonstration live du MVP Djelia devant formateurs/responsables & bilan des 12 semaines |

---

## 1. Cours et explications théoriques (3 heures)

### 1.1 Recette utilisateur et critères d'acceptation (§ 9.3 et § 9.4 du cahier) (1 h)
- **Pourquoi faire tester par des personnes externes ?** Un développeur connaît « le chemin heureux » et contourne inconsciemment les frictions.
- **Protocole Djelia (`docs/protocole-tests-utilisateurs.md`)** :
  - Panel cible de **10 testeurs** variés (jeunes urbains 18–25 ans, enseignants/bibliothécaires, seniors 45+, personne utilisant un lecteur d'écran, smartphone Android d'entrée de gamme en 3G, diaspora).
  - **Session de 45 min** : Accueil (5 min — « on teste l'app, pas la personne ») → **8 tâches guidées T1–T8** (25 min) → Entretien ouvert (10 min) → Questionnaire 8 affirmations sur 5 points (5 min).
  - **Cible de validation** : **0 bug bloquant** et note moyenne de satisfaction **≥ 4 / 5** (aucune question < 3,5/5).

### 1.2 Déploiement Cloud, Web et Builds Mobiles EAS (`eas.json`) (1 h 15)
- **Déploiement de la configuration Firebase** :
  ```bash
  firebase login
  firebase use <project-id>
  firebase deploy --only firestore:rules,firestore:indexes,storage
  ```
- **Déploiement Web (`npm run build` → `dist/`)** :
  - `expo export --platform web --clear` génère le site statique dans `dist/`.
  - Hébergement sur **Vercel** (`vercel.json` avec réécriture SPA `/(.*) → /index.html` pour éviter les 404 au rechargement), **Firebase Hosting** ou **Netlify**.
  - Rappel critique : les variables `EXPO_PUBLIC_*` sont intégrées **au moment du build** ; toute modification dans Vercel ou EAS exige un **redéploiement**.
- **Builds mobiles Android / iOS avec Expo Application Services (EAS)** (`docs/builds-mobiles.md`) :
  - `eas.json` définit 3 profils :
    1. `development` → client interne de dev (APK)
    2. `preview` → distribution interne directe aux testeurs (**APK Android** installable sans Play Store)
    3. `production` → publication sur les stores (**AAB Android** pour Google Play + **IPA iOS** via TestFlight / App Store Connect, avec `autoIncrement: true`).
  - **Prérequis externes à anticiper** :
    - Compte Expo gratuit (Android APK/AAB possible sans Mac !) ;
    - Compte Google Play Console (25 $ une fois) pour publication publique ;
    - Compte Apple Developer (99 $/an) pour signer l'IPA / TestFlight iOS ;
    - Récupération des empreintes **SHA-1 / SHA-256** du keystore Android (`eas credentials --platform android`) pour finaliser OAuth Google/Facebook en production.

### 1.3 Documentation finale, conformité et préparation de la démo (45 min)
- **Dossier de livraison complet (§ 11 du cahier)** :
  1. Application démontrable (Web déployé + APK `preview` / Expo Go / préparation iOS selon comptes disponibles) ;
  2. Code source propre sur GitHub (historique des commits de S1 à S12) ;
  3. Documentation technique (`README.md`, `docs/conformite-cahier-des-charges.md`, guides OAuth/Builds/Audios) ;
  4. Corpus culturel initial (50 récits + plan de production des audios `docs/audios-a-produire.csv`) ;
  5. Rapport de tests utilisateurs (`docs/grille-tests-utilisateurs.csv` + synthèse).
- **Ouverture post-MVP (Phases 2 & 3 du cahier)** : présenter clairement ce qui relève de la suite du projet (collecte des 49 audios de griots restants, Marketplace artisanale, module d'apprentissage des langues locales, **DjeliBot** IA conversationnelle — que certains apprenants peuvent découvrir en ouverture sur le dépôt `Dje-lia`).

---

## 2. Démonstrations et exercices guidés (3 heures)

### 2.1 Démonstration A : Préflight qualité, build Web & préparation EAS (1 h 30)
Exécution en direct de la checklist de pré-livraison :
```powershell
npm run check:config
npx tsc --noEmit
npm run lint
npm test
npm run build
```
Puis revue guidée de `eas.json`, `app.json` (`bundleIdentifier`, `package`, `scheme`, `plugins`), et simulation des commandes EAS (`eas login`, `eas init`, `eas build --platform android --profile preview`) selon les comptes disponibles en salle.

### 2.2 Exercice guidé B : Jeu de rôle « Test utilisateur » & répétition du pitch (1 h 30)
1. **Simulation de test pilote (45 min)** : un apprenant joue le rôle d'un testeur non technique (ex. enseignant ou senior) et réalise les tâches T1 à T8 sur l'application d'un autre binôme, tandis qu'un observateur chronomètre et remplit `docs/grille-tests-utilisateurs.csv` **sans intervenir** !
2. **Structure du pitch de 7 minutes (45 min)** :
   - Minute 1 : Le problème culturel & la vision Djelia (*« Djeli » + IA, lauréat Hackathon Ansuten*).
   - Minutes 2–5 : **Démonstration live fluide** (Splash → Onboarding/Connexion → Bibliothèque Vivante → Filtres région/ethnie → Écoute audio → Favori → Profil → Test mode hors-ligne).
   - Minute 6 : Architecture technique, sécurité Firebase, tests & métriques qualité.
   - Minute 7 : Bilan des résultats pilotes et perspectives Phase 2/3.

---

## 3. Travaux pratiques et développement (5 heures)

### TP12.1 — Corrections issues de S11 & campagne de tests pilotes (2 h)
1. Résoudre toutes les anomalies **bloquantes** et **majeures** identifiées dans le rapport S11.
2. Faire passer le protocole de test (`docs/protocole-tests-utilisateurs.md`) auprès d'au moins 3 à 5 testeurs disponibles (camarades d'autres groupes, encadrants ou testeurs externes) en consignant temps, blocages et notes dans `grille-tests-utilisateurs.csv`.
3. Rédiger une courte synthèse : moyenne obtenue, 3 principaux points d'amélioration identifiés.

### TP12.2 — Build de démonstration & gel de la documentation (2 h)
1. Vérifier que tous les checks passent après les ultimes corrections : `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`.
2. Si un compte Expo EAS est configuré : lancer `eas build --platform android --profile preview` pour générer l'APK installable (ou valider le déploiement Web statique `dist/` + lancement Expo Go).
3. Mettre à jour `README.md` avec :
   - instructions d'installation et variables `.env` ;
   - architecture du projet et commandes ;
   - état d'avancement honnête et limites connues (ex. prérequis externes OAuth prod, 49 audios en cours de production).
4. Effectuer le commit et le tag final :
   ```bash
   git add .
   git commit -m "release(s12): MVP Djelia v1.0 pret pour demonstration"
   git tag v1.0-mvp
   ```

### TP12.3 — Préparation du support de soutenance (1 h)
Préparer un support court (5 à 7 diapositives ou fiche de présentation) + un jeu de comptes/données de démo vérifié (e-mail de test déjà créé, récit audio prêt à jouer, scénario hors-ligne préparé).

### Critères d'acceptation du TP
- Zéro erreur `tsc`, `lint` ou `jest` après les dernières corrections.
- Build Web (`dist/`) généré sans erreur (et APK `preview` lancé si compte EAS disponible).
- Documentation `README.md` et synthèse de recette complètes.
- Application démontrable de bout en bout sans crash devant le jury.

---

## 4. Évaluation, révision et Soutenance finale — Jalon Mois 3 (1 heure)

### 4.1 Quiz de validation finale (15 min — 6 questions)
1. **Quelle est la différence entre un build Android `preview` (APK) et un build `production` (AAB) dans `eas.json` ?**
   - *Réponse :* L'APK (`preview`) s'installe directement sur un téléphone Android pour les tests/recette ; l'AAB (*Android App Bundle*, `production`) est le format optimisé exigé pour soumettre l'application sur le Google Play Store.
2. **Si je modifie une variable `EXPO_PUBLIC_FIREBASE_API_KEY` dans Vercel ou EAS, pourquoi dois-je impérativement relancer un build/déploiement ?**
   - *Réponse :* Parce qu'Expo intègre les variables `EXPO_PUBLIC_*` de manière statique dans le bundle JavaScript **au moment du build**, pas dynamiquement à l'exécution.
3. **À quoi sert la règle de réécriture `"source": "/(.*)", "destination": "/index.html"` dans `vercel.json` ?**
   - *Réponse :* Pour une Single Page Application (SPA), elle évite une erreur 404 lorsqu'un utilisateur actualise une route interne dans son navigateur.
4. **Quel est l'objectif de satisfaction et de défauts bloquants fixé par le § 9 du cahier des charges pour la recette utilisateur ?**
   - *Réponse :* **0 bug bloquant** et une note moyenne de satisfaction **≥ 4 / 5** sur un panel de 10 testeurs.
5. **Pourquoi la clé `GEMINI_API_KEY` (ou une clé de compte de service Firebase) ne doit-elle jamais être configurée dans les variables d'environnement EAS côté client ?**
   - *Réponse :* Parce qu'EAS embarque les variables publiques dans le binaire distribué aux utilisateurs ; toute clé secrète doit rester exclusivement côté serveur (Vercel serverless, Cloud Functions ou poste d'administration).
6. **Citez les 3 étapes à vérifier systématiquement après déploiement des `firestore.rules` durcies en production.**
   - *Réponse :* Tester de bout en bout l'inscription/création de profil, la connexion, et l'ajout/suppression d'un favori avec un compte utilisateur réel.

### 4.2 Soutenance & Grille d'évaluation finale du MVP (45 min)
Voir le détail complet des grilles mensuelles et du jury de soutenance dans [evaluations-mensuelles.md](evaluations-mensuelles.md).

> **Félicitations !** À l'issue de la Semaine 12, l'équipe dispose des compétences complètes Expo / React Native / TypeScript / Firebase et d'un **MVP Djelia fonctionnel, testé, documenté et prêt à être présenté aux partenaires et investisseurs**.
