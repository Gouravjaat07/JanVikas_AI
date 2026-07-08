import { getCollection } from '@/backend/db/mongo'
import { json } from '@/backend/utils/response'

// #11 Demand Heatmap + #30 Digital Twin
// Returns real lat/lng points around Mumbai for rendering on OpenStreetMap tiles.

// Known Mumbai landmarks so seeded addresses show up in sensible neighbourhoods.
const KNOWN = {
  'sv road': [19.1367, 72.8269],
  'andheri': [19.1197, 72.8464],
  'malad': [19.1868, 72.8489],
  'borivali': [19.2307, 72.8567],
  'kandivali': [19.2034, 72.8496],
  'juhu': [19.0883, 72.8266],
  'gorai': [19.2467, 72.7961],
  'dahisar': [19.2571, 72.8600],
  'bandra': [19.0596, 72.8295],
  'sector 12': [19.1900, 72.8500],
  'linking road': [19.0619, 72.8330],
  'link road': [19.2010, 72.8500],
  'subway': [19.1136, 72.8464],
  'jvpd': [19.1180, 72.8290],
}

const MUMBAI_CENTER = [19.15, 72.85]
const BBOX_LAT = 0.12   // roughly \u00b112km N-S
const BBOX_LNG = 0.08   // roughly \u00b19km E-W

function hash(s) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

function addressToLatLng(addr) {
  const key = String(addr || '').toLowerCase()
  for (const k of Object.keys(KNOWN)) {
    if (key.includes(k)) {
      const [lat, lng] = KNOWN[k]
      // small deterministic jitter so multiple complaints at same landmark don't stack
      const j1 = ((hash(key) % 1000) / 1000 - 0.5) * 0.008
      const j2 = ((hash(key + '::y') % 1000) / 1000 - 0.5) * 0.008
      return [lat + j1, lng + j2]
    }
  }
  // Fallback: deterministic scatter around Mumbai centre
  const h1 = (hash(key) % 10000) / 10000 - 0.5
  const h2 = (hash(key + '::y') % 10000) / 10000 - 0.5
  return [MUMBAI_CENTER[0] + h1 * BBOX_LAT, MUMBAI_CENTER[1] + h2 * BBOX_LNG]
}

export async function heatmap() {
  const col = await getCollection('complaints')
  const items = await col.find({}, { projection: { image_thumb: 0, image_base64: 0 } }).sort({ created_at: -1 }).limit(500).toArray()

  const points = items.map(c => {
    const addr = c.location?.address || c.constituency || 'North Mumbai'
    const [lat, lng] = addressToLatLng(addr)
    return {
      id: c.id, lat, lng,
      urgency: c.analysis?.urgency?.level || 'medium',
      category: c.analysis?.category || 'Other',
      summary: c.analysis?.summary || c.text?.slice(0, 100),
      address: addr,
      status: c.status,
    }
  })

  // Density cells (0.02 lat/lng buckets) for the heat layer.
  const density = {}
  points.forEach(p => {
    const key = `${(Math.floor(p.lat * 50) / 50).toFixed(2)}:${(Math.floor(p.lng * 50) / 50).toFixed(2)}`
    density[key] = density[key] || { lat: Math.floor(p.lat * 50) / 50 + 0.01, lng: Math.floor(p.lng * 50) / 50 + 0.01, count: 0 }
    density[key].count += 1
  })
  const cells = Object.values(density)

  return json({ points, cells, count: points.length, center: MUMBAI_CENTER })
}
