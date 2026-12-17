
import { useEffect, useState } from 'react'

type Customer = {
  id: number
  name: string
  email: string | null
  segment: string
  created_at: string
}

function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)

  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [deletingCustomer, setDeletingCustomer] = useState<Customer | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [segment, setSegment] = useState('New')

  const fetchCustomers = async () => {
    try {
      const response = await fetch(
        'http://127.0.0.1:8000/api/customers'
      )

      if (!response.ok) {
        throw new Error('Failed to fetch customers')
      }

      const data: Customer[] = await response.json()
      setCustomers(data)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCustomers()
  }, [])

  const openAddForm = () => {
    setEditingCustomer(null)
    setName('')
    setEmail('')
    setSegment('New')
    setError('')
    setShowForm(true)
  }

  const openEditForm = (customer: Customer) => {
    setEditingCustomer(customer)
    setName(customer.name)
    setEmail(customer.email ?? '')
    setSegment(customer.segment)
    setError('')
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingCustomer(null)
    setName('')
    setEmail('')
    setSegment('New')
    setError('')
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    const isEditing = editingCustomer !== null

    try {
      const url = isEditing
        ? `http://127.0.0.1:8000/api/customers/${editingCustomer.id}`
        : 'http://127.0.0.1:8000/api/customers'

      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          email: email || null,
          segment,
        }),
      })

      if (!response.ok) {
        const result = await response.json()
        throw new Error(
          result.detail || `Failed to ${isEditing ? 'update' : 'add'} customer`
        )
      }

      await fetchCustomers()
      closeForm()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteCustomer = async () => {
    if (!deletingCustomer) return

    setDeleting(true)
    setError('')

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/customers/${deletingCustomer.id}`,
        {
          method: 'DELETE',
        }
      )

      if (!response.ok) {
        const result = await response.json()
        throw new Error(result.detail || 'Failed to delete customer')
      }

      await fetchCustomers()
      setDeletingCustomer(null)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong'
      )
      setDeletingCustomer(null)
    } finally {
      setDeleting(false)
    }
  }

  const filteredCustomers = customers.filter((customer) =>
    `${customer.name} ${customer.email ?? ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <div className="chart-card transactions-card">
      <div className="customer-header">
        <div>
          <h2>Customer Management</h2>
          <p>View and manage your business customers.</p>
        </div>

        <button
          className="add-customer-btn"
          onClick={openAddForm}
        >
          + Add Customer
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="transaction-controls">
        <input
          type="text"
          placeholder="Search customers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading && <p>Loading customers...</p>}

      {!loading && (
        <>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Customer Name</th>
                  <th>Email</th>
                  <th>Segment</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id}>
                    <td>#{customer.id}</td>
                    <td>{customer.name}</td>
                    <td>{customer.email || '—'}</td>
                    <td>
  <span className={`customer-segment ${customer.segment.toLowerCase()}`}>
    {customer.segment}
  </span>
</td>
                    <td>
                      <div className="customer-actions">
                        <button
                          className="edit-customer-btn"
                          onClick={() => openEditForm(customer)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-customer-btn"
                          onClick={() => setDeletingCustomer(customer)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredCustomers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="empty-state">
                      No customers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <p className="transaction-count">
            Showing {filteredCustomers.length} of {customers.length} customers
          </p>
        </>
      )}

      {/* Add / Edit Customer Modal */}
      {showForm && (
        <div className="modal-overlay">
          <div className="customer-modal">
            <div className="modal-header">
              <h2>
                {editingCustomer ? 'Edit Customer' : 'Add New Customer'}
              </h2>

              <button
                type="button"
                className="modal-close"
                onClick={closeForm}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Customer Name</label>
              <input
                type="text"
                placeholder="Enter customer name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <label>Customer Segment</label>
              <select
                value={segment}
                onChange={(e) => setSegment(e.target.value)}
              >
                <option value="New">New</option>
                <option value="Returning">Returning</option>
                <option value="Premium">Premium</option>
              </select>

              {error && <p className="error-message">{error}</p>}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={closeForm}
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
                    : editingCustomer
                      ? 'Update Customer'
                      : 'Save Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingCustomer && (
        <div className="modal-overlay">
          <div className="customer-modal delete-modal">
            <div className="modal-header">
              <h2>Delete Customer?</h2>
              <button
                type="button"
                className="modal-close"
                onClick={() => setDeletingCustomer(null)}
                disabled={deleting}
              >
                ×
              </button>
            </div>

            <p>
              Are you sure you want to delete{' '}
              <strong>{deletingCustomer.name}</strong>?
            </p>

            <p className="delete-warning">
              This action cannot be undone. Customers with existing
              transactions cannot be deleted.
            </p>

            <div className="modal-actions">
              <button
                className="cancel-btn"
                onClick={() => setDeletingCustomer(null)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                className="delete-confirm-btn"
                onClick={handleDeleteCustomer}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete Customer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Customers
