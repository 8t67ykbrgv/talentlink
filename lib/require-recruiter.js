import { adminClient } from '@/lib/supabase-admin'

// Vérifie que la requête vient d'un recruteur connecté (jeton Supabase dans l'en-tête Authorization).
// Renvoie { db, user, email } ou { error, status }.
export async function requireRecruiter(req) {
  const auth = req.headers.get('authorization') || ''
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null
  if (!token) return { error: 'Connexion requise', status: 401 }

  const db = adminClient()
  const { data, error } = await db.auth.getUser(token)
  const authUser = data?.user
  if (error || !authUser?.email) return { error: 'Session invalide', status: 401 }
  if (!authUser.email_confirmed_at) return { error: 'Email non confirmé', status: 403 }

  const email = authUser.email.toLowerCase()
  const { data: user } = await db.from('users').select('id, role').eq('email', email).maybeSingle()
  if (!user || !['recruiter', 'admin'].includes(user.role)) {
    return { error: 'Accès réservé aux recruteurs', status: 403 }
  }
  return { db, user, email }
}
