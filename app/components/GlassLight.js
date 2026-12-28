'use client'
import { useEffect } from 'react'

// Reflet du verre : la lumière suit le curseur sur l'élément `.lg` survolé.
export default function GlassLight() {
  useEffect(() => {
    let raf = 0, ev = null
    function apply() {
      raf = 0
      const el = ev && ev.target && ev.target.closest ? ev.target.closest('.lg') : null
      if (!el) return
      const r = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${ev.clientX - r.left}px`)
      el.style.setProperty('--my', `${ev.clientY - r.top}px`)
    }
    function onMove(e) { ev = e; if (!raf) raf = requestAnimationFrame(apply) }
    document.addEventListener('pointermove', onMove, { passive: true })
    return () => { document.removeEventListener('pointermove', onMove); cancelAnimationFrame(raf) }
  }, [])
  return null
}
