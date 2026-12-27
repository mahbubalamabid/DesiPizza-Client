"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { FilePlus2, Upload, X, Award } from "lucide-react";
import PrivateRoute from "../../../../components/PrivateRoute";
import DashboardShell from "../../../../components/dashboard/DashboardShell";
import { apiFetch, uploadImageToImgBB } from "../../../../lib/api";
import { FREE_PLAN_ITEM_LIMIT, PIZZA_CATEGORIES } from "../../../../lib/constants";

function VendorAddItemInner({ user }) {
  const router = useRouter();
  const [itemName, setItemName] = useState("");
  const [category, setCategory] = useState(PIZZA_CATEGORIES[0]);
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeSlotCount, setActiveSlotCount] = useState(0);
  const [checkingSlots, setCheckingSlots] = useState(true);
  const fileRef = useRef(null);

  const isPremium = user.subscriptionPlan === "premium" || user.premium === true;

  useEffect(() => {
    let active = true;
    async function loadCount() {
      try {
        const items = await apiFetch("/api/menu-items/vendor/my-items");
        if (!active) return;
        const used = Array.isArray(items)
          ? items.filter((i) => i.status === "pending" || i.status === "approved").length
          : 0;
        setActiveSlotCount(used);
      } catch {

      } finally {
        if (active) setCheckingSlots(false);
      }
    }
    loadCount();
    return () => {
      active = false;
    };
  }, []);

  const limitReached = !isPremium && !checkingSlots && activeSlotCount >= FREE_PLAN_ITEM_LIMIT;

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remaining = 5 - images.length;
    const toUpload = files.slice(0, remaining);

    setUploading(true);
    try {
      const uploadedUrls = [];
      for (const file of toUpload) {
        const url = await uploadImageToImgBB(file);
        uploadedUrls.push(url);
      }
      setImages((prev) => [...prev, ...uploadedUrls].slice(0, 5));
      toast.success(
        `${uploadedUrls.length} image${uploadedUrls.length > 1 ? "s" : ""} uploaded!`
      );
    } catch (err) {
      toast.error(err.message || "Failed to upload image to ImgBB.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (uploading) {
      toast.error("Please wait for image uploads to finish.");
      return;
    }
    if (images.length === 0) {
      toast.error("Please upload at least one item image using ImgBB.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch("/api/menu-items", {
        method: "POST",
        body: {
          itemName: itemName.trim(),
          category,
          price: Number(price),
          location: location.trim(),
          description: description.trim(),
          images,
        },
      });
      toast.success(res.message || "Menu item submitted for admin approval!");
      router.push("/dashboard/vendor/menu-items");
    } catch (err) {
      toast.error(err.message || "Could not create menu item.");
      if (err.code === "FREE_LIMIT_REACHED") {
        setActiveSlotCount(FREE_PLAN_ITEM_LIMIT);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell
      user={user}
      title="Add Menu Item"
    >
      {limitReached ? (
        <div className="mx-auto max-w-2xl rounded-3xl border border-amber-300 bg-base-100 p-8 text-center shadow-sm dark:border-amber-800 dark:bg-[#1c1614]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-300">
            <Award className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-2xl font-bold text-base-content">
            Free Plan Limit Reached ({FREE_PLAN_ITEM_LIMIT}/{FREE_PLAN_ITEM_LIMIT})
          </h2>
          <p className="mt-2 text-sm text-base-content/75">
            Free vendor accounts can have up to {FREE_PLAN_ITEM_LIMIT} active or
            pending menu items at a time. Upgrade to DesiPizza Premium to unlock
            unlimited menu items, a Premium badge, and featured homepage placement.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/dashboard/vendor/subscription"
              className="btn border-0 bg-gradient-to-r from-red-600 to-orange-600 text-white"
            >
              <Award className="h-4 w-4" aria-hidden="true" />
              <span>Upgrade to Premium</span>
            </Link>
            <Link href="/dashboard/vendor/menu-items" className="btn btn-outline">
              Manage Existing Items
            </Link>
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-2xl rounded-3xl border border-base-300 bg-base-100 p-6 shadow-xs sm:p-8 dark:border-[#332925] dark:bg-[#1c1614]">
          {!isPremium && !checkingSlots && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-base-300 bg-base-200/70 px-4 py-3 text-xs dark:border-[#332925]">
              <span>
                Free Plan usage:{" "}
                <strong>
                  {activeSlotCount} / {FREE_PLAN_ITEM_LIMIT}
                </strong>{" "}
                active or pending items
              </span>
              <Link
                href="/dashboard/vendor/subscription"
                className="font-semibold text-red-600 hover:underline dark:text-red-400"
              >
                Upgrade for Unlimited &rarr;
              </Link>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="item-name"
                className="mb-1.5 block text-sm font-medium"
              >
                Item Name <span className="text-error">*</span>
              </label>
              <input
                id="item-name"
                type="text"
                required
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="e.g., Wood-Fired Truffle Margherita"
                className="input input-bordered w-full"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="item-category"
                  className="mb-1.5 block text-sm font-medium"
                >
                  Category <span className="text-error">*</span>
                </label>
                <select
                  id="item-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="select select-bordered w-full"
                >
                  {PIZZA_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="item-price"
                  className="mb-1.5 block text-sm font-medium"
                >
                  Price (৳ BDT) <span className="text-error">*</span>
                </label>
                <input
                  id="item-price"
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="650"
                  className="input input-bordered w-full"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="item-location"
                className="mb-1.5 block text-sm font-medium"
              >
                Location (Area / City) <span className="text-error">*</span>
              </label>
              <input
                id="item-location"
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Banani, Dhaka"
                className="input input-bordered w-full"
              />
            </div>

            <div>
              <label
                htmlFor="item-description"
                className="mb-1.5 block text-sm font-medium"
              >
                Description <span className="text-error">*</span>
              </label>
              <textarea
                id="item-description"
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe crust, sauce, cheeses, toppings, and serving size..."
                className="textarea textarea-bordered w-full"
              />
            </div>

            <div>
              <span className="mb-1.5 block text-sm font-medium">
                Item Images (ImgBB File Upload, 1–5 images){" "}
                <span className="text-error">*</span>
              </span>
              <div className="rounded-2xl border border-dashed border-base-300 bg-base-200/50 p-4 dark:border-[#332925]">
                <div className="flex flex-wrap items-center gap-3">
                  {images.map((url, idx) => (
                    <div key={`${url}-${idx}`} className="relative">
                      <img
                        src={url}
                        alt={`Uploaded pizza ${idx + 1}`}
                        className="h-20 w-24 rounded-xl border border-base-300 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setImages((prev) => prev.filter((_, i) => i !== idx))
                        }
                        aria-label="Remove image"
                        className="btn btn-circle btn-xs absolute -top-2 -right-2 border-0 bg-red-600 text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}

                  {images.length < 5 && (
                    <>
                      <input
                        ref={fileRef}
                        type="file"
                        multiple
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        disabled={uploading}
                        onClick={() => fileRef.current?.click()}
                        className="flex h-20 w-32 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-red-400 bg-base-100 text-xs font-medium text-red-600 hover:bg-red-50 dark:bg-[#1c1614] dark:text-red-400 dark:hover:bg-red-950/30"
                      >
                        {uploading ? (
                          <span className="loading loading-spinner loading-sm" />
                        ) : (
                          <Upload className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span>
                          {uploading ? "Uploading..." : "Upload Image"}
                        </span>
                      </button>
                    </>
                  )}
                </div>
                <p className="mt-2 text-xs text-base-content/60">
                  Supported formats: JPG, PNG, WebP, GIF (max 5 MB per file).
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || uploading}
              className="btn w-full border-0 bg-gradient-to-r from-red-600 to-orange-600 text-white hover:from-red-700 hover:to-orange-700"
            >
              {submitting ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                <PlusCircle className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {submitting ? "Submitting Item..." : "Submit Menu Item"}
              </span>
            </button>
          </form>
        </div>
      )}
    </DashboardShell>
  );
}

export default function VendorAddItemPage() {
  return (
    <PrivateRoute allowedRoles={["vendor"]}>
      {(user) => <VendorAddItemInner user={user} />}
    </PrivateRoute>
  );
}
