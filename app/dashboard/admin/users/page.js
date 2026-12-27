"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Search, Eye, ShieldBan, ShieldCheck, Crown, X } from "lucide-react";
import PrivateRoute from "../../../../components/PrivateRoute";
import DashboardShell from "../../../../components/dashboard/DashboardShell";
import ConfirmDialog from "../../../../components/dashboard/ConfirmDialog";
import { apiFetch } from "../../../../lib/api";
import { formatDate } from "../../../../lib/constants";

function AdminUsersInner({ user }) {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewUser, setViewUser] = useState(null);
  const [blockTarget, setBlockTarget] = useState(null);
  const [updatingBlock, setUpdatingBlock] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let active = true;
    async function loadUsers() {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        if (roleFilter !== "all") params.set("role", roleFilter);
        if (debouncedSearch) params.set("search", debouncedSearch);
        const data = await apiFetch(`/api/users/admin/users?${params.toString()}`);
        if (active) setUsers(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) setError(err.message || "Could not load users.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadUsers();
    return () => {
      active = false;
    };
  }, [roleFilter, debouncedSearch]);

  const handleConfirmBlockToggle = async () => {
    if (!blockTarget) return;
    const nextBlocked = !blockTarget.isBlocked;
    setUpdatingBlock(true);
    try {
      const res = await apiFetch(`/api/users/admin/users/${blockTarget.id}/block`, {
        method: "PATCH",
        body: { isBlocked: nextBlocked },
      });
      toast.success(res.message || "User status updated.");
      setUsers((prev) =>
        prev.map((u) => (u.id === blockTarget.id ? res.user : u))
      );
      setBlockTarget(null);
    } catch (err) {
      toast.error(err.message || "Could not update user status.");
    } finally {
      setUpdatingBlock(false);
    }
  };

  return (
    <DashboardShell
      user={user}
      title="Manage Users"
      subtitle="Search registered users, inspect roles, and block or unblock accounts"
    >
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-base-content/50"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or restaurant..."
            className="input input-bordered w-full pl-10 text-sm"
          />
        </div>

        <select
          aria-label="Filter users by role"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="select select-bordered w-full text-sm sm:w-48"
        >
          <option value="all">All Roles</option>
          <option value="customer">Customers</option>
          <option value="vendor">Vendors</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-20 animate-pulse rounded-2xl bg-base-300" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-300 bg-red-50/60 p-6 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      ) : users.length === 0 ? (
        <div className="rounded-2xl border border-base-300 bg-base-100 p-10 text-center dark:border-[#332925] dark:bg-[#1c1614]">
          <p className="font-semibold text-base-content">No matching users found.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100 shadow-xs dark:border-[#332925] dark:bg-[#1c1614]">
          <table className="table w-full">
            <thead>
              <tr className="border-b border-base-300 text-xs uppercase dark:border-[#332925]">
                <th>User</th>
                <th>Role</th>
                <th>Plan</th>
                <th>Status</th>
                <th>Joined</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr
                  key={u.id}
                  className="border-b border-base-300/60 last:border-0 dark:border-[#332925]/60"
                >
                  <td>
                    <div className="flex items-center gap-3">
                      {u.image ? (
                        <img
                          src={u.image}
                          alt={u.name}
                          className="h-10 w-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-xs font-bold text-red-700 dark:bg-red-950 dark:text-red-200">
                          {(u.name || "U").charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-base-content">
                          {u.name}
                        </p>
                        <p className="text-xs text-base-content/65">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="rounded-full bg-base-200 px-2.5 py-0.5 text-xs font-semibold capitalize dark:bg-[#2a211e]">
                      {u.role}
                    </span>
                  </td>
                  <td>
                    {u.role === "vendor" ? (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          u.subscriptionPlan === "premium"
                            ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200"
                            : "bg-base-200 text-base-content/75 dark:bg-[#2a211e]"
                        }`}
                      >
                        {u.subscriptionPlan === "premium" && (
                          <Crown className="h-3 w-3" aria-hidden="true" />
                        )}
                        {u.subscriptionPlan}
                      </span>
                    ) : (
                      <span className="text-xs text-base-content/50">—</span>
                    )}
                  </td>
                  <td>
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        u.isBlocked
                          ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                          : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                      }`}
                    >
                      {u.isBlocked ? "Blocked" : "Active"}
                    </span>
                  </td>
                  <td className="text-xs text-base-content/70">
                    {formatDate(u.createdAt)}
                  </td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setViewUser(u)}
                        className="btn btn-xs btn-outline border-base-300"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Details</span>
                      </button>
                      {u.role !== "admin" && (
                        <button
                          type="button"
                          onClick={() => setBlockTarget(u)}
                          className={`btn btn-xs border-0 text-white ${
                            u.isBlocked
                              ? "bg-emerald-600 hover:bg-emerald-700"
                              : "bg-red-600 hover:bg-red-700"
                          }`}
                        >
                          {u.isBlocked ? (
                            <>
                              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Unblock</span>
                            </>
                          ) : (
                            <>
                              <ShieldBan className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Block</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {viewUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-base-300 bg-base-100 p-6 shadow-2xl dark:border-[#332925] dark:bg-[#1c1614]">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-base-content">
                User Account Details
              </h3>
              <button
                type="button"
                onClick={() => setViewUser(null)}
                className="btn btn-ghost btn-xs btn-circle"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2.5 text-sm">
              <p>
                <strong>Name:</strong> {viewUser.name}
              </p>
              <p>
                <strong>Email:</strong> {viewUser.email}
              </p>
              <p>
                <strong>Role:</strong>{" "}
                <span className="capitalize">{viewUser.role}</span>
              </p>
              {viewUser.businessName && (
                <p>
                  <strong>Business Name:</strong> {viewUser.businessName}
                </p>
              )}
              {viewUser.role === "vendor" && (
                <p>
                  <strong>Subscription Plan:</strong>{" "}
                  <span className="capitalize">{viewUser.subscriptionPlan}</span>
                </p>
              )}
              <p>
                <strong>Account Status:</strong>{" "}
                {viewUser.isBlocked ? "Blocked" : "Active"}
              </p>
              <p>
                <strong>Registered:</strong> {formatDate(viewUser.createdAt)}
              </p>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setViewUser(null)}
                className="btn btn-sm border-0 bg-red-600 text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(blockTarget)}
        title={
          blockTarget?.isBlocked ? "Unblock User Account?" : "Block User Account?"
        }
        description={
          blockTarget?.isBlocked
            ? `Allow ${blockTarget?.name} (${blockTarget?.email}) to access protected DesiPizza features again?`
            : `Blocking ${blockTarget?.name} (${blockTarget?.email}) will immediately prevent them from accessing protected dashboard, menu, and order APIs.`
        }
        confirmLabel={blockTarget?.isBlocked ? "Unblock User" : "Block User"}
        destructive={!blockTarget?.isBlocked}
        loading={updatingBlock}
        onConfirm={handleConfirmBlockToggle}
        onClose={() => setBlockTarget(null)}
      />
    </DashboardShell>
  );
}

export default function AdminUsersPage() {
  return (
    <PrivateRoute allowedRoles={["admin"]}>
      {(user) => <AdminUsersInner user={user} />}
    </PrivateRoute>
  );
}
