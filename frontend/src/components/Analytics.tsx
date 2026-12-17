
import { useEffect, useState } from 'react'
import TopCustomersChart from './TopCustomersChart'
import TransactionStatusChart from './TransactionStatusChart'
import CustomerSegmentsChart from './CustomerSegmentsChart'

function Analytics() {
  const [topCustomers, setTopCustomers] = useState<any[]>([])
  const [transactionStatus, setTransactionStatus] = useState<any[]>([])
  const [customerSegments, setCustomerSegments] = useState<any[]>([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [customersRes, statusRes, segmentsRes] = await Promise.all([
          fetch('http://127.0.0.1:8000/api/analytics/customers'),
          fetch('http://127.0.0.1:8000/api/analytics/status'),
          fetch('http://127.0.0.1:8000/api/analytics/segments')
        ])

        if (!customersRes.ok || !statusRes.ok || !segmentsRes.ok) {
          throw new Error('Failed to load analytics data.')
        }

        const customersData = await customersRes.json()
        const statusData = await statusRes.json()
        const segmentsData = await segmentsRes.json()

        setTopCustomers(customersData)
        setTransactionStatus(statusData)
        setCustomerSegments(segmentsData)

      } catch (err) {
        setError(
          'Unable to load analytics. Please check whether the backend is running.'
        )
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchAnalytics()
  }, [])

  if (loading) {
    return <div className="analytics-loading">Loading analytics...</div>
  }

  if (error) {
    return <div className="analytics-error">{error}</div>
  }

  return (
    <div className="analytics-page">
      <h2>Business Analytics</h2>
      <p>Understand your business performance and customer insights.</p>

      <p>Analytics data loaded successfully.</p>

      <TopCustomersChart data={topCustomers} />
      <TransactionStatusChart data={transactionStatus} />
      <CustomerSegmentsChart data={customerSegments} />
    </div>
  )
}

export default Analytics
