"use client"

import { useMemo, useState } from "react"
import useSWR from "swr"
import Link from "next/link"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

type Props = { filters: Record<string, any> }

function centsToDollars(cents: number) {
  return (cents / 100).toLocaleString(undefined, { style: "currency", currency: "USD" })
}

export function RestaurantsTable({ filters }: Props) {
  const [page, setPage] = useState(1)
  const [sortBy, setSortBy] = useState<"name" | "city" | "cuisine" | "revenue" | "orders" | "aov">("revenue")
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc")

  const qs = new URLSearchParams({
    page: String(page),
    pageSize: "10",
    sortBy,
    sortDir,
    ...Object.fromEntries(Object.entries(filters).filter(([_, v]) => v != null && v !== "")),
  }).toString()

  const { data, isLoading } = useSWR(`/api/restaurants?${qs}`, fetcher)

  const rows = useMemo(() => data?.data || [], [data])
  const meta = data?.meta

  return (
    <div className="w-full rounded-md border bg-white dark:bg-neutral-900">
      <div className="p-4 border-b flex items-center justify-between">
        <h2 className="text-lg font-semibold text-pretty">Restaurants</h2>
        <div className="flex items-center gap-2">
          <label className="text-sm">Sort</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="border rounded-md px-2 py-1"
          >
            <option value="revenue">Revenue</option>
            <option value="orders">Orders</option>
            <option value="aov">AOV</option>
            <option value="name">Name</option>
            <option value="city">City</option>
            <option value="cuisine">Cuisine</option>
          </select>
          <select
            value={sortDir}
            onChange={(e) => setSortDir(e.target.value as any)}
            className="border rounded-md px-2 py-1"
          >
            <option value="desc">Desc</option>
            <option value="asc">Asc</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-neutral-50 dark:bg-neutral-800">
            <tr>
              <th className="text-left p-3">Name</th>
              <th className="text-left p-3">City</th>
              <th className="text-left p-3">Cuisine</th>
              <th className="text-right p-3">Orders</th>
              <th className="text-right p-3">Revenue</th>
              <th className="text-right p-3">AOV</th>
              <th className="text-right p-3">Details</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={7} className="p-6 text-center">
                  Loading...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-6 text-center">
                  No results
                </td>
              </tr>
            ) : (
              rows.map((row: any) => (
                <tr key={row.restaurant.id} className="border-t">
                  <td className="p-3">{row.restaurant.name}</td>
                  <td className="p-3">{row.restaurant.city}</td>
                  <td className="p-3">{row.restaurant.cuisine}</td>
                  <td className="p-3 text-right">{row.orders.toLocaleString()}</td>
                  <td className="p-3 text-right">{centsToDollars(row.revenue)}</td>
                  <td className="p-3 text-right">{centsToDollars(row.aov)}</td>
                  <td className="p-3 text-right">
                    <Link
                      className="inline-block rounded-md bg-sky-600 hover:bg-sky-700 text-white px-3 py-1"
                      href={`/restaurants/${row.restaurant.id}?${new URLSearchParams(
                        Object.fromEntries(
                          Object.entries(filters).filter(([k]) =>
                            ["startDate", "endDate", "minAmount", "maxAmount", "hourStart", "hourEnd"].includes(k),
                          ),
                        ),
                      ).toString()}`}
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {meta && (
        <div className="p-4 flex items-center justify-between">
          <span className="text-sm text-neutral-600 dark:text-neutral-400">
            Page {meta.page} of {meta.pages} • {meta.total} total
          </span>
          <div className="flex gap-2">
            <button
              className="px-3 py-1 border rounded-md disabled:opacity-50"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={meta.page <= 1}
            >
              Prev
            </button>
            <button
              className="px-3 py-1 border rounded-md disabled:opacity-50"
              onClick={() => setPage((p) => Math.min(meta.pages, p + 1))}
              disabled={meta.page >= meta.pages}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
