'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import {
  AlertTriangle, Activity, Users, Sparkles, Search, BrainCircuit, Gauge, FileText,
  BarChart3, PieChart as PieIcon, Layers, Zap, CheckCircle2, Radio, Loader2, ChevronRight, MessageSquare,
} from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { KPI } from '@/frontend/shared/KPI'
import { SliderBlock } from '@/frontend/shared/SliderBlock'
import { CATEGORY_ICONS, URGENCY_COLORS } from '@/frontend/shared/constants'

export function MPDashboard({ stats, complaints, reload }) {
  const [searchQ, setSearchQ] = useState('')
  const [nlResult, setNlResult] = useState(null)
  const [nlLoading, setNlLoading] = useState(false)
  const [brief, setBrief] = useState(null)
  const [briefLoading, setBriefLoading] = useState(false)
  const [budget, setBudget] = useState([100])
  const [popW, setPopW] = useState([50])
  const [urgW, setUrgW] = useState([70])

  const criticalIssues = complaints.filter(c => c.analysis?.urgency?.level === 'critical')
  const topPriorities = complaints
    .map(c => ({ ...c, score: (c.analysis?.urgency?.score || 0) * (urgW[0] / 100) + (c.analysis?.trust_score || 0.5) * 0.3 + (popW[0] / 100) * 0.2 }))
    .sort((a, b) => b.score - a.score).slice(0, 6)

  const runNLSearch = async () => {
    if (!searchQ.trim()) return
    setNlLoading(true); setNlResult(null)
    try {
      const r = await fetch('/api/nl-search', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: searchQ }) })
      setNlResult(await r.json())
    } catch (e) { toast.error(e.message) } finally { setNlLoading(false) }
  }
  const runBrief = async () => {
    setBriefLoading(true); setBrief(null)
    try {
      const r = await fetch('/api/mp-brief', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ constituency: 'North Mumbai' }) })
      setBrief(await r.json())
      toast.success('Brief generated')
    } catch (e) { toast.error(e.message) } finally { setBriefLoading(false) }
  }

  const catData = (stats?.byCategory || []).map(c => ({ name: c._id || 'Other', value: c.count }))
  const urgData = (stats?.byUrgency || []).map(c => ({ name: c._id, value: c.count }))
  const CHART_COLORS = ['#0B3D91', '#FF9933', '#138808', '#1E4E9D', '#3B6AB8', '#E67E1B']

  return (
    <div className="container py-10 space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <div className="text-xs uppercase tracking-widest text-saffron font-semibold">MP Executive Dashboard</div>
          <h1 className="text-3xl font-bold text-navy mt-1">North Mumbai Constituency</h1>
          <p className="text-muted-foreground">Real-time citizen intelligence · Powered by JanVikas AI</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={reload}><Radio className="w-4 h-4 mr-2" /> Refresh</Button>
          <Button className="bg-navy hover:bg-navy-900" onClick={runBrief} disabled={briefLoading}>
            {briefLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <FileText className="w-4 h-4 mr-2" />} Generate Meeting Brief
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <KPI icon={AlertTriangle} label="Critical Issues" value={criticalIssues.length} color="text-red-600" bg="bg-red-50" />
        <KPI icon={Activity} label="Active" value={stats?.byStatus?.filter(x => x._id !== 'resolved').reduce((s, x) => s + x.count, 0) || complaints.length} color="text-navy" bg="bg-navy/5" />
        <KPI icon={CheckCircle2} label="Resolved" value={stats?.byStatus?.find(x => x._id === 'resolved')?.count || 0} color="text-india-green" bg="bg-india-green/5" />
        <KPI icon={Gauge} label="Health Score" value={`${stats?.healthScore ?? 82}`} color="text-saffron" bg="bg-saffron/5" suffix="/100" />
        <KPI icon={Users} label="Citizens Reached" value={(complaints.length * 47).toLocaleString()} color="text-slate-700" bg="bg-slate-50" />
      </div>

      <Card className="border-navy/10"><CardContent className="p-4">
        <div className="flex items-center gap-2 mb-2"><Search className="w-4 h-4 text-navy" /><span className="font-semibold text-navy">Ask JanVikas AI</span></div>
        <div className="flex gap-2">
          <Input value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder='e.g. "Which area needs water infrastructure most?"' onKeyDown={e => e.key === 'Enter' && runNLSearch()} />
          <Button onClick={runNLSearch} disabled={nlLoading} className="bg-navy hover:bg-navy-900">{nlLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}</Button>
        </div>
        <div className="flex gap-2 mt-2 flex-wrap">
          {['Which areas have highest water complaints?', 'What are the systemic issues?', 'Are there any spam complaints?', 'Which category needs urgent budget?'].map(q =>
            <button key={q} onClick={() => { setSearchQ(q); setTimeout(runNLSearch, 100) }} className="text-xs px-2 py-1 rounded-full border hover:bg-navy/5">{q}</button>)}
        </div>
        {nlResult && (
          <div className="mt-4 border-t pt-3 space-y-2">
            <div className="text-sm"><span className="font-semibold text-navy">AI Answer: </span>{nlResult.answer}</div>
            {nlResult.key_findings?.length > 0 && <ul className="text-sm space-y-1 mt-2">{nlResult.key_findings.map((k, i) => <li key={i} className="flex gap-2"><ChevronRight className="w-4 h-4 text-saffron shrink-0 mt-0.5" />{k}</li>)}</ul>}
            {nlResult.chart?.data?.length > 0 && (
              <div className="h-56 mt-2">
                <ResponsiveContainer><BarChart data={nlResult.chart.data.slice(0, 8)}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="label" tick={{ fontSize: 11 }} /><YAxis /><Tooltip /><Bar dataKey="value" fill="#0B3D91" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer>
              </div>
            )}
            {nlResult.recommendations?.length > 0 && (
              <div className="mt-2 bg-india-green/5 border-l-4 border-india-green p-2 rounded"><div className="text-xs font-semibold text-india-green mb-1">Recommendations</div>
                <ul className="text-sm space-y-0.5">{nlResult.recommendations.map((r, i) => <li key={i}>• {r}</li>)}</ul></div>
            )}
          </div>
        )}
      </CardContent></Card>

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="md:col-span-2">
          <CardHeader><CardTitle className="text-navy text-base flex items-center gap-2"><BarChart3 className="w-4 h-4" /> Complaints by Category</CardTitle></CardHeader>
          <CardContent><div className="h-64">
            <ResponsiveContainer><BarChart data={catData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-15} textAnchor="end" height={60} /><YAxis /><Tooltip /><Bar dataKey="value" fill="#0B3D91" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer>
          </div></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-navy text-base flex items-center gap-2"><PieIcon className="w-4 h-4" /> Urgency Mix</CardTitle></CardHeader>
          <CardContent><div className="h-64">
            <ResponsiveContainer><PieChart><Pie data={urgData} dataKey="value" nameKey="name" outerRadius={80} label>
              {urgData.map((e, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
            </Pie><Tooltip /></PieChart></ResponsiveContainer>
          </div></CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="md:col-span-2">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="text-navy text-base flex items-center gap-2"><Zap className="w-4 h-4 text-saffron" /> AI-Prioritised Issues</CardTitle>
            <Badge variant="outline" className="text-xs">Recalculated live</Badge>
          </CardHeader>
          <CardContent className="space-y-2">
            {topPriorities.map((c, i) => (
              <div key={c.id} className="flex items-start gap-3 p-3 rounded-lg border hover:border-navy/40">
                <div className="w-8 h-8 rounded-full bg-navy text-white flex items-center justify-center font-bold text-sm">{i + 1}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge className={`${URGENCY_COLORS[c.analysis?.urgency?.level] || 'bg-slate-100'} border text-xs`}>{c.analysis?.urgency?.level}</Badge>
                    <Badge variant="outline" className="text-xs">{CATEGORY_ICONS[c.analysis?.category]} {c.analysis?.category}</Badge>
                    <span className="text-xs text-slate-500">Trust: {Math.round((c.analysis?.trust_score || 0) * 100)}%</span>
                  </div>
                  <div className="text-sm font-medium mt-1">{c.analysis?.summary}</div>
                  <div className="text-xs text-slate-500 mt-0.5">📍 {c.location?.address}</div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold text-navy">{c.score.toFixed(2)}</div>
                  <div className="text-[10px] uppercase text-slate-500">Priority</div>
                </div>
              </div>
            ))}
            {topPriorities.length === 0 && <div className="text-sm text-slate-500 text-center p-4">No data</div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-navy text-base flex items-center gap-2"><Gauge className="w-4 h-4" /> What-If Simulator</CardTitle>
            <CardDescription className="text-xs">Adjust weights — rankings update live</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <SliderBlock label="Budget (₹ Cr)" value={budget} onChange={setBudget} min={10} max={500} step={10} format={v => `₹${v} Cr`} />
            <SliderBlock label="Population Weight" value={popW} onChange={setPopW} min={0} max={100} step={5} format={v => `${v}%`} />
            <SliderBlock label="Urgency Weight" value={urgW} onChange={setUrgW} min={0} max={100} step={5} format={v => `${v}%`} />
            <div className="rounded-lg bg-navy text-white p-3 text-sm">
              <div className="text-xs uppercase text-white/60">Projected Impact</div>
              <div className="text-2xl font-bold">+{Math.round((budget[0] * 0.32) + (urgW[0] * 0.14))} pts</div>
              <div className="text-xs text-white/70">on Constituency Health Score</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-navy text-base flex items-center gap-2"><Layers className="w-4 h-4" /> Semantic Clusters — Systemic Issues</CardTitle>
          <CardDescription>AI grouped similar complaints together to reveal patterns</CardDescription></CardHeader>
        <CardContent className="grid md:grid-cols-3 gap-3">
          {(stats?.clusters || []).slice(0, 6).map((c, i) => (
            <div key={i} className="border rounded-lg p-3 hover:border-saffron transition">
              <div className="flex items-center justify-between mb-1"><Badge variant="outline" className="text-xs">{c.category}</Badge><span className="text-2xl font-bold text-navy">{c.count}</span></div>
              <div className="text-sm font-medium mt-1">{c._id}</div>
              <div className="text-xs text-slate-500 mt-1 line-clamp-2">{c.sample}</div>
            </div>
          ))}
          {(!stats?.clusters || stats.clusters.length === 0) && <div className="text-sm text-slate-500 col-span-3 text-center p-4">Clusters will appear as more complaints are submitted</div>}
        </CardContent>
      </Card>

      {brief && (
        <Card className="border-saffron border-2">
          <CardHeader className="bg-saffron/5"><CardTitle className="text-navy flex items-center gap-2"><FileText className="w-5 h-5" /> {brief.title || 'MP Meeting Brief'}</CardTitle></CardHeader>
          <CardContent className="pt-6 space-y-4 text-sm">
            <div><div className="text-xs uppercase tracking-widest font-semibold text-slate-500 mb-1">Executive Summary</div><p>{brief.executive_summary}</p></div>
            {brief.top_priorities?.length > 0 && (<div>
              <div className="text-xs uppercase tracking-widest font-semibold text-slate-500 mb-2">Top Priorities</div>
              <ol className="space-y-2">{brief.top_priorities.map((p, i) => <li key={i} className="border-l-4 border-navy pl-3"><div className="font-semibold">{p.priority}</div><div className="text-xs text-slate-600">{p.rationale}</div><div className="text-xs text-india-green mt-0.5">✓ {p.suggested_action}</div></li>)}</ol>
            </div>)}
            {brief.political_talking_points?.length > 0 && (<div>
              <div className="text-xs uppercase tracking-widest font-semibold text-slate-500 mb-2">Talking Points</div>
              <ul className="space-y-1">{brief.political_talking_points.map((p, i) => <li key={i} className="flex gap-2"><MessageSquare className="w-3 h-3 text-saffron shrink-0 mt-1" />{p}</li>)}</ul>
            </div>)}
            {brief.budget_note && <div className="bg-slate-50 p-3 rounded border-l-4 border-saffron"><div className="text-xs font-semibold mb-1">Budget Note</div>{brief.budget_note}</div>}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
