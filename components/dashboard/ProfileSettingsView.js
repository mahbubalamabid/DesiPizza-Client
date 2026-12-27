"use client";

import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { Upload, Trash2, Save, User as UserIcon } from "lucide-react";
import { apiFetch, uploadImageToImgBB } from "../../lib/api";
import { authClient } from "../../lib/auth-client";

export default function ProfileSettingsView({ user, onProfileUpdated }) {
  const [name, setName] = useState(user?.name || "");
  const [businessName, setBusinessName] = useState(user?.businessName || "");
  const [image, setImage] = useState(user?.image || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      setImage(url);
      toast.success("Profile photo uploaded!");
    } catch (err) {
      toast.error(err.message || "Failed to upload image.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }

    setSaving(true);
    try {
      const res = await apiFetch("/api/users/me", {
        method: "PATCH",
        body: {
          name: name.trim(),
          image: image.trim(),
          ...(user.role === "vendor"
            ? { businessName: businessName.trim() }
            : {}),
        },
      });
      await authClient.getSession();
      toast.success(res.message || "Profile updated!");
      if (onProfileUpdated) {
        onProfileUpdated(res.user);
      }
    } catch (err) {
      toast.error(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-base-300 bg-base-100 p-6 shadow-xs sm:p-8 dark:border-[#332925] dark:bg-[#1c1614]">
      <h2 className="font-display text-xl font-bold text-base-content">
        Account Information
      </h2>
      <p className="mt-1 text-sm text-base-content/75">
        Update your personal details and profile photo. Role and subscription
        tier are managed securely on the server.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <span className="mb-2 block text-sm font-medium text-base-content">
            Profile Photo
          </span>
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-dashed border-base-300 bg-base-200/50 p-4 dark:border-[#332925]">
            {image ? (
              <img
                src={image}
                alt={name || "Profile"}
                className="h-16 w-16 rounded-full border-2 border-red-500 object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-base-300/70 text-base-content/50">
                <UserIcon className="h-6 w-6" aria-hidden="true" />
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleImageUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="btn btn-sm btn-outline border-base-300"
              >
                {uploading ? (
                  <span className="loading loading-spinner loading-xs" />
                ) : (
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{uploading ? "Uploading..." : "Upload Photo"}</span>
              </button>
              {image && !uploading && (
                <button
                  type="button"
                  onClick={() => setImage("")}
                  className="btn btn-sm btn-ghost text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="profile-name"
            className="mb-1.5 block text-sm font-medium text-base-content"
          >
            Full Name
          </label>
          <input
            id="profile-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input input-bordered w-full"
          />
        </div>

        <div>
          <label
            htmlFor="profile-email"
            className="mb-1.5 block text-sm font-medium text-base-content"
          >
            Email Address
          </label>
          <input
            id="profile-email"
            type="email"
            disabled
            value={user?.email || ""}
            className="input input-bordered w-full opacity-70"
          />
        </div>

        {user?.role === "vendor" && (
          <div>
            <label
              htmlFor="profile-business"
              className="mb-1.5 block text-sm font-medium text-base-content"
            >
              Restaurant / Business Name
            </label>
            <input
              id="profile-business"
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="input input-bordered w-full"
            />
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-base-300 bg-base-200/50 p-4 text-sm sm:grid-cols-2 dark:border-[#332925]">
          <div>
            <span className="text-xs text-base-content/60">Account Role</span>
            <p className="font-semibold capitalize">{user?.role}</p>
          </div>
          {user?.role === "vendor" && (
            <div>
              <span className="text-xs text-base-content/60">
                Subscription Plan
              </span>
              <p className="font-semibold capitalize">
                {user?.subscriptionPlan || "free"}
              </p>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={saving || uploading}
          className="btn border-0 bg-gradient-to-r from-red-600 to-orange-600 text-white hover:from-red-700 hover:to-orange-700"
        >
          {saving ? (
            <span className="loading loading-spinner loading-sm" />
          ) : (
            <Save className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{saving ? "Saving Changes..." : "Save Changes"}</span>
        </button>
      </form>
    </div>
  );
}
