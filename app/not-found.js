import Link from "next/link";
import { Pizza, ArrowLeft } from "lucide-react";

export default function NotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400">
        <Pizza className="h-8 w-8" aria-hidden="true" />
      </div>
      <h1 className="mt-5 font-display text-4xl font-extrabold text-base-content">
        404 — Slice Not Found
      </h1>
      <p className="mt-3 max-w-md text-base text-base-content/75">
        The page you are looking for does not exist or may have been moved.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="btn border-0 bg-gradient-to-r from-red-600 to-orange-600 text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
        <Link
          href="/menu"
          className="btn btn-outline border-red-600 text-red-700 dark:border-red-400 dark:text-red-300"
        >
          Browse Menu
        </Link>
      </div>
    </section>
  );
}
