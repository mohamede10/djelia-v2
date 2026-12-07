/**
 * Contenus de référence de Djelia (livres, langues, produits, textes & bannières).
 *
 * Ces valeurs servent de fallback quand Firestore est vide ou indisponible.
 * L'espace d'administration écrit dans Firestore : les données ci-dessous ne
 * sont donc jamais la source de vérité dès qu'un contenu est publié.
 */

export type BookCategory = 'roman' | 'conte' | 'poésie' | 'histoire' | 'jeunesse';

export type Book = {
  id: string;
  title: string;
  author: string;
  publisher: string;
  audioUrl?: any;
  pdfUrl?: string;
  category: BookCategory;
  language: string;
  duration?: string;
  pages?: number;
  isPremium: boolean;
  description: string;
  coverColor: string;
  coverAccent: string;
  coverIcon: string;
};

export const DEFAULT_BOOKS: Book[] = [
  {
    id: '1',
    title: 'Les Soleils des Indépendances',
    author: 'Ahmadou Kourouma',
    publisher: 'Éditions Ganndal',
    category: 'roman',
    language: 'Français',
    duration: '4h 10min',
    pages: 195,
    isPremium: false,
    description: "Un chef-d'œuvre de la littérature africaine francophone qui raconte la désillusion post-coloniale.",
    coverColor: '#1B263B',
    coverAccent: '#F9D616',
    coverIcon: 'weather-sunny',
  },
  {
    id: '2',
    title: "Soundiata Keïta : L'Éveil du Lion",
    author: 'Griots du Manden',
    publisher: 'Éditions Guinée Livres',
    audioUrl: require('../../assets/audio/soundiatastory.mp3'),
    category: 'conte',
    language: 'Français / Mandingue',
    duration: '14 min',
    pages: 320,
    isPremium: false,
    description: "L'épopée de Soundiata Keïta racontée par un griot, entre mythe et histoire.",
    coverColor: '#006838',
    coverAccent: '#FFFFFF',
    coverIcon: 'microphone-variant',
  },
  {
    id: '3',
    title: 'Contes de la Savane',
    author: 'Collectif Griots Guinée',
    publisher: 'Éditions Ganndal',
    category: 'jeunesse',
    language: 'Français / Pular',
    duration: '1h 30min',
    pages: 88,
    isPremium: true,
    description: 'Une collection de contes traditionnels pour les enfants, narrés en français et en Pular.',
    coverColor: '#CE2029',
    coverAccent: '#F9D616',
    coverIcon: 'tree',
  },
  {
    id: '4',
    title: 'Poèmes du Fouta',
    author: 'Ibrahima Diallo',
    publisher: 'Éditions Sahel',
    category: 'poésie',
    language: 'Pular / Français',
    duration: '55min',
    pages: 112,
    isPremium: false,
    description: 'Des poèmes qui célèbrent la beauté du Fouta Djallon, ses montagnes, ses femmes et ses traditions.',
    coverColor: '#4A1942',
    coverAccent: '#F9D616',
    coverIcon: 'feather',
  },
  {
    id: '5',
    title: 'Histoire de la Guinée',
    author: 'Lancinè Sylla',
    publisher: 'Éditions Ganndal',
    category: 'histoire',
    language: 'Français',
    pages: 280,
    isPremium: true,
    description: "Une histoire complète de la Guinée depuis ses origines jusqu'à l'indépendance.",
    coverColor: '#8B4513',
    coverAccent: '#F9D616',
    coverIcon: 'map-marker-radius',
  },
  {
    id: '6',
    title: 'Sagesses Peules',
    author: 'Amadou Hampâté Bâ',
    publisher: 'Éditions Sahel',
    category: 'conte',
    language: 'Pular / Français',
    duration: '3h 20min',
    pages: 200,
    isPremium: false,
    description: 'Les grandes sagesses et proverbes du peuple Peul transmis de génération en génération.',
    coverColor: '#2C4A2E',
    coverAccent: '#F9D616',
    coverIcon: 'star-crescent',
  },
];

export type LessonWord = {
  fr: string;
  local: string;
  phonetic: string;
};

export type LanguageLesson = {
  id: string;
  name: string;
  description: string;
  color: string;
  icon: 'kora' | 'tamtam' | 'hut';
  order: number;
  words: LessonWord[];
};

export const DEFAULT_LANGUAGES: LanguageLesson[] = [
  {
    id: '1',
    name: 'Mandingue (Malinké)',
    description: "La langue de l'Empire du Mali, riche et mélodieuse. Le souffle du Manden.",
    color: '#006838',
    icon: 'kora',
    order: 1,
    words: [
      { fr: 'Bonjour', local: 'I ni tié', phonetic: '[ee-nee-tyay]' },
      { fr: 'Merci', local: 'I ni cè', phonetic: '[ee-nee-tshay]' },
      { fr: "S'il vous plaît", local: 'Hakè to', phonetic: '[ha-kay toh]' },
      { fr: 'Comment ça va ?', local: 'I ka kènè ?', phonetic: '[ee kah kay-nay]' },
      { fr: 'Au revoir', local: "K'an bèn", phonetic: '[kan-ben]' },
    ],
  },
  {
    id: '2',
    name: 'Pular',
    description: 'La langue du Fouta Djallon, poétique et pastorale. Le rythme des bergers.',
    color: '#CE2029',
    icon: 'tamtam',
    order: 2,
    words: [
      { fr: 'Bonjour', local: 'Tjarama', phonetic: '[tsha-rah-mah]' },
      { fr: 'Merci', local: 'Djarama', phonetic: '[djah-rah-mah]' },
      { fr: 'Comment ça va ?', local: 'A hiba e djam ?', phonetic: '[ah hee-bah ay djahm]' },
      { fr: 'Très bien', local: 'Djam tan', phonetic: '[djahm tahn]' },
      { fr: 'Au revoir', local: 'En nalla djam', phonetic: '[en nah-lah djahm]' },
    ],
  },
  {
    id: '3',
    name: 'Soussou',
    description: "Le rythme de la côte, direct et vibrant. L'âme de la Basse Guinée.",
    color: '#D97706',
    icon: 'hut',
    order: 3,
    words: [
      { fr: 'Bonjour', local: 'Tana mou ma', phonetic: '[tah-nah moo mah]' },
      { fr: 'Merci', local: 'Inouwali', phonetic: '[ee-noo-wah-lee]' },
      { fr: 'Comment ça va ?', local: 'I kènè ?', phonetic: '[ee kay-nay]' },
      { fr: 'Ça va bien', local: 'A kènè', phonetic: '[ah kay-nay]' },
      { fr: 'Au revoir', local: 'Sigué djam', phonetic: '[see-gay djahm]' },
    ],
  },
];

export type Product = {
  id: string;
  name: string;
  artisan: string;
  price: string;
  category: string;
  image: string;
};

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Masque Nimba Sacré',
    artisan: 'Maître Camara',
    price: '250 000 FG',
    category: 'SCULPTURE',
    image: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=800',
  },
  {
    id: '2',
    name: 'Pagne Lépi Authentique',
    artisan: 'Tisseuses de Labé',
    price: '150 000 FG',
    category: 'TEXTILE',
    image: 'https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?w=800',
  },
  {
    id: '3',
    name: 'Kora Traditionnelle',
    artisan: 'Atelier Keïta',
    price: '1 200 000 FG',
    category: 'INSTRUMENT',
    image: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=800',
  },
];

export type BannerContent = {
  books: string;
  learn: string;
  search: string;
  profile: string;
  djeliBot: string;
};

export type HomeContent = {
  themesTitle: string;
  archivesTitle: string;
  discoverLabel: string;
  exploreLabel: string;
};

export type GalleryImage = {
  uri: string;
  label: string;
};

export type TextBlock = {
  title: string;
  text: string;
};

export type WelcomeContent = {
  brandTagline: string;
  eyebrow: string;
  title: string;
  lead: string;
  heroBadge: string;
  heroImage: string;
  heroImageKicker: string;
  heroImageTitle: string;
  galleryLabel: string;
  galleryTitle: string;
  gallery: GalleryImage[];
  objectifLabel: string;
  objectifTitle: string;
  objectifText: string;
  objectifs: TextBlock[];
  appLabel: string;
  appTitle: string;
  piliers: TextBlock[];
  bottomTitle: string;
  bottomText: string;
  footer: string;
};

export type OnboardingSlide = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  watermark: string;
  bg: string;
};

export type OnboardingContent = {
  slides: OnboardingSlide[];
};

export type DjeliBotContent = {
  greeting: string;
  suggestions: string[];
};

export type AppContentMap = {
  banners: BannerContent;
  home: HomeContent;
  welcome: WelcomeContent;
  onboarding: OnboardingContent;
  djeliBot: DjeliBotContent;
};

export const DEFAULT_APP_CONTENT: AppContentMap = {
  banners: {
    books: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?q=80&w=1600&auto=format&fit=crop',
    learn: 'https://images.unsplash.com/photo-1523805009345-7448845a9e53?q=80&w=1600&auto=format&fit=crop',
    search: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?q=80&w=1600&auto=format&fit=crop',
    profile: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1600&auto=format&fit=crop',
    djeliBot: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1600&auto=format&fit=crop',
  },
  home: {
    themesTitle: 'LES CHEMINS DU SAVOIR',
    archivesTitle: 'ARCHIVES RÉCENTES',
    discoverLabel: 'DÉCOUVRIR LE RÉCIT',
    exploreLabel: 'EXPLORER TOUTE LA BIBLIOTHÈQUE',
  },
  welcome: {
    brandTagline: 'L’ESPRIT DE LA MÉMOIRE',
    eyebrow: 'MÉMOIRE VIVANTE · GUINÉE & MANDEN',
    title: 'La mémoire de l’Afrique, transmise autrement.',
    lead:
      "Djelia est une bibliothèque vivante consacrée à la culture guinéenne et manden. Elle rassemble les récits des anciens, les fait dialoguer avec le numérique et les transmet aux générations qui viennent.",
    heroBadge: 'Gratuit · Sans publicité · Pensé pour la Guinée',
    heroImage:
      'https://images.unsplash.com/photo-1523805009345-7448845a9e53?q=80&w=1200&auto=format&fit=crop',
    heroImageKicker: 'INSPIRATION',
    heroImageTitle: 'La richesse de la culture africaine',
    galleryLabel: 'INSPIRATION CULTURELLE',
    galleryTitle: 'Un héritage visuel et vivant',
    gallery: [
      {
        uri: 'https://images.unsplash.com/photo-1523805009345-7448845a9e53?q=80&w=1200&auto=format&fit=crop',
        label: 'Traditions vivantes',
      },
      {
        uri: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?q=80&w=1200&auto=format&fit=crop',
        label: 'Terres & paysages',
      },
      {
        uri: 'https://images.unsplash.com/photo-1590845947676-fa2576f401d2?q=80&w=1200&auto=format&fit=crop',
        label: 'Art & culture',
      },
      {
        uri: 'https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?q=80&w=1200&auto=format&fit=crop',
        label: 'Patrimoine africain',
      },
    ],
    objectifLabel: 'NOTRE OBJECTIF',
    objectifTitle: 'Préserver, rendre accessible, transmettre.',
    objectifText:
      'Beaucoup de récits se transmettent encore de bouche à oreille, et risquent de se perdre. Djelia leur donne un refuge durable : un catalogue consultable partout, des récits à lire et à écouter, et un griot numérique capable de répondre aux questions des curieux — sans jamais inventer ce que les sources ne disent pas.',
    objectifs: [
      {
        title: 'Préserver',
        text: 'Recueillir les contes, fables, proverbes et coutumes qui font la mémoire de la Guinée et du Manden.',
      },
      {
        title: 'Rendre accessible',
        text: 'Offrir cette mémoire à tous, où que l’on soit, dans une interface simple et bilingue.',
      },
      {
        title: 'Transmettre',
        text: 'Donner aux nouvelles générations les clés pour comprendre, parler et faire vivre cet héritage.',
      },
    ],
    appLabel: 'DANS L’APPLICATION',
    appTitle: 'Quatre chemins vers le savoir.',
    piliers: [
      {
        title: 'Récits',
        text: 'Contes, fables, proverbes et coutumes, classés par région et par ethnie.',
      },
      {
        title: 'DjeliBot',
        text: 'Un griot numérique qui répond à tes questions, catalogue et sources externes à l’appui.',
      },
      {
        title: 'Langues',
        text: 'Une initiation au mandingue, au pular et au soussou, à ton rythme.',
      },
      {
        title: 'Favoris',
        text: 'Retrouve les récits que tu aimes et construis ta propre bibliothèque.',
      },
    ],
    bottomTitle: 'Entre dans le cercle',
    bottomText:
      'Crée ton compte pour retrouver tes favoris, discuter avec DjeliBot et poursuivre ton apprentissage des langues.',
    footer: 'Gardons vivante la mémoire de l’Afrique',
  },
  onboarding: {
    slides: [
      {
        id: '1',
        title: 'ÉCOUTER',
        subtitle: 'Gardiens de la Parole',
        description:
          'Plongez dans les récits qui ont forgé notre identité. La voix des anciens n’est jamais perdue, elle attend d’être entendue.',
        watermark: 'SAGESSE',
        bg: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=1000',
      },
      {
        id: '2',
        title: 'INTERROGER',
        subtitle: 'Mémoire Augmentée',
        description:
          'Le DjeliBot fusionne des siècles de tradition avec la puissance du numérique pour répondre à vos quêtes de savoir.',
        watermark: 'ESPRIT',
        bg: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1000',
      },
      {
        id: '3',
        title: 'TRANSMETTRE',
        subtitle: 'Héritage Éternel',
        description:
          'Maîtrisez nos langues et nos arts. Devenez, à votre tour, le maillon qui unit hier à demain.',
        watermark: 'RACINES',
        bg: 'https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?w=1000',
      },
    ],
  },
  djeliBot: {
    greeting:
      "N'ba di {name} ! Entre dans le cercle de la parole. Je suis DjeliBot, le souffle de tes ancêtres. Mon savoir est vaste comme le fleuve Niger et profond comme les racines d'un baobab millénaire. Que souhaites-tu explorer dans notre précieux héritage aujourd'hui ?",
    suggestions: ['Qui es-tu ?', 'Soundiata Keïta', 'Le masque Nimba'],
  },
};
