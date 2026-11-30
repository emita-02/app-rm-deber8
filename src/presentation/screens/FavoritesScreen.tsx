import { useRouter } from 'expo-router';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import type { Product } from '@/domain/entities/Product';
import type { User } from '@/domain/entities/User';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { ProductRow } from '../components/ProductRow';
import { ScreenHeader } from '../components/ScreenHeader';
import { useFavorites } from '../hooks/useFavorites';
import { useProducts } from '../hooks/useProducts';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

export function FavoritesScreen({ user }: { user: User }) {
  const router = useRouter();
  const { products, loading, error } = useProducts();
  const { favoriteIds, toggle, error: favoritesError } = useFavorites(user.id);
  const favorites = products.filter((product) => favoriteIds.includes(product.id));

  return (
    <View style={styles.root}>
      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <ScreenHeader
              eyebrow="Tu selección"
              title="Favoritos"
              subtitle={`${favorites.length} regalo${favorites.length === 1 ? '' : 's'} guardado${favorites.length === 1 ? '' : 's'}`}
            />
            {(error || favoritesError) && (
              <ErrorBanner message={error ?? favoritesError ?? ''} />
            )}
            <View style={styles.banner}>
              <Text style={styles.bannerScript}>Guarda los que te hacen sonreír</Text>
              <Text style={styles.bannerText}>
                Tus favoritos quedan a un toque de distancia para cuando quieras sorprender.
              </Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          loading ? undefined : (
            <EmptyState
              icon="heart"
              title="Aún no hay favoritos"
              description="Toca el corazón en cualquier regalo del catálogo y aparecerá aquí."
              actionLabel="Explorar regalos"
              onAction={() => router.navigate('/customer')}
            />
          )
        }
        renderItem={({ item }: { item: Product }) => (
          <ProductRow
            product={item}
            onPress={() => router.navigate({ pathname: '/customer/product/[id]', params: { id: item.id } })}
            onFavorite={() => void toggle(item.id)}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingBottom: 120,
  },
  banner: {
    marginHorizontal: spacing.xl,
    marginBottom: spacing.lg,
    padding: spacing.lg,
    borderRadius: 22,
    backgroundColor: colors.blushSoft,
  },
  bannerScript: {
    ...typography.decorativeSubtitle,
    fontSize: 17,
    color: colors.accentBerry,
    marginBottom: 6,
  },
  bannerText: {
    ...typography.body,
    fontSize: 13,
    color: colors.textSecondary,
  },
});
