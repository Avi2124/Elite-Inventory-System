import { useEffect, useState } from "react";

import { ArrowLeft } from "lucide-react";

import { useNavigate } from "react-router-dom";

import { createProduct } from "../../features/products/productApi";
import { getCategories } from "../../features/categories/categoryApi";
import { getSuppliers } from "../../features/suppliers/supplierApi";

import type { Category } from "../../types/category";
import type { Supplier } from "../../types/supplier";
import { getApiErrorMessage } from "../../utils/apiError";

export function CreateProductPage() {
  const navigate = useNavigate();   

  const [name, setName] = useState("");

  const [sku, setSku] = useState("");

  const [description, setDescription] = useState("");

  const [price, setPrice] = useState("");

  const [quantity, setQuantity] = useState("");

  const [minStock, setMinStock] = useState("");

  const [categoryId, setCategoryId] = useState("");

  const [supplierId, setSupplierId] = useState("");

  const [categories, setCategories] = useState<Category[]>([]);

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");
  const [optionsLoading, setOptionsLoading] = useState(true);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 3) {
      setError("Product name must be at least 3 characters.");
      return;
    }

    if (sku.trim().length < 3) {
      setError("SKU must be at least 3 characters.");
      return;
    }

    if (Number(price) <= 0) {
      setError("Price must be greater than 0.");
      return;
    }

    if (Number(quantity) < 0) {
      setError("Quantity cannot be negative.");
      return;
    }

    if (Number(minStock) < 0) {
      setError("Minimum stock cannot be negative.");
      return;
    }

    if (!categoryId) {
      setError("Please select a category.");
      return;
    }

    if (!supplierId) {
      setError("Please select a supplier.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await createProduct({
        name: name.trim(),
        sku: sku.trim(),
        description: description.trim() || undefined,

        price: Number(price),
        quantity: Number(quantity),
        minStock: Number(minStock),

        categoryId,
        supplierId,
      });

      navigate("/products");
    } catch (error) {
      console.error("Create product failed:", error);

      setError(getApiErrorMessage(error, "Unable to create product."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadOptions = async () => {
      try {
        setOptionsLoading(true);

        const [categoryResponse, supplierResponse] = await Promise.all([
          getCategories(),
          getSuppliers(),
        ]);

        setCategories(categoryResponse.data);

        setSuppliers(supplierResponse.data);
      } catch (error) {
        console.error("Failed to load product options:", error);

        setError("Unable to load categories and suppliers.");
      } finally {
        setOptionsLoading(false);
      }
    };

    loadOptions();
  }, []);

  return (
    <div className="form-page">
      <div className="page-header">
        <div>
          <button
            type="button"
            className="back-button"
            onClick={() => navigate("/products")}
          >
            <ArrowLeft size={18} />
            Back to Products
          </button>

          <h2>Create Product</h2>

          <p>Add a new product to inventory.</p>
        </div>
      </div>

      {error && <div className="form-error">{error}</div>}

      <form className="product-form" onSubmit={handleSubmit}>
        <div className="form-section">
          <h3>Product Information</h3>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="name">Product Name</label>

              <input
                id="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                minLength={3}
                maxLength={100}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="sku">SKU</label>

              <input
                id="sku"
                value={sku}
                onChange={(event) => setSku(event.target.value)}
                minLength={3}
                maxLength={50}
                required
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="description">Description</label>

            <textarea
              id="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
            />
          </div>
        </div>

        <div className="form-section">
          <h3>Inventory</h3>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="price">Price</label>

              <input
                id="price"
                type="number"
                min="0.01"
                step="0.01"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="quantity">Quantity</label>

              <input
                id="quantity"
                type="number"
                min="0"
                step="1"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="minStock">Minimum Stock</label>

              <input
                id="minStock"
                type="number"
                min="0"
                step="1"
                value={minStock}
                onChange={(event) => setMinStock(event.target.value)}
                required
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3>Relationships</h3>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="category">Category</label>

              <select
                id="category"
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
                disabled={optionsLoading}
                required
              >
                <option value="">Select category</option>

                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="supplier">Supplier</label>

              <select
                id="supplier"
                value={supplierId}
                onChange={(event) => setSupplierId(event.target.value)}
                disabled={optionsLoading}
                required
              >
                <option value="">Select supplier</option>

                {suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={() => navigate("/products")}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="primary-button"
            disabled={loading || optionsLoading}
          >
            {loading ? "Creating..." : "Create Product"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateProductPage;
