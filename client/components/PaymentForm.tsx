'use client'

import { useState } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { paymentAPI } from '@/lib/api'
import { toast } from 'react-toastify'
import { FiCreditCard, FiLock } from 'react-icons/fi'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

interface PaymentFormProps {
  orderId: string
  amount: number
  onSuccess: () => void
  onCancel: () => void
}

function CheckoutForm({ orderId, amount, onSuccess, onCancel }: PaymentFormProps) {
  const stripe = useStripe()
  const elements = useElements()
  const [loading, setLoading] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'mada' | 'apple_pay' | 'stc_pay' | 'cash_on_delivery'>('card')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (paymentMethod === 'cash_on_delivery') {
      toast.success('تم تأكيد الطلب بالدفع عند الاستلام')
      onSuccess()
      return
    }

    if (!stripe || !elements) {
      return
    }

    setLoading(true)

    try {
      // Create payment intent
      const { data } = await paymentAPI.createIntent(orderId)
      const clientSecret = data.clientSecret

      // Get card element
      const cardElement = elements.getElement(CardElement)
      if (!cardElement) {
        throw new Error('Card element not found')
      }

      // Confirm payment
      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
        },
      })

      if (error) {
        toast.error(error.message || 'فشل الدفع')
      } else if (paymentIntent.status === 'succeeded') {
        toast.success('تم الدفع بنجاح!')
        onSuccess()
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'حدث خطأ أثناء معالجة الدفع')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Payment Method Selection */}
      <div>
        <label className="block text-sm font-semibold text-gray-900 mb-3">
          اختر طريقة الدفع
        </label>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setPaymentMethod('card')}
            className={`p-4 border-2 rounded-lg transition-all ${
              paymentMethod === 'card'
                ? 'border-saudi-green bg-green-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <FiCreditCard className="text-2xl mx-auto mb-2" />
            <div className="text-sm font-medium">بطاقة ائتمان</div>
          </button>
          
          <button
            type="button"
            onClick={() => setPaymentMethod('mada')}
            className={`p-4 border-2 rounded-lg transition-all ${
              paymentMethod === 'mada'
                ? 'border-saudi-green bg-green-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="text-2xl mx-auto mb-2">💳</div>
            <div className="text-sm font-medium">مدى</div>
          </button>
          
          <button
            type="button"
            onClick={() => setPaymentMethod('apple_pay')}
            className={`p-4 border-2 rounded-lg transition-all ${
              paymentMethod === 'apple_pay'
                ? 'border-saudi-green bg-green-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="text-2xl mx-auto mb-2">🍎</div>
            <div className="text-sm font-medium">Apple Pay</div>
          </button>
          
          <button
            type="button"
            onClick={() => setPaymentMethod('stc_pay')}
            className={`p-4 border-2 rounded-lg transition-all ${
              paymentMethod === 'stc_pay'
                ? 'border-saudi-green bg-green-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="text-2xl mx-auto mb-2">📱</div>
            <div className="text-sm font-medium">STC Pay</div>
          </button>
          
          <button
            type="button"
            onClick={() => setPaymentMethod('cash_on_delivery')}
            className={`col-span-2 p-4 border-2 rounded-lg transition-all ${
              paymentMethod === 'cash_on_delivery'
                ? 'border-saudi-green bg-green-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="text-2xl mx-auto mb-2">💵</div>
            <div className="text-sm font-medium">الدفع عند الاستلام</div>
          </button>
        </div>
      </div>

      {/* Card Input (only show for card/mada) */}
      {(paymentMethod === 'card' || paymentMethod === 'mada') && (
        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-3">
            تفاصيل البطاقة
          </label>
          <div className="border border-gray-300 rounded-lg p-4">
            <CardElement
              options={{
                style: {
                  base: {
                    fontSize: '16px',
                    color: '#424770',
                    '::placeholder': {
                      color: '#aab7c4',
                    },
                  },
                  invalid: {
                    color: '#9e2146',
                  },
                },
              }}
            />
          </div>
        </div>
      )}

      {/* Security Note */}
      <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 p-4 rounded-lg">
        <FiLock className="text-saudi-green" />
        <span>جميع المعاملات مشفرة وآمنة 100%</span>
      </div>

      {/* Order Summary */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <div className="flex justify-between items-center text-lg font-bold">
          <span>المبلغ الإجمالي:</span>
          <span className="text-saudi-green">{amount.toLocaleString()} ر.س</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 btn btn-secondary"
          disabled={loading}
        >
          إلغاء
        </button>
        <button
          type="submit"
          className="flex-1 btn btn-primary"
          disabled={!stripe || loading}
        >
          {loading ? (
            <>
              <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
              جاري المعالجة...
            </>
          ) : (
            <>
              <FiLock />
              إتمام الدفع
            </>
          )}
        </button>
      </div>
    </form>
  )
}

export default function PaymentForm(props: PaymentFormProps) {
  return (
    <Elements stripe={stripePromise}>
      <CheckoutForm {...props} />
    </Elements>
  )
}
