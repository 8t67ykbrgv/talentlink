import { NextResponse } from 'next/server'
import { adminClient } from '@/lib/supabase-admin'

export const dynamic = 'force-dynamic'

// Offre publique + identifiant de son test actif (pour le bouton « Passer le test »).
export async function GET(_req, { params }) {
  const { id } = await params
  const db = adminClient()
  const { data: offre } = await db.from('job_offers')
    .select('id, title, description, status, companies(name)').eq('id', id).eq('status', 'active').maybeSingle()
  if (!offre) return NextResponse.json({ error: 'Offre introuvable' }, { status: 404 })
  const { data: test } = await db.from('tests').select('id').eq('offer_id', id).eq('status', 'active').limit(1).maybeSingle()
  return NextResponse.json({ offre, testId: test?.id || null })
}
