import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Sparkles, ArrowRight } from 'lucide-react'
import { ScoreBar } from '@/frontend/shared/ScoreBar'
import { CATEGORY_ICONS, URGENCY_COLORS } from '@/frontend/shared/constants'

export function AnalysisCard({ analysis, complaint, onGoTrack }) {
  const a = analysis || {}
  const u = a.urgency || {}
  const s = a.sentiment || {}
  return (
    <Card className="border-saffron border-2">
      <CardHeader className="bg-saffron/5">
        <div className="flex items-center gap-2"><Sparkles className="w-5 h-5 text-saffron" /><CardTitle className="text-navy">AI Analysis Complete</CardTitle></div>
        <CardDescription>Real-time analysis by JanVikas AI engine</CardDescription>
      </CardHeader>
      <CardContent className="pt-6 grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          <div className="flex flex-wrap gap-2">
            <Badge className="bg-navy text-white text-sm py-1 px-3">{CATEGORY_ICONS[a.category] || '📌'} {a.category}</Badge>
            <Badge className={`text-sm py-1 px-3 border ${URGENCY_COLORS[u.level] || 'bg-slate-100'}`}>⚡ {u.level?.toUpperCase()} URGENCY</Badge>
            <Badge variant="outline" className="text-sm py-1 px-3">Dept: {a.department}</Badge>
            <Badge variant="outline">🌐 {a.detected_language}</Badge>
          </div>
          <div><div className="text-xs uppercase tracking-widest font-semibold text-slate-500 mb-1">Summary</div><div className="text-sm text-slate-800">{a.summary}</div></div>
          <div><div className="text-xs uppercase tracking-widest font-semibold text-slate-500 mb-1">Why urgent?</div><div className="text-sm text-slate-800">{u.reason}</div></div>
          <div><div className="text-xs uppercase tracking-widest font-semibold text-slate-500 mb-1">Recommended Action</div><div className="text-sm text-slate-800 bg-india-green/10 border-l-4 border-india-green p-2 rounded">{a.suggested_action}</div></div>
          <div><div className="text-xs uppercase tracking-widest font-semibold text-slate-500 mb-1">Explainable AI Reasoning</div><div className="text-sm text-slate-700 italic">{a.explanation}</div></div>
          <div className="flex flex-wrap gap-1.5">{(a.tags || []).map((t, i) => <Badge key={i} variant="secondary" className="text-xs">#{t}</Badge>)}</div>
        </div>
        <div className="space-y-3">
          <ScoreBar label="Trust Score" value={a.trust_score || 0} color="bg-india-green" />
          <ScoreBar label="Urgency Score" value={u.score || 0} color="bg-saffron" />
          <ScoreBar label="Sentiment" value={Math.abs(s.score || 0)} color={s.score < 0 ? 'bg-red-500' : 'bg-emerald-500'} suffix={` ${s.label || ''}`} />
          <div className="mt-4 rounded-lg border p-3 text-sm"><div className="text-xs text-slate-500 mb-1">Complaint ID</div><div className="font-mono text-xs break-all">{complaint?.id}</div></div>
          {onGoTrack && <Button variant="outline" className="w-full" onClick={onGoTrack}>Track Status <ArrowRight className="w-4 h-4 ml-2" /></Button>}
        </div>
      </CardContent>
    </Card>
  )
}
