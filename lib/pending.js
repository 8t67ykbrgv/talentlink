// Réponses rédigées « à noter » : ni l'IA ni un recruteur ne les a évaluées.
// Elles ne comptent pas dans les scores (ni points obtenus, ni points possibles) tant qu'elles ne sont pas notées.
export const CATS = ['tech', 'soft', 'lang', 'metier']
const one = (x) => (Array.isArray(x) ? x[0] : x)

export function isPending(feedback) {
  return feedback?.pending === true && !feedback.override
}

// Texte à afficher pour une catégorie : pourcentage, « À noter » ou « Non testé » (jamais un faux 0 %).
export function catLabel(pending, cat, value, unit = ' %') {
  if (pending?.cats.includes(cat)) return 'À noter'
  if (pending?.untested.includes(cat)) return 'Non testé'
  return `${value}${unit}`
}

export const hasScore = (pending, cat) => !pending?.cats.includes(cat) && !pending?.untested.includes(cat)

// rows : [{ category, points, score, feedback }] → sommes, maximums, pourcentages et ce qui reste à noter.
// `pending.cats` : catégories dont rien n'est encore noté (à afficher « à noter », pas « 0 % »).
export function tally(rows) {
  const sums = {}, maxs = {}, pct = {}, waiting = {}
  CATS.forEach(c => { sums[c] = 0; maxs[c] = 0; waiting[c] = 0 })
  for (const r of rows) {
    if (!CATS.includes(r.category)) continue
    if (isPending(r.feedback)) { waiting[r.category]++; continue }
    sums[r.category] += r.score; maxs[r.category] += r.points
  }
  CATS.forEach(c => { pct[c] = maxs[c] > 0 ? Math.round(sums[c] / maxs[c] * 100) : 0 })
  return {
    sums, maxs, pct,
    pending: {
      count: CATS.reduce((a, c) => a + waiting[c], 0),
      cats: CATS.filter(c => waiting[c] > 0 && maxs[c] === 0),
      untested: CATS.filter(c => waiting[c] === 0 && maxs[c] === 0), // aucune question dans ce test
      none: CATS.every(c => maxs[c] === 0), // aucun point noté : pas de score du tout
    },
  }
}

// Toutes les réponses de plusieurs sessions, par pages (l'API renvoie 1000 lignes au plus par appel).
export async function answersOf(db, sessionIds, columns) {
  const out = []
  for (let i = 0; i < sessionIds.length; i += 100) {
    const ids = sessionIds.slice(i, i + 100)
    for (let from = 0; ; from += 1000) {
      const { data, error } = await db.from('answers').select(columns).in('session_id', ids).order('id').range(from, from + 999)
      if (error) throw error
      out.push(...(data || []))
      if (!data || data.length < 1000) break
    }
  }
  return out
}

// { [sessionId]: { count, cats, none } }
export async function pendingFor(db, sessionIds) {
  const rows = await answersOf(db, sessionIds, 'id, session_id, score, ai_feedback, questions(category, points)')
  const by = {}
  rows.forEach(a => { const q = one(a.questions); if (q) (by[a.session_id] ||= []).push({ category: q.category, points: q.points, score: a.score, feedback: a.ai_feedback }) })
  return Object.fromEntries(sessionIds.map(id => [id, tally(by[id] || []).pending]))
}
