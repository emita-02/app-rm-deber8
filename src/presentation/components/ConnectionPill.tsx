import { StyleSheet, Text, View } from 'react-native';

import type { RealtimeStatus } from '@/domain/repositories/common';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { AppIcon } from './AppIcon';

const STATUS: Record<RealtimeStatus, { label: string; color: string; icon: 'wifi' | 'wifi-off' | 'loader-circle' | 'circle-alert' }> = {
  connecting: { label: 'Conectando', color: colors.textSecondary, icon: 'loader-circle' },
  connected: { label: 'En vivo', color: colors.onlineGreen, icon: 'wifi' },
  disconnected: { label: 'Sin conexión', color: colors.textSecondary, icon: 'wifi-off' },
  error: { label: 'Reintentando', color: colors.accentBerry, icon: 'circle-alert' },
};

export function ConnectionPill({ status }: { status: RealtimeStatus }) {
  const config = STATUS[status];
  return (
    <View style={styles.pill}>
      <AppIcon name={config.icon} size={12} color={config.color} />
      <Text style={[styles.text, { color: config.color }]}>{config.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,253,248,0.14)',
  },
  text: {
    ...typography.caption,
    color: colors.surface,
    fontSize: 10.5,
  },
});
