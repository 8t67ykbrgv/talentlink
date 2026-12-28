'use client'
import { Fragment, useEffect, useRef } from 'react'

// Texte qui « s'écoule » : les mots passent du gris pâle à l'encre au fil du défilement.
// Les mots entre *astérisques* prennent la couleur or.
// Les mots entre {accolades} sont des mots-clés : ils « tombent » en zoom avec un éclat doré quand ils s'allument.
export default function FlowText({ text, style, hlColor = 'var(--gold-deep)', minOpacity = 0.16, rise = false }) {
  const ref = useRef(null)
  // les groupes « *deux mots* » : on garde l'état d'emphase jusqu'à la fermeture
  let on = false
  const items = text.split(' ').map(raw => {
    const open = raw.startsWith('*'), close = raw.endsWith('*')
    if (open) on = true
    const clean = raw.replace(/\*/g, '')
    const m = clean.match(/^(.*?)\{(.+?)\}(.*)$/)
    const item = m
      ? { w: m[1] + m[2] + m[3], pre: m[1], core: m[2], post: m[3], hl: on }
      : { w: clean, pre: clean, core: '', post: '', hl: on }
    if (close) on = false
    return item
  })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const spans = Array.from(el.querySelectorAll('span[data-w]'))
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      spans.forEach(s => { s.style.opacity = 1; s.style.transform = ''; const c = s.querySelector('[data-k]'); if (c) c.className = 'tl-slam tl-slam-still' })
      return
    }
    const track = el.closest('[data-flow-track]')
    let raf = 0
    function update() {
      raf = 0
      const r = el.getBoundingClientRect(), vh = window.innerHeight
      let p
      if (track) {
        // section « épinglée » : le texte s'écoule pendant que la page défile, sur ~85 % de la hauteur de la zone
        const t = track.getBoundingClientRect()
        p = Math.min(1, Math.max(0, -t.top / Math.max(1, t.height - vh) / 0.85))
      } else {
        p = Math.min(1, Math.max(0, (vh * 0.92 - r.top) / (r.height + vh * 0.3)))
      }
      const n = spans.length
      spans.forEach((s, i) => {
        const k = Math.min(1, Math.max(0, p * (n + 6) - i) / 4)
        s.style.opacity = (minOpacity + (1 - minOpacity) * k).toFixed(2)
        s.style.transform = rise ? `translateY(${((1 - k) * 0.55).toFixed(2)}em)` : ''
        const c = s.querySelector('[data-k]')
        if (c) {
          const want = k > 0.3
          if (want !== c.classList.contains('tl-slam-on')) c.classList.toggle('tl-slam-on', want)
        }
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
        <Fragment key={i}>
        <span data-w aria-hidden="true" style={{ opacity: minOpacity, display: 'inline-block', color: it.hl ? hlColor : 'inherit', transition: 'opacity .25s linear, transform .25s linear' }}>{it.pre}{it.core ? <span data-k className="tl-slam">{it.core}</span> : null}{it.post}</span>
        {' '}
        </Fragment>
      ))}
    </p>
  )
}
