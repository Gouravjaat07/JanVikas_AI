'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  ShieldCheck, Mic, Send, AlertTriangle, Activity, Sparkles, BrainCircuit, Gauge,
  ArrowRight, Layers, Filter, CheckCircle2, Award, Globe, Eye,
} from 'lucide-react'
import { Stat, SectionHeader } from '@/frontend/shared/Layout'

export function Home({ setView, stats }) {
  return (
    <>
      <section className="relative overflow-hidden gov-gradient text-white">
        <div className="container relative py-12 sm:py-16 md:py-28 px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10 items-center">
          <div>
            <Badge className="bg-saffron text-white hover:bg-saffron border-none mb-3 sm:mb-4 text-xs sm:text-sm">
              <Sparkles className="w-3 h-3 mr-1" /> AI-Powered Governance · 2026
            </Badge>
            <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold leading-tight md:leading-[1.1] mb-4 sm:mb-5 text-shadow-lg">
              Your Voice.<br /><span className="text-saffron">Real Development.</span>
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-white/90 mb-6 sm:mb-8 max-w-lg">
              Submit local issues in any Indian language, by voice, text, or image. Our AI turns citizen feedback into evidence-based decisions for MPs and officials.
            </p>
            <div className="flex flex-col xs:flex-row flex-wrap gap-3">
              <Button size="lg" className="bg-saffron hover:bg-saffron-dark text-white font-semibold w-full xs:w-auto" onClick={() => setView('submit')}>
                <Send className="w-4 h-4 mr-2" /> Submit Complaint
              </Button>
              <Button size="lg" variant="outline" className="border-white text-white bg-white/10 hover:bg-white/20 w-full xs:w-auto" onClick={() => setView('transparency')}>
                <Eye className="w-4 h-4 mr-2" /> Public Dashboard
              </Button>
              <Button size="lg" variant="outline" className="border-white text-white bg-white/10 hover:bg-white/20 w-full xs:w-auto" onClick={() => setView('mp')}>
                <BrainCircuit className="w-4 h-4 mr-2" /> Development Insights
              </Button>
            </div>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-4 sm:gap-6 mt-8 sm:mt-10 pt-5 sm:pt-6 border-t border-white/20">
              <Stat label="Complaints Analysed" value={(stats?.total || 0).toLocaleString()} />
              <Stat label="Resolved" value={stats?.byStatus?.find(x => x._id === 'resolved')?.count || 0} />
              <Stat label="Constituency Health" value={`${stats?.healthScore ?? 82}/100`} />
              <Stat label="Active MPs" value="543" />
            </div>
          </div>
          <div className="relative hidden md:block">
            <img
              src="https://images.unsplash.com/photo-1617889206384-259371f2c511?crop=entropy&cs=srgb&fm=jpg&q=85&w=800"
              alt="Rashtrapati Bhavan"
              className="rounded-2xl shadow-2xl border-4 border-white/20 w-full h-auto object-cover"
              loading="lazy"
            />
            <div className="absolute -bottom-6 -left-6 bg-white text-navy p-4 rounded-xl shadow-xl w-56 lg:w-64">
              <div className="flex items-center gap-2 mb-1"><Activity className="w-4 h-4 text-india-green" /><span className="text-xs font-semibold uppercase text-india-green">Live</span></div>
              <div className="text-2xl font-bold">{stats?.total || 0}</div>
              <div className="text-xs text-muted-foreground">issues being analysed now</div>
            </div>
          </div>
        </div>
      </section>

      <section className="container py-10 sm:py-16 px-4 sm:px-6">
        <SectionHeader eyebrow="How JanVikas AI Works" title="From citizen voice to real-world action" />
        <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-4 gap-4 mt-6 sm:mt-8">
          {[
            { icon: Mic, t: '1. Report', d: 'Submit via text, voice, or photo in any Indian language.' },
            { icon: BrainCircuit, t: '2. AI Analyse', d: 'Auto-categorises, scores urgency, detects duplicates & spam.' },
            { icon: Gauge, t: '3. Prioritise', d: 'MPs see AI-ranked priorities with explainable evidence.' },
            { icon: CheckCircle2, t: '4. Resolve', d: 'Track status live. Citizens get updates. Data drives DPRs.' },
          ].map((s, i) => (
            <Card key={i} className="border-navy/10 hover:shadow-lg transition">
              <CardContent className="pt-6">
                <div className="w-11 h-11 rounded-lg bg-navy/10 text-navy flex items-center justify-center mb-3"><s.icon className="w-5 h-5" /></div>
                <div className="font-semibold text-navy mb-1">{s.t}</div>
                <div className="text-sm text-muted-foreground">{s.d}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 py-10 sm:py-16 border-y border-navy/5">
        <div className="container px-4 sm:px-6">
          <SectionHeader eyebrow="AI Analytics Engine" title="Seven layers of intelligence on every complaint" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mt-6 sm:mt-8">
            {[
              { icon: Layers, t: 'Semantic Clustering', d: 'Groups similar issues to spot systemic problems.' },
              { icon: Filter, t: 'Duplicate Detection', d: 'De-duplicates using text + image similarity.' },
              { icon: ShieldCheck, t: 'Spam Detection', d: 'Trust score with fraud markers.' },
              { icon: Activity, t: 'Sentiment Analysis', d: 'Anger, urgency, hope — measured.' },
              { icon: AlertTriangle, t: 'Urgency Detection', d: 'Ambulance stuck? → Critical priority.' },
              { icon: Award, t: 'Trust Score', d: 'Credibility from evidence & specificity.' },
              { icon: BrainCircuit, t: 'Explainable AI', d: 'Every decision — with reasoning.' },
              { icon: Globe, t: 'Multilingual', d: 'Hindi, Marathi, Tamil — auto-translated.' },
            ].map((s, i) => (
              <Card key={i} className="hover:border-saffron transition">
                <CardContent className="pt-5 px-4 sm:px-6">
                  <s.icon className="w-6 h-6 text-saffron mb-2" />
                  <div className="font-semibold text-navy text-sm">{s.t}</div>
                  <div className="text-xs text-muted-foreground mt-1">{s.d}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="container py-10 sm:py-16 px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
        <Card className="bg-navy text-white border-none">
          <CardContent className="p-6 sm:p-8">
            <Badge className="bg-white/20 text-white border-none mb-3">FOR CITIZENS</Badge>
            <h3 className="text-xl sm:text-2xl font-bold mb-3">Your issue reaches the right desk in seconds</h3>
            <ul className="space-y-2 text-white/85 text-sm">
              <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-saffron shrink-0 mt-0.5" /> No forms — speak, type, or click a photo.</li>
              <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-saffron shrink-0 mt-0.5" /> Auto-routed to correct department.</li>
              <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-saffron shrink-0 mt-0.5" /> Live status timeline & SMS updates.</li>
              <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-saffron shrink-0 mt-0.5" /> Anonymous complaints supported.</li>
            </ul>
            <Button className="mt-6 bg-saffron hover:bg-saffron-dark w-full sm:w-auto" onClick={() => setView('submit')}>
              Report an Issue <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
        <Card className="border-navy/10">
          <CardContent className="p-6 sm:p-8">
            <Badge className="bg-india-green/10 text-india-green border-india-green/30 mb-3">FOR MPS & OFFICIALS</Badge>
            <h3 className="text-xl sm:text-2xl font-bold mb-3 text-navy">Constituency Intelligence — one screen</h3>
            <ul className="space-y-2 text-slate-700 text-sm">
              <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-india-green shrink-0 mt-0.5" /> AI-prioritised issues with confidence scores.</li>
              <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-india-green shrink-0 mt-0.5" /> What-If simulator for budget scenarios.</li>
              <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-india-green shrink-0 mt-0.5" /> One-click AI Meeting Brief & DPR draft.</li>
              <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-india-green shrink-0 mt-0.5" /> Natural language search across all data.</li>
            </ul>
            <Button className="mt-6 bg-navy hover:bg-navy-900 w-full sm:w-auto" onClick={() => setView('mp')}>
              Open MP Dashboard <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      </section>

      <section className="bg-navy/95 text-white py-10 sm:py-14">
        <div className="container px-4 sm:px-6">
          <SectionHeader eyebrow="Featured Development Projects" title="Backed by real citizen data" light />
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-6 sm:mt-8">
            {[
              { title: 'Andheri Subway Drainage Upgrade', budget: '₹42 Cr', status: 'In Progress', img: 'https://images.unsplash.com/photo-1715753803757-fe8ab4ffcc0c?crop=entropy&cs=srgb&fm=jpg&q=85&w=600' },
              { title: 'Malad Water Grid Modernisation', budget: '₹128 Cr', status: 'Sanctioned', img: 'https://images.unsplash.com/photo-1709967884183-7ffa9d168508?crop=entropy&cs=srgb&fm=jpg&q=85&w=600' },
              { title: 'North Mumbai Digital PHC Network', budget: '₹67 Cr', status: 'Planning', img: 'https://images.unsplash.com/photo-1600596525163-36b26caa9c89?crop=entropy&cs=srgb&fm=jpg&q=85&w=600' },
            ].map((p, i) => (
              <div key={i} className="rounded-xl overflow-hidden bg-white/5 border border-white/10">
                <img src={p.img} alt="" className="w-full h-36 sm:h-40 object-cover" loading="lazy" />
                <div className="p-4">
                  <div className="text-xs text-saffron uppercase tracking-wider font-semibold">{p.status}</div>
                  <div className="font-semibold mt-1">{p.title}</div>
                  <div className="text-sm text-white/70 mt-1">Sanctioned: {p.budget}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}