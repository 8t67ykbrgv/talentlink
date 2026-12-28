import { createHmac, randomBytes } from 'crypto'

// Tirage aléatoire de variantes : les questions qui partagent le même `options.group`
// sont des variantes ; chaque candidat n'en reçoit qu'une par groupe.
// Le tirage est déterminé par une graine signée (ticket), pour que le serveur
// retrouve exactement les questions servies sans rien stocker.

function secret() {
  return process.env.SUPABASE_SERVICE_ROLE_KEY || 'dev-secret'
}

function sign(seed) {
  return createHmac('sha256', secret()).update(seed).digest('hex').slice(0, 32)
}

export function newTicket() {
  const seed = randomBytes(8).toString('hex')
  return `${seed}.${sign(seed)}`
}

export function readTicket(ticket) {
  const [seed, sig] = String(ticket || '').split('.')
  if (!seed || !sig || sig !== sign(seed)) return null
  return seed
}

function rng(seedHex) {
  let s = parseInt(seedHex.slice(0, 8), 16) >>> 0
  return () => {
    s = (s + 0x6D2B79F5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const hasGroups = (questions) => questions.some(q => q.options && q.options.group)

// questions triées par position ; renvoie la liste servie (une variante par groupe, ordre conservé)
export function drawQuestions(questions, seed) {
  const groups = {}
  questions.forEach(q => { const g = q.options && q.options.group; if (g) (groups[g] = groups[g] || []).push(q) })
  const rand = rng(seed)
  const chosen = {}
  Object.keys(groups).sort().forEach(g => { chosen[g] = groups[g][Math.floor(rand() * groups[g].length)].id })
  return questions.filter(q => { const g = q.options && q.options.group; return !g || chosen[g] === q.id })
}
