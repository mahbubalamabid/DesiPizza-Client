# DesiPizza

DesiPizza is a modern, role-based pizza ordering and delivery web application built for local kitchens and pizza lovers across Bangladesh. It enables customers to discover verified neighborhood pizzerias, browse oven-fresh menus in Bangladeshi Taka (৳), filter and sort dishes, and place scheduled delivery orders. Restaurant vendors can manage their menus and incoming orders, upgrade to Premium via Stripe Checkout, while administrators oversee users, menu approvals, orders, and platform transactions.

## Technologies Used

- Next.js (App Router)
- React
- JavaScript
- Tailwind CSS
- DaisyUI
- Framer Motion
- Better Auth (JWT & Google OAuth)
- Express.js
- MongoDB
- Stripe Checkout & Webhooks
- ImgBB
- React Hot Toast
- Lucide React

## Features

- **Role-Based Authentication & Security:** Supports email/password and Google OAuth sign-in via Better Auth with JWT verification, protected routes, and separate dashboards for Customers, Vendors, and Admins.
- **Public Menu Discovery & Filtering:** Allows visitors to browse approved pizzas, sides, and beverages, search by keyword, filter by category, location, and Taka price range, and sort by price or newest items.
- **Scheduled Ordering & Order Timeline:** Enables logged-in customers to place orders with a delivery date, address, and kitchen instructions, prevent duplicate active orders, cancel pending requests, and track step-by-step order status timelines.
- **Vendor Kitchen Management:** Lets vendors upload item images via ImgBB, submit menu items for admin approval, update availability, and accept or reject incoming customer orders.
- **Stripe Premium Subscription:** Restricts Free plan vendors to 3 active/pending items and provides a Stripe Checkout and webhook-verified Premium upgrade for unlimited items, a Premium badge, and featured homepage placement.
- **Admin Moderation & Analytics:** Gives administrators full visibility over platform statistics, user blocking/unblocking, menu item approval/rejection, order oversight, and read-only transaction logs.
- **Theme Support & Responsive UI:** Includes a light/dark mode toggle, toast notifications, loading states, and a responsive layout across mobile, tablet, and desktop screens.
