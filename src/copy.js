// Every line Saath speaks. The chosen language (`en` by default, or `hi`) is spoken and shown large.
// In Hindi mode the English line is shown small underneath as a caption.
export const COPY = {
  billAsk: {
    en: 'Your electricity bill is 1,240 rupees. This involves money, so I will ask Rahul first.',
    hi: 'बिजली का बिल बारह सौ चालीस रुपये का है। पैसे का काम है, राहुल से पूछ के करते हैं।',
  },
  waiting: { en: 'Asking Rahul…', hi: 'राहुल से पूछ रहे हैं…' },
  approved: {
    en: 'Rahul said yes. Now type your PIN yourself. Never tell anyone your PIN.',
    hi: 'राहुल ने हाँ कर दी। अब अपना पिन खुद डालिए। पिन किसी को मत बताइए।',
  },
  paid: {
    en: 'Done. Your bill of 1,240 rupees is paid.',
    hi: 'बिल भर गया। बारह सौ चालीस रुपये बिजली विभाग को चले गए।',
  },
  denied: { en: 'Rahul said no for now. No money was taken.', hi: 'राहुल ने अभी मना किया है। पैसे नहीं कटे।' },
  timeout: {
    en: 'Rahul has not replied yet. No money was taken. I will ask again later.',
    hi: 'राहुल ने अभी जवाब नहीं दिया। पैसे नहीं कटे। मैं बाद में फिर पूछूँगी।',
  },
  notHeard: { en: 'I could not hear you. Tap the mic and speak again.', hi: 'सुनाई नहीं दिया। माइक दबा के फिर बोलिए।' },
  notUnderstood: { en: 'Sorry, I did not understand. Please say it again.', hi: 'माफ़ कीजिए, समझ नहीं आया। फिर से बोलिए।' },
  choices: {
    en: 'Choose one: pay the bill, call Rahul, or nothing.',
    hi: 'इनमें से चुनिए: बिल भरो, राहुल को फ़ोन करो, या कुछ नहीं।',
  },
  pinWarning: {
    en: 'Never say your PIN out loud, to anyone. Only type it yourself.',
    hi: 'पिन कभी मत बोलिए, किसी को भी नहीं। सिर्फ़ खुद डालिए।',
  },
  cancelled: { en: 'Okay, stopped.', hi: 'ठीक है, रुक गई।' },
  pinLength: { en: 'Enter four digits.', hi: 'चार अंक डालिए।' },
  calling: { en: 'Calling Rahul.', hi: 'राहुल को फ़ोन लगा रही हूँ।' },
  incoming: { en: 'Rahul is calling.', hi: 'राहुल का फ़ोन आ रहा है।' },
  micBlocked: {
    en: 'The mic is not available. Type your request below.',
    hi: 'माइक नहीं चल रहा। नीचे लिख कर बताइए।',
  },
  greeting: { en: 'Hello! What would you like to do?', hi: 'बोलिए, क्या करना है?' },
}

// What Dadi asked for when she picked a button instead of speaking.
export const DEFAULT_WORDS = { en: 'Pay the electricity bill', hi: 'बिजली का बिल भर दो' }

// Picks the line in the chosen language: t(lang)('English', 'हिन्दी').
export const pick = (lang) => (en, hi) => (lang === 'hi' ? hi : en)
