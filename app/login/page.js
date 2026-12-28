'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import SiteShell, { display } from '@/app/components/SiteShell'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState('login')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const router = useRouter()

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setMessage('Email ou mot de passe incorrect.')
      else router.push('/recruteur')
    } else {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) setMessage('Erreur lors de la création du compte.')
      else setMessage('Compte créé ! Vérifiez votre email pour confirmer.')
    }
    setLoading(false)
  }

  return (
    <SiteShell narrow>
      <div className="rounded-2xl p-8" style={{ background: 'white', boxShadow: '0 24px 70px rgba(2,6,23,.4)', borderTop: '3px solid #FBBF24' }}>
        <h1 className="text-2xl font-extrabold text-slate-900 mb-2" style={display}>
          {mode === 'login' ? 'Espace recruteur' : 'Créer un compte recruteur'}
        </h1>
        <p className="text-slate-500 mb-6 text-sm">
          {mode === 'login' ? 'Connectez-vous pour gérer vos offres, vos tests et vos candidats.' : 'Créez votre compte pour publier une offre et son test.'}
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">Email professionnel</label>
            <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email"
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-yellow-400"
              placeholder="vous@entreprise.fr" required />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">Mot de passe</label>
            <input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-yellow-400" required />
          </div>
          {message && <p role="status" className="text-sm" style={{ color: '#92400E' }}>{message}</p>}
          <button type="submit" disabled={loading}
            className="w-full py-3 rounded-xl font-bold transition hover:brightness-105 disabled:opacity-50" style={{ background: 'linear-gradient(135deg,#F59E0B,#FBBF24)', color: '#0F172A' }}>
            {loading ? 'Chargement…' : mode === 'login' ? 'Se connecter' : 'Créer mon compte'}
          </button>
        </form>
        <button onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
          className="w-full text-center text-sm text-slate-500 mt-4 hover:text-slate-800">
          {mode === 'login' ? 'Pas encore de compte ? Créer un compte' : 'Déjà un compte ? Se connecter'}
        </button>
        <p className="text-xs text-slate-400 text-center mt-4">Vous cherchez un emploi ? Pas besoin de compte : <a href="/offres" className="underline">passez un test directement</a>.</p>
      </div>
    </SiteShell>
  )
}
