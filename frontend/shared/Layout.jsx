export function Stat({ label, value }) {
  return <div><div className="text-2xl md:text-3xl font-bold">{value}</div><div className="text-xs text-white/70 uppercase tracking-wider">{label}</div></div>
}

export function SectionHeader({ eyebrow, title, light }) {
  return (
    <div className="text-center">
      <div className="text-xs uppercase tracking-[0.2em] font-semibold text-saffron">{eyebrow}</div>
      <h2 className={`text-2xl md:text-3xl font-bold mt-2 ${light ? 'text-white' : 'text-navy'}`}>{title}</h2>
    </div>
  )
}
