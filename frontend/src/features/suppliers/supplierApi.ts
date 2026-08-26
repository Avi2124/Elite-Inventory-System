import api from "../../services/api";

import type {
  CreateSupplierPayload,
  SupplierListResponse,
  SupplierResponse,
  UpdateSupplierPayload,
} from "../../types/supplier";

/**
 * Get all suppliers
 */
export const getSuppliers =
  async (): Promise<SupplierListResponse> => {
    const response =
      await api.get<SupplierListResponse>(
        "/suppliers/get-all",
      );

    return response.data;
  };

/**
 * Get supplier by ID
 */
export const getSupplierById =
  async (
    supplierId: string,
  ): Promise<SupplierResponse> => {
    const response =
      await api.get<SupplierResponse>(
        `/suppliers/${supplierId}`,
      );

    return response.data;
  };

/**
 * Create supplier
 */
export const createSupplier =
  async (
    data: CreateSupplierPayload,
  ): Promise<SupplierResponse> => {
    const response =
      await api.post<SupplierResponse>(
        "/suppliers/create",
        data,
      );

    return response.data;
  };

/**
 * Update supplier
 */
export const updateSupplier =
  async (
    supplierId: string,
    data: UpdateSupplierPayload,
  ): Promise<SupplierResponse> => {
    const response =
      await api.put<SupplierResponse>(
        `/suppliers/${supplierId}`,
        data,
      );

    return response.data;
  };

/**
 * Delete supplier
 */
export const deleteSupplier =
  async (
    supplierId: string,
  ): Promise<{
    success: boolean;
    message: string;
  }> => {
    const response =
      await api.delete<{
        success: boolean;
        message: string;
      }>(
        `/suppliers/${supplierId}`,
      );

    return response.data;
  };