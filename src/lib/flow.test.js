import { describe, it, expect } from 'vitest'
import { flowReducer, initialState } from './flow.js'

const run = (events, start = initialState) => events.reduce(flowReducer, start)
const asked = [{ type: 'LISTEN' }, { type: 'HEARD', text: 'bijli ka bill bhar do' }]
const sent = [...asked, { type: 'REQUEST_SENT', id: 'r1', words: 'bijli ka bill bhar do' }]

describe('flowReducer happy path', () => {
  it('moves to thinking when Dadi asks to pay the bill', () => {
    const s = run(asked)
    expect(s.dadi).toBe('thinking')
    expect(s.heard).toBe('bijli ka bill bhar do')
  })
  it('creates a pending request and waits for Rahul', () => {
    const s = run(sent)
    expect(s.dadi).toBe('waiting')
    expect(s.rahul).toBe('request')
    expect(s.request).toMatchObject({ id: 'r1', amount: 1240, payee: 'City Electricity Board', status: 'pending' })
  })
  it('opens the PIN screen only after Rahul approves', () => {
    const s = run([...sent, { type: 'RAHUL_APPROVE', id: 'r1' }])
    expect(s.dadi).toBe('pin')
    expect(s.rahul).toBe('approved')
    expect(s.request.status).toBe('approved')
  })
  it('marks paid on both phones after Dadi types her PIN', () => {
    const s = run([...sent, { type: 'RAHUL_APPROVE', id: 'r1' }, { type: 'PIN_DONE', at: '2:14 pm' }])
    expect(s.dadi).toBe('paid')
    expect(s.rahul).toBe('paid')
    expect(s.request).toMatchObject({ status: 'paid', paidAt: '2:14 pm' })
  })
})

describe('flowReducer safety', () => {
  it('ignores a second approval of the same request', () => {
    const once = run([...sent, { type: 'RAHUL_APPROVE', id: 'r1' }, { type: 'PIN_DONE', at: 't' }])
    expect(flowReducer(once, { type: 'RAHUL_APPROVE', id: 'r1' })).toBe(once)
  })
  it('ignores approval of an unknown request id', () => {
    const s = run(sent)
    expect(flowReducer(s, { type: 'RAHUL_APPROVE', id: 'old' })).toBe(s)
  })
  it('does not open payment when Rahul approves after Dadi pressed Ruko', () => {
    const s = run([...sent, { type: 'CANCEL' }, { type: 'RAHUL_APPROVE', id: 'r1' }])
    expect(s.dadi).toBe('home')
    expect(s.request.status).toBe('cancelled')
    expect(s.rahul).toBe('cancelled')
  })
  it('does not accept a PIN before approval', () => {
    const s = run(sent)
    expect(flowReducer(s, { type: 'PIN_DONE', at: 't' })).toBe(s)
  })
  it('does not send a request unless Dadi asked to pay', () => {
    const s = run([{ type: 'REQUEST_SENT', id: 'r9', words: '' }])
    expect(s.request).toBe(null)
  })
})

describe('flowReducer other answers', () => {
  it('tells Dadi when Rahul says no', () => {
    const s = run([...sent, { type: 'RAHUL_DENY', id: 'r1' }])
    expect(s.dadi).toBe('denied')
    expect(s.rahul).toBe('denied')
    expect(s.request.status).toBe('denied')
  })
  it('shows an incoming call when Rahul calls, keeping the request open', () => {
    const s = run([...sent, { type: 'RAHUL_CALL', id: 'r1' }])
    expect(s.dadi).toBe('incoming')
    expect(s.request.status).toBe('pending')
    expect(run([{ type: 'CALL_END' }], s).dadi).toBe('waiting')
  })
  it('times out for Dadi but leaves the request pending for Rahul', () => {
    const s = run([...sent, { type: 'TIMEOUT', id: 'r1' }])
    expect(s.dadi).toBe('timeout')
    expect(s.rahul).toBe('request')
    expect(s.request.status).toBe('pending')
  })
  it('ignores a timeout once Rahul has answered', () => {
    const s = run([...sent, { type: 'RAHUL_APPROVE', id: 'r1' }])
    expect(flowReducer(s, { type: 'TIMEOUT', id: 'r1' })).toBe(s)
  })
})

describe('flowReducer when things go wrong', () => {
  it('goes home with a not-heard notice on silence', () => {
    const s = run([{ type: 'LISTEN' }, { type: 'SILENCE' }])
    expect(s.dadi).toBe('home')
    expect(s.notice).toBe('notHeard')
  })
  it('asks again once, then shows picture choices after two misses', () => {
    const one = run([{ type: 'LISTEN' }, { type: 'HEARD', text: 'aaj mausam kaisa hai' }])
    expect(one.dadi).toBe('home')
    expect(one.notice).toBe('notUnderstood')
    const two = run([{ type: 'LISTEN' }, { type: 'HEARD', text: 'kuch bhi' }], one)
    expect(two.dadi).toBe('choices')
    expect(two.misses).toBe(2)
  })
  it('drops a spoken PIN and warns', () => {
    const s = run([{ type: 'LISTEN' }, { type: 'HEARD', text: 'mera PIN 1234 hai' }])
    expect(s.dadi).toBe('home')
    expect(s.heard).toBe('')
    expect(s.notice).toBe('pinWarning')
  })
  it('lets a picture choice start the bill flow', () => {
    const s = run([{ type: 'CHOOSE', intent: 'PAY_BILL' }])
    expect(s.dadi).toBe('thinking')
    expect(s.misses).toBe(0)
  })
  it('cancels an open request on both phones when Dadi says ruko', () => {
    const timedOut = run([...sent, { type: 'TIMEOUT', id: 'r1' }, { type: 'BACK_HOME' }])
    const s = run([{ type: 'LISTEN' }, { type: 'HEARD', text: 'ruko' }], timedOut)
    expect(s.request.status).toBe('cancelled')
    expect(s.rahul).toBe('cancelled')
    expect(run([{ type: 'RAHUL_APPROVE', id: 'r1' }], s).dadi).toBe('home')
  })
  it('resets everything', () => {
    expect(run([...sent, { type: 'RESET' }])).toEqual(initialState)
  })
  it('does not start listening while waiting for Rahul', () => {
    const s = run(sent)
    expect(flowReducer(s, { type: 'LISTEN' })).toBe(s)
  })
})
