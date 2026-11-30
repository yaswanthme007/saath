# Saath (साथ): pay a bill by voice, with family approval

Saath is a voice layer for elders and first-time smartphone users in India. Dadi speaks in English, Hinglish or Hindi. Saath does the phone work, but anything involving money waits for a one-tap yes from a trusted family member, and only Dadi types her own UPI PIN.

This repo is our **Build for Bharat, Round 2** prototype (team Xyrus). It shows one core flow end to end: **paying an electricity bill by voice with the son's approval**.

## Run it (no keys needed)

**With Docker**

```bash
docker compose up --build
```

Open http://localhost:8080 in **Google Chrome** and allow the microphone. The app starts in English; tap **हिन्दी Hindi** at the top to switch.

**Without Docker** (Node 20+)

```bash
npm install
npm run dev
```

Open http://localhost:5173 in Google Chrome.

Run the tests with `npm test`.

> Speech recognition uses Chrome's built-in Web Speech API, which needs internet and works best in desktop Chrome. On other browsers, tick **Type instead of speak**.

## What you see

One page, two phones:

- **Top: language switch.** English by default; Hindi is one tap away and more Indian languages can be added the same way (every line lives in `src/copy.js`).
- **Left: Dadi's phone** (big text, one mic button, a red **Stop / रुको** button that always works).
- **Right: Rahul's phone** (her son in another city).
- **Middle:** the request travelling between them (the network is simulated inside the page).

## The flow

1. Dadi taps the mic and says **"Pay the electricity bill"** (or Hinglish "bijli ka bill bhar do"; in Hindi mode, "बिजली का बिल भर दो").
2. Saath answers aloud: *"Your electricity bill is 1,240 rupees. This involves money, so I will ask Rahul first."*
3. The request reaches Rahul with her own words (▶ to hear them), the amount and the payee. He taps **Approve**, **Deny** or **Call Maa**.
4. On approval, a demo payment screen opens with payee and amount filled in. Saath says *"Now type your PIN yourself. Never tell anyone your PIN."* Dadi types any 4 digits.
5. Both phones show **Paid ✓**, and Saath confirms aloud.

## When things go wrong

| Situation | What Saath does |
|---|---|
| Silence for 6 seconds | "I could not hear you. Tap the mic and speak again." |
| Not understood once | Asks again |
| Not understood twice | Shows three big picture buttons and reads them aloud |
| English, Hinglish or Hindi, Devanagari or Roman | Same result; Chrome's alternative transcripts are checked too |
| Dadi says her PIN aloud | Digits are masked (••••), dropped, and she is told never to say her PIN |
| Rahul says no | "Rahul said no for now. No money was taken." |
| Rahul doesn't reply in 60 s | Dadi is told no money was taken; the request stays open for Rahul |
| **Stop / रुको** at any step | Stops speech and listening and cancels the request on both phones |
| A second Approve, or Approve after Stop | Ignored: one approval pays once |
| Microphone blocked or no speech support | A text box appears with a spoken and written explanation |

The demo controls under the phones: **Reset**, **Type instead of speak**, **Rahul slow** (5 s timeout to show the no-reply case), **Show request path**, and the language switch at the top (English or Hindi).

## What is real and what is simulated

| Real | Simulated |
|---|---|
| Speech in (Chrome Web Speech API, `en-IN` or `hi-IN`) | The electricity bill (a real app would fetch it through BBPS) |
| Speech out (`speechSynthesis`, Indian English or Hindi voice) with captions | The payment screen (a real app opens the user's UPI app with a `upi://pay` link; no money moves here) |
| Understanding the request, approval rules, timeouts, cancel | Rahul's phone and the network between the phones (same page, 600 ms delay) |

In the full product, Saath runs as an Android app that reads the screen and acts in other apps (Android accessibility service), and the family app gets requests over the internet.

## How it is built

- Vite + React + Tailwind, static site served by nginx in Docker. No server, no database, no API keys.
- `src/lib/intent.js`: turns English, Hinglish or Hindi (Devanagari or Roman) into an intent (pay bill, call Rahul, stop, yes/no, spoken PIN).
- `src/lib/flow.js`: one state machine for both phones; every Rahul action is checked against the live request id and status.
- `src/lib/bus.js`: the simulated network between the phones; same interface could sit on a WebSocket.
- `src/lib/speech.js`: thin wrapper over speech recognition and speech synthesis.
- `src/copy.js`: every line Saath speaks, in English and Hindi. Adding a language means adding one column here.
- Tests: `src/lib/*.test.js` (Vitest).

## Safety rules the prototype follows

- Saath never asks for, hears, shows, speaks or stores the PIN.
- No money step happens without the family member's approval, and one approval covers one payment.
- No real bank or UPI brand is shown; the payment screen is marked DEMO.
