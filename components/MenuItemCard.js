"use client";

import { useState } from "react";
import Link from "next/link";
import { MapPin, Store, Crown, ArrowRight } from "lucide-react";
import { useSession } from "../lib/auth-client";
import { formatCurrency } from "../lib/constants";

export default function MenuItemCard({ item }) {
  const { data: session } = useSession();
  const [imgError, setImgError] = useState(false);

  const primaryImage =
    !imgError && Array.isArray(item.images) && item.images[0]
      ? item.images[0]
      : "/images/pizza-fallback.jpg";

  const detailsHref = session?.user
    ? `/menu/${item._id}`
    : `/login?redirect=${encodeURIComponent(`/menu/${item._id}`)}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-red-300 hover:shadow-md dark:border-[#332925] dark:bg-[#1c1614] dark:hover:border-red-800">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-base-200">
        <img
          src={primaryImage}
          alt={item.itemName}
          onError={() => setImgError(true)}
          className="block h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute top-3 left-3 rounded-full bg-base-100/95 px-2.5 py-1 text-xs font-semibold text-base-content shadow-xs backdrop-blur dark:bg-[#110d0c]/90">
          {item.category}
        </span>
        {item.vendorIsPremium && (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-1 text-xs font-bold text-white shadow-xs">
            <Crown className="h-3 w-3" aria-hidden="true" />
            <span>Premium</span>
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-1 font-display text-lg font-bold text-base-content">
              {item.itemName}
            </h3>
            <span className="shrink-0 font-display text-lg font-bold text-red-600 dark:text-red-400">
              {formatCurrency(item.price)}
            </span>
          </div>

          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-base-content/75">
            {item.description}
          </p>
        </div>

        <div className="mt-4 space-y-3 border-t border-base-300 pt-4 dark:border-[#332925]">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-base-content/75">
            <span className="inline-flex items-center gap-1.5 truncate">
              <Store className="h-3.5 w-3.5 shrink-0 text-red-600 dark:text-red-400" aria-hidden="true" />
              <span className="truncate font-medium">
                {item.vendorBusinessName || item.vendorName || "Local Kitchen"}
              </span>
            </span>
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-orange-600 dark:text-orange-400" aria-hidden="true" />
              <span className="truncate">{item.location}</span>
            </span>
          </div>

          <Link
            href={detailsHref}
            className="btn btn-sm w-full border-0 bg-gradient-to-r from-red-600 to-orange-600 text-white hover:from-red-700 hover:to-orange-700"
          >
            <span>View Details</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
