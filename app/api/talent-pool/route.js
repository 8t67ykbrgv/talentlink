import { NextResponse } from 'next/server'
import { requireRecruiter } from '@/lib/require-recruiter'
import { alias } from '@/lib/alias'
import { loadPool, rankingFor } from '@/lib/rank'
import { answersOf, isPending, tally } from '@/lib/pending'

export const dynamic = 'force-dynamic'

// Talent Pool : candidats admis, sans leurs emails (ils restent sur le serveur).
export async function GET(req) {
  const r = await requireRecruiter(req)
  if (r.error) return NextResponse.json({ error: r.error }, { status: r.status })

  const { data, error } = await r.db.from('scores')
    .select('id, session_id, score_tech, score_soft, score_lang, score_metier, score_global, test_sessions(integrity, pool_opt_out, invitations(users(full_name), job_offers(id, title, metier, specialite)))')
    .eq('admitted', true)
    .order('score_global', { ascending: false })
  if (error) return NextResponse.json({ error: 'Lecture impossible' }, { status: 500 })
  // Les candidats qui ont demandé à sortir du Talent Pool n'apparaissent plus.
  const visible = (data || []).filter(c => !(Array.isArray(c.test_sessions) ? c.test_sessions[0] : c.test_sessions)?.pool_opt_out)
  // Compétences de chaque candidat (regroupées à partir de ses réponses), sans identité.
  const sessionIds = visible.map(c => c.session_id).filter(Boolean)
  const skillsBySession = {}, rowsBySession = {}
  if (sessionIds.length > 0) {
    let ans
    try { ans = await answersOf(r.db, sessionIds, 'id, session_id, question_id, score, ai_feedback') }
    catch (e) { console.error('talent-pool answers', e); return NextResponse.json({ error: 'Lecture impossible' }, { status: 500 }) }
    const qIds = [...new Set(ans.map(a => a.question_id))]
    const { data: qs } = qIds.length ? await r.db.from('questions').select('id, category, points, options').in('id', qIds) : { data: [] }
    const qById = Object.fromEntries((qs || []).map(q => [q.id, q]))
    for (const a of ans) {
      const q = qById[a.question_id]
      if (q) (rowsBySession[a.session_id] ||= []).push({ category: q.category, points: q.points, score: a.score, feedback: a.ai_feedback })
      if (isPending(a.ai_feedback)) continue
      const skill = q && q.options && typeof q.options === 'object' ? q.options.skill : null
      if (!skill) continue
      const m = (skillsBySession[a.session_id] ||= {})
      m[skill] ||= { name: skill, group: q.category === 'soft' ? 'soft' : q.category === 'lang' ? 'lang' : 'hard', got: 0, max: 0 }
      m[skill].got += a.score; m[skill].max += q.points
    }
  }
  // Les identités restent masquées dans le Talent Pool : pseudonyme uniquement.
  const pools = {}
  const candidates = []
  for (const c of visible) {
    const inv = Array.isArray(c.test_sessions?.invitations) ? c.test_sessions.invitations[0] : c.test_sessions?.invitations
    const skills = Object.values(skillsBySession[c.session_id] || {}).filter(x => x.max > 0).map(x => ({ name: x.name, group: x.group, pct: Math.round(x.got / x.max * 100) }))
    const offerId = (Array.isArray(inv?.job_offers) ? inv.job_offers[0] : inv?.job_offers)?.id
    let ranking = null
    if (offerId) {
      pools[offerId] ||= await loadPool(r.db, offerId)
      ranking = rankingFor(pools[offerId], c.session_id)
    }
    const integrity = c.test_sessions?.integrity?.level || 'ok'
    candidates.push({ ...c, pending: tally(rowsBySession[c.session_id] || []).pending, skills, ranking, integrity, test_sessions: { invitations: { job_offers: inv?.job_offers, users: { full_name: alias(c.session_id || c.id) } } } })
  }
  return NextResponse.json({ candidates })
}
