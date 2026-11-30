import { describe, it, expect } from 'vitest'
import { parseIntent } from './intent.js'

describe('parseIntent in English', () => {
  it('understands the bill request', () => {
    expect(parseIntent('Pay the electricity bill')).toBe('PAY_BILL')
    expect(parseIntent('please pay my power bill')).toBe('PAY_BILL')
    expect(parseIntent('Pay my electric bill.')).toBe('PAY_BILL')
  })
  it('understands calling Rahul or my son', () => {
    expect(parseIntent('Call Rahul')).toBe('CALL_RAHUL')
    expect(parseIntent('call my son')).toBe('CALL_RAHUL')
  })
  it('understands stop and cancel', () => {
    expect(parseIntent('Stop')).toBe('CANCEL')
    expect(parseIntent('cancel that')).toBe('CANCEL')
  })
  it('understands yes and no', () => {
    expect(parseIntent('yes')).toBe('YES')
    expect(parseIntent('yeah sure')).toBe('YES')
    expect(parseIntent('no')).toBe('NO')
  })
  it('flags a PIN spoken as English number words', () => {
    expect(parseIntent('my pin is five eight two nine')).toBe('PIN_SPOKEN')
  })
})
