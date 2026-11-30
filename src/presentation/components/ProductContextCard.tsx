import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import type { Product } from '@/domain/entities/Product';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { formatPrice } from '../utils/format';
import { AppIcon } from './AppIcon';

export function ProductContextCard({ product }: { product?: Product }) {
  const [imageFailed, setImageFailed] = useState(false);

  if (!product) {
    return (
      <View style={styles.card}>
        <AppIcon name="package" size={18} color={colors.textSecondary} />
        <Text style={styles.placeholder}>Regalo consultado</Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.thumb}>
        {product.imageUrl && !imageFailed ? (
          <Image
            source={{ uri: product.imageUrl }}
            style={styles.image}
            resizeMode="cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <AppIcon name="gift" size={18} color={colors.accentBerry} />
        )}
      </View>
      <View style={styles.copy}>
        <Text style={styles.label}>CONSULTANDO ESTE REGALO</Text>
        <Text style={styles.name} numberOfLines={1}>
          {product.name}
        </Text>
      </View>
      <Text style={styles.price}>{formatPrice(product.price)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.xl,
    marginVertical: spacing.md,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  thumb: {
    width: 40,
    height: 40,
    borderRadius: 12,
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
  },
  label: {
    ...typography.caption,
    fontSize: 9,
    letterSpacing: 0.8,
    color: colors.primaryTurquoise,
  },
  name: {
    ...typography.bodyStrong,
    fontSize: 13,
    color: colors.textPrimary,
  },
  placeholder: {
    ...typography.body,
    color: colors.textSecondary,
  },
  price: {
    ...typography.button,
    color: colors.accentBerry,
    fontSize: 13,
  },
});
