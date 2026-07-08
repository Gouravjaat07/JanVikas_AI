import { llmJSON } from '@/backend/llm/llm'
import { json } from '@/backend/utils/response'

// AI Debate Mode - compare two projects
export async function debate(req) {
  const { projectA, projectB } = await req.json()
  const system = 'You are an impartial policy analyst for Indian MPs.'
  const user = `Compare these two proposed constituency projects and return STRICT JSON:\nProject A: ${JSON.stringify(projectA)}\nProject B: ${JSON.stringify(projectB)}\n\nJSON schema: { "a": { "cost": string, "beneficiaries": string, "timeline": string, "roi": string, "social_impact": string, "confidence": number, "pros": string[], "cons": string[] }, "b": { same fields }, "recommendation": string, "winner": "A"|"B"|"tie", "reasoning": string }`
  const result = await llmJSON({ system, user })
  return json(result)
}
