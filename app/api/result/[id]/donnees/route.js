import { NextResponse } from 'next/server'
import { adminClient } from '@/lib/supabase-admin'

export const dynamic = 'force-dynamic'
const one = (x) => (Array.isArray(x) ? x[0] : x)

// Droit d'accès : toutes les données conservées sur une tentative, au format JSON (sans les corrigés).
export async function GET(_req, { params }) {
  const { id } = await params
  const db = adminClient()
  const { data: s } = await db.from('test_sessions')
    .select('started_at, completed_at, tab_switches, paste_count, integrity, status, pool_opt_out, invitations(created_at, offer_id, users(full_name, email), job_offers(title))')
    .eq('id', id).maybeSingle()
  if (!s) return NextResponse.json({ error: 'Introuvable' }, { status: 404 })
  const inv = one(s.invitations)
  const email = one(inv?.users)?.email
  const { data: acc, error: accError } = email && inv?.offer_id
    ? await db.from('time_accommodations').select('factor, created_at').eq('offer_id', inv.offer_id).eq('email', email.toLowerCase()).maybeSingle()
    : { data: null }
  if (accError) return NextResponse.json({ error: 'Export impossible, réessayez.' }, { status: 500 })
  const { data: sc } = await db.from('scores').select('score_tech, score_soft, score_lang, score_metier, score_global, admitted, certificates(code, issued_at)').eq('session_id', id).maybeSingle()
  const { data: ans } = await db.from('answers').select('content, score, time_spent_seconds, ai_feedback, answered_at, questions(content, type, category, points)').eq('session_id', id)
  const out = {
    exporte_le: new Date().toISOString(),
    candidat: { nom: one(inv?.users)?.full_name, email: one(inv?.users)?.email },
    offre: one(inv?.job_offers)?.title,
    test: { commence_le: s.started_at, termine_le: s.completed_at, statut: s.status, changements_onglet: s.tab_switches, copier_coller: s.paste_count, indicateur_de_confiance: s.integrity },
    talent_pool: { sortie_demandee: !!s.pool_opt_out },
    temps_supplementaire: acc ? { coefficient: Number(acc.factor), enregistre_le: acc.created_at } : null,
    scores: sc && { technique: sc.score_tech, soft_skills: sc.score_soft, langue: sc.score_lang, metier: sc.score_metier, global: sc.score_global, admis: sc.admitted, certificat: one(sc.certificates) || null },
    reponses: (ans || []).map(a => ({ question: one(a.questions)?.content, type: one(a.questions)?.type, categorie: one(a.questions)?.category, reponse: a.content?.value ?? null, points: a.score, points_max: one(a.questions)?.points, temps_secondes: a.time_spent_seconds, correction_ia: a.ai_feedback || null })),
  }
  return new NextResponse(JSON.stringify(out, null, 2), { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Content-Disposition': 'attachment; filename="mes-donnees-talentlink.json"', 'Cache-Control': 'no-store' } })
}
