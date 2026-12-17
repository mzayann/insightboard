
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts'

type Customer = {
  customer_id: number
  customer_name: string
  segment: string
  total_orders: number
  completed_orders: number
  total_revenue: number
  average_order_value: number
}

type Props = {
  data: Customer[]
}

function TopCustomersChart({ data }: Props) {
  return (
    <section className="chart-card">
      <h2>Top Customers</h2>
      <p>Customers ranked by total revenue</p>

      <div style={{ width: '100%', height: 350 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 10, right: 30, left: 30, bottom: 10 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />

            <XAxis
              type="number"
              tickFormatter={(value) =>
                `₹${Number(value).toLocaleString('en-IN')}`
              }
            />

            <YAxis
              type="category"
              dataKey="customer_name"
              width={140}
            />

            <Tooltip
              formatter={(value) => [
                `₹${Number(value).toLocaleString('en-IN')}`,
                'Revenue'
              ]}
              labelFormatter={(label) => `Customer: ${label}`}
            />

            <Bar
                dataKey="total_revenue"
                fill="#3478E5"
                radius={[0, 5, 5, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

export default TopCustomersChart
