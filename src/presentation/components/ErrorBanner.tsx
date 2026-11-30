import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { AppIcon } from './AppIcon';

export function ErrorBanner({ message }: { message: string }) {
  return (
    <View style={styles.banner}>
      <AppIcon name="circle-alert" size={18} color={colors.accentBerry} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
    marginHorizontal: spacing.xl,
    marginBottom: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.blushSoft,
  },
  text: {
    ...typography.body,
    flex: 1,
    color: colors.accentBerry,
    fontSize: 13,
  },
});
