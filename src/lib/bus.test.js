import { describe, it, expect, vi, afterEach } from 'vitest'
import { createBus } from './bus.js'

afterEach(() => vi.useRealTimers())

describe('createBus', () => {
  it('delivers a message to the addressed phone only after the delay', () => {
    vi.useFakeTimers()
    const bus = createBus({ delayMs: 600 })
    const rahul = []
    const dadi = []
    bus.subscribe('rahul', (m) => rahul.push(m))
    bus.subscribe('dadi', (m) => dadi.push(m))
    bus.send('rahul', { type: 'PING' })
    vi.advanceTimersByTime(599)
    expect(rahul).toEqual([])
    vi.advanceTimersByTime(1)
    expect(rahul).toEqual([{ type: 'PING' }])
    expect(dadi).toEqual([])
  })

  it('tells travel watchers immediately so the path can animate', () => {
    vi.useFakeTimers()
    const bus = createBus({ delayMs: 600 })
    const trips = []
    bus.onTravel((t) => trips.push(t))
    bus.send('dadi', { type: 'X' })
    expect(trips).toEqual([{ to: 'dadi', msg: { type: 'X' }, delayMs: 600 }])
  })

  it('stops delivering after unsubscribe', () => {
    vi.useFakeTimers()
    const bus = createBus({ delayMs: 10 })
    const got = []
    const off = bus.subscribe('rahul', (m) => got.push(m))
    off()
    bus.send('rahul', { type: 'X' })
    vi.advanceTimersByTime(10)
    expect(got).toEqual([])
  })
})
