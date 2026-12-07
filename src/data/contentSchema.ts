import {
  DEFAULT_BOOKS,
  DEFAULT_LANGUAGES,
  DEFAULT_PRODUCTS,
  type Book,
  type LanguageLesson,
  type Product,
} from '../data/contentDefaults';
import type { AdminCollectionKey } from '../services/contentService';

export type AdminFieldType =
  | 'text'
  | 'textarea'
  | 'url'
  | 'image'
  | 'audio'
  | 'number'
  | 'switch'
  | 'select'
  | 'words'
  | 'color';

export type AdminField = {
  key: string;
  label: string;
  type: AdminFieldType;
  placeholder?: string;
  hint?: string;
  options?: string[];
  required?: boolean;
};

export type AdminCollectionSchema = {
  key: AdminCollectionKey;
  title: string;
  subtitle: string;
  icon: string;
  defaults: any[];
  fields: AdminField[];
  newItem: () => Record<string, any>;
  itemTitle: (item: any) => string;
  itemSubtitle: (item: any) => string;
};

const BOOK_CATEGORIES: Book['category'][] = ['roman', 'conte', 'poésie', 'histoire', 'jeunesse'];

export const ADMIN_COLLECTIONS: Record<AdminCollectionKey, AdminCollectionSchema> = {
  books: {
    key: 'books',
    title: 'Livres',
    subtitle: 'Bibliothèque : titres, résumés, couvertures, PDF et audio',
    icon: 'book-open-page-variant',
    defaults: DEFAULT_BOOKS,
    fields: [
      { key: 'title', label: 'Titre *', type: 'text', placeholder: 'Titre du livre', required: true },
      { key: 'author', label: 'Auteur', type: 'text', placeholder: 'Nom de l’auteur' },
      { key: 'publisher', label: 'Éditeur', type: 'text', placeholder: 'Maison d’édition' },
      { key: 'category', label: 'Catégorie', type: 'select', options: BOOK_CATEGORIES },
      { key: 'language', label: 'Langue', type: 'text', placeholder: 'Français / Mandingue' },
      { key: 'description', label: 'Résumé', type: 'textarea', placeholder: 'Présentation du livre' },
      { key: 'duration', label: 'Durée audio', type: 'text', placeholder: 'Ex : 14 min' },
      { key: 'pages', label: 'Nombre de pages', type: 'number', placeholder: 'Ex : 195' },
      { key: 'isPremium', label: 'Contenu premium', type: 'switch' },
      { key: 'coverColor', label: 'Couleur de couverture', type: 'color', hint: 'Code hexadécimal, ex : #006838' },
      { key: 'coverAccent', label: 'Couleur d’accent', type: 'color', hint: 'Code hexadécimal, ex : #F9D616' },
      { key: 'coverIcon', label: 'Icône de couverture', type: 'text', hint: 'Nom d’icône MaterialCommunityIcons, ex : feather' },
      { key: 'pdfUrl', label: 'Lien PDF', type: 'url', placeholder: 'https://...' },
      { key: 'audioUrl', label: 'Lien audio', type: 'audio', placeholder: 'https://... (mp3/m4a)' },
    ],
    newItem: () => ({
      title: '',
      author: '',
      publisher: '',
      category: 'roman',
      language: 'Français',
      description: '',
      duration: '',
      pages: '',
      isPremium: false,
      coverColor: '#006838',
      coverAccent: '#F9D616',
      coverIcon: 'book-open-variant',
      pdfUrl: '',
      audioUrl: '',
    }),
    itemTitle: (item: Book) => item.title || 'Livre sans titre',
    itemSubtitle: (item: Book) => [item.author, item.category].filter(Boolean).join(' • '),
  },
  languages: {
    key: 'languages',
    title: 'Langues & leçons',
    subtitle: 'Langues proposées et mots à apprendre',
    icon: 'translate',
    defaults: DEFAULT_LANGUAGES,
    fields: [
      { key: 'name', label: 'Nom de la langue *', type: 'text', placeholder: 'Ex : Mandingue', required: true },
      { key: 'description', label: 'Description', type: 'textarea', placeholder: 'Présentation de la langue' },
      { key: 'color', label: 'Couleur', type: 'color', hint: 'Code hexadécimal, ex : #006838' },
      { key: 'icon', label: 'Illustration', type: 'select', options: ['kora', 'tamtam', 'hut'] },
      { key: 'order', label: 'Ordre d’affichage', type: 'number', placeholder: '1, 2, 3...' },
      { key: 'words', label: 'Mots & expressions', type: 'words' },
    ],
    newItem: () => ({
      name: '',
      description: '',
      color: '#006838',
      icon: 'kora',
      order: 0,
      words: [],
    }),
    itemTitle: (item: LanguageLesson) => item.name || 'Langue sans nom',
    itemSubtitle: (item: LanguageLesson) => `${item.words?.length || 0} mot(s) • ${item.description || 'Sans description'}`,
  },
  products: {
    key: 'products',
    title: 'Produits',
    subtitle: 'Marché artisanal : produits, artisans, prix et images',
    icon: 'storefront-outline',
    defaults: DEFAULT_PRODUCTS,
    fields: [
      { key: 'name', label: 'Nom du produit *', type: 'text', placeholder: 'Ex : Masque Nimba', required: true },
      { key: 'artisan', label: 'Artisan', type: 'text', placeholder: 'Nom de l’artisan' },
      { key: 'price', label: 'Prix', type: 'text', placeholder: 'Ex : 250 000 FG' },
      { key: 'category', label: 'Catégorie', type: 'text', placeholder: 'SCULPTURE, TEXTILE...' },
      { key: 'image', label: 'Image', type: 'image', placeholder: 'https://...' },
    ],
    newItem: () => ({ name: '', artisan: '', price: '', category: '', image: '' }),
    itemTitle: (item: Product) => item.name || 'Produit sans nom',
    itemSubtitle: (item: Product) => [item.artisan, item.price].filter(Boolean).join(' • '),
  },
};
