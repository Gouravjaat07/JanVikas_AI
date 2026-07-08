import { getCollection } from '@/backend/db/mongo'
import { llmJSON } from '@/backend/llm/llm'
import { json, err } from '@/backend/utils/response'

// Natural language search - LLM converts to filter + returns insights
export async function nlSearch(req) {
  const { query } = await req.json()
  if (!query) return err('query required', 400)

  const col = await getCollection('complaints')
  const all = await col.find({}, { projection: { image_thumb: 0, image_base64: 0 } }).sort({ created_at: -1 }).limit(200).toArray()

  const compact = all.map(c => ({
    id: c.id, category: c.analysis?.category, urgency: c.analysis?.urgency?.level,
    summary: c.analysis?.summary || c.text?.slice(0, 100), location: c.location?.address,
    constituency: c.constituency, tags: c.analysis?.tags, cluster: c.analysis?.cluster_key,
    sentiment: c.analysis?.sentiment?.label, status: c.status,
  }))

  const system = `You are JanVikas AI answering constituency intelligence queries. Given a dataset of citizen complaints and a natural language query, return STRICT JSON: { "answer": string (rich 2-4 sentence answer), "key_findings": string[] (3-6 bullets), "chart": { "type": "bar"|"pie"|"list", "data": [{ "label": string, "value": number }] }, "matched_ids": string[] (up to 20 relevant complaint ids), "recommendations": string[] }`
  const user = `Query: "${query}"\n\nData (${compact.length} complaints):\n${JSON.stringify(compact).slice(0, 25000)}`
  const answer = await llmJSON({ system, user })
  return json({ query, ...answer })
}
