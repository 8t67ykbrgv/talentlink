'use client'
import { useEffect, useRef } from 'react'

// Décalage doux au défilement : l'élément se déplace de (distance au centre de l'écran × speed),
// plafonné à ±120 px pour ne jamais sortir de sa section. Désactivé si l'utilisateur
// demande moins d'animations, ou sous `minWidth` (écrans étroits).
export default function Parallax({ speed = 0.06, minWidth = 0, children, style, className }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0, last = 0
    function update() {
      raf = 0
      if (window.innerWidth < minWidth) { el.style.transform = ''; last = 0; return }
      const r = el.getBoundingClientRect()
      const base = r.top - last // position sans le décalage déjà appliqué
      const raw = (base + r.height / 2 - window.innerHeight / 2) * speed
      const off = Math.max(-120, Math.min(120, raw))
      last = off
      el.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0)`
    }
    function onScroll() { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll) }
  }, [speed, minWidth])
  return <div ref={ref} className={className} style={{ willChange: 'transform', ...style }}>{children}</div>
}
