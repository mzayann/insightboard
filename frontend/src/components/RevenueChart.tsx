
import { useEffect, useState } from 'react'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

type RevenueChartProps = {
  period: 'week' | 'month' | 'year'
}

type RevenueData = {
  label: string
  revenue: number
}

function RevenueChart({ period }: RevenueChartProps) {
  const [data, setData] = useState<RevenueData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchRevenue = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(
          `http://127.0.0.1:8000/api/analytics/revenue?period=${period}`
        )

        if (!response.ok) {
          throw new Error('Failed to fetch revenue data')
        }

        const result = await response.json()
        setData(result.data)
      } catch {
        setError('Unable to load revenue data.')
      } finally {
        setLoading(false)
      }
    }

    fetchRevenue()
  }, [period])

  return (
    <div className="chart-card">
      <h2>Revenue Overview</h2>

      {loading ? (
        <p>Loading revenue data...</p>
      ) : error ? (
        <p>{error}</p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid
              stroke="#E5E7EB"
              strokeDasharray="3 3"
            />

            <XAxis
              dataKey="label"
              tick={{ fill: '#7C8495', fontSize: 12 }}
              axisLine={{ stroke: '#E5E7EB' }}
              tickLine={false}
            />

            <YAxis
              tick={{ fill: '#7C8495', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              formatter={(value) => [
                `₹${Number(value).toLocaleString('en-IN')}`,
                'Revenue',
              ]}
            />

            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#3478E5"
              strokeWidth={3}
              dot={{
                r: 4,
                fill: '#FFFFFF',
                stroke: '#3478E5',
                strokeWidth: 2,
              }}
              activeDot={{
                r: 7,
                fill: '#3478E5',
                stroke: '#FFFFFF',
                strokeWidth: 2,
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

export default RevenueChart
