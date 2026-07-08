'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Loader2, Scale, Sparkles } from 'lucide-react'
import { toast } from 'sonner'

function ProjectForm({ label, project, setProject }) {
  return (
    <Card className="border-navy/10">
      <CardHeader><CardTitle className="text-navy text-base">{label}</CardTitle></CardHeader>
      <CardContent className="space-y-2">
        <Input placeholder="Project name" value={project.name} onChange={e => setProject({ ...project, name: e.target.value })} />
        <Input placeholder="Cost (e.g. 50 Cr)" value={project.cost} onChange={e => setProject({ ...project, cost: e.target.value })} />
        <Input placeholder="Timeline (e.g. 12 months)" value={project.timeline} onChange={e => setProject({ ...project, timeline: e.target.value })} />
        <Textarea rows={3} placeholder="Short description / beneficiaries" value={project.desc} onChange={e => setProject({ ...project, desc: e.target.value })} />
      </CardContent>
    </Card>
  )
}

function Side({ label, side, data }) {
  if (!data) return null
  return (
    <Card className="border-navy/10">
      <CardHeader><CardTitle className="text-navy text-base">{label}</CardTitle></CardHeader>
      <CardContent className="text-sm space-y-2">
        <div><b>Cost:</b> {data.cost}</div>
        <div><b>Beneficiaries:</b> {data.beneficiaries}</div>
        <div><b>Timeline:</b> {data.timeline}</div>
        <div><b>ROI:</b> {data.roi}</div>
        <div><b>Social impact:</b> {data.social_impact}</div>
        <div><b>Confidence:</b> {Math.round((data.confidence || 0) * 100)}%</div>
        <div className="pt-2"><div className="font-semibold text-india-green">Pros</div><ul className="list-disc pl-5">{(data.pros || []).map((p, i) => <li key={i}>{p}</li>)}</ul></div>
        <div><div className="font-semibold text-red-600">Cons</div><ul className="list-disc pl-5">{(data.cons || []).map((p, i) => <li key={i}>{p}</li>)}</ul></div>
      </CardContent>
    </Card>
  )
}

export function Debate() {
  const [a, setA] = useState({ name: 'Andheri Subway Drainage Upgrade', cost: '42 Cr', timeline: '9 months', desc: 'Prevent monsoon waterlogging; benefits daily commuters.' })
  const [b, setB] = useState({ name: 'Malad Water Grid Modernisation', cost: '128 Cr', timeline: '18 months', desc: 'Upgrade water pipes; benefits 4 lakh residents.' })
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  const run = async () => {
    setLoading(true); setResult(null)
    try {
      const r = await fetch('/api/debate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ projectA: a, projectB: b }) })
      setResult(await r.json())
    } catch (e) { toast.error(e.message) } finally { setLoading(false) }
  }

  return (
    <div className="container py-10 space-y-6">
      <div>
        <div className="text-xs uppercase tracking-widest text-saffron font-semibold">AI Debate Mode</div>
        <h1 className="text-3xl font-bold text-navy mt-1">Compare two projects head-to-head</h1>
        <p className="text-muted-foreground">The AI evaluates cost, beneficiaries, ROI, and social impact side-by-side.</p>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <ProjectForm label="Project A" project={a} setProject={setA} />
        <ProjectForm label="Project B" project={b} setProject={setB} />
      </div>
      <div className="text-center">
        <Button onClick={run} disabled={loading} className="bg-navy hover:bg-navy-900">
          {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analysing…</> : <><Scale className="w-4 h-4 mr-2" /> Run AI Debate</>}
        </Button>
      </div>

      {result && (
        <>
          <Card className="border-saffron border-2">
            <CardHeader className="bg-saffron/5">
              <CardTitle className="text-navy flex items-center gap-2"><Sparkles className="w-5 h-5 text-saffron" /> AI Verdict</CardTitle>
              <CardDescription>Winner determined by evidence — not politics.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Badge className="bg-india-green text-white text-base py-1 px-3">Winner: {result.winner === 'A' ? a.name : result.winner === 'B' ? b.name : 'Tie'}</Badge>
              </div>
              <div><b>Recommendation:</b> {result.recommendation}</div>
              <div><b>Reasoning:</b> {result.reasoning}</div>
            </CardContent>
          </Card>
          <div className="grid md:grid-cols-2 gap-4">
            <Side label={`Project A — ${a.name}`} side="a" data={result.a} />
            <Side label={`Project B — ${b.name}`} side="b" data={result.b} />
          </div>
        </>
      )}
    </div>
  )
}
