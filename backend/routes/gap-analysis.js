import { getCollection } from '@/backend/db/mongo'
import { llmJSON } from '@/backend/llm/llm'
import { json } from '@/backend/utils/response'

// #10 Infrastructure Gap Analysis — compare current state (from complaints) vs Indian benchmarks.
export async function gapAnalysis(req) {
  const url = new URL(req.url)
  const constituency = url.searchParams.get('constituency') || 'North Mumbai'
  const col = await getCollection('complaints')
  const cats = await col.aggregate([
    { $match: { constituency } },
    { $group: { _id: '$analysis.category', count: { $sum: 1 }, critical: { $sum: { $cond: [{ $eq: ['$analysis.urgency.level', 'critical'] }, 1, 0] } } } },
    { $sort: { count: -1 } },
  ]).toArray()
  const total = cats.reduce((s, c) => s + c.count, 0)

  const system = 'You benchmark Indian constituency infrastructure vs national standards. Return STRICT JSON only.'
  const user = `Constituency: ${constituency}\nCategory-wise complaint volume:\n${JSON.stringify(cats)}\nTotal complaints: ${total}\n\nReturn JSON: { "gaps": [{ "sector": string, "benchmark": string, "current": string, "gap_pct": number, "severity": "high"|"medium"|"low", "recommendation": string, "est_investment_cr": number }] (6-8 items covering roads, water, sanitation, healthcare, education, electricity, safety, housing), "overall_grade": "A"|"B"|"C"|"D"|"F", "summary": string }`
  const out = await llmJSON({ system, user })
  return json(out)
}
