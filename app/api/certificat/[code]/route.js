import { NextResponse } from 'next/server'
import { adminClient } from '@/lib/supabase-admin'
import { pendingFor } from '@/lib/pending'

export const dynamic = 'force-dynamic'

// Données publiques d'un certificat (sert aussi à la future page /verifier)
export async function GET(_req, { params }) {
  const { code } = await params
  const db = adminClient()
  const { data: c } = await db.from('certificates')
    .select('code, issued_at, scores(session_id, score_tech, score_soft, score_lang, score_metier, score_global, test_sessions(invitations(users(full_name), job_offers(title))))')
    .eq('code', String(code).toUpperCase()).maybeSingle()
  if (!c) return NextResponse.json({ error: 'Certificat introuvable' }, { status: 404 })
  const sc = c.scores
  const inv = sc?.test_sessions?.invitations
  return NextResponse.json({
    code: c.code, issued_at: c.issued_at,
    name: inv?.users?.full_name || 'Candidat', poste: inv?.job_offers?.title || 'Poste',
    global: sc.score_global, tech: sc.score_tech, soft: sc.score_soft, lang: sc.score_lang, metier: sc.score_metier,
    pending: (await pendingFor(db, [sc.session_id]))[sc.session_id],
  })
}
