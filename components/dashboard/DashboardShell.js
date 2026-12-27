"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ChefHat,
  LayoutGrid,
  Package,
  Store,
  FilePlus2,
  ListChecks,
  Award,
  UserCog,
  Banknote,
  SlidersHorizontal,
  LogOut,
  AlignRight,
  X,
  ArrowUpRight,
} from "lucide-react";
import { signOut } from "../../lib/auth-client";
import ThemeToggle from "../ThemeToggle";

const NAV_BY_ROLE = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutGrid },
    { href: "/dashboard/customer/orders", label: "My Orders", icon: Package },
    { href: "/dashboard/customer/profile", label: "Profile Settings", icon: SlidersHorizontal },
  ],
  vendor: [
    { href: "/dashboard/vendor", label: "Overview", icon: LayoutGrid },
    { href: "/dashboard/vendor/menu-items", label: "My Menu Items", icon: Store },
    { href: "/dashboard/vendor/add-item", label: "Add Menu Item", icon: FilePlus2 },
    { href: "/dashboard/vendor/orders", label: "Customer Orders", icon: ListChecks },
    { href: "/dashboard/vendor/subscription", label: "Subscription", icon: Award },
    { href: "/dashboard/vendor/profile", label: "Profile Settings", icon: SlidersHorizontal },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutGrid },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: UserCog },
    { href: "/dashboard/admin/menu-items", label: "Manage Menu Items", icon: Store },
    { href: "/dashboard/admin/orders", label: "All Orders", icon: ListChecks },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: Banknote },
    { href: "/dashboard/admin/profile", label: "Profile Settings", icon: SlidersHorizontal },
  ],
};

function SidebarInner({
  user,
  navItems,
  pathname,
  onNavigate,
  onLogout,
  failedImg,
  setFailedImg,
}) {
  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "P";
  const showAvatar = Boolean(user?.image) && failedImg !== user.image;

  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-base-300 px-5 py-4 dark:border-[#332925]">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-display text-lg font-bold text-base-content"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-orange-600 text-white">
              <ChefHat className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>DesiPizza</span>
          </Link>
        </div>

        <div className="border-b border-base-300 px-5 py-4 dark:border-[#332925]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-red-500 bg-red-100 text-sm font-bold text-red-700 dark:bg-red-950 dark:text-red-200">
              {showAvatar ? (
                <img
                  src={user.image}
                  alt={user.name}
                  onError={() => setFailedImg(user.image)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{initial}</span>
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-base-content">
                {user.name}
              </p>
              <p className="truncate text-xs text-base-content/65">
                {user.email}
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-red-700 dark:bg-red-950 dark:text-red-300">
              {user.role}
            </span>
            {user.role === "vendor" && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  user.subscriptionPlan === "premium"
                    ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200"
                    : "bg-base-200 text-base-content/75 dark:bg-[#2a211e]"
                }`}
              >
                {user.subscriptionPlan === "premium" && (
                  <Award className="h-3 w-3" aria-hidden="true" />
                )}
                <span>
                  {user.subscriptionPlan === "premium" ? "Premium" : "Free Plan"}
                </span>
              </span>
            )}
          </div>
        </div>

        <nav aria-label="Dashboard navigation" className="p-3">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-gradient-to-r from-red-600 to-orange-600 text-white shadow-xs"
                        : "text-base-content/80 hover:bg-base-200 hover:text-base-content"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="space-y-2 border-t border-base-300 p-4 dark:border-[#332925]">
        <Link
          href="/menu"
          onClick={onNavigate}
          className="flex items-center justify-between rounded-xl border border-base-300 px-3.5 py-2 text-xs font-semibold text-base-content/80 hover:bg-base-200 dark:border-[#332925]"
        >
          <span>Browse Public Menu</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}

export default function DashboardShell({ user, title, subtitle, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [failedImg, setFailedImg] = useState(null);

  const navItems = NAV_BY_ROLE[user?.role] || NAV_BY_ROLE.customer;

  const handleLogout = async () => {
    setMobileOpen(false);
    const { error } = await signOut();
    if (error) {
      toast.error(error.message || "Could not log out.");
      return;
    }
    toast.success("Signed out successfully");
    router.push("/");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen bg-base-200/40 dark:bg-[#0e0a09]">

      <aside className="sticky top-0 hidden h-screen w-68 shrink-0 border-r border-base-300 bg-base-100 lg:block dark:border-[#332925] dark:bg-[#15100e]">
        <SidebarInner
          user={user}
          navItems={navItems}
          pathname={pathname}
          onNavigate={() => {}}
          onLogout={handleLogout}
          failedImg={failedImg}
          setFailedImg={setFailedImg}
        />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 border-r border-base-300 bg-base-100 shadow-2xl dark:border-[#332925] dark:bg-[#15100e]">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
              className="btn btn-ghost btn-sm btn-circle absolute top-3 right-3"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <SidebarInner
              user={user}
              navItems={navItems}
              pathname={pathname}
              onNavigate={() => setMobileOpen(false)}
              onLogout={handleLogout}
              failedImg={failedImg}
              setFailedImg={setFailedImg}
            />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-base-300 bg-base-100/95 px-4 py-3.5 backdrop-blur sm:px-6 lg:px-8 dark:border-[#332925] dark:bg-[#110d0c]/95">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open dashboard menu"
              className="btn btn-ghost btn-sm lg:hidden"
            >
              <AlignRight className="h-5 w-5" aria-hidden="true" />
            </button>
            <div>
              <h1 className="font-display text-xl font-bold text-base-content sm:text-2xl">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden text-xs text-base-content/70 sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
          </div>
        </header>

        <div className="flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
    </div>
  );
}
