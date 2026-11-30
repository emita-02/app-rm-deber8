import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { AppIcon } from './AppIcon';

/** Etiqueta discreta para avisar que los datos son de ejemplo. */
export function DemoBadge() {
  return (
    <View style={styles.badge}>
      <AppIcon name="sparkles" size={13} color={colors.accentBerry} />
      <Text style={styles.text}>Modo demostración</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.blushSoft,
  },
  text: {
    ...typography.caption,
    color: colors.accentBerry,
  },
});
