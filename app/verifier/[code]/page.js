import Link from 'next/link'
import { adminClient } from '@/lib/supabase-admin'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Vérifier un certificat — TalentLink' }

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
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
      <div className="max-w-md w-full">
        {cert ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600 text-2xl">✓</div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Certificat authentique</h1>
                <p className="text-sm text-gray-500">Délivré par TalentLink le {cert.date}</p>
              </div>
            </div>
            <div className="mb-6">
              <p className="text-2xl font-bold text-gray-900">{cert.name}</p>
              <p className="text-gray-500">a validé l'évaluation pour le poste de</p>
              <p className="font-semibold text-yellow-600">{cert.poste}</p>
            </div>
            <div className="text-center mb-6">
              <div className="inline-flex w-20 h-20 rounded-full items-center justify-center text-2xl font-extrabold" style={{ background: 'linear-gradient(135deg,#F59E0B,#FBBF24)', color: '#0F172A' }}>{cert.global}%</div>
              <p className="text-xs text-gray-400 mt-1">Score global</p>
            </div>
            <div className="grid grid-cols-4 gap-2 mb-6">
              {cert.details.map(([label, v]) => (
                <div key={label} className="bg-gray-50 rounded-xl py-3 text-center">
                  <div className="font-bold text-gray-900">{v}%</div>
                  <div className="text-[10px] text-gray-500">{label}</div>
                </div>
              ))}
            </div>
            <p className="text-center text-xs text-gray-400 font-mono">Code : {cert.code}</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-red-200 p-8 text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600 text-2xl mx-auto mb-4">✕</div>
            <h1 className="text-lg font-bold text-gray-900 mb-1">Certificat introuvable</h1>
            <p className="text-sm text-gray-500">Le code « {String(code).slice(0, 20)} » ne correspond à aucun certificat émis par TalentLink. Vérifiez le code et réessayez.</p>
          </div>
        )}
        <p className="text-center mt-6"><Link href="/verifier" className="text-sm text-blue-600 underline">Vérifier un autre code</Link></p>
      </div>
    </main>
  )
}
