import { llmJSON } from '@/backend/llm/llm'
import { json, err } from '@/backend/utils/response'

// #25 Document Analysis: paste text (or extracted PDF text), LLM returns budget/timeline/risks/etc.
export async function documentAnalysis(req) {
  const { text, filename } = await req.json()
  if (!text) return err('text required', 400)
  const system = 'You analyse Indian government documents/tenders/RFPs/DPRs. Return STRICT JSON only.'
  const user = `Filename: ${filename || 'unknown.pdf'}\nDocument text:\n${String(text).slice(0, 18000)}\n\nReturn JSON: { "doc_type": string, "summary": string, "budget_cr": number|null, "budget_breakdown": [{ "head": string, "amount_cr": number }], "timeline": [{ "milestone": string, "date": string }], "stakeholders": string[], "risks": [{ "risk": string, "severity": "high"|"medium"|"low" }], "compliance_flags": string[], "key_clauses": string[], "red_flags": string[], "opportunities": string[] }`
  const out = await llmJSON({ system, user })
  return json(out)
}
