'use client'

import { useEffect, useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader2, Network } from 'lucide-react'

const COLORS = { category: '#0B3D91', department: '#1E4E9D', scheme: '#FF9933', beneficiary: '#138808' }

export function KnowledgeGraph() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/knowledge-graph').then(r => r.json()).then(d => { setData(d); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  // Deterministic circular layout so nothing collapses on top of each other.
  const positioned = useMemo(() => {
    if (!data?.nodes) return null
    const nodes = data.nodes.slice(0, 25)
    const byType = {}
    nodes.forEach(n => { byType[n.type] = (byType[n.type] || 0) + 1 })
    const typeIndex = {}
    const rings = { category: 0.35, department: 0.55, scheme: 0.75, beneficiary: 0.9 }
    const posMap = {}
    nodes.forEach(n => {
      typeIndex[n.type] = (typeIndex[n.type] || 0) + 1
      const total = byType[n.type]
      const idx = typeIndex[n.type] - 1
      const angle = (idx / total) * Math.PI * 2
      const r = (rings[n.type] || 0.7) * 300
      posMap[n.id] = { x: 400 + Math.cos(angle) * r, y: 300 + Math.sin(angle) * r, ...n }
    })
    return { nodes: Object.values(posMap), edges: (data.edges || []).filter(e => posMap[e.source] && posMap[e.target]), posMap }
  }, [data])

  return (
    <div className="container py-10 space-y-6">
      <div>
        <div className="text-xs uppercase tracking-widest text-saffron font-semibold">Knowledge Graph</div>
        <h1 className="text-3xl font-bold text-navy mt-1 flex items-center gap-3"><Network className="w-7 h-7" /> Complaints ↔ Schemes ↔ Departments</h1>
        <p className="text-muted-foreground">AI-mapped relationships between civic issues and government programmes.</p>
      </div>

      {loading ? <div className="text-center py-8"><Loader2 className="w-6 h-6 animate-spin mx-auto text-navy" /></div> : positioned && (
        <>
          <Card>
            <CardHeader><CardTitle className="text-navy text-base">Graph</CardTitle><CardDescription>Nodes coloured by type</CardDescription></CardHeader>
            <CardContent>
              <div className="flex items-center gap-3 text-xs mb-2">
                {Object.entries(COLORS).map(([k, v]) => <div key={k} className="flex items-center gap-1"><span className="w-3 h-3 rounded-full" style={{ background: v }} />{k}</div>)}
              </div>
              <svg viewBox="0 0 800 600" className="w-full bg-slate-50 rounded border">
                {positioned.edges.map((e, i) => {
                  const a = positioned.posMap[e.source]; const b = positioned.posMap[e.target]
                  return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#94a3b8" strokeWidth={0.5 + (e.weight || 1) * 0.3} opacity={0.6} />
                })}
                {positioned.nodes.map((n, i) => (
                  <g key={i}>
                    <circle cx={n.x} cy={n.y} r={6 + (n.size || 3)} fill={COLORS[n.type] || '#64748b'} stroke="white" strokeWidth={2} />
                    <text x={n.x} y={n.y + 20 + (n.size || 3)} textAnchor="middle" fontSize="10" fill="#1e293b" fontWeight="600">{n.label}</text>
                  </g>
                ))}
              </svg>
            </CardContent>
          </Card>
          {(data.insights || []).length > 0 && (
            <Card className="border-saffron"><CardHeader><CardTitle className="text-navy text-base">AI Insights</CardTitle></CardHeader>
              <CardContent><ul className="list-disc pl-5 text-sm space-y-1">{data.insights.map((s, i) => <li key={i}>{s}</li>)}</ul></CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
