"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Timer, RefreshCw, Award, ArrowRight } from "lucide-react";
import PrivateRoute from "../../../components/PrivateRoute";
import { apiFetch } from "../../../lib/api";
import { authClient } from "../../../lib/auth-client";
import { formatCurrency } from "../../../lib/constants";

function PaymentSuccessInner() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";

  const [statusData, setStatusData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let active = true;
    let pollTimer;

    async function checkSessionStatus(attempt = 0) {
      if (!sessionId) {
        setError("Missing Stripe Checkout session ID.");
        setLoading(false);
        return;
      }

      try {
        const res = await apiFetch(
          `/api/stripe/session-status?session_id=${encodeURIComponent(sessionId)}`
        );
        if (!active) return;

        setStatusData(res);
        setError("");
        setLoading(false);

        if (res.webhookVerified && res.subscriptionPlan === "premium") {
          await authClient.getSession();
        } else if (res.paymentStatus === "paid" && attempt < 6) {
          pollTimer = setTimeout(() => checkSessionStatus(attempt + 1), 2500);
        }
      } catch (err) {
        if (!active) return;
        setError(err.message || "Could not verify payment status.");
        setLoading(false);
      }
    }

    checkSessionStatus(0);
    return () => {
      active = false;
      if (pollTimer) clearTimeout(pollTimer);
    };
  }, [sessionId, refreshTick]);

  const isActivated =
    statusData?.webhookVerified && statusData?.subscriptionPlan === "premium";

  return (
    <section className="mx-auto max-w-xl px-4 py-16 sm:px-6">
      <div className="rounded-3xl border border-base-300 bg-base-100 p-8 text-center shadow-sm dark:border-[#332925] dark:bg-[#1c1614]">
        {loading ? (
          <div className="flex flex-col items-center gap-3 py-6">
            <span className="loading loading-spinner loading-lg text-red-600" />
            <p className="text-sm text-base-content/75">
              Checking Stripe webhook confirmation...
            </p>
          </div>
        ) : error ? (
          <>
            <h1 className="font-display text-2xl font-bold text-base-content">
              Verification Issue
            </h1>
            <p className="mt-2 text-sm text-error">{error}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setRefreshTick((t) => t + 1);
                }}
                className="btn btn-sm border-0 bg-red-600 text-white"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Retry Verification Check</span>
              </button>
              <Link
                href="/dashboard/vendor/subscription"
                className="btn btn-sm btn-outline"
              >
                Back to Subscription
              </Link>
            </div>
          </>
        ) : isActivated ? (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </div>
            <span className="mt-4 inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-200">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Premium Vendor Activated</span>
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold text-base-content">
              Welcome to DesiPizza Premium!
            </h1>
            <p className="mt-2 text-sm text-base-content/75">
              Your Stripe payment has been verified via webhook. You can now
              publish unlimited menu items and enjoy featured placement.
            </p>

            {statusData?.transaction && (
              <div className="mt-6 space-y-2 rounded-2xl border border-base-300 bg-base-200/60 p-4 text-left text-xs dark:border-[#332925]">
                <div className="flex justify-between">
                  <span className="text-base-content/65">Amount Paid</span>
                  <span className="font-semibold">
                    {formatCurrency(statusData.transaction.amount)}{" "}
                    {statusData.transaction.currency}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-base-content/65">Account Email</span>
                  <span className="font-semibold">
                    {statusData.transaction.vendorEmail}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-base-content/65">Stripe Session</span>
                  <span className="max-w-[180px] truncate font-mono">
                    {statusData.sessionId}
                  </span>
                </div>
              </div>
            )}

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href="/dashboard/vendor/add-item"
                className="btn border-0 bg-gradient-to-r from-red-600 to-orange-600 text-white"
              >
                <span>Add Unlimited Menu Items</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/dashboard/vendor" className="btn btn-outline">
                Go to Vendor Dashboard
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-300">
              <Timer className="h-8 w-8" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-bold text-base-content">
              Awaiting Webhook Confirmation
            </h1>
            <p className="mt-2 text-sm text-base-content/75">
              Payment status: <strong>{statusData?.paymentStatus || "pending"}</strong>.
              Premium access is activated automatically as soon as the Stripe
              webhook event arrives at the server.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setRefreshTick((t) => t + 1);
                }}
                className="btn btn-sm border-0 bg-red-600 text-white"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Refresh Status</span>
              </button>
              <Link
                href="/dashboard/vendor/subscription"
                className="btn btn-sm btn-outline"
              >
                Back to Subscription
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default function PaymentSuccessPage() {
  return (
    <PrivateRoute allowedRoles={["vendor"]}>
      <Suspense
        fallback={
          <div className="flex min-h-[50vh] items-center justify-center">
            <span className="loading loading-spinner loading-lg text-red-600" />
          </div>
        }
      >
        <PaymentSuccessInner />
      </Suspense>
    </PrivateRoute>
  );
}
