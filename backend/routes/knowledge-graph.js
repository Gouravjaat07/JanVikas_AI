import { getCollection } from '@/backend/db/mongo'
import { llmJSON } from '@/backend/llm/llm'
import { json } from '@/backend/utils/response'

// #9 Knowledge Graph — graph relating complaint categories to schemes/depts/beneficiaries.
export async function knowledgeGraph() {
  const col = await getCollection('complaints')
  const cats = await col.aggregate([
    { $group: { _id: '$analysis.category', count: { $sum: 1 }, depts: { $addToSet: '$analysis.department' } } },
    { $sort: { count: -1 } }, { $limit: 8 },
  ]).toArray()

  const system = 'You build knowledge graphs linking Indian civic issues to government schemes and departments. Return STRICT JSON only.'
  const user = `Complaint categories with counts and detected departments:\n${JSON.stringify(cats)}\n\nReturn JSON: { "nodes": [{ "id": string, "label": string, "type": "category"|"department"|"scheme"|"beneficiary", "size": number 1..10 }], "edges": [{ "source": string, "target": string, "relation": string, "weight": number 1..10 }], "insights": string[] }\nUse well-known Indian schemes (PM Awas Yojana, Jal Jeevan Mission, Swachh Bharat, PMGSY, PM-JAY, Ujjwala, Ayushman Bharat, Digital India, Smart Cities, PM Gati Shakti). Keep total nodes <= 25.`
  const out = await llmJSON({ system, user })
  return json({ ...out, source_counts: cats })
}
