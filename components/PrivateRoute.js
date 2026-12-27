"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { useSession, signOut } from "../lib/auth-client";
import { apiFetch } from "../lib/api";
import { getDashboardPathForRole } from "../lib/constants";

export default function PrivateRoute({ children, allowedRoles = null }) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [verifiedUser, setVerifiedUser] = useState(null);
  const [checkingServer, setCheckingServer] = useState(true);
  const [blockedMessage, setBlockedMessage] = useState("");

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [isPending, session, router, pathname]);

  useEffect(() => {
    let active = true;

    async function verifyLiveAccount() {
      if (isPending || !session?.user) return;
      setCheckingServer(true);
      try {
        const res = await apiFetch("/api/users/me");
        if (!active) return;
        const liveUser = res.user;
        setVerifiedUser(liveUser);

        if (allowedRoles && !allowedRoles.includes(liveUser.role)) {
          router.replace(getDashboardPathForRole(liveUser.role));
        }
      } catch (err) {
        if (!active) return;
        if (err.code === "USER_BLOCKED") {
          setBlockedMessage(
            err.message || "Your account has been blocked by an administrator."
          );
        } else if (err.status === 401) {
          router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
        } else {

          const fallbackRole = session.user.role || "customer";
          setVerifiedUser({ ...session.user, role: fallbackRole });
          if (allowedRoles && !allowedRoles.includes(fallbackRole)) {
            router.replace(getDashboardPathForRole(fallbackRole));
          }
        }
      } finally {
        if (active) {
          setCheckingServer(false);
        }
      }
    }

    verifyLiveAccount();
    return () => {
      active = false;
    };
  }, [isPending, session, allowedRoles, router, pathname]);

  if (blockedMessage) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg items-center justify-center px-4">
        <div className="rounded-2xl border border-red-300 bg-base-100 p-8 text-center shadow-sm dark:border-red-900 dark:bg-[#1c1614]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-base-content">
            Account Restricted
          </h1>
          <p className="mt-2 text-sm text-base-content/75">{blockedMessage}</p>
          <button
            type="button"
            onClick={async () => {
              await signOut();
              router.replace("/login");
            }}
            className="btn btn-sm mt-5 border-0 bg-red-600 text-white hover:bg-red-700"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  if (
    isPending ||
    !session?.user ||
    checkingServer ||
    !verifiedUser ||
    (allowedRoles && !allowedRoles.includes(verifiedUser.role))
  ) {
    return (
      <div className="mx-auto flex min-h-[55vh] max-w-7xl items-center justify-center px-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="loading loading-spinner loading-lg text-red-600" />
          <p className="text-sm text-base-content/75">
            Verifying your account access...
          </p>
        </div>
      </div>
    );
  }

  return typeof children === "function" ? children(verifiedUser) : children;
}
