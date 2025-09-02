"use client"

import { useMemo, useState } from "react"
import { Filters } from "@/components/filters"
import { TopRestaurants } from "@/components/top-restaurants"
import { RestaurantsTable } from "@/components/restaurants-table"

export default function Page() {
  // Palette (4 colors): primary sky-600, neutrals white/neutral-900, accent emerald-500
  const [filters, setFilters] = useState<{
    restaurantId?: string
    startDate?: string
    endDate?: string
    minAmount?: string
    maxAmount?: string
    hourStart?: string
    hourEnd?: string
    search?: string
  }>({})

  const topFilters = useMemo(() => {
    const { restaurantId, search, ...rest } = filters
    return rest // top list ignores restaurantId and search
  }, [filters])

  return (
    <main className="max-w-6xl mx-auto p-6 flex flex-col gap-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-balance">Restaurant Analytics</h1>
      </header>

      <Filters values={filters} onChange={setFilters} showRestaurantSelect />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <TopRestaurants filters={topFilters} topN={3} />
        <div className="rounded-md border bg-white dark:bg-neutral-900 p-4">
          <h2 className="text-lg font-semibold mb-2">Instructions</h2>
          <ul className="list-disc pl-5 text-sm text-neutral-700 dark:text-neutral-300">
            <li>Use the filters to refine results.</li>
            <li>Click “View” to see daily metrics for a specific restaurant.</li>
          </ul>
        </div>
      </div>

      <RestaurantsTable filters={filters} />
    </main>
  )
}
