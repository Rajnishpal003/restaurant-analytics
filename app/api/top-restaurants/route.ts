import type { NextRequest } from "next/server"
import { loadOrders, loadRestaurants } from "@/lib/data"
import { aggregateByRestaurant } from "@/lib/aggregation"
import { cacheGet, cacheKey, cacheSet } from "@/lib/cache"

export async function GET(req: NextRequest) {
  const q = Object.fromEntries(req.nextUrl.searchParams.entries())
  const num = (v?: string) => (v != null && v !== "" ? Number(v) : undefined)
  const topN = num(q.topN) || 3
  const p = {
    startDate: q.startDate || undefined,
    endDate: q.endDate || undefined,
    minAmount: num(q.minAmount),
    maxAmount: num(q.maxAmount),
    hourStart: num(q.hourStart),
    hourEnd: num(q.hourEnd),
  }

  const key = cacheKey({ route: "top", topN, ...p })
  const cached = cacheGet<Response>(key)
  if (cached) return cached

  const [restaurants, orders] = await Promise.all([loadRestaurants(), loadOrders()])
  const rows = aggregateByRestaurant(restaurants, orders, p)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, topN)
  const resp = Response.json({ data: rows })
  cacheSet(key, resp)
  return resp
}
