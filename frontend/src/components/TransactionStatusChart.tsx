import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts'

type Status = {
  status: string
  total_transactions: number
  total_amount: number
  percentage: number
}

type Props = {
  data: Status[]
}

const COLORS: Record<string, string> = {
  Completed: 'var(--color-success)',
  Pending: 'var(--color-primary)',
  Cancelled: 'var(--color-danger)',
  Refunded: 'var(--color-warning)',
}

function TransactionStatusChart({ data }: Props) {
  return (
    <section className="chart-card">
      <h2>Transaction Status</h2>
      <p>Distribution of transactions by status</p>

      <div style={{ width: '100%', height: 350 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="total_transactions"
              nameKey="status"
              cx="50%"
              cy="50%"
              outerRadius={110}
              label={({ name, percent }) =>
                `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`
              }
            >
              {data.map((entry) => (
                <Cell
                  key={entry.status}
                  fill={COLORS[entry.status] || '#8884d8'}
                />
              ))}
            </Pie>

            <Tooltip
              formatter={(value, name) => [
                `${value} transactions`,
                name
              ]}
            />

            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

export default TransactionStatusChart