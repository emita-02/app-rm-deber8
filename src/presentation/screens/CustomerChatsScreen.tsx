import { useRouter } from 'expo-router';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { container } from '@/di/container';
import type { ChatConversation } from '@/domain/entities/ChatConversation';
import type { User } from '@/domain/entities/User';
import { AppIcon } from '../components/AppIcon';
import { ConversationRow } from '../components/ConversationRow';
import { DemoBadge } from '../components/DemoBadge';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { ScreenHeader } from '../components/ScreenHeader';
import { useConversations } from '../hooks/useConversations';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

export function CustomerChatsScreen({ user }: { user: User }) {
  const router = useRouter();
  const { conversations, error, loading } = useConversations(user);

  return (
    <View style={styles.root}>
      <FlatList
        data={conversations}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <ScreenHeader
              eyebrow="Tus conversaciones"
              title="Chats"
              subtitle="Habla directamente con la vendedora"
              action={{
                icon: 'arrow-left',
                onPress: () => router.navigate('/customer'),
              }}
            />
            {container.isDemo && (
              <View style={styles.demoRow}>
                <DemoBadge />
              </View>
            )}
            {error && <ErrorBanner message={error} />}
            <View style={styles.infoCard}>
              <View style={styles.infoIcon}>
                <AppIcon name="message-circle-heart" size={22} color={colors.accentBerry} />
              </View>
              <View style={styles.infoCopy}>
                <Text style={styles.infoTitle}>Cada conversación empieza con un regalo</Text>
                <Text style={styles.infoDescription}>
                  Aquí verás el producto consultado y podrás escribir en tiempo real.
                </Text>
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          loading ? undefined : (
            <EmptyState
              icon="message-circle"
              title="Todavía no hay chats"
              description="Abre un regalo del catálogo y pulsa «Chatear sobre este regalo»."
              actionLabel="Ver catálogo"
              onAction={() => router.navigate('/customer')}
            />
          )
        }
        renderItem={({ item }: { item: ChatConversation }) => (
          <ConversationRow
            conversation={item}
            currentUser={user}
            onPress={() => router.navigate({ pathname: '/customer/chat/[id]', params: { id: item.id } })}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingBottom: 120,
  },
  demoRow: {
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.md,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginHorizontal: spacing.xl,
    marginBottom: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  infoIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.blushSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCopy: {
    flex: 1,
    gap: 4,
  },
  infoTitle: {
    ...typography.bodyStrong,
    color: colors.textPrimary,
    fontSize: 13.5,
  },
  infoDescription: {
    ...typography.body,
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
  },
});
