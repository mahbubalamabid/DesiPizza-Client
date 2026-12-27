"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Crown,
  MapPin,
  Store,
  Tag,
  Calendar,
  ShoppingBag,
  Info,
} from "lucide-react";
import { apiFetch } from "../lib/api";
import { formatCurrency, getTodayDateString } from "../lib/constants";
import PrivateRoute from "./PrivateRoute";

function MenuItemDetailsInner({ id, currentUser }) {
  const router = useRouter();
  const [item, setItem] = useState(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [quantity, setQuantity] = useState(1);
  const [deliveryDate, setDeliveryDate] = useState(getTodayDateString());
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadItem() {
      setLoading(true);
      setError("");
      try {
        const data = await apiFetch(`/api/menu-items/${id}`);
        if (active) {
          setItem(data);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Could not load menu item details.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadItem();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 rounded-3xl border border-base-300 bg-base-100 p-6 lg:grid-cols-12 dark:border-[#332925] dark:bg-[#1c1614]">
          <div className="aspect-[16/11] w-full animate-pulse rounded-2xl bg-base-300 lg:col-span-7" />
          <div className="space-y-4 lg:col-span-5">
            <div className="h-7 w-3/4 animate-pulse rounded bg-base-300" />
            <div className="h-5 w-1/3 animate-pulse rounded bg-base-300" />
            <div className="h-24 w-full animate-pulse rounded bg-base-300" />
            <div className="h-44 w-full animate-pulse rounded-2xl bg-base-300" />
          </div>
        </div>
      </section>
    );
  }

  if (error || !item) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-base-300 bg-base-200/70 p-8 dark:border-[#332925]">
          <h1 className="font-display text-2xl font-bold text-base-content">
            Menu Item Unavailable
          </h1>
          <p className="mt-2 text-sm text-base-content/75">
            {error || "This pizza item could not be found."}
          </p>
          <Link
            href="/menu"
            className="btn btn-sm mt-5 border-0 bg-red-600 text-white hover:bg-red-700"
          >
            Back to Menu
          </Link>
        </div>
      </section>
    );
  }

  const images =
    Array.isArray(item.images) && item.images.length > 0
      ? item.images
      : ["/images/pizza-fallback.jpg"];
  const mainImage = images[activeImageIdx] || "/images/pizza-fallback.jpg";

  const isOwnItem = currentUser.id === item.vendorId;
  const isCustomer = currentUser.role === "customer";
  const canOrder = isCustomer && !isOwnItem && item.status === "approved";

  const estimatedTotal = Number((Number(item.price) * quantity).toFixed(2));

  const handleOrderSubmit = async (event) => {
    event.preventDefault();

    if (!deliveryDate) {
      toast.error("Please select a delivery date.");
      return;
    }
    if (deliveryAddress.trim().length < 5) {
      toast.error("Please enter a complete delivery address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch("/api/orders", {
        method: "POST",
        body: {
          itemId: item._id,
          quantity,
          deliveryDate,
          deliveryAddress: deliveryAddress.trim(),
          message: message.trim(),
        },
      });
      toast.success(res.message || "Order placed successfully!");
      router.push("/dashboard/customer/orders");
    } catch (err) {
      toast.error(err.message || "Could not place order.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          href="/menu"
          className="inline-flex items-center gap-2 text-sm font-medium text-red-600 hover:underline dark:text-red-400"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Browse Menu</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">

        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-base-300 bg-base-100 shadow-xs dark:border-[#332925] dark:bg-[#1c1614]">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-base-200">
              <img
                src={mainImage}
                alt={item.itemName}
                className="block h-full w-full object-cover object-center"
              />
              {item.vendorIsPremium && (
                <span className="absolute top-4 right-4 inline-flex items-center gap-1 rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-white shadow-sm">
                  <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Premium Vendor</span>
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex flex-wrap gap-3 border-t border-base-300 p-4 dark:border-[#332925]">
                {images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`View image ${idx + 1}`}
                    className={`h-16 w-24 overflow-hidden rounded-xl border-2 transition-all ${idx === activeImageIdx
                      ? "border-red-600 shadow-sm"
                      : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                  >
                    <img
                      src={img}
                      alt={`${item.itemName} thumbnail ${idx + 1}`}
                      className="block h-full w-full object-cover object-center"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-base-300 bg-base-100 p-6 shadow-xs sm:p-8 dark:border-[#332925] dark:bg-[#1c1614]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700 dark:bg-red-950 dark:text-red-300">
                <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                {item.category}
              </span>
              <span className="font-display text-3xl font-extrabold text-red-600 dark:text-red-400">
                {formatCurrency(item.price)}
              </span>
            </div>

            <h1 className="mt-4 font-display text-3xl font-bold text-base-content">
              {item.itemName}
            </h1>

            <div className="mt-4 grid grid-cols-1 gap-3 rounded-2xl border border-base-300 bg-base-200/50 p-4 text-sm sm:grid-cols-2 dark:border-[#332925]">
              <div className="flex items-center gap-2.5">
                <Store className="h-4 w-4 text-red-600 dark:text-red-400" aria-hidden="true" />
                <div>
                  <p className="text-xs text-base-content/60">Pizzeria</p>
                  <p className="font-semibold text-base-content">
                    {item.vendorBusinessName || item.vendorName}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-orange-600 dark:text-orange-400" aria-hidden="true" />
                <div>
                  <p className="text-xs text-base-content/60">Location</p>
                  <p className="font-semibold text-base-content">
                    {item.location}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h2 className="font-display text-lg font-bold text-base-content">
                Description &amp; Ingredients
              </h2>
              <p className="mt-2 whitespace-pre-line text-base leading-relaxed text-base-content/80">
                {item.description}
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm sm:p-7 dark:border-[#332925] dark:bg-[#1c1614]">
            <h2 className="font-display text-2xl font-bold text-base-content">
              Place Your Order
            </h2>
            <p className="mt-1 text-sm text-base-content/75">
              Schedule delivery straight from{" "}
              <span className="font-semibold">
                {item.vendorBusinessName || item.vendorName}
              </span>
              .
            </p>

            {!canOrder ? (
              <div className="mt-6 rounded-2xl border border-amber-300 bg-amber-50/70 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                <div className="flex items-start gap-2.5">
                  <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <div>
                    {item.status !== "approved"
                      ? "This item is not currently approved for customer orders."
                      : isOwnItem
                        ? "Vendors cannot order their own menu items."
                        : currentUser.role === "admin"
                          ? "Admin accounts cannot place customer orders."
                          : "Only customer accounts can place food orders."}
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleOrderSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="order-qty"
                    className="mb-1.5 block text-sm font-medium text-base-content"
                  >
                    Quantity
                  </label>
                  <input
                    id="order-qty"
                    type="number"
                    min={1}
                    max={20}
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(
                        Math.min(20, Math.max(1, Number(e.target.value) || 1))
                      )
                    }
                    className="input input-bordered w-full"
                  />
                </div>

                <div>
                  <label
                    htmlFor="order-date"
                    className="mb-1.5 block text-sm font-medium text-base-content"
                  >
                    Delivery Date <span className="text-error">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="order-date"
                      type="date"
                      required
                      min={getTodayDateString()}
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="input input-bordered w-full"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="order-address"
                    className="mb-1.5 block text-sm font-medium text-base-content"
                  >
                    Delivery Address <span className="text-error">*</span>
                  </label>
                  <textarea
                    id="order-address"
                    rows={2}
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="House / Flat, Road, Area..."
                    className="textarea textarea-bordered w-full"
                  />
                </div>

                <div>
                  <label
                    htmlFor="order-message"
                    className="mb-1.5 block text-sm font-medium text-base-content"
                  >
                    Special Instructions{" "}
                    <span className="text-xs font-normal text-base-content/60">
                      (Optional)
                    </span>
                  </label>
                  <textarea
                    id="order-message"
                    rows={2}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Extra crispy crust, ring bell on arrival..."
                    className="textarea textarea-bordered w-full"
                  />
                </div>

                <div className="rounded-2xl border border-base-300 bg-base-200/60 p-4 dark:border-[#332925]">
                  <div className="flex items-center justify-between text-sm text-base-content/80">
                    <span>
                      {formatCurrency(item.price)} &times; {quantity}
                    </span>
                    <span className="font-display text-xl font-bold text-red-600 dark:text-red-400">
                      {formatCurrency(estimatedTotal)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn w-full border-0 bg-gradient-to-r from-red-600 to-orange-600 text-white hover:from-red-700 hover:to-orange-700"
                >
                  {submitting ? (
                    <span className="loading loading-spinner loading-sm" />
                  ) : (
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>
                    {submitting
                      ? "Submitting Order..."
                      : `Place Order (${formatCurrency(estimatedTotal)})`}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function MenuItemDetailsClient({ id }) {
  return (
    <PrivateRoute>
      {(user) => <MenuItemDetailsInner id={id} currentUser={user} />}
    </PrivateRoute>
  );
}
