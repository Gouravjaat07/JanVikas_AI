'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Loader2, Plus, Vote, BarChart3 } from 'lucide-react'
import { toast } from 'sonner'

export function Polls() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [voting, setVoting] = useState(null)
  const [creating, setCreating] = useState(false)
  const [question, setQuestion] = useState('')
  const [options, setOptions] = useState(['', '', ''])

  const load = async () => {
    setLoading(true)
    try {
      const r = await fetch('/api/polls')
      const d = await r.json()
      if ((d.items || []).length === 0) { await fetch('/api/polls/seed', { method: 'POST' }); const r2 = await fetch('/api/polls'); setItems((await r2.json()).items || []) }
      else setItems(d.items || [])
    } catch (e) { toast.error(e.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const vote = async (pollId, optId) => {
    setVoting(pollId + optId)
    try {
      const r = await fetch(`/api/polls/${pollId}/vote`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ option_id: optId }) })
      const updated = await r.json()
      setItems(items.map(p => p.id === pollId ? updated : p))
      toast.success('Vote recorded')
    } catch (e) { toast.error(e.message) } finally { setVoting(null) }
  }

  const create = async () => {
    if (!question.trim()) { toast.error('Question required'); return }
    const cleanOpts = options.map(o => o.trim()).filter(Boolean)
    if (cleanOpts.length < 2) { toast.error('Need 2+ options'); return }
    setCreating(true)
    try {
      const r = await fetch('/api/polls', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question, options: cleanOpts }) })
      const p = await r.json(); setItems([p, ...items])
      setQuestion(''); setOptions(['', '', '']); toast.success('Poll created')
    } catch (e) { toast.error(e.message) } finally { setCreating(false) }
  }

  return (
    <div className="container py-10 space-y-6">
      <div>
        <div className="text-xs uppercase tracking-widest text-saffron font-semibold">Citizen Polls & Surveys</div>
        <h1 className="text-3xl font-bold text-navy mt-1">Your Voice Counts</h1>
        <p className="text-muted-foreground">Vote on constituency priorities — real data for MPs.</p>
      </div>

      <Card className="border-navy/10">
        <CardHeader><CardTitle className="text-navy text-base flex items-center gap-2"><Plus className="w-4 h-4" /> Create a poll</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <Input placeholder="Question" value={question} onChange={e => setQuestion(e.target.value)} />
          {options.map((o, i) => (
            <Input key={i} placeholder={`Option ${i + 1}`} value={o} onChange={e => { const n = [...options]; n[i] = e.target.value; setOptions(n) }} />
          ))}
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setOptions([...options, ''])}>+ Option</Button>
            <Button onClick={create} disabled={creating} className="bg-navy hover:bg-navy-900">{creating ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Publish poll'}</Button>
          </div>
        </CardContent>
      </Card>

      {loading ? <div className="text-center py-8"><Loader2 className="w-6 h-6 animate-spin mx-auto text-navy" /></div> : (
        <div className="grid md:grid-cols-2 gap-4">
          {items.map(p => {
            const total = p.total_votes || p.options.reduce((s, o) => s + o.votes, 0) || 1
            return (
              <Card key={p.id} className="border-navy/10">
                <CardHeader>
                  <CardTitle className="text-navy text-base">{p.question}</CardTitle>
                  <CardDescription>{p.total_votes || total} votes · {p.constituency}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {p.options.map(o => {
                    const pct = Math.round((o.votes / total) * 100)
                    return (
                      <button key={o.id} disabled={voting === p.id + o.id} onClick={() => vote(p.id, o.id)} className="w-full text-left relative group">
                        <div className="absolute inset-0 bg-navy/10 rounded-md" style={{ width: `${pct}%` }} />
                        <div className="relative p-2 flex items-center justify-between text-sm">
                          <span className="flex items-center gap-2"><Vote className="w-3.5 h-3.5" /> {o.label}</span>
                          <span className="font-bold text-navy">{pct}%</span>
                        </div>
                      </button>
                    )
                  })}
                </CardContent>
              </Card>
            )
          })}
          {items.length === 0 && <div className="col-span-2 text-center text-slate-500 p-6">No polls yet</div>}
        </div>
      )}
    </div>
  )
}
