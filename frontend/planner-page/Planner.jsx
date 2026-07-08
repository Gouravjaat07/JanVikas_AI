'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Loader2, PieChart as PieIcon, Wallet, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const COLORS = ['#0B3D91', '#FF9933', '#138808', '#1E4E9D', '#3B6AB8', '#E67E1B', '#1FAF11']

export function Planner() {
  const [budget, setBudget] = useState('150')
  const [wUrg, setWUrg] = useState('50')
  const [wPop, setWPop] = useState('30')
  const [wCost, setWCost] = useState('20')
  const [loading, setLoading] = useState(false)
  const [out, setOut] = useState(null)

  const run = async () => {
    setLoading(true); setOut(null)
    try {
      const r = await fetch('/api/planner', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ budget_cr: Number(budget) || 100, priorities: { urgency: Number(wUrg), population: Number(wPop), cost_efficiency: Number(wCost) } }),
      })
      setOut(await r.json())
    } catch (e) { toast.error(e.message) } finally { setLoading(false) }
  }

  const pieData = (out?.allocations || []).map(a => ({ name: a.project, value: a.allocated_cr }))

  return (
    <div className="container py-10 space-y-6">
      <div>
        <div className="text-xs uppercase tracking-widest text-saffron font-semibold">Development Planner</div>
        <h1 className="text-3xl font-bold text-navy mt-1 flex items-center gap-3"><Wallet className="w-7 h-7" /> AI budget allocator</h1>
        <p className="text-muted-foreground">Split MPLADS / constituency funds across evidence-based projects.</p>
      </div>

      <Card className="border-navy/10">
        <CardHeader><CardTitle className="text-navy text-base">Inputs</CardTitle></CardHeader>
        <CardContent className="grid md:grid-cols-4 gap-3">
          <div><label className="text-xs font-medium">Budget (₹ Cr)</label><Input value={budget} onChange={e => setBudget(e.target.value)} /></div>
          <div><label className="text-xs font-medium">Urgency weight</label><Input value={wUrg} onChange={e => setWUrg(e.target.value)} /></div>
          <div><label className="text-xs font-medium">Population weight</label><Input value={wPop} onChange={e => setWPop(e.target.value)} /></div>
          <div><label className="text-xs font-medium">Cost-efficiency weight</label><Input value={wCost} onChange={e => setWCost(e.target.value)} /></div>
          <Button onClick={run} disabled={loading} className="md:col-span-4 bg-navy hover:bg-navy-900">
            {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Optimising…</> : <><Sparkles className="w-4 h-4 mr-2" /> Optimise Allocation</>}
          </Button>
        </CardContent>
      </Card>

      {out && (
        <div className="grid md:grid-cols-3 gap-4">
          <Card className="md:col-span-2">
            <CardHeader><CardTitle className="text-navy text-base">Allocations</CardTitle>
              <CardDescription>{out.rationale}</CardDescription></CardHeader>
            <CardContent className="space-y-2">
              {(out.allocations || []).map((a, i) => (
                <div key={i} className="border rounded-lg p-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="font-semibold text-navy">{a.project}</div>
                    <Badge className="bg-navy text-white">₹{a.allocated_cr} Cr · {a.pct}%</Badge>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{a.category}</div>
                  <div className="text-sm mt-1">{a.expected_impact}</div>
                  <div className="text-xs text-india-green mt-0.5">👥 {a.beneficiaries}</div>
                </div>
              ))}
              {(out.tradeoffs || []).length > 0 && <div className="bg-amber-50 border-l-4 border-amber-500 p-2 text-xs rounded"><b>Trade-offs:</b> {out.tradeoffs.join(' · ')}</div>}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-navy text-base flex items-center gap-2"><PieIcon className="w-4 h-4" /> Allocation mix</CardTitle></CardHeader>
            <CardContent>
              <div className="h-56">
                <ResponsiveContainer><PieChart><Pie data={pieData} dataKey="value" nameKey="name" outerRadius={80}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie><Tooltip /></PieChart></ResponsiveContainer>
              </div>
              <div className="rounded-lg bg-navy text-white p-3 text-sm mt-2">
                <div className="text-xs uppercase text-white/60">Projected Δ Health Score</div>
                <div className="text-2xl font-bold">+{out.health_score_delta || 0} pts</div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
