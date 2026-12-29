// Informations légales de l'éditeur, lues dans les variables d'environnement (jamais inventées).
// Tant qu'une valeur manque, la page affiche un repère « À compléter » bien visible.
// Variables : NEXT_PUBLIC_LEGAL_NAME, _FORM, _CAPITAL, _SIRET, _ADDRESS, _DIRECTOR, _HOST_NOTE ; NEXT_PUBLIC_CONTACT_EMAIL ;
// NEXT_PUBLIC_LEGAL_REVIEWED=1 retire le bandeau « version provisoire » une fois les textes validés par un juriste.
export const LEGAL = {
  name: process.env.NEXT_PUBLIC_LEGAL_NAME,
  form: process.env.NEXT_PUBLIC_LEGAL_FORM,
  capital: process.env.NEXT_PUBLIC_LEGAL_CAPITAL,
  siret: process.env.NEXT_PUBLIC_LEGAL_SIRET,
  address: process.env.NEXT_PUBLIC_LEGAL_ADDRESS,
  director: process.env.NEXT_PUBLIC_LEGAL_DIRECTOR,
  contact: process.env.NEXT_PUBLIC_CONTACT_EMAIL,
  reviewed: process.env.NEXT_PUBLIC_LEGAL_REVIEWED === '1',
}
