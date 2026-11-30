type QueryError = { message: string; code?: string } | null;

export function throwIfError(error: QueryError): void {
  if (error) {
    const detail = error.code ? ` (${error.code})` : '';
    throw new Error(`${error.message}${detail}`);
  }
}

export function toRecords(data: unknown): Record<string, unknown>[] {
  if (!Array.isArray(data)) return [];
  return data as Record<string, unknown>[];
}
