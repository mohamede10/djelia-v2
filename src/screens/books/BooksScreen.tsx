import MaterialCommunityIcons from '@expo/vector-icons/build/MaterialCommunityIcons';
import React, { useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  ImageBackground,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../config/colors';

export type Book = {
  id: string;
  title: string;
  author: string;
  publisher: string;
  audioUrl?: any;
  pdfUrl?: string;
  category: 'roman' | 'conte' | 'poésie' | 'histoire' | 'jeunesse';
  language: string;
  duration?: string;
  pages?: number;
  isPremium: boolean;
  description: string;
  coverColor: string;
  coverAccent: string;
  coverIcon: string;
};

const MOCK_BOOKS: Book[] = [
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
    audioUrl: require('../../../assets/audio/soundiatastory.mp3'),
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
    author: "Lancinè Sylla",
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

const CATEGORIES = ['Tous', 'Roman', 'Conte', 'Poésie', 'Histoire', 'Jeunesse'];
const HEADER_BG = {
  uri: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?q=80&w=1600&auto=format&fit=crop',
};

export const BookCover = ({
  book,
  height = 160,
  iconSize = 40,
}: {
  book: Book;
  height?: number;
  iconSize?: number;
}) => (
  <View style={[coverStyles.container, { height, backgroundColor: book.coverColor }]}>
    <View style={[coverStyles.circle1, { borderColor: book.coverAccent + '30' }]} />
    <View style={[coverStyles.circle2, { borderColor: book.coverAccent + '20' }]} />
    <View style={[coverStyles.stripe, { backgroundColor: book.coverAccent }]} />
    <MaterialCommunityIcons name={book.coverIcon as any} size={iconSize} color={book.coverAccent} style={coverStyles.icon} />
    {book.isPremium && (
      <View style={coverStyles.premiumDot}>
        <MaterialCommunityIcons name="crown" size={10} color={book.coverColor} />
      </View>
    )}
  </View>
);

const coverStyles = StyleSheet.create({
  container: {
    width: '100%',
    height: 160,
    borderRadius: 10,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  circle1: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 20,
    top: -30,
    right: -30,
  },
  circle2: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 15,
    bottom: -20,
    left: -20,
  },
  stripe: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 4 },
  icon: { opacity: 0.9 },
  premiumDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#F9D616',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const BookCard = ({ book, onPress, cardWidth }: { book: Book; onPress: () => void; cardWidth: number }) => (
  <TouchableOpacity style={[cardStyles.container, { width: cardWidth }]} onPress={onPress} activeOpacity={0.85}>
    <BookCover book={book} />
    <View style={cardStyles.info}>
      <Text style={cardStyles.category}>{book.category}</Text>
      <Text style={cardStyles.title} numberOfLines={2}>{book.title}</Text>
      <Text style={cardStyles.author} numberOfLines={1}>{book.author}</Text>
      <View style={cardStyles.footer}>
        {book.audioUrl && <MaterialCommunityIcons name="headphones" size={13} color={colors.primary} />}
        {book.pdfUrl && <MaterialCommunityIcons name="file-pdf-box" size={13} color={colors.accentRed} />}
        {book.isPremium && (
          <View style={cardStyles.premiumTag}>
            <Text style={cardStyles.premiumText}>Premium</Text>
          </View>
        )}
      </View>
    </View>
  </TouchableOpacity>
);

const cardStyles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
    marginBottom: 14,
  },
  info: { padding: 12 },
  category: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 10,
    color: colors.textLight,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 3,
  },
  title: { fontFamily: 'Poppins_700Bold', fontSize: 13, color: colors.text, lineHeight: 18, marginBottom: 3 },
  author: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: colors.primary, marginBottom: 8 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  premiumTag: {
    backgroundColor: '#FFF8DC',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#F9D616',
    marginLeft: 'auto',
  },
  premiumText: { fontFamily: 'Poppins_700Bold', fontSize: 9, color: '#8A7000' },
});

export const BooksScreen = ({ navigation }: any) => {
  const { width } = useWindowDimensions();
  const [activeCategory, setActiveCategory] = useState('Tous');
  const [sortByTitle, setSortByTitle] = useState(false);
  const carouselRef = useRef<FlatList<Book>>(null);
  const [carouselIndex, setCarouselIndex] = useState(0);

  const horizontalPadding = 20;
  const gap = 12;
  const cardWidth = width >= 900 ? (width - horizontalPadding * 2 - gap * 3) / 4 : (width - horizontalPadding * 2 - gap) / 2;
  const featuredWidth = Math.min(width - 40, 420);

  const featured = MOCK_BOOKS[0];
  const carouselData = MOCK_BOOKS.slice(0, 4);

  useEffect(() => {
    if (carouselData.length <= 1) return;
    const timer = setInterval(() => {
      setCarouselIndex((prev) => {
        const next = (prev + 1) % carouselData.length;
        carouselRef.current?.scrollToOffset({ offset: next * (featuredWidth + 14), animated: true });
        return next;
      });
    }, 3200);
    return () => clearInterval(timer);
  }, [carouselData.length, featuredWidth]);

  const filtered = MOCK_BOOKS.filter((b) => {
    const matchCategory = activeCategory === 'Tous' || b.category.toLowerCase() === activeCategory.toLowerCase();
    return matchCategory;
  });

  const showFeatured = activeCategory === 'Tous';
  const gridData = showFeatured ? filtered.filter((b) => b.id !== featured.id) : filtered;
  const displayedBooks = sortByTitle ? [...gridData].sort((a, b) => a.title.localeCompare(b.title, 'fr')) : gridData;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />

      <ImageBackground source={HEADER_BG} style={styles.heroHeader} imageStyle={styles.heroHeaderImage}>
        <View style={styles.heroHeaderOverlay}>
          <View>
            <Text style={styles.headerSub}>DJELIA</Text>
            <Text style={styles.headerTitle}>Bibliothèque</Text>
            <Text style={styles.headerDesc}>Livres, contes et savoirs à portée de main.</Text>
          </View>
          <TouchableOpacity
            style={[styles.headerBtn, sortByTitle && styles.headerBtnActive]}
            onPress={() => setSortByTitle((value) => !value)}
            accessibilityRole="button"
            accessibilityLabel={sortByTitle ? 'Désactiver le tri alphabétique' : 'Trier les livres par titre'}
          >
            <MaterialCommunityIcons name="sort-alphabetical-ascending" size={22} color={colors.white} />
          </TouchableOpacity>
        </View>
      </ImageBackground>

      <FlatList
        data={displayedBooks}
        keyExtractor={(item) => item.id}
        numColumns={width >= 900 ? 4 : 2}
        key={width >= 900 ? 'grid-4' : 'grid-2'}
        columnWrapperStyle={[styles.row, { paddingHorizontal: horizontalPadding }]}
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {showFeatured && (
              <View style={styles.carouselSection}>
                <View style={styles.sectionHeaderPad}>
                  <Text style={styles.sectionTitle}>À la une</Text>
                  <Text style={styles.sectionCount}>Défilement automatique</Text>
                </View>
                <FlatList
                  ref={carouselRef}
                  data={carouselData}
                  keyExtractor={(item) => item.id}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  snapToInterval={featuredWidth + 14}
                  decelerationRate="fast"
                  contentContainerStyle={{ paddingHorizontal: 20 }}
                  onMomentumScrollEnd={(e) => {
                    const idx = Math.round(e.nativeEvent.contentOffset.x / (featuredWidth + 14));
                    setCarouselIndex(idx);
                  }}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={[featuredStyles.container, { width: featuredWidth, marginRight: 14 }]}
                      onPress={() => navigation.navigate('BookDetail', { book: item })}
                      activeOpacity={0.9}
                    >
                      <View style={[featuredStyles.bg, { backgroundColor: item.coverColor }]}>
                        <View style={featuredStyles.bgCircle} />
                        <View style={featuredStyles.bgCircle2} />
                        <View style={{ flex: 1, padding: 20, justifyContent: 'flex-end' }}>
                          <View style={featuredStyles.badge}>
                            <MaterialCommunityIcons name="star" size={10} color={item.coverColor} />
                            <Text style={[featuredStyles.badgeText, { color: item.coverColor }]}>À la une</Text>
                          </View>
                          <Text style={[featuredStyles.title, { color: item.coverAccent }]} numberOfLines={2}>{item.title}</Text>
                          <Text style={featuredStyles.author} numberOfLines={1}>{item.author}</Text>
                          <View style={featuredStyles.chips}>
                            {item.duration ? (
                              <View style={featuredStyles.chip}>
                                <MaterialCommunityIcons name="headphones" size={12} color="#fff" />
                                <Text style={featuredStyles.chipText}>{item.duration}</Text>
                              </View>
                            ) : null}
                            {item.pages ? (
                              <View style={featuredStyles.chip}>
                                <MaterialCommunityIcons name="book-open-variant" size={12} color="#fff" />
                                <Text style={featuredStyles.chipText}>{item.pages} pages</Text>
                              </View>
                            ) : null}
                          </View>
                        </View>
                        <View style={featuredStyles.iconSide}>
                          <MaterialCommunityIcons name={item.coverIcon as any} size={76} color={item.coverAccent + '40'} />
                        </View>
                      </View>
                    </TouchableOpacity>
                  )}
                />
                <View style={styles.dotsRow}>
                  {carouselData.map((_, i) => (
                    <View key={i} style={[styles.dot, i === carouselIndex && styles.dotActive]} />
                  ))}
                </View>
              </View>
            )}

            <FlatList
              horizontal
              data={CATEGORIES}
              keyExtractor={(item) => item}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.cats}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.catChip, activeCategory === item && styles.catChipActive]}
                  onPress={() => setActiveCategory(item)}
                >
                  <Text style={[styles.catText, activeCategory === item && styles.catTextActive]}>{item}</Text>
                </TouchableOpacity>
              )}
            />

            <View style={[styles.sectionHeader, { paddingHorizontal: horizontalPadding }]}>
              <Text style={styles.sectionTitle}>{activeCategory === 'Tous' ? 'Tous les livres' : activeCategory}</Text>
              <Text style={styles.sectionCount}>{filtered.length} titres</Text>
            </View>
          </>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialCommunityIcons name="book-off-outline" size={48} color={colors.border} />
            <Text style={styles.emptyText}>Aucun livre trouvé</Text>
          </View>
        }
        renderItem={({ item }) => (
          <BookCard book={item} cardWidth={cardWidth} onPress={() => navigation.navigate('BookDetail', { book: item })} />
        )}
      />

      <View style={styles.partnerBar}>
        <MaterialCommunityIcons name="handshake-outline" size={14} color={colors.gold} />
        <Text style={styles.partnerText}>En partenariat avec les maisons d'édition guinéennes</Text>
      </View>
    </SafeAreaView>
  );
};

const featuredStyles = StyleSheet.create({
  container: { borderRadius: 22, overflow: 'hidden', elevation: 6 },
  bg: { height: 170, flexDirection: 'row', overflow: 'hidden' },
  bgCircle: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(255,255,255,0.05)', top: -60, right: -40 },
  bgCircle2: { position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.04)', bottom: -40, left: 20 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#F9D616', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, marginBottom: 8 },
  badgeText: { fontFamily: 'Poppins_700Bold', fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  title: { fontFamily: 'Poppins_700Bold', fontSize: 16, lineHeight: 22, marginBottom: 4 },
  author: { fontFamily: 'Poppins_400Regular', fontSize: 12, color: 'rgba(255,255,255,0.75)', marginBottom: 12 },
  chips: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  chipText: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: '#fff' },
  iconSide: { width: 96, alignItems: 'center', justifyContent: 'center' },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  heroHeader: { marginBottom: 8 },
  heroHeaderImage: {},
  heroHeaderOverlay: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 22,
    backgroundColor: 'rgba(7, 35, 20, 0.55)',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerSub: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: 'rgba(255,255,255,0.75)', textTransform: 'uppercase', letterSpacing: 1.5 },
  headerTitle: { fontFamily: 'Poppins_700Bold', fontSize: 30, color: colors.white, lineHeight: 36 },
  headerDesc: { fontFamily: 'Poppins_400Regular', fontSize: 12, color: 'rgba(255,255,255,0.82)', marginTop: 6 },
  headerBtn: { width: 42, height: 42, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.16)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' },
  headerBtnActive: { backgroundColor: 'rgba(249,214,22,0.25)', borderColor: colors.gold },
  carouselSection: { marginTop: 10, marginBottom: 8 },
  sectionHeaderPad: { paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  dotsRow: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 12 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.borderDark },
  dotActive: { width: 18, backgroundColor: colors.primary },
  cats: { paddingHorizontal: 20, gap: 8, paddingVertical: 10 },
  catChip: { paddingHorizontal: 18, paddingVertical: 9, borderRadius: 24, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  catChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  catText: { fontFamily: 'Poppins_400Regular', fontSize: 13, color: colors.textMid },
  catTextActive: { color: colors.white, fontFamily: 'Poppins_700Bold' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, marginTop: 6 },
  sectionTitle: { fontFamily: 'Poppins_700Bold', fontSize: 16, color: colors.text },
  sectionCount: { fontFamily: 'Poppins_400Regular', fontSize: 12, color: colors.textLight },
  row: { justifyContent: 'space-between' },
  empty: { alignItems: 'center', paddingTop: 40, gap: 8 },
  emptyText: { fontFamily: 'Poppins_700Bold', fontSize: 15, color: colors.textMid },
  partnerBar: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.primary, paddingHorizontal: 16, paddingVertical: 10 },
  partnerText: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: colors.white },
});
