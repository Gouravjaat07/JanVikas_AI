import { v4 as uuidv4 } from 'uuid'
import { getCollection } from '@/backend/db/mongo'
import { json, err } from '@/backend/utils/response'

// #27 Citizen Polls & Surveys
export async function listPolls() {
  const col = await getCollection('polls')
  const items = await col.find({}).sort({ created_at: -1 }).limit(50).toArray()
  return json({ items })
}

export async function createPoll(req) {
  const { question, options, constituency = 'North Mumbai' } = await req.json()
  if (!question || !Array.isArray(options) || options.length < 2) return err('question + 2+ options required', 400)
  const col = await getCollection('polls')
  const poll = {
    _id: uuidv4(), id: uuidv4(), question, constituency,
    options: options.map(o => ({ id: uuidv4(), label: String(o), votes: 0 })),
    total_votes: 0, created_at: new Date().toISOString(),
  }
  await col.insertOne(poll)
  return json(poll)
}

export async function votePoll(req, id) {
  const { option_id } = await req.json()
  const col = await getCollection('polls')
  const poll = await col.findOne({ id })
  if (!poll) return err('Not found', 404)
  const opt = poll.options.find(o => o.id === option_id)
  if (!opt) return err('option not found', 400)
  opt.votes += 1
  poll.total_votes += 1
  await col.updateOne({ id }, { $set: { options: poll.options, total_votes: poll.total_votes } })
  return json(poll)
}

export async function seedPolls() {
  const col = await getCollection('polls')
  if (await col.countDocuments({}) > 0) return json({ ok: true, already: true })
  const now = new Date().toISOString()
  const samples = [
    { question: 'Which infrastructure needs the most urgent investment?', options: ['Roads & Potholes', 'Water Supply', 'Drainage & Sewage', 'Public Transport', 'Street Lighting'] },
    { question: 'How should surplus MPLADS funds be prioritised?', options: ['New PHC/Clinics', 'School upgrades', 'Sanitation drives', 'Digital infrastructure'] },
    { question: 'Do you support the proposed Andheri Subway drainage upgrade?', options: ['Strongly support', 'Support', 'Neutral', 'Oppose'] },
  ]
  const docs = samples.map(s => ({
    _id: uuidv4(), id: uuidv4(), question: s.question, constituency: 'North Mumbai',
    options: s.options.map(o => ({ id: uuidv4(), label: o, votes: Math.floor(Math.random() * 50) })),
    total_votes: 0, created_at: now,
  }))
  docs.forEach(d => { d.total_votes = d.options.reduce((a, b) => a + b.votes, 0) })
  await col.insertMany(docs)
  return json({ seeded: docs.length })
}
