import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Text } from 'react-native-paper';
import MaterialCommunityIcons from '@expo/vector-icons/build/MaterialCommunityIcons';
import * as ImagePicker from 'expo-image-picker';
import { colors } from '../../config/colors';
import { ScreenHeader } from '../../components/common/ScreenHeader';
import { useAppContext } from '../../store/AppProvider';
import { isDjeliaAdmin } from '../../services/adminAccess';
import {
  getAppContent,
  saveAppContent,
  uploadContentMedia,
} from '../../services/contentService';
import {
  DEFAULT_APP_CONTENT,
  type BannerContent,
  type DjeliBotContent,
  type GalleryImage,
  type HomeContent,
  type OnboardingContent,
  type OnboardingSlide,
  type TextBlock,
  type WelcomeContent,
} from '../../data/contentDefaults';

type SectionKey = 'banners' | 'home' | 'welcome' | 'onboarding' | 'djeliBot';

const SECTIONS: { key: SectionKey; label: string; icon: string }[] = [
  { key: 'banners', label: 'Bannières', icon: 'image-outline' },
  { key: 'home', label: 'Accueil', icon: 'home-outline' },
  { key: 'welcome', label: 'Welcome', icon: 'page-layout-header' },
  { key: 'onboarding', label: 'Onboarding', icon: 'presentation' },
  { key: 'djeliBot', label: 'DjeliBot', icon: 'robot-outline' },
];

const BANNER_LABELS: Record<keyof BannerContent, string> = {
  books: 'Bannière — Livres',
  learn: 'Bannière — Langues',
  search: 'Bannière — Recherche',
  profile: 'Bannière — Profil',
  djeliBot: 'Bannière — DjeliBot',
};

export const AdminContentScreen = ({ navigation }: any) => {
  const { user } = useAppContext();
  const [section, setSection] = useState<SectionKey>('banners');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [banners, setBanners] = useState<BannerContent>(DEFAULT_APP_CONTENT.banners);
  const [home, setHome] = useState<HomeContent>(DEFAULT_APP_CONTENT.home);
  const [welcome, setWelcome] = useState<WelcomeContent>(DEFAULT_APP_CONTENT.welcome);
  const [onboarding, setOnboarding] = useState<OnboardingContent>(DEFAULT_APP_CONTENT.onboarding);
  const [djeliBot, setDjeliBot] = useState<DjeliBotContent>(DEFAULT_APP_CONTENT.djeliBot);

  useEffect(() => {
    let active = true;
    Promise.all([
      getAppContent('banners'),
      getAppContent('home'),
      getAppContent('welcome'),
      getAppContent('onboarding'),
      getAppContent('djeliBot'),
    ])
      .then(([b, h, w, o, d]) => {
        if (!active) return;
        setBanners(b);
        setHome(h);
        setWelcome(w);
        setOnboarding(o);
        setDjeliBot(d);
      })
      .catch((error: any) => {
        if (active) Alert.alert('Erreur', error?.message || 'Chargement impossible.');
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const patchWelcome = (patch: Partial<WelcomeContent>) =>
    setWelcome((prev) => ({ ...prev, ...patch }));

  const patchSlide = (index: number, patch: Partial<OnboardingSlide>) =>
    setOnboarding((prev) => {
      const slides = [...prev.slides];
      slides[index] = { ...slides[index], ...patch };
      return { ...prev, slides };
    });

  const saveCurrent = async () => {
    setSaving(true);
    try {
      if (section === 'banners') await saveAppContent('banners', banners);
      if (section === 'home') await saveAppContent('home', home);
      if (section === 'welcome') await saveAppContent('welcome', welcome);
      if (section === 'onboarding') await saveAppContent('onboarding', onboarding);
      if (section === 'djeliBot') {
        await saveAppContent('djeliBot', {
          ...djeliBot,
          suggestions: djeliBot.suggestions.map((item) => item.trim()).filter(Boolean),
        });
      }
      Alert.alert('Publié', 'Les contenus ont été enregistrés. Revenez à l’écran pour voir les changements.');
    } catch (error: any) {
      Alert.alert('Erreur', error?.message || 'Enregistrement impossible.');
    } finally {
      setSaving(false);
    }
  };

  if (!isDjeliaAdmin(user)) {
    return (
      <View style={styles.container}>
        <ScreenHeader title="Textes & bannières" subtitle="Accès réservé" onBack={() => navigation.goBack()} />
        <View style={styles.center}>
          <Text style={styles.emptyText}>Accès réservé au compte admin@djelia.com.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Textes & bannières"
        subtitle="Contenus éditoriaux de l’application"
        onBack={() => navigation.goBack()}
      />

      <View style={styles.tabsWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
          {SECTIONS.map((item) => (
            <TouchableOpacity
              key={item.key}
              style={[styles.tab, section === item.key && styles.tabActive]}
              onPress={() => setSection(item.key)}
            >
              <MaterialCommunityIcons
                name={item.icon as any}
                size={15}
                color={section === item.key ? colors.white : colors.textMid}
              />
              <Text style={[styles.tabText, section === item.key && styles.tabTextActive]}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          {section === 'banners' && (
            <>
              <Text style={styles.sectionHint}>
                Images d’en-tête utilisées en haut des écrans. Collez une URL ou importez une image.
              </Text>
              {(Object.keys(BANNER_LABELS) as (keyof BannerContent)[]).map((key) => (
                <ImageField
                  key={key}
                  label={BANNER_LABELS[key]}
                  value={banners[key]}
                  onChange={(value) => setBanners((prev) => ({ ...prev, [key]: value }))}
                />
              ))}
            </>
          )}

          {section === 'home' && (
            <>
              <Field label="Titre des catégories (Accueil)" value={home.themesTitle} onChange={(value) => setHome((prev) => ({ ...prev, themesTitle: value }))} />
              <Field label="Titre des archives (Accueil)" value={home.archivesTitle} onChange={(value) => setHome((prev) => ({ ...prev, archivesTitle: value }))} />
              <Field label="Libellé « Découvrir le récit »" value={home.discoverLabel} onChange={(value) => setHome((prev) => ({ ...prev, discoverLabel: value }))} />
              <Field label="Libellé « Explorer toute la bibliothèque »" value={home.exploreLabel} onChange={(value) => setHome((prev) => ({ ...prev, exploreLabel: value }))} />
            </>
          )}

          {section === 'welcome' && (
            <>
              <Field label="Slogan de marque" value={welcome.brandTagline} onChange={(value) => patchWelcome({ brandTagline: value })} />
              <Field label="Sur-titre" value={welcome.eyebrow} onChange={(value) => patchWelcome({ eyebrow: value })} />
              <Field label="Titre principal" value={welcome.title} onChange={(value) => patchWelcome({ title: value })} multiline />
              <Field label="Texte d’introduction" value={welcome.lead} onChange={(value) => patchWelcome({ lead: value })} multiline />
              <Field label="Badge" value={welcome.heroBadge} onChange={(value) => patchWelcome({ heroBadge: value })} />

              <ImageField label="Image principale" value={welcome.heroImage} onChange={(value) => patchWelcome({ heroImage: value })} />
              <Field label="Sur-titre de l’image" value={welcome.heroImageKicker} onChange={(value) => patchWelcome({ heroImageKicker: value })} />
              <Field label="Titre de l’image" value={welcome.heroImageTitle} onChange={(value) => patchWelcome({ heroImageTitle: value })} />

              <Field label="Titre de la galerie" value={welcome.galleryLabel} onChange={(value) => patchWelcome({ galleryLabel: value })} />
              <Field label="Sous-titre de la galerie" value={welcome.galleryTitle} onChange={(value) => patchWelcome({ galleryTitle: value })} />
              <GalleryEditor items={welcome.gallery} onChange={(gallery) => patchWelcome({ gallery })} />

              <Field label="Sur-titre « objectif »" value={welcome.objectifLabel} onChange={(value) => patchWelcome({ objectifLabel: value })} />
              <Field label="Titre « objectif »" value={welcome.objectifTitle} onChange={(value) => patchWelcome({ objectifTitle: value })} multiline />
              <Field label="Texte « objectif »" value={welcome.objectifText} onChange={(value) => patchWelcome({ objectifText: value })} multiline />
              <TextListEditor label="Objectifs" items={welcome.objectifs} onChange={(objectifs) => patchWelcome({ objectifs })} addLabel="Ajouter un objectif" />

              <Field label="Sur-titre « dans l’application »" value={welcome.appLabel} onChange={(value) => patchWelcome({ appLabel: value })} />
              <Field label="Titre « dans l’application »" value={welcome.appTitle} onChange={(value) => patchWelcome({ appTitle: value })} multiline />
              <TextListEditor label="Piliers" items={welcome.piliers} onChange={(piliers) => patchWelcome({ piliers })} addLabel="Ajouter un pilier" />

              <Field label="Titre de l’appel final" value={welcome.bottomTitle} onChange={(value) => patchWelcome({ bottomTitle: value })} />
              <Field label="Texte de l’appel final" value={welcome.bottomText} onChange={(value) => patchWelcome({ bottomText: value })} multiline />
              <Field label="Pied de page" value={welcome.footer} onChange={(value) => patchWelcome({ footer: value })} />
            </>
          )}

          {section === 'onboarding' && (
            <>
              <Text style={styles.sectionHint}>Chaque diapositive possède un texte et une image de fond.</Text>
              {onboarding.slides.map((slide, index) => (
                <View key={slide.id || String(index)} style={styles.slideCard}>
                  <View style={styles.slideHeader}>
                    <Text style={styles.slideTitle}>Diapositive {index + 1}</Text>
                    <TouchableOpacity
                      onPress={() =>
                        setOnboarding((prev) => ({
                          ...prev,
                          slides: prev.slides.filter((_, i) => i !== index),
                        }))
                      }
                    >
                      <MaterialCommunityIcons name="trash-can-outline" size={18} color="#DC2626" />
                    </TouchableOpacity>
                  </View>
                  <Field label="Titre" value={slide.title} onChange={(value) => patchSlide(index, { title: value })} />
                  <Field label="Sous-titre" value={slide.subtitle} onChange={(value) => patchSlide(index, { subtitle: value })} />
                  <Field label="Description" value={slide.description} onChange={(value) => patchSlide(index, { description: value })} multiline />
                  <Field label="Mot filigrane" value={slide.watermark} onChange={(value) => patchSlide(index, { watermark: value })} />
                  <ImageField label="Image de fond" value={slide.bg} onChange={(value) => patchSlide(index, { bg: value })} />
                </View>
              ))}
              <TouchableOpacity
                style={styles.addBlockBtn}
                onPress={() =>
                  setOnboarding((prev) => ({
                    ...prev,
                    slides: [
                      ...prev.slides,
                      {
                        id: `${Date.now()}`,
                        title: 'NOUVEAU TITRE',
                        subtitle: '',
                        description: '',
                        watermark: '',
                        bg: '',
                      },
                    ],
                  }))
                }
              >
                <MaterialCommunityIcons name="plus" size={18} color={colors.primary} />
                <Text style={styles.addBlockText}>Ajouter une diapositive</Text>
              </TouchableOpacity>
            </>
          )}

          {section === 'djeliBot' && (
            <>
              <Field
                label="Message d’accueil"
                value={djeliBot.greeting}
                onChange={(value) => setDjeliBot((prev) => ({ ...prev, greeting: value }))}
                multiline
                hint="Utilisez {name} pour insérer le prénom de l’utilisateur."
              />
              <Field
                label="Suggestions de questions"
                value={djeliBot.suggestions.join('\n')}
                onChange={(value) => setDjeliBot((prev) => ({ ...prev, suggestions: value.split('\n') }))}
                multiline
                hint="Une suggestion par ligne."
              />
            </>
          )}

          <TouchableOpacity
            style={[styles.saveBtn, saving && { opacity: 0.7 }]}
            onPress={saveCurrent}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <MaterialCommunityIcons name="cloud-upload-outline" size={20} color={colors.white} />
            )}
            <Text style={styles.saveBtnText}>{saving ? 'Publication...' : 'Publier cette section'}</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </View>
  );
};

const Field = ({
  label,
  value,
  onChange,
  multiline,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  hint?: string;
}) => (
  <View>
    <Text style={styles.label}>{label}</Text>
    <Input value={value} onChangeText={onChange} multiline={multiline} />
    {!!hint && <Text style={styles.hint}>{hint}</Text>}
  </View>
);

const ImageField = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) => {
  const [uploading, setUploading] = useState(false);

  const pickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission requise', "Autorisez l'accès aux photos pour importer une image.");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
      });
      if (result.canceled || !result.assets?.[0]?.uri) return;
      setUploading(true);
      const url = await uploadContentMedia(result.assets[0].uri, 'images');
      onChange(url);
    } catch (error: any) {
      Alert.alert('Upload impossible', error?.message || "Impossible d'envoyer l'image.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <Input value={value} onChangeText={onChange} placeholder="https://..." autoCapitalize="none" />
      <TouchableOpacity style={styles.uploadBtn} onPress={pickImage} disabled={uploading}>
        <MaterialCommunityIcons name="image-plus" size={18} color={colors.primary} />
        <Text style={styles.uploadText}>{uploading ? 'Upload...' : 'Choisir & uploader une image'}</Text>
      </TouchableOpacity>
      {!!value && <Image source={{ uri: value }} style={styles.preview} />}
    </View>
  );
};

const TextListEditor = ({
  label,
  items,
  onChange,
  addLabel,
}: {
  label: string;
  items: TextBlock[];
  onChange: (items: TextBlock[]) => void;
  addLabel: string;
}) => {
  const update = (index: number, patch: Partial<TextBlock>) => {
    const next = [...items];
    next[index] = { ...next[index], ...patch };
    onChange(next);
  };

  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      {items.map((item, index) => (
        <View key={index} style={styles.blockCard}>
          <View style={styles.blockHeader}>
            <Text style={styles.blockIndex}>Élément {index + 1}</Text>
            <TouchableOpacity onPress={() => onChange(items.filter((_, i) => i !== index))}>
              <MaterialCommunityIcons name="trash-can-outline" size={18} color="#DC2626" />
            </TouchableOpacity>
          </View>
          <Input value={item.title} onChangeText={(value: string) => update(index, { title: value })} placeholder="Titre" />
          <View style={{ height: 8 }} />
          <Input value={item.text} onChangeText={(value: string) => update(index, { text: value })} placeholder="Texte" multiline />
        </View>
      ))}
      <TouchableOpacity style={styles.addBlockBtn} onPress={() => onChange([...items, { title: '', text: '' }])}>
        <MaterialCommunityIcons name="plus" size={18} color={colors.primary} />
        <Text style={styles.addBlockText}>{addLabel}</Text>
      </TouchableOpacity>
    </View>
  );
};

const GalleryEditor = ({
  items,
  onChange,
}: {
  items: GalleryImage[];
  onChange: (items: GalleryImage[]) => void;
}) => {
  const update = (index: number, patch: Partial<GalleryImage>) => {
    const next = [...items];
    next[index] = { ...next[index], ...patch };
    onChange(next);
  };

  return (
    <View>
      <Text style={styles.label}>Galerie d’images</Text>
      {items.map((item, index) => (
        <View key={index} style={styles.blockCard}>
          <View style={styles.blockHeader}>
            <Text style={styles.blockIndex}>Image {index + 1}</Text>
            <TouchableOpacity onPress={() => onChange(items.filter((_, i) => i !== index))}>
              <MaterialCommunityIcons name="trash-can-outline" size={18} color="#DC2626" />
            </TouchableOpacity>
          </View>
          <GalleryImageInput value={item.uri} onChange={(uri) => update(index, { uri })} />
          <View style={{ height: 8 }} />
          <Input value={item.label} onChangeText={(label: string) => update(index, { label })} placeholder="Légende" />
        </View>
      ))}
      <TouchableOpacity style={styles.addBlockBtn} onPress={() => onChange([...items, { uri: '', label: '' }])}>
        <MaterialCommunityIcons name="plus" size={18} color={colors.primary} />
        <Text style={styles.addBlockText}>Ajouter une image</Text>
      </TouchableOpacity>
    </View>
  );
};

const GalleryImageInput = ({ value, onChange }: { value: string; onChange: (value: string) => void }) => {
  const [uploading, setUploading] = useState(false);

  const pickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission requise', "Autorisez l'accès aux photos pour importer une image.");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
      });
      if (result.canceled || !result.assets?.[0]?.uri) return;
      setUploading(true);
      onChange(await uploadContentMedia(result.assets[0].uri, 'images'));
    } catch (error: any) {
      Alert.alert('Upload impossible', error?.message || "Impossible d'envoyer l'image.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <View>
      <Input value={value} onChangeText={onChange} placeholder="https://..." autoCapitalize="none" />
      <TouchableOpacity style={styles.uploadBtn} onPress={pickImage} disabled={uploading}>
        <MaterialCommunityIcons name="image-plus" size={18} color={colors.primary} />
        <Text style={styles.uploadText}>{uploading ? 'Upload...' : 'Remplacer l’image'}</Text>
      </TouchableOpacity>
      {!!value && <Image source={{ uri: value }} style={styles.galleryPreview} />}
    </View>
  );
};

const Input = (props: any) => (
  <TextInput
    {...props}
    placeholderTextColor={colors.textLight}
    style={[styles.input, props.multiline && styles.inputMultiline, props.style]}
    multiline={props.multiline}
    textAlignVertical={props.multiline ? 'top' : 'center'}
  />
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7F8' },
  tabsWrap: { backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: '#ECEEF0' },
  tabs: { paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  tab: {
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: 999, backgroundColor: '#F3F4F6', borderWidth: 1, borderColor: '#E5E7EB',
  },
  tabActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabText: { fontFamily: 'Poppins_700Bold', fontSize: 11, color: colors.textMid },
  tabTextActive: { color: colors.white },
  form: { padding: 16, paddingBottom: 40 },
  sectionHint: { fontFamily: 'Poppins_400Regular', fontSize: 12, color: colors.textLight, lineHeight: 18, marginBottom: 6 },
  label: { fontFamily: 'Poppins_700Bold', fontSize: 12, color: colors.text, marginBottom: 6, marginTop: 12 },
  input: {
    backgroundColor: colors.white, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 12, fontFamily: 'Poppins_400Regular', fontSize: 14, color: colors.text,
  },
  inputMultiline: { minHeight: 100 },
  hint: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: colors.textLight, marginTop: 6, lineHeight: 16 },
  uploadBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', marginTop: 8,
    paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, backgroundColor: colors.primary + '10',
    borderWidth: 1, borderColor: colors.primary + '25',
  },
  uploadText: { fontFamily: 'Poppins_700Bold', fontSize: 12, color: colors.primary },
  preview: { width: '100%', height: 170, borderRadius: 14, marginTop: 10, backgroundColor: '#E5E7EB' },
  galleryPreview: { width: '100%', height: 110, borderRadius: 12, marginTop: 8, backgroundColor: '#E5E7EB' },
  blockCard: { backgroundColor: '#F3F5F4', borderRadius: 14, padding: 12, marginBottom: 10 },
  blockHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  blockIndex: { fontFamily: 'Poppins_700Bold', fontSize: 11, color: colors.textMid },
  addBlockBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12,
    borderRadius: 12, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.primary + '40',
  },
  addBlockText: { fontFamily: 'Poppins_700Bold', fontSize: 12, color: colors.primary },
  slideCard: { backgroundColor: colors.white, borderRadius: 16, borderWidth: 1, borderColor: '#ECEEF0', padding: 14, marginBottom: 12 },
  slideHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  slideTitle: { fontFamily: 'Poppins_700Bold', fontSize: 13, color: colors.text },
  saveBtn: {
    marginTop: 24, backgroundColor: colors.primary, borderRadius: 14, minHeight: 52,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
  },
  saveBtnText: { fontFamily: 'Poppins_700Bold', fontSize: 15, color: colors.white },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  emptyText: { fontFamily: 'Poppins_400Regular', fontSize: 14, color: colors.textLight, textAlign: 'center' },
});
