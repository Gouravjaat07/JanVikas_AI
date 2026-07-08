import { getCollection } from '@/backend/db/mongo'
import { json } from '@/backend/utils/response'

// #28 Notifications & Alerts — derived from live complaint data.
export async function notifications() {
  const col = await getCollection('complaints')
  const critical = await col.find({ 'analysis.urgency.level': 'critical' }, { projection: { image_thumb: 0 } }).sort({ created_at: -1 }).limit(6).toArray()
  const resolved = await col.find({ status: 'resolved' }, { projection: { image_thumb: 0 } }).sort({ updated_at: -1 }).limit(3).toArray()
  const inProgress = await col.find({ status: 'in_progress' }, { projection: { image_thumb: 0 } }).sort({ updated_at: -1 }).limit(3).toArray()

  const items = [
    ...critical.map(c => ({
      id: c.id + ':crit', kind: 'critical', title: 'Critical issue reported', body: c.analysis?.summary || c.text?.slice(0, 100),
      meta: c.location?.address, at: c.created_at,
    })),
    ...inProgress.map(c => ({
      id: c.id + ':prog', kind: 'in_progress', title: 'Complaint being worked on',
      body: c.analysis?.summary || c.text?.slice(0, 100), meta: c.location?.address, at: c.updated_at,
    })),
    ...resolved.map(c => ({
      id: c.id + ':res', kind: 'resolved', title: 'Complaint resolved',
      body: c.analysis?.summary || c.text?.slice(0, 100), meta: c.location?.address, at: c.updated_at,
    })),
  ].sort((a, b) => (b.at || '').localeCompare(a.at || ''))

  return json({ items, unread: critical.length + inProgress.length })
}
