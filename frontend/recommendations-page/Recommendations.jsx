'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Loader2, Trophy, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'

export function Recommendations() {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState(null)

  const run = async () => {
    setLoading(true)
    try { const r = await fetch('/api/recommendations?constituency=North+Mumbai'); setData(await r.json()) }
    catch (e) { toast.error(e.message) } finally { setLoading(false) }
  }
  useEffect(() => { run() }, [])

  return (
    <div className="container py-10 space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <div className="text-xs uppercase tracking-widest text-saffron font-semibold">Recommendation Engine</div>
          <h1 className="text-3xl font-bold text-navy mt-1 flex items-center gap-3"><Trophy className="w-7 h-7" /> Top development projects</h1>
          <p className="text-muted-foreground">AI-ranked by impact, evidence, and confidence.</p>
        </div>
        <Button onClick={run} disabled={loading} variant="outline">{loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-1" />} Refresh</Button>
      </div>

      {data?.summary && <Card className="border-saffron"><CardContent className="p-4 text-sm">{data.summary}</CardContent></Card>}

      {loading && !data ? <div className="text-center py-8"><Loader2 className="w-6 h-6 animate-spin mx-auto text-navy" /></div> : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {(data?.projects || []).map((p, i) => (
            <Card key={i} className="border-navy/10 hover:border-saffron transition">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle className="text-navy text-base">#{i + 1} {p.name}</CardTitle>
                    <CardDescription className="text-xs">{p.category}</CardDescription>
                  </div>
                  <Badge className="bg-navy text-white text-lg">{p.impact_score}</Badge>
                </div>
              </CardHeader>
              <CardContent className="text-sm space-y-1">
                <div className="flex items-center gap-2 flex-wrap text-xs">
                  <Badge variant="outline">₹{p.est_cost_cr} Cr</Badge>
                  <Badge variant="outline">{p.timeline_months} mo</Badge>
                  <Badge variant="outline">Conf. {Math.round((p.confidence || 0) * 100)}%</Badge>
                </div>
                <div className="text-xs text-india-green">👥 {p.beneficiaries}</div>
                <div className="text-xs text-slate-600 italic mt-1">Why: {p.why}</div>
                <div className="text-[11px] text-slate-500">Based on {p.related_complaints_count} complaints</div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
