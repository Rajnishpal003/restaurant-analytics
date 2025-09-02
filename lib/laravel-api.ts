// Simple client for Laravel API
export type Pagination = { page: number; per_page: number; total: number; total_pages: number }

export type RestaurantAgg = {
  id: number
  name: string
  city: string | null
  orders_count: number
  revenue: number
  aov: number
}

export type Metrics = {
  totals: { orders: number; revenue: number; aov: number }
  byDay: { date: string; revenue: number }[]
  byHour: { hour: number; orders: number }[]
  peakHour: { hour: number; orders: number } | null
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"

function toQuery(params: Record<string, any> = {}) {
  const q = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null || v === "") return
    q.set(k, String(v))
  })
  const s = q.toString()
  return s ? `?${s}` : ""
}

export async function fetchRestaurants(
  params: Record<string, any> = {},
): Promise<{ data: RestaurantAgg[]; pagination: Pagination }> {
  const res = await fetch(`${API_BASE}/api/restaurants${toQuery(params)}`, { cache: "no-store" })
  if (!res.ok) throw new Error("Failed to fetch restaurants")
  return res.json()
}

export async function fetchTopRestaurants(params: Record<string, any> = {}): Promise<{ data: RestaurantAgg[] }> {
  const res = await fetch(`${API_BASE}/api/top-restaurants${toQuery(params)}`, { cache: "no-store" })
  if (!res.ok) throw new Error("Failed to fetch top restaurants")
  return res.json()
}

export async function fetchMetrics(id: number, params: Record<string, any> = {}): Promise<Metrics> {
  const res = await fetch(`${API_BASE}/api/restaurants/${id}/metrics${toQuery(params)}`, { cache: "no-store" })
  if (!res.ok) throw new Error("Failed to fetch metrics")
  return res.json()
}
