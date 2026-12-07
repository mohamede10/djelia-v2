import React, { useEffect, useState, useRef } from 'react';
import { View, StyleSheet, FlatList, Dimensions, Animated, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';
import { colors } from '../../config/colors';
import { BogolanPattern, KoraIcon, TamTamIcon, HutIcon } from '../../components/common/AfricanPattern';
import { markOnboardingAsSeen } from '../../services/storageService';
import { DEFAULT_APP_CONTENT, type OnboardingSlide } from '../../data/contentDefaults';
import { getAppContent } from '../../services/contentService';

const { width } = Dimensions.get('window');

const SLIDE_ICONS = [KoraIcon, TamTamIcon, HutIcon];

const BackgroundManager = ({
  scrollX,
  slides,
}: {
  scrollX: Animated.Value;
  slides: OnboardingSlide[];
}) => {
  return (
    <View style={StyleSheet.absoluteFill}>
      {slides.map((slide, i) => {
        const opacity = scrollX.interpolate({
          inputRange: [(i - 1) * width, i * width, (i + 1) * width],
          outputRange: [0, 1, 0],
          extrapolate: 'clamp',
        });
        return (
          <Animated.Image
            key={slide.id}  
            source={{ uri: slide.bg }}
            style={[StyleSheet.absoluteFill, { opacity }]}
            resizeMode="cover"
          />
        );
      })}
      <View style={styles.overlay} />
    </View>
  );
};

export const OnboardingScreen = ({ navigation }: any) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [slides, setSlides] = useState<OnboardingSlide[]>(DEFAULT_APP_CONTENT.onboarding.slides);
  const scrollX = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef<FlatList<OnboardingSlide>>(null);

  useEffect(() => {
    let active = true;
    getAppContent('onboarding')
      .then((value) => {
        if (active && value.slides.length > 0) setSlides(value.slides);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const finish = async () => {
    await markOnboardingAsSeen();
    navigation.replace('Welcome');
  };

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      const nextIndex = currentIndex + 1;
      flatListRef.current?.scrollToIndex({ index: nextIndex });
      setCurrentIndex(nextIndex);
    } else {
      finish();
    }
  };

  return (
    <View style={styles.container}>
      <BackgroundManager scrollX={scrollX} slides={slides} />
      <BogolanPattern opacity={0.1} color={colors.white} />

      <TouchableOpacity style={styles.skipBtn} onPress={finish}>
        <Text style={styles.skipText}>PASSER</Text>
      </TouchableOpacity>

      <FlatList
        ref={flatListRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: false })}
        onMomentumScrollEnd={(e) => setCurrentIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item, index }) => {
          const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
          const Icon = SLIDE_ICONS[index % SLIDE_ICONS.length] || KoraIcon;
          
          const opacity = scrollX.interpolate({
            inputRange,
            outputRange: [0, 1, 0],
          });

          const translateY = scrollX.interpolate({
            inputRange,
            outputRange: [50, 0, -50],
          });

          return (
            <View style={styles.slide}>
              <Animated.View style={[styles.iconWrapper, { opacity }]}>
                <Icon size={100} color={colors.gold} />
                <View style={[styles.accentLine, { backgroundColor: colors.gold }]} />
              </Animated.View>
              
              <Animated.View style={[styles.contentWrapper, { opacity, transform: [{ translateY }] }]}>
                <Text style={styles.subtitle}>{item.subtitle}</Text>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.description}>{item.description}</Text>
              </Animated.View>
            </View>
          );
        }}
      />

      <View style={styles.footer}>
        <View style={styles.pagination}>
          {slides.map((_, i) => {
            const scale = scrollX.interpolate({
              inputRange: [(i - 1) * width, i * width, (i + 1) * width],
              outputRange: [0.8, 1.4, 0.8],
              extrapolate: 'clamp',
            });
            const opacity = scrollX.interpolate({
              inputRange: [(i - 1) * width, i * width, (i + 1) * width],
              outputRange: [0.3, 1, 0.3],
              extrapolate: 'clamp',
            });
            return (
              <Animated.View 
                key={i} 
                style={[styles.dot, { transform: [{ scale }], opacity, backgroundColor: colors.gold }]} 
              />
            );
          })}
        </View>

        <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
          <Text style={styles.buttonText}>
            {currentIndex === slides.length - 1 ? 'REJOINDRE LA COUR' : 'SUIVANT'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  skipBtn: {
    position: 'absolute',
    top: 60,
    right: 30,
    zIndex: 10,
    padding: 8,
  },
  skipText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 10,
    letterSpacing: 2,
    color: 'rgba(255,255,255,0.7)',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  slide: {
    width: width,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  iconWrapper: {
    alignItems: 'center',
    marginBottom: 40,
  },
  accentLine: {
    width: 30,
    height: 2,
    marginTop: 15,
  },
  contentWrapper: {
    alignItems: 'center',
  },
  subtitle: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 10,
    color: colors.gold,
    letterSpacing: 4,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  title: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 42,
    textAlign: 'center',
    marginBottom: 20,
    color: colors.white,
    letterSpacing: 2,
  },
  description: {
    fontFamily: 'Poppins_300Light',
    fontSize: 15,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    lineHeight: 26,
    paddingHorizontal: 20,
  },
  footer: {
    position: 'absolute',
    bottom: 60,
    left: 40,
    right: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pagination: {
    flexDirection: 'row',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 8,
  },
  nextBtn: {
    paddingVertical: 12,
    paddingHorizontal: 25,
    backgroundColor: colors.gold,
    borderRadius: 30,
  },
  buttonText: {
    color: colors.indigo,
    fontFamily: 'Poppins_700Bold',
    letterSpacing: 1.5,
    fontSize: 11,
  },
});
