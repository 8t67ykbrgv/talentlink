import { supabase } from '@/lib/supabase'

// Appelle une route serveur en envoyant le jeton de connexion du recruteur.
// Renvoie { ok, status, data }. status 401 = non connecté.
export async function apiFetch(path, options = {}) {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return { ok: false, status: 401, data: { error: 'Connexion requise' } }
  const res = await fetch(path, {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: `Bearer ${session.access_token}`,
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    },
  })
  const data = await res.json().catch(() => ({}))
  return { ok: res.ok, status: res.status, data }
}
