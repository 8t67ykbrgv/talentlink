// Correction côté serveur, partagée par le test candidat et le test d'équipe.
import { normalizeWeights } from './company'

export const CATS = ['tech', 'soft', 'lang', 'metier']

// `ai` : résultats de lib/ai-grade.js ({ [questionId]: { points, feedback } }), facultatif.
export function gradeAnswers(questions, answers, timings = {}, ai = {}) {
  const sums = {}, maxs = {}
  CATS.forEach(c => { sums[c] = 0; maxs[c] = 0 })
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
        // règle provisoire (IA absente ou en échec) : un texte trop court pour être une vraie réponse
        // (« azerty », « je ne sais pas ») ne rapporte rien, sinon 70 % ; la réponse reste à relire.
        points = long ? Math.round(q.points * 0.7) : 0
        feedback = r?.feedback || { v: 1, mode: 'regle', raison: long ? 'ia_non_configuree' : 'trop_court' }
      }
    }
    sums[q.category] += points
    maxs[q.category] += q.points
    return { question_id: q.id, content: { value: a ?? null }, score: points, time_spent_seconds: timings[q.id] ?? null, ai_feedback: feedback }
  })
  const pct = {}
  CATS.forEach(c => { pct[c] = maxs[c] > 0 ? Math.round(sums[c] / maxs[c] * 100) : 0 })
  return { graded, sums, maxs, pct }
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
