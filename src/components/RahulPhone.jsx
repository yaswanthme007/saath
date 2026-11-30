function Status({ icon, text }) {
  return (
    <div className="mt-3 flex items-center gap-2 rounded-xl bg-slate-100 p-3 font-semibold">
      <span className="text-xl">{icon}</span>
      <span>{text}</span>
    </div>
  )
}

export default function RahulPhone({ state, sending, onApprove, onDeny, onCall, onPlay }) {
  const { rahul, request, dadi } = state
  const amount = request ? `₹${request.amount.toLocaleString('en-IN')}` : ''
  return (
    <div className="flex h-full flex-col">
      <div className="bg-slate-800 px-5 pb-3 pt-2 text-white">
        <div className="text-xl font-bold">Saath Family</div>
        <div className="text-xs text-slate-300">Maa’s phone · connected</div>
      </div>

      {(rahul === 'idle' || !request) && (
        <div className="m-4 rounded-2xl bg-white p-5 text-center shadow-sm">
          <div className="text-4xl">🌿</div>
          <div className="mt-2 text-lg font-semibold">All good</div>
          <div className="text-sm text-slate-500">
            No requests from Maa. Saath asks you only for money, new apps and permissions.
          </div>
        </div>
      )}

      {request && rahul !== 'idle' && (
        <div className="m-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-700">
            <span>🔔</span> {rahul === 'request' ? 'Approval needed' : 'Request from Maa'}
          </div>
          <div className="mt-2 text-lg font-bold leading-snug">Maa wants to pay the electricity bill</div>
          <div className="mt-1 text-3xl font-bold">{amount}</div>
          <div className="text-sm text-slate-500">to {request.payee} · due 5 Dec</div>

          <div className="mt-3 rounded-xl bg-amber-50 p-3">
            <div className="text-xs text-slate-500">She said</div>
            <div className="text-lg">“{request.words}”</div>
            <button onClick={onPlay} className="mt-1 text-sm font-semibold text-amber-700">
              ▶ Hear her words
            </button>
          </div>

          {rahul === 'request' && (
            <>
              {dadi === 'timeout' && (
                <div className="mt-2 text-xs text-slate-500">Maa was told you haven’t replied yet. You can still answer.</div>
              )}
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button disabled={sending} onClick={onApprove} className="rounded-xl bg-emerald-600 py-3 text-lg font-bold text-white disabled:opacity-60">
                  {sending ? 'Sending…' : 'Approve'}
                </button>
                <button disabled={sending} onClick={onDeny} className="rounded-xl border-2 border-slate-300 py-3 text-lg font-bold disabled:opacity-60">
                  Deny
                </button>
              </div>
              <button disabled={sending} onClick={onCall} className="mt-2 w-full rounded-xl bg-slate-100 py-2 font-semibold disabled:opacity-60">
                📞 Call Maa
              </button>
              <p className="mt-2 text-xs text-slate-500">She types her own UPI PIN. Saath never sees or stores it.</p>
            </>
          )}

          {rahul === 'approved' && <Status icon="✅" text="Approved. Waiting for Maa to enter her PIN." />}
          {rahul === 'paid' && <Status icon="💚" text={`Paid ${amount} · ${request.paidAt}`} />}
          {rahul === 'denied' && <Status icon="🙅" text="You said no. Maa has been told. No money moved." />}
          {rahul === 'cancelled' && <Status icon="✋" text="Maa stopped this request. Nothing was paid." />}
        </div>
      )}
    </div>
  )
}
