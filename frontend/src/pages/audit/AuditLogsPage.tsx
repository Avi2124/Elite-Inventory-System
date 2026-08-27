import { useCallback, useEffect, useState } from "react";
import {
  FileText,
  Plus,
  Pencil,
  Trash2,
  LogIn,
  Package,
  Users,
  Tags,
  Truck,
} from "lucide-react";
import { getAuditLogs } from "../../features/audit/auditApi";
import type { AuditLog } from "../../types/audit";
import { getApiErrorMessage } from "../../utils/apiError";

export function AuditLogsPage() {
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalLogs, setTotalLogs] = useState(0);

  // ==========================================
  // LOAD AUDIT LOGS
  // ==========================================

  const loadAuditLogs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAuditLogs({
        page,
        limit,
        search: search.trim() || undefined,
        action: actionFilter !== "ALL" ? actionFilter : undefined,
      });

      // console.log("AUDIT LOG API RESPONSE:", response.data);

      const data = response.data?.data ?? response.data;

      const logs = data?.auditLogs ?? data?.logs ?? [];

      const pagination = data?.pagination;

      setAuditLogs(Array.isArray(logs) ? logs : []);

      setTotalPages(pagination?.totalPages ?? 1);
      setTotalLogs(pagination?.total ?? 0);
    } catch (error) {
      console.error("Failed to load audit logs:", error);

      setAuditLogs([]);
      setTotalPages(1);
      setTotalLogs(0);

      setError(getApiErrorMessage(error, "Unable to load audit logs."));
    } finally {
      setLoading(false);
    }
  }, [actionFilter, limit, page, search]);

  // ==========================================
  // LOAD WHEN PAGE/FILTER CHANGES
  // ==========================================

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadAuditLogs();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadAuditLogs]);

  // ==========================================
  // ACTION ICON
  // ==========================================

  const getActionIcon = (action: string) => {
    switch (action.toUpperCase()) {
      case "CREATE":
        return <Plus size={18} />;

      case "UPDATE":
        return <Pencil size={18} />;

      case "DELETE":
        return <Trash2 size={18} />;

      case "LOGIN":
        return <LogIn size={18} />;

      default:
        return <FileText size={18} />;
    }
  };

  // ==========================================
  // ACTION CLASS
  // ==========================================

  const getActionClass = (action: string) => {
    switch (action.toUpperCase()) {
      case "CREATE":
        return "audit-action audit-action--create";

      case "UPDATE":
        return "audit-action audit-action--update";

      case "DELETE":
        return "audit-action audit-action--delete";

      case "LOGIN":
        return "audit-action audit-action--login";

      case "ACTIVATE":
        return "audit-action audit-action--create";

      case "DEACTIVATE":
        return "audit-action audit-action--delete";

      default:
        return "audit-action";
    }
  };

  // ==========================================
  // ENTITY ICON
  // ==========================================

  const getEntityIcon = (entity: string) => {
    switch (entity.toUpperCase()) {
      case "PRODUCT":
        return <Package size={18} />;

      case "CATEGORY":
        return <Tags size={18} />;

      case "SUPPLIER":
        return <Truck size={18} />;

      case "USER":
        return <Users size={18} />;

      default:
        return <FileText size={18} />;
    }
  };

  // ==========================================
  // DATE FORMAT
  // ==========================================

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="audit-logs-page">
      {/* ======================================
          PAGE HEADER
      ====================================== */}

      <div className="page-header">
        <div>
          <h2>Audit Logs</h2>

          <p>Track important activities and changes in your inventory.</p>
        </div>
      </div>

      {/* ======================================
          FILTER TOOLBAR
      ====================================== */}

      <div className="audit-logs-toolbar">
        <div className="audit-logs-search">
          <input
            type="text"
            placeholder="Search audit logs..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        </div>

        <select
          className="audit-logs-filter"
          value={actionFilter}
          onChange={(event) => {
            setActionFilter(event.target.value);
            setPage(1);
          }}
        >
          <option value="ALL">All Actions</option>

          <option value="CREATE">Create</option>

          <option value="UPDATE">Update</option>

          <option value="ACTIVATE">Activate</option>

          <option value="DEACTIVATE">Deactivate</option>

          <option value="DELETE">Delete</option>

          {/* <option value="LOGIN">Login</option> */}
        </select>

        {(search || actionFilter !== "ALL") && (
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setSearch("");
              setActionFilter("ALL");
              setPage(1);
            }}
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* ======================================
          ERROR
      ====================================== */}

      {error && <div className="form-error">{error}</div>}

      {/* ======================================
          LOADING
      ====================================== */}

      {loading && <div className="products-state">Loading audit logs...</div>}

      {/* ======================================
          EMPTY STATE
      ====================================== */}

      {!loading && !error && auditLogs?.length === 0 && (
        <div className="products-state">No audit logs found.</div>
      )}

      {/* ======================================
          AUDIT LOG LIST
      ====================================== */}

      {!loading && !error && auditLogs?.length > 0 && (
        <div className="audit-logs-list">
          {auditLogs.map((log) => (
            <div className="audit-log-card" key={log.id}>
              {/* ACTION ICON */}

              <div className={getActionClass(log.action)}>
                {getActionIcon(log.action)}
              </div>

              {/* ENTITY ICON */}

              <div className="audit-log__entity-icon">
                {getEntityIcon(log.entity)}
              </div>

              {/* CONTENT */}

              <div className="audit-log__content">
                <div className="audit-log__top">
                  <h3>{log.description || `${log.action} ${log.entity}`}</h3>

                  <span className="audit-log__entity">{log.entity}</span>
                </div>

                <div className="audit-log__details">
                  <span>{log.user?.name || "Unknown User"}</span>

                  <span>{log.user?.role || ""}</span>

                  <span>{formatDate(log.createdAt)}</span>
                </div>
              </div>

              {/* ACTION */}

              <div className="audit-log__action">
                <span className={getActionClass(log.action)}>{log.action}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ======================================
          PAGINATION
      ====================================== */}

      {!loading && !error && auditLogs?.length > 0 && totalPages > 1 && (
        <div className="audit-pagination">
          <div className="audit-pagination__info">
            Showing page <strong>{page}</strong> of{" "}
            <strong>{totalPages}</strong>
            {" — "}
            Total logs: <strong>{totalLogs}</strong>
          </div>

          <div className="audit-pagination__controls">
            <button
              type="button"
              className="audit-pagination__button audit-pagination__button--previous"
              disabled={page === 1}
              onClick={() => setPage((currentPage) => currentPage - 1)}
            >
              Previous
            </button>

            <span className="audit-pagination__current">{page}</span>

            <button
              type="button"
              className="audit-pagination__button audit-pagination__button--next"
              disabled={page === totalPages}
              onClick={() => setPage((currentPage) => currentPage + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AuditLogsPage;
