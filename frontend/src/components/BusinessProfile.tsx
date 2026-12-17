
import { useEffect, useState } from 'react'

type BusinessProfileData = {
  business_name: string
  email: string | null
  phone: string | null
  address: string | null
}

function BusinessProfile() {
  const [businessName, setBusinessName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  // Fetch the existing business profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch(
          'http://127.0.0.1:8000/api/business-profile'
        )

        if (!response.ok) {
          throw new Error('Failed to load business profile')
        }

        const data: BusinessProfileData | null =
          await response.json()

        if (data) {
          setBusinessName(data.business_name)
          setEmail(data.email || '')
          setPhone(data.phone || '')
          setAddress(data.address || '')
        }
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

    fetchProfile()
  }, [])

  // Save or update the business profile
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    setSaving(true)
    setMessage('')
    setError('')

    try {
      const response = await fetch(
        'http://127.0.0.1:8000/api/business-profile',
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            business_name: businessName,
            email: email || null,
            phone: phone || null,
            address: address || null
          })
        }
      )

      if (!response.ok) {
        throw new Error('Failed to save business profile')
      }

      setMessage('Business profile saved successfully!')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong'
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p>Loading business profile...</p>
  }

  return (
    <section className="settings-section">
      <div className="settings-heading">
        <h2>Business Profile</h2>
        <p>Manage your business information.</p>
      </div>

      <form className="settings-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Business Name</label>
          <input
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Enter business name"
            required
          />
        </div>

        <div className="form-group">
          <label>Business Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter business email"
          />
        </div>

        <div className="form-group">
          <label>Phone Number</label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter phone number"
          />
        </div>

        <div className="form-group">
          <label>Business Address</label>
          <textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter business address"
            rows={3}
          />
        </div>

        {message && (
          <p style={{ color: 'green' }}>{message}</p>
        )}

        {error && (
          <p style={{ color: 'red' }}>{error}</p>
        )}

        <button
          type="submit"
          className="add-customer-btn"
          disabled={saving}
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </section>
  )
}

export default BusinessProfile
