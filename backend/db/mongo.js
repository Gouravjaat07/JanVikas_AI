import { MongoClient } from 'mongodb'

let clientPromise

function getClient() {
  if (!clientPromise) {
    const uri = process.env.MONGO_URL
    const client = new MongoClient(uri, { maxPoolSize: 10 })
    clientPromise = client.connect()
  }
  return clientPromise
}

export async function getDB() {
  const client = await getClient()
  return client.db(process.env.DB_NAME || 'janvikas')
}

export async function getCollection(name) {
  const db = await getDB()
  return db.collection(name)
}
