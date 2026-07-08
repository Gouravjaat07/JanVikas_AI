'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { AlertTriangle, CheckCircle2, Activity, Bell } from 'lucide-react'

const KIND = {
  critical: { icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50', label: 'Critical' },
  in_progress: { icon: Activity, color: 'text-saffron-dark', bg: 'bg-saffron/10', label: 'In progress' },
  resolved: { icon: CheckCircle2, color: 'text-india-green', bg: 'bg-india-green/10', label: 'Resolved' },
}

export function Notifications() {
  const [items, setItems] = useState([])
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    fetch('/api/notifications').then(r => r.json()).then(d => { setItems(d.items || []); setUnread(d.unread || 0) }).catch(() => {})
  }, [])

  return (
    <div className="container py-10 space-y-6 max-w-4xl">
      <div>
        <div className="text-xs uppercase tracking-widest text-saffron font-semibold">Notifications & Alerts</div>
        <h1 className="text-3xl font-bold text-navy mt-1 flex items-center gap-3"><Bell className="w-7 h-7" /> Inbox
          {unread > 0 && <Badge className="bg-red-600 text-white">{unread} unread</Badge>}
        </h1>
        <p className="text-muted-foreground">Live updates on constituency issues.</p>
      </div>
      <div className="space-y-2">
        {items.map(n => {
          const k = KIND[n.kind] || KIND.in_progress
          const Icon = k.icon
          return (
            <Card key={n.id} className={`border-l-4 ${n.kind === 'critical' ? 'border-l-red-500' : n.kind === 'resolved' ? 'border-l-india-green' : 'border-l-saffron'}`}>
              <CardContent className="p-3 flex items-start gap-3">
                <div className={`w-9 h-9 rounded-lg ${k.bg} ${k.color} flex items-center justify-center shrink-0`}><Icon className="w-5 h-5" /></div>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-semibold text-navy text-sm">{n.title}</div>
                    <Badge variant="outline" className="text-[10px]">{k.label}</Badge>
                  </div>
                  <div className="text-sm text-slate-700 mt-0.5">{n.body}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">📍 {n.meta} · {n.at ? new Date(n.at).toLocaleString() : ''}</div>
                </div>
              </CardContent>
            </Card>
          )
        })}
        {items.length === 0 && <div className="text-center text-slate-500 p-6">No notifications yet</div>}
      </div>
    </div>
  )
}
