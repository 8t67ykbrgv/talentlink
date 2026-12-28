import Link from 'next/link'
import SiteShell from '@/app/components/SiteShell'
import RadarChart from '@/app/components/RadarChart'
import NeuralBand from '@/app/components/NeuralBand'
import Parallax from '@/app/components/Parallax'

export const metadata = { title: { absolute: 'TalentLink — Le talent avant le CV' } }

/* ---------- Pastilles et petits éléments d'interface (exemples) ---------- */
function Example({ children = 'Données d’exemple' }) {
  return <span className="tl-example">{children}</span>
}

const POOL = [
  { rank: 1, id: 'Candidat 7F3A', score: 94, tags: ['Excel 96 %', 'Négociation 91 %'] },
  { rank: 2, id: 'Candidat C19D', score: 91, tags: ['Relation client 94 %', 'Excel 85 %'] },
  { rank: 3, id: 'Candidat 2B80', score: 88, tags: ['Facturation 90 %', 'Anglais 82 %'] },
  { rank: 4, id: 'Candidat E6A4', score: 86, tags: ['Organisation 92 %', 'Excel 80 %'] },
]

/* Réseau de neurones discret derrière une section, qui défile à contre-courant */
function NeuralLayer({ side = 'right', speed = -0.2 }) {
  const at = side === 'right' ? '85% 50%' : '15% 50%'
  const mask = `radial-gradient(ellipse 55% 75% at ${at}, #000 0%, transparent 80%)`
  return (
    <Parallax speed={speed} style={{ position: 'absolute', inset: '-12% 0', pointerEvents: 'none', WebkitMaskImage: mask, maskImage: mask }}>
      <div aria-hidden style={{ position: 'absolute', inset: 0 }}><NeuralBand light /></div>
    </Parallax>
  )
}

/* ---------- 1. Hero ---------- */
function Hero() {
  return (
    <section style={{ position: 'relative', overflow: 'hidden' }}>
      <div className="tl-grid-bg" aria-hidden style={{ position: 'absolute', inset: 0 }} />
      <Parallax speed={-0.25} style={{ position: 'absolute', inset: '-15% 0', pointerEvents: 'none', WebkitMaskImage: 'radial-gradient(ellipse 75% 75% at 72% 40%, #000 0%, transparent 78%)', maskImage: 'radial-gradient(ellipse 75% 75% at 72% 40%, #000 0%, transparent 78%)' }}>
        <div aria-hidden style={{ position: 'absolute', inset: 0 }}><NeuralBand light /></div>
      </Parallax>
      <div className="tl-wrap" style={{ position: 'relative', padding: 'clamp(48px,8vw,104px) 24px clamp(56px,8vw,96px)' }}>
        <div className="grid gap-14 lg:grid-cols-[1.05fr_1fr] items-center">
          <div className="tl-in">
            <h1 className="tl-h1">Le talent<br />avant le CV.</h1>
            <p className="tl-lead" style={{ marginTop: 24 }}>
              TalentLink évalue les candidats sur ce qu’ils savent faire : un test en ligne, un score expliqué, un certificat que l’on peut vérifier. Les recruteurs comparent des profils anonymes, classés par compétences.
            </p>
            <div className="flex flex-wrap gap-3" style={{ marginTop: 32 }}>
              <Link href="/login" className="tl-btn tl-btn-ink">Je recrute</Link>
              <Link href="/offres" className="tl-btn tl-btn-line">Je cherche un poste</Link>
            </div>
            <p style={{ marginTop: 18, color: 'var(--ink-3)', fontSize: 14 }}>Gratuit pour les candidats. Aucun CV demandé pour passer un test.</p>
          </div>

          {/* Aperçu produit */}
          <Parallax speed={0.1}><div className="tl-in" style={{ position: 'relative', animationDelay: '.15s' }} role="img" aria-label="Exemple d’écran : classement de candidats anonymes pour une offre d’assistant commercial">
            <div className="tl-card" style={{ boxShadow: '0 30px 80px -20px rgba(11,21,48,.25), 0 2px 6px rgba(11,21,48,.06)', overflow: 'hidden' }}>
              <div className="flex items-center justify-between px-5 py-3.5" style={{ borderBottom: '1px solid var(--line)', background: 'var(--surface)' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14.5, color: 'var(--ink)' }}>Talent Pool</div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-3)' }}>Assistant(e) commercial(e)</div>
                </div>
                <Example />
              </div>
              <div className="flex flex-wrap gap-2 px-5 pt-4">
                <span className="tl-chip tl-chip-gold">Commercial</span>
                <span className="tl-chip">Technique ≥ 60 %</span>
                <span className="tl-chip">Soft skills ≥ 80 %</span>
              </div>
              <ul style={{ listStyle: 'none', margin: 0, padding: '10px 12px 96px' }}>
                {POOL.map(c => (
                  <li key={c.id} className="flex items-center gap-3 rounded-xl px-3 py-3" style={{ background: c.rank === 1 ? 'var(--gold-soft)' : 'transparent' }}>
                    <span className="tl-num" style={{ fontSize: 26, width: 28, color: c.rank === 1 ? 'var(--gold-deep)' : 'var(--ink-3)', textAlign: 'center' }}>{c.rank}</span>
                    <div className="min-w-0 flex-1">
                      <div style={{ fontWeight: 600, fontSize: 14.5, color: 'var(--ink)' }}>{c.id}</div>
                      <div className="flex flex-wrap gap-x-3" style={{ fontSize: 12.5, color: 'var(--ink-3)' }}>{c.tags.map(t => <span key={t}>{t}</span>)}</div>
                    </div>
                    <div style={{ width: 64, textAlign: 'right' }}>
                      <div style={{ fontWeight: 700, fontSize: 17, color: 'var(--ink)' }}>{c.score} %</div>
                      <div aria-hidden style={{ height: 4, borderRadius: 4, background: 'var(--line)', marginTop: 4 }}><div style={{ width: `${c.score}%`, height: '100%', borderRadius: 4, background: 'var(--gold)' }} /></div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <Parallax speed={-0.16} className="hidden sm:block" style={{ position: 'absolute', left: -28, bottom: -36 }}><div className="tl-card" style={{ padding: '16px 20px', boxShadow: '0 20px 50px -12px rgba(11,21,48,.3)' }}>
              <div style={{ fontSize: 12.5, color: 'var(--ink-3)' }}>Votre classement</div>
              <div className="flex items-baseline gap-2">
                <span className="tl-num" style={{ fontSize: 44, color: 'var(--ink)', lineHeight: 1 }}>1 204e</span>
                <span style={{ fontSize: 13.5, color: 'var(--ink-2)' }}>sur 8 000</span>
              </div>
              <div className="flex items-center justify-between gap-4" style={{ marginTop: 6 }}>
                <span className="tl-chip tl-chip-gold" style={{ padding: '3px 9px' }}>Meilleurs 15 %</span>
                <Example>Exemple</Example>
              </div>
            </div></Parallax>
          </div></Parallax>
        </div>
      </div>
    </section>
  )
}

/* ---------- 2. Bandeau de preuves ---------- */
const STRIP = [
  ['Score calculé sur le serveur', 'Les bonnes réponses ne quittent jamais nos serveurs.'],
  ['Une tentative par personne', 'Le même email ne peut pas repasser un test.'],
  ['Anonymes d’abord', 'L’identité n’apparaît qu’en fin de sélection.'],
  ['Certificat vérifiable', 'Un code et un QR code, contrôlables en ligne.'],
]
function Strip() {
  return (
    <section style={{ borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)', background: '#fff' }}>
      <div className="tl-wrap" style={{ padding: 0 }}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4" style={{ gap: 1, background: 'var(--line)', borderLeft: '1px solid var(--line)', borderRight: '1px solid var(--line)' }}>
          {STRIP.map(([t, d]) => (
            <div key={t} style={{ padding: '26px 24px', background: '#fff' }}>
              <div style={{ fontWeight: 650, color: 'var(--ink)', fontSize: 15.5 }}>{t}</div>
              <div style={{ color: 'var(--ink-3)', fontSize: 14, marginTop: 4, lineHeight: 1.5 }}>{d}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- 3 et 4. Deux publics ---------- */
function Feature({ title, children }) {
  return (
    <li className="flex gap-3.5">
      <span aria-hidden style={{ marginTop: 3, width: 20, height: 20, borderRadius: 6, background: 'var(--gold-soft)', border: '1px solid #F6DDA6', color: 'var(--gold-deep)', display: 'grid', placeItems: 'center', fontSize: 12, fontWeight: 800, flexShrink: 0 }}>✓</span>
      <div>
        <div style={{ fontWeight: 650, color: 'var(--ink)', fontSize: 16.5 }}>{title}</div>
        <div style={{ color: 'var(--ink-2)', fontSize: 15.5, lineHeight: 1.55, marginTop: 2 }}>{children}</div>
      </div>
    </li>
  )
}

const WEIGHTS = [['Compétences techniques', 40], ['Soft skills', 30], ['Langue', 15], ['Connaissance du métier', 15]]

function ForRecruiters() {
  return (
    <section id="recruteurs" style={{ padding: 'clamp(64px,9vw,120px) 0', position: 'relative', overflow: 'hidden' }}>
      <NeuralLayer side="right" />
      <div className="tl-wrap grid gap-14 lg:grid-cols-2 items-center" style={{ position: 'relative' }}>
        <div>
          <p style={{ color: 'var(--gold-deep)', fontWeight: 650, fontSize: 15, marginBottom: 12 }}>Pour les recruteurs</p>
          <h2 className="tl-h2">Un test à votre mesure, des candidats enfin comparables.</h2>
          <ul style={{ listStyle: 'none', padding: 0, margin: '32px 0 0', display: 'grid', gap: 22 }}>
            <Feature title="Vos critères, vos pondérations">QCM, code, questions ouvertes ou mises en situation. Vous répartissez 100 % entre technique, soft skills, langue et métier.</Feature>
            <Feature title="Des candidats anonymes">Vous comparez des profils sans nom ni photo. Les identités ne sont dévoilées que pour votre liste finale.</Feature>
            <Feature title="Un Talent Pool filtrable">Filtrez par famille de métier, par compétence technique ou par soft skill, et invitez les profils qui vous intéressent.</Feature>
            <Feature title="La carte des compétences de votre équipe">Vos collaborateurs répondent en anonyme, à partir de 5 personnes : vous voyez ce qui manque avant de recruter.</Feature>
          </ul>
          <div style={{ marginTop: 34 }}><Link href="/login" className="tl-btn tl-btn-ink">Créer mon espace recruteur</Link></div>
        </div>

        <Parallax speed={0.14}><div className="tl-card" style={{ padding: 28, background: 'var(--surface)' }} role="img" aria-label="Exemple : répartition de la pondération d’un test">
          <div className="flex items-center justify-between" style={{ marginBottom: 20 }}>
            <div style={{ fontWeight: 700, color: 'var(--ink)' }}>Pondération du test</div>
            <Example />
          </div>
          <div style={{ display: 'grid', gap: 18 }}>
            {WEIGHTS.map(([l, v]) => (
              <div key={l}>
                <div className="flex justify-between" style={{ fontSize: 14.5, color: 'var(--ink-2)', marginBottom: 7 }}><span>{l}</span><strong style={{ color: 'var(--ink)' }}>{v} %</strong></div>
                <div style={{ height: 10, borderRadius: 10, background: '#fff', border: '1px solid var(--line)' }}><div style={{ width: `${v * 2}%`, height: '100%', borderRadius: 10, background: 'var(--ink)' }} /></div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between" style={{ marginTop: 24, paddingTop: 18, borderTop: '1px solid var(--line)' }}>
            <span style={{ fontSize: 14.5, color: 'var(--ink-2)' }}>Seuil d’admission</span>
            <span className="tl-chip tl-chip-gold" style={{ fontSize: 14, fontWeight: 650 }}>60 %</span>
          </div>
        </div></Parallax>
      </div>
    </section>
  )
}

function ForCandidates() {
  return (
    <section id="candidats" style={{ padding: 'clamp(64px,9vw,120px) 0', background: '#fff', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)', position: 'relative', overflow: 'hidden' }}>
      <NeuralLayer side="left" speed={-0.22} />
      <div className="tl-wrap grid gap-14 lg:grid-cols-2 items-center" style={{ position: 'relative' }}>
        <Parallax speed={0.14} className="order-2 lg:order-1"><div className="tl-card" style={{ padding: 28, background: 'var(--surface)' }} role="img" aria-label="Exemple : résultat d’un candidat avec profil de compétences et classement">
          <div className="flex items-center justify-between" style={{ marginBottom: 6 }}>
            <div style={{ fontWeight: 700, color: 'var(--ink)' }}>Votre résultat</div>
            <Example />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4" style={{ paddingTop: 8 }}>
            <div style={{ padding: '18px 34px' }}>
              <RadarChart size={230} maxLabel={14} labelFactor={1.22} scores={{ Excel: 90, Facturation: 82, Écoute: 78, Organisation: 85, Anglais: 70, Négociation: 74 }} />
            </div>
            <div>
              <div className="flex items-baseline gap-2" style={{ whiteSpace: 'nowrap' }}><span className="tl-num" style={{ fontSize: 56, lineHeight: 1, color: 'var(--ink)' }}>82 %</span><span style={{ color: 'var(--ink-3)', fontSize: 14 }}>score global</span></div>
              <span className="tl-chip tl-chip-gold" style={{ marginTop: 10 }}>Admis · certificat délivré</span>
              <div style={{ marginTop: 16, fontSize: 14.5, color: 'var(--ink-2)', whiteSpace: 'nowrap' }}>Classement : <strong style={{ color: 'var(--ink)' }}>1 204e sur 8 000</strong></div>
            </div>
          </div>
        </div></Parallax>

        <div className="order-1 lg:order-2">
          <p style={{ color: 'var(--gold-deep)', fontWeight: 650, fontSize: 15, marginBottom: 12 }}>Pour les candidats</p>
          <h2 className="tl-h2">Prouvez ce que vous savez faire, pas seulement ce que votre CV raconte.</h2>
          <ul style={{ listStyle: 'none', padding: 0, margin: '32px 0 0', display: 'grid', gap: 22 }}>
            <Feature title="Le CV n’entre pas dans la note">Votre score vient de vos réponses : ni votre école, ni votre parcours, ni votre photo.</Feature>
            <Feature title="Un profil de compétences détaillé">Vous voyez vos points forts, vos axes de progression et un plan pour vous améliorer.</Feature>
            <Feature title="Un certificat vérifiable">Si vous êtes admis, vous obtenez un certificat avec un code et un QR code que tout recruteur peut contrôler.</Feature>
            <Feature title="Un classement par offre">Situez-vous parmi les autres candidats du même test, quand le nombre de participants le permet.</Feature>
          </ul>
          <div style={{ marginTop: 34 }}><Link href="/offres" className="tl-btn tl-btn-gold">Voir les offres</Link></div>
        </div>
      </div>
    </section>
  )
}

/* ---------- 5. Déroulé (vraie séquence) ---------- */
const STEPS = [
  ['Le recruteur publie une offre', 'Il choisit ses critères et compose son test.'],
  ['Les candidats passent le test', 'En ligne, une seule fois, sans CV.'],
  ['Les profils sont classés', 'Le score est calculé sur le serveur ; les candidats restent anonymes.'],
  ['Le recruteur fait sa sélection', 'Il dévoile l’identité des finalistes et les invite à un entretien.'],
]
function Steps() {
  return (
    <section style={{ padding: 'clamp(64px,9vw,120px) 0', position: 'relative', overflow: 'hidden' }}>
      <NeuralLayer side="right" speed={-0.18} />
      <div className="tl-wrap" style={{ position: 'relative' }}>
        <h2 className="tl-h2" style={{ maxWidth: 640 }}>De l’offre à l’entretien, en quatre étapes.</h2>
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4" style={{ listStyle: 'none', padding: 0, margin: '48px 0 0' }}>
          {STEPS.map(([t, d], i) => (
            <li key={t}><Parallax speed={i * 0.05} style={{ borderTop: '2px solid ' + (i === 0 ? 'var(--gold)' : 'var(--ink)'), paddingTop: 18 }}>
              <span className="tl-num" style={{ fontSize: 30, color: 'var(--gold-deep)' }}>{i + 1}</span>
              <div style={{ fontWeight: 650, color: 'var(--ink)', fontSize: 17.5, marginTop: 4 }}>{t}</div>
              <p style={{ color: 'var(--ink-2)', fontSize: 15.5, lineHeight: 1.55, margin: '6px 0 0' }}>{d}</p>
            </Parallax></li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ---------- 6. Talent Pool (bande sombre) ---------- */
function Pool() {
  const cards = [
    ['Classement général', 'Meilleurs 4 %', 'Rang 312 sur 8 000'],
    ['Compétences techniques', 'Meilleurs 11 %', 'Rang 880 sur 8 000'],
    ['Soft skills', '1er du classement', 'Écoute, organisation, collaboration'],
  ]
  return (
    <section style={{ position: 'relative', overflow: 'hidden', background: 'var(--ink)', padding: 'clamp(64px,9vw,120px) 0' }}>
      <NeuralBand />
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 70% at 15% 40%, rgba(11,21,48,.95), rgba(11,21,48,.35) 70%, transparent)' }} aria-hidden />
      <div className="tl-wrap" style={{ position: 'relative' }}>
        <h2 className="tl-h2" style={{ color: '#fff', maxWidth: 640 }}>Un Talent Pool où chaque profil se mesure.</h2>
        <p style={{ color: 'rgba(255,255,255,.74)', fontSize: 18, lineHeight: 1.6, maxWidth: 560, margin: '18px 0 44px' }}>
          Chaque offre a son classement. Les recruteurs repèrent les meilleurs par métier et par compétence ; les candidats voient leur rang, leur percentile et ce qu’ils peuvent améliorer. Le classement s’affiche une fois un nombre minimum de candidats atteint, pour rester significatif.
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          {cards.map(([t, big, sub], i) => (
            <Parallax key={t} speed={[0.12, 0.0, -0.12][i]}><div style={{ borderRadius: 18, padding: 24, background: 'rgba(255,255,255,.07)', border: '1px solid rgba(255,255,255,.16)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)' }}>
              <div style={{ color: 'rgba(255,255,255,.7)', fontSize: 14.5 }}>{t}</div>
              <div className="tl-num" style={{ color: '#FBBF24', fontSize: 38, lineHeight: 1.1, margin: '8px 0' }}>{big}</div>
              <div style={{ color: 'rgba(255,255,255,.6)', fontSize: 13.5 }}>{sub}</div>
            </div></Parallax>
          ))}
        </div>
        <p style={{ marginTop: 16, fontSize: 12.5, color: 'rgba(255,255,255,.55)' }}>Données d’exemple, pour illustrer l’affichage.</p>
      </div>
    </section>
  )
}

/* ---------- 7. Confiance ---------- */
const PROOFS = [
  ['Un score calculé sur le serveur', 'Les bonnes réponses ne quittent jamais nos serveurs. Le navigateur du candidat ne peut pas les lire ni modifier le résultat.'],
  ['Le CV n’entre pas dans la note', 'La note vient des réponses au test et des critères choisis par le recruteur. Ni le nom, ni l’école, ni la photo.'],
  ['Une tentative par personne', 'Chaque adresse email passe un test une seule fois. Les changements d’onglet et les copier-coller sont signalés au recruteur.'],
  ['Des candidats anonymes d’abord', 'Le recruteur compare des profils anonymes. L’identité n’est dévoilée que pour la liste finale, par une action volontaire.'],
  ['Un certificat qui se vérifie', 'Chaque certificat porte un code et un QR code. N’importe qui peut en contrôler l’authenticité sur la page de vérification.'],
  ['Un dossier de transparence', 'Pour chaque offre, le recruteur peut imprimer la méthode, la pondération et des statistiques anonymisées.'],
]
function Trust() {
  return (
    <section style={{ padding: 'clamp(64px,9vw,120px) 0', position: 'relative', overflow: 'hidden' }}>
      <NeuralLayer side="left" speed={-0.2} />
      <div className="tl-wrap" style={{ position: 'relative' }}>
        <h2 className="tl-h2" style={{ maxWidth: 640 }}>Ce que vous pouvez vérifier vous-même.</h2>
        <p className="tl-lead" style={{ marginTop: 16 }}>Un test ne vaut que si l’on peut lui faire confiance. TalentLink aide à décider ; il ne remplace ni l’entretien ni le jugement du recruteur.</p>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" style={{ marginTop: 44 }}>
          {PROOFS.map(([t, d], i) => (
            <Parallax key={t} speed={[0.0, 0.07, 0.14][i % 3]}><div className="tl-card" style={{ padding: '24px 24px 26px', height: '100%' }}>
              <h3 style={{ fontFamily: 'var(--font-display), system-ui', fontSize: 18.5, fontWeight: 650, color: 'var(--ink)', margin: 0, letterSpacing: '-0.015em' }}>{t}</h3>
              <p style={{ color: 'var(--ink-2)', fontSize: 15.5, lineHeight: 1.6, margin: '8px 0 0' }}>{d}</p>
            </div></Parallax>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- 8. Appel final ---------- */
function Final() {
  return (
    <section style={{ padding: '0 0 clamp(64px,9vw,110px)' }}>
      <div className="tl-wrap">
        <div style={{ background: 'var(--ink)', borderRadius: 28, padding: 'clamp(40px,7vw,80px) clamp(24px,5vw,72px)', position: 'relative', overflow: 'hidden' }}>
          <div aria-hidden style={{ position: 'absolute', inset: 0, opacity: .8 }}><NeuralBand /></div>
          <div aria-hidden style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 50% 90% at 100% 100%, rgba(245,165,36,.28), transparent 70%)' }} />
          <div style={{ position: 'relative', maxWidth: 620 }}>
            <h2 className="tl-h2" style={{ color: '#fff' }}>Prouvez ce que vous savez. Trouvez ceux qui savent.</h2>
            <div className="flex flex-wrap gap-3" style={{ marginTop: 30 }}>
              <Link href="/login" className="tl-btn tl-btn-gold">Je recrute</Link>
              <Link href="/offres" className="tl-btn" style={{ background: 'rgba(255,255,255,.1)', color: '#fff', borderColor: 'rgba(255,255,255,.25)' }}>Je cherche un poste</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <SiteShell bare>
      <Hero />
      <Strip />
      <ForRecruiters />
      <ForCandidates />
      <Steps />
      <Pool />
      <Trust />
      <Final />
    </SiteShell>
  )
}
