export type InventoryTransactionType = "STOCK_IN" | "STOCK_OUT";

export interface InventoryTransactionProduct {
  id: string;
  name: string;
  sku: string;
}

export interface InventoryTransactionUser {
    id: string;
    name: string;
    email?: string;
    role?: string;
}

export interface InventoryTransaction {
  id: string;
  productId: string;
  type: InventoryTransactionType;
  quantity: number;
  remarks?: string | null;
  createdAt: string;
  product?: InventoryTransactionProduct;
  user?: InventoryTransactionUser;
}