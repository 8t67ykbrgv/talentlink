import { NextResponse } from 'next/server'
import { requireRecruiter } from '@/lib/require-recruiter'
import { getOrCreateCompany } from '@/lib/company'
import { loadProfile } from '@/lib/profile'
import { alias } from '@/lib/alias'
import { answersOf, isPending, tally } from '@/lib/pending'
import { maskIdentity } from '@/lib/mask'

export const dynamic = 'force-dynamic'
const one = (x) => (Array.isArray(x) ? x[0] : x)

// Candidats d'une de mes offres
export async function GET(req, { params }) {
  const { id } = await params
  const r = await requireRecruiter(req)
  if (r.error) return NextResponse.json({ error: r.error }, { status: r.status })
  const company = await getOrCreateCompany(r.db, r.user)

  const { data: offer } = await r.db.from('job_offers').select('id, title, threshold, shortlist_size')
    .eq('id', id).eq('company_id', company.id).maybeSingle()
  if (!offer) return NextResponse.json({ error: 'Offre introuvable' }, { status: 404 })

  const { data, error } = await r.db.from('invitations')
    .select('id, status, created_at, revealed_at, users(full_name, email), test_sessions(id, completed_at, tab_switches, paste_count, integrity, status, scores(score_global, score_tech, score_soft, score_lang, score_metier, admitted))')
    .eq('offer_id', id).order('created_at', { ascending: false })
  if (error) return NextResponse.json({ error: 'Lecture impossible' }, { status: 500 })

  // Réponses rédigées : le recruteur doit pouvoir les lire pour les noter. Avant le dévoilement, le nom du
  // candidat, les emails, téléphones et liens y sont masqués ; le texte complet vient après.
  const sids = (data || []).map(i => one(i.test_sessions)?.id).filter(Boolean)
  let all
  try { all = await answersOf(r.db, sids, 'id, session_id, score, content, ai_feedback, questions(content, points, type, category, position)') }
  catch (e) { console.error('candidates answers', e); return NextResponse.json({ error: 'Lecture impossible' }, { status: 500 }) }
  const writtenBy = {}, rowsBy = {}
  for (const x of all) {
    const q = one(x.questions); if (!q) continue
    ;(rowsBy[x.session_id] ||= []).push({ category: q.category, points: q.points, score: x.score, feedback: x.ai_feedback })
    if (q.type !== 'qcm') (writtenBy[x.session_id] ||= []).push({ ...x, q })
  }
  Object.values(writtenBy).forEach(l => l.sort((a, b) => a.q.position - b.q.position))

  const candidates = await Promise.all((data || []).map(async i => {
    const s = one(i.test_sessions); const sc = s && one(s.scores)
    const who = { name: one(i.users)?.full_name }
    const show = (t) => (i.revealed_at ? (t ?? null) : maskIdentity(t, who))
    return {
      written: (writtenBy[s?.id] || []).map(x => ({
        answerId: x.id, question: x.q.content, type: x.q.type, points: x.score, max: x.q.points, pending: isPending(x.ai_feedback),
        feedback: x.ai_feedback ? { ...x.ai_feedback, justification: show(x.ai_feedback.justification), couverts: (x.ai_feedback.couverts || []).map(show), manquants: (x.ai_feedback.manquants || []).map(show) } : null,
        answer: show(x.content?.value),
      })),
      pending: tally(rowsBy[s?.id] || []).pending,
      id: i.id, sessionId: s?.id || null, profile: s?.id ? await loadProfile(r.db, s.id) : null, revealed: !!i.revealed_at,
      name: i.revealed_at ? one(i.users)?.full_name : alias(i.id), email: i.revealed_at ? one(i.users)?.email : null, invitation: i.status,
      session: s ? { status: s.status, tabSwitches: s.tab_switches, pasteCount: s.paste_count, integrity: s.integrity || { level: s.status === 'flagged' ? 'alerte' : 'ok', reasons: [] }, completedAt: s.completed_at } : null,
      scores: sc ? { global: sc.score_global, tech: sc.score_tech, soft: sc.score_soft, lang: sc.score_lang, metier: sc.score_metier, admitted: sc.admitted } : null,
    }
  }))
  return NextResponse.json({ offer: { id: offer.id, title: offer.title, threshold: offer.threshold, shortlistSize: offer.shortlist_size }, candidates })
}
