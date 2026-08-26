import api from "../../services/api";
import type { InventoryTransaction } from "../../types/inventory";

export interface InventoryTransactionPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface InventoryTransactionResponse {
  transactions: InventoryTransaction[];
  pagination: InventoryTransactionPagination;
}

export interface CreateInventoryTransactionData {
  productId: string;
  type: "STOCK_IN" | "STOCK_OUT";
  quantity: number;
  remarks?: string;
}

export const createInventoryTransaction = (
  data: CreateInventoryTransactionData,
) => {
  return api.post("/inventory-transactions", data);
};

export const getInventoryTransactions = (params?: {
  page?: number;
  limit?: number;
  productId?: string;
  type?: "STOCK_IN" | "STOCK_OUT";
}) => {
  return api.get<{
    success: boolean;
    message: string;
    data: InventoryTransactionResponse;
  }>("/inventory-transactions", {
    params,
  });
};

export const getInventoryTransactionById = (id: string) => {
  return api.get<{
    success: boolean;
    message: string;
    data: InventoryTransaction;
  }>(`/inventory-transactions/${id}`);
};