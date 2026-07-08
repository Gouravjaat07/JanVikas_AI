'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { AnalysisCard } from '@/frontend/shared/AnalysisCard'
import { CATEGORY_ICONS, URGENCY_COLORS, STATUS_COLORS } from '@/frontend/shared/constants'

export function Track({ complaints }) {
  const [selected, setSelected] = useState(null)
  return (
    <div className="container py-10">
      <h1 className="text-3xl font-bold text-navy mb-1">Complaint Tracking</h1>
      <p className="text-muted-foreground mb-6">Live status of citizen complaints</p>
      <div className="grid md:grid-cols-3 gap-4">
        <div className="md:col-span-1 space-y-2 max-h-[75vh] overflow-y-auto pr-2">
          {complaints.map(c => (
            <button key={c.id} onClick={() => setSelected(c)} className={`w-full text-left p-3 rounded-lg border transition ${selected?.id === c.id ? 'border-navy bg-navy/5' : 'border-slate-200 hover:border-navy/30'}`}>
              <div className="flex items-center justify-between gap-2">
                <Badge className={`${URGENCY_COLORS[c.analysis?.urgency?.level] || 'bg-slate-100'} border text-xs`}>{c.analysis?.urgency?.level}</Badge>
                <Badge className={`${STATUS_COLORS[c.status] || 'bg-slate-100'} border text-xs`}>{c.status}</Badge>
              </div>
              <div className="text-sm font-medium mt-2 line-clamp-2">{c.analysis?.summary || c.text}</div>
              <div className="text-xs text-slate-500 mt-1">{CATEGORY_ICONS[c.analysis?.category]} {c.analysis?.category} · {c.location?.address}</div>
            </button>
          ))}
          {complaints.length === 0 && <div className="text-sm text-slate-500 p-4 text-center">No complaints yet</div>}
        </div>
        <div className="md:col-span-2">
          {selected ? (
            <Card className="border-navy/10">
              <CardHeader><CardTitle className="text-navy text-lg">{selected.analysis?.summary || selected.text}</CardTitle>
                <CardDescription>{selected.location?.address} · {selected.constituency} · {new Date(selected.created_at).toLocaleString()}</CardDescription></CardHeader>
              <CardContent className="space-y-4">
                <AnalysisCard analysis={selected.analysis} complaint={selected} />
                <div>
                  <div className="text-sm font-semibold mb-2 text-navy">Status Timeline</div>
                  <div className="space-y-2">
                    {(selected.status_timeline || []).map((t, i) => (
                      <div key={i} className="flex items-start gap-3"><div className="w-2 h-2 rounded-full bg-navy mt-2" />
                        <div className="text-sm"><div className="font-medium capitalize">{t.status.replace('_', ' ')}</div>
                          <div className="text-xs text-slate-500">{new Date(t.at).toLocaleString()} · {t.note}</div></div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : <Card className="h-full flex items-center justify-center text-slate-400 p-10">Select a complaint to view details</Card>}
        </div>
      </div>
    </div>
  )
}
