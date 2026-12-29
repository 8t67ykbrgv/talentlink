// Indicateur de confiance : un signal pour le recruteur, jamais un verdict.
// Il n'influence ni le score ni l'admission. Aucune image, aucun son : uniquement
// des événements du navigateur (onglets, collages) et des temps de réponse.

const n = (x, max) => Math.max(0, Math.min(max, Math.round(Number(x) || 0)))

// timings : { [questionId]: secondes passées sur la question } (valeurs envoyées par le navigateur, donc indicatives)
export function cleanTimings(raw, questions) {
  const out = {}
  const ids = new Set(questions.map(q => q.id))
  if (raw && typeof raw === 'object') for (const [k, v] of Object.entries(raw)) if (ids.has(k)) out[k] = n(v, 3600)
  return out
}

const words = (s) => (typeof s === 'string' ? s.trim().split(/\s+/).filter(Boolean).length : 0)

export function assessIntegrity({ tabSwitches = 0, pasteCount = 0, timings = {}, questions = [], answers = {} }) {
  const reasons = []
  let level = 'ok'
  const raise = (l) => { if (l === 'alerte' || (l === 'attention' && level === 'ok')) level = l }

  const tabs = n(tabSwitches, 1000)
  if (tabs >= 3) { reasons.push(`${tabs} changements d'onglet`); raise('alerte') }
  else if (tabs > 0) { reasons.push(`${tabs} changement${tabs > 1 ? 's' : ''} d'onglet`); raise('attention') }

  const pastes = n(pasteCount, 1000)
  if (pastes >= 3) { reasons.push(`${pastes} copiers-collés dans les réponses rédigées`); raise('alerte') }
  else if (pastes > 0) { reasons.push(`${pastes} copier-collé dans une réponse rédigée`); raise('attention') }

  // QCM répondus à une vitesse qui ne laisse pas le temps de lire
  const qcmAnswered = questions.filter(q => q.type === 'qcm' && answers[q.id] !== undefined && answers[q.id] !== null && timings[q.id] !== undefined)
  if (qcmAnswered.length >= 5) {
    const fast = qcmAnswered.filter(q => timings[q.id] < 4).length
    const share = fast / qcmAnswered.length
    if (share >= 0.8) { reasons.push(`${fast} QCM sur ${qcmAnswered.length} validés en moins de 4 secondes`); raise('alerte') }
    else if (share >= 0.5) { reasons.push(`${fast} QCM sur ${qcmAnswered.length} validés en moins de 4 secondes`); raise('attention') }
  }

  // Réponses longues écrites à une vitesse de frappe impossible (plus de 4 mots par seconde)
  const burst = questions.filter(q => q.type !== 'qcm' && timings[q.id] !== undefined && words(answers[q.id]) >= 25 && words(answers[q.id]) / Math.max(1, timings[q.id]) > 4).length
  if (burst > 0) { reasons.push(`${burst} réponse${burst > 1 ? 's' : ''} longue${burst > 1 ? 's' : ''} écrite${burst > 1 ? 's' : ''} à une vitesse inhabituelle`); raise('attention') }

  return { level, reasons }
}
