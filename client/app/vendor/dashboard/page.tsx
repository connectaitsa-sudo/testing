'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { vendorAPI } from '@/lib/api'
import { useAuthStore } from '@/lib/store'
import { 
  FiDollarSign, 
  FiPackage, 
  FiShoppingCart, 
  FiTrendingUp,
  FiClock,
  FiCheckCircle,
  FiAlertCircle
} from 'react-icons/fi'
import { toast } from 'react-toastify'

export default function VendorDashboard() {
  const router = useRouter()
  const { user, isAuthenticated } = useAuthStore()
  const [loading, setLoading] = useState(true)
  const [dashboardData, setDashboardData] = useState<any>(null)

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'vendor') {
      router.push('/vendor/login')
      return
    }

    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      const response = await vendorAPI.getDashboard()
      setDashboardData(response.data.data)
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'فشل تحميل البيانات')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-saudi-green mx-auto"></div>
          <p className="mt-4 text-gray-600">جاري التحميل...</p>
        </div>
      </div>
    )
  }

  if (!dashboardData) {
    return null
  }

  const { vendor, stats, earnings, monthlyStats, recentOrders, topProducts } = dashboardData

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">لوحة التحكم</h1>
              <p className="text-gray-600 mt-1">مرحباً {vendor.name}</p>
            </div>
            <div className="flex items-center gap-4">
              {!vendor.isVerified && (
                <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-2 rounded-lg flex items-center gap-2">
                  <FiAlertCircle />
                  <span>في انتظار التحقق</span>
                </div>
              )}
              {vendor.isVerified && (
                <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-2 rounded-lg flex items-center gap-2">
                  <FiCheckCircle />
                  <span>متجر موثق</span>
                </div>
              )}
            </div>
          </div>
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
              <span className="text-sm opacity-90">إجمالي الأرباح</span>
            </div>
            <div className="text-3xl font-bold mb-2">
              {earnings.total.toLocaleString()} ر.س
            </div>
            <div className="text-sm opacity-90">
              متاح للسحب: {earnings.available.toLocaleString()} ر.س
            </div>
          </div>

          {/* Total Products */}
          <div className="bg-white rounded-xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-blue-100 text-blue-600 p-3 rounded-lg">
                <FiPackage className="text-2xl" />
              </div>
              <span className="text-sm text-gray-600">إجمالي المنتجات</span>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-2">
              {stats.totalProducts}
            </div>
            <div className="text-sm text-gray-500">
              مبيعات: {stats.totalSales}
            </div>
          </div>

          {/* Total Orders */}
          <div className="bg-white rounded-xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-purple-100 text-purple-600 p-3 rounded-lg">
                <FiShoppingCart className="text-2xl" />
              </div>
              <span className="text-sm text-gray-600">إجمالي الطلبات</span>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-2">
              {stats.totalOrders}
            </div>
            <div className="text-sm text-gray-500">
              هذا الشهر: {monthlyStats.orders}
            </div>
          </div>

          {/* Monthly Revenue */}
          <div className="bg-white rounded-xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-orange-100 text-orange-600 p-3 rounded-lg">
                <FiTrendingUp className="text-2xl" />
              </div>
              <span className="text-sm text-gray-600">إيرادات الشهر</span>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-2">
              {monthlyStats.revenue.toLocaleString()} ر.س
            </div>
            <div className="text-sm text-green-600">
              +12% عن الشهر الماضي
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Recent Orders */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">الطلبات الأخيرة</h2>
              <button 
                onClick={() => router.push('/vendor/orders')}
                className="text-saudi-green hover:underline text-sm"
              >
                عرض الكل
              </button>
            </div>
            <div className="space-y-4">
              {recentOrders.map((order: any) => (
                <div key={order._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900">
                      طلب #{order.orderNumber}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      {order.customer.name}
                    </div>
                  </div>
                  <div className="text-left mr-4">
                    <div className="font-semibold text-saudi-green">
                      {order.pricing.total.toLocaleString()} ر.س
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {new Date(order.createdAt).toLocaleDateString('ar-SA')}
                    </div>
                  </div>
                  <div>
                    <span className={`badge ${
                      order.status === 'delivered' ? 'badge-success' :
                      order.status === 'pending' ? 'badge-warning' :
                      'badge-info'
                    }`}>
                      {order.status === 'pending' ? 'قيد الانتظار' :
                       order.status === 'confirmed' ? 'مؤكد' :
                       order.status === 'processing' ? 'قيد المعالجة' :
                       order.status === 'shipped' ? 'تم الشحن' :
                       order.status === 'delivered' ? 'تم التسليم' : order.status}
                    </span>
                  </div>
                </div>
              ))}
              {recentOrders.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  لا توجد طلبات حديثة
                </div>
              )}
            </div>
          </div>

          {/* Top Products */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">المنتجات الأكثر مبيعاً</h2>
              <button 
                onClick={() => router.push('/vendor/products')}
                className="text-saudi-green hover:underline text-sm"
              >
                عرض الكل
              </button>
            </div>
            <div className="space-y-4">
              {topProducts.map((product: any, index: number) => (
                <div key={product._id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                  <div className="flex-shrink-0 w-8 h-8 bg-saudi-green text-white rounded-full flex items-center justify-center font-bold">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900">
                      {product.name.ar}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      المبيعات: {product.stats.sales} • المشاهدات: {product.stats.views}
                    </div>
                  </div>
                  <div className="text-left">
                    <div className="font-semibold text-saudi-green">
                      {product.price.regular.toLocaleString()} ر.س
                    </div>
                  </div>
                </div>
              ))}
              {topProducts.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  لا توجد منتجات
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold mb-4">إجراءات سريعة</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button
              onClick={() => router.push('/vendor/products/new')}
              className="btn btn-primary"
            >
              <FiPackage />
              إضافة منتج جديد
            </button>
            <button
              onClick={() => router.push('/vendor/orders')}
              className="btn btn-outline"
            >
              <FiShoppingCart />
              إدارة الطلبات
            </button>
            <button
              onClick={() => router.push('/vendor/earnings')}
              className="btn btn-outline"
            >
              <FiDollarSign />
              سحب الأرباح
            </button>
            <button
              onClick={() => router.push('/vendor/settings')}
              className="btn btn-outline"
            >
              <FiClock />
              الإعدادات
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
