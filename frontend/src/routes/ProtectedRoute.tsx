import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../features/auth/AuthContext";
import { Package, LoaderCircle } from "lucide-react";

function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-loading-screen">
        <div className="auth-loading-card">
          <div className="auth-loading-logo">
            <Package size={30} strokeWidth={2.2} />
          </div>

          <h1>Elite Inventory</h1>

          <p>Checking your session...</p>

          <LoaderCircle
            className="auth-loading-spinner"
            size={28}
            strokeWidth={2}
          />

          <span>Please wait</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
