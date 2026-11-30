// Turns what Dadi said (English, Hinglish, or Hindi in Devanagari or Roman script) into one intent.

const DIGIT = /[0-9०-९]/g

export function normalise(text = '') {
  return String(text)
    .normalize('NFC')
    .toLowerCase()
    .replace(/[.,!?।॥"'“”‘’:;()\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function hasPinDigits(text = '') {
  return (String(text).match(DIGIT) || []).length >= 3
}

// Whole-word / whole-phrase match. \b does not work for Devanagari, so pad with spaces.
function has(padded, phrases) {
  return phrases.some((p) => padded.includes(` ${p.normalize('NFC')} `))
}

const PIN_WORDS = ['pin', 'password', 'पिन', 'पिन नंबर', 'otp', 'ओटीपी']
const NUMBER_WORDS = ['ek', 'do', 'teen', 'char', 'chaar', 'paanch', 'panch', 'chhe', 'che', 'saat', 'aath', 'nau', 'shunya', 'zero',
  'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'एक', 'दो', 'तीन', 'चार', 'पांच', 'पाँच', 'छह', 'छः', 'सात', 'आठ', 'नौ', 'शून्य', 'ज़ीरो', 'जीरो']
const CANCEL = ['ruko', 'ruk jao', 'band karo', 'cancel', 'stop', 'stop it', 'रुको', 'रुक जाओ', 'बंद करो']
const BILL = ['bill', 'बिल', 'bijli', 'बिजली', 'light', 'लाइट', 'electricity', 'electric', 'power', 'इलेक्ट्रिसिटी']
const PAY = ['bhar', 'bharo', 'bhar do', 'bharna', 'pay', 'payment', 'jama', 'de do', 'chukao',
  'भर', 'भरो', 'भर दो', 'भरना', 'पे', 'पेमेंट', 'जमा', 'चुकाओ', 'दे दो']
const CALL = ['phone', 'call', 'फोन', 'फ़ोन', 'कॉल']
const RAHUL = ['rahul', 'राहुल', 'beta', 'बेटा', 'son', 'my son']
const YES = ['haan', 'han', 'ha', 'ji', 'ji haan', 'theek hai', 'thik hai', 'yes', 'yeah', 'yep', 'sure', 'ok', 'okay', 'go ahead',
  'हाँ', 'हां', 'हा', 'जी', 'जी हाँ', 'ठीक है', 'ओके']
const NO = ['nahi', 'nahin', 'na', 'no', 'mat', 'नहीं', 'नही', 'ना', 'मत']

export function parseIntent(text = '') {
  const n = normalise(text)
  if (!n) return 'UNKNOWN'
  const padded = ` ${n} `
  const numberWords = n.split(' ').filter((w) => NUMBER_WORDS.includes(w)).length
  if (hasPinDigits(n) || (has(padded, PIN_WORDS) && numberWords >= 3)) return 'PIN_SPOKEN'
  if (has(padded, CANCEL)) return 'CANCEL'
  if (has(padded, BILL) && (has(padded, PAY) || has(padded, ['bill', 'बिल']))) return 'PAY_BILL'
  if (has(padded, CALL) && has(padded, RAHUL)) return 'CALL_RAHUL'
  if (has(padded, NO)) return 'NO'
  if (has(padded, YES)) return 'YES'
  return 'UNKNOWN'
}

// What may be shown on screen for something Dadi said or typed: never a PIN.
export function maskForDisplay(text = '') {
  if (parseIntent(text) === 'PIN_SPOKEN') return '••••'
  return String(text).replace(DIGIT, '•')
}
