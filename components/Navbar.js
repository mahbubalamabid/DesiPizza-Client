"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ChefHat,
  AlignRight,
  X,
  KeyRound,
  LogOut,
  UserCheck,
  LayoutGrid,
  SlidersHorizontal,
  Package,
  FilePlus2,
  Shield,
} from "lucide-react";
import { signOut, useSession } from "../lib/auth-client";
import { getDashboardPathForRole } from "../lib/constants";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const role = user?.role || "customer";
  const dashboardPath = getDashboardPathForRole(role);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [failedImageSrc, setFailedImageSrc] = useState(null);
  const profileRef = useRef(null);

  const showAvatarImage = Boolean(user?.image) && failedImageSrc !== user.image;

  useEffect(() => {
    function handleOutsideClick(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setProfileMenuOpen(false);
        setMobileMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    setProfileMenuOpen(false);
    setMobileMenuOpen(false);

    const { error } = await signOut();
    if (error) {
      toast.error(error.message || "Could not sign out. Please try again.");
      return;
    }

    toast.success("Signed out successfully");
    router.push("/");
    router.refresh();
  };

  const userInitial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "P";

  const roleQuickLink =
    role === "admin"
      ? { href: "/dashboard/admin", label: "Admin Panel", icon: Shield }
      : role === "vendor"
        ? { href: "/dashboard/vendor/add-item", label: "Add Menu Item", icon: FilePlus2 }
        : { href: "/dashboard/customer/orders", label: "My Orders", icon: Package };

  const navLinkClass = (href) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      pathname === href
        ? "bg-red-50 font-semibold text-red-700 dark:bg-red-950/60 dark:text-red-300"
        : "text-base-content/80 hover:bg-base-200 hover:text-base-content"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-base-300 bg-base-100/95 backdrop-blur dark:border-[#332925] dark:bg-[#110d0c]/95">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-red-600 focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-base-content"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-orange-600 text-white shadow-sm">
            <ChefHat className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>DesiPizza</span>
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-3">
          <ul className="hidden items-center gap-2 md:flex">
            <li>
              <Link
                href="/"
                aria-current={pathname === "/" ? "page" : undefined}
                className={navLinkClass("/")}
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                href="/menu"
                aria-current={pathname === "/menu" ? "page" : undefined}
                className={navLinkClass("/menu")}
              >
                Browse Menu
              </Link>
            </li>

            {user && (
              <li>
                <Link
                  href={roleQuickLink.href}
                  aria-current={pathname === roleQuickLink.href ? "page" : undefined}
                  className={navLinkClass(roleQuickLink.href)}
                >
                  {roleQuickLink.label}
                </Link>
              </li>
            )}

            <li className="px-1">
              <ThemeToggle />
            </li>

            {isPending ? (
              <li>
                <div
                  className="h-9 w-24 animate-pulse rounded-lg bg-base-300"
                  aria-label="Checking login status"
                />
              </li>
            ) : !user ? (
              <>
                <li>
                  <Link
                    href="/login"
                    aria-current={pathname === "/login" ? "page" : undefined}
                    className="btn btn-sm btn-ghost text-base-content hover:bg-base-200"
                  >
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                    <span>Sign In</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/register"
                    aria-current={pathname === "/register" ? "page" : undefined}
                    className="btn btn-sm border-0 bg-gradient-to-r from-red-600 to-orange-600 text-white hover:from-red-700 hover:to-orange-700"
                  >
                    <UserCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Sign Up</span>
                  </Link>
                </li>
              </>
            ) : (
              <li className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((prev) => !prev)}
                  aria-expanded={profileMenuOpen}
                  aria-controls="profile-dropdown-menu"
                  aria-label={`Open account menu for ${user.name}`}
                  className="flex items-center gap-2 rounded-full border border-base-300 bg-base-100 py-1 pr-3 pl-1 transition-colors hover:border-red-500 dark:border-[#332925] dark:bg-[#1c1614]"
                >
                  <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-red-100 text-xs font-bold text-red-700 dark:bg-red-950 dark:text-red-200">
                    {showAvatarImage ? (
                      <img
                        src={user.image}
                        alt={user.name}
                        onError={() => setFailedImageSrc(user.image)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span>{userInitial}</span>
                    )}
                  </span>
                  <span className="max-w-[120px] truncate text-sm font-medium text-base-content">
                    {user.name}
                  </span>
                </button>

                {profileMenuOpen && (
                  <div
                    id="profile-dropdown-menu"
                    className="absolute right-0 z-50 mt-2 w-60 rounded-2xl border border-base-300 bg-base-100 p-2 shadow-xl dark:border-[#332925] dark:bg-[#1c1614]"
                  >
                    <div className="mb-1 border-b border-base-300 px-3 py-2 dark:border-[#332925]">
                      <p className="truncate text-sm font-semibold text-base-content">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-base-content/65">
                        {user.email}
                      </p>
                      <span className="mt-1.5 inline-block rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-red-700 dark:bg-red-950 dark:text-red-300">
                        {role}
                      </span>
                    </div>

                    <ul className="space-y-1">
                      <li>
                        <Link
                          href={dashboardPath}
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium hover:bg-base-200"
                        >
                          <LayoutGrid className="h-4 w-4 text-red-600 dark:text-red-400" aria-hidden="true" />
                          <span>Dashboard</span>
                        </Link>
                      </li>
                      <li>
                        <Link
                          href={`${dashboardPath}/profile`}
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium hover:bg-base-200"
                        >
                          <SlidersHorizontal className="h-4 w-4 text-red-600 dark:text-red-400" aria-hidden="true" />
                          <span>Profile Settings</span>
                        </Link>
                      </li>
                      <li>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                        >
                          <LogOut className="h-4 w-4" aria-hidden="true" />
                          <span>Logout</span>
                        </button>
                      </li>
                    </ul>
                  </div>
                )}
              </li>
            )}
          </ul>

          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-menu"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              className="btn btn-ghost btn-sm"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <AlignRight className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </nav>
      </div>

      {mobileMenuOpen && (
        <div
          id="mobile-nav-menu"
          className="border-t border-base-300 bg-base-100 px-4 py-3 md:hidden dark:border-[#332925] dark:bg-[#110d0c]"
        >
          <ul className="flex flex-col gap-1.5">
            <li>
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`block rounded-lg px-3 py-2 text-sm font-medium ${
                  pathname === "/" ? "bg-red-50 font-semibold text-red-700 dark:bg-red-950/60 dark:text-red-300" : "hover:bg-base-200"
                }`}
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                href="/menu"
                onClick={() => setMobileMenuOpen(false)}
                className={`block rounded-lg px-3 py-2 text-sm font-medium ${
                  pathname === "/menu" ? "bg-red-50 font-semibold text-red-700 dark:bg-red-950/60 dark:text-red-300" : "hover:bg-base-200"
                }`}
              >
                Browse Menu
              </Link>
            </li>

            {isPending ? (
              <li>
                <div className="h-9 w-full animate-pulse rounded-lg bg-base-300" />
              </li>
            ) : !user ? (
              <li className="mt-2 flex flex-col gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn btn-sm btn-outline w-full border-red-600 text-red-700 dark:border-red-400 dark:text-red-300"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn btn-sm w-full border-0 bg-gradient-to-r from-red-600 to-orange-600 text-white"
                >
                  Sign Up
                </Link>
              </li>
            ) : (
              <>
                <li className="my-1 flex items-center gap-3 rounded-xl bg-base-200/80 px-3 py-2">
                  <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-red-100 text-xs font-bold text-red-700 dark:bg-red-950 dark:text-red-200">
                    {showAvatarImage ? (
                      <img
                        src={user.image}
                        alt={user.name}
                        onError={() => setFailedImageSrc(user.image)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span>{userInitial}</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="text-xs capitalize text-base-content/70">{role}</p>
                  </div>
                </li>
                <li>
                  <Link
                    href={dashboardPath}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-base-200"
                  >
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link
                    href={`${dashboardPath}/profile`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-base-200"
                  >
                    Profile Settings
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="btn btn-sm btn-outline mt-1 w-full border-red-600 text-red-700 dark:border-red-400 dark:text-red-300"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Logout</span>
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      )}
    </header>
  );
}
