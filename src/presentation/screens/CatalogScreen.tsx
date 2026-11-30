import { useRouter } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { container } from '@/di/container';
import type { Product } from '@/domain/entities/Product';
import type { User } from '@/domain/entities/User';
import { AppIcon } from '../components/AppIcon';
import { DemoBadge } from '../components/DemoBadge';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { ProductCard } from '../components/ProductCard';
import { ScreenHeader } from '../components/ScreenHeader';
import { useConversations } from '../hooks/useConversations';
import { useFavorites } from '../hooks/useFavorites';
import { useProducts } from '../hooks/useProducts';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

const CATEGORIES = ['Todos', 'Desayunos', 'Sorpresas', 'Personalizados'];

export function CatalogScreen({ user }: { user: User }) {
  const router = useRouter();
  const listRef = useRef<FlatList<Product>>(null);
  const { products, loading, error, refresh } = useProducts();
  const { isFavorite, toggle } = useFavorites(user.id);
  const { conversations } = useConversations(user);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Todos');

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = category === 'Todos' || product.category === category;
      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [products, search, category]);

  const firstName = user.name.split(' ')[0];

  return (
    <View style={styles.root}>
      <FlatList
        ref={listRef}
        data={filtered}
        numColumns={2}
        keyExtractor={(item) => item.id}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={loading}
        onRefresh={() => void refresh()}
        ListHeaderComponent={
          <View>
            <ScreenHeader
              eyebrow="Hola, querido cliente"
              title={`Hola, ${firstName}`}
              subtitle="Tu próxima sonrisa está aquí"
              action={{
                icon: 'message-circle',
                onPress: () => router.navigate('/customer/chats'),
                badge: conversations.length,
              }}
            />
            {container.isDemo && (
              <View style={styles.demoRow}>
                <DemoBadge />
              </View>
            )}
            {error && <ErrorBanner message={error} />}

            <View style={styles.hero}>
              <View style={styles.heroSparkles}>
                <AppIcon name="sparkle" size={15} color={colors.accentPink} />
                <AppIcon name="sparkles" size={22} color={colors.primaryTurquoise} />
                <AppIcon name="wand-sparkles" size={15} color={colors.blushSoft} />
              </View>
              <Text style={styles.heroScript}>Cada regalo,</Text>
              <Text style={styles.heroTitle}>una historia{'\n'}por contar.</Text>
              <Pressable
                onPress={() => listRef.current?.scrollToOffset({ offset: 330, animated: true })}
                style={({ pressed }) => [styles.heroCta, pressed && styles.pressed]}>
                <Text style={styles.heroCtaText}>Explorar la colección</Text>
                <AppIcon name="arrow-right" size={16} color={colors.accentBerry} />
              </Pressable>
            </View>

            <View style={styles.searchBar}>
              <AppIcon name="search" size={18} color={colors.textSecondary} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Busca un desayuno, una sorpresa..."
                placeholderTextColor={colors.textSecondary}
                style={styles.searchInput}
                returnKeyType="search"
              />
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categories}>
              {CATEGORIES.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setCategory(item)}
                  style={({ pressed }) => [
                    styles.chip,
                    category === item && styles.chipActive,
                    pressed && styles.pressed,
                  ]}>
                  <Text style={[styles.chipText, category === item && styles.chipTextActive]}>
                    {item}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>Selección mágica</Text>
              <Text style={styles.sectionCount}>{filtered.length} regalos</Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator color={colors.accentBerry} style={styles.loader} />
          ) : (
            <EmptyState
              icon="search"
              title="No encontramos regalos"
              description="Prueba con otra palabra o elige una categoría distinta."
              actionLabel="Ver todo el catálogo"
              onAction={() => {
                setSearch('');
                setCategory('Todos');
              }}
            />
          )
        }
        renderItem={({ item }: { item: Product }) => (
          <ProductCard
            product={item}
            favorite={isFavorite(item.id)}
            onPress={() =>
              router.navigate({ pathname: '/customer/product/[id]', params: { id: item.id } })
            }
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
  columnWrapper: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  demoRow: {
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.md,
  },
  hero: {
    marginHorizontal: spacing.xl,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
    padding: spacing.xl,
    borderRadius: radius.lg,
    backgroundColor: colors.textPrimary,
    overflow: 'hidden',
  },
  heroSparkles: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  heroScript: {
    ...typography.decorativeSubtitle,
    color: colors.accentPink,
    fontSize: 19,
  },
  heroTitle: {
    ...typography.brandTitle,
    color: colors.surface,
    marginTop: 4,
    marginBottom: spacing.lg,
  },
  heroCta: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.blushSoft,
  },
  heroCtaText: {
    ...typography.button,
    color: colors.accentBerry,
    fontSize: 13,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.xl,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.md,
    height: 46,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  searchInput: {
    ...typography.body,
    flex: 1,
    color: colors.textPrimary,
    fontSize: 14,
  },
  categories: {
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  chip: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  chipActive: {
    backgroundColor: colors.accentBerry,
    borderColor: colors.accentBerry,
  },
  chipText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: colors.surface,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.screenTitle,
    color: colors.textPrimary,
    fontSize: 20,
  },
  sectionCount: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  loader: {
    marginVertical: spacing.xxl,
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.97 }],
  },
});
