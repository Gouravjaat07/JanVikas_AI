import { getCollection } from '@/backend/db/mongo'
import { llmJSON } from '@/backend/llm/llm'
import { json } from '@/backend/utils/response'

// #14 Recommendation Engine: propose ranked development projects for the constituency.
export async function recommendations(req) {
  const url = new URL(req.url)
  const constituency = url.searchParams.get('constituency') || 'North Mumbai'
  const col = await getCollection('complaints')
  const items = await col.find({ constituency }, { projection: { image_thumb: 0, image_base64: 0 } }).sort({ created_at: -1 }).limit(150).toArray()
  const compact = items.map(c => ({ cat: c.analysis?.category, u: c.analysis?.urgency?.level, s: c.analysis?.summary, cluster: c.analysis?.cluster_key, loc: c.location?.address }))
  const system = 'You are an Indian MP development advisor. Return STRICT JSON only.'
  const user = `Based on ${items.length} recent citizen complaints in ${constituency}, recommend 6 development projects.\nData: ${JSON.stringify(compact).slice(0, 14000)}\n\nReturn JSON: { "projects": [{ "name": string, "category": string, "est_cost_cr": number, "beneficiaries": string, "timeline_months": number, "impact_score": number 0..100, "confidence": number 0..1, "why": string, "related_complaints_count": number }] (6, sorted by impact_score desc), "summary": string }`
  const out = await llmJSON({ system, user })
  return json(out)
}
