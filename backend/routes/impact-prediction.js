import { llmJSON } from '@/backend/llm/llm'
import { json, err } from '@/backend/utils/response'

// #21 Project Impact Prediction
export async function impactPrediction(req) {
  const { project } = await req.json()
  if (!project) return err('project required', 400)
  const system = 'You forecast civic-project impact for Indian constituencies. Return STRICT JSON only.'
  const user = `Project: ${JSON.stringify(project)}\n\nReturn JSON: { "beneficiaries": { "count": number, "segments": string[] }, "economic_impact_cr": number, "time_to_impact_months": number, "accessibility_score": number 0..100, "env_score": number 0..100, "risk_score": number 0..100, "confidence": number 0..1, "scenarios": [{ "name": "best"|"expected"|"worst", "beneficiaries": number, "cost_overrun_pct": number, "note": string }], "kpis": [{ "name": string, "before": string, "after": string }] }`
  const out = await llmJSON({ system, user })
  return json(out)
}
