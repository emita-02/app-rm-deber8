import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Product } from '@/domain/entities/Product';
import { colors } from '../theme/colors';
import { radius, shadows, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { formatPrice } from '../utils/format';
import { AppIcon } from './AppIcon';
import { FavoriteButton } from './FavoriteButton';

interface ProductRowProps {
  product: Product;
  onPress: () => void;
  onFavorite: () => void;
}

export function ProductRow({ product, onPress, onFavorite }: ProductRowProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [pressed, setPressed] = useState(false);

  return (
    <View style={[styles.row, pressed && styles.pressed]}>
      <View style={styles.thumb}>
        {product.imageUrl && !imageFailed ? (
          <Image
            source={{ uri: product.imageUrl }}
            style={styles.image}
            resizeMode="cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <AppIcon name="gift" size={26} color={colors.accentBerry} />
        )}
      </View>
      <View style={styles.copy}>
        <Text style={styles.category}>{product.category}</Text>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.price}>{formatPrice(product.price)}</Text>
      </View>
      <View style={styles.actions}>
        <FavoriteButton active onPress={onFavorite} size={34} />
        <AppIcon name="chevron-right" size={18} color={colors.textSecondary} />
      </View>
      <Pressable
        onPress={onPress}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        accessibilityRole="button"
        accessibilityLabel={product.name}
        style={styles.overlay}
      />
    </View>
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
    marginBottom: spacing.md,
    ...shadows.soft,
  },
  pressed: {
    transform: [{ scale: 0.99 }],
  },
  thumb: {
    width: 76,
    height: 76,
    borderRadius: radius.md,
    backgroundColor: colors.blushSoft,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  copy: {
    flex: 1,
    gap: 3,
  },
  category: {
    ...typography.caption,
    color: colors.primaryTurquoise,
    fontSize: 10,
    textTransform: 'uppercase',
  },
  name: {
    ...typography.bodyStrong,
    color: colors.textPrimary,
    fontSize: 14.5,
  },
  price: {
    ...typography.button,
    color: colors.accentBerry,
    fontSize: 15,
  },
  actions: {
    alignItems: 'flex-end',
    gap: spacing.sm,
    zIndex: 2,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
});
