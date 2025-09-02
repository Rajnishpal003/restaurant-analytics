"use client"

import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts"

const fmt = (cents: number) => (cents / 100).toLocaleString(undefined, { style: "currency", currency: "USD" })

export function RevenueChart({ data }: { data: any[] }) {
  return (
    <div className="rounded-md border bg-white dark:bg-neutral-900 p-4">
      <h3 className="font-semibold mb-2">Daily Revenue</h3>
      <div className="w-full h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis tickFormatter={(v) => `$${(v / 1000).toFixed(1)}k`} />
            <Tooltip formatter={(v: any) => [fmt(v as number), "Revenue"]} />
            <Line type="monotone" dataKey="revenue" stroke="#059669" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
