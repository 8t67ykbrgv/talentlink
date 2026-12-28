import { NextResponse } from 'next/server'
import { adminClient } from '@/lib/supabase-admin'
import { buildProfile } from '@/lib/profile'

export const dynamic = 'force-dynamic'

// Résultat personnel du salarié : visible uniquement avec son lien.
export async function GET(_req, { params }) {
  const { token } = await params
  const { data: inv } = await adminClient().from('team_invites').select('completed_at, categories, skills').eq('token', token).maybeSingle()
  if (!inv || !inv.completed_at) return NextResponse.json({ error: 'Résultat indisponible' }, { status: 404 })
  return NextResponse.json({ categories: inv.categories, profile: buildProfile(Array.isArray(inv.skills) ? inv.skills : []) })
}
