import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-base-300 bg-base-100 text-base-content dark:border-[#332925] dark:bg-[#110d0c]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center">
          <Link
            href="/"
            className="font-display text-2xl font-extrabold tracking-tight text-red-600 dark:text-red-400"
          >
            DesiPizza
          </Link>
          <p className="mt-2 max-w-md text-sm text-base-content/65">
            Oven-fresh pizza from trusted kitchens across Dhaka, Chattogram &amp; Sylhet.
          </p>

          <div className="mt-6 w-full border-t border-base-300/70 pt-5 text-xs text-base-content/55 dark:border-[#2a211e]">
            &copy; {new Date().getFullYear()} DesiPizza. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
