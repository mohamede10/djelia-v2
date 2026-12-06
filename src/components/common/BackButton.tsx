import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/build/MaterialCommunityIcons';
import { colors } from '../../config/colors';

type Props = {
  onPress: () => void;
};

export const BackButton = ({ onPress }: Props) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={styles.btn}
      accessibilityRole="button"
      accessibilityLabel="Revenir en arrière"
      activeOpacity={0.85}
    >
      <MaterialCommunityIcons name="arrow-left" size={20} color={colors.white} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  btn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.indigo,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
});
