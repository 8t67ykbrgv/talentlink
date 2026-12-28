import { NextResponse } from 'next/server'
import { requireRecruiter } from '@/lib/require-recruiter'
import { getOrCreateCompany, CATEGORIES } from '@/lib/company'

const TYPES = ['qcm', 'code', 'open', 'situation']

// Créer un test (et ses questions) pour une de mes offres
export async function POST(req) {
  const r = await requireRecruiter(req)
  if (r.error) return NextResponse.json({ error: r.error }, { status: r.status })
  const body = await req.json().catch(() => ({}))
  const title = String(body.title || '').trim().slice(0, 150)
  const duration = Math.max(5, Math.min(240, parseInt(body.duration_minutes) || 30))
  const qs = Array.isArray(body.questions) ? body.questions.slice(0, 100) : []
  if (!title || !body.offerId || qs.length === 0) return NextResponse.json({ error: 'Titre, offre et questions obligatoires' }, { status: 400 })

  const company = await getOrCreateCompany(r.db, r.user)
  const { data: offer } = await r.db.from('job_offers').select('id').eq('id', body.offerId).eq('company_id', company.id).maybeSingle()
  if (!offer) return NextResponse.json({ error: 'Offre introuvable' }, { status: 404 })

  const rows = []
  for (let i = 0; i < qs.length; i++) {
    const q = qs[i]
    const content = String(q.content || '').trim()
    if (!content || !TYPES.includes(q.type) || !CATEGORIES.includes(q.category)) {
      return NextResponse.json({ error: `Question ${i + 1} invalide` }, { status: 400 })
    }
    let options = null, correct = null
    const skill = String(q.skill || '').trim().slice(0, 60)
    const level = [1, 2, 3].includes(parseInt(q.level)) ? parseInt(q.level) : null
    const group = String(q.group || '').trim().slice(0, 40)
    const tag = (skill || group) ? { ...(skill ? { skill } : {}), ...(skill && level ? { level } : {}), ...(group ? { group } : {}) } : null
    if (q.type === 'qcm') {
      const texts = (Array.isArray(q.options) ? q.options : []).map(o => String(o || '').trim())
      const idx = parseInt(q.correct_answer)
      const kept = texts.map((t, k) => ({ t, k })).filter(x => x.t)
      const newIdx = kept.findIndex(x => x.k === idx)
      if (kept.length < 2 || newIdx < 0) return NextResponse.json({ error: `Question ${i + 1} : au moins 2 choix et une bonne réponse renseignés` }, { status: 400 })
      options = { choices: kept.map((x, k) => ({ label: String.fromCharCode(65 + k), text: x.t })), ...(tag || {}) }
      correct = { index: newIdx }
      if (Array.isArray(q.weights)) {
        // mise en situation : chaque réponse a un poids de 0 à 100
        correct.weights = kept.map(x => Math.max(0, Math.min(100, Math.round(Number(q.weights[x.k]) || 0))))
      }
    } else if (tag) {
      options = tag
    }
    rows.push({ type: q.type, category: q.category, content, options, correct_answer: correct, points: Math.max(1, Math.min(100, parseInt(q.points) || 10)), position: i })
  }

  const { data: test, error } = await r.db.from('tests').insert({ offer_id: offer.id, title, duration_minutes: duration, status: 'active' }).select('id').single()
  if (error) return NextResponse.json({ error: 'Impossible de créer le test' }, { status: 500 })
  const { error: qErr } = await r.db.from('questions').insert(rows.map(x => ({ ...x, test_id: test.id })))
  if (qErr) {
    await r.db.from('tests').delete().eq('id', test.id)
    return NextResponse.json({ error: "Impossible d'enregistrer les questions" }, { status: 500 })
  }
  return NextResponse.json({ id: test.id })
}
