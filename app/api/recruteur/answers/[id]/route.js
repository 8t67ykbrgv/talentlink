import { NextResponse } from 'next/server'
import { requireRecruiter } from '@/lib/require-recruiter'
import { getOrCreateCompany } from '@/lib/company'
import { globalScore } from '@/lib/grade'
import { isPending, tally } from '@/lib/pending'

export const dynamic = 'force-dynamic'
const one = (x) => (Array.isArray(x) ? x[0] : x)
const PALIERS = [0, 25, 50, 75, 100]

// Le recruteur corrige la note d'une réponse rédigée (palier 0/25/50/75/100 %).
// Les scores de la session sont recalculés avec la même formule qu'à la soumission ; l'admission suit le seuil
// de l'offre. Si la correction fait perdre l'admission à un candidat qui a déjà un certificat, la révocation du
// certificat demande une confirmation explicite (confirmRevoke).
export async function PATCH(req, { params }) {
  const { id } = await params
  const r = await requireRecruiter(req)
  if (r.error) return NextResponse.json({ error: r.error }, { status: r.status })
  const body = await req.json().catch(() => ({}))
  const percent = Number(body.percent)
  if (!PALIERS.includes(percent)) return NextResponse.json({ error: 'Note invalide' }, { status: 400 })

  const { data: ans } = await r.db.from('answers').select('id, session_id, score, ai_feedback, questions(type, points)').eq('id', id).maybeSingle()
  const q = ans && one(ans.questions)
  if (!ans || !q) return NextResponse.json({ error: 'Réponse introuvable' }, { status: 404 })
  if (q.type === 'qcm') return NextResponse.json({ error: 'Seules les réponses rédigées peuvent être corrigées' }, { status: 400 })

  // La réponse doit appartenir à une offre de mon entreprise.
  const company = await getOrCreateCompany(r.db, r.user)
  const { data: sess } = await r.db.from('test_sessions').select('id, invitations(offer_id, job_offers(company_id, weights, threshold))').eq('id', ans.session_id).maybeSingle()
  const offer = sess && one(one(sess.invitations)?.job_offers)
  if (!offer || offer.company_id !== company.id) return NextResponse.json({ error: 'Réponse introuvable' }, { status: 404 })

  const newPoints = Math.round(q.points * percent / 100)
  // Une réponse encore « à noter » n'a pas de note précédente.
  const previous = ans.ai_feedback?.override ? ans.ai_feedback.override.previous : isPending(ans.ai_feedback) ? null : ans.score
  const feedback = { ...(ans.ai_feedback || { v: 1 }), override: { points: newPoints, percent, previous, at: new Date().toISOString() } }
  const { data: all, error: allError } = await r.db.from('answers').select('id, score, ai_feedback, questions(category, points)').eq('session_id', ans.session_id)
  if (allError || !all?.length) return NextResponse.json({ error: 'Lecture impossible' }, { status: 500 })
  const { sums, maxs, pct, pending } = tally(all.filter(a => one(a.questions)).map(a => ({
    category: one(a.questions).category, points: one(a.questions).points,
    score: a.id === ans.id ? newPoints : a.score, feedback: a.id === ans.id ? feedback : a.ai_feedback,
  })))
  const global = globalScore(sums, maxs, pct, offer.weights)
  const admitted = global >= offer.threshold

  const { data: score } = await r.db.from('scores').select('id, admitted').eq('session_id', ans.session_id).maybeSingle()
  if (!score) return NextResponse.json({ error: 'Score introuvable' }, { status: 404 })
  const { data: cert } = await r.db.from('certificates').select('id').eq('score_id', score.id).maybeSingle()
  if (cert && !admitted && !body.confirmRevoke) {
    return NextResponse.json({ needConfirm: true, error: `Avec cette note, le candidat passe à ${global} %, sous le seuil de ${offer.threshold} %. Son certificat, déjà émis, serait révoqué.` }, { status: 409 })
  }

  const { error: e1 } = await r.db.from('answers').update({ score: newPoints, ai_feedback: feedback }).eq('id', ans.id)
  if (e1) return NextResponse.json({ error: 'Correction impossible' }, { status: 500 })
  const { error: e2 } = await r.db.from('scores').update({ score_tech: pct.tech, score_soft: pct.soft, score_lang: pct.lang, score_metier: pct.metier, score_global: global, admitted }).eq('id', score.id)
  if (e2) return NextResponse.json({ error: 'Recalcul impossible' }, { status: 500 })

  let certificate = null
  if (admitted && !cert) { const { data: c } = await r.db.from('certificates').insert({ score_id: score.id }).select('code').single(); certificate = c ? 'emis' : null }
  if (!admitted && cert) { await r.db.from('certificates').delete().eq('id', cert.id); certificate = 'revoque' }
  return NextResponse.json({ global, admitted, certificate, remaining: pending.count })
}
