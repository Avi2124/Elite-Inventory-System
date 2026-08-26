import { useCallback, useEffect, useState } from "react";

import { Plus, Search, RefreshCw, Pencil, Trash2 } from "lucide-react";
import { getProducts, deleteProduct } from "../../features/products/productApi";

import {
  canCreateProduct,
  canDeleteProduct,
  canEditProduct,
} from "../../utils/permissions";

import type { Product, ProductPagination } from "../../types/product";

import { useAuth } from "../../features/auth/AuthContext";
import { useNavigate } from "react-router-dom";
import { getApiErrorMessage } from "../../utils/apiError";
import ConfirmModal from "../../components/ui/ConfirmModal";
import type { Category } from "../../types/category";
import { getCategories } from "../../features/categories/categoryApi";

function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<ProductPagination | null>(null);

  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [deleteError, setDeleteError] = useState("");

  const [page, setPage] = useState(1);
  const [limit] = useState(9);

  const { user } = useAuth();
  const navigate = useNavigate();

  const canCreate = canCreateProduct(user?.role);
  const canEdit = canEditProduct(user?.role);
  const canDelete = canDeleteProduct(user?.role);

  const openDeleteModal = (product: Product) => {
    setDeleteError("");
    setProductToDelete(product);
  };

  const loadCategories = useCallback(async () => {
    try {
      const response = await getCategories();

      // console.log("Categories API response:", response);

      const categoryData = response?.data ?? [];

      setCategories(Array.isArray(categoryData) ? categoryData : []);
    } catch (error) {
      console.error("Failed to load categories:", error);
      setCategories([]);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadCategories();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadCategories]);

  const handleDelete = async () => {
    if (!productToDelete) {
      return;
    }

    try {
      setDeletingId(productToDelete.id);
      setDeleteError("");

      await deleteProduct(productToDelete.id);

      setProductToDelete(null);

      // Reload current page
      await loadProducts();
    } catch (error) {
      console.error("Delete product failed:", error);

      setDeleteError(getApiErrorMessage(error, "Unable to delete product."));
    } finally {
      setDeletingId(null);
    }
  };

  /*
   * Load products from backend.
   *
   * IMPORTANT:
   * Search and category filtering are now handled by backend.
   */
  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getProducts({
        page,
        limit,

        categoryId: categoryFilter !== "all" ? categoryFilter : undefined,

        stockStatus:
          stockFilter !== "all"
            ? (stockFilter as "in-stock" | "low-stock" | "out-of-stock")
            : undefined,

        search: search.trim() || undefined,

        sortBy: "createdAt",
        order: "desc",
      });

      setProducts(response.data.products);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error("Failed to load products:", error);
      setError("Unable to load products.");
    } finally {
      setLoading(false);
    }
  }, [page, limit, categoryFilter, stockFilter, search]);

  /*
   * Load whenever page/search/category changes.
   */
  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  /*
   * Stock status is only used for displaying the badge.
   *
   * Stock filtering is NOT sent to backend yet because
   * your backend API currently does not show a stockStatus parameter.
   */
  const getStockStatus = (product: Product) => {
    if (product.quantity === 0) {
      return "Out of Stock";
    }

    if (product.quantity <= product.minStock) {
      return "Low Stock";
    }

    return "In Stock";
  };

  /*
   * IMPORTANT:
   *
   * Do NOT use products to generate all categories.
   *
   * This only gives categories available on the current page.
   *
   * For now this keeps your existing behavior.
   * Later we should load categories from GET /categories.
   */

  /*
   * Clear all filters and return to page 1.
   */
  const clearFilters = () => {
    setSearch("");
    setStockFilter("all");
    setCategoryFilter("all");
    setPage(1);
  };

  return (
    <div className="products-page">
      {/* HEADER */}
      <div className="page-header">
        <div>
          <h2>Products</h2>
          <p>Manage your inventory products.</p>
        </div>

        {canCreate && (
          <button
            type="button"
            className="primary-button"
            onClick={() => navigate("/products/create")}
          >
            <Plus size={18} />
            <span>Add Product</span>
          </button>
        )}
      </div>

      {/* TOOLBAR */}

      {deleteError && <div className="form-error">{deleteError}</div>}

      <div className="products-toolbar">
        {/* SEARCH */}
        <div className="search-box">
          <Search size={18} />

          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search products..."
          />
        </div>

        {/* STOCK FILTER */}
        <select
          value={stockFilter}
          onChange={(event) => {
            setStockFilter(event.target.value);
            setPage(1);
          }}
        >
          <option value="all">All Stock</option>

          <option value="in-stock">In Stock</option>

          <option value="low-stock">Low Stock</option>

          <option value="out-of-stock">Out of Stock</option>
        </select>

        {/* CATEGORY FILTER */}
        <select
          value={categoryFilter}
          onChange={(event) => {
            setCategoryFilter(event.target.value);
            setPage(1);
          }}
        >
          <option value="all">All Categories</option>

          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        {/* CLEAR */}
        <button
          type="button"
          className="secondary-button"
          onClick={clearFilters}
        >
          Clear
        </button>

        {/* REFRESH */}
        <button
          type="button"
          className="secondary-button"
          onClick={loadProducts}
          disabled={loading}
        >
          <RefreshCw size={18} />
          <span>Refresh</span>
        </button>
      </div>

      {/* ERROR */}
      {error && <div className="products-state error">{error}</div>}

      {/* LOADING */}
      {loading && <div className="products-state">Loading products...</div>}

      {/* EMPTY */}
      {!loading && !error && products.length === 0 && (
        <div className="products-state">
          <p>No products found.</p>

          <button
            type="button"
            className="secondary-button"
            onClick={clearFilters}
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* PRODUCTS */}
      {!loading && !error && products.length > 0 && (
        <div className="products">
          {products.map((product) => {
            const stockStatus = getStockStatus(product);

            return (
              <div className="product-card" key={product.id}>
                <div className="product-card__content">
                  <div className="product-card__top">
                    <span
                      className={`stock-badge ${stockStatus
                        .toLowerCase()
                        .replace(/\s+/g, "-")}`}
                    >
                      {stockStatus}
                    </span>
                  </div>

                  <h3 className="product-card__title">{product.name}</h3>

                  <p className="product-card__description">
                    {product.description || "No description available."}
                  </p>

                  <div className="product-meta">
                    <div>
                      <span>SKU</span>
                      <strong>{product.sku}</strong>
                    </div>

                    <div>
                      <span>Category</span>
                      <strong>{product.category.name}</strong>
                    </div>

                    <div>
                      <span>Supplier</span>
                      <strong>{product.supplier.name}</strong>
                    </div>
                  </div>

                  <div className="product-card__footer">
                    <div>
                      <span>Price</span>

                      <strong>
                        ₹{Number(product.price).toLocaleString("en-IN")}
                      </strong>
                    </div>

                    <div>
                      <span>Quantity</span>

                      <strong>{product.quantity}</strong>
                    </div>
                  </div>

                  <div className="product-actions">
                    {canEdit && (
                      <button
                        type="button"
                        className="icon-button edit"
                        onClick={() => navigate(`/products/${product.id}/edit`)}
                      >
                        <Pencil size={17} />
                        Edit
                      </button>
                    )}

                    {canDelete && (
                      <button
                        type="button"
                        className="icon-button danger"
                        onClick={() => openDeleteModal(product)}
                        disabled={deletingId === product.id}
                      >
                        <Trash2 size={17} />

                        {deletingId === product.id ? "Deleting..." : "Delete"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* PAGINATION */}

      {!loading && pagination && pagination.totalPages > 1 && (
        <div className="pagination">
          <div className="pagination-info">
            Showing page <strong>{pagination.page}</strong> of{" "}
            <strong>{pagination.totalPages}</strong> — Total products:{" "}
            <strong>{pagination.total}</strong>
          </div>

          <div className="pagination-controls">
            <button
              type="button"
              className="secondary-button"
              disabled={pagination.page === 1}
              onClick={() => setPage((current) => current - 1)}
            >
              Previous
            </button>

            <span className="pagination-page">{pagination.page}</span>

            <button
              type="button"
              className="secondary-button"
              disabled={pagination.page === pagination.totalPages}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}

      <ConfirmModal
        open={productToDelete !== null}
        title="Delete Product"
        message={
          productToDelete
            ? `Are you sure you want to delete "${productToDelete.name}"? This action cannot be undone.`
            : ""
        }
        confirmText="Delete Product"
        cancelText="Cancel"
        loading={deletingId !== null}
        onConfirm={handleDelete}
        onCancel={() => setProductToDelete(null)}
      />
    </div>
  );
}

export default ProductsPage;
