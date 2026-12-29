import Link from 'next/link'
import SiteShell from '@/app/components/SiteShell'
import RadarChart from '@/app/components/RadarChart'
import NeuralBand from '@/app/components/NeuralBand'
import HeroReveal from '@/app/components/HeroReveal'
import HeroTitle from '@/app/components/HeroTitle'
import ProofGrid from '@/app/components/ProofGrid'
import Parallax from '@/app/components/Parallax'
import FlowText from '@/app/components/FlowText'
import SkillRibbon from '@/app/components/SkillRibbon'
import NeuralNodes from '@/app/components/NeuralNodes'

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
function NeuralLayer({ side = 'right', speed = -0.2, opacity = 1 }) {
  const at = side === 'right' ? '85% 50%' : '15% 50%'
  const mask = `radial-gradient(ellipse 55% 75% at ${at}, #000 0%, transparent 80%)`
  return (
    <Parallax speed={speed} style={{ position: 'absolute', inset: '-12% 0', pointerEvents: 'none', opacity, WebkitMaskImage: mask, maskImage: mask }}>
      <div aria-hidden style={{ position: 'absolute', inset: 0 }}><NeuralBand light /></div>
    </Parallax>
  )
}

/* Taches de couleur douces : c'est ce que le verre déforme et floute */
function Orbs({ items }) {
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {items.map((o, i) => (
        <Parallax key={i} speed={o.speed ?? -0.1} style={{ position: 'absolute', left: o.x, top: o.y, width: o.size, height: o.size, marginLeft: -o.size / 2, marginTop: -o.size / 2 }}>
          <div className="tl-orb" style={{ inset: 0, background: `radial-gradient(circle, ${o.color}, transparent 66%)` }} />
        </Parallax>
      ))}
    </div>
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
      <Orbs items={[{ x: '76%', y: '30%', size: 520, color: 'rgba(255,160,40,.55)', speed: -0.12 }, { x: '90%', y: '75%', size: 460, color: 'rgba(70,110,255,.30)', speed: -0.2 }, { x: '52%', y: '85%', size: 380, color: 'rgba(255,120,60,.28)', speed: -0.08 }]} />
      <div className="tl-wrap" style={{ position: 'relative', padding: 'clamp(48px,8vw,104px) 24px clamp(56px,8vw,96px)' }}>
        <div className="grid gap-14 lg:grid-cols-[1.05fr_1fr] items-center">
          <div className="tl-in">
            <HeroTitle />
            <HeroReveal>
            <p className="tl-lead" style={{ marginTop: 24 }}>
              TalentLink évalue les candidats sur ce qu’ils savent faire : un test en ligne, un score expliqué, un certificat que l’on peut vérifier. Les recruteurs comparent des profils anonymes, classés par compétences.
            </p>
            <div className="flex flex-wrap gap-3" style={{ marginTop: 32 }}>
              <Link href="/login" className="tl-btn tl-btn-ink">Je recrute</Link>
              <Link href="/offres" className="tl-btn lg-btn">Je cherche un poste</Link>
            </div>
            <p style={{ marginTop: 18, color: 'var(--ink-3)', fontSize: 14 }}>Gratuit pour les candidats. Aucun CV demandé pour passer un test.</p>
            </HeroReveal>
          </div>

          {/* Aperçu produit */}
          <Parallax speed={0.1}><div className="tl-in" style={{ position: 'relative', animationDelay: '.15s' }} role="img" aria-label="Exemple d’écran : classement de candidats anonymes pour une offre d’assistant commercial">
            <div className="lg" style={{ borderRadius: 22, overflow: 'hidden' }}>
              <div className="flex items-center justify-between px-5 py-3.5" style={{ borderBottom: '1px solid rgba(11,21,48,.07)', background: 'rgba(255,255,255,.35)' }}>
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
            <Parallax speed={-0.16} className="hidden sm:block" style={{ position: 'absolute', left: -28, bottom: -78 }}><div className="lg" style={{ padding: '16px 20px', borderRadius: 20 }}>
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

/* ---------- Manifeste : texte qui s'écoule ---------- */
function Manifesto() {
  return (
    <section style={{ position: 'relative', overflow: 'hidden', background: 'var(--ink)', minHeight: '100vh', display: 'flex', alignItems: 'center', padding: 'clamp(96px,14vw,200px) 0' }}>
      <Parallax speed={-0.18} style={{ position: 'absolute', inset: '-12% 0' }}><NeuralBand /></Parallax>
      <div aria-hidden style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 70% 80% at 30% 50%, rgba(11,21,48,.9), rgba(11,21,48,.35) 75%, transparent)' }} />
      <div className="tl-wrap" style={{ position: 'relative' }}>
        <FlowText
          minOpacity={0}
          rise
          hlColor="#FBBF24"
          text="Un {CV} raconte un parcours. Un {test} montre ce que la personne sait faire, ici et maintenant. {TalentLink} remet les choses dans le bon ordre : *d’abord les {compétences},* ensuite le {CV}, puis la {rencontre}."
          style={{ fontFamily: 'var(--font-display), system-ui', fontWeight: 700, letterSpacing: '-0.035em', lineHeight: 1.12, color: '#fff', fontSize: 'clamp(30px, 4.8vw, 62px)', maxWidth: 980, margin: 0, textWrap: 'balance' }}
        />
      </div>
    </section>
  )
}

/* ---------- Ruban de compétences ---------- */
function Ribbon() {
  return (
    <section style={{ padding: 'clamp(24px,4vw,48px) 0 clamp(56px,8vw,100px)' }}>
      <div className="tl-wrap" style={{ marginBottom: 28 }}>
        <h2 className="tl-h2" style={{ maxWidth: 560 }}>Des compétences mesurées une par une.</h2>
        <p style={{ marginTop: 10, color: 'var(--ink-3)', fontSize: 14.5 }}>Exemples de compétences que vous pouvez tester.</p>
      </div>
      <SkillRibbon rows={[
        ['Excel', 'Négociation', 'Relation client', 'Facturation', 'Anglais', 'Organisation', 'Écoute', 'Reporting'],
        ['Paie', 'Comptabilité', 'Rédaction', 'Gestion de projet', 'Droit du travail', 'SQL', 'Esprit d’équipe', 'Prise d’initiative'],
      ]} />
    </section>
  )
}

/* ---------- Recruteurs : défilement collant, un mini-écran par bénéfice ---------- */
const WEIGHTS = [['Compétences techniques', 40], ['Soft skills', 30], ['Langue', 15], ['Connaissance du métier', 15]]

function Panel({ n, title, text, children }) {
  return (
    <article className="lg" style={{ padding: 'clamp(22px,3vw,34px)', borderRadius: 22 }}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 style={{ fontFamily: 'var(--font-display), system-ui', fontWeight: 700, letterSpacing: '-0.02em', fontSize: 'clamp(20px,2.2vw,26px)', color: 'var(--ink)', margin: 0 }}>{title}</h3>
          <p style={{ color: 'var(--ink-2)', fontSize: 16, lineHeight: 1.55, margin: '8px 0 0', maxWidth: 480 }}>{text}</p>
        </div>
        <span className="tl-num" style={{ fontSize: 34, color: 'var(--gold-deep)', lineHeight: 1 }} aria-hidden>{n}</span>
      </div>
      <div role="img" style={{ marginTop: 22, borderRadius: 14, background: 'rgba(255,255,255,.55)', border: '1px solid rgba(11,21,48,.07)', padding: 20 }}>{children}</div>
      <div style={{ marginTop: 10 }}><Example /></div>
    </article>
  )
}

function ForRecruiters() {
  return (
    <section id="recruteurs" style={{ padding: 'clamp(56px,8vw,110px) 0', position: 'relative', overflow: 'hidden' }}>
      <NeuralLayer side="right" />
      <Orbs items={[{ x: '80%', y: '22%', size: 480, color: 'rgba(255,165,50,.40)' }, { x: '62%', y: '70%', size: 520, color: 'rgba(80,120,255,.22)', speed: -0.16 }]} />
      <div className="tl-wrap grid gap-12 lg:grid-cols-[0.9fr_1.1fr]" style={{ position: 'relative', alignItems: 'start' }}>
        <div className="lg:sticky" style={{ top: 120 }}>
          <p className="tl-eyebrow" style={{ marginBottom: 14 }}>Pour les recruteurs</p>
          <h2 className="tl-h2">Un test à votre mesure, des candidats enfin comparables.</h2>
          <p className="tl-lead" style={{ marginTop: 18 }}>Vous définissez ce qui compte pour le poste. TalentLink mesure, classe et vous laisse décider.</p>
          <div style={{ marginTop: 30 }}><Link href="/login" className="tl-btn tl-btn-ink">Créer mon espace recruteur</Link></div>
        </div>

        <div style={{ display: 'grid', gap: 24 }}>
          <Panel n="1" title="Vos critères, vos pondérations" text="QCM, code, questions ouvertes ou mises en situation. Vous répartissez 100 % entre technique, soft skills, langue et métier.">
            <div style={{ display: 'grid', gap: 14 }}>
              {WEIGHTS.map(([l, v]) => (
                <div key={l}>
                  <div className="flex justify-between" style={{ fontSize: 14, color: 'var(--ink-2)', marginBottom: 6 }}><span>{l}</span><strong style={{ color: 'var(--ink)' }}>{v} %</strong></div>
                  <div style={{ height: 9, borderRadius: 9, background: '#fff', border: '1px solid var(--line)' }}><div style={{ width: `${v * 2}%`, height: '100%', borderRadius: 9, background: 'var(--ink)' }} /></div>
                </div>
              ))}
              <div className="flex items-center justify-between" style={{ paddingTop: 12, borderTop: '1px solid var(--line)', fontSize: 14, color: 'var(--ink-2)' }}>Seuil d’admission <span className="tl-chip tl-chip-gold" style={{ fontWeight: 650 }}>60 %</span></div>
            </div>
          </Panel>

          <Panel n="2" title="Anonymes jusqu’à la liste finale" text="Vous comparez des profils sans nom ni photo. Les identités ne sont dévoilées que pour votre liste finale, par une action volontaire.">
            <div style={{ display: 'grid', gap: 10 }}>
              <div className="flex items-center justify-between rounded-xl bg-white px-4 py-3" style={{ border: '1px solid var(--line)' }}>
                <div><div style={{ fontWeight: 650, color: 'var(--ink)', fontSize: 15 }}>Candidat 7F3A</div><div style={{ fontSize: 13, color: 'var(--ink-3)' }}>Score 94 % · profil anonyme</div></div>
                <span className="tl-chip">Anonyme</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-white px-4 py-3" style={{ border: '1px solid #F6DDA6' }}>
                <div><div style={{ fontWeight: 650, color: 'var(--ink)', fontSize: 15, filter: 'blur(5px)', userSelect: 'none' }} aria-hidden>Prénom Nom</div><div style={{ fontSize: 13, color: 'var(--ink-3)' }}>Liste finale · identité masquée</div></div>
                <span className="tl-chip tl-chip-gold">Dévoiler</span>
              </div>
            </div>
          </Panel>

          <Panel n="3" title="Un Talent Pool filtrable" text="Filtrez par famille de métier, par compétence technique ou par soft skill, et invitez les profils qui vous intéressent.">
            <div className="flex flex-wrap gap-2" style={{ marginBottom: 16 }}>
              <span className="tl-chip tl-chip-gold">Commercial</span><span className="tl-chip">Assistanat commercial</span><span className="tl-chip">Excel ≥ 80 %</span><span className="tl-chip">Soft skills ≥ 60 %</span>
            </div>
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="tl-num" style={{ fontSize: 52, lineHeight: 1, color: 'var(--ink-3)', textDecoration: 'line-through', textDecorationColor: 'var(--line)' }}>8 000</span>
              <span aria-hidden style={{ color: 'var(--ink-3)', fontSize: 22 }}>→</span>
              <span className="tl-num" style={{ fontSize: 64, lineHeight: 1, color: 'var(--ink)' }}>126</span>
              <span style={{ color: 'var(--ink-2)', fontSize: 15 }}>profils correspondent</span>
            </div>
          </Panel>

          <Panel n="4" title="La carte des compétences de votre équipe" text="Vos collaborateurs répondent en anonyme, à partir de 5 personnes : vous voyez ce qui manque avant de recruter.">
            <div style={{ display: 'grid', gap: 14 }}>
              {[['Excel', 82, 85], ['Relation client', 76, 80], ['Négociation', 48, 75]].map(([l, v, target]) => (
                <div key={l}>
                  <div className="flex justify-between" style={{ fontSize: 14, color: 'var(--ink-2)', marginBottom: 6 }}><span>{l}</span><span>équipe {v} % · cible {target} %</span></div>
                  <div style={{ position: 'relative', height: 9, borderRadius: 9, background: '#fff', border: '1px solid var(--line)' }}>
                    <div style={{ width: `${v}%`, height: '100%', borderRadius: 9, background: v < target - 15 ? 'var(--gold)' : 'var(--ink)' }} />
                    <span aria-hidden style={{ position: 'absolute', left: `${target}%`, top: -4, width: 2, height: 17, background: 'var(--gold-deep)' }} />
                  </div>
                </div>
              ))}
              <span className="tl-chip tl-chip-gold" style={{ justifySelf: 'start' }}>Axe d’amélioration : négociation</span>
            </div>
          </Panel>
        </div>
      </div>
    </section>
  )
}

/* ---------- Candidats : blocs de tailles différentes ---------- */
function Tile({ children, style, dark = false, className = '' }) {
  return <div className={`${dark ? 'lg-rim' : 'lg'} ${className}`} style={{ borderRadius: 22, padding: 'clamp(20px,2.6vw,30px)', ...(dark ? { border: '1px solid rgba(255,255,255,.14)', background: 'var(--ink)' } : {}), position: 'relative', overflow: 'hidden', ...style }}>{children}</div>
}
function TileTitle({ children, dark }) {
  return <h3 style={{ fontFamily: 'var(--font-display), system-ui', fontWeight: 700, letterSpacing: '-0.02em', fontSize: 'clamp(19px,2vw,23px)', margin: 0, color: dark ? '#fff' : 'var(--ink)' }}>{children}</h3>
}
const QR = '1110111010101111011001010111001110101101101001110010111011010101'.split('').map(Number)

function ForCandidates() {
  return (
    <section id="candidats" style={{ padding: 'clamp(56px,8vw,110px) 0', background: '#fff', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)', position: 'relative', overflow: 'hidden' }}>
      <NeuralLayer side="left" speed={-0.22} />
      <Orbs items={[{ x: '18%', y: '55%', size: 520, color: 'rgba(255,165,50,.38)' }, { x: '78%', y: '40%', size: 540, color: 'rgba(80,120,255,.22)', speed: -0.16 }]} />
      <div className="tl-wrap" style={{ position: 'relative' }}>
        <p className="tl-eyebrow" style={{ marginBottom: 14 }}>Pour les candidats</p>
        <h2 className="tl-h2" style={{ maxWidth: 760 }}>Prouvez ce que vous savez faire, pas seulement ce que votre CV raconte.</h2>
        <p style={{ marginTop: 10 }}><Example /></p>

        <Parallax minWidth={1024} speed={0.03} style={{ marginTop: 40 }}><div className="grid gap-4 lg:grid-cols-12">
          <div className="lg:col-span-6 lg:row-span-2"><Tile style={{ height: '100%' }}>
            <TileTitle>Un profil de compétences détaillé</TileTitle>
            <p style={{ color: 'var(--ink-2)', fontSize: 15.5, lineHeight: 1.55, margin: '8px 0 0', maxWidth: 420 }}>Vos points forts, vos axes de progression et un plan pour vous améliorer.</p>
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2" style={{ marginTop: 18 }} role="img" aria-label="Exemple de profil de compétences">
              <div style={{ padding: '18px 34px' }}><RadarChart size={250} maxLabel={14} labelFactor={1.22} scores={{ Excel: 90, Facturation: 82, Écoute: 78, Organisation: 85, Anglais: 70, Négociation: 74 }} /></div>
              <div style={{ whiteSpace: 'nowrap' }}>
                <span className="tl-num" style={{ fontSize: 64, lineHeight: 1, color: 'var(--ink)' }}>82 %</span>
                <div style={{ color: 'var(--ink-3)', fontSize: 14, margin: '4px 0 10px' }}>score global</div>
                <span className="tl-chip tl-chip-gold">Admis · certificat délivré</span>
              </div>
            </div>
          </Tile></div>

          <div className="lg:col-span-6"><Tile dark style={{ height: '100%' }}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <TileTitle dark>Un certificat vérifiable</TileTitle>
                <p style={{ color: 'rgba(255,255,255,.72)', fontSize: 15.5, lineHeight: 1.55, margin: '8px 0 0', maxWidth: 300 }}>Un code et un QR code que tout recruteur peut contrôler en ligne.</p>
                <div style={{ marginTop: 18, fontFamily: 'ui-monospace, monospace', letterSpacing: '.2em', color: '#FBBF24', fontSize: 17 }}>5F2F3E33</div>
              </div>
              <div aria-hidden style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 3, width: 112, flexShrink: 0, padding: 10, background: '#fff', borderRadius: 12 }}>
                {QR.map((c, i) => <span key={i} style={{ aspectRatio: '1', background: c ? 'var(--ink)' : 'transparent', borderRadius: 1.5 }} />)}
              </div>
            </div>
          </Tile></div>

          <div className="lg:col-span-3"><Tile className="lg-gold" style={{ height: '100%' }}>
            <TileTitle>Un classement par offre</TileTitle>
            <div className="tl-num" style={{ fontSize: 'clamp(44px,5vw,58px)', lineHeight: 1.05, color: 'var(--ink)', marginTop: 12 }}>1 204e</div>
            <div style={{ color: 'var(--ink-2)', fontSize: 14.5 }}>sur 8 000, quand le nombre de participants le permet</div>
          </Tile></div>

          <div className="lg:col-span-3"><Tile style={{ height: '100%' }}>
            <TileTitle>Le CV n’entre pas dans la note</TileTitle>
            <div className="flex items-center gap-2 flex-wrap" style={{ marginTop: 16 }} aria-hidden>
              <span className="tl-chip" style={{ textDecoration: 'line-through' }}>CV</span>
              <span className="tl-chip" style={{ textDecoration: 'line-through' }}>École</span>
              <span className="tl-chip" style={{ textDecoration: 'line-through' }}>Photo</span>
            </div>
            <p style={{ color: 'var(--ink-2)', fontSize: 14.5, lineHeight: 1.5, margin: '12px 0 0' }}>Seules vos réponses comptent.</p>
          </Tile></div>
        </div></Parallax>
        <div style={{ marginTop: 32 }}><Link href="/offres" className="tl-btn tl-btn-gold">Voir les offres</Link></div>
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
      <NeuralLayer side="right" speed={-0.18} opacity={0.4} />
      <div className="tl-wrap" style={{ position: 'relative' }}>
        <h2 className="tl-h2" style={{ maxWidth: 640 }}>De l’offre à l’entretien, en quatre étapes.</h2>
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4" style={{ listStyle: 'none', padding: 0, margin: '48px 0 0' }}>
          {STEPS.map(([t, d], i) => (
            <li key={t}><Parallax minWidth={1024} speed={i * 0.05} style={{ borderTop: '2px solid ' + (i === 0 ? 'var(--gold)' : 'var(--ink)'), paddingTop: 18 }}>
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

/* ---------- 6. Talent Pool : constellation de neurones-textes ---------- */
const NODES = [
  { x: 2, y: 8, title: 'Compétences techniques', body: 'Ce que la personne sait faire concrètement : outils, méthodes, calculs.' },
  { x: 31, y: 36, title: 'Soft skills', body: 'Écoute, organisation, collaboration, mesurés par des mises en situation.' },
  { x: 56, y: 6, title: 'Langue', body: 'Le niveau de langue utile au poste, sans se fier à un diplôme.' },
  { x: 76, y: 38, title: 'Connaissance du métier', body: 'Les règles et les usages du secteur, vérifiés par des questions concrètes.' },
  { x: 6, y: 66, title: 'Anonymat', body: 'Les profils restent sans nom ni photo jusqu’à votre liste finale.' },
  { x: 46, y: 70, title: 'Classement', gold: true, body: 'Un rang par offre, par compétence et par métier, quand le volume le permet.' },
]
const LINKS = [[0, 1], [1, 2], [2, 3], [1, 4], [1, 5], [3, 5], [4, 5], [0, 4]]

function Pool() {
  const cards = [
    ['Classement général', 'Meilleurs 4 %', 'Rang 312 sur 8 000'],
    ['Compétences techniques', 'Meilleurs 11 %', 'Rang 880 sur 8 000'],
    ['Soft skills', '1er du classement', 'Écoute, organisation, collaboration'],
  ]
  return (
    <section style={{ position: 'relative', overflow: 'hidden', background: 'var(--ink)', padding: 'clamp(72px,10vw,130px) 0' }}>
      <Parallax speed={-0.15} style={{ position: 'absolute', inset: '-10% 0', opacity: .75 }}><NeuralBand /></Parallax>
      <div aria-hidden style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 70% at 15% 30%, rgba(11,21,48,.92), rgba(11,21,48,.3) 70%, transparent)' }} />
      <div className="tl-wrap" style={{ position: 'relative' }}>
        <h2 className="tl-h2" style={{ color: '#fff', maxWidth: 640 }}>Un Talent Pool où chaque profil se mesure.</h2>
        <p style={{ color: 'rgba(255,255,255,.74)', fontSize: 18, lineHeight: 1.6, maxWidth: 560, margin: '18px 0 0' }}>
          Chaque offre a son classement. Les recruteurs repèrent les meilleurs par métier et par compétence ; les candidats voient leur rang et ce qu’ils peuvent améliorer.
        </p>
        <p className="tl-hover-hint" style={{ color: 'rgba(255,255,255,.5)', fontSize: 13.5, margin: '10px 0 0' }}>Survolez un neurone pour le déployer.</p>
        <NeuralNodes nodes={NODES} links={LINKS} />
        <div className="grid gap-4 md:grid-cols-3" style={{ marginTop: 56 }}>
          {cards.map(([t, big, sub], i) => (
            <Parallax key={t} minWidth={1024} speed={[0.1, 0.0, -0.1][i]}><div className="lg lg-dark" style={{ borderRadius: 20, padding: 24 }}>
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
  { title: 'Un score calculé sur le serveur', summary: 'Les bonnes réponses ne quittent jamais nos serveurs. Le navigateur du candidat ne peut pas les lire ni modifier le résultat.', detail: 'Quand un candidat termine son test, son navigateur envoie uniquement ses réponses. Le serveur les corrige, calcule le score et l’enregistre. Les corrigés ne sont jamais transmis à la page : il n’y a rien à lire ni à modifier côté candidat.' },
  { title: 'Le CV n’entre pas dans la note', summary: 'La note vient des réponses au test et des critères choisis par le recruteur. Ni le nom, ni l’école, ni la photo.', detail: 'Le score global est une moyenne pondérée de quatre critères : technique, soft skills, langue et métier. Le recruteur choisit le poids de chacun, pour un total de 100 %. Aucune information de CV, d’école ou de photo n’entre dans le calcul.' },
  { title: 'Une tentative par personne', summary: 'Chaque adresse email passe un test une seule fois. Les changements d’onglet et les copier-coller sont signalés au recruteur.', detail: 'Une adresse email ne peut passer un test qu’une fois. Pendant l’épreuve, chaque changement d’onglet et chaque copier-coller sont comptés, puis affichés au recruteur à côté du résultat.' },
  { title: 'Des candidats anonymes d’abord', summary: 'Le recruteur compare des profils anonymes. L’identité n’est dévoilée que pour la liste finale, par une action volontaire.', detail: 'Les candidats apparaissent sous un code (par exemple « Candidat 7F3A »), sans nom ni photo. Le recruteur choisit le moment de dévoiler la liste finale, qui réunit les meilleurs scores au-dessus du seuil. Le dévoilement est définitif et n’est jamais automatique.' },
  { title: 'Un certificat qui se vérifie', summary: 'Chaque certificat porte un code et un QR code. N’importe qui peut en contrôler l’authenticité sur la page de vérification.', detail: 'Chaque certificat reçoit un code unique et un QR code. Il suffit de saisir le code sur la page de vérification pour voir le nom, le poste et les scores délivrés.', href: '/verifier', cta: 'Ouvrir la page de vérification' },
  { title: 'Un dossier de transparence', summary: 'Pour chaque offre, le recruteur peut imprimer la méthode, la pondération et des statistiques anonymisées.', detail: 'Pour chaque offre, le recruteur peut imprimer un dossier qui décrit la méthode de notation, la pondération choisie et des statistiques anonymisées sur les candidats.' },
]
function Trust() {
  return (
    <section style={{ padding: 'clamp(64px,9vw,120px) 0', position: 'relative', overflow: 'hidden' }}>
      <NeuralLayer side="left" speed={-0.2} />
      <Orbs items={[{ x: '85%', y: '60%', size: 520, color: 'rgba(255,165,50,.36)' }, { x: '20%', y: '30%', size: 460, color: 'rgba(80,120,255,.2)', speed: -0.14 }]} />
      <div className="tl-wrap" style={{ position: 'relative' }}>
        <h2 className="tl-h2" style={{ maxWidth: 640 }}>Ce que vous pouvez vérifier vous-même.</h2>
        <p className="tl-lead" style={{ marginTop: 16 }}>Un test ne vaut que si l’on peut lui faire confiance. TalentLink aide à décider ; il ne remplace ni l’entretien ni le jugement du recruteur.</p>
        <div style={{ marginTop: 44 }}><ProofGrid items={PROOFS} /></div>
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
              <Link href="/offres" className="tl-btn lg lg-dark" style={{ color: '#fff' }}>Je cherche un poste</Link>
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
      <Manifesto />
      <ForRecruiters />
      <Ribbon />
      <ForCandidates />
      <Steps />
      <Pool />
      <Trust />
      <Final />
    </SiteShell>
  )
}
