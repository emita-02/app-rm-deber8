import { StyleSheet, View } from 'react-native';

import { colors } from '../theme/colors';
import { AppIcon } from './AppIcon';

export function BrandMark({ size = 46 }: { size?: number }) {
  return (
    <View style={[styles.outer, { width: size, height: size, borderRadius: size / 2 }]}>
      <View style={[styles.inner, { width: size - 10, height: size - 10, borderRadius: (size - 10) / 2 }]}>
        <AppIcon name="gift" size={Math.round(size * 0.42)} color={colors.surface} />
      </View>
      <View style={styles.sparkle}>
        <AppIcon name="sparkle" size={Math.round(size * 0.22)} color={colors.accentPink} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.blushSoft,
  },
  inner: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentBerry,
  },
  sparkle: {
    position: 'absolute',
    top: -3,
    right: -2,
  },
});
