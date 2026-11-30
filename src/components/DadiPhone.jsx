import { useEffect, useState } from 'react'
import Caption from './Caption.jsx'
import PayScreen from './PayScreen.jsx'

const MIC_LABEL = {
  idle: ['बोलो', 'Tap and speak'],
  listening: ['सुन रही हूँ…', 'Listening'],
  thinking: ['समझ रही हूँ…', 'Understanding'],
  speaking: ['बोल रही हूँ…', 'Speaking'],
}

function BillCard({ paid, highlight }) {
  return (
    <div className={`mx-4 mt-3 rounded-2xl border-2 bg-white p-4 shadow-sm transition ${highlight ? 'border-amber-500 ring-4 ring-amber-200' : 'border-stone-200'}`}>
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[22px] font-bold text-stone-900">💡 बिजली बिल</div>
          <div className="text-sm text-stone-500">Electricity bill · Bijli Vibhag</div>
        </div>
        <div className="text-right">
          <div className="text-[24px] font-bold">₹1,240</div>
          <div className={`text-sm font-semibold ${paid ? 'text-emerald-600' : 'text-red-600'}`}>
            {paid ? 'भर दिया ✓ Paid' : 'आखिरी तारीख 5 Dec'}
          </div>
        </div>
      </div>
    </div>
  )
}

function Waiting({ since }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(t)
  }, [])
  const secs = Math.max(0, Math.floor((now - since) / 1000))
  return (
    <div className="mx-4 mt-3 flex items-center gap-3 rounded-2xl bg-amber-100 p-4">
      <span className="h-8 w-8 shrink-0 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
      <div>
        <div className="text-[21px] font-semibold">राहुल से पूछ रहे हैं…</div>
        <div className="text-sm text-stone-600">Asking Rahul · {secs}s · पैसे अभी नहीं कटे</div>
      </div>
    </div>
  )
}

function BigButton({ onClick, children, color = 'bg-amber-600' }) {
  return (
    <button onClick={onClick} className={`w-full rounded-2xl ${color} px-4 py-3 text-[21px] font-bold text-white shadow active:scale-[0.98]`}>
      {children}
    </button>
  )
}

const RESULT = {
  paid: { icon: '✅', hi: 'बिल भर गया', en: 'Bill paid' },
  denied: { icon: '🙅', hi: 'राहुल ने मना किया', en: 'No money was taken · पैसे नहीं कटे' },
  timeout: { icon: '⏳', hi: 'राहुल ने जवाब नहीं दिया', en: 'No money was taken · पैसे नहीं कटे' },
}

export default function DadiPhone({
  state, caption, speaking, live, typeMode, waitingSince,
  onBolo, onRuko, onTyped, onChoose, onHome, onPaid, onShortPin, onCallEnd,
}) {
  const [typed, setTyped] = useState('')
  const { dadi, request } = state
  const micState = speaking ? 'speaking' : dadi === 'listening' ? 'listening' : dadi === 'thinking' ? 'thinking' : 'idle'
  const micBusy = micState !== 'idle' || ['waiting', 'pin', 'incoming', 'calling'].includes(dadi)
  const paid = request?.status === 'paid'
  const result = RESULT[dadi]

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto pb-2">
      <div className="px-5 pt-2">
        <div className="text-[26px] font-bold text-amber-900">साथ</div>
        <div className="text-sm text-stone-500">Saath · आपकी आवाज़ से फ़ोन</div>
      </div>

      <BillCard paid={paid} highlight={['thinking', 'waiting'].includes(dadi)} />

      {dadi === 'waiting' && <Waiting since={waitingSince || Date.now()} />}

      {result && (
        <div className="mx-4 mt-3 rounded-2xl bg-white p-4 text-center shadow-sm">
          <div className="text-5xl">{result.icon}</div>
          <div className="mt-2 text-[22px] font-bold">{result.hi}</div>
          <div className="text-sm text-stone-500">{result.en}</div>
          <div className="mt-3">
            <BigButton onClick={onHome} color="bg-stone-700">होम · Home</BigButton>
          </div>
        </div>
      )}

      {dadi === 'choices' && (
        <div className="mx-4 mt-3 grid gap-2">
          <BigButton onClick={() => onChoose('PAY_BILL', 'बिल भरो')}>💡 बिल भरो · Pay bill</BigButton>
          <BigButton onClick={() => onChoose('CALL_RAHUL', 'राहुल को फ़ोन')} color="bg-emerald-600">📞 राहुल को फ़ोन · Call Rahul</BigButton>
          <BigButton onClick={onHome} color="bg-stone-500">✖ कुछ नहीं · Nothing</BigButton>
        </div>
      )}

      <div className="mt-3">
        <Caption line={caption} speaking={speaking} />
      </div>

      {live && (
        <div className="mx-4 mt-2 rounded-xl bg-stone-800 px-3 py-2 text-[19px] text-white">
          <span className="text-xs text-stone-400">आपने कहा · You said</span>
          <div>“{live}”</div>
        </div>
      )}

      </div>

      <div className="shrink-0 border-t border-amber-100 px-4 pb-4 pt-2">
        {typeMode && (
          <form
            className="mb-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (typed.trim()) onTyped(typed.trim())
              setTyped('')
            }}
          >
            <input
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              placeholder="लिखिए… bijli ka bill bhar do"
              className="min-w-0 flex-1 rounded-xl border-2 border-stone-300 px-3 py-2 text-[18px]"
            />
            <button className="rounded-xl bg-stone-800 px-3 text-white">भेजो</button>
          </form>
        )}
        <div className="flex items-center justify-between gap-3">
          <button
            onClick={onBolo}
            disabled={micBusy}
            className={`flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-full text-white shadow-lg transition disabled:opacity-60 ${
              micState === 'listening' ? 'mic-live bg-orange-600' : 'bg-amber-600'
            }`}
            aria-label="Bolo: tap and speak"
          >
            <span className="text-3xl">🎤</span>
          </button>
          <div className="flex-1 text-center">
            <div className="text-[22px] font-bold text-stone-800">{MIC_LABEL[micState][0]}</div>
            <div className="text-xs text-stone-500">{MIC_LABEL[micState][1]}</div>
          </div>
          <button
            onClick={onRuko}
            className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full bg-red-600 text-white shadow-lg"
            aria-label="Ruko: stop everything"
          >
            <span className="text-xl font-bold">रुको</span>
            <span className="text-[10px]">STOP</span>
          </button>
        </div>
      </div>

      {dadi === 'pin' && request && <PayScreen request={request} onPaid={onPaid} onShort={onShortPin} onRuko={onRuko} />}

      {['incoming', 'calling'].includes(dadi) && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-emerald-900 text-white">
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-700 text-5xl">👨</div>
          <div className="text-[26px] font-bold">राहुल</div>
          <div className="text-lg">{dadi === 'incoming' ? 'फ़ोन आ रहा है… Rahul is calling' : 'फ़ोन लग रहा है… Calling Rahul'}</div>
          <div className="text-xs text-emerald-200">(demo call)</div>
          <button onClick={onCallEnd} className="mt-6 rounded-full bg-red-600 px-8 py-4 text-xl font-bold">
            📞 फ़ोन रखें · End
          </button>
        </div>
      )}
    </>
  )
}
