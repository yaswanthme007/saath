import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import PhoneFrame from './components/PhoneFrame.jsx'
import DadiPhone from './components/DadiPhone.jsx'
import RahulPhone from './components/RahulPhone.jsx'
import RequestPath from './components/RequestPath.jsx'
import { flowReducer, initialState } from './lib/flow.js'
import { createBus } from './lib/bus.js'
import { listen, speak, stopSpeaking, isSpeechSupported } from './lib/speech.js'
import { parseIntent, maskForDisplay } from './lib/intent.js'
import { COPY, DEFAULT_WORDS } from './copy.js'

const SPEECH_LANG = { en: 'en-IN', hi: 'hi-IN' }
const isHindiText = (text = '') => /[ऀ-ॿ]/.test(text)

const SPOKEN_ON_ENTER = {
  pin: 'approved',
  paid: 'paid',
  denied: 'denied',
  timeout: 'timeout',
  choices: 'choices',
  calling: 'calling',
  incoming: 'incoming',
}

// Pick the alternative that we understand, if Chrome's first guess is not one.
function bestTranscript(text, alternatives = []) {
  const all = [text, ...alternatives]
  return all.find((t) => parseIntent(t) !== 'UNKNOWN') || text
}

export default function App() {
  const [state, dispatch] = useReducer(flowReducer, initialState)
  const bus = useMemo(() => createBus({ delayMs: 600 }), [])
  const [caption, setCaption] = useState(COPY.greeting)
  const [speaking, setSpeaking] = useState(false)
  const [live, setLive] = useState('')
  const [typeMode, setTypeMode] = useState(!isSpeechSupported())
  const [slowRahul, setSlowRahul] = useState(false)
  const [showPath, setShowPath] = useState(true)
  const [lang, setLang] = useState('en') // English first; Hindi is one tap away
  const langRef = useRef(lang)
  langRef.current = lang
  const [trips, setTrips] = useState([])
  const [sending, setSending] = useState(false)
  const [waitingSince, setWaitingSince] = useState(0)
  const stopListenRef = useRef(() => {})
  const sayToken = useRef(0)
  const prevKey = useRef('')

  // Both phones apply what arrives over the (simulated) network to the shared state.
  useEffect(() => {
    const offD = bus.subscribe('dadi', (m) => {
      dispatch(m)
      setSending(false) // Rahul's reply has arrived, whatever it changed
    })
    const offR = bus.subscribe('rahul', dispatch)
    const offT = bus.onTravel((t) => {
      const key = `${Date.now()}-${Math.random()}`
      const label = t.msg.type === 'REQUEST_SENT' ? '₹ request' : t.msg.type.replace('RAHUL_', '').toLowerCase()
      setTrips((ts) => [...ts, { ...t, key, label }])
      setTimeout(() => setTrips((ts) => ts.filter((x) => x.key !== key)), t.delayMs + 50)
    })
    return () => {
      offD()
      offR()
      offT()
    }
  }, [bus])

  const say = useCallback(async (key) => {
    const line = COPY[key]
    if (!line) return
    const token = ++sayToken.current
    setCaption(line)
    setSpeaking(true)
    const l = langRef.current
    await speak(line[l] || line.en, l)
    if (token === sayToken.current) setSpeaking(false)
  }, [])

  // React to state changes: speak, send the request, start the timeout.
  useEffect(() => {
    const key = `${state.dadi}|${state.notice}|${state.request?.id || ''}`
    if (key === prevKey.current) return
    prevKey.current = key

    if (state.dadi === 'thinking') {
      const words = state.heard || DEFAULT_WORDS[langRef.current]
      const token = sayToken.current + 1 // the token say() is about to take
      say('billAsk').then(() => {
        // Ruko or Reset during the sentence bumps the token: then nothing is sent.
        if (sayToken.current === token) bus.send('rahul', { type: 'REQUEST_SENT', id: `r${Date.now()}`, words })
      })
      return
    }
    if (state.dadi === 'waiting') {
      setWaitingSince(Date.now())
      setCaption(COPY.waiting)
      return
    }
    if (SPOKEN_ON_ENTER[state.dadi]) {
      say(SPOKEN_ON_ENTER[state.dadi])
      return
    }
    if (state.dadi === 'home' && state.notice) say(state.notice)
  }, [state.dadi, state.notice, state.request?.id, state.heard, say, bus])

  // Rahul's reply timer, kept on Dadi's phone.
  useEffect(() => {
    if (state.dadi !== 'waiting' || !state.request) return
    const id = state.request.id
    const t = setTimeout(() => dispatch({ type: 'TIMEOUT', id }), slowRahul ? 5000 : 60000)
    return () => clearTimeout(t)
  }, [state.dadi, state.request, slowRahul])

  // If the screen leaves "listening" for any reason (Ruko, a late approval), the mic goes off too.
  useEffect(() => {
    if (state.dadi !== 'listening') stopListenRef.current()
  }, [state.dadi])

  const onBolo = () => {
    if (speaking || state.dadi === 'listening') return
    dispatch({ type: 'LISTEN' })
    setLive('')
    stopListenRef.current = listen({
      lang: SPEECH_LANG[lang],
      onInterim: (t) => setLive(maskForDisplay(t)),
      onFinal: (t, alts) => {
        const text = bestTranscript(t, alts)
        setLive(maskForDisplay(text))
        dispatch({ type: 'HEARD', text })
      },
      onSilence: () => {
        setLive('')
        dispatch({ type: 'SILENCE' })
      },
      onError: (code) => {
        setLive('')
        dispatch({ type: 'BACK_HOME' })
        if (code === 'blocked' || code === 'unsupported') {
          setTypeMode(true)
          say('micBlocked')
        } else say('notHeard') // e.g. a network blip: just ask again
      },
    })
  }

  const onRuko = () => {
    stopListenRef.current()
    stopSpeaking()
    sayToken.current++
    setSpeaking(false)
    setLive('')
    dispatch({ type: 'CANCEL' })
  }

  const onTyped = (text) => {
    if (['waiting', 'pin', 'incoming', 'calling', 'thinking'].includes(state.dadi)) return
    setLive(maskForDisplay(text))
    dispatch({ type: 'LISTEN' })
    dispatch({ type: 'HEARD', text })
  }

  const rahulSend = (type) => {
    if (!state.request) return
    setSending(true)
    bus.send('dadi', { type, id: state.request.id })
  }

  const reset = () => {
    stopListenRef.current()
    stopSpeaking()
    sayToken.current++
    setSpeaking(false)
    setLive('')
    setCaption(COPY.greeting)
    prevKey.current = ''
    dispatch({ type: 'RESET' })
  }

  return (
    <div className="min-h-screen px-4 py-2">
      <header className="mx-auto mb-2 max-w-5xl text-center">
        <h1 className="text-2xl font-bold text-stone-900">
          Saath <span className="text-amber-700">साथ</span>
        </h1>
        <p className="text-sm text-stone-600">
          Dadi pays a bill by voice. Rahul approves from his phone. Only she types her PIN.
        </p>
        <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-white p-1 text-sm shadow-sm" role="group" aria-label="Language">
          {[
            ['en', 'English'],
            ['hi', 'हिन्दी Hindi'],
          ].map(([code, name]) => (
            <button
              key={code}
              onClick={() => {
                stopListenRef.current()
                stopSpeaking()
                setLang(code)
              }}
              aria-pressed={lang === code}
              className={`rounded-full px-3 py-0.5 font-semibold ${lang === code ? 'bg-amber-600 text-white' : 'text-stone-600'}`}
            >
              {name}
            </button>
          ))}
          <span className="px-2 text-xs text-stone-400">more Indian languages next</span>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-wrap items-end justify-center gap-2">
        <PhoneFrame label="Dadi’s phone" sublabel="Lucknow" tone="amber">
          <DadiPhone
            state={state}
            caption={caption}
            speaking={speaking}
            live={live}
            typeMode={typeMode}
            waitingSince={waitingSince}
            lang={lang}
            onBolo={onBolo}
            onRuko={onRuko}
            onTyped={onTyped}
            onChoose={(intent, label) => dispatch({ type: 'CHOOSE', intent, label })}
            onHome={() => {
              dispatch({ type: 'BACK_HOME' })
              setCaption(COPY.greeting)
              setLive('')
            }}
            onPaid={() =>
              dispatch({ type: 'PIN_DONE', at: new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) })
            }
            onShortPin={() => say('pinLength')}
            onCallEnd={() => {
              stopSpeaking()
              dispatch({ type: 'CALL_END' })
            }}
          />
        </PhoneFrame>

        <RequestPath trips={trips} show={showPath} />

        <PhoneFrame label="Rahul’s phone" sublabel="Bengaluru · her son" tone="slate">
          <RahulPhone
            state={state}
            sending={sending}
            onApprove={() => rahulSend('RAHUL_APPROVE')}
            onDeny={() => rahulSend('RAHUL_DENY')}
            onCall={() => rahulSend('RAHUL_CALL')}
            onPlay={() => state.request && speak(state.request.words, isHindiText(state.request.words) ? 'hi' : 'en')}
          />
        </PhoneFrame>
      </main>

      <section className="mx-auto mt-3 flex max-w-5xl flex-wrap items-center justify-center gap-3 text-sm text-stone-700">
        <button onClick={reset} className="rounded-lg bg-stone-800 px-3 py-2 font-semibold text-white">
          ↺ Reset demo
        </button>
        <label className="flex items-center gap-1">
          <input type="checkbox" checked={typeMode} onChange={(e) => setTypeMode(e.target.checked)} /> Type instead of speak
        </label>
        <label className="flex items-center gap-1">
          <input type="checkbox" checked={slowRahul} onChange={(e) => setSlowRahul(e.target.checked)} /> Rahul slow (5 s timeout)
        </label>
        <label className="flex items-center gap-1">
          <input type="checkbox" checked={showPath} onChange={(e) => setShowPath(e.target.checked)} /> Show request path
        </label>
      </section>
      <p className="mx-auto mt-2 max-w-5xl text-center text-xs text-stone-500">
        Best in desktop Google Chrome; allow the microphone. English understands Hinglish too. Bill and payment are simulated: no real money moves and no PIN is
        stored.
      </p>
    </div>
  )
}
