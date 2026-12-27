"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Check, X } from "lucide-react";
import PrivateRoute from "../../../../components/PrivateRoute";
import DashboardShell from "../../../../components/dashboard/DashboardShell";
import StatusBadge from "../../../../components/dashboard/StatusBadge";
import ConfirmDialog from "../../../../components/dashboard/ConfirmDialog";
import { apiFetch } from "../../../../lib/api";
import { formatCurrency, formatDate } from "../../../../lib/constants";

function VendorOrdersInner({ user }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionTarget, setActionTarget] = useState(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadOrders() {
      try {
        const data = await apiFetch("/api/orders/vendor");
        if (active) setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) setError(err.message || "Could not load customer orders.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadOrders();
    return () => {
      active = false;
    };
  }, []);

  const handleConfirmAction = async () => {
    if (!actionTarget) return;
    const { order, nextStatus } = actionTarget;
    setUpdating(true);
    try {
      const res = await apiFetch(`/api/orders/${order._id}/status`, {
        method: "PATCH",
        body: { status: nextStatus },
      });
      toast.success(res.message || `Order ${nextStatus}!`);
      setOrders((prev) =>
        prev.map((o) =>
          o._id === order._id ? { ...o, status: nextStatus } : o
        )
      );
      setActionTarget(null);
    } catch (err) {
      toast.error(err.message || "Could not update order status.");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <DashboardShell
      user={user}
      title="Customer Orders"
      subtitle="Accept or reject incoming pizza delivery requests"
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
            No Customer Orders Yet
          </p>
          <p className="mt-2 text-sm text-base-content/75">
            Orders placed for your approved menu items will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100 shadow-xs dark:border-[#332925] dark:bg-[#1c1614]">
          <table className="table w-full">
            <thead>
              <tr className="border-b border-base-300 text-xs uppercase dark:border-[#332925]">
                <th>Item</th>
                <th>Customer</th>
                <th>Delivery Info</th>
                <th>Message</th>
                <th>Total</th>
                <th>Status</th>
                <th className="text-right">Decision</th>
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
                  <td>
                    <p className="text-sm font-medium">{order.customerName}</p>
                    <p className="text-xs text-base-content/65">
                      {order.customerEmail}
                    </p>
                  </td>
                  <td>
                    <p className="text-xs font-semibold">
                      {formatDate(order.deliveryDate)}
                    </p>
                    <p className="max-w-[190px] truncate text-xs text-base-content/70">
                      {order.deliveryAddress}
                    </p>
                  </td>
                  <td className="max-w-[160px] truncate text-xs text-base-content/75">
                    {order.message || "—"}
                  </td>
                  <td className="font-semibold text-red-600 dark:text-red-400">
                    {formatCurrency(order.totalAmount)}
                  </td>
                  <td>
                    <StatusBadge status={order.status} />
                  </td>
                  <td>
                    {order.status === "pending" ? (
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setActionTarget({ order, nextStatus: "accepted" })
                          }
                          className="btn btn-xs border-0 bg-emerald-600 text-white hover:bg-emerald-700"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Accept</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActionTarget({ order, nextStatus: "rejected" })
                          }
                          className="btn btn-xs border-0 bg-red-600 text-white hover:bg-red-700"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Reject</span>
                        </button>
                      </div>
                    ) : (
                      <span className="block text-right text-xs text-base-content/55">
                        Finalized
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(actionTarget)}
        title={
          actionTarget?.nextStatus === "accepted"
            ? "Accept Customer Order?"
            : "Reject Customer Order?"
        }
        description={`This decision can only be made once. Do you want to mark "${actionTarget?.order?.itemNameSnapshot}" for ${actionTarget?.order?.customerName} as ${actionTarget?.nextStatus}?`}
        confirmLabel={
          actionTarget?.nextStatus === "accepted"
            ? "Accept Order"
            : "Reject Order"
        }
        destructive={actionTarget?.nextStatus === "rejected"}
        loading={updating}
        onConfirm={handleConfirmAction}
        onClose={() => setActionTarget(null)}
      />
    </DashboardShell>
  );
}

export default function VendorOrdersPage() {
  return (
    <PrivateRoute allowedRoles={["vendor"]}>
      {(user) => <VendorOrdersInner user={user} />}
    </PrivateRoute>
  );
}
