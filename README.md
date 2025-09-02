# Restaurant Analytics Dashboard

Full-stack analytics dashboard for a restaurant platform.

Stack:
- Frontend: Next.js (App Router) + Tailwind (shadcn base) + Recharts
- Backend: Next.js API routes (can be swapped with Laravel using the same response shapes)
- Data: JSON files under `./data` (restaurants.json, orders.json)

Color system (4 total):
- Primary: Sky (buttons/lines) — #0284c7
- Accent: Emerald (badges/bars) — #10b981
- Neutrals: White / Near-Black via theme tokens

## Features
- Restaurants list with search, sort, pagination, and aggregates (orders, revenue, AOV)
- Filters: restaurant, date range, amount range (cents), hour range
- Top 3 restaurants by revenue for a given date range
- Restaurant detail with:
  - Daily Orders
  - Daily Revenue
  - Average Order Value
  - Peak Order Hour








