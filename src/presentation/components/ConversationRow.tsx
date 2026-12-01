import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ChatConversation } from '@/domain/entities/ChatConversation';
import type { User } from '@/domain/entities/User';
import { colors } from '../theme/colors';
import { radius, shadows, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { formatShortDate, initials, personLabel } from '../utils/format';
import { AppIcon } from './AppIcon';

interface ConversationRowProps {
  conversation: ChatConversation;
  currentUser: User;
  onPress: () => void;
}

export function ConversationRow({ conversation, currentUser, onPress }: ConversationRowProps) {
  const isVendor = currentUser.role === 'vendor';
  const name = isVendor
    ? conversation.customerName ?? personLabel(conversation.customerId, 'Cliente mágico')
    : conversation.vendorName ?? personLabel(conversation.vendorId, 'Vendedora mágica');
  const avatarColor = isVendor ? colors.blushSoft : colors.surface;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={[styles.avatar, { backgroundColor: avatarColor }]}>
        <Text style={styles.avatarText}>{initials(name) || 'M'}</Text>
        <View style={styles.avatarBadge}>
          <AppIcon name={isVendor ? 'gift' : 'store'} size={11} color={colors.surface} />
        </View>
      </View>

      <View style={styles.copy}>
        <View style={styles.topLine}>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
          <Text style={styles.time}>{formatShortDate(conversation.lastMessageAt ?? conversation.createdAt)}</Text>
        </View>
        <View style={styles.productChip}>
          <AppIcon name="package" size={11} color={colors.accentBerry} />
          <Text style={styles.productText} numberOfLines={1}>
            {conversation.product?.name ?? 'Regalo consultado'}
          </Text>
        </View>
        <Text style={styles.message} numberOfLines={1}>
          {conversation.lastMessage ?? 'Toca para iniciar la conversación'}
        </Text>
      </View>

      <View style={styles.chevron}>
        <AppIcon name="chevron-right" size={18} color={colors.textSecondary} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginHorizontal: spacing.xl,
    marginBottom: spacing.sm,
    ...shadows.soft,
  },
  pressed: {
    transform: [{ scale: 0.99 }],
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.accentPink,
  },
  avatarText: {
    ...typography.button,
    color: colors.accentBerry,
    fontSize: 17,
  },
  avatarBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.primaryTurquoise,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.surface,
  },
  copy: {
    flex: 1,
    gap: 3,
  },
  topLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  name: {
    ...typography.bodyStrong,
    color: colors.textPrimary,
    flex: 1,
  },
  time: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 10.5,
  },
  productChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    maxWidth: '90%',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.blushSoft,
  },
  productText: {
    ...typography.caption,
    fontSize: 10.5,
    color: colors.accentBerry,
    flex: 1,
  },
  message: {
    ...typography.body,
    color: colors.textSecondary,
    fontSize: 13,
  },
  chevron: {
    paddingLeft: 2,
  },
});
