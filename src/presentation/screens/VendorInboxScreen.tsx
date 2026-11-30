import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';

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

export function VendorInboxScreen({ user }: { user: User }) {
  const router = useRouter();
  const { conversations, error, loading, status } = useConversations(user);
  const [query, setQuery] = useState('');

  const filtered = conversations.filter((conversation) => {
    const text = `${conversation.customerId} ${conversation.product?.name ?? ''} ${conversation.lastMessage ?? ''}`.toLowerCase();
    return text.includes(query.trim().toLowerCase());
  });

  const signOut = async () => {
    await container.useCases.logout.execute();
    router.replace('/');
  };

  return (
    <View style={styles.root}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.headerArea}>
            <ScreenHeader
              eyebrow="Bandeja de la vendedora"
              title="Conversaciones"
              subtitle="Atiende cada consulta con magia"
              showBrand={false}
              dark
              action={{ icon: 'log-out', onPress: () => void signOut() }}
            />
            {container.isDemo && (
              <View style={styles.demoRow}>
                <DemoBadge />
              </View>
            )}
            {error && <ErrorBanner message={error} />}

            <View style={styles.statsCard}>
              <View style={styles.statsIcon}>
                <AppIcon name="inbox" size={26} color={colors.surface} />
              </View>
              <View style={styles.statsCopy}>
                <Text style={styles.statsScript}>Tu bandeja mágica</Text>
                <Text style={styles.statsTitle}>
                  {conversations.length} conversacion{conversations.length === 1 ? '' : 'es'} activa
                  {conversations.length === 1 ? '' : 's'}
                </Text>
                <View style={styles.statsStatus}>
                  <AppIcon
                    name={status === 'connected' ? 'wifi' : 'loader-circle'}
                    size={12}
                    color={colors.blushSoft}
                  />
                  <Text style={styles.statsStatusText}>
                    {status === 'connected' ? 'Realtime conectado' : 'Sincronizando bandeja'}
                  </Text>
                </View>
              </View>
              <AppIcon name="sparkles" size={20} color={colors.blushSoft} />
            </View>

            <View style={styles.searchBar}>
              <AppIcon name="search" size={18} color={colors.textSecondary} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Buscar cliente o regalo"
                placeholderTextColor={colors.textSecondary}
                style={styles.searchInput}
              />
            </View>
          </View>
        }
        ListEmptyComponent={
          loading ? undefined : (
            <EmptyState
              icon="inbox"
              title="La bandeja está tranquila"
              description="Cuando un cliente consulte un regalo, su conversación aparecerá aquí."
            />
          )
        }
        renderItem={({ item }: { item: ChatConversation }) => (
          <ConversationRow
            conversation={item}
            currentUser={user}
            onPress={() => router.navigate({ pathname: '/vendor/chat/[id]', params: { id: item.id } })}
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
    paddingBottom: 60,
  },
  headerArea: {
    backgroundColor: colors.textPrimary,
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  demoRow: {
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.md,
  },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginHorizontal: spacing.xl,
    marginBottom: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.accentBerry,
  },
  statsIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,253,248,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsCopy: {
    flex: 1,
  },
  statsScript: {
    ...typography.decorativeSubtitle,
    color: colors.blushSoft,
    fontSize: 14,
  },
  statsTitle: {
    ...typography.productTitle,
    color: colors.surface,
    fontSize: 17,
    marginTop: 2,
  },
  statsStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
  },
  statsStatusText: {
    ...typography.caption,
    color: colors.blushSoft,
    fontSize: 10.5,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.xl,
    paddingHorizontal: spacing.md,
    height: 46,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  searchInput: {
    flex: 1,
    ...typography.body,
    color: colors.textPrimary,
    fontSize: 14,
  },
});
