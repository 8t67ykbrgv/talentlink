import { NextResponse } from 'next/server'
import { lockRetake } from '@/lib/retake'
import { adminClient } from '@/lib/supabase-admin'
import { loadProfile } from '@/lib/profile'
import { loadPool, rankingFor } from '@/lib/rank'
import { pendingFor } from '@/lib/pending'

export const dynamic = 'force-dynamic'

// Résultat d'une session (l'identifiant de session est un UUID non devinable)
export async function GET(_req, { params }) {
  const { id } = await params
  const db = adminClient()
  const { data: s } = await db.from('scores')
    .select('score_tech, score_soft, score_lang, score_metier, score_global, admitted, certificates(code), test_sessions(status, integrity, pool_opt_out, invitations(offer_id))')
    .eq('session_id', id).maybeSingle()
  if (!s) return NextResponse.json({ error: 'Introuvable' }, { status: 404 })
  const cert = Array.isArray(s.certificates) ? s.certificates[0] : s.certificates
  const profile = await loadProfile(db, id)
  const inv = Array.isArray(s.test_sessions?.invitations) ? s.test_sessions.invitations[0] : s.test_sessions?.invitations
  const ranking = inv?.offer_id && s.test_sessions?.status === 'completed' ? rankingFor(await loadPool(db, inv.offer_id), id) : null
  return NextResponse.json({
    profile, ranking, pending: (await pendingFor(db, [id]))[id],
    global: s.score_global, tech: s.score_tech, soft: s.score_soft, lang: s.score_lang, metier: s.score_metier,
    admitted: s.admitted, poolOptOut: !!s.test_sessions?.pool_opt_out, flagged: s.test_sessions?.status === 'flagged', integrity: s.test_sessions?.integrity?.level || 'ok', code: cert?.code || null,
  })
}

// Droit à l'effacement : le candidat supprime définitivement sa tentative et ses données associées.
// Le lien de la page de résultats (identifiant de session non devinable) fait office de preuve d'accès.
export async function DELETE(_req, { params }) {
  const { id } = await params
  const db = adminClient()
  const { data: sess } = await db.from('test_sessions').select('id, completed_at, invitation_id, invitations(candidate_id, offer_id, users(email))').eq('id', id).maybeSingle()
  if (!sess) return NextResponse.json({ error: 'Introuvable' }, { status: 404 })
  const inv = Array.isArray(sess.invitations) ? sess.invitations[0] : sess.invitations
  const user = Array.isArray(inv?.users) ? inv.users[0] : inv?.users
  try {
    // Empreinte anti-nouvelle tentative (sans email ni résultat), posée avant tout effacement.
    if (user?.email && inv?.offer_id) await lockRetake(db, inv.offer_id, user.email, sess.completed_at)
    // Aménagement de temps : rattaché à l'email et à l'offre, supprimé en premier tant que l'on connaît l'email.
    if (user?.email && inv?.offer_id) {
      const { error } = await db.from('time_accommodations').delete().eq('offer_id', inv.offer_id).eq('email', user.email.toLowerCase())
      if (error) throw error
    }
    const { data: scores, error: scoresError } = await db.from('scores').select('id').eq('session_id', id)
    if (scoresError) throw scoresError
    const scoreIds = (scores || []).map(x => x.id)
    const steps = [
      scoreIds.length ? db.from('certificates').delete().in('score_id', scoreIds) : null,
      db.from('scores').delete().eq('session_id', id),
      db.from('answers').delete().eq('session_id', id),
    ].filter(Boolean)
    for (const st of steps) { const { error } = await st; if (error) throw error }
    for (const st of [db.from('test_sessions').delete().eq('id', id), db.from('invitations').delete().eq('id', sess.invitation_id)]) {
      const { error } = await st; if (error) throw error
    }
    // Le compte candidat n'est supprimé que s'il n'a plus aucune autre tentative.
    if (inv?.candidate_id) {
      const { count, error } = await db.from('invitations').select('id', { count: 'exact', head: true }).eq('candidate_id', inv.candidate_id)
      if (error) throw error
      if (count === 0) {
        const { error: userError } = await db.from('users').delete().eq('id', inv.candidate_id).eq('role', 'candidate')
        if (userError) throw userError
      }
    }
    return NextResponse.json({ deleted: true })
  } catch (e) {
    console.error('delete result', e)
    return NextResponse.json({ error: 'Suppression impossible, réessayez ou contactez-nous.' }, { status: 500 })
  }
}

// Le candidat choisit de ne plus apparaître (ou de réapparaître) dans le Talent Pool consulté par les recruteurs.
// Cela ne change ni son score, ni son certificat, ni sa candidature à l'offre pour laquelle il a passé le test.
export async function PATCH(req, { params }) {
  const { id } = await params
  const body = await req.json().catch(() => ({}))
  if (typeof body.poolOptOut !== 'boolean') return NextResponse.json({ error: 'Requête invalide' }, { status: 400 })
  const db = adminClient()
  const { data, error } = await db.from('test_sessions').update({ pool_opt_out: body.poolOptOut }).eq('id', id).select('id').maybeSingle()
  if (error || !data) return NextResponse.json({ error: 'Introuvable' }, { status: error ? 500 : 404 })
  return NextResponse.json({ poolOptOut: body.poolOptOut })
}
