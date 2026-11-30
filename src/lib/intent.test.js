import { describe, it, expect } from 'vitest'
import { parseIntent, hasPinDigits, normalise, maskForDisplay } from './intent.js'

describe('parseIntent', () => {
  it('understands the bill request in Roman Hindi', () => {
    expect(parseIntent('Bijli ka bill bhar do')).toBe('PAY_BILL')
  })
  it('understands the bill request in Devanagari with a danda', () => {
    expect(parseIntent('बिजली का बिल भर दो।')).toBe('PAY_BILL')
  })
  it('understands Hinglish variants', () => {
    expect(parseIntent('light ka bill pay karo')).toBe('PAY_BILL')
    expect(parseIntent('electricity bill bharna hai')).toBe('PAY_BILL')
  })
  it('understands calling Rahul', () => {
    expect(parseIntent('Rahul ko phone karo')).toBe('CALL_RAHUL')
    expect(parseIntent('राहुल को फोन करो')).toBe('CALL_RAHUL')
  })
  it('understands stop', () => {
    expect(parseIntent('ruko')).toBe('CANCEL')
    expect(parseIntent('रुको')).toBe('CANCEL')
  })
  it('understands yes and no', () => {
    expect(parseIntent('haan')).toBe('YES')
    expect(parseIntent('हाँ')).toBe('YES')
    expect(parseIntent('नहीं')).toBe('NO')
    expect(parseIntent('nahi')).toBe('NO')
  })
  it('flags a spoken PIN before anything else', () => {
    expect(parseIntent('mera PIN 1234 hai')).toBe('PIN_SPOKEN')
    expect(parseIntent('मेरा पिन १२३४ है')).toBe('PIN_SPOKEN')
    expect(parseIntent('bill bhar do pin 4321')).toBe('PIN_SPOKEN')
  })
  it('flags a PIN spoken as number words', () => {
    expect(parseIntent('mera pin ek do teen char')).toBe('PIN_SPOKEN')
    expect(parseIntent('पिन एक दो तीन चार है')).toBe('PIN_SPOKEN')
  })
  it('does not flag the word PIN alone', () => {
    expect(parseIntent('bijli ka bill bhar do pin main daal dungi')).toBe('PAY_BILL')
  })
  it('returns UNKNOWN for unrelated speech', () => {
    expect(parseIntent('aaj mausam kaisa hai')).toBe('UNKNOWN')
    expect(parseIntent('')).toBe('UNKNOWN')
  })
  it('does not treat a bare bill mention without a bill word as payment', () => {
    expect(parseIntent('pay karo')).toBe('UNKNOWN')
  })
})

describe('hasPinDigits', () => {
  it('needs three or more digits in total', () => {
    expect(hasPinDigits('ek do 12')).toBe(false)
    expect(hasPinDigits('1 2 3')).toBe(true)
    expect(hasPinDigits('१२३')).toBe(true)
  })
})

describe('normalise', () => {
  it('lowercases and strips punctuation and extra spaces', () => {
    expect(normalise('  Bijli  KA bill, bhar do।  ')).toBe('bijli ka bill bhar do')
  })
})

describe('maskForDisplay', () => {
  it('hides a PIN spoken as number words', () => {
    expect(maskForDisplay('मेरा पिन एक दो तीन चार')).toBe('••••')
  })
  it('hides a PIN spoken as digits', () => {
    expect(maskForDisplay('mera pin 1234 hai')).toBe('••••')
  })
  it('replaces even one or two digits while speech is still coming in', () => {
    expect(maskForDisplay('मेरा पिन 12')).toBe('मेरा पिन ••')
  })
  it('leaves normal requests alone', () => {
    expect(maskForDisplay('बिजली का बिल भर दो')).toBe('बिजली का बिल भर दो')
  })
})

describe('Unicode forms', () => {
  it('matches a precomposed nukta letter from Chrome', () => {
    expect(parseIntent('राहुल को फ़ोन करो')).toBe('CALL_RAHUL')
  })
})
