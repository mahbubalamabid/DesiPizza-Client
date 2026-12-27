"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Award, BadgeCheck, Sparkles, Banknote } from "lucide-react";
import PrivateRoute from "../../../../components/PrivateRoute";
import DashboardShell from "../../../../components/dashboard/DashboardShell";
import StatusBadge from "../../../../components/dashboard/StatusBadge";
import { apiFetch } from "../../../../lib/api";
import { formatCurrency, formatDate } from "../../../../lib/constants";

function VendorSubscriptionInner({ user }) {
  const [transactions, setTransactions] = useState([]);
  const [loadingTx, setLoadingTx] = useState(true);
  const [startingCheckout, setStartingCheckout] = useState(false);

  const isPremium = user.subscriptionPlan === "premium" || user.premium === true;

  useEffect(() => {
    let active = true;
    async function loadHistory() {
      try {
        const data = await apiFetch("/api/stripe/my-transactions");
        if (active) setTransactions(Array.isArray(data) ? data : []);
      } catch {

      } finally {
        if (active) setLoadingTx(false);
      }
    }
    loadHistory();
    return () => {
      active = false;
    };
  }, []);

  const handleUpgrade = async () => {
    setStartingCheckout(true);
    try {
      const res = await apiFetch("/api/stripe/create-checkout-session", {
        method: "POST",
      });
      if (!res?.url) {
        throw new Error("Stripe Checkout URL was not returned.");
      }
      window.location.href = res.url;
    } catch (err) {
      toast.error(err.message || "Could not start Stripe Checkout.");
      setStartingCheckout(false);
    }
  };

  return (
    <DashboardShell
      user={user}
      title="Vendor Subscription"
      subtitle="Compare plans and manage your DesiPizza Premium status"
    >
      <div className="space-y-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

          <div className="flex flex-col justify-between rounded-3xl border border-base-300 bg-base-100 p-6 shadow-xs dark:border-[#332925] dark:bg-[#1c1614]">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold text-base-content">
                  Free Plan
                </h2>
                {!isPremium && (
                  <span className="rounded-full bg-base-200 px-3 py-1 text-xs font-semibold text-base-content">
                    Current Plan
                  </span>
                )}
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold text-base-content">
                ৳0
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-base-content/80">
                <li className="flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <span>Max 3 active menu items</span>
                </li>
                <li className="flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <span>Basic kitchen dashboard</span>
                </li>
                <li className="flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <span>Customer order management</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="relative flex flex-col justify-between rounded-3xl border-2 border-red-500 bg-gradient-to-br from-red-50/80 via-base-100 to-amber-50/70 p-6 shadow-sm dark:border-red-700 dark:from-[#26110e] dark:via-[#1c1614] dark:to-[#241a0d]">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-base-content">
                  <Award className="h-6 w-6 text-amber-500" aria-hidden="true" />
                  <span>Premium Plan</span>
                </h2>
                {isPremium ? (
                  <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
                    Active
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-white">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    Recommended
                  </span>
                )}
              </div>

              <p className="mt-2 font-display text-3xl font-extrabold text-red-600 dark:text-red-400">
                ৳1,999{" "}
                <span className="text-sm font-normal text-base-content/65">
                  / Stripe Checkout
                </span>
              </p>

              <ul className="mt-5 space-y-2.5 text-sm text-base-content/85">
                <li className="flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4 text-red-600" aria-hidden="true" />
                  <span>Unlimited active menu items</span>
                </li>
                <li className="flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4 text-red-600" aria-hidden="true" />
                  <span>&ldquo;Premium&rdquo; vendor badge on all cards</span>
                </li>
                <li className="flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4 text-red-600" aria-hidden="true" />
                  <span>Featured placement on the DesiPizza homepage</span>
                </li>
                <li className="flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4 text-red-600" aria-hidden="true" />
                  <span>All Free plan features included</span>
                </li>
              </ul>
            </div>

            <div className="mt-6">
              {isPremium ? (
                <div className="rounded-2xl border border-emerald-300 bg-emerald-50/80 px-4 py-3 text-sm font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
                  Your Premium plan is active!{" "}
                  {user.subscriptionExpiresAt
                    ? `Renews/Expires: ${formatDate(user.subscriptionExpiresAt)}`
                    : "Unlimited item creation unlocked."}
                </div>
              ) : (
                <button
                  type="button"
                  disabled={startingCheckout}
                  onClick={handleUpgrade}
                  className="btn w-full border-0 bg-gradient-to-r from-red-600 to-orange-600 text-white hover:from-red-700 hover:to-orange-700"
                >
                  {startingCheckout ? (
                    <span className="loading loading-spinner loading-sm" />
                  ) : (
                    <Award className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>
                    {startingCheckout
                      ? "Redirecting to Stripe..."
                      : "Upgrade to Premium"}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-base-300 bg-base-100 p-6 shadow-xs dark:border-[#332925] dark:bg-[#1c1614]">
          <div className="mb-4 flex items-center gap-2">
            <Banknote className="h-5 w-5 text-red-600 dark:text-red-400" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-base-content">
              Payment History
            </h2>
          </div>

          {loadingTx ? (
            <div className="h-24 animate-pulse rounded-xl bg-base-300" />
          ) : transactions.length === 0 ? (
            <p className="text-sm text-base-content/70">
              No subscription transactions recorded yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead>
                  <tr className="border-b border-base-300 text-xs uppercase dark:border-[#332925]">
                    <th>Plan</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Session ID</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr
                      key={tx._id}
                      className="border-b border-base-300/60 last:border-0 dark:border-[#332925]/60"
                    >
                      <td className="font-semibold capitalize">{tx.plan}</td>
                      <td>
                        {formatCurrency(tx.amount)} {tx.currency}
                      </td>
                      <td>
                        <StatusBadge status={tx.status} />
                      </td>
                      <td className="max-w-[180px] truncate font-mono text-xs">
                        {tx.stripeSessionId}
                      </td>
                      <td className="text-xs">{formatDate(tx.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}

export default function VendorSubscriptionPage() {
  return (
    <PrivateRoute allowedRoles={["vendor"]}>
      {(user) => <VendorSubscriptionInner user={user} />}
    </PrivateRoute>
  );
}
