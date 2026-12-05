# Production des 50 narrations audio — Djelia

**État actuel :** 1 enregistrement réel sur 50 (2 %)
**État du code :** ✅ lecteur audio, repli vocal et cache en place
**Blocage :** enregistrements de griots à produire et à valider culturellement

Ce document décrit la chaîne de production audio, les spécifications techniques,
la procédure d'intégration et les contrôles à effectuer. Il ne remplace pas les
enregistrements eux-mêmes : aucune voix de griot ne peut être générée par le
code.

---

## 1. État mesuré

Commande de contrôle :

```bash
npm run audit:audios
```

Résultat au dernier audit :

```text
récits            : 50
audio réel        : 1
synthèse vocale   : 49
taux de couverture: 2.0 %
```

Le seul enregistrement réel est `assets/audio/soundiatastory.mp3`, associé au
récit `1` (Soundiata Keïta) dans `src/services/dataService.ts`
(`BUNDLED_STORY_AUDIO`). Les 49 autres récits utilisent `expo-speech`, avec un
libellé explicite dans l'interface.

Le script génère aussi `docs/audios-a-produire.csv` : une ligne par récit, avec
le nom de fichier attendu, le statut et la source. Ce fichier sert de feuille de
route pour les enregistrements.

---

## 2. Spécifications techniques

| Paramètre | Valeur cible | Raison |
|---|---|---|
| Format | MP3 (fallback AAC/M4A accepté) | Compatibilité iOS, Android, web |
| Débit | 64–96 kbps, mono | Voix parlée : qualité suffisante, fichiers légers |
| Fréquence | 44,1 kHz | Standard |
| Loudness | −16 LUFS (ou normalisation douce) | Écoute confortable au casque et haut-parleur |
| Silences | < 1 s au début, < 2 s à la fin | Démarrage perçu rapide |
| Durée | 2–8 min selon le récit | Un conte long peut être découpé en parties |
| Métadonnées | Titre, artiste/griot, langue, droits | Traçabilité et crédit |
| Nommage | `recit-XX-slug.mp3` (fourni dans le CSV) | Évite les collisions et les accents |

> L'enregistrement actuel pèse 13,3 Mo. Pour 50 récits, un débit de 64 kbps
> mono ramène un fichier de 8 minutes à environ 3,8 Mo. Le streaming ne
> télécharge que le fichier du récit ouvert.

### Droits et consentement

- Faire signer une autorisation de diffusion au griot ou au détenteur des
  droits (nom, projet, supports, durée, territoire).
- Créditer le griot dans les métadonnées et, si possible, dans la fiche du
  récit.
- Vérifier les droits sur les éventuelles musiques ou bruits d'ambiance.
- Ne pas publier un enregistrement avant validation culturelle (voir § 5).

---

## 3. Chaîne de production recommandée

1. **Sélection éditoriale** — choisir l'ordre d'enregistrement en priorité :
   contes fondateurs, puis coutumes, puis fables et proverbes.
2. **Studio / captation** — micro-cravate ou micro cardioïde, pièce traitée,
   fréquence 48 kHz / 24 bits en source.
3. **Montage** — couper les hésitations, conserver le rythme oral, normaliser,
   exporter en MP3 mono 64–96 kbps.
4. **Contrôle qualité** — écouter sur téléphone, vérifier les noms propres, la
   prononciation et l'absence de bruit de fond.
5. **Validation culturelle** — relecture par un locuteur ou un spécialiste de la
   tradition concernée (voir § 5).
6. **Dépôt** — Firebase Storage ou `assets/audio/` pour les fichiers embarqués.
7. **Référencement** — renseigner `audioUrl` dans Firestore ou compléter
   `BUNDLED_STORY_AUDIO`.
8. **Vérification** — relancer `npm run audit:audios` et tester la lecture.

---

## 4. Intégration technique

### 4.1 Option recommandée : Firebase Storage + Firestore

1. Téléverser le fichier dans Storage, par exemple :
   `stories/audio/recit-01-soundiata-keita.mp3`.
2. Rendre le fichier lisible publiquement (ou générer une URL signée durable).
3. Mettre à jour le document Firestore du récit :

```json
{
  "audioUrl": "https://firebasestorage.googleapis.com/.../recit-01-soundiata-keita.mp3"
}
```

`dataService.ts` donne la priorité à `audioUrl` Firestore, puis au fichier
embarqué, puis à la synthèse vocale.

### 4.2 Option hors-ligne : fichier embarqué

Ajouter le fichier dans `assets/audio/` et le déclarer dans
`src/services/dataService.ts` :

```ts
const BUNDLED_STORY_AUDIO: Record<string, any> = {
  '1': require('../../assets/audio/soundiatastory.mp3'),
  '2': require('../../assets/audio/recit-02-la-trahison-de-l-hyene.mp3'),
};
```

Cette option augmente la taille du build. Elle est adaptée aux récits courts ou
à un mode hors-ligne strict, pas aux 50 fichiers.

### 4.3 Repli actuel

Si `audioUrl` est absent, `StoryDetailScreen` affiche `SpeechNarration` :

- la synthèse vocale est annoncée comme telle ;
- aucun enregistrement synthétique n'est présenté comme la voix d'un griot ;
- le lecteur audio affiche « NARRATION BIENTÔT DISPONIBLE ».

---

## 5. Validation culturelle

Chaque fiche doit être relue sur quatre points :

| Point | Question |
|---|---|
| Fidélité | Le récit respecte-t-il la version recueillie ? |
| Langue | Les noms propres, lieux et formules sont-ils correctement prononcés ? |
| Représentation | Le récit ne réduit-il pas une culture à un cliché ? |
| Crédit | Le griot, la communauté et la source sont-ils nommés ? |

Consigner la validation dans un tableau : `id`, `révision`, `validateur`,
`date`, `version audio`, `commentaire`. Une validation orale non documentée ne
suffit pas pour une mise en production.

---

## 6. Recette audio

Pour chaque récit :

- [ ] Le fichier se lance en moins de 2 s sur un réseau 3G.
- [ ] La durée affichée correspond au fichier.
- [ ] Play / pause, ±10 s et vitesse 1x–2x fonctionnent.
- [ ] La reprise après mise en arrière-plan ne bloque pas le lecteur.
- [ ] Le fichier est audible sur haut-parleur et au casque.
- [ ] Le nom du griot et la langue sont crédités.
- [ ] Le repli vocal n'apparaît plus pour ce récit.
- [ ] `npm run audit:audios` compte une couverture supplémentaire.

---

## 7. Ce qui reste externe

| Action | Prérequis |
|---|---|
| 49 enregistrements | Griots, studio, planning, budget |
| Autorisations de diffusion | Signatures des détenteurs de droits |
| Validation culturelle | Comité de relecture |
| Dépôt Storage | Projet Firebase (Storage nécessite le plan Blaze sur les nouveaux projets) |
| Test d'écoute terrain | Appareils et réseau réels |

Le code, le lecteur, le cache et le repli sont prêts. La couverture audio ne
peut pas être augmentée sans ces moyens humains et matériels.
