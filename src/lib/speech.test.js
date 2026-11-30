import { describe, it, expect } from 'vitest'
import { pickHindiVoice, pickVoice } from './speech.js'

const v = (name, lang) => ({ name, lang })

describe('pickHindiVoice', () => {
  it('prefers the Google Hindi voice', () => {
    const voices = [v('Microsoft Kalpana', 'hi-IN'), v('Google हिन्दी', 'hi-IN'), v('Google US English', 'en-US')]
    expect(pickHindiVoice(voices).name).toBe('Google हिन्दी')
  })
  it('falls back to any Hindi voice', () => {
    expect(pickHindiVoice([v('Microsoft Hemant', 'hi_IN'), v('Alex', 'en-US')]).name).toBe('Microsoft Hemant')
  })
  it('returns null when there is no Hindi voice', () => {
    expect(pickHindiVoice([v('Alex', 'en-US')])).toBe(null)
    expect(pickHindiVoice([])).toBe(null)
  })
})

describe('pickVoice for English', () => {
  it('prefers an Indian English voice', () => {
    const voices = [v('Google US English', 'en-US'), v('Microsoft Heera', 'en-IN'), v('Google हिन्दी', 'hi-IN')]
    expect(pickVoice(voices, 'en').name).toBe('Microsoft Heera')
  })
  it('picks the female Indian English voice when there are two', () => {
    expect(pickVoice([v('Microsoft Ravi', 'en-IN'), v('Microsoft Heera', 'en-IN')], 'en').name).toBe('Microsoft Heera')
  })
  it('then a Google English voice', () => {
    expect(pickVoice([v('Microsoft Zira', 'en-US'), v('Google UK English Female', 'en-GB')], 'en').name).toBe('Google UK English Female')
  })
  it('then any English voice, else null', () => {
    expect(pickVoice([v('Microsoft Zira', 'en-US')], 'en').name).toBe('Microsoft Zira')
    expect(pickVoice([v('Google हिन्दी', 'hi-IN')], 'en')).toBe(null)
  })
  it('uses the Hindi rules for hi', () => {
    expect(pickVoice([v('Google हिन्दी', 'hi-IN'), v('Alex', 'en-US')], 'hi').name).toBe('Google हिन्दी')
  })
})
