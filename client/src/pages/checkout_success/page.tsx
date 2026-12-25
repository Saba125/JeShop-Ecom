
import React from 'react'
import {
  Check,
  Package,
  ArrowRight,
  ShoppingBag,
  Truck,
  Headset,
} from 'lucide-react'
import { Link } from 'react-router-dom'

interface CheckoutPageSuccessProps {
  orderNumber?: string
}

const CheckoutPageSuccess: React.FC<CheckoutPageSuccessProps> = ({
  orderNumber = '#000123',
}) => {
  return (
    <div className="min-h-[80vh] bg-gray-50 flex items-center justify-center px-4 py-12">

      <div className="w-full max-w-xl bg-white rounded-3xl shadow-sm border border-gray-100 p-7 sm:p-12 text-center">

        {/* Success Icon */}
        <div className="mx-auto mb-7 w-20 h-20 rounded-full bg-green-50 flex items-center justify-center">
          <div className="w-14 h-14 rounded-full bg-green-500 flex items-center justify-center shadow-lg shadow-green-200">
            <Check className="w-8 h-8 text-white stroke-[3]" />
          </div>
        </div>

        {/* Heading */}
        <span className="text-sm font-semibold text-green-600 tracking-wide">
          გადახდა წარმატებით დასრულდა
        </span>

        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mt-3">
          გმადლობთ შეკვეთისთვის!
        </h1>

        <p className="text-gray-500 mt-4 leading-relaxed">
          თქვენი შეკვეთა წარმატებით გაფორმდა.
          ჩვენ უკვე ვამზადებთ მას და მალე მიიღებთ
          ინფორმაციას მიწოდების შესახებ.
        </p>

        {/* Order Information */}
        <div className="mt-9 bg-gray-50 rounded-2xl p-5 text-left">

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                შეკვეთის ნომერი
              </p>

              <p className="text-xl font-bold text-gray-900 mt-1">
                {orderNumber}
              </p>
            </div>

            <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center">
              <Package className="w-6 h-6 text-gray-700" />
            </div>
          </div>

          <div className="h-px bg-gray-200 my-5" />

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5 text-gray-700" />
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-900">
                რა ხდება შემდეგ?
              </p>

              <p className="text-sm text-gray-500 mt-1">
                თქვენი შეკვეთა მზადდება გასაგზავნად.
              </p>
            </div>
          </div>

        </div>

        {/* Buttons */}
        <div className="mt-8 flex flex-col gap-3">

          <Link
            to="/"
            className="w-full bg-black hover:bg-gray-800 text-white font-semibold rounded-xl py-4 flex items-center justify-center gap-2 transition-all duration-200"
          >
            <ShoppingBag className="w-5 h-5" />
            განაგრძე შოპინგი
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            to="/orders"
            className="w-full border border-gray-200 hover:bg-gray-50 text-gray-800 font-semibold rounded-xl py-4 transition-all duration-200"
          >
            ჩემი შეკვეთები
          </Link>

        </div>

        {/* Support */}
        <div className="mt-8 flex items-center justify-center gap-2 text-gray-400">
          <Headset className="w-4 h-4" />
          <p className="text-xs">
            დახმარებისთვის დაგვიკავშირდით
          </p>
        </div>

        {/* Footer */}
        <p className="text-xs text-gray-400 mt-5">
          გმადლობთ, რომ აირჩიეთ{' '}
          <span className="font-bold text-gray-600">Je SHOP</span>
          {' '}❤️
        </p>

      </div>
    </div>
  )
}

export default CheckoutPageSuccess
