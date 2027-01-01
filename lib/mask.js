// Masque dans un texte ce qui identifie directement le candidat : son nom, les emails, téléphones et liens.
// Aide, pas garantie : un candidat peut se rendre reconnaissable autrement (ancien employeur, ville…).
const ACC = { a: 'aàâäáã', c: 'cç', e: 'eéèêë', i: 'iîïí', o: 'oôöóõ', u: 'uùûüú', y: 'yÿ', n: 'nñ' }
const flat = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const fuzzy = (w) => [...flat(w)].map(ch => ACC[ch] ? `[${ACC[ch]}]` : ch.replace(/[^\p{L}\p{N}]/gu, '\\$&')).join('')

export function maskIdentity(text, { name } = {}) {
  if (typeof text !== 'string') return text ?? null
  let t = text.normalize('NFC')
    .replace(/[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]+/g, '[email masqué]')
    .replace(/(?:https?:\/\/|www\.)\S+/gi, '[lien masqué]')
    .replace(/(?<!\d)(?:(?:\+|00)33[\s.-]?|0)[1-9](?:[\s.-]?\d{2}){4}(?!\d)/g, '[téléphone masqué]')
  const tokens = [...new Set(String(name || '').split(/[\s'’-]+/).map(flat).filter(w => w.length >= 3))].sort((a, b) => b.length - a.length)
  for (const w of tokens) t = t.replace(new RegExp(`(?<![\\p{L}\\p{N}])${fuzzy(w)}(?![\\p{L}\\p{N}])`, 'giu'), '[nom masqué]')
  return t.replace(/\[nom masqué\](?:[\s'’-]+\[nom masqué\])+/g, '[nom masqué]')
}
