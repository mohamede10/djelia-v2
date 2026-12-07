import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, ImageBackground, useWindowDimensions } from 'react-native';
import { Text } from 'react-native-paper';
import MaterialCommunityIcons from '@expo/vector-icons/build/MaterialCommunityIcons';
import { ScreenHeader } from '../../components/common/ScreenHeader';
import { colors } from '../../config/colors';
import { KoraIcon, TamTamIcon, HutIcon, BogolanPattern } from '../../components/common/AfricanPattern';
import { DEFAULT_APP_CONTENT, type LanguageLesson } from '../../data/contentDefaults';
import { getAppContent, getLanguages } from '../../services/contentService';

const LANGUAGE_ICONS = {
  kora: KoraIcon,
  tamtam: TamTamIcon,
  hut: HutIcon,
};

export const LearnScreen = ({ navigation }: any) => {
  const { width } = useWindowDimensions();
  const carouselRef = useRef<FlatList<LanguageLesson>>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [languages, setLanguages] = useState<LanguageLesson[]>([]);
  const [headerBg, setHeaderBg] = useState(DEFAULT_APP_CONTENT.banners.learn);

  const cardWidth = Math.min(width - 56, 340);
  const snapInterval = cardWidth + 16;

  useEffect(() => {
    let active = true;
    getLanguages()
      .then((data) => {
        if (active) setLanguages(data);
      })
      .catch(() => {
        if (active) setLanguages([]);
      });
    getAppContent('banners')
      .then((banners) => {
        if (active) setHeaderBg(banners.learn || DEFAULT_APP_CONTENT.banners.learn);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (languages.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % languages.length;
        carouselRef.current?.scrollToOffset({ offset: next * snapInterval, animated: true });
        return next;
      });
    }, 3500);
    return () => clearInterval(timer);
  }, [languages.length, snapInterval]);

  return (
    <View style={styles.container}>
      <BogolanPattern opacity={0.03} />

      <ScreenHeader
        title="Langues"
        subtitle="Académie de la Parole"
        backgroundImage={{ uri: headerBg }}
      />

      <View style={styles.heroNote}>
        <Text style={styles.heroKicker}>QUÊTE LINGUISTIQUE</Text>
        <Text style={styles.heroText}>
          Choisis une langue et commence ton voyage au cœur des traditions orales.
        </Text>
      </View>

      <FlatList
        ref={carouselRef}
        data={languages}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        snapToInterval={snapInterval}
        decelerationRate="fast"
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialCommunityIcons name="translate-off" size={40} color={colors.border} />
            <Text style={styles.emptyText}>Aucune langue disponible</Text>
          </View>
        }
        onMomentumScrollEnd={(e) => {
          const idx = Math.round(e.nativeEvent.contentOffset.x / snapInterval);
          setActiveIndex(Math.max(0, Math.min(idx, languages.length - 1)));
        }}
        renderItem={({ item }) => {
          const Icon = LANGUAGE_ICONS[item.icon] || KoraIcon;
          return (
          <TouchableOpacity
            style={[styles.card, { width: cardWidth }]}
            activeOpacity={0.9}
            onPress={() => navigation.navigate('LearnDetail', { language: item.name, languageId: item.id })}
          >
            <ImageBackground
              source={{ uri: headerBg }}
              style={styles.cardBg}
              imageStyle={styles.cardBgImage}
            >
              <View style={styles.cardOverlay}>
                <View style={styles.headerRow}>
                  <View style={[styles.iconBox, { borderColor: item.color + '55', backgroundColor: item.color + '12' }]}>
                    <Icon size={24} color={item.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.langName}>{item.name}</Text>
                    <Text style={styles.langMeta}>Dialecte & culture</Text>
                  </View>
                  <View style={[styles.dot, { backgroundColor: item.color }]} />
                </View>
                <Text style={styles.langDesc}>{item.description}</Text>
                <View style={styles.footerRow}>
                  <Text style={[styles.actionText, { color: item.color }]}>S’INITIER</Text>
                  <View style={[styles.arrowPill, { backgroundColor: item.color + '18' }]}>
                    <MaterialCommunityIcons name="arrow-right" size={16} color={item.color} />
                  </View>
                </View>
              </View>
            </ImageBackground>
          </TouchableOpacity>
          );
        }}
      />

      <View style={styles.dotsRow}>
        {languages.map((_, i) => (
          <View key={i} style={[styles.pagerDot, i === activeIndex && styles.pagerDotActive]} />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  heroNote: {
    margin: 20,
    marginBottom: 16,
    padding: 18,
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heroKicker: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 10,
    letterSpacing: 1.6,
    color: colors.primary,
    marginBottom: 6,
  },
  heroText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 14,
    lineHeight: 22,
    color: colors.textMid,
  },
  card: {
    marginRight: 16,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 4,
  },
  cardBg: {
    minHeight: 280,
  },
  cardBgImage: {
    borderRadius: 24,
  },
  cardOverlay: {
    minHeight: 280,
    padding: 20,
    backgroundColor: 'rgba(255,251,245,0.93)',
    justifyContent: 'space-between',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  iconBox: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  langName: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 22,
    color: colors.text,
  },
  langMeta: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11,
    color: colors.textLight,
    marginTop: 2,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  langDesc: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 14,
    color: colors.textMid,
    lineHeight: 22,
    marginBottom: 18,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 11,
    letterSpacing: 1.2,
  },
  arrowPill: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    marginBottom: 24,
  },
  pagerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.borderDark,
  },
  pagerDotActive: {
    width: 22,
    backgroundColor: colors.primary,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
    gap: 8,
  },
  emptyText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 14,
    color: colors.textMid,
  },
});
