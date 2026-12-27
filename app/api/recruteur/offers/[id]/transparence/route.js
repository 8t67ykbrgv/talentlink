import { NextResponse } from 'next/server'
import { requireRecruiter } from '@/lib/require-recruiter'
import { getOrCreateCompany, normalizeWeights } from '@/lib/company'

export const dynamic = 'force-dynamic'
const one = (x) => (Array.isArray(x) ? x[0] : x)

// Dossier de transparence d'une de mes offres : méthode et résultats ANONYMISÉS (aucun nom ni email).
export async function GET(req, { params }) {
  const { id } = await params
  const r = await requireRecruiter(req)
  if (r.error) return NextResponse.json({ error: r.error }, { status: r.status })
  const company = await getOrCreateCompany(r.db, r.user)

  const { data: offer } = await r.db.from('job_offers').select('id, title, threshold, weights, created_at, shortlist_size')
    .eq('id', id).eq('company_id', company.id).maybeSingle()
  if (!offer) return NextResponse.json({ error: 'Offre introuvable' }, { status: 404 })

  const { data: tests } = await r.db.from('tests').select('id, title, duration_minutes').eq('offer_id', id)
  const testIds = (tests || []).map(t => t.id)
  let qCount = {}
  if (testIds.length) {
    const { data: qs } = await r.db.from('questions').select('category').in('test_id', testIds)
    for (const q of qs || []) qCount[q.category] = (qCount[q.category] || 0) + 1
  }

  const { data: inv } = await r.db.from('invitations')
    .select('status, revealed_at, test_sessions(status, tab_switches, scores(score_global, admitted))').eq('offer_id', id)
  let invited = 0, completed = 0, admitted = 0, flagged = 0, revealed = 0
  const bins = { '0-39': 0, '40-59': 0, '60-79': 0, '80-100': 0 }
  for (const i of inv || []) {
    invited++
    if (i.revealed_at) revealed++
    const s = one(i.test_sessions); const sc = s && one(s.scores)
    if (!sc) continue
    completed++
    if (sc.admitted) admitted++
    if (s.status === 'flagged') flagged++
    const g = sc.score_global
    bins[g >= 80 ? '80-100' : g >= 60 ? '60-79' : g >= 40 ? '40-59' : '0-39']++
  }
  return NextResponse.json({
    offer: { title: offer.title, threshold: offer.threshold, shortlistSize: offer.shortlist_size, createdAt: offer.created_at, weights: normalizeWeights(offer.weights) },
    tests: (tests || []).map(t => ({ title: t.title, duration: t.duration_minutes })),
    questionsByCategory: qCount,
    stats: { invited, completed, admitted, flagged, revealed, distribution: bins },
    generatedAt: new Date().toISOString(),
  })
}
