'use client'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { useRef, useState, useEffect } from 'react'
import { motion, useScroll, useTransform, useMotionValueEvent, useReducedMotion } from 'motion/react'

const NeuralField = dynamic(() => import('@/app/components/NeuralField'), { ssr: false })

const GOLD = 'linear-gradient(135deg, #B45309 0%, #F59E0B 40%, #FBBF24 60%, #CBD5E1 100%)'
const wrap = { maxWidth: 1020, margin: '0 auto', padding: '0 28px' }

function GoldText({ children }) {
  return <span className="tl-serif" style={{ fontSize: '1.1em', letterSpacing: '-0.02em', background: GOLD, WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{children}</span>
}

/* ---------- Barre de navigation ---------- */
function Nav() {
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const f = () => setSolid(window.scrollY > 40)
    f(); window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50, height: 60,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px',
      background: solid ? 'rgba(15,23,42,0.68)' : 'transparent',
      backdropFilter: solid ? 'saturate(200%) blur(26px)' : 'none',
      WebkitBackdropFilter: solid ? 'saturate(200%) blur(26px)' : 'none',
      borderBottom: solid ? '1px solid rgba(255,255,255,0.14)' : '1px solid transparent',
      boxShadow: solid ? 'inset 0 -1px 0 rgba(255,255,255,0.06), 0 10px 40px rgba(0,0,0,0.25)' : 'none',
      transition: 'all .4s ease',
    }}>
      <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
        <span style={{ width: 30, height: 30, borderRadius: 9, background: 'linear-gradient(135deg,#F59E0B,#FBBF24)', display: 'grid', placeItems: 'center', color: '#0F172A', fontWeight: 800, fontSize: 13 }}>TL</span>
        <span style={{ color: 'white', fontFamily: 'var(--font-display), sans-serif', fontWeight: 700, fontSize: 17, letterSpacing: '-0.01em' }}>TalentLink</span>
      </Link>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <Link className="tl-navlink" href="/offres" style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, textDecoration: 'none' }}>Offres</Link>
        <Link className="tl-navlink" href="/talents" style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, textDecoration: 'none' }}>Talents invisibles</Link>
        <Link className="tl-navlink" href="/verifier" style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, textDecoration: 'none' }}>Vérifier</Link>
        <Link href="/login" style={{ background: 'white', color: '#0F172A', padding: '8px 18px', borderRadius: 100, fontSize: 14, fontWeight: 600, textDecoration: 'none' }}>Espace recruteur</Link>
      </div>
    </nav>
  )
}

/* ---------- 1. Hero : le titre se dilate et s'efface au défilement ---------- */
function Hero() {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -160])
  const scale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.35])
  const opacity = useTransform(scrollYProgress, [0, 0.75], [1, 0])
  return (
    <section ref={ref} style={{ position: 'relative', height: '115vh', background: '#0F172A' }}>
      <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden', display: 'grid', placeItems: 'center' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 50% at 50% 45%, rgba(245,158,11,0.16), transparent 70%)' }} />
        <motion.div style={{ y, scale, opacity, textAlign: 'center', position: 'relative', padding: '0 24px' }}>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: .1 }}
            style={{ fontSize: 'clamp(38px, 8vw, 108px)', fontWeight: 800, lineHeight: 0.98, letterSpacing: '-0.045em', color: 'white', margin: 0 }}>
            Le talent<br />avant le <GoldText>CV.</GoldText>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: .5 }}
            style={{ color: 'rgba(255,255,255,0.6)', fontSize: 'clamp(15px,1.6vw,19px)', maxWidth: 640, margin: '34px auto 40px', lineHeight: 1.5 }}>
            Des tests de compétences. Des certificats vérifiables en ligne. Des profils classés sur ce que chacun sait faire.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, delay: .7 }}
            style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/login" style={{ background: 'linear-gradient(135deg,#F59E0B,#FBBF24)', color: '#0F172A', padding: '15px 34px', borderRadius: 100, fontWeight: 700, fontSize: 16, textDecoration: 'none', boxShadow: '0 10px 40px rgba(245,158,11,0.4)' }}>Je recrute</Link>
            <Link href="/offres" className="tl-glass" style={{ color: 'white', padding: '15px 34px', borderRadius: 100, fontWeight: 600, fontSize: 16, textDecoration: 'none' }}>Je cherche un poste</Link>
          </motion.div>
        </motion.div>
        <motion.div style={{ position: 'absolute', bottom: 28, left: '50%', x: '-50%', opacity }} animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
          <div style={{ width: 22, height: 36, borderRadius: 12, border: '2px solid rgba(255,255,255,0.3)', display: 'flex', justifyContent: 'center', paddingTop: 7 }}>
            <div style={{ width: 3, height: 8, borderRadius: 2, background: '#FBBF24' }} />
          </div>
        </motion.div>
      </div>
    </section>
  )
}

/* ---------- 2. Manifeste : les mots s'allument au fil du défilement ---------- */
function Word({ word, range, progress }) {
  const opacity = useTransform(progress, range, [0.14, 1])
  return <motion.span style={{ opacity, display: 'inline-block', marginRight: '0.28em' }}>{word}</motion.span>
}
function Manifesto() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.6'] })
  const text = "Un CV raconte ce que vous dites. Un test prouve ce que vous savez. Ici, ni un nom, ni une école, ni une photo n'entrent dans le score : le CV n'arrive qu'après, pour la liste finale. Seulement ce que vous savez faire."
  const words = text.split(' ')
  return (
    <section ref={ref} style={{ background: '#0F172A', padding: '18vh 0' }}>
      <p style={{ ...wrap, maxWidth: 1000, fontSize: 'clamp(24px, 3.9vw, 48px)', fontWeight: 700, lineHeight: 1.12, letterSpacing: '-0.03em', color: 'white' }}>
        {words.map((w, i) => {
          const start = (i / words.length) * 0.85, end = start + 0.12
          return <Word key={i} word={w} progress={scrollYProgress} range={[start, Math.min(end, 1)]} />
        })}
      </p>
    </section>
  )
}

/* ---------- 3. Scénario épinglé : l'offre, le test, le certificat ---------- */
function MockOffer() {
  return (
    <div style={{ width: '100%' }}>
      <div style={{ color: '#FBBF24', fontSize: 12, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 6 }}>Exemple d’offre</div>
      <div style={{ color: 'white', fontSize: 26, fontWeight: 800, marginBottom: 22, letterSpacing: '-0.02em' }}>Data Engineer</div>
      {[['Technique', 50, 'linear-gradient(90deg,#B45309,#F59E0B)'], ['Soft skills', 25, 'linear-gradient(90deg,#94A3B8,#CBD5E1)'], ['Langue', 15, 'linear-gradient(90deg,#CD7C2F,#FBBF24)'], ['Métier', 10, 'linear-gradient(90deg,#64748B,#94A3B8)']].map(([l, v, bg], i) => (
        <div key={l} style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'rgba(255,255,255,0.7)', fontSize: 13, marginBottom: 6 }}><span>{l}</span><span style={{ color: 'white', fontWeight: 600 }}>{v}%</span></div>
          <div style={{ height: 8, background: 'rgba(255,255,255,0.08)', borderRadius: 6 }}>
            <motion.div initial={{ width: 0 }} whileInView={{ width: `${v * 1.8}%` }} transition={{ duration: 1, delay: i * 0.12 }} style={{ height: 8, background: bg, borderRadius: 6 }} />
          </div>
        </div>
      ))}
      <div style={{ marginTop: 18, color: 'rgba(255,255,255,0.45)', fontSize: 12 }}>Seuil d'admission · 70 %</div>
    </div>
  )
}
function MockTest() {
  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18 }}>
        <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13 }}>Question 3 / 12</span>
        <span style={{ color: '#FBBF24', fontWeight: 700, fontSize: 14 }}>⏱ 0:48</span>
      </div>
      <div style={{ color: 'white', fontSize: 20, fontWeight: 700, lineHeight: 1.3, marginBottom: 20, letterSpacing: '-0.01em' }}>Que signifie ETL dans un pipeline de données ?</div>
      {['Edit, Test, Launch', 'Extract, Transform, Load', 'Encode, Transfer, Link'].map((o, i) => (
        <div key={o} style={{ padding: '12px 16px', borderRadius: 12, marginBottom: 10, fontSize: 14, color: i === 1 ? '#0F172A' : 'rgba(255,255,255,0.8)', fontWeight: i === 1 ? 700 : 400, background: i === 1 ? 'linear-gradient(135deg,#F59E0B,#FBBF24)' : 'rgba(255,255,255,0.06)', border: i === 1 ? 'none' : '1px solid rgba(255,255,255,0.1)' }}>{o}</div>
      ))}
      <div style={{ marginTop: 14, color: 'rgba(255,255,255,0.4)', fontSize: 12 }}>🛡 Session surveillée : onglets et copier-coller détectés</div>
    </div>
  )
}
function MockCertificate() {
  const cells = Array.from({ length: 49 }, (_, i) => ((i * 7 + (i % 5) * 3) % 3) !== 0)
  return (
    <div style={{ width: '100%', textAlign: 'center' }}>
      <div style={{ display: 'inline-block', background: 'linear-gradient(135deg,#F59E0B,#FBBF24)', borderRadius: 8, padding: '4px 12px', marginBottom: 12 }}><span style={{ color: '#0F172A', fontWeight: 800, fontSize: 12 }}>TalentLink</span></div>
      <div style={{ color: '#FBBF24', fontSize: 10, letterSpacing: '0.22em', textTransform: 'uppercase', marginBottom: 6 }}>Exemple de certificat</div>
      <div style={{ color: 'white', fontSize: 22, fontWeight: 800, marginBottom: 2 }}>Sophie Martin</div>
      <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginBottom: 16 }}>Data Engineer</div>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22 }}>
        <div style={{ width: 84, height: 84, borderRadius: '50%', background: 'linear-gradient(135deg,#F59E0B,#FBBF24)', display: 'grid', placeItems: 'center', boxShadow: '0 10px 36px rgba(245,158,11,0.45)' }}><span style={{ color: '#0F172A', fontSize: 26, fontWeight: 800 }}>90%</span></div>
        <div style={{ background: 'white', padding: 7, borderRadius: 8 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 7px)', gap: 1 }}>
            {cells.map((on, i) => <div key={i} style={{ width: 7, height: 7, background: on ? '#0F172A' : 'white' }} />)}
          </div>
        </div>
      </div>
      <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, marginTop: 14, fontFamily: 'monospace', letterSpacing: '0.1em' }}>Vérifiable : 5F2F3E33</div>
    </div>
  )
}

const STEPS = [
  { n: '01', title: 'Le recruteur définit ce qui compte.', text: "Une offre, un test, des critères pondérés à sa façon : technique, soft skills, langue, métier. Le score reflète vraiment le poste.", Visual: MockOffer },
  { n: '02', title: 'Le candidat prouve ce qu\'il sait.', text: "QCM, code, questions ouvertes, mises en situation. Chronométré, surveillé, identique pour tous.", Visual: MockTest },
  { n: '03', title: 'Le résultat devient un certificat.', text: "Score détaillé, PDF et QR code. N'importe qui peut en vérifier l'authenticité en quelques secondes.", Visual: MockCertificate },
]
function Scrolly() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const [step, setStep] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', (v) => setStep(Math.min(2, Math.floor(v * 3 - 0.0001 + 0.0001))))
  return (
    <section ref={ref} style={{ position: 'relative', height: '380vh', background: 'linear-gradient(180deg,#0F172A,#111c33 50%,#0F172A)' }}>
      <div style={{ position: 'sticky', top: 0, height: '100vh', display: 'flex', alignItems: 'center' }}>
        <div style={{ ...wrap, width: '100%', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 56, alignItems: 'center' }}>
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 28 }}>
              {STEPS.map((_, i) => <div key={i} style={{ height: 4, width: i === step ? 48 : 20, borderRadius: 4, background: i === step ? '#FBBF24' : 'rgba(255,255,255,0.18)', transition: 'all .5s ease' }} />)}
            </div>
            <div style={{ position: 'relative', minHeight: 240 }}>
              {STEPS.map((s, i) => (
                <div key={s.n} style={{ position: i === 0 ? 'relative' : 'absolute', top: 0, left: 0, right: 0, opacity: i === step ? 1 : 0, transform: i === step ? 'none' : `translateY(${i < step ? -30 : 30}px)`, transition: 'all .6s ease', pointerEvents: i === step ? 'auto' : 'none' }}>
                  <div style={{ color: '#F59E0B', fontWeight: 800, fontSize: 15, marginBottom: 14 }}>{s.n}</div>
                  <h2 style={{ color: 'white', fontSize: 'clamp(25px,3.4vw,42px)', fontWeight: 800, lineHeight: 1.05, letterSpacing: '-0.035em', margin: '0 0 20px' }}>{s.title}</h2>
                  <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 17, lineHeight: 1.55, maxWidth: 440, margin: 0 }}>{s.text}</p>
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: 'grid', placeItems: 'center' }}>
            <div className="tl-glass" style={{ width: '100%', maxWidth: 420, minHeight: 380, borderRadius: 32, padding: 32, display: 'grid', alignItems: 'center' }}>
              {STEPS.map(({ Visual }, i) => i === step && (
                <motion.div key={i} initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: .55 }}>
                  <Visual />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- 4. Podium : les marches montent au défilement ---------- */
function Podium() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'center 0.55'] })
  const g = useTransform(scrollYProgress, [0.25, 1], [0, 1])
  const s = useTransform(scrollYProgress, [0.1, 0.8], [0, 1])
  const b = useTransform(scrollYProgress, [0, 0.65], [0, 1])
  const cols = [
    { label: '2', h: 220, sc: s, bg: 'linear-gradient(180deg,#E2E8F0,#94A3B8)', name: 'Argent' },
    { label: '1', h: 300, sc: g, bg: 'linear-gradient(180deg,#FDE68A,#F59E0B 55%,#B45309)', name: 'Or' },
    { label: '3', h: 160, sc: b, bg: 'linear-gradient(180deg,#E0A468,#B45309)', name: 'Bronze' },
  ]
  return (
    <section ref={ref} style={{ background: '#FAFAF8', padding: '16vh 0 0', overflow: 'hidden' }}>
      <div style={{ ...wrap, textAlign: 'center' }}>
        <h2 style={{ fontSize: 'clamp(30px,4.8vw,66px)', fontWeight: 800, lineHeight: 1, letterSpacing: '-0.04em', color: '#0F172A', margin: '0 0 22px' }}>
          Tout le monde<br />mérite son <GoldText>podium.</GoldText>
        </h2>
        <p style={{ color: '#64748B', fontSize: 'clamp(17px,1.8vw,22px)', maxWidth: 620, margin: '0 auto 70px', lineHeight: 1.5 }}>
          Même sans être recruté, chaque candidat qui franchit le seuil entre dans le Talent Pool certifié, consultable par tous les recruteurs.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 10 }}>
          {cols.map((c) => (
            <div key={c.label} style={{ width: 'min(30vw, 190px)' }}>
              <div style={{ height: c.h, position: 'relative' }}>
                <motion.div style={{ scaleY: c.sc, transformOrigin: 'bottom', height: '100%', background: c.bg, borderRadius: '16px 16px 0 0', boxShadow: '0 -10px 50px rgba(245,158,11,0.18)', display: 'grid', placeItems: 'center' }}>
                  <span style={{ fontSize: 'clamp(40px,7vw,84px)', fontWeight: 800, color: 'rgba(15,23,42,0.85)' }}>{c.label}</span>
                </motion.div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ height: 6, maxWidth: 640, margin: '0 auto', background: 'linear-gradient(90deg,transparent,#F59E0B,transparent)' }} />
      </div>
    </section>
  )
}

/* ---------- 5. Défilement horizontal : l'engagement RSE ---------- */
const CARDS = [
  { icon: '🙈', title: 'Le CV vient après', text: "Le recruteur voit d'abord des candidats anonymes, classés par score. Les identités ne sont dévoilées que pour la liste finale." },
  { icon: '⚖️', title: 'Mêmes questions pour tous', text: "Chaque candidat d'une offre passe exactement le même test, avec le même temps." },
  { icon: '🔍', title: 'Un score transparent', text: "Le recruteur fixe ses critères et leurs poids. Le candidat voit son résultat détaillé." },
  { icon: '🛡️', title: 'Anti-triche intégré', text: "Changements d'onglet et copier-coller détectés et signalés. L'effort reste honnête." },
  { icon: '✅', title: 'Certificat vérifiable', text: "Chaque certificat porte un code et un QR code : impossible de le falsifier sans se faire voir." },
]
/* Neurones-textes : pas de cases. Chaque idée est un neurone lumineux avec son titre ;
   au survol le neurone s'illumine et le texte apparaît. */
const SHAPES = [
  { dy: -50, dur: 7 }, { dy: 40, dur: 8.5 }, { dy: -20, dur: 6.5 }, { dy: 56, dur: 9 }, { dy: -40, dur: 7.5 },
]
function Orb({ c, i }) {
  const sh = SHAPES[i % SHAPES.length]
  return (
    <motion.div
      initial={{ opacity: 0.2 }}
      whileInView={{ opacity: 1 }}
      viewport={{ amount: 0.4 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      style={{ marginTop: sh.dy, flexShrink: 0, position: 'relative' }}
    >
      <div data-anchor className={'tl-node' + (c.gold ? ' tl-node-gold' : '')} tabIndex={0} style={{ width: 'min(72vw, 310px)' }}>
        <span className="tl-node-dot" />
        {c.tag && <p className="tl-node-tag">{c.tag}</p>}
        <h3 className="tl-node-title">{c.title}</h3>
        <p className="tl-node-body">{c.text}</p>
      </div>
    </motion.div>
  )
}
function Rail({ eyebrow, title, cards, height = '420vh', background }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, [0.05, 0.95], ['0%', '-66%'])
  return (
    <section ref={ref} style={{ position: 'relative', height, background: background || '#0F172A' }}>
      <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ ...wrap, width: '100%', marginBottom: 20 }}>
          <p style={{ color: '#FBBF24', fontSize: 14, fontWeight: 600, letterSpacing: '0.18em', textTransform: 'uppercase', margin: '0 0 14px' }}>{eyebrow}</p>
          <h2 style={{ color: 'white', fontSize: 'clamp(27px,4.2vw,56px)', fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1, margin: 0 }}>{title}</h2>
        </div>
        <motion.div style={{ x, display: 'flex', alignItems: 'center', gap: 70, padding: '8px 0 8px max(28px, calc((100vw - 1020px) / 2 + 28px))', width: 'max-content' }}>
          {cards.map((c, i) => <Orb key={c.title} c={c} i={i} />)}
        </motion.div>
      </div>
    </section>
  )
}
function Horizontal() {
  return <Rail eyebrow="Engagement RSE" title={<>Recruter sans <GoldText>biais.</GoldText></>} cards={CARDS} />
}

/* ---------- 5 bis. Défilement horizontal : tests génériques et sur mesure ---------- */
const TEST_CARDS = [
  { icon: '📚', tag: 'Génériques', title: 'Des tests prêts à l\'emploi', text: "38 modèles conçus par TalentLink pour les métiers du tertiaire : vente, finance, RH, marketing, administration, logistique, banque, hôtellerie, numérique... Choisissez, adaptez en quelques clics, publiez." },
  { icon: '🎯', tag: 'Approfondis', title: 'Aller plus loin sur les compétences', text: "Quatre compétences par métier, trois niveaux de difficulté (Fondamentaux, Confirmé, Expert) et un profil détaillé pour chaque candidat. Disponible pour le développement web, la comptabilité et la vente." },
  { icon: '🧠', tag: 'Soft skills', title: 'Un profil comportemental', text: "32 mises en situation couvrant 8 compétences : communication, collaboration, leadership, résilience, adaptabilité, organisation, orientation client, intégrité. À ajouter à n'importe quel test." },
  { icon: '✍️', tag: 'Personnalisés', title: 'Vos tests, vos critères', text: "Vos propres questions, vos pondérations, votre seuil d'admission. Pour un poste rare ou un besoin très précis, vous créez le test vous-même, ou vous nous confiez sa conception sur mesure." },
  { icon: '💎', tag: 'Tarifs', title: 'Un tarif selon le test', text: "Les tests génériques et les tests personnalisés n'ont pas le même coût : vous choisissez le niveau de personnalisation qui vous convient. Les tarifs détaillés seront communiqués bientôt.", gold: true },
]
function TestsRail() {
  return <Rail eyebrow="Vos tests" title={<>Génériques ou <GoldText>sur mesure.</GoldText></>} cards={TEST_CARDS} height="400vh"
    background="radial-gradient(ellipse 70% 50% at 50% 0%, rgba(245,158,11,0.10), transparent 70%), #0F172A" />
}

/* ---------- 6. Deux portes d'entrée, en parallaxe ---------- */
function Float({ children, speed, style }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [speed, -speed])
  return <motion.div ref={ref} style={{ y, ...style }}>{children}</motion.div>
}
function TwoDoors() {
  return (
    <section style={{ background: '#FAFAF8', padding: '18vh 0' }}>
      <div style={wrap}>
        <h2 style={{ fontSize: 'clamp(29px,4.5vw,60px)', fontWeight: 800, lineHeight: 1, letterSpacing: '-0.04em', color: '#0F172A', textAlign: 'center', margin: '0 0 80px' }}>
          Deux façons de<br /><GoldText>trouver le bon.</GoldText>
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 28, alignItems: 'start' }}>
          <Float speed={50}>
            <div className="tl-glass tl-glass-navy" style={{ borderRadius: 32, padding: 40, minHeight: 360 }}>
              <div style={{ color: '#FBBF24', fontWeight: 700, fontSize: 13, letterSpacing: '0.16em', textTransform: 'uppercase', marginBottom: 18 }}>Les offres</div>
              <h3 style={{ color: 'white', fontSize: 34, fontWeight: 800, letterSpacing: '-0.03em', margin: '0 0 14px' }}>Publiez, les talents viennent.</h3>
              <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 17, lineHeight: 1.55, margin: '0 0 28px' }}>Créez une offre et son test. Partagez le lien. Les candidats sont classés par score, sans nom ni photo.</p>
              <Link href="/login" style={{ color: '#FBBF24', fontWeight: 700, textDecoration: 'none' }}>Publier une offre →</Link>
            </div>
          </Float>
          <Float speed={-50}>
            <div className="tl-glass tl-glass-gold" style={{ borderRadius: 32, padding: 40, minHeight: 360 }}>
              <div style={{ color: '#B45309', fontWeight: 700, fontSize: 13, letterSpacing: '0.16em', textTransform: 'uppercase', marginBottom: 18 }}>Le Talent Pool</div>
              <h3 style={{ color: '#0F172A', fontSize: 34, fontWeight: 800, letterSpacing: '-0.03em', margin: '0 0 14px' }}>Allez chercher, sans attendre.</h3>
              <p style={{ color: '#78350F', fontSize: 17, lineHeight: 1.55, margin: '0 0 28px' }}>Parcourez les profils certifiés, filtrez par métier et par compétence, lisez leur radar, et invitez directement par email.</p>
              <Link href="/login" style={{ color: '#0F172A', fontWeight: 700, textDecoration: 'none' }}>Explorer le vivier →</Link>
            </div>
          </Float>
        </div>
      </div>
    </section>
  )
}

/* ---------- Confiance : ce qui est vérifiable ---------- */
const PROOFS = [
  ['Un score calculé sur le serveur', 'Les bonnes réponses ne quittent jamais nos serveurs. Le navigateur du candidat ne peut pas les lire ni modifier le résultat.'],
  ['Le CV n’entre pas dans la note', 'La note vient des réponses au test, et des critères que le recruteur a choisis. Ni le nom, ni l’école, ni la photo.'],
  ['Une tentative par personne', 'Chaque adresse email passe un test une seule fois. Les changements d’onglet et les copier-coller sont signalés au recruteur.'],
  ['Des candidats anonymes d’abord', 'Le recruteur compare des profils anonymes. L’identité n’est dévoilée que pour la liste finale, par une action volontaire.'],
  ['Un certificat qui se vérifie', 'Chaque certificat porte un code et un QR code. N’importe qui peut en contrôler l’authenticité sur la page de vérification.'],
  ['Un dossier de transparence', 'Pour chaque offre, le recruteur peut imprimer la méthode, la pondération et des statistiques anonymisées.'],
]

function Trust() {
  return (
    <section style={{ position: 'relative', padding: '16vh 0' }}>
      <div style={wrap}>
        <h2 style={{ fontSize: 'clamp(29px,4.5vw,56px)', fontWeight: 800, lineHeight: 1.02, letterSpacing: '-0.04em', color: 'white', margin: '0 0 18px', maxWidth: 720 }}>
          Ce que vous pouvez vérifier.
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: 18, lineHeight: 1.55, maxWidth: 620, margin: '0 0 56px' }}>
          Un test ne vaut que si l’on peut lui faire confiance. Voici ce que fait TalentLink, et ce qu’il ne fait pas : il aide à décider, il ne remplace ni l’entretien ni le jugement du recruteur.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 18 }}>
          {PROOFS.map(([t, d]) => (
            <div key={t} className="tl-glass tl-glass-navy" style={{ borderRadius: 24, padding: '26px 26px 28px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                <span aria-hidden style={{ width: 22, height: 22, borderRadius: '50%', background: 'linear-gradient(135deg,#F59E0B,#FBBF24)', display: 'grid', placeItems: 'center', color: '#0F172A', fontSize: 13, fontWeight: 800, flexShrink: 0 }}>✓</span>
                <h3 style={{ color: 'white', fontSize: 19, fontWeight: 700, letterSpacing: '-0.015em', margin: 0 }}>{t}</h3>
              </div>
              <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: 15.5, lineHeight: 1.55, margin: 0 }}>{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- 7. Appel final ---------- */
function Final() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] })
  const scale = useTransform(scrollYProgress, [0, 1], [0.82, 1])
  const radius = useTransform(scrollYProgress, [0, 1], [90, 0])
  return (
    <section ref={ref} style={{ background: '#FAFAF8' }}>
      <motion.div style={{ scale, borderRadius: radius, background: '#0F172A', padding: '16vh 24px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 60% at 50% 100%, rgba(245,158,11,0.28), transparent 70%)' }} />
        <h2 style={{ position: 'relative', color: 'white', fontSize: 'clamp(32px,6vw,82px)', fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 1, margin: '0 0 28px' }}>
          Montez sur le<br /><GoldText>podium.</GoldText>
        </h2>
        <p style={{ position: 'relative', color: 'rgba(255,255,255,0.6)', fontSize: 'clamp(17px,2vw,22px)', maxWidth: 520, margin: '0 auto 40px' }}>Prouvez ce que vous savez. Trouvez ceux qui savent.</p>
        <div style={{ position: 'relative', display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/login" style={{ background: 'linear-gradient(135deg,#F59E0B,#FBBF24)', color: '#0F172A', padding: '16px 38px', borderRadius: 100, fontWeight: 700, fontSize: 17, textDecoration: 'none', boxShadow: '0 10px 40px rgba(245,158,11,0.4)' }}>Commencer</Link>
          <Link href="/offres" style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.18)', color: 'white', padding: '16px 38px', borderRadius: 100, fontWeight: 600, fontSize: 17, textDecoration: 'none' }}>Voir les offres</Link>
        </div>
      </motion.div>
      <footer style={{ ...wrap, padding: '36px 28px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, color: '#94A3B8', fontSize: 14 }}>
        <span>© TalentLink</span>
        <span style={{ display: 'flex', gap: 20 }}>
          <Link href="/offres" style={{ color: '#94A3B8', textDecoration: 'none' }}>Offres</Link>
          <Link href="/talents" style={{ color: '#94A3B8', textDecoration: 'none' }}>Talents invisibles</Link>
          <Link href="/verifier" style={{ color: '#94A3B8', textDecoration: 'none' }}>Vérifier un certificat</Link>
          <Link href="/login" style={{ color: '#94A3B8', textDecoration: 'none' }}>Espace recruteur</Link>
        </span>
      </footer>
    </section>
  )
}

export default function Home() {
  return (
    <main className="tl-land" style={{ background: '#0F172A', overflowX: 'clip' }}>
      <NeuralField />
      <Nav />
      <Hero />
      <Manifesto />
      <Scrolly />
      <Podium />
      <Horizontal />
      <TestsRail />
      <Trust />
      <TwoDoors />
      <Final />
    </main>
  )
}
