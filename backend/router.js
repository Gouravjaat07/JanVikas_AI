// Central router that dispatches HTTP requests to the appropriate route handler.

import { err } from '@/backend/utils/response'
import { health } from '@/backend/routes/health'
import { submitComplaint, listComplaints, getComplaint, updateStatus } from '@/backend/routes/complaints'
import { stats } from '@/backend/routes/stats'
import { nlSearch } from '@/backend/routes/nl-search'
import { generateBrief } from '@/backend/routes/mp-brief'
import { debate } from '@/backend/routes/debate'
import { seed } from '@/backend/routes/seed'
import { duplicateCheck } from '@/backend/routes/duplicate-check'
import { recommendations } from '@/backend/routes/recommendations'
import { planner } from '@/backend/routes/planner'
import { impactPrediction } from '@/backend/routes/impact-prediction'
import { dpr } from '@/backend/routes/dpr'
import { documentAnalysis } from '@/backend/routes/document-analysis'
import { listPolls, createPoll, votePoll, seedPolls } from '@/backend/routes/polls'
import { notifications } from '@/backend/routes/notifications'
import { knowledgeGraph } from '@/backend/routes/knowledge-graph'
import { gapAnalysis } from '@/backend/routes/gap-analysis'
import { heatmap } from '@/backend/routes/heatmap'

export async function route(req, method, path) {
  const segs = path.filter(Boolean)

  if (segs.length === 0) return health()
  if (segs[0] === 'health') return health()
  if (segs[0] === 'seed' && method === 'POST') return seed()

  if (segs[0] === 'stats' && method === 'GET') return stats()
  if (segs[0] === 'nl-search' && method === 'POST') return nlSearch(req)
  if (segs[0] === 'mp-brief' && method === 'POST') return generateBrief(req)
  if (segs[0] === 'debate' && method === 'POST') return debate(req)

  if (segs[0] === 'duplicate-check' && method === 'POST') return duplicateCheck(req)
  if (segs[0] === 'recommendations' && method === 'GET') return recommendations(req)
  if (segs[0] === 'planner' && method === 'POST') return planner(req)
  if (segs[0] === 'impact-prediction' && method === 'POST') return impactPrediction(req)
  if (segs[0] === 'dpr' && method === 'POST') return dpr(req)
  if (segs[0] === 'document-analysis' && method === 'POST') return documentAnalysis(req)
  if (segs[0] === 'notifications' && method === 'GET') return notifications()
  if (segs[0] === 'knowledge-graph' && method === 'GET') return knowledgeGraph()
  if (segs[0] === 'gap-analysis' && method === 'GET') return gapAnalysis(req)
  if (segs[0] === 'heatmap' && method === 'GET') return heatmap()

  if (segs[0] === 'polls') {
    if (segs.length === 1) {
      if (method === 'GET') return listPolls()
      if (method === 'POST') return createPoll(req)
    } else if (segs.length === 2 && segs[1] === 'seed' && method === 'POST') return seedPolls()
    else if (segs.length === 3 && segs[2] === 'vote' && method === 'POST') return votePoll(req, segs[1])
  }

  if (segs[0] === 'complaints') {
    if (segs.length === 1) {
      if (method === 'POST') return submitComplaint(req)
      if (method === 'GET') return listComplaints(req)
    } else if (segs.length === 2) {
      const id = segs[1]
      if (method === 'GET') return getComplaint(id)
    } else if (segs.length === 3 && segs[2] === 'status' && method === 'PATCH') {
      return updateStatus(req, segs[1])
    }
  }
  return err('Not found', 404)
}
