export default function Caption({ line, speaking, lang = 'en' }) {
  if (!line) return null
  return (
    <div className={`mx-4 rounded-2xl border-2 px-4 py-3 ${speaking ? 'border-amber-500 bg-white' : 'border-amber-200 bg-white/80'}`}>
      <div className="flex items-start gap-2">
        <span className="text-xl" aria-hidden>{speaking ? '🔊' : '💬'}</span>
        <div>
          <p className="text-[21px] leading-snug text-stone-900">{line[lang] || line.en}</p>
          {lang !== 'en' && <p className="mt-1 text-sm text-stone-500">{line.en}</p>}
        </div>
      </div>
    </div>
  )
}
