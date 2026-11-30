import type { ProductDatasource, DbRecord } from '../DatasourceContracts';
import { requireSupabaseClient } from './supabaseClient';
import { throwIfError, toRecords } from './query';

export class SupabaseProductDatasource implements ProductDatasource {
  async selectProducts(): Promise<DbRecord[]> {
    const { data, error } = await requireSupabaseClient().from('products').select('*');
    throwIfError(error);
    return toRecords(data);
  }

  async selectProductById(id: string): Promise<DbRecord | null> {
    const { data, error } = await requireSupabaseClient()
      .from('products')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    throwIfError(error);
    return (data as DbRecord | null) ?? null;
  }
}
