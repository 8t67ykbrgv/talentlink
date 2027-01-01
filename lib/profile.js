import { isPending } from './pending'

// Profil de compétences : regroupe les points obtenus par compétence (champ options.skill de chaque question).
// Aucun stockage supplémentaire : le profil est recalculé à partir des réponses enregistrées.

export const LEVEL_NAMES = { 1: 'Fondamentaux', 2: 'Confirmé', 3: 'Expert' }

export function band(pct) {
  if (pct >= 80) return 'Point fort'
  if (pct >= 60) return 'Maîtrisé'
  if (pct >= 40) return 'En progression'
  return 'À développer'
}

// rows : [{ category, skill, level, points, score }]
export function buildProfile(rows) {
  const by = {}
  for (const r of rows) {
    if (!r.skill) continue
    const k = r.skill
    by[k] ||= { name: k, group: r.category === 'soft' ? 'soft' : r.category === 'lang' ? 'lang' : 'hard', got: 0, max: 0, count: 0, lv: {} }
    const s = by[k]
    s.got += r.score; s.max += r.points; s.count++
    if (r.level) { s.lv[r.level] ||= { got: 0, max: 0 }; s.lv[r.level].got += r.score; s.lv[r.level].max += r.points }
  }
  const skills = Object.values(by).map(s => {
    const pct = s.max > 0 ? Math.round(s.got / s.max * 100) : 0
    let level = null
    const lv = Object.keys(s.lv).map(Number).sort()
    if (lv.length >= 2) {
      const p = (l) => s.lv[l] && s.lv[l].max > 0 ? s.lv[l].got / s.lv[l].max * 100 : null
      level = 0
      for (const l of lv) { const v = p(l); const lower = lv.filter(x => x < l).every(x => (p(x) ?? 100) >= 50); if (v !== null && v >= 60 && lower) level = l; else break }
    }
    return {
      name: s.name, group: s.group, pct, count: s.count, band: band(pct),
      level: level === null ? null : level, levelName: level === null ? null : (level > 0 ? LEVEL_NAMES[level] : 'En construction'),
    }
  })
  const sorted = [...skills].sort((a, b) => b.pct - a.pct)
  const withEnough = sorted.filter(s => s.count >= 2)
  return {
    skills,
    strengths: withEnough.filter(s => s.pct >= 60).slice(0, 3).map(s => s.name),
    toDevelop: [...withEnough].reverse().filter(s => s.pct < 60).slice(0, 3).map(s => s.name),
  }
}

export async function loadProfile(db, sessionId) {
  const { data: ans } = await db.from('answers').select('question_id, score, ai_feedback').eq('session_id', sessionId)
  if (!ans || ans.length === 0) return buildProfile([])
  const { data: qs } = await db.from('questions').select('id, category, points, options').in('id', ans.map(a => a.question_id))
  const byId = Object.fromEntries((qs || []).map(q => [q.id, q]))
  return buildProfile(ans.filter(a => !isPending(a.ai_feedback)).map(a => {
    const q = byId[a.question_id]
    const o = q && q.options && typeof q.options === 'object' ? q.options : {}
    return q ? { category: q.category, skill: o.skill || null, level: o.level || null, points: q.points, score: a.score } : null
  }).filter(Boolean))
}
