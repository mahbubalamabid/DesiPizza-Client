"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, RotateCcw, ChevronLeft, ChevronRight } from "lucide-react";
import { SERVER_URL } from "../lib/serverUrl";
import { PIZZA_CATEGORIES } from "../lib/constants";
import MenuItemCard from "./MenuItemCard";

const CATEGORY_TABS = ["All", ...PIZZA_CATEGORIES];

export default function BrowseMenuClient() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category");
  const validInitialCategory =
    initialCategory && CATEGORY_TABS.includes(initialCategory)
      ? initialCategory
      : "All";

  const [items, setItems] = useState([]);
  const [locations, setLocations] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(validInitialCategory);
  const [selectedLocation, setSelectedLocation] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchMenu() {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        if (selectedCategory !== "All") {
          params.set("category", selectedCategory);
        }
        if (selectedLocation !== "All") {
          params.set("location", selectedLocation);
        }
        if (debouncedSearch) {
          params.set("search", debouncedSearch);
        }
        if (minPrice !== "" && Number(minPrice) >= 0) {
          params.set("minPrice", minPrice);
        }
        if (maxPrice !== "" && Number(maxPrice) > 0) {
          params.set("maxPrice", maxPrice);
        }
        params.set("sort", sortBy);
        params.set("page", String(page));
        params.set("limit", "9");

        const res = await fetch(`${SERVER_URL}/api/menu-items?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error("Could not load pizza menu items.");
        }
        const data = await res.json();
        setItems(Array.isArray(data.items) ? data.items : []);
        setTotalPages(data.totalPages || 1);
        setTotalItems(data.total || 0);
        if (Array.isArray(data.locations)) {
          setLocations(data.locations);
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Could not connect to the DesiPizza server.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchMenu();
    return () => controller.abort();
  }, [
    selectedCategory,
    selectedLocation,
    sortBy,
    debouncedSearch,
    minPrice,
    maxPrice,
    page,
  ]);

  const hasActiveFilters =
    selectedCategory !== "All" ||
    selectedLocation !== "All" ||
    debouncedSearch !== "" ||
    minPrice !== "" ||
    maxPrice !== "" ||
    sortBy !== "newest";

  const handleReset = () => {
    setSelectedCategory("All");
    setSelectedLocation("All");
    setSortBy("newest");
    setSearchTerm("");
    setDebouncedSearch("");
    setMinPrice("");
    setMaxPrice("");
    setPage(1);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-base-300 pb-6 dark:border-[#332925]">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-base-content sm:text-4xl">
          Browse DesiPizza Menu
        </h1>
        <p className="mt-2 max-w-2xl text-base text-base-content/75">
          Explore freshly approved pizzas, sides, and drinks from local Bangladeshi
          kitchens. Sign in to view full item details and order in Taka.
        </p>
      </div>

      <div
        role="group"
        aria-label="Filter menu by category"
        className="mt-6 flex flex-wrap items-center gap-2"
      >
        {CATEGORY_TABS.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setSelectedCategory(category);
                setPage(1);
              }}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                active
                  ? "border-red-600 bg-red-600 text-white"
                  : "border-base-300 bg-base-100 text-base-content/80 hover:border-red-500 hover:text-red-600 dark:border-[#332925] dark:bg-[#1c1614] dark:hover:border-red-400 dark:hover:text-red-300"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-base-300 bg-base-200/50 p-4 sm:grid-cols-2 lg:grid-cols-12 dark:border-[#332925] dark:bg-[#17110f]">
        <div className="relative lg:col-span-4">
          <label htmlFor="menu-search" className="sr-only">
            Search pizzas or restaurants
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-base-content/50"
            aria-hidden="true"
          />
          <input
            id="menu-search"
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search pizza name, restaurant, area..."
            className="input input-bordered w-full pl-10 text-sm"
          />
        </div>

        <div className="lg:col-span-3">
          <label htmlFor="menu-location" className="sr-only">
            Filter by location
          </label>
          <select
            id="menu-location"
            value={selectedLocation}
            onChange={(e) => {
              setSelectedLocation(e.target.value);
              setPage(1);
            }}
            className="select select-bordered w-full text-sm"
          >
            <option value="All">All Locations</option>
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 lg:col-span-2">
          <input
            type="number"
            min="0"
            step="1"
            aria-label="Minimum price"
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setPage(1);
            }}
            placeholder="Min ৳"
            className="input input-bordered w-full text-sm"
          />
          <input
            type="number"
            min="0"
            step="1"
            aria-label="Maximum price"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
            placeholder="Max ৳"
            className="input input-bordered w-full text-sm"
          />
        </div>

        <div className="flex items-center gap-2 lg:col-span-3">
          <SlidersHorizontal
            className="h-4 w-4 shrink-0 text-base-content/60"
            aria-hidden="true"
          />
          <select
            aria-label="Sort menu items"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="select select-bordered w-full text-sm"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-base-content/70">
        <span>
          {loading
            ? "Loading menu items..."
            : `Showing ${items.length} of ${totalItems} available item${totalItems === 1 ? "" : "s"}`}
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 font-medium text-red-600 hover:underline dark:text-red-400"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-100 p-4 dark:border-[#332925] dark:bg-[#1c1614]"
              >
                <div className="aspect-[16/10] w-full animate-pulse rounded-xl bg-base-300" />
                <div className="mt-4 h-5 w-3/4 animate-pulse rounded bg-base-300" />
                <div className="mt-2 h-4 w-full animate-pulse rounded bg-base-300" />
                <div className="mt-4 h-9 w-full animate-pulse rounded-lg bg-base-300" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-300 bg-red-50/60 p-8 text-center dark:border-red-900 dark:bg-red-950/30">
            <p className="font-semibold text-base-content">{error}</p>
            <p className="mt-1 text-sm text-base-content/70">
              Please verify the backend server is running and try again.
            </p>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-base-300 bg-base-200/60 p-10 text-center dark:border-[#332925]">
            <p className="font-display text-xl font-bold text-base-content">
              No Matching Menu Items Found
            </p>
            <p className="mt-2 text-sm text-base-content/75">
              {hasActiveFilters
                ? "Try clearing some filters or searching for another pizza or area."
                : "No approved menu items are currently available."}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="btn btn-sm mt-5 border-0 bg-red-600 text-white hover:bg-red-700"
              >
                Clear All Filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <MenuItemCard key={item._id} item={item} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="btn btn-sm btn-outline border-base-300"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Previous</span>
                </button>
                <span className="px-3 text-sm font-medium text-base-content/80">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="btn btn-sm btn-outline border-base-300"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
