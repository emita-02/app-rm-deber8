/** Relación entre un cliente y un producto guardado. */
export interface Favorite {
  id?: string;
  userId: string;
  productId: string;
  createdAt?: string;
}
