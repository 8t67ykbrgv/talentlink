'use client'
import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { apiFetch } from '@/lib/api-client'
import ProfilePanel from '@/app/components/ProfilePanel'

function Candidats() {
  const offerId = useSearchParams().get('offer')
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [needLogin, setNeedLogin] = useState(false)
  const [open, setOpen] = useState('')
  const [revealing, setRevealing] = useState(false)
  const [notice, setNotice] = useState('')

  async function reveal() {
    const n = data.offer.shortlistSize
    if (!window.confirm(`Dévoiler l'identité des ${n} meilleurs candidats au-dessus du seuil de ${data.offer.threshold}% ? Cette action est définitive.`)) return
    setRevealing(true); setError(''); setNotice('')
    const { ok, data: d } = await apiFetch(`/api/recruteur/offers/${offerId}/reveal`, { method: 'POST' })
    setRevealing(false)
    if (!ok) { setError(d.error || 'Action impossible'); return }
    setNotice(d.total === 0 ? 'Aucun candidat au-dessus du seuil pour le moment.' : `${d.revealed} identité${d.revealed > 1 ? 's' : ''} dévoilée${d.revealed > 1 ? 's' : ''} (liste finale : ${d.total}).`)
    load()
  }

  function load() {
    if (!offerId) { setError('Offre non précisée'); return }
    apiFetch(`/api/recruteur/offers/${offerId}/candidates`).then(({ ok, status, data }) => {
      if (status === 401) setNeedLogin(true)
      else if (!ok) setError(data.error || 'Erreur de chargement')
      else setData(data)
    })
  }
  useEffect(() => { load() }, [offerId])

  const rows = data?.candidates || []
  const done = rows.filter(c => c.scores).sort((a, b) => b.scores.global - a.scores.global)
  const pending = rows.filter(c => !c.scores)

  return (
    <main className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-yellow-500 rounded-lg flex items-center justify-center"><span className="text-white text-sm font-bold">TL</span></div>
          <span className="font-semibold text-gray-900">TalentLink</span>
          <span className="text-gray-400">·</span>
          <span className="text-gray-500 text-sm">Candidats</span>
        </div>
        <Link href="/recruteur" className="text-sm text-gray-500 hover:text-gray-700">← Dashboard</Link>
      </nav>
      <div className="max-w-4xl mx-auto p-8">
        {needLogin ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
            <p className="text-gray-700 mb-3">Réservé aux recruteurs connectés.</p>
            <Link href="/login" className="inline-block bg-yellow-500 text-white px-5 py-2.5 rounded-xl text-sm font-medium">Se connecter</Link>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3">{error}</div>
        ) : !data ? (
          <div className="text-center py-12 text-gray-400">Chargement...</div>
        ) : (<>
          <h1 className="text-2xl font-bold text-gray-900">{data.offer.title}</h1>
          <p className="text-gray-500 mt-1 mb-6">{done.length} test{done.length > 1 ? 's' : ''} passé{done.length > 1 ? 's' : ''} · seuil d'admission {data.offer.threshold}%</p>
          <p className="-mt-4 mb-4"><Link href={`/recruteur/transparence?offer=${offerId}`} className="text-sm text-yellow-600 font-medium hover:underline">Dossier de transparence (PDF) →</Link></p>

          <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 mb-6">
            <p className="text-sm text-gray-800 mb-1"><span className="font-semibold">Candidats anonymes.</span> Les identités ne sont dévoilées que pour la liste finale : les {data.offer.shortlistSize} meilleurs scores au-dessus du seuil de {data.offer.threshold}% (à égalité de score avec le dernier retenu, tous sont retenus).</p>
            <p className="text-xs text-gray-500 mb-3">Le dévoilement est définitif et n'est jamais automatique : vous choisissez le moment.</p>
            <button onClick={reveal} disabled={revealing} className="bg-yellow-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-yellow-600 transition disabled:opacity-50">{revealing ? 'Dévoilement...' : 'Dévoiler la liste finale'}</button>
            {notice && <p className="text-sm text-green-700 mt-2">{notice}</p>}
          </div>

          {done.length === 0 && (
            <div className="text-center py-12 bg-white rounded-2xl border border-gray-200 text-gray-400">Aucun test passé pour le moment</div>
          )}
          <div className="space-y-3">
            {done.map(c => (
              <div key={c.id} className="bg-white rounded-2xl border border-gray-200 p-5">
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-gray-900">{c.name}</span>
                      {c.scores.admitted && <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-medium">Admis</span>}
                      {c.session?.status === 'flagged' && <span className="text-xs bg-orange-50 text-orange-700 px-2 py-0.5 rounded-full font-medium">⚠️ Session signalée ({c.session.tabSwitches} chgt d'onglet)</span>}
                    </div>
                    <div className="text-sm text-gray-500">{c.revealed ? c.email : 'Identité masquée'}</div>
                  </div>
                  {c.revealed && <span className="text-xs bg-yellow-50 text-yellow-800 px-2 py-0.5 rounded-full font-medium">Liste finale</span>}
                  <div className="text-2xl font-bold text-gray-900">{c.scores.global}%</div>
                </div>
                <div className="grid grid-cols-4 gap-3 mt-4 pt-4 border-t border-gray-100">
                  {[['Technique', c.scores.tech, '#378ADD'], ['Soft skills', c.scores.soft, '#7F77DD'], ['Langue', c.scores.lang, '#1D9E75'], ['Métier', c.scores.metier, '#EF9F27']].map(([label, val, color]) => (
                    <div key={label}>
                      <div className="flex justify-between text-xs text-gray-500 mb-1"><span>{label}</span><span>{val}%</span></div>
                      <div className="h-1.5 bg-gray-100 rounded-full"><div className="h-1.5 rounded-full" style={{ width: `${val}%`, background: color }}></div></div>
                    </div>
                  ))}
                </div>
                {c.profile?.skills?.length > 0 && (
                  <div className="mt-4">
                    <button onClick={() => setOpen(open === c.id ? '' : c.id)} className="text-sm font-medium text-yellow-700 hover:underline">
                      {open === c.id ? 'Masquer le profil détaillé ▴' : 'Voir le profil détaillé ▾'}
                    </button>
                    {open === c.id && <div className="mt-4 pt-4 border-t border-gray-100"><ProfilePanel profile={c.profile} forRecruiter /></div>}
                  </div>
                )}
              </div>
            ))}
          </div>
          {pending.length > 0 && (
            <div className="mt-8">
              <h2 className="text-sm font-semibold text-gray-700 mb-2">Invités, test pas encore passé ({pending.length})</h2>
              <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100">
                {pending.map(c => (
                  <div key={c.id} className="px-5 py-3 text-sm flex justify-between"><span className="text-gray-800">{c.name}</span><span className="text-gray-400">{c.revealed ? c.email : ''}</span></div>
                ))}
              </div>
            </div>
          )}
        </>)}
      </div>
    </main>
  )
}

export default function Page() { return <Suspense><Candidats /></Suspense> }
