import React from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from 'react-native-paper';
import MaterialCommunityIcons from '@expo/vector-icons/build/MaterialCommunityIcons';
import { colors } from '../../config/colors';
import { ScreenHeader } from '../../components/common/ScreenHeader';
import { useAppContext } from '../../store/AppProvider';
import { isDjeliaAdmin } from '../../services/adminAccess';

const SECTIONS = [
  {
    key: 'stories',
    icon: 'book-open-page-variant-outline',
    color: '#006838',
    title: 'Récits & contes',
    subtitle: 'Contes, fables, proverbes et coutumes',
    route: 'AdminStories',
  },
  {
    key: 'books',
    icon: 'bookshelf',
    color: '#B45309',
    title: 'Livres',
    subtitle: 'Titres, résumés, couvertures, PDF et audio',
    route: 'AdminCollection',
    params: { collection: 'books' },
  },
  {
    key: 'languages',
    icon: 'translate',
    color: '#1D4ED8',
    title: 'Langues & leçons',
    subtitle: 'Langues proposées et mots à apprendre',
    route: 'AdminCollection',
    params: { collection: 'languages' },
  },
  {
    key: 'products',
    icon: 'storefront-outline',
    color: '#9D174D',
    title: 'Produits',
    subtitle: 'Marché artisanal : produits et images',
    route: 'AdminCollection',
    params: { collection: 'products' },
  },
  {
    key: 'content',
    icon: 'text-box-multiple-outline',
    color: '#4C1D95',
    title: 'Textes & bannières',
    subtitle: 'Accueil, Welcome, Onboarding, images, DjeliBot',
    route: 'AdminContent',
  },
];

export const AdminHomeScreen = ({ navigation }: any) => {
  const { user } = useAppContext();

  if (!isDjeliaAdmin(user)) {
    return (
      <View style={styles.container}>
        <ScreenHeader title="Administration" subtitle="Accès réservé" onBack={() => navigation.goBack()} />
        <View style={styles.center}>
          <MaterialCommunityIcons name="shield-lock-outline" size={42} color={colors.textLight} />
          <Text style={styles.emptyTitle}>Accès réservé</Text>
          <Text style={styles.emptyText}>Connectez-vous avec le compte admin@djelia.com.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Administration"
        subtitle="Gérer tous les contenus Djelia"
        onBack={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.introCard}>
          <MaterialCommunityIcons name="shield-crown-outline" size={22} color="#C2410C" />
          <View style={{ flex: 1 }}>
            <Text style={styles.introTitle}>Espace administrateur</Text>
            <Text style={styles.introText}>
              Modifiez les contenus ici : les changements sont publiés dans Firestore, sans toucher au code.
            </Text>
          </View>
        </View>

        {SECTIONS.map((section) => (
          <TouchableOpacity
            key={section.key}
            style={styles.card}
            activeOpacity={0.8}
            onPress={() => navigation.navigate(section.route, section.params)}
          >
            <View style={[styles.iconWrap, { backgroundColor: section.color + '14' }]}>
              <MaterialCommunityIcons name={section.icon as any} size={24} color={section.color} />
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.cardTitle}>{section.title}</Text>
              <Text style={styles.cardSubtitle}>{section.subtitle}</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textLight} />
          </TouchableOpacity>
        ))}

        <Text style={styles.footer}>
          Compte connecté : {user?.email || '—'}
        </Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7F8' },
  scroll: { padding: 16, paddingBottom: 40 },
  introCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    borderRadius: 16,
    padding: 16,
    marginBottom: 18,
  },
  introTitle: { fontFamily: 'Poppins_700Bold', fontSize: 14, color: '#9A3412' },
  introText: { fontFamily: 'Poppins_400Regular', fontSize: 12, color: '#9A3412', marginTop: 2, lineHeight: 18 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#ECEEF0',
    padding: 14,
    marginBottom: 10,
  },
  iconWrap: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  cardBody: { flex: 1 },
  cardTitle: { fontFamily: 'Poppins_700Bold', fontSize: 14, color: colors.text },
  cardSubtitle: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: colors.textLight, marginTop: 2 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 10 },
  emptyTitle: { fontFamily: 'Poppins_700Bold', fontSize: 16, color: colors.text, textAlign: 'center' },
  emptyText: { fontFamily: 'Poppins_400Regular', fontSize: 13, color: colors.textLight, textAlign: 'center' },
  footer: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: colors.textLight, textAlign: 'center', marginTop: 20 },
});
