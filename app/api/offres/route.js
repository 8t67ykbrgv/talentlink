import { NextResponse } from 'next/server'
import { adminClient } from '@/lib/supabase-admin'

export const dynamic = 'force-dynamic'

// Liste publique des offres actives qui ont un test actif (pour la page /offres).
export async function GET() {
  const db = adminClient()
  const { data: offers } = await db.from('job_offers')
    .select('id, title, description, threshold, created_at, companies(name)')
    .eq('status', 'active').order('created_at', { ascending: false })
  const ids = (offers || []).map(o => o.id)
  if (ids.length === 0) return NextResponse.json({ offres: [] })
  const { data: tests } = await db.from('tests').select('id, offer_id, duration_minutes').in('offer_id', ids).eq('status', 'active')
  const byOffer = {}
  for (const t of tests || []) if (!byOffer[t.offer_id]) byOffer[t.offer_id] = t
  const offres = (offers || []).filter(o => byOffer[o.id]).map(o => ({
    id: o.id, title: o.title, description: o.description, threshold: o.threshold,
    company: (Array.isArray(o.companies) ? o.companies[0] : o.companies)?.name || null,
    testId: byOffer[o.id].id, duration: byOffer[o.id].duration_minutes,
  }))
  return NextResponse.json({ offres })
}
