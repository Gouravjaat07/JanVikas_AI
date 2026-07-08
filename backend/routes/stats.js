import { getCollection } from '@/backend/db/mongo'
import { json } from '@/backend/utils/response'

export async function stats() {
  const col = await getCollection('complaints')
  const [total, byCategory, byUrgency, byStatus, bySentiment, recent] = await Promise.all([
    col.countDocuments({}),
    col.aggregate([{ $group: { _id: '$analysis.category', count: { $sum: 1 } } }, { $sort: { count: -1 } }]).toArray(),
    col.aggregate([{ $group: { _id: '$analysis.urgency.level', count: { $sum: 1 } } }]).toArray(),
    col.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]).toArray(),
    col.aggregate([{ $group: { _id: '$analysis.sentiment.label', count: { $sum: 1 } } }]).toArray(),
    col.find({}, { projection: { image_thumb: 0 } }).sort({ created_at: -1 }).limit(20).toArray(),
  ])

  const clusters = await col.aggregate([
    { $match: { 'analysis.cluster_key': { $exists: true, $ne: null } } },
    { $group: { _id: '$analysis.cluster_key', count: { $sum: 1 }, category: { $first: '$analysis.category' }, sample: { $first: '$analysis.summary' } } },
    { $sort: { count: -1 } }, { $limit: 10 },
  ]).toArray()

  const critical = byUrgency.find(x => x._id === 'critical')?.count || 0
  const high = byUrgency.find(x => x._id === 'high')?.count || 0
  const resolved = byStatus.find(x => x._id === 'resolved')?.count || 0
  const healthScore = total === 0 ? 82 : Math.max(0, Math.min(100, Math.round(100 - (critical * 8 + high * 3) + (resolved / Math.max(total, 1)) * 20)))

  return json({ total, byCategory, byUrgency, byStatus, bySentiment, clusters, recent, healthScore })
}
