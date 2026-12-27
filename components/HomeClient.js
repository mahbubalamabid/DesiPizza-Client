"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ChefHat,
  Timer,
  BadgeCheck,
  Bike,
  ArrowRight,
  Navigation,
  Compass,
  Package,
} from "lucide-react";
import { SERVER_URL } from "../lib/serverUrl";
import { CATEGORY_DETAILS } from "../lib/constants";
import MenuItemCard from "./MenuItemCard";

const WHY_CHOOSE = [
  {
    title: "Deshi-Spiced & Oven-Fresh",
    description:
      "Every local kitchen on DesiPizza is reviewed by our team before their pizzas go live across Bangladesh.",
    icon: ChefHat,
  },
  {
    title: "Scheduled Delivery Dates",
    description:
      "Pick your preferred delivery date and send spice or crust notes straight to your neighborhood kitchen.",
    icon: Timer,
  },
  {
    title: "Live Order Tracking",
    description:
      "Follow every step from order placement to kitchen acceptance right from your DesiPizza dashboard.",
    icon: BadgeCheck,
  },
];

const HOW_IT_WORKS = [
  {
    title: "Explore Local Kitchens",
    description:
      "Search by pizza style, Dhaka or Chattogram area, or Taka budget across verified local pizzerias.",
    icon: Compass,
  },
  {
    title: "Customize & Order",
    description:
      "Choose your delivery date, address, and extra cheese, chili flakes, or crust instructions.",
    icon: Package,
  },
  {
    title: "Hot to Your Doorstep",
    description:
      "The kitchen reviews and accepts your order right away—piping hot pizza delivered across your city.",
    icon: Bike,
  },
];

export default function HomeClient() {
  const [featuredItems, setFeaturedItems] = useState([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [featuredError, setFeaturedError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchFeatured() {
      try {
        const res = await fetch(`${SERVER_URL}/api/menu-items/featured?limit=6`);
        if (!res.ok) {
          throw new Error("Could not load featured pizzas.");
        }
        const data = await res.json();
        if (active) {
          setFeaturedItems(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) {
          setFeaturedError(err.message || "Unable to load featured items.");
        }
      } finally {
        if (active) {
          setLoadingFeatured(false);
        }
      }
    }

    fetchFeatured();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>

      <section className="relative overflow-hidden border-b border-base-300 bg-gradient-to-br from-red-50 via-[#fffbf5] to-orange-50 dark:border-[#332925] dark:from-[#240d0a] dark:via-[#110d0c] dark:to-[#1f120b]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="lg:col-span-6"
          >
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-base-content sm:text-5xl lg:text-6xl">
              Hot &amp; Fresh Pizza Delivered to Your Door
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-base-content/80 sm:text-lg">
              Discover Bangladesh&apos;s favourite local pizza kitchens—from Banani
              and Dhanmondi to Chattogram &amp; Sylhet—and order oven-fresh pies in Taka.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/menu"
                className="btn border-0 bg-gradient-to-r from-red-600 to-orange-600 px-6 text-white shadow-sm hover:from-red-700 hover:to-orange-700"
              >
                <span>Explore Pizza Menu</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/register"
                className="btn btn-outline border-red-600 text-red-700 hover:bg-red-600 hover:text-white dark:border-red-400 dark:text-red-300 dark:hover:bg-red-600 dark:hover:text-white"
              >
                Open a Vendor Kitchen
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: "easeOut", delay: 0.08 }}
            className="lg:col-span-6"
          >
            <div className="relative overflow-hidden rounded-3xl border border-base-300 bg-base-100 shadow-xl dark:border-[#332925]">
              <img
                src="/images/hero-pizza.jpg"
                alt="Wood-fired pepperoni and basil margherita pizza with charred crust"
                className="block aspect-[16/11] w-full object-cover object-center"
              />
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-base-300 bg-base-100/95 px-5 py-4 backdrop-blur dark:border-[#332925] dark:bg-[#1c1614]/95">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400">
                    <ChefHat className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-base-content">
                      Stone-Baked Daily
                    </p>
                    <p className="text-xs text-base-content/70">
                      Approved Bangladeshi kitchens only
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-orange-700 dark:text-orange-300">
                  <Navigation className="h-4 w-4" aria-hidden="true" />
                  <span>Dhaka &amp; Nationwide</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-base-content">
              Featured Menu Items
            </h2>
            <p className="mt-2 max-w-2xl text-base text-base-content/75">
              Hand-picked oven-fresh pizzas and sides from approved local
              pizzerias.
            </p>
          </div>
          <Link
            href="/menu"
            className="btn btn-sm border-0 bg-gradient-to-r from-red-600 to-orange-600 text-white hover:from-red-700 hover:to-orange-700"
          >
            <span>Browse Full Menu</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {loadingFeatured ? (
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
        ) : featuredError ? (
          <div className="rounded-2xl border border-base-300 bg-base-200/70 p-8 text-center dark:border-[#332925]">
            <p className="font-semibold text-base-content">{featuredError}</p>
            <p className="mt-1 text-sm text-base-content/70">
              Start the Express backend server or check your connection to view
              live menu items.
            </p>
          </div>
        ) : featuredItems.length === 0 ? (
          <div className="rounded-2xl border border-base-300 bg-base-200/70 p-10 text-center dark:border-[#332925]">
            <p className="font-display text-lg font-bold text-base-content">
              Fresh Pizzas Coming Soon
            </p>
            <p className="mt-1 text-sm text-base-content/75">
              Vendors are prepping their ovens! Register as a vendor to publish
              your first pizza menu item.
            </p>
            <div className="mt-5">
              <Link
                href="/register"
                className="btn btn-sm border-0 bg-gradient-to-r from-red-600 to-orange-600 text-white"
              >
                Register as Vendor
              </Link>
            </div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {featuredItems.map((item) => (
              <MenuItemCard key={item._id} item={item} />
            ))}
          </motion.div>
        )}
      </section>

      <section className="border-y border-base-300 bg-base-200/60 py-16 dark:border-[#332925] dark:bg-[#17110f]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-base-content">
              Explore Pizza Categories
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-base text-base-content/75">
              Jump straight to the crust, toppings, or sides you are craving.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORY_DETAILS.map((cat) => (
              <Link
                key={cat.name}
                href={`/menu?category=${encodeURIComponent(cat.name)}`}
                className="group flex h-full flex-col justify-between rounded-2xl border border-base-300 bg-base-100 p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:border-red-400 hover:shadow-md dark:border-[#332925] dark:bg-[#1c1614] dark:hover:border-red-700"
              >
                <div>
                  <span className="inline-block rounded-full bg-red-100 px-3 py-0.5 text-xs font-semibold text-red-700 dark:bg-red-950 dark:text-red-300">
                    {cat.badge}
                  </span>
                  <h3 className="mt-3 font-display text-xl font-bold text-base-content group-hover:text-red-600 dark:group-hover:text-red-400">
                    {cat.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-base-content/75">
                    {cat.tagline}
                  </p>
                </div>

                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 dark:text-red-400">
                  <span>Browse {cat.name}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <h2 className="font-display text-3xl font-bold tracking-tight text-base-content">
            Why Choose DesiPizza?
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-base text-base-content/75">
            Built for Bangladeshi pizza lovers and ambitious local kitchens.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {WHY_CHOOSE.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="flex h-full flex-col rounded-2xl border border-base-300 bg-base-100 p-6 shadow-xs dark:border-[#332925] dark:bg-[#1c1614]"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-xl font-bold text-base-content">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-base-content/75">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="border-t border-base-300 bg-base-200/50 py-16 dark:border-[#332925] dark:bg-[#15100e]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-base-content">
              How DesiPizza Works
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-base text-base-content/75">
              From oven to doorstep in three simple steps.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((step) => {
              const Icon = step.icon;
              return (
                <article
                  key={step.title}
                  className="flex h-full flex-col rounded-2xl border border-base-300 bg-base-100 p-6 shadow-xs dark:border-[#332925] dark:bg-[#1c1614]"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-orange-600 dark:bg-orange-950 dark:text-orange-400">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold text-base-content">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-base-content/75">
                    {step.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
