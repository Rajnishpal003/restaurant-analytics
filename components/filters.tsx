"use client"

import { useMemo } from "react"
import useSWR from "swr"

type Props = {
  values: {
    restaurantId?: string
    startDate?: string
    endDate?: string
    minAmount?: string
    maxAmount?: string
    hourStart?: string
    hourEnd?: string
    search?: string
  }
  onChange: (next: Props["values"]) => void
  showRestaurantSelect?: boolean
}

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function Filters({ values, onChange, showRestaurantSelect = true }: Props) {
  const { data } = useSWR(
    showRestaurantSelect ? "/api/restaurants?page=1&pageSize=100&sortBy=name&sortDir=asc" : null,
    fetcher,
  )
  const restaurants = useMemo(() => data?.data?.map((d: any) => d.restaurant) || [], [data])

  const hours = Array.from({ length: 24 }, (_, i) => i)

  return (
    <div className="w-full rounded-md border bg-white dark:bg-neutral-900 p-4 flex flex-col gap-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {showRestaurantSelect && (
          <label className="flex flex-col gap-2">
            <span className="text-sm text-neutral-600 dark:text-neutral-300">Restaurant</span>
            <select
              className="border rounded-md px-3 py-2 bg-white dark:bg-neutral-800"
              value={values.restaurantId || ""}
              onChange={(e) => onChange({ ...values, restaurantId: e.target.value || undefined })}
            >
              <option value="">All</option>
              {restaurants.map((r: any) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="flex flex-col gap-2">
          <span className="text-sm text-neutral-600 dark:text-neutral-300">Search</span>
          <input
            type="text"
            placeholder="Name, city, cuisine"
            className="border rounded-md px-3 py-2 bg-white dark:bg-neutral-800"
            value={values.search || ""}
            onChange={(e) => onChange({ ...values, search: e.target.value || undefined })}
          />
        </label>

        <div className="grid grid-cols-2 gap-4">
          <label className="flex flex-col gap-2">
            <span className="text-sm text-neutral-600 dark:text-neutral-300">Start Date</span>
            <input
              type="date"
              className="border rounded-md px-3 py-2 bg-white dark:bg-neutral-800"
              value={values.startDate || ""}
              onChange={(e) => onChange({ ...values, startDate: e.target.value || undefined })}
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm text-neutral-600 dark:text-neutral-300">End Date</span>
            <input
              type="date"
              className="border rounded-md px-3 py-2 bg-white dark:bg-neutral-800"
              value={values.endDate || ""}
              onChange={(e) => onChange({ ...values, endDate: e.target.value || undefined })}
            />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="grid grid-cols-2 gap-4">
          <label className="flex flex-col gap-2">
            <span className="text-sm text-neutral-600 dark:text-neutral-300">Min Amount (¢)</span>
            <input
              type="number"
              min={0}
              className="border rounded-md px-3 py-2 bg-white dark:bg-neutral-800"
              value={values.minAmount || ""}
              onChange={(e) => onChange({ ...values, minAmount: e.target.value || undefined })}
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm text-neutral-600 dark:text-neutral-300">Max Amount (¢)</span>
            <input
              type="number"
              min={0}
              className="border rounded-md px-3 py-2 bg-white dark:bg-neutral-800"
              value={values.maxAmount || ""}
              onChange={(e) => onChange({ ...values, maxAmount: e.target.value || undefined })}
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <label className="flex flex-col gap-2">
            <span className="text-sm text-neutral-600 dark:text-neutral-300">Hour Start</span>
            <select
              className="border rounded-md px-3 py-2 bg-white dark:bg-neutral-800"
              value={values.hourStart || ""}
              onChange={(e) => onChange({ ...values, hourStart: e.target.value || undefined })}
            >
              <option value="">Any</option>
              {hours.map((h) => (
                <option key={h} value={h}>
                  {h}:00
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm text-neutral-600 dark:text-neutral-300">Hour End</span>
            <select
              className="border rounded-md px-3 py-2 bg-white dark:bg-neutral-800"
              value={values.hourEnd || ""}
              onChange={(e) => onChange({ ...values, hourEnd: e.target.value || undefined })}
            >
              <option value="">Any</option>
              {hours.map((h) => (
                <option key={h} value={h}>
                  {h}:00
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </div>
  )
}
