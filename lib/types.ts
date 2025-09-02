export type Restaurant = {
  id: string
  name: string
  city: string
  cuisine: string
  createdAt?: string
}

export type Order = {
  id: string
  restaurantId: string
  createdAt: string // ISO string
  amount: number // cents
}

export type ListParams = {
  search?: string
  sortBy?: "name" | "city" | "cuisine" | "revenue" | "orders" | "aov"
  sortDir?: "asc" | "desc"
  page?: number
  pageSize?: number
  startDate?: string
  endDate?: string
  minAmount?: number
  maxAmount?: number
  hourStart?: number
  hourEnd?: number
  restaurantId?: string
}

export type DailyMetric = {
  date: string // YYYY-MM-DD
  orders: number
  revenue: number // cents
  aov: number // cents
  peakHour: number // 0-23
}

export type TopRestaurant = {
  restaurant: Restaurant
  revenue: number
  orders: number
  aov: number
}
