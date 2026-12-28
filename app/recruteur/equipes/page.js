'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { apiFetch } from '@/lib/api-client'
import RecruiterNav from '@/app/components/RecruiterNav'

export default function Equipes() {
  const [teams, setTeams] = useState([])
  const [tests, setTests] = useState([])
  const [name, setName] = useState('')
  const [testId, setTestId] = useState('')
  const [loading, setLoading] = useState(true)
  const [needLogin, setNeedLogin] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function load() {
    const [a, b] = await Promise.all([apiFetch('/api/recruteur/equipes'), apiFetch('/api/recruteur/offers')])
    if (a.status === 401) setNeedLogin(true)
    else {
      setTeams(a.data.teams || [])
      const t = (b.data.offers || []).filter(o => o.tests?.[0]).map(o => ({ id: o.tests[0].id, label: o.title }))
      setTests(t)
      if (t[0]) setTestId(x => x || t[0].id)
    }
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  async function create(e) {
    e.preventDefault(); setSaving(true); setError('')
    const { ok, data } = await apiFetch('/api/recruteur/equipes', { method: 'POST', body: JSON.stringify({ name, testId }) })
    setSaving(false)
    if (!ok) { setError(data.error || 'Impossible de créer l’équipe'); return }
    window.location.href = `/recruteur/equipes/${data.id}`
  }

  return (
    <main className="rec-scope min-h-screen bg-gray-50">
      <RecruiterNav active="/recruteur/equipes" subtitle="Équipes" />
      <div className="max-w-3xl mx-auto p-8">
        {needLogin ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
            <p className="text-gray-700 mb-3">Réservé aux recruteurs connectés.</p>
            <Link href="/login" className="inline-block px-5 py-2.5 rounded-xl text-sm font-semibold" style={{ background: '#FBBF24', color: '#0F172A' }}>Se connecter</Link>
          </div>
        ) : (<>
          <h1 className="text-2xl font-bold text-gray-900">Carte des compétences de l’équipe</h1>
          <p className="text-gray-500 mt-1 mb-6 text-sm">Faites passer un test (facultatif) à votre équipe pour voir ses points forts et ses manques. Vous ne voyez que des moyennes, à partir de 5 réponses.</p>

          <form onSubmit={create} className="bg-white rounded-2xl border border-gray-200 p-6 mb-8 space-y-4">
            <h2 className="font-semibold text-gray-900">Nouvelle équipe</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom de l’équipe</label>
              <input value={name} onChange={e => setName(e.target.value)} maxLength={80} placeholder="ex. Équipe commerciale" className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Test de référence</label>
              {tests.length === 0
                ? <p className="text-sm text-gray-500">Créez d’abord une offre avec son test : il servira de référence.</p>
                : <select value={testId} onChange={e => setTestId(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm">{tests.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}</select>}
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button disabled={!name.trim() || !testId || saving} className="px-5 py-2.5 rounded-xl font-semibold disabled:opacity-40" style={{ background: 'linear-gradient(135deg,#FBBF24,#F59E0B)', color: '#0F172A' }}>Créer l’équipe</button>
          </form>

          {loading ? <p className="text-gray-400">Chargement…</p> : teams.length === 0 ? <p className="text-gray-400 text-center py-6">Aucune équipe pour le moment.</p> : (
            <div className="space-y-3">
              {teams.map(t => (
                <Link key={t.id} href={`/recruteur/equipes/${t.id}`} className="block bg-white rounded-2xl border border-gray-200 p-5 hover:shadow-lg hover:border-yellow-300 transition">
                  <div className="font-semibold text-gray-900">{t.name}</div>
                  <div className="text-xs text-gray-500 mt-1">{t.invited} invitation{t.invited > 1 ? 's' : ''} · {t.completed} réponse{t.completed > 1 ? 's' : ''}</div>
                </Link>
              ))}
            </div>
          )}
        </>)}
      </div>
    </main>
  )
}
