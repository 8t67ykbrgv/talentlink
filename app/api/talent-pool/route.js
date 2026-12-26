import { NextResponse } from 'next/server'
import { requireRecruiter } from '@/lib/require-recruiter'

export const dynamic = 'force-dynamic'

// Talent Pool : candidats admis, sans leurs emails (ils restent sur le serveur).
export async function GET(req) {
  const r = await requireRecruiter(req)
  if (r.error) return NextResponse.json({ error: r.error }, { status: r.status })

  const { data, error } = await r.db.from('scores')
    .select('id, score_tech, score_soft, score_lang, score_metier, score_global, test_sessions(invitations(users(full_name), job_offers(title)))')
    .eq('admitted', true)
    .order('score_global', { ascending: false })
  if (error) return NextResponse.json({ error: 'Lecture impossible' }, { status: 500 })
  return NextResponse.json({ candidates: data || [] })
}
