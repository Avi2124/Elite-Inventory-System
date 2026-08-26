import api from "../../services/api";
import type {
  CreateProductRequest,
  //   ProductListResponse,
  ProductResponse,
} from "../../types/product";

// export interface ProductQueryParams {
//   search?: string;
//   categoryId?: string;
//   supplierId?: string;

//   page?: number;
//   limit?: number;

//   sortBy?: string;
//   order?: "asc" | "desc";
// }

export interface GetProductsParams {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  supplierId?: string;

  stockStatus?: "in-stock" | "low-stock" | "out-of-stock";

  sortBy?: string;
  order?: "asc" | "desc";
}

export const getProducts = async (params?: GetProductsParams) => {
  const response = await api.get("/products/get-all", {
    params,
  });

  return response.data;
};

// export const getProducts = async (
//   params: ProductQueryParams = {}
// ): Promise<ProductListResponse> => {
//   const response =
//     await api.get<ProductListResponse>(
//       "/products/get-all",
//       {
//         params,
//       }
//     );

//   return response.data;
// };

export const createProduct = async (
  payload: CreateProductRequest,
): Promise<ProductResponse> => {
  const response = await api.post<ProductResponse>("/products/create", payload);

  return response.data;
};

export const getProductById = async (id: string): Promise<ProductResponse> => {
  const response = await api.get<ProductResponse>(`/products/${id}`);

  return response.data;
};

export const updateProduct = async (
  id: string,
  payload: CreateProductRequest,
): Promise<ProductResponse> => {
  const response = await api.put<ProductResponse>(`/products/${id}`, payload);

  return response.data;
};

export const deleteProduct = async (
  id: string,
): Promise<{
  success: boolean;
  message: string;
}> => {
  const response = await api.delete<{
    success: boolean;
    message: string;
  }>(`/products/${id}`);

  return response.data;
};
