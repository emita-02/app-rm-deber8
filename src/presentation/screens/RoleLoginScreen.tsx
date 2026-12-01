import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { container } from '@/di/container';
import { AppIcon } from '../components/AppIcon';
import { BrandMark } from '../components/BrandMark';
import { DecorativeBackdrop } from '../components/DecorativeBackdrop';
import { ErrorBanner } from '../components/ErrorBanner';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { errorMessage } from '../utils/errors';

export function RoleLoginScreen() {
  const router = useRouter();
  const { user, ready, error: sessionError } = useCurrentUser();
  const [isRegistering, setIsRegistering] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (ready && user) {
      router.replace(user.role === 'vendor' ? '/vendor' : '/customer');
    }
  }, [ready, router, user]);

  const submit = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (isRegistering) {
        const newUser = await container.useCases.signUp.execute({ 
          fullName, 
          email, 
          password 
        });
        if (newUser) {
          router.replace('/customer');
        } else {
          setIsRegistering(false);
          setPassword('');
          setNotice('Cuenta creada. Revisa tu correo para confirmar el registro y luego inicia sesión.');
        }
      } else {
        const signedInUser = await container.useCases.signIn.execute(email, password);
        router.replace(signedInUser.role === 'vendor' ? '/vendor' : '/customer');
      }
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(false);
    }
  };

  if (!ready || user) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primaryTurquoise} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <DecorativeBackdrop dark />
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          style={styles.keyboard}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <View style={styles.brandRow}>
              <BrandMark size={70} />
              <View>
                <Text style={styles.brandScript}>Regalos Mágicos</Text>
                <Text style={styles.brandCaption}>DESAYUNOS Y DETALLES</Text>
              </View>
            </View>

            <View style={styles.hero}>             
              <Text style={styles.intro} >
                <AppIcon name="sparkles" size={22} color={colors.primaryTurquoise} />
                {isRegistering
                  ? '  Crea tu cuenta para acceder a nuestro catálogo.'
                  : '  Inicia sesión para descubrir detalles hechos con cariño.'}
              </Text>
            </View>

            <View style={styles.form}>
              <Text style={styles.formTitle}>{isRegistering ? 'Crear cuenta' : 'Bienvenido/a'}</Text>
              {isRegistering && (
                <TextInput
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Nombre"
                  placeholderTextColor={colors.textPrimary}
                  autoCapitalize="words"
                  autoComplete="name"
                  returnKeyType="next"
                  style={styles.input}
                  accessibilityLabel="Nombre completo"
                />
              )}
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="Correo electrónico"
                placeholderTextColor={colors.textPrimary}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                style={styles.input}
                accessibilityLabel="Correo electrónico"
              />
              <View style={styles.passwordContainer}>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Contraseña"
                  placeholderTextColor={colors.textPrimary}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoComplete={isRegistering ? 'new-password' : 'password'}
                  textContentType={isRegistering ? 'newPassword' : 'password'}
                  returnKeyType="done"
                  onSubmitEditing={() => void submit()}
                  style={[styles.input, { flex: 1, borderWidth: 0 }]}
                  accessibilityLabel="Contraseña"
                />

                <Pressable
                  onPress={() => setShowPassword((current) => !current)}
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  style={styles.eyeButton}
                  hitSlop={8}>
                  <AppIcon
                    name={showPassword ? 'eye-off' : 'eye'}
                    size={21}
                    color={colors.textPrimary}
                  />
                </Pressable>
              </View>
              
              {isRegistering && (
                <Text style={styles.helper}>
                  Mínimo 6 caracteres, con al menos una letra y un número.
                </Text>
              )}
              {error && <ErrorBanner message={error} />}
              {!error && sessionError && <ErrorBanner message={sessionError} />}
              {!!notice && <Text style={styles.notice}>{notice}</Text>}

              {!isRegistering && (
                <Pressable
                  onPress={() => router.push('/forgot-password')}
                  accessibilityRole="button"
                  style={styles.forgotButton}>
                  <Text style={styles.forgotText}>¿Olvidaste tu contraseña?</Text>
                </Pressable>
              )}
              
              <Pressable
                onPress={() => void submit()}
                disabled={busy}
                accessibilityRole="button"
                style={({ pressed }) => [styles.submitButton, pressed && styles.pressed, busy && styles.disabled]}>
                {busy ? (
                  <ActivityIndicator color={colors.surface} />
                ) : (
                  <>
                    <Text style={styles.submitText}>{isRegistering ? 'Crear mi cuenta' : 'Iniciar sesión'}</Text>
                    <AppIcon name="arrow-right" size={18} color={colors.surface} />
                  </>
                )}
              </Pressable>

              <View style={styles.switchRow}>
                <Text style={styles.switchPrompt}>
                  {isRegistering ? '¿Ya tienes una cuenta?' : '¿Eres nuevo/a?'}
                </Text>
                <Pressable
                  onPress={() => {
                    setIsRegistering((current) => !current);
                    setFullName('');
                    setEmail('');
                    setPassword('');
                    setShowPassword(false);
                    setError(null);
                    setNotice(null);
                  }}
                  accessibilityRole="button">
                  <Text style={styles.switchAction}>
                    {isRegistering ? ' Inicia sesión' : ' Regístrate'}
                  </Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.footer}>
              <AppIcon name="heart" size={14} color={colors.accentPink} />
              <Text style={styles.footerText}>Cada detalle es parte de un momento especial.</Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { 
    flex: 1, 
    backgroundColor: colors.textPrimary 
  },
  safeArea: { flex: 1 },
  keyboard: { flex: 1 },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
    gap: spacing.lg,
  },
  brandRow: {  
    alignItems: 'center', 
    gap: spacing.lg
  },
  brandScript: { 
    ...typography.decorativeSubtitle, 
    fontSize: 30, 
    color: colors.blushSoft,
    alignItems: 'center',
  },
  brandCaption: {
    ...typography.caption,
    fontSize: 12,
    letterSpacing: 2,
    color: colors.primaryTurquoise,
    alignItems: 'center'
  },
  hero: { marginTop: spacing.sm, gap: spacing.sm },
  ornament: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  headline: { ...typography.brandTitle, fontSize: 30, lineHeight: 38, color: colors.surface },
  intro: { ...typography.body, color: colors.surface, fontSize: 15 },
  form: {
    padding: spacing.lg,
    gap: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  formTitle: { ...typography.screenTitle, color: colors.textPrimary, marginBottom: spacing.xs },
  input: {
    ...typography.body,
    minHeight: 50,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.md,
    color: colors.textPrimary,
  },
  helper: { ...typography.caption, color: colors.textPrimary },
  notice: {
    ...typography.body,
    color: colors.primaryTurquoise,
    padding: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.blushSoft,
  },
  forgotButton: { alignSelf: 'flex-end', paddingVertical: spacing.xs },
  forgotText: { ...typography.bodyStrong, color: colors.accentBerry, fontSize: 13 },
  submitButton: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.accentBerry,
  },
  submitText: { ...typography.button, color: colors.surface },
  switchRow: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap' },
  switchPrompt: { ...typography.body, color: colors.textPrimary, fontSize: 13 },
  switchAction: { ...typography.bodyStrong, color: colors.accentBerry, fontSize: 13 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  footerText: { ...typography.decorativeSubtitle, fontSize: 14, color: colors.blushSoft },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.textPrimary,
  },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.65 },
  passwordContainer: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.md,
  },

  eyeButton: {
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
