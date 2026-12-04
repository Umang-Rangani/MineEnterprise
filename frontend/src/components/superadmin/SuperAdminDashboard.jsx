
import { useCallback, useEffect, useState } from 'react'
import {
  Building2,
  CheckCircle2,
  Clock3,
  Users,
  RefreshCw,
  TrendingUp,
  XCircle,
  Activity,
  AlertCircle,
} from 'lucide-react'

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'

import axiosInstance from '../../api/axiosInstance'

const statCards = [
  {
    key: 'totalCompanies',
    title: 'Total Companies',
    description: 'All registered companies',
    icon: Building2,
  },
  {
    key: 'pendingApprovals',
    title: 'Pending Approvals',
    description: 'Awaiting your review',
    icon: Clock3,
  },
  {
    key: 'approvedCompanies',
    title: 'Approved Companies',
    description: 'Approved for access',
    icon: CheckCircle2,
  },
  {
    key: 'totalUsers',
    title: 'Total Users',
    description: 'Company admins and employees',
    icon: Users,
  },
]

const initialStats = {
  totalCompanies: 0,
  pendingApprovals: 0,
  approvedCompanies: 0,
  totalUsers: 0,
}

const STATUS_COLORS = [
  '#E5A000',
  '#16A34A',
  '#DC2626',
  '#64748B',
]

const BUSINESS_COLORS = [
  '#2563EB',
  '#16A34A',
  '#D97706',
  '#9333EA',
  '#64748B',
]

const formatDate = (date) => {
  if (!date) return '-'

  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const formatDateTime = (date) => {
  if (!date) return '-'

  return new Date(date).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const ChartCard = ({ title, children, action }) => (
  <section className="min-w-0 rounded-xl border border-erp-border bg-erp-surface p-4 shadow-(--erp-shadow) sm:p-5">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-sm font-semibold text-erp-text">{title}</h2>
      {action}
    </div>
    {children}
  </section>
)

const EmptyState = ({ message = 'No data available.' }) => (
  <div className="flex h-full min-h-48 items-center justify-center text-sm text-erp-text-muted">
    {message}
  </div>
)

export default function SuperAdminDashboard() {
  const [stats, setStats] = useState(initialStats)
  const [monthlyRegistrations, setMonthlyRegistrations] = useState([])
  const [companyStatus, setCompanyStatus] = useState([])
  const [usersByRole, setUsersByRole] = useState([])
  const [businessTypes, setBusinessTypes] = useState([])
  const [recentCompanies, setRecentCompanies] = useState([])
  const [recentActivities, setRecentActivities] = useState([])
  const [growth, setGrowth] = useState(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchDashboard = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [
        statsRes,
        registrationsRes,
        statusRes,
        usersRes,
        businessRes,
        companiesRes,
        activitiesRes,
        growthRes,
      ] = await Promise.all([
        axiosInstance.get('/superadmin/dashboard/stats'),
        axiosInstance.get('/superadmin/dashboard/registration-analytics'),
        axiosInstance.get('/superadmin/dashboard/company-status'),
        axiosInstance.get('/superadmin/dashboard/user-analytics'),
        axiosInstance.get('/superadmin/dashboard/business-type'),
        axiosInstance.get('/superadmin/dashboard/recent-companies?limit=5'),
        axiosInstance.get('/superadmin/dashboard/recent-activities?limit=5'),
        axiosInstance.get('/superadmin/dashboard/growth-analytics'),
      ])

      const responses = [
        statsRes,
        registrationsRes,
        statusRes,
        usersRes,
        businessRes,
        companiesRes,
        activitiesRes,
        growthRes,
      ]

      if (responses.some((res) => !res.data?.success)) {
        throw new Error('Some dashboard APIs returned an unsuccessful response.')
      }

      setStats(statsRes.data.stats || initialStats)
      setMonthlyRegistrations(registrationsRes.data.monthlyRegistrations || [])
      setCompanyStatus(statusRes.data.companyStatus || [])
      setUsersByRole(usersRes.data.usersByRole || [])
      setBusinessTypes(businessRes.data.businessTypes || [])
      setRecentCompanies(companiesRes.data.recentCompanies || [])
      setRecentActivities(activitiesRes.data.recentActivities || [])
      setGrowth(growthRes.data.growth || null)
    } catch (err) {
      console.error('SuperAdmin dashboard error:', err)
      setError(
        err.response?.data?.message ||
        err.message ||
        'Unable to load dashboard.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboard()
  }, [fetchDashboard])

  return (
    <div className="min-h-full space-y-5">

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-erp-text-secondary">
            MineERP Administration
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-erp-text sm:text-3xl">
            Dashboard Overview
          </h1>

          <p className="mt-2 text-sm text-erp-text-secondary">
            Manage companies, approvals, and users from one place.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchDashboard}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-erp-border bg-erp-surface px-3 py-2 text-xs font-semibold text-erp-text transition hover:bg-erp-surface-secondary disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-erp-danger/20 bg-erp-danger/10 p-4"
        >
          <p className="flex items-center gap-2 text-sm text-erp-danger">
            <AlertCircle size={17} />
            {error}
          </p>

          <button
            type="button"
            onClick={fetchDashboard}
            className="rounded-lg border border-erp-danger/20 px-3 py-2 text-xs font-semibold text-erp-danger hover:bg-erp-danger/10"
          >
            Try again
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.key}
              className="rounded-xl border border-erp-border bg-erp-surface p-4 shadow-(--erp-shadow)"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-erp-text-secondary">
                    {stat.title}
                  </p>

                  <p className="mt-3 text-3xl font-bold tracking-tight text-erp-text">
                    {loading
                      ? '...'
                      : (stats[stat.key] ?? 0).toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-erp-primary-light text-erp-primary">
                  <Icon size={20} />
                </div>
              </div>

              <p className="mt-3 text-xs text-erp-text-muted">
                {stat.description}
              </p>
            </div>
          )
        })}
      </div>

      {/* Growth */}
      <section className="rounded-xl border border-erp-border bg-erp-surface p-4 shadow-(--erp-shadow)">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-erp-primary-light text-erp-primary">
            <TrendingUp size={20} />
          </div>

          <div>
            <p className="text-sm font-semibold text-erp-text">
              Monthly Company Growth
            </p>

            <p className="mt-1 text-xs text-erp-text-secondary">
              Current month: {growth?.currentMonthCompanies ?? (loading ? '...' : 0)}
              {' '} | Previous month: {growth?.previousMonthCompanies ?? (loading ? '...' : 0)}
            </p>
          </div>

          <div className="ml-auto text-right">
            <p className="text-xl font-bold text-erp-text">
              {growth
                ? `${growth.growthPercentage > 0 ? '+' : ''}${growth.growthPercentage}%`
                : loading ? '...' : '—'}
            </p>

            <p className="text-xs text-erp-text-muted">
              Compared with previous month
            </p>
          </div>
        </div>
      </section>

      {/* Registration Chart */}
      <ChartCard title="Monthly Company Registrations">
        <div className="h-72 w-full">
          {loading ? (
            <EmptyState message="Loading registration data..." />
          ) : monthlyRegistrations.length === 0 ? (
            <EmptyState />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyRegistrations}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar
                  dataKey="total"
                  name="Companies"
                  fill="#2563EB"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </ChartCard>

      {/* Status and Users */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">

        <ChartCard title="Company Status Breakdown">
          <div className="h-72">
            {loading ? (
              <EmptyState message="Loading company status..." />
            ) : companyStatus.every((item) => item.total === 0) ? (
              <EmptyState />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={companyStatus}
                    dataKey="total"
                    nameKey="status"
                    cx="50%"
                    cy="45%"
                    outerRadius={90}
                    label
                  >
                    {companyStatus.map((item, index) => (
                      <Cell
                        key={item.status}
                        fill={STATUS_COLORS[index % STATUS_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </ChartCard>

        <ChartCard title="Users Analytics">
          <div className="h-72">
            {loading ? (
              <EmptyState message="Loading user analytics..." />
            ) : usersByRole.every((item) => item.total === 0) ? (
              <EmptyState />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={usersByRole}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="role" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar
                    dataKey="total"
                    name="Users"
                    fill="#16A34A"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </ChartCard>

      </div>

      {/* Business Type */}
      <ChartCard title="Business Type Analytics">
        <div className="h-72">
          {loading ? (
            <EmptyState message="Loading business analytics..." />
          ) : businessTypes.length === 0 ? (
            <EmptyState />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={businessTypes}
                  dataKey="total"
                  nameKey="businessType"
                  cx="50%"
                  cy="45%"
                  outerRadius={90}
                  label
                >
                  {businessTypes.map((item, index) => (
                    <Cell
                      key={item.businessType}
                      fill={BUSINESS_COLORS[index % BUSINESS_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </ChartCard>

      {/* Recent Companies */}
      <ChartCard title="Recent Company Registrations">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead>
              <tr className="border-b border-erp-border text-xs text-erp-text-secondary">
                <th className="px-3 py-3 font-semibold">Company</th>
                <th className="px-3 py-3 font-semibold">Email</th>
                <th className="px-3 py-3 font-semibold">Business Type</th>
                <th className="px-3 py-3 font-semibold">Status</th>
                <th className="px-3 py-3 font-semibold">Registered</th>
              </tr>
            </thead>

            <tbody>
              {!loading && recentCompanies.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-erp-text-muted">
                    No companies registered yet.
                  </td>
                </tr>
              ) : (
                recentCompanies.map((company) => (
                  <tr
                    key={company._id}
                    className="border-b border-erp-border last:border-0 hover:bg-erp-surface-secondary"
                  >
                    <td className="px-3 py-3 font-medium text-erp-text">
                      {company.companyName}
                    </td>
                    <td className="px-3 py-3 text-erp-text-secondary">
                      {company.companyEmail}
                    </td>
                    <td className="px-3 py-3 text-erp-text-secondary">
                      {company.businessType}
                    </td>
                    <td className="px-3 py-3">
                      <span className="rounded-full bg-erp-surface-secondary px-2.5 py-1 text-xs font-medium text-erp-text">
                        {company.status}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-erp-text-secondary">
                      {formatDate(company.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </ChartCard>

      {/* Recent Activities */}
      <ChartCard title="Recent System Activities">
        <div className="space-y-3">
          {!loading && recentActivities.length === 0 ? (
            <EmptyState message="No recent activities found." />
          ) : (
            recentActivities.map((activity, index) => (
              <div
                key={activity._id || index}
                className="flex items-start gap-3 border-b border-erp-border pb-3 last:border-0 last:pb-0"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-erp-primary-light text-erp-primary">
                  <Activity size={17} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-erp-text">
                    {activity.description || activity.action || 'System activity'}
                  </p>

                  <p className="mt-1 text-xs text-erp-text-secondary">
  {typeof activity.actor === 'object'
    ? activity.actor?.name || activity.actor?.email || 'System'
    : activity.actor || 'System'}

  {activity.target && (
    <>
      {' • '}
      {typeof activity.target === 'object'
        ? activity.target?.name || activity.target?.email || 'Unknown'
        : activity.target}
    </>
  )}
</p>

                  <p className="mt-1 text-xs text-erp-text-muted">
                    {formatDateTime(activity.createdAt)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </ChartCard>

    </div>
  )
}
