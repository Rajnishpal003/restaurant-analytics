"use client"

import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts"

const fmt = (cents: number) => (cents / 100).toLocaleString(undefined, { style: "currency", currency: "USD" })

export function AOVChart({ data }: { data: any[] }) {
  return (
    <div className="rounded-md border bg-white dark:bg-neutral-900 p-4">
      <h3 className="font-semibold mb-2">Average Order Value</h3>
      <div className="w-full h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis tickFormatter={(v) => `$${(v / 100).toFixed(0)}`} />
            <Tooltip formatter={(v: any) => [fmt(v as number), "AOV"]} />
            <Bar dataKey="aov" fill="#0ea5e9" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
