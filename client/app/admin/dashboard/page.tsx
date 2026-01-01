'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { adminAPI } from '@/lib/api'
import { useAuthStore } from '@/lib/store'
import { 
  FiDollarSign, 
  FiUsers, 
  FiPackage, 
  FiShoppingBag,
  FiTrendingUp,
  FiClock,
  FiCheckCircle,
  FiXCircle
} from 'react-icons/fi'
import { toast } from 'react-toastify'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
)

export default function AdminDashboard() {
  const router = useRouter()
  const { user, isAuthenticated } = useAuthStore()
  const [loading, setLoading] = useState(true)
  const [dashboardData, setDashboardData] = useState<any>(null)

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      router.push('/admin/login')
      return
    }

    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      const response = await adminAPI.getDashboard()
      setDashboardData(response.data.data)
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyVendor = async (vendorId: string, status: 'approved' | 'rejected') => {
    try {
      await adminAPI.verifyVendor(vendorId, { status })
      toast.success(`Vendor ${status === 'approved' ? 'approved' : 'rejected'} successfully`)
      loadDashboardData()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update vendor')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-saudi-green mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!dashboardData) {
    return null
  }

  const { overview, monthlyRevenue, pendingVendors, recentTransactions, topVendors, topProducts } = dashboardData

  // Prepare chart data
  const chartData = {
    labels: monthlyRevenue.map((m: any) => `${m._id.year}-${m._id.month}`),
    datasets: [
      {
        label: 'Monthly Revenue (SAR)',
        data: monthlyRevenue.map((m: any) => m.revenue),
        borderColor: '#006C35',
        backgroundColor: 'rgba(0, 108, 53, 0.1)',
        tension: 0.4,
      },
    ],
  }

  return (
    <div className="min-h-screen bg-gray-50" dir="ltr">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">Platform Overview & Management</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Revenue */}
          <div className="bg-gradient-to-br from-saudi-green to-green-600 text-white rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                <FiDollarSign className="text-2xl" />
              </div>
            </div>
            <div className="text-sm opacity-90 mb-1">Platform Revenue</div>
            <div className="text-3xl font-bold mb-2">
              {overview.platformRevenue.toLocaleString()} SAR
            </div>
            <div className="text-sm opacity-90">
              Total: {overview.totalRevenue.toLocaleString()} SAR
            </div>
          </div>

          {/* Total Vendors */}
          <div className="bg-white rounded-xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-blue-100 text-blue-600 p-3 rounded-lg">
                <FiUsers className="text-2xl" />
              </div>
            </div>
            <div className="text-sm text-gray-600 mb-1">Total Vendors</div>
            <div className="text-3xl font-bold text-gray-900 mb-2">
              {overview.totalVendors}
            </div>
            <div className="text-sm text-gray-500">
              Customers: {overview.totalCustomers.toLocaleString()}
            </div>
          </div>

          {/* Total Products */}
          <div className="bg-white rounded-xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-purple-100 text-purple-600 p-3 rounded-lg">
                <FiPackage className="text-2xl" />
              </div>
            </div>
            <div className="text-sm text-gray-600 mb-1">Total Products</div>
            <div className="text-3xl font-bold text-gray-900 mb-2">
              {overview.totalProducts.toLocaleString()}
            </div>
            <div className="text-sm text-green-600">
              Active listings
            </div>
          </div>

          {/* Total Orders */}
          <div className="bg-white rounded-xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-orange-100 text-orange-600 p-3 rounded-lg">
                <FiShoppingBag className="text-2xl" />
              </div>
            </div>
            <div className="text-sm text-gray-600 mb-1">Total Orders</div>
            <div className="text-3xl font-bold text-gray-900 mb-2">
              {overview.totalOrders.toLocaleString()}
            </div>
            <div className="text-sm text-green-600">
              <FiTrendingUp className="inline mr-1" />
              Growing
            </div>
          </div>
        </div>

        {/* Revenue Chart */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-xl font-bold mb-6">Revenue Trend (Last 6 Months)</h2>
          <Line data={chartData} options={{
            responsive: true,
            plugins: {
              legend: {
                position: 'top',
              },
            },
          }} />
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Pending Vendor Approvals */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Pending Vendor Approvals</h2>
              <span className="badge badge-warning">{pendingVendors.length}</span>
            </div>
            <div className="space-y-4">
              {pendingVendors.map((vendor: any) => (
                <div key={vendor._id} className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <div className="font-semibold text-gray-900">
                        {vendor.businessName}
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        {vendor.user.email}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        CR: {vendor.commercialRegistration.number}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleVerifyVendor(vendor._id, 'approved')}
                      className="flex-1 btn btn-primary text-sm py-2"
                    >
                      <FiCheckCircle />
                      Approve
                    </button>
                    <button
                      onClick={() => handleVerifyVendor(vendor._id, 'rejected')}
                      className="flex-1 btn bg-red-500 text-white hover:bg-red-600 text-sm py-2"
                    >
                      <FiXCircle />
                      Reject
                    </button>
                  </div>
                </div>
              ))}
              {pendingVendors.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No pending approvals
                </div>
              )}
            </div>
          </div>

          {/* Top Vendors */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold mb-6">Top Vendors by Revenue</h2>
            <div className="space-y-4">
              {topVendors.map((vendor: any, index: number) => (
                <div key={vendor._id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                  <div className="flex-shrink-0 w-8 h-8 bg-saudi-green text-white rounded-full flex items-center justify-center font-bold">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900">
                      {vendor.businessName}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      Products: {vendor.stats.totalProducts} • Orders: {vendor.stats.totalOrders}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-saudi-green">
                      {vendor.stats.totalRevenue.toLocaleString()} SAR
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      Available: {vendor.earnings.available.toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="mt-8 bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold mb-6">Recent Transactions</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Type</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Vendor</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Amount</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {recentTransactions.map((transaction: any) => (
                  <tr key={transaction._id}>
                    <td className="px-4 py-3 text-sm">
                      <span className="capitalize">{transaction.type}</span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {transaction.vendor?.businessName || transaction.user?.name || '-'}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold">
                      {transaction.amount.toLocaleString()} SAR
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`badge ${
                        transaction.status === 'completed' ? 'badge-success' :
                        transaction.status === 'pending' ? 'badge-warning' :
                        transaction.status === 'failed' ? 'badge-danger' :
                        'badge-info'
                      }`}>
                        {transaction.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {new Date(transaction.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
