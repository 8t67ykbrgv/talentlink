import { NextResponse } from 'next/server'
import { adminClient } from '@/lib/supabase-admin'
import { hasGroups, drawQuestions, readTicket } from '@/lib/draw'
import { gradeAnswers } from '@/lib/grade'
import { isPending } from '@/lib/pending'

// Test d'un salarié (Team DNA) : aucune identité, aucune trace côté candidats ni Talent Pool.
export async function POST(req) {
  try {
    const body = await req.json()
    const db = adminClient()
    const { data: inv } = await db.from('team_invites').select('id, consented_at, completed_at, teams(test_id)').eq('token', String(body.token || '')).maybeSingle()
    if (!inv) return NextResponse.json({ error: 'Lien invalide' }, { status: 404 })
    if (!inv.consented_at) return NextResponse.json({ error: 'Consentement requis avant le test' }, { status: 403 })
    if (inv.completed_at) return NextResponse.json({ error: 'Test déjà passé' }, { status: 409 })
    const testId = (Array.isArray(inv.teams) ? inv.teams[0] : inv.teams)?.test_id

    const { data: all } = await db.from('questions').select('*').eq('test_id', testId).order('position')
    if (!all || all.length === 0) return NextResponse.json({ error: 'Test vide' }, { status: 400 })
    let questions = all
    if (hasGroups(all)) {
      const seed = readTicket(body.ticket)
      if (!seed) return NextResponse.json({ error: 'Session de test expirée : rechargez la page et recommencez.' }, { status: 400 })
      questions = drawQuestions(all, seed)
    }
    const { graded, maxs, pct } = gradeAnswers(questions, body.answers || {})
    const categories = {}
    Object.keys(pct).forEach(c => { categories[c] = maxs[c] > 0 ? pct[c] : null })
    const byId = Object.fromEntries(questions.map(q => [q.id, q]))
    const skills = graded.filter(g => !isPending(g.ai_feedback)).map(g => {
      const q = byId[g.question_id]
      const o = q.options && typeof q.options === 'object' ? q.options : {}
      return { category: q.category, skill: o.skill || null, level: o.level || null, points: q.points, score: g.score }
    })
    const { error } = await db.from('team_invites').update({ completed_at: new Date().toISOString(), categories, skills }).eq('id', inv.id)
    if (error) throw error
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('equipe/submit', e)
    return NextResponse.json({ error: "Impossible d'enregistrer le test" }, { status: 500 })
  }
}
