'use client'

// Top-level view switcher. This is the actual root component of the SPA.
// The Next.js required entry-point (/app/app/page.js) is a thin shim that
// simply renders <App />.

import { useEffect, useState, useCallback } from 'react'
import { Header } from '@/frontend/shared/Header'
import { Footer } from '@/frontend/shared/Footer'
import { Home } from '@/frontend/home-page/Home'
import { Submit } from '@/frontend/submit-complaint-page/Submit'
import { Track } from '@/frontend/my-complaints-page/Track'
import { MPDashboard } from '@/frontend/mp-dashboard-page/MPDashboard'
import { Transparency } from '@/frontend/transparency-page/Transparency'
import { Debate } from '@/frontend/debate-page/Debate'
import { Polls } from '@/frontend/polls-page/Polls'
import { Notifications } from '@/frontend/notifications-page/Notifications'
import { DPR } from '@/frontend/dpr-generator-page/DPR'
import { DocumentAnalysis } from '@/frontend/document-analysis-page/DocumentAnalysis'
import { ImpactPrediction } from '@/frontend/impact-prediction-page/ImpactPrediction'
import { GapAnalysis } from '@/frontend/gap-analysis-page/GapAnalysis'
import { KnowledgeGraph } from '@/frontend/knowledge-graph-page/KnowledgeGraph'
import { Planner } from '@/frontend/planner-page/Planner'
import { Heatmap } from '@/frontend/heatmap-page/Heatmap'
import { Recommendations } from '@/frontend/recommendations-page/Recommendations'

export default function App() {
  const [view, setView] = useState('home')
  const [role, setRole] = useState('citizen')
  const [complaints, setComplaints] = useState([])
  const [stats, setStats] = useState(null)

  const load = useCallback(async () => {
    try {
      const [c, s] = await Promise.all([
        fetch('/api/complaints?limit=200').then(r => r.json()),
        fetch('/api/stats').then(r => r.json()),
      ])
      setComplaints(c.items || [])
      setStats(s)
    } catch (e) { console.error(e) }
  }, [])

  useEffect(() => { load() }, [load])

  return (
    <div className="min-h-screen bg-white">
      <Header view={view} setView={setView} role={role} setRole={setRole} />
      <main>
        {view === 'home' && <Home setView={setView} stats={stats} />}
        {view === 'submit' && <Submit setView={setView} onSubmitted={load} />}
        {view === 'track' && <Track complaints={complaints} />}
        {view === 'mp' && <MPDashboard stats={stats} complaints={complaints} reload={load} />}
        {view === 'transparency' && <Transparency stats={stats} complaints={complaints} />}
        {view === 'debate' && <Debate />}
        {view === 'polls' && <Polls />}
        {view === 'notifications' && <Notifications />}
        {view === 'dpr' && <DPR />}
        {view === 'doc' && <DocumentAnalysis />}
        {view === 'impact' && <ImpactPrediction />}
        {view === 'gap' && <GapAnalysis />}
        {view === 'graph' && <KnowledgeGraph />}
        {view === 'planner' && <Planner />}
        {view === 'heatmap' && <Heatmap />}
        {view === 'recommendations' && <Recommendations />}
      </main>
      <Footer />
    </div>
  )
}
