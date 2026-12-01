import { Tabs } from 'expo-router';

import { AppIcon } from '@/presentation/components/AppIcon';
import { colors } from '@/presentation/theme/colors';
import { spacing } from '@/presentation/theme/spacing';
import { typography } from '@/presentation/theme/typography';

export default function CustomerTabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accentBerry,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.borderSoft,
          borderTopWidth: 1,
          height: 64 + spacing.xs,
          paddingBottom: spacing.xs,
        },
        tabBarLabelStyle: {
          ...typography.caption,
          fontSize: 11,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Catálogo',
          tabBarIcon: ({ focused }) => (
            <AppIcon
              name="gift"
              size={21}
              color={focused ? colors.accentBerry : colors.textSecondary}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: 'Favoritos',
          tabBarIcon: ({ focused }) => (
            <AppIcon
              name="heart"
              size={21}
              color={focused ? colors.accentBerry : colors.textSecondary}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ focused }) => (
            <AppIcon
              name="user-round"
              size={21}
              color={focused ? colors.accentBerry : colors.textSecondary}
            />
          ),
        }}
      />
    </Tabs>
  );
}
