export interface ProductCategory {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductSupplier {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  description: string | null;
  price: number | string;
  quantity: number;
  minStock: number;

  categoryId: string;
  supplierId: string;

  category: ProductCategory;
  supplier: ProductSupplier;

  createdAt: string;
  updatedAt: string;
}

export interface ProductPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ProductListResponse {
  success: boolean;
  message: string;

  data: {
    products: Product[];
    pagination: ProductPagination;
  };
}

export interface CreateProductRequest {
  name: string;
  sku: string;
  description?: string;

  price: number;
  quantity: number;
  minStock: number;

  categoryId: string;
  supplierId: string;
}

export interface ProductResponse {
  success: boolean;
  message: string;
  data: Product;
}