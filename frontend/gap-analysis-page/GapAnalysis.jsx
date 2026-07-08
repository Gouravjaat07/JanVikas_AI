'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Loader2, Gauge, Sparkles } from 'lucide-react'
import { toast } from 'sonner'

const SEV = { high: 'bg-red-100 text-red-800 border-red-300', medium: 'bg-amber-100 text-amber-800 border-amber-300', low: 'bg-emerald-100 text-emerald-800 border-emerald-300' }
const GRADE_COLOR = { A: 'text-india-green', B: 'text-emerald-500', C: 'text-saffron', D: 'text-orange-500', F: 'text-red-600' }

export function GapAnalysis() {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState(null)

  const run = async () => {
    setLoading(true); setData(null)
    try {
      const r = await fetch('/api/gap-analysis?constituency=North+Mumbai')
      setData(await r.json())
    } catch (e) { toast.error(e.message) } finally { setLoading(false) }
  }
  useEffect(() => { run() }, [])

  return (
    <div className="container py-10 space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <div className="text-xs uppercase tracking-widest text-saffron font-semibold">Infrastructure Gap Analysis</div>
          <h1 className="text-3xl font-bold text-navy mt-1">Where does the constituency stand?</h1>
          <p className="text-muted-foreground">Current state vs Indian benchmarks — per sector.</p>
        </div>
        <Button onClick={run} disabled={loading} variant="outline">{loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 mr-1" />} Recompute</Button>
      </div>

      {data && (
        <>
          <Card className="border-saffron border-2">
            <CardHeader className="bg-saffron/5">
              <CardTitle className="text-navy flex items-center gap-3"><Gauge className="w-6 h-6" /> Overall Grade: <span className={`text-4xl font-bold ${GRADE_COLOR[data.overall_grade] || 'text-navy'}`}>{data.overall_grade}</span></CardTitle>
              <CardDescription>{data.summary}</CardDescription>
            </CardHeader>
          </Card>
          <div className="grid md:grid-cols-2 gap-4">
            {(data.gaps || []).map((g, i) => (
              <Card key={i} className="border-navy/10">
                <CardHeader className="pb-2"><CardTitle className="text-navy text-base flex items-center justify-between">
                  <span>{g.sector}</span><Badge className={SEV[g.severity] || 'bg-slate-100'}>{g.severity}</Badge>
                </CardTitle></CardHeader>
                <CardContent className="text-sm space-y-1.5">
                  <div><span className="text-slate-500 text-xs uppercase">Benchmark: </span>{g.benchmark}</div>
                  <div><span className="text-slate-500 text-xs uppercase">Current: </span>{g.current}</div>
                  <div className="flex items-center gap-2"><span className="text-slate-500 text-xs uppercase">Gap: </span><span className="font-bold text-red-600">{g.gap_pct}%</span>
                    <div className="flex-1 h-2 bg-slate-100 rounded overflow-hidden"><div className="bg-red-500 h-full" style={{ width: `${Math.min(g.gap_pct, 100)}%` }} /></div>
                  </div>
                  <div className="bg-india-green/5 border-l-4 border-india-green p-2 rounded text-xs"><b>Recommendation:</b> {g.recommendation}</div>
                  <div className="text-xs"><b>Est. investment: </b>₹{g.est_investment_cr} Cr</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
      {loading && !data && <div className="text-center py-8"><Loader2 className="w-6 h-6 animate-spin mx-auto text-navy" /></div>}
    </div>
  )
}
