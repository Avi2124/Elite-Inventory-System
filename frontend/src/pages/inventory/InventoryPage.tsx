import { useCallback, useEffect, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Plus, X } from "lucide-react";
import { createInventoryTransaction } from "../../features/inventory/inventoryApi";
import { getInventoryTransactions } from "../../features/inventory/inventoryApi";
import { getProducts } from "../../features/products/productApi";
import type { Product } from "../../types/product";
import type { InventoryTransaction } from "../../types/inventory";
import { getApiErrorMessage } from "../../utils/apiError";

export function InventoryPage() {
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [productId, setProductId] = useState("");
  const [transactionType, setTransactionType] = useState<
    "STOCK_IN" | "STOCK_OUT"
  >("STOCK_IN");
  const [search, setSearch] = useState("");
  const [transactionFilter, setTransactionFilter] = useState<
    "ALL" | "STOCK_IN" | "STOCK_OUT"
  >("ALL");
  const [quantity, setQuantity] = useState("");
  const [remarks, setRemarks] = useState("");
  const [transactionLoading, setTransactionLoading] = useState(false);
  const [transactionError, setTransactionError] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTransactions, setTotalTransactions] = useState(0);
  const [inventoryStats, setInventoryStats] = useState({
    totalProducts: 0,
    totalStock: 0,
    lowStock: 0,
    stockIn: 0,
    stockOut: 0,
  });

  // ==========================================
  // LOAD TRANSACTIONS
  // ==========================================

  const loadTransactions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getInventoryTransactions({
        page,
        limit,
      });

      const transactionList = response.data.data.transactions;

      setTransactions(response.data.data.transactions);

      setTotalPages(response.data.data.pagination.totalPages);

      setTotalTransactions(response.data.data.pagination.total);

      const stockIn = transactionList
        .filter((transaction) => transaction.type === "STOCK_IN")
        .reduce(
          (total, transaction) => total + Number(transaction.quantity || 0),
          0,
        );

      const stockOut = transactionList
        .filter((transaction) => transaction.type === "STOCK_OUT")
        .reduce(
          (total, transaction) => total + Number(transaction.quantity || 0),
          0,
        );

      setInventoryStats((current) => ({
        ...current,
        stockIn,
        stockOut,
      }));
    } catch (error) {
      console.error("Failed to load inventory:", error);

      setError(
        getApiErrorMessage(error, "Unable to load inventory transactions."),
      );
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  // ==========================================
  // FILTER TRANSACTIONS
  // ==========================================

  const filteredTransactions = transactions.filter((transaction) => {
    const productName = transaction.product?.name?.toLowerCase() || "";

    const productSku = transaction.product?.sku?.toLowerCase() || "";

    const searchValue = search.trim().toLowerCase();

    const matchesSearch =
      !searchValue ||
      productName.includes(searchValue) ||
      productSku.includes(searchValue);

    const matchesType =
      transactionFilter === "ALL" || transaction.type === transactionFilter;

    return matchesSearch && matchesType;
  });

  // ==========================================
  // SELECTED PRODUCT
  // ==========================================

  const selectedProduct = products.find((product) => product.id === productId);

  // ==========================================
  // CREATE INVENTORY TRANSACTION
  // ==========================================

  const handleTransactionSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setTransactionError("");

    // Product validation
    if (!productId) {
      setTransactionError("Please select a product.");

      return;
    }

    // Quantity validation
    const parsedQuantity = Number(quantity);

    if (!Number.isInteger(parsedQuantity) || parsedQuantity <= 0) {
      setTransactionError("Quantity must be a whole number greater than 0.");

      return;
    }

    // Stock out validation
    if (
      transactionType === "STOCK_OUT" &&
      selectedProduct &&
      parsedQuantity > selectedProduct.quantity
    ) {
      setTransactionError(
        `Only ${selectedProduct.quantity} units are available.`,
      );

      return;
    }

    try {
      setTransactionLoading(true);

      await createInventoryTransaction({
        productId,
        type: transactionType,
        quantity: parsedQuantity,
        remarks: remarks.trim() || undefined,
      });

      // Close modal
      setShowTransactionModal(false);

      // Reset form
      setProductId("");
      setTransactionType("STOCK_IN");
      setQuantity("");
      setRemarks("");
      setTransactionError("");
      setPage(1);

      // Reload transactions
      await loadTransactions();
    } catch (error) {
      console.error("Create inventory transaction failed:", error);

      setTransactionError(
        getApiErrorMessage(error, "Unable to record inventory transaction."),
      );
    } finally {
      setTransactionLoading(false);
    }
  };

  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadTransactions();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadTransactions]);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const response = await getProducts({
          page: 1,
          limit: 100,
        });

        const productList = response.data.products;
        setProducts(productList);
        const totalProducts = productList.length;
        const totalStock = productList.reduce(
          (total: number, product: Product) =>
            total + Number(product.quantity || 0),
          0,
        );

        const lowStock = productList.filter(
          (product: Product) =>
            Number(product.quantity || 0) > 0 &&
            Number(product.quantity || 0) <= Number(product.minStock || 0),
        ).length;

        setInventoryStats((current) => ({
          ...current,
          totalProducts,
          totalStock,
          lowStock,
        }));
      } catch (error) {
        console.error("Failed to load products:", error);
        setTransactionError(
          getApiErrorMessage(error, "Unable to load products."),
        );
      }
    };

    loadProducts();
  }, []);

  const formatTransactionDate = (date: string) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="inventory-page">
      {/* ======================================
          PAGE HEADER
      ====================================== */}

      <div className="page-header">
        <div>
          <h2>Inventory</h2>

          <p>Manage stock movements and inventory.</p>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={() => {
            setTransactionError("");
            setProductId("");
            setTransactionType("STOCK_IN");
            setQuantity("");
            setRemarks("");
            setShowTransactionModal(true);
          }}
        >
          <Plus size={17} />
          Record Movement
        </button>
      </div>

      <div className="inventory-stats">
        <div className="inventory-stat-card">
          <span>Total Products</span>
          <strong>{inventoryStats.totalProducts}</strong>
        </div>

        <div className="inventory-stat-card">
          <span>Total Stock</span>
          <strong>{inventoryStats.totalStock.toLocaleString("en-IN")}</strong>
        </div>

        <div className="inventory-stat-card">
          <span>Low Stock</span>
          <strong>{inventoryStats.lowStock}</strong>
        </div>

        <div className="inventory-stat-card">
          <span>Stock In</span>
          <strong>{inventoryStats.stockIn.toLocaleString("en-IN")}</strong>
        </div>

        <div className="inventory-stat-card">
          <span>Stock Out</span>
          <strong>{inventoryStats.stockOut.toLocaleString("en-IN")}</strong>
        </div>
      </div>

      {/* ======================================
          FILTER TOOLBAR
      ====================================== */}

      <div className="inventory-toolbar">
        {/* SEARCH */}

        <div className="inventory-search">
          <input
            type="text"
            placeholder="Search product or SKU..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {/* TYPE FILTER */}

        <select
          className="inventory-filter"
          value={transactionFilter}
          onChange={(event) =>
            setTransactionFilter(
              event.target.value as "ALL" | "STOCK_IN" | "STOCK_OUT",
            )
          }
        >
          <option value="ALL">All Types</option>

          <option value="STOCK_IN">Stock In</option>

          <option value="STOCK_OUT">Stock Out</option>
        </select>

        {/* CLEAR FILTERS */}

        {(search || transactionFilter !== "ALL") && (
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setSearch("");
              setTransactionFilter("ALL");
            }}
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* ======================================
          TRANSACTION MODAL
      ====================================== */}

      {showTransactionModal && (
        <div
          className="modal-overlay"
          onMouseDown={() => {
            if (!transactionLoading) {
              setShowTransactionModal(false);
            }
          }}
        >
          <div
            className="inventory-transaction-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            {/* MODAL HEADER */}

            <div className="inventory-transaction-modal__header">
              <div>
                <h3>Record Stock Movement</h3>

                <p>Add or remove stock from your inventory.</p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={() => setShowTransactionModal(false)}
                disabled={transactionLoading}
              >
                <X size={20} />
              </button>
            </div>

            {/* TRANSACTION ERROR */}

            {transactionError && (
              <div className="form-error">{transactionError}</div>
            )}

            {/* FORM */}

            <form
              className="inventory-transaction-form"
              onSubmit={handleTransactionSubmit}
            >
              {/* PRODUCT */}

              <div className="form-field">
                <label htmlFor="transaction-product">Product</label>

                <select
                  id="transaction-product"
                  value={productId}
                  onChange={(event) => setProductId(event.target.value)}
                  disabled={transactionLoading}
                  required
                >
                  <option value="">Select product</option>

                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} — {product.sku}
                    </option>
                  ))}
                </select>
              </div>

              {/* MOVEMENT TYPE */}

              <div className="form-field">
                <label htmlFor="transaction-type">Movement Type</label>

                <select
                  id="transaction-type"
                  value={transactionType}
                  onChange={(event) => {
                    setTransactionType(
                      event.target.value as "STOCK_IN" | "STOCK_OUT",
                    );

                    setQuantity("");
                    setTransactionError("");
                  }}
                  disabled={transactionLoading}
                >
                  <option value="STOCK_IN">Stock In</option>

                  <option value="STOCK_OUT">Stock Out</option>
                </select>
              </div>

              {/* QUANTITY */}

              <div className="form-field">
                <label htmlFor="transaction-quantity">Quantity</label>

                {selectedProduct && transactionType === "STOCK_OUT" && (
                  <span className="inventory-available-stock">
                    Available stock: {selectedProduct.quantity}
                  </span>
                )}

                <input
                  id="transaction-quantity"
                  type="number"
                  min="1"
                  max={
                    transactionType === "STOCK_OUT"
                      ? selectedProduct?.quantity
                      : undefined
                  }
                  step="1"
                  value={quantity}
                  onChange={(event) => {
                    setQuantity(event.target.value);

                    setTransactionError("");
                  }}
                  disabled={transactionLoading}
                  required
                />
              </div>

              {/* REMARKS */}

              <div className="form-field">
                <label htmlFor="transaction-remarks">Remarks</label>

                <textarea
                  id="transaction-remarks"
                  rows={3}
                  value={remarks}
                  onChange={(event) => setRemarks(event.target.value)}
                  placeholder="Optional remarks..."
                  disabled={transactionLoading}
                />
              </div>

              {/* FORM ACTIONS */}

              <div className="form-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowTransactionModal(false)}
                  disabled={transactionLoading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={transactionLoading}
                >
                  {transactionLoading ? "Recording..." : "Record Movement"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================
          PAGE ERROR
      ====================================== */}

      {error && <div className="form-error">{error}</div>}

      {/* ======================================
          LOADING
      ====================================== */}

      {loading && <div className="products-state">Loading inventory...</div>}

      {/* ======================================
          NO TRANSACTIONS
      ====================================== */}

      {!loading && !error && transactions.length === 0 && (
        <div className="products-state">No inventory transactions found.</div>
      )}

      {/* ======================================
          FILTERED EMPTY STATE
      ====================================== */}

      {!loading &&
        !error &&
        transactions.length > 0 &&
        filteredTransactions.length === 0 && (
          <div className="products-state">
            No transactions match your filters.
          </div>
        )}

      {/* ======================================
    TRANSACTION LIST
====================================== */}

      {!loading &&
        !error &&
        transactions.length > 0 &&
        filteredTransactions.length > 0 && (
          <div className="inventory-transactions">
            {filteredTransactions.map((transaction) => (
              <div className="inventory-transaction-card" key={transaction.id}>
                {/* ICON */}
                <div className="inventory-transaction__icon">
                  {transaction.type === "STOCK_IN" ? (
                    <ArrowDownLeft size={20} color="green" />
                  ) : (
                    <ArrowUpRight size={20} color="red" />
                  )}
                </div>

                {/* CONTENT */}
                <div className="inventory-transaction__content">
                  <h3>{transaction.product?.name || "Unknown Product"}</h3>

                  <span>SKU: {transaction.product?.sku || "-"}</span>

                  <p>{transaction.remarks || "No remarks"}</p>

                  <div className="inventory-transaction__details">
                    <span>{formatTransactionDate(transaction.createdAt)}</span>

                    {/* <span>By {transaction.user?.name || "Unknown User"}</span> */}
                  </div>
                </div>

                {/* RIGHT SIDE */}
                <div className="inventory-transaction__right">
                  <strong
                    className={
                      transaction.type === "STOCK_IN" ? "stock-in" : "stock-out"
                    }
                  >
                    {transaction.type === "STOCK_IN" ? "+" : "-"}
                    {transaction.quantity}
                  </strong>

                  <span>
                    {transaction.type === "STOCK_IN" ? "Stock In" : "Stock Out"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

      {/* ======================================
            PAGINATION
        ====================================== */}

      {!loading && !error && transactions.length > 0 && totalPages > 1 && (
        <div className="inventory-pagination">
          <div className="inventory-pagination__info">
            Showing page <strong>{page}</strong> of{" "}
            <strong>{totalPages}</strong>
            {" — "}
            Total transactions: <strong>{totalTransactions}</strong>
          </div>

          <div className="inventory-pagination__controls">
            <button
              type="button"
              className="inventory-pagination__button inventory-pagination__button--previous"
              disabled={page === 1}
              onClick={() => setPage((currentPage) => currentPage - 1)}
            >
              Previous
            </button>

            <span className="inventory-pagination__current">{page}</span>

            <button
              type="button"
              className="inventory-pagination__button inventory-pagination__button--next"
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

export default InventoryPage;
