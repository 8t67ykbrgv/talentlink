'use client'
import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import SiteShell, { display } from '@/app/components/SiteShell'

export default function OffreDetail() {
  const { id } = useParams()
  const [offre, setOffre] = useState(null)
  const [loading, setLoading] = useState(true)
  const [testId, setTestId] = useState(null)

  useEffect(() => { fetchOffre() }, [id])

  async function fetchOffre() {
    let data = null
    try {
      const res = await fetch(`/api/offres/${id}`)
      if (res.ok) { const j = await res.json(); data = j.offre; setTestId(j.testId) }
    } catch {}
    setOffre(data)
    setLoading(false)
  }

  if (loading) return <SiteShell active="/offres"><p className="text-center py-20" style={{ color: 'rgba(255,255,255,.5)' }}>Chargement…</p></SiteShell>
  if (!offre) return (
    <SiteShell active="/offres">
      <div className="text-center py-20">
        <p className="text-white font-semibold mb-2">Cette offre n’est plus disponible</p>
        <Link href="/offres" className="underline" style={{ color: '#FBBF24' }}>Voir toutes les offres</Link>
      </div>
    </SiteShell>
  )

  const steps = ['Indiquez votre nom et votre email', 'Passez le test de compétences, une seule fois', 'Obtenez votre score, votre profil et, si vous êtes admis, votre certificat', 'Le recruteur voit votre profil sans votre nom, puis votre identité uniquement si vous êtes dans sa liste finale']
  return (
    <SiteShell active="/offres">
      <Link href="/offres" className="text-sm hover:text-white" style={{ color: 'rgba(255,255,255,.6)' }}>← Toutes les offres</Link>
      <article className="mt-5 rounded-2xl p-8" style={{ background: 'white', boxShadow: '0 24px 70px rgba(2,6,23,.4)', borderTop: '3px solid #FBBF24' }}>
        <div className="flex items-start gap-4 mb-6">
          <div className="w-14 h-14 rounded-xl flex items-center justify-center font-extrabold text-lg flex-shrink-0" style={{ background: '#0F172A', color: '#FBBF24' }}>
            {offre.companies?.name?.charAt(0) || 'E'}
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900" style={display}>{offre.title}</h1>
            <p className="text-slate-500 mt-1">{offre.companies?.name || 'Entreprise'}</p>
          </div>
        </div>
        {offre.description && <p className="text-slate-600 mb-6 leading-relaxed whitespace-pre-line">{offre.description}</p>}
        <dl className="grid grid-cols-3 gap-3 mb-8">
          {[[`${offre.threshold} %`, 'Seuil d’admission'], ['Certificat', 'Si vous êtes admis'], ['Gratuit', 'Pour le candidat']].map(([v, l]) => (
            <div key={l} className="rounded-xl p-4 text-center bg-slate-50">
              <dt className="text-base font-bold text-slate-900">{v}</dt>
              <dd className="text-xs text-slate-500 mt-1">{l}</dd>
            </div>
          ))}
        </dl>
        <section className="rounded-xl p-5 mb-6" style={{ background: '#FFFBEB', border: '1px solid #FDE68A' }}>
          <h2 className="text-sm font-bold mb-3" style={{ color: '#92400E' }}>Comment ça se passe</h2>
          <ol className="space-y-2.5">
            {steps.map((step, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="w-5 h-5 mt-0.5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ background: '#0F172A', color: '#FBBF24' }}>{i + 1}</span>
                <span className="text-sm text-slate-700">{step}</span>
              </li>
            ))}
          </ol>
        </section>
        {testId ? (
          <Link href={`/test/${testId}`} className="block w-full py-3.5 rounded-xl font-bold text-center transition hover:brightness-105" style={{ background: 'linear-gradient(135deg,#F59E0B,#FBBF24)', color: '#0F172A', boxShadow: '0 8px 28px rgba(245,158,11,.35)' }}>
            Passer le test
          </Link>
        ) : (
          <p className="text-center text-sm text-slate-500 bg-slate-50 rounded-xl py-3">Le test de cette offre n’est pas encore disponible.</p>
        )}
      </article>
    </SiteShell>
  )
}
