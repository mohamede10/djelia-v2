import React, { useCallback, useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { Text } from 'react-native-paper';
import MaterialCommunityIcons from '@expo/vector-icons/build/MaterialCommunityIcons';
import { useFocusEffect } from '@react-navigation/native';
import { colors } from '../../config/colors';
import { ScreenHeader } from '../../components/common/ScreenHeader';
import { useAppContext } from '../../store/AppProvider';
import { isDjeliaAdmin } from '../../services/adminAccess';
import {
  deleteCollectionItem,
  ensureCollectionSeeded,
  getCollectionItems,
  type AdminCollectionKey,
} from '../../services/contentService';
import { ADMIN_COLLECTIONS } from '../../data/contentSchema';

export const AdminCollectionScreen = ({ navigation, route }: any) => {
  const { user } = useAppContext();
  const collection: AdminCollectionKey = route.params?.collection || 'books';
  const schema = ADMIN_COLLECTIONS[collection] || ADMIN_COLLECTIONS.books;

  const [items, setItems] = useState<any[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      if (isDjeliaAdmin(user)) {
        try {
          await ensureCollectionSeeded(collection);
        } catch (seedError) {
          console.warn('Seed admin impossible :', seedError);
        }
      }
      const data = await getCollectionItems(collection);
      setItems(data);
    } catch (error: any) {
      Alert.alert('Erreur', error?.message || 'Impossible de charger les contenus.');
    } finally {
      setLoading(false);
    }
  }, [collection, user]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const filtered = items.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return `${schema.itemTitle(item)} ${schema.itemSubtitle(item)}`.toLowerCase().includes(q);
  });

  const confirmDelete = (item: any) => {
    Alert.alert('Supprimer', `Supprimer « ${schema.itemTitle(item)} » ?`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteCollectionItem(collection, item.id);
            await load();
          } catch (error: any) {
            Alert.alert('Erreur', error?.message || 'Suppression impossible.');
          }
        },
      },
    ]);
  };

  if (!isDjeliaAdmin(user)) {
    return (
      <View style={styles.container}>
        <ScreenHeader title={schema.title} subtitle="Accès réservé" onBack={() => navigation.goBack()} />
        <View style={styles.center}>
          <Text style={styles.emptyText}>Accès réservé au compte admin@djelia.com.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScreenHeader
        title={schema.title}
        subtitle={schema.subtitle}
        onBack={() => navigation.goBack()}
        rightElement={
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => navigation.navigate('AdminItemForm', { collection, itemId: null })}
          >
            <MaterialCommunityIcons name="plus" size={20} color={colors.white} />
          </TouchableOpacity>
        }
      />

      <View style={styles.searchWrap}>
        <MaterialCommunityIcons name="magnify" size={20} color={colors.textLight} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Rechercher..."
          placeholderTextColor={colors.textLight}
          style={styles.searchInput}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.primary} />}
        ListHeaderComponent={<Text style={styles.count}>{filtered.length} élément(s)</Text>}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.center}>
              <MaterialCommunityIcons name={schema.icon as any} size={42} color={colors.textLight} />
              <Text style={styles.emptyTitle}>Aucun contenu</Text>
              <Text style={styles.emptyText}>Utilisez le bouton + pour ajouter un élément.</Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('AdminItemForm', { collection, itemId: item.id })}
          >
            <View style={styles.cardIcon}>
              <MaterialCommunityIcons name={schema.icon as any} size={20} color={colors.primary} />
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.cardTitle} numberOfLines={1}>{schema.itemTitle(item)}</Text>
              <Text style={styles.cardMeta} numberOfLines={1}>{schema.itemSubtitle(item)}</Text>
            </View>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => navigation.navigate('AdminItemForm', { collection, itemId: item.id })}
            >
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
