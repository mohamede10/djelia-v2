# Design system Djelia — référence d'implémentation

**Version :** 1.0 (novembre 2026)
**Source de vérité :** `src/config/colors.ts`, `src/config/theme.ts` et les
composants de `src/components/`
**Maquette Figma :** ⛔ fichier source non fourni ; ce document décrit les
tokens et composants réellement implémentés, pas une maquette inventée.

Ce document permet à un designer ou à un développeur de reproduire l'interface
sans accéder au code. Les valeurs sont celles utilisées en production.

---

## 1. Principes

1. **Patrimoine, pas folklore.** Le vert profond, l'or et le rouge du logo
   structurent l'interface ; les motifs bogolan restent discrets.
2. **Lisibilité avant décoration.** Les textes courants utilisent des contrastes
   ≥ 4,5:1. L'or est réservé aux accents, jamais au texte sur fond clair.
3. **Deux niveaux de lecture.** Playfair Display pour les titres éditoriaux,
   Poppins pour l'interface et les textes courants.
4. **Sobriété des cartes.** Bords francs, fine bordure, filet doré : l'image et
   le titre portent la hiérarchie.
5. **Accessibilité native.** Chaque action a un rôle, un nom et un état ; les
   images décoratives sont masquées aux lecteurs d'écran.

---

## 2. Couleurs

### 2.1 Palette

| Token | Valeur | Usage | Contraste sur ivoire |
|---|---|---|---|
| `primary` | `#006838` | Actions, titres, liens | 6,69:1 ✅ |
| `primaryDark` | `#004D2A` | États pressés, textes forts | 9,70:1 ✅ |
| `primaryLight` | `#329D6A` | Accents graphiques, grands textes | 3,29:1 ⚠️ |
| `gold` | `#F9D616` | Filets, icônes, fonds sombres | 1,39:1 ❌ texte |
| `goldDark` | `#C9A900` | Bordures dorées | 2,22:1 ❌ texte |
| `accentRed` | `#CE2029` | Erreurs, empreinte du logo | 5,26:1 ✅ |
| `indigo` | `#1B263B` | Fonds profonds, lecteur audio | 14,65:1 ✅ |
| `background` | `#FDFBF7` | Fond général ivoire | — |
| `surface` | `#FFFFFF` | Cartes, champs | — |
| `surfaceWarm` | `#F7F2EB` | Zones secondaires, placeholders | — |
| `text` | `#1A1A1A` | Texte principal | 16,84:1 ✅ |
| `textMid` | `#5D544E` | Métadonnées, textes secondaires | 7,15:1 ✅ |
| `textLight` | `#9E948E` | Placeholders, décoratif | 2,87:1 ❌ texte |
| `border` | `#E8E1D9` | Bordures fines | 1,25:1 (non textuel) |
| `borderDark` | `#D1C7BC` | Séparateurs, points | 1,61:1 (non textuel) |

### 2.2 Règles d'usage

- **Or sur fond clair : interdit pour du texte.** Utiliser `primary` ou
  `textMid`. L'or reste un filet, une icône sur fond indigo ou un fond.
- **`textLight` : jamais pour une information essentielle.** Réservé aux
  placeholders et éléments décoratifs.
- **`primaryLight` : grands textes uniquement** (≥ 24 px ou ≥ 18,66 px gras).
- **Erreurs** : `error` / `accentRed` sur fond clair, avec un message explicite.
- **Fond sombre** : `white` ou `gold` sur `indigo` (15,14:1 et 10,57:1).

### 2.3 Dégradés et voiles

- Voile sombre sur les images héros : noir à 35–55 %.
- Voile ivoire sur les motifs : `rgba(253,251,247,0.92)`.
- Bouton favori : `rgba(255,255,255,0.85)` sur l'image.

---

## 3. Typographie

### 3.1 Familles

| Famille | Graisses chargées | Usage |
|---|---|---|
| Playfair Display | 400, 700 | Titres d'écran, titres de récit, citations |
| Poppins | 300, 400, 400 italique, 700 | Interface, corps, boutons, métadonnées |

> Les imports sont ciblés (`@expo-google-fonts/poppins/400Regular`, etc.) pour
> ne pas embarquer les 18 variantes de chaque famille.

### 3.2 Échelle

| Rôle | Taille / interligne | Famille | Usage |
|---|---|---|---|
| Display | 34 / 40 | Playfair 700 | Héros d'accueil |
| H1 | 28 / 34 | Playfair 700 | Titre d'écran |
| H2 | 22 / 28 | Playfair 700 | Section |
| H3 | 18 / 24 | Poppins 700 | Titre de carte, sous-section |
| Body | 14 / 22 | Poppins 400 | Paragraphes |
| Body small | 13 / 20 | Poppins 400 | Textes secondaires |
| Label | 12 / 16 | Poppins 700 | Boutons, onglets |
| Caption | 10 / 14 | Poppins 400 | Métadonnées, région |
| Micro | 9 / 12 | Poppins 700 | Catégorie, sur-titre |

Règles :

- Interligne ≥ 1,4 × la taille pour le corps.
- Pas plus de deux graisses Poppins dans un même bloc.
- Les titres de carte sont limités à 2 lignes (`numberOfLines={2}`).
- Les libellés en majuscules utilisent `letterSpacing: 0.5–1`.

---

## 4. Espacement et grille

Échelle de 4 px :

| Token | Valeur | Usage |
|---|---|---|
| `xs` | 4 | Écart icône/texte |
| `sm` | 8 | Padding interne serré |
| `md` | 12 | Gap entre boutons |
| `lg` | 16 | Padding de carte |
| `xl` | 20 | Marge entre cartes |
| `2xl` | 24 | Marge d'écran |
| `3xl` | 32 | Séparation de sections |
| `4xl` | 40 | Respiration des héros |

Marges d'écran : **25 px** sur les listes de cartes, **20–24 px** sur les
formulaires. La grille est volontairement souple : l'application est
mono-colonne sur mobile et limitée en largeur sur le web.

---

## 5. Rayons, bordures et élévation

| Élément | Rayon | Bordure |
|---|---|---|
| Carte de récit | 0 | 1 px `border` + filet gauche 4 px `gold` |
| Bouton d'authentification | 4 | 1 px `border` |
| Champ de formulaire | 4–8 | 1 px `border` |
| Chip de filtre | 16–20 | 1 px `border` |
| Bouton favori | 14 (cercle 28) | aucune |
| Bouton play | 19 (cercle 38) | aucune |
| Barre audio | 50 (pilule) | aucune |
| Feuille / modale | 16–24 | aucune |

Ombres : une seule élévation notable, réservée aux surfaces flottantes
(lecteur audio) : `shadowOpacity 0.2`, `shadowRadius 10`, `elevation 10`.
Les cartes utilisent une bordure plutôt qu'une ombre.

---

## 6. Composants

### 6.1 StoryCard

- Hauteur fixe 140 px, image 110 px à gauche, contenu à droite.
- Filet doré de 4 px à gauche.
- Métadonnées : catégorie en majuscules vertes, point, région en `textMid`.
- Titre Poppins 700, 16 px, 2 lignes maximum.
- Pied : « 🎵 Audio » ou « 📖 Lecture » + « Explorer › ».
- Bouton favori **frère** de la carte, superposé en haut à gauche.
- Nom accessible : `CATÉGORIE, Région, Titre, Audio|Lecture, Explorer`.
- Image décorative : `accessibilityLabel=""`.

### 6.2 Bouton principal

- Fond `primary`, texte blanc, rayon 4, hauteur ≥ 48 px.
- État pressé : `primaryDark`.
- État désactivé : opacité 0,5, `disabled` réel.
- Nom accessible explicite si le libellé visible est ambigu.

### 6.3 Bouton secondaire / lien

- Texte `primary`, fond transparent.
- Zone tactile ≥ 44 × 44 px.
- Toujours accompagné d'un chevron ou d'une icône si l'action change d'écran.

### 6.4 Chip de filtre

- Composant Paper `Chip`.
- Sélection : fond `primary`, texte blanc ; non sélection : fond `surface`,
  bordure `border`, texte `textMid`.
- État annoncé : `selected`.

### 6.5 Lecteur audio

- Barre pilule `indigo`, fixée en bas (20 px des bords).
- Play/pause 38 px, fond `gold`, icône `indigo`.
- ±10 s de part et d'autre, opacité 0,6.
- Forme d'onde SVG 25 barres, progression `gold`, reste blanc à 15 %.
- Vitesse 1x → 1,5x → 2x.
- Sans audio : boutons désactivés et message « NARRATION BIENTÔT DISPONIBLE ».

### 6.6 EmptyState

- Icône ou motif, titre Playfair, message Poppins, action unique.
- Toujours proposer une sortie : effacer les filtres, revenir à l'accueil.

### 6.7 En-tête d'écran

- Titre `accessibilityRole="header"`, Playfair 700.
- Sous-titre ou compteur en `textMid`.
- Action éventuelle à droite, zone tactile 44 px.

### 6.8 Navigation

- Barre inférieure ivoire, bordure haute `border`, hauteur 90 px.
- 6 onglets : Biblio, DjeliBot, Langues, Livres, Marché, Profil.
- Icône 24 px, libellé 10 px en majuscules, point doré sous l'onglet actif.
- Chaque onglet possède un `tabBarAccessibilityLabel` explicite.

---

## 7. Iconographie et imagerie

- **Icônes :** MaterialCommunityIcons uniquement, 16–24 px, couleur
  `primary`, `textMid`, `gold` ou `white` selon le fond.
- **Images de récit :** format paysage, `contentFit="cover"`, cache
  mémoire/disque, transition 200 ms, repli sur icône livre.
- **Motifs :** bogolan, kora, tam-tam, case, empreinte ; opacité 0,04–0,12,
  jamais derrière un texte sans voile.
- **Logo :** conserver les proportions, ne pas recolorer.

---

## 8. Accessibilité

Règles obligatoires pour tout nouveau composant :

1. **Rôle** : `button`, `link`, `header`, `image`, `tab` selon la nature.
2. **Nom accessible** : reprend le texte visible, dans le même ordre. Ne pas
   ajouter de texte caché au début ou à la fin qui casse
   `label-content-name-mismatch`.
3. **État** : `selected`, `disabled`, `expanded`, `busy` quand pertinent.
4. **Zone tactile** : ≥ 44 × 44 px (ou 48 px sur les actions principales).
5. **Contraste** : 4,5:1 pour le texte courant, 3:1 pour les grands textes et
   les composants d'interface.
6. **Images décoratives** : `accessibilityLabel=""` (expo-image web).
7. **Annonces** : `accessibilityLiveRegion="polite"` pour les compteurs et les
   messages de statut.
8. **Ordre de lecture** : le bouton favori ne doit pas être imbriqué dans le
   bouton carte.
9. **Mouvement** : pas d'animation bloquante ; le splash reste < 3 s.
10. **Texte agrandi** : tester à 200 % ; les hauteurs fixes de carte doivent
    rester lisibles ou passer en hauteur automatique.

---

## 9. Responsive web

- Largeur de contenu max : 720 px pour les formulaires, 960 px pour les listes.
- Pas de multi-colonnes sur mobile ; sur grand écran, les cartes peuvent
  s'aligner en grille de 2.
- La barre d'onglets reste en bas ; ne pas la transformer en barre latérale
  sans revue de navigation.
- Les images distantes ont un fallback local ; aucune dépendance à une URL
  Unsplash unique.

---

## 10. Ce qui manque pour un livrable Figma

| Élément | État |
|---|---|
| Tokens couleurs / typo / espacement | ✅ décrits ici et dans le code |
| Composants et états | ✅ décrits ici |
| Maquettes des 10 écrans | ⛔ fichier Figma non fourni |
| Bibliothèque de composants Figma | ⛔ à recréer par le designer |
| Prototype cliquable | ⛔ à produire |

Ce document sert de base de reconstruction : un designer peut recréer les
écrans à l'identique à partir des tokens et des composants ci-dessus.
