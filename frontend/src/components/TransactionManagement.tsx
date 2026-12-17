
import { useEffect, useState } from 'react'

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
  customerId: number
  customer: string
  date: string
  amount: number
  status: Status
}

type Customer = {
  id: number
  name: string
  email: string | null
  segment: string
}

const emptyForm = {
  order_id: '',
  customer_id: '',
  date: '',
  amount: '',
  status: 'Pending' as Status,
}

function TransactionManagement() {
  // Transaction and customer data
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])

  // Loading and error states
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Add/Edit form states
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)

  const [formData, setFormData] = useState(emptyForm)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  // Delete states
  const [deletingTransaction, setDeletingTransaction] =
    useState<Transaction | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  // Fetch transactions and customers
  const fetchData = async () => {
    try {
      setLoading(true)
      setError('')

      const [transactionResponse, customerResponse] =
        await Promise.all([
          fetch('http://127.0.0.1:8000/api/transactions'),
          fetch('http://127.0.0.1:8000/api/customers'),
        ])

      if (!transactionResponse.ok || !customerResponse.ok) {
        throw new Error('Failed to fetch data from the server')
      }

      const transactionData: ApiTransaction[] =
        await transactionResponse.json()

      const customerData: Customer[] =
        await customerResponse.json()

      const formattedTransactions = transactionData.map((item) => ({
        id: item.id,
        orderId: item.order_id,
        customerId: item.customer_id,
        customer: item.customer_name,
        date: item.date,
        amount: Number(item.amount),
        status: item.status,
      }))

      setTransactions(formattedTransactions)
      setCustomers(customerData)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong'
      )
    } finally {
      setLoading(false)
    }
  }

  // Fetch data when the component loads
  useEffect(() => {
    fetchData()
  }, [])

  // Reset and close the form
  const closeForm = () => {
    setShowAddForm(false)
    setEditingId(null)
    setFormData(emptyForm)
    setFormError('')
  }

  // Open Add Transaction form
  const openAddForm = () => {
    setEditingId(null)
    setFormData(emptyForm)
    setFormError('')
    setShowAddForm(true)
  }

  // Open Edit Transaction form
  const handleEditTransaction = (item: Transaction) => {
    setEditingId(item.id)

    setFormData({
      order_id: item.orderId,
      customer_id: String(item.customerId),
      date: item.date,
      amount: String(item.amount),
      status: item.status,
    })

    setFormError('')
    setShowAddForm(true)
  }

  // Add or update a transaction
  const handleSubmitTransaction = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()
    setFormError('')

    const amount = Number(formData.amount)

    if (
      !formData.order_id.trim() ||
      !formData.customer_id ||
      !formData.date ||
      !formData.amount ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      setFormError(
        'Please enter all fields with a valid amount.'
      )
      return
    }

    const isEditing = editingId !== null

    const url = isEditing
      ? `http://127.0.0.1:8000/api/transactions/${editingId}`
      : 'http://127.0.0.1:8000/api/transactions'

    try {
      setSaving(true)

      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          order_id: formData.order_id.trim(),
          customer_id: Number(formData.customer_id),
          date: formData.date,
          amount,
          status: formData.status,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()

        throw new Error(
          typeof errorData.detail === 'string'
            ? errorData.detail
            : isEditing
              ? 'Failed to update transaction'
              : 'Failed to add transaction'
        )
      }

      await fetchData()
      closeForm()
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Something went wrong'
      )
    } finally {
      setSaving(false)
    }
  }

  // Delete a transaction
  const handleDeleteTransaction = async () => {
    if (!deletingTransaction) return

    try {
      setDeleting(true)
      setDeleteError('')

      const response = await fetch(
        `http://127.0.0.1:8000/api/transactions/${deletingTransaction.id}`,
        {
          method: 'DELETE',
        }
      )

      if (!response.ok) {
        const errorData = await response.json()

        throw new Error(
          typeof errorData.detail === 'string'
            ? errorData.detail
            : 'Failed to delete transaction'
        )
      }

      setDeletingTransaction(null)
      await fetchData()
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : 'Something went wrong'
      )
    } finally {
      setDeleting(false)
    }
  }

  // Format currency
  const formatCurrency = (amount: number) =>
    `₹${amount.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  // Format date
  const formatDate = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })

  // Loading state
  if (loading) {
    return (
      <div className="chart-card">
        Loading transactions...
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="chart-card">
        <p className="error-message">{error}</p>

        <button
          className="add-customer-btn"
          onClick={fetchData}
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="chart-card">

      {/* Page heading */}
      <div className="transaction-management-header">
        <div>
          <h2>Transaction Management</h2>
          <p>
            Manage and track your business transactions.
          </p>
        </div>

        <button
          className="add-customer-btn"
          onClick={openAddForm}
        >
          + Add Transaction
        </button>
      </div>

      {/* Transaction summary */}
      <div className="transaction-summary">
        <p>
          Total Transactions: <strong>{transactions.length}</strong>
        </p>

        <p>
          Total Customers: <strong>{customers.length}</strong>
        </p>
      </div>

      {/* Add/Edit Transaction Modal */}
      {showAddForm && (
        <div className="modal-overlay">
          <div className="customer-modal">

            <div className="modal-header">
              <h2>
                {editingId !== null
                  ? 'Edit Transaction'
                  : 'Add Transaction'}
              </h2>

              <button
                type="button"
                className="modal-close"
                onClick={closeForm}
                disabled={saving}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmitTransaction}>

              {/* Order ID */}
              <label>Order ID</label>

              <input
                type="text"
                placeholder="e.g. ORD-003"
                value={formData.order_id}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    order_id: e.target.value,
                  })
                }
                required
              />

              {/* Customer */}
              <label>Customer</label>

              <select
                value={formData.customer_id}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    customer_id: e.target.value,
                  })
                }
                required
              >
                <option value="">Select Customer</option>

                {customers.map((customer) => (
                  <option
                    key={customer.id}
                    value={customer.id}
                  >
                    {customer.name}
                  </option>
                ))}
              </select>

              {/* Date */}
              <label>Date</label>

              <input
                type="date"
                value={formData.date}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    date: e.target.value,
                  })
                }
                required
              />

              {/* Amount */}
              <label>Amount (₹)</label>

              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter amount"
                value={formData.amount}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    amount: e.target.value,
                  })
                }
                required
              />

              {/* Status */}
              <label>Status</label>

              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: e.target.value as Status,
                  })
                }
              >
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>

              {/* Error message */}
              {formError && (
                <p className="error-message">
                  {formError}
                </p>
              )}

              {/* Form buttons */}
              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="add-customer-btn"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingId !== null
                      ? 'Update Transaction'
                      : 'Save Transaction'}
                </button>

              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingTransaction && (
        <div className="modal-overlay">
          <div className="customer-modal delete-modal">

            <div className="modal-header">
              <h2>Delete Transaction</h2>

              <button
                type="button"
                className="modal-close"
                onClick={() => {
                  setDeletingTransaction(null)
                  setDeleteError('')
                }}
                disabled={deleting}
              >
                ×
              </button>
            </div>

            <p className="delete-warning">
              Are you sure you want to delete transaction{' '}
              <strong>#{deletingTransaction.orderId}</strong>?
              This action cannot be undone.
            </p>

            {deleteError && (
              <p className="error-message">
                {deleteError}
              </p>
            )}

            <div className="modal-actions">

              <button
                type="button"
                className="cancel-btn"
                onClick={() => {
                  setDeletingTransaction(null)
                  setDeleteError('')
                }}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="delete-confirm-btn"
                onClick={handleDeleteTransaction}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete Transaction'}
              </button>

            </div>
          </div>
        </div>
      )}

      {/* Transactions Table */}
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {transactions.map((item) => (
              <tr key={item.id}>
                <td>#{item.orderId}</td>
                <td>{item.customer}</td>
                <td>{formatDate(item.date)}</td>
                <td>{formatCurrency(item.amount)}</td>
                <td>
                  <span
                    className={`status ${item.status.toLowerCase()}`}
                  >
                    {item.status}
                  </span>
                </td>

                {/* Edit and Delete buttons */}
                <td>
                  <div className="customer-actions">

                    <button
                      className="edit-customer-btn"
                      onClick={() => handleEditTransaction(item)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-customer-btn"
                      onClick={() => {
                        setDeletingTransaction(item)
                        setDeleteError('')
                      }}
                    >
                      Delete
                    </button>

                  </div>
                </td>
              </tr>
            ))}

            {transactions.length === 0 && (
              <tr>
                <td colSpan={6} className="empty-state">
                  No transactions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="transaction-count">
        Showing {transactions.length} transactions
      </p>

    </div>
  )
}

export default TransactionManagement
