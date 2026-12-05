/**
 * Vérifie la présence des variables d'environnement attendues, sans afficher
 * leur valeur. Sert de préflight avant un déploiement ou un build mobile.
 *
 * Usage :
 *   npm run check:config
 *   npm run check:config -- --strict   # code de sortie 1 si un prérequis manque
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const strict = process.argv.includes('--strict');
const envPath = path.join(process.cwd(), '.env');

const parseEnv = (filePath) => {
  const values = new Map();
  if (!fs.existsSync(filePath)) return values;
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    const value = match[2].replace(/^['"]|['"]$/g, '').trim();
    values.set(match[1], value);
  }
  return values;
};

const localEnv = parseEnv(envPath);
const valueOf = (key) => process.env[key] || localEnv.get(key) || '';

const groups = [
  {
    name: 'Firebase (client)',
    required: true,
    keys: [
      'EXPO_PUBLIC_FIREBASE_API_KEY',
      'EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN',
      'EXPO_PUBLIC_FIREBASE_PROJECT_ID',
      'EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET',
      'EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
      'EXPO_PUBLIC_FIREBASE_APP_ID',
    ],
  },
  {
    name: 'OAuth Google',
    required: false,
    keys: [
      'EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID',
      'EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID',
      'EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID',
    ],
  },
  {
    name: 'OAuth Facebook',
    required: false,
    keys: ['EXPO_PUBLIC_FACEBOOK_APP_ID'],
  },
  {
    // Cette clé vit uniquement dans Vercel (ou le shell qui lance `vercel dev`).
    // Son absence d'un .env local est normale pour un simple build web.
    name: 'DjeliBot (serveur Vercel)',
    required: false,
    keys: ['GEMINI_API_KEY'],
  },
  {
    name: 'DjeliBot (client natif)',
    required: false,
    keys: ['EXPO_PUBLIC_AI_API_URL'],
  },
];

let missingRequired = 0;
let missingOptional = 0;

console.log('Préflight de configuration Djelia');
if (!fs.existsSync(envPath)) {
  console.log('  ⚠️  Aucun fichier .env local : les variables doivent venir de Vercel / EAS.');
}

for (const group of groups) {
  const missing = group.keys.filter((key) => !valueOf(key));
  const label = group.required ? 'obligatoire' : 'optionnel';
  if (missing.length === 0) {
    console.log(`  ✅ ${group.name} (${label})`);
    continue;
  }

  if (group.required) missingRequired += 1;
  else missingOptional += 1;

  const icon = group.required ? '❌' : '⛔';
  console.log(`  ${icon} ${group.name} (${label}) — manquant : ${missing.join(', ')}`);
}

if (!valueOf('GEMINI_API_KEY')) {
  console.log(
    '\nℹ️  GEMINI_API_KEY absente en local : normale pour un build web, ' +
      'obligatoire dans Vercel et pour `vercel dev`.'
  );
}

console.log(
  `\nRésultat : ${missingRequired} groupe(s) obligatoire(s) incomplet(s), ` +
    `${missingOptional} groupe(s) optionnel(s) non configuré(s).`
);

if (missingOptional > 0) {
  console.log(
    'Les groupes optionnels correspondent aux fonctions externes : OAuth (client IDs), ' +
      'clé Gemini côté Vercel, URL d’API pour les builds natifs. ' +
      'Voir docs/oauth-configuration.md et docs/builds-mobiles.md.'
  );
}

if (strict && missingRequired > 0) process.exit(1);
