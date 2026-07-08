'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Loader2, TrendingUp, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export function ImpactPrediction() {
  const [p, setP] = useState({ name: 'North Mumbai PHC Network Upgrade', cost_cr: 67, timeline_months: 12, description: 'Modernise 20 PHCs with digital records + telemedicine.', beneficiaries_estimate: 200000, category: 'Healthcare' })
  const [loading, setLoading] = useState(false)
  const [out, setOut] = useState(null)

  const run = async () => {
    setLoading(true); setOut(null)
    try {
      const r = await fetch('/api/impact-prediction', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ project: p }) })
      setOut(await r.json())
    } catch (e) { toast.error(e.message) } finally { setLoading(false) }
  }

  const scenarios = (out?.scenarios || []).map(s => ({ name: s.name, beneficiaries: s.beneficiaries, overrun: s.cost_overrun_pct }))

  return (
    <div className="container py-10 space-y-6">
      <div>
        <div className="text-xs uppercase tracking-widest text-saffron font-semibold">Project Impact Prediction</div>
        <h1 className="text-3xl font-bold text-navy mt-1">Forecast a project's impact</h1>
        <p className="text-muted-foreground">Beneficiaries, economic impact, environmental & risk scores.</p>
      </div>

      <Card className="border-navy/10">
        <CardHeader><CardTitle className="text-navy text-base">Project details</CardTitle></CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-3">
          <Input placeholder="Name" value={p.name} onChange={e => setP({ ...p, name: e.target.value })} />
          <Input placeholder="Category" value={p.category} onChange={e => setP({ ...p, category: e.target.value })} />
          <Input placeholder="Cost (₹ Cr)" value={p.cost_cr} onChange={e => setP({ ...p, cost_cr: Number(e.target.value) || 0 })} />
          <Input placeholder="Timeline (months)" value={p.timeline_months} onChange={e => setP({ ...p, timeline_months: Number(e.target.value) || 0 })} />
          <Textarea className="md:col-span-2" rows={3} placeholder="Description" value={p.description} onChange={e => setP({ ...p, description: e.target.value })} />
          <Button onClick={run} disabled={loading} className="md:col-span-2 bg-navy hover:bg-navy-900">
            {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Predicting…</> : <><TrendingUp className="w-4 h-4 mr-2" /> Predict Impact</>}
          </Button>
        </CardContent>
      </Card>

      {out && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Kpi label="Beneficiaries" value={out.beneficiaries?.count?.toLocaleString() || '—'} color="text-navy" bg="bg-navy/5" />
            <Kpi label="Economic Impact" value={out.economic_impact_cr ? `₹${out.economic_impact_cr} Cr` : '—'} color="text-india-green" bg="bg-india-green/5" />
            <Kpi label="Time to Impact" value={`${out.time_to_impact_months || 0} mo`} color="text-saffron" bg="bg-saffron/5" />
            <Kpi label="Confidence" value={`${Math.round((out.confidence || 0) * 100)}%`} color="text-slate-700" bg="bg-slate-100" />
          </div>

          <div className="grid md:grid-cols-3 gap-3">
            <ScoreCard label="Accessibility" value={out.accessibility_score} color="bg-india-green" />
            <ScoreCard label="Environmental" value={out.env_score} color="bg-emerald-500" />
            <ScoreCard label="Risk" value={out.risk_score} color="bg-red-500" invert />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <Card><CardHeader><CardTitle className="text-navy text-base">Scenario Analysis</CardTitle><CardDescription>Best / expected / worst case</CardDescription></CardHeader><CardContent><div className="h-56">
              <ResponsiveContainer><BarChart data={scenarios}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Bar dataKey="beneficiaries" fill="#0B3D91" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div>
            </CardContent></Card>
            <Card><CardHeader><CardTitle className="text-navy text-base">Key KPIs — before vs after</CardTitle></CardHeader><CardContent className="space-y-2 text-sm">
              {(out.kpis || []).map((k, i) => (
                <div key={i} className="flex items-center justify-between border-b last:border-none pb-1">
                  <span className="font-medium">{k.name}</span>
                  <span><Badge variant="outline" className="mr-2">Before: {k.before}</Badge><Badge className="bg-india-green text-white">After: {k.after}</Badge></span>
                </div>
              ))}
            </CardContent></Card>
          </div>
        </>
      )}
    </div>
  )
}

function Kpi({ label, value, color, bg }) {
  return <Card><CardContent className="p-3"><div className={`text-2xl font-bold ${color}`}>{value}</div><div className={`text-xs uppercase tracking-wider text-slate-500 mt-0.5`}>{label}</div><div className={`h-1 mt-2 rounded ${bg}`} /></CardContent></Card>
}
function ScoreCard({ label, value = 0, color, invert }) {
  const pct = Math.max(0, Math.min(100, value))
  return <Card><CardContent className="p-3">
    <div className="flex items-center justify-between text-xs"><span className="font-medium text-slate-600">{label}</span><span className="font-bold">{pct}/100</span></div>
    <div className="h-2 bg-slate-100 rounded-full overflow-hidden mt-1"><div className={`${color} h-full`} style={{ width: `${pct}%` }} /></div>
  </CardContent></Card>
}
