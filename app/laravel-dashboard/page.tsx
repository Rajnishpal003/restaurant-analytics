"use client"

import useSWR from "swr"
import { useMemo, useState } from "react"
import { fetchRestaurants, fetchTopRestaurants, fetchMetrics, type RestaurantAgg } from "@/lib/laravel-api"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts"

type Filters = {
  q?: string
  start_date?: string
  end_date?: string
  min_amount?: number
  max_amount?: number
  start_hour?: number
  end_hour?: number
  page?: number
  per_page?: number
}

const defaultFilters: Filters = { page: 1, per_page: 10 }

export default function LaravelDashboardPage() {
  const [filters, setFilters] = useState<Filters>(defaultFilters)
  const [selected, setSelected] = useState<RestaurantAgg | null>(null)

  const { data: list } = useSWR(["restaurants", filters], () => fetchRestaurants(filters))
  const { data: top } = useSWR(["top", filters], () => fetchTopRestaurants(filters))
  const { data: metrics } = useSWR(selected ? ["metrics", selected.id, filters] : null, () =>
    fetchMetrics(selected!.id, filters),
  )

  const onChange = (patch: Partial<Filters>) => {
    setFilters((f) => ({ ...f, ...patch, page: patch.page ?? 1 }))
  }

  const rows = list?.data ?? []
  const pagination = list?.pagination

  // Choose first row automatically when available
  useMemo(() => {
    if (!selected && rows.length) setSelected(rows[0])
  }, [rows, selected])

  return (
    <main className="p-6 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-balance">Restaurant Analytics (Laravel API)</h1>
        <div className="text-sm text-muted-foreground">
          API: {process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"}
        </div>
      </header>

      <section aria-label="Filters">
        <Card className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            <div className="md:col-span-2">
              <Label htmlFor="q">Search</Label>
              <Input
                id="q"
                placeholder="name or city"
                value={filters.q || ""}
                onChange={(e) => onChange({ q: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="start">Start date</Label>
              <Input
                id="start"
                type="date"
                value={filters.start_date || ""}
                onChange={(e) => onChange({ start_date: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="end">End date</Label>
              <Input
                id="end"
                type="date"
                value={filters.end_date || ""}
                onChange={(e) => onChange({ end_date: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="min">Min amount</Label>
              <Input
                id="min"
                type="number"
                step="0.01"
                value={filters.min_amount ?? ""}
                onChange={(e) => onChange({ min_amount: e.target.value ? Number(e.target.value) : undefined })}
              />
            </div>
            <div>
              <Label htmlFor="max">Max amount</Label>
              <Input
                id="max"
                type="number"
                step="0.01"
                value={filters.max_amount ?? ""}
                onChange={(e) => onChange({ max_amount: e.target.value ? Number(e.target.value) : undefined })}
              />
            </div>
          </div>
        </Card>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-4 md:col-span-2">
          <h2 className="font-medium mb-3">Restaurants</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b">
                  <th className="py-2 pr-2">Name</th>
                  <th className="py-2 pr-2">City</th>
                  <th className="py-2 pr-2">Orders</th>
                  <th className="py-2 pr-2">Revenue</th>
                  <th className="py-2 pr-2">AOV</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr
                    key={r.id}
                    className={`border-b hover:bg-accent/50 cursor-pointer ${selected?.id === r.id ? "bg-accent/50" : ""}`}
                    onClick={() => setSelected(r)}
                  >
                    <td className="py-2 pr-2">{r.name}</td>
                    <td className="py-2 pr-2">{r.city ?? "-"}</td>
                    <td className="py-2 pr-2">{r.orders_count}</td>
                    <td className="py-2 pr-2">${r.revenue.toFixed(2)}</td>
                    <td className="py-2 pr-2">${r.aov.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination && (
            <div className="flex items-center justify-between mt-3">
              <span className="text-xs text-muted-foreground">
                Page {pagination.page} of {pagination.total_pages} • {pagination.total} results
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => onChange({ page: (pagination.page || 1) - 1 })}
                >
                  Prev
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page >= pagination.total_pages}
                  onClick={() => onChange({ page: (pagination.page || 1) + 1 })}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </Card>

        <Card className="p-4">
          <h2 className="font-medium mb-3">Top 3 by Revenue</h2>
          <ul className="space-y-2">
            {(top?.data ?? []).map((t) => (
              <li key={t.id} className="flex items-center justify-between">
                <span>{t.name}</span>
                <span className="font-medium">${t.revenue.toFixed(2)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      {selected && metrics && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-4">
            <h3 className="font-medium mb-2">Revenue by Day</h3>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={metrics.byDay}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="revenue" stroke="#0ea5e9" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-4">
            <h3 className="font-medium mb-2">Orders by Hour</h3>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.byHour}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="orders" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="text-sm text-muted-foreground mt-2">
              Peak hour: {metrics.peakHour ? `${metrics.peakHour.hour}:00 (${metrics.peakHour.orders} orders)` : "—"}
            </div>
          </Card>
        </section>
      )}
    </main>
  )
}
