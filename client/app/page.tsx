'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { FiShoppingBag, FiTrendingUp, FiUsers, FiDollarSign, FiPackage, FiStar } from 'react-icons/fi'

export default function Home() {
  const [stats, setStats] = useState({
    vendors: 1250,
    products: 45000,
    customers: 125000,
    revenue: '50M'
  })

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-saudi-green via-green-600 to-green-800 text-white">
        <div className="container mx-auto px-4 py-20">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              سوق السعودية الإلكتروني
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-green-50">
              منصة متعددة البائعين - ابدأ مشروعك التجاري اليوم وحقق أرباحاً كبيرة
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/vendor/register" className="btn btn-primary bg-white text-saudi-green hover:bg-green-50">
                <FiShoppingBag />
                سجل كبائع الآن
              </Link>
              <Link href="/products" className="btn btn-outline border-white text-white hover:bg-white hover:text-saudi-green">
                <FiPackage />
                تصفح المنتجات
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-saudi-green text-white rounded-full mb-4">
                <FiUsers className="text-2xl" />
              </div>
              <div className="text-3xl font-bold text-saudi-green">{stats.vendors.toLocaleString()}+</div>
              <div className="text-gray-600">بائع نشط</div>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-saudi-green text-white rounded-full mb-4">
                <FiPackage className="text-2xl" />
              </div>
              <div className="text-3xl font-bold text-saudi-green">{stats.products.toLocaleString()}+</div>
              <div className="text-gray-600">منتج متوفر</div>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-saudi-green text-white rounded-full mb-4">
                <FiShoppingBag className="text-2xl" />
              </div>
              <div className="text-3xl font-bold text-saudi-green">{stats.customers.toLocaleString()}+</div>
              <div className="text-gray-600">عميل راضي</div>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-saudi-green text-white rounded-full mb-4">
                <FiDollarSign className="text-2xl" />
              </div>
              <div className="text-3xl font-bold text-saudi-green">{stats.revenue}</div>
              <div className="text-gray-600">ريال إجمالي المبيعات</div>
            </div>
          </div>
        </div>
      </section>

      {/* Revenue Streams Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              مصادر الدخل المتعددة
            </h2>
            <p className="text-xl text-gray-600">
              نظام متكامل لتحقيق أرباح مستدامة ومتنامية
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="card">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <FiTrendingUp className="text-2xl text-saudi-green" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2">عمولة المبيعات</h3>
                  <p className="text-gray-600">
                    احصل على عمولة من 10-20% على كل عملية بيع تتم عبر المنصة
                  </p>
                  <div className="mt-3 text-saudi-green font-semibold">
                    أرباح متوقعة: 100,000+ ريال شهرياً
                  </div>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <FiStar className="text-2xl text-saudi-gold" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2">اشتراكات البائعين</h3>
                  <p className="text-gray-600">
                    خطط شهرية وسنوية للبائعين من 99 إلى 999 ريال شهرياً
                  </p>
                  <div className="mt-3 text-saudi-green font-semibold">
                    أرباح متوقعة: 50,000+ ريال شهرياً
                  </div>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FiPackage className="text-2xl text-blue-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2">المنتجات المميزة</h3>
                  <p className="text-gray-600">
                    رسوم إبراز المنتجات في الصفحة الرئيسية والفئات
                  </p>
                  <div className="mt-3 text-saudi-green font-semibold">
                    أرباح متوقعة: 30,000+ ريال شهرياً
                  </div>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <FiDollarSign className="text-2xl text-purple-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2">الإعلانات</h3>
                  <p className="text-gray-600">
                    مساحات إعلانية للعلامات التجارية والبائعين الكبار
                  </p>
                  <div className="mt-3 text-saudi-green font-semibold">
                    أرباح متوقعة: 40,000+ ريال شهرياً
                  </div>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <FiShoppingBag className="text-2xl text-red-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2">خدمات الشحن</h3>
                  <p className="text-gray-600">
                    عمولة من شركات الشحن المتكاملة مع المنصة
                  </p>
                  <div className="mt-3 text-saudi-green font-semibold">
                    أرباح متوقعة: 25,000+ ريال شهرياً
                  </div>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                  <FiUsers className="text-2xl text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2">رسوم المعاملات</h3>
                  <p className="text-gray-600">
                    نسبة صغيرة من رسوم معالجة الدفع الإلكتروني
                  </p>
                  <div className="mt-3 text-saudi-green font-semibold">
                    أرباح متوقعة: 20,000+ ريال شهرياً
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 text-center">
            <div className="inline-block bg-gradient-to-r from-saudi-green to-green-600 text-white px-8 py-4 rounded-2xl shadow-lg">
              <div className="text-sm font-semibold mb-1">إجمالي الأرباح المتوقعة شهرياً</div>
              <div className="text-4xl font-bold">265,000+ ريال سعودي</div>
              <div className="text-sm mt-1 opacity-90">أكثر من 3 مليون ريال سنوياً</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features for Vendors */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              لماذا تختار منصتنا؟
            </h2>
            <p className="text-xl text-gray-600">
              نوفر لك كل ما تحتاجه لبناء مشروع تجاري ناجح
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-xl shadow-md">
              <h3 className="text-2xl font-bold mb-4">🚀 إطلاق سريع</h3>
              <p className="text-gray-600">
                ابدأ البيع خلال 24 ساعة بعد اكتمال التسجيل والتحقق
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-md">
              <h3 className="text-2xl font-bold mb-4">💳 دفع آمن</h3>
              <p className="text-gray-600">
                تكامل مع مدى، STC Pay، Apple Pay وجميع طرق الدفع المحلية
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-md">
              <h3 className="text-2xl font-bold mb-4">📊 لوحة تحكم شاملة</h3>
              <p className="text-gray-600">
                تتبع المبيعات، الأرباح، والطلبات بشكل لحظي ومفصل
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-md">
              <h3 className="text-2xl font-bold mb-4">🌍 تسويق رقمي</h3>
              <p className="text-gray-600">
                استفد من حملاتنا التسويقية على منصات التواصل الاجتماعي
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-md">
              <h3 className="text-2xl font-bold mb-4">📱 تطبيق جوال</h3>
              <p className="text-gray-600">
                تطبيق iOS و Android لإدارة متجرك من أي مكان
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-md">
              <h3 className="text-2xl font-bold mb-4">🛡️ حماية كاملة</h3>
              <p className="text-gray-600">
                نظام حماية للبائعين والمشترين وضمان استلام الأموال
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-saudi-green to-green-700 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-6">
            جاهز لبدء رحلة النجاح؟
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            انضم إلى أكثر من 1,250 بائعاً ناجحاً يحققون أرباحاً شهرية عالية
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/vendor/register" className="btn bg-white text-saudi-green hover:bg-green-50 text-lg px-8 py-4">
              سجل كبائع الآن مجاناً
            </Link>
            <Link href="/contact" className="btn btn-outline border-white text-white hover:bg-white hover:text-saudi-green text-lg px-8 py-4">
              تواصل معنا
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">سوق السعودية</h3>
              <p className="text-gray-400">
                منصة التجارة الإلكترونية الرائدة في المملكة
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4">روابط سريعة</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/about">عن المنصة</Link></li>
                <li><Link href="/vendor/register">سجل كبائع</Link></li>
                <li><Link href="/products">المنتجات</Link></li>
                <li><Link href="/contact">اتصل بنا</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">للبائعين</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/vendor/login">تسجيل دخول البائعين</Link></li>
                <li><Link href="/vendor/pricing">الخطط والأسعار</Link></li>
                <li><Link href="/vendor/help">مركز المساعدة</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">تواصل معنا</h4>
              <ul className="space-y-2 text-gray-400">
                <li>📧 info@saudimarketplace.com</li>
                <li>📱 +966 50 123 4567</li>
                <li>📍 الرياض، المملكة العربية السعودية</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2026 Saudi Marketplace. جميع الحقوق محفوظة.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
