import { NextResponse } from 'next/server'
import { requireRecruiter } from '@/lib/require-recruiter'
import { getOrCreateCompany } from '@/lib/company'

// Ouvrir / fermer une offre
export async function PATCH(req, { params }) {
  const { id } = await params
  const r = await requireRecruiter(req)
  if (r.error) return NextResponse.json({ error: r.error }, { status: r.status })
  const { status } = await req.json().catch(() => ({}))
  if (!['active', 'closed', 'draft'].includes(status)) return NextResponse.json({ error: 'Statut invalide' }, { status: 400 })
  const company = await getOrCreateCompany(r.db, r.user)
  const { data, error } = await r.db.from('job_offers').update({ status })
    .eq('id', id).eq('company_id', company.id).select('id').maybeSingle()
  if (error || !data) return NextResponse.json({ error: 'Offre introuvable' }, { status: 404 })
  return NextResponse.json({ ok: true })
}
