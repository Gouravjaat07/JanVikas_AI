import { Card, CardContent } from '@/components/ui/card'

export function KPI({ icon: Icon, label, value, color, bg, suffix = '' }) {
  return (
    <Card className="border-navy/10"><CardContent className="p-4">
      <div className={`w-9 h-9 rounded-lg ${bg} ${color} flex items-center justify-center mb-2`}><Icon className="w-5 h-5" /></div>
      <div className={`text-2xl font-bold ${color}`}>{value}<span className="text-sm">{suffix}</span></div>
      <div className="text-xs text-slate-500 uppercase tracking-wider mt-0.5">{label}</div>
    </CardContent></Card>
  )
}
