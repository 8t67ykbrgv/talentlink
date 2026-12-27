import { redirect } from 'next/navigation'

// Ancienne page d'inscription : le candidat passe désormais directement le test d'une offre.
export default function CandidatPage() {
  redirect('/offres')
}
