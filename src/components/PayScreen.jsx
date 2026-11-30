import { useState } from 'react'
import { pick } from '../copy.js'

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫']

export default function PayScreen({ request, lang = 'en', onPaid, onShort, onRuko }) {
  const [digits, setDigits] = useState('')
  const t = pick(lang)
  const amount = `₹${request.amount.toLocaleString('en-IN')}`
  const press = (k) => {
    if (k === '⌫') setDigits((d) => d.slice(0, -1))
    else if (k && digits.length < 4) setDigits((d) => d + k)
  }
  const pay = () => {
    if (digits.length !== 4) return onShort()
    setDigits('')
    onPaid()
  }
  return (
    <div className="absolute inset-0 z-20 flex flex-col bg-indigo-950 text-white">
      <div className="flex items-center justify-between px-5 pt-4">
        <span className="text-sm font-semibold tracking-wide text-indigo-200">{t('UPI · Payment', 'UPI · पेमेंट')}</span>
        <span className="rounded bg-yellow-400 px-2 py-0.5 text-xs font-bold text-indigo-950">DEMO</span>
        <button onClick={onRuko} className="rounded-full bg-red-600 px-3 py-1 text-sm font-bold">{t('Stop', 'रुको · Stop')}</button>
      </div>
      <div className="flex items-end justify-between px-5 pt-3">
        <div>
          <div className="text-sm text-indigo-200">{t('To', 'किसको · To')}</div>
          <div className="text-xl font-bold">{request.payee}</div>
        </div>
        <div className="text-right">
          <div className="text-sm text-indigo-200">{t('Amount', 'रकम · Amount')}</div>
          <div className="text-3xl font-bold">{amount}</div>
        </div>
      </div>
      <div className="px-5 pt-1 text-sm text-emerald-300">✓ {t('Approved by Rahul', 'राहुल ने मंज़ूरी दी · Approved by Rahul')}</div>
      <div className="mt-2 px-5 text-center">
        <div className="text-xl">{t('Enter your UPI PIN', 'अपना UPI पिन डालिए')}</div>
        <div className="text-xs text-indigo-200">{t('Only you type it · Saath never sees it', 'Enter your own UPI PIN · Saath never sees it')}</div>
        <div className="mt-3 flex justify-center gap-4" aria-label={`${digits.length} of 4 digits entered`}>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`h-5 w-5 rounded-full border-2 border-white ${i < digits.length ? 'bg-white' : ''}`} />
          ))}
        </div>
      </div>
      <div className="mt-auto grid grid-cols-3 gap-2 px-5 pb-3">
        {KEYS.map((k, i) => (
          <button
            key={i}
            disabled={!k}
            onClick={() => press(k)}
            className="h-11 rounded-xl bg-indigo-900 text-2xl font-semibold active:bg-indigo-700 disabled:invisible"
          >
            {k}
          </button>
        ))}
      </div>
      <div className="px-5 pb-4">
        <button onClick={pay} className="h-12 w-full rounded-2xl bg-emerald-500 text-xl font-bold">
          {t(`Pay ${amount}`, `भुगतान करें · Pay ${amount}`)}
        </button>
      </div>
    </div>
  )
}
