import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { container } from '@/di/container';
import { AppIcon } from '../components/AppIcon';
import { ErrorBanner } from '../components/ErrorBanner';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { establishSessionFromAuthUrl } from '../utils/authLinks';
import { errorMessage } from '../utils/errors';

export function AuthCallbackScreen() {
  const router = useRouter();
  const incomingUrl = Linking.useLinkingURL();
  const processedUrl = useRef<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [verifiedWithoutSession, setVerifiedWithoutSession] = useState(false);

  useEffect(() => {
    let active = true;

    const handleUrl = async (urlToProcess: string | null) => {
      if (!urlToProcess || processedUrl.current === urlToProcess) return;
      processedUrl.current = urlToProcess;

      try {
        const user = await establishSessionFromAuthUrl(urlToProcess);
        if (!active) return;

        if (user) {
          router.replace(user.role === 'vendor' ? '/vendor' : '/customer');
        } else {
          setVerifiedWithoutSession(true);
        }
      } catch (caught) {
        if (!active) return;
        // Si PKCE no encontró el code_verifier (p. ej. enlace abierto desde navegador externo),
        // verificamos si igualmente ya existe sesión o mostramos acceso directo al login.
        try {
          const existingUser = await container.useCases.getCurrentUser.execute();
          if (!active) return;
          if (existingUser) {
            router.replace(existingUser.role === 'vendor' ? '/vendor' : '/customer');
            return;
          }
        } catch {
          // Ignorar y mostrar mensaje amigable
        }
        setError(errorMessage(caught));
      }
    };

    if (incomingUrl) {
      void handleUrl(incomingUrl);
    } else {
      void Linking.getInitialURL().then((initial) => {
        if (active && initial) void handleUrl(initial);
      });
    }

    const subscription = Linking.addEventListener('url', ({ url }) => {
      if (active) void handleUrl(url);
    });

    // Fallback de seguridad: si la URL llegó sin tokens/código tras 3s, evitar pantalla colgada
    const fallbackTimer = setTimeout(() => {
      if (!active || processedUrl.current) return;
      void container.useCases.getCurrentUser
        .execute()
        .then((user) => {
          if (!active) return;
          if (user) {
            router.replace(user.role === 'vendor' ? '/vendor' : '/customer');
          } else {
            setVerifiedWithoutSession(true);
          }
        })
        .catch(() => {
          if (active) setVerifiedWithoutSession(true);
        });
    }, 3000);

    return () => {
      active = false;
      subscription.remove();
      clearTimeout(fallbackTimer);
    };
  }, [incomingUrl, router]);

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <AppIcon name="mail-check" size={28} color={colors.accentBerry} />
        </View>

        {error ? (
          <>
            <Text style={styles.title}>No pudimos iniciar sesión automáticamente</Text>
            <ErrorBanner message={error} />
            <Text style={styles.description}>
              Si ya pulsaste el enlace de tu correo, tu cuenta puede estar verificada. Intenta iniciar sesión con tu correo y contraseña.
            </Text>
            <Pressable onPress={() => router.replace('/')} style={styles.submit}>
              <Text style={styles.submitText}>Ir a iniciar sesión</Text>
            </Pressable>
          </>
        ) : verifiedWithoutSession ? (
          <>
            <Text style={styles.title}>¡Correo verificado!</Text>
            <Text style={styles.description}>
              Tu cuenta ya está confirmada. Inicia sesión para descubrir nuestros regalos.
            </Text>
            <Pressable onPress={() => router.replace('/')} style={styles.submit}>
              <Text style={styles.submitText}>Ir a iniciar sesión</Text>
            </Pressable>
          </>
        ) : (
          <>
            <ActivityIndicator size="large" color={colors.accentBerry} />
            <Text style={styles.title}>Verificando tu cuenta…</Text>
            <Text style={styles.description}>
              Estamos preparando tu acceso a Regalos Mágicos.
            </Text>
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
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  iconCircle: {
    width: 62,
    height: 62,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.blushSoft,
  },
  title: { ...typography.screenTitle, color: colors.textPrimary, textAlign: 'center' },
  description: { ...typography.body, color: colors.textPrimary, textAlign: 'center' },
  submit: {
    minHeight: 52,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.accentBerry,
  },
  submitText: { ...typography.button, color: colors.surface },
});