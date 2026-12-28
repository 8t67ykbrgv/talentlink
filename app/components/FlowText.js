'use client'
import { useEffect, useRef } from 'react'

// Texte qui « s'écoule » : les mots passent du gris pâle à l'encre au fil du défilement.
// Les mots entre *astérisques* prennent la couleur or.
export default function FlowText({ text, style, hlColor = 'var(--gold-deep)', minOpacity = 0.16 }) {
  const ref = useRef(null)
  // les groupes « *deux mots* » : on garde l'état d'emphase jusqu'à la fermeture
  let on = false
  const items = text.split(' ').map(raw => {
    const open = raw.startsWith('*'), close = raw.endsWith('*')
    if (open) on = true
    const item = { w: raw.replace(/\*/g, ''), hl: on }
    if (close) on = false
    return item
  })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const spans = Array.from(el.querySelectorAll('span[data-w]'))
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { spans.forEach(s => { s.style.opacity = 1 }); return }
    let raf = 0
    function update() {
      raf = 0
      const r = el.getBoundingClientRect(), vh = window.innerHeight
      const p = Math.min(1, Math.max(0, (vh * 0.82 - r.top) / (r.height + vh * 0.35)))
      const n = spans.length
      spans.forEach((s, i) => {
        const k = Math.min(1, Math.max(0, p * (n + 6) - i) / 4)
        s.style.opacity = (minOpacity + (1 - minOpacity) * k).toFixed(2)
      })
    }
    function onScroll() { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll) }
  }, [])
  return (
    <p ref={ref} style={style} aria-label={items.map(i => i.w).join(' ')}>
      {items.map((it, i) => (
        <span key={i} data-w aria-hidden="true" style={{ opacity: minOpacity, color: it.hl ? hlColor : 'inherit', transition: 'opacity .25s linear' }}>{it.w}{' '}</span>
      ))}
    </p>
  )
}
