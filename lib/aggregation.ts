import type { DailyMetric, ListParams, Order, Restaurant } from "./types"

function withinDate(createdAt: string, start?: string, end?: string) {
  if (!start && !end) return true
  const t = new Date(createdAt).getTime()
  if (start && t < new Date(start).getTime()) return false
  if (end) {
    const e = new Date(end)
    if (/^\d{4}-\d{2}-\d{2}$/.test(end)) e.setHours(23, 59, 59, 999)
    if (t > e.getTime()) return false
  }
  return true
}

function withinAmount(amount: number, min?: number, max?: number) {
  if (min != null && amount < min) return false
  if (max != null && amount > max) return false
  return true
}

function withinHour(createdAt: string, start?: number, end?: number) {
  if (start == null && end == null) return true
  const h = new Date(createdAt).getHours()
  if (start != null && end != null) {
    return start <= end ? h >= start && h <= end : h >= start || h <= end
  }
  if (start != null) return h >= start
  if (end != null) return h <= end
  return true
}

export function filterOrders(orders: Order[], p: ListParams) {
  return orders.filter((o) => {
    if (p.restaurantId && o.restaurantId !== p.restaurantId) return false
    if (!withinDate(o.createdAt, p.startDate, p.endDate)) return false
    if (!withinAmount(o.amount, p.minAmount, p.maxAmount)) return false
    if (!withinHour(o.createdAt, p.hourStart, p.hourEnd)) return false
    return true
  })
}

export function aggregateByRestaurant(restaurants: Restaurant[], orders: Order[], p: ListParams) {
  const ord = filterOrders(orders, p)
  const by = new Map<string, { revenue: number; orders: number }>()
  for (const o of ord) {
    const slot = by.get(o.restaurantId) || { revenue: 0, orders: 0 }
    slot.revenue += o.amount
    slot.orders += 1
    by.set(o.restaurantId, slot)
  }
  return restaurants.map((r) => {
    const s = by.get(r.id) || { revenue: 0, orders: 0 }
    const aov = s.orders ? Math.round(s.revenue / s.orders) : 0
    return { restaurant: r, revenue: s.revenue, orders: s.orders, aov }
  })
}

export function sortRestaurantRows(
  rows: { restaurant: Restaurant; revenue: number; orders: number; aov: number }[],
  sortBy?: ListParams["sortBy"],
  sortDir: "asc" | "desc" = "desc",
) {
  const dir = sortDir === "asc" ? 1 : -1
  if (!sortBy || sortBy === "name" || sortBy === "city" || sortBy === "cuisine") {
    return rows.sort((a, b) => {
      const av = (a.restaurant[sortBy || "name"] || "").toString().toLowerCase()
      const bv = (b.restaurant[sortBy || "name"] || "").toString().toLowerCase()
      return (av < bv ? -1 : av > bv ? 1 : 0) * dir
    })
  }
  return rows.sort((a, b) => (a[sortBy] - b[sortBy]) * dir)
}

export function paginate<T>(items: T[], page = 1, pageSize = 10) {
  const total = items.length
  const start = (page - 1) * pageSize
  return {
    items: items.slice(start, start + pageSize),
    total,
    page,
    pageSize,
    pages: Math.max(1, Math.ceil(total / pageSize)),
  }
}

export function computeDailyMetrics(orders: Order[], p: ListParams): DailyMetric[] {
  const ord = filterOrders(orders, p)
  const byDay = new Map<string, Order[]>()
  for (const o of ord) {
    const key = new Date(o.createdAt).toISOString().slice(0, 10)
    const list = byDay.get(key) || []
    list.push(o)
    byDay.set(key, list)
  }
  return Array.from(byDay.keys())
    .sort()
    .map((day) => {
      const list = byDay.get(day) || []
      let revenue = 0
      const buckets = Array(24).fill(0)
      for (const o of list) {
        revenue += o.amount
        buckets[new Date(o.createdAt).getHours()]++
      }
      const orders = list.length
      const aov = orders ? Math.round(revenue / orders) : 0
      let peakHour = 0
      let max = -1
      for (let h = 0; h < 24; h++) {
        if (buckets[h] > max) {
          max = buckets[h]
          peakHour = h
        }
      }
      return { date: day, orders, revenue, aov, peakHour }
    })
}
