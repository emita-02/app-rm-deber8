import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { AppIcon } from './AppIcon';

interface MessageInputBarProps {
  value: string;
  onChangeText: (value: string) => void;
  onSend: () => void;
  sending?: boolean;
}

export function MessageInputBar({ value, onChangeText, onSend, sending }: MessageInputBarProps) {
  const canSend = value.trim().length > 0 && !sending;

  return (
    <View style={styles.bar}>
      <View style={styles.inputWrap}>
        <AppIcon name="message-circle" size={18} color={colors.textSecondary} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder="Escribe tu mensaje mágico..."
          placeholderTextColor={colors.textSecondary}
          style={styles.input}
          onSubmitEditing={canSend ? onSend : undefined}
          returnKeyType="send"
        />
      </View>
      <Pressable
        onPress={onSend}
        disabled={!canSend}
        accessibilityRole="button"
        accessibilityLabel="Enviar mensaje"
        style={({ pressed }) => [
          styles.send,
          !canSend && styles.sendDisabled,
          pressed && canSend && styles.pressed,
        ]}>
        <AppIcon name="send" size={19} color={colors.surface} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
    backgroundColor: colors.surface,
  },
  inputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    height: 46,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.textPrimary,
    fontSize: 14,
  },
  send: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentBerry,
  },
  sendDisabled: {
    backgroundColor: colors.borderSoft,
  },
  pressed: {
    transform: [{ scale: 0.94 }],
  },
});
