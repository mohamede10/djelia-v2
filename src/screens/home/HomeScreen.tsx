import React, { useEffect, useState, useRef } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Dimensions, Animated, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { Text } from 'react-native-paper';import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import MaterialCommunityIcons from '@expo/vector-icons/build/MaterialCommunityIcons';
import { StoryCard } from '../../components/common/StoryCard';
import {
  getCachedStories,
  getCatalogue,
  invalidateCatalogue,
  Story,
} from '../../services/dataService';
import { colors } from '../../config/colors';
import { BogolanPattern, KoraIcon, TamTamIcon, HutIcon, AIOrganicIcon } from '../../components/common/AfricanPattern';
import { SkeletonHero, SkeletonCard } from '../../components/common/Skeleton';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { DEFAULT_APP_CONTENT, type HomeContent } from '../../data/contentDefaults';
import { getAppContent } from '../../services/contentService';

const { height } = Dimensions.get('window');

/** Nombre de récits affichés sur l'accueil avant de renvoyer vers la recherche. */
const ARCHIVE_PREVIEW_COUNT = 6;

type Props = {
  navigation: NativeStackNavigationProp<any>;
};

const CATEGORIES = [
  { id: '2', name: 'Fables', icon: TamTamIcon, color: colors.accentRed },
  { id: '3', name: 'Proverbes', icon: HutIcon, color: colors.gold },
  { id: '1', name: 'Contes', icon: KoraIcon, color: colors.primary },
  { id: '4', name: 'Coutumes', icon: AIOrganicIcon, color: colors.indigo },
];

export const HomeScreen = ({ navigation }: Props) => {
  const { width } = useWindowDimensions();
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [degraded, setDegraded] = useState(false);
  const [catalogueSource, setCatalogueSource] = useState<'firestore' | 'cache' | 'local'>('local');
  const [savedAt, setSavedAt] = useState<number | undefined>(undefined);
  const [content, setContent] = useState<HomeContent>(DEFAULT_APP_CONTENT.home);
  const scrollY = useRef(new Animated.Value(0)).current;
  const isOnline = useOnlineStatus();
  const wasOffline = useRef(false);

  const fetchStories = async (force = false) => {
    try {
      const result = await getCatalogue({ force });
      setStories(result.stories);
      setCatalogueSource(result.source);
      setDegraded(result.degraded);
      setSavedAt(result.savedAt);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    getAppContent('home')
      .then((homeContent) => {
        if (!cancelled) setContent(homeContent);
      })
      .catch(() => undefined);

    // Affichage instantané du catalogue déjà enregistré (offline-first), puis
    // rafraîchissement depuis Firestore en arrière-plan. On ne signale pas
    // « hors ligne » ici : les données sont peut-être simplement en cours de
    // rafraîchissement. Seul `getCatalogue` sait si Firestore a échoué.
    (async () => {
      const cached = await getCachedStories();
      if (cancelled) return;
      if (cached.length > 0) {
        setStories(cached);
        setLoading(false);
      }
      fetchStories();
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    invalidateCatalogue();
    fetchStories(true);
  };

  // Retour en ligne : on relance la lecture Firestore, sans appel superflu au
  // montage (le chargement initial s'en charge déjà).
  useEffect(() => {
    if (!isOnline) {
      wasOffline.current = true;
      return;
    }
    if (!wasOffline.current) return;
    wasOffline.current = false;
    setRefreshing(true);
    invalidateCatalogue();
    fetchStories(true);
  }, [isOnline]);

  if (loading) {
    return (
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>DJELIA</Text>
        </View>
        <SkeletonHero />
        <View style={{ marginTop: 40 }}>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </View>
      </ScrollView>
    );
  }

  const featuredIndex =
    stories.length > 0 ? Math.floor(Date.now() / 86_400_000) % stories.length : 0;
  const featuredStory = stories[featuredIndex];
  const otherStories = stories.filter((_, index) => index !== featuredIndex);
  const previewStories = otherStories.slice(0, ARCHIVE_PREVIEW_COUNT);

  // La bannière s'affiche dès que l'appareil perd le réseau (signal immédiat,
  // même si le catalogue en mémoire est encore frais) ou quand Firestore a
  // échoué et que les données viennent du cache / du catalogue embarqué.
  const offline = !isOnline || degraded;
  const offlineMessage =
    catalogueSource === 'cache'
      ? `Hors ligne — catalogue enregistré${
          savedAt ? ` le ${new Date(savedAt).toLocaleDateString('fr-FR')}` : ''
        }`
      : !isOnline
      ? 'Hors ligne — récits issus de votre dernière connexion'
      : 'Hors ligne — catalogue embarqué dans l’application';

  return (
    <View style={styles.container}>
      <BogolanPattern opacity={0.03} />
      
      {/* WATERMARK VERTICAL DISCRET */}
      <View style={styles.verticalTitleWrapper} pointerEvents="none">
        <Text style={styles.verticalLetter}>B</Text>
        <Text style={styles.verticalLetter}>I</Text>
        <Text style={styles.verticalLetter}>B</Text>
        <Text style={styles.verticalLetter}>L</Text>
        <Text style={styles.verticalLetter}>I</Text>
        <Text style={styles.verticalLetter}>O</Text>
      </View>

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>DJELIA</Text>
          <View style={styles.headerLine} />
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => navigation.navigate('Search')}
            accessibilityRole="button"
            accessibilityLabel="Rechercher un récit"
          >
            <MaterialCommunityIcons name="magnify" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      {offline ? (
        <View style={styles.offlineBanner} accessibilityLiveRegion="polite">
          <MaterialCommunityIcons name="cloud-off-outline" size={14} color={colors.indigo} />
          <Text style={styles.offlineText}>{offlineMessage}</Text>
        </View>
      ) : null}

      <Animated.ScrollView 
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {/* SECTION : LE RÉCIT DU JOUR (GALLERY STYLE) */}
        {featuredStory && (
          <View style={styles.heroSection}>
            <View style={[styles.heroCard, { height: width < 500 ? 300 : width < 800 ? 380 : 480 }]}>
              <Image
                source={{ uri: featuredStory.imageUrl }}
                style={styles.heroImage}
                contentFit="cover"
                cachePolicy="memory-disk"
                transition={250}
                accessibilityLabel=""
              />
              <View style={styles.heroOverlay} />
              <View style={styles.goldBorder} />
              <View
                style={styles.heroContent}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              >
                <Text style={styles.heroMeta}>{featuredStory.region.toUpperCase()}</Text>
                <Text style={[styles.heroTitle, width < 500 && { fontSize: 34, lineHeight: 38 }]} numberOfLines={3}>{featuredStory.title}</Text>
                <View style={styles.heroAction}>
                  <Text style={styles.heroActionText}>{content.discoverLabel}</Text>
                  <MaterialCommunityIcons name="arrow-right" size={14} color={colors.gold} />
                </View>
              </View>
              {/* Zone cliquable posée sur le visuel : son nom accessible ne
                  contient aucun texte visible, ce qui évite le conflit
                  `label-content-name-mismatch` de Lighthouse. */}
              <TouchableOpacity
                style={styles.heroPressable}
                activeOpacity={0.9}
                onPress={() => navigation.navigate('StoryDetail', { id: featuredStory.id })}
                accessibilityRole="button"
                accessibilityLabel={`${featuredStory.region}, ${featuredStory.title}. Découvrir le récit`}
              />
            </View>
          </View>
        )}

        {/* SECTION : TOTEMS THÉMATIQUES */}
        <View style={styles.themesSection}>
          <Text style={styles.sectionTitle}>{content.themesTitle}</Text>
          <View style={styles.themesRow}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={styles.themeTotem}
                onPress={() => navigation.navigate('Search', { category: cat.name })}
                accessibilityRole="button"
                accessibilityLabel={`Explorer la catégorie ${cat.name}`}
              >
                <View style={[styles.shieldCard, { backgroundColor: cat.color }]}>
                  <View style={styles.shieldGlow} />
                  <BogolanPattern color={colors.white} opacity={0.15} />
                  <View style={styles.shieldContent}>
                    <cat.icon size={28} color={colors.white} />
                    <Text style={styles.shieldName} numberOfLines={1} adjustsFontSizeToFit>{cat.name}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* SECTION : SAGESSE ANCESTRALE (STÈLE STYLE) */}
         {/*<View style={styles.quoteCard}>
          <View style={styles.quoteDecor} />
          SECTION : SAGESSE ANCESTRALE (STÈLE STYLE) <Text style={styles.quoteText}>« La parole est le vêtement de la pensée. »</Text>
          <Text style={styles.quoteAuthor}>SAGESSE MANDINGUE</Text>
        </View>*/}

        {/* SECTION : DERNIÈRES ACQUISITIONS */}
        <View style={styles.librarySection}>
          <Text style={styles.sectionTitle}>{content.archivesTitle}</Text>
          {previewStories.map(item => (
            <StoryCard 
              key={item.id}
              story={item} 
              onPress={() => navigation.navigate('StoryDetail', { id: item.id })} 
            />
          ))}

          {otherStories.length > ARCHIVE_PREVIEW_COUNT && (
            <TouchableOpacity
              style={styles.exploreButton}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('Search')}
              accessibilityRole="button"
              accessibilityLabel="Explorer toute la bibliothèque"
            >
              <Text style={styles.exploreButtonText}>{content.exploreLabel}</Text>
              <MaterialCommunityIcons name="arrow-right" size={16} color={colors.white} />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.footerSpacer} />
      </Animated.ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 25,
    paddingBottom: 15,
  },
  headerLeft: { flexDirection: 'column' },
  headerTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 24,
    color: colors.text,
    letterSpacing: 4,
  },
  headerLine: {
    width: 20,
    height: 3,
    backgroundColor: colors.gold,
    marginTop: -2,
  },
  headerRight: { flexDirection: 'row' },
  iconBtn: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 22,
    marginLeft: 10,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 25,
    marginBottom: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.surfaceWarm,
    borderLeftWidth: 3,
    borderLeftColor: colors.indigo,
    borderRadius: 4,
  },
  offlineText: {
    flex: 1,
    fontFamily: 'Poppins_400Regular',
    fontSize: 11,
    color: colors.indigo,
  },
  verticalTitleWrapper: {
    position: 'absolute',
    right: 15,
    top: 0,
    height: height,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 0,
  },
  verticalLetter: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 50,
    color: colors.text,
    opacity: 0.04,
    lineHeight: 60,
  },
  heroSection: {
    paddingHorizontal: 25,
    marginTop: 15,
  },
  heroCard: {
    height: 480,
    backgroundColor: colors.primaryDark,
    position: 'relative',
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: '100%',
    opacity: 0.8,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  heroPressable: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 3,
  },
  goldBorder: {
    position: 'absolute',
    top: 20,
    left: 20,
    right: 20,
    bottom: 20,
    borderWidth: 0.5,
    borderColor: colors.gold + '40',
  },
  heroContent: {
    position: 'absolute',
    bottom: 40,
    left: 40,
    right: 40,
  },
  heroMeta: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 10,
    color: colors.gold,
    letterSpacing: 4,
    marginBottom: 10,
  },
  heroTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 38,
    color: colors.white,
    lineHeight: 46,
    marginBottom: 20,
  },
  heroAction: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroActionText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 9,
    color: colors.gold,
    letterSpacing: 2,
    marginRight: 10,
  },
  quoteCard: {
    margin: 25,
    padding: 35,
    backgroundColor: colors.surfaceWarm,
    alignItems: 'center',
    position: 'relative',
  },
  quoteDecor: {
    position: 'absolute',
    top: 15,
    left: 15,
    width: 20,
    height: 20,
    borderLeftWidth: 2,
    borderTopWidth: 2,
    borderColor: colors.gold,
  },
  quoteText: {
    fontFamily: 'PlayfairDisplay_400Regular',
    fontSize: 18,
    color: colors.text,
    textAlign: 'center',
    fontStyle: 'italic',
    lineHeight: 30,
  },
  quoteAuthor: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 10,
    color: colors.primary,
    marginTop: 20,
    letterSpacing: 3,
  },
  themesSection: {
    marginBottom: 36,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 12,
    color: colors.textMid,
    letterSpacing: 2,
    paddingHorizontal: 9,
    marginBottom: 20,
    textTransform: 'uppercase',
  },
  themesRow: {
    flexDirection: 'row',
    gap: 8,
  },
  themeTotem: {
    flex: 1,
    minWidth: 0,
  },
  shieldCard: {
    minHeight: 118,
    borderTopRightRadius: 28,
    borderBottomLeftRadius: 28,
    borderTopLeftRadius: 8,
    borderBottomRightRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    paddingHorizontal: 4,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 5,
  },
  shieldGlow: {
    position: 'absolute',
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: colors.white,
    opacity: 0.1,
  },
  shieldContent: {
    alignItems: 'center',
    zIndex: 2,
    gap: 10,
  },
  shieldName: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 12,
    color: colors.white,
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  totemIndicator: {
    width: 15,
    height: 2,
    marginTop: 8,
  },
  librarySection: {
    marginTop: 10,
  },
  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginHorizontal: 25,
    marginTop: 10,
    paddingVertical: 16,
    backgroundColor: colors.indigo,
  },
  exploreButtonText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 10,
    color: colors.white,
    letterSpacing: 2,
  },
  footerSpacer: {
    height: 60,
  },
});
