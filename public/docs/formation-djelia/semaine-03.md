# Semaine 3 — Architecture, navigation et UI/UX

> **Mois 1 :** Fondations, UI/UX & Socle Firebase  
> **Volume horaire :** 12 heures (Théorie : 3 h • Démo/Exercices : 3 h • TP : 5 h • Évaluation : 1 h)  
> **Livrable attendu (Calendrier) :** *Maquettes et navigation principale*  
> **Références projet :** `App.tsx`, `src/config/colors.ts`, `src/config/theme.ts`, `src/navigation/AppNavigator.tsx`, `src/navigation/MainTabNavigator.tsx`, `docs/design-system.md`

---

## Objectifs pédagogiques

À l'issue de la Semaine 3, chaque apprenant est capable de :
1. Organiser une application React Native maintenable en couches claires (`config`, `navigation`, `screens`, `components`, `services`, `store`, `hooks`).
2. Concevoir une **navigation mixte** avec **React Navigation** (Bottom Tab Navigator + Native Stack Navigator imbriqués) et transmettre des paramètres typés entre écrans.
3. Définir et appliquer le **Design System Djelia** (tokens couleurs, contraste WCAG AA, typographie Playfair Display + Poppins, thème React Native Paper).
4. Produire des maquettes filaires (*wireframes*) des écrans du MVP et implémenter des **composants UI réutilisables** (`ScreenHeader`, `EmptyState`, `StoryCard`, motifs culturels).

---

## Planification des séances (12 h)

| Séance | Créneau | Durée | Activité |
| --- | --- | --- | --- |
| **Mercredi (6 h)** | 08h30 – 10h30 | 2 h 00 | **Cours théorique (partie 1)** : Architecture modulaire, ergonomie mobile, Design System et accessibilité des couleurs |
| | 10h45 – 12h45 | 2 h 00 | **Démo & exercice guidé (partie 1)** : Création des tokens `colors.ts`, `theme.ts`, chargement ciblé des polices Google Fonts & maquettage |
| | 13h45 – 15h45 | 2 h 00 | **Travaux pratiques (démarrage)** : Wireframes des écrans MVP et implémentation du Design System Djelia |
| **Vendredi (6 h)** | 08h30 – 09h30 | 1 h 00 | **Cours théorique (partie 2)** : React Navigation (Stack, Bottom Tabs, imbrication, SafeAreaProvider) |
| | 09h45 – 10h45 | 1 h 00 | **Démo & exercice guidé (partie 2)** : Mise en place de `AppNavigator` + `MainTabNavigator` + navigation avec paramètres |
| | 11h00 – 14h00 | 3 h 00 | **Travaux pratiques (finalisation)** : Navigation complète MVP + composants réutilisables (`ScreenHeader`, `EmptyState`, `StoryCard`) |
| | 14h15 – 15h15 | 1 h 00 | **Évaluation, révision et questions** : QCM, revue des maquettes et validation de la navigation |

---

## 1. Cours et explications théoriques (3 heures)

### 1.1 Architecture logicielle d'une application Expo (45 min)
Une application qui grandit sur 12 semaines ne peut pas tenir dans un seul fichier `App.tsx`. On adopte une séparation stricte des responsabilités :

```text
src/
├── config/       → Constantes de design (colors.ts, theme.ts), Firebase, OAuth
├── data/         → Catalogue local de référence (stories.ts)
├── services/     → Logique métier et accès aux données (authService, dataService, storageService)
├── store/        → État global partagé (AppProvider.tsx)
├── hooks/        → Hooks personnalisés réutilisables (useOnlineStatus.ts)
├── navigation/   → Arbres de navigation (AppNavigator, AuthNavigator, MainTabNavigator)
├── components/   → Briques UI réutilisables (common/, audio/, auth/)
└── screens/      → Écrans complets regroupés par domaine (auth/, home/, search/, profile/)
```

**Règle d'or :** Un composant d'écran (`screens/`) orchestre l'interface et appelle un service (`services/`) ou le contexte (`store/`). Il ne contient jamais de requêtes réseau brutes ni de règles métier dupliquées.

### 1.2 UI/UX, Design System et choix de la palette Djelia (1 h 15)
- **Wireframing avant le code** : esquisser la hiérarchie visuelle (zones d'en-tête, cartes de récit, barre d'onglets basse, lecteur audio flottant, états vides).
- **Note historique sur la charte Djelia** :
  - Le cahier des charges initial (avril 2025) proposait une palette Terracotta (`#B85042`), Sable (`#E7E8D1`) et Sauge (`#A7BEAE`) avec 4 onglets (Accueil, Recherche, Favoris, Profil).
  - Lors de la réalisation du design officiel autour du logo Djelia (cf. `docs/design-system.md` et `src/config/colors.ts`), l'équipe a retenu la palette identitaire du logo :
    - `primary`: `#006838` (Vert profond — actions, titres, liens ; contraste **6,69:1** sur ivoire ✅)
    - `gold`: `#F9D616` (Jaune solaire — filets, icônes sur fond sombre ; **interdit en texte sur fond clair** car contraste 1,39:1 ❌)
    - `accentRed`: `#CE2029` (Rouge — erreurs, alertes)
    - `indigo`: `#1B263B` (Bleu nuit royal — lecteur audio, splash screen)
    - `background`: `#FDFBF7` (Ivoire / papier de lin) et `surface`: `#FFFFFF`
    - `text`: `#1A1A1A`, `textMid`: `#5D544E` (contraste 7,15:1 ✅)
- **Typographie à deux niveaux** :
  - **Playfair Display** (`400`, `700`) : titres éditoriaux, noms de récits, citations.
  - **Poppins** (`300`, `400`, `400 Italic`, `700`) : interface, corps de texte, boutons, métadonnées.
  - **Bonne pratique de performance** : importer uniquement les graisses nécessaires (`@expo-google-fonts/poppins/400Regular`, etc.) plutôt que toute la famille, pour éviter d'embarquer 18 fichiers de police inutiles dans le bundle.

### 1.3 Principes de React Navigation (1 h)
- **`NavigationContainer`** : composant racine qui gère l'historique et les liens profonds.
- **`createNativeStackNavigator`** : pile d'écrans avec transition native (ex. `Home` → `StoryDetail`, ou `Profile` → `EditProfile` → `Favorites`).
  - `navigation.navigate('StoryDetail', { id: story.id })`
  - `navigation.goBack()`
- **`createBottomTabNavigator`** : barre de navigation persistante en bas d'écran.
  - Structure MVP cœur : **Accueil** (Bibliothèque), **Recherche**, **Favoris**, **Profil** *(avec explication sur l'extension vers 6 onglets visible dans `MainTabNavigator.tsx`)*.
- **`SafeAreaProvider` & `SafeAreaView`** : évite que le contenu passe sous l'encoche (*notch*) iOS ou la barre système Android.
- **Navigation conditionnelle Auth / App** : `AppNavigator` observe l'état utilisateur (`user ? <MainTabNavigator /> : <AuthNavigator />`) au lieu de laisser un utilisateur déconnecté naviguer manuellement vers les écrans privés.

---

## 2. Démonstrations et exercices guidés (3 heures)

### 2.1 Exercice guidé A : Configurer le Design System et les polices (1 h 30)
Installation des dépendances de navigation, UI et polices :

```powershell
npx expo install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs react-native-screens react-native-safe-area-context
npx expo install react-native-paper @expo/vector-icons expo-font @expo-google-fonts/poppins @expo-google-fonts/playfair-display
```

Écriture guidée de `src/config/colors.ts`, `src/config/theme.ts` (extension de `MD3LightTheme` de React Native Paper) et chargement ciblé dans `App.tsx` avec écran d'attente tant que `!fontsLoaded` :

```tsx
import { PaperProvider } from 'react-native-paper';
import { useFonts } from 'expo-font';
import { Poppins_400Regular } from '@expo-google-fonts/poppins/400Regular';
import { Poppins_700Bold } from '@expo/vector-icons/...' // -> '@expo-google-fonts/poppins/700Bold'
import { PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display/700Bold';
```

*(Le formateur montre précisément les imports exacts depuis `@expo-google-fonts/poppins/400Regular`, `700Bold`, etc. et vérifie le rendu Playfair vs Poppins sur smartphone).*

### 2.2 Démonstration B : Navigation imbriquée Tab + Stack (1 h 30)
Le formateur démontre comment imbriquer une `HomeStack` dans un onglet `Accueil` pour conserver la barre d'onglets ou masquer le header selon l'écran :

```tsx
const HomeStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const HomeStackNavigator = () => (
  <HomeStack.Navigator screenOptions={{ headerShown: false }}>
    <HomeStack.Screen name="Home" component={HomeScreen} />
    <HomeStack.Screen name="Search" component={SearchScreen} />
    <HomeStack.Screen
      name="StoryDetail"
      component={StoryDetailScreen}
      options={{ headerShown: true, title: '', headerTransparent: true, headerTintColor: colors.primary }}
    />
  </HomeStack.Navigator>
);
```

Puis démonstration de la barre d'onglets personnalisée (`tabBarIcon` avec `MaterialCommunityIcons` + libellé en majuscules + point doré `colors.gold` sous l'onglet actif).

---

## 3. Travaux pratiques et développement (5 heures)

### TP3.1 — Maquettage des écrans clés du MVP (1 h 30)
En binômes (sur Figma gratuit, Excalidraw ou papier structuré puis numérisé dans `docs/maquettes/`), concevoir les wireframes annotés (marges, tailles de police, zones tactiles ≥ 44 px) des **6 écrans cœurs** :
1. Accueil (Bibliothèque Vivante + totems de catégories)
2. Recherche & Filtres (barre + chips Région/Ethnie/Catégorie)
3. Détail du récit + Lecteur audio flottant en bas
4. Favoris
5. Profil & Édition du profil
6. Parcours Connexion / Inscription

### TP3.2 — Socle Design System & Composants réutilisables (2 h)
1. Créer `src/config/colors.ts` et `src/config/theme.ts` conformes à `docs/design-system.md`.
2. Configurer `App.tsx` avec `SafeAreaProvider`, `PaperProvider` et chargement ciblé des polices (`Poppins_300Light`, `Poppins_400Regular`, `Poppins_400Regular_Italic`, `Poppins_700Bold`, `PlayfairDisplay_400Regular`, `PlayfairDisplay_700Bold`).
3. Créer dans `src/components/common/` :
   - `ScreenHeader.tsx` : en-tête Playfair Display + sous-titre optionnel + bouton retour conditionnel (`onBack`).
   - `EmptyState.tsx` : icône, titre Playfair, message explicatif et bouton d'action unique.
   - `StoryCard.tsx` : hauteur 140 px, filet gauche doré 4 px (`colors.gold`), image à gauche, catégorie en majuscules vertes (`colors.primary`), région en `colors.textMid`, titre max 2 lignes, pied « Explorer › » et bouton favori frère superposé en haut à gauche.

### TP3.3 — Arbre de navigation principal (1 h 30)
1. Créer les écrans coquilles (*placeholders* propres utilisant `ScreenHeader` et le Design System) :
   `HomeScreen`, `SearchScreen`, `StoryDetailScreen`, `FavoritesScreen`, `ProfileScreen`, `EditProfileScreen`.
2. Créer `src/navigation/MainTabNavigator.tsx` reliant les onglets **Accueil**, **Recherche**, **Favoris**, **Profil** avec piles imbriquées (`Home` → `StoryDetail`, `Profile` → `EditProfile`).
3. Tester la navigation complète sur Expo Go : clic sur une `StoryCard` de l'Accueil → ouverture de `StoryDetail` avec affichage de l'`id` reçu dans `route.params`, puis retour arrière.
4. **Défi bonus** : ajouter un composant `SkeletonCard` animé en `SurfaceWarm` pour préfigurer les états de chargement de S7.

### Critères d'acceptation du TP
- Architecture des dossiers conforme (`config/`, `navigation/`, `screens/`, `components/`, `services/`).
- Polices Playfair Display et Poppins visibles sur les écrans.
- Navigation fluide entre tous les onglets et passage fonctionnel de paramètres vers `StoryDetail`.
- Aucun chevauchement avec la barre d'état grâce à `SafeAreaProvider`.

---

## 4. Évaluation, révision et questions (1 heure)

### 4.1 Quiz de contrôle (15 min — 6 questions)
1. **Pourquoi le texte doré `#F9D616` est-il interdit sur fond ivoire `#FDFBF7` dans le Design System Djelia ?**
   - *Réponse :* Son ratio de contraste est de 1,39:1, très en dessous du minimum WCAG AA de 4,5:1 pour le texte courant. On l'utilise uniquement en filet, bordure ou icône sur fond sombre (`indigo` `#1B263B`).
2. **Pourquoi importe-t-on `@expo-google-fonts/poppins/400Regular` plutôt que la racine `@expo-google-fonts/poppins` ?**
   - *Réponse :* Pour n'embarquer que les graisses réellement utilisées (4 graisses au lieu de 18) et alléger fortement la taille du bundle JS et des assets.
3. **Quelle différence entre `NativeStackNavigator` et `BottomTabNavigator` ?**
   - *Réponse :* Le `Stack` empile des écrans les uns sur les autres avec bouton retour (navigation hiérarchique), tandis que le `BottomTab` bascule entre les sections principales de l'application via une barre inférieure fixe.
4. **Comment récupère-t-on l'identifiant d'un récit passé via `navigation.navigate('StoryDetail', { id: '1' })` ?**
   - *Réponse :* Via `route.params.id` dans le composant cible `StoryDetailScreen`.
5. **Pourquoi dans `StoryCard.tsx` le bouton favori est-il placé en élément *frère* du bouton carte plutôt qu'à l'intérieur ?**
   - *Réponse :* Pour l'accessibilité et le comportement tactile : un bouton interactif (`TouchableOpacity`) ne doit jamais être imbriqué dans un autre bouton.
6. **À quoi sert `SafeAreaProvider` ?**
   - *Réponse :* À connaître les marges sûres de l'appareil (encoche, îlot dynamique, barre de gestes) pour éviter que l'interface soit coupée ou masquée.

### 4.2 Grille d'évaluation du livrable S3 (/20 points)

| Critère | Points | Vérification |
| --- | --- | --- |
| Maquettes filaires des écrans cœurs | 4 pts | Dossier maquettes complet et lisible |
| Design System implémenté (`colors.ts`, `theme.ts`, polices) | 5 pts | Polices Playfair/Poppins + palette respectée |
| Architecture dossiers & composants réutilisables | 5 pts | `ScreenHeader`, `EmptyState`, `StoryCard` |
| Navigation Tabs + Stacks + passage de paramètres | 6 pts | Parcours complet sans erreur |
| **Total** | **20 pts** | Validation requise ≥ 12/20 |
