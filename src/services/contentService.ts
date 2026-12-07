import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, isFirebaseConfigured, storage } from '../config/firebase';
import {
  DEFAULT_APP_CONTENT,
  DEFAULT_BOOKS,
  DEFAULT_LANGUAGES,
  DEFAULT_PRODUCTS,
  type AppContentMap,
  type Book,
  type LanguageLesson,
  type Product,
} from '../data/contentDefaults';
import { readContentCache, writeContentCache } from './storageService';

/**
 * Service central des contenus éditables depuis l'espace d'administration.
 *
 * Chaque lecture est « offline-first » : Firestore d'abord, puis le dernier
 * contenu mis en cache, puis les valeurs par défaut embarquées. Les écritures
 * sont réservées aux administrateurs par les règles Firestore.
 */

export type AdminCollectionKey = 'books' | 'languages' | 'products';

const CONTENT_TIMEOUT_MS = 8_000;

const withTimeout = <T,>(promise: Promise<T>, ms: number): Promise<T> =>
  new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('firestore-timeout')), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });

const ensureFirebase = () => {
  if (!isFirebaseConfigured) {
    throw new Error("Firebase n'est pas configuré. Les contenus ne peuvent pas être publiés.");
  }
};

const asString = (value: unknown, fallback = ''): string =>
  typeof value === 'string' ? value : fallback;

const asNumber = (value: unknown): number | undefined => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

const asArray = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);

// --- LIVRES ---

const bundledBookAudio = (id: string): any => DEFAULT_BOOKS.find((book) => book.id === id)?.audioUrl;

const normalizeBook = (id: string, data: Record<string, any>): Book => ({
  id,
  title: asString(data.title),
  author: asString(data.author),
  publisher: asString(data.publisher),
  audioUrl: asString(data.audioUrl) || bundledBookAudio(id),
  pdfUrl: asString(data.pdfUrl) || undefined,
  category: (asString(data.category, 'roman') as Book['category']) || 'roman',
  language: asString(data.language, 'Français'),
  duration: asString(data.duration) || undefined,
  pages: asNumber(data.pages),
  isPremium: !!data.isPremium,
  description: asString(data.description),
  coverColor: asString(data.coverColor, '#1B263B'),
  coverAccent: asString(data.coverAccent, '#F9D616'),
  coverIcon: asString(data.coverIcon, 'book-open-variant'),
});

const cacheableBook = (book: Book): Book => {
  const { audioUrl, ...rest } = book;
  return (typeof audioUrl === 'string' ? { ...rest, audioUrl } : rest) as Book;
};

const readCachedBooks = async (): Promise<Book[] | null> => {
  const cached = await readContentCache<Book[]>('books');
  if (!Array.isArray(cached) || cached.length === 0) return null;
  return cached.map((book) => ({ ...normalizeBook(book.id, book), id: book.id }));
};

export const getBooks = async (): Promise<Book[]> => {
  if (!isFirebaseConfigured) return (await readCachedBooks()) || DEFAULT_BOOKS;
  try {
    const snapshot = await withTimeout(getDocs(collection(db, 'books')), CONTENT_TIMEOUT_MS);
    if (snapshot.empty) return DEFAULT_BOOKS;
    const books = snapshot.docs.map((docSnap) => normalizeBook(docSnap.id, docSnap.data()));
    await writeContentCache('books', books.map(cacheableBook));
    return books;
  } catch (error) {
    console.warn('Firestore books fetch error, using fallback:', error);
    return (await readCachedBooks()) || DEFAULT_BOOKS;
  }
};

export const saveBook = async (id: string | null, input: Partial<Book>): Promise<string> => {
  ensureFirebase();
  const title = asString(input.title).trim();
  if (!title) throw new Error('Le titre du livre est obligatoire.');

  const data = {
    title,
    author: asString(input.author).trim(),
    publisher: asString(input.publisher).trim(),
    pdfUrl: asString(input.pdfUrl).trim() || null,
    audioUrl: typeof input.audioUrl === 'string' ? input.audioUrl.trim() || null : null,
    category: asString(input.category, 'roman') as Book['category'],
    language: asString(input.language).trim() || 'Français',
    duration: asString(input.duration).trim() || null,
    pages: asNumber(input.pages) || null,
    isPremium: !!input.isPremium,
    description: asString(input.description).trim(),
    coverColor: asString(input.coverColor, '#1B263B').trim() || '#1B263B',
    coverAccent: asString(input.coverAccent, '#F9D616').trim() || '#F9D616',
    coverIcon: asString(input.coverIcon, 'book-open-variant').trim() || 'book-open-variant',
    updatedAt: serverTimestamp(),
  };

  if (id) {
    await setDoc(doc(db, 'books', id), data, { merge: true });
    return id;
  }
  const created = await addDoc(collection(db, 'books'), { ...data, createdAt: serverTimestamp() });
  return created.id;
};

// --- LANGUES & LEÇONS ---

const normalizeLanguage = (id: string, data: Record<string, any>): LanguageLesson => ({
  id,
  name: asString(data.name),
  description: asString(data.description),
  color: asString(data.color, '#006838'),
  icon: (asString(data.icon, 'kora') as LanguageLesson['icon']) || 'kora',
  order: asNumber(data.order) || 0,
  words: asArray<Record<string, any>>(data.words)
    .map((word) => ({
      fr: asString(word?.fr),
      local: asString(word?.local),
      phonetic: asString(word?.phonetic),
    }))
    .filter((word) => word.fr || word.local),
});

const sortLanguages = (languages: LanguageLesson[]): LanguageLesson[] =>
  [...languages].sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, 'fr'));

export const getLanguages = async (): Promise<LanguageLesson[]> => {
  const cached = await readContentCache<LanguageLesson[]>('languages');
  const fallback = cached && cached.length > 0 ? cached.map((item) => normalizeLanguage(item.id, item)) : DEFAULT_LANGUAGES;
  if (!isFirebaseConfigured) return sortLanguages(fallback);
  try {
    const snapshot = await withTimeout(getDocs(collection(db, 'languages')), CONTENT_TIMEOUT_MS);
    if (snapshot.empty) return sortLanguages(DEFAULT_LANGUAGES);
    const languages = sortLanguages(
      snapshot.docs.map((docSnap) => normalizeLanguage(docSnap.id, docSnap.data()))
    );
    await writeContentCache('languages', languages);
    return languages;
  } catch (error) {
    console.warn('Firestore languages fetch error, using fallback:', error);
    return sortLanguages(fallback);
  }
};

export const saveLanguage = async (
  id: string | null,
  input: Partial<LanguageLesson>
): Promise<string> => {
  ensureFirebase();
  const name = asString(input.name).trim();
  if (!name) throw new Error('Le nom de la langue est obligatoire.');

  const words = asArray<Record<string, any>>(input.words)
    .map((word) => ({
      fr: asString(word?.fr).trim(),
      local: asString(word?.local).trim(),
      phonetic: asString(word?.phonetic).trim(),
    }))
    .filter((word) => word.fr || word.local);

  const data = {
    name,
    description: asString(input.description).trim(),
    color: asString(input.color, '#006838').trim() || '#006838',
    icon: asString(input.icon, 'kora') || 'kora',
    order: asNumber(input.order) || 0,
    words,
    updatedAt: serverTimestamp(),
  };

  if (id) {
    await setDoc(doc(db, 'languages', id), data, { merge: true });
    return id;
  }
  const created = await addDoc(collection(db, 'languages'), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return created.id;
};

// --- PRODUITS / MARCHÉ ---

const normalizeProduct = (id: string, data: Record<string, any>): Product => ({
  id,
  name: asString(data.name),
  artisan: asString(data.artisan),
  price: asString(data.price),
  category: asString(data.category),
  image: asString(data.image),
});

export const getProducts = async (): Promise<Product[]> => {
  const cached = await readContentCache<Product[]>('products');
  const fallback = cached && cached.length > 0 ? cached : DEFAULT_PRODUCTS;
  if (!isFirebaseConfigured) return fallback;
  try {
    const snapshot = await withTimeout(getDocs(collection(db, 'products')), CONTENT_TIMEOUT_MS);
    if (snapshot.empty) return DEFAULT_PRODUCTS;
    const products = snapshot.docs.map((docSnap) => normalizeProduct(docSnap.id, docSnap.data()));
    await writeContentCache('products', products);
    return products;
  } catch (error) {
    console.warn('Firestore products fetch error, using fallback:', error);
    return fallback;
  }
};

export const saveProduct = async (id: string | null, input: Partial<Product>): Promise<string> => {
  ensureFirebase();
  const name = asString(input.name).trim();
  if (!name) throw new Error('Le nom du produit est obligatoire.');

  const data = {
    name,
    artisan: asString(input.artisan).trim(),
    price: asString(input.price).trim(),
    category: asString(input.category).trim(),
    image: asString(input.image).trim(),
    updatedAt: serverTimestamp(),
  };

  if (id) {
    await setDoc(doc(db, 'products', id), data, { merge: true });
    return id;
  }
  const created = await addDoc(collection(db, 'products'), { ...data, createdAt: serverTimestamp() });
  return created.id;
};

// --- COLLECTIONS GÉNÉRIQUES (écrans admin) ---

export const getCollectionItems = async (key: AdminCollectionKey): Promise<any[]> => {
  if (key === 'books') return getBooks();
  if (key === 'languages') return getLanguages();
  return getProducts();
};

export const saveCollectionItem = async (
  key: AdminCollectionKey,
  id: string | null,
  input: Record<string, any>
): Promise<string> => {
  if (key === 'books') return saveBook(id, input);
  if (key === 'languages') return saveLanguage(id, input);
  return saveProduct(id, input);
};

export const deleteCollectionItem = async (key: AdminCollectionKey, id: string): Promise<void> => {
  ensureFirebase();
  await deleteDoc(doc(db, key, id));
};

/**
 * Au premier accès administrateur, les valeurs embarquées sont publiées dans
 * Firestore. Sans cela, supprimer un contenu par défaut ne serait pas durable :
 * la collection vide ferait réapparaître les valeurs de secours.
 */
export const ensureCollectionSeeded = async (key: AdminCollectionKey): Promise<boolean> => {
  ensureFirebase();
  const snapshot = await getDocs(collection(db, key));
  if (!snapshot.empty) return false;

  const defaults =
    key === 'books' ? DEFAULT_BOOKS : key === 'languages' ? DEFAULT_LANGUAGES : DEFAULT_PRODUCTS;

  await Promise.all(
    defaults.map((item) => {
      const { id, ...rest } = item as Record<string, any> & { id: string };
      const data: Record<string, any> = { ...rest };
      if (key === 'books' && typeof data.audioUrl !== 'string') {
        delete data.audioUrl;
      }
      return setDoc(doc(db, key, id), {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    })
  );
  return true;
};

// --- TEXTES & BANNIÈRES (document appContent/{clé}) ---

const mergeContent = <T,>(fallback: T, data: any): T => {
  if (Array.isArray(fallback)) {
    return (Array.isArray(data) ? data : fallback) as T;
  }
  if (fallback && typeof fallback === 'object') {
    const result: Record<string, any> = { ...(fallback as Record<string, any>) };
    Object.keys(fallback as Record<string, any>).forEach((key) => {
      const fallbackValue = (fallback as Record<string, any>)[key];
      const incoming = data && typeof data === 'object' ? data[key] : undefined;
      if (incoming === undefined || incoming === null) return;
      if (fallbackValue && typeof fallbackValue === 'object') {
        result[key] = mergeContent(fallbackValue, incoming);
      } else {
        result[key] = incoming;
      }
    });
    return result as T;
  }
  return (data !== undefined && data !== null ? data : fallback) as T;
};

export const getAppContent = async <K extends keyof AppContentMap>(
  key: K
): Promise<AppContentMap[K]> => {
  const fallback = DEFAULT_APP_CONTENT[key];
  const cached = await readContentCache<AppContentMap[K]>(`app_${key}`);

  if (!isFirebaseConfigured) {
    return cached ? mergeContent(fallback, cached) : fallback;
  }

  try {
    const snapshot = await withTimeout(
      getDoc(doc(db, 'appContent', key)),
      CONTENT_TIMEOUT_MS
    );
    if (!snapshot.exists()) return cached ? mergeContent(fallback, cached) : fallback;
    const merged = mergeContent(fallback, snapshot.data());
    await writeContentCache(`app_${key}`, merged);
    return merged;
  } catch (error) {
    console.warn(`Firestore appContent/${key} fetch error, using fallback:`, error);
    return cached ? mergeContent(fallback, cached) : fallback;
  }
};

export const saveAppContent = async <K extends keyof AppContentMap>(
  key: K,
  value: AppContentMap[K]
): Promise<void> => {
  ensureFirebase();
  await setDoc(
    doc(db, 'appContent', key),
    { ...(value as Record<string, any>), updatedAt: serverTimestamp() },
    { merge: true }
  );
  await writeContentCache(`app_${key}`, value);
};

// --- UPLOAD MÉDIA ---

export const uploadContentMedia = async (
  uri: string,
  kind: 'images' | 'audio'
): Promise<string> => {
  ensureFirebase();
  const response = await fetch(uri);
  const blob = await response.blob();
  const guessed = (uri.split('?')[0].split('.').pop() || (kind === 'images' ? 'jpg' : 'mp3')).toLowerCase();
  const extension = guessed.replace(/[^a-z0-9]/g, '') || (kind === 'images' ? 'jpg' : 'mp3');
  const name = `content/${kind}/${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;
  const storageRef = ref(storage, name);
  await uploadBytes(storageRef, blob);
  return getDownloadURL(storageRef);
};
