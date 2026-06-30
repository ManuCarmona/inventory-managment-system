import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { StatusPill } from "../../components/StatusPill";
import type { Category, Product } from "../../types/api";
import {
  createCategory,
  createProduct,
  deactivateCategory,
  deactivateProduct,
  listCategories,
  listProducts,
} from "./catalogApi";

type CatalogViewProps = {
  canManage: boolean;
  onDataChanged: () => Promise<void>;
  token: string;
};

export function CatalogView({
  canManage,
  onDataChanged,
  token,
}: CatalogViewProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");
  const [productSku, setProductSku] = useState("");
  const [productName, setProductName] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [productMinStock, setProductMinStock] = useState(0);
  const [productCategoryId, setProductCategoryId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const activeCategories = categories.filter((category) => category.isActive);

  useEffect(() => {
    loadCatalog();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function loadCatalog() {
    setIsLoading(true);
    setError("");

    try {
      const [categoryResponse, productResponse] = await Promise.all([
        listCategories(token),
        listProducts(token),
      ]);
      setCategories(categoryResponse.categories);
      setProducts(productResponse.products);

      if (!productCategoryId && categoryResponse.categories[0]) {
        setProductCategoryId(categoryResponse.categories[0].id);
      }
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Catalog load failed",
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCreateCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      await createCategory(token, {
        name: categoryName,
        ...(categoryDescription ? { description: categoryDescription } : {}),
      });
      setCategoryName("");
      setCategoryDescription("");
      setMessage("Category created");
      await loadCatalog();
      await onDataChanged();
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Category creation failed",
      );
    }
  }

  async function handleCreateProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      await createProduct(token, {
        sku: productSku,
        name: productName,
        minStock: productMinStock,
        categoryId: productCategoryId,
        ...(productDescription ? { description: productDescription } : {}),
      });
      setProductSku("");
      setProductName("");
      setProductDescription("");
      setProductMinStock(0);
      setMessage("Product created");
      await loadCatalog();
      await onDataChanged();
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Product creation failed",
      );
    }
  }

  async function handleDeactivateCategory(id: string) {
    setMessage("");
    setError("");

    try {
      await deactivateCategory(token, id);
      setMessage("Category deactivated");
      await loadCatalog();
      await onDataChanged();
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Category update failed",
      );
    }
  }

  async function handleDeactivateProduct(id: string) {
    setMessage("");
    setError("");

    try {
      await deactivateProduct(token, id);
      setMessage("Product deactivated");
      await loadCatalog();
      await onDataChanged();
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Product update failed",
      );
    }
  }

  return (
    <section className="catalog-layout">
      {message ? <p className="form-success">{message}</p> : null}
      {error ? <p className="form-error">{error}</p> : null}

      {canManage ? (
        <section className="form-grid">
          <form className="panel entity-form" onSubmit={handleCreateCategory}>
            <div className="panel-header">
              <h2>New category</h2>
            </div>
            <label>
              Name
              <input
                onChange={(event) => setCategoryName(event.target.value)}
                required
                value={categoryName}
              />
            </label>
            <label>
              Description
              <textarea
                onChange={(event) => setCategoryDescription(event.target.value)}
                value={categoryDescription}
              />
            </label>
            <button type="submit">Create category</button>
          </form>

          <form className="panel entity-form" onSubmit={handleCreateProduct}>
            <div className="panel-header">
              <h2>New product</h2>
            </div>
            <label>
              SKU
              <input
                onChange={(event) => setProductSku(event.target.value)}
                required
                value={productSku}
              />
            </label>
            <label>
              Name
              <input
                onChange={(event) => setProductName(event.target.value)}
                required
                value={productName}
              />
            </label>
            <label>
              Category
              <select
                onChange={(event) => setProductCategoryId(event.target.value)}
                required
                value={productCategoryId}
              >
                <option value="">Select category</option>
                {activeCategories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Min stock
              <input
                min={0}
                onChange={(event) => setProductMinStock(Number(event.target.value))}
                type="number"
                value={productMinStock}
              />
            </label>
            <label className="wide-field">
              Description
              <textarea
                onChange={(event) => setProductDescription(event.target.value)}
                value={productDescription}
              />
            </label>
            <button type="submit">Create product</button>
          </form>
        </section>
      ) : null}

      {isLoading ? <div className="loading-state">Loading catalog</div> : null}

      <section className="content-grid">
        <article className="panel table-panel">
          <div className="panel-header">
            <h2>Categories</h2>
          </div>
          <div className="data-table">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td>
                      <strong>{category.name}</strong>
                      <span>{category.description ?? "No description"}</span>
                    </td>
                    <td>
                      <StatusPill isActive={category.isActive} />
                    </td>
                    <td>
                      {canManage && category.isActive ? (
                        <button
                          className="text-button danger"
                          onClick={() => handleDeactivateCategory(category.id)}
                          type="button"
                        >
                          Deactivate
                        </button>
                      ) : (
                        <span className="muted">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="panel table-panel">
          <div className="panel-header">
            <h2>Products</h2>
          </div>
          <div className="data-table">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Min</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <strong>{product.name}</strong>
                      <span>{product.sku}</span>
                    </td>
                    <td>{product.category.name}</td>
                    <td>{product.minStock}</td>
                    <td>
                      <StatusPill isActive={product.isActive} />
                    </td>
                    <td>
                      {canManage && product.isActive ? (
                        <button
                          className="text-button danger"
                          onClick={() => handleDeactivateProduct(product.id)}
                          type="button"
                        >
                          Deactivate
                        </button>
                      ) : (
                        <span className="muted">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </section>
    </section>
  );
}
