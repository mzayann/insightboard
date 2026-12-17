
import { useEffect, useState } from 'react'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

type MonthlySalesChartProps = {
  period: 'week' | 'month' | 'year'
}

type SalesData = {
  label: string
  sales: number
}

type SalesResponse = {
  period: string
  data: SalesData[]
}

function MonthlySalesChart({ period }: MonthlySalesChartProps) {
  const [data, setData] = useState<SalesData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchSales = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(
          `http://127.0.0.1:8000/api/analytics/sales?period=${period}`
        )

        if (!response.ok) {
          throw new Error('Failed to fetch sales data')
        }

        const result: SalesResponse = await response.json()
        setData(result.data)
      } catch (err) {
        setError('Unable to load sales data.')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchSales()
  }, [period])

  return (
    <div className="chart-card">
      <h2>Sales Overview</h2>

      {loading ? (
        <p>Loading sales data...</p>
      ) : error ? (
        <p>{error}</p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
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
                Number(value).toLocaleString('en-IN'),
                'Orders',
              ]}
            />

            <Bar
              dataKey="sales"
              fill="#3478E5"
              radius={[6, 6, 0, 0]}
              maxBarSize={48}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

export default MonthlySalesChart
