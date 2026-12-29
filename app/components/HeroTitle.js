'use client'
import { useEffect, useRef } from 'react'

// « Le talent avant le CV. » : « talent » en or, et « CV » qui s'égrène en poussière puis reste en filigrane.
// Le texte reste dans le DOM (lecteurs d'écran, référencement) ; seul l'effet visuel passe par un canvas.
export default function HeroTitle() {
  const cv = useRef(null)
  const cvr = useRef(null)
  const canvas = useRef(null)

  useEffect(() => {
    const span = cv.current, cvr_ = cvr.current, cnv = canvas.current
    if (!span || !cnv) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, timers = [], running = false

    const ghost = () => { span.style.color = 'rgba(11,21,48,.17)'; span.style.opacity = '1' }
    const solid = () => { span.style.color = 'var(--ink)'; span.style.opacity = '1' }

    function crumble() {
      if (running) return
      running = true
      const rect = span.getBoundingClientRect()
      const cs = getComputedStyle(span)
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const W = Math.ceil(rect.width), H = Math.ceil(rect.height)
      const PADR = 40, PADB = 150
      cnv.width = (W + PADR) * dpr; cnv.height = (H + PADB) * dpr
      cnv.style.width = (W + PADR) + 'px'; cnv.style.height = (H + PADB) + 'px'
      // Rendu du texte hors écran pour échantillonner ses pixels
      const off = document.createElement('canvas'); off.width = Math.ceil(W * dpr); off.height = Math.ceil(H * dpr)
      const o = off.getContext('2d')
      o.scale(dpr, dpr)
      o.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
      try { o.letterSpacing = cs.letterSpacing } catch (e) {}
      o.textBaseline = 'alphabetic'; o.fillStyle = '#0B1530'
      const m = o.measureText('CV')
      const a = m.fontBoundingBoxAscent ?? m.actualBoundingBoxAscent, d = m.fontBoundingBoxDescent ?? m.actualBoundingBoxDescent
      o.fillText('CV', 0, (H - (a + d)) / 2 + a)
      const img = o.getImageData(0, 0, off.width, off.height)
      const step = Math.max(2, Math.round(2 * dpr)), parts = []
      for (let y = 0; y < off.height; y += step) for (let x = 0; x < off.width; x += step) {
        if (img.data[(y * off.width + x) * 4 + 3] > 140) {
          const px = x / dpr, py = y / dpr
          parts.push({
            x: px, y: py, ox: px, oy: py,
            vx: (Math.random() - 0.25) * 1.1, vy: -Math.random() * 0.6,
            delay: 250 + (1 - py / H) * 500 + px / W * 900 + Math.random() * 500, // du haut vers le bas, de gauche à droite
            s: (step / dpr) * (0.7 + Math.random() * 0.5), gold: Math.random() < 0.18,
          })
        }
      }
      const ctx = cnv.getContext('2d'); ctx.scale(dpr, dpr)
      const t0 = performance.now()
      const first = !window.__tlRevealed
      span.style.color = 'transparent'
      function frame(now) {
        const t = now - t0
        if (first) { window.dispatchEvent(new CustomEvent('tl-crumble', { detail: t / 2300 })); if (t >= 2300) window.__tlRevealed = true }
        ctx.clearRect(0, 0, W + PADR, H + PADB)
        let alive = 0
        for (const p of parts) {
          if (t < p.delay) { ctx.fillStyle = '#0B1530'; ctx.globalAlpha = 1; ctx.fillRect(p.ox, p.oy, p.s, p.s); alive++; continue }
          const k = (t - p.delay) / 1000
          p.x = p.ox + p.vx * k * 60 * 0.6
          p.y = p.oy + p.vy * k * 60 * 0.3 + 0.5 * 190 * k * k
          const fall = p.y - p.oy
          const al = Math.max(0, 1 - fall / 130 - k * 0.15)
          if (al <= 0.02) continue
          alive++
          ctx.globalAlpha = al; ctx.fillStyle = p.gold ? '#F5A524' : '#0B1530'
          ctx.fillRect(p.x, p.y, p.s, p.s)
        }
        if (alive > 0 && t < 4200) raf = requestAnimationFrame(frame)
        else { ctx.clearRect(0, 0, W + PADR, H + PADB); ghost(); running = false }
        // le filigrane apparaît quand la plupart des grains sont tombés
        if (t > 1700 && span.style.color === 'transparent') ghost()
      }
      raf = requestAnimationFrame(frame)
    }

    function replay() {
      if (running) return
      solid()
      timers.push(setTimeout(crumble, 900))
    }

    if (reduce) ghost()
    else {
      const start = () => timers.push(setTimeout(crumble, 1200))
      if (document.fonts?.ready) document.fonts.ready.then(start); else start()
    }
    cvr_?.addEventListener('pointerenter', replay)
    cvr_?.addEventListener('click', replay)
    return () => { cancelAnimationFrame(raf); timers.forEach(clearTimeout); cvr_?.removeEventListener('pointerenter', replay); cvr_?.removeEventListener('click', replay) }
  }, [])

  return (
    <h1 className="tl-h1">
      Le <span className="tl-gold-text">talent</span><br />
      avant le{' '}
      <span ref={cvr} style={{ position: 'relative', display: 'inline-block' }}>
        <span ref={cv} style={{ display: 'inline-block', transition: 'color .8s ease' }}>CV</span>
        <canvas ref={canvas} aria-hidden style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} />
      </span>.
    </h1>
  )
}
