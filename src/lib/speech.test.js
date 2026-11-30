import { describe, it, expect } from 'vitest'
import { pickHindiVoice } from './speech.js'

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
