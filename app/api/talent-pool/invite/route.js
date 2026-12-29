import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import { requireRecruiter } from '@/lib/require-recruiter'
import { getOrCreateCompany } from '@/lib/company'

const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

export async function POST(req) {
  const r = await requireRecruiter(req)
  if (r.error) return NextResponse.json({ error: r.error }, { status: r.status })

  try {
    const { scoreId, offerId } = await req.json()
    if (!scoreId || !offerId) return NextResponse.json({ error: 'Requête incomplète' }, { status: 400 })
    const db = r.db

    // Candidat (l'email ne quitte jamais le serveur)
    const { data: score } = await db.from('scores')
      .select('id, test_sessions(pool_opt_out, invitations(users(id, email, full_name)))')
      .eq('id', scoreId).eq('admitted', true).maybeSingle()
    const candidate = score?.test_sessions?.invitations?.users
    if (!candidate || score?.test_sessions?.pool_opt_out) return NextResponse.json({ error: 'Candidat introuvable' }, { status: 404 })

    // Offre + son test
    const company = await getOrCreateCompany(db, r.user)
    const { data: offer } = await db.from('job_offers').select('id, title, status').eq('id', offerId).eq('company_id', company.id).maybeSingle()
    if (!offer || offer.status !== 'active') return NextResponse.json({ error: 'Offre inactive ou introuvable' }, { status: 404 })
    const { data: test } = await db.from('tests').select('id').eq('offer_id', offer.id).eq('status', 'active').limit(1).maybeSingle()
    if (!test) return NextResponse.json({ error: "Cette offre n'a pas encore de test actif" }, { status: 400 })

    // Invitation (une par candidat et par offre)
    let { data: inv } = await db.from('invitations').select('id, token, status')
      .eq('offer_id', offer.id).eq('candidate_id', candidate.id).maybeSingle()
    if (inv?.status === 'completed') return NextResponse.json({ error: 'Ce candidat a déjà passé le test de cette offre' }, { status: 409 })
    if (!inv) {
      const { data: created, error } = await db.from('invitations')
        .insert({ offer_id: offer.id, candidate_id: candidate.id, status: 'pending' }).select('id, token, status').single()
      if (error) throw error
      inv = created
    }

    const origin = process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin
    const link = `${origin}/test/${test.id}`
    const resend = new Resend(process.env.RESEND_API_KEY)
    const { error: mailError } = await resend.emails.send({
      from: 'TalentLink <onboarding@resend.dev>',
      to: candidate.email,
      subject: `Invitation à passer un test — ${offer.title}`,
      html: `
        <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 40px 20px;">
          <h1 style="font-size: 24px; color: #111827;">Bonjour ${esc(candidate.full_name)} !</h1>
          <p style="color: #6B7280;">Votre profil certifié TalentLink a retenu l'attention d'un recruteur, qui vous invite à passer un test pour le poste de <strong style="color: #111827">${esc(offer.title)}</strong>.</p>
          <a href="${link}" style="display: block; background: #2563EB; color: white; text-align: center; padding: 14px; border-radius: 12px; text-decoration: none; font-weight: 500; margin: 24px 0;">Passer le test →</a>
          <p style="color: #9CA3AF; font-size: 12px; text-align: center;">Utilisez l'adresse email de cette invitation pour passer le test. Valable 5 jours.</p>
        </div>`,
    })
    if (mailError) return NextResponse.json({ error: "L'email n'a pas pu être envoyé" }, { status: 502 })
    return NextResponse.json({ success: true })
  } catch (e) {
    console.error('talent-pool/invite', e)
    return NextResponse.json({ error: "Impossible d'envoyer l'invitation" }, { status: 500 })
  }
}
