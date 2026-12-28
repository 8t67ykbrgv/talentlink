import { NextResponse } from 'next/server'
import { requireRecruiter } from '@/lib/require-recruiter'
import { getOrCreateCompany } from '@/lib/company'
import { aggregateTeam, newInviteToken, MIN_TEAM } from '@/lib/team'

export const dynamic = 'force-dynamic'

async function loadTeam(r, id) {
  const company = await getOrCreateCompany(r.db, r.user)
  const { data: team } = await r.db.from('teams').select('id, name, test_id, created_at').eq('id', id).eq('company_id', company.id).maybeSingle()
  return team
}

// Vue employeur : uniquement des effectifs et des moyennes. Jamais de résultat individuel.
export async function GET(req, { params }) {
  const { id } = await params
  const r = await requireRecruiter(req)
  if (r.error) return NextResponse.json({ error: r.error }, { status: r.status })
  const team = await loadTeam(r, id)
  if (!team) return NextResponse.json({ error: 'Équipe introuvable' }, { status: 404 })
  const { data: invites } = await r.db.from('team_invites').select('consented_at, completed_at, categories, skills').eq('team_id', team.id)
  const all = invites || []
  const done = all.filter(i => i.completed_at)
  return NextResponse.json({
    team: { id: team.id, name: team.name },
    min: MIN_TEAM,
    counts: { invited: all.length, consented: all.filter(i => i.consented_at).length, completed: done.length },
    aggregate: aggregateTeam(done),
  })
}

// Génère des liens d'invitation anonymes à transmettre soi-même (aucun email n'est conservé).
export async function POST(req, { params }) {
  const { id } = await params
  const r = await requireRecruiter(req)
  if (r.error) return NextResponse.json({ error: r.error }, { status: r.status })
  const team = await loadTeam(r, id)
  if (!team) return NextResponse.json({ error: 'Équipe introuvable' }, { status: 404 })
  const body = await req.json().catch(() => ({}))
  const count = Math.max(1, Math.min(50, parseInt(body.count) || 1))
  const { count: existing } = await r.db.from('team_invites').select('id', { count: 'exact', head: true }).eq('team_id', team.id)
  if ((existing || 0) + count > 200) return NextResponse.json({ error: "Limite de 200 invitations par équipe" }, { status: 400 })
  const rows = Array.from({ length: count }, () => ({ team_id: team.id, token: newInviteToken() }))
  const { error } = await r.db.from('team_invites').insert(rows)
  if (error) return NextResponse.json({ error: 'Impossible de créer les invitations' }, { status: 500 })
  return NextResponse.json({ tokens: rows.map(x => x.token) })
}
