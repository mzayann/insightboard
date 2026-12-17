import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts'

type Segment = {
  segment: string
  total_customers: number
  completed_orders: number
  total_revenue: number
  average_revenue_per_customer: number
}

type Props = {
  data: Segment[]
}

function CustomerSegmentsChart({ data }: Props) {
  return (
    <section className="chart-card">
      <h2>Customer Segments</h2>
      <p>Customer distribution across segments</p>

      <div style={{ width: '100%', height: 350 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} />

            <XAxis dataKey="segment" />

            <YAxis allowDecimals={false} />

            <Tooltip
              formatter={(value) => [
                `${value} customers`,
                'Customers'
              ]}
            />

            <Bar
  dataKey="total_customers"
  name="Customers"
  radius={[5, 5, 0, 0]}
>
  {data.map((entry) => (
    <Cell
      key={entry.segment}
      fill={SEGMENT_COLORS[entry.segment] || '#3478E5'}
    />
  ))}
</Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

const SEGMENT_COLORS: Record<string, string> = {
  New: '#3478E5',
  Regular: '#22A06B',
  Premium: '#8B5CF6'
}

export default CustomerSegmentsChart