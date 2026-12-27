// Pseudonyme stable d'un candidat tant que son identité n'est pas dévoilée.
export function alias(id) {
  const h = String(id || '').replace(/-/g, '').slice(0, 4).toUpperCase()
  return `Candidat ${h || '????'}`
}
