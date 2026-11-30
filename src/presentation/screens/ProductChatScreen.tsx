import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
import { ChatBubble } from '../components/ChatBubble';
import { ConnectionPill } from '../components/ConnectionPill';
import { ErrorBanner } from '../components/ErrorBanner';
import { MessageInputBar } from '../components/MessageInputBar';
import { ProductContextCard } from '../components/ProductContextCard';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { useProductById } from '../hooks/useProductById';
import { useProductChat } from '../hooks/useProductChat';
import { colors } from '../theme/colors';
import { radius, shadows, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { initials, personLabel } from '../utils/format';

/** Chat en tiempo real, compartido por cliente y vendedora. */
export function ProductChatScreen({ conversationId }: { conversationId: string }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, ready } = useCurrentUser();
  const { conversation, messages, loading, sending, error, status, send } = useProductChat(
    conversationId,
    user,
  );
  const { product } = useProductById(conversation?.productId ?? '');
  const [draft, setDraft] = useState('');

  const handleSend = useCallback(async () => {
    const content = draft.trim();
    if (!content) return;
    setDraft('');
    await send(content);
  }, [draft, send]);

  const handleOpenProduct = useCallback(() => {
    if (product && user?.role === 'customer') {
      router.navigate({ pathname: '/customer/product/[id]', params: { id: product.id } });
    }
  }, [product, router, user?.role]);

  if (!ready || loading || !conversation) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.accentBerry} />
        <Text style={styles.loadingText}>Preparando la conversación…</Text>
      </View>
    );
  }

  const peerName =
    user?.role === 'vendor'
      ? personLabel(conversation.customerId, 'Cliente mágico')
      : personLabel(conversation.vendorId, 'Vendedora mágica');
  const peerInitials = initials(peerName) || 'M';

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Volver"
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
          <AppIcon name="arrow-left" size={23} color={colors.surface} />
        </Pressable>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{peerInitials}</Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.headerName} numberOfLines={1}>
            {peerName}
          </Text>
          <View style={styles.statusRow}>
            <ConnectionPill status={status} />
          </View>
        </View>
        <View style={styles.headerIcon}>
          <AppIcon name="message-circle-heart" size={21} color={colors.blushSoft} />
        </View>
      </View>

      <Pressable
        onPress={handleOpenProduct}
        disabled={user?.role !== 'customer'}
        style={({ pressed }) => [styles.productWrap, pressed && styles.pressed]}>
        <ProductContextCard product={product ?? undefined} />
      </Pressable>

      {error && <ErrorBanner message={error} />}

      <ScrollView
        style={styles.messages}
        contentContainerStyle={styles.messagesContent}
        keyboardShouldPersistTaps="handled">
        {messages.length === 0 ? (
          <View style={styles.emptyMessages}>
            <View style={styles.emptyIcon}>
              <AppIcon name="message-circle" size={32} color={colors.accentBerry} />
            </View>
            <Text style={styles.emptyTitle}>Inicia la conversación</Text>
            <Text style={styles.emptyDescription}>
              Pregunta por la disponibilidad, la personalización o la entrega de este regalo.
            </Text>
          </View>
        ) : (
          messages.map((message) => (
            <ChatBubble
              key={message.id}
              message={message}
              isOwn={message.senderId === user?.id}
            />
          ))
        )}
      </ScrollView>

      <View style={[styles.inputArea, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
        <MessageInputBar
          value={draft}
          onChangeText={setDraft}
          onSend={() => void handleSend()}
          sending={sending}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    backgroundColor: colors.background,
  },
  loadingText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    backgroundColor: colors.textPrimary,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
    ...shadows.soft,
  },
  backButton: {
    padding: spacing.xs,
    marginLeft: -spacing.xs,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentBerry,
  },
  avatarText: {
    ...typography.button,
    color: colors.surface,
    fontSize: 14,
  },
  headerInfo: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  headerName: {
    ...typography.bodyStrong,
    color: colors.surface,
  },
  statusRow: {
    alignSelf: 'flex-start',
  },
  headerIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,253,248,0.12)',
  },
  productWrap: {
    marginTop: spacing.sm,
  },
  messages: {
    flex: 1,
  },
  messagesContent: {
    paddingVertical: spacing.md,
    paddingBottom: spacing.xl,
    flexGrow: 1,
  },
  emptyMessages: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  emptyIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.blushSoft,
    marginBottom: spacing.sm,
  },
  emptyTitle: {
    ...typography.productTitle,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  emptyDescription: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    fontSize: 13.5,
  },
  inputArea: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
  },
  pressed: {
    opacity: 0.85,
  },
});
