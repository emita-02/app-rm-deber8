import { StyleSheet, View } from 'react-native';

import { colors } from '../theme/colors';

/** Bordes difusos y orgánicos para fondos con personalidad (sin imágenes extra). */
export function DecorativeBackdrop({ dark = false }: { dark?: boolean }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View
        style={[
          styles.blobTop,
          { backgroundColor: dark ? colors.accentBerry : colors.blushSoft },
          dark && styles.darkBlobTop,
        ]}
      />
      <View
        style={[
          styles.blobBottom,
          { backgroundColor: dark ? colors.primaryTurquoise : colors.primaryTurquoise },
        ]}
      />
      <View style={[styles.ring, { borderColor: dark ? colors.blushSoft : colors.accentBerry }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  blobTop: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    top: -170,
    right: -110,
    opacity: 0.55,
  },
  darkBlobTop: {
    opacity: 0.42,
  },
  blobBottom: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    bottom: -150,
    left: -120,
    opacity: 0.14,
  },
  ring: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    borderWidth: 1,
    top: 120,
    left: -130,
    opacity: 0.16,
  },
});
