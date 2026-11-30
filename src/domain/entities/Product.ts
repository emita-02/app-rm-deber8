export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl?: string;
  category: string;
  vendorId: string;
  isActive: boolean;
  createdAt?: string;
}
