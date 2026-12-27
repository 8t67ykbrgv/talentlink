import { NextResponse } from 'next/server'
import { requireRecruiter } from '@/lib/require-recruiter'
import { alias } from '@/lib/alias'

export const dynamic = 'force-dynamic'

// Talent Pool : candidats admis, sans leurs emails (ils restent sur le serveur).
export async function GET(req) {
  const r = await requireRecruiter(req)
  if (r.error) return NextResponse.json({ error: r.error }, { status: r.status })

  const { data, error } = await r.db.from('scores')
    .select('id, session_id, score_tech, score_soft, score_lang, score_metier, score_global, test_sessions(invitations(users(full_name), job_offers(title)))')
    .eq('admitted', true)
    .order('score_global', { ascending: false })
  if (error) return NextResponse.json({ error: 'Lecture impossible' }, { status: 500 })
  // Les identités restent masquées dans le Talent Pool : pseudonyme uniquement.
  const candidates = (data || []).map(c => {
    const inv = Array.isArray(c.test_sessions?.invitations) ? c.test_sessions.invitations[0] : c.test_sessions?.invitations
    return { ...c, test_sessions: { invitations: { job_offers: inv?.job_offers, users: { full_name: alias(c.session_id || c.id) } } } }
  })
  return NextResponse.json({ candidates })
}
