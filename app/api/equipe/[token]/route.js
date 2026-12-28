import { NextResponse } from 'next/server'
import { adminClient } from '@/lib/supabase-admin'

export const dynamic = 'force-dynamic'

async function loadInvite(db, token) {
  const { data } = await db.from('team_invites')
    .select('id, consented_at, completed_at, teams(name, test_id, companies(name))')
    .eq('token', token).maybeSingle()
  return data
}

export async function GET(_req, { params }) {
  const { token } = await params
  const inv = await loadInvite(adminClient(), token)
  if (!inv) return NextResponse.json({ error: 'Lien invalide' }, { status: 404 })
  const team = Array.isArray(inv.teams) ? inv.teams[0] : inv.teams
  const company = Array.isArray(team?.companies) ? team.companies[0] : team?.companies
  return NextResponse.json({
    company: company?.name || 'Votre entreprise', teamName: team?.name, testId: team?.test_id,
    consented: !!inv.consented_at, completed: !!inv.completed_at,
  })
}

// Enregistre le consentement (volontaire et révocable tant que le test n'est pas passé).
export async function POST(req, { params }) {
  const { token } = await params
  const db = adminClient()
  const inv = await loadInvite(db, token)
  if (!inv) return NextResponse.json({ error: 'Lien invalide' }, { status: 404 })
  const body = await req.json().catch(() => ({}))
  if (inv.completed_at) return NextResponse.json({ error: 'Test déjà passé' }, { status: 409 })
  await db.from('team_invites').update({ consented_at: body.consent === true ? new Date().toISOString() : null }).eq('id', inv.id)
  return NextResponse.json({ ok: true })
}
