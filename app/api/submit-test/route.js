import { NextResponse } from 'next/server'
import { adminClient } from '@/lib/supabase-admin'
import { normalizeWeights } from '@/lib/company'
import { hasGroups, drawQuestions, readTicket } from '@/lib/draw'

const CATS = ['tech', 'soft', 'lang', 'metier']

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
    const sums = {}, maxs = {}
    CATS.forEach(c => { sums[c] = 0; maxs[c] = 0 })
    const graded = questions.map(q => {
      const a = answers[q.id]
      let points = 0
      if (q.type === 'qcm') {
        if (a !== undefined && a !== null) {
          const w = q.correct_answer?.weights
          if (Array.isArray(w) && w[a] !== undefined) points = Math.round(q.points * Math.max(0, Math.min(100, Number(w[a]) || 0)) / 100) // mise en situation : crédit partiel
          else if (q.correct_answer?.index === a) points = q.points
        }
      } else if (typeof a === 'string' && a.trim().length > 0) {
        points = Math.round(q.points * 0.7) // provisoire : correction IA des réponses ouvertes plus tard
      }
      sums[q.category] += points
      maxs[q.category] += q.points
      return { question_id: q.id, content: { value: a ?? null }, score: points }
    })

    const pct = {}
    CATS.forEach(c => { pct[c] = maxs[c] > 0 ? Math.round(sums[c] / maxs[c] * 100) : 0 })

    // Score global pondéré par les critères de l'offre, sur les catégories réellement testées
    const w = normalizeWeights(offer.weights)
    let wSum = 0, wTot = 0
    CATS.forEach(c => { if (maxs[c] > 0) { const wc = Number(w[c]) || 0; wSum += wc * pct[c]; wTot += wc } })
    const global = wTot > 0
      ? Math.round(wSum / wTot)
      : Math.round(CATS.reduce((a, c) => a + sums[c], 0) / CATS.reduce((a, c) => a + maxs[c], 0) * 100)

    const flagged = Number(tabSwitches) >= 3 || Number(pasteCount) >= 3
    const admitted = global >= offer.threshold && !flagged

    // 5. Enregistrement
    const { data: session, error: sErr } = await db.from('test_sessions').insert({
      invitation_id: inv.id,
      completed_at: new Date().toISOString(),
      tab_switches: Math.min(Number(tabSwitches) || 0, 1000),
      status: flagged ? 'flagged' : 'completed',
    }).select('id').single()
    if (sErr) throw sErr

    await db.from('answers').insert(graded.map(g => ({ ...g, session_id: session.id })))

    const { data: score, error: scErr } = await db.from('scores').insert({
      session_id: session.id,
      score_tech: pct.tech, score_soft: pct.soft, score_lang: pct.lang, score_metier: pct.metier,
      score_global: Math.max(0, Math.min(100, global)),
      admitted,
    }).select('id').single()
    if (scErr) throw scErr

    let code = null
    if (admitted) {
      const { data: cert } = await db.from('certificates').insert({ score_id: score.id }).select('code').single()
      code = cert?.code || null
    }
    await db.from('invitations').update({ status: 'completed' }).eq('id', inv.id)

    return NextResponse.json({ sessionId: session.id, code, admitted, flagged })
  } catch (e) {
    console.error('submit-test', e)
    return NextResponse.json({ error: "Impossible d'enregistrer le test" }, { status: 500 })
  }
}
