# Semaine 2 — Fondamentaux JavaScript/TypeScript et React

> **Mois 1 :** Fondations, UI/UX & Socle Firebase  
> **Volume horaire :** 12 heures (Théorie : 3 h • Démo/Exercices : 3 h • TP : 5 h • Évaluation : 1 h)  
> **Livrable attendu (Calendrier) :** *Premiers composants et écrans de démonstration*  
> **Références projet :** `src/data/stories.ts`, `src/components/common/StoryCard.tsx`, `src/config/colors.ts`

---

## Objectifs pédagogiques

À l'issue de la Semaine 2, chaque apprenant est capable de :
1. Maîtriser les syntaxes modernes **ES6+ et TypeScript** utilisées dans Djelia (typage des objets, `type`/`interface`, fonctions fléchées, déstructuration, `map`/`filter`, promesses `async/await`).
2. Comprendre le fonctionnement de **React** et **React Native** : composants fonctionnels, JSX, `props`, `state` (`useState`), effets (`useEffect`) et rendu conditionnel.
3. Gérer les **événements utilisateur** (`TouchableOpacity`, `TextInput`, `Pressable`) et styliser des écrans avec `StyleSheet.create` et **Flexbox**.
4. Construire des composants réutilisables et typés pour Djelia (ex. carte de récit de démonstration, compteur de favoris local, écran de présentation interactive).

---

## Planification des séances (12 h)

| Séance | Créneau | Durée | Activité |
| --- | --- | --- | --- |
| **Mercredi (6 h)** | 08h30 – 10h30 | 2 h 00 | **Cours théorique (partie 1)** : JavaScript moderne (ES6+) et TypeScript strict pour React Native |
| | 10h45 – 12h45 | 2 h 00 | **Démo & exercice guidé (partie 1)** : Modélisation du type `Story` et manipulations de tableaux (`filter`, `map`, `Set`) |
| | 13h45 – 15h45 | 2 h 00 | **Travaux pratiques (démarrage)** : Création du module typé de données culturelles locales + composants statiques |
| **Vendredi (6 h)** | 08h30 – 09h30 | 1 h 00 | **Cours théorique (partie 2)** : Cycle de vie React, `props` vs `state`, hooks (`useState`, `useEffect`), Flexbox mobile |
| | 09h45 – 10h45 | 1 h 00 | **Démo & exercice guidé (partie 2)** : Écran interactif avec saisie, filtrage temps réel et compteur dynamique |
| | 11h00 – 14h00 | 3 h 00 | **Travaux pratiques (finalisation)** : Développement des premiers composants et écrans de démonstration Djelia |
| | 14h15 – 15h15 | 1 h 00 | **Évaluation, révision et questions** : QCM TypeScript/React, lecture de code et validation des écrans |

---

## 1. Cours et explications théoriques (3 heures)

### 1.1 JavaScript moderne (ES6+) et TypeScript strict (1 h 30)
- **Variables et portée** : utiliser `const` par défaut, `let` uniquement en cas de réaffectation, bannir `var`.
- **Fonctions fléchées & déstructuration** :
  ```ts
  // Déstructuration des props et valeurs par défaut
  const formatOrigin = ({ region, ethnicGroup }: { region: string; ethnicGroup: string }) =>
    `${region} • ${ethnicGroup}`;
  ```
- **Manipulation immuable de tableaux (indispensable en React)** :
  - `map()` : transformer une liste de récits en éléments JSX.
  - `filter()` : filtrer par région ou retirer un favori (`favs.filter(id => id !== targetId)`).
  - `find()` / `includes()` : rechercher un récit par identifiant.
  - Spread operator `[...favs, newId]` : ajouter un élément **sans jamais muter** le tableau d'origine (`push` est proscrit sur un state React !).
- **Pourquoi TypeScript dans Djelia ?**
  - Évite les fautes de frappe (`story.titl` détecté avant même l'exécution).
  - Documente les contrats entre services et écrans :
    ```ts
    export type Story = {
      id: string;
      title: string;
      category: 'Conte' | 'Fable' | 'Proverbe' | 'Coutume';
      region: string;
      ethnicGroup: string;
      content: string;
      imageUrl: string;
      audioUrl?: any;
      likes?: number;
      views?: number;
    };
    ```
- **Asynchronisme (`async` / `await` / `Promise`)** : base indispensable pour les futures requêtes Firestore et le lecteur audio.

### 1.2 Composants React, JSX, Props et State (1 h)
- **Anatomie d'un composant React Native** : une fonction TypeScript qui reçoit des `props` en lecture seule et retourne du **JSX** utilisant les primitives natives :
  - `<View>` (équivalent d'un conteneur `<div>`)
  - `<Text>` (**obligatoire** pour tout texte en React Native — une chaîne nue dans `<View>` provoque un crash)
  - `<Image>` / `<TouchableOpacity>` / `<ScrollView>` / `<TextInput>`
- **Props vs State** :

| Critère | `props` | `state` (`useState`) |
| --- | --- | --- |
| Origine | Transmises par le composant parent | Gérées en interne par le composant |
| Modifiabilité | Lecture seule (immuables) | Modifiables via le setter (`set...`) |
| Effet d'un changement | Re-rendu déclenché par le parent | Re-rendu local immédiat du composant |
| Exemple Djelia | `story` et `onPress` passés à `StoryCard` | `isFavorite`, `searchQuery`, `selectedCategory` |

- **Hooks essentiels de S2** :
  - `useState<T>(initialValue)` : stocker une valeur interactive qui survit entre deux rendus.
  - `useEffect(fn, deps)` : exécuter un traitement après le rendu (ex. charger une liste au montage `[]`, ou réagir quand un filtre change `[selectedCategory]`, et nettoyer avec `return () => ...`).

### 1.3 Mise en page mobile : `StyleSheet` et Flexbox (30 min)
- Différence clé entre le Web et React Native :
  - `flexDirection` vaut **`'column'`** par défaut en React Native (et `'row'` sur le web).
  - Pas d'unités `px` ou `rem` : toutes les dimensions sont des nombres sans unité (dp / points).
  - Pas d'héritage CSS global des polices ou couleurs sur `<Text>` : chaque `<Text>` porte son style.
- Propriétés cardinales : `flex: 1`, `flexDirection: 'row' | 'column'`, `justifyContent` (axe principal), `alignItems` (axe secondaire), `gap`, `paddingHorizontal`, `marginBottom`.
- `StyleSheet.create({...})` : valide les clés CSS à la compilation et optimise la transmission vers la couche native.

---

## 2. Démonstrations et exercices guidés (3 heures)

### 2.1 Exercice guidé A : Typage & logique métier pure en TypeScript (1 h 30)
Le formateur crée avec les apprenants un fichier `src/data/sampleStories.ts` contenant 6 récits guinéens variés (Kankan, Labé, Kindia, Nzérékoré, Conakry) et fait coder des fonctions pures :

```ts
export type StoryCategory = 'Conte' | 'Fable' | 'Proverbe' | 'Coutume';

export type Story = {
  id: string;
  title: string;
  category: StoryCategory;
  region: string;
  ethnicGroup: string;
  content: string;
};

export const filterStoriesByRegion = (stories: Story[], region: string): Story[] => {
  if (region === 'Toutes') return stories;
  return stories.filter((s) => s.region === region);
};
```

**Exercice rapide (15 min)** : les apprenants écrivent `countByCategory(stories)` qui retourne un dictionnaire `{ Conte: number, ... }` et `extractUniqueRegions(stories)` avec `new Set(...)`.

### 2.2 Démonstration B : Du composant statique au composant interactif (1 h 30)
Le formateur construit en direct un composant `DemoStoryCard` recevant `story`, `isFavorite` et `onToggleFavorite` :

```tsx
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type DemoStoryCardProps = {
  title: string;
  category: string;
  region: string;
  isFavorite: boolean;
  onToggleFavorite: () => void;
};

export const DemoStoryCard = ({
  title,
  category,
  region,
  isFavorite,
  onToggleFavorite,
}: DemoStoryCardProps) => {
  return (
    <View style={styles.card}>
      <View style={styles.accent} />
      <View style={styles.body}>
        <Text style={styles.meta}>
          {category.toUpperCase()} • {region}
        </Text>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
      </View>
      <TouchableOpacity onPress={onToggleFavorite} style={styles.favBtn}>
        <Text style={styles.favText}>{isFavorite ? '♥' : '♡'}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E1D9',
    marginBottom: 12,
    paddingRight: 12,
  },
  accent: { width: 4, alignSelf: 'stretch', backgroundColor: '#F9D616' },
  body: { flex: 1, padding: 12 },
  meta: { fontSize: 11, fontWeight: '700', color: '#006838', marginBottom: 4 },
  title: { fontSize: 16, fontWeight: '700', color: '#1A1A1A' },
  favBtn: { padding: 8 },
  favText: { fontSize: 20, color: '#006838' },
});
```

Puis démonstration de la **remontée d'état (*lifting state up*)** dans l'écran parent avec `useState<string[]>([])` pour mémoriser les favoris cochés et afficher un compteur en haut de l'écran.

---

## 3. Travaux pratiques et développement (5 heures)

### TP2.1 — Jeu de données culturelles initial (1 h 30)
Dans `src/data/stories.ts`, définir le type `Story` et saisir **au moins 8 récits culturels guinéens** répartis sur les 4 catégories (`Conte`, `Fable`, `Proverbe`, `Coutume`) et plusieurs régions (Conakry, Kindia, Labé, Kankan, Nzérékoré).

### TP2.2 — Bibliothèque de composants de démonstration (2 h)
Créer dans `src/components/` :
1. `CategoryBadge.tsx` : pastille cliquable (`Props : label, selected, onPress`) changeant de couleur quand elle est sélectionnée.
2. `DemoStoryCard.tsx` : carte affichant catégorie, région, ethnie, titre (max 2 lignes), extrait du récit et bouton favori interactif.
3. `StatPill.tsx` : indicateur affichant un nombre et un libellé (ex. `8 Récits`, `2 Favoris`).

### TP2.3 — Écran de démonstration interactif (1 h 30)
Assembler un écran `DemoLibraryScreen.tsx` (affiché depuis `App.tsx`) qui propose :
1. Un en-tête Djelia avec les statistiques dynamiques (`total récits`, `total favoris`).
2. Un champ `TextInput` de recherche filtrant les récits en temps réel (insensible à la casse).
3. Une barre horizontale de `CategoryBadge` (`Toutes`, `Conte`, `Fable`, `Proverbe`, `Coutume`).
4. La liste des cartes filtrées dans un `ScrollView` avec affichage d'un message d'état vide si aucun récit ne correspond (`« Aucun récit trouvé pour cette recherche »`) et bouton « Réinitialiser les filtres ».
5. **Défi bonus** : ajouter un bouton permettant d'ouvrir une vue modale (`Modal` React Native) affichant le texte complet d'un récit lorsqu'on clique sur la carte.

### Critères d'acceptation du TP
- `npx tsc --noEmit` passe avec **0 erreur** en TypeScript strict.
- Aucun `any` injustifié dans les props des composants créés.
- Le filtrage par catégorie + saisie texte fonctionne en temps réel sans crash ni mutation directe de tableau.
- Le bouton favori met à jour le compteur global immédiatement.

---

## 4. Évaluation, révision et questions (1 heure)

### 4.1 Quiz de contrôle (15 min — 6 questions)
1. **Que se passe-t-il si l'on écrit `<View>Bonjour Djelia</View>` en React Native ?**
   - *Réponse :* L'application lève une erreur d'exécution (*Text strings must be rendered within a `<Text>` component*). Tout texte visible doit être encapsulé dans `<Text>`.
2. **Quelle est la valeur par défaut de `flexDirection` en React Native ?**
   - *Réponse :* `'column'` (empilement vertical), contrairement au CSS web qui utilise `'row'`.
3. **Pourquoi ne faut-il jamais faire `favorites.push(id); setFavorites(favorites);` ?**
   - *Réponse :* Parce que `push` mute le même tableau en mémoire ; React compare la référence du tableau et risque de ne pas détecter le changement pour re-rendre le composant. Il faut créer un nouveau tableau : `setFavorites([...favorites, id])`.
4. **À quoi sert le tableau de dépendances `[]` passé en second argument à `useEffect` ?**
   - *Réponse :* Il indique à React quand ré-exécuter l'effet. `[]` signifie une seule fois au montage du composant ; `[category]` signifie au montage et à chaque changement de `category`.
5. **En TypeScript, que signifie `audioUrl?: string` dans un type `Story` ?**
   - *Réponse :* Que la propriété `audioUrl` est optionnelle (`string | undefined`).
6. **Comment passe-t-on une information d'un composant enfant (ex. clic sur favori dans `DemoStoryCard`) vers le composant parent ?**
   - *Réponse :* Via une fonction callback passée en prop par le parent (ex. `onToggleFavorite: () => void`).

### 4.2 Grille d'évaluation du livrable S2 (/20 points)

| Critère | Points | Vérification |
| --- | --- | --- |
| Typage TypeScript strict (`Story`, props des composants) | 5 pts | `npx tsc --noEmit` sans erreur |
| Découpage propre en composants réutilisables | 5 pts | `CategoryBadge`, `DemoStoryCard`, `StatPill` |
| Gestion du state et des événements (`TextInput`, filtres, favoris) | 6 pts | Filtrage combiné + favoris fonctionnels |
| Qualité visuelle Flexbox & respect de la mise en page mobile | 4 pts | Pas de débordement sur smartphone |
| **Total** | **20 pts** | Validation requise ≥ 12/20 |
