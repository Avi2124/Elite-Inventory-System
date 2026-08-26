export interface Supplier {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SupplierListResponse {
  success: boolean;
  message: string;
  data: Supplier[];
}

export interface SupplierResponse {
  success: boolean;
  message: string;
  data: Supplier;
}

export interface CreateSupplierPayload {
  name: string;
  email?: string;
  phone?: string;
}

export interface UpdateSupplierPayload {
  name: string;
  email?: string;
  phone?: string;
}