import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Text } from 'react-native-paper';
import * as Speech from 'expo-speech';
import { colors } from '../../config/colors';
import { BogolanPattern } from '../../components/common/AfricanPattern';
import type { LanguageLesson, LessonWord } from '../../data/contentDefaults';
import { getLanguages } from '../../services/contentService';

export const LearnDetailScreen = ({ route, navigation }: any) => {
  const { language, languageId } = route.params || {};
  const [current, setCurrent] = useState<LanguageLesson | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getLanguages()
      .then((languages) => {
        if (!active) return;
        const found =
          languages.find((item) => item.id === languageId) ||
          languages.find((item) => item.name === language) ||
          null;
        setCurrent(found);
      })
      .catch(() => {
        if (active) setCurrent(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [language, languageId]);

  const displayName = current?.name || language || 'Langue';
  const words: LessonWord[] = current?.words || [];

  const speak = (text: string) => {
    // La synthèse vocale française donne une approximation utile de la prononciation.
    Speech.stop();
    Speech.speak(text, { language: 'fr-FR', rate: 0.8, pitch: 1.0 });
  };

  return (
    <View style={styles.container}>
      <BogolanPattern opacity={0.03} />
      
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Text style={styles.label}>INITIATION AU</Text>
          <Text style={styles.title}>{displayName}</Text>
          <View style={styles.divider} />
        </View>

        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : (
          <View style={styles.list}>
            {words.length === 0 && (
              <Text style={styles.emptyText}>Aucun mot n’est encore disponible pour cette langue.</Text>
            )}
            {words.map((item, index) => (
              <View key={index} style={styles.wordCard}>
                <View style={styles.wordInfo}>
                  <Text style={styles.frText}>{item.fr}</Text>
                  <Text style={styles.localText}>{item.local}</Text>
                  <Text style={styles.phoneticText}>{item.phonetic}</Text>
                </View>
                <TouchableOpacity
                  style={styles.audioBtn}
                  onPress={() => speak(item.local)}
                  accessibilityRole="button"
                  accessibilityLabel={`Écouter la prononciation de ${item.local}`}
                >
                  <Text style={styles.audioEmoji}>🔊</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        <TouchableOpacity 
          style={styles.aiButton}
          onPress={() => navigation.navigate('DjeliBot', { initialMessage: `Peux-tu m'en dire plus sur la langue ${displayName} ?` })}
        >
          <Text style={styles.aiEmoji}>🥁</Text>
          <Text style={styles.aiButtonText}>DEMANDER AU DJELIBOT</Text>
        </TouchableOpacity>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Le saviez-vous ?</Text>
          <Text style={styles.infoText}>
            La transmission d’une langue est le premier pas vers la préservation d’une culture. 
            En apprenant ces quelques mots, vous honorez la mémoire des anciens.
          </Text>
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
    padding: 25,
    paddingTop: 100, // Espace pour le header transparent de navigation
  },
  header: {
    marginBottom: 40,
  },
  label: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 10,
    color: colors.gold,
    letterSpacing: 3,
  },
  title: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 32,
    color: colors.text,
    marginTop: 5,
  },
  divider: {
    width: 40,
    height: 4,
    backgroundColor: colors.primary,
    marginTop: 15,
  },
  list: {
    gap: 15,
  },
  loadingWrap: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 14,
    color: colors.textLight,
    textAlign: 'center',
    paddingVertical: 20,
  },
  wordCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  wordInfo: {
    flex: 1,
  },
  frText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: colors.textLight,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  localText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 22,
    color: colors.primary,
  },
  phoneticText: {
    fontFamily: 'Poppins_300Light',
    fontSize: 12,
    color: colors.textMid,
    fontStyle: 'italic',
    marginTop: 2,
  },
  audioBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceWarm,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  audioEmoji: {
    fontSize: 18,
  },
  infoCard: {
    marginTop: 40,
    padding: 20,
    backgroundColor: colors.indigo,
  },
  infoTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 14,
    color: colors.gold,
    marginBottom: 10,
  },
  infoText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 14,
    color: colors.white,
    lineHeight: 22,
    opacity: 0.8,
  },
  aiButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceWarm,
    padding: 15,
    marginTop: 20,
    borderWidth: 1,
    borderColor: colors.gold,
    borderStyle: 'dashed',
  },
  aiEmoji: {
    fontSize: 20,
    marginRight: 10,
  },
  aiButtonText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 12,
    color: colors.primary,
    letterSpacing: 1,
  },
});
