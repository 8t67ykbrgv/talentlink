// Classement des candidats d'une même offre (donc d'un même test, scores comparables).
// Un rang n'est affiché qu'à partir de RANK_MIN candidats : en dessous il ne voudrait rien dire.
export const RANK_MIN = parseInt(process.env.RANK_MIN_CANDIDATES) || 200

const FIELDS = { global: 'score_global', tech: 'score_tech', soft: 'score_soft', lang: 'score_lang', metier: 'score_metier' }

export async function loadPool(db, offerId) {
  const { data } = await db.rpc('offer_scores', { p_offer: offerId })
  return data || []
}

function rankOf(pool, value, field) {
  const higher = pool.filter(p => p[field] > value).length
  const lower = pool.filter(p => p[field] < value).length
  return { rank: 1 + higher, percentile: pool.length > 1 ? Math.floor(100 * lower / (pool.length - 1)) : null }
}

// Classement d'une session dans son pool. Renvoie { total, min, available, ... }.
export function rankingFor(pool, sessionId) {
  const total = pool.length
  const out = { total, min: RANK_MIN, available: total >= RANK_MIN }
  if (!out.available) return out
  const me = pool.find(p => p.session_id === sessionId)
  if (!me) return { ...out, available: false }
  for (const [key, field] of Object.entries(FIELDS)) {
    // une catégorie que personne n'a travaillée (0 % pour tous) n'est pas classée
    if (key !== 'global' && !pool.some(p => p[field] > 0)) continue
    out[key] = rankOf(pool, me[field], field)
  }
  return out
}
