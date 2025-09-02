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

## Run in v0
- Use Preview/Publish to run.
- Provide data by either:
  1) Adding `data/restaurants.json` and `data/orders.json`, or
  2) Running `scripts/generate-sample-data.ts` (creates 4 restaurants and 200 orders over the last 7 days).

If no data is present, the app falls back to a small sample set.

## API
Common query params: `startDate`, `endDate`, `minAmount`, `maxAmount`, `hourStart`, `hourEnd`, pagination (`page`, `pageSize`).

1) GET `/api/restaurants`
- Query: `search`, `sortBy` (name|city|cuisine|revenue|orders|aov), `sortDir` (asc|desc), pagination, plus filters above
- Response:
\`\`\`json
{
  "data": [
    {
      "restaurant": { "id": "r1", "name": "Pasta Place", "city": "NYC", "cuisine": "Italian" },
      "revenue": 123456,
      "orders": 42,
      "aov": 2930
    }
  ],
  "meta": { "total": 4, "page": 1, "pageSize": 10, "pages": 1 }
}
\`\`\`

2) GET `/api/restaurants/:id/metrics`
- Response:
\`\`\`json
{
  "data": [
    { "date": "2025-08-01", "orders": 6, "revenue": 14456, "aov": 2409, "peakHour": 13 }
  ]
}
\`\`\`

3) GET `/api/top-restaurants`
- Query: `topN` (default 3), plus filters
- Response:
\`\`\`json
{
  "data": [
    {
      "restaurant": { "id": "r1", "name": "Pasta Place", "city": "NYC", "cuisine": "Italian" },
      "revenue": 123456, "orders": 42, "aov": 2930
    }
  ]
}
\`\`\`

## Swapping to Laravel
Re-implement the three endpoints above in Laravel (PHP) and keep the same response shapes. Point the React frontend to your Laravel base URL; no UI changes needed. For large datasets, use DB-side pre-aggregations, background jobs, and HTTP/CDN caching.

## Submission
- Push to GitHub/GitLab
- Record a short video demo explaining the code and showing filters/charts
- Include setup/run instructions (this README)
