import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { container } from '@/di/container';
import type { User } from '@/domain/entities/User';
import { AppIcon } from '../components/AppIcon';
import { ErrorBanner } from '../components/ErrorBanner';
import { ScreenHeader } from '../components/ScreenHeader';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { errorMessage } from '../utils/errors';

export function ProfileScreen({ user }: { user: User }) {
  const router = useRouter();
  const [fullName, setFullName] = useState(user.name);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const saveName = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await container.useCases.updateFullName.execute(fullName);
      setNotice('Tu nombre se guardó correctamente.');
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(false);
    }
  };

  const changePassword = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await container.useCases.updatePassword.execute(password);
      setPassword('');
      setNotice('Tu contraseña se actualizó correctamente.');
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await container.useCases.logout.execute();
      router.replace('/');
    } catch (caught) {
      setError(errorMessage(caught));
      setBusy(false);
    }
  };

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <ScreenHeader eyebrow="Tu cuenta" title="Perfil" subtitle="Administra tus datos personales" />
        <View style={styles.identity}>
          <View style={styles.avatar}>
            <AppIcon name="user-round" size={28} color={colors.accentBerry} />
          </View>
          <View style={styles.identityText}>
            <Text style={styles.identityName}>{user.name}</Text>
            <Text style={styles.identityEmail}>{user.email}</Text>
          </View>
          <View style={styles.rolePill}>
            <Text style={styles.roleText}>{user.role === 'vendor' ? 'Vendedor' : 'Cliente'}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Datos personales</Text>
          <Text style={styles.label}>Nombre completo</Text>
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            placeholder="Tu nombre"
            placeholderTextColor={colors.textPrimary}
            autoCapitalize="words"
            autoComplete="name"
            style={styles.input}
            accessibilityLabel="Nombre completo"
          />
          <Pressable
            onPress={() => void saveName()}
            disabled={busy}
            accessibilityRole="button"
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed, busy && styles.disabled]}>
            {busy ? <ActivityIndicator color={colors.surface} /> : <Text style={styles.primaryButtonText}>Guardar nombre</Text>}
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Cambiar contraseña</Text>
          <Text style={styles.label}>Nueva contraseña</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Al menos 6 caracteres, letra y número"
            placeholderTextColor={colors.textPrimary}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            textContentType="newPassword"
            style={styles.input}
            accessibilityLabel="Nueva contraseña"
          />
          <Pressable
            onPress={() => void changePassword()}
            disabled={busy}
            accessibilityRole="button"
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed, busy && styles.disabled]}>
            <Text style={styles.secondaryButtonText}>Actualizar contraseña</Text>
          </Pressable>
        </View>

        {error && <ErrorBanner message={error} />}
        {!!notice && <Text style={styles.notice}>{notice}</Text>}

        <Pressable
          onPress={() => void signOut()}
          disabled={busy}
          accessibilityRole="button"
          style={({ pressed }) => [styles.signOutButton, pressed && styles.pressed, busy && styles.disabled]}>
          <AppIcon name="log-out" size={19} color={colors.accentBerry} />
          <Text style={styles.signOutText}>Cerrar sesión</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: spacing.xxxl, gap: spacing.md },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginHorizontal: spacing.xl,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  avatar: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.blushSoft,
  },
  identityText: { flex: 1 },
  identityName: { ...typography.bodyStrong, color: colors.textPrimary },
  identityEmail: { ...typography.caption, color: colors.textPrimary, marginTop: 2 },
  rolePill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.blushSoft,
  },
  roleText: { ...typography.caption, color: colors.accentBerry },
  card: {
    marginHorizontal: spacing.xl,
    padding: spacing.lg,
    gap: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    backgroundColor: colors.surface,
  },
  sectionTitle: { ...typography.productTitle, color: colors.textPrimary, marginBottom: spacing.xs },
  label: { ...typography.caption, color: colors.textPrimary },
  input: {
    ...typography.body,
    minHeight: 50,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.md,
    color: colors.textPrimary,
  },
  primaryButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.accentBerry,
  },
  primaryButtonText: { ...typography.button, color: colors.surface },
  secondaryButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.primaryTurquoise,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  secondaryButtonText: { ...typography.button, color: colors.primaryTurquoise },
  notice: {
    ...typography.body,
    marginHorizontal: spacing.xl,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.blushSoft,
    color: colors.textPrimary,
  },
  signOutButton: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.xl,
    borderWidth: 1,
    borderColor: colors.accentBerry,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  signOutText: { ...typography.button, color: colors.accentBerry },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.65 },
});
