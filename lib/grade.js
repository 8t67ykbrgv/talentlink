// Correction côté serveur, partagée par le test candidat et le test d'équipe.
import { normalizeWeights } from './company'
import { CATS, tally } from './pending'

export { CATS }

// `ai` : résultats de lib/ai-grade.js ({ [questionId]: { points, feedback } }), facultatif.
export function gradeAnswers(questions, answers, timings = {}, ai = {}) {
  const rows = []
  const graded = questions.map(q => {
    const a = answers[q.id]
    let points = 0, feedback = null
    if (q.type === 'qcm') {
      if (a !== undefined && a !== null) {
        const w = q.correct_answer?.weights
        if (Array.isArray(w) && w[a] !== undefined) points = Math.round(q.points * Math.max(0, Math.min(100, Number(w[a]) || 0)) / 100) // mise en situation : crédit partiel
        else if (q.correct_answer?.index === a) points = q.points
      }
    } else if (typeof a === 'string' && a.trim().length > 0) {
      const long = q.type === 'code' ? a.trim().length >= 25 : a.trim().split(/\s+/).length >= 10
      const r = ai[q.id]
      if (r && r.points !== null && r.points !== undefined) { points = r.points; feedback = r.feedback }
      else {
        // IA absente ou en échec : un texte trop court pour être une vraie réponse (« azerty »,
        // « je ne sais pas ») vaut 0 ; sinon la réponse est « à noter » et ne compte pas dans le score.
        feedback = { ...(r?.feedback || { v: 1, mode: 'regle', raison: long ? 'ia_non_configuree' : 'trop_court' }), ...(long ? { pending: true } : {}) }
      }
    }
    rows.push({ category: q.category, points: q.points, score: points, feedback })
    return { question_id: q.id, content: { value: a ?? null }, score: points, time_spent_seconds: timings[q.id] ?? null, ai_feedback: feedback }
  })
  return { graded, ...tally(rows) }
}

// Score global pondéré par les critères de l'offre, sur les catégories réellement testées.
export function globalScore(sums, maxs, pct, weights) {
  const w = normalizeWeights(weights)
  let wSum = 0, wTot = 0
  CATS.forEach(c => { if (maxs[c] > 0) { const wc = Number(w[c]) || 0; wSum += wc * pct[c]; wTot += wc } })
  const maxAll = CATS.reduce((a, c) => a + maxs[c], 0)
  const g = wTot > 0 ? Math.round(wSum / wTot) : (maxAll > 0 ? Math.round(CATS.reduce((a, c) => a + sums[c], 0) / maxAll * 100) : 0)
  return Math.max(0, Math.min(100, g))
}
