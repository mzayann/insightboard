

import { useEffect, useState, Fragment } from 'react'

type Status = 'Completed' | 'Pending' | 'Cancelled'

type ApiTransaction = {
  id: number
  order_id: string
  customer_id: number
  customer_name: string
  date: string
  amount: number
  status: Status
}

type Transaction = {
  id: number
  orderId: string
  customer: string
  date: string
  amount: number
  status: Status
}

function Transactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [sort, setSort] = useState('newest')
  const [selected, setSelected] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch transactions from FastAPI
  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const response = await fetch(
          'http://127.0.0.1:8000/api/transactions'
        )

        if (!response.ok) {
          throw new Error('Failed to fetch transactions')
        }

        const data: ApiTransaction[] = await response.json()

        const formattedData = data.map((item) => ({
          id: item.id,
          orderId: item.order_id,
          customer: item.customer_name,
          date: item.date,
          amount: Number(item.amount),
          status: item.status,
        }))

        setTransactions(formattedData)
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Something went wrong'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchTransactions()
  }, [])

  const filteredTransactions = transactions
    .filter((item) => {
      const matchesSearch =
        item.orderId.toLowerCase().includes(search.toLowerCase()) ||
        item.customer.toLowerCase().includes(search.toLowerCase())

      const matchesFilter =
        filter === 'All' || item.status === filter

      return matchesSearch && matchesFilter
    })
    .sort((a, b) => {
      if (sort === 'highest') return b.amount - a.amount
      if (sort === 'lowest') return a.amount - b.amount

      const dateA = new Date(a.date).getTime()
      const dateB = new Date(b.date).getTime()

      return sort === 'oldest'
        ? dateA - dateB
        : dateB - dateA
    })

  const formatCurrency = (amount: number) =>
    `₹${amount.toLocaleString('en-IN')}`

  const formatDate = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })

  return (
    <div className="chart-card transactions-card">
      <h2>Recent Transactions</h2>

      {loading && <p>Loading transactions...</p>}

      {error && <p className="error-message">{error}</p>}

      {!loading && !error && (
        <>
          {/* Search and filters */}
          <div className="transaction-controls">
            <input
              type="text"
              placeholder="Search order ID or customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Completed">Completed</option>
              <option value="Pending">Pending</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="highest">Highest Amount</option>
              <option value="lowest">Lowest Amount</option>
            </select>
          </div>

          {/* Transactions table */}
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredTransactions.map((item) => (
                  <Fragment key={item.id}>
                    <tr
                      onClick={() =>
                        setSelected(
                          selected === item.id ? null : item.id
                        )
                      }
                      className="transaction-row"
                    >
                      <td>#{item.orderId}</td>
                      <td>{item.customer}</td>
                      <td>{formatDate(item.date)}</td>
                      <td>{formatCurrency(item.amount)}</td>
                      <td>
                        <span className={`status ${item.status.toLowerCase()}`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>

                    {selected === item.id && (
                      <tr>
                        <td colSpan={5}>
                          <div className="transaction-details">
                            <strong>Transaction Details</strong>
                            <p>Order ID: #{item.orderId}</p>
                            <p>Customer: {item.customer}</p>
                            <p>Amount: {formatCurrency(item.amount)}</p>
                            <p>Status: {item.status}</p>
                            <p>Date: {formatDate(item.date)}</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}

                {filteredTransactions.length === 0 && (
                  <tr>
                    <td colSpan={5} className="empty-state">
                      No transactions found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <p className="transaction-count">
            Showing {filteredTransactions.length} of {transactions.length} transactions
          </p>
        </>
      )}
    </div>
  )
}

export default Transactions
