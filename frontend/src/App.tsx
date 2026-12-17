
import { useEffect, useState } from 'react'
import './App.css'

import RevenueChart from './components/RevenueChart'
import MonthlySalesChart from './components/MonthlySalesChart'
import CustomerChart from './components/CustomerChart'
import Transactions from './components/Transactions'

import Customers from './components/Customers'
import TransactionManagement from './components/TransactionManagement'
import Analytics from './components/Analytics'
import BusinessProfile from './components/BusinessProfile'

import {
  LayoutDashboard,
  ChartNoAxesCombined,
  ShoppingCart,
  Users,
  Settings,
} from 'lucide-react'

type DateRange = 'week' | 'month' | 'year'
type Page = 'Overview' | 'Analytics' | 'Sales' | 'Customers' | 'Settings'

type AnalyticsData = {
  period: string
  revenue: number
  orders: number
  customers: number
  average: number
}

// Consistent Lucide icons for sidebar navigation
const navIcons = {
  Overview: LayoutDashboard,
  Analytics: ChartNoAxesCombined,
  Sales: ShoppingCart,
  Customers: Users,
  Settings: Settings,
}

type AnalyticsDataType = AnalyticsData

function App() {
  const [dateRange, setDateRange] = useState<DateRange>('month')
  const [activePage, setActivePage] = useState<Page>('Overview')

  const [data, setData] = useState<AnalyticsDataType | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true)
      setError('')
      setData(null)

      try {
        const response = await fetch(
          `http://127.0.0.1:8000/api/analytics?period=${dateRange}`
        )

        if (!response.ok) {
          throw new Error('Failed to fetch analytics')
        }

        const result: AnalyticsData = await response.json()
        setData(result)
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Something went wrong'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchAnalytics()
  }, [dateRange])

  const formatCurrency = (value: number) =>
    `₹${value.toLocaleString('en-IN')}`

  const periodLabel = {
    week: 'This Week',
    month: 'This Month',
    year: 'This Year',
  }[dateRange]

  const pageTitles: Record<Page, string> = {
    Overview: 'Business Overview',
    Analytics: 'Analytics',
    Sales: 'Sales Management',
    Customers: 'Customer Management',
    Settings: 'Business Settings',
  }

  const pages: Page[] = [
    'Overview',
    'Analytics',
    'Sales',
    'Customers',
    'Settings',
  ]

  return (
    <div className="dashboard">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-mark">
            <ChartNoAxesCombined
              size={22}
              strokeWidth={2}
            />
          </div>
          <span>InsightBoard</span>
        </div>

        <nav aria-label="Main navigation">
          {pages.map((page) => {
            const Icon = navIcons[page]

            return (
              <button
                key={page}
                type="button"
                className={`nav-link ${activePage === page ? 'active' : ''}`}
                onClick={() => setActivePage(page)}
                aria-current={activePage === page ? 'page' : undefined}
              >
                <Icon
                  size={20}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <span>{page}</span>
              </button>
            )
          })}
        </nav>

        <div className="sidebar-footer">
          <span className="sidebar-footer-dot" />
          <span>Business Workspace</span>
        </div>

      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Page Header */}
        <header className="topbar">
          <div className="topbar-heading">
  <p className="eyebrow">
    {activePage === 'Overview' ? 'YOUR WORKSPACE' : 'INSIGHTBOARD'}
  </p>

  <h1>
    {activePage === 'Overview'
      ? 'Welcome back!'
      : pageTitles[activePage]}
  </h1>
</div>

          {activePage === 'Overview' && (
            <div className="topbar-actions">
              <select
                className="date-range-select"
                value={dateRange}
                onChange={(e) =>
                  setDateRange(e.target.value as DateRange)
                }
                aria-label="Select reporting period"
              >
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="year">This Year</option>
              </select>
            </div>
          )}
        </header>

        {/* Overview Page */}
        {activePage === 'Overview' && (
          <div className="overview-content">

            {/* KPI Cards */}
            <section className="stats-grid">

              {loading && (
                <div className="dashboard-message">
                  Loading analytics...
                </div>
              )}

              {error && (
                <div className="dashboard-message error-message">
                  {error}
                </div>
              )}

              {!loading && !error && data && (
                <>
                  <article className="stat-card">
                    <p>Total Revenue</p>
                    <h2>{formatCurrency(data.revenue)}</h2>
                    <span>Revenue for {periodLabel.toLowerCase()}</span>
                  </article>

                  <article className="stat-card">
                    <p>Total Orders</p>
                    <h2>{data.orders.toLocaleString('en-IN')}</h2>
                    <span>Orders for {periodLabel.toLowerCase()}</span>
                  </article>

                  <article className="stat-card">
                    <p>Total Customers</p>
                    <h2>{data.customers.toLocaleString('en-IN')}</h2>
                    <span>Customers for {periodLabel.toLowerCase()}</span>
                  </article>

                  <article className="stat-card">
                    <p>Average Order Value</p>
                    <h2>{formatCurrency(data.average)}</h2>
                    <span>Average value per completed order</span>
                  </article>
                </>
              )}

            </section>

            {/* Main Charts */}
            <section className="overview-chart-grid">

              <div className="overview-chart-primary" id="analytics">
                <RevenueChart period={dateRange} />
              </div>

              <div className="overview-chart-secondary" id="sales">
                <MonthlySalesChart period={dateRange} />
              </div>

            </section>

            {/* Customer Chart */}
            <section className="overview-secondary-section" id="customers">
              <CustomerChart period={dateRange} />
            </section>

            {/* Recent Transactions */}
            <section className="overview-transactions">
              <Transactions />
            </section>

          </div>
        )}

        {/* Other Pages */}
        {activePage === 'Analytics' && <Analytics />}
        {activePage === 'Sales' && <TransactionManagement />}
        {activePage === 'Customers' && <Customers />}
        {activePage === 'Settings' && <BusinessProfile />}

      </main>
    </div>
  )
}

export default App
