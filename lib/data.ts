import { promises as fs } from "node:fs"
import path from "node:path"
import type { Order, Restaurant } from "./types"

const DATA_DIR = path.join(process.cwd(), "data")
const RESTAURANTS_PATH = path.join(DATA_DIR, "restaurants.json")
const ORDERS_PATH = path.join(DATA_DIR, "orders.json")

let restaurantsCache: Restaurant[] | null = null
let ordersCache: Order[] | null = null

export async function loadRestaurants(): Promise<Restaurant[]> {
  if (restaurantsCache) return restaurantsCache
  try {
    const json = await fs.readFile(RESTAURANTS_PATH, "utf8")
    const raw = JSON.parse(json) as any[]
    restaurantsCache = raw.map((r) => ({
      id: String(r.id ?? r.restaurantId ?? r.restaurant_id),
      name: r.name ?? "",
      city: r.city ?? r.location ?? "",
      cuisine: r.cuisine ?? "",
    }))
    return restaurantsCache
  } catch {
    restaurantsCache = [
      { id: "r1", name: "Pasta Place", city: "NYC", cuisine: "Italian" },
      { id: "r2", name: "Sushi Hub", city: "SF", cuisine: "Japanese" },
      { id: "r3", name: "Taco Town", city: "Austin", cuisine: "Mexican" },
      { id: "r4", name: "Curry Corner", city: "Chicago", cuisine: "Indian" },
    ]
    return restaurantsCache
  }
}

export async function loadOrders(): Promise<Order[]> {
  if (ordersCache) return ordersCache
  try {
    const json = await fs.readFile(ORDERS_PATH, "utf8")
    const raw = JSON.parse(json) as any[]
    const toIso = (t: any) => {
      const s = (t ?? "").toString()
      // treat naive "YYYY-MM-DDTHH:mm:ss" as UTC to avoid timezone drift
      const needsZ = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(s)
      const d = new Date(needsZ ? `${s}Z` : s)
      return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString()
    }
    ordersCache = raw
      .map((o) => ({
        id: String(o.id ?? o.order_id ?? o.uuid),
        restaurantId: String(o.restaurantId ?? o.restaurant_id ?? o.restaurant ?? o.rid),
        createdAt: toIso(o.createdAt ?? o.order_time ?? o.timestamp ?? o.created_at),
        amount: Number(o.amount ?? o.order_amount ?? o.total ?? 0),
      }))
      .filter((o) => o.restaurantId && o.createdAt && Number.isFinite(o.amount))
    return ordersCache
  } catch {
    // tiny fallback sample for preview
    const now = new Date()
    const sample: Order[] = []
    let id = 1
    for (let d = 0; d < 3; d++) {
      for (const r of ["r1", "r2", "r3", "r4"]) {
        for (let i = 0; i < 8; i++) {
          const ts = new Date(now)
          ts.setDate(now.getDate() - d)
          ts.setHours(10 + Math.floor(Math.random() * 12), Math.floor(Math.random() * 60), 0, 0)
          sample.push({
            id: `o${id++}`,
            restaurantId: r,
            createdAt: ts.toISOString(),
            amount: 1200 + Math.floor(Math.random() * 5000),
          })
        }
      }
    }
    ordersCache = sample
    return ordersCache
  }
}
