export interface ProductImage {
  id: string;
  url: string;
  isMain: boolean;
}

export interface ProductFeature {
  id: string;
  text: string;
}

export interface Product {
  id: string;
  title: string;
  description?: string | null;
  price: string | number;
  stock: number;
  sku: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;

  images?: ProductImage[];
  features?: ProductFeature[];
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
