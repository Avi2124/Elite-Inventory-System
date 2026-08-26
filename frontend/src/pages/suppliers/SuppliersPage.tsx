import { useEffect, useMemo, useState } from "react";

import {
  Building2,
  Mail,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Truck,
  X,
} from "lucide-react";

import {
  createSupplier,
  deleteSupplier,
  getSuppliers,
  updateSupplier,
} from "../../features/suppliers/supplierApi";

import type { Supplier } from "../../types/supplier";

import { getApiErrorMessage } from "../../utils/apiError";

type ModalMode = "CREATE" | "EDIT" | null;

export function SuppliersPage() {
  /* ==========================================
     SUPPLIERS
  ========================================== */

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  /* ==========================================
     PAGE STATE
  ========================================== */

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  /* ==========================================
     MODAL STATE
  ========================================== */

  const [modalMode, setModalMode] = useState<ModalMode>(null);

  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(
    null,
  );

  /* ==========================================
     FORM STATE
  ========================================== */

  const [name, setName] = useState("");

  const [email, setEmail] = useState("");

  const [phone, setPhone] = useState("");

  const [formError, setFormError] = useState("");

  const [formLoading, setFormLoading] = useState(false);

  /* ==========================================
     DELETE STATE
  ========================================== */

  const [deleteSupplierId, setDeleteSupplierId] = useState<string | null>(null);

  const [deleteLoading, setDeleteLoading] = useState(false);

  const [deleteError, setDeleteError] = useState("");

  /* ==========================================
     LOAD SUPPLIERS
  ========================================== */

  const loadSuppliers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getSuppliers();

      setSuppliers(response.data);
    } catch (error) {
      console.error("Failed to load suppliers:", error);

      setError(getApiErrorMessage(error, "Unable to load suppliers."));
    } finally {
      setLoading(false);
    }
  };

  /* ==========================================
     INITIAL LOAD
  ========================================== */

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadSuppliers();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  /* ==========================================
     SEARCH
  ========================================== */

  const filteredSuppliers = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) {
      return suppliers;
    }

    return suppliers.filter((supplier) => {
      const supplierName = supplier.name?.toLowerCase() || "";

      const supplierEmail = supplier.email?.toLowerCase() || "";

      const supplierPhone = supplier.phone?.toLowerCase() || "";

      return (
        supplierName.includes(searchValue) ||
        supplierEmail.includes(searchValue) ||
        supplierPhone.includes(searchValue)
      );
    });
  }, [suppliers, search]);

  /* ==========================================
     RESET FORM
  ========================================== */

  const resetForm = () => {
    setName("");
    setEmail("");
    setPhone("");
    setFormError("");
    setSelectedSupplier(null);
  };

  /* ==========================================
     OPEN CREATE MODAL
  ========================================== */

  const openCreateModal = () => {
    resetForm();

    setModalMode("CREATE");
  };

  /* ==========================================
     OPEN EDIT MODAL
  ========================================== */

  const openEditModal = (supplier: Supplier) => {
    setSelectedSupplier(supplier);

    setName(supplier.name || "");

    setEmail(supplier.email || "");

    setPhone(supplier.phone || "");

    setFormError("");

    setModalMode("EDIT");
  };

  /* ==========================================
     CLOSE MODAL
  ========================================== */

  const closeModal = () => {
    if (formLoading) {
      return;
    }

    setModalMode(null);

    resetForm();
  };

  /* ==========================================
     FORM VALIDATION
  ========================================== */

  const validateForm = () => {
    const trimmedName = name.trim();

    if (trimmedName.length < 2) {
      setFormError("Supplier name must be at least 2 characters.");

      return false;
    }

    if (trimmedName.length > 100) {
      setFormError("Supplier name cannot exceed 100 characters.");

      return false;
    }

    const trimmedEmail = email.trim();

    if (trimmedEmail) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(trimmedEmail)) {
        setFormError("Please enter a valid email address.");

        return false;
      }
    }

    const trimmedPhone = phone.trim();

    if (
      trimmedPhone &&
      (trimmedPhone.length < 10 || trimmedPhone.length > 15)
    ) {
      setFormError("Phone number must be between 10 and 15 characters.");

      return false;
    }

    return true;
  };

  /* ==========================================
     CREATE / UPDATE
  ========================================== */

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setFormError("");

    if (!validateForm()) {
      return;
    }

    try {
      setFormLoading(true);

      const payload = {
        name: name.trim(),
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
      };

      if (modalMode === "CREATE") {
        await createSupplier(payload);
      }

      if (modalMode === "EDIT" && selectedSupplier) {
        await updateSupplier(selectedSupplier.id, payload);
      }

      closeModal();

      await loadSuppliers();
    } catch (error) {
      console.error("Supplier operation failed:", error);

      setFormError(
        getApiErrorMessage(
          error,
          modalMode === "CREATE"
            ? "Unable to create supplier."
            : "Unable to update supplier.",
        ),
      );
    } finally {
      setFormLoading(false);
    }
  };

  /* ==========================================
     OPEN DELETE CONFIRMATION
  ========================================== */

  const openDeleteConfirmation = (supplier: Supplier) => {
    setDeleteError("");

    setDeleteSupplierId(supplier.id);
  };

  /* ==========================================
     CLOSE DELETE CONFIRMATION
  ========================================== */

  const closeDeleteConfirmation = () => {
    if (deleteLoading) {
      return;
    }

    setDeleteSupplierId(null);

    setDeleteError("");
  };

  /* ==========================================
     DELETE SUPPLIER
  ========================================== */

  const handleDelete = async () => {
    if (!deleteSupplierId) {
      return;
    }

    try {
      setDeleteLoading(true);

      setDeleteError("");

      await deleteSupplier(deleteSupplierId);

      setDeleteSupplierId(null);

      await loadSuppliers();
    } catch (error) {
      console.error("Delete supplier failed:", error);

      setDeleteError(getApiErrorMessage(error, "Unable to delete supplier."));
    } finally {
      setDeleteLoading(false);
    }
  };

  /* ==========================================
     FORMAT DATE
  ========================================== */

  const formatDate = (date: string) => {
    if (!date) {
      return "-";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "-";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  /* ==========================================
     RENDER
  ========================================== */

  return (
    <div className="suppliers-page">
      {/* ======================================
          PAGE HEADER
      ====================================== */}

      <div className="page-header">
        <div>
          <h2>Suppliers</h2>

          <p>Manage suppliers connected to your inventory.</p>
        </div>

        <div className="page-header__actions">
          <button
            type="button"
            className="secondary-button"
            onClick={loadSuppliers}
            disabled={loading}
          >
            <RefreshCw size={16} />

            {loading ? "Refreshing..." : "Refresh"}
          </button>

          <button
            type="button"
            className="primary-button"
            onClick={openCreateModal}
          >
            <Plus size={17} />
            Add Supplier
          </button>
        </div>
      </div>

      {/* ======================================
          SEARCH TOOLBAR
      ====================================== */}

      <div className="suppliers-toolbar">
        <div className="suppliers-search">
          <Search size={17} />

          <input
            type="text"
            placeholder="Search supplier, email or phone..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          {search && (
            <button
              type="button"
              className="suppliers-search-clear"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="suppliers-count">
          {filteredSuppliers.length} supplier
          {filteredSuppliers.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* ======================================
          PAGE ERROR
      ====================================== */}

      {error && <div className="form-error suppliers-error">{error}</div>}

      {/* ======================================
          LOADING
      ====================================== */}

      {loading && <div className="products-state">Loading suppliers...</div>}

      {/* ======================================
          EMPTY
      ====================================== */}

      {!loading && !error && suppliers.length === 0 && (
        <div className="suppliers-empty">
          <div className="suppliers-empty__icon">
            <Truck size={24} />
          </div>

          <h3>No suppliers yet</h3>

          <p>Add your first supplier to start managing your suppliers.</p>

          <button
            type="button"
            className="primary-button"
            onClick={openCreateModal}
          >
            <Plus size={16} />
            Add Supplier
          </button>
        </div>
      )}

      {/* ======================================
          FILTERED EMPTY
      ====================================== */}

      {!loading &&
        !error &&
        suppliers.length > 0 &&
        filteredSuppliers.length === 0 && (
          <div className="suppliers-empty">
            <div className="suppliers-empty__icon">
              <Search size={24} />
            </div>

            <h3>No matching suppliers</h3>

            <p>Try changing your search keyword.</p>
          </div>
        )}

      {/* ======================================
          SUPPLIER GRID
      ====================================== */}

      {!loading && !error && filteredSuppliers.length > 0 && (
        <div className="suppliers-grid">
          {filteredSuppliers.map((supplier) => (
            <div className="supplier-card" key={supplier.id}>
              {/* CARD HEADER */}

              <div className="supplier-card__header">
                <div className="supplier-card__icon">
                  <Building2 size={20} />
                </div>

                <div className="supplier-card__title">
                  <h3>{supplier.name}</h3>

                  <span>Added {formatDate(supplier.createdAt)}</span>
                </div>
              </div>

              {/* CONTACT DETAILS */}

              <div className="supplier-card__details">
                <div className="supplier-detail">
                  <Mail size={16} />

                  <div>
                    <span>Email</span>

                    <strong>{supplier.email || "Not provided"}</strong>
                  </div>
                </div>

                <div className="supplier-detail">
                  <Phone size={16} />

                  <div>
                    <span>Phone</span>

                    <strong>{supplier.phone || "Not provided"}</strong>
                  </div>
                </div>
              </div>

              {/* CARD ACTIONS */}

              <div className="supplier-card__actions">
                <button
                  type="button"
                  className="supplier-action supplier-action--edit"
                  onClick={() => openEditModal(supplier)}
                  title="Edit supplier"
                >
                  <Pencil size={16} />
                  Edit
                </button>

                <button
                  type="button"
                  className="supplier-action supplier-action--delete"
                  onClick={() => openDeleteConfirmation(supplier)}
                  title="Delete supplier"
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ======================================
          CREATE / EDIT MODAL
      ====================================== */}

      {modalMode && (
        <div
          className="modal-overlay"
          onMouseDown={() => {
            if (!formLoading) {
              closeModal();
            }
          }}
        >
          <div
            className="supplier-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            {/* MODAL HEADER */}

            <div className="supplier-modal__header">
              <div>
                <h3>
                  {modalMode === "CREATE" && "Add Supplier"}

                  {modalMode === "EDIT" && "Edit Supplier"}
                </h3>

                <p>
                  {modalMode === "CREATE" &&
                    "Add a new supplier to your inventory."}

                  {modalMode === "EDIT" && "Update supplier information."}
                </p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={closeModal}
                disabled={formLoading}
              >
                <X size={20} />
              </button>
            </div>

            {/* CREATE / EDIT */}

            {(modalMode === "CREATE" || modalMode === "EDIT") && (
              <form className="supplier-form" onSubmit={handleSubmit}>
                {formError && <div className="form-error">{formError}</div>}

                {/* NAME */}

                <div className="form-field">
                  <label htmlFor="supplier-name">Supplier Name</label>

                  <input
                    id="supplier-name"
                    type="text"
                    value={name}
                    minLength={2}
                    maxLength={100}
                    onChange={(event) => {
                      setName(event.target.value);

                      setFormError("");
                    }}
                    placeholder="Enter supplier name"
                    disabled={formLoading}
                    required
                  />
                </div>

                {/* EMAIL */}

                <div className="form-field">
                  <label htmlFor="supplier-email">
                    Email
                    <span className="optional-label">Optional</span>
                  </label>

                  <input
                    id="supplier-email"
                    type="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);

                      setFormError("");
                    }}
                    placeholder="supplier@example.com"
                    disabled={formLoading}
                  />
                </div>

                {/* PHONE */}

                <div className="form-field">
                  <label htmlFor="supplier-phone">
                    Phone
                    <span className="optional-label">Optional</span>
                  </label>

                  <input
                    id="supplier-phone"
                    type="text"
                    value={phone}
                    minLength={10}
                    maxLength={15}
                    onChange={(event) => {
                      setPhone(event.target.value);

                      setFormError("");
                    }}
                    placeholder="Enter phone number"
                    disabled={formLoading}
                  />
                </div>

                {/* ACTIONS */}

                <div className="form-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={closeModal}
                    disabled={formLoading}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="primary-button"
                    disabled={formLoading}
                  >
                    {formLoading
                      ? modalMode === "CREATE"
                        ? "Creating..."
                        : "Updating..."
                      : modalMode === "CREATE"
                        ? "Create Supplier"
                        : "Update Supplier"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ======================================
          DELETE CONFIRMATION
      ====================================== */}

      {deleteSupplierId && (
        <div
          className="modal-overlay"
          onMouseDown={() => {
            if (!deleteLoading) {
              closeDeleteConfirmation();
            }
          }}
        >
          <div
            className="delete-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="delete-modal__icon">
              <Trash2 size={22} />
            </div>

            <h3>Delete Supplier?</h3>

            <p>
              Are you sure you want to delete this supplier? This action cannot
              be undone.
            </p>

            {deleteError && <div className="form-error">{deleteError}</div>}

            <div className="form-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={closeDeleteConfirmation}
                disabled={deleteLoading}
              >
                Cancel
              </button>

              <button
                type="button"
                className="danger-button"
                onClick={handleDelete}
                disabled={deleteLoading}
              >
                <Trash2 size={16} />

                {deleteLoading ? "Deleting..." : "Delete Supplier"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SuppliersPage;
