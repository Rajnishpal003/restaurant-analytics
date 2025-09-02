"use client"

import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts"

export function PeakHourChart({ data }: { data: any[] }) {
  return (
    <div className="rounded-md border bg-white dark:bg-neutral-900 p-4">
      <h3 className="font-semibold mb-2">Peak Order Hour</h3>
      <div className="w-full h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis domain={[0, 23]} />
            <Tooltip formatter={(v: any) => [`${v}:00`, "Peak Hour"]} />
            <Bar dataKey="peakHour" fill="#10b981" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
