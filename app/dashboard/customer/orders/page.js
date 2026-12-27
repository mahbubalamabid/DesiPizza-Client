"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Eye, XCircle, Clock } from "lucide-react";
import PrivateRoute from "../../../../components/PrivateRoute";
import DashboardShell from "../../../../components/dashboard/DashboardShell";
import StatusBadge from "../../../../components/dashboard/StatusBadge";
import ConfirmDialog from "../../../../components/dashboard/ConfirmDialog";
import { apiFetch } from "../../../../lib/api";
import { formatCurrency, formatDate } from "../../../../lib/constants";

function CustomerOrdersInner({ user }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    let active = true;
    async function fetchOrders() {
      try {
        const data = await apiFetch("/api/orders/my-orders");
        if (active) setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) setError(err.message || "Could not load your orders.");
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchOrders();
    return () => {
      active = false;
    };
  }, []);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const res = await apiFetch(`/api/orders/${cancelTarget._id}/cancel`, {
        method: "PATCH",
      });
      toast.success(res.message || "Order cancelled.");
      setOrders((prev) =>
        prev.map((o) =>
          o._id === cancelTarget._id ? { ...o, status: "cancelled" } : o
        )
      );
      setCancelTarget(null);
    } catch (err) {
      toast.error(err.message || "Could not cancel order.");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <DashboardShell
      user={user}
      title="My Orders"
      subtitle="View order details, timeline updates, and cancel pending requests"
    >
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
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-base-300 bg-base-100 p-10 text-center dark:border-[#332925] dark:bg-[#1c1614]">
          <p className="font-display text-xl font-bold text-base-content">
            No Orders Yet
          </p>
          <p className="mt-2 text-sm text-base-content/75">
            Explore our menu to order your first wood-fired pizza.
          </p>
          <Link
            href="/menu"
            className="btn btn-sm mt-5 border-0 bg-gradient-to-r from-red-600 to-orange-600 text-white"
          >
            Browse Menu
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100 shadow-xs dark:border-[#332925] dark:bg-[#1c1614]">
          <table className="table w-full">
            <thead>
              <tr className="border-b border-base-300 text-xs uppercase dark:border-[#332925]">
                <th>Item</th>
                <th>Vendor</th>
                <th>Delivery Date</th>
                <th>Delivery Address</th>
                <th>Total</th>
                <th>Requested</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order._id}
                  className="border-b border-base-300/60 last:border-0 dark:border-[#332925]/60"
                >
                  <td>
                    <div className="flex items-center gap-3">
                      <img
                        src={order.itemImageSnapshot || "/images/pizza-fallback.jpg"}
                        alt={order.itemNameSnapshot}
                        className="h-11 w-11 rounded-xl object-cover"
                      />
                      <div>
                        <p className="font-semibold text-base-content">
                          {order.itemNameSnapshot}
                        </p>
                        <p className="text-xs text-base-content/65">
                          Qty: {order.quantity || 1}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="text-sm">
                    {order.vendorBusinessName || order.vendorName}
                  </td>
                  <td className="text-sm">{formatDate(order.deliveryDate)}</td>
                  <td className="max-w-[200px] truncate text-sm">
                    {order.deliveryAddress}
                  </td>
                  <td className="font-semibold text-red-600 dark:text-red-400">
                    {formatCurrency(order.totalAmount)}
                  </td>
                  <td className="text-xs text-base-content/70">
                    {formatDate(order.createdAt)}
                  </td>
                  <td>
                    <StatusBadge status={order.status} />
                  </td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="btn btn-xs btn-outline border-base-300"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Timeline</span>
                      </button>
                      {order.status === "pending" && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(order)}
                          className="btn btn-xs border-0 bg-red-600 text-white hover:bg-red-700"
                        >
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Cancel</span>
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

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl border border-base-300 bg-base-100 p-6 shadow-2xl dark:border-[#332925] dark:bg-[#1c1614]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-bold text-base-content">
                  Order Details &amp; Timeline
                </h3>
                <p className="text-xs text-base-content/65">
                  {selectedOrder.itemNameSnapshot} &bull;{" "}
                  {formatCurrency(selectedOrder.totalAmount)}
                </p>
              </div>
              <StatusBadge status={selectedOrder.status} />
            </div>

            <div className="mt-4 space-y-2 rounded-2xl border border-base-300 bg-base-200/50 p-4 text-sm dark:border-[#332925]">
              <p>
                <strong>Vendor:</strong>{" "}
                {selectedOrder.vendorBusinessName || selectedOrder.vendorName}
              </p>
              <p>
                <strong>Delivery Date:</strong>{" "}
                {formatDate(selectedOrder.deliveryDate)}
              </p>
              <p>
                <strong>Delivery Address:</strong>{" "}
                {selectedOrder.deliveryAddress}
              </p>
              {selectedOrder.message && (
                <p>
                  <strong>Instructions:</strong> {selectedOrder.message}
                </p>
              )}
            </div>

            <div className="mt-5">
              <h4 className="mb-3 text-sm font-bold text-base-content">
                Order Status Timeline
              </h4>
              <ol className="space-y-3 border-l-2 border-red-300 pl-4 dark:border-red-800">
                {(selectedOrder.statusHistory || [
                  {
                    status: selectedOrder.status,
                    note: "Current order status",
                    at: selectedOrder.updatedAt || selectedOrder.createdAt,
                  },
                ]).map((step, idx) => (
                  <li key={idx} className="relative text-sm">
                    <span className="flex items-center gap-2 font-semibold capitalize text-base-content">
                      <Clock className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
                      {step.status}
                    </span>
                    <p className="text-xs text-base-content/70">{step.note}</p>
                    <p className="text-[11px] text-base-content/55">
                      {new Date(step.at).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="btn btn-sm border-0 bg-red-600 text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Pending Order?"
        description={`Are you sure you want to cancel your order for "${cancelTarget?.itemNameSnapshot}" scheduled on ${cancelTarget?.deliveryDate}?`}
        confirmLabel="Yes, Cancel Order"
        destructive
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onClose={() => setCancelTarget(null)}
      />
    </DashboardShell>
  );
}

export default function CustomerOrdersPage() {
  return (
    <PrivateRoute allowedRoles={["customer"]}>
      {(user) => <CustomerOrdersInner user={user} />}
    </PrivateRoute>
  );
}
