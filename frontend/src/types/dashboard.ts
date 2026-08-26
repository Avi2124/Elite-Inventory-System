export interface DashboardStats {
  totalProducts: number;
  totalCategories: number;
  totalSuppliers: number;
  totalStock: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  getAllUsers: {
    totalUsers: number;
    admin: number;
    manager: number;
    staff: number;
  };
}

export interface DashboardResponse {
  success: boolean;
  message: string;
  data: DashboardStats;
}
