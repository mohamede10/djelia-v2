import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Switch,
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
  getCollectionItems,
  saveCollectionItem,
  uploadContentMedia,
  type AdminCollectionKey,
} from '../../services/contentService';
import { ADMIN_COLLECTIONS, type AdminField } from '../../data/contentSchema';

export const AdminItemFormScreen = ({ navigation, route }: any) => {
  const { user } = useAppContext();
  const collection: AdminCollectionKey = route.params?.collection || 'books';
  const itemId: string | null = route.params?.itemId || null;
  const schema = ADMIN_COLLECTIONS[collection] || ADMIN_COLLECTIONS.books;

  const [form, setForm] = useState<Record<string, any>>(() => schema.newItem());
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  useEffect(() => {
    if (!itemId) {
      setForm(schema.newItem());
      return;
    }
    let active = true;
    setLoading(true);
    getCollectionItems(collection)
      .then((items) => {
        if (!active) return;
        const found = items.find((item) => item.id === itemId);
        if (!found) return;
        const next = schema.newItem();
        schema.fields.forEach((field) => {
          const value = found[field.key];
          if (value === undefined || value === null) return;
          if (field.type === 'url' || field.type === 'audio' || field.type === 'image') {
            if (typeof value === 'string') next[field.key] = value;
            return;
          }
          next[field.key] = value;
        });
        setForm(next);
      })
      .catch((error: any) => Alert.alert('Erreur', error?.message || 'Chargement impossible.'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [collection, itemId, schema]);

  const setField = (key: string, value: any) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const updateWord = (index: number, key: string, value: string) =>
    setForm((prev) => {
      const words = Array.isArray(prev.words) ? [...prev.words] : [];
      words[index] = { ...(words[index] || {}), [key]: value };
      return { ...prev, words };
    });

  const addWord = () =>
    setForm((prev) => ({
      ...prev,
      words: [...(Array.isArray(prev.words) ? prev.words : []), { fr: '', local: '', phonetic: '' }],
    }));

  const removeWord = (index: number) =>
    setForm((prev) => ({
      ...prev,
      words: (Array.isArray(prev.words) ? prev.words : []).filter((_: any, i: number) => i !== index),
    }));

  const pickImage = async (key: string) => {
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
      setUploadingKey(key);
      const url = await uploadContentMedia(result.assets[0].uri, 'images');
      setField(key, url);
    } catch (error: any) {
      Alert.alert('Upload impossible', error?.message || "Impossible d'envoyer l'image.");
    } finally {
      setUploadingKey(null);
    }
  };

  const onSave = async () => {
    const missing = schema.fields.find(
      (field) => field.required && !String(form[field.key] ?? '').trim()
    );
    if (missing) {
      Alert.alert('Champs requis', `« ${missing.label} » est obligatoire.`);
      return;
    }
    setSaving(true);
    try {
      await saveCollectionItem(collection, itemId, form);
      Alert.alert('Enregistré', itemId ? 'Contenu mis à jour.' : 'Contenu créé.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert('Erreur', error?.message || 'Enregistrement impossible.');
    } finally {
      setSaving(false);
    }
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
        title={itemId ? 'Modifier' : 'Ajouter'}
        subtitle={schema.title}
        onBack={() => navigation.goBack()}
      />
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          {schema.fields.map((field) => (
            <FieldRenderer
              key={field.key}
              field={field}
              value={form[field.key]}
              onChange={(value) => setField(field.key, value)}
              onPickImage={() => pickImage(field.key)}
              uploading={uploadingKey === field.key}
              words={form.words}
              onUpdateWord={updateWord}
              onAddWord={addWord}
              onRemoveWord={removeWord}
            />
          ))}

          <TouchableOpacity
            style={[styles.saveBtn, saving && { opacity: 0.7 }]}
            onPress={onSave}
            disabled={saving || !!uploadingKey}
          >
            {saving ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <MaterialCommunityIcons name="content-save-outline" size={20} color={colors.white} />
            )}
            <Text style={styles.saveBtnText}>{saving ? 'Enregistrement...' : 'Enregistrer'}</Text>
          </TouchableOpacity>

          <Text style={styles.hint}>
            Les contenus publiés remplacent les valeurs embarquées dans l’application.
          </Text>
        </ScrollView>
      )}
    </View>
  );
};

const FieldRenderer = ({
  field,
  value,
  onChange,
  onPickImage,
  uploading,
  words,
  onUpdateWord,
  onAddWord,
  onRemoveWord,
}: {
  field: AdminField;
  value: any;
  onChange: (value: any) => void;
  onPickImage: () => void;
  uploading: boolean;
  words: any[];
  onUpdateWord: (index: number, key: string, value: string) => void;
  onAddWord: () => void;
  onRemoveWord: (index: number) => void;
}) => {
  if (field.type === 'switch') {
    return (
      <View style={styles.switchRow}>
        <Text style={styles.label}>{field.label}</Text>
        <Switch
          value={!!value}
          onValueChange={onChange}
          trackColor={{ false: '#D1D5DB', true: colors.primary + '66' }}
          thumbColor={value ? colors.primary : '#F3F4F6'}
        />
      </View>
    );
  }

  if (field.type === 'select') {
    const options = field.options || [];
    return (
      <View>
        <Text style={styles.label}>{field.label}</Text>
        <View style={styles.chips}>
          {options.map((option) => (
            <TouchableOpacity
              key={option}
              style={[styles.chip, value === option && styles.chipActive]}
              onPress={() => onChange(option)}
            >
              <Text style={[styles.chipText, value === option && styles.chipTextActive]}>{option}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  }

  if (field.type === 'words') {
    const list = Array.isArray(words) ? words : [];
    return (
      <View>
        <Text style={styles.label}>{field.label}</Text>
        {list.map((word, index) => (
          <View key={index} style={styles.wordBlock}>
            <View style={styles.wordHeader}>
              <Text style={styles.wordIndex}>Mot {index + 1}</Text>
              <TouchableOpacity onPress={() => onRemoveWord(index)} style={styles.wordRemove}>
                <MaterialCommunityIcons name="trash-can-outline" size={18} color="#DC2626" />
              </TouchableOpacity>
            </View>
            <Input value={word?.fr} onChangeText={(text: string) => onUpdateWord(index, 'fr', text)} placeholder="Français" />
            <View style={{ height: 8 }} />
            <Input value={word?.local} onChangeText={(text: string) => onUpdateWord(index, 'local', text)} placeholder="Langue locale" />
            <View style={{ height: 8 }} />
            <Input value={word?.phonetic} onChangeText={(text: string) => onUpdateWord(index, 'phonetic', text)} placeholder="Prononciation" />
          </View>
        ))}
        <TouchableOpacity style={styles.addWordBtn} onPress={onAddWord}>
          <MaterialCommunityIcons name="plus" size={18} color={colors.primary} />
          <Text style={styles.addWordText}>Ajouter un mot</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const textValue = value === undefined || value === null ? '' : String(value);

  if (field.type === 'image') {
    return (
      <View>
        <Text style={styles.label}>{field.label}</Text>
        <Input value={textValue} onChangeText={onChange} placeholder={field.placeholder} />
        <TouchableOpacity style={styles.uploadBtn} onPress={onPickImage} disabled={uploading}>
          <MaterialCommunityIcons name="image-plus" size={18} color={colors.primary} />
          <Text style={styles.uploadText}>{uploading ? 'Upload...' : 'Choisir & uploader une image'}</Text>
        </TouchableOpacity>
        {!!textValue && <Image source={{ uri: textValue }} style={styles.preview} />}
        {!!field.hint && <Text style={styles.hint}>{field.hint}</Text>}
      </View>
    );
  }

  return (
    <View>
      <Text style={styles.label}>{field.label}</Text>
      <View style={field.type === 'color' ? styles.colorRow : undefined}>
        <View style={{ flex: 1 }}>
          <Input
            value={textValue}
            onChangeText={onChange}
            placeholder={field.placeholder}
            multiline={field.type === 'textarea'}
            keyboardType={field.type === 'number' ? 'numeric' : 'default'}
            autoCapitalize={field.type === 'url' || field.type === 'audio' ? 'none' : 'sentences'}
          />
        </View>
        {field.type === 'color' && (
          <View style={[styles.colorSwatch, { backgroundColor: /^#[0-9a-fA-F]{3,8}$/.test(textValue) ? textValue : '#E5E7EB' }]} />
        )}
      </View>
      {!!field.hint && <Text style={styles.hint}>{field.hint}</Text>}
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
  form: { padding: 16, paddingBottom: 40 },
  label: { fontFamily: 'Poppins_700Bold', fontSize: 12, color: colors.text, marginBottom: 6, marginTop: 12 },
  input: {
    backgroundColor: colors.white, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 12, fontFamily: 'Poppins_400Regular', fontSize: 14, color: colors.text,
  },
  inputMultiline: { minHeight: 120 },
  colorRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  colorSwatch: { width: 42, height: 42, borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: '#EEF2F1', borderWidth: 1, borderColor: '#E5E7EB' },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontFamily: 'Poppins_700Bold', fontSize: 12, color: colors.textMid },
  chipTextActive: { color: colors.white },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 },
  uploadBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', marginTop: 8,
    paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, backgroundColor: colors.primary + '10',
    borderWidth: 1, borderColor: colors.primary + '25',
  },
  uploadText: { fontFamily: 'Poppins_700Bold', fontSize: 12, color: colors.primary },
  preview: { width: '100%', height: 180, borderRadius: 14, marginTop: 10, backgroundColor: '#E5E7EB' },
  hint: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: colors.textLight, marginTop: 6, lineHeight: 16 },
  wordBlock: { backgroundColor: '#F3F5F4', borderRadius: 14, padding: 12, marginBottom: 10 },
  wordHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  wordIndex: { fontFamily: 'Poppins_700Bold', fontSize: 11, color: colors.textMid },
  wordRemove: { padding: 4 },
  addWordBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12,
    borderRadius: 12, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.primary + '40',
  },
  addWordText: { fontFamily: 'Poppins_700Bold', fontSize: 12, color: colors.primary },
  saveBtn: {
    marginTop: 24, backgroundColor: colors.primary, borderRadius: 14, minHeight: 52,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
  },
  saveBtnText: { fontFamily: 'Poppins_700Bold', fontSize: 15, color: colors.white },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  emptyText: { fontFamily: 'Poppins_400Regular', fontSize: 14, color: colors.textLight, textAlign: 'center' },
});
