import { parseIntent } from './intent.js'

// One shared state for both phones.
// dadi: home | listening | thinking | waiting | incoming | pin | paid | denied | timeout | calling | choices
// rahul: idle | request | approved | paid | denied | cancelled
export const initialState = {
  dadi: 'home',
  rahul: 'idle',
  request: null,
  heard: '',
  misses: 0,
  notice: null, // notHeard | notUnderstood | pinWarning | cancelled | null
}

const BILL = { amount: 1240, payee: 'City Electricity Board' }
const BUSY = ['waiting', 'incoming', 'pin', 'thinking', 'calling']

function startIntent(state, intent, text) {
  switch (intent) {
    case 'PAY_BILL':
      return { ...state, dadi: 'thinking', heard: text, misses: 0, notice: null }
    case 'CALL_RAHUL':
      return { ...state, dadi: 'calling', heard: text, misses: 0, notice: null }
    case 'CANCEL':
      return { ...state, dadi: 'home', heard: '', notice: 'cancelled' }
    case 'PIN_SPOKEN':
      return { ...state, dadi: 'home', heard: '', notice: 'pinWarning' }
    default: {
      const misses = state.misses + 1
      return { ...state, dadi: misses >= 2 ? 'choices' : 'home', heard: text, misses, notice: 'notUnderstood' }
    }
  }
}

const isLive = (state, id, status) => state.request && state.request.id === id && state.request.status === status

export function flowReducer(state, event) {
  switch (event.type) {
    case 'LISTEN':
      if (BUSY.includes(state.dadi)) return state
      return { ...state, dadi: 'listening', heard: '', notice: null }
    case 'HEARD':
      if (state.dadi !== 'listening') return state
      // Spoken "ruko" is the same as the Ruko button: it also cancels an open request.
      if (parseIntent(event.text) === 'CANCEL') return flowReducer(state, { type: 'CANCEL' })
      return startIntent(state, parseIntent(event.text), event.text)
    case 'CHOOSE':
      if (BUSY.includes(state.dadi)) return state
      return startIntent({ ...state, misses: 0 }, event.intent, event.label || '')
    case 'SILENCE':
      if (state.dadi !== 'listening') return state
      return { ...state, dadi: 'home', notice: 'notHeard' }
    case 'REQUEST_SENT':
      if (state.dadi !== 'thinking') return state
      return {
        ...state,
        dadi: 'waiting',
        rahul: 'request',
        request: { id: event.id, words: event.words, ...BILL, status: 'pending' },
      }
    case 'RAHUL_APPROVE':
      if (!isLive(state, event.id, 'pending')) return state
      return { ...state, dadi: 'pin', rahul: 'approved', request: { ...state.request, status: 'approved' } }
    case 'RAHUL_DENY':
      if (!isLive(state, event.id, 'pending')) return state
      return { ...state, dadi: 'denied', rahul: 'denied', request: { ...state.request, status: 'denied' } }
    case 'RAHUL_CALL':
      if (!isLive(state, event.id, 'pending')) return state
      return { ...state, dadi: 'incoming' }
    case 'CALL_END':
      if (state.dadi === 'incoming') return { ...state, dadi: state.request?.status === 'pending' ? 'waiting' : 'home' }
      if (state.dadi === 'calling') return { ...state, dadi: 'home' }
      return state
    case 'TIMEOUT':
      if (!isLive(state, event.id, 'pending') || state.dadi !== 'waiting') return state
      return { ...state, dadi: 'timeout' }
    case 'PIN_DONE':
      if (!state.request || state.request.status !== 'approved' || state.dadi !== 'pin') return state
      return { ...state, dadi: 'paid', rahul: 'paid', request: { ...state.request, status: 'paid', paidAt: event.at } }
    case 'CANCEL': {
      const open = state.request && ['pending', 'approved'].includes(state.request.status)
      return {
        ...state,
        dadi: 'home',
        heard: '',
        notice: 'cancelled',
        rahul: open ? 'cancelled' : state.rahul,
        request: open ? { ...state.request, status: 'cancelled' } : state.request,
      }
    }
    case 'BACK_HOME':
      if (BUSY.includes(state.dadi) && state.dadi !== 'thinking') return state
      return { ...state, dadi: 'home', notice: null }
    case 'RESET':
      return initialState
    default:
      return state
  }
}
