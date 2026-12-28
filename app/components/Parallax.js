'use client'
import { useEffect, useRef } from 'react'

// Décalage doux au défilement : l'élément se déplace de (distance au centre de l'écran × speed).
// Désactivé si l'utilisateur a demandé moins d'animations ; sans effet hors écran.
export default function Parallax({ speed = 0.06, minWidth = 0, children, style, className }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0, visible = true
    function update() {
      raf = 0
      if (!visible) return
      if (window.innerWidth < minWidth) { el.style.transform = ''; return }
      const r = el.getBoundingClientRect()
      const off = (r.top + r.height / 2 - window.innerHeight / 2) * speed
      el.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0)`
    }
    function onScroll() { if (!raf) raf = requestAnimationFrame(update) }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) onScroll() }, { rootMargin: '200px' })
    io.observe(el)
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll) }
  }, [speed, minWidth])
  return <div ref={ref} className={className} style={{ willChange: 'transform', ...style }}>{children}</div>
}
