# Évaluations mensuelles et grille de soutenance finale — DJELIA

> **Référence calendrier :** Section 5 — *Évaluation et jalons mensuels*  
> **Référence cahier des charges :** Section 9 — *Critères de validation et recette*

Ce document fournit au formateur et aux responsables du projet Djelia les grilles officielles de validation à la fin de chaque mois (**S4**, **S8**, **S12**) ainsi que la fiche d'évaluation de la soutenance finale du MVP.

---

## 1. Synthèse des jalons mensuels (Calendrier officiel)

| Période | Objectif d'évaluation | Livrable / Jalon attendu (Djelia) | Seuil de validation |
| --- | --- | --- | --- |
| **Mois 1** (S1 à S4 — 48 h) | Compréhension du cahier des charges, modélisation, maquettes et configuration des environnements | **Projet Expo initialisé et connecté à Firebase** | ≥ 12 / 20 |
| **Mois 2** (S5 à S8 — 48 h) | Authentification, API/services, gestion des données et avancement des modules métier | **Authentification et bibliothèque avec recherche** | ≥ 12 / 20 |
| **Mois 3** (S9 à S12 — 48 h) | Intégration, qualité, sécurité, tests et présentation des solutions | **Audio, favoris, profil et MVP** | ≥ 14 / 20 |

---

## 2. Grille d'évaluation — Jalon Mois 1 (Fin Semaine 4)

**Apprenant / Binôme :** __________________________________ **Date :** ____/____/2026

| Domaine évalué | Critères observables | Barème | Note |
| --- | --- | --- | --- |
| **Cadrage & Git** | Backlog MVP priorisé (MoSCoW), dépôt Git propre, `.env` exclu du suivi | / 3 | |
| **Maîtrise React / TS** | Typage strict (`Story`), composants réutilisables (`StoryCard`, `ScreenHeader`, `EmptyState`), `tsc --noEmit` vert | / 4 | |
| **UI/UX & Navigation** | Wireframes des écrans cœurs, Design System (`colors.ts`, Playfair/Poppins), Tabs + Stack imbriqués | / 5 | |
| **Firebase & Modèle** | Projet Firebase configuré, collections `users` / `stories` / `favorites`, `firestore.rules` initiales, fallback local fonctionnel | / 5 | |
| **Évaluation théorique** | Moyenne des quiz hebdomadaires S1 à S4 | / 3 | |
| **TOTAL MOIS 1** | | **/ 20** | |

**Décision Jalon M1 :** ☐ Validé  ☐ Validé avec réserves (remédiation en S5)  ☐ Non validé

---

## 3. Grille d'évaluation — Jalon Mois 2 (Fin Semaine 8)

**Apprenant / Binôme :** __________________________________ **Date :** ____/____/2026

| Domaine évalué | Critères observables | Barème | Note |
| --- | --- | --- | --- |
| **Authentification principale** | Inscription (Auth + Firestore `users`), connexion, reset mot de passe, persistance de session, Splash & Onboarding persisté | / 5 | |
| **Sécurité & OAuth** | Validation forte (8 car., majuscule, chiffre, spécial), messages français, `SecureStore`, intégration `expo-auth-session` | / 4 | |
| **Bibliothèque Vivante** | 50 récits structurés, `FlatList` paginée (20/page), `expo-image` avec cache et fallback, `RefreshControl`, mode hors-ligne (`AsyncStorage` + bannière) | / 6 | |
| **Recherche & Filtres** | Normalisation (casse/accents/pluriels), cumul Catégorie/Région/Ethnie, debounce 500 ms, `firestore.indexes.json` | / 3 | |
| **Tests & Théorie** | Tests Jest recherche/auth verts + quiz S5 à S8 | / 2 | |
| **TOTAL MOIS 2** | | **/ 20** | |

**Décision Jalon M2 :** ☐ Validé  ☐ Validé avec réserves  ☐ Non validé

---

## 4. Grille d'évaluation — Jalon Mois 3 & Soutenance Finale MVP (Fin Semaine 12)

### 4.1 Checklist technique obligatoire avant soutenance

| Contrôle | Commande / Vérification | Statut |
| --- | --- | --- |
| Compilation TypeScript stricte | `npx tsc --noEmit` → 0 erreur | ☐ OK |
| Qualité statique ESLint | `npm run lint` → 0 erreur | ☐ OK |
| Suite de tests unitaires | `npm test` → 100 % passants | ☐ OK |
| Build Web de démonstration | `npm run build` → dossier `dist/` généré | ☐ OK |
| Vérification variables | `npm run check:config` | ☐ OK |
| Sécurité dépôt Git | Aucun secret ni `serviceAccount*.json` commité | ☐ OK |

### 4.2 Grille de soutenance finale devant jury / responsables (/20 points)

**Apprenant / Équipe :** __________________________________ **Date :** ____/____/2026

| Axe d'évaluation | Critères détaillés | Barème | Note |
| --- | --- | --- | --- |
| **1. Parcours fonctionnel complet (Live Demo)** | Splash/Onboarding → Auth → Bibliothèque → Filtres/Recherche → Détail & Audio (`expo-av` + `SpeechNarration`) → Favoris persistants → Profil (nom, langues, photo) → Déconnexion → Mode hors-ligne | / 7 | |
| **2. Qualité technique & Sécurité** | Architecture modulaire, nettoyage mémoire audio (`unloadAsync`), `ErrorBoundary`, règles `firestore.rules` & `storage.rules` cohérentes | / 4 | |
| **3. Accessibilité & Performance** | Score Lighthouse / contrastes WCAG AA, rôles et libellés TalkBack/VoiceOver, pagination 20, temps de réponse fluide | / 3 | |
| **4. Recette & Documentation** | Protocole tests pilotes rempli (`grille-tests-utilisateurs.csv`), rapport d'anomalies S11 corrigé, `README.md` et procédure EAS Build prêts | / 3 | |
| **5. Expression, clarté & réponses au jury** | Maîtrise du pitch (7 min), capacité à justifier les choix d'architecture et expliquer les perspectives Phase 2/3 | / 3 | |
| **TOTAL SOUTENANCE FINALE** | | **/ 20** | |

### 4.3 Scénario de démonstration chronométré (7 minutes)

1. **0:00 – 1:00 | Contexte & Vision** : Rappel du problème culturel en Guinée, nom Djelia (*Djeli + IA*), périmètre MVP Phase 1.
2. **1:00 – 2:00 | Entrée & Authentification** : Présentation rapide Splash/Onboarding, connexion avec persistance et gestion d'erreurs.
3. **2:00 – 3:30 | Bibliothèque Vivante & Recherche** : Récit du jour, totems de catégories, recherche tolérante sans accents (ex. `labe`), filtres région/ethnie, pagination.
4. **3:30 – 4:45 | Détail & Audio** : Ouverture du conte *Soundiata Keïta* (lecture MP3, waveform, `±10 s`, vitesse), puis démonstration de la narration vocale de secours sur un autre récit.
5. **4:45 – 5:45 | Favoris, Profil & Hors-ligne** : Ajout d'un favori, consultation dans `Mes Favoris`, modification du profil/langues/photo, puis coupure réseau démontrant la bannière et la consultation en cache.
6. **5:45 – 7:00 | Bilan technique, Recette & Suite** : Tests Jest, règles Firebase, préparation EAS Build, résultats des tests pilotes et ouverture Phase 2/3 (collecte complète des 50 audios de griots, Marketplace, Langues, DjeliBot).

---

## 5. Attestation de fin de formation (Modèle)

À l'issue des **12 semaines (144 heures)** prévues au calendrier du projet **DJELIA**, l'équipe de formation valide :
- **Moyenne générale (M1 25 % + M2 30 % + M3/Soutenance 45 %) :** ______ / 20
- **Statut final :** ☐ MVP validé & formation certifiée  ☐ Validation conditionnée à la finalisation des points suivants : _______________________________________________

| Pour l'équipe de formation | Pour les responsables du projet Djelia |
| --- | --- |
| Nom : Mohamed Kolomba Camara | Nom : ____________________________________ |
| Date & Signature : _________________________ | Date & Signature : _________________________ |
