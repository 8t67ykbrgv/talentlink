'use client'
import { useState } from 'react'
import Link from 'next/link'
import { apiFetch } from '@/lib/api-client'

const input = 'w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400'

export default function SurMesure() {
  const [f, setF] = useState({ job: '', skills: '', details: '', deadline: '', phone: '' })
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [needLogin, setNeedLogin] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setSending(true); setError('')
    const { ok, status, data } = await apiFetch('/api/recruteur/sur-mesure', { method: 'POST', body: JSON.stringify(f) })
    if (status === 401) setNeedLogin(true)
    else if (ok) setSent(true)
    else setError(data.error || "Impossible d'envoyer la demande")
    setSending(false)
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-yellow-400 rounded-lg flex items-center justify-center"><span className="text-navy text-sm font-bold" style={{ color: '#0F172A' }}>TL</span></div>
          <span className="font-semibold text-gray-900">TalentLink</span>
          <span className="text-gray-400">·</span>
          <span className="text-gray-500 text-sm">Test sur mesure</span>
        </div>
        <Link href="/recruteur" className="text-sm text-gray-500 hover:text-gray-700">← Dashboard</Link>
      </nav>
      <div className="max-w-xl mx-auto p-6 sm:p-8">
        {sent ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"><span className="text-green-600 text-2xl">✓</span></div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Demande envoyée</h1>
            <p className="text-gray-500 mb-6">Notre équipe revient vers vous par email pour préciser votre besoin et vous donner un devis.</p>
            <Link href="/recruteur" className="bg-gray-900 text-white px-5 py-2.5 rounded-xl text-sm font-medium">Retour au dashboard</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 space-y-5">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">Demander un test sur mesure</h1>
              <p className="text-gray-500 text-sm">Décrivez votre besoin : nous concevons le test avec vous et vous le validez avant sa mise en ligne. Le tarif d'un test sur mesure est différent de celui des tests génériques.</p>
            </div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Poste visé *</label>
              <input className={input} value={f.job} onChange={set('job')} maxLength={150} required placeholder="Ex : Responsable logistique" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Compétences à évaluer *</label>
              <textarea className={input} rows={4} value={f.skills} onChange={set('skills')} maxLength={1500} required placeholder="Techniques, comportementales, langues, outils métier..." /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Précisions</label>
              <textarea className={input} rows={3} value={f.details} onChange={set('details')} maxLength={2000} placeholder="Contexte, niveau attendu, durée souhaitée, nombre de candidats prévus..." /></div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Délai souhaité</label>
                <input className={input} value={f.deadline} onChange={set('deadline')} maxLength={100} placeholder="Ex : sous 2 semaines" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Téléphone (facultatif)</label>
                <input className={input} value={f.phone} onChange={set('phone')} maxLength={40} /></div>
            </div>
            {needLogin && <p className="text-sm text-red-600">Connexion requise. <Link href="/login" className="underline">Se connecter</Link></p>}
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button disabled={sending} className="w-full bg-yellow-400 text-gray-900 font-semibold py-3 rounded-xl hover:bg-yellow-500 transition disabled:opacity-50">
              {sending ? 'Envoi...' : 'Envoyer la demande'}
            </button>
            <p className="text-xs text-gray-400 text-center">Nous répondons à l'adresse email de votre compte.</p>
          </form>
        )}
      </div>
    </main>
  )
}
