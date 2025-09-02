"use client"

import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((r) => r.json())
const fmt = (cents: number) => (cents / 100).toLocaleString(undefined, { style: "currency", currency: "USD" })

export function TopRestaurants({ filters, topN = 3 }: { filters: Record<string, any>; topN?: number }) {
  const qs = new URLSearchParams({
    topN: String(topN),
    ...Object.fromEntries(Object.entries(filters).filter(([_, v]) => v != null && v !== "")),
  }).toString()
  const { data, isLoading } = useSWR(`/api/top-restaurants?${qs}`, fetcher)
  const rows = data?.data || []

  return (
    <div className="w-full rounded-md border bg-white dark:bg-neutral-900">
      <div className="p-4 border-b flex items-center justify-between">
        <h2 className="text-lg font-semibold">Top {topN} Restaurants by Revenue</h2>
      </div>
      <ul className="p-4 flex flex-col gap-3">
        {isLoading ? (
          <li>Loading...</li>
        ) : rows.length === 0 ? (
          <li>No data</li>
        ) : (
          rows.map((r: any, i: number) => (
            <li key={r.restaurant.id} className="flex items-center justify-between rounded-md border px-3 py-2">
              <div className="flex items-center gap-3">
                <span className="inline-flex w-7 h-7 items-center justify-center rounded-full bg-emerald-500 text-white">
                  {i + 1}
                </span>
                <div>
                  <div className="font-medium">{r.restaurant.name}</div>
                  <div className="text-xs text-neutral-600 dark:text-neutral-400">
                    {r.restaurant.city} • {r.restaurant.cuisine}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-semibold">{fmt(r.revenue)}</div>
                <div className="text-xs text-neutral-600 dark:text-neutral-400">
                  {r.orders.toLocaleString()} orders • AOV {fmt(r.aov)}
                </div>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  )
}
