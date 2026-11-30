import { Pressable, StyleSheet } from 'react-native';

import { colors } from '../theme/colors';
import { shadows } from '../theme/spacing';
import { AppIcon } from './AppIcon';

interface FavoriteButtonProps {
  active: boolean;
  onPress: () => void;
  size?: number;
}

export function FavoriteButton({ active, onPress, size = 38 }: FavoriteButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={active ? 'Quitar de favoritos' : 'Agregar a favoritos'}
      style={({ pressed }) => [
        styles.button,
        { width: size, height: size, borderRadius: size / 2 },
        active ? styles.active : styles.inactive,
        pressed && styles.pressed,
      ]}>
      <AppIcon
        name="heart"
        size={Math.round(size * 0.52)}
        color={active ? colors.surface : colors.accentBerry}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.soft,
  },
  active: {
    backgroundColor: colors.accentPink,
  },
  inactive: {
    backgroundColor: colors.surface,
  },
  pressed: {
    transform: [{ scale: 0.88 }],
  },
});
