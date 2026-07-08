'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { FileText, Loader2, Sparkles, Download } from 'lucide-react'
import { CONSTITUENCIES, CATEGORIES } from '@/frontend/shared/constants'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'

export function DPR() {
  const [projectName, setProjectName] = useState('Andheri Subway Drainage Upgrade')
  const [category, setCategory] = useState('Roads & Transport')
  const [constituency, setConstituency] = useState('North Mumbai')
  const [budget, setBudget] = useState('42')
  const [loading, setLoading] = useState(false)
  const [dpr, setDpr] = useState(null)

  const run = async () => {
    setLoading(true); setDpr(null)
    try {
      const r = await fetch('/api/dpr', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ project_name: projectName, category, constituency, budget_cr: Number(budget) || 50 }) })
      setDpr(await r.json())
    } catch (e) { toast.error(e.message) } finally { setLoading(false) }
  }

  const downloadJSON = () => {
    const blob = new Blob([JSON.stringify(dpr, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = `DPR_${projectName.replace(/\s+/g, '_')}.json`; a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="container py-10 space-y-6">
      <div>
        <div className="text-xs uppercase tracking-widest text-saffron font-semibold">One-Click DPR Generator</div>
        <h1 className="text-3xl font-bold text-navy mt-1">Draft a Detailed Project Report</h1>
        <p className="text-muted-foreground">Evidence-based DPR built from real citizen complaints — in seconds.</p>
      </div>

      <Card className="border-navy/10">
        <CardHeader><CardTitle className="text-navy text-base">Inputs</CardTitle></CardHeader>
        <CardContent className="grid md:grid-cols-4 gap-3">
          <Input placeholder="Project name" value={projectName} onChange={e => setProjectName(e.target.value)} />
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={constituency} onValueChange={setConstituency}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{CONSTITUENCIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
          <Input placeholder="Budget (₹ Cr)" value={budget} onChange={e => setBudget(e.target.value)} />
          <Button onClick={run} disabled={loading} className="md:col-span-4 bg-navy hover:bg-navy-900">
            {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Drafting DPR…</> : <><Sparkles className="w-4 h-4 mr-2" /> Generate DPR</>}
          </Button>
        </CardContent>
      </Card>

      {dpr && (
        <Card className="border-saffron border-2">
          <CardHeader className="bg-saffron/5 flex-row items-center justify-between">
            <div><CardTitle className="text-navy flex items-center gap-2"><FileText className="w-5 h-5" /> {dpr.title}</CardTitle>
              <CardDescription>{dpr.executive_summary}</CardDescription></div>
            <Button variant="outline" size="sm" onClick={downloadJSON}><Download className="w-4 h-4 mr-1" /> Download</Button>
          </CardHeader>
          <CardContent className="space-y-4 pt-6 text-sm">
            <Section title="Background">{dpr.background}</Section>
            <Section title="Objectives"><ul className="list-disc pl-5">{(dpr.objectives || []).map((o, i) => <li key={i}>{o}</li>)}</ul></Section>
            <Section title="Scope">{dpr.scope}</Section>
            <Section title="Beneficiaries">{dpr.beneficiaries}</Section>
            <Section title="Cost Breakdown">
              <div className="overflow-x-auto">
              <table className="w-full text-sm border min-w-[420px]"><thead className="bg-slate-50"><tr><th className="text-left p-2">Head</th><th className="text-right p-2">Amount (₹ Cr)</th><th className="text-right p-2">%</th></tr></thead>
                <tbody>{(dpr.cost_breakdown || []).map((c, i) => <tr key={i} className="border-t"><td className="p-2">{c.head}</td><td className="p-2 text-right">{c.amount_cr}</td><td className="p-2 text-right">{c.pct}%</td></tr>)}</tbody>
              </table>
              </div>
            </Section>
            <Section title="Timeline">
              <div className="space-y-1">{(dpr.timeline || []).map((t, i) => <div key={i} className="flex gap-3 border-l-4 border-navy pl-3"><Badge variant="outline">{t.duration_months} mo</Badge><span><b>{t.phase}:</b> {t.deliverable}</span></div>)}</div>
            </Section>
            <Section title="Risks & Mitigation">
              <div className="space-y-1">{(dpr.risks || []).map((r, i) => <div key={i} className="text-xs"><b className="text-red-600">{r.risk}</b> — {r.mitigation}</div>)}</div>
            </Section>
            <Section title="Compliance"><ul className="list-disc pl-5">{(dpr.compliance || []).map((c, i) => <li key={i}>{c}</li>)}</ul></Section>
            <Section title="Impact KPIs"><ul className="list-disc pl-5">{(dpr.impact_kpis || []).map((k, i) => <li key={i}>{k}</li>)}</ul></Section>
            <div className="bg-india-green/10 border-l-4 border-india-green p-3 rounded">
              <div className="font-semibold text-india-green text-xs uppercase mb-1">Recommendation</div>{dpr.recommendation}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-widest font-semibold text-slate-500 mb-1">{title}</div>
      <div>{children}</div>
    </div>
  )
}
