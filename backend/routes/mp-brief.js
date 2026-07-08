import { getCollection } from '@/backend/db/mongo'
import { llmJSON } from '@/backend/llm/llm'
import { json } from '@/backend/utils/response'

// AI meeting brief generator
export async function generateBrief(req) {
  const { constituency = 'all' } = await req.json().catch(() => ({}))
  const col = await getCollection('complaints')
  const filter = constituency && constituency !== 'all' ? { constituency } : {}
  const items = await col.find(filter, { projection: { image_thumb: 0, image_base64: 0 } }).sort({ created_at: -1 }).limit(100).toArray()
  const compact = items.map(c => ({ cat: c.analysis?.category, u: c.analysis?.urgency?.level, s: c.analysis?.summary, cluster: c.analysis?.cluster_key }))

  const system = 'You are the Chief of Staff for an Indian MP. Draft a professional executive briefing.'
  const user = `Prepare a concise MP Meeting Brief for ${constituency === 'all' ? 'the constituency' : constituency} based on ${items.length} recent citizen complaints.\n\nData: ${JSON.stringify(compact).slice(0, 15000)}\n\nReturn JSON: { "title": string, "executive_summary": string (3-4 sentences), "top_priorities": [{"priority": string, "rationale": string, "suggested_action": string}] (top 5), "budget_note": string, "political_talking_points": string[] (5), "data_snapshot": string }`
  const brief = await llmJSON({ system, user })
  return json(brief)
}
