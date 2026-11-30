import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { AppIcon, type AppIconName } from './AppIcon';
import { BrandMark } from './BrandMark';

export interface HeaderAction {
  icon: AppIconName;
  onPress: () => void;
  badge?: number;
}

interface ScreenHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: HeaderAction;
  showBrand?: boolean;
  dark?: boolean;
}

export function ScreenHeader({
  eyebrow,
  title,
  subtitle,
  action,
  showBrand = true,
  dark = false,
}: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();
  const primary = dark ? colors.surface : colors.textPrimary;
  const secondary = dark ? colors.blushSoft : colors.textSecondary;

  return (
    <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
      <View style={styles.leading}>
        {showBrand && <BrandMark size={42} />}
        <View style={styles.copy}>
          {eyebrow && <Text style={[styles.eyebrow, { color: secondary }]}>{eyebrow}</Text>}
          <Text style={[styles.title, { color: primary }]}>{title}</Text>
          {subtitle && <Text style={[styles.subtitle, { color: secondary }]}>{subtitle}</Text>}
        </View>
      </View>

      {action && (
        <Pressable
          onPress={action.onPress}
          style={({ pressed }) => [
            styles.action,
            { backgroundColor: dark ? 'rgba(255,253,248,0.12)' : colors.surface },
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={action.icon}>
          <AppIcon name={action.icon} size={21} color={primary} />
          {!!action.badge && action.badge > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{action.badge > 9 ? '9+' : action.badge}</Text>
            </View>
          )}
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  leading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  copy: {
    flex: 1,
  },
  eyebrow: {
    ...typography.decorativeSubtitle,
    fontSize: 13,
    marginBottom: 2,
  },
  title: {
    ...typography.screenTitle,
  },
  subtitle: {
    ...typography.body,
    fontSize: 13,
    marginTop: 2,
  },
  action: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.95 }],
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.accentPink,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    ...typography.caption,
    color: colors.surface,
    fontSize: 10,
  },
});
