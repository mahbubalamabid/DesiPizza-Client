"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import PrivateRoute from "../../components/PrivateRoute";
import { getDashboardPathForRole } from "../../lib/constants";

function DashboardRedirectInner({ user }) {
  const router = useRouter();

  useEffect(() => {
    router.replace(getDashboardPathForRole(user.role));
  }, [user.role, router]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <span className="loading loading-spinner loading-lg text-red-600" />
        <p className="text-sm text-base-content/75">
          Opening your {user.role} dashboard...
        </p>
      </div>
    </div>
  );
}

export default function DashboardRedirectPage() {
  return (
    <PrivateRoute>
      {(user) => <DashboardRedirectInner user={user} />}
    </PrivateRoute>
  );
}
