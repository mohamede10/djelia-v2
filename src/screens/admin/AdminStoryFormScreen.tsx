import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert, ActivityIndicator, Image } from 'react-native';
import { Text } from 'react-native-paper';
import MaterialCommunityIcons from '@expo/vector-icons/build/MaterialCommunityIcons';
import * as ImagePicker from 'expo-image-picker';
import { colors } from '../../config/colors';
import { ScreenHeader } from '../../components/common/ScreenHeader';
import { useAppContext } from '../../store/AppProvider';
import { getStoryById, saveStory, uploadStoryMedia } from '../../services/dataService';

const CATEGORIES = ['Conte', 'Fable', 'Proverbe', 'Coutume'];

export const AdminStoryFormScreen = ({ navigation, route }: any) => {
  const { storyId } = route.params || {};
  const { user } = useAppContext();
  const isAdmin = user?.email?.toLowerCase() === 'admin@djelia.com';

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Conte');
  const [region, setRegion] = useState('');
  const [ethnicGroup, setEthnicGroup] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [audioUrl, setAudioUrl] = useState('');

  useEffect(() => {
    if (!storyId) return;
    setLoading(true);
    getStoryById(storyId)
      .then((story) => {
        if (!story) return;
        setTitle(story.title || '');
        setCategory(story.category || 'Conte');
        setRegion(story.region || '');
        setEthnicGroup(story.ethnicGroup || '');
        setContent(story.content || '');
        setImageUrl(typeof story.imageUrl === 'string' ? story.imageUrl : '');
        setAudioUrl(typeof story.audioUrl === 'string' ? story.audioUrl : '');
      })
      .catch((e: any) => Alert.alert('Erreur', e?.message || 'Chargement impossible.'))
      .finally(() => setLoading(false));
  }, [storyId]);

  const pickAndUploadImage = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission requise', "Autorisez l'accès aux photos pour importer une image.");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
      });
      if (result.canceled || !result.assets?.[0]?.uri) return;
      setUploadingImage(true);
      const url = await uploadStoryMedia(result.assets[0].uri, 'images');
      setImageUrl(url);
      Alert.alert('Image importée', "L'image a été envoyée et liée au contenu.");
    } catch (e: any) {
      Alert.alert('Upload impossible', e?.message || "Impossible d'envoyer l'image.");
    } finally {
      setUploadingImage(false);
    }
  };

  const onSave = async () => {
    if (!title.trim() || !content.trim() || !category.trim()) {
      Alert.alert('Champs requis', 'Titre, catégorie et contenu sont obligatoires.');
      return;
    }
    setSaving(true);
    try {
      await saveStory(storyId || null, { title, category, region, ethnicGroup, content, imageUrl, audioUrl });
      Alert.alert('Enregistré', storyId ? 'Contenu mis à jour.' : 'Contenu créé.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e: any) {
      Alert.alert('Erreur', e?.message || 'Enregistrement impossible.');
    } finally {
      setSaving(false);
    }
  };

  if (!isAdmin) {
    return (
      <View style={styles.container}>
        <ScreenHeader title="Administration" subtitle="Accès réservé" onBack={() => navigation.goBack()} />
        <View style={styles.center}><Text style={styles.emptyText}>Accès réservé aux administrateurs.</Text></View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScreenHeader
        title={storyId ? 'Modifier le contenu' : 'Nouveau contenu'}
        subtitle="Conte, fable, proverbe, coutume"
        onBack={() => navigation.goBack()}
      />
      {loading ? (
        <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>
      ) : (
        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          <Label text="Titre *" />
          <Input value={title} onChangeText={setTitle} placeholder="Ex: Soundiata Keïta" />

          <Label text="Catégorie *" />
          <View style={styles.chips}>
            {CATEGORIES.map((c) => (
              <TouchableOpacity key={c} style={[styles.chip, category === c && styles.chipActive]} onPress={() => setCategory(c)}>
                <Text style={[styles.chipText, category === c && styles.chipTextActive]}>{c}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Input value={category} onChangeText={setCategory} placeholder="Ou saisir une catégorie" />

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Label text="Région" />
              <Input value={region} onChangeText={setRegion} placeholder="Ex: Kankan" />
            </View>
            <View style={{ width: 12 }} />
            <View style={{ flex: 1 }}>
              <Label text="Ethnie / communauté" />
              <Input value={ethnicGroup} onChangeText={setEthnicGroup} placeholder="Ex: Mandingue" />
            </View>
          </View>

          <Label text="Contenu *" />
          <Input value={content} onChangeText={setContent} placeholder="Texte du conte / proverbe..." multiline />

          <Label text="Image (URL)" />
          <Input value={imageUrl} onChangeText={setImageUrl} placeholder="https://..." />
          <View style={styles.mediaActions}>
            <TouchableOpacity style={styles.secondaryBtn} onPress={pickAndUploadImage} disabled={uploadingImage}>
              <MaterialCommunityIcons name="image-plus" size={18} color={colors.primary} />
              <Text style={styles.secondaryBtnText}>{uploadingImage ? 'Upload...' : 'Choisir & uploader une image'}</Text>
            </TouchableOpacity>
          </View>
          {!!imageUrl && <Image source={{ uri: imageUrl }} style={styles.preview} />}

          <Label text="Audio (URL)" />
          <Input value={audioUrl} onChangeText={setAudioUrl} placeholder="https://... (mp3/m4a)" />
          <Text style={styles.hint}>Pour l’audio, collez une URL (Firebase Storage, CDN, etc.). L’audio local bundlé reste géré dans le code.</Text>

          <TouchableOpacity style={[styles.saveBtn, saving && { opacity: 0.7 }]} onPress={onSave} disabled={saving || uploadingImage}>
            {saving ? <ActivityIndicator color={colors.white} /> : <MaterialCommunityIcons name="content-save-outline" size={20} color={colors.white} />}
            <Text style={styles.saveBtnText}>{saving ? 'Enregistrement...' : 'Enregistrer'}</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </View>
  );
};

const Label = ({ text }: { text: string }) => <Text style={styles.label}>{text}</Text>;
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
  form: { padding: 16, paddingBottom: 40 },
  label: { fontFamily: 'Poppins_700Bold', fontSize: 12, color: colors.text, marginBottom: 6, marginTop: 10 },
  input: {
    backgroundColor: colors.white, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 12, fontFamily: 'Poppins_400Regular', fontSize: 14, color: colors.text,
  },
  inputMultiline: { minHeight: 180 },
  row: { flexDirection: 'row' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: '#EEF2F1', borderWidth: 1, borderColor: '#E5E7EB' },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontFamily: 'Poppins_700Bold', fontSize: 12, color: colors.textMid },
  chipTextActive: { color: colors.white },
  mediaActions: { marginTop: 8 },
  secondaryBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start',
    paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, backgroundColor: colors.primary + '10', borderWidth: 1, borderColor: colors.primary + '25',
  },
  secondaryBtnText: { fontFamily: 'Poppins_700Bold', fontSize: 12, color: colors.primary },
  preview: { width: '100%', height: 180, borderRadius: 14, marginTop: 10, backgroundColor: '#E5E7EB' },
  hint: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: colors.textLight, marginTop: 6 },
  saveBtn: {
    marginTop: 24, backgroundColor: colors.primary, borderRadius: 14, minHeight: 52,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
  },
  saveBtnText: { fontFamily: 'Poppins_700Bold', fontSize: 15, color: colors.white },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  emptyText: { fontFamily: 'Poppins_400Regular', fontSize: 14, color: colors.textLight, textAlign: 'center' },
});
