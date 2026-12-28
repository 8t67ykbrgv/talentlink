'use client'
import { useEffect, useRef } from 'react'

// Deux rubans de compétences qui glissent en sens inverse ; le défilement de la page les accélère.
export default function SkillRibbon({ rows }) {
  const wrap = useRef(null)
  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const tracks = Array.from(el.querySelectorAll('[data-track]'))
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, visible = true, t0 = performance.now()
    function frame(now) {
      if (visible) {
        const sy = window.scrollY, t = (now - t0) / 1000
        tracks.forEach((tr, i) => {
          const half = tr.scrollWidth / 2
          const dir = i % 2 === 0 ? -1 : 1
          let x = (t * 22 + sy * 0.5) % half
          tr.style.transform = `translate3d(${dir < 0 ? -x : x - half}px,0,0)`
        })
      }
      if (!reduce) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(el)
    return () => { cancelAnimationFrame(raf); io.disconnect() }
  }, [])
  return (
    <div ref={wrap} style={{ display: 'grid', gap: 14, overflow: 'hidden', WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent)', maskImage: 'linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent)' }}>
      {rows.map((row, ri) => (
        <div key={ri} data-track style={{ display: 'flex', gap: 14, width: 'max-content', willChange: 'transform' }}>
          {[...row, ...row, ...row, ...row].map((s, i) => (
            <span key={i} style={{ padding: ri % 2 ? '12px 22px' : '14px 26px', borderRadius: 999, border: '1px solid var(--line)', background: ri % 2 ? '#fff' : 'var(--gold-soft)', color: ri % 2 ? 'var(--ink-2)' : 'var(--gold-deep)', fontWeight: 600, fontSize: ri % 2 ? 15 : 17, whiteSpace: 'nowrap', fontFamily: 'var(--font-display), system-ui' }}>{s}</span>
          ))}
        </div>
      ))}
    </div>
  )
}
