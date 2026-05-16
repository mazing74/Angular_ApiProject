export type UserRole = 'Admin' | 'Seller' | 'Customer';

export interface User {
  id: number;
  name: string;
  email: string;
  roles: UserRole[];
}

export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
  thumbnail: string;
  stock: number;
  categoryId?: number;
  rating?: number;
  reviewCount?: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
