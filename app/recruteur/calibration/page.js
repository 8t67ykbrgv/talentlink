'use client'
import { useState } from 'react'
import Link from 'next/link'
import RecruiterNav from '@/app/components/RecruiterNav'
import { apiFetch } from '@/lib/api-client'

export default function Calibration() {
  const [rows, setRows] = useState([])
  const [parts, setParts] = useState(0)
  const [done, setDone] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function run() {
    setBusy(true); setError(''); setRows([]); setDone(0)
    let p = 1, total = 1
    while (p <= total) {
      const { ok, data } = await apiFetch(`/api/recruteur/calibration?part=${p}`)
      if (!ok) { setError(data.error || 'Erreur'); break }
      total = data.parts; setParts(total); setRows(r => [...r, ...data.rows]); setDone(p); p++
    }
    setBusy(false)
  }

  const scored = rows.filter(r => r.got !== undefined)
  const good = scored.filter(r => r.ok).length
  return (
    <main className="rec-scope min-h-screen bg-gray-50">
      <RecruiterNav active="/recruteur" subtitle="Calibration de la correction" />
      <div className="max-w-4xl mx-auto p-8">
        <h1 className="text-2xl font-bold text-gray-900">Calibration de la correction par IA</h1>
        <p className="text-sm text-gray-500 mt-1 mb-4">Envoie des réponses types (excellente, correcte, faible, hors sujet, tentatives de manipulation, français approximatif) et compare la note obtenue à la note attendue. Chaque lancement consomme des appels payants à l’IA ; il faut activer CALIBRATION_ENABLED dans Vercel.</p>
        <button onClick={run} disabled={busy} className="bg-yellow-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-yellow-600 disabled:opacity-50">{busy ? `Test en cours… (${done}/${parts || '?'})` : 'Lancer le test'}</button>
        {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3 mt-4">{error}</div>}
        {scored.length > 0 && <p className="text-sm text-gray-800 mt-4"><b>{good}/{scored.length}</b> notes dans l’intervalle attendu ({Math.round(good / scored.length * 100)} %).</p>}
        {rows.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 mt-3 divide-y divide-gray-100 text-sm">
            {rows.map((r, i) => (
              <div key={i} className="px-4 py-2.5">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className={r.error ? 'text-orange-600' : r.ok ? 'text-green-700' : 'text-red-700'}>{r.error ? '!' : r.ok ? 'OK' : 'ÉCART'}</span>
                  <span className="text-gray-900">{r.id}</span>
                  <span className="text-gray-500">attendu {r.expect[0]}–{r.expect[1]} · obtenu {r.got ?? r.error}</span>
                </div>
                {r.justification && <div className="text-xs text-gray-500 mt-0.5">{r.justification}</div>}
              </div>
            ))}
          </div>
        )}
        <p className="mt-6 text-xs text-gray-400"><Link href="/recruteur" className="hover:underline">Retour au tableau de bord</Link></p>
      </div>
    </main>
  )
}
