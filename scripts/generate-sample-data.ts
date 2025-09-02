import { promises as fs } from "node:fs"
import path from "node:path"

type Restaurant = { id: string; name: string; city: string; cuisine: string }
type Order = { id: string; restaurantId: string; createdAt: string; amount: number }

async function main() {
  const dataDir = path.join(process.cwd(), "data")
  await fs.mkdir(dataDir, { recursive: true })

  const restaurants: Restaurant[] = [
    { id: "r1", name: "Pasta Place", city: "NYC", cuisine: "Italian" },
    { id: "r2", name: "Sushi Hub", city: "SF", cuisine: "Japanese" },
    { id: "r3", name: "Taco Town", city: "Austin", cuisine: "Mexican" },
    { id: "r4", name: "Curry Corner", city: "Chicago", cuisine: "Indian" },
  ]

  const orders: Order[] = []
  const now = new Date()
  const days = 7
  const totalOrders = 200
  for (let i = 0; i < totalOrders; i++) {
    const r = restaurants[Math.floor(Math.random() * restaurants.length)]
    const d = new Date(now)
    d.setDate(now.getDate() - Math.floor(Math.random() * days))
    d.setHours(9 + Math.floor(Math.random() * 13), Math.floor(Math.random() * 60), Math.floor(Math.random() * 60), 0)
    const amount = 1000 + Math.floor(Math.random() * 6000)
    orders.push({ id: `o${i + 1}`, restaurantId: r.id, createdAt: d.toISOString(), amount })
  }

  await fs.writeFile(path.join(dataDir, "restaurants.json"), JSON.stringify(restaurants, null, 2))
  await fs.writeFile(path.join(dataDir, "orders.json"), JSON.stringify(orders, null, 2))
  console.log("[v0] Wrote data/restaurants.json and data/orders.json with", orders.length, "orders")
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
