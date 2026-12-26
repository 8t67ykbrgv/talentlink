// Entreprise du recruteur (créée automatiquement à la première visite).
export async function getOrCreateCompany(db, user) {
  const { data: existing } = await db.from('companies')
    .select('id, name').eq('owner_id', user.id).order('created_at').limit(1).maybeSingle()
  if (existing) return existing
  const { data: created, error } = await db.from('companies')
    .insert({ owner_id: user.id, name: 'Mon entreprise' }).select('id, name').single()
  if (error) throw error
  return created
}

export const CATEGORIES = ['tech', 'soft', 'lang', 'metier']

// Accepte les anciennes pondérations (clés libres comme "Technique") et les ramène aux 4 catégories.
export function normalizeWeights(w = {}) {
  const map = { tech: 'tech', technique: 'tech', soft: 'soft', 'soft skills': 'soft', lang: 'lang', langue: 'lang', metier: 'metier', 'métier': 'metier' }
  const out = { tech: 0, soft: 0, lang: 0, metier: 0 }
  for (const [k, v] of Object.entries(w || {})) {
    const key = map[String(k).trim().toLowerCase()]
    if (key) out[key] += Number(v) || 0
  }
  return out
}
