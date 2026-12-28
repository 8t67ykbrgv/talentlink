'use client'
import { useState, useEffect } from 'react'
import { apiFetch } from '@/lib/api-client'
import { METIERS } from '@/lib/metiers'
import Link from 'next/link'
import { TEST_TEMPLATES, TEMPLATE_FAMILIES } from '@/lib/test-templates'
import { SOFT_MODULE } from '@/lib/soft-module'

const CRITERIA = [
  { key: 'tech', label: 'Technique' },
  { key: 'soft', label: 'Soft skills' },
  { key: 'lang', label: 'Langue' },
  { key: 'metier', label: 'Métier' },
]
const DEFAULT_WEIGHTS = { tech: 50, soft: 25, lang: 15, metier: 10 }
const STEP_LABELS = ['Le poste', 'Le test', 'Questions', 'Publication']

export default function CreerTest() {
  const [step, setStep] = useState(0)
  const [existingOffer, setExistingOffer] = useState(false)
  const [offerForm, setOfferForm] = useState({ title: '', description: '', threshold: 70, shortlistSize: 10, metier: '', specialite: '' })
  const [weights, setWeights] = useState(DEFAULT_WEIGHTS)
  const [createdOfferId, setCreatedOfferId] = useState('')
  const [testId, setTestId] = useState('')
  const [test, setTest] = useState({ title: '', duration_minutes: 30 })
  const [questions, setQuestions] = useState([])
  const [currentQ, setCurrentQ] = useState({ type: 'qcm', category: 'tech', content: '', points: 10, options: ['', '', '', ''], correct_answer: 0 })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [offers, setOffers] = useState([])
  const [offerId, setOfferId] = useState('')
  const [error, setError] = useState('')
  const [needLogin, setNeedLogin] = useState(false)
  const [templateUsed, setTemplateUsed] = useState('')
  const [family, setFamily] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    apiFetch('/api/recruteur/offers').then(({ ok, status, data }) => {
      if (status === 401) { setNeedLogin(true); return }
      if (!ok) { setError(data.error || 'Erreur de chargement'); return }
      setOffers(data.offers)
      const wanted = new URLSearchParams(window.location.search).get('offer')
      const found = data.offers.find(o => o.id === wanted)
      if (found) { setOfferId(found.id); setExistingOffer(true); setOfferForm(f => ({ ...f, title: found.title })); setStep(1) }
    })
  }, [])

  function applyTemplate(t) {
    setTest({ title: t.title, duration_minutes: t.duration_minutes })
    setQuestions(t.questions.map((q, i) => ({ ...q, options: [...q.options], id: Date.now() + i })))
    setTemplateUsed(t.id)
  }
  const hasSoftModule = questions.some(q => q.skill && SOFT_MODULE.competencies.includes(q.skill))
  function toggleSoftModule() {
    if (hasSoftModule) {
      setQuestions(questions.filter(q => !(q.skill && SOFT_MODULE.competencies.includes(q.skill))))
      setTest(t => ({ ...t, duration_minutes: Math.max(10, parseInt(t.duration_minutes) - SOFT_MODULE.duration_minutes) }))
    } else {
      const add = SOFT_MODULE.questions.map((q, i) => ({ ...q, options: [...q.options], weights: [...q.weights], id: Date.now() + 1000 + i }))
      setQuestions([...questions, ...add])
      setTest(t => ({ ...t, duration_minutes: Math.min(240, parseInt(t.duration_minutes) + SOFT_MODULE.duration_minutes) }))
    }
  }
  const totalWeight = CRITERIA.reduce((a, c) => a + (weights[c.key] || 0), 0)
  function goToTest() {
    setTest(t => t.title ? t : { ...t, title: `Test ${offerForm.title}` })
    setStep(1)
  }
  function clearTemplate() {
    setTest({ title: '', duration_minutes: 30 }); setQuestions([]); setTemplateUsed('')
  }

  function addQuestion() {
    if (!currentQ.content) return
    setQuestions([...questions, { ...currentQ, id: Date.now() }])
    setCurrentQ({ type: 'qcm', category: 'tech', content: '', points: 10, options: ['', '', '', ''], correct_answer: 0 })
  }

  function removeQuestion(id) {
    setQuestions(questions.filter(q => q.id !== id))
  }

  async function saveTest() {
    setSaving(true); setError('')
    let oid = offerId || createdOfferId
    if (!oid) {
      const r1 = await apiFetch('/api/recruteur/offers', { method: 'POST', body: JSON.stringify({ ...offerForm, weights }) })
      if (!r1.ok) { setError(r1.data.error || "Impossible de créer l'offre"); setSaving(false); return }
      oid = r1.data.id; setCreatedOfferId(oid)
    }
    const { ok, data } = await apiFetch('/api/recruteur/tests', {
      method: 'POST',
      body: JSON.stringify({
        offerId: oid, title: test.title, duration_minutes: parseInt(test.duration_minutes),
        questions: questions.map(q => ({ type: q.type, category: q.category, content: q.content, points: q.points, options: q.options, correct_answer: q.correct_answer, skill: q.skill, level: q.level, group: q.group, weights: q.weights })),
      }),
    })
    if (ok) { setTestId(data.id); setSaved(true) }
    else setError((data.error || 'Impossible de publier le test') + (!offerId ? ' Votre offre est bien créée : vous pouvez réessayer, elle ne sera pas dupliquée.' : ''))
    setSaving(false)
  }

  if (saved) return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
      <div className="bg-white rounded-2xl border border-gray-200 p-8 max-w-md w-full text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-green-600 text-2xl">✓</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{existingOffer ? 'Test créé !' : 'Offre publiée !'}</h1>
        <p className="text-gray-500 mb-4">{offerForm.title} · {questions.length} question{questions.length > 1 ? 's' : ''}</p>
        {testId && (
          <div className="bg-gray-50 rounded-xl px-3 py-2 text-xs text-gray-600 break-all mb-6 text-left">
            Votre offre est maintenant visible sur la page Offres, où les candidats passent le test en direct. Lien direct (facultatif) : <span className="font-mono">{typeof window !== 'undefined' ? window.location.origin : ''}/test/{testId}</span>
          </div>
        )}
        <div className="flex gap-3 justify-center">
          <Link href="/recruteur" className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 transition">
            Dashboard
          </Link>
          <button onClick={() => { window.location.href = '/recruteur/tests' }}
            className="bg-gray-100 text-gray-700 px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-200 transition">
            Créer une autre offre
          </button>
        </div>
      </div>
    </main>
  )

  return (
    <main className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-sm font-bold">TL</span>
          </div>
          <span className="font-semibold text-gray-900">TalentLink</span>
          <span className="text-gray-400">·</span>
          <span className="text-gray-500 text-sm">Nouvelle offre</span>
        </div>
        <Link href="/recruteur" className="text-sm text-gray-500 hover:text-gray-700">← Dashboard</Link>
      </nav>

      <div className="max-w-3xl mx-auto p-8">

        {/* Étapes */}
        <div className="flex items-center gap-3 mb-8 flex-wrap">
          {[0,1,2,3].filter(n => !(existingOffer && n === 0)).map((n, idx, arr) => (
            <div key={n} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${step >= n ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'}`}>{idx + 1}</div>
              <span className={`text-sm ${step >= n ? 'text-gray-900 font-medium' : 'text-gray-400'}`}>{STEP_LABELS[n]}</span>
              {idx < arr.length - 1 && <div className={`w-8 h-0.5 ${step > n ? 'bg-blue-600' : 'bg-gray-200'}`}></div>}
            </div>
          ))}
        </div>

        {needLogin && <p className="text-sm text-red-600 mb-4">Connexion requise. <Link href="/login" className="underline">Se connecter</Link></p>}

        {/* Étape 0 : le poste */}
        {step === 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">Le poste</h2>
            <p className="text-sm text-gray-500 mb-5">Une offre et son test se créent ensemble : décrivez d'abord le poste, vous choisirez le test juste après.</p>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Intitulé du poste</label>
                <input value={offerForm.title} onChange={e => setOfferForm({ ...offerForm, title: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="ex: Chargé de communication senior" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea value={offerForm.description} onChange={e => setOfferForm({ ...offerForm, description: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 h-24 resize-none" placeholder="Décrivez le poste..." />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">Poids de chaque critère dans le score global</label>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${totalWeight === 100 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
                    Total : {totalWeight}% {totalWeight === 100 ? '✓' : '(doit être 100%)'}
                  </span>
                </div>
                <div className="space-y-2">
                  {CRITERIA.map(c => (
                    <div key={c.key} className="flex items-center gap-3">
                      <span className="flex-1 text-sm text-gray-700">{c.label}</span>
                      <div className="flex items-center gap-2 w-32">
                        <input type="number" min="0" max="100" value={weights[c.key]}
                          onChange={e => setWeights({ ...weights, [c.key]: parseInt(e.target.value) || 0 })}
                          className="w-16 border border-gray-200 rounded-xl px-3 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        <span className="text-sm text-gray-500">%</span>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-400 mt-2">Chaque question du test appartient à l'un de ces critères. Un critère sans question n'est pas pris en compte.</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Famille de métier</label>
                  <select value={offerForm.metier} onChange={e => setOfferForm({ ...offerForm, metier: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm">
                    <option value="">Non précisée</option>
                    {METIERS.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Spécialité (facultatif)</label>
                  <input value={offerForm.specialite} maxLength={80} onChange={e => setOfferForm({ ...offerForm, specialite: e.target.value })}
                    placeholder="ex. Assistanat commercial" className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Seuil minimum d'admission : {offerForm.threshold}%</label>
                <input type="range" min="0" max="100" value={offerForm.threshold} onChange={e => setOfferForm({ ...offerForm, threshold: e.target.value })} className="w-full" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Liste finale : les {offerForm.shortlistSize} meilleurs candidats</label>
                <input type="number" min="1" max="200" value={offerForm.shortlistSize} onChange={e => setOfferForm({ ...offerForm, shortlistSize: parseInt(e.target.value) || 1 })}
                  className="w-24 border border-gray-200 rounded-xl px-3 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <p className="text-xs text-gray-400 mt-1">Vous voyez d'abord des candidats anonymes classés par score. Seule la liste finale (les meilleurs au-dessus du seuil) est dévoilée avec nom, email et CV, quand vous le décidez.</p>
              </div>
              <button onClick={goToTest} disabled={!offerForm.title.trim() || totalWeight !== 100}
                className="w-full bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700 transition disabled:opacity-50">
                Continuer → Choisir le test
              </button>
            </div>
          </div>
        )}

        {/* Étape 1 */}
        {step === 1 && (
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Partir d'un modèle</h2>
            <p className="text-sm text-gray-500 mb-4">Gagnez du temps : choisissez un modèle TalentLink, puis modifiez-le librement (questions, durée, titre).</p>
            <p className="text-sm text-gray-500 mb-4">Besoin d'un test conçu pour votre entreprise ? <Link href="/recruteur/sur-mesure" className="text-yellow-600 font-medium hover:underline">Demander un test sur mesure →</Link></p>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un métier (ex : comptable, commercial, RH...)"
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <div className="flex flex-wrap gap-2 mb-4">
              {['', ...TEMPLATE_FAMILIES].map(f => (
                <button key={f || 'all'} type="button" onClick={() => setFamily(f)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition ${family === f ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-200 text-gray-600 hover:border-blue-500'}`}>
                  {f || 'Tous'}
                </button>
              ))}
            </div>
            <div className="grid sm:grid-cols-2 gap-3 mb-2 max-h-96 overflow-y-auto pr-1">
              {TEST_TEMPLATES
                .filter(t => (!family || t.family === family) && (!search.trim() || (t.title + ' ' + t.description + ' ' + t.family).toLowerCase().includes(search.trim().toLowerCase())))
                .map(t => (
                <button key={t.id} type="button" onClick={() => applyTemplate(t)}
                  className={`text-left rounded-xl border p-4 transition ${templateUsed === t.id ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-500' : 'border-gray-200 hover:border-blue-500'}`}>
                  <div className="flex items-center gap-2 mb-1"><span className="text-xl">{t.icon}</span><span className="font-semibold text-gray-900 text-sm">{t.title}</span>{t.deep && <span className="text-[10px] font-bold uppercase tracking-wide bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full">Approfondi</span>}</div>
                  <p className="text-xs text-gray-500 mb-2">{t.description}</p>
                  <p className="text-xs text-gray-400">{t.questions.length} questions · {t.duration_minutes} min</p>
                </button>
              ))}
              {TEST_TEMPLATES.filter(t => (!family || t.family === family) && (!search.trim() || (t.title + ' ' + t.description + ' ' + t.family).toLowerCase().includes(search.trim().toLowerCase()))).length === 0 && (
                <p className="text-sm text-gray-400 col-span-2">Aucun modèle ne correspond. Vous pouvez créer un test de zéro ci-dessous.</p>
              )}
            </div>
            <p className="text-xs text-gray-400 mb-6">{TEST_TEMPLATES.length} modèles disponibles. Ils sont orientés France : relisez-les et adaptez-les à votre entreprise.</p>
            {templateUsed && (
              <p className="text-sm text-gray-600 mb-6 -mt-4">Modèle chargé. À l'étape suivante, vous pourrez supprimer ou ajouter des questions. <button type="button" onClick={clearTemplate} className="underline text-gray-500">Repartir de zéro</button></p>
            )}
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Informations du test</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Titre du test</label>
                <input value={test.title} onChange={e => setTest({...test, title: e.target.value})}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="ex: Test Data Engineer Senior" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Durée : {test.duration_minutes} minutes</label>
                <input type="range" min="10" max="120" step="5" value={test.duration_minutes}
                  onChange={e => setTest({...test, duration_minutes: e.target.value})} className="w-full" />
              </div>
              <div className="flex gap-3">
                {!existingOffer && <button onClick={() => setStep(0)} className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-200 transition">← Le poste</button>}
                <button onClick={() => test.title && setStep(2)} disabled={!test.title}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700 transition disabled:opacity-50">
                  Continuer →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Étape 2 */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-yellow-300 p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-1">Profil comportemental approfondi</h2>
                  <p className="text-sm text-gray-500">32 mises en situation couvrant 8 compétences (communication, collaboration, leadership, résilience, adaptabilité, organisation, orientation client, intégrité). Chaque réponse est notée de 0 à 100, et le candidat obtient un profil détaillé. Compter environ +{SOFT_MODULE.duration_minutes} minutes.</p>
                </div>
                <button type="button" onClick={toggleSoftModule}
                  className={`shrink-0 px-4 py-2.5 rounded-xl text-sm font-medium transition ${hasSoftModule ? 'bg-gray-100 text-gray-700 hover:bg-gray-200' : 'bg-yellow-500 text-white hover:bg-yellow-600'}`}>
                  {hasSoftModule ? 'Retirer le module' : 'Ajouter le module'}
                </button>
              </div>
              {hasSoftModule && <p className="text-xs text-green-700 mt-3">✓ Module ajouté ({SOFT_MODULE.questions.length} questions, durée du test portée à {test.duration_minutes} min).</p>}
            </div>
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Ajouter une question</h2>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                    <select value={currentQ.type} onChange={e => setCurrentQ({...currentQ, type: e.target.value})}
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="qcm">QCM</option>
                      <option value="open">Question ouverte</option>
                      <option value="code">Code</option>
                      <option value="situation">Mise en situation</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie</label>
                    <select value={currentQ.category} onChange={e => setCurrentQ({...currentQ, category: e.target.value})}
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="tech">Technique</option>
                      <option value="soft">Soft skills</option>
                      <option value="lang">Langue</option>
                      <option value="metier">Métier</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Question</label>
                  <textarea value={currentQ.content} onChange={e => setCurrentQ({...currentQ, content: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 h-24 resize-none"
                    placeholder="Rédigez votre question..." />
                </div>
                {currentQ.type === 'qcm' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Choix de réponses</label>
                    {currentQ.options.map((opt, i) => (
                      <div key={i} className="flex items-center gap-3 mb-2">
                        <input type="radio" name="correct" checked={currentQ.correct_answer === i}
                          onChange={() => setCurrentQ({...currentQ, correct_answer: i})} />
                        <input value={opt} onChange={e => {
                          const opts = [...currentQ.options]
                          opts[i] = e.target.value
                          setCurrentQ({...currentQ, options: opts})
                        }}
                          className="flex-1 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder={`Choix ${String.fromCharCode(65+i)}`} />
                      </div>
                    ))}
                    <p className="text-xs text-gray-400 mt-1">Sélectionnez la bonne réponse avec le bouton radio</p>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Groupe de variantes (facultatif)</label>
                  <input value={currentQ.group || ''} maxLength={40} onChange={e => setCurrentQ({...currentQ, group: e.target.value})}
                    placeholder="ex. calcul-1"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  <p className="text-xs text-gray-400 mt-1">Les questions du même groupe sont des variantes : chaque candidat n'en reçoit qu'une, tirée au hasard. Cela limite les fuites de réponses. Donnez-leur le même nombre de points.</p>
                </div>
                <button onClick={addQuestion} disabled={!currentQ.content}
                  className="w-full bg-gray-900 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-gray-800 transition disabled:opacity-50">
                  + Ajouter cette question
                </button>
              </div>
            </div>

            {questions.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-4">{questions.length} question{questions.length > 1 ? 's' : ''} ajoutée{questions.length > 1 ? 's' : ''}</h3>
                <div className="space-y-3">
                  {questions.map((q, i) => (
                    <div key={q.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                      <span className="text-xs font-medium text-gray-400 mt-0.5 w-4">{i+1}</span>
                      <div className="flex-1">
                        <div className="flex gap-2 mb-1">
                          <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{q.type}</span>
                          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{q.category}</span>
                          {q.skill && <span className="text-xs bg-yellow-50 text-yellow-800 px-2 py-0.5 rounded-full">{q.skill}{q.level ? ` · niveau ${q.level}` : ''}</span>}
                          {q.group && <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full">variante : {q.group}</span>}
                          {q.weights && <span className="text-xs bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full">mise en situation notée</span>}
                        </div>
                        <p className="text-sm text-gray-700">{q.content}</p>
                        {q.type === 'qcm' && (
                          <ul className="mt-1.5 space-y-0.5">
                            {q.options.map((o, k) => o && (
                              <li key={k} className={`text-xs ${k === q.correct_answer ? 'text-green-700 font-medium' : 'text-gray-400'}`}>
                                {k === q.correct_answer ? '✓' : '·'} {o}{q.weights ? ` (${q.weights[k]} %)` : ''}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                      <button onClick={() => removeQuestion(q.id)} className="text-gray-300 hover:text-red-500 text-lg">×</button>
                    </div>
                  ))}
                </div>
                <button onClick={() => setStep(3)} className="w-full mt-4 bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700 transition">
                  Continuer → Révision
                </button>
              </div>
            )}
          </div>
        )}

        {/* Étape 3 */}
        {step === 3 && (
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Révision avant publication</h2>
            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Poste</span>
                <span className="font-medium text-gray-900">{offerForm.title}</span>
              </div>
              {!existingOffer && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Seuil d'admission</span>
                  <span className="font-medium text-gray-900">{offerForm.threshold}%</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Titre</span>
                <span className="font-medium text-gray-900">{test.title}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Durée</span>
                <span className="font-medium text-gray-900">{test.duration_minutes} minutes</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Questions</span>
                <span className="font-medium text-gray-900">{questions.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Points total</span>
                <span className="font-medium text-gray-900">{questions.reduce((a, q) => a + q.points, 0)}</span>
              </div>
            </div>
            {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3 mb-4">{error}</div>}
            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-200 transition">
                ← Modifier
              </button>
              <button onClick={saveTest} disabled={saving || questions.length === 0}
                className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700 transition disabled:opacity-50">
                {saving ? 'Publication...' : existingOffer ? 'Publier le test' : "Publier l'offre et son test"}
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}