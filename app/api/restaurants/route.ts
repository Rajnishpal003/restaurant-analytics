import type { NextRequest } from "next/server"
import { loadOrders, loadRestaurants } from "@/lib/data"
import { aggregateByRestaurant, paginate, sortRestaurantRows } from "@/lib/aggregation"
import { cacheGet, cacheKey, cacheSet } from "@/lib/cache"

export async function GET(req: NextRequest) {
  const q = Object.fromEntries(req.nextUrl.searchParams.entries())
  const num = (v?: string) => (v != null && v !== "" ? Number(v) : undefined)
  const p = {
    search: q.search || undefined,
    sortBy: (q.sortBy as any) || "revenue",
    sortDir: (q.sortDir as any) || "desc",
    page: num(q.page) || 1,
    pageSize: num(q.pageSize) || 10,
    startDate: q.startDate || undefined,
    endDate: q.endDate || undefined,
    minAmount: num(q.minAmount),
    maxAmount: num(q.maxAmount),
    hourStart: num(q.hourStart),
    hourEnd: num(q.hourEnd),
    restaurantId: q.restaurantId || undefined,
  }

  const key = cacheKey({ route: "restaurants", ...p })
  const cached = cacheGet<Response>(key)
  if (cached) return cached

  const [restaurants, orders] = await Promise.all([loadRestaurants(), loadOrders()])

  // search + optional single-restaurant constraint
  const filteredRestaurants = restaurants.filter((r) => {
    if (p.restaurantId && r.id !== p.restaurantId) return false
    if (!p.search) return true
    const s = p.search.toLowerCase()
    return r.name.toLowerCase().includes(s) || r.city.toLowerCase().includes(s) || r.cuisine.toLowerCase().includes(s)
  })

  const rows = aggregateByRestaurant(filteredRestaurants, orders, p)
  const sorted = sortRestaurantRows(rows, p.sortBy as any, p.sortDir as any)
  const { items, total, page, pageSize, pages } = paginate(sorted, p.page!, p.pageSize!)

  const resp = Response.json({ data: items, meta: { total, page, pageSize, pages } })
  cacheSet(key, resp)
  return resp
}
