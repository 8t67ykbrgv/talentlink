import { NextResponse } from 'next/server'

// Ancienne route d'envoi libre : désactivée (n'importe qui pouvait envoyer des emails).
// Utiliser /api/talent-pool/invite (réservé aux recruteurs connectés).
export async function POST() {
  return NextResponse.json({ error: 'Route désactivée' }, { status: 410 })
}
