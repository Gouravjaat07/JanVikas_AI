'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { ShieldCheck, MapPin, Mic, Camera, Send, Loader2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { AnalysisCard } from '@/frontend/shared/AnalysisCard'
import { CONSTITUENCIES } from '@/frontend/shared/constants'

export function Submit({ setView, onSubmitted }) {
  const [text, setText] = useState('')
  const [imageB64, setImageB64] = useState(null)
  const [imgPreview, setImgPreview] = useState(null)
  const [address, setAddress] = useState('')
  const [constituency, setConstituency] = useState('North Mumbai')
  const [name, setName] = useState('')
  const [mobile, setMobile] = useState('')
  const [loading, setLoading] = useState(false)
  const [listening, setListening] = useState(false)
  const [result, setResult] = useState(null)

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) { toast.error('Voice not supported in this browser'); return }
    const r = new SR()
    r.lang = 'en-IN'; r.continuous = false; r.interimResults = true
    r.onstart = () => setListening(true)
    r.onerror = () => { setListening(false); toast.error('Voice input failed') }
    r.onend = () => setListening(false)
    r.onresult = (e) => setText(Array.from(e.results).map(x => x[0].transcript).join(' '))
    r.start()
  }

  const captureImage = (e) => {
    const f = e.target.files?.[0]; if (!f) return
    if (f.size > 5 * 1024 * 1024) { toast.error('Max 5MB'); return }
    const reader = new FileReader()
    reader.onload = () => { const url = reader.result; setImgPreview(url); setImageB64(url.split(',')[1]) }
    reader.readAsDataURL(f)
  }

  const getLocation = () => {
    if (!navigator.geolocation) { toast.error('Geolocation unsupported'); return }
    navigator.geolocation.getCurrentPosition(pos => {
      setAddress(`Lat ${pos.coords.latitude.toFixed(4)}, Lng ${pos.coords.longitude.toFixed(4)}`)
      toast.success('Location captured')
    }, () => toast.error('Location denied'))
  }

  const submit = async () => {
    if (!text.trim()) { toast.error('Please describe the issue'); return }
    setLoading(true); setResult(null)
    try {
      const res = await fetch('/api/complaints', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, image_base64: imageB64, location: { address }, constituency, citizen_name: name || 'Anonymous', citizen_mobile: mobile, source: imageB64 ? 'text+image' : 'text' })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed')
      setResult(data)
      toast.success('Complaint submitted & analysed!')
      onSubmitted?.()
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="container py-10 max-w-5xl">
      <div className="mb-6">
        <div className="text-xs uppercase tracking-widest text-saffron font-semibold">Citizen Module</div>
        <h1 className="text-3xl md:text-4xl font-bold text-navy mt-1">Submit a Complaint</h1>
        <p className="text-muted-foreground mt-1">Describe the issue in any Indian language. Our AI will categorise, prioritise, and route it automatically.</p>
      </div>
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="md:col-span-2 border-navy/10">
          <CardHeader><CardTitle className="text-navy">Describe the Issue</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><label className="text-sm font-medium">What is the problem?</label>
              <div className="relative mt-1.5">
                <Textarea value={text} onChange={e => setText(e.target.value)} rows={5} placeholder="e.g. Bade potholes on SV Road for 3 weeks. Accidents happening. कोई सुनवाई नहीं हो रही।" />
                <Button size="sm" variant="outline" onClick={startVoice} className={`absolute right-2 bottom-2 ${listening ? 'border-red-500 text-red-500 animate-pulse-slow' : ''}`}>
                  <Mic className="w-4 h-4 mr-1" /> {listening ? 'Listening...' : 'Voice'}
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-sm font-medium">Attach Photo (optional)</label>
                <div className="flex items-center gap-2 mt-1.5">
                  <label className="cursor-pointer border rounded-md px-3 py-2 text-sm flex items-center gap-2 hover:bg-navy/5">
                    <Camera className="w-4 h-4" /> {imageB64 ? 'Change' : 'Upload'}
                    <input type="file" accept="image/*" capture="environment" className="hidden" onChange={captureImage} />
                  </label>
                  {imgPreview && <img src={imgPreview} alt="preview" className="w-14 h-14 object-cover rounded border" />}
                </div>
              </div>
              <div><label className="text-sm font-medium">Location</label>
                <div className="flex gap-2 mt-1.5">
                  <Input value={address} onChange={e => setAddress(e.target.value)} placeholder="Landmark, area, pincode" />
                  <Button variant="outline" size="icon" onClick={getLocation}><MapPin className="w-4 h-4" /></Button>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div><label className="text-sm font-medium">Constituency</label>
                <Select value={constituency} onValueChange={setConstituency}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>{CONSTITUENCIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select></div>
              <div><label className="text-sm font-medium">Name (optional)</label><Input className="mt-1.5" value={name} onChange={e => setName(e.target.value)} placeholder="Anonymous OK" /></div>
              <div><label className="text-sm font-medium">Mobile (optional)</label><Input className="mt-1.5" value={mobile} onChange={e => setMobile(e.target.value)} placeholder="For SMS updates" /></div>
            </div>
            <Button onClick={submit} disabled={loading} className="w-full bg-navy hover:bg-navy-900 h-11 text-base">
              {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> AI analysing...</> : <><Send className="w-4 h-4 mr-2" /> Submit & Analyse</>}
            </Button>
          </CardContent>
        </Card>
        <div className="space-y-4">
          <Card className="bg-navy text-white border-none"><CardContent className="p-5">
            <div className="flex items-center gap-2 mb-2"><ShieldCheck className="w-5 h-5 text-saffron" /><div className="font-semibold">Guaranteed Response</div></div>
            <p className="text-sm text-white/85">Every complaint is analysed by AI within seconds and routed to the correct department. Track it live.</p>
          </CardContent></Card>
          <Card><CardContent className="p-5">
            <div className="font-semibold text-navy mb-2">Tips</div>
            <ul className="text-sm text-slate-600 space-y-1.5"><li>• Include a landmark or pincode</li><li>• Photo evidence boosts trust score</li><li>• Voice input supports Hindi, Marathi, etc.</li><li>• Mention how long the issue has persisted</li></ul>
          </CardContent></Card>
        </div>
      </div>
      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-8">
            <AnalysisCard analysis={result.analysis} complaint={result.complaint} onGoTrack={() => setView('track')} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
