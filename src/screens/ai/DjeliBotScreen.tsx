import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  TouchableOpacity,
  Dimensions,
  Animated,
  Linking,
  Modal,
  Pressable,
  ScrollView,
} from 'react-native';
import { Text } from 'react-native-paper';
import MaterialCommunityIcons from '@expo/vector-icons/build/MaterialCommunityIcons';
import { ScreenHeader } from '../../components/common/ScreenHeader';
import { colors } from '../../config/colors';
import { BogolanPattern, DjeliaLogo } from '../../components/common/AfricanPattern';
import { useAppContext } from '../../store/AppProvider';
import { askDjeliBot, type DjeliBotSource } from '../../services/aiService';
import { getLocalGriotReply } from '../../services/djeliBotLocal';
import { DEFAULT_APP_CONTENT, type DjeliBotContent } from '../../data/contentDefaults';
import { getAppContent } from '../../services/contentService';

const WELCOME_ID = 'welcome';
const MAX_HISTORY = 12;

const buildGreeting = (template: string, name?: string) =>
  template.replace(/\{name\}/g, name || 'cher ami');

type Message = {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  sources?: DjeliBotSource[];
  offline?: boolean;
};

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const DjeliBotScreen = ({ route }: any) => {
  const { user } = useAppContext();
  const initialMessage = route.params?.initialMessage;

  const [messages, setMessages] = useState<Message[]>([
    {
      id: WELCOME_ID,
      text: buildGreeting(DEFAULT_APP_CONTENT.djeliBot.greeting, user?.name),
      sender: 'bot',
    },
  ]);
  const [content, setContent] = useState<DjeliBotContent>(DEFAULT_APP_CONTENT.djeliBot);
  const [headerBg, setHeaderBg] = useState(DEFAULT_APP_CONTENT.banners.djeliBot);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [promptHistory, setPromptHistory] = useState<string[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const flatRef = useRef<FlatList<Message>>(null);
  const sendingRef = useRef(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [isWide, setIsWide] = useState(Dimensions.get('window').width >= 900);

  useEffect(() => {
    const sub = Dimensions.addEventListener('change', ({ window }) => {
      setIsWide(window.width >= 900);
    });
    return () => sub?.remove?.();
  }, []);

  useEffect(() => {
    let active = true;
    getAppContent('djeliBot')
      .then((value) => {
        if (!active) return;
        setContent(value);
        setMessages((previous) =>
          previous.length === 1 && previous[0].id === WELCOME_ID
            ? [{ ...previous[0], text: buildGreeting(value.greeting, user?.name) }]
            : previous
        );
      })
      .catch(() => undefined);
    getAppContent('banners')
      .then((banners) => {
        if (active) setHeaderBg(banners.djeliBot || DEFAULT_APP_CONTENT.banners.djeliBot);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [user?.name]);

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 700, useNativeDriver: true }).start();
  }, [fadeAnim]);

  useEffect(() => {
    if (initialMessage) {
      send(initialMessage);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMessage]);

  const send = async (text?: string) => {
    const msg = (text ?? input).trim();
    if (!msg || sendingRef.current) return;

    sendingRef.current = true;

    const userMsg: Message = { id: makeId(), text: msg, sender: 'user' };
    const history = [...messages, userMsg]
      .filter((message) => message.id !== WELCOME_ID)
      .slice(-MAX_HISTORY)
      .map((message) => ({
        role: message.sender === 'user' ? ('user' as const) : ('assistant' as const),
        content: message.text,
      }));

    setMessages((previous) => [...previous, userMsg]);
    setPromptHistory((prev) => {
      const next = [msg, ...prev.filter((p) => p !== msg)];
      return next.slice(0, 30);
    });
    setInput('');
    setIsTyping(true);

    try {
      const result = await askDjeliBot(history, user?.name);
      setMessages((previous) => [
        ...previous,
        {
          id: makeId(),
          text: result.reply,
          sender: 'bot',
          sources: result.sources,
        },
      ]);
    } catch (error) {
      console.warn('[DjeliBot] repli local :', error instanceof Error ? error.message : String(error));
      setMessages((previous) => [
        ...previous,
        {
          id: makeId(),
          text: getLocalGriotReply(msg, user?.name),
          sender: 'bot',
          offline: true,
        },
      ]);
    } finally {
      setIsTyping(false);
      sendingRef.current = false;
    }
  };

  const canSend = input.trim().length > 0 && !isTyping;

  const handleKeyPress = (e: any) => {
    const key = e?.nativeEvent?.key;
    const shift = e?.nativeEvent?.shiftKey;
    if (Platform.OS === 'web' && key === 'Enter' && !shift) {
      e?.preventDefault?.();
      send();
    }
  };

  const historyList = (
    <View style={[styles.historyPanel, isWide ? styles.historyPanelWide : styles.historyPanelMobile]}>
      <View style={styles.historyHeader}>
        <MaterialCommunityIcons name="history" size={18} color={colors.primary} />
        <Text style={styles.historyTitle}>Historique</Text>
        {!isWide && (
          <TouchableOpacity onPress={() => setHistoryOpen(false)} style={styles.historyClose} accessibilityLabel="Fermer l'historique">
            <MaterialCommunityIcons name="close" size={18} color={colors.textMid} />
          </TouchableOpacity>
        )}
      </View>
      {promptHistory.length === 0 ? (
        <Text style={styles.historyEmpty}>Vos questions apparaîtront ici.</Text>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {promptHistory.map((prompt, idx) => (
            <TouchableOpacity
              key={`${idx}-${prompt.slice(0, 20)}`}
              style={styles.historyItem}
              onPress={() => {
                setInput(prompt);
                setHistoryOpen(false);
              }}
            >
              <MaterialCommunityIcons name="message-text-outline" size={14} color={colors.textLight} />
              <Text style={styles.historyItemText} numberOfLines={2}>{prompt}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScreenHeader
        title="DjeliBot"
        subtitle="L'Esprit du Savoir"
        backgroundImage={{ uri: headerBg }}
        rightElement={
          !isWide ? (
            <TouchableOpacity
              onPress={() => setHistoryOpen(true)}
              style={[styles.historyBtn, { backgroundColor: 'rgba(255,255,255,0.16)', borderColor: 'rgba(255,255,255,0.25)' }]}
              accessibilityLabel="Ouvrir l'historique"
            >
              <MaterialCommunityIcons name="history" size={22} color={colors.white} />
            </TouchableOpacity>
          ) : undefined
        }
      />

      <View style={styles.bodyRow}>
        {isWide && historyList}

        <View style={styles.chatColumn}>
          <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
            <BogolanPattern opacity={0.03} />
            <FlatList
              ref={flatRef}
              data={messages}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.chatList}
              onContentSizeChange={() => flatRef.current?.scrollToEnd({ animated: true })}
              renderItem={({ item }) => {
                const isUser = item.sender === 'user';
                const storySources = (item.sources || []).filter((source) => source.kind !== 'web');
                const webSources = (item.sources || []).filter((source) => source.kind === 'web');

                return (
                  <View style={[styles.messageRow, isUser ? styles.rowUser : styles.rowBot]}>
                    {!isUser && (
                      <View style={styles.botIconWrapper}>
                        <View style={styles.botGlow} />
                        <DjeliaLogo size={24} />
                      </View>
                    )}
                    <View style={[styles.bubble, isUser ? styles.userBubble : styles.botBubble]}>
                      <Text style={[styles.text, isUser ? styles.userText : styles.botText]}>{item.text}</Text>

                      {item.offline && (
                        <Text style={styles.offlineNote}>
                          Réponse locale : le serveur IA est momentanément injoignable.
                        </Text>
                      )}

                      {!isUser && storySources.length > 0 && (
                        <View style={styles.sourcesContainer}>
                          <Text style={styles.sourcesLabel}>Récits liés</Text>
                          <View style={styles.sourcesRow}>
                            {storySources.map((source) => (
                              <View key={`${item.id}-${source.id}`} style={styles.sourceChip}>
                                <Text style={styles.sourceText}>{source.title}</Text>
                              </View>
                            ))}
                          </View>
                        </View>
                      )}

                      {!isUser && webSources.length > 0 && (
                        <View style={styles.sourcesContainer}>
                          <Text style={styles.sourcesLabel}>Sources externes</Text>
                          <View style={styles.sourcesRow}>
                            {webSources.map((source) => (
                              <TouchableOpacity
                                key={`${item.id}-${source.id}`}
                                style={styles.webSourceChip}
                                onPress={() => source.url && Linking.openURL(source.url)}
                                disabled={!source.url}
                                accessibilityLabel={`Ouvrir la source ${source.title}`}
                              >
                                <MaterialCommunityIcons name="open-in-new" size={12} color={colors.indigo} />
                                <Text style={styles.webSourceText}>{source.title}</Text>
                              </TouchableOpacity>
                            ))}
                          </View>
                        </View>
                      )}
                    </View>
                  </View>
                );
              }}
              ListFooterComponent={
                isTyping ? (
                  <View style={styles.typingContainer}>
                    <Text style={styles.typingText}>Le Djeli délie son sac de paroles...</Text>
                  </View>
                ) : null
              }
            />
          </Animated.View>

          <View style={styles.inputAreaWrapper}>
            {messages.length === 1 && !isTyping && (
              <View style={styles.suggestionsRow}>
                {content.suggestions.map((suggestion) => (
                  <TouchableOpacity key={suggestion} style={styles.suggestionChip} onPress={() => send(suggestion)}>
                    <Text style={styles.suggestionText}>{suggestion}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
            <View style={styles.inputArea}>
              <TextInput
                style={styles.input}
                placeholder="Interroger la mémoire du monde... (Entrée pour envoyer)"
                placeholderTextColor={colors.textLight}
                value={input}
                onChangeText={setInput}
                multiline
                editable={!isTyping}
                onKeyPress={handleKeyPress}
                blurOnSubmit={false}
                returnKeyType="send"
              />
              <TouchableOpacity
                style={[styles.sendBtn, !canSend && styles.sendBtnDisabled]}
                onPress={() => send()}
                disabled={!canSend}
                accessibilityLabel="Envoyer la question à DjeliBot"
              >
                <MaterialCommunityIcons name="send" size={20} color={colors.white} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>

      <Modal visible={historyOpen && !isWide} transparent animationType="fade" onRequestClose={() => setHistoryOpen(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setHistoryOpen(false)}>
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            {historyList}
          </Pressable>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  bodyRow: { flex: 1, flexDirection: 'row' },
  chatColumn: { flex: 1, minWidth: 0 },
  historyBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyPanel: {
    backgroundColor: colors.white,
    borderColor: colors.border,
  },
  historyPanelWide: {
    width: 260,
    borderRightWidth: 1,
    padding: 16,
  },
  historyPanelMobile: {
    flex: 1,
    padding: 18,
    borderRadius: 24,
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  historyTitle: {
    flex: 1,
    fontFamily: 'Poppins_700Bold',
    fontSize: 14,
    color: colors.text,
  },
  historyClose: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyEmpty: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: colors.textLight,
    lineHeight: 18,
  },
  historyItem: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: colors.background,
    marginBottom: 8,
  },
  historyItemText: {
    flex: 1,
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: colors.textMid,
    lineHeight: 18,
  },
  chatList: { padding: 20, paddingBottom: 30 },
  messageRow: { marginBottom: 20, flexDirection: 'row', alignItems: 'flex-start' },
  rowUser: { justifyContent: 'flex-end' },
  rowBot: { justifyContent: 'flex-start' },
  botIconWrapper: {
    width: 32,
    height: 32,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 5,
  },
  botGlow: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.gold,
    opacity: 0.2,
  },
  bubble: {
    maxWidth: '85%',
    padding: 16,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  userBubble: {
    backgroundColor: colors.indigo,
    borderBottomRightRadius: 6,
  },
  botBubble: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: 6,
  },
  text: { fontSize: 15, lineHeight: 24 },
  userText: { fontFamily: 'Poppins_400Regular', color: colors.white },
  botText: { fontFamily: 'PlayfairDisplay_400Regular', color: colors.text },
  offlineNote: {
    marginTop: 12,
    fontFamily: 'Poppins_400Regular_Italic',
    fontSize: 11,
    lineHeight: 16,
    color: colors.textLight,
  },
  sourcesContainer: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  sourcesLabel: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textLight,
    marginBottom: 8,
  },
  sourcesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  sourceChip: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  sourceText: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: colors.primary },
  webSourceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.indigo,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  webSourceText: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: colors.indigo },
  typingContainer: { paddingLeft: 44, marginBottom: 20 },
  typingText: { fontFamily: 'Poppins_400Regular_Italic', fontSize: 12, color: colors.textLight },
  inputAreaWrapper: {
    paddingHorizontal: 16,
    paddingBottom: Platform.OS === 'ios' ? 28 : 14,
    backgroundColor: 'transparent',
  },
  suggestionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12, paddingHorizontal: 4 },
  suggestionChip: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  suggestionText: { fontFamily: 'Poppins_400Regular', fontSize: 12, color: colors.primary },
  inputArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: colors.white,
    borderWidth: 0, // contour supprimé
    padding: 8,
    paddingLeft: 18,
    borderRadius: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 4,
  },
  input: {
    flex: 1,
    fontFamily: 'Poppins_400Regular',
    fontSize: 15,
    color: colors.text,
    maxHeight: 120,
    paddingTop: 10,
    paddingBottom: 10,
    borderWidth: 0,
    outlineStyle: 'none' as any,
  },
  sendBtn: {
    width: 44,
    height: 44,
    backgroundColor: colors.primary,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  sendBtnDisabled: { opacity: 0.4 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
    justifyContent: 'flex-start',
    paddingTop: 100,
    paddingHorizontal: 16,
  },
  modalSheet: {
    maxHeight: '70%',
    backgroundColor: colors.white,
    borderRadius: 24,
    overflow: 'hidden',
  },
});
