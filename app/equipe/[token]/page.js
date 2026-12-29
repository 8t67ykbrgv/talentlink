'use client'
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import CandidateShell from '@/app/components/CandidateShell'

export default function EquipeConsentement() {
  const { token } = useParams()
  const router = useRouter()
  const [info, setInfo] = useState(null)
  const [err, setErr] = useState('')
  const [ok, setOk] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    fetch(`/api/equipe/${token}`).then(async r => {
      const d = await r.json()
      if (!r.ok) setErr(d.error || 'Lien invalide'); else setInfo(d)
    }).catch(() => setErr('Impossible de charger la page'))
  }, [token])

  async function start() {
    setBusy(true)
    const r = await fetch(`/api/equipe/${token}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ consent: true }) })
    if (!r.ok) { setBusy(false); setErr('Impossible d’enregistrer votre accord'); return }
    router.push(`/test/${info.testId}?equipe=${token}`)
  }

  return (
    <CandidateShell width="max-w-lg">
      <div className="tl-card p-7 sm:p-8" style={{ boxShadow: '0 24px 60px rgba(11,21,48,.08)' }}>
        {err && !info && <p className="text-red-600 text-sm">{err}</p>}
        {!info && !err && <p className="text-gray-400">Chargement…</p>}
        {info && info.completed && (
          <>
            <h1 className="text-2xl font-bold mb-2" style={{ fontFamily: "var(--font-display), system-ui", letterSpacing: "-0.025em", color: "var(--ink)" }}>Vous avez déjà passé ce test</h1>
            <Link href={`/equipe/${token}/resultat`} className="font-semibold underline" style={{ color: "var(--gold-deep)" }}>Voir mon résultat</Link>
          </>
        )}
        {info && !info.completed && (
          <>
            <h1 className="text-2xl font-bold mb-2" style={{ fontFamily: "var(--font-display), system-ui", letterSpacing: "-0.025em", color: "var(--ink)" }}>Carte des compétences de l’équipe</h1>
            <p className="text-sm  mb-4">{info.company} propose à l’équipe « {info.teamName} » de passer un test pour identifier les compétences collectives et celles à renforcer.</p>
            <ul className="text-sm  space-y-2 mb-5 list-disc pl-5">
              <li><b>C’est facultatif.</b> Vous pouvez refuser, sans aucune conséquence.</li>
              <li><b>Votre résultat individuel n’est visible que par vous</b>, avec ce lien. Votre employeur ne le voit pas.</li>
              <li>Votre employeur voit uniquement des <b>moyennes d’équipe</b>, et seulement à partir de 5 personnes ayant répondu.</li>
              <li>Aucun nom ni email n’est enregistré. Ce test ne sert pas à vous évaluer individuellement et ne crée pas de profil candidat.</li>
              <li>Vous passez le test une seule fois avec ce lien.</li>
            </ul>
            <label className="flex items-start gap-3 text-sm  mb-5 cursor-pointer">
              <input type="checkbox" checked={ok} onChange={e => setOk(e.target.checked)} className="mt-1" />
              <span>J’ai lu ces informations et j’accepte librement de passer ce test.</span>
            </label>
            {err && <p className="text-red-600 text-sm mb-3">{err}</p>}
            <button onClick={start} disabled={!ok || busy} className="tl-btn tl-btn-gold w-full disabled:opacity-40">
              Commencer le test
            </button>
          </>
        )}
      </div>
    </CandidateShell>
  )
}
