import { NextResponse } from 'next/server'
import { adminClient } from '@/lib/supabase-admin'
import { newTicket, readTicket, hasGroups, drawQuestions } from '@/lib/draw'

export const dynamic = 'force-dynamic'

// Renvoie le test SANS les bonnes réponses (elles restent sur le serveur).
export async function GET(_req, { params }) {
  const { id } = await params
  const db = adminClient()
  const { data: test, error } = await db
    .from('tests')
    .select('id, title, duration_minutes, status, job_offers(title)')
    .eq('id', id)
    .single()
  if (error || !test) return NextResponse.json({ error: 'Test introuvable' }, { status: 404 })

  const { data: questions } = await db
    .from('questions')
    .select('id, type, category, content, options, points, position')
    .eq('test_id', id)
    .order('position')

  let list = questions || []
  let ticket = null
  if (hasGroups(list)) {
    ticket = newTicket()
    list = drawQuestions(list, readTicket(ticket))
  }

  return NextResponse.json({
    ticket,
    test: { id: test.id, title: test.title, duration_minutes: test.duration_minutes, poste: test.job_offers?.title || test.title },
    questions: list.map(q => {
      if (q.options && typeof q.options === 'object') { const { skill, level, group, ...rest } = q.options; return { ...q, options: Object.keys(rest).length ? rest : null } }
      return q
    }),
  })
}
