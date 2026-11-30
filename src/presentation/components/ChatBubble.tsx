import { StyleSheet, Text, View } from 'react-native';

import type { ChatMessage } from '@/domain/entities/ChatMessage';
import { colors } from '../theme/colors';
import { radius, shadows, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { formatTime } from '../utils/format';
import { AppIcon } from './AppIcon';

export function ChatBubble({ message, isOwn }: { message: ChatMessage; isOwn: boolean }) {
  return (
    <View style={[styles.row, isOwn ? styles.ownRow : styles.otherRow]}>
      <View
        style={[
          styles.bubble,
          isOwn ? styles.ownBubble : styles.otherBubble,
          message.pending && styles.pending,
        ]}>
        <Text style={[styles.text, isOwn ? styles.ownText : styles.otherText]}>{message.content}</Text>
        <View style={styles.meta}>
          <Text style={[styles.time, isOwn ? styles.ownTime : styles.otherTime]}>
            {formatTime(message.createdAt)}
          </Text>
          {isOwn && (
            <AppIcon
              name={message.pending ? 'clock' : 'check-check'}
              size={13}
              color={message.pending ? colors.surface : colors.blushSoft}
            />
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    marginVertical: 4,
    paddingHorizontal: spacing.lg,
  },
  ownRow: {
    justifyContent: 'flex-end',
  },
  otherRow: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '82%',
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    ...shadows.soft,
  },
  ownBubble: {
    backgroundColor: colors.primaryTurquoise,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: 6,
  },
  otherBubble: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: radius.lg,
  },
  pending: {
    opacity: 0.75,
  },
  text: {
    ...typography.body,
    fontSize: 14.5,
  },
  ownText: {
    color: colors.surface,
  },
  otherText: {
    color: colors.textPrimary,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: 4,
  },
  time: {
    ...typography.caption,
    fontSize: 10,
  },
  ownTime: {
    color: colors.surface,
  },
  otherTime: {
    color: colors.textSecondary,
  },
});
