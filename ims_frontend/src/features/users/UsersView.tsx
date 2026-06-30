import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { MetricCard } from "../../components/MetricCard";
import { StatusPill } from "../../components/StatusPill";
import type { AuthUser, User, UserRole } from "../../types/api";
import {
  createUser,
  deactivateUser,
  listUsers,
  updateUser,
} from "./usersApi";

type UsersViewProps = {
  currentUser: AuthUser;
  token: string;
};

export function UsersView({ currentUser, token }: UsersViewProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("OPERATOR");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const canAdmin = currentUser.role === "ADMIN";
  const activeUsers = users.filter((user) => user.isActive).length;

  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function loadUsers() {
    setIsLoading(true);
    setError("");

    try {
      const response = await listUsers(token);
      setUsers(response.users);
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Users load failed",
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCreateUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      await createUser(token, {
        name,
        email,
        password,
        role,
      });
      setName("");
      setEmail("");
      setPassword("");
      setRole("OPERATOR");
      setMessage("User created");
      await loadUsers();
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "User creation failed",
      );
    }
  }

  async function handleChangeUserStatus(user: User, isActive: boolean) {
    setMessage("");
    setError("");

    try {
      if (isActive) {
        await updateUser(token, user.id, { isActive: true });
        setMessage("User activated");
      } else {
        await deactivateUser(token, user.id);
        setMessage("User deactivated");
      }

      await loadUsers();
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "User update failed",
      );
    }
  }

  return (
    <section className="catalog-layout">
      {message ? <p className="form-success">{message}</p> : null}
      {error ? <p className="form-error">{error}</p> : null}

      <section className="metric-grid" aria-label="User metrics">
        <MetricCard label="Users" value={users.length} />
        <MetricCard label="Active users" value={activeUsers} />
        <MetricCard
          label="Admins"
          value={users.filter((user) => user.role.name === "ADMIN").length}
        />
        <MetricCard
          label="Managers"
          value={users.filter((user) => user.role.name === "MANAGER").length}
        />
        <MetricCard
          label="Operators"
          value={users.filter((user) => user.role.name === "OPERATOR").length}
        />
        <MetricCard label="Inactive" value={users.length - activeUsers} />
      </section>

      <section className={canAdmin ? "users-layout" : "users-layout read-only"}>
        {canAdmin ? (
          <form className="panel entity-form" onSubmit={handleCreateUser}>
            <div className="panel-header">
              <h2>New user</h2>
            </div>
            <label>
              Name
              <input
                onChange={(event) => setName(event.target.value)}
                required
                value={name}
              />
            </label>
            <label>
              Email
              <input
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
            </label>
            <label>
              Password
              <input
                minLength={8}
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </label>
            <label>
              Role
              <select
                onChange={(event) => setRole(event.target.value as UserRole)}
                value={role}
              >
                <option value="OPERATOR">Operator</option>
                <option value="MANAGER">Manager</option>
                <option value="ADMIN">Admin</option>
              </select>
            </label>
            <button type="submit">Create user</button>
          </form>
        ) : null}

        <article className="panel table-panel users-table-panel">
          <div className="panel-header">
            <h2>Team users</h2>
          </div>

          {isLoading ? <div className="loading-state">Loading users</div> : null}

          <div className="data-table">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const isCurrentUser = user.id === currentUser.id;

                  return (
                    <tr key={user.id}>
                      <td>
                        <strong>{user.name}</strong>
                        <span>{user.email}</span>
                      </td>
                      <td>{formatRole(user.role.name)}</td>
                      <td>
                        <StatusPill isActive={user.isActive} />
                      </td>
                      <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td>
                        {canAdmin && !isCurrentUser ? (
                          user.isActive ? (
                            <button
                              className="text-button danger"
                              onClick={() => handleChangeUserStatus(user, false)}
                              type="button"
                            >
                              Deactivate
                            </button>
                          ) : (
                            <button
                              className="text-button"
                              onClick={() => handleChangeUserStatus(user, true)}
                              type="button"
                            >
                              Activate
                            </button>
                          )
                        ) : (
                          <span className="muted">
                            {isCurrentUser ? "Current user" : "-"}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </article>
      </section>
    </section>
  );
}

function formatRole(role: UserRole) {
  if (role === "ADMIN") {
    return "Admin";
  }

  if (role === "MANAGER") {
    return "Manager";
  }

  return "Operator";
}
