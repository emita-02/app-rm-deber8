import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Product } from '@/domain/entities/Product';
import { colors } from '../theme/colors';
import { radius, shadows, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { formatPrice } from '../utils/format';
import { AppIcon } from './AppIcon';
import { FavoriteButton } from './FavoriteButton';

interface ProductCardProps {
  product: Product;
  favorite: boolean;
  onPress: () => void;
  onFavorite: () => void;
}

export function ProductCard({ product, favorite, onPress, onFavorite }: ProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [pressed, setPressed] = useState(false);
  const showImage = !!product.imageUrl && !imageFailed;

  return (
    <View style={[styles.card, pressed && styles.pressed]}>
      <View style={styles.imageArea}>
        <View style={styles.imageDecoration} />
        {showImage ? (
          <Image
            source={{ uri: product.imageUrl }}
            style={styles.image}
            resizeMode="cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <View style={styles.imageFallback}>
            <AppIcon name="gift" size={34} color={colors.accentBerry} />
          </View>
        )}
        <View style={styles.category}>
          <Text style={styles.categoryText} numberOfLines={1}>
            {product.category}
          </Text>
        </View>
      </View>

      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <View style={styles.footer}>
          <Text style={styles.price}>{formatPrice(product.price)}</Text>
          <View style={styles.chevron}>
            <AppIcon name="chevron-right" size={16} color={colors.accentBerry} />
          </View>
        </View>
      </View>

      <View style={styles.favorite}>
        <FavoriteButton active={favorite} onPress={onFavorite} size={34} />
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
    marginBottom: spacing.md,
    ...shadows.soft,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  imageArea: {
    height: 148,
    backgroundColor: colors.blushSoft,
    overflow: 'hidden',
  },
  imageDecoration: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: colors.primaryTurquoise,
    opacity: 0.16,
    right: -50,
    bottom: -60,
  },
  image: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  imageFallback: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  category: {
    position: 'absolute',
    left: spacing.sm,
    top: spacing.sm,
    maxWidth: '62%',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  categoryText: {
    ...typography.caption,
    color: colors.accentBerry,
    fontSize: 10,
  },
  favorite: {
    position: 'absolute',
    right: spacing.sm,
    top: spacing.sm,
    zIndex: 2,
  },
  content: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  name: {
    ...typography.productTitle,
    fontSize: 15.5,
    lineHeight: 20,
    color: colors.textPrimary,
    minHeight: 40,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  price: {
    ...typography.button,
    color: colors.accentBerry,
    fontSize: 16,
  },
  chevron: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.blushSoft,
    alignItems: 'center',
    justifyContent: 'center',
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
