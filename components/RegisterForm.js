"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Eye,
  EyeOff,
  UserCheck,
  Upload,
  Trash2,
  Store,
  User as UserIcon,
} from "lucide-react";
import { signIn, signUp, useSession } from "../lib/auth-client";
import { uploadImageToImgBB } from "../lib/api";
import { getDashboardPathForRole } from "../lib/constants";
import {
  validateEmail,
  validateRegisterName,
  validateRegisterPassword,
} from "../lib/authValidation";

export default function RegisterForm() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("customer");
  const [businessName, setBusinessName] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [errors, setErrors] = useState({
    name: "",
    email: "",
    businessName: "",
    password: "",
  });
  const [touched, setTouched] = useState({
    name: false,
    email: false,
    businessName: false,
    password: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const businessRef = useRef(null);
  const passwordRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isPending && session?.user) {
      router.replace(getDashboardPathForRole(session.user.role || "customer"));
    }
  }, [isPending, session, router]);

  const validateField = (field, value) => {
    if (field === "name") return validateRegisterName(value);
    if (field === "email") return validateEmail(value);
    if (field === "password") return validateRegisterPassword(value);
    if (field === "businessName" && role === "vendor" && value.trim().length < 2) {
      return "Restaurant / business name must be at least 2 characters.";
    }
    return "";
  };

  const handleBlur = (field, value) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
  };

  const handleChange = (field, value) => {
    if (field === "name") setName(value);
    if (field === "email") setEmail(value);
    if (field === "businessName") setBusinessName(value);
    if (field === "password") setPassword(value);

    if (touched[field] && errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
    }
  };

  const handleImageFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadError("");
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowed.includes(file.type)) {
      const msg = "Please choose a JPG, PNG, WebP, or GIF image.";
      setUploadError(msg);
      toast.error(msg);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      const msg = "Profile image must be 5 MB or smaller.";
      setUploadError(msg);
      toast.error(msg);
      return;
    }

    setUploadingImage(true);
    try {
      const uploadedUrl = await uploadImageToImgBB(file);
      setPhotoURL(uploadedUrl);
      toast.success("Profile photo uploaded!");
    } catch (err) {
      const msg = err.message || "Could not upload profile photo.";
      setUploadError(msg);
      toast.error(msg);
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (uploadingImage) {
      toast.error("Please wait for your profile image to finish uploading.");
      return;
    }

    const nextErrors = {
      name: validateRegisterName(name),
      email: validateEmail(email),
      businessName:
        role === "vendor" && businessName.trim().length < 2
          ? "Restaurant / business name must be at least 2 characters."
          : "",
      password: validateRegisterPassword(password),
    };

    setTouched({
      name: true,
      email: true,
      businessName: true,
      password: true,
    });
    setErrors(nextErrors);

    if (nextErrors.name) {
      toast.error(nextErrors.name);
      nameRef.current?.focus();
      return;
    }
    if (nextErrors.email) {
      toast.error(nextErrors.email);
      emailRef.current?.focus();
      return;
    }
    if (nextErrors.businessName) {
      toast.error(nextErrors.businessName);
      businessRef.current?.focus();
      return;
    }
    if (nextErrors.password) {
      toast.error(nextErrors.password);
      passwordRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    const { error } = await signUp.email({
      name: name.trim(),
      email: email.trim(),
      image: photoURL.trim() || undefined,
      password,
      role,
      businessName: role === "vendor" ? businessName.trim() : "",
    });
    setIsSubmitting(false);

    if (error) {
      toast.error(error.message || "Could not create account.");
      return;
    }

    toast.success(
      role === "vendor"
        ? "Restaurant account created! Welcome to DesiPizza."
        : "Account created! Welcome to DesiPizza."
    );
    router.push(getDashboardPathForRole(role));
    router.refresh();
  };

  const handleGoogleSignup = async () => {
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
    });

    if (error) {
      toast.error(error.message || "Google sign in failed.");
    }
  };

  return (
    <section className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm sm:p-8 dark:border-[#332925] dark:bg-[#1c1614]">
        <h1
          id="register-heading"
          className="font-display text-2xl font-bold tracking-tight text-base-content"
        >
          Create Your DesiPizza Account
        </h1>
        <p className="mt-2 text-sm text-base-content/75">
          Join as a hungry customer or register your pizzeria to publish menus.
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          aria-labelledby="register-heading"
          className="mt-6 space-y-5"
        >
          <div>
            <span className="mb-2 block text-sm font-medium text-base-content">
              Account Role <span aria-hidden="true" className="text-error">*</span>
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setRole("customer");
                  setErrors((prev) => ({ ...prev, businessName: "" }));
                }}
                aria-pressed={role === "customer"}
                className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold transition-all ${
                  role === "customer"
                    ? "border-red-600 bg-red-50 text-red-700 shadow-xs dark:border-red-500 dark:bg-red-950/60 dark:text-red-200"
                    : "border-base-300 bg-base-100 text-base-content/75 hover:border-red-300"
                }`}
              >
                <UserIcon className="h-4 w-4" aria-hidden="true" />
                <span>Customer</span>
              </button>

              <button
                type="button"
                onClick={() => setRole("vendor")}
                aria-pressed={role === "vendor"}
                className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold transition-all ${
                  role === "vendor"
                    ? "border-red-600 bg-red-50 text-red-700 shadow-xs dark:border-red-500 dark:bg-red-950/60 dark:text-red-200"
                    : "border-base-300 bg-base-100 text-base-content/75 hover:border-red-300"
                }`}
              >
                <Store className="h-4 w-4" aria-hidden="true" />
                <span>Vendor (Restaurant)</span>
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="register-name"
              className="mb-1.5 block text-sm font-medium text-base-content"
            >
              Full Name <span aria-hidden="true" className="text-error">*</span>
            </label>
            <input
              ref={nameRef}
              id="register-name"
              name="name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => handleChange("name", e.target.value)}
              onBlur={(e) => handleBlur("name", e.target.value)}
              aria-invalid={errors.name ? "true" : "false"}
              placeholder="Your full name"
              className={`input input-bordered w-full ${
                errors.name ? "input-error" : ""
              }`}
            />
            {errors.name && (
              <p className="mt-1.5 text-sm text-error">{errors.name}</p>
            )}
          </div>

          {role === "vendor" && (
            <div>
              <label
                htmlFor="register-business"
                className="mb-1.5 block text-sm font-medium text-base-content"
              >
                Restaurant / Kitchen Name{" "}
                <span aria-hidden="true" className="text-error">*</span>
              </label>
              <input
                ref={businessRef}
                id="register-business"
                name="businessName"
                type="text"
                required
                value={businessName}
                onChange={(e) => handleChange("businessName", e.target.value)}
                onBlur={(e) => handleBlur("businessName", e.target.value)}
                aria-invalid={errors.businessName ? "true" : "false"}
                placeholder="e.g., Napoli Woodfire Kitchen"
                className={`input input-bordered w-full ${
                  errors.businessName ? "input-error" : ""
                }`}
              />
              {errors.businessName && (
                <p className="mt-1.5 text-sm text-error">
                  {errors.businessName}
                </p>
              )}
            </div>
          )}

          <div>
            <label
              htmlFor="register-email"
              className="mb-1.5 block text-sm font-medium text-base-content"
            >
              Email <span aria-hidden="true" className="text-error">*</span>
            </label>
            <input
              ref={emailRef}
              id="register-email"
              name="email"
              type="email"
              required
              autoComplete="username"
              spellCheck={false}
              value={email}
              onChange={(e) => handleChange("email", e.target.value)}
              onBlur={(e) => handleBlur("email", e.target.value)}
              aria-invalid={errors.email ? "true" : "false"}
              placeholder="you@example.com"
              className={`input input-bordered w-full ${
                errors.email ? "input-error" : ""
              }`}
            />
            {errors.email && (
              <p className="mt-1.5 text-sm text-error">{errors.email}</p>
            )}
          </div>

          <div>
            <span className="mb-1.5 block text-sm font-medium text-base-content">
              Profile Image{" "}
              <span className="text-xs font-normal text-base-content/60">
                (Optional — can be skipped)
              </span>
            </span>

            <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-dashed border-base-300 bg-base-200/50 p-4 dark:border-[#332925]">
              {photoURL ? (
                <img
                  src={photoURL}
                  alt="Profile preview"
                  className="h-16 w-16 rounded-full border-2 border-red-500 object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-base-300/70 text-base-content/50">
                  <UserIcon className="h-6 w-6" aria-hidden="true" />
                </div>
              )}

              <div className="flex flex-1 flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  id="register-photo-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleImageFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingImage}
                  onClick={() => fileInputRef.current?.click()}
                  className="btn btn-sm btn-outline border-base-300 hover:border-red-500 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/50 dark:hover:text-red-300"
                >
                  {uploadingImage ? (
                    <span className="loading loading-spinner loading-xs" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {uploadingImage
                      ? "Uploading..."
                      : photoURL
                        ? "Change Image"
                        : "Upload Image"}
                  </span>
                </button>

                {photoURL && !uploadingImage && (
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoURL("");
                      setUploadError("");
                    }}
                    className="btn btn-sm btn-ghost text-red-600 hover:bg-red-50 dark:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            </div>
            {uploadError && (
              <p className="mt-1.5 text-sm text-error">{uploadError}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="mb-1 block text-sm font-medium text-base-content"
            >
              Password <span aria-hidden="true" className="text-error">*</span>
            </label>
            <p className="mb-1.5 text-xs text-base-content/70">
              Minimum 6 characters with at least one uppercase and one lowercase
              letter.
            </p>
            <div className="relative">
              <input
                ref={passwordRef}
                id="register-password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => handleChange("password", e.target.value)}
                onBlur={(e) => handleBlur("password", e.target.value)}
                aria-invalid={errors.password ? "true" : "false"}
                placeholder="Create a strong password"
                className={`input input-bordered w-full pr-11 ${
                  errors.password ? "input-error" : ""
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-pressed={showPassword}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-2 flex items-center px-2 text-base-content/70 hover:text-base-content"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1.5 text-sm text-error">{errors.password}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting || uploadingImage}
            className="btn w-full border-0 bg-gradient-to-r from-red-600 to-orange-600 text-white hover:from-red-700 hover:to-orange-700"
          >
            {isSubmitting ? (
              <span className="loading loading-spinner loading-sm" />
            ) : (
              <UserCheck className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{isSubmitting ? "Creating account..." : "Sign Up"}</span>
          </button>
        </form>

        <div className="divider text-xs text-base-content/60">OR</div>

        <button
          type="button"
          onClick={handleGoogleSignup}
          className="btn btn-outline w-full border-base-300 hover:bg-base-200 hover:text-base-content"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"
            />
          </svg>
          <span>Continue with Google (Customer)</span>
        </button>

        <p className="mt-6 text-center text-sm text-base-content/80">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-red-600 hover:underline dark:text-red-400"
          >
            Sign In
          </Link>
        </p>
      </div>
    </section>
  );
}
