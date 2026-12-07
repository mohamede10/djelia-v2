import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Modal,
  Pressable,
  ScrollView,
} from 'react-native';
import { Searchbar, Text, ActivityIndicator } from 'react-native-paper';
import MaterialCommunityIcons from '@expo/vector-icons/build/MaterialCommunityIcons';
import { StoryCard } from '../../components/common/StoryCard';
import { ScreenHeader } from '../../components/common/ScreenHeader';
import { EmptyState } from '../../components/common/EmptyState';
import {
  searchStories,
  resolveCategoryFilter,
  Story,
  STORY_REGIONS,
  STORY_ETHNIC_GROUPS,
  STORY_CATEGORY_FILTERS,
} from '../../services/dataService';
import { colors } from '../../config/colors';
import { BogolanPattern } from '../../components/common/AfricanPattern';
import { DEFAULT_APP_CONTENT } from '../../data/contentDefaults';
import { getAppContent } from '../../services/contentService';

const PAGE_SIZE = 20;

type DropdownProps = {
  label: string;
  value: string;
  options: string[];
  onSelect: (v: string) => void;
};

const FilterDropdown = ({ label, value, options, onSelect }: DropdownProps) => {
  const [open, setOpen] = useState(false);
  const active = value !== 'Toutes';

  return (
    <View style={styles.dropdownWrap}>
      <Text style={styles.filterLabel}>{label}</Text>
      <TouchableOpacity
        style={[styles.dropdownBtn, active && styles.dropdownBtnActive]}
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${label}. Valeur actuelle: ${value}`}
      >
        <Text style={[styles.dropdownBtnText, active && styles.dropdownBtnTextActive]} numberOfLines={1}>
          {value === 'Toutes' ? 'Toutes' : value}
        </Text>
        <MaterialCommunityIcons
          name={open ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={active ? colors.white : colors.textMid}
        />
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{label}</Text>
              <TouchableOpacity onPress={() => setOpen(false)} style={styles.modalClose}>
                <MaterialCommunityIcons name="close" size={18} color={colors.textMid} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {options.map((item) => {
                const selected = item === value;
                return (
                  <TouchableOpacity
                    key={item}
                    style={[styles.optionRow, selected && styles.optionRowSelected]}
                    onPress={() => {
                      onSelect(item);
                      setOpen(false);
                    }}
                  >
                    <Text style={[styles.optionText, selected && styles.optionTextSelected]}>{item}</Text>
                    {selected && <MaterialCommunityIcons name="check" size={18} color={colors.primary} />}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

export const SearchScreen = ({ navigation, route }: any) => {
  const initialCategory = resolveCategoryFilter(route.params?.category);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('Toutes');
  const [selectedEthnie, setSelectedEthnie] = useState('Toutes');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);

  const [results, setResults] = useState<Story[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshToken, setRefreshToken] = useState(0);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const manualRefreshRef = useRef(false);
  const [headerBg, setHeaderBg] = useState(DEFAULT_APP_CONTENT.banners.search);

  useEffect(() => {
    let active = true;
    getAppContent('banners')
      .then((banners) => {
        if (active) setHeaderBg(banners.search || DEFAULT_APP_CONTENT.banners.search);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (route.params?.category) {
      setSelectedCategory(resolveCategoryFilter(route.params.category));
    }
  }, [route.params?.category]);

  useEffect(() => {
    let cancelled = false;

    const fetchResults = async () => {
      setLoading(true);
      const regionFilter = selectedRegion === 'Toutes' ? undefined : selectedRegion;
      const ethnieFilter = selectedEthnie === 'Toutes' ? undefined : selectedEthnie;
      const categoryFilter = selectedCategory === 'Toutes' ? undefined : selectedCategory;

      try {
        const data = await searchStories(searchQuery, regionFilter, ethnieFilter, categoryFilter);
        if (cancelled) return;
        setResults(data);
        setVisibleCount(PAGE_SIZE);
      } catch (error) {
        if (!cancelled) {
          console.warn('Recherche Djelia indisponible :', error);
          setResults([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    };

    const delayDebounceFn = setTimeout(fetchResults, manualRefreshRef.current ? 0 : 500);
    manualRefreshRef.current = false;

    return () => {
      cancelled = true;
      clearTimeout(delayDebounceFn);
    };
  }, [searchQuery, selectedRegion, selectedEthnie, selectedCategory, refreshToken]);

  const visibleResults = results.slice(0, visibleCount);
  const hasMore = visibleCount < results.length;
  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedRegion !== 'Toutes' ||
    selectedEthnie !== 'Toutes' ||
    selectedCategory !== 'Toutes';

  const loadMore = () => {
    if (hasMore) {
      setVisibleCount((count) => Math.min(count + PAGE_SIZE, results.length));
    }
  };

  const handleRefresh = useCallback(() => {
    manualRefreshRef.current = true;
    setRefreshing(true);
    setRefreshToken((token) => token + 1);
  }, []);

  const clearFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedRegion('Toutes');
    setSelectedEthnie('Toutes');
    setSelectedCategory('Toutes');
  }, []);

  const renderStory = useCallback(
    ({ item }: { item: Story }) => (
      <StoryCard story={item} onPress={() => navigation.navigate('StoryDetail', { id: item.id })} />
    ),
    [navigation]
  );

  return (
    <View style={styles.container}>
      <BogolanPattern opacity={0.03} />
      <ScreenHeader
        title="Quête"
        subtitle="Explorez les secrets de l'histoire"
        onBack={() => navigation.goBack()}
        backgroundImage={{ uri: headerBg }}
      />

      <View style={styles.searchSection}>
        <Searchbar
          placeholder="Taper un mot-clé..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
          iconColor={colors.primary}
          placeholderTextColor={colors.textLight}
          inputStyle={styles.searchInput}
          accessibilityLabel="Rechercher un récit"
        />

        <View style={styles.filtersRow}>
          <FilterDropdown
            label="CATÉGORIE"
            value={selectedCategory}
            options={STORY_CATEGORY_FILTERS}
            onSelect={setSelectedCategory}
          />
          <FilterDropdown
            label="RÉGION"
            value={selectedRegion}
            options={STORY_REGIONS}
            onSelect={setSelectedRegion}
          />
          <FilterDropdown
            label="ETHNIE"
            value={selectedEthnie}
            options={STORY_ETHNIC_GROUPS}
            onSelect={setSelectedEthnie}
          />
        </View>

        {hasActiveFilters && (
          <TouchableOpacity style={styles.clearBtn} onPress={clearFilters}>
            <MaterialCommunityIcons name="filter-remove-outline" size={16} color={colors.primary} />
            <Text style={styles.clearBtnText}>Effacer les filtres</Text>
          </TouchableOpacity>
        )}
      </View>

      {loading && results.length === 0 && !refreshing ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Récolte des récits…</Text>
        </View>
      ) : (
        <FlatList
          data={visibleResults}
          keyExtractor={(item) => item.id}
          renderItem={renderStory}
          contentContainerStyle={styles.listContainer}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={6}
          maxToRenderPerBatch={8}
          windowSize={7}
          removeClippedSubviews
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[colors.primary]} tintColor={colors.primary} />
          }
          onEndReached={loadMore}
          onEndReachedThreshold={0.4}
          ListHeaderComponent={
            results.length > 0 ? (
              <Text style={styles.resultCount} accessibilityLiveRegion="polite">
                {results.length} récit{results.length > 1 ? 's' : ''} trouvé{results.length > 1 ? 's' : ''}
              </Text>
            ) : null
          }
          ListFooterComponent={
            hasMore ? (
              <TouchableOpacity
                style={styles.loadMoreButton}
                onPress={loadMore}
                accessibilityRole="button"
                accessibilityLabel="Charger les récits suivants"
              >
                <Text style={styles.loadMoreText}>CHARGER PLUS DE RÉCITS</Text>
              </TouchableOpacity>
            ) : null
          }
          ListEmptyComponent={
            <EmptyState
              title="Aucun récit trouvé"
              message="Le savoir que vous cherchez n'a pas encore été récolté. Essayez un autre mot-clé, une autre région ou une autre ethnie."
              icon="book-search-outline"
              actionLabel={hasActiveFilters ? 'EFFACER LES FILTRES' : undefined}
              onAction={hasActiveFilters ? clearFilters : undefined}
            />
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  searchSection: { padding: 20, backgroundColor: 'transparent' },
  searchBar: {
    backgroundColor: colors.white,
    elevation: 2,
    marginBottom: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: { fontFamily: 'Poppins_400Regular', fontSize: 15 },
  filtersRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  dropdownWrap: { flex: 1, minWidth: 0, marginBottom: 4 },
  filterLabel: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 9,
    color: colors.textLight,
    letterSpacing: 1,
    marginBottom: 6,
  },
  dropdownBtn: {
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dropdownBtnText: {
    flex: 1,
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: colors.text,
    marginRight: 4,
  },
  dropdownBtnTextActive: {
    color: colors.white,
    fontFamily: 'Poppins_700Bold',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
    justifyContent: 'center',
    padding: 20,
  },
  modalSheet: {
    maxHeight: '70%',
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: { fontFamily: 'Poppins_700Bold', fontSize: 15, color: colors.text },
  modalClose: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionRow: {
    minHeight: 48,
    paddingHorizontal: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  optionRowSelected: { backgroundColor: colors.primary + '10' },
  optionText: { fontFamily: 'Poppins_400Regular', fontSize: 14, color: colors.text },
  optionTextSelected: { fontFamily: 'Poppins_700Bold', color: colors.primary },
  clearBtn: {
    marginTop: 12,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
  },
  clearBtnText: { fontFamily: 'Poppins_400Regular', fontSize: 12, color: colors.primary },
  listContainer: { padding: 20, paddingTop: 4, flexGrow: 1 },
  resultCount: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: colors.textLight,
    marginBottom: 14,
  },
  loadMoreButton: {
    marginTop: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.primary,
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 14,
  },
  loadMoreText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 10,
    color: colors.primary,
    letterSpacing: 2,
  },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  loadingText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: colors.textLight,
    marginTop: 14,
  },
});
