import { Bell, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../features/auth/AuthContext";

function Navbar() {
  const navigate = useNavigate();

  const {
    user,
    logout,
  } = useAuth();

  const handleLogout = async () => {
    await logout();

    navigate("/login", {
      replace: true,
    });
  };

  return (
    <header className="navbar">
      <div>
        <h1>Dashboard</h1>
      </div>

      <div className="navbar-actions">
        <button
          type="button"
          aria-label="Notifications"
        >
          <Bell size={20} />
        </button>

        <div className="user-info-nav">
          <strong>
            {user?.name}
          </strong>

          <span>
            {user?.role}
          </span>
        </div>

        <button
          type="button"
          onClick={handleLogout}
        >
          <LogOut size={20} />

          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}

export default Navbar;