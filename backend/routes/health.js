import { json } from '@/backend/utils/response'

export async function health() {
  return json({ ok: true, service: 'JanVikas AI', ts: new Date().toISOString() })
}
