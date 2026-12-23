'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function Verifier() {
  const [code, setCode] = useState('')
  const router = useRouter()
  function go(e) {
    e.preventDefault()
    const c = code.trim().toUpperCase()
    if (c) router.push(`/verifier/${encodeURIComponent(c)}`)
  }
  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
      <form onSubmit={go} className="bg-white rounded-2xl border border-gray-200 p-8 max-w-md w-full">
        <h1 className="text-xl font-bold text-gray-900 mb-1">Vérifier un certificat</h1>
        <p className="text-sm text-gray-500 mb-6">Saisissez le code de vérification inscrit sur le certificat, ou scannez son QR code.</p>
        <input value={code} onChange={e => setCode(e.target.value)} placeholder="ex : 5F2F3E33"
          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm font-mono tracking-widest mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700 transition">Vérifier</button>
      </form>
    </main>
  )
}
