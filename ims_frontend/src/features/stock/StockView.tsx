import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { MetricCard } from "../../components/MetricCard";
import { StatusPill } from "../../components/StatusPill";
import { listProducts } from "../catalog/catalogApi";
import type {
  Batch,
  InventoryBalance,
  Product,
  StockMovement,
  Warehouse,
} from "../../types/api";
import {
  createBatch,
  createStockMovement,
  createWarehouse,
  listBatches,
  listInventory,
  listStockMovements,
  listWarehouses,
} from "./stockApi";

type StockViewProps = {
  canManage: boolean;
  onDataChanged: () => Promise<void>;
  token: string;
};

export function StockView({
  canManage,
  onDataChanged,
  token,
}: StockViewProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [inventory, setInventory] = useState<InventoryBalance[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [warehouseName, setWarehouseName] = useState("");
  const [warehouseLocation, setWarehouseLocation] = useState("");
  const [batchProductId, setBatchProductId] = useState("");
  const [batchNumber, setBatchNumber] = useState("");
  const [batchExpirationDate, setBatchExpirationDate] = useState("");
  const [movementType, setMovementType] =
    useState<"IN" | "OUT" | "ADJUSTMENT">("IN");
  const [movementWarehouseId, setMovementWarehouseId] = useState("");
  const [movementProductId, setMovementProductId] = useState("");
  const [movementBatchId, setMovementBatchId] = useState("");
  const [movementQuantity, setMovementQuantity] = useState(1);
  const [movementReason, setMovementReason] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const activeProducts = products.filter((product) => product.isActive);
  const activeWarehouses = warehouses.filter((warehouse) => warehouse.isActive);
  const activeBatches = batches.filter((batch) => batch.isActive);
  const filteredBatches = activeBatches.filter(
    (batch) => !movementProductId || batch.product.id === movementProductId,
  );

  useEffect(() => {
    loadStockData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function loadStockData() {
    setIsLoading(true);
    setError("");

    try {
      const [
        productResponse,
        warehouseResponse,
        batchResponse,
        inventoryResponse,
        movementResponse,
      ] = await Promise.all([
        listProducts(token),
        listWarehouses(token),
        listBatches(token),
        listInventory(token),
        listStockMovements(token),
      ]);

      setProducts(productResponse.products);
      setWarehouses(warehouseResponse.warehouses);
      setBatches(batchResponse.batches);
      setInventory(inventoryResponse.inventory);
      setMovements(movementResponse.stockMovements);

      if (!batchProductId && productResponse.products[0]) {
        setBatchProductId(productResponse.products[0].id);
      }

      if (!movementProductId && productResponse.products[0]) {
        setMovementProductId(productResponse.products[0].id);
      }

      if (!movementWarehouseId && warehouseResponse.warehouses[0]) {
        setMovementWarehouseId(warehouseResponse.warehouses[0].id);
      }

      if (!movementBatchId && batchResponse.batches[0]) {
        setMovementBatchId(batchResponse.batches[0].id);
      }
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Stock load failed",
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCreateWarehouse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      await createWarehouse(token, {
        name: warehouseName,
        ...(warehouseLocation ? { location: warehouseLocation } : {}),
      });
      setWarehouseName("");
      setWarehouseLocation("");
      setMessage("Warehouse created");
      await loadStockData();
      await onDataChanged();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Warehouse creation failed",
      );
    }
  }

  async function handleCreateBatch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      await createBatch(token, {
        productId: batchProductId,
        batchNumber,
        ...(batchExpirationDate
          ? { expirationDate: `${batchExpirationDate}T00:00:00.000Z` }
          : {}),
      });
      setBatchNumber("");
      setBatchExpirationDate("");
      setMessage("Batch created");
      await loadStockData();
      await onDataChanged();
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Batch creation failed",
      );
    }
  }

  async function handleCreateMovement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      await createStockMovement(token, {
        type: movementType,
        warehouseId: movementWarehouseId,
        ...(movementReason ? { reason: movementReason } : {}),
        items: [
          {
            productId: movementProductId,
            batchId: movementBatchId,
            quantity: movementQuantity,
          },
        ],
      });
      setMovementQuantity(1);
      setMovementReason("");
      setMessage("Stock movement created");
      await loadStockData();
      await onDataChanged();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Stock movement failed",
      );
    }
  }

  return (
    <section className="catalog-layout">
      {message ? <p className="form-success">{message}</p> : null}
      {error ? <p className="form-error">{error}</p> : null}

      <section className="metric-grid" aria-label="Stock metrics">
        <MetricCard label="Warehouses" value={warehouses.length} />
        <MetricCard label="Batches" value={batches.length} />
        <MetricCard label="Balances" value={inventory.length} />
        <MetricCard
          label="Units"
          value={inventory.reduce((total, item) => total + item.quantity, 0)}
        />
        <MetricCard label="Movements" value={movements.length} />
        <MetricCard
          label="Active products"
          value={products.filter((product) => product.isActive).length}
        />
      </section>

      <section className="form-grid stock-form-grid">
        {canManage ? (
          <>
            <form className="panel entity-form" onSubmit={handleCreateWarehouse}>
              <div className="panel-header">
                <h2>New warehouse</h2>
              </div>
              <label>
                Name
                <input
                  onChange={(event) => setWarehouseName(event.target.value)}
                  required
                  value={warehouseName}
                />
              </label>
              <label>
                Location
                <input
                  onChange={(event) => setWarehouseLocation(event.target.value)}
                  value={warehouseLocation}
                />
              </label>
              <button type="submit">Create warehouse</button>
            </form>

            <form className="panel entity-form" onSubmit={handleCreateBatch}>
              <div className="panel-header">
                <h2>New batch</h2>
              </div>
              <label>
                Product
                <select
                  onChange={(event) => setBatchProductId(event.target.value)}
                  required
                  value={batchProductId}
                >
                  <option value="">Select product</option>
                  {activeProducts.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.sku} - {product.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Batch number
                <input
                  onChange={(event) => setBatchNumber(event.target.value)}
                  required
                  value={batchNumber}
                />
              </label>
              <label className="wide-field">
                Expiration date
                <input
                  onChange={(event) => setBatchExpirationDate(event.target.value)}
                  type="date"
                  value={batchExpirationDate}
                />
              </label>
              <button type="submit">Create batch</button>
            </form>
          </>
        ) : null}

        <form className="panel entity-form" onSubmit={handleCreateMovement}>
          <div className="panel-header">
            <h2>New movement</h2>
          </div>
          <label>
            Type
            <select
              onChange={(event) =>
                setMovementType(event.target.value as "IN" | "OUT" | "ADJUSTMENT")
              }
              value={movementType}
            >
              <option value="IN">Entry</option>
              <option value="OUT">Exit</option>
              <option value="ADJUSTMENT">Adjustment</option>
            </select>
          </label>
          <label>
            Warehouse
            <select
              onChange={(event) => setMovementWarehouseId(event.target.value)}
              required
              value={movementWarehouseId}
            >
              <option value="">Select warehouse</option>
              {activeWarehouses.map((warehouse) => (
                <option key={warehouse.id} value={warehouse.id}>
                  {warehouse.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Product
            <select
              onChange={(event) => {
                setMovementProductId(event.target.value);
                const nextBatch = activeBatches.find(
                  (batch) => batch.product.id === event.target.value,
                );
                setMovementBatchId(nextBatch?.id ?? "");
              }}
              required
              value={movementProductId}
            >
              <option value="">Select product</option>
              {activeProducts.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.sku} - {product.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Batch
            <select
              onChange={(event) => setMovementBatchId(event.target.value)}
              required
              value={movementBatchId}
            >
              <option value="">Select batch</option>
              {filteredBatches.map((batch) => (
                <option key={batch.id} value={batch.id}>
                  {batch.batchNumber}
                </option>
              ))}
            </select>
          </label>
          <label>
            Quantity
            <input
              min={movementType === "ADJUSTMENT" ? 0 : 1}
              onChange={(event) => setMovementQuantity(Number(event.target.value))}
              required
              type="number"
              value={movementQuantity}
            />
          </label>
          <label>
            Reason
            <input
              onChange={(event) => setMovementReason(event.target.value)}
              value={movementReason}
            />
          </label>
          <button type="submit">Register movement</button>
        </form>
      </section>

      {isLoading ? <div className="loading-state">Loading stock data</div> : null}

      <section className="content-grid stock-content-grid">
        <article className="panel table-panel">
          <div className="panel-header">
            <h2>Inventory</h2>
          </div>
          <div className="data-table">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Batch</th>
                  <th>Warehouse</th>
                  <th>Quantity</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.product.name}</strong>
                      <span>{item.product.sku}</span>
                    </td>
                    <td>{item.batch.batchNumber}</td>
                    <td>{item.warehouse.name}</td>
                    <td>{item.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="panel table-panel">
          <div className="panel-header">
            <h2>Recent movements</h2>
          </div>
          <div className="data-table">
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Warehouse</th>
                  <th>Items</th>
                  <th>User</th>
                </tr>
              </thead>
              <tbody>
                {movements.slice(0, 8).map((movement) => (
                  <tr key={movement.id}>
                    <td>
                      <span className={`movement-type ${movement.type.toLowerCase()}`}>
                        {movement.type}
                      </span>
                    </td>
                    <td>{movement.warehouse.name}</td>
                    <td>{movement.items.length}</td>
                    <td>{movement.user.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="panel table-panel">
          <div className="panel-header">
            <h2>Warehouses</h2>
          </div>
          <div className="data-table">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Location</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {warehouses.map((warehouse) => (
                  <tr key={warehouse.id}>
                    <td>{warehouse.name}</td>
                    <td>{warehouse.location ?? "-"}</td>
                    <td>
                      <StatusPill isActive={warehouse.isActive} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="panel table-panel">
          <div className="panel-header">
            <h2>Batches</h2>
          </div>
          <div className="data-table">
            <table>
              <thead>
                <tr>
                  <th>Batch</th>
                  <th>Product</th>
                  <th>Expiration</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {batches.map((batch) => (
                  <tr key={batch.id}>
                    <td>{batch.batchNumber}</td>
                    <td>{batch.product.sku}</td>
                    <td>
                      {batch.expirationDate
                        ? new Date(batch.expirationDate).toLocaleDateString()
                        : "-"}
                    </td>
                    <td>
                      <StatusPill isActive={batch.isActive} />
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
