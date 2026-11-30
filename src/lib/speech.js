// Thin wrapper over Chrome's Web Speech API (speech in) and speechSynthesis (speech out).

const SR = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null

export function isSpeechSupported() {
  return Boolean(SR)
}

export function pickHindiVoice(voices = []) {
  const hindi = voices.filter((v) => /^hi([-_]|$)/i.test(v.lang || ''))
  return hindi.find((v) => /google/i.test(v.name)) || hindi[0] || null
}

// English: Indian English first, then a Google English voice, then any English voice.
export function pickVoice(voices = [], lang = 'en') {
  if (lang === 'hi') return pickHindiVoice(voices)
  const en = voices.filter((v) => /^en([-_]|$)/i.test(v.lang || ''))
  return (
    en.find((v) => /^en[-_]IN$/i.test(v.lang) && /google|heera|neerja|female/i.test(v.name)) ||
    en.find((v) => /^en[-_]IN$/i.test(v.lang)) ||
    en.find((v) => /google/i.test(v.name)) ||
    en[0] ||
    null
  )
}

const cachedVoice = { en: null, hi: null }
function loadVoice() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return
  const voices = window.speechSynthesis.getVoices()
  cachedVoice.en = pickVoice(voices, 'en')
  cachedVoice.hi = pickVoice(voices, 'hi')
}
if (typeof window !== 'undefined' && window.speechSynthesis) {
  loadVoice()
  window.speechSynthesis.addEventListener?.('voiceschanged', loadVoice)
}

export function hasHindiVoice() {
  loadVoice()
  return Boolean(cachedVoice.hi)
}

// Resolves when speaking ends. Never rejects: captions carry the meaning if audio fails.
export function speak(text, lang = 'en') {
  return new Promise((resolve) => {
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : null
    if (!synth || !text) return resolve()
    synth.cancel()
    loadVoice()
    const voice = cachedVoice[lang]
    // No Hindi voice on this computer: captions only, rather than an English voice mangling Hindi.
    if (lang === 'hi' && !voice) return setTimeout(resolve, 1200)
    const u = new SpeechSynthesisUtterance(text)
    u.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
    if (voice) u.voice = voice
    u.rate = 0.95
    let done = false
    const finish = () => {
      if (done) return
      done = true
      resolve()
    }
    u.onend = finish
    u.onerror = finish
    // Chrome sometimes never fires onend; do not hang the flow.
    setTimeout(finish, Math.max(3000, text.length * 160))
    synth.speak(u)
  })
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel()
}

// Starts one recognition session. Returns stop(); after stop() no callback fires.
export function listen({ lang = 'en-IN', silenceMs = 6000, onInterim, onFinal, onSilence, onError }) {
  if (!SR) {
    onError?.('unsupported')
    return () => {}
  }
  const r = new SR()
  r.lang = lang
  r.interimResults = true
  r.maxAlternatives = 3
  r.continuous = false
  let stopped = false
  let lastInterim = ''
  let gotFinal = false
  let heardSomething = false

  const silenceTimer = setTimeout(() => {
    if (!heardSomething && !stopped) {
      stopped = true
      r.abort()
      onSilence?.()
    }
  }, silenceMs)

  r.onresult = (e) => {
    if (stopped) return
    heardSomething = true
    const res = e.results[e.results.length - 1]
    const text = res[0].transcript
    if (res.isFinal) {
      gotFinal = true
      const alternatives = Array.from(res).map((a) => a.transcript)
      onFinal?.(text, alternatives)
    } else {
      lastInterim = text
      onInterim?.(text)
    }
  }
  r.onerror = (e) => {
    if (stopped) return
    if (e.error === 'no-speech') {
      stopped = true
      clearTimeout(silenceTimer)
      onSilence?.()
    } else if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
      stopped = true
      clearTimeout(silenceTimer)
      onError?.('blocked')
    } else if (e.error !== 'aborted') {
      stopped = true
      clearTimeout(silenceTimer)
      onError?.(e.error)
    }
  }
  r.onend = () => {
    clearTimeout(silenceTimer)
    if (stopped) return
    stopped = true
    if (!gotFinal) {
      if (lastInterim) onFinal?.(lastInterim, [lastInterim])
      else onSilence?.()
    }
  }
  try {
    r.start()
  } catch {
    stopped = true
    clearTimeout(silenceTimer)
    onError?.('start-failed')
  }
  return () => {
    if (stopped) return
    stopped = true
    clearTimeout(silenceTimer)
    r.abort()
  }
}
