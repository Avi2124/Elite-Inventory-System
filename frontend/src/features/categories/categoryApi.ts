import api from "../../services/api";

import type {
  CategoryListResponse,
  CategoryResponse,
} from "../../types/category";

export interface CreateCategoryData {
  name: string;
}

export const getCategories = async (): Promise<CategoryListResponse> => {
  const response = await api.get<CategoryListResponse>("/categories/get-all");

  return response.data;
};

export const getCategoryById = async (
  id: string,
): Promise<CategoryResponse> => {
  const response = await api.get<CategoryResponse>(`/categories/${id}`);

  return response.data;
};

export const createCategory = async (
  data: CreateCategoryData,
): Promise<CategoryResponse> => {
  const response = await api.post<CategoryResponse>("/categories/create", data);

  return response.data;
};

export const updateCategory = async (
  id: string,
  data: CreateCategoryData,
): Promise<CategoryResponse> => {
  const response = await api.put<CategoryResponse>(`/categories/${id}`, data);

  return response.data;
};

export const deleteCategory = async (id: string) => {
  const response = await api.delete(`/categories/${id}`);

  return response.data;
};
