import { getCollection } from '@/backend/db/mongo'
import { llmJSON } from '@/backend/llm/llm'
import { json, err } from '@/backend/utils/response'

// #20 Development Planner: allocate a budget across candidate projects.
export async function planner(req) {
  const { budget_cr, constituency = 'North Mumbai', priorities = {} } = await req.json()
  if (!budget_cr) return err('budget_cr required', 400)
  const col = await getCollection('complaints')
  const items = await col.find({ constituency }, { projection: { image_thumb: 0, image_base64: 0 } }).sort({ created_at: -1 }).limit(120).toArray()
  const compact = items.map(c => ({ cat: c.analysis?.category, u: c.analysis?.urgency?.level, s: c.analysis?.summary }))
  const system = 'You are a budget-optimisation AI for Indian MPs. Return STRICT JSON only.'
  const user = `Allocate a total budget of ₹${budget_cr} Cr across development projects for ${constituency}.\nCitizen priorities weights: ${JSON.stringify(priorities)}.\nEvidence: ${JSON.stringify(compact).slice(0, 12000)}\n\nReturn JSON: { "allocations": [{ "project": string, "category": string, "allocated_cr": number, "pct": number, "expected_impact": string, "beneficiaries": string }] (5-7 items, sum(allocated_cr)==${budget_cr}), "health_score_delta": number, "rationale": string, "tradeoffs": string[] }`
  const out = await llmJSON({ system, user })
  return json(out)
}
