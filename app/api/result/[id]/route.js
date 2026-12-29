import { NextResponse } from 'next/server'
import { adminClient } from '@/lib/supabase-admin'
import { loadProfile } from '@/lib/profile'
import { loadPool, rankingFor } from '@/lib/rank'

export const dynamic = 'force-dynamic'

// Résultat d'une session (l'identifiant de session est un UUID non devinable)
export async function GET(_req, { params }) {
  const { id } = await params
  const db = adminClient()
  const { data: s } = await db.from('scores')
    .select('score_tech, score_soft, score_lang, score_metier, score_global, admitted, certificates(code), test_sessions(status, integrity, invitations(offer_id))')
    .eq('session_id', id).maybeSingle()
  if (!s) return NextResponse.json({ error: 'Introuvable' }, { status: 404 })
  const cert = Array.isArray(s.certificates) ? s.certificates[0] : s.certificates
  const profile = await loadProfile(db, id)
  const inv = Array.isArray(s.test_sessions?.invitations) ? s.test_sessions.invitations[0] : s.test_sessions?.invitations
  const ranking = inv?.offer_id && s.test_sessions?.status === 'completed' ? rankingFor(await loadPool(db, inv.offer_id), id) : null
  return NextResponse.json({
    profile, ranking,
    global: s.score_global, tech: s.score_tech, soft: s.score_soft, lang: s.score_lang, metier: s.score_metier,
    admitted: s.admitted, flagged: s.test_sessions?.status === 'flagged', integrity: s.test_sessions?.integrity?.level || 'ok', code: cert?.code || null,
  })
}
