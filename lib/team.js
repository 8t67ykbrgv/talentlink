import { randomBytes } from 'crypto'

// Règle de confidentialité : aucune moyenne d'équipe sous ce nombre de réponses.
export const MIN_TEAM = 5

export const newInviteToken = () => randomBytes(18).toString('base64url')

// invites : lignes complétées { categories: {tech,soft,lang,metier|null}, skills: [{category,skill,level,points,score}] }
export function aggregateTeam(invites) {
  const n = invites.length
  if (n < MIN_TEAM) return null
  const cats = {}
  for (const c of ['tech', 'soft', 'lang', 'metier']) {
    const v = invites.map(i => i.categories?.[c]).filter(x => typeof x === 'number')
    if (v.length >= MIN_TEAM) cats[c] = Math.round(v.reduce((a, b) => a + b, 0) / v.length)
  }
  // Compétences : points et scores additionnés sur tous les salariés, jamais par personne.
  // Une compétence n'apparaît que si au moins MIN_TEAM personnes différentes y ont répondu.
  const by = {}
  invites.forEach((inv, idx) => {
    for (const r of (Array.isArray(inv.skills) ? inv.skills : [])) {
      if (!r.skill) continue
      const k = r.skill
      by[k] ||= { name: k, group: r.category === 'soft' ? 'soft' : r.category === 'lang' ? 'lang' : 'hard', got: 0, max: 0, who: new Set() }
      by[k].got += r.score; by[k].max += r.points; by[k].who.add(idx)
    }
  })
  const skills = Object.values(by).filter(s => s.who.size >= MIN_TEAM && s.max > 0)
    .map(s => ({ name: s.name, group: s.group, pct: Math.round(s.got / s.max * 100) }))
  skills.sort((a, b) => b.pct - a.pct)
  return {
    respondents: n,
    categories: cats,
    skills,
    strengths: skills.filter(s => s.pct >= 70).slice(0, 4),
    gaps: [...skills].reverse().filter(s => s.pct < 60).slice(0, 4),
  }
}
