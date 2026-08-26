import { useEffect, useState } from "react";

import { getDashboardStats } from "../../features/dashboard/dashboardApi";

import type { DashboardStats } from "../../types/dashboard";

function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getDashboardStats();

        setStats(response.data);
      } catch (error) {
        console.error("Dashboard loading failed:", error);

        setError("Unable to load dashboard.");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return <div>Loading dashboard...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  if (!stats) {
    return null;
  }

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div>
          <h2>Dashboard</h2>

          <p>Overview of your inventory.</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span>Total Products</span>
          <strong>{stats.totalProducts}</strong>
        </div>

        <div className="stat-card">
          <span>Total Categories</span>
          <strong>{stats.totalCategories}</strong>
        </div>

        <div className="stat-card">
          <span>Total Suppliers</span>
          <strong>{stats.totalSuppliers}</strong>
        </div>

        <div className="stat-card">
          <span>Total Stock</span>
          <strong>{stats.totalStock}</strong>
        </div>

        <div className="stat-card">
          <span>Low Stock</span>
          <strong>{stats.lowStockProducts ?? 0}</strong>
        </div>

        <div className="stat-card">
          <span>Out of Stock</span>
          <strong>{stats.outOfStockProducts ?? 0}</strong>
        </div>

        <div className="stat-card">
          <span>Admins</span>
          <strong>{stats.getAllUsers.admin ?? 0}</strong>
        </div>

        <div className="stat-card">
          <span>Managers</span>
          <strong>{stats.getAllUsers.manager ?? 0}</strong>
        </div>

        <div className="stat-card">
          <span>Staffs</span>
          <strong>{stats.getAllUsers.staff ?? 0}</strong>
        </div>

        <div className="stat-card">
          <span>Total Users</span>
          <strong>{stats.getAllUsers.totalUsers ?? 0}</strong>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
