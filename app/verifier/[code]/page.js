import Link from 'next/link'
import SiteShell, { display } from '@/app/components/SiteShell'
import { adminClient } from '@/lib/supabase-admin'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Vérifier un certificat' }

async function getCertificate(code) {
  const db = adminClient()
  const { data: c } = await db.from('certificates')
    .select('code, issued_at, scores(score_tech, score_soft, score_lang, score_metier, score_global, test_sessions(status, invitations(users(full_name), job_offers(title))))')
    .eq('code', String(code).trim().toUpperCase()).maybeSingle()
  if (!c) return null
  const sc = c.scores
  const inv = sc?.test_sessions?.invitations
  return {
    code: c.code,
    date: new Date(c.issued_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
    name: inv?.users?.full_name || 'Candidat',
    poste: inv?.job_offers?.title || 'Poste',
    global: sc.score_global,
    details: [['Technique', sc.score_tech], ['Soft skills', sc.score_soft], ['Langue', sc.score_lang], ['Métier', sc.score_metier]],
  }
}

export default async function Page({ params }) {
  const { code } = await params
  const cert = await getCertificate(code)

  return (
    <SiteShell narrow>
      <div className="mx-auto w-full" style={{ maxWidth: 480, padding: 'clamp(32px,6vw,72px) 20px' }}>
        {cert ? (
          <div className="tl-card p-7 sm:p-8" style={{ boxShadow: '0 24px 60px rgba(11,21,48,.08)' }}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-full flex items-center justify-center text-2xl" style={{ background: '#E7F6EE', color: 'var(--good)' }}>✓</div>
              <div>
                <h1 className="text-lg font-bold" style={{ ...display, color: 'var(--ink)' }}>Certificat authentique</h1>
                <p className="text-sm" style={{ color: 'var(--ink-3)' }}>Délivré par TalentLink le {cert.date}</p>
              </div>
            </div>
            <div className="mb-6">
              <p className="text-2xl font-bold" style={{ ...display, color: 'var(--ink)' }}>{cert.name}</p>
              <p style={{ color: 'var(--ink-3)' }}>a validé l'évaluation pour le poste de</p>
              <p className="font-semibold" style={{ color: 'var(--gold-deep)' }}>{cert.poste}</p>
            </div>
            <div className="text-center mb-6">
              <div className="inline-flex w-20 h-20 rounded-full items-center justify-center text-2xl font-extrabold" style={{ background: 'linear-gradient(135deg,#F59E0B,#FBBF24)', color: '#0B1530' }}>{cert.global}%</div>
              <p className="text-xs mt-1" style={{ color: 'var(--ink-3)' }}>Score global</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
              {cert.details.map(([label, v]) => (
                <div key={label} className="rounded-xl py-3 text-center" style={{ background: 'var(--surface)', border: '1px solid var(--line)' }}>
                  <div className="font-bold" style={{ color: 'var(--ink)' }}>{v}%</div>
                  <div className="text-[11px]" style={{ color: 'var(--ink-3)' }}>{label}</div>
                </div>
              ))}
            </div>
            <p className="text-center text-xs font-mono" style={{ color: 'var(--ink-3)' }}>Code : {cert.code}</p>
          </div>
        ) : (
          <div className="tl-card p-8 text-center" style={{ borderColor: '#F4C7C3' }}>
            <div className="w-12 h-12 rounded-full flex items-center justify-center text-2xl mx-auto mb-4" style={{ background: '#FDECEA', color: '#B42318' }}>✕</div>
            <h1 className="text-lg font-bold mb-1" style={{ ...display, color: 'var(--ink)' }}>Certificat introuvable</h1>
            <p className="text-sm" style={{ color: 'var(--ink-2)' }}>Le code « {String(code).slice(0, 20)} » ne correspond à aucun certificat émis par TalentLink. Vérifiez le code et réessayez.</p>
          </div>
        )}
        <p className="text-center mt-6"><Link href="/verifier" className="text-sm underline" style={{ color: 'var(--ink-2)' }}>Vérifier un autre code</Link></p>
      </div>
    </SiteShell>
  )
}
