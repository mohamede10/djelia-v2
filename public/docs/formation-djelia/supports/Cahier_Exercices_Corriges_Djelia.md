# Cahier d'exercices pratiques & corrigés — Formation DJELIA

Ce cahier regroupe des **exercices ciblés et leurs corrigés complets** pour accompagner les séances de démonstration et travaux pratiques des semaines clés (**S2, S4, S6, S8, S9, S10, S11**).

---

## Exercice 1 (Semaine 2) — Filtrage immuable et statistiques du catalogue

### Énoncé
Soit un tableau `stories: Story[]` contenant des récits guinéens (`id`, `title`, `category`, `region`, `ethnicGroup`, `content`).
Écrire trois fonctions TypeScript pures :
1. `extractUniqueRegions(stories)` : retourne la liste triée par ordre alphabétique français des régions, précédée de `'Toutes'`.
2. `countByCategory(stories)` : retourne un objet comptant le nombre de récits par catégorie.
3. `toggleIdInList(list, targetId)` : ajoute `targetId` s'il est absent, ou le retire s'il est présent, **sans muter** le tableau initial.

### Corrigé
```ts
export type Story = {
  id: string;
  title: string;
  category: 'Conte' | 'Fable' | 'Proverbe' | 'Coutume';
  region: string;
  ethnicGroup: string;
  content: string;
};

export const extractUniqueRegions = (stories: Story[]): string[] => {
  const unique = Array.from(new Set(stories.map((s) => s.region)));
  unique.sort((a, b) => a.localeCompare(b, 'fr'));
  return ['Toutes', ...unique];
};

export const countByCategory = (stories: Story[]): Record<string, number> => {
  return stories.reduce<Record<string, number>>((acc, story) => {
    acc[story.category] = (acc[story.category] || 0) + 1;
    return acc;
  }, {});
};

export const toggleIdInList = (list: string[], targetId: string): string[] => {
  return list.includes(targetId)
    ? list.filter((id) => id !== targetId)
    : [...list, targetId];
};
```

---

## Exercice 2 (Semaine 4) — Règles de sécurité Firestore

### Énoncé
Compléter les règles Firestore ci-dessous pour respecter le cahier des charges (§ 5.3) :
- Tout le monde peut lire les `stories`.
- Seul un administrateur (`users/{uid}.role == 'admin'`) peut créer/modifier/supprimer un récit.
- Chaque utilisateur authentifié ne peut lire et modifier que son propre profil `users/{userId}`, avec un `name` de 2 à 80 caractères.
- Les `favorites` doivent obligatoirement porter l'identifiant `{userId}_{storyId}` et appartenir à l'utilisateur connecté.

### Corrigé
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
    function isAdmin() {
      return isAuthenticated()
        && exists(/databases/$(database)/documents/users/$(request.auth.uid))
        && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    function validProfile() {
      return request.resource.data.name is string
        && request.resource.data.name.size() >= 2
        && request.resource.data.name.size() <= 80;
    }

    match /stories/{storyId} {
      allow read: if true;
      allow write: if isAdmin();
    }

    match /users/{userId} {
      allow read: if isOwner(userId) || isAdmin();
      allow create, update: if isOwner(userId) && validProfile();
      allow delete: if isAdmin();
    }

    match /favorites/{favoriteId} {
      allow read: if isAuthenticated() && (resource == null || resource.data.userId == request.auth.uid);
      allow create: if isAuthenticated()
        && request.resource.data.userId == request.auth.uid
        && request.resource.data.storyId is string
        && favoriteId == request.resource.data.userId + '_' + request.resource.data.storyId;
      allow delete: if isAuthenticated() && resource.data.userId == request.auth.uid;
    }
  }
}
```

---

## Exercice 3 (Semaine 6) — Validation de mot de passe fort & test Jest

### Énoncé
Écrire `validatePassword(password)` retournant `{ valid: boolean; message?: string }` selon les 4 critères du cahier des charges (≥ 8 car., 1 majuscule, 1 chiffre, 1 caractère spécial) et écrire la suite de tests Jest associée.

### Corrigé
```ts
// validation.ts
export const validatePassword = (password: string): { valid: boolean; message?: string } => {
  if (password.length < 8) {
    return { valid: false, message: 'Le mot de passe doit contenir au moins 8 caractères.' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: 'Le mot de passe doit contenir au moins une lettre majuscule.' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, message: 'Le mot de passe doit contenir au moins un chiffre.' };
  }
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    return { valid: false, message: 'Le mot de passe doit contenir au moins un caractère spécial.' };
  }
  return { valid: true };
};

// validation.test.ts
describe('validatePassword', () => {
  it('rejette un mot de passe trop court', () => {
    expect(validatePassword('Ab1!')).toEqual({
      valid: false,
      message: 'Le mot de passe doit contenir au moins 8 caractères.',
    });
  });

  it('rejette sans majuscule, sans chiffre ou sans caractère spécial', () => {
    expect(validatePassword('djelia2026!').valid).toBe(false);
    expect(validatePassword('DjeliaGuinee!').valid).toBe(false);
    expect(validatePassword('Djelia2026').valid).toBe(false);
  });

  it('accepte un mot de passe conforme', () => {
    expect(validatePassword('Djelia@2026')).toEqual({ valid: true });
  });
});
```

---

## Exercice 4 (Semaine 8) — Recherche normalisée & Hook anti-rebond

### Énoncé
1. Écrire `normalizeForSearch(value)` supprimant la casse et les accents (`"Nzérékoré"` → `"nzerekore"`).
2. Écrire `filterCatalogue(stories, query, region, category)` combinant la recherche sur `title`, `content`, `region`, `ethnicGroup` et les filtres actifs.

### Corrigé
```ts
export const normalizeForSearch = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

export const filterCatalogue = (
  stories: Story[],
  queryText: string,
  region?: string,
  category?: string
): Story[] => {
  const q = normalizeForSearch(queryText);
  return stories.filter((story) => {
    if (region && region !== 'Toutes' && story.region !== region) return false;
    if (category && category !== 'Toutes') {
      const catNorm = normalizeForSearch(category).replace(/s$/, '');
      if (normalizeForSearch(story.category) !== catNorm) return false;
    }
    if (!q) return true;
    const haystack = normalizeForSearch(
      `${story.title} ${story.region} ${story.ethnicGroup} ${story.content}`
    );
    return haystack.includes(q);
  });
};
```

---

## Exercice 5 (Semaine 9) — Cycle de vie sécurisé d'un lecteur audio `expo-av`

### Énoncé
Corriger le bug fréquent d'un lecteur audio qui continue de jouer après retour arrière, et protéger `skip(seconds)` contre les dépassements de bornes.

### Corrigé
```tsx
// Cleanup obligatoire dans AudioPlayer.tsx
useEffect(() => {
  return sound
    ? () => {
        sound.unloadAsync();
      }
    : undefined;
}, [sound]);

// Saut sécurisé (-10 s / +10 s)
const skip = async (seconds: number) => {
  if (!sound) return;
  const status = await sound.getStatusAsync();
  if (!status.isLoaded) return;
  const durationMillis = status.durationMillis || 0;
  const target = Math.max(
    0,
    Math.min(durationMillis, (status.positionMillis || 0) + seconds * 1000)
  );
  await sound.setPositionAsync(target);
};
```

---

## Exercice 6 (Semaine 11) — Test unitaire du repli hors-ligne (Mock Firestore)

### Énoncé
Écrire un test Jest vérifiant que lorsque `getDocs` (Firestore) échoue avec une erreur réseau, `getCatalogue()` retourne les données du cache local avec `source: 'cache'` et `degraded: true`.

### Corrigé
```ts
jest.mock('firebase/firestore', () => ({
  collection: jest.fn(),
  getDocs: jest.fn(async () => {
    throw new Error('network-error');
  }),
}));

jest.mock('../../config/firebase', () => ({
  db: {},
  isFirebaseConfigured: true,
}));

jest.mock('../storageService', () => ({
  readCachedCatalogue: jest.fn(async () => ({
    savedAt: 1700000000000,
    stories: [{ id: '1', title: 'Soundiata', category: 'Conte', region: 'Kankan', ethnicGroup: 'Mandingue', content: '...' }],
  })),
  writeCachedCatalogue: jest.fn(async () => undefined),
}));

it('bascule sur le cache local si Firestore est injoignable', async () => {
  invalidateCatalogue();
  const catalogue = await getCatalogue({ force: true });
  expect(catalogue.source).toBe('cache');
  expect(catalogue.degraded).toBe(true);
  expect(catalogue.stories).toHaveLength(1);
});
```
