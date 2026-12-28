import { NextResponse } from 'next/server'
import { requireRecruiter } from '@/lib/require-recruiter'
import { getOrCreateCompany } from '@/lib/company'

export const dynamic = 'force-dynamic'

export async function GET(req) {
  const r = await requireRecruiter(req)
  if (r.error) return NextResponse.json({ error: r.error }, { status: r.status })
  const company = await getOrCreateCompany(r.db, r.user)
  const { data: teams } = await r.db.from('teams').select('id, name, created_at, team_invites(completed_at)').eq('company_id', company.id).order('created_at', { ascending: false })
  return NextResponse.json({
    teams: (teams || []).map(t => ({
      id: t.id, name: t.name, created_at: t.created_at,
      invited: t.team_invites.length, completed: t.team_invites.filter(i => i.completed_at).length,
    })),
  })
}

export async function POST(req) {
  const r = await requireRecruiter(req)
  if (r.error) return NextResponse.json({ error: r.error }, { status: r.status })
  const body = await req.json().catch(() => ({}))
  const name = String(body.name || '').trim().slice(0, 80)
  if (!name || !body.testId) return NextResponse.json({ error: "Nom de l'équipe et test obligatoires" }, { status: 400 })
  const company = await getOrCreateCompany(r.db, r.user)
  // Le test de référence doit appartenir à une offre de l'entreprise.
  const { data: test } = await r.db.from('tests').select('id, job_offers(company_id)').eq('id', body.testId).maybeSingle()
  const offer = Array.isArray(test?.job_offers) ? test.job_offers[0] : test?.job_offers
  if (!test || offer?.company_id !== company.id) return NextResponse.json({ error: 'Test introuvable' }, { status: 404 })
  const { data: team, error } = await r.db.from('teams').insert({ company_id: company.id, test_id: test.id, name }).select('id').single()
  if (error) return NextResponse.json({ error: "Impossible de créer l'équipe" }, { status: 500 })
  return NextResponse.json({ id: team.id })
}
