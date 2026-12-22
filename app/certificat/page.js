import Link from 'next/link'

// Ancienne adresse (paramètres dans l'URL, falsifiable) : désactivée.
export default function Page() {
  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
      <div className="text-center">
        <p className="text-gray-500 mb-4">Les certificats s'ouvrent désormais avec leur code de vérification.</p>
        <Link href="/offres" className="text-blue-600 underline">Voir les offres</Link>
      </div>
    </main>
  )
}
