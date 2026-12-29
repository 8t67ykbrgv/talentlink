import { NextResponse } from 'next/server'
import { requireRecruiter } from '@/lib/require-recruiter'
import { getOrCreateCompany } from '@/lib/company'
import { loadProfile } from '@/lib/profile'
import { alias } from '@/lib/alias'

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

  // Réponses rédigées : note, justification de l'IA ou mention « règle provisoire ». Le texte brut n'est
  // montré qu'après le dévoilement, car une réponse libre peut contenir des éléments identifiants.
  const sids = (data || []).map(i => one(i.test_sessions)?.id).filter(Boolean)
  const { data: wr } = sids.length
    ? await r.db.from('answers').select('id, session_id, score, content, ai_feedback, questions(content, points, type)').in('session_id', sids).not('ai_feedback', 'is', null)
    : { data: [] }
  const writtenBy = {}
  ;(wr || []).forEach(x => { (writtenBy[x.session_id] ||= []).push(x) })

  const candidates = await Promise.all((data || []).map(async i => {
    const s = one(i.test_sessions); const sc = s && one(s.scores)
    return {
      written: (writtenBy[s?.id] || []).map(x => ({ answerId: x.id, question: one(x.questions)?.content || '', type: one(x.questions)?.type, points: x.score, max: one(x.questions)?.points || 0, feedback: x.ai_feedback, answer: i.revealed_at ? (x.content?.value ?? null) : null })),
      id: i.id, sessionId: s?.id || null, profile: s?.id ? await loadProfile(r.db, s.id) : null, revealed: !!i.revealed_at,
      name: i.revealed_at ? one(i.users)?.full_name : alias(i.id), email: i.revealed_at ? one(i.users)?.email : null, invitation: i.status,
      session: s ? { status: s.status, tabSwitches: s.tab_switches, pasteCount: s.paste_count, integrity: s.integrity || { level: s.status === 'flagged' ? 'alerte' : 'ok', reasons: [] }, completedAt: s.completed_at } : null,
      scores: sc ? { global: sc.score_global, tech: sc.score_tech, soft: sc.score_soft, lang: sc.score_lang, metier: sc.score_metier, admitted: sc.admitted } : null,
    }
  }))
  return NextResponse.json({ offer: { id: offer.id, title: offer.title, threshold: offer.threshold, shortlistSize: offer.shortlist_size }, candidates })
}
