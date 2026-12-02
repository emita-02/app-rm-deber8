import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { container } from '@/di/container';
import { AppIcon } from '../components/AppIcon';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { FavoriteButton } from '../components/FavoriteButton';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { useFavorites } from '../hooks/useFavorites';
import { useProductById } from '../hooks/useProductById';
import { colors } from '../theme/colors';
import { radius, shadows, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { errorMessage } from '../utils/errors';
import { formatPrice, initials, personLabel } from '../utils/format';

interface ProductDetailScreenProps {
  productId: string;
}

/** Detalle del regalo y entrada a la conversación con la vendedora. */
export function ProductDetailScreen({ productId }: ProductDetailScreenProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, ready } = useCurrentUser();
  const { product, loading } = useProductById(productId);
  const { isFavorite, toggle } = useFavorites(user?.id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openChat = async () => {
    if (!product || !user || busy) return;
    console.log('[openChat] 1. inicio', { productId: product.id, vendorId: product.vendorId, userId: user.id });
    setBusy(true);
    setError(null);
    try {
      const conversation = await container.useCases.openConversation.execute({
        customerId: user.id,
        vendorId: product.vendorId,
        productId: product.id,
      });
      console.log('[openChat] 2. conversacion lista', conversation);
      router.navigate({ pathname: '/customer/chat/[id]', params: { id: conversation.id } });
    } catch (caught) {
      console.log('[openChat] error', caught);
      setError(errorMessage(caught));
    } finally {
      console.log('[openChat] 3. finally');
      setBusy(false);
    }
  };

  if (!ready || loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.accentBerry} />
        <Text style={styles.loadingText}>Desenvolviendo el regalo…</Text>
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.centered}>
        <EmptyState
          icon="gift"
          title="Regalo no encontrado"
          description="Puede que ya no esté disponible o que el enlace no sea correcto."
          actionLabel="Volver al catálogo"
          onAction={() => router.replace('/customer')}
        />
      </View>
    );
  }

  const vendorName = personLabel(product.vendorId, 'Vendedora mágica');
  const hasImage = !!product.imageUrl;

  return (
    <View style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.hero}>
          {hasImage ? (
            <Image source={{ uri: product.imageUrl }} style={styles.heroImage} resizeMode="cover" />
          ) : (
            <View style={styles.heroFallback}>
              <AppIcon name="gift" size={74} color={colors.accentBerry} />
              <AppIcon name="sparkles" size={22} color={colors.primaryTurquoise} />
            </View>
          )}

          <View style={[styles.heroTop, { top: insets.top + spacing.sm }]}>
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="Volver al catálogo"
              style={({ pressed }) => [styles.roundButton, pressed && styles.pressed]}>
              <AppIcon name="arrow-left" size={21} color={colors.accentBerry} />
            </Pressable>
            <FavoriteButton
              active={isFavorite(product.id)}
              onPress={() => void toggle(product.id)}
              size={42}
            />
          </View>
        </View>

        <View style={styles.details}>
          <Text style={styles.price}>{formatPrice(product.price)}</Text>
          <Text style={styles.title}>{product.name}</Text>

          <View style={styles.highlights}>
            <View style={styles.highlight}>
              <AppIcon name="sparkles" size={17} color={colors.accentBerry} />
              <Text style={styles.highlightText}>Personalizable</Text>
            </View>
            <View style={styles.highlight}>
              <AppIcon name="package" size={17} color={colors.accentBerry} />
              <Text style={styles.highlightText}>Entrega sorpresa</Text>
            </View>
            <View style={styles.highlight}>
              <AppIcon name="heart" size={17} color={colors.accentBerry} />
              <Text style={styles.highlightText}>Hecho con cariño</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Descripción</Text>
            <Text style={styles.description}>{product.description}</Text>
          </View>

          <View style={styles.vendorCard}>
            <View style={styles.vendorAvatar}>
              <Text style={styles.vendorInitials}>{initials(vendorName) || 'M'}</Text>
            </View>
            <View style={styles.vendorCopy}>
              <Text style={styles.vendorEyebrow}>VENDIDO POR</Text>
              <Text style={styles.vendorName}>{vendorName}</Text>
              <View style={styles.vendorStatus}>
                <View style={styles.onlineDot} />
                <Text style={styles.vendorStatusText}>Suele responder en minutos</Text>
              </View>
            </View>
            <View style={styles.vendorIcon}>
              <AppIcon name="store" size={20} color={colors.accentBerry} />
            </View>
          </View>

          {error && <ErrorBanner message={error} />}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
        <Pressable
          onPress={() => {
            void openChat().catch((caught) => setError(errorMessage(caught)));
          }}
          disabled={busy}
          accessibilityRole="button"
          accessibilityLabel="Chatear sobre este regalo"
          style={({ pressed }) => [styles.cta, pressed && styles.pressed, busy && styles.ctaBusy]}>
          {busy ? (
            <ActivityIndicator color={colors.surface} />
          ) : (
            <AppIcon name="message-circle" size={20} color={colors.surface} />
          )}
          <Text style={styles.ctaText}>
            {busy ? 'Abriendo conversación…' : 'Chatear sobre este regalo'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    backgroundColor: colors.background,
  },
  loadingText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  scrollContent: {
    paddingBottom: spacing.xxxl,
  },
  hero: {
    height: 330,
    backgroundColor: colors.blushSoft,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroFallback: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  heroTop: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  roundButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    ...shadows.soft,
  },
  categoryChip: {
    position: 'absolute',
    left: spacing.xl,
    bottom: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    ...shadows.soft,
  },
  categoryText: {
    ...typography.caption,
    color: colors.accentBerry,
    fontSize: 11,
  },
  details: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    gap: spacing.md,
  },
  price: {
    ...typography.brandTitle,
    color: colors.accentBerry,
    fontSize: 27,
  },
  title: {
    ...typography.screenTitle,
    color: colors.textPrimary,
    fontSize: 24,
    lineHeight: 30,
  },
  highlights: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  highlight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  highlightText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 11,
  },
  section: {
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.productTitle,
    color: colors.textPrimary,
  },
  description: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 23,
  },
  vendorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    ...shadows.soft,
  },
  vendorAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.blushSoft,
  },
  vendorInitials: {
    ...typography.button,
    color: colors.accentBerry,
  },
  vendorCopy: {
    flex: 1,
    gap: 2,
  },
  vendorEyebrow: {
    ...typography.caption,
    fontSize: 9,
    letterSpacing: 1.2,
    color: colors.primaryTurquoise,
  },
  vendorName: {
    ...typography.bodyStrong,
    color: colors.textPrimary,
  },
  vendorStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.onlineGreen,
  },
  vendorStatusText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 10.5,
  },
  vendorIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.blushSoft,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
  },
  cta: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.accentBerry,
    ...shadows.raised,
  },
  ctaBusy: {
    opacity: 0.75,
  },
  ctaText: {
    ...typography.button,
    color: colors.surface,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
