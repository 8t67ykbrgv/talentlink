import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import { requireRecruiter } from '@/lib/require-recruiter'
import { getOrCreateCompany } from '@/lib/company'

const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const clip = (v, n) => String(v ?? '').trim().slice(0, n)

// Demande de test sur mesure : envoyée par email à l'équipe TalentLink.
// L'adresse de réception vient de la variable d'environnement CUSTOM_TEST_REQUEST_EMAIL.
export async function POST(req) {
  const r = await requireRecruiter(req)
  if (r.error) return NextResponse.json({ error: r.error }, { status: r.status })

  const to = process.env.CUSTOM_TEST_REQUEST_EMAIL
  if (!to || !process.env.RESEND_API_KEY) {
    return NextResponse.json({ error: "Ce service n'est pas encore activé. Réessayez bientôt." }, { status: 503 })
  }

  try {
    const body = await req.json()
    const job = clip(body.job, 150)
    const skills = clip(body.skills, 1500)
    const details = clip(body.details, 2000)
    const deadline = clip(body.deadline, 100)
    const phone = clip(body.phone, 40)
    if (!job || !skills) return NextResponse.json({ error: 'Indiquez le poste et les compétences à évaluer' }, { status: 400 })

    const company = await getOrCreateCompany(r.db, r.user)
    const companyName = company?.name || 'Entreprise sans nom'

    const resend = new Resend(process.env.RESEND_API_KEY)
    const { error } = await resend.emails.send({
      from: 'TalentLink <onboarding@resend.dev>',
      to,
      replyTo: r.email,
      subject: `Demande de test sur mesure — ${job}`,
      html: `
        <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; padding: 24px;">
          <h2 style="color:#0F172A">Nouvelle demande de test sur mesure</h2>
          <p><strong>Entreprise :</strong> ${esc(companyName)}<br/>
          <strong>Contact :</strong> ${esc(r.email)}${phone ? `<br/><strong>Téléphone :</strong> ${esc(phone)}` : ''}</p>
          <p><strong>Poste :</strong> ${esc(job)}</p>
          <p><strong>Compétences à évaluer :</strong><br/>${esc(skills).replace(/\n/g, '<br/>')}</p>
          ${details ? `<p><strong>Précisions :</strong><br/>${esc(details).replace(/\n/g, '<br/>')}</p>` : ''}
          ${deadline ? `<p><strong>Délai souhaité :</strong> ${esc(deadline)}</p>` : ''}
          <p style="color:#6B7280;font-size:12px">Répondre à cet email écrit directement au recruteur.</p>
        </div>`,
    })
    if (error) return NextResponse.json({ error: "La demande n'a pas pu être envoyée" }, { status: 502 })
    return NextResponse.json({ success: true })
  } catch (e) {
    console.error('sur-mesure', e)
    return NextResponse.json({ error: "Impossible d'envoyer la demande" }, { status: 500 })
  }
}
