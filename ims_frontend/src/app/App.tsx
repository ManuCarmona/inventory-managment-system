import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  Navigate,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { getCurrentUser, login } from "../features/auth/authApi";
import { CatalogView } from "../features/catalog/CatalogView";
import { getDashboard } from "../features/dashboard/dashboardApi";
import { DashboardView } from "../features/dashboard/DashboardView";
import { StockView } from "../features/stock/StockView";
import { UsersView } from "../features/users/UsersView";
import type { AuthUser, Dashboard } from "../types/api";

const TOKEN_STORAGE_KEY = "ims_token";

export function App() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [user, setUser] = useState<AuthUser | null>(null);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [email, setEmail] = useState("admin@ims.local");
  const [password, setPassword] = useState("Admin123!");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const canViewUsers = user ? ["ADMIN", "MANAGER"].includes(user.role) : false;

  useEffect(() => {
    if (!token) {
      return;
    }

    setIsLoading(true);
    Promise.all([getCurrentUser(token), getDashboard(token)])
      .then(([currentUser, dashboardResponse]) => {
        setUser(currentUser.user);
        setDashboard(dashboardResponse.dashboard);
        setError("");
      })
      .catch((requestError: Error) => {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        setToken(null);
        setUser(null);
        setDashboard(null);
        setError(requestError.message);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [token]);

  async function refreshDashboard() {
    if (!token) {
      return;
    }

    const dashboardResponse = await getDashboard(token);
    setDashboard(dashboardResponse.dashboard);
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await login(email, password);
      localStorage.setItem(TOKEN_STORAGE_KEY, response.token);
      setToken(response.token);
      setUser(response.user);
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Login failed",
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
    setDashboard(null);
    setError("");
    navigate("/dashboard", { replace: true });
  }

  if (!token) {
    return (
      <main className="auth-shell">
        <section className="auth-panel" aria-labelledby="login-title">
          <div className="brand-mark">IMS</div>
          <h1 id="login-title">Inventory Management System</h1>
          <form className="login-form" onSubmit={handleLogin}>
            <label>
              Email
              <input
                autoComplete="email"
                name="email"
                onChange={(event) => setEmail(event.target.value)}
                type="email"
                value={email}
              />
            </label>
            <label>
              Password
              <input
                autoComplete="current-password"
                name="password"
                onChange={(event) => setPassword(event.target.value)}
                type="password"
                value={password}
              />
            </label>
            {error ? <p className="form-error">{error}</p> : null}
            <button disabled={isLoading} type="submit">
              {isLoading ? "Signing in" : "Sign in"}
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand-row">
          <div className="brand-mark">IMS</div>
          <div>
            <strong>Inventory</strong>
            <span>Management</span>
          </div>
        </div>
        <nav className="nav-list" aria-label="Main navigation">
          <NavLink to="/dashboard">
            Dashboard
          </NavLink>
          <NavLink to="/catalog">
            Catalog
          </NavLink>
          <NavLink to="/stock">
            Stock
          </NavLink>
          {canViewUsers ? (
            <NavLink to="/users">
              Users
            </NavLink>
          ) : (
            <span className="disabled-nav-item">Users</span>
          )}
        </nav>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <h1>{getViewTitle(location.pathname)}</h1>
            <p>{user ? `${user.name} - ${user.role}` : "Loading session"}</p>
          </div>
          <button className="secondary-button" onClick={handleLogout} type="button">
            Log out
          </button>
        </header>

        {error ? <p className="form-error">{error}</p> : null}

        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route
            path="/dashboard"
            element={<DashboardView dashboard={dashboard} isLoading={isLoading} />}
          />
          <Route
            path="/catalog"
            element={
              user ? (
                <CatalogView
                  canManage={["ADMIN", "MANAGER"].includes(user.role)}
                  onDataChanged={refreshDashboard}
                  token={token}
                />
              ) : null
            }
          />
          <Route
            path="/stock"
            element={
              user ? (
                <StockView
                  canManage={["ADMIN", "MANAGER"].includes(user.role)}
                  onDataChanged={refreshDashboard}
                  token={token}
                />
              ) : null
            }
          />
          <Route
            path="/users"
            element={
              user ? (
                canViewUsers ? (
                  <UsersView currentUser={user} token={token} />
                ) : (
                  <Navigate to="/dashboard" replace />
                )
              ) : (
                <div className="loading-state">Loading session</div>
              )
            }
          />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </section>
    </main>
  );
}

function getViewTitle(pathname: string) {
  if (pathname.startsWith("/catalog")) {
    return "Catalog";
  }

  if (pathname.startsWith("/stock")) {
    return "Stock";
  }

  if (pathname.startsWith("/users")) {
    return "Users";
  }

  return "Dashboard";
}
