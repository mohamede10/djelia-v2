/**
 * Audit de la couverture audio du catalogue.
 *
 * Le catalogue (`src/data/stories.ts`) est volontairement sans import : on le
 * transpile en mémoire pour pouvoir l'exécuter sous Node. Les assets audio
 * embarqués sont déclarés dans `src/services/dataService.ts` (`require(...)`),
 * car Metro ne sait pas les résoudre depuis un fichier importé par Node.
 *
 * Usage :
 *   npm run audit:audios          # rapport + docs/audios-a-produire.csv
 *   npm run audit:audios -- --check  # code de sortie 1 si un récit n'a pas d'audio réel
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import ts from 'typescript';

const root = process.cwd();
const storiesPath = path.join(root, 'src', 'data', 'stories.ts');
const dataServicePath = path.join(root, 'src', 'services', 'dataService.ts');
const csvPath = path.join(root, 'docs', 'audios-a-produire.csv');
const checkMode = process.argv.includes('--check');

const transpiled = ts.transpileModule(fs.readFileSync(storiesPath, 'utf8'), {
  compilerOptions: {
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2022,
  },
}).outputText;

const storiesModule = await import(
  `data:text/javascript;base64,${Buffer.from(transpiled).toString('base64')}`
);
const stories = storiesModule.INITIAL_STORIES;

const dataServiceSource = fs.readFileSync(dataServicePath, 'utf8');
const bundledAudio = new Map(
  [...dataServiceSource.matchAll(/'([^']+)':\s*require\('\.\.\/\.\.\/assets\/audio\/([^']+)'\)/g)].map(
    (match) => [match[1], match[2]]
  )
);

const csvEscape = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
const slug = (value) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);

const rows = stories.map((story) => {
  const realAudio = story.audioUrl || bundledAudio.get(story.id);
  return {
    id: story.id,
    titre: story.title,
    categorie: story.category,
    region: story.region,
    ethnie: story.ethnicGroup,
    fichier: `recit-${String(story.id).padStart(2, '0')}-${slug(story.title)}.mp3`,
    statut: realAudio ? 'enregistrement réel' : 'synthèse vocale (expo-speech)',
    source: realAudio ? 'asset embarqué' : '',
  };
});

const realCount = rows.filter((row) => row.statut === 'enregistrement réel').length;
const missingCount = rows.length - realCount;

const header = ['id', 'titre', 'categorie', 'region', 'ethnie', 'fichier', 'statut', 'source'];
const csv = [
  header.join(','),
  ...rows.map((row) => header.map((key) => csvEscape(row[key])).join(',')),
].join('\r\n');

fs.mkdirSync(path.dirname(csvPath), { recursive: true });
// BOM UTF-8 pour qu'Excel affiche correctement les accents.
fs.writeFileSync(csvPath, `\uFEFF${csv}\r\n`, 'utf8');

console.log('Couverture audio du catalogue Djelia');
console.log(`  récits            : ${rows.length}`);
console.log(`  audio réel        : ${realCount}`);
console.log(`  synthèse vocale   : ${missingCount}`);
console.log(`  taux de couverture: ${((realCount / rows.length) * 100).toFixed(1)} %`);
console.log(`  rapport CSV       : ${path.relative(root, csvPath)}`);

if (missingCount > 0) {
  console.log('\nRécits sans enregistrement réel :');
  for (const row of rows.filter((item) => item.statut !== 'enregistrement réel')) {
    console.log(`  ${row.id.padStart(2, '0')} · ${row.categorie} · ${row.titre}`);
  }
}

if (checkMode && missingCount > 0) {
  console.error(`\nÉchec : ${missingCount} récit(s) sans enregistrement de griot.`);
  process.exit(1);
}
