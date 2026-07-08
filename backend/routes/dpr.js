import { getCollection } from '@/backend/db/mongo'
import { llmJSON } from '@/backend/llm/llm'
import { json } from '@/backend/utils/response'

// #24 One-Click DPR (Detailed Project Report) Generator
export async function dpr(req) {
  const { project_name, category, constituency = 'North Mumbai', budget_cr = 50 } = await req.json().catch(() => ({}))
  const col = await getCollection('complaints')
  const items = await col.find({ constituency, ...(category ? { 'analysis.category': category } : {}) }, { projection: { image_thumb: 0, image_base64: 0 } }).sort({ created_at: -1 }).limit(60).toArray()
  const compact = items.map(c => ({ s: c.analysis?.summary, u: c.analysis?.urgency?.level, loc: c.location?.address }))
  const system = 'You draft Indian government DPRs (Detailed Project Reports). Return STRICT JSON only.'
  const user = `Draft a DPR.\nProject: ${project_name || 'Auto: derive from evidence'}\nCategory: ${category || 'auto'}\nConstituency: ${constituency}\nBudget: ₹${budget_cr} Cr\nEvidence: ${JSON.stringify(compact).slice(0, 10000)}\n\nReturn JSON: { "title": string, "executive_summary": string, "background": string, "objectives": string[], "scope": string, "beneficiaries": string, "cost_breakdown": [{ "head": string, "amount_cr": number, "pct": number }], "timeline": [{ "phase": string, "duration_months": number, "deliverable": string }], "risks": [{ "risk": string, "mitigation": string }], "compliance": string[], "impact_kpis": string[], "recommendation": string }`
  const out = await llmJSON({ system, user })
  return json(out)
}
