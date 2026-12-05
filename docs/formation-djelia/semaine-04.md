# Semaine 4 — Firebase et modèle de données

> **Mois 1 (Jalon M1) :** Fondations, UI/UX & Socle Firebase  
> **Volume horaire :** 12 heures (Théorie : 3 h • Démo/Exercices : 3 h • TP : 5 h • Évaluation : 1 h)  
> **Livrable attendu (Calendrier) :** *Application connectée à Firebase et modèle de données*  
> **Références projet :** `src/config/firebase.ts`, `firestore.rules`, `firestore.indexes.json`, `scripts/seed-firestore.mjs`, `src/data/stories.ts`

---

## Objectifs pédagogiques

À l'issue de la Semaine 4 (clôture du Mois 1), chaque apprenant est capable de :
1. Modéliser une base de données **NoSQL Firestore** (collections, documents, relations par référence, dénormalisation maîtrisée) adaptée aux besoins de Djelia.
2. Créer et configurer un projet **Firebase** (plan Spark), activer Firestore et connecter l'application Expo en mode Singleton via `.env`.
3. Mettre en place une détection propre du **mode démo hors-ligne** (`isFirebaseConfigured`) pour que l'application reste utilisable sans clés configurées.
4. Écrire et comprendre les **règles de sécurité Firestore initiales** (`firestore.rules`) et alimenter la base avec le script de seed (`seed-firestore.mjs`).

---

## Planification des séances (12 h)

| Séance | Créneau | Durée | Activité |
| --- | --- | --- | --- |
| **Mercredi (6 h)** | 08h30 – 10h30 | 2 h 00 | **Cours théorique (partie 1)** : NoSQL orienté document vs SQL, modélisation `users`, `stories`, `favorites` |
| | 10h45 – 12h45 | 2 h 00 | **Démo & exercice guidé (partie 1)** : Création d'un projet Firebase Console, initialisation `src/config/firebase.ts` et variables `.env` |
| | 13h45 – 15h45 | 2 h 00 | **Travaux pratiques (démarrage)** : Création du projet Firebase personnel/équipe, configuration `.env` et connexion Firestore |
| **Vendredi (6 h)** | 08h30 – 09h30 | 1 h 00 | **Cours théorique (partie 2)** : Sécurité côté client vs côté serveur, règles Firestore (`firestore.rules`), principe du moindre privilège |
| | 09h45 – 10h45 | 1 h 00 | **Démo & exercice guidé (partie 2)** : Écriture de règles Firestore, test de lecture/écriture et exécution de `seed:dry` / `seed` |
| | 11h00 – 14h00 | 3 h 00 | **Travaux pratiques (finalisation)** : Modèle TypeScript complet, règles de sécurité, seed initial et test de lecture depuis l'app |
| | 14h15 – 15h15 | 1 h 00 | **Évaluation Mois 1 (Jalon M1)** : QCM S4 + vérification du livrable Mois 1 (Expo initialisé + navigation + connecté Firebase) |

---

## 1. Cours et explications théoriques (3 heures)

### 1.1 Modélisation NoSQL dans Cloud Firestore (1 h 15)
- **Document & Collection** :
  - Une **collection** regroupe des **documents** JSON typés (ex. `stories`, `users`, `favorites`).
  - Contrairement à PostgreSQL (tables rigides avec jointures `JOIN`), Firestore privilégie des lectures directes et rapides par document ou par requête filtrée sur une seule collection.
- **Modèle de données officiel Djelia** :

| Collection | Clé du document | Champs principaux | Rôle |
| --- | --- | --- | --- |
| `users` | `{uid}` (identifiant Firebase Auth) | `id`, `name`, `email`, `photoUrl`, `preferredLanguages[]`, `role` (`'user' \| 'admin' \| 'griot'`), `createdAt` | Profil privé de l'utilisateur |
| `stories` | `{storyId}` (ex. `'1'`, `'2'`…) | `title`, `category`, `region`, `ethnicGroup`, `content`, `imageUrl`, `audioUrl`, `likes`, `views` | Catalogue culturel public |
| `favorites` | **`{userId}_{storyId}`** | `userId`, `storyId`, `createdAt` | Lien utilisateur ↔ récit favori |

- **Astuce architecturale clé — Pourquoi l'ID déterministe `{userId}_{storyId}` ?**
  1. Garantit l'unicité d'un favori par utilisateur (impossible de créer deux fois le même favori même en cliquant vite deux fois).
  2. Permet d'ajouter (`setDoc`) ou supprimer (`deleteDoc`) directement à partir de `doc(db, 'favorites', `${userId}_${storyId}`)` **sans requête préalable**.
  3. Permet aux règles de sécurité Firestore de vérifier instantanément l'intégrité du document créé.

### 1.2 Variables d'environnement Expo & Initialisation Firebase (45 min)
- **Préfixe `EXPO_PUBLIC_*`** : Expo n'injecte dans le bundle mobile/web que les variables commençant par `EXPO_PUBLIC_`.
  - ⚠️ **Attention sécurité** : tout ce qui porte `EXPO_PUBLIC_` est **lisible dans le code client**. La clé API Firebase (`EXPO_PUBLIC_FIREBASE_API_KEY`) est conçue pour être publique (elle identifie le projet ; la vraie sécurité repose sur **Firebase Auth + Firestore Rules**). En revanche, une clé serveur (compte de service `serviceAccount.json` ou clé IA `GEMINI_API_KEY`) ne doit **jamais** porter `EXPO_PUBLIC_` ni être commitée !
- **Pattern Singleton dans `src/config/firebase.ts`** :
  - `getApps().length === 0 ? initializeApp(firebaseConfig) : getApp()` évite les crashs lors du rechargement à chaud (*Hot Reload* Metro).
  - Gestion cross-plateforme de la persistance Auth : `initializeAuth(app, { persistence: [browserLocalPersistence] })` sur Web, `getAuth(app)` sur mobile natif.
- **Stratégie « Mode Démo résilient » (`isFirebaseConfigured`)** :
  - Tant que `.env` contient des valeurs d'exemple (ou est absent), `isFirebaseConfigured` vaut `false` : l'application bascule sur le catalogue local (`src/data/stories.ts`) et le stockage local, évitant tout écran bloqué en formation.

### 1.3 Règles de sécurité Firestore (`firestore.rules`) (1 h)
- **Pourquoi les règles Firestore sont vitales ?** Puisque l'application cliente interroge directement Firestore avec une clé publique, **seules les règles côté serveur Firebase** protègent la base contre les lectures ou modifications malveillantes.
- **Règles du cahier des charges (§ 5.3) et du dépôt Djelia** :
  - `stories` : lecture publique (`allow read: if true;`), création/modification/suppression réservées aux administrateurs (`isAdmin()`).
  - `users/{userId}` : lecture limitée au propriétaire ou à l'admin (`isOwner(userId) || isAdmin()`), validation de format à l'écriture (`validProfile()` : `name` entre 2 et 80 caractères, `email` valide).
  - `favorites/{favoriteId}` : lecture/création/suppression limitées à l'utilisateur authentifié dont `request.auth.uid == userId`, avec vérification de la convention d'ID `favoriteId == request.resource.data.userId + '_' + request.resource.data.storyId`.
- **Conséquence pratique pour le seed initial** : l'application cliente ne pouvant pas écrire dans `stories` en tant que simple utilisateur, on utilise un **script Node.js d'administration** (`scripts/seed-firestore.mjs`) muni du SDK `firebase-admin` (clé de service hors dépôt) pour injecter les récits initiaux.

---

## 2. Démonstrations et exercices guidés (3 heures)

### 2.1 Démonstration A : Créer un projet Firebase et configurer `firebase.ts` (1 h 30)
1. Sur <https://console.firebase.google.com> : création d'un projet (plan **Spark** gratuit), ajout d'une application Web, récupération de la configuration SDK.
2. Activation de **Cloud Firestore** (démarrage en mode production).
3. Installation du SDK Firebase dans Expo :
   ```powershell
   npx expo install firebase
   ```
4. Création du fichier `.env` local (copie de `.env.example`) et écriture commentée de `src/config/firebase.ts` avec détection `isPlaceholder` et export de `app`, `auth`, `db`, `storage`, `isFirebaseConfigured`.

### 2.2 Exercice guidé B : Règles de sécurité et test de connexion Firestore (1 h 30)
Inspection et rédaction guidée de `firestore.rules` :

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAuthenticated() {
      return request.auth != null;
    }
    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }
    match /stories/{storyId} {
      allow read: if true;
      allow write: if false; // Temporaire avant création du rôle admin
    }
    match /users/{userId} {
      allow read, create, update: if isOwner(userId);
    }
  }
}
```

Puis démonstration de `npm run seed:dry` et `npm run seed` (ou insertion manuelle d'un premier document test dans la collection `stories` via la console Firebase) et lecture de ce document depuis l'application via `getDocs(collection(db, 'stories'))`.

---

## 3. Travaux pratiques et développement (5 heures)

### TP4.1 — Modélisation et configuration Firebase (2 h)
1. Créer un projet Firebase personnel (ou par binôme) et activer **Firestore**.
2. Configurer `.env` (vérifier qu'il est listé dans `.gitignore` !) et implémenter `src/config/firebase.ts` avec :
   - initialisation Singleton ;
   - export de `isFirebaseConfigured` ;
   - export de `app`, `auth`, `db`, `storage`.
3. Créer un script ou une vue de diagnostic affichant dans l'app (ou dans la console) :
   - si Firebase est configuré (`isFirebaseConfigured`) ;
   - le `projectId` actif ;
   - le nombre de documents lus depuis la collection `stories`.

### TP4.2 — Déploiement du modèle et règles de sécurité initiales (1 h 30)
1. Rédiger le fichier `firestore.rules` complet pour `users`, `stories`, `favorites` (avec les fonctions `isAuthenticated()`, `isOwner()`, `isAdmin()`, `validProfile()`).
2. Appliquer ces règles dans la console Firebase (onglet *Firestore Database → Règles*) ou via `firebase deploy --only firestore:rules`.
3. Alimenter la collection `stories` avec au moins 10 récits (soit via `scripts/seed-firestore.mjs` et une clé de service placée **hors du dépôt**, soit via un script d'import Node local).

### TP4.3 — Premier service de données hybride (Firestore + Fallback local) (1 h 30)
1. Créer `src/services/dataService.ts` avec la fonction `getStories()` :
   - si `isFirebaseConfigured`, lire `collection(db, 'stories')` avec un timeout de 8 secondes ;
   - si Firestore retourne des récits, les afficher ; sinon (ou si hors-ligne), basculer proprement sur `INITIAL_STORIES`.
2. Brancher `HomeScreen` sur `getStories()` avec un indicateur de source (`Firestore` ou `Catalogue local`).
3. **Défi bonus** : écrire un diagramme d'architecture et du modèle Firestore en Mermaid dans un fichier `docs/modele-donnees.md`.

### Critères d'acceptation du TP
- `.env` est **absent** de `git status` (protégé par `.gitignore`).
- L'application lit avec succès les récits depuis Firestore lorsque `.env` est renseigné, et ne plante pas si `.env` est vide (fallback local).
- Les règles `firestore.rules` interdisent l'écriture anonyme dans `stories` et `users`.
- Le livrable Mois 1 est prêt pour la revue de jalon.

---

## 4. Évaluation, révision et questions — Jalon Mois 1 (1 heure)

### 4.1 Quiz de contrôle (15 min — 6 questions)
1. **Quelle est la différence entre une clé `EXPO_PUBLIC_FIREBASE_API_KEY` et une clé `serviceAccount.json` ?**
   - *Réponse :* La première est publique et intégrée au code client ; la sécurité dépend des règles Firestore. La seconde est une clé d'administration serveur contournant toutes les règles : elle ne doit jamais être exposée côté client ni commitée sur Git.
2. **Pourquoi utilise-t-on le format d'identifiant `${userId}_${storyId}` pour la collection `favorites` ?**
   - *Réponse :* Pour garantir l'unicité d'un favori par couple utilisateur/récit et permettre une lecture/suppression directe en `O(1)` sans requête supplémentaire.
3. **À quoi sert `if (getApps().length === 0)` lors de l'initialisation Firebase ?**
   - *Réponse :* À implémenter le pattern Singleton afin d'éviter une erreur *« Firebase App named '[DEFAULT]' already exists »* lors du Fast Refresh d'Expo.
4. **Pourquoi le seed embarqué côté client échoue-t-il si `firestore.rules` protège correctement la collection `stories` ?**
   - *Réponse :* Parce que seuls les comptes ayant le rôle `admin` peuvent écrire dans `stories`. Un utilisateur standard (ou non connecté) se voit opposer un `permission-denied`.
5. **Comment garantir que l'application reste démontrable même en cas de coupure réseau en salle ?**
   - *Réponse :* Grâce à un fallback sur le catalogue local embarqué (`INITIAL_STORIES`) et à un timeout de requête.
6. **Dans `firestore.rules`, que signifie `request.auth != null` ?**
   - *Réponse :* Que l'utilisateur a fourni un jeton JWT Firebase Auth valide (utilisateur connecté).

### 4.2 Grille d'évaluation S4 & Validation du Jalon Mois 1 (/20 points)

| Critère | Points | Vérification |
| --- | --- | --- |
| Projet Firebase configuré et connecté sans fuite de secrets | 5 pts | `.env` ignoré, `firebase.ts` fonctionnel |
| Modèle NoSQL (`users`, `stories`, `favorites`) et types TS | 5 pts | Structure conforme au cahier |
| Règles de sécurité `firestore.rules` cohérentes | 5 pts | Lecture publique `stories`, écriture restreinte |
| Lecture de `stories` depuis Firestore avec repli local | 5 pts | Démo en direct + simulation coupure |
| **Total** | **20 pts** | **Validation du Jalon Mois 1 requise ≥ 12/20** |
