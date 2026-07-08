import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FileText, Activity, CheckCircle2, Gauge } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { KPI } from '@/frontend/shared/KPI'
import { CATEGORY_ICONS, URGENCY_COLORS } from '@/frontend/shared/constants'

export function Transparency({ stats, complaints }) {
  const catData = (stats?.byCategory || []).map(c => ({ name: c._id || 'Other', value: c.count }))
  const openCount = stats?.byStatus?.filter(x => x._id !== 'resolved').reduce((s, x) => s + x.count, 0) || 0
  const resolvedCount = stats?.byStatus?.find(x => x._id === 'resolved')?.count || 0
  return (
    <div className="container py-10 space-y-6">
      <div>
        <div className="text-xs uppercase tracking-widest text-saffron font-semibold">Transparency Portal</div>
        <h1 className="text-3xl font-bold text-navy mt-1">Public Dashboard</h1>
        <p className="text-muted-foreground">All citizen-facing data · Anonymised · Live</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPI icon={FileText} label="Total Complaints" value={stats?.total || 0} color="text-navy" bg="bg-navy/5" />
        <KPI icon={Activity} label="Open Issues" value={openCount} color="text-saffron" bg="bg-saffron/5" />
        <KPI icon={CheckCircle2} label="Resolved" value={resolvedCount} color="text-india-green" bg="bg-india-green/5" />
        <KPI icon={Gauge} label="Health Score" value={`${stats?.healthScore ?? 82}/100`} color="text-slate-700" bg="bg-slate-50" />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <Card><CardHeader><CardTitle className="text-navy text-base">Issue Distribution</CardTitle></CardHeader>
          <CardContent><div className="h-72"><ResponsiveContainer><BarChart data={catData} layout="vertical"><CartesianGrid strokeDasharray="3 3" /><XAxis type="number" /><YAxis dataKey="name" type="category" width={110} tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="value" fill="#FF9933" radius={[0, 4, 4, 0]} /></BarChart></ResponsiveContainer></div></CardContent></Card>
        <Card><CardHeader><CardTitle className="text-navy text-base">Recent Public Complaints</CardTitle></CardHeader>
          <CardContent className="space-y-2 max-h-72 overflow-y-auto">
            {complaints.slice(0, 15).map(c => (
              <div key={c.id} className="border-b pb-2 last:border-none">
                <div className="flex items-center gap-2 flex-wrap"><Badge variant="outline" className="text-xs">{CATEGORY_ICONS[c.analysis?.category]} {c.analysis?.category}</Badge>
                  <Badge className={`${URGENCY_COLORS[c.analysis?.urgency?.level] || 'bg-slate-100'} border text-xs`}>{c.analysis?.urgency?.level}</Badge></div>
                <div className="text-sm mt-1">{c.analysis?.summary || c.text?.slice(0, 100)}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{c.location?.address}</div>
              </div>
            ))}
          </CardContent></Card>
      </div>
    </div>
  )
}
