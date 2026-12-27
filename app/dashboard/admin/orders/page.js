"use client";

import { useEffect, useState } from "react";
import PrivateRoute from "../../../../components/PrivateRoute";
import DashboardShell from "../../../../components/dashboard/DashboardShell";
import StatusBadge from "../../../../components/dashboard/StatusBadge";
import { apiFetch } from "../../../../lib/api";
import { formatCurrency, formatDate } from "../../../../lib/constants";

function AdminOrdersInner({ user }) {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadOrders() {
      setLoading(true);
      setError("");
      try {
        const query =
          statusFilter !== "all"
            ? `?status=${encodeURIComponent(statusFilter)}`
            : "";
        const data = await apiFetch(`/api/orders/admin${query}`);
        if (active) setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) setError(err.message || "Could not load orders.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadOrders();
    return () => {
      active = false;
    };
  }, [statusFilter]);

  return (
    <DashboardShell
      user={user}
      title="All Marketplace Orders"
      subtitle="Monitor customer pizza orders across all restaurants"
    >
      <div className="mb-6 flex justify-end">
        <select
          aria-label="Filter orders by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="select select-bordered w-full text-sm sm:w-52"
        >
          <option value="all">All Order Statuses</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
          <option value="cancelled">Cancelled</option>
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
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-base-300 bg-base-100 p-10 text-center dark:border-[#332925] dark:bg-[#1c1614]">
          <p className="font-semibold text-base-content">No orders found.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100 shadow-xs dark:border-[#332925] dark:bg-[#1c1614]">
          <table className="table w-full">
            <thead>
              <tr className="border-b border-base-300 text-xs uppercase dark:border-[#332925]">
                <th>Item</th>
                <th>Customer</th>
                <th>Vendor</th>
                <th>Delivery Date</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order._id}
                  className="border-b border-base-300/60 last:border-0 dark:border-[#332925]/60"
                >
                  <td>
                    <p className="font-semibold">{order.itemNameSnapshot}</p>
                    <p className="text-xs text-base-content/65">
                      Qty: {order.quantity || 1}
                    </p>
                  </td>
                  <td>
                    <p className="text-sm">{order.customerName}</p>
                    <p className="text-xs text-base-content/65">
                      {order.customerEmail}
                    </p>
                  </td>
                  <td className="text-sm">
                    {order.vendorBusinessName || order.vendorName}
                  </td>
                  <td className="text-xs">{formatDate(order.deliveryDate)}</td>
                  <td className="font-semibold text-red-600 dark:text-red-400">
                    {formatCurrency(order.totalAmount)}
                  </td>
                  <td>
                    <StatusBadge status={order.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardShell>
  );
}

export default function AdminOrdersPage() {
  return (
    <PrivateRoute allowedRoles={["admin"]}>
      {(user) => <AdminOrdersInner user={user} />}
    </PrivateRoute>
  );
}
