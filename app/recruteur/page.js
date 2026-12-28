'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { apiFetch } from '@/lib/api-client'
import RecruiterNav from '@/app/components/RecruiterNav'

const CRITERIA = [
  { key: 'tech', label: 'Technique' },
  { key: 'soft', label: 'Soft skills' },
  { key: 'lang', label: 'Langue' },
  { key: 'metier', label: 'Métier' },
]

export default function RecruteurDashboard() {
  const [offers, setOffers] = useState([])
  const [company, setCompany] = useState(null)
  const [loading, setLoading] = useState(true)
  const [needLogin, setNeedLogin] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { fetchOffers() }, [])

  async function fetchOffers() {
    const { ok, status, data } = await apiFetch('/api/recruteur/offers')
    if (status === 401) setNeedLogin(true)
    else if (!ok) setError(data.error || 'Erreur de chargement')
    else { setOffers(data.offers); setCompany(data.company) }
    setLoading(false)
  }

  async function setStatus(id, status) {
    const { ok, data } = await apiFetch(`/api/recruteur/offers/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) })
    if (!ok) setError(data.error || 'Action impossible')
    else fetchOffers()
  }

  const origin = typeof window !== 'undefined' ? window.location.origin : ''

  return (
    <main className="min-h-screen bg-gray-50">
      <RecruiterNav active="/recruteur" subtitle={company?.name || 'Espace recruteur'} />

      <div className="max-w-4xl mx-auto p-8">
        {needLogin ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
            <p className="text-gray-700 mb-3">Le tableau de bord est réservé aux recruteurs connectés.</p>
            <Link href="/login" className="inline-block bg-yellow-500 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-yellow-600 transition">Se connecter</Link>
          </div>
        ) : (<>
        {!loading && offers.length > 0 && (
          <div className="grid grid-cols-3 gap-3 mb-8">
            {[['Offres', offers.length], ['Tests passés', offers.reduce((a, o) => a + (o.completed || 0), 0)], ['Candidats', offers.reduce((a, o) => a + (o.invited || 0), 0)]].map(([l, v]) => (
              <div key={l} className="rounded-2xl p-4" style={{ background: 'linear-gradient(150deg,#0F172A,#1E293B)', border: '1px solid rgba(251,191,36,.2)' }}>
                <div className="text-3xl font-extrabold" style={{ color: '#FBBF24' }}>{v}</div>
                <div className="text-xs mt-1 uppercase tracking-wider" style={{ color: '#94A3B8' }}>{l}</div>
              </div>
            ))}
          </div>
        )}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Mes offres</h1>
            <p className="text-gray-500 mt-1">{offers.length} offre{offers.length > 1 ? 's' : ''}</p>
          </div>
          <Link href="/recruteur/tests" className="px-5 py-2.5 rounded-xl font-semibold transition hover:brightness-110" style={{ background: "linear-gradient(135deg,#FBBF24,#F59E0B)", color: "#0F172A" }}>+ Nouvelle offre</Link>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3 mb-4">{error}</div>}

        {loading ? (
          <div className="text-center py-12 text-gray-400">Chargement...</div>
        ) : offers.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
            <p className="text-gray-400">Aucune offre pour le moment</p>
            <p className="text-sm text-gray-300 mt-1">Créez votre première offre : le poste et son test se font en un seul parcours.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {offers.map(offer => {
              const test = offer.tests[0]
              return (
              <div key={offer.id} className="bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-lg hover:border-yellow-300 transition">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-gray-900">{offer.title}</h3>
                    <p className="text-gray-500 text-sm mt-1">{offer.description || 'Aucune description'}</p>
                    <div className="flex gap-2 mt-3 flex-wrap">
                      {CRITERIA.filter(c => offer.weights[c.key] > 0).map(c => (
                        <span key={c.key} className="text-xs bg-yellow-50 text-yellow-700 border border-yellow-100 px-2 py-1 rounded-full">
                          {c.label} : {offer.weights[c.key]}%
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0 flex-wrap justify-end">
                    <span className={`text-xs px-3 py-1 rounded-full font-medium ${offer.status === 'active' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {offer.status === 'active' ? 'Active' : offer.status === 'closed' ? 'Fermée' : 'Brouillon'}
                    </span>
                    <span className="text-xs bg-slate-100 text-slate-700 px-3 py-1 rounded-full font-medium">Seuil : {offer.threshold}%</span>
                  </div>
                </div>
                <div className="text-xs text-gray-400 mt-3">
                  {offer.completed} test{offer.completed > 1 ? 's' : ''} passé{offer.completed > 1 ? 's' : ''} · {offer.invited} candidat{offer.invited > 1 ? 's' : ''}
                </div>
                {test && (
                  <div className="mt-3 bg-gray-50 rounded-xl px-3 py-2 text-xs text-gray-600 break-all">
                    Cette offre est visible par tous les candidats sur la page <Link href="/offres" className="underline">Offres</Link>, qui peuvent passer le test en direct. Lien direct (facultatif) : <span className="font-mono">{origin}/test/{test.id}</span>
                  </div>
                )}
                <div className="flex gap-4 mt-4 pt-4 border-t border-gray-100 flex-wrap">
                  <Link href={`/recruteur/candidats?offer=${offer.id}`} className="text-sm text-yellow-700 font-semibold hover:underline">Voir les candidats →</Link>
                  {!test && <Link href={`/recruteur/tests?offer=${offer.id}`} className="text-sm text-yellow-600 font-medium hover:underline">Terminer : ajouter le test →</Link>}
                  <button onClick={() => setStatus(offer.id, offer.status === 'active' ? 'closed' : 'active')} className="text-sm text-gray-500 font-medium hover:underline">
                    {offer.status === 'active' ? "Fermer l'offre" : "Réouvrir l'offre"}
                  </button>
                </div>
              </div>
            )})}
          </div>
        )}
        </>)}
      </div>
    </main>
  )
}
