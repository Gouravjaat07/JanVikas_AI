import { getCollection } from '@/backend/db/mongo'
import { llmJSON } from '@/backend/llm/llm'
import { json, err } from '@/backend/utils/response'

// #5 Duplicate Detection: return complaints that are semantically similar to the given text/location.
export async function duplicateCheck(req) {
  const { text, location } = await req.json()
  if (!text) return err('text required', 400)
  const col = await getCollection('complaints')
  const items = await col.find({}, { projection: { image_thumb: 0, image_base64: 0 } }).sort({ created_at: -1 }).limit(100).toArray()
  const compact = items.map(c => ({ id: c.id, summary: c.analysis?.summary || c.text?.slice(0, 120), category: c.analysis?.category, location: c.location?.address, cluster: c.analysis?.cluster_key }))
  const system = 'You detect duplicate/similar civic complaints. Return STRICT JSON.'
  const user = `New complaint: "${text}"\nLocation: ${location?.address || 'unknown'}\n\nCandidates (${compact.length}):\n${JSON.stringify(compact).slice(0, 15000)}\n\nReturn JSON: { "duplicates": [{ "id": string, "similarity": number 0..1, "reason": string }] (top 5, only if similarity>=0.55), "is_duplicate": boolean, "verdict": string }`
  const out = await llmJSON({ system, user })
  return json(out)
}
