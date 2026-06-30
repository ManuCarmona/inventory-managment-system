export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export type UserRole = "ADMIN" | "MANAGER" | "OPERATOR";

export type User = {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  role: {
    id: string;
    name: UserRole;
    description: string | null;
  };
};

export type LoginResponse = {
  token: string;
  user: AuthUser;
};

export type DashboardSummary = {
  activeProducts: number;
  activeCategories: number;
  activeWarehouses: number;
  totalStockUnits: number;
  lowStockProducts: number;
  recentMovements: number;
};

export type LowStockProduct = {
  productId: string;
  sku: string;
  name: string;
  minStock: number;
  quantity: number;
};

export type StockByCategory = {
  categoryId: string;
  categoryName: string;
  quantity: number;
};

export type StockByWarehouse = {
  warehouseId: string;
  warehouseName: string;
  quantity: number;
};

export type RecentMovement = {
  id: string;
  type: "IN" | "OUT" | "ADJUSTMENT";
  reason: string | null;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
  warehouse: {
    id: string;
    name: string;
  };
  items: Array<{
    quantity: number;
    product: {
      id: string;
      sku: string;
      name: string;
    };
    batch: {
      id: string;
      batchNumber: string;
    };
  }>;
};

export type Dashboard = {
  summary: DashboardSummary;
  lowStockProducts: LowStockProduct[];
  stockByCategory: StockByCategory[];
  stockByWarehouse: StockByWarehouse[];
  recentMovements: RecentMovement[];
};

export type Category = {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Product = {
  id: string;
  sku: string;
  name: string;
  description: string | null;
  minStock: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  category: {
    id: string;
    name: string;
    isActive: boolean;
  };
};

export type Warehouse = {
  id: string;
  name: string;
  location: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Batch = {
  id: string;
  batchNumber: string;
  expirationDate: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  product: {
    id: string;
    sku: string;
    name: string;
    isActive: boolean;
  };
};

export type InventoryBalance = {
  id: string;
  quantity: number;
  updatedAt: string;
  product: {
    id: string;
    sku: string;
    name: string;
    minStock: number;
    isActive: boolean;
  };
  batch: {
    id: string;
    batchNumber: string;
    expirationDate: string | null;
    isActive: boolean;
  };
  warehouse: {
    id: string;
    name: string;
    isActive: boolean;
  };
};

export type StockMovement = RecentMovement;
