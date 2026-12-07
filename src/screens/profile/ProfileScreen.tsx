import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, ImageBackground } from 'react-native';
import { Avatar, Text } from 'react-native-paper';
import MaterialCommunityIcons from '@expo/vector-icons/build/MaterialCommunityIcons';
import { colors } from '../../config/colors';
import { useAppContext } from '../../store/AppProvider';
import { getStories } from '../../services/dataService';
import { getAppContent } from '../../services/contentService';
import { isDjeliaAdmin } from '../../services/adminAccess';
import { DEFAULT_APP_CONTENT } from '../../data/contentDefaults';

export const ProfileScreen = ({ navigation }: any) => {
  const { user, favorites, logout } = useAppContext();
  const [storyCount, setStoryCount] = useState(0);
  const [headerBg, setHeaderBg] = useState(DEFAULT_APP_CONTENT.banners.profile);

  useEffect(() => {
    getStories()
      .then((stories) => setStoryCount(stories.length))
      .catch(() => setStoryCount(0));
    getAppContent('banners')
      .then((banners) => setHeaderBg(banners.profile || DEFAULT_APP_CONTENT.banners.profile))
      .catch(() => undefined);
  }, []);

  const isAdmin = isDjeliaAdmin(user);
  const languagesCount = user?.preferredLanguages?.length || 0;
  const initials = user?.name?.substring(0, 2).toUpperCase() || 'DJ';

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <ImageBackground source={{ uri: headerBg }} style={styles.hero} imageStyle={styles.heroImage}>
          <View style={styles.heroOverlay}>
            <View style={styles.heroTopRow}>
              <Text style={styles.brand}>DJELIA</Text>
              <TouchableOpacity
                style={styles.editTopBtn}
                onPress={() => navigation.navigate('EditProfile')}
                accessibilityRole="button"
                accessibilityLabel="Modifier le profil"
              >
                <MaterialCommunityIcons name="pencil-outline" size={18} color={colors.white} />
              </TouchableOpacity>
            </View>

            <View style={styles.profileCard}>
              <View style={styles.avatarWrap}>
                {user?.photoUrl ? (
                  <Avatar.Image size={84} source={{ uri: user.photoUrl }} style={styles.avatar} />
                ) : (
                  <Avatar.Text size={84} label={initials} style={styles.avatar} labelStyle={styles.avatarLabel} />
                )}
                <View style={styles.onlineDot} />
              </View>
              <View style={styles.profileInfo}>
                <Text style={styles.name} numberOfLines={1}>{user?.name || 'Gardien Djelia'}</Text>
                <Text style={styles.email} numberOfLines={1}>{user?.email || 'Membre de la communauté'}</Text>
                <View style={styles.rankBadge}>
                  <MaterialCommunityIcons name="shield-star-outline" size={13} color={colors.primary} />
                  <Text style={styles.rankText}>{isAdmin ? 'Administrateur' : 'Gardien du savoir'}</Text>
                </View>
              </View>
            </View>
          </View>
        </ImageBackground>

        <View style={styles.body}>
          <View style={styles.statsRow}>
            <StatCard icon="heart-outline" value={String(favorites.length)} label="Favoris" accent="#E85D75" />
            <StatCard icon="translate" value={String(languagesCount)} label="Langues" accent={colors.primary} />
            <StatCard icon="book-open-page-variant-outline" value={String(storyCount)} label="Récits" accent={colors.indigo} />
          </View>

          <Text style={styles.sectionTitle}>Mon espace</Text>
          <View style={styles.menuCard}>
            <MenuItem
              icon="heart-multiple-outline"
              iconBg="#FDECEF"
              iconColor="#E85D75"
              title="Mes récits favoris"
              subtitle="Retrouvez vos contenus sauvegardés"
              onPress={() => navigation.navigate('Favorites')}
            />
            <MenuItem
              icon="account-edit-outline"
              iconBg={colors.primary + '12'}
              iconColor={colors.primary}
              title="Modifier mon identité"
              subtitle="Nom, photo et langues préférées"
              onPress={() => navigation.navigate('EditProfile')}
              last={!isAdmin}
            />
            {isAdmin && (
              <MenuItem
                icon="shield-crown-outline"
                iconBg="#FFF7ED"
                iconColor="#C2410C"
                title="Administration"
                subtitle="Gérer tous les contenus de Djelia"
                onPress={() => navigation.navigate('AdminHome')}
                last
              />
            )}
          </View>

          <Text style={styles.sectionTitle}>Paramètres</Text>
          <View style={styles.menuCard}>
            <MenuItem
              icon="shield-check-outline"
              iconBg="#F3F4F6"
              iconColor={colors.textLight}
              title="Mes badges & titres"
              subtitle="Bientôt disponible"
              muted
              trailing="Bientôt"
            />
            <MenuItem
              icon="bell-outline"
              iconBg="#F3F4F6"
              iconColor={colors.textLight}
              title="Notifications"
              subtitle="Bientôt disponible"
              muted
              trailing="Bientôt"
              last
            />
          </View>

          <TouchableOpacity style={styles.logoutBtn} onPress={logout} accessibilityRole="button" accessibilityLabel="Se déconnecter">
            <MaterialCommunityIcons name="logout" size={18} color="#DC2626" />
            <Text style={styles.logoutText}>Se déconnecter</Text>
          </TouchableOpacity>

          <Text style={styles.versionText}>Djelia · Culture & transmission</Text>
        </View>
      </ScrollView>
    </View>
  );
};

const StatCard = ({ icon, value, label, accent }: { icon: any; value: string; label: string; accent: string }) => (
  <View style={styles.statCard}>
    <View style={[styles.statIconWrap, { backgroundColor: accent + '14' }]}>
      <MaterialCommunityIcons name={icon} size={18} color={accent} />
    </View>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const MenuItem = ({
  icon,
  iconBg,
  iconColor,
  title,
  subtitle,
  onPress,
  muted,
  trailing,
  last,
}: {
  icon: any;
  iconBg: string;
  iconColor: string;
  title: string;
  subtitle: string;
  onPress?: () => void;
  muted?: boolean;
  trailing?: string;
  last?: boolean;
}) => {
  const content = (
    <View style={[styles.menuItem, last && styles.menuItemLast]}>
      <View style={[styles.menuIconWrap, { backgroundColor: iconBg }]}>
        <MaterialCommunityIcons name={icon} size={20} color={iconColor} />
      </View>
      <View style={styles.menuTextWrap}>
        <Text style={[styles.menuTitle, muted && styles.menuTitleMuted]}>{title}</Text>
        <Text style={styles.menuSubtitle}>{subtitle}</Text>
      </View>
      {trailing ? (
        <View style={styles.trailingBadge}>
          <Text style={styles.trailingBadgeText}>{trailing}</Text>
        </View>
      ) : (
        <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textLight} />
      )}
    </View>
  );

  if (!onPress) return content;
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.75} accessibilityRole="button" accessibilityLabel={title}>
      {content}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7F8' },
  scrollContent: { paddingBottom: 36 },
  hero: { minHeight: 280 },
  heroImage: {},
  heroOverlay: {
    minHeight: 280,
    paddingTop: 56,
    paddingHorizontal: 20,
    paddingBottom: 24,
    backgroundColor: 'rgba(10, 30, 22, 0.58)',
    justifyContent: 'space-between',
  },
  heroTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brand: { fontFamily: 'Poppins_700Bold', fontSize: 18, color: colors.white, letterSpacing: 2 },
  editTopBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    borderRadius: 24,
    padding: 16,
    marginTop: 40,
  },
  avatarWrap: { position: 'relative', marginRight: 16 },
  avatar: { backgroundColor: colors.primary },
  avatarLabel: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 28, color: colors.white },
  onlineDot: {
    position: 'absolute',
    right: 2,
    bottom: 2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#34C759',
    borderWidth: 2,
    borderColor: '#17382A',
  },
  profileInfo: { flex: 1 },
  name: { fontFamily: 'Poppins_700Bold', fontSize: 24, color: colors.white },
  email: { fontFamily: 'Poppins_400Regular', fontSize: 12, color: 'rgba(255,255,255,0.78)', marginTop: 2 },
  rankBadge: {
    marginTop: 10,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.white,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  rankText: { fontFamily: 'Poppins_700Bold', fontSize: 10, color: colors.primary, letterSpacing: 0.3 },
  body: { paddingHorizontal: 20, marginTop: -10 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 22 },
  statCard: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECEEF0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  statIconWrap: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  statValue: { fontFamily: 'Poppins_700Bold', fontSize: 20, color: colors.text },
  statLabel: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: colors.textLight, marginTop: 2 },
  sectionTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 13,
    color: colors.text,
    marginBottom: 10,
    marginTop: 4,
  },
  menuCard: {
    backgroundColor: colors.white,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#ECEEF0',
    paddingHorizontal: 14,
    marginBottom: 20,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F1F3',
  },
  menuItemLast: { borderBottomWidth: 0 },
  menuIconWrap: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  menuTextWrap: { flex: 1 },
  menuTitle: { fontFamily: 'Poppins_700Bold', fontSize: 14, color: colors.text },
  menuTitleMuted: { color: colors.textMid },
  menuSubtitle: { fontFamily: 'Poppins_400Regular', fontSize: 12, color: colors.textLight, marginTop: 2 },
  trailingBadge: { backgroundColor: '#F3F4F6', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  trailingBadgeText: { fontFamily: 'Poppins_700Bold', fontSize: 10, color: colors.textLight },
  logoutBtn: {
    marginTop: 8,
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  logoutText: { fontFamily: 'Poppins_700Bold', fontSize: 14, color: '#DC2626' },
  versionText: {
    marginTop: 18,
    textAlign: 'center',
    fontFamily: 'Poppins_400Regular',
    fontSize: 11,
    color: colors.textLight,
  },
});
