import type { NextRequest } from "next/server"
import { loadOrders } from "@/lib/data"
import { computeDailyMetrics } from "@/lib/aggregation"
import { cacheGet, cacheKey, cacheSet } from "@/lib/cache"

export async function GET(req: NextRequest, ctx: { params: { id: string } }) {
  const q = Object.fromEntries(req.nextUrl.searchParams.entries())
  const num = (v?: string) => (v != null && v !== "" ? Number(v) : undefined)
  const p = {
    restaurantId: ctx.params.id,
    startDate: q.startDate || undefined,
    endDate: q.endDate || undefined,
    minAmount: num(q.minAmount),
    maxAmount: num(q.maxAmount),
    hourStart: num(q.hourStart),
    hourEnd: num(q.hourEnd),
  }

  const key = cacheKey({ route: "metrics", ...p })
  const cached = cacheGet<Response>(key)
  if (cached) return cached

  const orders = await loadOrders()
  const data = computeDailyMetrics(orders, p)
  const resp = Response.json({ data })
  cacheSet(key, resp)
  return resp
}
