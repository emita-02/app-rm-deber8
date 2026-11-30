import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';
import { radius, shadows, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { AppIcon, type AppIconName } from './AppIcon';

interface RoleCardProps {
  icon: AppIconName;
  title: string;
  description: string;
  badge: string;
  tone: 'pink' | 'turquoise';
  onPress: () => void;
}

export function RoleCard({ icon, title, description, badge, tone, onPress }: RoleCardProps) {
  const accent = tone === 'pink' ? colors.accentPink : colors.primaryTurquoise;
  const soft = tone === 'pink' ? colors.blushSoft : colors.surface;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={[styles.accent, { backgroundColor: accent }]} />
      <View style={styles.body}>
        <View style={[styles.iconCircle, { backgroundColor: soft }]}>
          <AppIcon name={icon} size={30} color={colors.accentBerry} />
        </View>
        <View style={styles.copy}>
          <View style={styles.badgeRow}>
            <Text style={[styles.badge, { color: accent }]}>{badge}</Text>
          </View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.description}>{description}</Text>
        </View>
        <View style={[styles.arrow, { backgroundColor: accent }]}>
          <AppIcon name="arrow-right" size={19} color={colors.surface} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    marginBottom: spacing.md,
    ...shadows.raised,
  },
  pressed: {
    transform: [{ scale: 0.985 }],
    opacity: 0.94,
  },
  accent: {
    height: 5,
  },
  body: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
  },
  badgeRow: {
    marginBottom: 2,
  },
  badge: {
    ...typography.caption,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    fontSize: 10,
  },
  title: {
    ...typography.productTitle,
    color: colors.textPrimary,
  },
  description: {
    ...typography.body,
    fontSize: 12.5,
    color: colors.textSecondary,
    marginTop: 2,
  },
  arrow: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
