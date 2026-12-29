import { NextResponse } from 'next/server'
import { adminClient } from '@/lib/supabase-admin'

export const dynamic = 'force-dynamic'

// Coefficient de temps d'un candidat pour ce test (1 = aucun aménagement). Le test appartient à une offre ;
// la réponse ne contient que le coefficient, sans motif ni liste.
export async function POST(req, { params }) {
  const { id } = await params
  const body = await req.json().catch(() => ({}))
  const email = String(body.email || '').trim().toLowerCase().slice(0, 200)
  if (!email) return NextResponse.json({ factor: 1 })
  const db = adminClient()
  const { data: test } = await db.from('tests').select('offer_id').eq('id', id).maybeSingle()
  if (!test) return NextResponse.json({ factor: 1 })
  const { data } = await db.from('time_accommodations').select('factor').eq('offer_id', test.offer_id).eq('email', email).maybeSingle()
  const factor = Number(data?.factor)
  return NextResponse.json({ factor: factor >= 1 && factor <= 3 ? factor : 1 })
}
