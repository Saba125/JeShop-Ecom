import React, { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Link } from 'react-router-dom'

interface CheckoutPageSuccessProps {
  orderNumber?: string
}

const steps = ['გადახდილია', 'მზადდება', 'მიწოდება']

const CheckoutPageSuccess: React.FC<CheckoutPageSuccessProps> = ({
  orderNumber = '#000123',
}) => {
  const [copied, setCopied] = useState(false)

  const copyOrderNumber = async () => {
    try {
      await navigator.clipboard.writeText(orderNumber)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-white px-5 py-10">
      <div className="w-full max-w-lg text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-600">
          <Check className="h-7 w-7 stroke-[3] text-white" />
        </div>

        <h1 className="mt-5 text-2xl font-bold text-gray-900 sm:text-3xl">
          გმადლობთ შეკვეთისთვის!
        </h1>
        <p className="mt-2 text-gray-500">
          გადახდა წარმატებით დასრულდა. მიწოდების შესახებ ინფორმაციას მალე მიიღებთ.
        </p>

        <div className="mt-8 border-y border-gray-200 py-5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-gray-500">შეკვეთის ნომერი</span>
            <button
              type="button"
              onClick={copyOrderNumber}
              aria-label="შეკვეთის ნომრის კოპირება"
              className="flex items-center gap-2 break-all font-semibold tabular-nums text-gray-900 hover:text-gray-600"
            >
              {orderNumber}
              {copied ? (
                <Check className="h-4 w-4 shrink-0 text-green-600" />
              ) : (
                <Copy className="h-4 w-4 shrink-0 text-gray-400" />
              )}
            </button>
          </div>

          <ol className="mt-5 grid grid-cols-3 gap-2">
            {steps.map((title, i) => (
              <li key={title} aria-current={i === 1 ? 'step' : undefined}>
                <div className={`h-1.5 rounded-full ${i < 2 ? 'bg-green-600' : 'bg-gray-200'}`} />
                <p className={`mt-2 text-xs ${i < 2 ? 'font-semibold text-gray-900' : 'text-gray-400'}`}>
                  {title}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link
            to="/orders"
            className="w-full rounded-md bg-[#006FEAFF] py-6 text-lg font-semibold text-white transition-colors hover:bg-[#0056cc]"
          >
            ჩემი შეკვეთები
          </Link>
          <Link
            to="/"
            className="w-full rounded-md border border-[#006FEAFF] py-6 text-lg font-semibold text-[#006FEAFF] transition-colors hover:bg-blue-50"
          >
            შოპინგის გაგრძელება
          </Link>
        </div>

        <p className="mt-6 text-xs text-gray-400">დახმარებისთვის დაგვიკავშირდით</p>
      </div>
    </main>
  )
}

export default CheckoutPageSuccess