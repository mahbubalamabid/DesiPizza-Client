"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  PlusCircle,
  Pencil,
  Trash2,
  Power,
  Upload,
  X,
} from "lucide-react";
import PrivateRoute from "../../../../components/PrivateRoute";
import DashboardShell from "../../../../components/dashboard/DashboardShell";
import StatusBadge from "../../../../components/dashboard/StatusBadge";
import ConfirmDialog from "../../../../components/dashboard/ConfirmDialog";
import { apiFetch, uploadImageToImgBB } from "../../../../lib/api";
import { PIZZA_CATEGORIES, formatCurrency } from "../../../../lib/constants";

function VendorMenuItemsInner({ user }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editItem, setEditItem] = useState(null);
  const [editForm, setEditForm] = useState({
    itemName: "",
    category: PIZZA_CATEGORIES[0],
    price: "",
    location: "",
    description: "",
    images: [],
  });
  const [uploadingImg, setUploadingImg] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const editFileRef = useRef(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    async function fetchItems() {
      try {
        const data = await apiFetch("/api/menu-items/vendor/my-items");
        if (active) setItems(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) setError(err.message || "Could not load your menu items.");
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchItems();
    return () => {
      active = false;
    };
  }, []);

  const openEditModal = (item) => {
    setEditItem(item);
    setEditForm({
      itemName: item.itemName || "",
      category: item.category || PIZZA_CATEGORIES[0],
      price: String(item.price || ""),
      location: item.location || "",
      description: item.description || "",
      images: Array.isArray(item.images) ? [...item.images] : [],
    });
  };

  const handleEditImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const url = await uploadImageToImgBB(file);
      setEditForm((prev) => ({
        ...prev,
        images: [...prev.images, url].slice(0, 5),
      }));
      toast.success("Image uploaded!");
    } catch (err) {
      toast.error(err.message || "Failed to upload image.");
    } finally {
      setUploadingImg(false);
      if (editFileRef.current) editFileRef.current.value = "";
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editItem) return;

    setSavingEdit(true);
    try {
      const res = await apiFetch(`/api/menu-items/${editItem._id}`, {
        method: "PATCH",
        body: {
          itemName: editForm.itemName,
          category: editForm.category,
          price: Number(editForm.price),
          location: editForm.location,
          description: editForm.description,
          images: editForm.images,
        },
      });
      toast.success(res.message || "Menu item updated!");
      setItems((prev) =>
        prev.map((it) => (it._id === editItem._id ? res.item : it))
      );
      setEditItem(null);
    } catch (err) {
      toast.error(err.message || "Could not update menu item.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleAvailability = async (item) => {
    const target = item.status === "inactive" ? "active" : "inactive";
    try {
      const res = await apiFetch(`/api/menu-items/${item._id}`, {
        method: "PATCH",
        body: { availability: target },
      });
      toast.success(res.message || "Availability updated.");
      setItems((prev) =>
        prev.map((it) =>
          it._id === item._id ? { ...it, status: res.status } : it
        )
      );
    } catch (err) {
      toast.error(err.message || "Could not change availability.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await apiFetch(`/api/menu-items/${deleteTarget._id}`, {
        method: "DELETE",
      });
      toast.success(res.message || "Menu item deleted.");
      setItems((prev) => prev.filter((it) => it._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message || "Could not delete menu item.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardShell
      user={user}
      title="My Menu Items"
      subtitle="Manage your published pizzas, pricing, availability, and approval status"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-base-content/75">
          Total items: <strong>{items.length}</strong>
        </p>
        <Link
          href="/dashboard/vendor/add-item"
          className="btn btn-sm border-0 bg-gradient-to-r from-red-600 to-orange-600 text-white"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          <span>Add Menu Item</span>
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-24 animate-pulse rounded-2xl bg-base-300" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-300 bg-red-50/60 p-6 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-base-300 bg-base-100 p-10 text-center dark:border-[#332925] dark:bg-[#1c1614]">
          <p className="font-display text-xl font-bold text-base-content">
            No Menu Items Yet
          </p>
          <p className="mt-2 text-sm text-base-content/75">
            Create your first pizza dish to get started.
          </p>
          <Link
            href="/dashboard/vendor/add-item"
            className="btn btn-sm mt-5 border-0 bg-gradient-to-r from-red-600 to-orange-600 text-white"
          >
            Add First Menu Item
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100 shadow-xs dark:border-[#332925] dark:bg-[#1c1614]">
          <table className="table w-full">
            <thead>
              <tr className="border-b border-base-300 text-xs uppercase dark:border-[#332925]">
                <th>Item</th>
                <th>Category</th>
                <th>Price</th>
                <th>Location</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr
                  key={item._id}
                  className="border-b border-base-300/60 last:border-0 dark:border-[#332925]/60"
                >
                  <td>
                    <div className="flex items-center gap-3">
                      <img
                        src={item.images?.[0] || "/images/pizza-fallback.jpg"}
                        alt={item.itemName}
                        className="block h-12 w-12 shrink-0 rounded-xl object-cover object-center"
                      />
                      <div>
                        <p className="font-semibold text-base-content">
                          {item.itemName}
                        </p>
                        <p className="max-w-[220px] truncate text-xs text-base-content/65">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="text-sm">{item.category}</td>
                  <td className="font-semibold text-red-600 dark:text-red-400">
                    {formatCurrency(item.price)}
                  </td>
                  <td className="text-sm">{item.location}</td>
                  <td>
                    <StatusBadge status={item.status} />
                  </td>
                  <td>
                    <div className="flex justify-end gap-2">
                      {item.status !== "rejected" && (
                        <button
                          type="button"
                          onClick={() => handleToggleAvailability(item)}
                          title={
                            item.status === "inactive"
                              ? "Set Active"
                              : "Set Inactive"
                          }
                          className="btn btn-xs btn-outline border-base-300"
                        >
                          <Power className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {item.status === "inactive"
                              ? "Activate"
                              : "Pause"}
                          </span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="btn btn-xs btn-outline border-base-300"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="btn btn-xs border-0 bg-red-600 text-white hover:bg-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-base-300 bg-base-100 p-6 shadow-2xl dark:border-[#332925] dark:bg-[#1c1614]">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-base-content">
                Edit Menu Item
              </h3>
              <button
                type="button"
                onClick={() => setEditItem(null)}
                className="btn btn-ghost btn-xs btn-circle"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-1 text-xs text-base-content/65">
              Editing an approved item resets its status to Pending for admin
              review.
            </p>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Item Name
                </label>
                <input
                  type="text"
                  required
                  value={editForm.itemName}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, itemName: e.target.value }))
                  }
                  className="input input-bordered w-full"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Category
                  </label>
                  <select
                    value={editForm.category}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, category: e.target.value }))
                    }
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
                  <label className="mb-1 block text-sm font-medium">
                    Price (৳ BDT)
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={editForm.price}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, price: e.target.value }))
                    }
                    className="input input-bordered w-full"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Location
                </label>
                <input
                  type="text"
                  required
                  value={editForm.location}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, location: e.target.value }))
                  }
                  className="input input-bordered w-full"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, description: e.target.value }))
                  }
                  className="textarea textarea-bordered w-full"
                />
              </div>

              <div>
                <span className="mb-2 block text-sm font-medium">
                  Item Images ({editForm.images.length}/5)
                </span>
                <div className="flex flex-wrap gap-2">
                  {editForm.images.map((url, idx) => (
                    <div key={`${url}-${idx}`} className="relative">
                      <img
                        src={url}
                        alt="Menu item"
                        className="block h-16 w-20 shrink-0 rounded-xl border border-base-300 object-cover object-center"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditForm((p) => ({
                            ...p,
                            images: p.images.filter((_, i) => i !== idx),
                          }))
                        }
                        className="btn btn-circle btn-xs absolute -top-2 -right-2 border-0 bg-red-600 text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  {editForm.images.length < 5 && (
                    <>
                      <input
                        ref={editFileRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handleEditImageUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        disabled={uploadingImg}
                        onClick={() => editFileRef.current?.click()}
                        className="flex h-16 w-24 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-base-300 text-xs hover:border-red-500"
                      >
                        {uploadingImg ? (
                          <span className="loading loading-spinner loading-xs" />
                        ) : (
                          <Upload className="h-4 w-4" />
                        )}
                        <span>Add</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditItem(null)}
                  className="btn btn-sm btn-ghost"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit || uploadingImg}
                  className="btn btn-sm border-0 bg-gradient-to-r from-red-600 to-orange-600 text-white"
                >
                  {savingEdit && (
                    <span className="loading loading-spinner loading-xs" />
                  )}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Menu Item?"
        description={`Are you sure you want to permanently delete "${deleteTarget?.itemName}"?`}
        confirmLabel="Delete Item"
        destructive
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </DashboardShell>
  );
}

export default function VendorMenuItemsPage() {
  return (
    <PrivateRoute allowedRoles={["vendor"]}>
      {(user) => <VendorMenuItemsInner user={user} />}
    </PrivateRoute>
  );
}
