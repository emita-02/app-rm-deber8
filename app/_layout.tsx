import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
} from '@expo-google-fonts/nunito';
import { Pacifico_400Regular } from '@expo-google-fonts/pacifico';
import { PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display';
import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';

import { container } from '@/di/container';
import { colors } from '@/presentation/theme/colors';
import { fontFamilies } from '@/presentation/theme/typography';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    [fontFamilies.heading]: PlayfairDisplay_700Bold,
    [fontFamilies.subtitle]: Pacifico_400Regular,
    [fontFamilies.bodyRegular]: Nunito_400Regular,
    [fontFamilies.bodySemiBold]: Nunito_600SemiBold,
    [fontFamilies.bodyBold]: Nunito_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hide();
  }, [fontsLoaded, fontError]);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    const refreshAuth = (state: typeof AppState.currentState) => {
      if (!state) return;
      if (state === 'active') {
        container.startAuthRefresh();
      } else {
        container.stopAuthRefresh();
      }
    };
    refreshAuth(AppState.currentState);
    const subscription = AppState.addEventListener('change', refreshAuth);
    return () => {
      subscription.remove();
      container.stopAuthRefresh();
    };
  }, []);

  if (!fontsLoaded && !fontError) return null;

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
    </>
  );
}
