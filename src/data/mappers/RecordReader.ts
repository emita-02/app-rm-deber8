import type { DbRecord } from '../datasources/DatasourceContracts';

function firstDefined(row: DbRecord, keys: readonly string[]): unknown {
  for (const key of keys) {
    const value = row[key];
    if (value !== undefined && value !== null && value !== '') {
      return value;
    }
  }
  return undefined;
}

export function readString(row: DbRecord, keys: readonly string[], fallback = ''): string {
  const value = firstDefined(row, keys);
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'bigint') return String(value);
  return fallback;
}

export function readNumber(row: DbRecord, keys: readonly string[], fallback = 0): number {
  const value = firstDefined(row, keys);
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function readBoolean(
  row: DbRecord,
  keys: readonly string[],
  fallback = false,
): boolean {
  const value = firstDefined(row, keys);
  if (typeof value === 'boolean') return value;
  if (value === 'true' || value === 1 || value === '1') return true;
  if (value === 'false' || value === 0 || value === '0') return false;
  return fallback;
}

export function readDate(row: DbRecord, keys: readonly string[]): string | undefined {
  const value = firstDefined(row, keys);
  if (typeof value === 'number') {
    const milliseconds = value > 1e12 ? value : value * 1000;
    return new Date(milliseconds).toISOString();
  }
  if (typeof value === 'string') return value;
  return undefined;
}

export function readRole(row: DbRecord, keys: readonly string[], fallback: 'customer' | 'vendor') {
  const value = readString(row, keys, '').toLowerCase();
  if (value.includes('vendor') || value.includes('vendedor') || value.includes('seller')) {
    return 'vendor' as const;
  }
  if (value.includes('customer') || value.includes('cliente') || value.includes('buyer')) {
    return 'customer' as const;
  }
  return fallback;
}
