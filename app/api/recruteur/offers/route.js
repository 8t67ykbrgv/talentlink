import { NextResponse } from 'next/server'
import { requireRecruiter } from '@/lib/require-recruiter'
import { getOrCreateCompany, normalizeWeights, CATEGORIES } from '@/lib/company'
import { METIERS } from '@/lib/metiers'

export const dynamic = 'force-dynamic'

// Mes offres (avec leurs tests et le nombre de candidats)
export async function GET(req) {
  const r = await requireRecruiter(req)
  if (r.error) return NextResponse.json({ error: r.error }, { status: r.status })
  const company = await getOrCreateCompany(r.db, r.user)

  const { data: offers, error } = await r.db.from('job_offers')
    .select('id, title, description, weights, threshold, status, created_at, shortlist_size, metier, specialite, tests(id, title, status), invitations(id, status)')
    .eq('company_id', company.id).order('created_at', { ascending: false })
  if (error) return NextResponse.json({ error: 'Lecture impossible' }, { status: 500 })

  return NextResponse.json({
    company,
    offers: (offers || []).map(o => ({
      id: o.id, title: o.title, description: o.description, threshold: o.threshold, status: o.status, shortlistSize: o.shortlist_size, metier: o.metier, specialite: o.specialite,
      weights: normalizeWeights(o.weights),
      tests: o.tests || [],
      invited: (o.invitations || []).length,
      completed: (o.invitations || []).filter(i => i.status === 'completed').length,
    })),
  })
}

// Créer une offre
export async function POST(req) {
  const r = await requireRecruiter(req)
  if (r.error) return NextResponse.json({ error: r.error }, { status: r.status })
  const body = await req.json().catch(() => ({}))
  const title = String(body.title || '').trim().slice(0, 150)
  const description = String(body.description || '').trim().slice(0, 4000)
  const threshold = Math.max(0, Math.min(100, parseInt(body.threshold) || 70))
  const weights = normalizeWeights(body.weights)
  const shortlistSize = Math.max(1, Math.min(200, parseInt(body.shortlistSize) || 10))
  const metier = METIERS.includes(body.metier) ? body.metier : null
  const specialite = String(body.specialite || '').trim().slice(0, 80) || null
  const total = CATEGORIES.reduce((a, c) => a + weights[c], 0)
  if (!title) return NextResponse.json({ error: "L'intitulé est obligatoire" }, { status: 400 })
  if (total !== 100) return NextResponse.json({ error: 'Le total des critères doit faire 100 %' }, { status: 400 })

  const company = await getOrCreateCompany(r.db, r.user)
  const { data, error } = await r.db.from('job_offers')
    .insert({ company_id: company.id, title, description, threshold, weights, shortlist_size: shortlistSize, metier, specialite, status: 'active' })
    .select('id').single()
  if (error) return NextResponse.json({ error: "Impossible de créer l'offre" }, { status: 500 })
  return NextResponse.json({ id: data.id })
}
