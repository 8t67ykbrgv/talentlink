import { NextResponse } from 'next/server'
import { adminClient } from '@/lib/supabase-admin'
import { hasGroups, drawQuestions, readTicket } from '@/lib/draw'
import { gradeAnswers, globalScore } from '@/lib/grade'
import { assessIntegrity, cleanTimings } from '@/lib/integrity'
import { aiGradeAll } from '@/lib/ai-grade'
import { isRetakeLocked } from '@/lib/retake'

// La correction des réponses libres par l'IA peut prendre quelques secondes.
export const maxDuration = 60

// Limites par défaut (modifiables par variables d'environnement) : soumissions des 60 dernières minutes
// pour une offre, et des 24 dernières heures pour tout le site.
async function overCaps(db, offerId) {
  const perOffer = parseInt(process.env.AI_MAX_PER_OFFER_PER_HOUR) || 60
  const perDay = parseInt(process.env.AI_MAX_PER_DAY) || 300
  const hourAgo = new Date(Date.now() - 3600e3).toISOString()
  const dayAgo = new Date(Date.now() - 86400e3).toISOString()
  const [a, b] = await Promise.all([
    db.from('invitations').select('id, test_sessions!inner(completed_at)', { count: 'exact', head: true }).eq('offer_id', offerId).gte('test_sessions.completed_at', hourAgo),
    db.from('test_sessions').select('id', { count: 'exact', head: true }).gte('completed_at', dayAgo),
  ])
  if (a.error || b.error) console.error('overCaps', a.error || b.error)
  return (a.count || 0) >= perOffer || (b.count || 0) >= perDay
}

export async function POST(req) {
  try {
    const body = await req.json()
    const { testId, answers = {}, tabSwitches = 0, pasteCount = 0 } = body
    const name = String(body.name || '').trim().slice(0, 120)
    const email = String(body.email || '').trim().toLowerCase().slice(0, 200)

    if (!testId || !name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return NextResponse.json({ error: 'Nom ou email invalide' }, { status: 400 })
    }

    const db = adminClient()

    // 1. Test + offre + questions (avec les bonnes réponses, côté serveur uniquement)
    const { data: test } = await db.from('tests')
      .select('id, offer_id, job_offers(id, title, weights, threshold)')
      .eq('id', testId).single()
    if (!test || !test.job_offers) return NextResponse.json({ error: 'Test introuvable' }, { status: 404 })
    const offer = test.job_offers

    const { data: allQuestions } = await db.from('questions').select('*').eq('test_id', testId).order('position')
    if (!allQuestions || allQuestions.length === 0) return NextResponse.json({ error: 'Test vide' }, { status: 400 })
    let questions = allQuestions
    if (hasGroups(allQuestions)) {
      const seed = readTicket(body.ticket)
      if (!seed) return NextResponse.json({ error: 'Session de test expirée : rechargez la page et recommencez.' }, { status: 400 })
      questions = drawQuestions(allQuestions, seed)
    }

    // Déjà passé, puis données supprimées par le candidat : vérifié avant de recréer quoi que ce soit à son nom.
    if (await isRetakeLocked(db, offer.id, email)) return NextResponse.json({ error: 'Ce test a déjà été passé avec cet email.' }, { status: 409 })

    // 2. Candidat (trouvé ou créé par email)
    let { data: user } = await db.from('users').select('id').eq('email', email).maybeSingle()
    if (!user) {
      const { data: created, error } = await db.from('users')
        .insert({ email, full_name: name, role: 'candidate' }).select('id').single()
      if (error) throw error
      user = created
    }

    // 3. Invitation (une tentative par candidat et par offre)
    let { data: inv } = await db.from('invitations').select('id, status')
      .eq('offer_id', offer.id).eq('candidate_id', user.id).maybeSingle()
    if (inv) {
      const { data: existing } = await db.from('test_sessions').select('id').eq('invitation_id', inv.id).maybeSingle()
      if (existing) return NextResponse.json({ error: 'Ce test a déjà été passé avec cet email.' }, { status: 409 })
    } else {
      const { data: created, error } = await db.from('invitations')
        .insert({ offer_id: offer.id, candidate_id: user.id, status: 'opened' }).select('id, status').single()
      if (error) throw error
      inv = created
    }

    // 4. Correction côté serveur
    const timings = cleanTimings(body.timings, questions)
    // Plafonds de coût : au-delà, le test est accepté mais les réponses libres ne partent pas vers l'IA.
    const capped = await overCaps(db, offer.id)
    const ai = await aiGradeAll(questions, answers, { offerTitle: offer.title, skipReason: capped ? 'plafond_atteint' : null })
    const { graded, sums, maxs, pct, pending } = gradeAnswers(questions, answers, timings, ai)

    const global = globalScore(sums, maxs, pct, offer.weights)

    // L'indicateur de confiance est un signal pour le recruteur : il ne décide pas de l'admission.
    const integrity = assessIntegrity({ tabSwitches, pasteCount, timings, questions, answers })
    const flagged = integrity.level === 'alerte'
    // Si tout reste à noter, il n'y a pas encore de score : pas d'admission automatique.
    const admitted = !pending.none && global >= offer.threshold

    // 5. Enregistrement
    const { data: session, error: sErr } = await db.from('test_sessions').insert({
      invitation_id: inv.id,
      completed_at: new Date().toISOString(),
      tab_switches: Math.min(Number(tabSwitches) || 0, 1000),
      paste_count: Math.min(Number(pasteCount) || 0, 1000),
      integrity,
      status: flagged ? 'flagged' : 'completed',
    }).select('id').single()
    if (sErr) throw sErr

    await db.from('answers').insert(graded.map(g => ({ ...g, session_id: session.id })))

    const { data: score, error: scErr } = await db.from('scores').insert({
      session_id: session.id,
      score_tech: pct.tech, score_soft: pct.soft, score_lang: pct.lang, score_metier: pct.metier,
      score_global: global,
      admitted,
    }).select('id').single()
    if (scErr) throw scErr

    let code = null
    if (admitted) {
      const { data: cert } = await db.from('certificates').insert({ score_id: score.id }).select('code').single()
      code = cert?.code || null
    }
    await db.from('invitations').update({ status: 'completed' }).eq('id', inv.id)

    return NextResponse.json({ sessionId: session.id, code, admitted, flagged, integrity: integrity.level })
  } catch (e) {
    console.error('submit-test', e)
    return NextResponse.json({ error: "Impossible d'enregistrer le test" }, { status: 500 })
  }
}
