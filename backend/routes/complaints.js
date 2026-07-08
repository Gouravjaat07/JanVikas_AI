import { v4 as uuidv4 } from 'uuid'
import { getCollection } from '@/backend/db/mongo'
import { llmJSON, ANALYSIS_SYSTEM_PROMPT } from '@/backend/llm/llm'
import { json, err } from '@/backend/utils/response'

// Submit complaint with AI analysis
export async function submitComplaint(req) {
  const body = await req.json()
  const { text, image_base64, location, language, source = 'text', citizen_name, citizen_mobile, constituency } = body
  if (!text || !text.trim()) return err('Complaint text is required', 400)

  // Call LLM for analysis (multimodal if image)
  let analysis = {}
  try {
    const userPrompt = `Complaint by citizen: "${text}"\nLocation: ${location?.address || 'unknown'}\nConstituency: ${constituency || 'unknown'}\nSource: ${source}\nAnalyse now.`
    analysis = await llmJSON({
      system: ANALYSIS_SYSTEM_PROMPT,
      user: userPrompt,
      image_base64: image_base64 || null,
    })
  } catch (e) {
    analysis = { _error: e.message, category: 'Other', urgency: { level: 'medium', score: 0.5 }, sentiment: { label: 'neutral', score: 0 }, trust_score: 0.5, is_spam: false, tags: [], summary: text.slice(0, 100) }
  }

  const complaint = {
    _id: uuidv4(),
    id: uuidv4(),
    text,
    image_base64: image_base64 ? true : false,
    image_thumb: image_base64 ? `data:image/jpeg;base64,${image_base64.slice(0, 200000)}` : null,
    location: location || null,
    language: language || analysis.detected_language || 'unknown',
    source,
    citizen_name: citizen_name || 'Anonymous',
    citizen_mobile: citizen_mobile || null,
    constituency: constituency || 'North Mumbai',
    status: 'submitted',
    status_timeline: [{ status: 'submitted', at: new Date().toISOString(), note: 'Complaint received' }],
    analysis,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }

  const col = await getCollection('complaints')
  await col.insertOne(complaint)

  const { image_thumb, ...safe } = complaint
  return json({ complaint: { ...safe, has_image: !!image_thumb }, analysis })
}

export async function listComplaints(req) {
  const { searchParams } = new URL(req.url)
  const limit = Math.min(parseInt(searchParams.get('limit') || '100'), 500)
  const category = searchParams.get('category')
  const urgency = searchParams.get('urgency')
  const status = searchParams.get('status')
  const constituency = searchParams.get('constituency')

  const filter = {}
  if (category) filter['analysis.category'] = category
  if (urgency) filter['analysis.urgency.level'] = urgency
  if (status) filter.status = status
  if (constituency) filter.constituency = constituency

  const col = await getCollection('complaints')
  const items = await col.find(filter, { projection: { image_thumb: 0 } })
    .sort({ created_at: -1 }).limit(limit).toArray()
  return json({ items, count: items.length })
}

export async function getComplaint(id) {
  const col = await getCollection('complaints')
  const doc = await col.findOne({ id })
  if (!doc) return err('Not found', 404)
  return json(doc)
}

export async function updateStatus(req, id) {
  const { status, note } = await req.json()
  const col = await getCollection('complaints')
  const doc = await col.findOne({ id })
  if (!doc) return err('Not found', 404)
  const entry = { status, at: new Date().toISOString(), note: note || '' }
  await col.updateOne({ id }, { $set: { status, updated_at: new Date().toISOString() }, $push: { status_timeline: entry } })
  return json({ ok: true })
}
