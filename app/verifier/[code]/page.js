import Link from 'next/link'
import SiteShell, { display } from '@/app/components/SiteShell'
import { adminClient } from '@/lib/supabase-admin'
import { loadPool, rankingFor } from '@/lib/rank'
import { catLabel, pendingFor } from '@/lib/pending'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Vérifier un certificat' }

async function getCertificate(code) {
  const db = adminClient()
  const { data: c } = await db.from('certificates')
    .select('code, issued_at, scores(score_tech, score_soft, score_lang, score_metier, score_global, test_sessions(id, status, invitations(offer_id, users(full_name), job_offers(title))))')
    .eq('code', String(code).trim().toUpperCase()).maybeSingle()
  if (!c) return null
  const sc = c.scores
  const ts = sc?.test_sessions
  const inv = Array.isArray(ts?.invitations) ? ts.invitations[0] : ts?.invitations
  // Classement en direct dans le Talent Pool de l'offre (le même test pour tous les candidats comparés)
  let ranking = null
  try { if (inv?.offer_id && ts?.id) ranking = rankingFor(await loadPool(db, inv.offer_id), ts.id) } catch (e) {}
  const pending = ts?.id ? (await pendingFor(db, [ts.id]))[ts.id] : null
  return {
    ranking, pending,
    code: c.code,
    date: new Date(c.issued_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
    name: inv?.users?.full_name || 'Candidat',
    poste: inv?.job_offers?.title || 'Poste',
    global: sc.score_global,
    details: [['Technique', sc.score_tech, 'tech'], ['Soft skills', sc.score_soft, 'soft'], ['Langue', sc.score_lang, 'lang'], ['Métier', sc.score_metier, 'metier']].map(([l, v, k]) => [l, catLabel(pending, k, v, '%')]),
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
              <p className="text-xs mt-1" style={{ color: 'var(--ink-3)' }}>Score global{cert.pending?.count > 0 ? ' provisoire' : ''}</p>
              {cert.pending?.count > 0 && <p className="text-xs mt-2" style={{ color: 'var(--ink-2)' }}>{cert.pending.count > 1 ? `${cert.pending.count} réponses rédigées restent` : 'Une réponse rédigée reste'} à noter par le recruteur : le score peut changer.</p>}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
              {cert.details.map(([label, v]) => (
                <div key={label} className="rounded-xl py-3 text-center" style={{ background: 'var(--surface)', border: '1px solid var(--line)' }}>
                  <div className="font-bold" style={{ color: 'var(--ink)' }}>{v}</div>
                  <div className="text-[11px]" style={{ color: 'var(--ink-3)' }}>{label}</div>
                </div>
              ))}
            </div>
            <div className="rounded-xl px-4 py-3.5 mb-5" style={{ background: 'var(--gold-soft)', border: '1px solid #F6DDA6' }}>
              <p className="text-xs font-semibold mb-1" style={{ color: 'var(--gold-deep)' }}>Classement dans le Talent Pool (à l’instant)</p>
              {cert.ranking?.available && cert.ranking.global ? (<>
                <p className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>{cert.ranking.global.rank === 1 ? '1er' : `${cert.ranking.global.rank}e`} sur {cert.ranking.total} candidats ayant passé ce test</p>
                {cert.ranking.global.percentile !== null && <p className="text-sm" style={{ color: 'var(--ink-2)' }}>Meilleur score que {cert.ranking.global.percentile} % des autres candidats.</p>}
              </>) : (
                <p className="text-sm" style={{ color: 'var(--ink-2)' }}>Pas encore disponible : un classement n’a de sens qu’à partir de {cert.ranking?.min || 200} candidats ayant passé ce test ({cert.ranking?.total ?? 0} à ce jour).</p>
              )}
            </div>
            <p className="text-center text-xs mb-3" style={{ color: 'var(--ink-3)' }}>Test passé à distance, sans surveillance. Le classement évolue à mesure que d’autres candidats passent le test.</p>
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
