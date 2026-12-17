
import { useEffect, useState } from 'react'

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'

type CustomerChartProps = {
  period: 'week' | 'month' | 'year'
}

type ApiCustomer = {
  id: number
  name: string
  email: string | null
  segment: string
}

type ChartItem = {
  name: string
  value: number
}

const COLORS = [
  '#3478E5', // New Customers - Blue
  '#22A06B', // Regular Customers - Green
  '#8B5CF6', // Premium Customers - Purple
]

function CustomerChart({ period: _period }: CustomerChartProps) {
  const [data, setData] = useState<ChartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(
          'http://127.0.0.1:8000/api/customers'
        )

        if (!response.ok) {
          throw new Error('Failed to fetch customers')
        }

        const customers: ApiCustomer[] = await response.json()

        const counts = {
  'New Customers': 0,
  'Regular Customers': 0,
  'Premium Customers': 0,
}

        customers.forEach((customer) => {
          const segment = customer.segment.toLowerCase()

          if (segment === 'new') {
            counts['New Customers']++
          } else if (segment === 'regular') {
            counts['Regular Customers']++
          } else if (segment === 'premium') {
            counts['Premium Customers']++
          }
        })

        setData([
  { name: 'New Customers', value: counts['New Customers'] },
  {
    name: 'Regular Customers',
    value: counts['Regular Customers'],
  },
  {
    name: 'Premium Customers',
    value: counts['Premium Customers'],
  },
])
      } catch (err) {
        setError('Unable to load customer data.')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchCustomers()
  }, [])

  const total = data.reduce((sum, item) => sum + item.value, 0)

  return (
    <div className="chart-card">
      <h2>Customer Segmentation</h2>

      {loading ? (
        <p>Loading customer data...</p>
      ) : error ? (
        <p>{error}</p>
      ) : total === 0 ? (
        <p>No customer data available.</p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={100}
              paddingAngle={4}
            >
              {data.map((entry, index) => (
                <Cell
                  key={entry.name}
                  fill={COLORS[index % COLORS.length]}
                  stroke="#FFFFFF"
                  strokeWidth={2}
                />
              ))}
            </Pie>

            <Tooltip
              formatter={(value, name) => [
                `${Number(value).toLocaleString('en-IN')} customers (${(
                  (Number(value) / total) * 100
                ).toFixed(1)}%)`,
                String(name),
              ]}
            />

            <Legend
              iconType="circle"
              wrapperStyle={{
                fontSize: '12px',
                color: '#7C8495',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

export default CustomerChart
