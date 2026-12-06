import React from 'react';
import { View, StyleSheet, TouchableOpacity, ImageBackground } from 'react-native';
import { Text } from 'react-native-paper';
import MaterialCommunityIcons from '@expo/vector-icons/build/MaterialCommunityIcons';
import { colors } from '../../config/colors';

type Props = {
  title: string;
  subtitle?: string;
  rightElement?: React.ReactNode;
  onBack?: () => void;
  backgroundImage?: any;
};

export const ScreenHeader = ({
  title,
  subtitle,
  rightElement,
  onBack,
  backgroundImage,
}: Props) => {
  const content = (
    <View style={styles.content}>
      <View style={styles.row}>
        {onBack ? (
          <TouchableOpacity
            onPress={onBack}
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel="Revenir en arrière"
            activeOpacity={0.85}
          >
            <MaterialCommunityIcons name="arrow-left" size={20} color={colors.white} />
          </TouchableOpacity>
        ) : null}
        <View style={styles.textContainer}>
          <Text
            style={[styles.title, backgroundImage ? styles.titleOnImage : null]}
            accessibilityRole="header"
            numberOfLines={1}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text style={[styles.subtitle, backgroundImage ? styles.subtitleOnImage : null]} numberOfLines={2}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {rightElement ? <View style={styles.right}>{rightElement}</View> : null}
      </View>
      <View style={[styles.borderLine, backgroundImage ? styles.borderLineOnImage : null]} />
    </View>
  );

  if (backgroundImage) {
    return (
      <View style={styles.imageWrapper}>
        <ImageBackground source={backgroundImage} style={styles.imageBg} imageStyle={styles.imageStyle}>
          <View style={styles.overlay}>{content}</View>
        </ImageBackground>
      </View>
    );
  }

  return <View style={styles.container}>{content}</View>;
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    paddingTop: 58,
    paddingHorizontal: 20,
    paddingBottom: 18,
  },
  imageWrapper: {
    overflow: 'hidden',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  imageBg: {
    width: '100%',
  },
  imageStyle: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  overlay: {
    paddingTop: 58,
    paddingHorizontal: 20,
    paddingBottom: 24,
    backgroundColor: 'rgba(8, 28, 20, 0.52)',
  },
  content: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 0,
    backgroundColor: colors.indigo,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 3,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 30,
    color: colors.text,
    letterSpacing: -0.5,
  },
  titleOnImage: {
    color: colors.white,
  },
  subtitle: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 13,
    color: colors.textLight,
    marginTop: 4,
  },
  subtitleOnImage: {
    color: 'rgba(255,255,255,0.84)',
  },
  right: {
    marginLeft: 12,
  },
  borderLine: {
    width: 54,
    height: 4,
    borderRadius: 4,
    backgroundColor: colors.gold,
    marginTop: 14,
  },
  borderLineOnImage: {
    backgroundColor: colors.gold,
  },
});
