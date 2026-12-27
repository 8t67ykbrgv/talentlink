import { NextResponse } from 'next/server'
import { requireRecruiter } from '@/lib/require-recruiter'
import { getOrCreateCompany } from '@/lib/company'

export const dynamic = 'force-dynamic'
const one = (x) => (Array.isArray(x) ? x[0] : x)

// Dévoile l'identité de la liste finale : les N meilleurs scores parmi les candidats au-dessus du seuil.
// Règle : tri par score global décroissant ; à égalité, le test terminé le plus tôt passe d'abord ;
// tous les candidats à égalité de score avec le dernier retenu sont aussi retenus. Un dévoilement est définitif.
export async function POST(req, { params }) {
  const { id } = await params
  const r = await requireRecruiter(req)
  if (r.error) return NextResponse.json({ error: r.error }, { status: r.status })
  const company = await getOrCreateCompany(r.db, r.user)
  const { data: offer } = await r.db.from('job_offers').select('id, shortlist_size')
    .eq('id', id).eq('company_id', company.id).maybeSingle()
  if (!offer) return NextResponse.json({ error: 'Offre introuvable' }, { status: 404 })

  const { data } = await r.db.from('invitations')
    .select('id, revealed_at, test_sessions(completed_at, scores(score_global, admitted))').eq('offer_id', id)
  const eligible = (data || []).map(i => {
    const s = one(i.test_sessions); const sc = s && one(s.scores)
    return sc && sc.admitted ? { id: i.id, revealed: !!i.revealed_at, score: sc.score_global, at: s.completed_at || '' } : null
  }).filter(Boolean).sort((a, b) => b.score - a.score || String(a.at).localeCompare(String(b.at)))

  const n = offer.shortlist_size || 10
  const cutoff = eligible[n - 1]?.score
  const chosen = eligible.filter((c, idx) => idx < n || (cutoff !== undefined && c.score === cutoff))
  const toReveal = chosen.filter(c => !c.revealed).map(c => c.id)
  if (toReveal.length > 0) {
    const { error } = await r.db.from('invitations').update({ revealed_at: new Date().toISOString() }).in('id', toReveal).eq('offer_id', id)
    if (error) return NextResponse.json({ error: 'Impossible de dévoiler la liste' }, { status: 500 })
  }
  return NextResponse.json({ revealed: toReveal.length, total: chosen.length })
}
