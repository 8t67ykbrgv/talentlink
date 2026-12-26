'use client'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { useRef, useState, useEffect } from 'react'
import { motion, useScroll, useTransform, useMotionValue, useMotionValueEvent, useReducedMotion, useInView } from 'motion/react'

const NeuralField = dynamic(() => import('@/app/components/NeuralField'), { ssr: false })

const GOLD = 'linear-gradient(135deg, #B45309 0%, #F59E0B 40%, #FBBF24 60%, #CBD5E1 100%)'
const wrap = { maxWidth: 1020, margin: '0 auto', padding: '0 28px' }

function GoldText({ children }) {
  return <span className="tl-serif" style={{ fontSize: '1.1em', letterSpacing: '-0.02em', background: GOLD, WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{children}</span>
}


/* ---------- La goutte : tombe, touche la surface, déclenche une onde, et révèle le contenu ---------- */
function Drop({ children, anchor = 70, delay = 0, style }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const inView = useInView(ref, { once: true, amount: 0.2 })
  const [phase, setPhase] = useState(reduce ? 2 : 0) // 0 caché · 1 la goutte tombe · 2 révélé
  useEffect(() => {
    if (!inView || reduce) return
    setPhase(1)
    const t = setTimeout(() => {
      setPhase(2)
      const r = ref.current?.getBoundingClientRect()
      if (r) window.dispatchEvent(new CustomEvent('tl-drop', { detail: { x: r.left + r.width / 2, y: r.top + anchor } }))
    }, 720 + delay)
    return () => clearTimeout(t)
  }, [inView]) // eslint-disable-line
  const revealed = phase === 2
  return (
    <div ref={ref} style={{ position: 'relative', ...style }}>
      {/* la goutte */}
      {phase === 1 && (
        <motion.div initial={{ y: -220, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.72, delay: delay / 1000, ease: [0.55, 0, 1, 0.45] }}
          style={{ position: 'absolute', left: '50%', top: anchor, zIndex: 5, pointerEvents: 'none', marginLeft: -6 }}>
          <div style={{ position: 'absolute', left: 5, bottom: 6, width: 2, height: 90, background: 'linear-gradient(to top, rgba(255,106,0,0.9), transparent)' }} />
          <div style={{ width: 12, height: 16, marginTop: -8, borderRadius: '50% 50% 50% 50% / 62% 62% 38% 38%', background: 'radial-gradient(circle at 35% 30%, #FFE2B0, #FF6A00 60%)', boxShadow: '0 0 22px 6px rgba(255,106,0,0.7)' }} />
        </motion.div>
      )}
      {/* les ondes à la surface */}
      {revealed && !reduce && [0, 1, 2].map(i => (
        <motion.div key={i} initial={{ scale: 0, opacity: 0.9 }} animate={{ scale: 1, opacity: 0 }}
          transition={{ duration: 1.8, delay: i * 0.22, ease: 'easeOut' }}
          style={{ position: 'absolute', left: '50%', top: anchor, width: 900, height: 330, marginLeft: -450, marginTop: -165, borderRadius: '50%', border: '2px solid rgba(255,140,40,0.9)', boxShadow: '0 0 30px rgba(255,106,0,0.45), inset 0 0 30px rgba(255,106,0,0.25)', pointerEvents: 'none', zIndex: 1 }} />
      ))}
      {/* le contenu s'ouvre depuis le point d'impact */}
      <motion.div
        data-hidden={revealed ? undefined : '1'}
        initial={false}
        animate={revealed
          ? { clipPath: `circle(160% at 50% ${anchor}px)`, opacity: 1, filter: 'blur(0px)' }
          : { clipPath: `circle(0% at 50% ${anchor}px)`, opacity: 0, filter: 'blur(14px)' }}
        transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
        style={{ position: 'relative', zIndex: 2 }}>
        {children}
      </motion.div>
    </div>
  )
}

/* ---------- L'axone : un fil lumineux qui traverse toute la page ---------- */
const AX_W = 100, AX_H = 1000
const AXON = (() => {
  const pts = [[50, 0], [24, 90], [78, 190], [30, 300], [74, 410], [26, 520], [76, 630], [34, 740], [70, 850], [50, 1000]]
  let d = `M${pts[0][0]} ${pts[0][1]}`
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], my = (y0 + y1) / 2
    d += ` C${x0} ${my} ${x1} ${my} ${x1} ${y1}`
  }
  return d
})()
function Axon() {
  const { scrollY } = useScroll()
  const drawn = useMotionValue(0)
  const pathRef = useRef(null)
  const headRef = useRef(null)
  const reduce = useReducedMotion()
  // la tête du fil reste dans l'écran (aux 62 % de la hauteur) et le fil se dessine derrière elle
  function place() {
    const path = pathRef.current, head = headRef.current
    if (!path || !head) return
    const total = path.getTotalLength()
    const docH = document.documentElement.scrollHeight
    const target = Math.min(Math.max((window.scrollY + window.innerHeight * 0.62) / docH, 0.001), 0.999) * AX_H
    let lo = 0, hi = total
    for (let i = 0; i < 16; i++) {
      const mid = (lo + hi) / 2
      if (path.getPointAtLength(mid).y < target) lo = mid; else hi = mid
    }
    const pt = path.getPointAtLength(hi)
    head.style.left = (pt.x / AX_W) * 100 + '%'
    head.style.top = (pt.y / AX_H) * 100 + '%'
    drawn.set(reduce ? 1 : hi / total)
  }
  useMotionValueEvent(scrollY, 'change', place)
  useEffect(() => { place(); window.addEventListener('resize', place); return () => window.removeEventListener('resize', place) }, []) // eslint-disable-line
  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1 }}>
      <svg viewBox={`0 0 ${AX_W} ${AX_H}`} preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
        <path ref={pathRef} d={AXON} fill="none" stroke="rgba(255,106,0,0.16)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        <motion.path d={AXON} fill="none" stroke="rgba(255,120,20,0.95)" strokeWidth="2.4" strokeLinecap="round" vectorEffect="non-scaling-stroke"
          style={{ pathLength: drawn, filter: 'drop-shadow(0 0 5px rgba(255,106,0,0.9)) drop-shadow(0 0 14px rgba(255,106,0,0.55))' }} />
      </svg>
      <div ref={headRef} style={{ position: 'absolute', left: '50%', top: 0, width: 0, height: 0 }}>
        <div style={{ position: 'absolute', left: -8, top: -8, width: 16, height: 16, borderRadius: '50%', background: 'radial-gradient(circle, #fff 0%, #FFB347 35%, #FF6A00 70%)', boxShadow: '0 0 24px 8px rgba(255,106,0,0.75), 0 0 80px 24px rgba(255,106,0,0.35)' }} />
      </div>
    </div>
  )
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
        <Link className="tl-navlink" href="/verifier" style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, textDecoration: 'none' }}>Vérifier</Link>
        <Link href="/login" style={{ background: 'white', color: '#0F172A', padding: '8px 18px', borderRadius: 100, fontSize: 14, fontWeight: 600, textDecoration: 'none' }}>Connexion</Link>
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
    <section ref={ref} style={{ position: 'relative', height: '115vh' }}>
      <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden', display: 'grid', placeItems: 'center' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 50% at 50% 45%, rgba(245,158,11,0.16), transparent 70%)' }} />
        <motion.div style={{ y, scale, opacity, textAlign: 'center', position: 'relative', padding: '0 24px' }}>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8 }}
            style={{ color: '#FBBF24', fontSize: 14, fontWeight: 600, letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 22 }}>
            TalentLink
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: .1 }}
            style={{ fontSize: 'clamp(38px, 8vw, 108px)', fontWeight: 800, lineHeight: 0.98, letterSpacing: '-0.045em', color: 'white', margin: 0 }}>
            Le talent<br />n'a pas de <GoldText>CV.</GoldText>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: .5 }}
            style={{ color: 'rgba(255,255,255,0.6)', fontSize: 'clamp(15px,1.6vw,19px)', maxWidth: 640, margin: '34px auto 40px', lineHeight: 1.5 }}>
            Des tests de compétences. Des certificats infalsifiables. Un vivier de talents qui ne cesse de grandir.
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
  const text = "Un CV raconte ce que vous dites. Un test prouve ce que vous savez. Ici, on ne juge ni un nom, ni une école, ni une photo. Seulement ce que vous savez faire."
  const words = text.split(' ')
  return (
    <section ref={ref} style={{ padding: '18vh 0' }}>
      <Drop anchor={30}>
      <p style={{ ...wrap, maxWidth: 1000, fontSize: 'clamp(24px, 3.9vw, 48px)', fontWeight: 700, lineHeight: 1.12, letterSpacing: '-0.03em', color: 'white' }}>
        {words.map((w, i) => {
          const start = (i / words.length) * 0.85, end = start + 0.12
          return <Word key={i} word={w} progress={scrollYProgress} range={[start, Math.min(end, 1)]} />
        })}
      </p>
      </Drop>
    </section>
  )
}

/* ---------- 3. Scénario épinglé : l'offre, le test, le certificat ---------- */
function MockOffer() {
  return (
    <div style={{ width: '100%' }}>
      <div style={{ color: '#FBBF24', fontSize: 12, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 6 }}>Nouvelle offre</div>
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
      <div style={{ color: '#FBBF24', fontSize: 10, letterSpacing: '0.22em', textTransform: 'uppercase', marginBottom: 6 }}>Certificat de compétences</div>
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
    <section ref={ref} style={{ position: 'relative', height: '380vh' }}>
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
    <section ref={ref} style={{ padding: '16vh 0 0', overflow: 'hidden' }}>
      <Drop anchor={50}>
      <div style={{ ...wrap, textAlign: 'center' }}>
        <h2 style={{ fontSize: 'clamp(30px,4.8vw,66px)', fontWeight: 800, lineHeight: 1, letterSpacing: '-0.04em', color: 'white', margin: '0 0 22px' }}>
          Tout le monde<br />mérite son <GoldText>podium.</GoldText>
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 'clamp(17px,1.8vw,22px)', maxWidth: 620, margin: '0 auto 70px', lineHeight: 1.5 }}>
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
      </Drop>
    </section>
  )
}

/* ---------- 5. Défilement horizontal : l'engagement RSE ---------- */
const CARDS = [
  { icon: '🙈', title: 'Zéro CV', text: "Ni nom, ni âge, ni école, ni photo ne comptent dans le score. Seules les réponses parlent." },
  { icon: '⚖️', title: 'Mêmes questions pour tous', text: "Chaque candidat d'une offre passe exactement le même test, avec le même temps." },
  { icon: '🔍', title: 'Un score transparent', text: "Le recruteur fixe ses critères et leurs poids. Le candidat voit son résultat détaillé." },
  { icon: '🛡️', title: 'Anti-triche intégré', text: "Changements d'onglet et copier-coller détectés et signalés. L'effort reste honnête." },
  { icon: '✅', title: 'Certificat vérifiable', text: "Chaque certificat porte un code et un QR code : impossible de le falsifier sans se faire voir." },
]
function Horizontal() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, [0.05, 0.95], ['0%', '-62%'])
  return (
    <section ref={ref} style={{ position: 'relative', height: '420vh' }}>
      <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <Drop anchor={20} style={{ width: '100%' }}>
        <div style={{ ...wrap, width: '100%', marginBottom: 40 }}>
          <p style={{ color: '#FBBF24', fontSize: 14, fontWeight: 600, letterSpacing: '0.18em', textTransform: 'uppercase', margin: '0 0 14px' }}>Engagement RSE</p>
          <h2 style={{ color: 'white', fontSize: 'clamp(27px,4.2vw,56px)', fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1, margin: 0 }}>
            Recruter sans <GoldText>biais.</GoldText>
          </h2>
        </div>
        </Drop>
        <motion.div style={{ x, display: 'flex', gap: 22, paddingLeft: 'max(28px, calc((100vw - 1020px) / 2 + 28px))', width: 'max-content' }}>
          {CARDS.map((c) => (
            <div key={c.title} className="tl-glass" style={{ width: 'min(78vw, 400px)', minHeight: 300, borderRadius: 28, padding: 32 }}>
              <div style={{ fontSize: 40, marginBottom: 26 }}>{c.icon}</div>
              <h3 style={{ color: 'white', fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em', margin: '0 0 12px' }}>{c.title}</h3>
              <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 17, lineHeight: 1.55, margin: 0 }}>{c.text}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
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
    <section style={{ padding: '18vh 0' }}>
      <div style={wrap}>
        <Drop anchor={40}>
        <h2 style={{ fontSize: 'clamp(29px,4.5vw,60px)', fontWeight: 800, lineHeight: 1, letterSpacing: '-0.04em', color: 'white', textAlign: 'center', margin: '0 0 80px' }}>
          Deux façons de<br /><GoldText>trouver le bon.</GoldText>
        </h2>
        </Drop>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 28, alignItems: 'start' }}>
 <Float speed={50}>
            <Drop anchor={60} delay={150}>
            <div className="tl-glass tl-glass-navy" style={{ borderRadius: 32, padding: 40, minHeight: 360 }}>
              <div style={{ color: '#FBBF24', fontWeight: 700, fontSize: 13, letterSpacing: '0.16em', textTransform: 'uppercase', marginBottom: 18 }}>Les offres</div>
              <h3 style={{ color: 'white', fontSize: 34, fontWeight: 800, letterSpacing: '-0.03em', margin: '0 0 14px' }}>Publiez, les talents viennent.</h3>
              <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 17, lineHeight: 1.55, margin: '0 0 28px' }}>Créez une offre et son test. Partagez le lien. Les candidats sont classés par score, du meilleur au plus à l'aise.</p>
              <Link href="/login" style={{ color: '#FBBF24', fontWeight: 700, textDecoration: 'none' }}>Publier une offre →</Link>
            </div>
            </Drop>
          </Float>
 <Float speed={-50}>
            <Drop anchor={60} delay={450}>
            <div className="tl-glass tl-glass-gold" style={{ borderRadius: 32, padding: 40, minHeight: 360 }}>
              <div style={{ color: '#B45309', fontWeight: 700, fontSize: 13, letterSpacing: '0.16em', textTransform: 'uppercase', marginBottom: 18 }}>Le Talent Pool</div>
              <h3 style={{ color: '#0F172A', fontSize: 34, fontWeight: 800, letterSpacing: '-0.03em', margin: '0 0 14px' }}>Allez chercher, sans attendre.</h3>
              <p style={{ color: '#78350F', fontSize: 17, lineHeight: 1.55, margin: '0 0 28px' }}>Parcourez les profils certifiés, filtrez par compétence, lisez leur radar, et invitez directement par email.</p>
              <Link href="/login" style={{ color: '#0F172A', fontWeight: 700, textDecoration: 'none' }}>Explorer le vivier →</Link>
            </div>
            </Drop>
          </Float>
        </div>
      </div>
    </section>
  )
}

/* ---------- 7. Appel final ---------- */
function Final() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const glow = useTransform(scrollYProgress, [0, 1], [0.2, 1])
  const rise = useTransform(scrollYProgress, [0, 1], ['40%', '0%'])
  return (
    <section ref={ref} style={{ position: 'relative', overflow: 'hidden' }}>
      {/* l'océan de lumière qui monte en bas de page */}
      <motion.div aria-hidden="true" style={{ position: 'absolute', left: '-20%', right: '-20%', bottom: 0, height: '120%', y: rise, opacity: glow, zIndex: 0, pointerEvents: 'none',
        background: 'radial-gradient(ellipse 55% 55% at 50% 100%, rgba(255,106,0,0.42), rgba(245,158,11,0.16) 45%, transparent 72%)' }} />
      <div style={{ position: 'relative', padding: '22vh 24px 16vh', textAlign: 'center' }}>
        <Drop anchor={60}>
        <h2 style={{ color: 'white', fontSize: 'clamp(32px,6vw,82px)', fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 1, margin: '0 0 28px' }}>
          Montez sur le<br /><GoldText>podium.</GoldText>
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 'clamp(17px,2vw,22px)', maxWidth: 520, margin: '0 auto 40px' }}>Prouvez ce que vous savez. Trouvez ceux qui savent.</p>
        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/login" style={{ background: 'linear-gradient(135deg,#F59E0B,#FBBF24)', color: '#0F172A', padding: '16px 38px', borderRadius: 100, fontWeight: 700, fontSize: 17, textDecoration: 'none', boxShadow: '0 10px 40px rgba(245,158,11,0.4)' }}>Commencer</Link>
          <Link href="/offres" className="tl-glass" style={{ color: 'white', padding: '16px 38px', borderRadius: 100, fontWeight: 600, fontSize: 17, textDecoration: 'none' }}>Voir les offres</Link>
        </div>
        </Drop>
      </div>
      <footer style={{ ...wrap, padding: '36px 28px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, color: '#94A3B8', fontSize: 14 }}>
        <span>© TalentLink</span>
        <span style={{ display: 'flex', gap: 20 }}>
          <Link href="/offres" style={{ color: '#94A3B8', textDecoration: 'none' }}>Offres</Link>
          <Link href="/verifier" style={{ color: '#94A3B8', textDecoration: 'none' }}>Vérifier un certificat</Link>
          <Link href="/login" style={{ color: '#94A3B8', textDecoration: 'none' }}>Connexion</Link>
        </span>
      </footer>
    </section>
  )
}

export default function Home() {
  return (
    <main className="tl-land" style={{ position: 'relative', overflowX: 'clip',
      background: `radial-gradient(70% 9% at 82% 14%, rgba(255,106,0,0.13), transparent 70%),
        radial-gradient(60% 8% at 12% 36%, rgba(245,158,11,0.10), transparent 70%),
        radial-gradient(70% 9% at 85% 58%, rgba(255,106,0,0.11), transparent 70%),
        radial-gradient(60% 8% at 10% 78%, rgba(245,158,11,0.09), transparent 70%),
        #0B1220` }}>
      <Axon />
      <NeuralField />
      <Nav />
      <Hero />
      <Manifesto />
      <Scrolly />
      <Podium />
      <Horizontal />
      <TwoDoors />
      <Final />
    </main>
  )
}
