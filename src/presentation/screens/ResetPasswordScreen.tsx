import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { container } from '@/di/container';
import { AppIcon } from '../components/AppIcon';
import { ErrorBanner } from '../components/ErrorBanner';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { errorMessage } from '../utils/errors';

function urlParameter(url: string, name: string): string | null {
  const parameters = url.split(/[?#]/).slice(1).join('&').split('&');
  for (const parameter of parameters) {
    const [key, ...valueParts] = parameter.split('=');
    if (decodeURIComponent(key.replace(/\+/g, ' ')) === name) {
      return decodeURIComponent(valueParts.join('=').replace(/\+/g, ' '));
    }
  }
  return null;
}

export function ResetPasswordScreen() {
  const router = useRouter();
  const incomingUrl = Linking.useLinkingURL();
  const processedUrl = useRef<string | null>(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    let active = true;

    const handleUrl = async (urlToProcess: string | null) => {
      if (!urlToProcess || processedUrl.current === urlToProcess) return;
      processedUrl.current = urlToProcess;

      try {
        const linkError =
          urlParameter(urlToProcess, 'error_description') ?? urlParameter(urlToProcess, 'error');
        if (linkError) {
          if (active) setError(linkError);
          return;
        }
        const code = urlParameter(urlToProcess, 'code');
        if (code) {
          await container.useCases.exchangeRecoveryCode.execute(code);
          if (active) setSessionReady(true);
          return;
        }
        const accessToken = urlParameter(urlToProcess, 'access_token');
        const refreshToken = urlParameter(urlToProcess, 'refresh_token');
        if (!accessToken || !refreshToken) {
          if (active) {
            setError('El enlace no contiene una sesión válida. Solicita uno nuevo desde la pantalla de acceso.');
          }
          return;
        }
        await container.useCases.setRecoverySession.execute(accessToken, refreshToken);
        if (active) setSessionReady(true);
      } catch (caught: unknown) {
        if (active) setError(errorMessage(caught));
      }
    };

    if (incomingUrl) {
      void handleUrl(incomingUrl);
    } else {
      void Linking.getInitialURL().then((initial) => {
        if (active && initial) void handleUrl(initial);
      });
    }

    return () => {
      active = false;
    };
  }, [incomingUrl]);

  const updatePassword = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await container.useCases.updatePassword.execute(password);
      await container.useCases.logout.execute();
      setCompleted(true);
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <AppIcon name="lock-keyhole" size={27} color={colors.accentBerry} />
        </View>
        <Text style={styles.title}>Crea una contraseña nueva</Text>
        {completed ? (
          <>
            <Text style={styles.success}>Tu contraseña se actualizó correctamente.</Text>
            <Pressable onPress={() => router.replace('/')} style={styles.submit}>
              <Text style={styles.submitText}>Volver a iniciar sesión</Text>
            </Pressable>
          </>
        ) : (
          <>
            {!sessionReady && !error && <ActivityIndicator color={colors.primaryTurquoise} />}
            <Text style={styles.description}>
              Usa al menos 6 caracteres, incluyendo una letra y un número.
            </Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Nueva contraseña"
              placeholderTextColor={colors.textPrimary}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="new-password"
              textContentType="newPassword"
              editable={sessionReady}
              style={[styles.input, !sessionReady && styles.disabledInput]}
              accessibilityLabel="Nueva contraseña"
            />
            {error && <ErrorBanner message={error} />}
            <Pressable
              onPress={() => void updatePassword()}
              disabled={!sessionReady || busy}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.submit,
                pressed && styles.pressed,
                (!sessionReady || busy) && styles.disabled,
              ]}>
              {busy ? (
                <ActivityIndicator color={colors.surface} />
              ) : (
                <Text style={styles.submitText}>Actualizar contraseña</Text>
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
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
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
  disabledInput: { opacity: 0.6 },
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
