"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Store,
  UtensilsCrossed,
  Clock,
  Receipt,
  Crown,
} from "lucide-react";
import PrivateRoute from "../../../components/PrivateRoute";
import DashboardShell from "../../../components/dashboard/DashboardShell";
import StatsChart from "../../../components/dashboard/StatsChart";
import { apiFetch } from "../../../lib/api";
import { formatCurrency } from "../../../lib/constants";

function AdminOverviewInner({ user }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadStats() {
      try {
        const data = await apiFetch("/api/users/admin/stats");
        if (active) setStats(data);
      } catch (err) {
        if (active) setError(err.message || "Could not load admin stats.");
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
        { label: "Total Registered Users", value: stats.totalUsers, icon: Users, tone: "bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400" },
        { label: "Vendors / Customers", value: `${stats.totalVendors} / ${stats.totalCustomers}`, icon: Store, tone: "bg-orange-100 text-orange-600 dark:bg-orange-950 dark:text-orange-300" },
        { label: "Premium Vendors", value: stats.totalPremiumVendors, icon: Crown, tone: "bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-300" },
        { label: "Total Menu Items", value: stats.totalMenuItems, icon: UtensilsCrossed, tone: "bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300" },
        { label: "Pending Approvals", value: stats.pendingMenuItems, icon: Clock, tone: "bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-300" },
        { label: "Total Transactions", value: `${stats.totalTransactions} (${formatCurrency(stats.totalRevenue)})`, icon: Receipt, tone: "bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400" },
      ]
    : [];

  return (
    <DashboardShell
      user={user}
      title="Admin Overview"
      subtitle="Platform-wide analytics, approvals, users, and Stripe transactions"
    >
      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-2xl bg-base-300" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-300 bg-red-50/60 p-6 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
                  <p className="mt-3 font-display text-2xl font-extrabold text-base-content sm:text-3xl">
                    {card.value}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <StatsChart
              title="Menu Item Moderation"
              subtitle="Current approval distribution across all items"
              items={[
                { label: "Approved", value: stats.approvedMenuItems, colorClass: "bg-emerald-500" },
                { label: "Pending Review", value: stats.pendingMenuItems, colorClass: "bg-amber-500" },
                { label: "Rejected", value: stats.rejectedMenuItems, colorClass: "bg-red-600" },
              ]}
            />
            <StatsChart
              title="Platform Activity"
              subtitle="Users and orders across DesiPizza"
              items={[
                { label: "Customers", value: stats.totalCustomers, colorClass: "bg-orange-500" },
                { label: "Vendors", value: stats.totalVendors, colorClass: "bg-red-600" },
                { label: "Total Orders", value: stats.totalOrders, colorClass: "bg-emerald-500" },
                { label: "Pending Orders", value: stats.pendingOrders, colorClass: "bg-amber-500" },
              ]}
            />
          </div>

          {stats.pendingMenuItems > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50/70 p-4 dark:border-amber-800 dark:bg-amber-950/30">
              <p className="text-sm font-medium text-amber-900 dark:text-amber-200">
                You have <strong>{stats.pendingMenuItems}</strong> pending menu
                item{stats.pendingMenuItems > 1 ? "s" : ""} waiting for review.
              </p>
              <Link
                href="/dashboard/admin/menu-items"
                className="btn btn-sm border-0 bg-red-600 text-white"
              >
                Review Pending Items
              </Link>
            </div>
          )}
        </div>
      )}
    </DashboardShell>
  );
}

export default function AdminDashboardPage() {
  return (
    <PrivateRoute allowedRoles={["admin"]}>
      {(user) => <AdminOverviewInner user={user} />}
    </PrivateRoute>
  );
}
