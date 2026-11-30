export default function PhoneFrame({ label, sublabel, children, tone = 'amber' }) {
  const now = new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="text-center">
        <div className="text-base font-bold text-stone-800">{label}</div>
        <div className="text-xs text-stone-500">{sublabel}</div>
      </div>
      <div className="relative w-[360px] min-h-[600px] rounded-[48px] bg-stone-900 p-3 shadow-2xl" style={{ height: 'min(740px, calc(100vh - 140px))' }}>
        <div className={`flex h-full flex-col overflow-hidden rounded-[38px] ${tone === 'amber' ? 'bg-amber-50' : 'bg-slate-50'}`}>
          <div className="flex items-center justify-between px-6 pt-3 pb-1 text-xs font-semibold text-stone-600">
            <span>{now}</span>
            <span className="h-5 w-24 rounded-full bg-stone-900" aria-hidden />
            <span>4G ▮▮▮ 82%</span>
          </div>
          <div className="relative flex flex-1 flex-col overflow-hidden">{children}</div>
        </div>
      </div>
    </div>
  )
}
