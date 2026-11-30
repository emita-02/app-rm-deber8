import { Lucide } from '@react-native-vector-icons/lucide';
import type { ComponentProps } from 'react';

import { colors } from '../theme/colors';

type LucideProps = ComponentProps<typeof Lucide>;

export type AppIconName = LucideProps['name'];

interface AppIconProps extends Omit<LucideProps, 'name' | 'color' | 'size'> {
  name: AppIconName;
  size?: number;
  color?: string;
}

/** Todos los iconos usan la paleta declarada y son personalizables por props. */
export function AppIcon({
  name,
  size = 20,
  color = colors.textPrimary,
  ...rest
}: AppIconProps) {
  return <Lucide name={name} size={size} color={color} {...rest} />;
}
