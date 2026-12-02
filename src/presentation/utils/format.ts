export function formatPrice(value: number): string {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${value.toFixed(2)} €`;
  }
}

export function formatTime(value?: string): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
}

export function formatShortDate(value?: string): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  if (sameDay(date, today)) return formatTime(value);
  if (sameDay(date, yesterday)) return 'Ayer';
  return date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
}

/** Convierte ids como `cliente-marina` en `Marina` para la bandeja de chats. */
export function personLabel(id: string, fallback: string): string {
  const cleaned = id.replace(/^(cliente|customer|vendedor|vendor)[-_]/i, '');
  if (!cleaned || cleaned === id) return fallback;
  const spaced = cleaned.replace(/[-_]/g, ' ');
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}
