"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Store,
  BadgeCheck,
  Timer,
  Award,
  ArrowRight,
  FilePlus2,
} from "lucide-react";
import PrivateRoute from "../../../components/PrivateRoute";
import DashboardShell from "../../../components/dashboard/DashboardShell";
import StatsChart from "../../../components/dashboard/StatsChart";
import StatusBadge from "../../../components/dashboard/StatusBadge";
import { apiFetch } from "../../../lib/api";
import { formatCurrency, formatDate } from "../../../lib/constants";

function VendorOverviewInner({ user }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadStats() {
      try {
        const data = await apiFetch("/api/users/dashboard/vendor-stats");
        if (active) setStats(data);
      } catch (err) {
        if (active) setError(err.message || "Could not load vendor stats.");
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
        {
          label: "Total Menu Items",
          value: stats.totalMenuItems,
          icon: Store,
          tone: "bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400",
        },
        {
          label: "Active Menu Items",
          value: stats.activeMenuItems,
          icon: BadgeCheck,
          tone: "bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300",
        },
        {
          label: "Pending Orders",
          value: stats.pendingOrders,
          icon: Timer,
          tone: "bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-300",
        },
        {
          label: "Accepted Orders",
          value: stats.acceptedOrders,
          icon: BadgeCheck,
          tone: "bg-orange-100 text-orange-600 dark:bg-orange-950 dark:text-orange-300",
        },
      ]
    : [];

  return (
    <DashboardShell
      user={user}
      title="Vendor Overview"
      subtitle="Monitor your restaurant menu items, incoming orders, and plan status"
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

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-base-300 bg-base-100 p-5 shadow-xs dark:border-[#332925] dark:bg-[#1c1614]">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                  stats.subscriptionPlan === "premium"
                    ? "bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-300"
                    : "bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400"
                }`}
              >
                <Award className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-medium text-base-content/65">
                  Current Subscription Plan
                </p>
                <p className="font-display text-lg font-bold capitalize text-base-content">
                  {stats.subscriptionPlan} Plan
                  {stats.subscriptionPlan !== "premium"
                    ? ` (${stats.activeMenuItems + stats.pendingMenuItems}/3 Active/Pending Slots)`
                    : ""}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href="/dashboard/vendor/add-item"
                className="btn btn-sm border-0 bg-gradient-to-r from-red-600 to-orange-600 text-white"
              >
                <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                <span>Add Menu Item</span>
              </Link>
              {stats.subscriptionPlan !== "premium" && (
                <Link
                  href="/dashboard/vendor/subscription"
                  className="btn btn-sm btn-outline border-amber-500 text-amber-700 hover:bg-amber-500 hover:text-white dark:text-amber-300"
                >
                  Upgrade to Premium
                </Link>
              )}
            </div>
          </div>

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
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.tone}`}
                    >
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
                title="Menu & Order Breakdown"
                subtitle="Live counts across your pizzeria"
                items={[
                  { label: "Approved Items", value: stats.activeMenuItems, colorClass: "bg-emerald-500" },
                  { label: "Pending Approval", value: stats.pendingMenuItems, colorClass: "bg-amber-500" },
                  { label: "Pending Orders", value: stats.pendingOrders, colorClass: "bg-orange-500" },
                  { label: "Accepted Orders", value: stats.acceptedOrders, colorClass: "bg-red-600" },
                ]}
              />
            </div>

            <div className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-xs lg:col-span-7 dark:border-[#332925] dark:bg-[#1c1614]">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-base-content">
                  Recent Customer Orders
                </h2>
                <Link
                  href="/dashboard/vendor/orders"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline dark:text-red-400"
                >
                  <span>Manage Orders</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              {stats.recentOrders.length === 0 ? (
                <p className="rounded-xl bg-base-200/60 p-6 text-center text-sm text-base-content/75">
                  No incoming customer orders yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {stats.recentOrders.map((order) => (
                    <div
                      key={order._id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-base-300 p-3 dark:border-[#332925]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-base-content">
                          {order.itemNameSnapshot} ({order.quantity || 1}x)
                        </p>
                        <p className="truncate text-xs text-base-content/65">
                          {order.customerName} &bull; Delivery:{" "}
                          {formatDate(order.deliveryDate)} &bull;{" "}
                          {formatCurrency(order.totalAmount)}
                        </p>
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

export default function VendorDashboardPage() {
  return (
    <PrivateRoute allowedRoles={["vendor"]}>
      {(user) => <VendorOverviewInner user={user} />}
    </PrivateRoute>
  );
}
