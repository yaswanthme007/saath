export default function RequestPath({ trips, show }) {
  return (
    <div className="relative flex w-36 flex-col items-center justify-center self-end" style={{ height: 'min(740px, max(560px, calc(100vh - 100px)))' }}>
      <div className="absolute left-2 right-2 top-1/2 border-t-2 border-dashed border-stone-300" />
      {show &&
        trips.map((t) => (
          <div
            key={t.key}
            className={`absolute top-1/2 -mt-4 flex h-8 items-center rounded-full px-2 text-xs font-semibold text-white shadow ${
              t.to === 'rahul' ? 'trip-right bg-amber-500' : 'trip-left bg-emerald-600'
            }`}
            style={{ animationDuration: `${t.delayMs}ms` }}
          >
            {t.label}
          </div>
        ))}
      <div className="absolute top-1/2 mt-4 text-center text-[11px] leading-tight text-stone-400">
        internet
        <br />
        (simulated)
      </div>
    </div>
  )
}
