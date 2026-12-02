type QueryError = { message: string; code?: string } | null;

let realtimeTopicSequence = 0;

export function throwIfError(error: QueryError): void {
  if (error) {
    const detail = error.code ? ` (${error.code})` : '';
    throw new Error(`${error.message}${detail}`);
  }
}

/**
 * Supabase rechaza canales con el mismo nombre para suscripciones duplicadas.
 * El sufijo Date.now() + contador garantiza un tópico único por suscripción.
 */
export function uniqueRealtimeTopic(prefix: string): string {
  realtimeTopicSequence += 1;
  return `${prefix}:${Date.now()}-${realtimeTopicSequence}`;
}

export function toRecords(data: unknown): Record<string, unknown>[] {
  if (!Array.isArray(data)) return [];
  return data as Record<string, unknown>[];
}
