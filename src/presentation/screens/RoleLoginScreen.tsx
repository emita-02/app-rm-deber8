import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { container } from '@/di/container';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { AppIcon } from '../components/AppIcon';
import { BrandMark } from '../components/BrandMark';
import { DecorativeBackdrop } from '../components/DecorativeBackdrop';
import { DemoBadge } from '../components/DemoBadge';
import { RoleCard } from '../components/RoleCard';

export function RoleLoginScreen() {
  const router = useRouter();
  const [demo, setDemo] = useState(container.isDemo);
  const [busy, setBusy] = useState(false);

  const enter = async (role: 'customer' | 'vendor') => {
    if (busy) return;
    setBusy(true);
    container.setBackendMode(demo ? 'demo' : 'supabase');
    await container.useCases.loginWithRole.execute(role);
    router.replace(role === 'vendor' ? '/vendor' : '/customer');
  };

  return (
    <View style={styles.root}>
      <DecorativeBackdrop dark />
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.brandRow}>
            <BrandMark size={52} />
            <View>
              <Text style={styles.brandScript}>Regalos Mágicos</Text>
              <Text style={styles.brandCaption}>DESAYUNOS Y SORPRESAS</Text>
            </View>
          </View>

          <View style={styles.hero}>
            <View style={styles.heroOrnament}>
              <AppIcon name="sparkle" size={16} color={colors.primaryTurquoise} />
              <AppIcon name="sparkles" size={22} color={colors.accentPink} />
              <AppIcon name="wand-sparkles" size={16} color={colors.primaryTurquoise} />
            </View>
            <Text style={styles.headline}>
              Un detalle pequeño{'\n'}puede ser un gran{'\n'}
              <Text style={styles.headlineAccent}>momento mágico.</Text>
            </Text>
            <Text style={styles.intro}>
              Elige cómo quieres vivir la experiencia y entra en un mundo de desayunos y regalos
              hechos a medida.
            </Text>
          </View>

          <Text style={styles.sectionLabel}>INGRESA COMO</Text>
          <RoleCard
            icon="gift"
            title="Soy cliente"
            description="Descubre el catálogo, guarda tus favoritos y habla con la vendedora."
            badge="Para querer y regalar"
            tone="pink"
            onPress={() => void enter('customer')}
          />
          <RoleCard
            icon="store"
            title="Soy vendedora"
            description="Atiende consultas y conversa en tiempo real sobre cada regalo."
            badge="Para hacer magia"
            tone="turquoise"
            onPress={() => void enter('vendor')}
          />

          <Pressable
            onPress={() => setDemo((current) => !current)}
            style={({ pressed }) => [styles.demoToggle, pressed && styles.pressed]}>
            <View style={[styles.switch, demo && styles.switchOn]}>
              <View style={[styles.knob, demo && styles.knobOn]} />
            </View>
            <View style={styles.demoCopy}>
              <Text style={styles.demoTitle}>Usar datos de ejemplo</Text>
              <Text style={styles.demoDescription}>
                Explora la app aunque la base de datos no tenga permisos públicos.
              </Text>
            </View>
            <AppIcon name="sparkles" size={18} color={colors.blushSoft} />
          </Pressable>

          {demo && (
            <View style={styles.demoRow}>
              <DemoBadge />
            </View>
          )}

          <View style={styles.footer}>
            <AppIcon name="heart" size={14} color={colors.accentPink} />
            <Text style={styles.footerText}>Cada regalo cuenta una historia</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.textPrimary,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
    gap: spacing.sm,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  brandScript: {
    ...typography.decorativeSubtitle,
    fontSize: 22,
    color: colors.blushSoft,
  },
  brandCaption: {
    ...typography.caption,
    fontSize: 9,
    letterSpacing: 2,
    color: colors.primaryTurquoise,
  },
  hero: {
    marginBottom: spacing.lg,
  },
  heroOrnament: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  headline: {
    ...typography.brandTitle,
    fontSize: 34,
    lineHeight: 40,
    color: colors.surface,
    marginBottom: spacing.md,
  },
  headlineAccent: {
    color: colors.accentPink,
  },
  intro: {
    ...typography.body,
    color: colors.blushSoft,
    fontSize: 14,
    lineHeight: 20,
  },
  sectionLabel: {
    ...typography.caption,
    letterSpacing: 2,
    color: colors.primaryTurquoise,
    marginBottom: spacing.xs,
  },
  demoToggle: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(248,205,235,0.28)',
    backgroundColor: 'rgba(255,253,248,0.06)',
  },
  switch: {
    width: 42,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,253,248,0.18)',
    padding: 3,
  },
  switchOn: {
    backgroundColor: colors.primaryTurquoise,
  },
  knob: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.surface,
  },
  knobOn: {
    transform: [{ translateX: 18 }],
  },
  demoCopy: {
    flex: 1,
  },
  demoTitle: {
    ...typography.bodyStrong,
    color: colors.surface,
    fontSize: 13.5,
  },
  demoDescription: {
    ...typography.body,
    color: colors.blushSoft,
    fontSize: 11.5,
    lineHeight: 15,
  },
  demoRow: {
    marginTop: spacing.sm,
  },
  footer: {
    marginTop: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  footerText: {
    ...typography.decorativeSubtitle,
    fontSize: 13,
    color: colors.blushSoft,
  },
  pressed: {
    opacity: 0.85,
  },
});
