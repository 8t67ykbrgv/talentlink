'use client'
import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { apiFetch } from '@/lib/api-client'

const CAT = { tech: 'Technique', soft: 'Soft skills', lang: 'Langue', metier: 'Métier' }

function Dossier() {
  const offerId = useSearchParams().get('offer')
  const [d, setD] = useState(null)
  const [error, setError] = useState('')
  const [needLogin, setNeedLogin] = useState(false)

  useEffect(() => {
    if (!offerId) { setError('Offre non précisée'); return }
    apiFetch(`/api/recruteur/offers/${offerId}/transparence`).then(({ ok, status, data }) => {
      if (status === 401) setNeedLogin(true)
      else if (!ok) setError(data.error || 'Erreur de chargement')
      else setD(data)
    })
  }, [offerId])

  const date = (s) => new Date(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
  const totalW = d ? Object.values(d.offer.weights).reduce((a, b) => a + b, 0) : 0

  return (
    <main className="min-h-screen bg-gray-50">
      <style>{`@media print { .no-print { display: none !important } main { background: white !important } }`}</style>
      <nav className="no-print bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <span className="font-semibold text-gray-900">TalentLink · Dossier de transparence</span>
        <div className="flex gap-4 items-center">
          {d && <button onClick={() => window.print()} className="bg-yellow-500 text-white px-4 py-2 rounded-xl text-sm font-medium">Imprimer / PDF</button>}
          <Link href="/recruteur" className="text-sm text-gray-500">← Dashboard</Link>
        </div>
      </nav>
      <div className="max-w-3xl mx-auto p-8">
        {needLogin ? <p className="text-center py-12 text-gray-700">Réservé aux recruteurs connectés. <Link href="/login" className="underline">Se connecter</Link></p>
        : error ? <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3">{error}</div>
        : !d ? <p className="text-center py-12 text-gray-400">Chargement...</p> : (<>
          <h1 className="text-2xl font-bold text-gray-900">Dossier de transparence</h1>
          <p className="text-gray-500 mt-1 mb-8">Offre : {d.offer.title} · édité le {date(d.generatedAt)}</p>

          <section className="mb-8">
            <h2 className="font-semibold text-gray-900 mb-2">1. Méthode d'évaluation</h2>
            <p className="text-sm text-gray-600 mb-3">Tous les candidats de cette offre passent les mêmes questions, dans les mêmes conditions. Le score est calculé automatiquement à partir des réponses, sans tenir compte du nom, de l'âge, du genre, de l'école ou de la photo. Les réponses libres reçoivent actuellement une note forfaitaire si elles ne sont pas vides (pas de correction humaine ni automatique du contenu).</p>
            {d.tests.map((t, i) => <p key={i} className="text-sm text-gray-600">Test : {t.title}{t.duration ? ` · ${t.duration} min` : ''}</p>)}
          </section>

          <section className="mb-8">
            <h2 className="font-semibold text-gray-900 mb-2">2. Critères et pondérations</h2>
            <table className="w-full text-sm"><thead><tr className="text-left text-gray-500"><th className="py-1">Critère</th><th>Poids</th><th>Questions</th></tr></thead><tbody>
              {Object.entries(CAT).map(([k, l]) => (
                <tr key={k} className="border-t border-gray-100"><td className="py-1.5">{l}</td><td>{totalW > 0 ? Math.round(d.offer.weights[k] / totalW * 100) : 0}%</td><td>{d.questionsByCategory[k] || 0}</td></tr>
              ))}
            </tbody></table>
            <p className="text-sm text-gray-600 mt-3">Anonymisation : le recruteur consulte d'abord des candidats sous pseudonyme, classés par score. L'identité n'est dévoilée que pour la liste finale, définie comme les {d.offer.shortlistSize} meilleurs scores au-dessus du seuil (à égalité avec le dernier retenu, tous sont retenus), et seulement quand le recruteur le décide. Identités dévoilées à ce jour : {d.stats.revealed}.</p>
            <p className="text-sm text-gray-600 mt-3">Seuil d'admission : {d.offer.threshold}%. Les critères sans question ne comptent pas dans le score. Une session est signalée à partir de 3 changements d'onglet ou 3 copier-coller et n'est alors pas admise automatiquement.</p>
          </section>

          <section className="mb-8">
            <h2 className="font-semibold text-gray-900 mb-2">3. Résultats (anonymisés)</h2>
            <div className="grid grid-cols-4 gap-3 text-center mb-4">
              {[['Invités', d.stats.invited], ['Tests terminés', d.stats.completed], ['Au-dessus du seuil', d.stats.admitted], ['Sessions signalées', d.stats.flagged]].map(([l, v]) => (
                <div key={l} className="bg-white rounded-xl border border-gray-200 p-3"><div className="text-xl font-bold text-gray-900">{v}</div><div className="text-xs text-gray-500">{l}</div></div>
              ))}
            </div>
            {d.stats.completed >= 5 ? (
              <table className="w-full text-sm"><thead><tr className="text-left text-gray-500"><th className="py-1">Score global</th><th>Candidats</th></tr></thead><tbody>
                {Object.entries(d.stats.distribution).map(([k, v]) => <tr key={k} className="border-t border-gray-100"><td className="py-1.5">{k}%</td><td>{v}</td></tr>)}
              </tbody></table>
            ) : <p className="text-sm text-gray-500">La répartition des scores s'affiche à partir de 5 tests terminés, pour ne pas identifier les candidats.</p>}
          </section>

          <section>
            <h2 className="font-semibold text-gray-900 mb-2">4. Rappel</h2>
            <p className="text-sm text-gray-600">Ce document décrit la méthode utilisée et ne contient aucune donnée personnelle. Les résultats sont des indicateurs d'aide à la décision : la décision de recrutement reste prise par une personne. Ce dossier ne constitue pas un avis juridique ni une garantie de conformité (RGPD, discrimination, règlement européen sur l'IA) : faites-le valider par votre juriste.</p>
          </section>
        </>)}
      </div>
    </main>
  )
}
export default function Page() { return <Suspense><Dossier /></Suspense> }
