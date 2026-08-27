import { useCallback, useEffect, useState } from "react";

import {
  UserPlus,
  Search,
  ShieldCheck,
  UserRound,
  Users,
  CheckCircle2,
  XCircle,
  Pencil,
  Trash2,
  Power,
//   ChevronLeft,
//   ChevronRight,
  AlertTriangle,
  X,
} from "lucide-react";

import {
  deleteUser,
  getUsers,
  updateUserStatus,
} from "../../features/users/userApi";

import type { User, UserRole } from "../../types/user";

import { getApiErrorMessage } from "../../utils/apiError";

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);

  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [role, setRole] = useState("");

  const [status, setStatus] = useState("");

  const [page, setPage] = useState(1);

  const [limit] = useState(10);

  const [totalPages, setTotalPages] = useState(1);

  const [totalUsers, setTotalUsers] = useState(0);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // ============================================================
  // LOAD USERS
  // ============================================================

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getUsers({
        page,
        limit,
        search: search.trim() || undefined,
        role: role || undefined,
        isActive: status === "" ? undefined : status === "active",
      });

      // Users
      setUsers(response.data.users);

      // Pagination
      const pagination = response.data.pagination as {
        totalPages: number;
        total: number;
      };

      setTotalPages(pagination.totalPages);

      setTotalUsers(pagination.total);
    } catch (error) {
      console.error("Failed to load users:", error);

      setError(getApiErrorMessage(error, "Unable to load users."));
    } finally {
      setLoading(false);
    }
  }, [limit, page, role, search, status]);

  // ============================================================
  // LOAD USERS WHEN FILTER / PAGE CHANGES
  // ============================================================

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadUsers();
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [loadUsers]);

  // ============================================================
  // SEARCH
  // ============================================================

  const handleSearch = () => {
    setPage(1);
  };

  // ============================================================
  // CLEAR FILTERS
  // ============================================================

  const clearFilters = () => {
    setSearch("");
    setRole("");
    setStatus("");
    setPage(1);
  };

  // ============================================================
  // TOGGLE USER STATUS
  // ============================================================

  const handleToggleStatus = async (user: User) => {
    try {
      setActionLoading(user.id);

      setError("");
      setSuccess("");

      await updateUserStatus(user.id, {
        isActive: !user.isActive,
      });

      setSuccess(
        user.isActive
          ? "User deactivated successfully."
          : "User activated successfully.",
      );

      await loadUsers();
    } catch (error) {
      console.error("Failed to update user status:", error);

      setError(getApiErrorMessage(error, "Unable to update user status."));
    } finally {
      setActionLoading(null);
    }
  };

  // ============================================================
  // DELETE USER
  // ============================================================

  const handleDelete = async (user: User) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${user.name}?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoading(user.id);

      setError("");
      setSuccess("");

      await deleteUser(user.id);

      setSuccess("User deleted successfully.");

      /*
       * If deleting the last user on the current page,
       * go back one page.
       */
      if (users.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await loadUsers();
      }
    } catch (error) {
      console.error("Failed to delete user:", error);

      setError(getApiErrorMessage(error, "Unable to delete user."));
    } finally {
      setActionLoading(null);
    }
  };

  // ============================================================
  // ROLE CLASS
  // ============================================================

  const getRoleClass = (userRole: UserRole) => {
    switch (userRole) {
      case "ADMIN":
        return "user-role user-role--admin";

      case "MANAGER":
        return "user-role user-role--manager";

      case "STAFF":
        return "user-role user-role--staff";

      default:
        return "user-role";
    }
  };

  // ============================================================
  // PAGE
  // ============================================================

  return (
    <div className="users-page">
      {/* ======================================================
          PAGE HEADER
      ====================================================== */}

      <div className="page-header">
        <div>
          <h2>User Management</h2>

          <p>Manage users, roles and account status.</p>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={() => {
            window.location.href = "/users/create";
          }}
        >
          <UserPlus size={18} />
          Add User
        </button>
      </div>

      {/* ======================================================
          SUCCESS MESSAGE
      ====================================================== */}

      {success && (
        <div className="email-success">
          <CheckCircle2 size={18} />

          <span>{success}</span>

          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Close success message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ======================================================
          ERROR MESSAGE
      ====================================================== */}

      {error && (
        <div className="email-error">
          <AlertTriangle size={18} />

          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Close error message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ======================================================
          FILTERS
      ====================================================== */}

      <div className="users-toolbar">
        {/* SEARCH */}

        <div className="users-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                handleSearch();
              }
            }}
          />
        </div>

        {/* FILTERS */}

        <div className="users-filters">
          {/* ROLE */}

          <select
            value={role}
            onChange={(event) => {
              setRole(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All Roles</option>

            <option value="ADMIN">Admin</option>

            <option value="MANAGER">Manager</option>

            <option value="STAFF">Staff</option>
          </select>

          {/* STATUS */}

          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All Status</option>

            <option value="active">Active</option>

            <option value="inactive">Inactive</option>
          </select>

          {/* CLEAR */}

          <button
            type="button"
            className="secondary-button"
            onClick={clearFilters}
          >
            Clear
          </button>
        </div>
      </div>

      {/* ======================================================
          USERS TABLE CARD
      ====================================================== */}

      <div className="users-table-card">
        {/* TABLE HEADER */}

        <div className="users-table-header">
          <div>
            <h3>Users</h3>

            <p>Manage your Elite Inventory users.</p>
          </div>
        </div>

        {/* ====================================================
            LOADING
        ==================================================== */}

        {loading ? (
          <div className="users-loading">Loading users...</div>
        ) : users.length === 0 ? (
          /* ==================================================
             EMPTY
          ================================================== */

          <div className="users-empty">
            <Users size={40} />

            <h4>No users found</h4>

            <p>Try changing your search or filters.</p>
          </div>
        ) : (
          /* ==================================================
             TABLE
          ================================================== */

          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>User</th>

                  <th>Role</th>

                  <th>Status</th>

                  <th>Created</th>

                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    {/* USER */}

                    <td>
                      <div className="user-info">
                        <div className="user-avatar">
                          <UserRound size={19} />
                        </div>

                        <div>
                          <strong>{user.name}</strong>

                          <span>{user.email}</span>
                        </div>
                      </div>
                    </td>

                    {/* ROLE */}

                    <td>
                      <span className={getRoleClass(user.role)}>
                        <ShieldCheck size={14} />

                        {user.role}
                      </span>
                    </td>

                    {/* STATUS */}

                    <td>
                      {user.isActive ? (
                        <span className="user-status user-status--active">
                          <CheckCircle2 size={14} />
                          Active
                        </span>
                      ) : (
                        <span className="user-status user-status--inactive">
                          <XCircle size={14} />
                          Inactive
                        </span>
                      )}
                    </td>

                    {/* CREATED */}

                    <td>{new Date(user.createdAt).toLocaleDateString()}</td>

                    {/* ACTIONS */}

                    <td>
                      <div className="user-actions">
                        {/* EDIT */}

                        <button
                          type="button"
                          className="icon-button edit"
                          title="Edit user"
                          onClick={() => {
                            window.location.href = `/users/${user.id}/edit`;
                          }}
                        >
                          <Pencil size={16} />
                        </button>

                        {/* ACTIVATE / DEACTIVATE */}

                        <button
                          type="button"
                          className="icon-button"
                          title={
                            user.isActive ? "Deactivate user" : "Activate user"
                          }
                          disabled={actionLoading === user.id}
                          onClick={() => handleToggleStatus(user)}
                        >
                          <Power size={16} />
                        </button>

                        {/* DELETE */}

                        <button
                          type="button"
                          className="icon-button danger"
                          title="Delete user"
                          disabled={actionLoading === user.id}
                          onClick={() => handleDelete(user)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ====================================================
            PAGINATION
        ==================================================== */}

        {!loading && users.length > 0 && (
          <div className="users-pagination">
            {/* SUMMARY */}

            <div className="users-pagination__summary">
              Showing page <strong>{page}</strong> of{" "}
              <strong>{totalPages}</strong>
              {" — "}
              Total users <strong>{totalUsers}</strong>
            </div>

            {/* CONTROLS */}

            <div className="users-pagination__controls">
              {/* PREVIOUS */}

              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  setPage((current) => current - 1);
                }}
              >
                {/* <ChevronLeft size={16} /> */}
                Previous
              </button>

              {/* CURRENT PAGE */}

              <span>{page}</span>

              {/* NEXT */}

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => {
                  setPage((current) => current + 1);
                }}
              >
                Next
                {/* <ChevronRight size={16} /> */}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
