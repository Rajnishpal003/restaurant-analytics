"use client"

import React,{ useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import useSWR from "swr"
import { OrdersChart } from "@/components/charts/orders-chart"
import { RevenueChart } from "@/components/charts/revenue-chart"
import { AOVChart } from "@/components/charts/aov-chart"
import { PeakHourChart } from "@/components/charts/peak-hour-chart"
import Link from "next/link"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function RestaurantDetail({ params }: {  params: Promise<{ id: string }> }) {
  const { id } = React.use(params)
  const sp = useSearchParams()
  const [filters, setFilters] = useState({
    startDate: sp.get("startDate") || "",
    endDate: sp.get("endDate") || "",
    minAmount: sp.get("minAmount") || "",
    maxAmount: sp.get("maxAmount") || "",
    hourStart: sp.get("hourStart") || "",
    hourEnd: sp.get("hourEnd") || "",
  })

  const qs = new URLSearchParams(
    Object.fromEntries(Object.entries(filters).filter(([_, v]) => v != null && v !== "")),
  ).toString()
  const { data, isLoading } = useSWR(`/api/restaurants/${id}/metrics?${qs}`, fetcher)
  const metrics = useMemo(() => Array.isArray(data?.data) ? data.data : [], [data])

  return (
    <main className="max-w-6xl mx-auto p-6 flex flex-col gap-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-pretty">Restaurant Details</h1>
        <Link href="/" className="rounded-md border px-3 py-1">
          Back
        </Link>
      </header>

      <div className="w-full rounded-md border bg-white dark:bg-neutral-900 p-4">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <label className="flex flex-col gap-2">
            <span className="text-sm text-neutral-600 dark:text-neutral-300">Start Date</span>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters((f) => ({ ...f, startDate: e.target.value }))}
              className="border rounded-md px-3 py-2 bg-white dark:bg-neutral-800"
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm text-neutral-600 dark:text-neutral-300">End Date</span>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters((f) => ({ ...f, endDate: e.target.value }))}
              className="border rounded-md px-3 py-2 bg-white dark:bg-neutral-800"
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm text-neutral-600 dark:text-neutral-300">Min (¢)</span>
            <input
              type="number"
              value={filters.minAmount}
              onChange={(e) => setFilters((f) => ({ ...f, minAmount: e.target.value }))}
              className="border rounded-md px-3 py-2 bg-white dark:bg-neutral-800"
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm text-neutral-600 dark:text-neutral-300">Max (¢)</span>
            <input
              type="number"
              value={filters.maxAmount}
              onChange={(e) => setFilters((f) => ({ ...f, maxAmount: e.target.value }))}
              className="border rounded-md px-3 py-2 bg-white dark:bg-neutral-800"
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm text-neutral-600 dark:text-neutral-300">Hour Start</span>
            <select
              value={filters.hourStart}
              onChange={(e) => setFilters((f) => ({ ...f, hourStart: e.target.value }))}
              className="border rounded-md px-3 py-2 bg-white dark:bg-neutral-800"
            >
              <option value="">Any</option>
              {Array.from({ length: 24 }, (_, i) => i).map((h) => (
                <option key={h} value={h}>
                  {h}:00
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm text-neutral-600 dark:text-neutral-300">Hour End</span>
            <select
              value={filters.hourEnd}
              onChange={(e) => setFilters((f) => ({ ...f, hourEnd: e.target.value }))}
              className="border rounded-md px-3 py-2 bg-white dark:bg-neutral-800"
            >
              <option value="">Any</option>
              {Array.from({ length: 24 }, (_, i) => i).map((h) => (
                <option key={h} value={h}>
                  {h}:00
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {isLoading ? (
        <div className="rounded-md border bg-white dark:bg-neutral-900 p-6">Loading charts...</div>
      ) : metrics.length === 0 ? (
        <div className="rounded-md border bg-white dark:bg-neutral-900 p-6">No data</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <OrdersChart data={metrics} />
          <RevenueChart data={metrics} />
          <AOVChart data={metrics} />
          <PeakHourChart data={metrics} />
        </div>
      )}
    </main>
  )
}
