import { v4 as uuidv4 } from 'uuid'
import { getCollection } from '@/backend/db/mongo'
import { llmJSON, ANALYSIS_SYSTEM_PROMPT } from '@/backend/llm/llm'
import { json } from '@/backend/utils/response'

// Seed sample complaints for demo
export async function seed() {
  const col = await getCollection('complaints')
  const existing = await col.countDocuments({})
  if (existing > 0) return json({ ok: true, already: existing })

  const samples = [
    { text: 'Bade bade potholes hain SV Road pe, gaadi chalana khatarnak ho gaya hai. 3 din se koi kaam nahi hua.', constituency: 'North Mumbai', location: { address: 'SV Road, Andheri West' } },
    { text: 'No water supply for the past 4 days in Sector 12. Elderly and children suffering badly.', constituency: 'North Mumbai', location: { address: 'Sector 12, Malad' } },
    { text: 'Open sewage drain overflowing near school. Children walk through this daily. Municipal corporation not responding.', constituency: 'North Mumbai', location: { address: 'Near St. Xaviers School, Borivali' } },
    { text: 'Street lights not working on entire lane for 2 weeks. Unsafe for women returning home late.', constituency: 'North Mumbai', location: { address: 'Link Road, Kandivali' } },
    { text: 'Garbage not collected for a week. Stray dogs everywhere. Serious health hazard.', constituency: 'North Mumbai', location: { address: 'JVPD Scheme, Juhu' } },
    { text: 'PHC has no doctor since last month. People traveling 15 km for basic checkup.', constituency: 'North Mumbai', location: { address: 'Gorai Village' } },
    { text: 'Power cuts of 6+ hours daily during peak hours. Businesses shutting down.', constituency: 'North Mumbai', location: { address: 'Malad Industrial Area' } },
    { text: 'Government school building has cracks, dangerous for kids. Roof leaks during rain.', constituency: 'North Mumbai', location: { address: 'Municipal School, Dahisar' } },
    { text: 'Waterlogging every monsoon at underpass. Two people died last year. No drainage plan.', constituency: 'North Mumbai', location: { address: 'Andheri Subway' } },
    { text: 'Illegal encroachment blocking footpath. Elderly citizens forced onto road. Complaint ignored.', constituency: 'North Mumbai', location: { address: 'Linking Road, Bandra' } },
  ]

  const results = []
  for (const s of samples) {
    try {
      const analysis = await llmJSON({
        system: ANALYSIS_SYSTEM_PROMPT,
        user: `Complaint by citizen: "${s.text}"\nLocation: ${s.location.address}\nConstituency: ${s.constituency}\nSource: text\nAnalyse now.`,
      })
      const doc = {
        _id: uuidv4(), id: uuidv4(), text: s.text, image_thumb: null, image_base64: false,
        location: s.location, language: analysis.detected_language || 'English', source: 'text',
        citizen_name: 'Verified Citizen', constituency: s.constituency, status: 'submitted',
        status_timeline: [{ status: 'submitted', at: new Date().toISOString(), note: 'Received' }],
        analysis, created_at: new Date(Date.now() - Math.random() * 7 * 24 * 3600 * 1000).toISOString(),
        updated_at: new Date().toISOString(),
      }
      await col.insertOne(doc)
      results.push({ ok: true, category: analysis.category, urgency: analysis.urgency?.level })
    } catch (e) {
      results.push({ ok: false, err: e.message })
    }
  }
  return json({ seeded: results.length, results })
}
