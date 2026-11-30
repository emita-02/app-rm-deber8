import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';
import { radius, shadows, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { AppIcon, type AppIconName } from './AppIcon';

interface EmptyStateProps {
  icon: AppIconName;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon, title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <AppIcon name={icon} size={34} color={colors.accentBerry} />
        <View style={styles.miniSparkle}>
          <AppIcon name="sparkle" size={14} color={colors.primaryTurquoise} />
        </View>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      {actionLabel && onAction && (
        <Pressable onPress={onAction} style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
          <Text style={styles.actionText}>{actionLabel}</Text>
          <AppIcon name="arrow-right" size={16} color={colors.surface} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.xxxl,
    gap: spacing.sm,
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.blushSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
    ...shadows.soft,
  },
  miniSparkle: {
    position: 'absolute',
    bottom: 8,
    right: 6,
  },
  title: {
    ...typography.productTitle,
    textAlign: 'center',
    color: colors.textPrimary,
  },
  description: {
    ...typography.body,
    textAlign: 'center',
    color: colors.textSecondary,
  },
  action: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.accentBerry,
  },
  actionText: {
    ...typography.button,
    color: colors.surface,
  },
  pressed: {
    opacity: 0.85,
  },
});
