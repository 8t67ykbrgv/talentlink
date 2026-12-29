import { NextResponse } from 'next/server'
import { requireRecruiter } from '@/lib/require-recruiter'
import { getOrCreateCompany } from '@/lib/company'

export const dynamic = 'force-dynamic'
const FACTORS = [1.25, 1.5, 2]
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

async function myOffer(r, offerId) {
  const company = await getOrCreateCompany(r.db, r.user)
  const { data } = await r.db.from('job_offers').select('id').eq('id', offerId).eq('company_id', company.id).maybeSingle()
  return data
}

// Aménagements de temps d'une de mes offres (liste)
export async function GET(req) {
  const r = await requireRecruiter(req)
  if (r.error) return NextResponse.json({ error: r.error }, { status: r.status })
  const offerId = new URL(req.url).searchParams.get('offer')
  if (!offerId || !(await myOffer(r, offerId))) return NextResponse.json({ error: 'Offre introuvable' }, { status: 404 })
  const { data } = await r.db.from('time_accommodations').select('id, email, factor').eq('offer_id', offerId).order('created_at', { ascending: false })
  return NextResponse.json({ items: data || [] })
}

// Ajoute ou modifie le temps supplémentaire d'un candidat (identifié par son email) pour une de mes offres.
// On ne stocke que l'email et un coefficient, jamais le motif.
export async function POST(req) {
  const r = await requireRecruiter(req)
  if (r.error) return NextResponse.json({ error: r.error }, { status: r.status })
  const body = await req.json().catch(() => ({}))
  const email = String(body.email || '').trim().toLowerCase().slice(0, 200)
  const factor = Number(body.factor)
  if (!EMAIL.test(email) || !FACTORS.includes(factor)) return NextResponse.json({ error: 'Email ou coefficient invalide' }, { status: 400 })
  if (!body.offerId || !(await myOffer(r, body.offerId))) return NextResponse.json({ error: 'Offre introuvable' }, { status: 404 })
  const { error } = await r.db.from('time_accommodations').upsert({ offer_id: body.offerId, email, factor }, { onConflict: 'offer_id,email' })
  if (error) return NextResponse.json({ error: 'Enregistrement impossible' }, { status: 500 })
  return NextResponse.json({ ok: true })
}

export async function DELETE(req) {
  const r = await requireRecruiter(req)
  if (r.error) return NextResponse.json({ error: r.error }, { status: r.status })
  const id = new URL(req.url).searchParams.get('id')
  const company = await getOrCreateCompany(r.db, r.user)
  const { data: row } = await r.db.from('time_accommodations').select('id, job_offers(company_id)').eq('id', id || '').maybeSingle()
  const offer = Array.isArray(row?.job_offers) ? row.job_offers[0] : row?.job_offers
  if (!row || offer?.company_id !== company.id) return NextResponse.json({ error: 'Introuvable' }, { status: 404 })
  await r.db.from('time_accommodations').delete().eq('id', id)
  return NextResponse.json({ ok: true })
}
