import { NextResponse } from 'next/server'
import { adminClient } from '@/lib/supabase-admin'
import { loadProfile } from '@/lib/profile'
import { pendingFor } from '@/lib/pending'

export const dynamic = 'force-dynamic'
const one = (x) => (Array.isArray(x) ? x[0] : x)

// Passeport de compétences : page publique que le candidat choisit de partager (lien = code du certificat).
// Ne montre ni le poste visé, ni l'entreprise, ni la décision du recruteur.
export async function GET(_req, { params }) {
  const { code } = await params
  const db = adminClient()
  const { data: c } = await db.from('certificates')
    .select('code, issued_at, scores(session_id, score_tech, score_soft, score_lang, score_metier, score_global, test_sessions(invitations(users(full_name))))')
    .eq('code', String(code).toUpperCase()).maybeSingle()
  if (!c) return NextResponse.json({ error: 'Passeport introuvable' }, { status: 404 })
  const sc = one(c.scores)
  if (!sc) return NextResponse.json({ error: 'Passeport introuvable' }, { status: 404 })
  const inv = one(one(sc.test_sessions)?.invitations)
  const profile = sc.session_id ? await loadProfile(db, sc.session_id) : null
  return NextResponse.json({
    code: c.code, issued_at: c.issued_at, name: one(inv?.users)?.full_name || 'Candidat',
    global: sc.score_global, tech: sc.score_tech, soft: sc.score_soft, lang: sc.score_lang, metier: sc.score_metier,
    profile, pending: sc.session_id ? (await pendingFor(db, [sc.session_id]))[sc.session_id] : null,
  })
}
