'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { FileSearch, Loader2, Sparkles, AlertTriangle, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'

const SEV_COLOR = { high: 'bg-red-100 text-red-800 border-red-300', medium: 'bg-amber-100 text-amber-800 border-amber-300', low: 'bg-emerald-100 text-emerald-800 border-emerald-300' }

export function DocumentAnalysis() {
  const [filename, setFilename] = useState('')
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [out, setOut] = useState(null)

  const onFile = async (e) => {
    const f = e.target.files?.[0]; if (!f) return
    setFilename(f.name)
    // Best-effort: read as text; PDFs will come across as bytes but LLM can still parse extracted-only text if user pasted.
    const t = await f.text().catch(() => '')
    if (t) setText(t.slice(0, 50000))
    else toast.info('Binary file detected — paste extracted text below.')
  }

  const run = async () => {
    if (!text.trim()) { toast.error('Paste or upload text'); return }
    setLoading(true); setOut(null)
    try {
      const r = await fetch('/api/document-analysis', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, filename }) })
      setOut(await r.json())
    } catch (e) { toast.error(e.message) } finally { setLoading(false) }
  }

  return (
    <div className="container py-10 space-y-6">
      <div>
        <div className="text-xs uppercase tracking-widest text-saffron font-semibold">Document Analysis</div>
        <h1 className="text-3xl font-bold text-navy mt-1">Analyse tenders, DPRs, RFPs</h1>
        <p className="text-muted-foreground">Extract budget, timeline, risks, red flags — in seconds.</p>
      </div>

      <Card className="border-navy/10">
        <CardHeader><CardTitle className="text-navy text-base">Input</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-center gap-2">
            <Input placeholder="Filename (optional)" value={filename} onChange={e => setFilename(e.target.value)} className="max-w-sm" />
            <label className="cursor-pointer border rounded-md px-3 py-2 text-sm hover:bg-navy/5">Upload .txt
              <input type="file" accept=".txt,.md,.csv" className="hidden" onChange={onFile} />
            </label>
          </div>
          <Textarea rows={10} value={text} onChange={e => setText(e.target.value)} placeholder="Paste document text here (extracted from PDF, tender, DPR, etc.)…" />
          <Button onClick={run} disabled={loading} className="bg-navy hover:bg-navy-900">
            {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analysing…</> : <><FileSearch className="w-4 h-4 mr-2" /> Analyse Document</>}
          </Button>
        </CardContent>
      </Card>

      {out && (
        <Card className="border-saffron border-2">
          <CardHeader className="bg-saffron/5">
            <CardTitle className="text-navy flex items-center gap-2"><Sparkles className="w-5 h-5 text-saffron" /> {out.doc_type || 'Analysis'}</CardTitle>
            <CardDescription>{out.summary}</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4 text-sm">
            <div className="grid md:grid-cols-3 gap-3">
              <div className="rounded-lg border p-3"><div className="text-xs text-slate-500 uppercase">Total Budget</div><div className="text-2xl font-bold text-navy">{out.budget_cr ? `₹${out.budget_cr} Cr` : 'N/A'}</div></div>
              <div className="rounded-lg border p-3"><div className="text-xs text-slate-500 uppercase">Stakeholders</div><div className="text-sm">{(out.stakeholders || []).slice(0, 4).join(', ') || '—'}</div></div>
              <div className="rounded-lg border p-3"><div className="text-xs text-slate-500 uppercase">Milestones</div><div className="text-sm">{(out.timeline || []).length} phases</div></div>
            </div>

            {(out.budget_breakdown || []).length > 0 && (
              <div><div className="text-xs uppercase tracking-widest font-semibold text-slate-500 mb-1">Budget Breakdown</div>
                <div className="overflow-x-auto">
                <table className="w-full border text-xs min-w-[300px]"><tbody>{out.budget_breakdown.map((b, i) => <tr key={i} className="border-t"><td className="p-2">{b.head}</td><td className="p-2 text-right">₹{b.amount_cr} Cr</td></tr>)}</tbody></table>
                </div>
              </div>
            )}

            {(out.timeline || []).length > 0 && (
              <div><div className="text-xs uppercase tracking-widest font-semibold text-slate-500 mb-1">Timeline</div>
                <div className="space-y-1">{out.timeline.map((t, i) => <div key={i} className="flex gap-2 border-l-4 border-navy pl-3"><Badge variant="outline">{t.date}</Badge>{t.milestone}</div>)}</div>
              </div>
            )}

            {(out.risks || []).length > 0 && (
              <div><div className="text-xs uppercase tracking-widest font-semibold text-slate-500 mb-1">Risks</div>
                <div className="space-y-1">{out.risks.map((r, i) => <div key={i} className="flex items-start gap-2"><Badge className={SEV_COLOR[r.severity] || 'bg-slate-100'}>{r.severity}</Badge>{r.risk}</div>)}</div>
              </div>
            )}

            {(out.red_flags || []).length > 0 && (
              <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded"><div className="font-semibold text-red-700 text-xs uppercase mb-1 flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5" /> Red Flags</div><ul className="list-disc pl-5">{out.red_flags.map((r, i) => <li key={i}>{r}</li>)}</ul></div>
            )}
            {(out.opportunities || []).length > 0 && (
              <div className="bg-india-green/10 border-l-4 border-india-green p-3 rounded"><div className="font-semibold text-india-green text-xs uppercase mb-1 flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> Opportunities</div><ul className="list-disc pl-5">{out.opportunities.map((r, i) => <li key={i}>{r}</li>)}</ul></div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
