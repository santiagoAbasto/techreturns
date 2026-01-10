export interface Product {
  id: string;
  title: string;
  description?: string | null;
  price: string | number; // Prisma Decimal a veces llega como string
  stock: number;
  sku: string;
  imageUrl?: string | null;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductsMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface ProductsResponse {
  items: Product[];
  meta: ProductsMeta;
}
