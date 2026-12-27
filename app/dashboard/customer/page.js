"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from "lucide-react";
import PrivateRoute from "../../../components/PrivateRoute";
import DashboardShell from "../../../components/dashboard/DashboardShell";
import StatsChart from "../../../components/dashboard/StatsChart";
import StatusBadge from "../../../components/dashboard/StatusBadge";
import { apiFetch } from "../../../lib/api";
import { formatCurrency, formatDate } from "../../../lib/constants";

function CustomerOverviewInner({ user }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadStats() {
      try {
        const data = await apiFetch("/api/users/dashboard/customer-stats");
        if (active) setStats(data);
      } catch (err) {
        if (active) setError(err.message || "Could not load dashboard stats.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadStats();
    return () => {
      active = false;
    };
  }, []);

  const cards = stats
    ? [
        { label: "Total Orders", value: stats.totalOrders, icon: ShoppingBag, tone: "text-red-600 bg-red-100 dark:bg-red-950 dark:text-red-400" },
        { label: "Pending Orders", value: stats.pendingOrders, icon: Clock, tone: "text-amber-600 bg-amber-100 dark:bg-amber-950 dark:text-amber-300" },
        { label: "Accepted Orders", value: stats.acceptedOrders, icon: CheckCircle2, tone: "text-emerald-600 bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300" },
        { label: "Rejected / Cancelled", value: (stats.rejectedOrders || 0) + (stats.cancelledOrders || 0), icon: XCircle, tone: "text-stone-600 bg-stone-200 dark:bg-stone-800 dark:text-stone-300" },
      ]
    : [];

  return (
    <DashboardShell
      user={user}
      title="Customer Overview"
      subtitle="Track your pizza orders and delivery status"
    >
      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-2xl bg-base-300" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-300 bg-red-50/60 p-6 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-xs dark:border-[#332925] dark:bg-[#1c1614]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-base-content/70">
                      {card.label}
                    </span>
                    <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.tone}`}>
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="mt-3 font-display text-3xl font-extrabold text-base-content">
                    {card.value}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <StatsChart
                title="Order Breakdown"
                subtitle="Distribution across order statuses"
                items={[
                  { label: "Pending", value: stats.pendingOrders, colorClass: "bg-amber-500" },
                  { label: "Accepted", value: stats.acceptedOrders, colorClass: "bg-emerald-500" },
                  { label: "Rejected", value: stats.rejectedOrders, colorClass: "bg-red-600" },
                  { label: "Cancelled", value: stats.cancelledOrders, colorClass: "bg-stone-500" },
                ]}
              />
            </div>

            <div className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-xs lg:col-span-7 dark:border-[#332925] dark:bg-[#1c1614]">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-base-content">
                  Recent Orders
                </h2>
                <Link
                  href="/dashboard/customer/orders"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline dark:text-red-400"
                >
                  <span>View All</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              {stats.recentOrders.length === 0 ? (
                <div className="rounded-xl bg-base-200/60 p-6 text-center">
                  <p className="text-sm text-base-content/75">
                    You haven&apos;t placed any orders yet.
                  </p>
                  <Link
                    href="/menu"
                    className="btn btn-sm mt-3 border-0 bg-red-600 text-white"
                  >
                    Browse Pizza Menu
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {stats.recentOrders.map((order) => (
                    <div
                      key={order._id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-base-300 p-3 dark:border-[#332925]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <img
                          src={order.itemImageSnapshot || "/images/pizza-fallback.jpg"}
                          alt={order.itemNameSnapshot}
                          className="h-11 w-11 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-base-content">
                            {order.itemNameSnapshot}
                          </p>
                          <p className="truncate text-xs text-base-content/65">
                            Delivery: {formatDate(order.deliveryDate)} &bull;{" "}
                            {formatCurrency(order.totalAmount)}
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={order.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

export default function CustomerDashboardPage() {
  return (
    <PrivateRoute allowedRoles={["customer"]}>
      {(user) => <CustomerOverviewInner user={user} />}
    </PrivateRoute>
  );
}
