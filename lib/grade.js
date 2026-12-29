// Correction côté serveur, partagée par le test candidat et le test d'équipe.
export const CATS = ['tech', 'soft', 'lang', 'metier']

export function gradeAnswers(questions, answers, timings = {}) {
  const sums = {}, maxs = {}
  CATS.forEach(c => { sums[c] = 0; maxs[c] = 0 })
  const graded = questions.map(q => {
    const a = answers[q.id]
    let points = 0
    if (q.type === 'qcm') {
      if (a !== undefined && a !== null) {
        const w = q.correct_answer?.weights
        if (Array.isArray(w) && w[a] !== undefined) points = Math.round(q.points * Math.max(0, Math.min(100, Number(w[a]) || 0)) / 100) // mise en situation : crédit partiel
        else if (q.correct_answer?.index === a) points = q.points
      }
    } else if (typeof a === 'string' && a.trim().length > 0) {
      // provisoire : correction IA des réponses ouvertes plus tard. En attendant, un texte
      // trop court pour être une vraie réponse (« azerty », « je ne sais pas ») ne rapporte rien.
      const long = q.type === 'code' ? a.trim().length >= 25 : a.trim().split(/\s+/).length >= 10
      points = long ? Math.round(q.points * 0.7) : 0
    }
    sums[q.category] += points
    maxs[q.category] += q.points
    return { question_id: q.id, content: { value: a ?? null }, score: points, time_spent_seconds: timings[q.id] ?? null }
  })
  const pct = {}
  CATS.forEach(c => { pct[c] = maxs[c] > 0 ? Math.round(sums[c] / maxs[c] * 100) : 0 })
  return { graded, sums, maxs, pct }
}
