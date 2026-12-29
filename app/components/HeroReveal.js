'use client'
import { useEffect, useRef } from 'react'

// Le texte sous le titre apparaît au fur et à mesure que le « CV » s'égrène (événement « tl-crumble » envoyé par HeroTitle).
export default function HeroReveal({ children }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const done = () => { el.style.setProperty('--rv', '1'); el.setAttribute('data-done', '') }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { done(); return }
    const onProg = (e) => {
      const p = Math.min(1, e.detail)
      el.style.setProperty('--rv', String(p))
      if (p >= 1) done()
    }
    window.addEventListener('tl-crumble', onProg)
    const safety = setTimeout(done, 7000) // secours : jamais de texte caché si l'effet ne démarre pas
    return () => { window.removeEventListener('tl-crumble', onProg); clearTimeout(safety) }
  }, [])
  return <div ref={ref} className="tl-reveal">{children}</div>
}
