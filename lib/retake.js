import { createHmac } from 'crypto'

// Une seule tentative par email et par offre, même après l'effacement des données du candidat.
// On ne conserve qu'une empreinte (HMAC avec une clé du serveur, propre à chaque offre) et une date
// d'expiration : ni email, ni nom, ni réponse, ni score.
export const RETAKE_MONTHS = 6

export function retakeHash(offerId, email) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!key) throw new Error('clé serveur absente')
  return createHmac('sha256', key).update(`retake:${offerId}:${String(email).trim().toLowerCase()}`).digest('hex')
}

async function purge(db) {
  const { error } = await db.from('retake_locks').delete().lt('expires_at', new Date().toISOString())
  if (error) console.error('retake purge', error)
}

// `from` : date du test ; le délai court à partir du passage, pas de la suppression.
export async function lockRetake(db, offerId, email, from) {
  const until = new Date(from || Date.now())
  until.setMonth(until.getMonth() + RETAKE_MONTHS)
  await purge(db)
  if (until <= new Date()) return
  const { error } = await db.from('retake_locks').upsert({ offer_id: offerId, email_hash: retakeHash(offerId, email), expires_at: until.toISOString() }, { onConflict: 'offer_id,email_hash' })
  if (error) throw error
}

export async function isRetakeLocked(db, offerId, email) {
  await purge(db)
  const { data, error } = await db.from('retake_locks').select('expires_at').eq('offer_id', offerId).eq('email_hash', retakeHash(offerId, email)).gt('expires_at', new Date().toISOString()).maybeSingle()
  if (error) throw error
  return Boolean(data)
}
