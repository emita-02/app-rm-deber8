import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { container } from '@/di/container';
import { AppIcon } from '../components/AppIcon';
import { ErrorBanner } from '../components/ErrorBanner';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { errorMessage } from '../utils/errors';

export function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const sendLink = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const redirectTo = Linking.createURL('reset-password');
      await container.useCases.resetPassword.execute(email, redirectTo);
      setSent(true);
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <Pressable onPress={() => router.back()} accessibilityRole="button" style={styles.back}>
        <AppIcon name="arrow-left" size={21} color={colors.accentBerry} />
        <Text style={styles.backText}>Volver</Text>
      </Pressable>
      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <AppIcon name="key-round" size={27} color={colors.accentBerry} />
        </View>
        <Text style={styles.title}>Recupera tu cuenta</Text>
        <Text style={styles.description}>
          Te enviaremos un enlace seguro para crear una contraseña nueva.
        </Text>
        {sent ? (
          <Text style={styles.success}>
            Si existe una cuenta con ese correo, recibirás las instrucciones para restablecer tu contraseña.
          </Text>
        ) : (
          <>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Correo electrónico"
              placeholderTextColor={colors.textPrimary}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              style={styles.input}
              accessibilityLabel="Correo electrónico"
            />
            {error && <ErrorBanner message={error} />}
            <Pressable
              onPress={() => void sendLink()}
              disabled={busy}
              accessibilityRole="button"
              style={({ pressed }) => [styles.submit, pressed && styles.pressed, busy && styles.disabled]}>
              {busy ? (
                <ActivityIndicator color={colors.surface} />
              ) : (
                <Text style={styles.submitText}>Enviar enlace</Text>
              )}
            </Pressable>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  backText: { ...typography.bodyStrong, color: colors.accentBerry },
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  iconCircle: {
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.blushSoft,
  },
  title: { ...typography.screenTitle, color: colors.textPrimary },
  description: { ...typography.body, color: colors.textPrimary },
  input: {
    ...typography.body,
    minHeight: 50,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    color: colors.textPrimary,
  },
  success: {
    ...typography.body,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.blushSoft,
    color: colors.textPrimary,
  },
  submit: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.accentBerry,
  },
  submitText: { ...typography.button, color: colors.surface },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.65 },
});
