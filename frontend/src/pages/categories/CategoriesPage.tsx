import { useEffect, useState } from "react";

import { Pencil, Plus, Search, Trash2, X } from "lucide-react";

import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from "../../features/categories/categoryApi";

import type { Category } from "../../types/category";

import { getApiErrorMessage } from "../../utils/apiError";

import { useAuth } from "../../features/auth/AuthContext";

import ConfirmModal from "../../components/ui/ConfirmModal";

export function CategoriesPage() {
  // ==========================================
  // AUTH
  // ==========================================

  const { user } = useAuth();

  const role = user?.role;

  const canCreate = role === "ADMIN" || role === "MANAGER";

  const canEdit = role === "ADMIN" || role === "MANAGER";

  const canDelete = role === "ADMIN";

  // ==========================================
  // CATEGORY STATE
  // ==========================================

  const [categories, setCategories] = useState<Category[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  // ==========================================
  // MODAL STATE
  // ==========================================

  const [showModal, setShowModal] = useState(false);

  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // ==========================================
  // FORM STATE
  // ==========================================

  const [name, setName] = useState("");

  const [formError, setFormError] = useState("");

  const [saving, setSaving] = useState(false);

  // ==========================================
  // DELETE STATE
  // ==========================================

  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(
    null,
  );

  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [deleteError, setDeleteError] = useState("");

  // ==========================================
  // LOAD CATEGORIES
  // ==========================================

  const loadCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getCategories();

      setCategories(response.data);
    } catch (error) {
      console.error("Failed to load categories:", error);

      setError(getApiErrorMessage(error, "Unable to load categories."));
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadCategories();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  // ==========================================
  // FILTER
  // ==========================================

  const filteredCategories = categories.filter((category) => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) {
      return true;
    }

    return category.name.toLowerCase().includes(searchValue);
  });

  // ==========================================
  // CREATE MODAL
  // ==========================================

  const openCreateModal = () => {
    setEditingCategory(null);
    setName("");
    setFormError("");
    setShowModal(true);
  };

  // ==========================================
  // EDIT MODAL
  // ==========================================

  const openEditModal = (category: Category) => {
    setEditingCategory(category);
    setName(category.name);
    setFormError("");
    setShowModal(true);
  };

  // ==========================================
  // CLOSE MODAL
  // ==========================================

  const closeModal = () => {
    if (saving) {
      return;
    }

    setShowModal(false);
    setEditingCategory(null);
    setName("");
    setFormError("");
  };

  // ==========================================
  // CREATE / UPDATE
  // ==========================================

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setFormError("");

    const trimmedName = name.trim();

    // ------------------------------------------
    // VALIDATION
    // ------------------------------------------

    if (!trimmedName) {
      setFormError("Category name is required.");
      return;
    }

    if (trimmedName.length < 2) {
      setFormError("Category name must be at least 2 characters.");
      return;
    }

    if (trimmedName.length > 100) {
      setFormError("Category name cannot exceed 100 characters.");
      return;
    }

    try {
      setSaving(true);

      // ----------------------------------------
      // UPDATE
      // ----------------------------------------

      if (editingCategory) {
        await updateCategory(editingCategory.id, {
          name: trimmedName,
        });
      }

      // ----------------------------------------
      // CREATE
      // ----------------------------------------
      else {
        await createCategory({
          name: trimmedName,
        });
      }

      // ----------------------------------------
      // RESET
      // ----------------------------------------

      setShowModal(false);
      setEditingCategory(null);
      setName("");
      setFormError("");

      // ----------------------------------------
      // REFRESH
      // ----------------------------------------

      await loadCategories();
    } catch (error) {
      console.error("Category save failed:", error);

      setFormError(
        getApiErrorMessage(
          error,
          editingCategory
            ? "Unable to update category."
            : "Unable to create category.",
        ),
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // OPEN DELETE MODAL
  // ==========================================

  const openDeleteModal = (category: Category) => {
    setDeleteError("");
    setCategoryToDelete(category);
  };

  // ==========================================
  // DELETE CATEGORY
  // ==========================================

  const handleDelete = async () => {
    if (!categoryToDelete) {
      return;
    }

    try {
      setDeletingId(categoryToDelete.id);

      setDeleteError("");

      await deleteCategory(categoryToDelete.id);

      setCategoryToDelete(null);

      await loadCategories();
    } catch (error) {
      console.error("Delete category failed:", error);

      setDeleteError(getApiErrorMessage(error, "Unable to delete category."));
    } finally {
      setDeletingId(null);
    }
  };

  // ==========================================
  // DATE FORMAT
  // ==========================================

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="categories-page">
      {/* ======================================
          PAGE HEADER
      ====================================== */}

      <div className="page-header">
        <div>
          <h2>Categories</h2>

          <p>Manage product categories in your inventory.</p>
        </div>

        {canCreate && (
          <button
            type="button"
            className="primary-button"
            onClick={openCreateModal}
          >
            <Plus size={17} />

            <span>Add Category</span>
          </button>
        )}
      </div>

      {/* ======================================
          DELETE ERROR
      ====================================== */}

      {deleteError && <div className="form-error">{deleteError}</div>}

      {/* ======================================
          SEARCH TOOLBAR
      ====================================== */}

      <div className="categories-toolbar">
        <div className="categories-search">
          <Search size={18} />

          <input
            type="search"
            placeholder="Search categories..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          {/* {search && (
            <button
              type="button"
              className="categories-search__clear"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )} */}
        </div>

        {(search || categories.length > 0) && (
          <div className="categories-count">
            {filteredCategories.length}{" "}
            {filteredCategories.length === 1 ? "category" : "categories"}
          </div>
        )}
      </div>

      {/* ======================================
          PAGE ERROR
      ====================================== */}

      {error && (
        <div className="products-state error">
          {error}

          <button
            type="button"
            className="secondary-button"
            onClick={loadCategories}
          >
            Try Again
          </button>
        </div>
      )}

      {/* ======================================
          LOADING
      ====================================== */}

      {loading && !error && (
        <div className="products-state">Loading categories...</div>
      )}

      {/* ======================================
          EMPTY DATABASE
      ====================================== */}

      {!loading && !error && categories.length === 0 && (
        <div className="products-state">
          <h3>No categories found</h3>

          <p>Create your first category to organize your products.</p>

          {canCreate && (
            <button
              type="button"
              className="primary-button"
              onClick={openCreateModal}
            >
              <Plus size={17} />
              Add Category
            </button>
          )}
        </div>
      )}

      {/* ======================================
          SEARCH EMPTY
      ====================================== */}

      {!loading &&
        !error &&
        categories.length > 0 &&
        filteredCategories.length === 0 && (
          <div className="products-state">
            <h3>No categories found</h3>

            <p>No categories match "{search}".</p>

            <button
              type="button"
              className="secondary-button"
              onClick={() => setSearch("")}
            >
              Clear Search
            </button>
          </div>
        )}

      {/* ======================================
          CATEGORY LIST
      ====================================== */}

      {!loading && !error && filteredCategories.length > 0 && (
        <div className="categories-list">
          {filteredCategories.map((category) => (
            <div className="category-card" key={category.id}>
              <div className="category-card__content">
                {/* CATEGORY INFO */}

                <div className="category-card__main">
                  <div className="category-card__icon">
                    {category.name.charAt(0).toUpperCase()}
                  </div>

                  <div className="category-card__info">
                    <h3>{category.name}</h3>

                    <span>Created {formatDate(category.createdAt)}</span>
                  </div>
                </div>

                {/* ACTIONS */}

                {(canEdit || canDelete) && (
                  <div className="category-card__actions">
                    {canEdit && (
                      <button
                        type="button"
                        className="icon-button edit"
                        onClick={() => openEditModal(category)}
                      >
                        <Pencil size={17} />
                        Edit
                      </button>
                    )}

                    {canDelete && (
                      <button
                        type="button"
                        className="icon-button danger"
                        onClick={() => openDeleteModal(category)}
                        disabled={deletingId === category.id}
                      >
                        <Trash2 size={17} />

                        {deletingId === category.id ? "Deleting..." : "Delete"}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ======================================
          CREATE / EDIT MODAL
      ====================================== */}

      {showModal && (
        <div
          className="modal-overlay"
          onMouseDown={() => {
            if (!saving) {
              closeModal();
            }
          }}
        >
          <div
            className="category-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            {/* MODAL HEADER */}

            <div className="category-modal__header">
              <div>
                <h3>{editingCategory ? "Edit Category" : "Create Category"}</h3>

                <p>
                  {editingCategory
                    ? "Update the category name."
                    : "Add a new product category."}
                </p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={closeModal}
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            {/* FORM ERROR */}

            {formError && <div className="form-error">{formError}</div>}

            {/* FORM */}

            <form className="category-form" onSubmit={handleSubmit}>
              <div className="form-field">
                <label htmlFor="category-name">Category Name</label>

                <input
                  id="category-name"
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter category name"
                  maxLength={100}
                  disabled={saving}
                  required
                  autoFocus
                />
              </div>

              {/* FORM ACTIONS */}

              <div className="form-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingCategory
                      ? "Update Category"
                      : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================
          DELETE CONFIRMATION
      ====================================== */}

      <ConfirmModal
        open={categoryToDelete !== null}
        title="Delete Category"
        message={
          categoryToDelete
            ? `Are you sure you want to delete "${categoryToDelete.name}"? This action cannot be undone.`
            : ""
        }
        confirmText="Delete Category"
        cancelText="Cancel"
        loading={deletingId !== null}
        onConfirm={handleDelete}
        onCancel={() => {
          if (!deletingId) {
            setCategoryToDelete(null);
          }
        }}
      />
    </div>
  );
}

export default CategoriesPage;
