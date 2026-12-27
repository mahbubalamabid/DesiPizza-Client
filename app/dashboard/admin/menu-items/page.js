"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Search, Check, X, Trash2 } from "lucide-react";
import PrivateRoute from "../../../../components/PrivateRoute";
import DashboardShell from "../../../../components/dashboard/DashboardShell";
import StatusBadge from "../../../../components/dashboard/StatusBadge";
import ConfirmDialog from "../../../../components/dashboard/ConfirmDialog";
import { apiFetch } from "../../../../lib/api";
import { PIZZA_CATEGORIES, formatCurrency } from "../../../../lib/constants";

function AdminMenuItemsInner({ user }) {
  const [items, setItems] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let active = true;
    async function loadItems() {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        if (statusFilter !== "all") params.set("status", statusFilter);
        if (categoryFilter !== "all") params.set("category", categoryFilter);
        if (debouncedSearch) params.set("search", debouncedSearch);

        const data = await apiFetch(
          `/api/menu-items/admin/all?${params.toString()}`
        );
        if (active) setItems(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) setError(err.message || "Could not load menu items.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadItems();
    return () => {
      active = false;
    };
  }, [statusFilter, categoryFilter, debouncedSearch]);

  const handleStatusChange = async (itemId, status) => {
    try {
      const res = await apiFetch(`/api/menu-items/admin/${itemId}/status`, {
        method: "PATCH",
        body: { status },
      });
      toast.success(res.message || `Item marked as ${status}.`);
      setItems((prev) =>
        prev.map((it) => (it._id === itemId ? res.item : it))
      );
    } catch (err) {
      toast.error(err.message || "Could not update item status.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await apiFetch(`/api/menu-items/admin/${deleteTarget._id}`, {
        method: "DELETE",
      });
      toast.success(res.message || "Item removed.");
      setItems((prev) => prev.filter((it) => it._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message || "Could not delete item.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardShell
      user={user}
      title="Manage Menu Items"
      subtitle="Review pending submissions, approve or reject dishes, and moderate listings"
    >
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-base-content/50"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search items or vendors..."
            className="input input-bordered w-full pl-10 text-sm"
          />
        </div>

        <select
          aria-label="Filter by approval status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="select select-bordered w-full text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending Review</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="inactive">Inactive</option>
        </select>

        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="select select-bordered w-full text-sm"
        >
          <option value="all">All Categories</option>
          {PIZZA_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-24 animate-pulse rounded-2xl bg-base-300" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-300 bg-red-50/60 p-6 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-base-300 bg-base-100 p-10 text-center dark:border-[#332925] dark:bg-[#1c1614]">
          <p className="font-semibold text-base-content">
            No matching menu items found.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100 shadow-xs dark:border-[#332925] dark:bg-[#1c1614]">
          <table className="table w-full">
            <thead>
              <tr className="border-b border-base-300 text-xs uppercase dark:border-[#332925]">
                <th>Item</th>
                <th>Vendor</th>
                <th>Category</th>
                <th>Price</th>
                <th>Status</th>
                <th className="text-right">Moderation</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr
                  key={item._id}
                  className="border-b border-base-300/60 last:border-0 dark:border-[#332925]/60"
                >
                  <td>
                    <div className="flex items-center gap-3">
                      <img
                        src={item.images?.[0] || "/images/pizza-fallback.jpg"}
                        alt={item.itemName}
                        className="block h-12 w-12 shrink-0 rounded-xl object-cover object-center"
                      />
                      <div>
                        <p className="font-semibold text-base-content">
                          {item.itemName}
                        </p>
                        <p className="text-xs text-base-content/65">
                          {item.location}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <p className="text-sm font-medium">
                      {item.vendorBusinessName || item.vendorName}
                    </p>
                    <p className="text-xs text-base-content/65">
                      {item.vendorEmail}
                    </p>
                  </td>
                  <td className="text-sm">{item.category}</td>
                  <td className="font-semibold text-red-600 dark:text-red-400">
                    {formatCurrency(item.price)}
                  </td>
                  <td>
                    <StatusBadge status={item.status} />
                  </td>
                  <td>
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {item.status !== "approved" && (
                        <button
                          type="button"
                          onClick={() =>
                            handleStatusChange(item._id, "approved")
                          }
                          className="btn btn-xs border-0 bg-emerald-600 text-white hover:bg-emerald-700"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Approve</span>
                        </button>
                      )}
                      {item.status !== "rejected" && (
                        <button
                          type="button"
                          onClick={() =>
                            handleStatusChange(item._id, "rejected")
                          }
                          className="btn btn-xs btn-outline border-amber-500 text-amber-700 hover:bg-amber-500 hover:text-white dark:text-amber-300"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Reject</span>
                        </button>
                      )}
                      {item.status === "approved" && (
                        <button
                          type="button"
                          onClick={() =>
                            handleStatusChange(item._id, "inactive")
                          }
                          className="btn btn-xs btn-outline border-base-300"
                        >
                          Set Inactive
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="btn btn-xs border-0 bg-red-600 text-white hover:bg-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Menu Item?"
        description={`Are you sure you want to permanently remove "${deleteTarget?.itemName}" from ${deleteTarget?.vendorBusinessName || deleteTarget?.vendorName}?`}
        confirmLabel="Delete Item"
        destructive
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </DashboardShell>
  );
}

export default function AdminMenuItemsPage() {
  return (
    <PrivateRoute allowedRoles={["admin"]}>
      {(user) => <AdminMenuItemsInner user={user} />}
    </PrivateRoute>
  );
}
