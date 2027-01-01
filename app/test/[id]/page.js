'use client'
import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import CandidateShell from '@/app/components/CandidateShell'
import { Logo } from '@/app/components/SiteShell'

const CAT_LABELS = { tech: 'Technique', soft: 'Soft skills', lang: 'Langue', metier: 'Métier' }
// Temps par question selon son type (secondes) : lire un QCM, rédiger une réponse, écrire du code
const LIMITS = { qcm: 60, open: 180, situation: 180, code: 300 }
const limitOf = (q) => LIMITS[q?.type] || 90

export default function PasserTest() {
  const { id } = useParams()
  const router = useRouter()
  const [questions, setQuestions] = useState([])
  const [ticket, setTicket] = useState(null)
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [timeLeft, setTimeLeft] = useState(null)
  const [questionTime, setQuestionTime] = useState(60)
  const [tabSwitches, setTabSwitches] = useState(0)
  const [warning, setWarning] = useState('')
  const [pasteCount, setPasteCount] = useState(0)
  const [duration, setDuration] = useState(30)
  const [factor, setFactor] = useState(1)
  const [poste, setPoste] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [started, setStarted] = useState(false)
  const [equipe, setEquipe] = useState(null) // jeton d'un salarié (Team DNA) : pas de nom ni d'email
  const [error, setError] = useState('')
  const sentRef = useRef(false)
  const answersRef = useRef({})
  const tabsRef = useRef(0)
  const pasteRef = useRef(0)
  const timingsRef = useRef({})
  const startRef = useRef(0)
  useEffect(() => { answersRef.current = answers }, [answers])
  useEffect(() => { tabsRef.current = tabSwitches }, [tabSwitches])
  useEffect(() => { pasteRef.current = pasteCount }, [pasteCount])

  useEffect(() => { try { setEquipe(new URLSearchParams(window.location.search).get('equipe')) } catch (e) {} }, [])
  useEffect(() => { fetchTest() }, [id])

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        setTabSwitches(t => {
          const newCount = t + 1
          if (newCount >= 3) {
            setWarning('⚠️ Trop de changements d\'onglet détectés — votre session sera signalée au recruteur.')
          } else {
            setWarning(`⚠️ Changement d'onglet détecté (${newCount}/3) — évitez de quitter le test.`)
          }
          return newCount
        })
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [])

  useEffect(() => {
    const handlePaste = (e) => {
      if (e.target.tagName === 'TEXTAREA') {
        setPasteCount(p => p + 1)
        setWarning('⚠️ Copier-coller détecté — les réponses copiées sont signalées.')
      }
    }
    document.addEventListener('paste', handlePaste)
    return () => document.removeEventListener('paste', handlePaste)
  }, [])

  useEffect(() => {
    if (timeLeft === null) return
    if (timeLeft <= 0) { submitTest(); return }
    const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000)
    return () => clearTimeout(timer)
  }, [timeLeft])

  // Chaque question a son propre temps, mesuré avec une échéance (insensible aux onglets en veille).
  // On ne revient pas en arrière : le temps passé sur une question est enregistré en la quittant.
  useEffect(() => {
    if (questions.length === 0 || !started) return
    const q = questions[current]
    const limit = Math.round(limitOf(q) * factor)
    startRef.current = Date.now()
    const deadline = startRef.current + limit * 1000
    setQuestionTime(limit)
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      setQuestionTime(left)
      if (left <= 0) { clearInterval(timer); next() }
    }, 250)
    return () => clearInterval(timer)
  }, [current, questions.length, started])

  function leaveQuestion() {
    const q = questions[current]
    if (q) timingsRef.current[q.id] = Math.round((Date.now() - startRef.current) / 1000)
  }

  function next() {
    leaveQuestion()
    if (current < questions.length - 1) setCurrent(c => c + 1)
    else submitTest()
  }

  async function fetchTest() {
    try {
      const res = await fetch(`/api/test/${id}`)
      if (res.ok) {
        const data = await res.json()
        setQuestions(data.questions)
        setTicket(data.ticket || null)
        setDuration(data.test.duration_minutes)
        setPoste(data.test.poste)
      }
    } catch (e) {}
    setLoading(false)
  }

  async function startTest(e) {
    e.preventDefault()
    if (!equipe && (!name.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim()))) {
      setError('Merci de renseigner un nom et un email valides.')
      return
    }
    setError('')
    // Temps supplémentaire éventuellement prévu par le recruteur pour cet email (aménagement), sinon ×1.
    let f = 1
    if (!equipe) {
      try {
        const res = await fetch(`/api/test/${id}/accommodation`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email.trim() }) })
        if (res.ok) f = Number((await res.json()).factor) || 1
      } catch (e) {}
    }
    setFactor(f)
    setTimeLeft(Math.round(duration * 60 * f))
    setStarted(true)
  }

  function selectAnswer(questionId, value) {
    setAnswers({...answers, [questionId]: value})
  }

  async function submitTest() {
    if (sentRef.current) return
    sentRef.current = true
    leaveQuestion()
    setSubmitting(true)
    try {
      const res = await fetch(equipe ? '/api/equipe/submit' : '/api/submit-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(equipe ? { token: equipe, ticket, answers: answersRef.current } : { testId: id, ticket, name, email, answers: answersRef.current, tabSwitches: tabsRef.current, pasteCount: pasteRef.current, timings: timingsRef.current }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erreur')
      router.push(equipe ? `/equipe/${equipe}/resultat` : `/resultats?s=${data.sessionId}`)
    } catch (e) {
      sentRef.current = false
      setSubmitting(false)
      setTimeLeft(null)
      setStarted(false)
      setCurrent(0)
      timingsRef.current = {}
      setError(e.message || "Impossible d'enregistrer le test")
    }
  }

  if (loading) return <CandidateShell><p className="text-center" style={{ color: 'var(--ink-3)' }}>Chargement du test…</p></CandidateShell>
  if (questions.length === 0) return <CandidateShell><p className="text-center" style={{ color: 'var(--ink-3)' }}>Aucune question disponible</p></CandidateShell>

  const field = "w-full rounded-xl px-4 py-3 text-sm mb-4 focus:outline-none"
  const fieldStyle = { border: '1px solid var(--line)', background: '#fff', color: 'var(--ink)' }
  if (!started) return (
    <CandidateShell>
      <form onSubmit={startTest} className="tl-rise tl-card p-7 sm:p-8" style={{ boxShadow: '0 24px 60px rgba(11,21,48,.08)' }}>
        <span className="tl-eyebrow mb-3">Test de compétences</span>
        <h1 className="text-3xl font-bold mb-2" style={{ fontFamily: 'var(--font-display), system-ui', letterSpacing: '-0.03em', color: 'var(--ink)' }}>{poste || 'Test de compétences'}</h1>
        <div className="flex flex-wrap gap-2 mb-4">
          <span className="tl-chip">{questions.length} questions</span>
          <span className="tl-chip">{duration} minutes</span>
        </div>
        <p className="text-sm mb-6" style={{ color: 'var(--ink-2)' }}>{equipe ? 'Vos résultats individuels ne sont visibles que par vous.' : 'Votre score sera certifié et ajouté au Talent Pool si vous réussissez.'}</p>
        {!equipe && (<>
        <label htmlFor="nom" className="block text-sm font-medium mb-1.5" style={{ color: 'var(--ink)' }}>Nom complet</label>
        <input id="nom" value={name} onChange={e => setName(e.target.value)} className={field} style={fieldStyle} placeholder="Sophie Martin" />
        <label htmlFor="email" className="block text-sm font-medium mb-1.5" style={{ color: 'var(--ink)' }}>Email</label>
        <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} className={field} style={fieldStyle} placeholder="sophie@email.com" />
        <ul className="text-xs mb-5 space-y-1.5" style={{ color: 'var(--ink-3)', paddingLeft: 16, listStyle: 'disc' }}>
          <li>Chaque question a son temps : 1 minute pour un QCM, 3 minutes pour une réponse rédigée, 5 minutes pour du code. On ne revient pas en arrière.</li>
          <li>Le test n’est ni filmé ni enregistré. Les changements d’onglet, les copier-coller et les temps de réponse sont notés et visibles du recruteur, qui peut vous proposer un court échange de confirmation.</li>
          <li>Les réponses rédigées peuvent être corrigées avec l’aide d’une IA, selon une grille de critères. Votre nom et votre email ne lui sont pas transmis. Sinon, le recruteur les note lui-même ; en attendant, elles ne comptent pas dans votre score. Le recruteur reste responsable de la décision.</li>
          <li>N’indiquez pas votre nom ni vos coordonnées dans vos réponses : le recruteur peut les lire avant de connaître votre identité.</li>
          <li>Une seule tentative par email.</li>
        </ul>
        </>)}
        {error && <p className="text-sm mb-4" style={{ color: '#B42318' }}>{error}</p>}
        <button type="submit" className="tl-btn tl-btn-gold w-full" style={{ padding: '15px 22px' }}>Commencer le test</button>
      </form>
    </CandidateShell>
  )

  const q = questions[current]
  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const progress = ((current + 1) / questions.length) * 100
  const questionProgress = (questionTime / limitOf(q)) * 100

  return (
    <main className="min-h-screen" style={{ background: 'var(--surface)' }}>
      <header className="px-5 sm:px-6 py-3.5 flex items-center justify-between gap-3" style={{ background: '#fff', borderBottom: '1px solid var(--line)' }}>
        <div className="flex items-center gap-4 min-w-0">
          <Logo />
          <span className="hidden sm:block truncate text-sm" style={{ color: 'var(--ink-3)' }}>{poste || 'Test en cours'}</span>
        </div>
        <div className="flex items-center gap-3">
          {tabSwitches > 0 && <span className="tl-chip tl-chip-gold">{tabSwitches} changement{tabSwitches > 1 ? 's' : ''} d'onglet</span>}
          <div className="text-sm font-semibold tabular-nums" style={{ color: timeLeft < 300 ? '#B42318' : 'var(--ink)' }} aria-label="Temps restant">
            {minutes}:{seconds < 10 ? '0' : ''}{seconds}
          </div>
        </div>
      </header>

      <div className="h-1" style={{ background: 'var(--line)' }}>
        <div className="h-1 transition-all" style={{ background: 'linear-gradient(90deg,#F5A524,#FBBF24)', width: `${progress}%` }}></div>
      </div>

      {warning && (
        <div className="px-6 py-3 text-sm text-center" style={{ background: 'var(--gold-soft)', borderBottom: '1px solid #F6DDA6', color: 'var(--gold-deep)' }}>
          {warning}
        </div>
      )}

      <div className="max-w-2xl mx-auto px-5 py-8 sm:py-10">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-medium" style={{ color: 'var(--ink-2)' }}>Question {current + 1} sur {questions.length}</span>
          <div className="flex items-center gap-3">
            <span className="text-sm tabular-nums" style={{ color: questionTime < 15 ? '#B42318' : 'var(--ink-3)' }}>{questionTime >= 100 ? `${Math.floor(questionTime / 60)}:${String(questionTime % 60).padStart(2, '0')}` : `${questionTime} s`}</span>
            <span className="tl-chip">{CAT_LABELS[q.category] || q.category}</span>
          </div>
        </div>

        <div className="h-1 rounded-full mb-6" style={{ background: 'var(--line)' }}>
          <div className="h-1 rounded-full transition-all" style={{ width: `${questionProgress}%`, background: questionTime < 15 ? '#D92D20' : 'var(--gold)' }}></div>
        </div>

        <div className="tl-card p-6 sm:p-7 mb-6" style={{ boxShadow: '0 18px 48px rgba(11,21,48,.06)' }}>
          <p className="text-lg font-semibold mb-6 leading-relaxed" style={{ color: 'var(--ink)' }}>{q.content}</p>

          {q.type === 'qcm' && q.options?.choices && (
            <div className="space-y-3">
              {q.options.choices.map((choice, i) => {
                const on = answers[q.id] === i
                return (
                  <button key={i} onClick={() => selectAnswer(q.id, i)} aria-pressed={on}
                    className="w-full text-left px-4 py-3.5 rounded-xl text-sm transition"
                    style={{ border: on ? '1.5px solid var(--ink)' : '1px solid var(--line)', background: on ? 'var(--ink)' : '#fff', color: on ? '#fff' : 'var(--ink)' }}>
                    <span className="font-semibold mr-2" style={{ color: on ? 'var(--gold)' : 'var(--gold-deep)' }}>{choice.label}.</span>{choice.text}
                  </button>
                )
              })}
            </div>
          )}

          {(q.type === 'open' || q.type === 'situation') && (
            <textarea value={answers[q.id] || ''} onChange={e => selectAnswer(q.id, e.target.value)}
              className="w-full rounded-xl px-4 py-3 text-sm focus:outline-none h-36 resize-none"
              style={{ border: '1px solid var(--line)', color: 'var(--ink)' }}
              placeholder="Rédigez votre réponse…" />
          )}

          {q.type === 'code' && (
            <textarea value={answers[q.id] || ''} onChange={e => selectAnswer(q.id, e.target.value)}
              className="w-full rounded-xl px-4 py-3 text-sm focus:outline-none h-44 resize-none font-mono"
              style={{ border: '1px solid var(--ink)', background: 'var(--ink)', color: '#FDE9B8' }}
              placeholder="// Écrivez votre code ici…" />
          )}
        </div>

        <div className="flex gap-3">
          {current < questions.length - 1 ? (
            <button onClick={next} className="tl-btn tl-btn-ink flex-1">
              Suivant
            </button>
          ) : (
            <button onClick={submitTest} disabled={submitting} className="tl-btn tl-btn-gold flex-1 disabled:opacity-50">
              {submitting ? 'Correction en cours, quelques secondes…' : 'Terminer le test'}
            </button>
          )}
        </div>
      </div>
    </main>
  )
}
