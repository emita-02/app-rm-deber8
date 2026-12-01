import type { Product } from './Product';

/** Conversación entre un cliente y el vendedor a propósito de un producto. */
export interface ChatConversation {
  id: string;
  customerId: string;
  vendorId: string;
  productId: string;
  customerName?: string;
  vendorName?: string;
  product?: Product;
  lastMessage?: string;
  lastMessageAt?: string;
  createdAt?: string;
  updatedAt?: string;
}
