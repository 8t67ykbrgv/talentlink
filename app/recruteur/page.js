'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { apiFetch } from '@/lib/api-client'

const CRITERIA = [
  { key: 'tech', label: 'Technique' },
  { key: 'soft', label: 'Soft skills' },
  { key: 'lang', label: 'Langue' },
  { key: 'metier', label: 'Métier' },
]
const DEFAULT_WEIGHTS = { tech: 50, soft: 25, lang: 15, metier: 10 }

export default function RecruteurDashboard() {
  const [offers, setOffers] = useState([])
  const [company, setCompany] = useState(null)
  const [loading, setLoading] = useState(true)
  const [needLogin, setNeedLogin] = useState(false)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', threshold: 70 })
  const [weights, setWeights] = useState(DEFAULT_WEIGHTS)

  useEffect(() => { fetchOffers() }, [])

  async function fetchOffers() {
    const { ok, status, data } = await apiFetch('/api/recruteur/offers')
    if (status === 401) setNeedLogin(true)
    else if (!ok) setError(data.error || 'Erreur de chargement')
    else { setOffers(data.offers); setCompany(data.company) }
    setLoading(false)
  }

  const totalWeight = CRITERIA.reduce((a, c) => a + (weights[c.key] || 0), 0)

  async function createOffer(e) {
    e.preventDefault()
    if (totalWeight !== 100) return
    setSaving(true); setError('')
    const { ok, data } = await apiFetch('/api/recruteur/offers', { method: 'POST', body: JSON.stringify({ ...form, weights }) })
    setSaving(false)
    if (!ok) { setError(data.error || "Impossible de créer l'offre"); return }
    setShowForm(false)
    setForm({ title: '', description: '', threshold: 70 })
    setWeights(DEFAULT_WEIGHTS)
    fetchOffers()
  }

  async function setStatus(id, status) {
    const { ok, data } = await apiFetch(`/api/recruteur/offers/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) })
    if (!ok) setError(data.error || 'Action impossible')
    else fetchOffers()
  }

  const origin = typeof window !== 'undefined' ? window.location.origin : ''

  return (
    <main className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-yellow-500 rounded-lg flex items-center justify-center">
            <span className="text-white text-sm font-bold">TL</span>
          </div>
          <span className="font-semibold text-gray-900">TalentLink</span>
          <span className="text-gray-400">·</span>
          <span className="text-gray-500 text-sm">{company?.name || 'Dashboard recruteur'}</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/talent-pool" className="text-sm text-gray-500 hover:text-gray-700">Talent Pool</Link>
          <Link href="/recruteur/live" className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse inline-block"></span>
            Live
          </Link>
          <Link href="/" className="text-sm text-gray-500 hover:text-gray-700">Accueil</Link>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto p-8">
        {needLogin ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
            <p className="text-gray-700 mb-3">Le tableau de bord est réservé aux recruteurs connectés.</p>
            <Link href="/login" className="inline-block bg-yellow-500 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-yellow-600 transition">Se connecter</Link>
          </div>
        ) : (<>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Mes offres</h1>
            <p className="text-gray-500 mt-1">{offers.length} offre{offers.length > 1 ? 's' : ''}</p>
          </div>
          <div className="flex gap-3">
            <Link href="/recruteur/tests" className="bg-white border border-gray-200 text-gray-700 px-5 py-2.5 rounded-xl font-medium hover:bg-gray-50 transition">+ Nouveau test</Link>
            <button onClick={() => setShowForm(true)} className="bg-yellow-500 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-yellow-600 transition">
              + Nouvelle offre
            </button>
          </div>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3 mb-4">{error}</div>}

        {showForm && (
          <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Créer une offre</h2>
            <form onSubmit={createOffer} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Intitulé du poste</label>
                <input value={form.title} onChange={e => setForm({...form, title: e.target.value})}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  placeholder="ex: Chargé de communication Senior" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 h-24 resize-none"
                  placeholder="Décrivez le poste..." />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">Poids de chaque critère dans le score global</label>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${totalWeight === 100 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
                    Total : {totalWeight}% {totalWeight === 100 ? '✓' : '(doit être 100%)'}
                  </span>
                </div>
                <div className="space-y-2">
                  {CRITERIA.map(c => (
                    <div key={c.key} className="flex items-center gap-3">
                      <span className="flex-1 text-sm text-gray-700">{c.label}</span>
                      <div className="flex items-center gap-2 w-32">
                        <input type="number" min="0" max="100" value={weights[c.key]}
                          onChange={e => setWeights({ ...weights, [c.key]: parseInt(e.target.value) || 0 })}
                          className="w-16 border border-gray-200 rounded-xl px-3 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-yellow-400" />
                        <span className="text-sm text-gray-500">%</span>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-400 mt-2">Chaque question de votre test appartient à l'un de ces critères.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Seuil minimum d'admission : {form.threshold}%</label>
                <input type="range" min="0" max="100" value={form.threshold}
                  onChange={e => setForm({...form, threshold: e.target.value})} className="w-full" />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={totalWeight !== 100 || saving}
                  className="bg-yellow-500 text-white px-5 py-2 rounded-xl text-sm font-medium hover:bg-yellow-600 transition disabled:opacity-50">
                  {saving ? 'Création...' : "Créer l'offre"}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="bg-gray-100 text-gray-700 px-5 py-2 rounded-xl text-sm font-medium">Annuler</button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="text-center py-12 text-gray-400">Chargement...</div>
        ) : offers.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
            <p className="text-gray-400">Aucune offre pour le moment</p>
            <p className="text-sm text-gray-300 mt-1">Créez une offre, puis son test.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {offers.map(offer => {
              const test = offer.tests[0]
              return (
              <div key={offer.id} className="bg-white rounded-2xl border border-gray-200 p-6">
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
                    <span className="text-xs bg-blue-50 text-blue-700 px-3 py-1 rounded-full font-medium">Seuil : {offer.threshold}%</span>
                  </div>
                </div>
                <div className="text-xs text-gray-400 mt-3">
                  {offer.completed} test{offer.completed > 1 ? 's' : ''} passé{offer.completed > 1 ? 's' : ''} · {offer.invited} candidat{offer.invited > 1 ? 's' : ''}
                </div>
                {test && (
                  <div className="mt-3 bg-gray-50 rounded-xl px-3 py-2 text-xs text-gray-600 break-all">
                    Lien du test à envoyer aux candidats : <span className="font-mono">{origin}/test/{test.id}</span>
                  </div>
                )}
                <div className="flex gap-4 mt-4 pt-4 border-t border-gray-100 flex-wrap">
                  <Link href={`/recruteur/candidats?offer=${offer.id}`} className="text-sm text-blue-600 font-medium hover:underline">Voir les candidats →</Link>
                  {!test && <Link href={`/recruteur/tests?offer=${offer.id}`} className="text-sm text-yellow-600 font-medium hover:underline">Créer le test →</Link>}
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
