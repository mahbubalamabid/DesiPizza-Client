import Link from "next/link";
import { XCircle, ArrowLeft } from "lucide-react";
import PrivateRoute from "../../../components/PrivateRoute";

export const metadata = {
  title: "Payment Cancelled",
};

export default function PaymentCancelPage() {
  return (
    <PrivateRoute allowedRoles={["vendor"]}>
      <section className="mx-auto max-w-lg px-4 py-16 sm:px-6">
        <div className="rounded-3xl border border-base-300 bg-base-100 p-8 text-center shadow-sm dark:border-[#332925] dark:bg-[#1c1614]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400">
            <XCircle className="h-8 w-8" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-base-content">
            Checkout Cancelled
          </h1>
          <p className="mt-2 text-sm text-base-content/75">
            No charges were made to your card. Your vendor account remains on the
            Free plan (up to 3 active items).
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/dashboard/vendor/subscription"
              className="btn btn-sm border-0 bg-gradient-to-r from-red-600 to-orange-600 text-white"
            >
              Return to Subscription
            </Link>
            <Link href="/dashboard/vendor" className="btn btn-sm btn-outline">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Vendor Dashboard</span>
            </Link>
          </div>
        </div>
      </section>
    </PrivateRoute>
  );
}
