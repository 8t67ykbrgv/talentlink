'use client'
import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'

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
  const [questionTime, setQuestionTime] = useState(90)
  const [tabSwitches, setTabSwitches] = useState(0)
  const [warning, setWarning] = useState('')
  const [pasteCount, setPasteCount] = useState(0)
  const [duration, setDuration] = useState(30)
  const [poste, setPoste] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [started, setStarted] = useState(false)
  const [equipe, setEquipe] = useState(null) // jeton d'un salarié (Team DNA) : pas de nom ni d'email
  const [error, setError] = useState('')
  const sentRef = useRef(false)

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

  useEffect(() => {
    if (questions.length === 0 || !started) return
    setQuestionTime(90)
    const timer = setInterval(() => {
      setQuestionTime(t => {
        if (t <= 1) {
          if (current < questions.length - 1) setCurrent(c => c + 1)
          return 90
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [current, questions.length, started])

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

  function startTest(e) {
    e.preventDefault()
    if (!equipe && (!name.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim()))) {
      setError('Merci de renseigner un nom et un email valides.')
      return
    }
    setError('')
    setTimeLeft(duration * 60)
    setStarted(true)
  }

  function selectAnswer(questionId, value) {
    setAnswers({...answers, [questionId]: value})
  }

  async function submitTest() {
    if (sentRef.current) return
    sentRef.current = true
    setSubmitting(true)
    try {
      const res = await fetch(equipe ? '/api/equipe/submit' : '/api/submit-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(equipe ? { token: equipe, ticket, answers } : { testId: id, ticket, name, email, answers, tabSwitches, pasteCount }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erreur')
      router.push(equipe ? `/equipe/${equipe}/resultat` : `/resultats?s=${data.sessionId}`)
    } catch (e) {
      sentRef.current = false
      setSubmitting(false)
      setTimeLeft(null)
      setStarted(false)
      setError(e.message || "Impossible d'enregistrer le test")
    }
  }

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-400">Chargement du test...</div>
  if (questions.length === 0) return <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-400">Aucune question disponible</div>

  if (!started) return (
    <main className="min-h-screen flex items-center justify-center p-6" style={{ background: 'radial-gradient(ellipse at top, #1E293B 0%, #0F172A 60%)' }}>
      <form onSubmit={startTest} className="tl-rise bg-white rounded-3xl p-8 max-w-md w-full" style={{ boxShadow: '0 30px 80px rgba(0,0,0,0.45)', border: '1px solid rgba(245,158,11,0.35)' }}>
        <div className="inline-block rounded-lg px-3 py-1 mb-4" style={{ background: 'linear-gradient(135deg,#F59E0B,#FBBF24)' }}><span className="text-xs font-extrabold" style={{ color: '#0F172A' }}>TalentLink</span></div>
        <h1 className="text-xl font-bold text-gray-900 mb-1">{poste || 'Test de compétences'}</h1>
        <p className="text-sm text-gray-500 mb-6">{questions.length} questions · {duration} minutes. {equipe ? 'Vos résultats individuels ne sont visibles que par vous.' : 'Votre score sera certifié et ajouté au Talent Pool si vous réussissez.'}</p>
        {!equipe && (<>
        <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet</label>
        <input value={name} onChange={e => setName(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Sophie Martin" />
        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
        <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="sophie@email.com" />
        <p className="text-xs text-gray-400 mb-4">Le test est surveillé : changements d'onglet et copier-coller sont signalés au recruteur. Une seule tentative par email.</p>
        </>)}
        {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
        <button type="submit" className="w-full py-3 rounded-xl font-bold transition hover:brightness-105" style={{ background: 'linear-gradient(135deg,#F59E0B,#FBBF24)', color: '#0F172A', boxShadow: '0 6px 24px rgba(245,158,11,0.35)' }}>Commencer le test →</button>
      </form>
    </main>
  )

  const q = questions[current]
  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const progress = ((current + 1) / questions.length) * 100
  const questionProgress = (questionTime / 90) * 100

  return (
    <main className="min-h-screen bg-gray-50">
      <nav className="px-6 py-4 flex items-center justify-between" style={{ background: '#0F172A' }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#F59E0B,#FBBF24)' }}><span className="text-sm font-extrabold" style={{ color: '#0F172A' }}>TL</span></div>
          <span className="font-semibold text-white">{poste || 'Test en cours'}</span>
        </div>
        <div className="flex items-center gap-4">
          {tabSwitches > 0 && <span className="text-xs bg-orange-50 text-orange-600 px-2 py-1 rounded-full">⚠️ {tabSwitches} changement{tabSwitches > 1 ? 's' : ''} d'onglet</span>}
          <div className={`flex items-center gap-2 text-sm font-medium ${timeLeft < 300 ? 'text-red-400' : 'text-white/80'}`}>
            ⏱ {minutes}:{seconds < 10 ? '0' : ''}{seconds}
          </div>
        </div>
      </nav>

      <div className="h-1" style={{ background: '#1E293B' }}>
        <div className="h-1 transition-all" style={{ background: 'linear-gradient(90deg,#B45309,#FBBF24)', width: `${progress}%` }}></div>
      </div>

      {warning && (
        <div className="bg-orange-50 border-b border-orange-200 px-6 py-3 text-sm text-orange-700 text-center">
          {warning}
        </div>
      )}

      <div className="max-w-2xl mx-auto p-8">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm text-gray-500">Question {current + 1} / {questions.length}</span>
          <div className="flex items-center gap-3">
            <span className={`text-sm font-medium ${questionTime < 20 ? 'text-red-500' : 'text-gray-500'}`}>
              {questionTime}s
            </span>
            <span className={`text-xs px-3 py-1 rounded-full font-medium ${
              q.category === 'tech' ? 'bg-blue-50 text-blue-700' :
              q.category === 'soft' ? 'bg-purple-50 text-purple-700' :
              q.category === 'lang' ? 'bg-green-50 text-green-700' :
              'bg-orange-50 text-orange-700'
            }`}>{q.category}</span>
          </div>
        </div>

        <div className="h-1 bg-gray-200 rounded-full mb-6">
          <div className={`h-1 rounded-full transition-all ${questionTime < 20 ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${questionProgress}%` }}></div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
          <p className="text-lg font-medium text-gray-900 mb-6 leading-relaxed">{q.content}</p>

          {q.type === 'qcm' && q.options?.choices && (
            <div className="space-y-3">
              {q.options.choices.map((choice, i) => (
                <button key={i} onClick={() => selectAnswer(q.id, i)}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition ${answers[q.id] === i ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 hover:border-gray-300 text-gray-700'}`}>
                  <span className="font-medium mr-2">{choice.label}.</span>{choice.text}
                </button>
              ))}
            </div>
          )}

          {(q.type === 'open' || q.type === 'situation') && (
            <textarea value={answers[q.id] || ''} onChange={e => selectAnswer(q.id, e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 h-32 resize-none"
              placeholder="Rédigez votre réponse..." />
          )}

          {q.type === 'code' && (
            <textarea value={answers[q.id] || ''} onChange={e => selectAnswer(q.id, e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 h-40 resize-none font-mono bg-gray-900 text-green-400"
              placeholder="// Écrivez votre code ici..." />
          )}
        </div>

        <div className="flex gap-3">
          {current > 0 && (
            <button onClick={() => setCurrent(c => c - 1)} className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-200 transition">
              ← Précédent
            </button>
          )}
          {current < questions.length - 1 ? (
            <button onClick={() => setCurrent(c => c + 1)} className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700 transition">
              Suivant →
            </button>
          ) : (
            <button onClick={submitTest} disabled={submitting} className="flex-1 bg-green-600 text-white py-3 rounded-xl font-medium hover:bg-green-700 transition disabled:opacity-50">
              {submitting ? 'Calcul du score...' : 'Terminer le test ✓'}
            </button>
          )}
        </div>
      </div>
    </main>
  )
}
