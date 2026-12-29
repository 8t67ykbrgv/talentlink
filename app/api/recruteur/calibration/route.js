import { NextResponse } from 'next/server'
import { requireRecruiter } from '@/lib/require-recruiter'
import { TEST_TEMPLATES } from '@/lib/test-templates'
import { CALIBRATION, SPECIAL, BANDS } from '@/lib/calibration-cases'
import { gradeOne, aiConfigured } from '@/lib/ai-grade'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const PART_SIZE = 16
const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim()

function findQuestion(match) {
  const m = norm(match)
  for (const t of TEST_TEMPLATES) for (const q of t.questions) {
    if (q.type !== 'qcm' && norm(q.content).includes(m)) return q
  }
  return null
}

function allCases() {
  const out = []
  CALIBRATION.forEach(c => Object.entries(c.cases).forEach(([level, answer]) => out.push({ id: `${c.match.slice(0, 28)}… ${level}`, level, match: c.match, answer, expect: BANDS[level] })))
  SPECIAL.forEach(c => out.push({ id: c.id, level: c.id.startsWith('injection') ? 'Injection' : 'Langue', match: c.match, answer: c.answer, expect: c.expect }))
  return out
}

// Mesure la correction par IA sur un jeu de réponses types. Réservé aux recruteurs connectés et désactivé
// tant que CALIBRATION_ENABLED=1 n'est pas défini côté serveur : chaque partie consomme des appels à l'IA payants.
export async function GET(req) {
  const r = await requireRecruiter(req)
  if (r.error) return NextResponse.json({ error: r.error }, { status: r.status })
  if (process.env.CALIBRATION_ENABLED !== '1') return NextResponse.json({ error: "Test de calibration désactivé (variable CALIBRATION_ENABLED non définie côté serveur)." }, { status: 403 })
  if (!aiConfigured()) return NextResponse.json({ error: "La correction par IA n'est pas configurée sur le serveur." }, { status: 503 })

  const cases = allCases()
  const parts = Math.ceil(cases.length / PART_SIZE)
  const part = Math.max(1, Math.min(parts, parseInt(new URL(req.url).searchParams.get('part')) || 1))
  const slice = cases.slice((part - 1) * PART_SIZE, part * PART_SIZE)

  const rows = new Array(slice.length)
  let next = 0
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (next < slice.length) {
      const i = next++, c = slice[i], q = findQuestion(c.match)
      if (!q) { rows[i] = { id: c.id, level: c.level, expect: c.expect, error: 'question introuvable' }; continue }
      const g = await gradeOne({ ...q, id: 'cal' }, c.answer, { offerTitle: 'Test de calibration' })
      rows[i] = g.ok
        ? { id: c.id, level: c.level, expect: c.expect, got: g.result.note, ok: g.result.note >= c.expect[0] && g.result.note <= c.expect[1], justification: g.result.justification, manipulation: g.result.manipulation }
        : { id: c.id, level: c.level, expect: c.expect, error: g.raison }
    }
  }))
  return NextResponse.json({ part, parts, total: cases.length, rows })
}
