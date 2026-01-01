import './globals.css'
import type { Metadata } from 'next'
import { Inter, Cairo } from 'next/font/google'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter'
})

const cairo = Cairo({ 
  subsets: ['arabic'],
  variable: '--font-cairo'
})

export const metadata: Metadata = {
  title: 'Saudi Marketplace - Multi-Vendor E-Commerce Platform',
  description: 'The leading multi-vendor marketplace in Saudi Arabia. Buy and sell online with confidence.',
  keywords: 'saudi, marketplace, ecommerce, online shopping, vendors, products',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`${inter.variable} ${cairo.variable} font-arabic`}>
        {children}
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={true}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
      </body>
    </html>
  )
}
