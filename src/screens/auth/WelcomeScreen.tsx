import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { Text } from 'react-native-paper';
import MaterialCommunityIcons from '@expo/vector-icons/build/MaterialCommunityIcons';
import {
  AIOrganicIcon,
  BogolanPattern,
  DjeliaLogo,
  HutIcon,
  KoraIcon,
  TamTamIcon,
} from '../../components/common/AfricanPattern';
import { colors } from '../../config/colors';
import { DEFAULT_APP_CONTENT, type WelcomeContent } from '../../data/contentDefaults';
import { getAppContent } from '../../services/contentService';

/**
 * Page d'accueil publique de Djelia.
 *
 * Elle présente l'objectif de l'application avant toute connexion et donne
 * accès au bouton « Connexion » (en haut) ainsi qu'aux appels à l'action
 * « Se connecter » / « Créer un compte ».
 */

const OBJECTIF_ICONS = [KoraIcon, TamTamIcon, HutIcon];
const PILIER_ICONS: React.ComponentProps<typeof MaterialCommunityIcons>['name'][] = [
  'book-open-page-variant-outline',
  'head-heart-outline',
  'translate',
  'bookmark-multiple-outline',
];

export const WelcomeScreen = ({ navigation }: any) => {
  const { width } = useWindowDimensions();
  const isWide = width >= 720;
  const [content, setContent] = useState<WelcomeContent>(DEFAULT_APP_CONTENT.welcome);

  useEffect(() => {
    let active = true;
    getAppContent('welcome')
      .then((value) => {
        if (active) setContent(value);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const goToLogin = () => navigation.navigate('Login');

  return (
    <View style={styles.container}>
      <BogolanPattern opacity={0.05} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.inner}>
          {/* En-tête public avec le bouton de connexion */}
          <View style={styles.topBar}>
            <View style={styles.brand}>
              <DjeliaLogo size={34} />
              <View>
                <Text style={styles.brandName}>DJELIA</Text>
                <Text style={styles.brandTagline}>{content.brandTagline}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.loginButton}
              onPress={goToLogin}
              accessibilityRole="button"
              accessibilityLabel="CONNEXION — se connecter à Djelia"
            >
              <MaterialCommunityIcons
                name="login"
                size={16}
                color={colors.primary}
              />
              <Text style={styles.loginButtonText}>Go</Text>
            </TouchableOpacity>
          </View>

          {/* Héros : mission de l'application */}
          {/* Bannière inspiration culture africaine */}
          <View style={styles.heroImageWrap}>
            <Image
              source={{ uri: content.heroImage }}
              style={[styles.heroImage, { height: isWide ? 340 : 240 }]}
              contentFit="cover"
              transition={300}
            />
            <View style={styles.heroImageOverlay}>
              <Text style={styles.heroImageKicker}>{content.heroImageKicker}</Text>
              <Text style={styles.heroImageTitle}>{content.heroImageTitle}</Text>
            </View>
          </View>

          <View style={styles.hero}>
            <Text style={styles.eyebrow}>{content.eyebrow}</Text>

            <Text style={[styles.title, isWide && styles.titleWide]}>
              {content.title}
            </Text>

            <Text style={styles.lead}>{content.lead}</Text>

            <View style={styles.heroBadge}>
              <MaterialCommunityIcons
                name="shield-check-outline"
                size={14}
                color={colors.primary}
              />
              <Text style={styles.heroBadgeText}>{content.heroBadge}</Text>
            </View>
          </View>

          {/* Galerie inspiration */}
          <View style={styles.gallerySection}>
            <Text style={styles.sectionLabel}>{content.galleryLabel}</Text>
            <Text style={styles.galleryTitle}>{content.galleryTitle}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.galleryScroll}>
              {content.gallery.map((img, index) => (
                <View key={`${img.uri}-${index}`} style={[styles.galleryCard, { width: isWide ? 220 : 170 }]}>
                  <Image
                    source={{ uri: img.uri }}
                    style={styles.galleryImage}
                    contentFit="cover"
                    transition={250}
                  />
                  <View style={styles.galleryOverlay}>
                    <Text style={styles.galleryLabel}>{img.label}</Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>

          {/* Objectif de l'application */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>{content.objectifLabel}</Text>
            <Text style={styles.sectionTitle}>{content.objectifTitle}</Text>
            <Text style={styles.paragraph}>{content.objectifText}</Text>
          </View>

          <View style={styles.objectifs}>
            {content.objectifs.map((objectif, index) => {
              const Icon = OBJECTIF_ICONS[index % OBJECTIF_ICONS.length] || KoraIcon;
              return (
                <View key={`${objectif.title}-${index}`} style={styles.objectifCard}>
                  <View style={styles.objectifIcon}>
                    <Icon size={26} color={colors.primary} />
                  </View>
                  <Text style={styles.objectifTitle}>{objectif.title}</Text>
                  <Text style={styles.objectifText}>{objectif.text}</Text>
                </View>
              );
            })}
          </View>

          {/* Ce que l'on trouve dans l'application */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>{content.appLabel}</Text>
            <Text style={styles.sectionTitle}>{content.appTitle}</Text>
          </View>

          <View style={styles.piliers}>
            {content.piliers.map((pilier, index) => (
              <View key={`${pilier.title}-${index}`} style={styles.pilierCard}>
                <View style={styles.pilierHeader}>
                  <MaterialCommunityIcons
                    name={PILIER_ICONS[index % PILIER_ICONS.length]}
                    size={20}
                    color={colors.indigo}
                  />
                  <Text style={styles.pilierTitle}>{pilier.title}</Text>
                </View>
                <Text style={styles.pilierText}>{pilier.text}</Text>
              </View>
            ))}
          </View>

          {/* Appel à l'action final */}
          <View style={styles.bottomCta}>
            <AIOrganicIcon size={40} color={colors.gold} />
            <Text style={styles.bottomTitle}>{content.bottomTitle}</Text>
            <Text style={styles.bottomText}>{content.bottomText}</Text>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={goToLogin}
              accessibilityRole="button"
              accessibilityLabel="Se connecter à Djelia"
            >
              <Text style={styles.primaryButtonText}>SE CONNECTER</Text>
              <MaterialCommunityIcons
                name="arrow-right"
                size={16}
                color={colors.white}
              />
            </TouchableOpacity>
          </View>

          <Text style={styles.footer}>{content.footer}</Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flexGrow: 1,
    paddingBottom: 48,
  },
  inner: {
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 48,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 48,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandName: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 18,
    color: colors.text,
    letterSpacing: 5,
  },
  brandTagline: {
    fontFamily: 'Poppins_300Light',
    fontSize: 8,
    color: colors.textLight,
    letterSpacing: 2,
    marginTop: 2,
  },
  loginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 30,
    paddingHorizontal: 18,
    paddingVertical: 10,
    backgroundColor: colors.white,
  },
  loginButtonText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 11,
    letterSpacing: 1.5,
    color: colors.primary,
  },
  heroImageWrap: {
    borderRadius: 24,
    overflow: 'hidden',
    marginBottom: 28,
    backgroundColor: colors.indigo,
  },
  heroImage: {
    width: '100%',
    height: 240,
  },
  heroImageOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingVertical: 18,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  heroImageKicker: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 10,
    letterSpacing: 2,
    color: colors.gold,
    marginBottom: 4,
  },
  heroImageTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 24,
    lineHeight: 30,
    color: colors.white,
  },
  gallerySection: {
    marginBottom: 40,
  },
  galleryTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 24,
    lineHeight: 32,
    color: colors.text,
    marginBottom: 16,
    maxWidth: 520,
  },
  galleryScroll: {
    paddingRight: 8,
    gap: 14,
  },
  galleryCard: {
    width: 170,
    height: 220,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: colors.surfaceWarm,
  },
  galleryImage: {
    width: '100%',
    height: '100%',
  },
  galleryOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 12,
    backgroundColor: 'rgba(0,0,0,0.28)',
  },
  galleryLabel: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 12,
    color: colors.white,
  },
  hero: {
    marginBottom: 56,
  },
  eyebrow: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 10,
    letterSpacing: 2.5,
    color: colors.primary,
    textTransform: 'uppercase',
    marginBottom: 16,
  },
  title: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 36,
    lineHeight: 44,
    color: colors.text,
    marginBottom: 20,
  },
  titleWide: {
    fontSize: 52,
    lineHeight: 62,
    maxWidth: 760,
  },
  lead: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 15,
    lineHeight: 26,
    color: colors.textMid,
    maxWidth: 640,
    marginBottom: 28,
  },
  ctaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 30,
    paddingHorizontal: 26,
    paddingVertical: 14,
  },
  primaryButtonText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 12,
    letterSpacing: 1.5,
    color: colors.white,
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: colors.borderDark,
    borderRadius: 30,
    paddingHorizontal: 24,
    paddingVertical: 13,
    backgroundColor: colors.white,
  },
  secondaryButtonText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 11,
    letterSpacing: 1.5,
    color: colors.textMid,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroBadgeText: {
    fontFamily: 'Poppins_300Light',
    fontSize: 11,
    color: colors.textLight,
  },
  section: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 10,
    letterSpacing: 2.5,
    color: colors.goldDark,
    marginBottom: 10,
  },
  sectionTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 26,
    lineHeight: 34,
    color: colors.text,
    marginBottom: 12,
  },
  paragraph: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 14,
    lineHeight: 24,
    color: colors.textMid,
    maxWidth: 720,
  },
  objectifs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 56,
  },
  objectifCard: {
    flexGrow: 1,
    flexBasis: 240,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 22,
  },
  objectifIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surfaceWarm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  objectifTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 16,
    color: colors.text,
    marginBottom: 6,
  },
  objectifText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 13,
    lineHeight: 21,
    color: colors.textMid,
  },
  piliers: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 56,
  },
  pilierCard: {
    flexGrow: 1,
    flexBasis: 220,
    backgroundColor: colors.surfaceWarm,
    borderRadius: 14,
    padding: 18,
    borderLeftWidth: 3,
    borderLeftColor: colors.gold,
  },
  pilierHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  pilierTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 14,
    color: colors.indigo,
  },
  pilierText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 13,
    lineHeight: 20,
    color: colors.textMid,
  },
  bottomCta: {
    backgroundColor: colors.indigo,
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
  },
  bottomTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 26,
    color: colors.white,
    marginTop: 12,
    marginBottom: 10,
    textAlign: 'center',
  },
  bottomText: {
    fontFamily: 'Poppins_300Light',
    fontSize: 13,
    lineHeight: 22,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    maxWidth: 480,
    marginBottom: 22,
  },
  footer: {
    textAlign: 'center',
    color: colors.textLight,
    fontFamily: 'Poppins_300Light',
    fontSize: 10,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginTop: 36,
  },
});
