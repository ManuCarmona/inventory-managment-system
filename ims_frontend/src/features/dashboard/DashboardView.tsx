import { useMemo } from "react";

import { MetricCard } from "../../components/MetricCard";
import type { Dashboard } from "../../types/api";

type DashboardViewProps = {
  dashboard: Dashboard | null;
  isLoading: boolean;
};

export function DashboardView({ dashboard, isLoading }: DashboardViewProps) {
  const maxCategoryStock = useMemo(() => {
    if (!dashboard?.stockByCategory.length) {
      return 1;
    }

    return Math.max(...dashboard.stockByCategory.map((item) => item.quantity));
  }, [dashboard]);

  if (isLoading && !dashboard) {
    return <div className="loading-state">Loading dashboard</div>;
  }

  if (!dashboard) {
    return <div className="empty-state">No dashboard data available</div>;
  }

  return (
    <>
      <section className="metric-grid" aria-label="Inventory metrics">
        <MetricCard label="Products" value={dashboard.summary.activeProducts} />
        <MetricCard label="Categories" value={dashboard.summary.activeCategories} />
        <MetricCard label="Warehouses" value={dashboard.summary.activeWarehouses} />
        <MetricCard label="Stock units" value={dashboard.summary.totalStockUnits} />
        <MetricCard
          label="Low stock"
          tone="warning"
          value={dashboard.summary.lowStockProducts}
        />
        <MetricCard label="Recent moves" value={dashboard.summary.recentMovements} />
      </section>

      <section className="content-grid">
        <article className="panel">
          <div className="panel-header">
            <h2>Stock by category</h2>
          </div>
          <div className="bar-list">
            {dashboard.stockByCategory.map((item) => (
              <div className="bar-row" key={item.categoryId}>
                <span>{item.categoryName}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${Math.max(8, (item.quantity / maxCategoryStock) * 100)}%`,
                    }}
                  />
                </div>
                <strong>{item.quantity}</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <div className="panel-header">
            <h2>Recent movements</h2>
          </div>
          <div className="movement-list">
            {dashboard.recentMovements.map((movement) => (
              <div className="movement-row" key={movement.id}>
                <span className={`movement-type ${movement.type.toLowerCase()}`}>
                  {movement.type}
                </span>
                <div>
                  <strong>{movement.warehouse.name}</strong>
                  <p>
                    {movement.items.length} item
                    {movement.items.length === 1 ? "" : "s"} - {movement.user.name}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <div className="panel-header">
            <h2>Stock by warehouse</h2>
          </div>
          <div className="warehouse-list">
            {dashboard.stockByWarehouse.map((item) => (
              <div className="warehouse-row" key={item.warehouseId}>
                <span>{item.warehouseName}</span>
                <strong>{item.quantity}</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <div className="panel-header">
            <h2>Low stock</h2>
          </div>
          {dashboard.lowStockProducts.length ? (
            <div className="warehouse-list">
              {dashboard.lowStockProducts.map((product) => (
                <div className="warehouse-row" key={product.productId}>
                  <span>{product.sku}</span>
                  <strong>
                    {product.quantity}/{product.minStock}
                  </strong>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">No low-stock products</div>
          )}
        </article>
      </section>
    </>
  );
}
