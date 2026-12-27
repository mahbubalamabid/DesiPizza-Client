"use client";

import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import PrivateRoute from "../../../../components/PrivateRoute";
import DashboardShell from "../../../../components/dashboard/DashboardShell";
import StatusBadge from "../../../../components/dashboard/StatusBadge";
import { apiFetch } from "../../../../lib/api";
import { formatCurrency, formatDate } from "../../../../lib/constants";

function AdminTransactionsInner({ user }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadTransactions() {
      try {
        const data = await apiFetch("/api/users/admin/transactions");
        if (active) setTransactions(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) setError(err.message || "Could not load transactions.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadTransactions();
    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardShell
      user={user}
      title="Platform Transactions"
      subtitle="Read-only audit log of Stripe Vendor Premium subscription payments"
    >
      <div className="mb-5 flex items-center gap-2 rounded-2xl border border-base-300 bg-base-100 px-4 py-3 text-xs text-base-content/75 dark:border-[#332925] dark:bg-[#1c1614]">
        <Lock className="h-4 w-4 text-red-600 dark:text-red-400" aria-hidden="true" />
        <span>
          Payment records are read-only and created exclusively by verified
          Stripe webhook events.
        </span>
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
      ) : transactions.length === 0 ? (
        <div className="rounded-2xl border border-base-300 bg-base-100 p-10 text-center dark:border-[#332925] dark:bg-[#1c1614]">
          <p className="font-semibold text-base-content">
            No vendor subscription transactions recorded yet.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100 shadow-xs dark:border-[#332925] dark:bg-[#1c1614]">
          <table className="table w-full">
            <thead>
              <tr className="border-b border-base-300 text-xs uppercase dark:border-[#332925]">
                <th>Vendor</th>
                <th>Plan</th>
                <th>Amount</th>
                <th>Stripe Session</th>
                <th>Status</th>
                <th>Transaction Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr
                  key={tx._id}
                  className="border-b border-base-300/60 last:border-0 dark:border-[#332925]/60"
                >
                  <td>
                    <p className="font-semibold">
                      {tx.vendorBusinessName || tx.vendorName}
                    </p>
                    <p className="text-xs text-base-content/65">
                      {tx.vendorEmail}
                    </p>
                  </td>
                  <td className="font-medium capitalize">{tx.plan}</td>
                  <td className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(tx.amount)} {tx.currency}
                  </td>
                  <td className="max-w-[180px] truncate font-mono text-xs">
                    {tx.stripeSessionId}
                  </td>
                  <td>
                    <StatusBadge status={tx.status} />
                  </td>
                  <td className="text-xs text-base-content/75">
                    {formatDate(tx.createdAt)}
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

export default function AdminTransactionsPage() {
  return (
    <PrivateRoute allowedRoles={["admin"]}>
      {(user) => <AdminTransactionsInner user={user} />}
    </PrivateRoute>
  );
}
