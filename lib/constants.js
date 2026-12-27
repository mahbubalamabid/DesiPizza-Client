export const PIZZA_CATEGORIES = [
  "Classic Pizzas",
  "Vegetarian Pizzas",
  "Meat Lovers",
  "Specialty / Gourmet Pizzas",
  "Sides & Appetizers",
  "Beverages & Desserts",
];

export const CATEGORY_DETAILS = [
  {
    name: "Classic Pizzas",
    tagline: "Deshi-style oven Margherita, Pepperoni & cheesy hand-tossed crusts",
    badge: "Bestseller",
  },
  {
    name: "Vegetarian Pizzas",
    tagline: "Charred capsicum, olives, sweet corn & fresh mozzarella",
    badge: "Fresh",
  },
  {
    name: "Meat Lovers",
    tagline: "Smoked beef, spicy chicken sausage & double cheese layers",
    badge: "Hearty",
  },
  {
    name: "Specialty / Gourmet Pizzas",
    tagline: "Peri-peri chicken, tandoori, beef bhuna & chef signature pies",
    badge: "Chef's Pick",
  },
  {
    name: "Sides & Appetizers",
    tagline: "Garlic bread, spicy baked wings & crispy cheese sticks",
    badge: "Shareable",
  },
  {
    name: "Beverages & Desserts",
    tagline: "Chilled drinks, borhani-style coolers & choco lava cake",
    badge: "Sweet & Cold",
  },
];

export const FREE_PLAN_ITEM_LIMIT = 3;

export function getDashboardPathForRole(role) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "vendor") return "/dashboard/vendor";
  return "/dashboard/customer";
}

export function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatCurrency(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return "৳0";
  return `৳${Math.round(num).toLocaleString("en-US")}`;
}

export function formatDate(dateInput) {
  if (!dateInput) return "—";
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
