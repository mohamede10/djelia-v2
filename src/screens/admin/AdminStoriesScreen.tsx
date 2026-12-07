import React, { useCallback, useState } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, Alert, RefreshControl, TextInput } from 'react-native';
import { Text } from 'react-native-paper';
import MaterialCommunityIcons from '@expo/vector-icons/build/MaterialCommunityIcons';
import { useFocusEffect } from '@react-navigation/native';
import { colors } from '../../config/colors';
import { ScreenHeader } from '../../components/common/ScreenHeader';
import { useAppContext } from '../../store/AppProvider';
import { getCatalogue, deleteStoryRecord, type Story } from '../../services/dataService';

export const AdminStoriesScreen = ({ navigation }: any) => {
  const { user } = useAppContext();
  const [stories, setStories] = useState<Story[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const isAdmin = user?.email?.toLowerCase() === 'admin@djelia.com';

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const catalogue = await getCatalogue({ force: true });
      setStories(catalogue.stories);
    } catch (e: any) {
      Alert.alert('Erreur', e?.message || 'Impossible de charger les contenus.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const filtered = stories.filter((s) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return [s.title, s.category, s.region, s.ethnicGroup].some((v) => (v || '').toLowerCase().includes(q));
  });

  const confirmDelete = (story: Story) => {
    Alert.alert('Supprimer', `Supprimer "${story.title}" ?`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteStoryRecord(story.id);
            await load();
          } catch (e: any) {
            Alert.alert('Erreur', e?.message || 'Suppression impossible.');
          }
        },
      },
    ]);
  };

  if (!isAdmin) {
    return (
      <View style={styles.container}>
        <ScreenHeader title="Administration" subtitle="Accès réservé" onBack={() => navigation.goBack()} />
        <View style={styles.center}>
          <MaterialCommunityIcons name="shield-lock-outline" size={42} color={colors.textLight} />
          <Text style={styles.emptyTitle}>Accès réservé aux administrateurs</Text>
          <Text style={styles.emptyText}>Connectez-vous avec un compte admin pour gérer les contenus.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Administration"
        subtitle="Gérer les contenus Djelia"
        onBack={() => navigation.goBack()}
        rightElement={
          <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('AdminStoryForm', { storyId: null })}>
            <MaterialCommunityIcons name="plus" size={20} color={colors.white} />
          </TouchableOpacity>
        }
      />

      <View style={styles.searchWrap}>
        <MaterialCommunityIcons name="magnify" size={20} color={colors.textLight} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Rechercher un contenu..."
          placeholderTextColor={colors.textLight}
          style={styles.searchInput}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.primary} />}
        ListHeaderComponent={
          <Text style={styles.count}>{filtered.length} contenu(s)</Text>
        }
        ListEmptyComponent={!loading ? (
          <View style={styles.center}>
            <Text style={styles.emptyTitle}>Aucun contenu</Text>
            <Text style={styles.emptyText}>Ajoutez un conte, proverbe, fable ou coutume.</Text>
          </View>
        ) : null}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('AdminStoryForm', { storyId: item.id })} activeOpacity={0.8}>
            <View style={styles.cardIcon}>
              <MaterialCommunityIcons name={categoryIcon(item.category)} size={20} color={colors.primary} />
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
              <Text style={styles.cardMeta} numberOfLines={1}>{item.category} • {item.region} • {item.ethnicGroup}</Text>
            </View>
            <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('AdminStoryForm', { storyId: item.id })}>
              <MaterialCommunityIcons name="pencil-outline" size={20} color={colors.indigo} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={() => confirmDelete(item)}>
              <MaterialCommunityIcons name="trash-can-outline" size={20} color="#DC2626" />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const categoryIcon = (category: string) => {
  const c = (category || '').toLowerCase();
  if (c.includes('conte')) return 'book-open-page-variant-outline';
  if (c.includes('proverbe')) return 'comment-quote-outline';
  if (c.includes('fable')) return 'paw-outline';
  if (c.includes('coutume')) return 'earth';
  return 'file-document-outline';
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7F8' },
  searchWrap: {
    margin: 16, marginBottom: 8, backgroundColor: colors.white, borderRadius: 14, borderWidth: 1, borderColor: '#ECEEF0',
    paddingHorizontal: 12, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8,
  },
  searchInput: { flex: 1, fontFamily: 'Poppins_400Regular', fontSize: 14, color: colors.text, paddingVertical: 10 },
  list: { paddingHorizontal: 16, paddingBottom: 32 },
  count: { fontFamily: 'Poppins_700Bold', fontSize: 12, color: colors.textLight, marginBottom: 10, marginTop: 4 },
  card: {
    backgroundColor: colors.white, borderRadius: 16, borderWidth: 1, borderColor: '#ECEEF0', padding: 12,
    flexDirection: 'row', alignItems: 'center', marginBottom: 10,
  },
  cardIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: colors.primary + '12', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  cardBody: { flex: 1 },
  cardTitle: { fontFamily: 'Poppins_700Bold', fontSize: 14, color: colors.text },
  cardMeta: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: colors.textLight, marginTop: 2 },
  iconBtn: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  addBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center', justifyContent: 'center', padding: 32, gap: 10 },
  emptyTitle: { fontFamily: 'Poppins_700Bold', fontSize: 16, color: colors.text, textAlign: 'center' },
  emptyText: { fontFamily: 'Poppins_400Regular', fontSize: 13, color: colors.textLight, textAlign: 'center' },
});
