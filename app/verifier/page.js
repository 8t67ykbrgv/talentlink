'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import SiteShell, { display } from '@/app/components/SiteShell'

export default function Verifier() {
  const [code, setCode] = useState('')
  const router = useRouter()
  function go(e) {
    e.preventDefault()
    const c = code.trim().toUpperCase()
    if (c) router.push(`/verifier/${encodeURIComponent(c)}`)
  }
  return (
    <SiteShell active="/verifier" narrow>
      <form onSubmit={go} className="rounded-2xl p-8" style={{ background: 'white', boxShadow: '0 24px 70px rgba(2,6,23,.4)', borderTop: '3px solid #FBBF24' }}>
        <h1 className="text-2xl font-extrabold text-slate-900 mb-2" style={display}>Vérifier un certificat</h1>
        <p className="text-sm text-slate-500 mb-6 leading-relaxed">Saisissez le code inscrit sur le certificat, ou scannez son QR code. Vous verrez le nom, le poste et les scores délivrés.</p>
        <label htmlFor="code" className="block text-sm font-medium text-slate-700 mb-1">Code de vérification</label>
        <input id="code" value={code} onChange={e => setCode(e.target.value)} placeholder="ex : 5F2F3E33" autoComplete="off"
          className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono tracking-widest mb-4 outline-none focus:ring-2 focus:ring-yellow-400" />
        <button type="submit" disabled={!code.trim()} className="w-full py-3 rounded-xl font-bold transition hover:brightness-105 disabled:opacity-50" style={{ background: 'linear-gradient(135deg,#F59E0B,#FBBF24)', color: '#0F172A' }}>Vérifier</button>
      </form>
    </SiteShell>
  )
}
