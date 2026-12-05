# Semaine 9 — Détail des contenus et audio

> **Mois 3 :** Audio, Profil, Qualité & Recette MVP  
> **Volume horaire :** 12 heures (Théorie : 3 h • Démo/Exercices : 3 h • TP : 5 h • Évaluation : 1 h)  
> **Livrable attendu (Calendrier) :** *Lecture des contenus et narration audio*  
> **Références projet :** `src/screens/home/StoryDetailScreen.tsx`, `src/components/audio/AudioPlayer.tsx`, `src/components/audio/SpeechNarration.tsx`, `assets/audio/soundiatastory.mp3`, `docs/production-audios.md`

---

## Objectifs pédagogiques

À l'issue de la Semaine 9, chaque apprenant est capable de :
1. Concevoir l'écran éditorial **`StoryDetailScreen`** (image de couverture avec repli, métadonnées région/ethnie/catégorie, typographie de lecture confortable, action favori avec retour haptique).
2. Implémenter un **lecteur audio complet** avec **`expo-av`** : chargement progressif par URL ou asset local, lecture/pause, avance/recul (`±10 s`), barre de progression interactive (SVG waveform), vitesse (`1x`, `1.5x`, `2x`) et nettoyage mémoire (`unloadAsync`).
3. Gérer proprement les erreurs réseau, les états désactivés et l'absence de fichier audio grâce à une **narration vocale de secours** (`expo-speech`) honnêtement annoncée à l'utilisateur.
4. Comprendre les contraintes de production des 50 enregistrements de griots et l'évolution technique (`expo-av` → `expo-audio`).

---

## Planification des séances (12 h)

| Séance | Créneau | Durée | Activité |
| --- | --- | --- | --- |
| **Mercredi (6 h)** | 08h30 – 10h30 | 2 h 00 | **Cours théorique (partie 1)** : Lecture longue sur mobile, streaming audio vs téléchargement, cycle de vie `Audio.Sound` |
| | 10h45 – 12h45 | 2 h 00 | **Démo & exercice guidé (partie 1)** : `StoryDetailScreen.tsx` + `AudioPlayer.tsx` (`expo-av`, callback `onStatus`, `unloadAsync`) |
| | 13h45 – 15h45 | 2 h 00 | **Travaux pratiques (démarrage)** : Écran `StoryDetailScreen` complet + base du composant `AudioPlayer` |
| **Vendredi (6 h)** | 08h30 – 09h30 | 1 h 00 | **Cours théorique (partie 2)** : Formes d'onde SVG (`react-native-svg`), gestion d'erreurs audio et synthèse vocale (`expo-speech`) |
| | 09h45 – 10h45 | 1 h 00 | **Démo & exercice guidé (partie 2)** : Waveform cliquable, contrôle `±10 s`, vitesse `1x–2x` et composant `SpeechNarration.tsx` |
| | 11h00 – 14h00 | 3 h 00 | **Travaux pratiques (finalisation)** : Intégration `AudioPlayer` + `SpeechNarration`, test sur récit #1 (MP3) et récits sans audio |
| | 14h15 – 15h15 | 1 h 00 | **Évaluation, révision et questions** : QCM audio/cycle de vie, test d'écoute continue et validation du livrable |

---

## 1. Cours et explications théoriques (3 heures)

### 1.1 Ergonomie de lecture longue & `StoryDetailScreen` (45 min)
- **Confort de lecture** :
  - Image de couverture en pleine largeur (`contentFit="cover"`, cache `memory-disk`) avec icône de repli si le réseau échoue.
  - Métadonnées claires (`Région • Ethnie`), titre en **Playfair Display Bold**, corps du récit en **Poppins Regular** avec interligne généreux (`lineHeight >= 1.5 * fontSize`) et marge inférieure suffisante pour que le lecteur audio flottant en bas ne masque jamais la fin du texte (`paddingBottom`).
  - Bouton cœur en en-tête relié à `toggleFavorite(story.id)` + retour tactile `Haptics.impactAsync`.

### 1.2 Gestion de l'audio avec `expo-av` et libération des ressources (1 h 15)
- **Streaming progressif vs pré-téléchargement (§ 4.2 du cahier)** :
  - Passer `{ uri: audioUrl }` à `Audio.Sound.createAsync` permet de démarrer la lecture sans télécharger tout le fichier au préalable (< 2 s sur réseau correct).
  - Pour l'asset embarqué du récit n° 1 (`require('../../assets/audio/soundiatastory.mp3')`), Metro fournit directement un identifiant de ressource numérique.
- **Cycle de vie critique d'un objet `Audio.Sound`** :
  1. **Création** : `const { sound } = await Audio.Sound.createAsync(source, { shouldPlay: true, rate, shouldCorrectPitch: true }, onStatus)`.
  2. **Suivi de progression (`onStatus`)** : reçoit `positionMillis`, `durationMillis`, `isLoaded`, `didJustFinish`.
  3. **Contrôles** : `pauseAsync()`, `playAsync()`, `setPositionAsync(ms)`, `setRateAsync(rate, true)`.
  4. **Nettoyage obligatoire au démontage (`useEffect` cleanup)** :
     ```tsx
     useEffect(() => {
       return sound ? () => { sound.unloadAsync(); } : undefined;
     }, [sound]);
     ```
     Sans `unloadAsync()`, l'audio continue de jouer en arrière-plan après avoir quitté l'écran et provoque une fuite mémoire !
- **Note de veille technologique** : `expo-av` fonctionne dans Expo SDK 54 (et satisfait le cahier des charges), mais il est marqué déprécié pour les futurs SDK au profit de `expo-audio`. Le formateur sensibilise les apprenants à lire les notes de version Expo.

### 1.3 Formes d'onde SVG, gestion des erreurs et narration de secours (1 h)
- **Barre pilule `indigo` (`#1B263B`)** : conforme à `docs/design-system.md` § 6.5 (fond sombre, bouton Play/Pause doré `gold`, barre SVG de 25 rectangs, boutons `±10 s` et sélecteur de vitesse `1x → 1.5x → 2x`).
- **Gestion défensive des erreurs et des absences d'audio** :
  - Si `audioUrl` est absent : désactiver proprement les boutons du lecteur (`disabled={!hasAudio}`) et afficher un libellé explicite (*« NARRATION BIENTÔT DISPONIBLE »*).
  - Si un fichier MP3 distant échoue au chargement (`try/catch`) : afficher un message clair et proposer un bouton « Réessayer » sans faire planter l'écran.
- **Narration vocale de secours (`SpeechNarration.tsx` via `expo-speech`)** :
  - Tant que les 49 autres enregistrements de griots sont en production (cf. `docs/production-audios.md`), `SpeechNarration` lit le récit via `Speech.speak(...)` (`language: 'fr-FR'`, `rate: 0.92`) avec bouton Play/Pause/Stop et nettoyage `Speech.stop()` au démontage.
  - **Éthique UX** : toujours mentionner explicitement « Narration vocale de synthèse » afin de ne jamais faire passer la voix système pour celle d'un griot traditionnel.

---

## 2. Démonstrations et exercices guidés (3 heures)

### 2.1 Démonstration A : `StoryDetailScreen` + `AudioPlayer` (1 h 45)
Installation des paquets :
```powershell
npx expo install expo-av expo-speech react-native-svg expo-haptics
```
Le formateur code en direct :
1. `StoryDetailScreen.tsx` : lecture de `route.params.id`, appel à `getStoryById(id)`, affichage `ActivityIndicator` pendant le chargement, `EmptyState` si introuvable, mise en page ScrollView + barre audio fixée en bas.
2. `AudioPlayer.tsx` :
   - Composant `Waveform` en `react-native-svg` (`<Svg>` + `<Rect>`) calculant la position cliquée (`e.nativeEvent.locationX / containerWidth`) pour appeler `seek(progress)`.
   - Gestion de `handlePlayPause`, `skip(-10)` / `skip(10)` bornés entre `0` et `durationMillis`, `cycleRate` (`1.0`, `1.5`, `2.0`).
   - Démonstration volontaire du bug si on oublie `sound.unloadAsync()` (le son continue en revenant à l'accueil !), puis correction immédiate.

### 2.2 Exercice guidé B : `SpeechNarration.tsx` et audit des audios (1 h 15)
- Écriture guidée de `SpeechNarration.tsx` avec gestion du `mounted.current = false` + `Speech.stop()` dans le cleanup `useEffect`.
- Présentation rapide de `scripts/audit-audios.mjs` (`npm run audit:audios`) et de `docs/production-audios.md` pour montrer comment le projet suit la progression des enregistrements réels (actuellement 1/50 : Soundiata Keïta).

---

## 3. Travaux pratiques et développement (5 heures)

### TP9.1 — Écran `StoryDetailScreen` complet (1 h 45)
1. Implémenter `getStoryById(id)` dans `src/services/dataService.ts` (consultation du cache mémoire / catalogue local avec réassociation de l'audio embarqué `withBundledAudio`).
2. Construire `src/screens/home/StoryDetailScreen.tsx` :
   - Couverture `expo-image` avec fallback `MaterialCommunityIcons` ;
   - Métadonnées `region • ethnicGroup`, titre Playfair Display (`accessibilityRole="header"`), `Chip` catégorie, texte complet ;
   - Bouton cœur favori avec `Haptics.impactAsync` ;
   - Affichage conditionnel : `AudioPlayer` si `story.audioUrl` existe, ou `SpeechNarration` (ou lecteur désactivé + narration vocale) si `audioUrl` est absent.

### TP9.2 — Composant `AudioPlayer` complet (2 h)
1. Créer `src/components/audio/AudioPlayer.tsx` respectant le Design System (`indigo` `#1B263B`, pilule flottante en bas, bouton play `gold` `#F9D616`).
2. Implémenter toutes les commandes :
   - Play / Pause ;
   - Reculer 10 s / Avancer 10 s ;
   - Waveform SVG cliquable pour naviguer dans le récit ;
   - Changement de vitesse `1x` → `1.5x` → `2x` ;
   - État `loading` pendant `Audio.Sound.createAsync` + gestion `try/catch` en cas d'erreur de lecture ;
   - État désactivé propre si `!audioUrl` ;
   - Déchargement garanti `sound.unloadAsync()` quand on quitte l'écran.

### TP9.3 — Narration de secours `SpeechNarration` & tests d'écoute (1 h 15)
1. Créer `src/components/audio/SpeechNarration.tsx` avec `expo-speech` (Lire / Pause / Reprendre / Arrêter).
2. Associer l'audio réel `soundiatastory.mp3` (ou un fichier MP3 de test fourni par le formateur) au récit `'1'` dans `BUNDLED_STORY_AUDIO`.
3. Tester sur smartphone (Expo Go) et navigateur :
   - Lecture continue sur le récit `'1'`, avance/recul, vitesse 1.5x, sortie de l'écran (le son doit s'arrêter immédiatement).
   - Lecture vocale sur le récit `'2'` et arrêt immédiat en quittant l'écran.
4. **Défi bonus** : afficher la durée écoulée et la durée totale formatées en `MM:SS` sous la waveform (ex. `01:24 / 04:10`).

### Critères d'acceptation du TP
- Aucun son ne continue à jouer après avoir appuyé sur « Retour ».
- Le lecteur permet Play/Pause, `±10 s`, vitesse et seek sur la barre de progression.
- Un récit sans fichier MP3 propose une interface claire (lecteur désactivé + narration vocale explicite).
- Aucune erreur non gérée si un fichier audio est indisponible.

---

## 4. Évaluation, révision et questions (1 heure)

### 4.1 Quiz de contrôle (15 min — 6 questions)
1. **Que se passe-t-il si l'on oublie d'appeler `sound.unloadAsync()` dans le cleanup de `useEffect` ?**
   - *Réponse :* Le lecteur audio natif reste actif en mémoire et continue de diffuser le son même après que l'utilisateur a quitté `StoryDetailScreen` (fuite mémoire + bug UX).
2. **À quoi sert `shouldCorrectPitch: true` lors du changement de vitesse (`1.5x`, `2.0x`) ?**
   - *Réponse :* À conserver la hauteur naturelle de la voix du conteur (éviter l'effet « voix accélérée aiguë »).
3. **Comment empêcher un saut `skip(-10)` ou `skip(+10)` de demander une position négative ou supérieure à la durée totale ?**
   - *Réponse :* En bornant la nouvelle position avec `Math.max(0, Math.min(durationMillis, currentMillis + seconds * 1000))`.
4. **Pourquoi la narration `expo-speech` affiche-t-elle explicitement « Narration vocale de synthèse » ?**
   - *Réponse :* Par transparence éditoriale : la synthèse système sert de secours en attendant les enregistrements authentiques des griots.
5. **Pourquoi le streaming par URL (`{ uri: audioUrl }`) est-il préférable au téléchargement complet avant lecture pour le MVP ?**
   - *Réponse :* Il permet de respecter l'objectif du cahier des charges (démarrage audio < 2 s) et évite de consommer tout le forfait data de l'utilisateur avant même qu'il n'écoute.
6. **Dans `StoryDetailScreen`, pourquoi ajoute-t-on un `paddingBottom` important sur le `ScrollView` ?**
   - *Réponse :* Pour que le lecteur audio flottant fixé en bas de l'écran ne recouvre pas les dernières lignes du conte.

### 4.2 Grille d'évaluation du livrable S9 (/20 points)

| Critère | Points | Vérification |
| --- | --- | --- |
| `StoryDetailScreen` (image, fallback, typo, favori haptique) | 5 pts | Affichage complet et lisible |
| `AudioPlayer` (`expo-av`, play/pause, ±10 s, vitesse, seek) | 7 pts | Testé sur récit audio réel |
| Nettoyage mémoire (`unloadAsync` / `Speech.stop`) | 4 pts | Retour arrière coupe immédiatement le son |
| Gestion erreurs / absence d'audio (`SpeechNarration` ou état désactivé) | 4 pts | Testé sur récit sans MP3 + erreur simulée |
| **Total** | **20 pts** | Validation requise ≥ 12/20 |
