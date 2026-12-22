'use client'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Suspense, useEffect, useState } from 'react'

function Resultats() {
  const params = useSearchParams()
  const sessionId = params.get('s')
  const [r, setR] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!sessionId) { setError(true); return }
    fetch(`/api/result/${sessionId}`)
      .then(res => res.ok ? res.json() : Promise.reject())
      .then(setR)
      .catch(() => setError(true))
  }, [sessionId])

  if (error) return <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-400">Résultat introuvable</div>
  if (!r) return <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-400">Chargement du résultat...</div>

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
      <div className="bg-white rounded-2xl border border-gray-200 p-8 max-w-md w-full">
        <div className="text-center mb-8">
          <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${r.admitted ? 'bg-green-100' : 'bg-orange-100'}`}>
            <span className={`text-2xl font-bold ${r.admitted ? 'text-green-600' : 'text-orange-600'}`}>{r.global}%</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">{r.admitted ? 'Félicitations !' : 'Test terminé'}</h1>
          <p className="text-gray-500">
            {r.admitted ? "Vous avez passé le seuil d'admission" : r.flagged ? 'Votre session a été signalée au recruteur (activité suspecte).' : "Vous n'avez pas atteint le seuil d'admission"}
          </p>
        </div>

        <div className="space-y-4 mb-8">
          {[['Technique', r.tech, '#378ADD'], ['Soft skills', r.soft, '#7F77DD'], ['Langue', r.lang, '#1D9E75'], ['Métier', r.metier, '#EF9F27']].map(([label, val, color]) => (
            <div key={label}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">{label}</span>
                <span className="font-medium text-gray-900">{val}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full">
                <div className="h-2 rounded-full transition-all" style={{ width: `${val}%`, background: color }}></div>
              </div>
            </div>
          ))}
        </div>

        {r.admitted && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 text-center">
            <p className="text-sm font-medium text-green-700">🎉 Votre profil est maintenant dans le Talent Pool certifié</p>
          </div>
        )}

        <div className="flex gap-3">
          <Link href="/offres" className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-medium text-center hover:bg-gray-200 transition text-sm">
            Voir les offres
          </Link>
          {r.code && (
            <Link href={`/certificat/${r.code}`} className="flex-1 bg-yellow-500 text-white py-3 rounded-xl font-medium text-center hover:bg-yellow-600 transition text-sm">
              🏆 Mon certificat
            </Link>
          )}
        </div>
      </div>
    </main>
  )
}

export default function Page() {
  return <Suspense><Resultats /></Suspense>
}
